"use client";

import { Reveal } from "./Reveal";
import { content } from "@/app/content";

const ROOMS_CODE = `socket.on('join:project', (projectId) => {
  socket.join(\`project:\${projectId}\`);
  io.to(\`project:\${projectId}\`).emit('room:synced', projectId);
});`;

const ACCESS_CODE = `authMiddleware,
workspaceAccess,
projectAccess,
taskAccess`;

const RECOVERY_CODE = `const snapshot = structuredClone(tasks);
try {
  await updateTask(id, status, order);
} catch {
  set({ tasksByStatus: snapshot });
}`

export function Features() {
  return (
    <section id="features" className="py-16 px-4 sm:px-6 max-w-6xl mx-auto">
      <Reveal>
        <div className="mb-6 text-center">
          <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight text-[color:var(--text)] mb-4">
            {content.features.heading}
          </h2>
          <p className="text-base text-[color:var(--muted)] max-w-xl mx-auto leading-relaxed">
            {content.features.subheading}
          </p>
        </div>

        {/* Bento Grid */}
        <div className="space-y-8">
          {/* Tile 1: Project Isolation */}
          <div className="md:col-span-1">
            <Reveal delay={0.05}>
              <div className="h-full rounded-xl bg-[color:var(--surface)] border border-[color:var(--border)] p-6 flex flex-col justify-between">
                <div>
                  <h3 className="text-xl font-semibold text-[color:var(--text)] tracking-tight mb-3">
                    Each project stays in its own room
                  </h3>
                  <p className="text-sm text-[color:var(--muted)] leading-relaxed mb-4">
                    Open a board and you&apos;re in that project&apos;s room. Moves and edits from teammates show up without a refresh, and nothing from other projects leaks in.
                  </p>
                </div>

                {/* Code Snippet */}
                <div className="rounded-lg bg-[color:var(--code)] p-3 font-mono text-xs text-[color:var(--text)]">
                  <div className="text-[10px] text-[color:var(--muted)] mb-2">backend/src/index.ts</div>
                  <pre className="text-sm leading-relaxed overflow-x-auto">
                    <code>{ROOMS_CODE}</code>
                  </pre>
                </div>
              </div>
            </Reveal>
          </div>

          {/* Tile 2: Access Control */}
          <div className="md:col-span-1">
            <Reveal delay={0.1}>
              <div className="h-full rounded-xl bg-[color:var(--surface)] border border-[color:var(--border)] p-6 flex flex-col justify-between">
                <div>
                  <h3 className="text-xl font-semibold text-[color:var(--text)] tracking-tight mb-3">
                    Only the right people get in
                  </h3>
                  <p className="text-sm text-[color:var(--muted)] leading-relaxed mb-4">
                    Every request is checked on the server: who you are, which workspace, which project, and which task.
                  </p>
                </div>

                {/* Code Snippet */}
                <div className="rounded-lg bg-[color:var(--code)] p-3 font-mono text-xs text-[color:var(--text)]">
                  <div className="text-[10px] text-[color:var(--muted)] mb-2">backend/src/middleware.ts</div>
                  <pre className="pt-1 text-sm leading-relaxed overflow-x-auto">
                    <code>{ACCESS_CODE}</code>
                  </pre>
                </div>
              </div>
            </Reveal>
          </div>

          {/* Tile 3: State Recovery */}
          <div className="md:col-span-2 lg:col-span-2">
            <Reveal delay={0.15}>
              <div className="rounded-xl bg-[color:var(--surface)] border border-[color:var(--border)] p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                <div className="max-w-xl">
                  <h3 className="text-xl font-semibold text-[color:var(--text)] tracking-tight mb-3">
                    Moves feel instant
                  </h3>
                  <p className="text-sm text-[color:var(--muted)] leading-relaxed mb-4">
                    Every drag immediately updates local state. If saving fails, the board rolls back to the exact previous state.
                  </p>
                </div>

                {/* Code Snippet */}
                <div className="w-full md:w-auto shrink-0 rounded-lg bg-[color:var(--code)] p-3 font-mono text-xs text-[color:var(--text)] min-w-[280px]">
                  <div className="text-[10px] text-[color:var(--muted)] mb-2">frontend/src/lib/store.ts</div>
                  <pre className="pt-1 text-sm leading-relaxed overflow-x-auto">
                    <code>{RECOVERY_CODE}</code>
                  </pre>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </Reveal>
    </section>
  );
}