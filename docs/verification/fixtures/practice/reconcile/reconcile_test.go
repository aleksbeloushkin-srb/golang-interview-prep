package reconcile

import (
	"fmt"
	"reflect"
	"sync"
	"testing"
)

func cleanLedger(t *testing.T) *Ledger {
	t.Helper()
	l := New()
	accounts := []string{"A", "B", "C", "D", "E"}
	for i := range 50 {
		from, to := accounts[i%5], accounts[(i*3+1)%5]
		if from == to {
			to = accounts[(i+1)%5]
		}
		if err := l.Transfer(fmt.Sprintf("t%02d", i), from, to, int64(i+1)*100); err != nil {
			t.Fatal(err)
		}
	}
	return l
}

func empty(r Report) bool { return len(r.Mismatches) == 0 && len(r.Unbalanced) == 0 }

func TestCleanLedger(t *testing.T) {
	if r := Reconcile(cleanLedger(t).Snapshot()); !empty(r) {
		t.Fatalf("a clean ledger reported %+v, want no items", r)
	}
	if r := Reconcile(New().Snapshot()); !empty(r) {
		t.Fatalf("an empty ledger reported %+v, want no items", r)
	}
}

func TestDrift(t *testing.T) {
	l := cleanLedger(t)
	l.mu.Lock()
	a, b := l.balances["A"], l.balances["B"]
	l.balances["A"] += 5
	l.balances["B"] -= 3
	l.mu.Unlock()
	got := Reconcile(l.Snapshot())
	want := []Mismatch{{"A", a + 5, a}, {"B", b - 3, b}}
	if !reflect.DeepEqual(got.Mismatches, want) || len(got.Unbalanced) != 0 {
		t.Fatalf("drift of +5 on A and −3 on B: got %+v, want mismatches %+v", got, want)
	}
}

func TestUnbalancedTransfer(t *testing.T) {
	l := cleanLedger(t)
	l.mu.Lock()
	l.entries = append(l.entries, Entry{"t99", "A", -70}) // the debit without its credit
	l.balances["A"] -= 70
	l.mu.Unlock()
	got := Reconcile(l.Snapshot())
	if !reflect.DeepEqual(got.Unbalanced, []string{"t99"}) || len(got.Mismatches) != 0 {
		t.Fatalf("a transfer of one entry: got %+v, want Unbalanced [t99] and no mismatches", got)
	}
}

func TestAccountWithoutBalanceRow(t *testing.T) {
	l := cleanLedger(t)
	l.mu.Lock()
	c := l.balances["C"]
	delete(l.balances, "C")
	l.mu.Unlock()
	got := Reconcile(l.Snapshot())
	exp := []Mismatch{{"C", 0, c}}
	if !reflect.DeepEqual(got.Mismatches, exp) {
		t.Fatalf("entries of C without its balance row: got %+v, want %+v", got.Mismatches, exp)
	}
}

func TestSortedReport(t *testing.T) {
	l := New()
	for i, a := range []string{"F", "B", "E", "A", "D", "C"} {
		if err := l.Transfer(fmt.Sprintf("x%d", i), a, "Z", 10); err != nil {
			t.Fatal(err)
		}
	}
	l.mu.Lock()
	for _, a := range []string{"A", "B", "C", "D", "E", "F"} {
		l.balances[a]++
	}
	var wantUnbalanced []string
	for i := 20; i >= 1; i-- { // single credits without debits, added in reverse order
		l.entries = append(l.entries, Entry{fmt.Sprintf("u%02d", i), "Z", 1})
		l.balances["Z"]++
		wantUnbalanced = append([]string{fmt.Sprintf("u%02d", i)}, wantUnbalanced...)
	}
	l.mu.Unlock()
	got := Reconcile(l.Snapshot())
	var accounts []string
	for _, m := range got.Mismatches {
		accounts = append(accounts, m.Account)
	}
	if fmt.Sprint(accounts) != "[A B C D E F]" || !reflect.DeepEqual(got.Unbalanced, wantUnbalanced) {
		t.Fatalf("report order: mismatches %v, unbalanced %v; want accounts and transfer IDs sorted", accounts, got.Unbalanced)
	}
}

func TestSnapshotIsACopy(t *testing.T) {
	l := cleanLedger(t)
	s := l.Snapshot()
	s.Balances["A"] += 1000
	s.Entries[0].Amount = 1
	s.Entries = append(s.Entries[:1], Entry{"evil", "A", 5})
	if r := Reconcile(l.Snapshot()); !empty(r) {
		t.Fatalf("changing a snapshot changed the ledger: %+v", r)
	}
}

func TestReconcileDoesNotFix(t *testing.T) {
	l := cleanLedger(t)
	l.mu.Lock()
	l.balances["D"] += 7
	l.mu.Unlock()
	s := l.Snapshot()
	before := fmt.Sprint(s.Balances)
	first := Reconcile(s)
	if after := fmt.Sprint(s.Balances); after != before {
		t.Fatalf("Reconcile changed the snapshot: %s → %s", before, after)
	}
	if second := Reconcile(l.Snapshot()); !reflect.DeepEqual(first, second) || len(second.Mismatches) != 1 {
		t.Fatalf("Reconcile must report, not fix: first %+v, second %+v", first, second)
	}
}

// Transfers and reconciliations at the same time: a snapshot of one moment never shows a false mismatch.
// A snapshot taken under two locks fails here most of the time, not always: the test needs a transfer
// to slip in between them.
func TestConcurrentReconcile(t *testing.T) {
	l := New()
	accounts := []string{"A", "B", "C", "D", "E", "F"}
	var wg sync.WaitGroup
	for g := range 8 {
		wg.Add(1)
		go func() {
			defer wg.Done()
			for i := range 1000 {
				from, to := accounts[(g+i)%6], accounts[(g+i+1)%6]
				if err := l.Transfer(fmt.Sprintf("g%d-%d", g, i), from, to, int64(i%7+1)); err != nil {
					t.Error(err)
					return
				}
			}
		}()
	}
	done := make(chan struct{})
	go func() { wg.Wait(); close(done) }()
	for checks := 0; ; checks++ {
		if r := Reconcile(l.Snapshot()); !empty(r) {
			t.Fatalf("check %d: %+v — balances and entries are not of one moment", checks, r)
		}
		select {
		case <-done:
			if checks >= 100 {
				return
			}
		default:
		}
	}
}
