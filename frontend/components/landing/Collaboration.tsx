"use client";

import { useState, useEffect } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Reveal } from "./Reveal";

type DemoCardStatus = "moving" | "moved";

interface DemoCard {
  id: string;
  title: string;
  priority: "Low" | "Medium" | "High";
  status?: DemoCardStatus;
}

const INITIAL_BOARD: Record<string, DemoCard[]> = {
  todo: [
    { id: "c1", title: "Write release notes", priority: "Low" },
    { id: "c2", title: "Handle expired sessions", priority: "High" },
  ],
  in_progress: [
    { id: "c3", title: "Implement authentication", priority: "High" },
    { id: "c4", title: "CSV export to reports", priority: "Medium" },
  ],
  in_review: [
    { id: "c5", title: "Error tracking setup", priority: "Low" },
  ],
  done: [
    { id: "c6", title: "Update checklist", priority: "Low" },
    { id: "c7", title: "CDN image migration", priority: "Low" },
  ],
};

function PriorityIndicator({ priority }: { priority: DemoCard["priority"] }) {
  const color =
    priority === "Low" ? "#4ade80" : priority === "Medium" ? "#fb923c" : "#f87171";
  return (
    <span className="text-[10px] font-medium" style={{ color }}>
      {priority}
    </span>
  );
}

function MiniBoard({
  title,
  avatarInitial,
  boardState,
  highlightCardId,
  step,
}: {
  title: string;
  avatarInitial: string;
  boardState: Record<string, DemoCard[]>;
  highlightCardId: string | null;
  step: number;
}) {
  return (
    <div className="flex-1 bg-[color:var(--surface)] border border-[color:var(--border)] rounded-xl p-4 flex flex-col text-left relative">
      <div className="flex items-center gap-2.5 pb-4 mb-3 border-b border-[color:var(--border)]">
        <div className="w-6 h-6 rounded-full bg-[color:var(--card)] border border-[color:var(--border)] text-[color:var(--text)] text-[11px] font-semibold flex items-center justify-center">
          {avatarInitial}
        </div>
        <span className="text-sm font-medium text-[color:var(--text)]">{title}</span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 overflow-x-auto">
        {["todo", "in_progress", "in_review", "done"].map((colId) => {
          const colCards = boardState[colId] || [];
          return (
            <div key={colId} className="bg-[color:var(--bg)] border border-[color:var(--border)] rounded-lg p-2 flex flex-col gap-1.5 min-h-[140px]">
              <div className="text-[10px] uppercase font-medium text-[color:var(--muted)] px-1 truncate">{colId.replace('_', ' ')}</div>
              {colCards.map((card) => {
                const isMoving = card.id === highlightCardId && card.status === 'moving' && step === 1;
                const isMoved = card.id === highlightCardId && card.status === 'moved' && step === 2;
                return (
                  <motion.div
                    key={card.id}
                    layout
                    transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                    className={`p-2 rounded-md bg-[color:var(--card)] border text-left text-[10px] ${isMoving ? 'border-[color:var(--accent)] ring-2 ring-[color:var(--accent)]/50 shadow-lg' : isMoved ? 'border-[color:var(--accent)] ring-2 ring-[color:var(--accent)]/50' : 'border-[color:var(--border)]'}`}
                  >
                    <p className="font-medium leading-tight mb-1 truncate">{card.title}</p>
                    <PriorityIndicator priority={card.priority} />
                  </motion.div>
                );
              })}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function Collaboration() {
  const shouldReduceMotion = useReducedMotion();
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (shouldReduceMotion) return;
    const interval = setInterval(() => {
      setStep((prev) => (prev === 0 ? 1 : prev === 1 ? 2 : 0));
    }, 3500);
    return () => clearInterval(interval);
  }, [shouldReduceMotion]);

  const authTask: DemoCard = {
    id: "c3",
    title: "Implement authentication",
    priority: "High",
    status: "moving",
  };

  const avaBoard: Record<string, DemoCard[]> = {
    ...INITIAL_BOARD,
    in_progress: step >= 1 ? INITIAL_BOARD.in_progress.filter((c) => c.id !== "c3") : INITIAL_BOARD.in_progress,
    in_review: step >= 1 ? [...INITIAL_BOARD.in_review, { ...authTask, status: "moving" }] : INITIAL_BOARD.in_review,
  };

  const yourBoard: Record<string, DemoCard[]> = {
    ...INITIAL_BOARD,
    in_progress: step === 2 ? INITIAL_BOARD.in_progress.filter((c) => c.id !== "c3") : INITIAL_BOARD.in_progress,
    in_review: step === 2 ? [...INITIAL_BOARD.in_review, { ...authTask, status: "moved" }] : INITIAL_BOARD.in_review,
  };

  return (
    <section className="py-16 px-4 sm:px-6 max-w-5xl mx-auto text-center">
      <Reveal>
        <div className="mb-6">
          <h2 className="text-3xl font-semibold tracking-tight text-[color:var(--text)] mb-3">
            Move a card. Everyone&apos;s board updates.
          </h2>
          <p className="text-sm text-[color:var(--muted)] mb-6">
            Move it here. Your teammate sees it there.
          </p>

          <div className="inline-flex px-4 py-2 rounded-full bg-[color:var(--surface)] border border-[color:var(--accent)] text-[12px] text-[color:var(--text)] items-center gap-2">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" className="animate-bounce">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
            </svg>
            <span>{step === 1 ? "Ava moves &apos;Implement authentication&apos; to In review" : step === 2 ? "Your board updates right away" : "Real-time sync in action"}</span>
          </div>
        </div>

        <div className="flex flex-col md:flex-row gap-6 w-full">
          <MiniBoard title="Ava&apos;s board" avatarInitial="A" boardState={shouldReduceMotion ? { ...INITIAL_BOARD, in_progress: INITIAL_BOARD.in_progress.filter(c => c.id !== "c3"), in_review: [...INITIAL_BOARD.in_review, { ...authTask, status: "moving" }] } : avaBoard} highlightCardId={step === 1 ? "c3" : null} step={step} />
          <MiniBoard title="Your board" avatarInitial="Y" boardState={shouldReduceMotion ? INITIAL_BOARD : yourBoard} highlightCardId={step === 2 ? "c3" : null} step={step} />
        </div>
      </Reveal>
    </section>
  );
}