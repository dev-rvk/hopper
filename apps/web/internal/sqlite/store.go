package sqlite

import (
	"context"
	"database/sql"
	_ "embed"
	"encoding/json"
	"errors"
	"net/url"
	"os"
	"path/filepath"
	"time"

	"modernc.org/sqlite"
	sqlite3 "modernc.org/sqlite/lib"

	"hopper.local/web/internal/issue"
)

//go:embed schema.sql
var schema string

type Store struct {
	db *sql.DB
}

func Open(path string) (*Store, error) {
	path, err := filepath.Abs(path)
	if err != nil {
		return nil, err
	}
	if err := os.MkdirAll(filepath.Dir(path), 0755); err != nil {
		return nil, err
	}
	file := url.URL{Path: path}
	db, err := sql.Open("sqlite", "file:"+file.EscapedPath()+"?_pragma=busy_timeout(5000)&_pragma=journal_mode(WAL)&_txlock=immediate")
	if err != nil {
		return nil, err
	}
	db.SetMaxOpenConns(1)
	// Simultaneous first opens can return SQLITE_BUSY while enabling WAL,
	// before SQLite applies its busy timeout.
	deadline := time.Now().Add(5 * time.Second)
	for {
		_, err := db.Exec(schema)
		if err == nil {
			return &Store{db}, nil
		}
		sqlErr, ok := errors.AsType[*sqlite.Error](err)
		if !ok || sqlErr.Code() != sqlite3.SQLITE_BUSY || time.Now().After(deadline) {
			db.Close()
			return nil, err
		}
	}
}

func (s *Store) Close() error {
	return s.db.Close()
}

const selectIssues = `SELECT number, title, description, type, status, priority, labels, created_at, updated_at FROM issues`

func scan(row interface{ Scan(...any) error }) (issue.Issue, error) {
	var i issue.Issue
	var labels string
	err := row.Scan(&i.Number, &i.Title, &i.Description, &i.Type, &i.Status, &i.Priority, &labels, &i.CreatedAt, &i.UpdatedAt)
	if err != nil {
		return i, err
	}
	err = json.Unmarshal([]byte(labels), &i.Labels)
	return i, err
}

func (s *Store) List(ctx context.Context) ([]issue.Issue, error) {
	rows, err := s.db.QueryContext(ctx, selectIssues+" ORDER BY number")
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	issues := []issue.Issue{}
	for rows.Next() {
		i, err := scan(rows)
		if err != nil {
			return nil, err
		}
		issues = append(issues, i)
	}
	return issues, rows.Err()
}

func (s *Store) Create(ctx context.Context, i issue.Issue) (issue.Issue, error) {
	labels, err := json.Marshal(i.Labels)
	if err != nil {
		return i, err
	}
	err = s.db.QueryRowContext(ctx, `
		INSERT INTO issues (title, description, type, status, priority, labels, created_at, updated_at)
		VALUES (?, ?, ?, ?, ?, ?, ?, ?) RETURNING number`,
		i.Title, i.Description, i.Type, i.Status, i.Priority, string(labels), i.CreatedAt, i.UpdatedAt).Scan(&i.Number)
	return i, err
}

func (s *Store) Update(ctx context.Context, number int64, change func(*issue.Issue) error) (issue.Issue, error) {
	tx, err := s.db.BeginTx(ctx, nil)
	if err != nil {
		return issue.Issue{}, err
	}
	defer tx.Rollback()

	i, err := scan(tx.QueryRowContext(ctx, selectIssues+" WHERE number = ?", number))
	if errors.Is(err, sql.ErrNoRows) {
		return i, issue.ErrNotFound
	}
	if err != nil {
		return i, err
	}
	if err := change(&i); err != nil {
		return i, err
	}
	labels, err := json.Marshal(i.Labels)
	if err != nil {
		return i, err
	}
	_, err = tx.ExecContext(ctx, `
		UPDATE issues SET title = ?, description = ?, type = ?, status = ?,
			priority = ?, labels = ?, updated_at = ? WHERE number = ?`,
		i.Title, i.Description, i.Type, i.Status, i.Priority, string(labels), i.UpdatedAt, number)
	if err != nil {
		return i, err
	}
	return i, tx.Commit()
}

func (s *Store) Delete(ctx context.Context, number int64, checks ...func(issue.Issue) error) error {
	tx, err := s.db.BeginTx(ctx, nil)
	if err != nil {
		return err
	}
	defer tx.Rollback()

	i, err := scan(tx.QueryRowContext(ctx, selectIssues+" WHERE number = ?", number))
	if errors.Is(err, sql.ErrNoRows) {
		return issue.ErrNotFound
	}
	if err != nil {
		return err
	}
	for _, check := range checks {
		if err := check(i); err != nil {
			return err
		}
	}
	if _, err := tx.ExecContext(ctx, "DELETE FROM issues WHERE number = ?", number); err != nil {
		return err
	}
	return tx.Commit()
}
