// Package paysort is the reference solution for practice task W1-4.
package paysort

import (
	"errors"
	"fmt"
	"sort"
)

// Money is an amount in minor units plus an ISO currency code, as in W1-1.
type Money struct {
	Minor    int64
	Currency string
}

// ErrCurrencyMismatch is wrapped by Cmp when the currencies differ.
var ErrCurrencyMismatch = errors.New("currency mismatch")

// Cmp returns -1, 0 or +1 as m is less than, equal to or greater than o. Amounts in
// different currencies are not comparable: 0 and an error that wraps ErrCurrencyMismatch.
func (m Money) Cmp(o Money) (int, error) {
	if m.Currency != o.Currency {
		return 0, fmt.Errorf("compare %s with %s: %w", m.Currency, o.Currency, ErrCurrencyMismatch)
	}
	switch {
	case m.Minor < o.Minor:
		return -1, nil
	case m.Minor > o.Minor:
		return 1, nil
	}
	return 0, nil
}

// Payment is one payment of a batch.
type Payment struct {
	ID     string
	Amount Money
}

// ByAmount orders payments by currency code, then by amount, smallest first; it implements sort.Interface.
// Value receivers are enough: a copy of a slice shares the backing array, so Swap changes the caller's elements.
type ByAmount []Payment

func (p ByAmount) Len() int { return len(p) }

func (p ByAmount) Less(i, j int) bool {
	a, b := p[i].Amount, p[j].Amount
	if a.Currency != b.Currency {
		return a.Currency < b.Currency
	}
	return a.Minor < b.Minor
}

func (p ByAmount) Swap(i, j int) { p[i], p[j] = p[j], p[i] }

// Sort orders ps in place with ByAmount; equal payments keep their input order.
func Sort(ps []Payment) {
	sort.Stable(ByAmount(ps))
}
