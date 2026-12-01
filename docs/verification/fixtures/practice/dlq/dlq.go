// Package dlq is the reference solution for a practice task: a consumer that retries temporary
// errors, sends a message it cannot process to a dead-letter queue and parks its key.
package dlq

import (
	"context"
	"errors"
	"fmt"
	"time"
)

var (
	// ErrPermanent marks an error that a retry cannot fix; the handler wraps it with %w.
	ErrPermanent = errors.New("permanent failure")
	// ErrKeyParked is the DLQ reason for a message whose key already has a message in the DLQ.
	ErrKeyParked = errors.New("key parked")
)

type Message struct {
	Key    string
	Offset int64
	Value  []byte
}

// Consumer reads messages one by one. All functions must be set; MaxAttempts below 1 means 1.
type Consumer struct {
	Handle      func(ctx context.Context, m Message) error
	PublishDLQ  func(ctx context.Context, m Message, reason error) error
	Commit      func(offset int64)
	MaxAttempts int
	Backoff     func(attempt int) time.Duration
	Sleep       func(ctx context.Context, d time.Duration) error
}

// Run processes messages until in is closed (nil) or ctx is done (its error). It stops with an
// error, without committing, when the DLQ refuses a message: the message must not be lost.
func (c *Consumer) Run(ctx context.Context, in <-chan Message) error {
	parked := map[string]bool{}
	for {
		select {
		case <-ctx.Done():
			return ctx.Err()
		case m, ok := <-in:
			if !ok {
				return nil
			}
			if err := c.process(ctx, m, parked); err != nil {
				return err
			}
			c.Commit(m.Offset)
		}
	}
}

// process returns nil once the message has an outcome: handled or published to the DLQ.
func (c *Consumer) process(ctx context.Context, m Message, parked map[string]bool) error {
	if parked[m.Key] {
		return c.deadLetter(ctx, m, fmt.Errorf("key %q: %w", m.Key, ErrKeyParked), parked)
	}
	attempts := max(c.MaxAttempts, 1)
	for attempt := 1; ; attempt++ {
		err := c.Handle(ctx, m)
		if err == nil {
			return nil
		}
		if errors.Is(err, ErrPermanent) || attempt == attempts {
			return c.deadLetter(ctx, m, fmt.Errorf("attempt %d of %d: %w", attempt, attempts, err), parked)
		}
		if err := c.Sleep(ctx, c.Backoff(attempt)); err != nil {
			return err
		}
	}
}

// deadLetter publishes the message with its reason and parks the key, so later messages
// of the key do not overtake it.
func (c *Consumer) deadLetter(ctx context.Context, m Message, reason error, parked map[string]bool) error {
	if err := c.PublishDLQ(ctx, m, reason); err != nil {
		return fmt.Errorf("offset %d: publish to DLQ: %w", m.Offset, err)
	}
	parked[m.Key] = true
	return nil
}
