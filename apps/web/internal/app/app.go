package app

import (
	"os"
	"sync"

	"hopper.local/web/internal/httpapi"
	"hopper.local/web/internal/issue"
	"hopper.local/web/internal/sqlite"
)

var Handler = httpapi.Handler{Service: retryUntilOpen(open)}

// retryUntilOpen reuses the first successful result. Failures are not cached.
func retryUntilOpen(open func() (issue.Service, error)) func() (issue.Service, error) {
	var mu sync.Mutex
	var service issue.Service
	var opened bool
	return func() (issue.Service, error) {
		mu.Lock()
		defer mu.Unlock()
		if opened {
			return service, nil
		}
		result, err := open()
		if err != nil {
			return issue.Service{}, err
		}
		service, opened = result, true
		return service, nil
	}
}

func open() (issue.Service, error) {
	path := os.Getenv("HOPPER_DB")
	if path == "" {
		path = "data/hopper.db"
	}
	store, err := sqlite.Open(path)
	return issue.Service{Store: store}, err
}
