//go:build pgdb

package keyset

import (
	"context"
	"errors"
	"fmt"
	"os"
	"slices"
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
	if _, err := pool.Exec(ctx, `CREATE TABLE transfers (
		id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
		account_id text NOT NULL,
		amount bigint NOT NULL,
		created_at timestamptz NOT NULL
	);
	CREATE INDEX transfers_account_time ON transfers (account_id, created_at DESC, id DESC)`); err != nil {
		t.Fatal(err)
	}
	return pool
}

var base = time.Date(2026, 12, 1, 10, 0, 0, 0, time.UTC)

// insert adds n transfers of the account: the i-th at base + step·i; amount is i.
func insert(t *testing.T, pool *pgxpool.Pool, account string, n int, step time.Duration) {
	t.Helper()
	for i := range n {
		if _, err := pool.Exec(context.Background(), `INSERT INTO transfers (account_id, amount, created_at) VALUES ($1, $2, $3)`,
			account, i, base.Add(step*time.Duration(i))); err != nil {
			t.Fatal(err)
		}
	}
}

// all reads every page and returns the ids in order and the page sizes.
func all(t *testing.T, pool *pgxpool.Pool, account string, limit int) ([]string, []int) {
	t.Helper()
	var ids []string
	var sizes []int
	cursor := ""
	for range 100 {
		items, next, err := Page(context.Background(), pool, account, cursor, limit)
		if err != nil {
			t.Fatal(err)
		}
		sizes = append(sizes, len(items))
		for _, it := range items {
			ids = append(ids, it.ID)
		}
		if next == "" {
			return ids, sizes
		}
		cursor = next
	}
	t.Fatal("more than 100 pages: the cursor does not move")
	return nil, nil
}

// want returns the account's ids in the expected order, read straight from the table.
func want(t *testing.T, pool *pgxpool.Pool, account string) []string {
	t.Helper()
	rows, _ := pool.Query(context.Background(), `SELECT id::text FROM transfers WHERE account_id = $1 ORDER BY created_at DESC, id DESC`, account)
	ids, err := pgx.CollectRows(rows, pgx.RowTo[string])
	if err != nil {
		t.Fatal(err)
	}
	return ids
}

func TestPages(t *testing.T) {
	pool := testPool(t)
	insert(t, pool, "A", 25, time.Minute)
	insert(t, pool, "B", 7, time.Minute)
	ids, sizes := all(t, pool, "A", 10)
	if fmt.Sprint(sizes) != "[10 10 5]" || !slices.Equal(ids, want(t, pool, "A")) {
		t.Fatalf("25 rows by 10: pages %v; want [10 10 5], every row of A once, newest first", sizes)
	}
}

func TestExactMultipleHasNoEmptyPage(t *testing.T) {
	pool := testPool(t)
	insert(t, pool, "A", 20, time.Minute)
	_, sizes := all(t, pool, "A", 10)
	if fmt.Sprint(sizes) != "[10 10]" {
		t.Fatalf("20 rows by 10: pages %v; want [10 10] — the second page already says there is no next", sizes)
	}
}

func TestInsertBetweenPages(t *testing.T) {
	pool := testPool(t)
	insert(t, pool, "A", 25, time.Minute)
	order := want(t, pool, "A")
	first, next, err := Page(context.Background(), pool, "A", "", 10)
	if err != nil || len(first) != 10 {
		t.Fatalf("first page: %d rows, %v", len(first), err)
	}
	// A new transfer arrives while the user reads the first page.
	if _, err := pool.Exec(context.Background(), `INSERT INTO transfers (account_id, amount, created_at) VALUES ('A', 999, $1)`, base.Add(time.Hour)); err != nil {
		t.Fatal(err)
	}
	second, _, err := Page(context.Background(), pool, "A", next, 10)
	if err != nil {
		t.Fatal(err)
	}
	var got []string
	for _, it := range second {
		got = append(got, it.ID)
	}
	if !slices.Equal(got, order[10:20]) {
		t.Fatalf("after an insert the second page must go on exactly after the first: no repeat and no skip")
	}
}

func TestSameTimeGoesOnByID(t *testing.T) {
	pool := testPool(t)
	insert(t, pool, "A", 12, 0) // twelve transfers in the same microsecond
	ids, sizes := all(t, pool, "A", 5)
	if fmt.Sprint(sizes) != "[5 5 2]" || !slices.Equal(ids, want(t, pool, "A")) {
		t.Fatalf("12 rows with one created_at by 5: pages %v; want [5 5 2] and nothing lost — ties go on by id", sizes)
	}
}

func TestBadCursor(t *testing.T) {
	pool := testPool(t)
	insert(t, pool, "A", 3, time.Minute)
	for _, c := range []string{"not-a-cursor", "MTIzfGFiYw"} { // garbage; base64 of "123|abc"
		if _, _, err := Page(context.Background(), pool, "A", c, 10); !errors.Is(err, ErrBadCursor) {
			t.Fatalf("cursor %q: %v, want an error that wraps ErrBadCursor", c, err)
		}
	}
}
