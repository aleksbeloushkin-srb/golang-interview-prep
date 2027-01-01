// The service of the kata about cgo: it asks the C library zlib for its version.
package main

/*
#cgo LDFLAGS: -lz
#include <zlib.h>
*/
import "C"

import "fmt"

func main() { fmt.Println("zlib", C.GoString(C.zlibVersion())) }
