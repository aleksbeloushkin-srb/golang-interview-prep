package overflow

import (
	"errors"
	"math"
	"testing"
)

func TestAdd(t *testing.T) {
	tests := []struct {
		name string
		a, b int64
		want int64
	}{
		{"plain", 1250, 250, 1500},
		{"negative", -1250, 250, -1000},
		{"up to the maximum", math.MaxInt64 - 1, 1, math.MaxInt64},
		{"down to the minimum", -math.MaxInt64 + 1, -1, -math.MaxInt64},
		{"large opposite signs", math.MaxInt64, -math.MaxInt64, 0},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			got, err := Money{tt.a, "EUR"}.Add(Money{tt.b, "EUR"})
			if err != nil {
				t.Fatalf("%d + %d: unexpected error %v", tt.a, tt.b, err)
			}
			if got != (Money{tt.want, "EUR"}) {
				t.Errorf("%d + %d = %+v, want %d EUR", tt.a, tt.b, got, tt.want)
			}
		})
	}
}

func TestAddOverflow(t *testing.T) {
	tests := []struct {
		name string
		a, b int64
	}{
		{"past the maximum", math.MaxInt64, 1},
		{"two large positives", math.MaxInt64 / 2, math.MaxInt64/2 + 2},
		{"past the minimum", -math.MaxInt64, -2},
		// -MaxInt64 - 1 is math.MinInt64: it fits in int64 but has no positive counterpart, so it is out of range.
		{"exactly math.MinInt64", -math.MaxInt64, -1},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			got, err := Money{tt.a, "EUR"}.Add(Money{tt.b, "EUR"})
			if !errors.Is(err, ErrOverflow) {
				t.Fatalf("%d + %d = %+v, %v; want an error that wraps ErrOverflow", tt.a, tt.b, got, err)
			}
			if err == ErrOverflow {
				t.Fatal("the error has no context: wrap ErrOverflow with %w and name the operands")
			}
			if got != (Money{}) {
				t.Errorf("on overflow Add returned %+v, want the zero Money", got)
			}
		})
	}
}

func TestAddCurrencyMismatch(t *testing.T) {
	got, err := Money{100, "EUR"}.Add(Money{100, "USD"})
	if !errors.Is(err, ErrCurrencyMismatch) || errors.Is(err, ErrOverflow) {
		t.Fatalf("EUR + USD error = %v, want ErrCurrencyMismatch and not ErrOverflow", err)
	}
	if got != (Money{}) {
		t.Errorf("EUR + USD returned %+v, want the zero Money together with the error", got)
	}
}

func TestMul(t *testing.T) {
	tests := []struct {
		name string
		a, k int64
		want int64
	}{
		{"plain", 1250, 3, 3750},
		{"negative amount", -1250, 3, -3750},
		{"negative factor", 1250, -2, -2500},
		{"both negative", -1250, -2, 2500},
		{"zero by the most negative factor", 0, math.MinInt64, 0},
		{"maximum by one", math.MaxInt64, 1, math.MaxInt64},
		{"maximum by minus one", math.MaxInt64, -1, -math.MaxInt64},
		{"minimum by minus one", -math.MaxInt64, -1, math.MaxInt64},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			got, err := Money{tt.a, "JPY"}.Mul(tt.k)
			if err != nil {
				t.Fatalf("%d * %d: unexpected error %v", tt.a, tt.k, err)
			}
			if got != (Money{tt.want, "JPY"}) {
				t.Errorf("%d * %d = %+v, want %d JPY", tt.a, tt.k, got, tt.want)
			}
		})
	}
}

func TestMulOverflow(t *testing.T) {
	tests := []struct {
		name string
		a, k int64
	}{
		{"wraps to negative", 1 << 62, 2},
		// The wrapped product is 0 or positive here, so checking the sign of a*k is not enough.
		{"wraps to zero", 1 << 62, 4},
		{"wraps to zero, both 2^32", 1 << 32, 1 << 32},
		{"wraps to positive", 5, 1<<62 + 1},
		{"just past the maximum", 3037000500, 3037000500},
		// math.MinInt64 is out of range (see Money): r/a == k does not notice it.
		{"exactly math.MinInt64", -(1 << 62), 2},
		{"one by the most negative factor", 1, math.MinInt64},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			got, err := Money{tt.a, "EUR"}.Mul(tt.k)
			if !errors.Is(err, ErrOverflow) {
				t.Fatalf("%d * %d = %+v, %v; want an error that wraps ErrOverflow", tt.a, tt.k, got, err)
			}
			if err == ErrOverflow {
				t.Fatal("the error has no context: wrap ErrOverflow with %w and name the operands")
			}
			if got != (Money{}) {
				t.Errorf("on overflow Mul returned %+v, want the zero Money", got)
			}
		})
	}
}
