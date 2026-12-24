//go:build racedemo

package flows

import (
	"runtime"
	"sync"
	"sync/atomic"
	"testing"
)

// The bug of the mutex-lost diagram for real: go test -tags racedemo -run Race .        — a deposit gets lost;
// go test -race -tags racedemo -run Race .                                             — WARNING: DATA RACE.

func annaRace() {
	b := balance
	b += 50
	balance = b
}

func borisRace() {
	b := balance
	b += 30
	balance = b
}

func TestRaceLosesADeposit(t *testing.T) {
	lost := 0
	for range 200_000 {
		balance = 100
		var wg sync.WaitGroup
		wg.Add(2)
		go func() { defer wg.Done(); annaRace() }()
		go func() { defer wg.Done(); borisRace() }()
		wg.Wait()
		if balance != 180 {
			lost++
		}
	}
	t.Logf("lost deposits: %d of 200000", lost)
	if lost == 0 {
		t.Error("the race did not show up this time")
	}
}

// The bug of the wg-late diagram; go vet 1.25+ reports it: «WaitGroup.Add called from inside new goroutine».
func departTooEarly() {
	var wg sync.WaitGroup
	go func() {
		wg.Add(1)
		defer wg.Done()
		walk()
	}()
	wg.Wait()
	leave()
}

func TestDepartTooEarly(t *testing.T) { departTooEarly() }

// The mistake of the cond-for diagram: after waking up the guest does not look into the book again.
func guestOnce() {
	book.Lock()
	if free == 0 {
		bell.Wait()
	}
	free--
	book.Unlock()
}

func TestIfInsteadOfFor(t *testing.T) {
	tables(0)
	done := make(chan bool)
	go func() { guestOnce(); done <- true }()
	quiet()
	book.Lock() // the table is cleared, the bell rings, but a newcomer takes the table before the woken guest runs
	free++
	bell.Signal()
	free--
	book.Unlock()
	<-done
	book.Lock()
	defer book.Unlock()
	if free != -1 {
		t.Errorf("free = %d, want -1: two guests at one table", free)
	}
	free = 0
}

/* ---------- Memory order: what the other core sees ---------- */

// The fields lie on different cache lines, so that they travel between the cores separately.
type gap [128]byte

type mailbox struct {
	letter int32
	_      gap
	flag   int32
	_      gap
}

type safeMailbox struct {
	letter int32
	_      gap
	flag   atomic.Int32
	_      gap
}

//go:noinline
func post(mail *mailbox) int32 {
	mail.letter = 1
	mail.flag = 1
	return 0
}

//go:noinline
func look(mail *mailbox) int32 {
	flag := mail.flag
	letter := mail.letter
	return flag * (1 - letter) // 1: the flag is up, the letter is not there
}

//go:noinline
func postSafe(mail *safeMailbox) int32 {
	mail.letter = 1
	mail.flag.Store(1)
	return 0
}

//go:noinline
func lookSafe(mail *safeMailbox) int32 {
	flag := mail.flag.Load()
	letter := mail.letter
	return flag * (1 - letter)
}

// Only one half is atomic: is that enough?
//
//go:noinline
func postHalf(mail *mailbox) int32 {
	mail.letter = 1
	atomic.StoreInt32(&mail.flag, 1)
	return 0
}

//go:noinline
func lookHalf(mail *mailbox) int32 {
	flag := atomic.LoadInt32(&mail.flag)
	letter := mail.letter
	return flag * (1 - letter)
}

type lamps struct {
	left  int32
	_     gap
	right int32
	_     gap
}

type safeLamps struct {
	left  atomic.Int32
	_     gap
	right atomic.Int32
	_     gap
}

//go:noinline
func fromLeft(bridge *lamps) int32 {
	bridge.left = 1
	return bridge.right
}

//go:noinline
func fromRight(bridge *lamps) int32 {
	bridge.right = 1
	return bridge.left
}

//go:noinline
func fromLeftSafe(bridge *safeLamps) int32 {
	bridge.left.Store(1)
	return bridge.right.Load()
}

//go:noinline
func fromRightSafe(bridge *safeLamps) int32 {
	bridge.right.Store(1)
	return bridge.left.Load()
}

// collide runs one and two on different threads at the same moment many times and counts the bad outcomes.
func collide(rounds int32, reset func(), one, two func() int32, bad func(a, b int32) bool) (hits int) {
	var start, done1, done2 atomic.Int32
	var a, b int32
	worker := func(f func() int32, out *int32, done *atomic.Int32) {
		runtime.LockOSThread()
		for i := int32(1); i <= rounds; i++ {
			for start.Load() != i {
			}
			*out = f()
			done.Store(i)
		}
	}
	go worker(one, &a, &done1)
	go worker(two, &b, &done2)
	for i := int32(1); i <= rounds; i++ {
		reset()
		start.Store(i)
		for done1.Load() != i || done2.Load() != i {
		}
		if bad(a, b) {
			hits++
		}
	}
	return hits
}

// TestMemoryOrder needs no -race: it shows what the processor does with ordinary variables.
// GOARCH=amd64 on a Mac runs under Rosetta, which keeps the x86 rules.
func TestMemoryOrder(t *testing.T) {
	const rounds = 3_000_000
	var mail mailbox
	var safe safeMailbox
	letters := func(one, two func() int32) int {
		return collide(rounds, func() { mail.letter, mail.flag, safe.letter = 0, 0, 0; safe.flag.Store(0) }, one, two, func(_, b int32) bool { return b == 1 })
	}
	plain := letters(func() int32 { return post(&mail) }, func() int32 { return look(&mail) })
	store := letters(func() int32 { return postHalf(&mail) }, func() int32 { return look(&mail) })
	load := letters(func() int32 { return post(&mail) }, func() int32 { return lookHalf(&mail) })
	both := letters(func() int32 { return postSafe(&safe) }, func() int32 { return lookSafe(&safe) })
	t.Logf("%s: the flag without the letter: plain %d, only Store %d, only Load %d, Store and Load %d of %d", runtime.GOARCH, plain, store, load, both, rounds)

	var road lamps
	var safeRoad safeLamps
	drive := func(one, two func() int32) int {
		return collide(rounds, func() { road.left, road.right = 0, 0; safeRoad.left.Store(0); safeRoad.right.Store(0) }, one, two, func(a, b int32) bool { return a == 0 && b == 0 })
	}
	blind := drive(func() int32 { return fromLeft(&road) }, func() int32 { return fromRight(&road) })
	seen := drive(func() int32 { return fromLeftSafe(&safeRoad) }, func() int32 { return fromRightSafe(&safeRoad) })
	t.Logf("%s: neither saw the other: plain %d, atomic %d of %d", runtime.GOARCH, blind, seen, rounds)
	if both+seen != 0 {
		t.Errorf("atomics on both sides must keep the order, got %d", both+seen)
	}
}
