package rwcache

import (
	"strconv"
	"sync"
	"testing"
	"time"
)

func TestGetSetDefault(t *testing.T) {
	c := New()
	c.Set("a", 1)
	if v, ok := c.Get("a"); !ok || v != 1 {
		t.Fatalf("Get(a) = %d, %v; want 1, true", v, ok)
	}
	if v := c.GetOrDefault("a", 7); v != 1 {
		t.Fatalf("GetOrDefault(a, 7) = %d, want 1", v)
	}
	if v := c.GetOrDefault("b", 7); v != 7 {
		t.Fatalf("GetOrDefault(b, 7) = %d, want 7", v)
	}
	if n := c.Len(); n != 1 {
		t.Fatalf("Len() = %d, want 1", n)
	}
}

// Four readers call Get, GetOrDefault and Len while a writer sets 20000 values.
// A read lock taken twice in one call deadlocks as soon as the writer waits
// between the two RLock calls: a waiting Lock blocks new readers. synctest does
// not see a sync.RWMutex wait, so the test gives the work 5 seconds; -race sees
// a read or a write without the lock.
func TestReadersAndWriter(t *testing.T) {
	c := New()
	stop := make(chan struct{})
	done := make(chan struct{})
	var wg sync.WaitGroup
	for r := range 4 {
		wg.Add(1)
		go func() {
			defer wg.Done()
			for i := 0; ; i++ {
				select {
				case <-stop:
					return
				default:
				}
				k := strconv.Itoa((i + r) % 16)
				switch i % 3 {
				case 0:
					c.GetOrDefault(k, -1)
				case 1:
					c.Get(k)
				default:
					c.Len()
				}
			}
		}()
	}
	go func() {
		for i := range 20000 {
			c.Set(strconv.Itoa(i%16), i)
		}
		close(stop)
		wg.Wait()
		close(done)
	}()
	select {
	case <-done:
	case <-time.After(5 * time.Second):
		t.Fatal("readers and the writer are stuck: is a read lock taken twice in one call?")
	}
	if n := c.Len(); n != 16 {
		t.Fatalf("Len() = %d, want 16", n)
	}
}
