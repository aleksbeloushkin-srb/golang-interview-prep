//go:build go1.27

package guideiter

import "iter"

// Stream is a sequence with chainable adapters. Map has its own type parameter U:
// a generic method needs Go 1.27.
type Stream[V any] iter.Seq[V]

func (s Stream[V]) Filter(keep func(V) bool) Stream[V] {
	return func(yield func(V) bool) {
		for v := range s {
			if keep(v) && !yield(v) {
				return
			}
		}
	}
}

func (s Stream[V]) Map[U any](f func(V) U) Stream[U] {
	return func(yield func(U) bool) {
		for v := range s {
			if !yield(f(v)) {
				return
			}
		}
	}
}
