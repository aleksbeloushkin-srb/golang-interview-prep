// Package rowsiter is the reference solution for a practice task: rows as an iter.Seq2 stream that
// closes them when the consumer stops early and reports an error as the last pair.
package rowsiter

import (
	"context"
	"database/sql"
	"fmt"
	"iter"
)

type Transfer struct {
	ID     string
	Amount int64
}

// All streams transfers without loading them all; an error comes as the last pair.
// Leaving the loop early (break) closes the rows.
func All(ctx context.Context, db *sql.DB) iter.Seq2[Transfer, error] {
	return func(yield func(Transfer, error) bool) {
		rows, err := db.QueryContext(ctx, `SELECT id, amount FROM transfers ORDER BY id`)
		if err != nil {
			yield(Transfer{}, fmt.Errorf("all transfers: %w", err))
			return
		}
		defer rows.Close()
		for rows.Next() {
			var t Transfer
			if err := rows.Scan(&t.ID, &t.Amount); err != nil {
				yield(Transfer{}, fmt.Errorf("all transfers: %w", err))
				return
			}
			if !yield(t, nil) {
				return
			}
		}
		if err := rows.Err(); err != nil {
			yield(Transfer{}, fmt.Errorf("all transfers: %w", err))
		}
	}
}
