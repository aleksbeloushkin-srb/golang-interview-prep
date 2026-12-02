package peak

import (
	"sync"
	"testing"
)

func TestObserveKeepsTheLargest(t *testing.T) {
	var p Peak
	if got := p.Load(); got != 0 {
		t.Fatalf("zero Peak: Load() = %d, want 0", got)
	}
	for _, x := range []int64{3, 9, 7, 9, 0} {
		p.Observe(x)
	}
	if got := p.Load(); got != 9 {
		t.Fatalf("after Observe 3, 9, 7, 9, 0: Load() = %d, want 9", got)
	}
}

// Eight goroutines observe interleaved values; the largest is known. A load, a
// comparison and a separate store lose an update when another goroutine stores
// in between, and -race stays silent: every access is atomic. Only the result shows it.
func TestNoUpdateIsLost(t *testing.T) {
	const goroutines, values = 8, 2000
	want := int64((values-1)*goroutines + goroutines - 1)
	for round := range 50 {
		var p Peak
		var wg sync.WaitGroup
		for g := range goroutines {
			wg.Add(1)
			go func() {
				defer wg.Done()
				for i := range values {
					p.Observe(int64(i*goroutines + g))
				}
			}()
		}
		wg.Wait()
		if got := p.Load(); got != want {
			t.Fatalf("round %d: Load() = %d, want %d: a larger value was overwritten by a smaller one", round, got, want)
		}
	}
}
