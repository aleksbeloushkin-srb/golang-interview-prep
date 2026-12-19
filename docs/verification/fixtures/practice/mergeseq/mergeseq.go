// Package mergeseq is the reference solution for practice task W4-6: merging two sorted
// sequences with iter.Pull and stopping both of them on every path.
package mergeseq

import (
	"cmp"
	"iter"
)

// Merge yields the values of two ascending sequences in ascending order.
func Merge[V cmp.Ordered](a, b iter.Seq[V]) iter.Seq[V] {
	return func(yield func(V) bool) {
		nextA, stopA := iter.Pull(a)
		defer stopA()
		nextB, stopB := iter.Pull(b)
		defer stopB()
		va, okA := nextA()
		vb, okB := nextB()
		for okA || okB {
			if okA && (!okB || va <= vb) {
				if !yield(va) {
					return
				}
				va, okA = nextA()
			} else {
				if !yield(vb) {
					return
				}
				vb, okB = nextB()
			}
		}
	}
}
