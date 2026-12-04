// Package consumer tails the Redis "devboard:events" stream in a
// consumer group and feeds every event into the activity store.
// A single consumer group ("activity-feed") means one service
// instance consumes each event exactly once across all replicas.
package consumer

import (
	"context"
	"log"
	"time"

	"github.com/redis/go-redis/v9"

	"github.com/tarjmul/devboard-activity/internal/store"
)

const (
	Group = "activity-feed"
	// PollInterval for non-blocking reads. BLOCK reads die through
	// Docker Desktop's Windows port proxy (reply never arrives), so we
	// poll instead. 500ms is imperceptible for an activity feed.
	// shortcut: polling instead of BLOCK, <when to upgrade: on Linux or
	// in compose networks where blocking reads work, switch back to
	// Block: 2000 for instant pickup>
	PollInterval = 500 * time.Millisecond
)

// Run blocks until ctx is cancelled, consuming events into the store.
func Run(ctx context.Context, rdb *redis.Client, stream string, st *store.Store, consumerName string) {
	ensureGroup(ctx, rdb, stream)

	log.Printf("[activity] consumer %s tailing stream %s", consumerName, stream)
	for {
		select {
		case <-ctx.Done():
			log.Printf("[activity] consumer shutting down")
			return
		default:
		}

		// No Block flag — a plain XREADGROUP returns immediately with
		// redis.Nil when the stream is empty, which survives the proxy.
		res, err := rdb.XReadGroup(ctx, &redis.XReadGroupArgs{
			Group:    Group,
			Consumer: consumerName,
			Streams:  []string{stream, ">"},
			Count:    10,
		}).Result()
		if err == redis.Nil {
			// empty stream — wait before polling again
			select {
			case <-ctx.Done():
				return
			case <-time.After(PollInterval):
			}
			continue
		}
		if err != nil {
			log.Printf("[activity] xreadgroup error: %v (retrying in 3s)", err)
			select {
			case <-ctx.Done():
				return
			case <-time.After(3 * time.Second):
			}
			continue
		}

		for _, streamMsgs := range res {
			for _, msg := range streamMsgs.Messages {
				// Store first, ack second: a crash between the two
				// redelivers the message — acceptable for an activity feed.
				if a, ok := store.ParseMessage(msg); ok {
					st.Append(a)
				}
				if err := rdb.XAck(ctx, stream, Group, msg.ID).Err(); err != nil {
					log.Printf("[activity] xack error: %v", err)
				}
			}
		}
	}
}

func ensureGroup(ctx context.Context, rdb *redis.Client, stream string) {
	err := rdb.XGroupCreateMkStream(ctx, stream, Group, "0").Err()
	if err != nil && err.Error() != "BUSYGROUP Consumer Group name already exists" {
		log.Printf("[activity] xgroup create: %v", err)
	}
}
