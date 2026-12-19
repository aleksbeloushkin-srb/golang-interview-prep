//go:build go1.27

package guideiter

import (
	"fmt"
	"iter"
	"slices"
)

func ExampleStream() {
	evens := Stream[int](slices.Values([]int{1, 2, 3, 4})).
		Filter(func(n int) bool { return n%2 == 0 }).
		Map(func(n int) string { return fmt.Sprint("#", n) })
	fmt.Println(slices.Collect(iter.Seq[string](evens)))
	// Output:
	// [#2 #4]
}
