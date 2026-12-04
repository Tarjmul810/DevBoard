// Package store keeps the in-memory activity feed, loaded from
// Redis Streams. Entries are capped per project so memory stays
// bounded; on restart the feed is rebuilt by re-reading the stream.
package store

import (
	"context"
	"encoding/json"
	"strconv"
	"strings"
	"sync"

	"github.com/redis/go-redis/v9"

)

// MaxPerProject bounds how many entries we keep per project in memory.
const MaxPerProject = 500

// Activity is one feed entry.
type Activity struct {
	ID          string `json:"id"`
	Type        string `json:"type"`
	ProjectID   int64  `json:"projectId"`
	Actor       string `json:"actor"`
	Summary     string `json:"summary"`
	CreatedAtMs int64  `json:"createdAtMs"`
}

// Store is a concurrency-safe per-project activity feed backed by Redis Streams.
type Store struct {
	mu     sync.RWMutex
	rdb    *redis.Client
	stream string
	// feed[projectID] -> newest-last slice of activities
	feed map[int64][]Activity
}

// RedisAddr exposes the backing Redis address (used by the gRPC Health rpc).
func (s *Store) RedisAddr() string {
	return s.rdb.Options().Addr
}

// New creates a Store reading from the given stream key.
func New(rdb *redis.Client, stream string) *Store {
	return &Store{
		rdb:    rdb,
		stream: stream,
		feed:   make(map[int64][]Activity),
	}
}

// Append adds an activity to the in-memory feed (newest last) and
// trims the slice to MaxPerProject. Called by the consumer loop.
func (s *Store) Append(a Activity) {
	s.mu.Lock()
	defer s.mu.Unlock()
	feed := append(s.feed[a.ProjectID], a)
	if len(feed) > MaxPerProject {
		feed = feed[len(feed)-MaxPerProject:]
	}
	s.feed[a.ProjectID] = feed
}

// Recent returns up to limit newest entries for a project, newest first.
func (s *Store) Recent(projectID int64, limit int) []Activity {
	if limit <= 0 || limit > 100 {
		limit = 20
	}
	s.mu.RLock()
	defer s.mu.RUnlock()

	feed := s.feed[projectID]
	out := make([]Activity, 0, limit)
	// copy newest-first without mutating the underlying slice
	for i := len(feed) - 1; i >= 0 && len(out) < limit; i-- {
		out = append(out, feed[i])
	}
	return out
}

// Rebuild replays the Redis stream from the beginning into the
// in-memory feed. Called once at startup so Recent works after restart.
func (s *Store) Rebuild(ctx context.Context) error {
	start := "-"
	for {
		msgs, err := s.rdb.XRangeN(ctx, s.stream, start, "+", 100).Result()
		if err != nil {
			return err
		}
		if len(msgs) == 0 {
			break
		}
		for _, msg := range msgs {
			start = "(" + msg.ID
			if a, ok := ParseMessage(msg); ok {
				s.Append(a)
			}
		}
		if len(msgs) < 100 {
			break
		}
	}
	return nil
}

// ParseMessage converts a raw stream entry into an Activity (exported
// for the consumer package). Field names mirror the Node publisher in
// backend/src/events/publish.ts.
func ParseMessage(msg redis.XMessage) (Activity, bool) {
	rawPayload, ok := msg.Values["payload"].(string)
	if !ok {
		return Activity{}, false
	}

	var payload struct {
		Type      string `json:"type"`
		ProjectID int64  `json:"projectId"`
		Task      *struct {
			ID    int64  `json:"id"`
			Title string `json:"title"`
		} `json:"task"`
		Comment *struct {
			Content string `json:"content"`
		} `json:"comment"`
		MovedBy   string `json:"movedBy"`
		CommentID string `json:"commentId"`
	}
	if err := json.Unmarshal([]byte(rawPayload), &payload); err != nil {
		return Activity{}, false
	}

	createdAtMs, _ := strconv.ParseInt(strings.SplitN(msg.ID, "-", 2)[0], 10, 64)

	a := Activity{
		ID:          msg.ID,
		Type:        payload.Type,
		ProjectID:   payload.ProjectID,
		CreatedAtMs: createdAtMs,
	}

	switch payload.Type {
	case "task.updated":
		if payload.Task != nil {
			a.Summary = "moved \"" + payload.Task.Title + "\""
			a.Actor = orSystem(payload.MovedBy)
		}
	case "task.created":
		if payload.Task != nil {
			a.Summary = "created \"" + payload.Task.Title + "\""
		}
	case "task.deleted":
		a.Summary = "deleted a task"
	case "comment.created":
		if payload.Comment != nil {
			a.Summary = "commented: " + truncate(payload.Comment.Content, 60)
		}
	case "comment.deleted":
		a.Summary = "deleted a comment"
	default:
		return Activity{}, false
	}

	return a, true
}

func orSystem(s string) string {
	if s == "" {
		return "system"
	}
	return s
}

func truncate(s string, n int) string {
	if len(s) <= n {
		return s
	}
	return s[:n-1] + "…"
}
