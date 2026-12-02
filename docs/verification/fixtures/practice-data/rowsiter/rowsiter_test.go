package rowsiter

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

func TestAll(t *testing.T) {
	db, _ := newFakeDB(t, transfers(3, 0))
	var ids []string
	for tr, err := range All(context.Background(), db) {
		if err != nil {
			t.Fatal(err)
		}
		ids = append(ids, tr.ID)
	}
	if fmt.Sprint(ids) != "[t1 t2 t3]" {
		t.Fatalf("got %v, want [t1 t2 t3]", ids)
	}
}

func TestBreakClosesRows(t *testing.T) {
	db, _ := newFakeDB(t, transfers(5, 0))
	db.SetMaxOpenConns(1)
	for range All(context.Background(), db) {
		break
	}
	if n := db.Stats().InUse; n != 0 {
		t.Fatalf("after break %d connection(s) still in use: close rows inside the iterator", n)
	}
}

func TestErrorComesLast(t *testing.T) {
	db, _ := newFakeDB(t, transfers(5, 2))
	var seen []string
	var last error
	pairs := 0
	for tr, err := range All(context.Background(), db) {
		pairs++
		if err != nil {
			last = err
			continue
		}
		seen = append(seen, tr.ID)
	}
	if fmt.Sprint(seen) != "[t1]" || !errors.Is(last, errBoom) || pairs != 2 {
		t.Fatalf("broken on row 2: rows %v, error %v, %d pairs; want [t1], the cause, and the error as the last of 2 pairs", seen, last, pairs)
	}
}

func TestQueryError(t *testing.T) {
	db, _ := newFakeDB(t, func(string, string, []any) fakeAnswer { return fakeAnswer{err: errBoom} })
	pairs := 0
	for tr, err := range All(context.Background(), db) {
		pairs++
		if tr != (Transfer{}) || !errors.Is(err, errBoom) {
			t.Fatalf("query error: got %+v, %v; want the zero Transfer and the cause", tr, err)
		}
	}
	if pairs != 1 {
		t.Fatalf("query error: %d pairs, want exactly one with the error", pairs)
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
