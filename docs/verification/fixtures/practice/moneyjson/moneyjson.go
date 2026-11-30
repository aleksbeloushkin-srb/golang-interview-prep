// Package moneyjson is the reference solution for practice task W1-5.
package moneyjson

import (
	"encoding/json"
	"errors"
	"fmt"
)

// Money is an amount in minor units plus an ISO currency code, as in W1-1.
type Money struct {
	Minor    int64
	Currency string
}

// ErrBadMoney is wrapped by UnmarshalJSON when the JSON is not a valid amount.
var ErrBadMoney = errors.New("bad money")

// wire is the JSON shape {"minor":1250,"currency":"EUR"}. Minor is a pointer,
// so a missing field (nil) differs from an explicit 0.
type wire struct {
	Minor    *int64 `json:"minor"`
	Currency string `json:"currency"`
}

// MarshalJSON has a value receiver: it is in the method set of both Money and
// *Money, so it also works for a Money passed by value or kept in a struct field.
func (m Money) MarshalJSON() ([]byte, error) {
	return json.Marshal(wire{Minor: &m.Minor, Currency: m.Currency})
}

// UnmarshalJSON has a pointer receiver: it must change the caller's value.
// On any error m stays unchanged.
func (m *Money) UnmarshalJSON(b []byte) error {
	var w wire
	if err := json.Unmarshal(b, &w); err != nil {
		return fmt.Errorf("money %s: %w: %v", b, ErrBadMoney, err)
	}
	if w.Minor == nil {
		return fmt.Errorf("money %s: minor is missing: %w", b, ErrBadMoney)
	}
	if !isCode(w.Currency) {
		return fmt.Errorf("money %s: currency %q is not three capital letters: %w", b, w.Currency, ErrBadMoney)
	}
	*m = Money{Minor: *w.Minor, Currency: w.Currency}
	return nil
}

func isCode(s string) bool {
	if len(s) != 3 {
		return false
	}
	for i := range len(s) {
		if s[i] < 'A' || s[i] > 'Z' {
			return false
		}
	}
	return true
}
