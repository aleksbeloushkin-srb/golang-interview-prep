package nullcols

import (
	"context"
	"database/sql"
	"database/sql/driver"
	"errors"
	"io"
	"sync"
	"testing"
	"time"
)

var errBoom = errors.New("connection reset")

func customer(row []driver.Value) func(string, string, []any) fakeAnswer {
	return func(string, string, []any) fakeAnswer {
		return fakeAnswer{cols: []string{"id", "nickname", "closed_at", "score"}, rows: [][]driver.Value{row}}
	}
}

func TestNullsBecomeNil(t *testing.T) {
	db, _ := newFakeDB(t, customer([]driver.Value{"C1", nil, nil, nil}))
	got, err := GetCustomer(context.Background(), db, "C1")
	if err != nil {
		t.Fatalf("NULL columns: %v", err)
	}
	if got.ID != "C1" || got.Nickname != nil || got.ClosedAt != nil || got.Score.Valid {
		t.Errorf("NULL columns gave %+v, want nil, nil and an invalid Score", got)
	}
}

func TestValues(t *testing.T) {
	closed := time.Date(2026, 3, 1, 10, 0, 0, 0, time.UTC)
	db, _ := newFakeDB(t, customer([]driver.Value{"C2", "ann", closed, int64(0)}))
	got, err := GetCustomer(context.Background(), db, "C2")
	if err != nil {
		t.Fatal(err)
	}
	if got.Nickname == nil || *got.Nickname != "ann" || got.ClosedAt == nil || !got.ClosedAt.Equal(closed) {
		t.Errorf("values: %+v", got)
	}
	// A stored zero is a value, not an absence.
	if !got.Score.Valid || got.Score.V != 0 {
		t.Errorf("score 0: %+v, want Valid and 0", got.Score)
	}
}

func TestErrorKeepsItsCause(t *testing.T) {
	db, _ := newFakeDB(t, func(string, string, []any) fakeAnswer { return fakeAnswer{err: errBoom} })
	if _, err := GetCustomer(context.Background(), db, "C3"); !errors.Is(err, errBoom) {
		t.Fatalf("database failure: error %v, want one that keeps the cause", err)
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
