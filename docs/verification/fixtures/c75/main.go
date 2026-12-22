package main

import (
	"fmt"
	"iter"
	"slices"
)

func main() {
	seq := slices.Values([]string{"a", "b", "c"})
	for v := range seq {
		if v == "b" {
			break
		}
		fmt.Println("push:", v)
	}

	next, stop := iter.Pull(seq)
	defer stop()
	v, ok := next()
	fmt.Println("pull:", v, ok)
}
