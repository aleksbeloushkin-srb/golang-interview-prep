// Package iterseq is the reference solution for practice task W4-5: push iterators that stop
// as soon as the consumer leaves the loop and can be ranged over again.
package iterseq

import (
	"iter"
	"maps"
	"strings"
)

// Set holds unique values, as in W4-2.
type Set[T comparable] struct {
	m map[T]struct{}
}

func NewSet[T comparable](items ...T) *Set[T] {
	s := &Set[T]{m: make(map[T]struct{}, len(items))}
	for _, v := range items {
		s.m[v] = struct{}{}
	}
	return s
}

// All returns an iterator over the elements of s in no particular order.
func (s *Set[T]) All() iter.Seq[T] {
	return maps.Keys(s.m)
}

// Filter yields the values of seq for which keep is true, reading seq only as far as the consumer goes.
func Filter[V any](seq iter.Seq[V], keep func(V) bool) iter.Seq[V] {
	return func(yield func(V) bool) {
		for v := range seq {
			if keep(v) && !yield(v) {
				return
			}
		}
	}
}

// Take yields at most the first n values of seq and never asks seq for more.
func Take[V any](seq iter.Seq[V], n int) iter.Seq[V] {
	return func(yield func(V) bool) {
		if n <= 0 {
			return
		}
		taken := 0
		for v := range seq {
			if !yield(v) {
				return
			}
			taken++
			if taken == n {
				return
			}
		}
	}
}

// NumberedLines yields the lines of text numbered from 1, without the trailing newline.
func NumberedLines(text string) iter.Seq2[int, string] {
	return func(yield func(int, string) bool) {
		n := 0
		for line := range strings.Lines(text) {
			n++
			if !yield(n, strings.TrimSuffix(line, "\n")) {
				return
			}
		}
	}
}
