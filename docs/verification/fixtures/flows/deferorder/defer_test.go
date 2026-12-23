// Package deferorder is the code of the diagram "return from the loop and three defers": its items has a defer,
// so it cannot live next to the items of the other diagrams.
package deferorder

import "fmt"

var statement = []string{"food", "coffee", "taxi"}

func items(yield func(string) bool) {
	defer fmt.Println("file closed")
	for _, p := range statement {
		if !yield(p) {
			return
		}
	}
}

func hasCoffee() bool {
	defer fmt.Println("func done")
	for p := range items {
		defer fmt.Println("body", p)
		if p == "coffee" {
			return true
		}
	}
	return false
}

func Example() {
	fmt.Println(hasCoffee())
	// Output:
	// file closed
	// body coffee
	// body food
	// func done
	// true
}
