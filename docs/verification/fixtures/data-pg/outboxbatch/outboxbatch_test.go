//go:build pgdb

package outboxbatch

import (
	"context"
	"errors"
	"fmt"
	"os"
	"sort"
	"sync"
	"testing"
	"time"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

// testPool gives the test its own schema in the database from DATABASE_URL; the schema is dropped
// at the end. The tests build only with -tags pgdb, so go-prep's CI without a database skips the package;
// with the tag and without DATABASE_URL the test fails with a hint: see compose.yaml.
func testPool(t *testing.T) *pgxpool.Pool {
	t.Helper()
	url := os.Getenv("DATABASE_URL")
	if url == "" {
		t.Fatal("DATABASE_URL is not set, the test needs PostgreSQL: docker compose -f <this kata>/compose.yaml up -d --wait, " +
			"then DATABASE_URL='postgres://prep:prep@localhost:55432/prep?sslmode=disable' go test -tags pgdb -race ./<this kata>/")
	}
	ctx := context.Background()
	admin, err := pgx.Connect(ctx, url)
	if err != nil {
		t.Fatalf("connect: %v", err)
	}
	schema := fmt.Sprintf("kata_%d", time.Now().UnixNano())
	if _, err := admin.Exec(ctx, "CREATE SCHEMA "+schema); err != nil {
		t.Fatal(err)
	}
	cfg, err := pgxpool.ParseConfig(url)
	if err != nil {
		t.Fatal(err)
	}
	cfg.ConnConfig.RuntimeParams["search_path"] = schema
	pool, err := pgxpool.NewWithConfig(ctx, cfg)
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() {
		pool.Close()
		admin.Exec(ctx, "DROP SCHEMA "+schema+" CASCADE")
		admin.Close(ctx)
	})
	if _, err := pool.Exec(ctx, `CREATE TABLE outbox (
		id bigserial PRIMARY KEY,
		payload text NOT NULL,
		published_at timestamptz
	)`); err != nil {
		t.Fatal(err)
	}
	return pool
}

func fill(t *testing.T, pool *pgxpool.Pool, n int) {
	t.Helper()
	if _, err := pool.Exec(context.Background(), `INSERT INTO outbox (payload) SELECT 'event ' || g FROM generate_series(1, $1) g`, n); err != nil {
		t.Fatal(err)
	}
}

// broker records what it got; a slow Publish widens the window in which two relays meet.
type broker struct {
	mu   sync.Mutex
	got  []int64
	slow time.Duration
	fail map[int64]bool
}

func (b *broker) Publish(_ context.Context, id int64, _ string) error {
	time.Sleep(b.slow)
	b.mu.Lock()
	defer b.mu.Unlock()
	if b.fail[id] {
		delete(b.fail, id) // fails once
		return errors.New("broker unavailable")
	}
	b.got = append(b.got, id)
	return nil
}

// drain runs RelayBatch until the outbox is empty.
func drain(ctx context.Context, pool *pgxpool.Pool, pub Publisher, limit int) error {
	for {
		n, err := RelayBatch(ctx, pool, pub, limit)
		if err != nil || n == 0 {
			return err
		}
	}
}

func TestTwoRelaysSendEachEventOnce(t *testing.T) {
	pool := testPool(t)
	fill(t, pool, 100)
	b := &broker{slow: time.Millisecond}
	ctx, cancel := context.WithTimeout(context.Background(), 30*time.Second)
	defer cancel()
	var wg sync.WaitGroup
	errs := make([]error, 2)
	for i := range 2 {
		wg.Go(func() { errs[i] = drain(ctx, pool, b, 10) })
	}
	wg.Wait()
	if err := errors.Join(errs...); err != nil {
		t.Fatal(err)
	}
	sort.Slice(b.got, func(i, j int) bool { return b.got[i] < b.got[j] })
	for i, id := range b.got {
		if id != int64(i+1) {
			t.Fatalf("the broker got %d events, want ids 1…100 once each; first wrong at position %d: %d", len(b.got), i, id)
		}
	}
	if len(b.got) != 100 {
		t.Fatalf("the broker got %d events, want 100", len(b.got))
	}
}

// meeting holds each relay's first Publish, up to 3 s, until the other relay publishes too:
// both are inside a batch at once only if the second one did not wait for the first one's locks.
type meeting struct {
	mu   sync.Mutex
	n    int
	both chan struct{}
}

func (m *meeting) arrive() {
	m.mu.Lock()
	m.n++
	if m.n == 2 {
		close(m.both)
	}
	m.mu.Unlock()
	select {
	case <-m.both:
	case <-time.After(3 * time.Second):
	}
}

type relay struct {
	m     *meeting
	first sync.Once
	b     *broker
}

func (r *relay) Publish(ctx context.Context, id int64, payload string) error {
	r.first.Do(r.m.arrive)
	return r.b.Publish(ctx, id, payload)
}

func TestRelaysDoNotWaitForEachOther(t *testing.T) {
	pool := testPool(t)
	fill(t, pool, 20)
	b := &broker{}
	m := &meeting{both: make(chan struct{})}
	ctx, cancel := context.WithTimeout(context.Background(), 30*time.Second)
	defer cancel()
	start := time.Now()
	var wg sync.WaitGroup
	for range 2 {
		r := &relay{m: m, b: b}
		wg.Go(func() {
			if _, err := RelayBatch(ctx, pool, r, 10); err != nil {
				t.Error(err)
			}
		})
	}
	wg.Wait()
	if took := time.Since(start); took > 2*time.Second {
		t.Fatalf("two batches of 10 took %v: the second relay waited for the first one's locked rows", took)
	}
	if len(b.got) != 20 {
		t.Fatalf("the broker got %d events, want 20 from two batches", len(b.got))
	}
}

func TestBrokerFailureMarksNothing(t *testing.T) {
	pool := testPool(t)
	fill(t, pool, 5)
	b := &broker{fail: map[int64]bool{3: true}}
	ctx, cancel := context.WithTimeout(context.Background(), 30*time.Second)
	defer cancel()
	if _, err := RelayBatch(ctx, pool, b, 10); err == nil {
		t.Fatal("the broker failed on event 3: want an error")
	}
	var marked int
	pool.QueryRow(ctx, `SELECT count(*) FROM outbox WHERE published_at IS NOT NULL`).Scan(&marked)
	if marked != 0 {
		t.Fatalf("%d events marked after a failed batch, want 0: the batch is one transaction", marked)
	}
	// The next run sends everything: 1 and 2 again — at-least-once.
	if err := drain(ctx, pool, b, 10); err != nil {
		t.Fatal(err)
	}
	if fmt.Sprint(b.got) != "[1 2 1 2 3 4 5]" {
		t.Fatalf("published %v, want [1 2 1 2 3 4 5]: the first batch stopped at 3, the second sent all in id order", b.got)
	}
}
