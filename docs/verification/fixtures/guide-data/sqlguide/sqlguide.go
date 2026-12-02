// Package sqlguide holds the code of the guide «database/sql за 10 минут»: every code block of the guide is a
// verbatim part of this file, and sqlguide_test.go runs it on a scripted fake driver.
package sqlguide

import (
	"context"
	"database/sql"
	"errors"
	"fmt"
	"time"
)

// ErrAccountNotFound means there is no account with this ID.
var ErrAccountNotFound = errors.New("account not found")

// Account is one row of the accounts table.
type Account struct {
	ID      string
	Owner   string
	Balance int64
}

// OpenPool opens the pool once at start-up and checks it: Open itself may not connect.
func OpenPool(ctx context.Context, driverName, dsn string) (*sql.DB, error) {
	db, err := sql.Open(driverName, dsn)
	if err != nil {
		return nil, fmt.Errorf("open: %w", err)
	}
	db.SetMaxOpenConns(20) // example values: size them to the database
	db.SetMaxIdleConns(20)
	db.SetConnMaxLifetime(30 * time.Minute)

	ctx, cancel := context.WithTimeout(ctx, 5*time.Second)
	defer cancel()
	if err := db.PingContext(ctx); err != nil {
		db.Close()
		return nil, fmt.Errorf("ping: %w", err)
	}
	return db, nil
}

// GetAccount reads one row; no row becomes the domain error.
func GetAccount(ctx context.Context, db *sql.DB, id string) (Account, error) {
	var a Account
	err := db.QueryRowContext(ctx,
		`SELECT id, owner, balance FROM accounts WHERE id = $1`, id,
	).Scan(&a.ID, &a.Owner, &a.Balance)
	if errors.Is(err, sql.ErrNoRows) {
		return Account{}, fmt.Errorf("account %s: %w", id, ErrAccountNotFound)
	}
	if err != nil {
		return Account{}, fmt.Errorf("get account %s: %w", id, err)
	}
	return a, nil
}

// ListAccounts reads many rows: Close on every path, Err after the loop.
func ListAccounts(ctx context.Context, db *sql.DB, owner string) ([]Account, error) {
	rows, err := db.QueryContext(ctx,
		`SELECT id, owner, balance FROM accounts WHERE owner = $1 ORDER BY id`, owner)
	if err != nil {
		return nil, fmt.Errorf("list accounts: %w", err)
	}
	defer rows.Close()

	accounts := []Account{}
	for rows.Next() {
		var a Account
		if err := rows.Scan(&a.ID, &a.Owner, &a.Balance); err != nil {
			return nil, fmt.Errorf("scan account: %w", err)
		}
		accounts = append(accounts, a)
	}
	if err := rows.Err(); err != nil {
		return nil, fmt.Errorf("list accounts: %w", err)
	}
	return accounts, nil
}

// Profile has columns that may be NULL.
type Profile struct {
	ID       string
	Nickname sql.Null[string] // NULL → Valid == false
	ClosedAt *time.Time       // NULL → nil
}

// GetProfile scans nullable columns.
func GetProfile(ctx context.Context, db *sql.DB, id string) (Profile, error) {
	var p Profile
	err := db.QueryRowContext(ctx,
		`SELECT id, nickname, closed_at FROM profiles WHERE id = $1`, id,
	).Scan(&p.ID, &p.Nickname, &p.ClosedAt)
	if err != nil {
		return Profile{}, fmt.Errorf("get profile %s: %w", id, err)
	}
	return p, nil
}

// Rename changes a row; zero affected rows means there was no such account.
func Rename(ctx context.Context, db *sql.DB, id, owner string) error {
	res, err := db.ExecContext(ctx, `UPDATE accounts SET owner = $1 WHERE id = $2`, owner, id)
	if err != nil {
		return fmt.Errorf("rename %s: %w", id, err)
	}
	n, err := res.RowsAffected()
	if err != nil {
		return fmt.Errorf("rename %s: %w", id, err)
	}
	if n == 0 {
		return fmt.Errorf("account %s: %w", id, ErrAccountNotFound)
	}
	return nil
}

// Move shows the transaction API only: balance checks and lock order are week 8.
func Move(ctx context.Context, db *sql.DB, from, to string, amount int64) error {
	tx, err := db.BeginTx(ctx, nil)
	if err != nil {
		return fmt.Errorf("begin: %w", err)
	}
	defer tx.Rollback() // after Commit it returns sql.ErrTxDone and changes nothing

	if _, err := tx.ExecContext(ctx,
		`UPDATE accounts SET balance = balance - $1 WHERE id = $2`, amount, from); err != nil {
		return fmt.Errorf("debit %s: %w", from, err)
	}
	if _, err := tx.ExecContext(ctx,
		`UPDATE accounts SET balance = balance + $1 WHERE id = $2`, amount, to); err != nil {
		return fmt.Errorf("credit %s: %w", to, err)
	}
	if err := tx.Commit(); err != nil {
		return fmt.Errorf("commit: %w", err)
	}
	return nil
}
