package paybatch

import (
	"errors"
	"strings"
	"testing"
)

// problems returns the errors joined by errors.Join: such an error has the method Unwrap() []error.
func problems(err error) []error {
	if err == nil {
		return nil
	}
	if j, ok := err.(interface{ Unwrap() []error }); ok {
		return j.Unwrap()
	}
	return []error{err}
}

func TestValidBatch(t *testing.T) {
	batch := []Payment{{"a", Money{100, "EUR"}}, {"b", Money{1, "EUR"}}}
	if err := Validate(batch, "EUR"); err != nil {
		t.Fatalf("Validate of a valid batch = %v (%T), want nil", err, err)
	}
	if err := Validate(nil, "EUR"); err != nil {
		t.Fatalf("Validate of an empty batch = %v, want nil", err)
	}
}

func TestAllProblemsAtOnce(t *testing.T) {
	batch := []Payment{
		{"a", Money{100, "EUR"}},
		{"b", Money{0, "EUR"}},
		{"c", Money{250, "USD"}},
		{"a", Money{50, "EUR"}},
		{"", Money{-5, "GBP"}},
	}
	err := Validate(batch, "EUR")
	got := problems(err)
	want := []struct {
		sentinel error
		prefix   string
	}{
		{ErrNonPositive, "payment b: "},
		{ErrCurrencyMismatch, "payment c: "},
		{ErrDuplicateID, "payment a: "},
		{ErrEmptyID, "payment #4: "},
		{ErrNonPositive, "payment #4: "},
		{ErrCurrencyMismatch, "payment #4: "},
	}
	if len(got) != len(want) {
		t.Fatalf("Validate reported %d problems, want %d — one error per problem, all of them, not only the first:\n%v", len(got), len(want), err)
	}
	for i, w := range want {
		if !errors.Is(got[i], w.sentinel) {
			t.Errorf("problem %d = %q, want one that wraps %q", i, got[i], w.sentinel)
		}
		if !strings.HasPrefix(got[i].Error(), w.prefix) {
			t.Errorf("problem %d = %q, want it to start with %q", i, got[i], w.prefix)
		}
	}
}

func TestCallerFindsEachKind(t *testing.T) {
	err := Validate([]Payment{{"x", Money{-1, "USD"}}}, "EUR")
	for _, s := range []error{ErrNonPositive, ErrCurrencyMismatch} {
		if !errors.Is(err, s) {
			t.Errorf("errors.Is(err, %q) = false for %v", s, err)
		}
	}
	for _, s := range []error{ErrEmptyID, ErrDuplicateID} {
		if errors.Is(err, s) {
			t.Errorf("errors.Is(err, %q) = true, but the batch has no such problem", s)
		}
	}
	if !strings.Contains(err.Error(), "\n") {
		t.Errorf("two problems should print on two lines, got %q", err)
	}
}
