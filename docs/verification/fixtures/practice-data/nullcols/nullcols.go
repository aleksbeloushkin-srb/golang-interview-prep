// Package nullcols is the reference solution for a practice task: NULL columns become nil pointers
// or an invalid sql.Null, and a stored zero stays a value.
package nullcols

import (
	"context"
	"database/sql"
	"fmt"
	"time"
)

type Customer struct {
	ID       string
	Nickname *string
	ClosedAt *time.Time
	Score    sql.Null[int64]
}

// GetCustomer reads one customer; NULL columns become nil or an invalid Score.
func GetCustomer(ctx context.Context, db *sql.DB, id string) (Customer, error) {
	var c Customer
	err := db.QueryRowContext(ctx, `SELECT id, nickname, closed_at, score FROM customers WHERE id = $1`, id).
		Scan(&c.ID, &c.Nickname, &c.ClosedAt, &c.Score)
	if err != nil {
		return Customer{}, fmt.Errorf("get customer %s: %w", id, err)
	}
	return c, nil
}
