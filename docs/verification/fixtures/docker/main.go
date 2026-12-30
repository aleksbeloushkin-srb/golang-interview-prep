// The service of the Docker katas: two probes, its version, a report on what the image gives to the process,
// a slow request, a health check of its own and a graceful stop.
package main

import (
	"context"
	"crypto/x509"
	"encoding/json"
	"errors"
	"fmt"
	"log"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"time"
)

var version = "dev" // set by -ldflags "-X main.version=1.2.3"

func main() {
	if len(os.Args) > 1 && os.Args[1] == "healthcheck" {
		if err := healthcheck(); err != nil {
			fmt.Fprintln(os.Stderr, err)
			os.Exit(1)
		}
		return
	}
	if err := serve(); err != nil {
		log.Fatal(err)
	}
}

func serve() error {
	ctx, stop := signal.NotifyContext(context.Background(), syscall.SIGTERM, os.Interrupt)
	defer stop()

	mux := http.NewServeMux()
	mux.HandleFunc("GET /healthz", func(w http.ResponseWriter, _ *http.Request) { fmt.Fprintln(w, "ok") })
	mux.HandleFunc("GET /readyz", func(w http.ResponseWriter, _ *http.Request) { fmt.Fprintln(w, "ready") })
	mux.HandleFunc("GET /version", func(w http.ResponseWriter, _ *http.Request) { fmt.Fprintln(w, version) })
	mux.HandleFunc("GET /slow", func(w http.ResponseWriter, _ *http.Request) {
		time.Sleep(2 * time.Second)
		fmt.Fprintln(w, "done")
	})
	mux.HandleFunc("GET /image", imageReport)

	server := &http.Server{Addr: ":8080", Handler: mux, ReadHeaderTimeout: 5 * time.Second}
	failed := make(chan error, 1)
	go func() { failed <- server.ListenAndServe() }()
	log.Printf("version %s, pid %d, listening on %s", version, os.Getpid(), server.Addr)

	select {
	case err := <-failed:
		return err
	case <-ctx.Done():
	}
	log.Print("SIGTERM: finishing current requests")
	timeout, cancel := context.WithTimeout(context.Background(), 8*time.Second)
	defer cancel()
	if err := server.Shutdown(timeout); err != nil {
		return fmt.Errorf("shutdown: %w", err)
	}
	log.Print("stopped cleanly")
	return nil
}

// healthcheck is what HEALTHCHECK runs: the image has neither a shell nor curl.
func healthcheck() error {
	client := http.Client{Timeout: 2 * time.Second}
	resp, err := client.Get("http://127.0.0.1:8080/readyz")
	if err != nil {
		return err
	}
	defer resp.Body.Close()
	if resp.StatusCode != http.StatusOK {
		return fmt.Errorf("readyz: %s", resp.Status)
	}
	return nil
}

// imageReport says what the process gets from the image: "ok" or the error it would meet in production.
func imageReport(w http.ResponseWriter, _ *http.Request) {
	report := map[string]string{
		"time zones":        result(timeZones()),
		"CA certificates":   result(certificates()),
		"temporary files":   result(temporaryFile()),
		"runs without root": result(notRoot()),
	}
	w.Header().Set("Content-Type", "application/json")
	encoder := json.NewEncoder(w)
	encoder.SetIndent("", "  ")
	_ = encoder.Encode(report)
}

func result(err error) string {
	if err != nil {
		return err.Error()
	}
	return "ok"
}

func timeZones() error {
	_, err := time.LoadLocation("Asia/Tokyo")
	return err
}

func certificates() error {
	pool, err := x509.SystemCertPool()
	if err != nil {
		return err
	}
	if pool.Equal(x509.NewCertPool()) {
		return errors.New("no certificates: every HTTPS request will fail")
	}
	return nil
}

func temporaryFile() error {
	file, err := os.CreateTemp("", "kata")
	if err != nil {
		return err
	}
	defer os.Remove(file.Name())
	return file.Close()
}

func notRoot() error {
	if uid := os.Getuid(); uid == 0 {
		return errors.New("the process is root (uid 0)")
	}
	return nil
}
