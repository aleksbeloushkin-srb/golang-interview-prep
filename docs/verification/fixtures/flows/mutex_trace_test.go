package flows

import (
	"encoding/json"
	"flag"
	"math/rand/v2"
	"os"
	"runtime"
	"sync"
	"sync/atomic"
	"testing"
	"time"
)

var updateMutex = flag.Bool("update-mutex", false, "rewrite testdata/mutex_trace.json")

// mutexOp is one move in the "you are the scheduler" diagram and what a real mutex looked like once everybody settled.
type mutexOp struct {
	Do     string `json:"do"`     // lock, unlock, barge (unlock, and a newcomer locks before the woken one runs), tick (1.5 ms pass)
	State  int32  `json:"state"`  // the word of the mutex
	Owner  int    `json:"owner"`  // who holds it, 0 — nobody
	Asleep int32  `json:"asleep"` // how many goroutines sleep
}

// playMutex runs the moves on one P: nobody else runs until the current goroutine yields, so the order is ours.
func playMutex(todo []string) []mutexOp {
	defer runtime.GOMAXPROCS(runtime.GOMAXPROCS(1))
	var (
		m           sync.Mutex
		owner, last atomic.Int32
		ops         []mutexOp
		wg          sync.WaitGroup
	)
	orders := make([]chan string, len(todo)+1) // what the owner is told to do
	for i := range orders {
		orders[i] = make(chan string)
	}
	settle := func() {
		for range 8 {
			runtime.Gosched()
		}
	}
	var hold func(g int32)
	hold = func(g int32) {
		m.Lock()
		owner.Store(g)
		do := <-orders[g]
		owner.Store(0)
		if do == "barge" {
			next := last.Add(1)
			m.Unlock()
			hold(next) // the same goroutine is still on the CPU: it plays the newcomer
			return
		}
		m.Unlock()
	}
	for _, do := range todo {
		switch g := owner.Load(); {
		case do == "lock":
			g := last.Add(1)
			wg.Add(1)
			go func() { defer wg.Done(); hold(g) }()
		case do == "tick":
			for start := time.Now(); time.Since(start) < 1500*time.Microsecond; {
			}
		case g != 0:
			orders[g] <- do
		default:
			continue
		}
		settle()
		ops = append(ops, mutexOp{do, state(&m), int(owner.Load()), state(&m) >> 3})
	}
	for owner.Load() != 0 {
		orders[owner.Load()] <- "unlock"
		settle()
	}
	wg.Wait()
	return ops
}

// TestMutexTrace records the moves of a real mutex; the JS model of the diagram must do the same.
func TestMutexTrace(t *testing.T) {
	r := rand.New(rand.NewPCG(24, 12))
	var plans [][]string
	for range 120 {
		var todo []string
		for range 14 {
			switch n := r.IntN(20); {
			case n < 7:
				todo = append(todo, "lock")
			case n < 10:
				todo = append(todo, "unlock")
			case n < 16:
				todo = append(todo, "barge")
			default:
				todo = append(todo, "tick")
			}
		}
		plans = append(plans, todo)
	}
	const name = "testdata/mutex_trace.json"
	var all [][]mutexOp
	for _, todo := range plans {
		all = append(all, playMutex(todo))
	}
	if *updateMutex {
		data, err := json.Marshal(all)
		if err != nil {
			t.Fatal(err)
		}
		if err := os.WriteFile(name, append(data, '\n'), 0o644); err != nil {
			t.Fatal(err)
		}
	}
	data, err := os.ReadFile(name)
	if err != nil {
		t.Fatal(err)
	}
	var want [][]mutexOp
	if err := json.Unmarshal(data, &want); err != nil {
		t.Fatal(err)
	}
	// The scheduler may take the P away in the middle of a scenario, so a mismatch gets a few more tries.
	for i, todo := range plans {
		got := all[i]
		for try := 0; try < 20 && !equalOps(got, want[i]); try++ {
			got = playMutex(todo)
		}
		if !equalOps(got, want[i]) {
			t.Fatalf("scenario %d %v:\ngot  %v\nwant %v", i+1, todo, got, want[i])
		}
	}
}

func equalOps(a, b []mutexOp) bool {
	if len(a) != len(b) {
		return false
	}
	for i := range a {
		if a[i] != b[i] {
			return false
		}
	}
	return true
}
