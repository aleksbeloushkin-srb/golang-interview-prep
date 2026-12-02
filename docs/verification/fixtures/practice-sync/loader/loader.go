// Package loader is the reference solution for a practice task: identical concurrent loads
// collapse into one with singleflight, and a caller can stop waiting at any time.
package loader

import (
	"context"

	"golang.org/x/sync/singleflight"
)

// Fetch loads the value of a key, for example from a slow backend.
type Fetch func(key string) (string, error)

// Loader runs at most one fetch per key at a time. It does not cache: a call made after a load
// has finished loads again.
type Loader struct {
	g     singleflight.Group
	fetch Fetch
}

// New returns a Loader that loads with f.
func New(f Fetch) *Loader { return &Loader{fetch: f} }

// Get returns the value of key. Concurrent calls with the same key share one fetch and its
// result, an error included. A caller whose ctx ends stops waiting at once and gets ctx.Err();
// the fetch goes on for the others.
func (l *Loader) Get(ctx context.Context, key string) (string, error) {
	ch := l.g.DoChan(key, func() (any, error) {
		return l.fetch(key)
	})
	select {
	case r := <-ch:
		if r.Err != nil {
			return "", r.Err
		}
		return r.Val.(string), nil
	case <-ctx.Done():
		return "", ctx.Err()
	}
}
