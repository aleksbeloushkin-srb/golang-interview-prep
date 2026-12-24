//go:build go1.25

package flows

import (
	"encoding/json"
	"math/rand/v2"
	"os"
	"runtime"
	"runtime/debug"
	"sync"
	"testing"
	"testing/synctest"
)

// condOp is one press in the "sofa and bell" diagram and what a real Cond did with it.
type condOp struct {
	Do     string `json:"do"`     // guest, table, signal, broadcast
	Free   int    `json:"free"`   // free tables
	Asleep int    `json:"asleep"` // guests on the sofa
	Seated int    `json:"seated"`
}

func playCond(t *testing.T, todo []string) []condOp {
	var ops []condOp
	synctest.Test(t, func(t *testing.T) {
		var mu sync.Mutex
		c := sync.NewCond(&mu)
		free, came, seated := 0, 0, 0
		for _, do := range todo {
			switch do {
			case "guest":
				came++
				go func() {
					mu.Lock()
					defer mu.Unlock()
					for free == 0 {
						c.Wait()
					}
					free--
					seated++
				}()
			case "table":
				mu.Lock()
				free++
				mu.Unlock()
			case "signal":
				c.Signal()
			case "broadcast":
				c.Broadcast()
			}
			synctest.Wait()
			mu.Lock()
			ops = append(ops, condOp{do, free, came - seated, seated})
			mu.Unlock()
		}
		mu.Lock()
		free += came
		mu.Unlock()
		c.Broadcast()
	})
	return ops
}

// poolOp is one press in the "shelves" diagram on a single P: which mug came, how many were made by then.
type poolOp struct {
	Do   string `json:"do"`   // get, put (the mug taken first goes back first), gc
	Mug  int    `json:"mug"`  // the number of the mug that came or went, 0 for gc
	Made int    `json:"made"` // how many times New ran
}

func playPool(todo []string) []poolOp {
	defer runtime.GOMAXPROCS(runtime.GOMAXPROCS(1))
	defer debug.SetGCPercent(debug.SetGCPercent(-1))
	made := 0
	p := sync.Pool{New: func() any { made++; return &struct{ id int }{made} }}
	var hands []any
	var ops []poolOp
	id := func(x any) int { return x.(*struct{ id int }).id }
	for _, do := range todo {
		switch {
		case do == "get":
			x := p.Get()
			hands = append(hands, x)
			ops = append(ops, poolOp{do, id(x), made})
		case do == "put" && len(hands) > 0:
			x := hands[0]
			hands = hands[1:]
			p.Put(x)
			ops = append(ops, poolOp{do, id(x), made})
		case do == "gc":
			runtime.GC()
			ops = append(ops, poolOp{do, 0, made})
		}
	}
	return ops
}

func trace(t *testing.T, name string, got any) {
	t.Helper()
	data, err := json.Marshal(got)
	if err != nil {
		t.Fatal(err)
	}
	if *update {
		if err := os.WriteFile(name, append(data, '\n'), 0o644); err != nil {
			t.Fatal(err)
		}
	}
	want, err := os.ReadFile(name)
	if err != nil {
		t.Fatal(err)
	}
	if string(want) != string(data)+"\n" {
		t.Fatalf("Go behaves differently from %s: run with -update and check the diagram", name)
	}
}

func plans(count, length int, pick []string) [][]string {
	r := rand.New(rand.NewPCG(24, 12))
	var all [][]string
	for range count {
		var todo []string
		for range length {
			todo = append(todo, pick[r.IntN(len(pick))])
		}
		all = append(all, todo)
	}
	return all
}

func TestCondTrace(t *testing.T) {
	var all [][]condOp
	for _, todo := range plans(120, 12, []string{"guest", "guest", "guest", "table", "table", "signal", "signal", "broadcast"}) {
		all = append(all, playCond(t, todo))
	}
	trace(t, "testdata/cond_trace.json", all)
}

func TestPoolTrace(t *testing.T) {
	if raceEnabled {
		t.Skip("with -race the pool throws objects away on purpose")
	}
	var all [][]poolOp
	for _, todo := range plans(120, 16, []string{"get", "get", "get", "put", "put", "put", "gc"}) {
		all = append(all, playPool(todo))
	}
	trace(t, "testdata/pool_trace.json", all)
}
