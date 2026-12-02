// Package detached is the reference solution for a practice task: an outcome is written even after
// the client has gone, with its own deadline.
package detached

import (
	"context"
	"database/sql"
	"fmt"
	"time"
)

// SettleTimeout bounds writing an outcome after the request has ended.
const SettleTimeout = 5 * time.Second

// FinishPayment records the outcome even when the client has already gone: the money has moved,
// so the status must not stay «in progress». The write keeps ctx values but not its cancellation.
func FinishPayment(ctx context.Context, db *sql.DB, id, status string) error {
	ctx, cancel := context.WithTimeout(context.WithoutCancel(ctx), SettleTimeout)
	defer cancel()
	if _, err := db.ExecContext(ctx, `UPDATE payments SET status = $2 WHERE id = $1`, id, status); err != nil {
		return fmt.Errorf("finish payment %s: %w", id, err)
	}
	return nil
}
