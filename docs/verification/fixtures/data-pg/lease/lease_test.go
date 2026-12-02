//go:build pgdb

package lease

import (
	"context"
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
		published_at timestamptz,
		claimed_until timestamptz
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

// The caller's clock is far from the database's: a lease computed with now() of the database
// would look long expired.
var t0 = time.Date(2030, 1, 1, 12, 0, 0, 0, time.UTC)

// idsOf returns a function that lists the IDs of a Claim result and fails the test on its error.
func idsOf(t *testing.T) func([]Event, error) string {
	return func(events []Event, err error) string {
		t.Helper()
		if err != nil {
			t.Fatal(err)
		}
		out := make([]int64, len(events))
		for i, e := range events {
			out[i] = e.ID
		}
		return fmt.Sprint(out)
	}
}

func TestLeaseHidesEventsUntilItRunsOut(t *testing.T) {
	pool := testPool(t)
	ids := idsOf(t)
	fill(t, pool, 5)
	ctx := context.Background()
	if got := ids(Claim(ctx, pool, t0, 3, time.Minute)); got != "[1 2 3]" {
		t.Fatalf("first relay claimed %s, want [1 2 3]", got)
	}
	if got := ids(Claim(ctx, pool, t0.Add(30*time.Second), 10, time.Minute)); got != "[4 5]" {
		t.Fatalf("second relay 30s later claimed %s, want [4 5]: 1–3 are leased for a minute", got)
	}
	if got := ids(Claim(ctx, pool, t0.Add(61*time.Second), 10, time.Minute)); got != "[1 2 3]" {
		t.Fatalf("61s later claimed %s, want [1 2 3]: the first relay's lease ran out and nobody published them", got)
	}
}

func TestPublishedEventsAreNotClaimedAgain(t *testing.T) {
	pool := testPool(t)
	ids := idsOf(t)
	fill(t, pool, 5)
	ctx := context.Background()
	ids(Claim(ctx, pool, t0, 3, time.Minute))
	for _, id := range []int64{1, 2} {
		if err := MarkPublished(ctx, pool, id, t0.Add(time.Second)); err != nil {
			t.Fatal(err)
		}
	}
	if got := ids(Claim(ctx, pool, t0.Add(2*time.Minute), 10, time.Minute)); got != "[3 4 5]" {
		t.Fatalf("after 1 and 2 were published and the leases ran out, claimed %s, want [3 4 5]", got)
	}
}

func TestReleaseGivesTheEventBackAtOnce(t *testing.T) {
	pool := testPool(t)
	ids := idsOf(t)
	fill(t, pool, 3)
	ctx := context.Background()
	ids(Claim(ctx, pool, t0, 2, time.Minute))
	if err := Release(ctx, pool, 2); err != nil {
		t.Fatal(err)
	}
	if got := ids(Claim(ctx, pool, t0, 10, time.Minute)); got != "[2 3]" {
		t.Fatalf("after Release(2) claimed %s, want [2 3] without waiting for the lease", got)
	}
}

func TestTwoRelaysGetDisjointBatches(t *testing.T) {
	pool := testPool(t)
	fill(t, pool, 100)
	ctx, cancel := context.WithTimeout(context.Background(), 30*time.Second)
	defer cancel()
	var mu sync.Mutex
	var got []int64
	var wg sync.WaitGroup
	for range 2 {
		wg.Go(func() {
			for {
				events, err := Claim(ctx, pool, t0, 7, time.Minute)
				if err != nil {
					t.Error(err)
					return
				}
				if len(events) == 0 {
					return
				}
				mu.Lock()
				for _, e := range events {
					got = append(got, e.ID)
				}
				mu.Unlock()
			}
		})
	}
	wg.Wait()
	sort.Slice(got, func(i, j int) bool { return got[i] < got[j] })
	for i, id := range got {
		if id != int64(i+1) {
			t.Fatalf("two relays claimed %d events, want 1…100 once each; first wrong at position %d: %d", len(got), i, id)
		}
	}
	if len(got) != 100 {
		t.Fatalf("two relays claimed %d events, want 100", len(got))
	}
}
