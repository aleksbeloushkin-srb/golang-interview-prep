package paysort

import (
	"errors"
	"fmt"
	"sort"
	"strings"
	"testing"
)

// ByAmount must implement sort.Interface.
var _ sort.Interface = ByAmount(nil)

func TestCmp(t *testing.T) {
	tests := []struct {
		name string
		a, b Money
		want int
	}{
		{"less", Money{100, "EUR"}, Money{250, "EUR"}, -1},
		{"greater", Money{250, "EUR"}, Money{100, "EUR"}, 1},
		{"equal", Money{100, "EUR"}, Money{100, "EUR"}, 0},
		{"negative below zero", Money{-5, "EUR"}, Money{0, "EUR"}, -1},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			got, err := tt.a.Cmp(tt.b)
			if err != nil {
				t.Fatalf("%+v.Cmp(%+v) error: %v", tt.a, tt.b, err)
			}
			if got != tt.want {
				t.Errorf("%+v.Cmp(%+v) = %d, want %d", tt.a, tt.b, got, tt.want)
			}
		})
	}
}

func TestCmpCurrencyMismatch(t *testing.T) {
	got, err := Money{100, "EUR"}.Cmp(Money{100, "USD"})
	if !errors.Is(err, ErrCurrencyMismatch) {
		t.Fatalf("Cmp of EUR and USD error = %v, want one that wraps ErrCurrencyMismatch", err)
	}
	if err == ErrCurrencyMismatch {
		t.Fatal("the error has no context: wrap ErrCurrencyMismatch with %w and name both currencies")
	}
	if !strings.Contains(err.Error(), "EUR") || !strings.Contains(err.Error(), "USD") {
		t.Errorf("error %q does not name both currencies", err)
	}
	if got != 0 {
		t.Errorf("Cmp of EUR and USD = %d, want 0 together with the error", got)
	}
}

func ids(ps []Payment) string {
	out := make([]string, len(ps))
	for i, p := range ps {
		out[i] = p.ID
	}
	return strings.Join(out, " ")
}

func TestSortByCurrencyThenAmount(t *testing.T) {
	ps := []Payment{
		{"a", Money{500, "USD"}},
		{"b", Money{100, "EUR"}},
		{"c", Money{-50, "EUR"}},
		{"d", Money{100, "USD"}},
		{"e", Money{1, "BHD"}},
	}
	Sort(ps)
	if got, want := ids(ps), "e c b d a"; got != want {
		t.Errorf("after Sort the order is %q, want %q: currency code first, then the amount", got, want)
	}
}

func TestSortIsStable(t *testing.T) {
	// 60 payments, three amounts: within an amount the IDs must stay in input order.
	var ps []Payment
	for i := range 60 {
		ps = append(ps, Payment{ID: fmt.Sprintf("p%02d", i), Amount: Money{int64(i % 3), "EUR"}})
	}
	Sort(ps)
	for i := 1; i < len(ps); i++ {
		a, b := ps[i-1], ps[i]
		if a.Amount.Minor > b.Amount.Minor {
			t.Fatalf("not sorted at %d: %+v before %+v", i, a, b)
		}
		if a.Amount.Minor == b.Amount.Minor && a.ID > b.ID {
			t.Fatalf("equal amounts changed their order: %s before %s — sort.Sort is not stable, see sort.Stable", a.ID, b.ID)
		}
	}
}

func TestEmptyAndSingle(t *testing.T) {
	Sort(nil)
	one := []Payment{{"x", Money{1, "EUR"}}}
	Sort(one)
	if ids(one) != "x" {
		t.Errorf("Sort of one payment gave %q", ids(one))
	}
}
