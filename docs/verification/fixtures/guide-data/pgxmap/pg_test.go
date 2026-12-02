//go:build pgdb

package pgxmap

// Run against a real PostgreSQL: docker run -d --rm --name guide-pg -e POSTGRES_PASSWORD=prep -p 55499:5432 postgres:16-alpine
// DATABASE_URL='postgres://postgres:prep@localhost:55499/postgres?sslmode=disable' go test -tags pgdb -count=1 .

import (
	"context"
	"database/sql"
	"errors"
	"os"
	"strings"
	"testing"

	"github.com/jackc/pgx/v5/pgxpool"
	_ "github.com/jackc/pgx/v5/stdlib"
)

func TestOnPostgres(t *testing.T) {
	url := os.Getenv("DATABASE_URL")
	if url == "" {
		t.Fatal("DATABASE_URL is not set")
	}
	ctx := context.Background()
	pool, err := pgxpool.New(ctx, url)
	if err != nil {
		t.Fatal(err)
	}
	defer pool.Close()
	if _, err := pool.Exec(ctx, `DROP TABLE IF EXISTS accounts, profiles;
		CREATE TABLE accounts (id text PRIMARY KEY, owner text NOT NULL, balance bigint NOT NULL);
		CREATE TABLE profiles (id text PRIMARY KEY, nickname text);
		INSERT INTO accounts VALUES ('A', 'Ann', 1250), ('B', 'Ann', 5);
		INSERT INTO profiles VALUES ('A', NULL)`); err != nil {
		t.Fatal(err)
	}

	if a, err := GetAccount(ctx, pool, "A"); err != nil || a.Balance != 1250 {
		t.Fatalf("GetAccount A = %+v, %v", a, err)
	}
	if _, err := GetAccount(ctx, pool, "Z"); !errors.Is(err, ErrAccountNotFound) {
		t.Fatalf("GetAccount Z: %v", err)
	}
	if got, err := ListAccounts(ctx, pool, "Ann"); err != nil || len(got) != 2 {
		t.Fatalf("ListAccounts Ann = %+v, %v", got, err)
	}
	if got, err := ListAccounts(ctx, pool, "Nobody"); err != nil || got == nil || len(got) != 0 {
		t.Fatalf("ListAccounts Nobody = %#v, %v; want []Account{}", got, err)
	}

	// pgx reads NULL into a pointer or any sql.Scanner, sql.Null[T] included.
	var ptr *string
	var nn sql.Null[string]
	if err := pool.QueryRow(ctx, `SELECT nickname, nickname FROM profiles WHERE id = $1`, "A").Scan(&ptr, &nn); err != nil || ptr != nil || nn.Valid {
		t.Fatalf("pgx NULL into *string and sql.Null[string]: %v %+v %v", ptr, nn, err)
	}

	// database/sql over the pgx driver: the same rules as on the runner's fake driver.
	db, err := sql.Open("pgx", url)
	if err != nil {
		t.Fatal(err)
	}
	defer db.Close()
	var nick string
	err = db.QueryRowContext(ctx, `SELECT nickname FROM profiles WHERE id = $1`, "A").Scan(&nick)
	if err == nil || !strings.Contains(err.Error(), "converting NULL to string is unsupported") {
		t.Fatalf("NULL into string: %v", err)
	}
	var n sql.Null[string]
	if err := db.QueryRowContext(ctx, `SELECT nickname FROM profiles WHERE id = $1`, "A").Scan(&n); err != nil || n.Valid {
		t.Fatalf("NULL into sql.Null[string]: %+v, %v", n, err)
	}
	err = db.QueryRowContext(ctx, `SELECT id FROM accounts WHERE id = $1`, "Z").Scan(&nick)
	if !errors.Is(err, sql.ErrNoRows) {
		t.Fatalf("no row via database/sql: %v", err)
	}
	res, err := db.ExecContext(ctx, `UPDATE accounts SET owner = $1 WHERE id = $2`, "Bob", "Z")
	if err != nil {
		t.Fatal(err)
	}
	if n, err := res.RowsAffected(); err != nil || n != 0 {
		t.Fatalf("RowsAffected = %d, %v", n, err)
	}
	if _, err := res.LastInsertId(); err == nil {
		t.Fatal("LastInsertId works on PostgreSQL? The guide says to use RETURNING")
	} else {
		t.Logf("LastInsertId: %v", err)
	}

	// A closed port: the error shows up on Ping, not on Open.
	bad, err := sql.Open("pgx", "postgres://postgres:prep@127.0.0.1:1/postgres?sslmode=disable&connect_timeout=2")
	if err != nil {
		t.Fatalf("Open must not connect: %v", err)
	}
	defer bad.Close()
	err = bad.PingContext(ctx)
	if err == nil {
		t.Fatal("Ping to a closed port succeeded")
	}
	t.Logf("Ping to a closed port: %v", err)
}
