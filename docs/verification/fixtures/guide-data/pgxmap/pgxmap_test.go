package pgxmap

import (
	"database/sql"
	"errors"
	"testing"
)

// pgx.ErrNoRows wraps sql.ErrNoRows (pgx 5.7.0+), so code written for database/sql keeps working.
func TestErrNoRowsWrapsDatabaseSQL(t *testing.T) {
	if !errors.Is(pgxErrNoRows(), sql.ErrNoRows) {
		t.Fatal("pgx.ErrNoRows does not match sql.ErrNoRows")
	}
	if pgxErrNoRows().Error() != "no rows in result set" {
		t.Fatalf("text %q", pgxErrNoRows())
	}
}
