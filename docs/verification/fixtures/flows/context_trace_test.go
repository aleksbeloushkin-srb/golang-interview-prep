//go:build go1.25

package flows

import (
	"context"
	"encoding/json"
	"math/rand/v2"
	"os"
	"testing"
	"testing/synctest"
	"time"
)

// ctxOp is one press in the "tree of contexts" diagram and the state of every context after it.
type ctxOp struct {
	Do  string   `json:"do"`  // the name of the context to cancel, or "tick": half a second passes
	Err []string `json:"err"` // one per context, in the order of ctxNames
}

var ctxNames = []string{"request", "db", "query", "cache", "mail", "send"}

func playContext(t *testing.T, todo []string) []ctxOp {
	var ops []ctxOp
	synctest.Test(t, func(t *testing.T) {
		request, stopRequest := context.WithTimeout(context.Background(), 2*time.Second)
		db, stopDB := context.WithTimeout(request, time.Second)
		query, stopQuery := context.WithCancel(db)
		cache, stopCache := context.WithCancel(request)
		mail := context.WithoutCancel(request)
		send, stopSend := context.WithTimeout(mail, 3*time.Second)
		stops := map[string]func(){"request": stopRequest, "db": stopDB, "query": stopQuery, "cache": stopCache, "mail": func() {}, "send": stopSend}
		for _, do := range todo {
			if do == "tick" {
				time.Sleep(500 * time.Millisecond)
			} else {
				stops[do]()
			}
			synctest.Wait()
			var errs []string
			for _, c := range []context.Context{request, db, query, cache, mail, send} {
				if err := c.Err(); err != nil {
					errs = append(errs, err.Error())
				} else {
					errs = append(errs, "")
				}
			}
			ops = append(ops, ctxOp{do, errs})
		}
		for _, stop := range stops {
			stop()
		}
	})
	return ops
}

// TestContextTrace records how cancellation goes down a real tree; the JS model of the diagram must do the same.
func TestContextTrace(t *testing.T) {
	r := rand.New(rand.NewPCG(24, 12))
	var all [][]ctxOp
	for range 60 {
		var todo []string
		for range 8 {
			if r.IntN(2) == 0 {
				todo = append(todo, "tick")
			} else {
				todo = append(todo, ctxNames[r.IntN(len(ctxNames))])
			}
		}
		all = append(all, playContext(t, todo))
	}
	got, err := json.Marshal(all)
	if err != nil {
		t.Fatal(err)
	}
	const name = "testdata/context_trace.json"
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
		t.Fatal("real contexts behave differently from testdata/context_trace.json: run with -update and check the diagram")
	}
}
