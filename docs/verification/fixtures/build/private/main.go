// The service of the kata about a private module.
package main

import (
	"fmt"

	"corp.example/greeting"
)

func main() { fmt.Println(greeting.Hello("docker")) }
