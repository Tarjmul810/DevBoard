"use client";

import React from "react";
import { Reveal } from "./Reveal";

const STAGES = [
  "Create a workspace",
  "Add a project",
  "Add tasks",
  "Invite or assign teammates",
  "Move cards and everyone sees it",
];

export function Workflow() {
  return (
    <section className="py-16 px-4 sm:px-6 max-w-6xl mx-auto">
      <Reveal>
        <div className="flex flex-col items-center text-center">
          <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[color:var(--text)] mb-12">
            How it works
          </h2>

          {/* Workflow Timeline */}
          <div className="grid grid-cols-1 sm:grid-cols-5 gap-6 sm:gap-8 w-full text-left">
            {STAGES.map((stage, idx) => (
              <div key={idx} className="flex flex-col gap-3">
                <div className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold bg-[color:var(--surface)] border border-[color:var(--border)] text-[color:var(--accent)] shrink-0">
                  {idx + 1}
                </div>
                <div>
                  <h3 className="text-sm font-medium text-[color:var(--text)] leading-snug">{stage}</h3>
                </div>
              </div>
            ))}
          </div>
        </div>
      </Reveal>
    </section>
  );
}