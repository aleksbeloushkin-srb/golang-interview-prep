package flows

import (
	"fmt"
	"testing"
	"time"
)

// Channels: a cook puts dishes on the pass, a waiter takes them. The panels of the chan-* diagrams are verbatim parts of these examples.

func Example_chanHand() {
	menu := []string{"pizza", "soup"}
	pass := make(chan string)
	go func() {
		for _, dish := range menu {
			pass <- dish
		}
		close(pass)
	}()
	for dish := range pass {
		fmt.Println(dish)
	}
	// Output:
	// pizza
	// soup
}

func Example_chanBuffer() {
	menu := []string{"pizza", "soup", "salad"}
	pass := make(chan string, 2)
	go func() {
		for _, dish := range menu {
			pass <- dish
		}
		close(pass)
	}()
	time.Sleep(20 * time.Millisecond) // the waiter is late: two dishes are on the shelf, the cook holds the third
	fmt.Println("on the shelf:", len(pass))
	for dish := range pass {
		fmt.Println(dish)
	}
	// Output:
	// on the shelf: 2
	// pizza
	// soup
	// salad
}

func Example_chanClose() {
	pass, served, done := make(chan string, 1), make(chan bool), make(chan bool)
	go func() {
		defer close(done)
		defer func() { fmt.Println(recover()) }()
		pass <- "soup"
		close(pass)
		<-served
		pass <- "cake"
	}()
	dish, ok := <-pass
	fmt.Printf("%q %t\n", dish, ok)
	dish, ok = <-pass
	fmt.Printf("%q %t\n", dish, ok)
	close(served)
	<-done
	// Output:
	// "soup" true
	// "" false
	// send on closed channel
}

// Whoever comes first waits: a sender without a receiver and a receiver without a sender.
func TestChanWhoWaits(t *testing.T) {
	pass, passed := make(chan string), make(chan bool, 1)
	go func() { pass <- "pizza"; passed <- true }()
	select {
	case <-passed:
		t.Fatal("a send on an unbuffered channel did not wait for the receiver")
	case <-time.After(20 * time.Millisecond):
	}
	if got := <-pass; got != "pizza" {
		t.Fatalf("got %q", got)
	}
	<-passed

	got := make(chan string, 1)
	go func() { got <- <-pass }()
	select {
	case <-got:
		t.Fatal("a receive did not wait for the sender")
	case <-time.After(20 * time.Millisecond):
	}
	pass <- "soup"
	if dish := <-got; dish != "soup" {
		t.Fatalf("got %q", dish)
	}
}

// A receive from a full buffer takes the head and puts the value of the waiting sender on the shelf by itself:
// right after the receive the shelf is full again, whether the sender has run or not.
func TestChanBufferRefill(t *testing.T) {
	pass := make(chan string, 2)
	pass <- "pizza"
	pass <- "soup"
	go func() { pass <- "salad" }()
	time.Sleep(20 * time.Millisecond)
	if got := <-pass; got != "pizza" || len(pass) != 2 {
		t.Fatalf("got %q, on the shelf %d", got, len(pass))
	}
	if a, b := <-pass, <-pass; a != "soup" || b != "salad" {
		t.Fatalf("got %q, %q", a, b)
	}
}
