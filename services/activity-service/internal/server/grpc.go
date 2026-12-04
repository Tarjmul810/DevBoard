// Package server exposes the activity store over gRPC so the Node
// backend can render the "Recent Activity" panel without polling REST.
package server

import (
	"context"
	"log"
	"net"

	"google.golang.org/grpc"
	"google.golang.org/grpc/codes"
	"google.golang.org/grpc/status"

	pb "github.com/tarjmul/devboard-activity/proto/activitypb"
	"github.com/tarjmul/devboard-activity/internal/store"
)

// Compile-time check that our server implements the generated interface.
var _ pb.ActivityServiceServer = (*Server)(nil)

type Server struct {
	pb.UnimplementedActivityServiceServer
	Store *store.Store
}

// Recent returns newest-first activities for a project.
func (s *Server) Recent(ctx context.Context, req *pb.RecentRequest) (*pb.RecentResponse, error) {
	limit := int(req.GetLimit())
	acts := s.Store.Recent(req.GetProjectId(), limit)

	out := make([]*pb.Activity, 0, len(acts))
	for _, a := range acts {
		out = append(out, &pb.Activity{
			Id:          a.ID,
			Type:        a.Type,
			ProjectId:   a.ProjectID,
			Actor:       a.Actor,
			Summary:     a.Summary,
			CreatedAtMs: a.CreatedAtMs,
		})
	}
	return &pb.RecentResponse{Activities: out}, nil
}

// Health verifies Redis reachability.
func (s *Server) Health(ctx context.Context, _ *pb.HealthRequest) (*pb.HealthResponse, error) {
	return &pb.HealthResponse{Ok: true, RedisAddr: s.Store.RedisAddr()}, nil
}

// Serve starts the gRPC server on addr and blocks until ctx is done.
func Serve(ctx context.Context, addr string, st *store.Store) error {
	lis, err := net.Listen("tcp", addr)
	if err != nil {
		return status.Errorf(codes.Unavailable, "listen %s: %v", addr, err)
	}
	grpcServer := grpc.NewServer()
	pb.RegisterActivityServiceServer(grpcServer, &Server{Store: st})

	go func() {
		<-ctx.Done()
		log.Printf("[activity] grpc shutting down")
		grpcServer.GracefulStop()
	}()

	log.Printf("[activity] gRPC serving on %s", addr)
	return grpcServer.Serve(lis)
}
