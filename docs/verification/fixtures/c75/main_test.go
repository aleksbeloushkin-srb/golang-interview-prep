package main

import (
	"os/exec"
	"strings"
	"testing"
)

// The card's practice answer: the range loop prints only "a", and Pull starts the sequence again.
func TestOutput(t *testing.T) {
	const want = "push: a\npull: a true"
	for i := 0; i < 20; i++ {
		out, err := exec.Command("go", "run", "-race", ".").CombinedOutput()
		if err != nil {
			t.Fatalf("go run: %v\n%s", err, out)
		}
		if got := strings.TrimSpace(string(out)); got != want {
			t.Fatalf("run %d: got %q, want %q", i, got, want)
		}
	}
}
