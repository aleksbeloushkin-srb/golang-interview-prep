// Package lockorder is variation В2 of the sync track: a transfer between two
// accounts, each with its own mutex, locked in the order of account IDs.
package lockorder

import "sync"

// Account is a balance with its own mutex.
type Account struct {
	ID      int
	mu      sync.Mutex
	balance int64
}

// Balance returns the current balance.
func (a *Account) Balance() int64 {
	a.mu.Lock()
	defer a.mu.Unlock()
	return a.balance
}

// Transfer moves amount from one account to another; from and to differ. Both
// mutexes are taken in ascending ID order: A→B and B→A take them in the same
// order, so two opposite transfers cannot each hold one lock and wait for the other.
func Transfer(from, to *Account, amount int64) {
	first, second := from, to
	if second.ID < first.ID {
		first, second = second, first
	}
	first.mu.Lock()
	defer first.mu.Unlock()
	second.mu.Lock()
	defer second.mu.Unlock()
	from.balance -= amount
	to.balance += amount
}
