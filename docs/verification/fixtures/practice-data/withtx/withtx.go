// Package withtx is the reference solution for the practice task: one transaction per call —
// Commit when the work succeeds, Rollback on an error or a panic, and every statement on the transaction.
package withtx

import (
	"context"
	"database/sql"
	"fmt"
)

// WithTx runs fn in one transaction: Commit if fn succeeds, Rollback otherwise, also on panic.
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

// Transfer moves amount between accounts in one transaction.
func Transfer(ctx context.Context, db *sql.DB, from, to string, amount int64) error {
	return WithTx(ctx, db, func(tx *sql.Tx) error {
		if _, err := tx.ExecContext(ctx, `UPDATE accounts SET balance = balance - $2 WHERE id = $1`, from, amount); err != nil {
			return fmt.Errorf("debit %s: %w", from, err)
		}
		if _, err := tx.ExecContext(ctx, `UPDATE accounts SET balance = balance + $2 WHERE id = $1`, to, amount); err != nil {
			return fmt.Errorf("credit %s: %w", to, err)
		}
		return nil
	})
}
