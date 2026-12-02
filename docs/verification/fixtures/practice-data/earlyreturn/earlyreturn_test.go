package earlyreturn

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

func amounts(values ...int64) func(string, string, []any) fakeAnswer {
	return func(string, string, []any) fakeAnswer {
		a := fakeAnswer{cols: []string{"id", "amount"}}
		for i, v := range values {
			a.rows = append(a.rows, []driver.Value{fmt.Sprintf("t%d", i+1), v})
		}
		return a
	}
}

func TestEarlyReturnFreesTheConnection(t *testing.T) {
	db, _ := newFakeDB(t, amounts(10, 500, 20, 900, 30))
	db.SetMaxOpenConns(1)
	for i := range 3 {
		got, ok, err := FirstLarge(context.Background(), db, 400)
		if err != nil || !ok || got != (Transfer{"t2", 500}) {
			t.Fatalf("call %d: %+v, %v, %v", i+1, got, ok, err)
		}
		// With one connection in the pool, a leaked rows would block the next call forever.
		if n := db.Stats().InUse; n != 0 {
			t.Fatalf("after call %d: %d connection(s) still in use — rows not closed on the early return", i+1, n)
		}
	}
}

func TestNothingFound(t *testing.T) {
	db, _ := newFakeDB(t, amounts(10, 20))
	db.SetMaxOpenConns(1)
	got, ok, err := FirstLarge(context.Background(), db, 400)
	if ok || err != nil || got != (Transfer{}) || db.Stats().InUse != 0 {
		t.Fatalf("nothing found: %+v, %v, %v, in use %d", got, ok, err, db.Stats().InUse)
	}
}

func TestBrokenConnection(t *testing.T) {
	db, _ := newFakeDB(t, func(string, string, []any) fakeAnswer {
		return fakeAnswer{cols: []string{"id", "amount"}, rows: [][]driver.Value{{"t1", int64(10)}, {"t2", int64(20)}}, failAt: 2, err: errBoom}
	})
	db.SetMaxOpenConns(1)
	if _, ok, err := FirstLarge(context.Background(), db, 400); ok || !errors.Is(err, errBoom) || db.Stats().InUse != 0 {
		t.Fatalf("broken on row 2: %v, %v, in use %d — check rows.Err after the loop", ok, err, db.Stats().InUse)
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
