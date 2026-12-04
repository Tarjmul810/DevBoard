// Command activity-service consumes DevBoard domain events from Redis
// Streams and serves a "recent activity" feed over gRPC.
//
// Pipeline (roadmap step 5 → 6):
//
//	REST handler (Node)  →  prisma write  →  XADD devboard:events
//	                                          │
//	                       Go consumer (this service, XREADGROUP)
//	                                          │
//	                       in-memory activity store (per project)
//	                                          │
//	                       gRPC ActivityService.Recent
//	                                          │
//	                       Node backend calls it for the UI panel
//
// Env:
//   - REDIS_URL      (default redis://localhost:6379)
//   - GRPC_ADDR      (default :50051)
//   - STREAM_KEY     (default devboard:events — keep in sync with the Node publisher)
package main

import (
	"context"
	"log"
	"os"
	"os/signal"
	"strings"
	"syscall"
	"time"

	"github.com/redis/go-redis/v9"

	"github.com/tarjmul/devboard-activity/internal/consumer"
	"github.com/tarjmul/devboard-activity/internal/server"
	"github.com/tarjmul/devboard-activity/internal/store"
)

func env(key, def string) string {
	if v := os.Getenv(key); v != "" {
		return v
	}
	return def
}

func main() {
	redisURL := env("REDIS_URL", "redis://localhost:6379")
	grpcAddr := env("GRPC_ADDR", ":50051")
	stream := env("STREAM_KEY", "devboard:events")
	consumerName := "activity-" + env("HOSTNAME", "local")

	ctx, stop := signal.NotifyContext(context.Background(), syscall.SIGINT, syscall.SIGTERM)
	defer stop()

	opts, err := redis.ParseURL(redisURL)
	if err != nil {
		log.Fatalf("bad REDIS_URL %q: %v", redisURL, err)
	}
	// go-redis defaults ReadTimeout to 3s, which kills XREADGROUP BLOCK
	// calls longer than that. Raise it above our 2s block time.
	opts.ReadTimeout = 10 * time.Second
	rdb := redis.NewClient(opts)

	pingCtx, cancel := context.WithTimeout(ctx, 5*time.Second)
	defer cancel()
	if err := rdb.Ping(pingCtx).Err(); err != nil {
		log.Fatalf("cannot reach redis at %s: %v", redisURL, err)
	}
	log.Printf("[activity] connected to redis %s", redisURL)

	st := store.New(rdb, stream)

	// Rebuild the feed from the stream so Recent works after a restart.
	rebuildCtx, rebuildCancel := context.WithTimeout(ctx, 30*time.Second)
	if err := st.Rebuild(rebuildCtx); err != nil {
		log.Printf("[activity] stream rebuild warning: %v", err)
	}
	rebuildCancel()

	// Start the gRPC server.
	go func() {
		if err := server.Serve(ctx, grpcAddr, st); err != nil {
			log.Fatalf("grpc server: %v", err)
		}
	}()

	// Tail the stream (blocks until ctx is cancelled).
	log.Printf("[activity] service up — grpc=%s stream=%s consumer=%s",
		grpcAddr, stream, strings.TrimSpace(consumerName))
	consumer.Run(ctx, rdb, stream, st, consumerName)
}
