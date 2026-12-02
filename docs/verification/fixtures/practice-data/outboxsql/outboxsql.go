// Package outboxsql is the reference solution for the practice task: a transfer and its event
// in one transaction, and a relay that marks an event only after the broker took it.
package outboxsql

import (
	"context"
	"database/sql"
	"errors"
	"fmt"
)

// WithTx runs fn in one transaction: Commit if fn succeeds, Rollback otherwise, also on panic.
// It is the WithTx of the transactions task.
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

// TransferWithEvent moves money and writes the event to the outbox in the same transaction:
// either both are there, or neither is.
func TransferWithEvent(ctx context.Context, db *sql.DB, from, to string, amount int64) error {
	return WithTx(ctx, db, func(tx *sql.Tx) error {
		if _, err := tx.ExecContext(ctx, `UPDATE accounts SET balance = balance - $2 WHERE id = $1`, from, amount); err != nil {
			return fmt.Errorf("debit %s: %w", from, err)
		}
		if _, err := tx.ExecContext(ctx, `UPDATE accounts SET balance = balance + $2 WHERE id = $1`, to, amount); err != nil {
			return fmt.Errorf("credit %s: %w", to, err)
		}
		payload := fmt.Sprintf(`{"from":%q,"to":%q,"amount":%d}`, from, to, amount)
		if _, err := tx.ExecContext(ctx, `INSERT INTO outbox (topic, payload) VALUES ($1, $2)`, "transfers", payload); err != nil {
			return fmt.Errorf("outbox: %w", err)
		}
		return nil
	})
}

// Publisher sends one event to the broker.
type Publisher interface {
	Publish(ctx context.Context, id int64, payload string) error
}

// RelayOnce publishes the oldest unpublished event and marks it; false — nothing to publish.
// A mark that fails after Publish returns (false, err): the event went out, stays unmarked and goes out again.
// It marks only after the broker confirmed: a crash in between publishes the event again (at-least-once).
func RelayOnce(ctx context.Context, db *sql.DB, pub Publisher) (bool, error) {
	var id int64
	var payload string
	err := db.QueryRowContext(ctx, `SELECT id, payload FROM outbox WHERE published_at IS NULL ORDER BY id LIMIT 1`).Scan(&id, &payload)
	if errors.Is(err, sql.ErrNoRows) {
		return false, nil
	}
	if err != nil {
		return false, fmt.Errorf("next event: %w", err)
	}
	if err := pub.Publish(ctx, id, payload); err != nil {
		return false, fmt.Errorf("publish event %d: %w", id, err)
	}
	if _, err := db.ExecContext(ctx, `UPDATE outbox SET published_at = now() WHERE id = $1`, id); err != nil {
		return false, fmt.Errorf("mark event %d: %w", id, err)
	}
	return true, nil
}
