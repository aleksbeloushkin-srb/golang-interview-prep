package flows

import (
	"context"
	"fmt"
	"runtime"
	"runtime/debug"
	"strings"
	"sync"
	"sync/atomic"
	"testing"
	"time"
	"unsafe"
)

// The panels of the select-*, wg-*, rw-*, once-*, cond-*, atomic-*, ctx-*, sem-* and pool-* diagrams are verbatim parts
// of this file; the numbers and the order of events in their captions are what the tests below see on a real runtime.

func quiet()                             { time.Sleep(20 * time.Millisecond) }
func serve(s string)                     { fmt.Println("serve", s) }
func dump() string                       { b := make([]byte, 1<<17); return string(b[:runtime.Stack(b, true)]) }
func word(p unsafe.Pointer, i int) int32 { return atomic.LoadInt32((*int32)(unsafe.Add(p, 4*i))) }

/* ---------- select ---------- */

func waitBoth(kitchen, bar chan string) {
	select {
	case dish := <-kitchen:
		serve(dish)
	case drink := <-bar:
		serve(drink)
	}
}

// openLate is the kitchen and the bar of the select-sleep diagram: two goroutines, so either may be first.
func openLate(kitchen, bar chan string) {
	go func() { kitchen <- "soup" }()
	go func() { bar <- "tea" }()
}

func glance(kitchen chan string) {
	select {
	case dish := <-kitchen:
		serve(dish)
	default:
		cleanTable()
	}
}

func cleanTable() { fmt.Println("clean the table") }

func Example_selectSleep() {
	kitchen, bar := make(chan string), make(chan string)
	go func() { quiet(); bar <- "tea" }()
	waitBoth(kitchen, bar)
	glance(kitchen)
	// Output:
	// serve tea
	// clean the table
}

func TestSelectIsFair(t *testing.T) {
	kitchen, bar := make(chan string, 1), make(chan string, 1)
	first := 0
	const rounds = 1_000_000
	kitchen <- "soup"
	bar <- "tea"
	for range rounds {
		select {
		case d := <-kitchen:
			first++
			kitchen <- d
		case d := <-bar:
			bar <- d
		}
	}
	t.Logf("the upper case ran %d times of %d", first, rounds)
	if first < rounds*49/100 || first > rounds*51/100 {
		t.Errorf("the upper case ran %d times of %d", first, rounds)
	}
}

func TestSelectSleepsInBothQueues(t *testing.T) {
	kitchen, bar := make(chan string), make(chan string)
	got := make(chan string)
	go func() {
		select {
		case d := <-kitchen:
			got <- d
		case d := <-bar:
			got <- d
		}
	}()
	quiet()
	if !strings.Contains(dump(), "[select]") {
		t.Error("a goroutine asleep in select must be [select] in the dump")
	}
	bar <- "tea"
	if d := <-got; d != "tea" {
		t.Fatal(d)
	}
	select { // the waiter has left the queue of the kitchen: nobody takes the soup
	case kitchen <- "soup":
		t.Fatal("the waiter is still in the queue of the kitchen")
	default:
	}
}

/* ---------- WaitGroup ---------- */

func excursion() {
	var wg sync.WaitGroup
	wg.Add(2)
	go tour(&wg)
	go tour(&wg)
	wg.Wait()
	leave()
}

func tour(wg *sync.WaitGroup) {
	defer wg.Done()
	walk()
}

func walk()  {}
func leave() {}

func TestWaitGroupState(t *testing.T) {
	excursion()
	var wg sync.WaitGroup
	p := unsafe.Pointer(&wg)
	note := func(want string) { // the high half is the counter, the low half — how many sleep in Wait
		t.Helper()
		if got := fmt.Sprintf("counter %d, waiters %d", word(p, 1), word(p, 0)); got != want {
			t.Errorf("got %s, want %s", got, want)
		}
	}
	wg.Add(2)
	note("counter 2, waiters 0")
	back := make(chan bool)
	go func() { wg.Wait(); back <- true }()
	quiet()
	note("counter 2, waiters 1")
	d := dump()
	t.Log("in the dump:", strings.Contains(d, "[sync.WaitGroup.Wait]"), strings.Contains(d, "[semacquire]"))
	wg.Done()
	note("counter 1, waiters 1")
	wg.Done()
	note("counter 0, waiters 0")
	<-back
	defer func() {
		if r := recover(); r != "sync: negative WaitGroup counter" {
			t.Error(r)
		}
	}()
	wg.Done()
}

/* ---------- RWMutex ---------- */

var (
	rw   sync.RWMutex
	rate = 1.08
)

func reader() {
	rw.RLock()
	show(rate)
	rw.RUnlock()
}

func writer() {
	rw.Lock()
	rate = 1.09
	rw.Unlock()
}

func show(float64) {}

func report() {
	rw.RLock()
	defer rw.RUnlock()
	total()
}

func total() {
	rw.RLock()
	defer rw.RUnlock()
}

func TestRWMutexState(t *testing.T) {
	reader()
	writer()
	report()
	var m sync.RWMutex
	p := unsafe.Pointer(&m)
	const max = 1 << 30
	note := func(count, wait int32) {
		t.Helper()
		if c, w := word(p, 4), word(p, 5); c != count || w != wait {
			t.Errorf("readerCount %d, readerWait %d; want %d, %d", c, w, count, wait)
		}
	}
	m.RLock()
	m.RLock()
	note(2, 0)
	wrote, read := make(chan bool), make(chan bool)
	go func() { m.Lock(); wrote <- true; <-wrote; m.Unlock() }()
	quiet()
	note(2-max, 2) // the writer is here and waits for exactly these two
	go func() { m.RLock(); read <- true }()
	quiet()
	note(3-max, 2) // the third reader went to sleep behind the writer
	d := dump()
	t.Log("in the dump:", strings.Contains(d, "[sync.RWMutex.Lock]"), strings.Contains(d, "[sync.RWMutex.RLock]"))
	m.RUnlock()
	note(2-max, 1)
	m.RUnlock()
	<-wrote
	note(1-max, 0)
	select {
	case <-read:
		t.Fatal("a reader got in together with the writer")
	default:
	}
	wrote <- true
	<-read
	note(1, 0)
	m.RUnlock()
}

// RLock inside RLock is fine until a writer comes in between.
func TestRecursiveRLockDeadlocks(t *testing.T) {
	var m sync.RWMutex
	m.RLock()
	go m.Lock()
	quiet()
	if m.TryRLock() {
		t.Fatal("a second RLock must wait behind the writer")
	}
}

/* ---------- Once ---------- */

var once sync.Once

func anyone() {
	once.Do(warmUp)
	pour()
}

func warmUp() {}

var machine = sync.OnceValue(heat)

func heat() int { return 93 }

func brew() {
	temp := machine()
	pourAt(temp)
}

func pourAt(int) {}
func pour()      {}

func TestOnce(t *testing.T) {
	anyone()
	brew()
	var o sync.Once
	var log []string
	var mu sync.Mutex
	say := func(s string) { mu.Lock(); log = append(log, s); mu.Unlock() }
	var wg sync.WaitGroup
	wg.Add(2)
	go func() { defer wg.Done(); o.Do(func() { say("start"); quiet(); quiet(); say("ready") }); say("pour") }()
	quiet()
	go func() { defer wg.Done(); o.Do(func() { say("again") }); say("pour") }()
	wg.Wait()
	if got := fmt.Sprint(log); got != "[start ready pour pour]" {
		t.Error(got) // the second Do returns only when the first function has finished
	}
	var broken sync.Once
	calls := 0
	for range 2 {
		func() { defer func() { _ = recover() }(); broken.Do(func() { calls++; panic("no water") }) }()
	}
	if calls != 1 {
		t.Error("Once must count a panicking function as done, calls:", calls)
	}
	value, panics := sync.OnceValue(func() int { panic("no water") }), 0
	for range 2 {
		func() {
			defer func() {
				if recover() == "no water" {
					panics++
				}
			}()
			value()
		}()
	}
	if panics != 2 {
		t.Error("OnceValue must repeat the panic, panics:", panics)
	}
}

/* ---------- Cond: a cafe, one book of tables, one bell ---------- */

var (
	book sync.Mutex            // the book of tables: one person at a time
	bell = sync.NewCond(&book) // wakes those who wait for a table
	free int                   // free tables, written in the book
)

func guest() {
	book.Lock()
	for free == 0 {
		bell.Wait()
	}
	free--
	book.Unlock()
}

func clearTable() {
	book.Lock()
	free++
	book.Unlock()
	bell.Signal()
}

// takeTable is what a guest can do without Cond: look, leave, look again.
func takeTable() bool {
	book.Lock()
	defer book.Unlock()
	if free == 0 {
		return false
	}
	free--
	return true
}

func ask() {
	for !takeTable() {
	}
}

func askRarely() {
	for !takeTable() {
		time.Sleep(time.Second)
	}
}

func tables(n int) { book.Lock(); free = n; book.Unlock() }

func TestCond(t *testing.T) {
	tables(0)
	var wg sync.WaitGroup
	wg.Add(3)
	for range 3 {
		go func() { defer wg.Done(); guest() }()
	}
	quiet()
	if !strings.Contains(dump(), "[sync.Cond.Wait]") {
		t.Error("no [sync.Cond.Wait] in the dump")
	}
	if !book.TryLock() {
		t.Fatal("a guest asleep in Wait must have given the book back")
	}
	book.Unlock()
	for range 3 {
		clearTable()
	}
	wg.Wait()
	if tables(1); !takeTable() || takeTable() {
		t.Error("one table — one guest")
	}
	tables(1)
	ask()
	tables(1)
	askRarely()
}

// How often a guest looks into the book for nothing when there is no Cond.
func TestAskingBurnsTheCore(t *testing.T) {
	tables(0)
	looks := 0
	for start := time.Now(); time.Since(start) < 100*time.Millisecond; looks++ {
		if takeTable() {
			t.Fatal("no table was cleared")
		}
	}
	t.Logf("%d looks per second", looks*10)
	if looks < 100_000 {
		t.Errorf("only %d looks in 0.1 s", looks)
	}
}

/* ---------- atomic ---------- */

var tickets atomic.Int64

func buy() bool {
	n := tickets.Load()
	if n == 0 {
		return false
	}
	return tickets.CompareAndSwap(n, n-1)
}

var visits atomic.Int64

func enter() { visits.Add(1) }

func Example_atomicTicket() {
	tickets.Store(1)
	a, b := tickets.Load(), tickets.Load()
	fmt.Println(tickets.CompareAndSwap(a, a-1), tickets.Load())
	fmt.Println(tickets.CompareAndSwap(b, b-1), tickets.Load())
	// Output:
	// true 0
	// false 0
}

func TestAtomicAddLosesNothing(t *testing.T) {
	tickets.Store(1)
	if !buy() || buy() {
		t.Error("one ticket — one buyer")
	}
	var wg sync.WaitGroup
	visits.Store(0)
	for range 8 {
		wg.Add(1)
		go func() {
			defer wg.Done()
			for range 25_000 {
				enter()
			}
		}()
	}
	wg.Wait()
	if visits.Load() != 200_000 {
		t.Error(visits.Load())
	}
}

/* ---------- context ---------- */

func search(ctx context.Context, found chan string) error {
	select {
	case car := <-found:
		serve(car)
		return nil
	case <-ctx.Done():
		return ctx.Err()
	}
}

func order(top context.Context, found chan string) {
	ctx, stop := context.WithCancel(top)
	go search(ctx, found)
	changeMind()
	stop()
}

func changeMind() { quiet() }

func TestContextTree(t *testing.T) {
	order(context.Background(), make(chan string))
	request, stop := context.WithTimeout(context.Background(), time.Minute)
	db, stopDB := context.WithTimeout(request, 10*time.Millisecond)
	defer stopDB()
	cache, stopCache := context.WithCancel(request)
	defer stopCache()
	mail := context.WithoutCancel(request)
	// A child cannot outlive its parent: the longer timeout is ignored.
	long, stopLong := context.WithTimeout(request, time.Hour)
	defer stopLong()
	a, _ := request.Deadline()
	if b, _ := long.Deadline(); !a.Equal(b) {
		t.Error("a child got a later deadline than its parent")
	}
	<-db.Done()
	if db.Err() != context.DeadlineExceeded || request.Err() != nil || cache.Err() != nil {
		t.Error("the timeout of a child must not touch the parent and the neighbours")
	}
	stop()
	if request.Err() != context.Canceled || cache.Err() != context.Canceled || long.Err() != context.Canceled {
		t.Error("cancel must go down the whole tree before it returns")
	}
	if db.Err() != context.DeadlineExceeded {
		t.Error("the first reason stays")
	}
	if mail.Err() != nil || mail.Done() != nil {
		t.Error("WithoutCancel must survive the parent")
	}
}

/* ---------- Semaphore: a buffered channel ---------- */

func park(places chan struct{}) {
	places <- struct{}{}
	shop()
	<-places
}

func shop() {}

func TestSemaphoreHasNoBuffer(t *testing.T) {
	places := make(chan struct{}, 2)
	park(places)
	size := func(f func()) uint64 {
		var a, b runtime.MemStats
		defer debug.SetGCPercent(debug.SetGCPercent(-1))
		runtime.ReadMemStats(&a)
		f()
		runtime.ReadMemStats(&b)
		return b.TotalAlloc - a.TotalAlloc
	}
	var keep [100]chan struct{}
	small := size(func() {
		for i := range keep {
			keep[i] = make(chan struct{}, 2)
		}
	})
	big := size(func() {
		for i := range keep {
			keep[i] = make(chan struct{}, 1_000_000)
		}
	})
	t.Logf("a semaphore for 2 places takes %d bytes, for a million — %d", small/100, big/100)
	if big > small+1000 {
		t.Error("the buffer of chan struct{} must take no memory")
	}
}

/* ---------- sync.Pool: paper cups and mugs ---------- */

type cup struct{ tea [4096]byte }

var mugsMade int

var mugs = sync.Pool{New: func() any { mugsMade++; return new(cup) }}

func paper() {
	c := new(cup)
	drink(c)
}

func mug() {
	c := mugs.Get().(*cup)
	drink(c)
	mugs.Put(c)
}

var table *cup

// drink leaves the cup on a table that everybody sees, so the cup escapes to the heap. A cup that stays
// with its guest lives on the stack: no garbage, and a pool has nothing to help with (stayed).
//
//go:noinline
func drink(c *cup) { c.tea[0]++; table = c }

func stayed() {
	c := new(cup)
	c.tea[0]++
}

// A million guests: how much memory and how many collections it takes with paper cups and with mugs.
func TestPoolRestsTheCollector(t *testing.T) {
	const guests = 1_000_000
	serveAll := func(name string, visit func()) (allocs, collections uint64) {
		runtime.GC()
		var a, b runtime.MemStats
		runtime.ReadMemStats(&a)
		for range guests {
			visit()
		}
		runtime.ReadMemStats(&b)
		t.Logf("%-6s %d new cups, %.1f GB, %d collections", name, b.Mallocs-a.Mallocs, float64(b.TotalAlloc-a.TotalAlloc)/1e9, b.NumGC-a.NumGC)
		return b.Mallocs - a.Mallocs, uint64(b.NumGC - a.NumGC)
	}
	if n, _ := serveAll("stayed", stayed); n > 100 {
		t.Error("a cup that does not escape must stay on the stack")
	}
	manyCups, manyGC := serveAll("paper", paper)
	mugsMade = 0
	fewCups, fewGC := serveAll("mugs", mug)
	t.Logf("New made %d mug(s); the other allocations are the shelves of the pool", mugsMade)
	if manyCups < guests || manyGC == 0 {
		t.Error("paper cups must be thrown away every time")
	}
	if !raceEnabled && (mugsMade != 1 || fewCups > 10 || fewGC != 0) { // with -race the pool throws objects away on purpose
		t.Error("mugs must come back")
	}
}

func TestPoolLivesTwoCollections(t *testing.T) {
	defer debug.SetGCPercent(debug.SetGCPercent(-1))
	defer runtime.GOMAXPROCS(runtime.GOMAXPROCS(1))
	made := 0
	p := sync.Pool{New: func() any { made++; return new(cup) }}
	lucky := false
	for range 50 {
		made = 0
		x := p.Get()
		p.Put(x)
		runtime.GC()
		y := p.Get() // from the victim cache
		survived := y == x && made == 1
		p.Put(y)
		runtime.GC()
		runtime.GC()
		p.Get()
		if made < 2 {
			t.Fatal("an object must not live through two collections")
		}
		lucky = lucky || survived
	}
	if !lucky {
		t.Error("an object must live through one collection")
	}
}

// A mug in private is out of reach for another P; only shared can be robbed. With one mug on P0 a guest on P1 gets a
// new one, with two — the second. The plan is fixed by running on one P at a time: the shelf of the old P stays behind.
func TestPoolPrivateIsNotStolen(t *testing.T) {
	if raceEnabled {
		t.Skip("with -race the pool throws objects away on purpose")
	}
	defer debug.SetGCPercent(debug.SetGCPercent(-1))
	defer runtime.GOMAXPROCS(runtime.GOMAXPROCS(2))
	stolen := map[int]int{}
	for _, mugs := range []int{1, 2} {
		for range 200 {
			made := 0
			p := sync.Pool{New: func() any { made++; return new(cup) }}
			var kept []any
			for range mugs {
				kept = append(kept, p.Get())
			}
			for _, x := range kept {
				p.Put(x)
			}
			// Keep this P busy, so that the other goroutine has to run on the other one.
			var ready atomic.Bool
			before := made
			go func() { p.Get(); ready.Store(true) }()
			for !ready.Load() {
			}
			if made == before {
				stolen[mugs]++
			}
		}
	}
	t.Logf("another P found a mug: %d of 200 with one mug on the shelf, %d of 200 with two", stolen[1], stolen[2])
	if stolen[1] > 20 || stolen[2] < 150 {
		t.Error("private must stay with its P, shared may be taken")
	}
}
