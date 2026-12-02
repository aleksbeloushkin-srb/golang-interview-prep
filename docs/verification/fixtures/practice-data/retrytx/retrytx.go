// Package retrytx is the reference solution for the practice task: retry the whole transaction
// on a serialization failure or a deadlock, with a growing pause and a way out on ctx.
package retrytx

import (
	"context"
	"database/sql"
	"errors"
	"fmt"
	"time"
)

// WithTx runs fn in one transaction: Commit if fn succeeds, Rollback otherwise, also on panic.
// It is the WithTx of the previous task.
func WithTx(ctx context.Context, db *sql.DB, fn func(*sql.Tx) error) error {
	tx, err := db.BeginTx(ctx, nil)
	if err != nil {
		return fmt.Errorf("begin: %w", err)
	}
	defer tx.Rollback() // after Commit it does nothing
	if err := fn(tx); err != nil {
		return err
	}
	if err := tx.Commit(); err != nil {
		return fmt.Errorf("commit: %w", err)
	}
	return nil
}

// retryable SQLSTATE codes: serialization failure and deadlock — the whole transaction may succeed on a retry.
var retryable = map[string]bool{"40001": true, "40P01": true}

func isRetryable(err error) bool {
	var s interface{ SQLState() string }
	return errors.As(err, &s) && retryable[s.SQLState()]
}

// RetryTx runs fn in a fresh transaction up to attempts times while the failure is retryable,
// waiting 10ms, 20ms, … between attempts.
func RetryTx(ctx context.Context, db *sql.DB, attempts int, fn func(*sql.Tx) error) error {
	var err error
	for i := range attempts {
		if i > 0 {
			select {
			case <-time.After(time.Duration(i) * 10 * time.Millisecond):
			case <-ctx.Done():
				return fmt.Errorf("retry: %w", ctx.Err())
			}
		}
		if err = WithTx(ctx, db, fn); err == nil || !isRetryable(err) {
			return err
		}
	}
	return fmt.Errorf("after %d attempts: %w", attempts, err)
}
