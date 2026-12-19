package guideiter

import (
	"fmt"
	"iter"
	"maps"
	"slices"
	"strings"
)

func ExampleCountdown() {
	var got []int
	for v := range Countdown(5) {
		if v == 2 {
			break
		}
		got = append(got, v)
	}
	fmt.Println(got)
	for i, v := range Enumerate(Countdown(2)) {
		fmt.Println(i, v)
	}
	// Output:
	// [5 4 3]
	// 0 2
	// 1 1
}

func ExampleFind() {
	fmt.Println(Find(Logged([]string{"a", "b", "c"}), "b"))
	// Output:
	// iterator: yield returned false
	// iterator: defer
	// body: defer b
	// body: defer a
	// Find: defer
	// true
}

func ExampleBroken() {
	defer func() { fmt.Println(recover()) }()
	for range Broken {
		break
	}
	// Output:
	// runtime error: range function continued iteration after function for loop body returned false
}

func Example_standardIterators() {
	balances := map[string]int64{"USD": 300, "EUR": 1250, "RSD": 9000}
	for _, cur := range slices.Sorted(maps.Keys(balances)) {
		fmt.Println(cur, balances[cur])
	}
	fmt.Println(slices.Collect(maps.Values(map[string]int{"only": 1})))
	for i, v := range slices.Backward([]string{"a", "b", "c"}) {
		fmt.Println(i, v)
	}
	for c := range slices.Chunk([]int{1, 2, 3, 4, 5}, 2) {
		fmt.Println(c, len(c), cap(c))
	}
	byIndex := maps.Collect(Enumerate(slices.Values([]string{"EUR", "USD"})))
	fmt.Println(byIndex)
	fmt.Println(slices.Collect(slices.Values([]int{})) == nil)
	// Output:
	// EUR 1250
	// RSD 9000
	// USD 300
	// [1]
	// 2 c
	// 1 b
	// 0 a
	// [1 2] 2 2
	// [3 4] 2 2
	// [5] 1 1
	// map[0:EUR 1:USD]
	// true
}

func Example_strings() {
	for line := range strings.Lines("EUR 12.50\nUSD 3\n") {
		fmt.Printf("%q\n", line)
	}
	for f := range strings.FieldsSeq("  EUR   12.50 ") {
		fmt.Printf("%q\n", f)
	}
	for p := range strings.SplitSeq("a,,b", ",") {
		fmt.Printf("%q\n", p)
	}
	// Output:
	// "EUR 12.50\n"
	// "USD 3\n"
	// "EUR"
	// "12.50"
	// "a"
	// ""
	// "b"
}

func Example_singleUse() {
	lines := strings.Lines("first\nsecond\nthird\n")
	for l := range lines {
		fmt.Printf("1: %q\n", l)
		break
	}
	for l := range lines {
		fmt.Printf("2: %q\n", l)
	}
	for l := range lines {
		fmt.Printf("3: %q\n", l)
	}
	// Output:
	// 1: "first\n"
	// 2: "second\n"
	// 2: "third\n"
}

func Example_lazy() {
	calls := 0
	var seq iter.Seq[int] = func(yield func(int) bool) {
		calls++
		yield(1)
	}
	fmt.Println(calls)
	for range seq {
	}
	for range seq {
	}
	fmt.Println(calls)
	// Output:
	// 0
	// 2
}

func ExampleZip() {
	for cur, n := range Zip(slices.Values([]string{"EUR", "USD", "RSD"}), Countdown(2)) {
		fmt.Println(cur, n)
	}
	// Output:
	// EUR 2
	// USD 1
}
