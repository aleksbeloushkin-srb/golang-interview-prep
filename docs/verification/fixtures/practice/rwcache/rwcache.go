// Package rwcache is the reference solution for the practice task: a
// read-mostly cache under sync.RWMutex where no method takes a read lock twice.
package rwcache

import "sync"

// Cache maps keys to values. It is safe for concurrent use: reads under RLock,
// writes under Lock.
type Cache struct {
	mu sync.RWMutex
	m  map[string]int
}

func New() *Cache { return &Cache{m: map[string]int{}} }

func (c *Cache) Set(k string, v int) {
	c.mu.Lock()
	defer c.mu.Unlock()
	c.m[k] = v
}

func (c *Cache) Get(k string) (int, bool) {
	c.mu.RLock()
	defer c.mu.RUnlock()
	return c.get(k)
}

// get expects the caller to hold the lock and never locks itself.
func (c *Cache) get(k string) (int, bool) {
	v, ok := c.m[k]
	return v, ok
}

// GetOrDefault reads under one read lock. Calling Get here would take RLock a
// second time, and a writer waiting between the two calls blocks the second
// RLock: the reader waits for the writer, the writer for the reader.
func (c *Cache) GetOrDefault(k string, d int) int {
	c.mu.RLock()
	defer c.mu.RUnlock()
	if v, ok := c.get(k); ok {
		return v
	}
	return d
}

func (c *Cache) Len() int {
	c.mu.RLock()
	defer c.mu.RUnlock()
	return len(c.m)
}
