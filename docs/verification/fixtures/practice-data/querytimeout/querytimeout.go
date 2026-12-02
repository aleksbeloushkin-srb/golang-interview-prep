// Package querytimeout is the reference solution for a practice task: a query waits for the
// database at most QueryTimeout, and less if the caller gives up first.
package querytimeout

import (
	"context"
	"database/sql"
	"fmt"
	"time"
)

// QueryTimeout bounds one balance query.
const QueryTimeout = 2 * time.Second

// Balance reads a balance; it waits for the database at most QueryTimeout, and less if ctx ends first.
func Balance(ctx context.Context, db *sql.DB, id string) (int64, error) {
	ctx, cancel := context.WithTimeout(ctx, QueryTimeout)
	defer cancel()
	var b int64
	if err := db.QueryRowContext(ctx, `SELECT balance FROM accounts WHERE id = $1`, id).Scan(&b); err != nil {
		return 0, fmt.Errorf("balance of %s: %w", id, err)
	}
	return b, nil
}
