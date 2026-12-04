# ---- build stage ----
FROM golang:1.22-alpine AS build
WORKDIR /src
COPY go.mod go.sum* ./
RUN go mod download || true

COPY proto ./proto
COPY internal ./internal
COPY cmd ./cmd

RUN CGO_ENABLED=0 go build -o /out/activity-service ./cmd

# ---- runtime stage ----
FROM alpine:3.20
RUN adduser -D -u 10001 appuser
USER appuser
COPY --from=build /out/activity-service /usr/local/bin/activity-service

ENV REDIS_URL=redis://redis:6379
ENV GRPC_ADDR=:50051
EXPOSE 50051
ENTRYPOINT ["/usr/local/bin/activity-service"]
