package app

import (
	"os"
	"sync"

	"hopper.local/web/internal/httpapi"
	"hopper.local/web/internal/issue"
	"hopper.local/web/internal/sqlite"
)

var Handler = httpapi.Handler{Service: sync.OnceValues(open)}

func open() (issue.Service, error) {
	path := os.Getenv("HOPPER_DB")
	if path == "" {
		path = "data/hopper.db"
	}
	store, err := sqlite.Open(path)
	return issue.Service{Store: store}, err
}
