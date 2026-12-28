package sqlite

import (
	"errors"
	"fmt"
	"path/filepath"
	"reflect"
	"sync"
	"testing"
	"time"

	"hopper.local/web/internal/issue"
)

func openStore(t *testing.T, path string) *Store {
	t.Helper()
	store, err := Open(path)
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() { store.Close() })
	return store
}

func TestPersistAndDelete(t *testing.T) {
	path := filepath.Join(t.TempDir(), "nested", "hopper.db")
	ctx := t.Context()
	title := "Mill settings"
	labels := []string{"mill", "settings"}
	var created issue.Issue

	t.Run("create", func(t *testing.T) {
		service := issue.Service{Store: openStore(t, path)}
		var err error
		created, err = service.Create(ctx, issue.Changes{Title: &title, Labels: &labels})
		if err != nil {
			t.Fatal(err)
		}
	})

	store := openStore(t, path)
	items, err := store.List(ctx)
	if err != nil || !reflect.DeepEqual(items, []issue.Issue{created}) {
		t.Fatalf("after reopening got %+v, %v, want %+v", items, err, created)
	}
	if err := store.Delete(ctx, created.Number); err != nil {
		t.Fatal(err)
	}
	next, err := store.Create(ctx, created)
	if err != nil || next.Number <= created.Number {
		t.Fatalf("number after deleting %d was %d, error %v", created.Number, next.Number, err)
	}
}

func TestParallelCreates(t *testing.T) {
	path := filepath.Join(t.TempDir(), "hopper.db")
	var stores [2]*Store
	var group sync.WaitGroup
	for index := range stores {
		group.Go(func() {
			store, err := Open(path)
			if err != nil {
				t.Error(err)
				return
			}
			t.Cleanup(func() { store.Close() })
			stores[index] = store
		})
	}
	group.Wait()
	if t.Failed() {
		return
	}

	const count = 20
	numbers := make(chan int64, count)
	for index := range count {
		group.Go(func() {
			service := issue.Service{Store: stores[index%2]}
			title := fmt.Sprintf("Issue %d", index)
			i, err := service.Create(t.Context(), issue.Changes{Title: &title})
			if err != nil {
				t.Error(err)
				return
			}
			numbers <- i.Number
		})
	}
	group.Wait()
	close(numbers)
	seen := map[int64]bool{}
	for n := range numbers {
		if seen[n] {
			t.Errorf("duplicate number %d", n)
		}
		seen[n] = true
	}
	for _, store := range stores {
		items, err := store.List(t.Context())
		if err != nil || len(items) != count {
			t.Errorf("got %d items and error %v, want %d", len(items), err, count)
		}
	}
}

func TestConcurrentUpdates(t *testing.T) {
	path := filepath.Join(t.TempDir(), "hopper.db")
	a := issue.Service{Store: openStore(t, path)}
	b := issue.Service{Store: openStore(t, path)}
	title := "Inspect rollers"
	created, err := a.Create(t.Context(), issue.Changes{Title: &title})
	if err != nil {
		t.Fatal(err)
	}

	status, priority := "done", "high"
	var group sync.WaitGroup
	group.Go(func() {
		if _, err := a.Update(t.Context(), created.Number, issue.Changes{Status: &status}); err != nil {
			t.Error(err)
		}
	})
	group.Go(func() {
		if _, err := b.Update(t.Context(), created.Number, issue.Changes{Priority: &priority}); err != nil {
			t.Error(err)
		}
	})
	group.Wait()
	items, err := a.List(t.Context())
	if err != nil || len(items) != 1 || items[0].Status != status || items[0].Priority != priority {
		t.Fatalf("concurrent changes did not both persist: %+v, %v", items, err)
	}
}

func TestRelativeDatabasePath(t *testing.T) {
	t.Chdir(t.TempDir())
	// Treat HOPPER_DB as a filename even when SQLite reserves the name.
	const path = ":memory:"
	a := issue.Service{Store: openStore(t, path)}
	if _, err := a.Create(t.Context(), issue.Changes{Title: new("Check the feed")}); err != nil {
		t.Fatal(err)
	}
	items, err := openStore(t, path).List(t.Context())
	if err != nil || len(items) != 1 {
		t.Fatalf("second store got %v, %v", items, err)
	}
}

func TestStaleDeleteFromAnotherStore(t *testing.T) {
	path := filepath.Join(t.TempDir(), "hopper.db")
	ctx := t.Context()
	first := issue.Service{Store: openStore(t, path)}
	second := issue.Service{Store: openStore(t, path)}
	title, description := "Check", "New text"
	created, err := first.Create(ctx, issue.Changes{Title: &title})
	if err != nil {
		t.Fatal(err)
	}
	updated, err := first.Update(ctx, created.Number, issue.Changes{Description: &description})
	if err != nil {
		t.Fatal(err)
	}
	version := created.UpdatedAt.Format(time.RFC3339Nano)
	if err := second.Delete(ctx, created.Number, &version); !errors.Is(err, issue.ErrConflict) {
		t.Fatalf("outdated delete returned %v", err)
	}
	items, err := first.List(ctx)
	if err != nil || !reflect.DeepEqual(items, []issue.Issue{updated}) {
		t.Fatalf("after outdated delete got %+v, %v", items, err)
	}
}
