// Package getaccount is the reference solution for a practice task: one row by ID, where a missing
// row becomes a domain error and every other failure keeps its cause.
package getaccount

import (
	"context"
	"database/sql"
	"errors"
	"fmt"
)

type Account struct {
	ID      string
	Owner   string
	Balance int64
}

// ErrAccountNotFound means there is no account with this ID.
var ErrAccountNotFound = errors.New("account not found")

// GetAccount reads one account. No row — the zero Account and an error that wraps ErrAccountNotFound;
// other errors keep their cause and are not reported as «not found».
func GetAccount(ctx context.Context, db *sql.DB, id string) (Account, error) {
	var a Account
	err := db.QueryRowContext(ctx, `SELECT id, owner, balance FROM accounts WHERE id = $1`, id).Scan(&a.ID, &a.Owner, &a.Balance)
	if errors.Is(err, sql.ErrNoRows) {
		return Account{}, fmt.Errorf("get account %s: %w", id, ErrAccountNotFound)
	}
	if err != nil {
		return Account{}, fmt.Errorf("get account %s: %w", id, err)
	}
	return a, nil
}
