// Package registry is the reference solution for the practice task: names
// mapped to IDs, guarded by a mutex that is unlocked on every return path.
package registry

import (
	"errors"
	"fmt"
	"sync"
)

// ErrExists means the name is already registered.
var ErrExists = errors.New("already registered")

// Registry maps names to IDs. It is safe for concurrent use. Its methods have
// pointer receivers: a copied Registry would copy the mutex, and the copy
// would guard nothing.
type Registry struct {
	mu    sync.Mutex
	names map[string]int
}

func New() *Registry { return &Registry{names: map[string]int{}} }

// Add registers name with id. A name that is already there is an error that
// wraps ErrExists; the registry keeps working after it. defer unlocks on both
// paths, so the early return cannot leave the mutex locked.
func (r *Registry) Add(name string, id int) error {
	r.mu.Lock()
	defer r.mu.Unlock()
	if _, ok := r.names[name]; ok {
		return fmt.Errorf("add %q: %w", name, ErrExists)
	}
	r.names[name] = id
	return nil
}

// Len returns the number of registered names.
func (r *Registry) Len() int {
	r.mu.Lock()
	defer r.mu.Unlock()
	return len(r.names)
}
