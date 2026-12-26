package httpapi

import (
	"errors"
	"log"
	"net/http"

	"hopper.local/web/internal/issue"
)

type errorResponse struct {
	Error struct {
		Message string `json:"message"`
		Field   string `json:"field,omitempty"`
	} `json:"error"`
}

func fail(w http.ResponseWriter, status int, message, field string) {
	var response errorResponse
	response.Error.Message = message
	response.Error.Field = field
	writeJSON(w, status, response)
}

func writeError(w http.ResponseWriter, err error) {
	if invalid, ok := errors.AsType[*issue.ValidationError](err); ok {
		fail(w, 400, invalid.Message, invalid.Field)
	} else if errors.Is(err, issue.ErrNotFound) {
		fail(w, 404, issue.ErrNotFound.Error(), "")
	} else if errors.Is(err, issue.ErrConflict) {
		fail(w, 412, issue.ErrConflict.Error(), "")
	} else {
		log.Printf("Hopper: %v", err)
		fail(w, 500, "Hopper could not access the board. Check the server log and try again.", "")
	}
}
