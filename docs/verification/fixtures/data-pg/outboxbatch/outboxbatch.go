// Package outboxbatch is the reference solution for the practice task: a relay that takes a batch
// of the outbox under row locks with SKIP LOCKED, so that two relays never send the same event.
package outboxbatch

import (
	"context"
	"fmt"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

// Publisher sends one event to the broker.
type Publisher interface {
	Publish(ctx context.Context, id int64, payload string) error
}

type event struct {
	ID      int64
	Payload string
}

// RelayBatch publishes up to limit of the oldest unpublished events and marks them, all in one
// transaction, and returns how many it sent. The rows stay locked until COMMIT; another relay
// skips them and takes the next ones. If the broker fails, nothing of the batch is marked and
// the events go out again later: at-least-once.
func RelayBatch(ctx context.Context, pool *pgxpool.Pool, pub Publisher, limit int) (int, error) {
	tx, err := pool.Begin(ctx)
	if err != nil {
		return 0, fmt.Errorf("begin: %w", err)
	}
	defer tx.Rollback(ctx) // after Commit it does nothing
	rows, _ := tx.Query(ctx, `SELECT id, payload FROM outbox WHERE published_at IS NULL
		ORDER BY id LIMIT $1 FOR UPDATE SKIP LOCKED`, limit)
	batch, err := pgx.CollectRows(rows, pgx.RowToStructByPos[event])
	if err != nil {
		return 0, fmt.Errorf("claim: %w", err)
	}
	if len(batch) == 0 {
		return 0, nil
	}
	ids := make([]int64, len(batch))
	for i, e := range batch {
		if err := pub.Publish(ctx, e.ID, e.Payload); err != nil {
			return 0, fmt.Errorf("publish event %d: %w", e.ID, err)
		}
		ids[i] = e.ID
	}
	if _, err := tx.Exec(ctx, `UPDATE outbox SET published_at = now() WHERE id = ANY($1)`, ids); err != nil {
		return 0, fmt.Errorf("mark: %w", err)
	}
	if err := tx.Commit(ctx); err != nil {
		return 0, fmt.Errorf("commit: %w", err)
	}
	return len(batch), nil
}
