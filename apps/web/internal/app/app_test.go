package app

import (
	"io"
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"testing"
)

func TestOpenRetriesAfterFailure(t *testing.T) {
	blocker := filepath.Join(t.TempDir(), "data")
	if err := os.WriteFile(blocker, nil, 0600); err != nil {
		t.Fatal(err)
	}
	t.Setenv("HOPPER_DB", filepath.Join(blocker, "hopper.db"))
	t.Cleanup(func() {
		if service, err := Handler.Service(); err == nil {
			service.Store.(io.Closer).Close()
		}
	})

	get := func(status int) {
		t.Helper()
		r := httptest.NewRequest(http.MethodGet, "/api/issues", nil)
		r.Host = "localhost"
		w := httptest.NewRecorder()
		Handler.ServeHTTP(w, r)
		if w.Code != status {
			t.Fatalf("got %d: %s, want %d", w.Code, w.Body, status)
		}
	}

	get(500)
	if err := os.Remove(blocker); err != nil {
		t.Fatal(err)
	}
	get(200)
}
