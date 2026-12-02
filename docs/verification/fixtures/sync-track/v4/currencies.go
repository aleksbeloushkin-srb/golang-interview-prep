// Package v4 is the sync track variation В4: a list of currencies loaded on first use, shared by
// all callers, and loaded again after a failed load. sync.OnceValues would remember the error.
package v4

import "sync"

// Currencies loads the list on the first Get; concurrent calls wait for one load.
type Currencies struct {
	mu     sync.Mutex
	load   func() ([]string, error)
	list   []string
	loaded bool
}

func New(load func() ([]string, error)) *Currencies { return &Currencies{load: load} }

// Get returns the list. After a failed load the next call loads again.
func (c *Currencies) Get() ([]string, error) {
	c.mu.Lock()
	defer c.mu.Unlock()
	if c.loaded {
		return c.list, nil
	}
	list, err := c.load()
	if err != nil {
		return nil, err
	}
	c.list, c.loaded = list, true
	return list, nil
}
