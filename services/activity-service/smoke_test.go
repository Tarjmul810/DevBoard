package main

import (
	"context"
	"encoding/json"
	"testing"
	"time"

	"github.com/redis/go-redis/v9"

	"google.golang.org/grpc"
	"google.golang.org/grpc/credentials/insecure"

	pb "github.com/tarjmul/devboard-activity/proto/activitypb"
)

func TestRecent(t *testing.T) {
	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()

	// 1. Push a fake task.created event into Redis
	rdb := redis.NewClient(&redis.Options{Addr: "localhost:6379"})
	payload, _ := json.Marshal(map[string]any{
		"type":      "task.created",
		"projectId": 1,
		"task":      map[string]any{"id": 42, "title": "Smoke test task"},
	})
	if err := rdb.XAdd(ctx, &redis.XAddArgs{
		Stream: "devboard:events",
		Values: map[string]any{"payload": string(payload)},
	}).Err(); err != nil {
		t.Fatalf("failed to XADD to redis: %v", err)
	}

	// Give the consumer a moment to pick up the event
	time.Sleep(200 * time.Millisecond)

	// 2. Call your gRPC Recent endpoint
	conn, err := grpc.NewClient("localhost:50051", grpc.WithTransportCredentials(insecure.NewCredentials()))
	if err != nil {
		t.Fatalf("grpc dial failed: %v", err)
	}
	defer conn.Close()

	client := pb.NewActivityServiceClient(conn)
	resp, err := client.Recent(ctx, &pb.RecentRequest{
		ProjectId: 1,
		Limit:     10,
	})
	if err != nil {
		t.Fatalf("Recent RPC failed: %v", err)
	}

	t.Logf("Got %d activities: %+v", len(resp.Activities), resp.Activities)
	if len(resp.Activities) == 0 {
		t.Fatal("expected at least 1 activity, got 0")
	}
}
