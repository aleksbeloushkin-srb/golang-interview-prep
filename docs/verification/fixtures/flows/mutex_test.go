package flows

import (
	"errors"
	"fmt"
	"runtime"
	"strings"
	"sync"
	"sync/atomic"
	"testing"
	"time"
	"unsafe"
)

// Mutex: Anna and Boris share one safe. The panels of the mutex-* diagrams are verbatim parts of this file.

var (
	mu      sync.Mutex
	balance int
)

func anna() {
	mu.Lock()
	balance += 50
	mu.Unlock()
}

func boris() {
	mu.Lock()
	balance += 30
	mu.Unlock()
}

func vera() {
	for range 1000 {
		mu.Lock()
		countMoney()
		mu.Unlock()
	}
}

func countMoney() {}

func TestMutexTwoDeposits(t *testing.T) {
	for range 1000 {
		balance = 100
		var wg sync.WaitGroup
		wg.Add(2)
		go func() { defer wg.Done(); anna() }()
		go func() { defer wg.Done(); boris() }()
		vera()
		wg.Wait()
		if balance != 180 {
			t.Fatalf("balance = %d", balance)
		}
	}
}

// Without a lock the same += is three actions, and in this order the deposit of Anna is lost.
// The race itself runs in racedemo_test.go: it needs its own build tag.
func Example_mutexLost() {
	balance = 100
	a := balance
	b := balance
	a += 50
	b += 30
	balance = a
	fmt.Println(balance)
	balance = b
	fmt.Println(balance)
	// Output:
	// 150
	// 130
}

var errEmpty = errors.New("the safe is empty")

func takeForgot(amount int) error {
	mu.Lock()
	if balance < amount {
		return errEmpty
	}
	balance -= amount
	mu.Unlock()
	return nil
}

func takeDefer(amount int) error {
	mu.Lock()
	defer mu.Unlock()
	if balance < amount {
		return errEmpty
	}
	balance -= amount
	return nil
}

func TestMutexForgotten(t *testing.T) {
	balance = 0
	if err := takeForgot(50); err == nil || mu.TryLock() {
		t.Fatal("the early return must leave the mutex locked")
	}
	mu.Unlock()
	if err := takeDefer(50); err == nil || !mu.TryLock() {
		t.Fatal("defer must unlock on every return")
	}
	mu.Unlock()
}

// state is the word of sync.Mutex: 1 locked, 2 woken, 4 starving, 8 for every sleeping goroutine.
func state(m *sync.Mutex) int32 { return atomic.LoadInt32((*int32)(unsafe.Pointer(m))) }

// The numbers on the mutex-lock and mutex-starve diagrams, read from a real mutex. On one P nobody runs until we yield,
// so there is time to look between «woken» and «took the lock».
func TestMutexStates(t *testing.T) {
	defer runtime.GOMAXPROCS(runtime.GOMAXPROCS(1))
	for try := range 20 {
		var m sync.Mutex
		var got []int32
		note := func() { got = append(got, state(&m)) }
		settle := func() {
			for range 5 {
				runtime.Gosched()
			}
		}
		release, done := make(chan bool), make(chan bool)
		m.Lock()
		note() // 1: locked
		go func() { m.Lock(); <-release; m.Unlock(); close(done) }()
		settle()
		note() // 9: locked, one sleeps
		m.Unlock()
		note() // 2: free, the sleeper is woken but has not run yet
		m.Lock()
		note() // 3: a newcomer that was already running got in first
		settle()
		note()                                                             // 9: the woken one went back to sleep, now at the head of the queue
		for start := time.Now(); time.Since(start) < 2*time.Millisecond; { // more than 1 ms passes
		}
		m.Unlock()
		m.Lock()
		settle()
		note() // 13: locked, starving, one sleeps
		m.Unlock()
		note() // 1: handed over to the sleeper, who left the starvation mode
		close(release)
		<-done
		note() // 0
		if want := "[1 9 2 3 9 13 1 0]"; fmt.Sprint(got) == want {
			return
		} else if try == 19 {
			t.Fatalf("got %v, want %s", got, want)
		}
	}
}

// What a goroutine dump calls the sleeping goroutines of the diagrams.
func TestDumpNames(t *testing.T) {
	var m sync.Mutex
	pass := make(chan string)
	m.Lock()
	go func() { pass <- "pizza" }()
	defer func() { <-pass }()
	empty := make(chan string)
	go func() { <-empty }()
	defer close(empty)
	go func() { m.Lock(); m.Unlock() }()
	defer m.Unlock()
	time.Sleep(20 * time.Millisecond)
	buf := make([]byte, 1<<16)
	dump := string(buf[:runtime.Stack(buf, true)])
	for _, want := range []string{"[chan send]", "[chan receive]", "[sync.Mutex.Lock]"} {
		if !strings.Contains(dump, want) {
			t.Errorf("no %s in the dump:\n%s", want, dump)
		}
	}
}
