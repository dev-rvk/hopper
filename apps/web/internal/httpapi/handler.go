package httpapi

import (
	"encoding/json"
	"errors"
	"io"
	"mime"
	"net"
	"net/http"
	"strconv"
	"strings"
	"unicode/utf8"

	"hopper.local/web/internal/issue"
)

type Handler struct {
	Service func() (issue.Service, error)
}

func (h Handler) ServeHTTP(w http.ResponseWriter, r *http.Request) {
	// Without sign-in, a hostile site could reach the local board through DNS rebinding.
	host, _, err := net.SplitHostPort(r.Host)
	if err != nil {
		host = r.Host
	}
	if strings.ToLower(host) != "localhost" && host != "127.0.0.1" {
		fail(w, 403, "Open Hopper on localhost or 127.0.0.1.", "")
		return
	}

	service, err := h.Service()
	if err != nil {
		writeError(w, err)
		return
	}

	if r.Method == http.MethodGet || r.Method == http.MethodHead {
		issues, err := service.List(r.Context())
		if err != nil {
			writeError(w, err)
			return
		}
		writeJSON(w, 200, issues)
		return
	}

	changes, ok := readChanges(w, r)
	if !ok {
		return
	}

	if r.Method == http.MethodPost {
		i, err := service.Create(r.Context(), changes)
		if err != nil {
			writeError(w, err)
			return
		}
		writeJSON(w, 201, i)
		return
	}

	number, err := strconv.ParseInt(r.PathValue("number"), 10, 64)
	if err != nil || number <= 0 {
		writeError(w, issue.ErrNotFound)
		return
	}
	if match := r.Header.Get("If-Match"); match != "" {
		version := strings.Trim(match, `"`)
		changes.ExpectedVersion = &version
	}
	switch r.Method {
	case http.MethodPatch:
		i, err := service.Update(r.Context(), number, changes)
		if err != nil {
			writeError(w, err)
			return
		}
		writeJSON(w, 200, i)
	case http.MethodDelete:
		if err := service.Delete(r.Context(), number, changes.ExpectedVersion); err != nil {
			writeError(w, err)
			return
		}
		w.WriteHeader(204)
	}
}

func readChanges(w http.ResponseWriter, r *http.Request) (issue.Changes, bool) {
	var changes issue.Changes
	mediaType, _, err := mime.ParseMediaType(r.Header.Get("Content-Type"))
	if err != nil || mediaType != "application/json" {
		fail(w, 415, "Set Content-Type to application/json.", "")
		return changes, false
	}
	body, err := io.ReadAll(http.MaxBytesReader(w, r.Body, 1<<20))
	if _, tooLarge := errors.AsType[*http.MaxBytesError](err); tooLarge {
		fail(w, 413, "Reduce the request body to 1 MB or less.", "")
		return changes, false
	}
	if r.Method == http.MethodDelete && err == nil && len(body) == 0 {
		return changes, true
	}
	var fields map[string]json.RawMessage
	if err != nil || !utf8.Valid(body) || json.Unmarshal(body, &fields) != nil || fields == nil {
		fail(w, 400, "Send a single valid JSON object.", "")
		return changes, false
	}
	for name, dest := range map[string]any{
		"title": &changes.Title, "description": &changes.Description, "type": &changes.Type,
		"status": &changes.Status, "priority": &changes.Priority, "labels": &changes.Labels,
	} {
		raw, ok := fields[name]
		if !ok {
			continue
		}
		if string(raw) == "null" || json.Unmarshal(raw, dest) != nil {
			message := "Enter text for " + name + "."
			if name == "labels" {
				message = "Send labels as an array of strings."
			}
			fail(w, 400, message, name)
			return changes, false
		}
	}
	return changes, true
}

func writeJSON(w http.ResponseWriter, status int, value any) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	json.NewEncoder(w).Encode(value)
}
