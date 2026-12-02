package loader

import (
	"context"
	"errors"
	"sync"
	"sync/atomic"
	"testing"
	"testing/synctest"
)

// 100 callers ask for the same key while the backend is slow: the backend is called once and
// every caller gets the value.
func TestOneFetchForManyCallers(t *testing.T) {
	synctest.Test(t, func(t *testing.T) {
		var calls atomic.Int32
		release := make(chan struct{})
		l := New(func(key string) (string, error) {
			calls.Add(1)
			<-release
			return "v:" + key, nil
		})
		var wg sync.WaitGroup
		results := make([]string, 100)
		for i := range 100 {
			wg.Add(1)
			go func() {
				defer wg.Done()
				v, err := l.Get(context.Background(), "k")
				if err != nil {
					t.Errorf("caller %d: %v", i, err)
				}
				results[i] = v
			}()
		}
		synctest.Wait() // every caller is waiting, the backend is blocked
		close(release)
		wg.Wait()
		if n := calls.Load(); n != 1 {
			t.Fatalf("the backend was called %d times for one key, want 1", n)
		}
		for i, v := range results {
			if v != "v:k" {
				t.Fatalf("caller %d got %q, want %q", i, v, "v:k")
			}
		}
	})
}

// A caller that gives up stops waiting at once and gets ctx.Err(), while the load is still running.
func TestCallerCanStopWaiting(t *testing.T) {
	synctest.Test(t, func(t *testing.T) {
		release := make(chan struct{})
		l := New(func(key string) (string, error) {
			<-release
			return "v", nil
		})
		ctx, cancel := context.WithCancel(context.Background())
		errc := make(chan error, 1)
		go func() { _, err := l.Get(ctx, "k"); errc <- err }()
		synctest.Wait()
		cancel()
		synctest.Wait()
		select {
		case err := <-errc:
			if !errors.Is(err, context.Canceled) {
				t.Errorf("the cancelled caller got %v, want context.Canceled", err)
			}
		default:
			t.Error("the cancelled caller is still waiting for the load")
		}
		close(release)
	})
}

// The error of a shared load goes to everyone who waited for it; the next call loads again.
func TestErrorIsSharedThenRetried(t *testing.T) {
	synctest.Test(t, func(t *testing.T) {
		var calls atomic.Int32
		release := make(chan struct{})
		down := errors.New("backend down")
		l := New(func(key string) (string, error) {
			if calls.Add(1) == 1 {
				<-release
				return "", down
			}
			return "v", nil
		})
		var wg sync.WaitGroup
		errs := make([]error, 5)
		for i := range 5 {
			wg.Add(1)
			go func() { defer wg.Done(); _, errs[i] = l.Get(context.Background(), "k") }()
		}
		synctest.Wait()
		close(release)
		wg.Wait()
		for i, err := range errs {
			if !errors.Is(err, down) {
				t.Fatalf("caller %d got %v, want the shared error %q", i, err, down)
			}
		}
		if v, err := l.Get(context.Background(), "k"); err != nil || v != "v" {
			t.Fatalf("the next Get = %q, %v; want a new load and %q", v, err, "v")
		}
		if n := calls.Load(); n != 2 {
			t.Fatalf("%d loads, want 2: one shared, one after the error", n)
		}
	})
}

// Different keys load separately, and a call made after a load has finished loads again:
// singleflight only joins calls that overlap.
func TestSequentialCallsLoadAgain(t *testing.T) {
	var calls atomic.Int32
	l := New(func(key string) (string, error) { calls.Add(1); return key, nil })
	for _, k := range []string{"a", "b", "a"} {
		if v, err := l.Get(context.Background(), k); err != nil || v != k {
			t.Fatalf("Get(%q) = %q, %v", k, v, err)
		}
	}
	if n := calls.Load(); n != 3 {
		t.Fatalf("three sequential calls made %d loads, want 3: this is not a cache", n)
	}
}
