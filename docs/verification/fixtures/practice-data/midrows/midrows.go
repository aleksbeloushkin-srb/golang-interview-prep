// Package midrows is the reference solution for a practice task: the loop over rows ends with
// rows.Err, so a connection broken in the middle is an error, not a shorter list.
package midrows

import (
	"context"
	"database/sql"
	"fmt"
)

type Transfer struct {
	ID     string `json:"id"`
	Amount int64  `json:"amount"`
}

// ListTransfers returns the transfers of an account; none — an empty, non-nil slice;
// an error — nil and the error, so a partial list never looks complete.
func ListTransfers(ctx context.Context, db *sql.DB, accountID string) ([]Transfer, error) {
	rows, err := db.QueryContext(ctx, `SELECT id, amount FROM transfers WHERE account_id = $1 ORDER BY id`, accountID)
	if err != nil {
		return nil, fmt.Errorf("list transfers of %s: %w", accountID, err)
	}
	defer rows.Close()
	out := []Transfer{}
	for rows.Next() {
		var t Transfer
		if err := rows.Scan(&t.ID, &t.Amount); err != nil {
			return nil, fmt.Errorf("list transfers of %s: %w", accountID, err)
		}
		out = append(out, t)
	}
	if err := rows.Err(); err != nil {
		return nil, fmt.Errorf("list transfers of %s: %w", accountID, err)
	}
	return out, nil
}
