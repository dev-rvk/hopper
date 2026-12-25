package route

import (
	"net/http"

	"hopper.local/web/internal/app"
)

func GET(w http.ResponseWriter, r *http.Request) { app.Handler.ServeHTTP(w, r) }

func POST(w http.ResponseWriter, r *http.Request) { app.Handler.ServeHTTP(w, r) }
