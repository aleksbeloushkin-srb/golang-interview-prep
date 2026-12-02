// Package condqueue is the reference solution for a practice task: an unbounded queue whose Get
// waits on a sync.Cond until there is an item.
package condqueue

import "sync"

// Queue is a FIFO queue of ints, safe for use from many goroutines.
type Queue struct {
	mu    sync.Mutex
	ready *sync.Cond
	items []int
}

// New returns an empty queue; its Cond waits on the queue's own mutex.
func New() *Queue {
	q := &Queue{}
	q.ready = sync.NewCond(&q.mu)
	return q
}

// Put adds v and wakes every waiting Get: each of them checks the queue again.
func (q *Queue) Put(v int) {
	q.mu.Lock()
	q.items = append(q.items, v)
	q.mu.Unlock()
	q.ready.Broadcast()
}

// Get waits until the queue has an item and takes the oldest one. Wait releases the lock while
// it sleeps, so by the time it returns another Get may have taken the item: the condition is
// checked again in a loop.
func (q *Queue) Get() int {
	q.mu.Lock()
	defer q.mu.Unlock()
	for len(q.items) == 0 {
		q.ready.Wait()
	}
	v := q.items[0]
	q.items = q.items[1:]
	return v
}
