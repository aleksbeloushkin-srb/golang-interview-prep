// Package overflow is the reference solution for practice task W3-4.
package overflow

import (
	"errors"
	"fmt"
	"math"
	"math/bits"
)

// Money is an amount in minor units plus an ISO currency code, as in W1-1. Amounts live in
// [-math.MaxInt64, math.MaxInt64]: math.MinInt64 has no positive counterpart (W1-1), so a result
// equal to it is an overflow too. The operands are assumed valid and are not checked.
type Money struct {
	Minor    int64
	Currency string
}

var (
	ErrOverflow         = errors.New("amount out of range")
	ErrCurrencyMismatch = errors.New("currency mismatch")
)

// Add returns m + o. The check runs before the addition: a+b itself would wrap around silently.
func (m Money) Add(o Money) (Money, error) {
	if m.Currency != o.Currency {
		return Money{}, fmt.Errorf("add %s to %s: %w", o.Currency, m.Currency, ErrCurrencyMismatch)
	}
	a, b := m.Minor, o.Minor
	if (b > 0 && a > math.MaxInt64-b) || (b < 0 && a < -math.MaxInt64-b) {
		return Money{}, fmt.Errorf("add %d to %d: %w", b, a, ErrOverflow)
	}
	return Money{Minor: a + b, Currency: m.Currency}, nil
}

// Mul returns m * k. bits.Mul64 gives the full 128-bit product of the magnitudes,
// so an overflow cannot hide behind a wrapped result that happens to look plausible.
func (m Money) Mul(k int64) (Money, error) {
	hi, lo := bits.Mul64(magnitude(m.Minor), magnitude(k))
	if hi != 0 || lo > math.MaxInt64 {
		return Money{}, fmt.Errorf("multiply %d by %d: %w", m.Minor, k, ErrOverflow)
	}
	r := int64(lo)
	if (m.Minor < 0) != (k < 0) {
		r = -r
	}
	return Money{Minor: r, Currency: m.Currency}, nil
}

// magnitude is |x| as uint64; for math.MinInt64 it is 1<<63, which int64 cannot hold.
func magnitude(x int64) uint64 {
	if x < 0 {
		return uint64(-x)
	}
	return uint64(x)
}
