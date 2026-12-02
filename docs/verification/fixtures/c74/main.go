package main

import (
	"fmt"
	"sync"
	"sync/atomic"
)

// Rates is never changed after it is published.
type Rates struct{ EUR, USD int64 }

func main() {
	var rates atomic.Pointer[Rates] // one snapshot, read without a lock
	rates.Store(&Rates{EUR: 100, USD: 108})

	var mu sync.Mutex // two balances change together
	balances := map[string]int64{"A": 500, "B": 0}
	mu.Lock()
	balances["A"] -= 200
	balances["B"] += 200
	mu.Unlock()

	limit := sync.OnceValue(func() int64 { return 1000 }) // computed once
	var hits atomic.Int64                                 // a single counter
	var wg sync.WaitGroup
	for range 4 {
		wg.Go(func() {
			if rates.Load().USD > 0 && limit() > 0 {
				hits.Add(1)
			}
		})
	}
	wg.Wait()
	fmt.Println(balances["A"], balances["B"], hits.Load()) // 300 200 4
}
