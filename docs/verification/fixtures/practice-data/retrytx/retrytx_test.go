package retrytx

import (
	"context"
	"database/sql"
	"database/sql/driver"
	"errors"
	"io"
	"strings"
	"sync"
	"testing"
	"testing/synctest"
	"time"
)

// pgError carries a SQLSTATE code the way PostgreSQL drivers do: pgx's *pgconn.PgError and lib/pq's
// *pq.Error both have SQLState() string.
type pgError struct{ code string }

func (e pgError) Error() string    { return "ERROR (SQLSTATE " + e.code + ")" }
func (e pgError) SQLState() string { return e.code }

func ok(string, string, []any) fakeAnswer { return fakeAnswer{} }

func count(ev []fakeEvent, kind string) int {
	n := 0
	for _, e := range ev {
		if e.kind == kind {
			n++
		}
	}
	return n
}

// failCommits makes Commit of transaction i fail with codes[i-1]; later transactions commit.
func failCommits(f *fakeDB, codes []string) {
	f.commitErr = func(tx int) error {
		if tx <= len(codes) {
			return pgError{codes[tx-1]}
		}
		return nil
	}
}

func debit(tx *sql.Tx) error {
	_, err := tx.Exec(`UPDATE accounts SET balance = balance - 1 WHERE id = 'A'`)
	return err
}

// run calls RetryTx in a synctest bubble and returns its error, the events and the time it took.
func run(t *testing.T, codes []string, attempts int) (error, []fakeEvent, time.Duration) {
	db, f := newFakeDB(t, ok)
	failCommits(f, codes)
	var err error
	var took time.Duration
	synctest.Test(t, func(t *testing.T) {
		start := time.Now()
		err = RetryTx(context.Background(), db, attempts, debit)
		took = time.Since(start)
	})
	return err, f.log(), took
}

func TestRetriesSerializationAndDeadlock(t *testing.T) {
	err, ev, _ := run(t, []string{"40001", "40P01"}, 5)
	if err != nil || count(ev, "begin") != 3 {
		t.Fatalf("two retryable failures, then success: %v after %d transactions, want nil after 3", err, count(ev, "begin"))
	}
}

func TestPausesGrow(t *testing.T) {
	_, _, took := run(t, []string{"40001", "40001"}, 5)
	if took != 30*time.Millisecond {
		t.Fatalf("pauses before attempts 2 and 3 took %v, want 10ms + 20ms = 30ms", took)
	}
}

func TestRetriesWhenAStatementFails(t *testing.T) {
	db, f := newFakeDB(t, func(kind, q string, _ []any) fakeAnswer { return fakeAnswer{} })
	calls := 0
	var err error
	synctest.Test(t, func(t *testing.T) {
		err = RetryTx(context.Background(), db, 3, func(tx *sql.Tx) error {
			calls++
			if calls == 1 {
				return pgError{"40P01"} // the deadlock is reported by a statement, before Commit
			}
			return debit(tx)
		})
	})
	if err != nil || count(f.log(), "begin") != 2 || count(f.log(), "rollback") != 1 {
		t.Fatalf("a statement failed with 40P01: %v, %d transactions, %d rollbacks; want success after 2, the first rolled back", err, count(f.log(), "begin"), count(f.log(), "rollback"))
	}
}

func TestDoesNotRetryOtherErrors(t *testing.T) {
	err, ev, _ := run(t, []string{"23505"}, 5)
	var s interface{ SQLState() string }
	if !errors.As(err, &s) || s.SQLState() != "23505" || count(ev, "begin") != 1 {
		t.Fatalf("unique violation: %v after %d transactions, want it as is after 1", err, count(ev, "begin"))
	}
}

func TestGivesUp(t *testing.T) {
	err, ev, _ := run(t, []string{"40001", "40001", "40001", "40001"}, 3)
	var s interface{ SQLState() string }
	if count(ev, "begin") != 3 || !errors.As(err, &s) || s.SQLState() != "40001" || err == nil || !strings.Contains(err.Error(), "after 3 attempts") {
		t.Fatalf("always failing: %v after %d transactions, want 3 and «after 3 attempts» with the last cause kept", err, count(ev, "begin"))
	}
}

func TestStopsWhenTheContextEnds(t *testing.T) {
	db, f := newFakeDB(t, ok)
	failCommits(f, []string{"40001", "40001", "40001", "40001", "40001"})
	var err error
	var took time.Duration
	synctest.Test(t, func(t *testing.T) {
		ctx, cancel := context.WithTimeout(context.Background(), 15*time.Millisecond)
		defer cancel()
		start := time.Now()
		err = RetryTx(ctx, db, 5, debit)
		took = time.Since(start)
	})
	if !errors.Is(err, context.DeadlineExceeded) || took != 15*time.Millisecond || count(f.log(), "begin") != 2 {
		t.Fatalf("ctx ended during the pause before attempt 3: %v after %v and %d transactions; want the context's error at 15ms after 2", err, took, count(f.log(), "begin"))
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
