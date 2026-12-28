package httpapi

import (
	"encoding/json"
	"errors"
	"io"
	"mime"
	"net/http"
	"net/http/httptest"
	"path/filepath"
	"slices"
	"strings"
	"testing"
	"testing/iotest"
	"time"

	"hopper.local/web/internal/issue"
	"hopper.local/web/internal/sqlite"
)

func newHandler(t *testing.T) Handler {
	t.Helper()
	store, err := sqlite.Open(filepath.Join(t.TempDir(), "hopper.db"))
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() { store.Close() })
	return Handler{Service: func() (issue.Service, error) { return issue.Service{Store: store}, nil }}
}

func request(method, number, body string) *http.Request {
	path := "/api/issues"
	if number != "" {
		path += "/" + number
	}
	r := httptest.NewRequest(method, path, strings.NewReader(body))
	r.Host = "localhost:4646"
	r.SetPathValue("number", number)
	if method != "GET" {
		r.Header.Set("Content-Type", "application/json; charset=utf-8")
	}
	return r
}

func run(t *testing.T, h Handler, r *http.Request, status int, dest any) {
	t.Helper()
	w := httptest.NewRecorder()
	h.ServeHTTP(w, r)
	if w.Code != status {
		t.Fatalf("%s %s got %d: %s, want %d", r.Method, r.URL, w.Code, w.Body, status)
	}
	if status == 204 {
		if w.Body.Len() != 0 {
			t.Fatalf("unexpected body: %s", w.Body)
		}
		return
	}
	mediaType, _, err := mime.ParseMediaType(w.Header().Get("Content-Type"))
	if err != nil || mediaType != "application/json" {
		t.Fatal("expected JSON response")
	}
	if err := json.Unmarshal(w.Body.Bytes(), dest); err != nil {
		t.Fatal(err)
	}
}

func TestIssueLifecycle(t *testing.T) {
	h := newHandler(t)
	var items []issue.Issue
	list := request("GET", "", "")
	list.Host = "127.0.0.1"
	run(t, h, list, 200, &items)
	if items == nil || len(items) != 0 {
		t.Fatalf("expected empty array, got %#v", items)
	}
	var created issue.Issue
	run(t, h, request("POST", "", `{"title":" Check   ", "description":"Review", "labels":[" UI "], "number":42, "createdAt":false, "extra":null}`), 201, &created)
	if created.Number != 1 || created.Title != "Check" || created.Description != "Review" ||
		!slices.Equal(created.Labels, []string{"ui"}) || created.CreatedAt.IsZero() {
		t.Fatalf("unexpected create response: %+v", created)
	}
	var updated issue.Issue
	run(t, h, request("PATCH", "1", `{"status":"in-review","number":5,"updatedAt":123}`), 200, &updated)
	if updated.Number != 1 || updated.Status != "in-review" || updated.Title != "Check" ||
		updated.Description != "Review" || !slices.Equal(updated.Labels, created.Labels) ||
		!updated.CreatedAt.Equal(created.CreatedAt) || updated.UpdatedAt.Before(created.UpdatedAt) {
		t.Fatalf("unexpected patch response: %+v", updated)
	}
	var failure errorResponse
	run(t, h, request("PATCH", "1", `{"title":"Changed","status":"bad"}`), 400, &failure)
	run(t, h, request("GET", "", ""), 200, &items)
	if len(items) != 1 || items[0].Title != "Check" || items[0].Status != "in-review" {
		t.Fatalf("unexpected list after invalid patch: %+v", items)
	}
	run(t, h, request("PATCH", "1", `{"description":"","labels":[]}`), 200, &updated)
	if updated.Description != "" || updated.Labels == nil || len(updated.Labels) != 0 {
		t.Fatalf("fields not cleared: %+v", updated)
	}
	run(t, h, request("DELETE", "1", ""), 204, nil)
	run(t, h, request("GET", "", ""), 200, &items)
	if len(items) != 0 {
		t.Fatal("issue still present after delete")
	}
}

func TestErrors(t *testing.T) {
	h := newHandler(t)
	for _, test := range []struct {
		name, method, number, body string
		status                     int
		field                      string
	}{
		{"empty body", "POST", "", "", 400, ""},
		{"invalid JSON", "POST", "", "{", 400, ""},
		{"trailing data", "PATCH", "1", "{} {}", 400, ""},
		{"array", "POST", "", "[]", 400, ""},
		{"null", "POST", "", "null", 400, ""},
		{"string", "POST", "", `"issue"`, 400, ""},
		{"missing title", "POST", "", "{}", 400, "title"},
		{"wrong type", "POST", "", `{"title":23}`, 400, "title"},
		{"explicit null", "PATCH", "1", `{"description":null}`, 400, "description"},
		{"null label", "POST", "", `{"title":"A","labels":[null]}`, 400, "labels"},
		{"invalid label", "POST", "", `{"title":"A","labels":[42]}`, 400, "labels"},
		{"invalid priority", "POST", "", `{"title":"A","priority":"urgent"}`, 400, "priority"},
		{"unknown issue", "PATCH", "42", "{}", 404, ""},
		{"invalid number", "PATCH", "abc", "{}", 404, ""},
		{"missing delete", "DELETE", "9", "", 404, ""},
		{"large body", "POST", "", "{}" + strings.Repeat(" ", 1<<20), 413, ""},
	} {
		t.Run(test.name, func(t *testing.T) {
			var response errorResponse
			run(t, h, request(test.method, test.number, test.body), test.status, &response)
			if response.Error.Message == "" || response.Error.Field != test.field {
				t.Fatalf("unexpected error: %+v", response)
			}
		})
	}
}

func TestLocalhostCaseInsensitive(t *testing.T) {
	h := newHandler(t)
	for _, host := range []string{"Localhost:4646", "LOCALHOST"} {
		t.Run(host, func(t *testing.T) {
			r := request("GET", "", "")
			r.Host = host
			var items []issue.Issue
			run(t, h, r, 200, &items)
		})
	}
}

func TestHostAndMediaType(t *testing.T) {
	h := newHandler(t)
	for _, method := range []string{"GET", "POST", "PATCH", "DELETE"} {
		r := request(method, "", "")
		r.Host = "localhost.example:4646"
		var response errorResponse
		run(t, h, r, 403, &response)
		if method != "GET" {
			r.Host = "127.0.0.1:4646"
			r.Header.Del("Content-Type")
			run(t, h, r, 415, &response)
			r.Header.Set("Content-Type", "text/plain")
			run(t, h, r, 415, &response)
		}
	}
}

func TestInterruptedBody(t *testing.T) {
	r := request("POST", "", "")
	r.Body = io.NopCloser(io.MultiReader(strings.NewReader("{"), iotest.ErrReader(io.ErrUnexpectedEOF)))
	run(t, newHandler(t), r, 400, &errorResponse{})
}

func TestOpenFailure(t *testing.T) {
	h := Handler{Service: func() (issue.Service, error) { return issue.Service{}, errors.New("private details") }}
	var response errorResponse
	run(t, h, request("GET", "", ""), 500, &response)
	if response.Error.Message == "" || strings.Contains(response.Error.Message, "private details") {
		t.Fatalf("unexpected error: %+v", response)
	}
}

func TestStaleUpdate(t *testing.T) {
	h := newHandler(t)
	var created, updated issue.Issue
	run(t, h, request("POST", "", `{"title":"Check"}`), 201, &created)
	patch := func(version time.Time, description string) *http.Request {
		r := request("PATCH", "1", `{"description":"`+description+`"}`)
		r.Header.Set("If-Match", `"`+version.Format(time.RFC3339Nano)+`"`)
		return r
	}
	run(t, h, patch(created.UpdatedAt, "First"), 200, &updated)
	var failure errorResponse
	run(t, h, patch(created.UpdatedAt, "Second"), 412, &failure)
	if failure.Error.Message != "This issue has changed. Copy your text, then reload the page." {
		t.Fatalf("unexpected error: %+v", failure)
	}
	var items []issue.Issue
	run(t, h, request("GET", "", ""), 200, &items)
	if items[0].Description != "First" {
		t.Fatalf("first save overwritten: %+v", items[0])
	}
	run(t, h, patch(items[0].UpdatedAt, "Third"), 200, &updated)
	run(t, h, request("PATCH", "1", `{"description":"Fourth"}`), 200, &updated)
	if updated.Description != "Fourth" {
		t.Fatalf("patch without If-Match: %+v", updated)
	}
}

func TestStaleDelete(t *testing.T) {
	h := newHandler(t)
	var created, updated issue.Issue
	run(t, h, request("POST", "", `{"title":"Check"}`), 201, &created)
	remove := func(version time.Time) *http.Request {
		r := request("DELETE", "1", "")
		r.Header.Set("If-Match", `"`+version.Format(time.RFC3339Nano)+`"`)
		return r
	}
	run(t, h, request("PATCH", "1", `{"description":"New text"}`), 200, &updated)
	var failure errorResponse
	run(t, h, remove(created.UpdatedAt), 412, &failure)
	if failure.Error.Message != "This issue has changed. Copy your text, then reload the page." {
		t.Fatalf("unexpected error: %+v", failure)
	}
	var items []issue.Issue
	run(t, h, request("GET", "", ""), 200, &items)
	if len(items) != 1 || items[0].Description != "New text" {
		t.Fatalf("outdated delete changed the board: %+v", items)
	}
	run(t, h, remove(updated.UpdatedAt), 204, nil)
	run(t, h, remove(updated.UpdatedAt), 404, &failure)
}
