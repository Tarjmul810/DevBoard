# DevBoard — Project Tracker

## ✅ Completed (Achievements)

**Backend Engineering**
- Designed and implemented a RESTful API using Node.js and Fastify (12+ routes).
- Built Prisma ORM layer with PostgreSQL for type‑safe database operations (6 tables: users, workspaces, members, projects, tasks, comments).
- Implemented JWT‑based authentication with bcrypt password hashing (rounds=10) and 24‑hour token expiry.
- Created 4‑layer role‑based access‑control middleware chain: `authMiddleware` → `workspaceAccess` → `projectAccess` → `taskAccess`.
- Integrated Socket.io for real‑time collaboration: project‑scoped rooms (`project:${projectId}`), broadcasting `task:updated` and `comment` events.
- Designed full database schema and migrations; deployed backend to Render free tier.
- Added optimistic UI updates with automatic rollback on API failure for task moves and comments.

**Frontend Engineering**
- Developed responsive landing page with Next.js 14 (App Router) and Tailwind CSS.
- Built reusable UI components: Sidebar, Card, Input, TaskCard, Priority chip, Dark mockups for workspaces/board/comments.
- Implemented client‑side state management with Zustand (active workspace/project context).
- Added drag‑and‑drop Kanban board using `@hello-pangea/dnd` with optimistic updates.
- Created real‑time comment system with optimistic UI and remote comment handling.
- Added authentication flows (signin/signup) with protected routes and localStorage token persistence.

**DevOps & Collaboration**
- Set up monorepo with pnpm workspace (`pnpm-workspace.yaml`) sharing dependencies between backend and frontend.
- Wrote comprehensive README covering features, tech stack, API routes, database schema, and local setup.
- Implemented environment‑variable handling for both frontend (`NEXT_PUBLIC_BACKEND_URL`) and backend (`.env`).
- Maintained clean git history with 20+ commits documenting auth, real‑time, UI refinements, and deployment fixes.

## 🚧 In Progress / Next Steps

- [ ] Add file attachments to tasks (storage service + DB table).
- [ ] Implement email notifications (welcome, task assign, comment mention) via Resend/SendGrid.
- [ ] Make the UI fully mobile‑responsive (Tailwind `@screen` utilities, hidden‑on‑mobile components).
- [ ] Build an activity feed endpoint (`/activity`) and UI showing recent moves/joins.
- [ ] Add global search & filter across task titles, assignees, and column dropdowns.
- [ ] Add dark/light theme toggle with persisted preference in `localStorage`/`Zustand`.
- [ ] Write test coverage: Jest + Supertest for API routes; React Testing Library for key components.
- [ ] Migrate backend to a paid hosting solution (Railway, Fly.io, or Render Pro) to eliminate 60‑second cold starts.
- [ ] Add multi‑language support (i18n) using `next-intl` or `react-intl`.

## 💡 Future Ideas (Nice‑to‑have)

- Custom workflows: configurable statuses beyond TODO/IN_PROGRESS/IN_REVIEW/DONE (e.g., "Blocked", "On‑Hold").
- Analytics dashboard: charts for tasks per column over time, active users, top contributors.
- Advanced permissions: fine‑grained role levels (viewer, contributor, owner) per workspace/project.
- Integration hooks: webhook events for external tools (Slack, Jira, GitHub).
- Rich text editing for task descriptions (draft.js or quill).
- UI polish: micro‑animations, loading skeletons, improved focus-visible styles.