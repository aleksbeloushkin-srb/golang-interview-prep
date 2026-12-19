package mergeseq

import (
	"iter"
	"slices"
	"testing"
)

// tracked yields vs and records whether the sequence has finished, including its deferred cleanup.
func tracked(vs ...int) (iter.Seq[int], *bool) {
	done := new(bool)
	return func(yield func(int) bool) {
		defer func() { *done = true }()
		for _, v := range vs {
			if !yield(v) {
				return
			}
		}
	}, done
}

func TestMerge(t *testing.T) {
	for _, tc := range []struct {
		a, b, want []int
	}{
		{[]int{1, 4, 6}, []int{2, 3, 7, 9}, []int{1, 2, 3, 4, 6, 7, 9}},
		{[]int{1, 2}, []int{1}, []int{1, 1, 2}},
		{nil, []int{5, 6}, []int{5, 6}},
		{[]int{5, 6}, nil, []int{5, 6}},
		{nil, nil, nil},
	} {
		a, _ := tracked(tc.a...)
		b, _ := tracked(tc.b...)
		if got := slices.Collect(Merge(a, b)); !slices.Equal(got, tc.want) {
			t.Errorf("Merge(%v, %v) = %v, want %v", tc.a, tc.b, got, tc.want)
		}
	}
}

func TestMergeStopsBothOnBreak(t *testing.T) {
	// The first value comes from a, the second from b: a break after each.
	for _, k := range []int{1, 2} {
		a, doneA := tracked(1, 3, 5)
		b, doneB := tracked(2, 4, 6)
		func() {
			defer func() {
				if r := recover(); r != nil {
					t.Fatalf("break at value %d: %v", k, r)
				}
			}()
			n := 0
			for range Merge(a, b) {
				n++
				if n == k {
					break
				}
			}
		}()
		if !*doneA || !*doneB {
			t.Fatalf("break at value %d: a finished %v, b finished %v; want both stopped", k, *doneA, *doneB)
		}
	}
}

func TestMergeTwice(t *testing.T) {
	a, _ := tracked(1, 3)
	b, _ := tracked(2)
	m := Merge(a, b)
	if x, y := slices.Collect(m), slices.Collect(m); !slices.Equal(x, []int{1, 2, 3}) || !slices.Equal(y, x) {
		t.Fatalf("ranging twice: %v, then %v; want [1 2 3] both times", x, y)
	}
}
