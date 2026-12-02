package condqueue

import (
	"slices"
	"sync"
	"testing"
	"testing/synctest"
)

func TestOrder(t *testing.T) {
	q := New()
	for i := range 5 {
		q.Put(i)
	}
	for i := range 5 {
		if v := q.Get(); v != i {
			t.Fatalf("Get() = %d, want %d: the oldest item goes first", v, i)
		}
	}
}

// Get on an empty queue sleeps on the Cond; Put must wake it. A goroutine asleep on a Cond is
// durably blocked for synctest, so synctest.Wait returns once it sleeps.
func TestPutWakesWaitingGet(t *testing.T) {
	synctest.Test(t, func(t *testing.T) {
		q := New()
		got := make(chan int, 1)
		go func() { got <- q.Get() }()
		synctest.Wait() // Get is asleep in Wait
		select {
		case v := <-got:
			t.Fatalf("Get() returned %d from an empty queue", v)
		default:
		}
		q.Put(7)
		synctest.Wait()
		select {
		case v := <-got:
			if v != 7 {
				t.Fatalf("Get() = %d, want 7", v)
			}
		default:
			t.Fatal("Put(7) did not wake the waiting Get")
		}
	})
}

// Two Get wait on an empty queue; one Put wakes both (Broadcast). Only one may take the item; the
// other must go back to waiting. With "if" instead of "for" the second one reads from an empty slice.
func TestTwoWaitersOneItem(t *testing.T) {
	synctest.Test(t, func(t *testing.T) {
		q := New()
		var mu sync.Mutex
		var got []int
		for range 2 {
			go func() {
				v := q.Get()
				mu.Lock()
				got = append(got, v)
				mu.Unlock()
			}()
		}
		synctest.Wait() // both Get are asleep in Wait
		q.Put(1)
		synctest.Wait()
		mu.Lock()
		if !slices.Equal(got, []int{1}) {
			t.Errorf("after one Put: got %v, want exactly [1]", got)
		}
		mu.Unlock()
		q.Put(2)
		synctest.Wait()
		mu.Lock()
		defer mu.Unlock()
		if !slices.Equal(got, []int{1, 2}) {
			t.Fatalf("after the second Put: got %v, want [1 2]", got)
		}
	})
}

// Producers and consumers at once: every item is taken exactly once.
func TestEachItemOnce(t *testing.T) {
	const producers, perProducer = 8, 500
	q := New()
	var wg sync.WaitGroup
	for p := range producers {
		wg.Add(1)
		go func() {
			defer wg.Done()
			for i := range perProducer {
				q.Put(p*perProducer + i)
			}
		}()
	}
	seen := make([]int, producers*perProducer)
	var mu sync.Mutex
	var consumers sync.WaitGroup
	for range 4 {
		consumers.Add(1)
		go func() {
			defer consumers.Done()
			for range producers * perProducer / 4 {
				v := q.Get()
				mu.Lock()
				seen[v]++
				mu.Unlock()
			}
		}()
	}
	wg.Wait()
	consumers.Wait()
	for v, n := range seen {
		if n != 1 {
			t.Fatalf("item %d was taken %d times, want exactly once", v, n)
		}
	}
}
