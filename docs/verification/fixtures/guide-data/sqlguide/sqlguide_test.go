package sqlguide

import (
	"context"
	"database/sql"
	"database/sql/driver"
	"errors"
	"io"
	"strings"
	"sync"
	"testing"
	"time"
)

var errBoom = errors.New("connection reset")

// countingDriver counts connections: sql.Open must not connect, PingContext must.
type countingDriver struct{ connects *int }

func (d countingDriver) Open(string) (driver.Conn, error) {
	*d.connects++
	return &fakeConn{db: &fakeDB{answer: func(string, string, []any) fakeAnswer { return fakeAnswer{} }}}, nil
}

var registerOnce sync.Once
var connects int

func TestOpenDoesNotConnectPingDoes(t *testing.T) {
	registerOnce.Do(func() { sql.Register("guidecount", countingDriver{&connects}) })
	connects = 0
	db, err := sql.Open("guidecount", "dsn")
	if err != nil {
		t.Fatal(err)
	}
	defer db.Close()
	if connects != 0 || db.Stats().OpenConnections != 0 {
		t.Fatalf("after Open: %d connects, stats %+v; want none", connects, db.Stats())
	}
	if err := db.PingContext(context.Background()); err != nil {
		t.Fatal(err)
	}
	if connects != 1 {
		t.Fatalf("after Ping: %d connects, want 1", connects)
	}
}

func TestOpenPoolUnknownDriver(t *testing.T) {
	_, err := OpenPool(context.Background(), "postgres", "postgres://localhost/x")
	if err == nil || err.Error() != `open: sql: unknown driver "postgres" (forgotten import?)` {
		t.Fatalf("err = %v", err)
	}
}

func TestErrNoRowsText(t *testing.T) {
	if sql.ErrNoRows.Error() != "sql: no rows in result set" {
		t.Fatal(sql.ErrNoRows)
	}
}

func accountRows(rows ...[]driver.Value) func(string, string, []any) fakeAnswer {
	return func(string, string, []any) fakeAnswer {
		return fakeAnswer{cols: []string{"id", "owner", "balance"}, rows: rows}
	}
}

func TestGetAccount(t *testing.T) {
	db, f := newFakeDB(t, accountRows([]driver.Value{"A", "Ann", int64(1250)}))
	got, err := GetAccount(context.Background(), db, "A")
	if err != nil || got != (Account{"A", "Ann", 1250}) {
		t.Fatalf("GetAccount = %+v, %v", got, err)
	}
	if q := f.log()[0]; len(q.args) != 1 || q.args[0] != "A" {
		t.Fatalf("the ID must be a parameter: %+v", q)
	}
	db2, _ := newFakeDB(t, accountRows())
	_, err = GetAccount(context.Background(), db2, "Z")
	if !errors.Is(err, ErrAccountNotFound) || err.Error() != "account Z: account not found" {
		t.Fatalf("no row: err = %v", err)
	}
}

func TestListAccounts(t *testing.T) {
	db, _ := newFakeDB(t, accountRows())
	got, err := ListAccounts(context.Background(), db, "Ann")
	if err != nil || got == nil || len(got) != 0 {
		t.Fatalf("empty result = %#v, %v; want []Account{}", got, err)
	}
	db2, _ := newFakeDB(t, func(string, string, []any) fakeAnswer {
		return fakeAnswer{cols: []string{"id", "owner", "balance"}, rows: [][]driver.Value{{"A", "Ann", int64(1)}, {"B", "Ann", int64(2)}}, failAt: 2, err: errBoom}
	})
	_, err = ListAccounts(context.Background(), db2, "Ann")
	if !errors.Is(err, errBoom) {
		t.Fatalf("error in the middle of rows: err = %v; rows.Err must report it", err)
	}
	if n := db2.Stats().InUse; n != 0 {
		t.Fatalf("%d connections still in use: rows were not closed", n)
	}
}

func profileRows(rows ...[]driver.Value) func(string, string, []any) fakeAnswer {
	return func(string, string, []any) fakeAnswer {
		return fakeAnswer{cols: []string{"id", "nickname", "closed_at"}, rows: rows}
	}
}

func TestNulls(t *testing.T) {
	db, _ := newFakeDB(t, profileRows([]driver.Value{"A", nil, nil}))
	p, err := GetProfile(context.Background(), db, "A")
	if err != nil || p.Nickname.Valid || p.ClosedAt != nil {
		t.Fatalf("NULLs: %+v, %v", p, err)
	}
	at := time.Date(2026, 12, 7, 10, 0, 0, 0, time.UTC)
	db2, _ := newFakeDB(t, profileRows([]driver.Value{"B", "bee", at}))
	p, err = GetProfile(context.Background(), db2, "B")
	if err != nil || !p.Nickname.Valid || p.Nickname.V != "bee" || p.ClosedAt == nil || !p.ClosedAt.Equal(at) {
		t.Fatalf("values: %+v, %v", p, err)
	}
	// A plain string cannot hold NULL: this is the error the guide quotes.
	db3, _ := newFakeDB(t, profileRows([]driver.Value{"A", nil, nil}))
	var id, nick string
	var closed *time.Time
	err = db3.QueryRowContext(context.Background(), `SELECT id, nickname, closed_at FROM profiles`).Scan(&id, &nick, &closed)
	if err == nil || !strings.Contains(err.Error(), "converting NULL to string is unsupported") {
		t.Fatalf("NULL into string: err = %v", err)
	}
}

func TestRename(t *testing.T) {
	db, _ := newFakeDB(t, func(string, string, []any) fakeAnswer { return fakeAnswer{affected: 1} })
	if err := Rename(context.Background(), db, "A", "Bob"); err != nil {
		t.Fatal(err)
	}
	db2, _ := newFakeDB(t, func(string, string, []any) fakeAnswer { return fakeAnswer{affected: 0} })
	if err := Rename(context.Background(), db2, "Z", "Bob"); !errors.Is(err, ErrAccountNotFound) {
		t.Fatalf("no row changed: err = %v", err)
	}
}

func kinds(f *fakeDB) string {
	var k []string
	for _, e := range f.log() {
		k = append(k, e.kind)
	}
	return strings.Join(k, ",")
}

func TestMove(t *testing.T) {
	db, f := newFakeDB(t, func(string, string, []any) fakeAnswer { return fakeAnswer{affected: 1} })
	if err := Move(context.Background(), db, "A", "B", 10); err != nil {
		t.Fatal(err)
	}
	if got := kinds(f); got != "begin,exec,exec,commit" {
		t.Fatalf("calls = %s; the deferred Rollback after Commit must not reach the driver", got)
	}
	for _, e := range f.log() {
		if e.tx != 1 {
			t.Fatalf("%s outside the transaction: %+v", e.kind, e)
		}
	}
	db2, f2 := newFakeDB(t, func(kind, query string, _ []any) fakeAnswer {
		if strings.Contains(query, "+ $1") {
			return fakeAnswer{err: errBoom}
		}
		return fakeAnswer{affected: 1}
	})
	if err := Move(context.Background(), db2, "A", "B", 10); !errors.Is(err, errBoom) {
		t.Fatalf("err = %v", err)
	}
	if got := kinds(f2); got != "begin,exec,exec,rollback" {
		t.Fatalf("calls after a failed credit = %s; want a rollback and no commit", got)
	}
}

func TestRollbackAfterCommit(t *testing.T) {
	db, _ := newFakeDB(t, func(string, string, []any) fakeAnswer { return fakeAnswer{} })
	tx, err := db.BeginTx(context.Background(), nil)
	if err != nil {
		t.Fatal(err)
	}
	if err := tx.Commit(); err != nil {
		t.Fatal(err)
	}
	if err := tx.Rollback(); !errors.Is(err, sql.ErrTxDone) {
		t.Fatalf("Rollback after Commit = %v, want sql.ErrTxDone", err)
	}
}

func TestClosedDB(t *testing.T) {
	db, _ := newFakeDB(t, accountRows())
	db.Close()
	if err := db.PingContext(context.Background()); err == nil || err.Error() != "sql: database is closed" {
		t.Fatalf("Ping after Close = %v", err)
	}
}

// ---- fakedb: a scripted database/sql driver for these tests; standard library only. ----

// fakeAnswer is what the fake database returns for one statement.
type fakeAnswer struct {
	cols     []string
	rows     [][]driver.Value
	failAt   int   // 1-based row whose Next returns err; 0 — no row error
	err      error // statement error when failAt is 0
	block    bool  // wait until the context is done
	affected int64 // RowsAffected of an exec (this guide's copy only)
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
	a, err := c.call(ctx, "exec", query, args)
	if err != nil {
		return nil, err
	}
	return driver.RowsAffected(a.affected), nil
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
