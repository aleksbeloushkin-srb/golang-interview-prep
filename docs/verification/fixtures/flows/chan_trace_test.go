//go:build go1.25

package flows

import (
	"encoding/json"
	"flag"
	"fmt"
	"math/rand/v2"
	"os"
	"slices"
	"sync"
	"testing"
	"testing/synctest"
)

var update = flag.Bool("update", false, "rewrite testdata/chan_trace.json")

// op is one press of a button in the "try it yourself" diagram and what a real channel did with it.
// Every operation runs in its own goroutine, numbered from 1.
type op struct {
	Do     string   `json:"do"`     // send, recv, close
	Len    int      `json:"len"`    // len(ch) once every goroutine has finished or fallen asleep
	Asleep []int    `json:"asleep"` // goroutines blocked on the channel
	Done   []string `json:"done"`   // what finished during this operation: "3 recv 1 true", "4 send", "5 panic send on closed channel"
}

type scenario struct {
	Cap int  `json:"cap"`
	Ops []op `json:"ops"`
}

func play(t *testing.T, size int, todo []string) scenario {
	s := scenario{Cap: size}
	synctest.Test(t, func(t *testing.T) {
		ch, finished := make(chan int, size), make(chan string, 100)
		asleep := map[int]bool{}
		for i, do := range todo {
			g := i + 1
			go func() {
				defer func() {
					if r := recover(); r != nil {
						finished <- fmt.Sprintf("%d panic %v", g, r)
					}
				}()
				switch do {
				case "send":
					ch <- g
					finished <- fmt.Sprintf("%d send", g)
				case "recv":
					v, ok := <-ch
					finished <- fmt.Sprintf("%d recv %d %t", g, v, ok)
				case "close":
					close(ch)
					finished <- fmt.Sprintf("%d close", g)
				}
			}()
			synctest.Wait()
			asleep[g] = true
			done, crashed := []string{}, false
			for len(finished) > 0 {
				r := <-finished
				var id int
				var what string
				fmt.Sscan(r, &id, &what)
				delete(asleep, id)
				done = append(done, r)
				crashed = crashed || what == "panic"
			}
			slices.Sort(done)
			ids := []int{}
			for id := range asleep {
				ids = append(ids, id)
			}
			slices.Sort(ids)
			s.Ops = append(s.Ops, op{do, len(ch), ids, done})
			if crashed {
				break // without recover the program is dead
			}
		}
		// Let the sleepers go: a bubble must not end with blocked goroutines.
		func() { defer func() { _ = recover() }(); close(ch) }()
		synctest.Wait()
	})
	return s
}

// TestChanTrace records what a real channel does in random scenarios; the JS model of the diagram must do the same.
func TestChanTrace(t *testing.T) {
	r := rand.New(rand.NewPCG(24, 12))
	var all []scenario
	for size := range 4 {
		for range 30 {
			var todo []string
			for range 14 {
				switch n := r.IntN(20); {
				case n < 10:
					todo = append(todo, "send")
				case n < 19:
					todo = append(todo, "recv")
				default:
					todo = append(todo, "close")
				}
			}
			all = append(all, play(t, size, todo))
		}
	}
	got, err := json.Marshal(all)
	if err != nil {
		t.Fatal(err)
	}
	const name = "testdata/chan_trace.json"
	if *update {
		if err := os.WriteFile(name, append(got, '\n'), 0o644); err != nil {
			t.Fatal(err)
		}
	}
	want, err := os.ReadFile(name)
	if err != nil {
		t.Fatal(err)
	}
	if string(want) != string(got)+"\n" {
		t.Fatal("a real channel behaves differently from testdata/chan_trace.json: run with -update and check the diagram")
	}
}

// wg.Go came with Go 1.25: Add and Done are inside, so they cannot be put in the wrong place.
func departTogether() {
	var wg sync.WaitGroup
	wg.Go(walk)
	wg.Wait()
	leave()
}

func TestDepartTogether(t *testing.T) { departTogether() }
