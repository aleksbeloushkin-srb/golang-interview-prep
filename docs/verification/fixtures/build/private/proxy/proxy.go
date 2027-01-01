// A private module proxy for the kata: one module, corp.example/greeting. The token is a part of the address, as in
// hosted registries: GOPROXY=http://<host>:8081/<token>.
package main

import (
	"archive/zip"
	"fmt"
	"log"
	"net/http"
	"os"
)

const (
	module  = "corp.example/greeting"
	version = "v1.0.0"
)

var files = map[string]string{
	"go.mod":      "module corp.example/greeting\n\ngo 1.24\n",
	"greeting.go": "// Package greeting is a private module of the company.\npackage greeting\n\n// Hello greets name.\nfunc Hello(name string) string { return \"hello, \" + name }\n",
}

func main() {
	prefix := "/" + os.Getenv("TOKEN") + "/" + module + "/@v/"
	mux := http.NewServeMux()
	mux.HandleFunc("GET "+prefix+"list", func(w http.ResponseWriter, _ *http.Request) { fmt.Fprintln(w, version) })
	mux.HandleFunc("GET "+prefix+version+".info", func(w http.ResponseWriter, _ *http.Request) {
		fmt.Fprintf(w, `{"Version":%q,"Time":"2026-12-01T00:00:00Z"}`, version)
	})
	mux.HandleFunc("GET "+prefix+version+".mod", func(w http.ResponseWriter, _ *http.Request) { fmt.Fprint(w, files["go.mod"]) })
	mux.HandleFunc("GET "+prefix+version+".zip", func(w http.ResponseWriter, _ *http.Request) {
		archive := zip.NewWriter(w)
		for _, name := range []string{"go.mod", "greeting.go"} {
			file, err := archive.Create(module + "@" + version + "/" + name)
			if err == nil {
				_, err = file.Write([]byte(files[name]))
			}
			if err != nil {
				log.Print(err)
				return
			}
		}
		if err := archive.Close(); err != nil {
			log.Print(err)
		}
	})
	mux.HandleFunc("/", func(w http.ResponseWriter, _ *http.Request) {
		http.Error(w, "this module needs a token", http.StatusUnauthorized)
	})
	log.Fatal(http.ListenAndServe(":8081", mux))
}
