"use client";

import Link from "next/link";
import { content } from "@/app/content";
import { LiveBoard } from "./LiveBoard";
import { motion, useReducedMotion } from "motion/react";

export function Hero() {
  const shouldReduceMotion = useReducedMotion();

  return (
    <section className="relative pt-40 pb-24 px-4 sm:px-6 max-w-6xl mx-auto">
      <motion.div
        initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.6 }}
        className="flex flex-col items-center text-center"
      >
        {/* Headline */}
        <h1
          className="text-5xl sm:text-6xl md:text-7xl leading-[0.95] tracking-tight mb-6 max-w-4xl"
          style={{ fontFamily: "var(--font-display), serif" }}
        >
          Everyone moves.
          <br />
          <span className="italic">Everyone sees it.</span>
        </h1>

        {/* Subcopy */}
        <p className="text-base sm:text-lg text-[color:var(--muted)] max-w-xl mx-auto mb-8 leading-relaxed">
          {content.hero.subcopy}
        </p>

        {/* Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5 mb-16 w-full sm:w-auto">
          <Link
            href={content.hero.primaryHref}
            className="w-full sm:w-auto px-7 py-3 rounded-full bg-[color:var(--accent)] hover:bg-[#6b21a8] text-white text-[14px] font-semibold tracking-tight transition-all duration-150 active:scale-[0.98] flex items-center justify-center shadow-sm shadow-[color:var(--accent)]/20"
          >
            {content.hero.primaryButton}
          </Link>
          <Link
            href={content.hero.secondaryHref}
            className="w-full sm:w-auto px-7 py-3 rounded-full bg-[color:var(--surface)] hover:bg-[#1f1f23] border border-[color:var(--border)] text-[color:var(--text)] text-[14px] font-semibold tracking-tight transition-all duration-150 active:scale-[0.98] flex items-center justify-center"
          >
            {content.hero.secondaryButton}
          </Link>
        </div>

        {/* Live Drag-and-Drop Board */}
        <div className="w-full max-w-[1000px] mx-auto">
          <LiveBoard />

          {/* Small note */}
          <p className="text-xs text-[color:var(--muted)] text-center mt-4">
            {content.hero.note}
          </p>
        </div>
      </motion.div>
    </section>
  );
}