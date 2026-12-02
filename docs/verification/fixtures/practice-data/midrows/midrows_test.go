package midrows

import (
	"context"
	"database/sql"
	"database/sql/driver"
	"errors"
	"fmt"
	"io"
	"sync"
	"testing"
)

var errBoom = errors.New("connection reset")

// transfers answers with n rows; failAt > 0 breaks the connection on that row.
func transfers(n, failAt int) func(string, string, []any) fakeAnswer {
	return func(string, string, []any) fakeAnswer {
		a := fakeAnswer{cols: []string{"id", "amount"}, failAt: failAt}
		if failAt > 0 {
			a.err = errBoom
		}
		for i := 1; i <= n; i++ {
			a.rows = append(a.rows, []driver.Value{fmt.Sprintf("t%d", i), int64(100 * i)})
		}
		return a
	}
}

func TestAllRows(t *testing.T) {
	db, _ := newFakeDB(t, transfers(5, 0))
	got, err := ListTransfers(context.Background(), db, "A")
	if err != nil || len(got) != 5 || got[4] != (Transfer{"t5", 500}) {
		t.Fatalf("five rows: %+v, %v", got, err)
	}
}

func TestErrorInTheMiddle(t *testing.T) {
	// Rows 1 and 2 arrive, then the connection breaks on row 3.
	db, _ := newFakeDB(t, transfers(5, 3))
	got, err := ListTransfers(context.Background(), db, "A")
	if !errors.Is(err, errBoom) {
		t.Fatalf("broken on row 3: %d rows and error %v — two rows look like a complete answer; check rows.Err after the loop", len(got), err)
	}
	if got != nil {
		t.Errorf("broken on row 3: returned %d rows with the error, want nil — a partial list must not look complete", len(got))
	}
}

func TestConnectionReturned(t *testing.T) {
	db, _ := newFakeDB(t, transfers(5, 3))
	db.SetMaxOpenConns(1)
	ListTransfers(context.Background(), db, "A")
	if n := db.Stats().InUse; n != 0 {
		t.Errorf("after the call %d connection(s) still in use: close rows with defer", n)
	}
}

// A Scan error returns from the middle of the loop: only a deferred rows.Close gives the connection back then
// (Next closes rows by itself at the end and on a broken connection, so the test above does not see it).
func TestConnectionReturnedAfterScanError(t *testing.T) {
	db, _ := newFakeDB(t, func(string, string, []any) fakeAnswer {
		return fakeAnswer{cols: []string{"id", "amount"}, rows: [][]driver.Value{{"t1", int64(100)}, {"t2", "not a number"}, {"t3", int64(300)}}}
	})
	db.SetMaxOpenConns(1)
	if _, err := ListTransfers(context.Background(), db, "A"); err == nil {
		t.Fatal("a row with a bad amount: want a Scan error, got nil")
	}
	if n := db.Stats().InUse; n != 0 {
		t.Errorf("after a Scan error %d connection(s) still in use: close rows with defer right after the query", n)
	}
}

// ---- fakedb: a scripted database/sql driver for these tests; standard library only. ----

// fakeAnswer is what the fake database returns for one statement.
type fakeAnswer struct {
	cols   []string
	rows   [][]driver.Value
	failAt int   // 1-based row whose Next returns err; 0 — no row error
	err    error // statement error when failAt is 0
	block  bool  // wait until the context is done
}

// fakeEvent is one call the fake saw; tx is 0 outside a transaction.
type fakeEvent struct {
	tx       int
	kind     string // query, exec, begin, commit, rollback
	query    string
	args     []any
	deadline bool // the statement's context had a deadline
}

type fakeDB struct {
	mu        sync.Mutex
	answer    func(kind, query string, args []any) fakeAnswer
	commitErr func(tx int) error
	events    []fakeEvent
	txs       int
}

func newFakeDB(t *testing.T, answer func(kind, query string, args []any) fakeAnswer) (*sql.DB, *fakeDB) {
	f := &fakeDB{answer: answer}
	db := sql.OpenDB(f)
	t.Cleanup(func() { db.Close() })
	return db, f
}

func (f *fakeDB) Connect(context.Context) (driver.Conn, error) { return &fakeConn{db: f}, nil }
func (f *fakeDB) Driver() driver.Driver                        { return fakeDriver{} }

func (f *fakeDB) record(e fakeEvent) {
	f.mu.Lock()
	defer f.mu.Unlock()
	f.events = append(f.events, e)
}

// log returns a copy of the events seen so far.
func (f *fakeDB) log() []fakeEvent {
	f.mu.Lock()
	defer f.mu.Unlock()
	return append([]fakeEvent(nil), f.events...)
}

type fakeDriver struct{}

func (fakeDriver) Open(string) (driver.Conn, error) { return nil, errors.New("fakedb: use sql.OpenDB") }

type fakeConn struct {
	db *fakeDB
	tx int
}

func (c *fakeConn) Prepare(string) (driver.Stmt, error) { return nil, errors.New("fakedb: no Prepare") }
func (c *fakeConn) Close() error                        { return nil }
func (c *fakeConn) Begin() (driver.Tx, error) {
	return c.BeginTx(context.Background(), driver.TxOptions{})
}

func (c *fakeConn) BeginTx(context.Context, driver.TxOptions) (driver.Tx, error) {
	c.db.mu.Lock()
	c.db.txs++
	c.tx = c.db.txs
	c.db.mu.Unlock()
	c.db.record(fakeEvent{tx: c.tx, kind: "begin"})
	return fakeTx{c}, nil
}

type fakeTx struct{ c *fakeConn }

func (t fakeTx) Commit() error {
	id := t.c.tx
	t.c.tx = 0
	t.c.db.record(fakeEvent{tx: id, kind: "commit"})
	if t.c.db.commitErr != nil {
		return t.c.db.commitErr(id)
	}
	return nil
}

func (t fakeTx) Rollback() error {
	t.c.db.record(fakeEvent{tx: t.c.tx, kind: "rollback"})
	t.c.tx = 0
	return nil
}

func (c *fakeConn) call(ctx context.Context, kind, query string, named []driver.NamedValue) (fakeAnswer, error) {
	args := make([]any, len(named))
	for i, a := range named {
		args[i] = a.Value
	}
	_, deadline := ctx.Deadline()
	c.db.record(fakeEvent{tx: c.tx, kind: kind, query: query, args: args, deadline: deadline})
	a := c.db.answer(kind, query, args)
	if a.block {
		<-ctx.Done()
		return a, ctx.Err()
	}
	if a.failAt == 0 && a.err != nil {
		return a, a.err
	}
	return a, nil
}

func (c *fakeConn) QueryContext(ctx context.Context, query string, args []driver.NamedValue) (driver.Rows, error) {
	a, err := c.call(ctx, "query", query, args)
	if err != nil {
		return nil, err
	}
	return &fakeRows{a: a}, nil
}

func (c *fakeConn) ExecContext(ctx context.Context, query string, args []driver.NamedValue) (driver.Result, error) {
	if _, err := c.call(ctx, "exec", query, args); err != nil {
		return nil, err
	}
	return driver.RowsAffected(1), nil
}

type fakeRows struct {
	a fakeAnswer
	i int
}

func (r *fakeRows) Columns() []string { return r.a.cols }
func (r *fakeRows) Close() error      { return nil }

func (r *fakeRows) Next(dest []driver.Value) error {
	if r.a.failAt > 0 && r.i == r.a.failAt-1 {
		return r.a.err
	}
	if r.i >= len(r.a.rows) {
		return io.EOF
	}
	copy(dest, r.a.rows[r.i])
	r.i++
	return nil
}

// ---- end of fakedb ----
