// Package reconcile is the reference solution for a practice task: a double-entry
// ledger in memory and a reconciliation that compares stored balances with the entries.
package reconcile

import (
	"errors"
	"maps"
	"slices"
	"sync"
)

var (
	ErrInvalidAmount = errors.New("amount must be positive")
	ErrSameAccount   = errors.New("same account")
)

// Entry is one line of a transfer: −amount on the debited account, +amount on the credited one.
type Entry struct {
	TransferID, Account string
	Amount              int64
}

// Ledger keeps the stored balances and the entries; both change together under one lock.
type Ledger struct {
	mu       sync.Mutex
	balances map[string]int64
	entries  []Entry
}

func New() *Ledger { return &Ledger{balances: map[string]int64{}} }

// Transfer writes two entries and updates both balances in one step. There is no funds
// check: the task is about reconciliation, not about overdrafts.
func (l *Ledger) Transfer(id, from, to string, amount int64) error {
	if amount <= 0 {
		return ErrInvalidAmount
	}
	if from == to {
		return ErrSameAccount
	}
	l.mu.Lock()
	defer l.mu.Unlock()
	l.entries = append(l.entries, Entry{id, from, -amount}, Entry{id, to, amount})
	l.balances[from] -= amount
	l.balances[to] += amount
	return nil
}

// Snapshot is a consistent copy of the ledger: balances and entries of the same moment.
type Snapshot struct {
	Balances map[string]int64
	Entries  []Entry
}

// Snapshot copies balances and entries under one lock, so no transfer falls between them,
// and copies deeply, so the caller cannot change the ledger through it.
func (l *Ledger) Snapshot() Snapshot {
	l.mu.Lock()
	defer l.mu.Unlock()
	return Snapshot{Balances: maps.Clone(l.balances), Entries: slices.Clone(l.entries)}
}

// Mismatch is an account whose stored balance differs from the sum of its entries.
type Mismatch struct {
	Account             string
	Stored, FromEntries int64
}

// Report lists mismatches by account and unbalanced transfers by ID; a clean ledger gives no items.
type Report struct {
	Mismatches []Mismatch
	Unbalanced []string
}

// Reconcile compares the snapshot with itself: it reports and never fixes.
func Reconcile(s Snapshot) Report {
	fromEntries := map[string]int64{}
	perTransfer := map[string]int64{}
	for _, e := range s.Entries {
		fromEntries[e.Account] += e.Amount
		perTransfer[e.TransferID] += e.Amount
	}
	// An account with entries but no balance row counts as stored 0.
	accounts := slices.Collect(maps.Keys(fromEntries))
	for a := range s.Balances {
		if _, ok := fromEntries[a]; !ok {
			accounts = append(accounts, a)
		}
	}
	slices.Sort(accounts)

	var r Report
	for _, a := range accounts {
		if stored, sum := s.Balances[a], fromEntries[a]; stored != sum {
			r.Mismatches = append(r.Mismatches, Mismatch{Account: a, Stored: stored, FromEntries: sum})
		}
	}
	for _, id := range slices.Sorted(maps.Keys(perTransfer)) {
		if perTransfer[id] != 0 {
			r.Unbalanced = append(r.Unbalanced, id)
		}
	}
	return r
}
