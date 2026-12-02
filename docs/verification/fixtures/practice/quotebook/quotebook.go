// Package quotebook is the reference solution for a practice task: a quote replaced as a whole with
// atomic.Pointer, so a reader never sees half of one quote and half of another, and a fallback
// quote computed once with sync.OnceValue.
package quotebook

import (
	"errors"
	"sync"
	"sync/atomic"
)

// Quote is a bid and an ask in minor units. It is never changed after Update stores it: readers
// keep the pointer they loaded.
type Quote struct {
	Bid, Ask int64
}

// ErrCrossed means a quote whose bid is above its ask.
var ErrCrossed = errors.New("bid above ask")

// Book keeps the current quote. Load and Update are safe from many goroutines.
type Book struct {
	cur      atomic.Pointer[Quote]
	fallback func() Quote
}

// NewBook returns a book with the quote q. fallback is called once, on the first call of
// Fallback, not here.
func NewBook(q Quote, fallback func() Quote) *Book {
	b := &Book{fallback: sync.OnceValue(fallback)}
	b.cur.Store(&q)
	return b
}

// Load returns the current quote: Bid and Ask come from one Update.
func (b *Book) Load() Quote { return *b.cur.Load() }

// Update replaces the whole quote. A crossed quote is rejected and the book keeps the old one.
func (b *Book) Update(q Quote) error {
	if q.Bid > q.Ask {
		return ErrCrossed
	}
	b.cur.Store(&q)
	return nil
}

// Fallback returns the fallback quote, computing it on the first call only.
func (b *Book) Fallback() Quote { return b.fallback() }
