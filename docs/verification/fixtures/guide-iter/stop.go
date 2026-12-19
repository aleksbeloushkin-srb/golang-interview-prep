package guideiter

import (
	"fmt"
	"iter"
)

// Logged yields ids and prints what happens when the loop stops.
func Logged(ids []string) iter.Seq[string] {
	return func(yield func(string) bool) {
		defer fmt.Println("iterator: defer")
		for _, id := range ids {
			if !yield(id) {
				fmt.Println("iterator: yield returned false")
				return
			}
		}
	}
}

// Find reports whether want is in seq; its loop body has a defer and returns early.
func Find(seq iter.Seq[string], want string) bool {
	defer fmt.Println("Find: defer")
	for id := range seq {
		defer fmt.Println("body: defer", id)
		if id == want {
			return true
		}
	}
	return false
}

// Broken ignores the result of yield: a break in the consumer makes the runtime panic.
func Broken(yield func(int) bool) {
	for i := range 3 {
		yield(i)
	}
}
