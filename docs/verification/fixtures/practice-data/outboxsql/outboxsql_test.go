package outboxsql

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
)

var errBoom = errors.New("connection reset")

// committed returns the statements of committed transactions and those outside any transaction.
func committed(ev []fakeEvent) []fakeEvent {
	done := map[int]bool{}
	for _, e := range ev {
		if e.kind == "commit" {
			done[e.tx] = true
		}
	}
	var out []fakeEvent
	for _, e := range ev {
		if e.kind == "exec" && (e.tx == 0 || done[e.tx]) {
			out = append(out, e)
		}
	}
	return out
}

// failCredit fails the credit statement, the one that adds to a balance.
func failCredit(kind, q string, _ []any) fakeAnswer {
	if strings.HasPrefix(q, "UPDATE accounts") && strings.Contains(q, "+") {
		return fakeAnswer{err: errBoom}
	}
	return fakeAnswer{}
}

func TestEventInTheSameTransaction(t *testing.T) {
	db, f := newFakeDB(t, func(string, string, []any) fakeAnswer { return fakeAnswer{} })
	if err := TransferWithEvent(context.Background(), db, "A", "B", 300); err != nil {
		t.Fatal(err)
	}
	inserts := 0
	for _, e := range f.log() {
		if strings.HasPrefix(e.query, "INSERT INTO outbox") {
			inserts++
			if e.tx == 0 {
				t.Fatalf("the outbox insert ran outside the transfer's transaction: %+v", f.log())
			}
		}
	}
	if inserts != 1 {
		t.Fatalf("%d outbox inserts, want one event per transfer", inserts)
	}
}

func TestNoEventWithoutTransfer(t *testing.T) {
	db, f := newFakeDB(t, failCredit)
	if err := TransferWithEvent(context.Background(), db, "A", "B", 300); !errors.Is(err, errBoom) {
		t.Fatalf("credit failed: %v, want its error", err)
	}
	for _, e := range committed(f.log()) {
		if strings.HasPrefix(e.query, "INSERT INTO outbox") {
			t.Fatal("an event was stored for a transfer that did not happen")
		}
	}
}

type broker struct {
	fail bool
	got  []int64
}

func (b *broker) Publish(_ context.Context, id int64, _ string) error {
	if b.fail {
		return errBoom
	}
	b.got = append(b.got, id)
	return nil
}

// outboxRow answers the relay's query with event 7; markErr fails the marking update.
func outboxRow(markErr error) func(string, string, []any) fakeAnswer {
	return func(kind, q string, _ []any) fakeAnswer {
		if strings.HasPrefix(q, "UPDATE outbox") {
			return fakeAnswer{err: markErr}
		}
		return fakeAnswer{cols: []string{"id", "payload"}, rows: [][]driver.Value{{int64(7), `{"amount":300}`}}}
	}
}

func TestRelayMarksAfterPublish(t *testing.T) {
	db, f := newFakeDB(t, outboxRow(nil))
	b := &broker{}
	if sent, err := RelayOnce(context.Background(), db, b); !sent || err != nil || fmt.Sprint(b.got) != "[7]" {
		t.Fatalf("relay: %v, %v, published %v; want true, nil, [7]", sent, err, b.got)
	}
	last := f.log()[len(f.log())-1]
	if !strings.HasPrefix(last.query, "UPDATE outbox") || fmt.Sprint(last.args) != "[7]" {
		t.Fatalf("the last statement %q %v must mark event 7", last.query, last.args)
	}
}

func TestRelayKeepsEventWhenBrokerFails(t *testing.T) {
	db, f := newFakeDB(t, outboxRow(nil))
	if _, err := RelayOnce(context.Background(), db, &broker{fail: true}); !errors.Is(err, errBoom) {
		t.Fatalf("broker failed: %v, want its error", err)
	}
	for _, e := range f.log() {
		if strings.HasPrefix(e.query, "UPDATE outbox") {
			t.Fatal("the event was marked although the broker did not accept it — it is lost")
		}
	}
}

// A crash between Publish and the update: the event went out but stays unmarked, and the next
// RelayOnce sends it again — at-least-once, so consumers deduplicate by the event ID.
func TestRelayReportsAFailedMark(t *testing.T) {
	db, _ := newFakeDB(t, outboxRow(errBoom))
	b := &broker{}
	sent, err := RelayOnce(context.Background(), db, b)
	if sent || !errors.Is(err, errBoom) || fmt.Sprint(b.got) != "[7]" {
		t.Fatalf("mark failed after publish: %v, %v, published %v; want false, the error and event 7 published", sent, err, b.got)
	}
}

func TestRelayNothingToDo(t *testing.T) {
	db, _ := newFakeDB(t, func(string, string, []any) fakeAnswer { return fakeAnswer{cols: []string{"id", "payload"}} })
	b := &broker{}
	if sent, err := RelayOnce(context.Background(), db, b); sent || err != nil || len(b.got) != 0 {
		t.Fatalf("empty outbox: %v, %v, %v; want false, nil and nothing published", sent, err, b.got)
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
