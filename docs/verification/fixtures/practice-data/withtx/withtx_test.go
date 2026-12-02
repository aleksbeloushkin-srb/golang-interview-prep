package withtx

import (
	"context"
	"database/sql"
	"database/sql/driver"
	"errors"
	"fmt"
	"io"
	"strings"
	"sync"
	"testing"
	"testing/synctest"
)

func ok(string, string, []any) fakeAnswer { return fakeAnswer{} }

func kinds(ev []fakeEvent) string {
	out := ""
	for _, e := range ev {
		out += fmt.Sprintf("%s/%d ", e.kind, e.tx)
	}
	return out
}

func TestCommit(t *testing.T) {
	db, f := newFakeDB(t, ok)
	err := WithTx(context.Background(), db, func(tx *sql.Tx) error {
		_, err := tx.Exec(`UPDATE accounts SET balance = 1`)
		return err
	})
	if err != nil || kinds(f.log()) != "begin/1 exec/1 commit/1 " {
		t.Fatalf("success: %v, events %s, want begin, exec and commit in transaction 1", err, kinds(f.log()))
	}
	if db.Stats().InUse != 0 {
		t.Fatal("the connection is still in use after WithTx returned")
	}
}

func TestRollbackOnError(t *testing.T) {
	db, f := newFakeDB(t, ok)
	boom := errors.New("insufficient funds")
	err := WithTx(context.Background(), db, func(*sql.Tx) error { return boom })
	if !errors.Is(err, boom) || kinds(f.log()) != "begin/1 rollback/1 " || db.Stats().InUse != 0 {
		t.Fatalf("fn failed: %v, events %s, in use %d; want the same error, a rollback and a free connection", err, kinds(f.log()), db.Stats().InUse)
	}
}

func TestRollbackOnPanic(t *testing.T) {
	db, f := newFakeDB(t, ok)
	defer func() {
		if r := recover(); r != "bug" {
			t.Fatalf("the panic must reach the caller, got %v", r)
		}
		if kinds(f.log()) != "begin/1 rollback/1 " || db.Stats().InUse != 0 {
			t.Fatalf("after a panic: events %s, in use %d; want a rollback and a free connection", kinds(f.log()), db.Stats().InUse)
		}
	}()
	WithTx(context.Background(), db, func(*sql.Tx) error { panic("bug") })
}

func TestCommitError(t *testing.T) {
	db, f := newFakeDB(t, ok)
	lost := errors.New("connection lost during commit")
	f.commitErr = func(int) error { return lost }
	if err := WithTx(context.Background(), db, func(*sql.Tx) error { return nil }); !errors.Is(err, lost) {
		t.Fatalf("a failed Commit must be returned, got %v", err)
	}
}

func TestTransferStaysInTheTransaction(t *testing.T) {
	synctest.Test(t, func(t *testing.T) {
		db, f := newFakeDB(t, ok)
		db.SetMaxOpenConns(1) // a statement through db while the transaction holds the only connection waits forever
		if err := Transfer(context.Background(), db, "A", "B", 300); err != nil {
			t.Fatal(err)
		}
		if got := kinds(f.log()); got != "begin/1 exec/1 exec/1 commit/1 " {
			t.Fatalf("events %s: both updates must run on tx", got)
		}
	})
}

func TestTransferFailsAsAWhole(t *testing.T) {
	boom := errors.New("account B is closed")
	db, f := newFakeDB(t, func(kind, q string, _ []any) fakeAnswer {
		if strings.Contains(q, "balance + ") {
			return fakeAnswer{err: boom}
		}
		return fakeAnswer{}
	})
	err := Transfer(context.Background(), db, "A", "B", 300)
	if !errors.Is(err, boom) || kinds(f.log()) != "begin/1 exec/1 exec/1 rollback/1 " {
		t.Fatalf("credit failed: %v, events %s; want the credit error and a rollback of the debit", err, kinds(f.log()))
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
