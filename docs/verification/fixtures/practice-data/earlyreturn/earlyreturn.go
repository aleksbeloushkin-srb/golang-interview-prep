// Package earlyreturn is the reference solution for a practice task: a loop over rows that returns
// early still gives the connection back to the pool.
package earlyreturn

import (
	"context"
	"database/sql"
	"fmt"
)

type Transfer struct {
	ID     string
	Amount int64
}

// FirstLarge returns the first transfer of at least min; it stops reading as soon as it finds one.
func FirstLarge(ctx context.Context, db *sql.DB, min int64) (Transfer, bool, error) {
	rows, err := db.QueryContext(ctx, `SELECT id, amount FROM transfers ORDER BY id`)
	if err != nil {
		return Transfer{}, false, fmt.Errorf("first large transfer: %w", err)
	}
	defer rows.Close()
	for rows.Next() {
		var t Transfer
		if err := rows.Scan(&t.ID, &t.Amount); err != nil {
			return Transfer{}, false, fmt.Errorf("first large transfer: %w", err)
		}
		if t.Amount >= min {
			return t, true, nil
		}
	}
	if err := rows.Err(); err != nil {
		return Transfer{}, false, fmt.Errorf("first large transfer: %w", err)
	}
	return Transfer{}, false, nil
}
