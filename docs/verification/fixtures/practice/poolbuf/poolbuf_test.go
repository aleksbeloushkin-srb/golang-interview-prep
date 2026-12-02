package poolbuf

import (
	"fmt"
	"sync"
	"testing"
)

func TestFormat(t *testing.T) {
	if got := string(Render([]string{"a", "b"})); got != "0:a;1:b;" {
		t.Fatalf("Render(a, b) = %q, want %q", got, "0:a;1:b;")
	}
	if got := Render(nil); len(got) != 0 {
		t.Fatalf("Render(nil) = %q, want an empty result", got)
	}
}

// Buffers come back from the pool with the bytes of an earlier call.
func TestNoLeftoversFromPreviousUse(t *testing.T) {
	for range 200 {
		if got := string(Render([]string{"a", "b"})); got != "0:a;1:b;" {
			t.Fatalf("Render(a, b) = %q: leftovers of an earlier call — reset the buffer before use", got)
		}
		if got := string(Render([]string{"x"})); got != "0:x;" {
			t.Fatalf("Render(x) = %q, want %q", got, "0:x;")
		}
	}
}

// A result must survive the next calls: its buffer goes back to the pool and is written again.
func TestResultSurvivesReuse(t *testing.T) {
	var wg sync.WaitGroup
	for g := range 8 {
		wg.Add(1)
		go func() {
			defer wg.Done()
			row := fmt.Sprintf("g%d", g)
			want := "0:" + row + ";"
			for range 500 {
				r := Render([]string{row})
				Render([]string{"zzzz", "yyyy"})
				if string(r) != want {
					t.Errorf("a result changed after its buffer was reused: %q, want %q", r, want)
					return
				}
			}
		}()
	}
	wg.Wait()
}
