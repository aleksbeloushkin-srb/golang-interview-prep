// Package once is variation В1 of the sync track: a Once of one's own, built
// like sync.Once — a fast path on atomic.Bool and a slow path under a mutex.
package once

import (
	"sync"
	"sync/atomic"
)

// Once runs f once. Do returns only after f has finished, for every caller.
type Once struct {
	done atomic.Bool
	mu   sync.Mutex
}

// Do calls f if no call of Do has run it yet. The fast path returns at once
// when done is set; the slow path takes the mutex, so a second caller waits
// until the first call of f is over, and done is set only after f returns.
func (o *Once) Do(f func()) {
	if o.done.Load() {
		return
	}
	o.mu.Lock()
	defer o.mu.Unlock()
	if !o.done.Load() {
		defer o.done.Store(true)
		f()
	}
}
