// Package lease is the reference solution for the practice task: a relay leases a batch of the
// outbox with one UPDATE instead of holding a transaction open while it publishes.
package lease

import (
	"context"
	"fmt"
	"slices"
	"time"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

// Event is one outbox row handed to a relay.
type Event struct {
	ID      int64
	Payload string
}

// Claim leases up to limit of the oldest unpublished events that nobody holds at now, until
// now+lease, and returns them in id order. The lease is committed at once: the relay publishes
// outside any transaction, and if it dies, the events come back when the lease runs out. Time is
// the caller's clock, not the database's now(): a relay and its test agree on what «now» is.
func Claim(ctx context.Context, pool *pgxpool.Pool, now time.Time, limit int, lease time.Duration) ([]Event, error) {
	rows, _ := pool.Query(ctx, `UPDATE outbox SET claimed_until = $1
		WHERE id IN (
			SELECT id FROM outbox
			WHERE published_at IS NULL AND (claimed_until IS NULL OR claimed_until <= $2)
			ORDER BY id LIMIT $3
			FOR UPDATE SKIP LOCKED
		)
		RETURNING id, payload`, now.Add(lease), now, limit)
	events, err := pgx.CollectRows(rows, pgx.RowToStructByPos[Event])
	if err != nil {
		return nil, fmt.Errorf("claim: %w", err)
	}
	slices.SortFunc(events, func(a, b Event) int { return int(a.ID - b.ID) }) // RETURNING has no order
	return events, nil
}

// MarkPublished records that the broker accepted the event at the caller's time at.
func MarkPublished(ctx context.Context, pool *pgxpool.Pool, id int64, at time.Time) error {
	if _, err := pool.Exec(ctx, `UPDATE outbox SET published_at = $2 WHERE id = $1`, id, at); err != nil {
		return fmt.Errorf("mark event %d: %w", id, err)
	}
	return nil
}

// Release gives an unpublished event back at once, without waiting for its lease to run out.
func Release(ctx context.Context, pool *pgxpool.Pool, id int64) error {
	if _, err := pool.Exec(ctx, `UPDATE outbox SET claimed_until = NULL WHERE id = $1 AND published_at IS NULL`, id); err != nil {
		return fmt.Errorf("release event %d: %w", id, err)
	}
	return nil
}
