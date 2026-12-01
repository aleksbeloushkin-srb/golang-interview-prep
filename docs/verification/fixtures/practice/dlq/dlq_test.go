package dlq

import (
	"context"
	"errors"
	"fmt"
	"reflect"
	"testing"
	"time"
)

var errTemp = errors.New("broker timeout")

type dead struct {
	m      Message
	reason error
}

// rig records what the consumer does; Run is called in the test goroutine, so no locks are needed.
type rig struct {
	handled  []int64
	dlq      []dead
	commits  []int64
	sleeps   []time.Duration
	dlqErr   error
	consumer *Consumer
}

func newRig(maxAttempts int, handle func(m Message, attempt int) error) *rig {
	r := &rig{}
	attempts := map[int64]int{}
	r.consumer = &Consumer{
		Handle: func(_ context.Context, m Message) error {
			attempts[m.Offset]++
			r.handled = append(r.handled, m.Offset)
			return handle(m, attempts[m.Offset])
		},
		PublishDLQ: func(_ context.Context, m Message, reason error) error {
			if r.dlqErr != nil {
				return r.dlqErr
			}
			r.dlq = append(r.dlq, dead{m, reason})
			return nil
		},
		Commit:      func(offset int64) { r.commits = append(r.commits, offset) },
		MaxAttempts: maxAttempts,
		Backoff:     func(attempt int) time.Duration { return time.Duration(attempt) * 10 * time.Millisecond },
		Sleep: func(_ context.Context, d time.Duration) error {
			r.sleeps = append(r.sleeps, d)
			return nil
		},
	}
	return r
}

func feed(ms ...Message) <-chan Message {
	in := make(chan Message, len(ms))
	for _, m := range ms {
		in <- m
	}
	close(in)
	return in
}

func msg(key string, offset int64) Message {
	return Message{Key: key, Offset: offset, Value: []byte(fmt.Sprintf("%s#%d", key, offset))}
}

func (r *rig) run(t *testing.T, ms ...Message) error {
	t.Helper()
	done := make(chan error, 1)
	go func() { done <- r.consumer.Run(context.Background(), feed(ms...)) }()
	select {
	case err := <-done:
		return err
	case <-time.After(5 * time.Second):
		t.Fatal("Run did not return after the channel was closed")
		return nil
	}
}

func TestRetryThenSuccess(t *testing.T) {
	r := newRig(5, func(_ Message, attempt int) error {
		if attempt < 3 {
			return errTemp
		}
		return nil
	})
	if err := r.run(t, msg("K", 1)); err != nil {
		t.Fatalf("Run: %v", err)
	}
	if len(r.handled) != 3 || len(r.dlq) != 0 {
		t.Fatalf("handled %v, DLQ %v; want three calls and no DLQ", r.handled, r.dlq)
	}
	if want := []time.Duration{10 * time.Millisecond, 20 * time.Millisecond}; !reflect.DeepEqual(r.sleeps, want) {
		t.Fatalf("pauses %v, want Backoff(1) and Backoff(2) = %v", r.sleeps, want)
	}
	if !reflect.DeepEqual(r.commits, []int64{1}) {
		t.Fatalf("commits %v, want [1] after the success", r.commits)
	}
}

func TestPermanentErrorIsNotRetried(t *testing.T) {
	r := newRig(5, func(Message, int) error { return fmt.Errorf("account closed: %w", ErrPermanent) })
	if err := r.run(t, msg("K", 1)); err != nil {
		t.Fatalf("Run: %v", err)
	}
	if len(r.handled) != 1 || len(r.sleeps) != 0 {
		t.Fatalf("handled %d times with pauses %v; a wrapped ErrPermanent must not be retried", len(r.handled), r.sleeps)
	}
	if len(r.dlq) != 1 || !errors.Is(r.dlq[0].reason, ErrPermanent) {
		t.Fatalf("DLQ %v; want the message with a reason that wraps ErrPermanent", r.dlq)
	}
	if !reflect.DeepEqual(r.commits, []int64{1}) {
		t.Fatalf("commits %v, want [1] after the DLQ", r.commits)
	}
}

func TestAttemptsRunOut(t *testing.T) {
	r := newRig(3, func(Message, int) error { return errTemp })
	if err := r.run(t, msg("K", 1)); err != nil {
		t.Fatalf("Run: %v", err)
	}
	if len(r.handled) != 3 {
		t.Fatalf("handled %d times, want exactly MaxAttempts = 3", len(r.handled))
	}
	if len(r.sleeps) != 2 {
		t.Fatalf("pauses %v; want two — none after the last attempt", r.sleeps)
	}
	if len(r.dlq) != 1 || !errors.Is(r.dlq[0].reason, errTemp) {
		t.Fatalf("DLQ %v; want the message with a reason that wraps the last error", r.dlq)
	}
	if !reflect.DeepEqual(r.commits, []int64{1}) {
		t.Fatalf("commits %v, want [1]", r.commits)
	}

	one := newRig(0, func(Message, int) error { return errTemp })
	if err := one.run(t, msg("K", 1)); err != nil || len(one.handled) != 1 || len(one.dlq) != 1 {
		t.Fatalf("MaxAttempts 0: err %v, handled %v, DLQ %v; want one attempt, then DLQ", err, one.handled, one.dlq)
	}
}

func TestKeyParked(t *testing.T) {
	r := newRig(3, func(m Message, _ int) error {
		if m.Offset == 1 {
			return fmt.Errorf("bad payload: %w", ErrPermanent)
		}
		return nil
	})
	if err := r.run(t, msg("K", 1), msg("K", 2), msg("J", 3)); err != nil {
		t.Fatalf("Run: %v", err)
	}
	if !reflect.DeepEqual(r.handled, []int64{1, 3}) {
		t.Fatalf("handled %v; want [1 3]: K#2 is parked without calling Handle, J#1 is processed", r.handled)
	}
	if len(r.dlq) != 2 || r.dlq[1].m.Offset != 2 || !errors.Is(r.dlq[1].reason, ErrKeyParked) {
		t.Fatalf("DLQ %v; want K#1, then K#2 with a reason that wraps ErrKeyParked", r.dlq)
	}
	if !reflect.DeepEqual(r.commits, []int64{1, 2, 3}) {
		t.Fatalf("commits %v, want [1 2 3]", r.commits)
	}
}

func TestDLQFailureStopsWithoutCommit(t *testing.T) {
	errDown := errors.New("dlq topic unavailable")
	r := newRig(2, func(m Message, _ int) error {
		if m.Offset == 2 {
			return ErrPermanent
		}
		return nil
	})
	r.dlqErr = errDown
	err := r.run(t, msg("K", 1), msg("K", 2), msg("K", 3))
	if !errors.Is(err, errDown) {
		t.Fatalf("Run returned %v; want the error of PublishDLQ", err)
	}
	if !reflect.DeepEqual(r.commits, []int64{1}) {
		t.Fatalf("commits %v; want [1]: offset 2 is not committed, so the message is read again", r.commits)
	}
	if !reflect.DeepEqual(r.handled, []int64{1, 2}) {
		t.Fatalf("handled %v; want [1 2]: Run stops at the failed message", r.handled)
	}
}

func TestCancelDuringPause(t *testing.T) {
	ctx, cancel := context.WithCancel(context.Background())
	defer cancel()
	r := newRig(5, func(Message, int) error { return errTemp })
	r.consumer.Backoff = func(int) time.Duration { return time.Hour }
	r.consumer.Sleep = func(ctx context.Context, d time.Duration) error {
		cancel() // the service stops while the consumer waits
		select {
		case <-ctx.Done():
			return ctx.Err()
		case <-time.After(d):
			return nil
		}
	}
	done := make(chan error, 1)
	go func() { done <- r.consumer.Run(ctx, feed(msg("K", 1), msg("K", 2))) }()
	select {
	case err := <-done:
		if !errors.Is(err, context.Canceled) {
			t.Fatalf("Run returned %v, want context.Canceled", err)
		}
	case <-time.After(5 * time.Second):
		t.Fatal("Run did not return after cancellation during the pause")
	}
	if len(r.commits) != 0 || len(r.dlq) != 0 || len(r.handled) != 1 {
		t.Fatalf("commits %v, DLQ %v, handled %v; want nothing committed or dead-lettered after one attempt", r.commits, r.dlq, r.handled)
	}
}

func TestCommitOrder(t *testing.T) {
	r := newRig(3, func(m Message, attempt int) error {
		switch {
		case m.Key == "P":
			return ErrPermanent
		case m.Key == "T" && attempt == 1:
			return errTemp
		case m.Key == "D":
			return errTemp
		}
		return nil
	})
	var ms []Message
	for i, key := range []string{"A", "T", "P", "B", "P", "D", "A", "T", "D", "B"} {
		ms = append(ms, msg(key, int64(100+i)))
	}
	if err := r.run(t, ms...); err != nil {
		t.Fatalf("Run: %v", err)
	}
	var want []int64
	for _, m := range ms {
		want = append(want, m.Offset)
	}
	if !reflect.DeepEqual(r.commits, want) {
		t.Fatalf("commits %v; want every offset once, in order: %v", r.commits, want)
	}
	if len(r.dlq) != 4 {
		t.Fatalf("DLQ %v; want P twice and D twice", r.dlq)
	}
}
