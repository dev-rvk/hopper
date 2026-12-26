package issue

import (
	"context"
	"errors"
	"reflect"
	"strings"
	"testing"
	"time"
)

type createStore struct{ Store }

func (createStore) Create(_ context.Context, i Issue) (Issue, error) {
	return i, nil
}

func TestCreate(t *testing.T) {
	service := Service{Store: createStore{}}
	for _, test := range []struct {
		name    string
		changes Changes
		want    Issue
	}{
		{"defaults", Changes{Title: new("  É  ")}, Issue{Title: "É", Type: "task", Status: "todo", Priority: "medium", Labels: []string{}}},
		{"normalization", Changes{
			Title: new("  Inspect rollers\n"), Description: new(" two\nlines "), Type: new("bug"),
			Status: new("in-progress"), Priority: new("high"), Labels: &[]string{"Mill", "  ui ", " MILL ", "ÉTÉ"},
		}, Issue{
			Title: "Inspect rollers", Description: " two\nlines ", Type: "bug", Status: "in-progress",
			Priority: "high", Labels: []string{"mill", "ui", "été"},
		}},
		{"maximum lengths", Changes{
			Title: new(strings.Repeat("米", 200)), Description: new(strings.Repeat("米", 20000)),
			Type: new("story"), Status: new("in-review"), Priority: new("low"),
			Labels: &[]string{strings.Repeat("米", 30), "a", "b", "c", "d", "e", "f", "g", "h", "i"},
		}, Issue{
			Title: strings.Repeat("米", 200), Description: strings.Repeat("米", 20000),
			Type: "story", Status: "in-review", Priority: "low",
			Labels: []string{strings.Repeat("米", 30), "a", "b", "c", "d", "e", "f", "g", "h", "i"},
		}},
		{"repeated labels count once", Changes{Title: new("T"), Labels: &[]string{"a", "b", "a", "b", "a", "b", "a", "b", "a", " A ", "B"}},
			Issue{Title: "T", Type: "task", Status: "todo", Priority: "medium", Labels: []string{"a", "b"}}},
		{"explicit todo", Changes{Title: new("T"), Status: new("todo")},
			Issue{Title: "T", Type: "task", Status: "todo", Priority: "medium", Labels: []string{}}},
		{"explicit defaults and done", Changes{Title: new("T"), Type: new("task"), Status: new("done"), Priority: new("medium")},
			Issue{Title: "T", Type: "task", Status: "done", Priority: "medium", Labels: []string{}}},
		{"visible title with invisible characters", Changes{Title: new("\u200b👩\u200d🔧\u200b")},
			Issue{Title: "\u200b👩\u200d🔧\u200b", Type: "task", Status: "todo", Priority: "medium", Labels: []string{}}},
	} {
		t.Run(test.name, func(t *testing.T) {
			got, err := service.Create(t.Context(), test.changes)
			if err != nil {
				t.Fatal(err)
			}
			want := test.want
			want.CreatedAt, want.UpdatedAt = got.CreatedAt, got.UpdatedAt
			if !reflect.DeepEqual(got, want) {
				t.Errorf("got %+v, want %+v", got, want)
			}
			if got.CreatedAt.IsZero() || got.CreatedAt.Location() != time.UTC ||
				got.UpdatedAt.Location() != time.UTC || got.UpdatedAt.Before(got.CreatedAt) {
				t.Errorf("invalid timestamps: %v, %v", got.CreatedAt, got.UpdatedAt)
			}
		})
	}
}

func TestInvalidChanges(t *testing.T) {
	for _, test := range []struct {
		name    string
		changes Changes
		field   string
	}{
		{"missing title", Changes{}, "title"},
		{"blank title", Changes{Title: new(" \t\n ")}, "title"},
		{"zero-width space title", Changes{Title: new("\u200b")}, "title"},
		{"invisible title", Changes{Title: new(" \u200b\u2060\ufeff\u00ad\u3164\ufe0f\x00 ")}, "title"},
		{"long title", Changes{Title: new(strings.Repeat("é", 201))}, "title"},
		{"long description", Changes{Description: new(strings.Repeat("米", 20001))}, "description"},
		{"bad type", Changes{Type: new("other")}, "type"},
		{"blank type", Changes{Type: new("")}, "type"},
		{"bad status", Changes{Status: new("finished")}, "status"},
		{"blank status", Changes{Status: new("")}, "status"},
		{"bad priority", Changes{Priority: new("urgent")}, "priority"},
		{"blank priority", Changes{Priority: new("")}, "priority"},
		{"too many labels", Changes{Labels: &[]string{"a", "b", "c", "d", "e", "f", "g", "h", "i", "j", "k"}}, "labels"},
		{"blank label", Changes{Labels: &[]string{"a", " "}}, "labels"},
		{"invisible label", Changes{Labels: &[]string{"a", " \u200b\u2060\ufeff\u00ad\u3164\ufe0f\x00 "}}, "labels"},
		{"long label", Changes{Labels: &[]string{strings.Repeat("米", 31)}}, "labels"},
		{"comma in label", Changes{Labels: &[]string{"a,b"}}, "labels"},
	} {
		t.Run(test.name, func(t *testing.T) {
			if test.field != "title" {
				test.changes.Title = new("Valid")
			}
			service := Service{Store: createStore{}}
			_, err := service.Create(t.Context(), test.changes)
			invalid, ok := errors.AsType[*ValidationError](err)
			if !ok || invalid.Field != test.field || invalid.Message == "" {
				t.Fatalf("got %v, want validation error for %s", err, test.field)
			}
		})
	}
}

type updateStore struct {
	Store
	issue Issue
}

func (s updateStore) Update(_ context.Context, _ int64, change func(*Issue) error) (Issue, error) {
	i := s.issue
	err := change(&i)
	return i, err
}

func TestUpdateTime(t *testing.T) {
	before := time.Date(2000, 1, 1, 0, 0, 0, 0, time.UTC)
	service := Service{Store: updateStore{issue: Issue{
		Number: 1, Title: "T", Description: "D", Type: "task", Status: "todo", Priority: "medium",
		Labels: []string{"mill", "ui"}, CreatedAt: before, UpdatedAt: before,
	}}}
	for _, test := range []struct {
		name    string
		changes Changes
		changed bool
	}{
		{"no fields", Changes{}, false},
		{"same values", Changes{
			Title: new("T"), Description: new("D"), Type: new("task"), Status: new("todo"),
			Priority: new("medium"), Labels: &[]string{"mill", "ui"},
		}, false},
		{"same values after normalization", Changes{Title: new(" T "), Labels: &[]string{"MILL", " ui ", "mill"}}, false},
		{"title", Changes{Title: new("U")}, true},
		{"description", Changes{Description: new("")}, true},
		{"type", Changes{Type: new("bug")}, true},
		{"status", Changes{Status: new("done")}, true},
		{"priority", Changes{Priority: new("high")}, true},
		{"labels", Changes{Labels: &[]string{"ui", "mill"}}, true},
	} {
		t.Run(test.name, func(t *testing.T) {
			got, err := service.Update(t.Context(), 1, test.changes)
			if err != nil {
				t.Fatal(err)
			}
			if changed := !got.UpdatedAt.Equal(before); changed != test.changed {
				t.Errorf("updatedAt changed = %v, want %v", changed, test.changed)
			}
		})
	}
}
