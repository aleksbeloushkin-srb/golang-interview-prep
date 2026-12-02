package lockorder

import (
	"sync"
	"testing"
	"time"
)

// Two goroutines move money A→B and B→A, 5000 times each. Locks taken in the
// order of the call deadlock: each goroutine holds one mutex and waits for the
// other. synctest does not see a sync.Mutex wait, so the test gives the work 2 seconds.
func TestOppositeTransfers(t *testing.T) {
	a, b := &Account{ID: 1, balance: 1000}, &Account{ID: 2, balance: 1000}
	done := make(chan struct{})
	go func() {
		var wg sync.WaitGroup
		for _, pair := range [][2]*Account{{a, b}, {b, a}} {
			wg.Add(1)
			go func() {
				defer wg.Done()
				for range 5000 {
					Transfer(pair[0], pair[1], 1)
				}
			}()
		}
		wg.Wait()
		close(done)
	}()
	select {
	case <-done:
	case <-time.After(2 * time.Second):
		t.Fatal("opposite transfers are stuck: are both mutexes taken in one fixed order?")
	}
	if got := a.Balance() + b.Balance(); got != 2000 {
		t.Fatalf("total = %d, want 2000", got)
	}
}
