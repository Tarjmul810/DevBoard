# DevBoard

A real-time collaborative Kanban workspace for small dev teams. When a teammate moves a card, everyone sees it instantly — no refresh. Beyond the board, DevBoard records a durable, queryable **activity feed** served by a **Go microservice over gRPC**, with **Redis Streams** as the event backbone.

> **Live demo:** Frontend on Vercel, API on Render (free tier — first request may take ~60s to cold-start).

---

## Features

### Core Product
- **Kanban board** — 4 columns (Todo / In Progress / In Review / Done), drag-and-drop via `@hello-pangea/dnd`
- **Real-time sync** — drag a card in one browser, it appears in another instantly (Socket.io + Redis adapter, works across API instances)
- **Optimistic UI** — moves apply instantly locally; automatic rollback if the server save fails
- **Fractional ordering** — new positions get midpoint `order` values, so reordering never rewrites the whole column
- **Comments** — per-task comment panel with live broadcast and remote delete sync
- **Workspaces → Projects → Tasks** hierarchy with member invites by email
- **Auth** — JWT (1-day expiry), bcrypt-hashed passwords, rate-limited login/signup

### Architecture Features (the interesting part)
- **Event broker** — every task/comment mutation is published to a Redis Stream (`devboard:events`); REST → DB → broker → consumer → socket. Publishing is fire-and-forget: a broker outage never fails an HTTP request.
- **Go activity service** — a separate Go microservice consumes the stream into an in-memory per-project feed (capped at 500 events) and serves it over **gRPC**
- **Recent Activity panel** — the UI queries the Go service (via the Node backend) to show what happened, even after a page refresh
- **Consumer groups** — `activity-feed` and `socket-broadcaster` each consume every event exactly once, so scaling to multiple instances is safe
- **Graceful degradation** — Redis down? Realtime pauses but REST and the DB keep working. Go service down? The panel shows nothing but the board is fine.
- **Cursor pagination** — `?cursor=&limit=` on all list endpoints, max 100
- **Access-control middleware chain** — `auth → workspaceAccess → projectAccess → taskAccess`, each one Prisma query verifying the full relationship chain
- **Input validation** — Zod schemas with length limits on every write; no raw HTML storage (React escapes on render)

---

## Architecture

```
                ┌──────────────────────────── Node backend (Fastify) ─────────────────────────┐
                │                                                                              │
Browser ◄────── Socket.io ◄── consumer "socket-broadcaster" ◄──┐                              │
 (React/Zustand)      ▲                                        │                              │
      │               │                                        │ XREADGROUP                   │
      │ drag card     │ emit("update")                         │                              │
      ▼               │                                        │                              │
 PUT /task/:id ──► Prisma (Postgres) ──► XADD devboard:events ──┴── Go activity-service ──┐    │
                                                          (consumer "activity-feed")       │    │
                                                                                           ▼    │
                                                                      in-memory feed ◄────────┘    │
                                                                                                   │
 GET /activity/:id ◄── Node gRPC client ◄── gRPC :50051 ◄── ActivityService.Recent() ──────────────┘
      ▲
      └── RecentActivity panel (polls every 15s)
```

**Why gRPC here:** the activity feed is an internal service-to-service call — a typed contract (`.proto`), HTTP/2, and no REST boilerplate. **Why Redis Streams instead of Kafka:** already a dependency, ordered + replayable, consumer groups built in — Kafka would be overkill at this scale.

---

## Tech Stack

| Layer | Tech |
|-------|------|
| Frontend | Next.js 15 (App Router), TypeScript, Tailwind CSS v4, Zustand, Socket.io client, `@hello-pangea/dnd`, Motion |
| Backend | Node.js 20, Fastify 5, TypeScript, Prisma 7 + PostgreSQL, Socket.io + Redis adapter, Zod, `@grpc/grpc-js` |
| Activity service | **Go 1.22**, `redis/go-redis`, `google.golang.org/grpc`, protobuf |
| Infra | Docker Compose (5 services), Redis 7 (Streams + pub/sub), PostgreSQL 16 |

---

## Quick Start (one command)

```bash
docker compose up --build
```

Then open **http://localhost:3000**. That's it — Postgres, Redis, the Go activity service, the Node API, and the frontend all start together, with migrations applied automatically.

---

## Running Without Docker (dev mode)

### Prerequisites
Node 20+, pnpm, Go 1.22+, PostgreSQL running locally, Redis running locally (e.g. `docker run -d --name devboard-redis -p 6379:6379 redis:7-alpine`)

### 1. Database
```bash
cd backend
cp .env.example .env   # fill in DATABASE_URL, JWT_SECRET (min 32 chars)
pnpm install
pnpm prisma migrate deploy
```

### 2. Go activity service (terminal 1)
```bash
cd services/activity-service
go mod tidy
# one-time: generate protobuf code
protoc --go_out=proto/activitypb --go_opt=paths=source_relative \
       --go-grpc_out=proto/activitypb --go-grpc_opt=paths=source_relative \
       proto/activity.proto

set REDIS_URL=redis://localhost:6379 && set GRPC_ADDR=:50051 && go run ./cmd
# ✅ [activity] gRPC serving on :50051
```

### 3. Node API (terminal 2)
```bash
cd backend
set JWT_SECRET=local-dev-secret-change-me-32-chars-minimum!!
set REDIS_URL=redis://localhost:6379
set ACTIVITY_GRPC_ADDR=localhost:50051
pnpm dev
# ✅ Server listening on port 3001
```

### 4. Frontend (terminal 3)
```bash
cd frontend
set NEXT_PUBLIC_BACKEND_URL=http://localhost:3001
pnpm dev
# → http://localhost:3000
```

---

## Verification Playbook

**Real-time board sync (WebSocket path):**
1. Open two browser windows on the same project
2. Drag a card in window 1 → appears in window 2 instantly

**Event broker (Redis Stream):**
```bash
docker exec devboard-redis redis-cli XLEN devboard:events          # grows on every action
docker exec devboard-redis redis-cli XPENDING devboard:events activity-feed   # drains to 0
```

**gRPC activity service:**
```bash
grpcurl -plaintext -d '{"projectId":1,"limit":5}' localhost:50051 activity.v1.ActivityService/Recent
```

**Recent Activity panel (full loop):** drag a task → within 15s the panel below the board shows `↔ system moved "task title"`. It survives a page refresh because the Go service persists the stream.

**Tests:**
```bash
cd backend && pnpm exec vitest run
```

---

## API

### Auth
```
POST /signup          Register (5 req/min)
POST /signin          Login → JWT (5 req/min)
```

### Workspaces & members
```
POST   /workspace                  Create workspace
GET    /workspace?cursor=&limit=   List mine (paginated)
POST   /workspace/:id/members      Invite by email (owner only)
GET    /workspace/:id/members      List members
```

### Projects
```
POST   /project/:workspaceId      Create
GET    /project/:workspaceId      List (paginated)
DELETE /project/:workspaceId      Delete (owner only)
```

### Tasks
```
POST   /task/:projectId           Create
GET    /task/:projectId?status=&cursor=&limit=   List per column (paginated)
PUT    /task/:taskId              Partial update (status/order/title/…) → publishes event
DELETE /task/:taskId              Delete
```

### Comments
```
POST   /comment/:taskId           Add → publishes event
GET    /comment/:taskId           List
DELETE /comment/:commentId        Delete own → publishes event
```

### Activity (new — served by the Go service via gRPC)
```
GET /activity/:projectId?limit=20   Recent activity feed (auth + project access required)
```

### WebSocket events
| Event | Meaning |
|-------|---------|
| `join:project` | Client joins room `project:{id}` |
| `update` | Task created/updated (carries `movedBy` socketId for echo suppression) |
| `task:deleted` | Task removed |
| `comment` | Comment added |
| `comment:deleted` | Comment removed |

### gRPC (activity.v1)
```protobuf
rpc Recent(RecentRequest{project_id, limit}) returns (RecentResponse{repeated Activity})
rpc Health(HealthRequest) returns (HealthResponse)
```

---

## Project Structure

```
DevBoard/
├── backend/                     # Node.js Fastify API
│   ├── src/
│   │   ├── index.ts             # ~50 lines: app assembly only
│   │   ├── routes/              # auth, workspace, project, task, comment, activity
│   │   ├── plugins/             # env, redis, socket, activity (gRPC client), shared, types
│   │   ├── events/              # publish.ts (XADD), consume.ts (socket broadcaster), types.ts
│   │   ├── middleware.ts        # auth → workspace → project → task access chain
│   │   ├── sanitize.ts          # Zod validation + length limits
│   │   └── test/                # vitest: auth, middleware chain
│   ├── prisma/                  # schema + migrations (incl. indexes)
│   └── Dockerfile
├── frontend/                    # Next.js 15 App Router
│   ├── app/
│   │   ├── (auth)/signin|signup/
│   │   ├── (dashboard)/dashboard|workspace/[id]|project/[id]/   # project page hosts the board + activity panel
│   │   └── page.tsx             # landing
│   ├── src/components/          # TaskColumnCard, TaskCard, Sidebar, RecentActivity …
│   ├── src/lib/                 # axios, socket, store (Zustand, optimistic updates)
│   └── Dockerfile
├── services/
│   └── activity-service/        # Go microservice
│       ├── cmd/main.go          # wiring: redis → store → consumer → gRPC
│       ├── internal/consumer/   # consumer group tail (non-blocking poll)
│       ├── internal/store/      # in-memory feed, stream replay on boot
│       ├── internal/server/     # gRPC server
│       ├── proto/activity.proto # the contract
│       └── Dockerfile
└── docker-compose.yml           # postgres + redis + activity + api + frontend
```

---

## Design Decisions

**Why a broker at all?** Socket.io rooms are process-local. With two API instances behind a load balancer, a move on instance A never reaches clients on instance B. The Redis stream makes events shared state.

**Why Redis Streams, not Kafka/Redpanda?** Same producer/consumer/consumer-group semantics, already a dependency, replayable, ordered — at a fraction of the operational cost. The `DomainEvent` shape is broker-agnostic; swapping in Redpanda later touches only `publish.ts` and the Go consumer.

**Why Go for the activity service?** It's a long-running, concurrent, low-memory tail-a-stream-and-serve-over-gRPC job — Go's home turf, and the typed gRPC contract forces Node and Go to agree on a schema.

**Why polling (not `XREADGROUP BLOCK`) in the Go consumer?** A probe showed blocking reads never return through Docker Desktop's Windows port proxy — the reply is swallowed and the client times out. Non-blocking reads with a 500ms poll work everywhere; switch back to `Block: 2000` on Linux/compose for instant pickup (noted in a `shortcut:` comment).

**Why optimistic UI with rollback?** Moves feel instant on any network. `moveTask` snapshots state, applies locally, PUTs; on failure it restores the snapshot. `pendingMoves` prevents server refreshes from clobbering in-flight drags.

**Trade-offs we accepted (and flagged in code):**
- Activity panel polls every 15s rather than pushing over Socket.io
- No outbox table — a crash between DB write and `XADD` drops one event (best-effort publish)
- Activity `actor` is `system` — the event carries a socketId, not a username

---

## Known Limitations

- Render free tier → ~60s API cold start
- No email notifications or file attachments
- No pagination UI (backend supports it; frontend loads one page)
- Activity feed is per-process memory in Go — restarting it replays from the stream, so nothing is lost, but the feed is capped at 500 events/project
- No mobile-optimised layout

---

## Author

**Tarjmul** — GitHub: [@Tarjmul810](https://github.com/Tarjmul810)
