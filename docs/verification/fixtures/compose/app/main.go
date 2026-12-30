// The service of the Compose katas: notes in PostgreSQL. One binary with three commands: serve (default), migrate and
// healthcheck.
package main

import (
	"context"
	"embed"
	"encoding/json"
	"errors"
	"fmt"
	"io/fs"
	"log"
	"net/http"
	"net/url"
	"os"
	"os/signal"
	"sort"
	"strings"
	"syscall"
	"time"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

//go:embed migrations/*.sql
var migrations embed.FS

func main() {
	command := "serve"
	if len(os.Args) > 1 {
		command = os.Args[1]
	}
	commands := map[string]func() error{"serve": serve, "migrate": migrate, "healthcheck": healthcheck}
	run, ok := commands[command]
	if !ok {
		log.Fatalf("unknown command %q: serve, migrate or healthcheck", command)
	}
	if err := run(); err != nil {
		log.Fatalf("%s: %v", command, err)
	}
}

// databaseURL puts the password from DATABASE_PASSWORD_FILE into DATABASE_URL, so that the environment holds no secret.
func databaseURL() (string, error) {
	raw := os.Getenv("DATABASE_URL")
	if raw == "" {
		return "", errors.New("DATABASE_URL is not set")
	}
	path := os.Getenv("DATABASE_PASSWORD_FILE")
	if path == "" {
		return raw, nil
	}
	address, err := url.Parse(raw)
	if err != nil {
		return "", errors.New("DATABASE_URL is not a URL")
	}
	password, err := os.ReadFile(path)
	if err != nil {
		return "", err
	}
	address.User = url.UserPassword(address.User.Username(), strings.TrimSpace(string(password)))
	return address.String(), nil
}

func serve() error {
	ctx, stop := signal.NotifyContext(context.Background(), syscall.SIGTERM, os.Interrupt)
	defer stop()

	address, err := databaseURL()
	if err != nil {
		return err
	}
	pool, err := pgxpool.New(ctx, address)
	if err != nil {
		return err
	}
	defer pool.Close()
	if err := pool.Ping(ctx); err != nil {
		return fmt.Errorf("database is not available: %w", err)
	}

	mux := http.NewServeMux()
	mux.HandleFunc("GET /healthz", func(w http.ResponseWriter, _ *http.Request) { fmt.Fprintln(w, "ok") })
	mux.HandleFunc("GET /readyz", func(w http.ResponseWriter, r *http.Request) {
		ctx, cancel := context.WithTimeout(r.Context(), time.Second)
		defer cancel()
		if err := pool.Ping(ctx); err != nil {
			http.Error(w, "no database", http.StatusServiceUnavailable)
			return
		}
		fmt.Fprintln(w, "ready")
	})
	mux.HandleFunc("GET /notes", func(w http.ResponseWriter, r *http.Request) { listNotes(w, r, pool) })
	mux.HandleFunc("POST /notes", func(w http.ResponseWriter, r *http.Request) { addNote(w, r, pool) })
	mux.HandleFunc("GET /report", func(w http.ResponseWriter, _ *http.Request) { // a request that takes 15 seconds
		time.Sleep(15 * time.Second)
		fmt.Fprintln(w, "report is ready")
	})

	server := &http.Server{Addr: ":8080", Handler: mux, ReadHeaderTimeout: 5 * time.Second}
	failed := make(chan error, 1)
	go func() { failed <- server.ListenAndServe() }()
	log.Print("serving on :8080")

	select {
	case err := <-failed:
		return err
	case <-ctx.Done():
	}
	log.Print("SIGTERM: finishing current requests, up to 20s")
	timeout, cancel := context.WithTimeout(context.Background(), 20*time.Second)
	defer cancel()
	if err := server.Shutdown(timeout); err != nil {
		return fmt.Errorf("shutdown: %w", err)
	}
	log.Print("stopped cleanly")
	return nil
}

func listNotes(w http.ResponseWriter, r *http.Request, pool *pgxpool.Pool) {
	rows, _ := pool.Query(r.Context(), "SELECT text FROM notes ORDER BY id")
	notes, err := pgx.CollectRows(rows, pgx.RowTo[string])
	if err != nil {
		log.Printf("list notes: %v", err)
		http.Error(w, "cannot read notes", http.StatusInternalServerError)
		return
	}
	w.Header().Set("Content-Type", "application/json")
	_ = json.NewEncoder(w).Encode(notes)
}

func addNote(w http.ResponseWriter, r *http.Request, pool *pgxpool.Pool) {
	text := r.URL.Query().Get("text")
	if text == "" {
		http.Error(w, "text is empty", http.StatusBadRequest)
		return
	}
	if _, err := pool.Exec(r.Context(), "INSERT INTO notes (text) VALUES ($1)", text); err != nil {
		log.Printf("add note: %v", err)
		http.Error(w, "cannot save the note", http.StatusInternalServerError)
		return
	}
	w.WriteHeader(http.StatusCreated)
}

// migrate applies the files of migrations/ in the order of their names; every file is safe to run again.
func migrate() error {
	ctx, cancel := context.WithTimeout(context.Background(), 30*time.Second)
	defer cancel()
	address, err := databaseURL()
	if err != nil {
		return err
	}
	conn, err := pgx.Connect(ctx, address)
	if err != nil {
		return err
	}
	defer conn.Close(ctx)
	files, err := fs.Glob(migrations, "migrations/*.sql")
	if err != nil {
		return err
	}
	sort.Strings(files)
	for _, file := range files {
		sql, err := migrations.ReadFile(file)
		if err != nil {
			return err
		}
		if _, err := conn.Exec(ctx, string(sql)); err != nil {
			return fmt.Errorf("%s: %w", file, err)
		}
		log.Printf("applied %s", file)
	}
	return nil
}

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
