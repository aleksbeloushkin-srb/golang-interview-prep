// Package lazyload is the reference solution for the practice task: load a
// config on first use, share one load between concurrent callers and retry
// after a failed load.
package lazyload

import "sync"

// Config is what the loader returns.
type Config struct{ Name string }

// Lazy loads the config on the first Get. It is safe for concurrent use.
// sync.Once would not do here: it remembers that it ran, so a failed load would
// never be retried.
type Lazy struct {
	mu     sync.Mutex
	load   func() (Config, error)
	cfg    Config
	loaded bool
}

func New(load func() (Config, error)) *Lazy { return &Lazy{load: load} }

// Get returns the config, loading it if no load has succeeded yet. Concurrent
// callers wait for one load. If the load fails, the error goes to the caller
// and the next Get tries again: loaded is set only after a success.
func (l *Lazy) Get() (Config, error) {
	l.mu.Lock()
	defer l.mu.Unlock()
	if l.loaded {
		return l.cfg, nil
	}
	cfg, err := l.load()
	if err != nil {
		return Config{}, err
	}
	l.cfg, l.loaded = cfg, true
	return cfg, nil
}
