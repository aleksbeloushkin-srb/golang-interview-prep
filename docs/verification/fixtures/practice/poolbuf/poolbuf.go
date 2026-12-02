// Package poolbuf is the reference solution for a practice task: reuse formatting buffers with
// sync.Pool without leaking one call's bytes into another.
package poolbuf

import (
	"bytes"
	"fmt"
	"sync"
)

var bufs = sync.Pool{New: func() any { return new(bytes.Buffer) }}

// Render formats rows as "0:a;1:b;" into a new byte slice. The pooled buffer is reset before use,
// and its bytes are copied out before it goes back: the next user overwrites them.
func Render(rows []string) []byte {
	b := bufs.Get().(*bytes.Buffer)
	b.Reset()
	defer bufs.Put(b)
	for i, r := range rows {
		fmt.Fprintf(b, "%d:%s;", i, r)
	}
	return bytes.Clone(b.Bytes())
}
