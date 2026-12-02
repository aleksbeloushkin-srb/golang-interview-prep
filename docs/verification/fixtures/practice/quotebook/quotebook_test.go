package quotebook

import (
	"errors"
	"sync"
	"sync/atomic"
	"testing"
)

func noFallback() Quote { panic("Fallback is not used in this test") }

// A feed flips between two valid quotes while a reader checks on every Load that it got one of
// them. Fields stored separately let the reader see Bid of one quote and Ask of the other.
func TestReadersNeverSeeAMix(t *testing.T) {
	b := NewBook(Quote{100, 101}, noFallback)
	stop := make(chan struct{})
	var wg sync.WaitGroup
	wg.Add(1)
	go func() {
		defer wg.Done()
		for i := 0; ; i++ {
			select {
			case <-stop:
				return
			default:
			}
			q := Quote{100, 101}
			if i%2 == 0 {
				q = Quote{200, 201}
			}
			if err := b.Update(q); err != nil {
				t.Errorf("Update(%+v) = %v", q, err)
				return
			}
		}
	}()
	bad := 0
	var example Quote
	for range 200_000 {
		if q := b.Load(); q != (Quote{100, 101}) && q != (Quote{200, 201}) {
			bad++
			example = q
		}
	}
	close(stop)
	wg.Wait()
	if bad > 0 {
		t.Fatalf("%d reads saw a quote that was never stored, for example %+v: half of one quote and half of another", bad, example)
	}
}

func TestUpdateRejectsCrossedQuote(t *testing.T) {
	b := NewBook(Quote{100, 101}, noFallback)
	if err := b.Update(Quote{105, 103}); !errors.Is(err, ErrCrossed) {
		t.Fatalf("Update({105 103}) = %v, want ErrCrossed", err)
	}
	if got := b.Load(); got != (Quote{100, 101}) {
		t.Fatalf("after a rejected Update Load() = %+v, want {100 101}", got)
	}
	if err := b.Update(Quote{102, 102}); err != nil {
		t.Fatalf("Update({102 102}) = %v: a bid equal to the ask is a valid quote", err)
	}
	if got := b.Load(); got != (Quote{102, 102}) {
		t.Fatalf("Load() = %+v, want {102 102}", got)
	}
}

// The quote passed to Update is copied: changing the caller's variable later does not change the book.
func TestUpdateKeepsItsOwnCopy(t *testing.T) {
	b := NewBook(Quote{100, 101}, noFallback)
	q := Quote{110, 111}
	if err := b.Update(q); err != nil {
		t.Fatal(err)
	}
	q.Bid = 999
	if got := b.Load(); got != (Quote{110, 111}) {
		t.Fatalf("Load() = %+v after the caller changed its variable, want {110 111}", got)
	}
}

func TestFallbackOnceOnFirstUse(t *testing.T) {
	var calls atomic.Int32
	b := NewBook(Quote{100, 101}, func() Quote {
		calls.Add(1)
		return Quote{9_950, 10_050}
	})
	if n := calls.Load(); n != 0 {
		t.Fatalf("NewBook called the fallback %d times: it must wait for the first Fallback()", n)
	}
	var wg sync.WaitGroup
	for range 50 {
		wg.Add(1)
		go func() {
			defer wg.Done()
			if got := b.Fallback(); got != (Quote{9_950, 10_050}) {
				t.Errorf("Fallback() = %+v", got)
			}
		}()
	}
	wg.Wait()
	if n := calls.Load(); n != 1 {
		t.Fatalf("the fallback was computed %d times by 50 goroutines, want once", n)
	}
}
