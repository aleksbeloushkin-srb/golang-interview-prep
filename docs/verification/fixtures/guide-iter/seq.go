// Package guideiter holds the code of the guide "Iterators"; example_test.go checks every output.
package guideiter

import "iter"

// Countdown yields n, n-1, …, 1 and stops as soon as the loop leaves early.
func Countdown(n int) iter.Seq[int] {
	return func(yield func(int) bool) {
		for i := n; i > 0; i-- {
			if !yield(i) {
				return
			}
		}
	}
}

// Enumerate pairs every value of seq with its position, starting at 0.
func Enumerate[V any](seq iter.Seq[V]) iter.Seq2[int, V] {
	return func(yield func(int, V) bool) {
		i := 0
		for v := range seq {
			if !yield(i, v) {
				return
			}
			i++
		}
	}
}
