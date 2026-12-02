package v4

import (
	"errors"
	"slices"
	"sync"
	"sync/atomic"
	"testing"
)

func TestOneLoadForManyCallers(t *testing.T) {
	var calls atomic.Int32
	c := New(func() ([]string, error) { calls.Add(1); return []string{"EUR", "USD"}, nil })
	var wg sync.WaitGroup
	for range 50 {
		wg.Add(1)
		go func() {
			defer wg.Done()
			if list, err := c.Get(); err != nil || !slices.Equal(list, []string{"EUR", "USD"}) {
				t.Errorf("Get() = %v, %v", list, err)
			}
		}()
	}
	wg.Wait()
	if n := calls.Load(); n != 1 {
		t.Fatalf("load called %d times, want 1", n)
	}
}

// The provider is down for the first call and back for the second: the second call must load again.
func TestLoadsAgainAfterError(t *testing.T) {
	down := true
	c := New(func() ([]string, error) {
		if down {
			return nil, errors.New("provider down")
		}
		return []string{"EUR"}, nil
	})
	if _, err := c.Get(); err == nil {
		t.Fatal("first Get: want the load error")
	}
	down = false
	if list, err := c.Get(); err != nil || !slices.Equal(list, []string{"EUR"}) {
		t.Fatalf("Get after the provider came back = %v, %v; want [EUR] — the error of the first load was remembered", list, err)
	}
}
