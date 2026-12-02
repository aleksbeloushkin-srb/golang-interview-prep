// Package keyset is the reference solution for the practice task: a page of an account's transfers,
// newest first, with an opaque keyset cursor instead of OFFSET.
package keyset

import (
	"context"
	"encoding/base64"
	"errors"
	"fmt"
	"strconv"
	"strings"
	"time"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

// Transfer is one row of the account's history.
type Transfer struct {
	ID        string
	AccountID string
	Amount    int64
	CreatedAt time.Time
}

// ErrBadCursor means the cursor was not made by Page.
var ErrBadCursor = errors.New("bad cursor")

// Page returns up to limit transfers of the account, newest first: by created_at, then by id,
// both descending. An empty cursor starts at the newest; next is the cursor of the following
// page, empty when there are no more rows.
func Page(ctx context.Context, pool *pgxpool.Pool, accountID, cursor string, limit int) ([]Transfer, string, error) {
	const cols = `SELECT id::text, account_id, amount, created_at FROM transfers`
	var rows pgx.Rows
	var err error
	if cursor == "" {
		rows, err = pool.Query(ctx, cols+` WHERE account_id = $1
			ORDER BY created_at DESC, id DESC LIMIT $2`, accountID, limit+1)
	} else {
		at, id, derr := decode(cursor)
		if derr != nil {
			return nil, "", derr
		}
		// The row comparison keeps ties on created_at: rows with the same time go on by id.
		rows, err = pool.Query(ctx, cols+` WHERE account_id = $1 AND (created_at, id) < ($2, $3::uuid)
			ORDER BY created_at DESC, id DESC LIMIT $4`, accountID, at, id, limit+1)
	}
	if err != nil {
		return nil, "", fmt.Errorf("page: %w", err)
	}
	items, err := pgx.CollectRows(rows, pgx.RowToStructByPos[Transfer])
	if err != nil {
		return nil, "", fmt.Errorf("page: %w", err)
	}
	// One row more than asked says whether there is a next page.
	if len(items) <= limit {
		return items, "", nil
	}
	items = items[:limit]
	last := items[limit-1]
	return items, encode(last.CreatedAt, last.ID), nil
}

// The cursor is opaque to the caller: the time in microseconds, as PostgreSQL stores it, and the id.
func encode(at time.Time, id string) string {
	return base64.RawURLEncoding.EncodeToString([]byte(strconv.FormatInt(at.UnixMicro(), 10) + "|" + id))
}

func decode(cursor string) (time.Time, string, error) {
	raw, err := base64.RawURLEncoding.DecodeString(cursor)
	if err != nil {
		return time.Time{}, "", fmt.Errorf("%w: %v", ErrBadCursor, err)
	}
	micros, id, ok := strings.Cut(string(raw), "|")
	usec, err := strconv.ParseInt(micros, 10, 64)
	if !ok || err != nil || len(id) != 36 {
		return time.Time{}, "", ErrBadCursor
	}
	return time.UnixMicro(usec), id, nil
}
