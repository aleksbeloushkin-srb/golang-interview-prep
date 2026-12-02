package lazyload

import (
	"errors"
	"runtime"
	"sync"
	"sync/atomic"
	"testing"
)

// Fifty goroutines call Get at once. The loader waits until all of them have
// called Get, so a check outside the lock lets several of them load.
func TestOneLoadForManyCallers(t *testing.T) {
	const callers = 50
	var started, calls atomic.Int32
	l := New(func() (Config, error) {
		calls.Add(1)
		for started.Load() < callers {
			runtime.Gosched()
		}
		return Config{"prod"}, nil
	})
	var wg sync.WaitGroup
	for range callers {
		wg.Add(1)
		go func() {
			defer wg.Done()
			started.Add(1)
			if c, err := l.Get(); err != nil || c.Name != "prod" {
				t.Errorf("Get() = %+v, %v; want prod", c, err)
			}
		}()
	}
	wg.Wait()
	if n := calls.Load(); n != 1 {
		t.Fatalf("load called %d times for %d callers, want 1", n, callers)
	}
	if _, err := l.Get(); err != nil || calls.Load() != 1 {
		t.Fatalf("Get after a success: err %v, load called %d times; want the stored config", err, calls.Load())
	}
}

func TestRetryAfterError(t *testing.T) {
	errDown := errors.New("config server down")
	var calls int
	l := New(func() (Config, error) {
		calls++
		if calls == 1 {
			return Config{}, errDown
		}
		return Config{"prod"}, nil
	})
	if _, err := l.Get(); !errors.Is(err, errDown) {
		t.Fatalf("first Get: err = %v, want the load error", err)
	}
	c, err := l.Get()
	if err != nil || c.Name != "prod" {
		t.Fatalf("Get after the server came back = %+v, %v; want prod — a failed load must not be remembered", c, err)
	}
	if calls != 2 {
		t.Fatalf("load called %d times, want 2: one failure, one success", calls)
	}
}
