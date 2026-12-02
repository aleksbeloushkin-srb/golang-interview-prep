// Package peak is the reference solution for the practice task: the largest
// value seen by many goroutines, kept in one atomic.Int64 by a compare-and-swap loop.
package peak

import "sync/atomic"

// Peak keeps the largest value passed to Observe. Values are non-negative; the
// zero Peak is ready to use and holds 0. It is safe for concurrent use.
type Peak struct {
	v atomic.Int64
}

// Observe raises the peak to x if x is larger. Load, compare and Store would be
// three steps: another goroutine may store a larger value between them, and the
// Store would overwrite it. CompareAndSwap stores x only if the value is still
// the one compared with; if another goroutine got there first, compare again.
func (p *Peak) Observe(x int64) {
	for {
		cur := p.v.Load()
		if x <= cur || p.v.CompareAndSwap(cur, x) {
			return
		}
	}
}

// Load returns the largest value observed so far.
func (p *Peak) Load() int64 { return p.v.Load() }
