// Package v3 is the sync track variation В3: exchange rates under sync.RWMutex where Convert
// reads two rates under one read lock. Taking the read lock a second time inside Convert hangs
// as soon as a writer waits between the two RLock calls.
package v3

import (
	"fmt"
	"sync"
)

// Rates maps a currency to its price in micro-units of a base currency.
type Rates struct {
	mu sync.RWMutex
	m  map[string]int64
}

func New() *Rates { return &Rates{m: map[string]int64{}} }

func (r *Rates) Set(cur string, micro int64) {
	r.mu.Lock()
	defer r.mu.Unlock()
	r.m[cur] = micro
}

func (r *Rates) Rate(cur string) (int64, bool) {
	r.mu.RLock()
	defer r.mu.RUnlock()
	return r.rate(cur)
}

// rate expects the caller to hold the lock: it never locks again.
func (r *Rates) rate(cur string) (int64, bool) {
	v, ok := r.m[cur]
	return v, ok
}

// Convert reads both rates under one read lock: calling Rate here would take RLock twice.
func (r *Rates) Convert(amount int64, from, to string) (int64, error) {
	r.mu.RLock()
	defer r.mu.RUnlock()
	f, ok1 := r.rate(from)
	t, ok2 := r.rate(to)
	if !ok1 || !ok2 || t == 0 {
		return 0, fmt.Errorf("convert %s to %s: no rate", from, to)
	}
	return amount * f / t, nil
}
