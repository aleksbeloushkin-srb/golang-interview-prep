// Package paybatch is the reference solution for practice task W2-4.
package paybatch

import (
	"errors"
	"fmt"
)

// Money is an amount in minor units plus an ISO currency code, as in W1-1.
type Money struct {
	Minor    int64
	Currency string
}

// Payment is one payment of a batch.
type Payment struct {
	ID     string
	Amount Money
}

// Problems a payment can have. Each is a sentinel: the caller checks it with errors.Is.
var (
	ErrEmptyID          = errors.New("empty payment ID")
	ErrDuplicateID      = errors.New("duplicate payment ID")
	ErrNonPositive      = errors.New("amount must be positive")
	ErrCurrencyMismatch = errors.New("currency mismatch")
)

// Validate checks every payment against the batch currency and reports all problems at once:
// one wrapped error per problem, in batch order, joined with errors.Join. A valid batch gives nil.
func Validate(batch []Payment, currency string) error {
	var errs []error
	seen := make(map[string]bool, len(batch))
	for i, p := range batch {
		name := p.ID
		if name == "" {
			name = fmt.Sprintf("#%d", i)
			errs = append(errs, fmt.Errorf("payment %s: %w", name, ErrEmptyID))
		} else if seen[p.ID] {
			errs = append(errs, fmt.Errorf("payment %s: %w", name, ErrDuplicateID))
		}
		seen[p.ID] = true
		if p.Amount.Minor <= 0 {
			errs = append(errs, fmt.Errorf("payment %s: amount %d: %w", name, p.Amount.Minor, ErrNonPositive))
		}
		if p.Amount.Currency != currency {
			errs = append(errs, fmt.Errorf("payment %s: %s in a %s batch: %w", name, p.Amount.Currency, currency, ErrCurrencyMismatch))
		}
	}
	return errors.Join(errs...)
}
