package issue

import (
	"context"
	"errors"
	"time"
)

type Issue struct {
	Number      int64     `json:"number"`
	Title       string    `json:"title"`
	Description string    `json:"description"`
	Type        string    `json:"type"`
	Status      string    `json:"status"`
	Priority    string    `json:"priority"`
	Labels      []string  `json:"labels"`
	CreatedAt   time.Time `json:"createdAt"`
	UpdatedAt   time.Time `json:"updatedAt"`
}

// Nil means the client omitted the field.
type Changes struct {
	Title       *string   `json:"title"`
	Description *string   `json:"description"`
	Type        *string   `json:"type"`
	Status      *string   `json:"status"`
	Priority    *string   `json:"priority"`
	Labels      *[]string `json:"labels"`
	// ExpectedVersion is the UpdatedAt of the copy that the client edited.
	ExpectedVersion *string `json:"-"`
}

type ValidationError struct {
	Message string `json:"message"`
	Field   string `json:"field,omitempty"`
}

func (e *ValidationError) Error() string { return e.Message }

var ErrNotFound = errors.New("Issue not found. Refresh the board and try again.")

var ErrConflict = errors.New("This issue has changed. Copy your text, then reload the page.")

type Store interface {
	List(context.Context) ([]Issue, error)
	Create(context.Context, Issue) (Issue, error)
	// Update applies the change inside the transaction that reads and writes the issue.
	Update(context.Context, int64, func(*Issue) error) (Issue, error)
	// Delete runs any checks inside the transaction that reads and deletes the issue.
	Delete(context.Context, int64, ...func(Issue) error) error
}
