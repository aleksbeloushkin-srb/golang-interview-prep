package once

import (
	"sync"
	"sync/atomic"
	"testing"
	"time"
)

func TestRunsOnce(t *testing.T) {
	var o Once
	var calls atomic.Int32
	var wg sync.WaitGroup
	for range 100 {
		wg.Add(1)
		go func() {
			defer wg.Done()
			o.Do(func() { calls.Add(1) })
		}()
	}
	wg.Wait()
	if n := calls.Load(); n != 1 {
		t.Fatalf("f ran %d times, want 1", n)
	}
}

// The first call of f blocks until the test releases it. A second Do must not
// return before that: whoever returns from Do may use what f prepared.
func TestSecondCallerWaitsForF(t *testing.T) {
	var o Once
	var value int
	started, release := make(chan struct{}), make(chan struct{})
	go o.Do(func() {
		close(started)
		<-release
		value = 42
	})
	<-started
	got := make(chan int, 1)
	go func() {
		o.Do(func() {})
		got <- value
	}()
	select {
	case v := <-got:
		t.Fatalf("second Do returned while f was still running and saw value %d, want it to wait", v)
	case <-time.After(100 * time.Millisecond):
	}
	close(release)
	if v := <-got; v != 42 {
		t.Fatalf("after f finished the second caller saw %d, want 42", v)
	}
}
