package route

import (
	"net/http"

	"hopper.local/web/internal/app"
)

func PATCH(w http.ResponseWriter, r *http.Request) { app.Handler.ServeHTTP(w, r) }

func DELETE(w http.ResponseWriter, r *http.Request) { app.Handler.ServeHTTP(w, r) }
