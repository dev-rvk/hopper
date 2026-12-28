package issue

import (
	"context"
	"reflect"
	"slices"
	"strings"
	"time"
	"unicode"
	"unicode/utf8"
)

type Service struct {
	Store Store
}

func (s Service) List(ctx context.Context) ([]Issue, error) {
	return s.Store.List(ctx)
}

func (s Service) Create(ctx context.Context, changes Changes) (Issue, error) {
	i := Issue{Type: "task", Status: "todo", Priority: "medium", Labels: []string{}}
	if err := i.apply(changes); err != nil {
		return Issue{}, err
	}
	i.CreatedAt = i.UpdatedAt
	return s.Store.Create(ctx, i)
}

func (s Service) Update(ctx context.Context, number int64, changes Changes) (Issue, error) {
	return s.Store.Update(ctx, number, func(i *Issue) error {
		if err := i.checkVersion(changes.ExpectedVersion); err != nil {
			return err
		}
		return i.apply(changes)
	})
}

func (s Service) Delete(ctx context.Context, number int64, expectedVersion *string) error {
	return s.Store.Delete(ctx, number, func(i Issue) error {
		return i.checkVersion(expectedVersion)
	})
}

// checkVersion accepts any version when expected is nil.
func (i Issue) checkVersion(expected *string) error {
	if expected != nil && *expected != i.UpdatedAt.Format(time.RFC3339Nano) {
		return ErrConflict
	}
	return nil
}

func (i *Issue) apply(c Changes) error {
	before := *i
	if c.Title != nil {
		i.Title = strings.TrimSpace(*c.Title)
	}
	if strings.TrimFunc(i.Title, invisible) == "" || utf8.RuneCountInString(i.Title) > 200 {
		return &ValidationError{Field: "title", Message: "Enter a title of 1 to 200 characters."}
	}
	if c.Description != nil {
		i.Description = *c.Description
		if utf8.RuneCountInString(i.Description) > 20000 {
			return &ValidationError{Field: "description", Message: "Shorten the description to 20,000 characters or fewer."}
		}
	}
	if c.Type != nil {
		i.Type = *c.Type
		switch i.Type {
		case "task", "bug", "story":
		default:
			return &ValidationError{Field: "type", Message: "Choose task, bug or story."}
		}
	}
	if c.Status != nil {
		i.Status = *c.Status
		switch i.Status {
		case "todo", "in-progress", "in-review", "done":
		default:
			return &ValidationError{Field: "status", Message: "Choose To do, In progress, In review or Done."}
		}
	}
	if c.Priority != nil {
		i.Priority = *c.Priority
		switch i.Priority {
		case "low", "medium", "high":
		default:
			return &ValidationError{Field: "priority", Message: "Choose low, medium or high priority."}
		}
	}
	if c.Labels != nil {
		i.Labels = []string{}
		for _, raw := range *c.Labels {
			label := strings.ToLower(strings.TrimSpace(raw))
			if strings.TrimFunc(label, invisible) == "" || utf8.RuneCountInString(label) > 30 || strings.Contains(label, ",") {
				return &ValidationError{Field: "labels", Message: "Use 1 to 30 characters per label, without commas."}
			}
			if !slices.Contains(i.Labels, label) {
				i.Labels = append(i.Labels, label)
				if len(i.Labels) > 10 {
					return &ValidationError{Field: "labels", Message: "Use at most 10 labels."}
				}
			}
		}
	}
	if !reflect.DeepEqual(before, *i) {
		i.UpdatedAt = time.Now().UTC()
	}
	return nil
}

// invisible reports whether r shows nothing on its own.
func invisible(r rune) bool {
	return unicode.IsSpace(r) || unicode.IsControl(r) ||
		unicode.In(r, unicode.Cf, unicode.Other_Default_Ignorable_Code_Point, unicode.Variation_Selector)
}
