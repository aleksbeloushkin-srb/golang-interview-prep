// Package flows runs the code shown on the step-by-step diagrams of the iterator guide (data/flows.js).
// docs/verification/v109/flows.mjs checks that every code panel is a verbatim part of this file or of deferorder.
package flows

import (
	"fmt"
	"iter"
	"maps"
	"slices"
	"strings"
	"testing"
)

var statement = []string{"food", "coffee", "taxi"}

func items(yield func(string) bool) {
	for _, p := range statement {
		if !yield(p) {
			return
		}
	}
}

func Example_order() {
	for p := range items {
		if p == "coffee" {
			break
		}
		fmt.Println(p)
	}
	items(func(p string) bool {
		if p == "coffee" {
			return false
		}
		fmt.Println(p)
		return true
	})
	// Output:
	// food
	// food
}

// backward and keys repeat the bodies of slices.Backward and maps.Keys; TestLikeStdlib compares the results.
func backward(s []string) iter.Seq2[int, string] {
	return func(yield func(int, string) bool) {
		for i := len(s) - 1; i >= 0; i-- {
			if !yield(i, s[i]) {
				return
			}
		}
	}
}

func keys(m map[string]int) iter.Seq[string] {
	return func(yield func(string) bool) {
		for k := range m {
			if !yield(k) {
				return
			}
		}
	}
}

func TestLikeStdlib(t *testing.T) {
	var got, want []string
	for i, p := range backward(statement) {
		got = append(got, fmt.Sprint(i, p))
	}
	for i, p := range slices.Backward(statement) {
		want = append(want, fmt.Sprint(i, p))
	}
	if !slices.Equal(got, want) {
		t.Errorf("backward: %v, slices.Backward: %v", got, want)
	}
	m := map[string]int{"EUR": 1, "USD": 2, "GBP": 3}
	if got, want := slices.Sorted(keys(m)), slices.Sorted(maps.Keys(m)); !slices.Equal(got, want) {
		t.Errorf("keys: %v, maps.Keys: %v", got, want)
	}
}

func Example_backward() {
	back := slices.Backward(statement)
	for i, p := range back {
		if p == "coffee" {
			break
		}
		fmt.Println(i, p)
	}
	back(func(i int, p string) bool {
		if p == "coffee" {
			return false
		}
		fmt.Println(i, p)
		return true
	})
	// Output:
	// 2 taxi
	// 2 taxi
}

func Example_keys() {
	keys := maps.Keys(map[string]int{"EUR": 1, "USD": 2, "GBP": 3})
	for cur := range keys {
		fmt.Println(cur)
	}
	keys(func(cur string) bool {
		fmt.Println(cur)
		return true
	})
	// Unordered output:
	// EUR
	// USD
	// GBP
	// EUR
	// USD
	// GBP
}

// The diagram shows three runs of maps.Keys, each a rotation of the others; the runtime really gives more than one order.
func TestKeysOrderVaries(t *testing.T) {
	m := map[string]int{"EUR": 1, "USD": 2, "GBP": 3}
	seen := map[string]bool{}
	for range 1000 {
		seen[strings.Join(slices.Collect(maps.Keys(m)), " ")] = true
	}
	if len(seen) < 2 {
		t.Errorf("1000 runs gave one order: %v", seen)
	}
}

func count(yield func(int) bool) {
	for n := 1; ; n++ {
		if !yield(n) {
			return
		}
	}
}

func Example_endless() {
	for n := range count {
		if n == 3 {
			break
		}
		fmt.Println(n)
	}
	count(func(n int) bool {
		if n == 3 {
			return false
		}
		fmt.Println(n)
		return true
	})
	// Output:
	// 1
	// 2
	// 1
	// 2
}

func Example_lines() {
	lines := strings.Lines("food\ncoffee\ntaxi\n")
	for l := range lines {
		if l == "coffee\n" {
			break
		}
		fmt.Print(l)
	}
	fmt.Println("second pass:")
	lines(func(l string) bool {
		if l == "coffee\n" {
			return false
		}
		fmt.Print(l)
		return true
	})
	for range lines {
		fmt.Println("never printed: s is empty")
	}
	// Output:
	// food
	// second pass:
	// taxi
}

func broken(yield func(string) bool) {
	for _, p := range statement {
		yield(p)
	}
}

func Example_broken() {
	defer func() { fmt.Println("panic:", recover()) }()
	for p := range broken {
		if p == "coffee" {
			break
		}
		fmt.Println(p)
	}
	// Output:
	// food
	// panic: runtime error: range function continued iteration after function for loop body returned false
}

// Called by hand, the same loop does not panic: the check belongs to range, and the body just runs again for taxi.
func Example_brokenByHand() {
	broken(func(p string) bool {
		if p == "coffee" {
			return false
		}
		fmt.Println(p)
		return true
	})
	// Output:
	// food
	// taxi
}

func firstTwo() {
	next, stop := iter.Pull(items)
	defer stop()
	first, _ := next()
	second, _ := next()
	fmt.Println(first, second)
}

func Example_pull() {
	firstTwo()
	// Output:
	// food coffee
}

// The three statements of the pull diagram that the output does not show.
func TestPullLifecycle(t *testing.T) {
	var log []string
	logged := func(yield func(string) bool) {
		log = append(log, "started")
		defer func() { log = append(log, "finished") }()
		items(yield)
	}
	next, stop := iter.Pull(logged)
	if len(log) != 0 {
		t.Errorf("iter.Pull started the iterator: %v", log)
	}
	if v, ok := next(); v != "food" || !ok || !slices.Equal(log, []string{"started"}) {
		t.Errorf("first next: %q %v, log %v", v, ok, log)
	}
	stop()
	if !slices.Equal(log, []string{"started", "finished"}) {
		t.Errorf("stop did not finish the iterator: %v", log)
	}
}

/* ---------- The chain ---------- */

type Purchase struct {
	What string
	Sum  int
}

type Statement []Purchase

func (st Statement) All() iter.Seq[Purchase] { return slices.Values(st) }

func filter[V any](seq iter.Seq[V], keep func(V) bool) iter.Seq[V] {
	return func(yield func(V) bool) {
		for v := range seq {
			if keep(v) && !yield(v) {
				return
			}
		}
	}
}

func mapSeq[V, W any](seq iter.Seq[V], f func(V) W) iter.Seq[W] {
	return func(yield func(W) bool) {
		for v := range seq {
			if !yield(f(v)) {
				return
			}
		}
	}
}

// seen wraps a predicate and remembers what the filter was asked about: this is what the source has read.
func seen[V any](read *[]V, keep func(V) bool) func(V) bool {
	return func(v V) bool { *read = append(*read, v); return keep(v) }
}

func Example_chainCoffee() {
	var read []Purchase
	Filter, Map := filter[Purchase], mapSeq[Purchase, int]
	statement := Statement{{"food", 42}, {"coffee", 4}, {"taxi", 12}, {"coffee", 5}, {"book", 20}}
	isCoffee := seen(&read, func(p Purchase) bool { return p.What == "coffee" })
	amount := func(p Purchase) int { return p.Sum }
	total := 0
	all := statement.All()
	coffee := Filter(all, isCoffee)
	sums := Map(coffee, amount)

	for s := range sums {
		total += s
		if total >= 8 {
			break
		}
	}
	fmt.Println(total, read)
	// Output:
	// 9 [{food 42} {coffee 4} {taxi 12} {coffee 5}]
}

func Example_chainLog() {
	var read []string
	Filter, Map := filter[string], mapSeq[string, string]
	log := "INFO start\nERROR db down\nINFO retry\nERROR disk full\nINFO stop\n"
	isError := seen(&read, func(l string) bool { return strings.HasPrefix(l, "ERROR") })
	message := func(l string) string { return strings.TrimSpace(strings.TrimPrefix(l, "ERROR ")) }
	n := 0
	lines := strings.Lines(log)
	errs := Filter(lines, isError)
	msgs := Map(errs, message)

	for m := range msgs {
		fmt.Println(m)
		n++
		if n == 2 {
			break
		}
	}
	fmt.Println("lines read:", len(read))
	// Output:
	// db down
	// disk full
	// lines read: 4
}

func Example_chainTables() {
	var read []int
	Filter, Map := filter[int], mapSeq[int, string]
	isFree := seen(&read, func(n int) bool { return n%2 == 0 })
	tableName := func(n int) string { return fmt.Sprint("table ", n) }
	n := 0
	free := Filter(count, isFree)
	names := Map(free, tableName)

	for name := range names {
		fmt.Println(name)
		n++
		if n == 2 {
			break
		}
	}
	fmt.Println("numbers read:", read)
	// Output:
	// table 2
	// table 4
	// numbers read: [1 2 3 4]
}
