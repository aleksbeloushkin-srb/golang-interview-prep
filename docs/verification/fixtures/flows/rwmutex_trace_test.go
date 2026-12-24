package flows

import (
	"encoding/json"
	"flag"
	"math/rand/v2"
	"os"
	"reflect"
	"runtime"
	"slices"
	"sync"
	"testing"
	"unsafe"
)

var updateRW = flag.Bool("update-rwmutex", false, "rewrite testdata/rwmutex_trace.json")

// rwOp is one press of a button in the RWMutex diagram and what a real RWMutex looked like once everybody settled.
type rwOp struct {
	Do     string `json:"do"`     // rlock, runlock (the reader who came first leaves), lock, unlock
	Count  int32  `json:"count"`  // readerCount
	Wait   int32  `json:"wait"`   // readerWait
	Inside []int  `json:"inside"` // who holds the lock
}

func playRW(todo []string) []rwOp {
	defer runtime.GOMAXPROCS(runtime.GOMAXPROCS(1))
	var (
		m       sync.RWMutex
		guard   sync.Mutex
		readers []int
		writer  int
		ops     []rwOp
		wg      sync.WaitGroup
	)
	p := unsafe.Pointer(&m)
	leave := make([]chan bool, len(todo)+1)
	for i := range leave {
		leave[i] = make(chan bool)
	}
	settle := func() {
		for range 12 {
			runtime.Gosched()
		}
	}
	come := func(g int, do string) {
		defer wg.Done()
		if do == "rlock" {
			m.RLock()
			guard.Lock()
			readers = append(readers, g)
			guard.Unlock()
			<-leave[g]
			m.RUnlock()
			return
		}
		m.Lock()
		guard.Lock()
		writer = g
		guard.Unlock()
		<-leave[g]
		m.Unlock()
	}
	step := func(i int, do string) bool {
		guard.Lock()
		defer guard.Unlock()
		switch {
		case do == "rlock" || do == "lock":
			wg.Add(1)
			go come(i+1, do)
		case do == "runlock" && len(readers) > 0:
			g := readers[0]
			readers = readers[1:]
			leave[g] <- true
		case do == "unlock" && writer != 0:
			g := writer
			writer = 0
			leave[g] <- true
		default:
			return false
		}
		return true
	}
	for i, do := range todo {
		if !step(i, do) {
			continue
		}
		settle()
		guard.Lock()
		inside := slices.Clone(readers)
		if writer != 0 {
			inside = append(inside, writer)
		}
		guard.Unlock()
		slices.Sort(inside)
		if inside == nil {
			inside = []int{}
		}
		ops = append(ops, rwOp{do, word(p, 4), word(p, 5), inside})
	}
	for step(0, "runlock") || step(0, "unlock") {
		settle()
	}
	wg.Wait()
	return ops
}

// TestRWMutexTrace records what a real RWMutex does; the JS model of the diagram must do the same.
func TestRWMutexTrace(t *testing.T) {
	r := rand.New(rand.NewPCG(24, 12))
	var plans [][]string
	for range 120 {
		var todo []string
		for range 14 {
			todo = append(todo, []string{"rlock", "rlock", "rlock", "runlock", "runlock", "lock", "unlock", "unlock"}[r.IntN(8)])
		}
		plans = append(plans, todo)
	}
	var all [][]rwOp
	for _, todo := range plans {
		all = append(all, playRW(todo))
	}
	const name = "testdata/rwmutex_trace.json"
	if *updateRW {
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
	var want [][]rwOp
	if err := json.Unmarshal(data, &want); err != nil {
		t.Fatal(err)
	}
	for i, todo := range plans { // the scheduler may interfere, so a mismatch gets a few more tries
		got := all[i]
		for try := 0; try < 20 && !reflect.DeepEqual(got, want[i]); try++ {
			got = playRW(todo)
		}
		if !reflect.DeepEqual(got, want[i]) {
			t.Fatalf("scenario %d %v:\ngot  %v\nwant %v", i+1, todo, got, want[i])
		}
	}
}
