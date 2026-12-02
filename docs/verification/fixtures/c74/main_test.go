package main

import (
	"bytes"
	"os"
	"os/exec"
	"regexp"
	"strings"
	"testing"
)

// The output must be exactly what the comment on the Println line says.
func TestOutputMatchesComment(t *testing.T) {
	src, err := os.ReadFile("main.go")
	if err != nil {
		t.Fatal(err)
	}
	m := regexp.MustCompile(`fmt\.Println\(.*\) // (.*)`).FindSubmatch(src)
	if m == nil {
		t.Fatal("no output comment on the Println line")
	}
	want := string(m[1])
	for i := 0; i < 20; i++ {
		out, err := exec.Command("go", "run", "-race", ".").CombinedOutput()
		if err != nil {
			t.Fatalf("go run: %v\n%s", err, out)
		}
		if got := strings.TrimSpace(string(bytes.TrimSpace(out))); got != want {
			t.Fatalf("run %d: got %q, want %q", i, got, want)
		}
	}
}
