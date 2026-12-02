package registry

import (
	"errors"
	"fmt"
	"sync"
	"testing"
	"time"
)

func TestAddAndLen(t *testing.T) {
	r := New()
	if err := r.Add("alice", 1); err != nil {
		t.Fatalf("Add(alice) = %v, want nil", err)
	}
	err := r.Add("alice", 2)
	if !errors.Is(err, ErrExists) {
		t.Fatalf("second Add(alice) = %v, want an error that wraps ErrExists", err)
	}
	if err := r.Add("bob", 3); err != nil {
		t.Fatalf("Add(bob) = %v, want nil", err)
	}
	if n := r.Len(); n != 2 {
		t.Fatalf("Len() = %d, want 2", n)
	}
}

// Eight goroutines add names while another one reads Len. Without the mutex,
// -race reports the map access, or the runtime stops with concurrent map writes.
func TestConcurrentAdd(t *testing.T) {
	r := New()
	stop := make(chan struct{})
	reader := make(chan struct{})
	go func() {
		defer close(reader)
		for {
			select {
			case <-stop:
				return
			default:
				r.Len()
			}
		}
	}()
	var wg sync.WaitGroup
	for g := range 8 {
		wg.Add(1)
		go func() {
			defer wg.Done()
			for i := range 500 {
				if err := r.Add(fmt.Sprint(g, "-", i), i); err != nil {
					t.Errorf("Add: %v", err)
					return
				}
			}
		}()
	}
	wg.Wait()
	close(stop)
	<-reader
	if n := r.Len(); n != 4000 {
		t.Fatalf("Len() = %d after 8 goroutines × 500 names, want 4000", n)
	}
}

// After a failed Add the registry must still work. A return on the error path
// before Unlock leaves the mutex locked, and the next Add waits forever.
// synctest does not see a sync.Mutex wait, so the test waits with a timeout.
func TestWorksAfterError(t *testing.T) {
	r := New()
	if err := r.Add("alice", 1); err != nil {
		t.Fatal(err)
	}
	done := make(chan error, 1)
	go func() {
		if err := r.Add("alice", 2); !errors.Is(err, ErrExists) {
			done <- fmt.Errorf("second Add(alice) = %v, want ErrExists", err)
			return
		}
		done <- r.Add("bob", 3)
	}()
	select {
	case err := <-done:
		if err != nil {
			t.Fatal(err)
		}
	case <-time.After(2 * time.Second):
		t.Fatal("Add after an error is stuck: is the mutex unlocked on the error path?")
	}
}
