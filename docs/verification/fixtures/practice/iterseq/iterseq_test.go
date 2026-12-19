package iterseq

import (
	"fmt"
	"iter"
	"slices"
	"testing"
)

// source yields 0, 1, …, n-1 and counts how many values it has produced.
func source(n int) (iter.Seq[int], *int) {
	produced := new(int)
	return func(yield func(int) bool) {
		for i := range n {
			*produced++
			if !yield(i) {
				return
			}
		}
	}, produced
}

// first leaves the loop after the first value; a panic of the iterator fails the test.
func first[V any](t *testing.T, seq iter.Seq[V]) (V, bool) {
	t.Helper()
	defer func() {
		if r := recover(); r != nil {
			t.Fatalf("break after the first value: %v", r)
		}
	}()
	for v := range seq {
		return v, true
	}
	var zero V
	return zero, false
}

// firstLine leaves the loop after the first line; a panic of the iterator fails the test.
func firstLine(t *testing.T, seq iter.Seq2[int, string]) {
	t.Helper()
	defer func() {
		if r := recover(); r != nil {
			t.Fatalf("break after the first line: %v", r)
		}
	}()
	for range seq {
		break
	}
}

func pairs(seq iter.Seq2[int, string]) []string {
	var out []string
	for n, line := range seq {
		out = append(out, fmt.Sprintf("%d:%q", n, line))
	}
	return out
}

func TestSetAll(t *testing.T) {
	s := NewSet("USD", "EUR", "RSD", "EUR")
	if got := slices.Sorted(s.All()); !slices.Equal(got, []string{"EUR", "RSD", "USD"}) {
		t.Fatalf("All = %v, want [EUR RSD USD] in any order", got)
	}
	if _, ok := first(t, s.All()); !ok {
		t.Fatal("All of a non-empty set yields nothing")
	}
	if got := slices.Collect(NewSet[int]().All()); len(got) != 0 {
		t.Fatalf("All of an empty set = %v", got)
	}
	all := NewSet(1, 2, 3).All()
	if a, b := slices.Sorted(all), slices.Sorted(all); !slices.Equal(a, []int{1, 2, 3}) || !slices.Equal(b, []int{1, 2, 3}) {
		t.Fatalf("ranging twice over one All: %v, then %v; want [1 2 3] both times", a, b)
	}
}

func TestFilter(t *testing.T) {
	even := func(n int) bool { return n%2 == 0 }
	if got := slices.Collect(Filter(slices.Values([]int{1, 2, 3, 4, 5, 6}), even)); !slices.Equal(got, []int{2, 4, 6}) {
		t.Fatalf("Filter = %v, want [2 4 6]", got)
	}
	seq, produced := source(1000)
	if v, _ := first(t, Filter(seq, even)); v != 0 || *produced != 1 {
		t.Fatalf("first even = %d after %d values from the source, want 0 after 1", v, *produced)
	}
	if got := slices.Collect(Filter(slices.Values([]int(nil)), even)); len(got) != 0 {
		t.Fatalf("Filter of nothing = %v", got)
	}
	evens := Filter(slices.Values([]int{1, 2, 3, 4}), even)
	if a, b := slices.Collect(evens), slices.Collect(evens); !slices.Equal(a, []int{2, 4}) || !slices.Equal(b, []int{2, 4}) {
		t.Fatalf("ranging twice over one Filter: %v, then %v; want [2 4] both times", a, b)
	}
}

func TestTake(t *testing.T) {
	seq, produced := source(1000)
	if got := slices.Collect(Take(seq, 3)); !slices.Equal(got, []int{0, 1, 2}) || *produced != 3 {
		t.Fatalf("Take 3 = %v after %d values from the source, want [0 1 2] after 3", got, *produced)
	}
	for _, n := range []int{0, -1} {
		seq, produced := source(1000)
		if got := slices.Collect(Take(seq, n)); len(got) != 0 || *produced != 0 {
			t.Fatalf("Take %d = %v after %d values from the source, want nothing", n, got, *produced)
		}
	}
	if got := slices.Collect(Take(slices.Values([]int{7, 8}), 5)); !slices.Equal(got, []int{7, 8}) {
		t.Fatalf("Take 5 of two = %v, want [7 8]", got)
	}
	seq, produced = source(1000)
	if v, _ := first(t, Take(seq, 3)); v != 0 || *produced != 1 {
		t.Fatalf("break after %d: %d values from the source, want 1", v, *produced)
	}
	odd := func(n int) bool { return n%2 == 1 }
	seq, produced = source(1000)
	if got := slices.Collect(Take(Filter(seq, odd), 2)); !slices.Equal(got, []int{1, 3}) || *produced != 4 {
		t.Fatalf("two odd = %v after %d values from the source, want [1 3] after 4", got, *produced)
	}
}

func TestTakeTwice(t *testing.T) {
	two := Take(slices.Values([]int{1, 2, 3}), 2)
	a, b := slices.Collect(two), slices.Collect(two)
	if !slices.Equal(a, []int{1, 2}) || !slices.Equal(b, []int{1, 2}) {
		t.Fatalf("ranging twice over one Take: %v, then %v; want [1 2] both times", a, b)
	}
}

func TestNumberedLines(t *testing.T) {
	for _, tc := range []struct {
		text string
		want []string
	}{
		{"a\nb\n", []string{`1:"a"`, `2:"b"`}},
		{"a\n\nb", []string{`1:"a"`, `2:""`, `3:"b"`}},
		{"\n", []string{`1:""`}},
		{"", nil},
	} {
		if got := pairs(NumberedLines(tc.text)); !slices.Equal(got, tc.want) {
			t.Errorf("NumberedLines(%q) = %v, want %v", tc.text, got, tc.want)
		}
	}
	lines := NumberedLines("x\ny\n")
	firstLine(t, lines)
	if got := pairs(lines); !slices.Equal(got, []string{`1:"x"`, `2:"y"`}) {
		t.Fatalf("after a break, ranging again = %v, want [1:\"x\" 2:\"y\"]", got)
	}
}
