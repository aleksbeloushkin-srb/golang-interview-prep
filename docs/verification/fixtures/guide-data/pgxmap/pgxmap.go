// Package pgxmap is the pgx side of the guide «database/sql за 10 минут»: the same reads as package sqlguide,
// written with pgxpool, as in the week 7 project and the PostgreSQL katas.
package pgxmap

import (
	"context"
	"errors"
	"fmt"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

// ErrAccountNotFound means there is no account with this ID.
var ErrAccountNotFound = errors.New("account not found")

// Account is one row of the accounts table; db tags name the columns for RowToStructByName.
type Account struct {
	ID      string `db:"id"`
	Owner   string `db:"owner"`
	Balance int64  `db:"balance"`
}

// GetAccount: the same QueryRow and Scan; pgx.ErrNoRows also matches sql.ErrNoRows.
func GetAccount(ctx context.Context, pool *pgxpool.Pool, id string) (Account, error) {
	var a Account
	err := pool.QueryRow(ctx,
		`SELECT id, owner, balance FROM accounts WHERE id = $1`, id,
	).Scan(&a.ID, &a.Owner, &a.Balance)
	if errors.Is(err, pgx.ErrNoRows) {
		return Account{}, fmt.Errorf("account %s: %w", id, ErrAccountNotFound)
	}
	if err != nil {
		return Account{}, fmt.Errorf("get account %s: %w", id, err)
	}
	return a, nil
}

// ListAccounts: CollectRows closes rows and checks their error itself; an empty result is []Account{}.
func ListAccounts(ctx context.Context, pool *pgxpool.Pool, owner string) ([]Account, error) {
	rows, err := pool.Query(ctx,
		`SELECT id, owner, balance FROM accounts WHERE owner = $1 ORDER BY id`, owner)
	if err != nil {
		return nil, fmt.Errorf("list accounts: %w", err)
	}
	return pgx.CollectRows(rows, pgx.RowToStructByName[Account])
}
