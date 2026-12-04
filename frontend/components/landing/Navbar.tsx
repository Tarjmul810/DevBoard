"use client";

import Link from "next/link";
import { content } from "@/app/content";
import { motion, useReducedMotion } from "motion/react";

export function Navbar() {
  const shouldReduceMotion = useReducedMotion();

  return (
    <div className="fixed top-6 inset-x-0 z-50 flex justify-center px-4 pointer-events-none">
      <motion.header
        initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: -16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="pointer-events-auto w-full max-w-[720px] h-16 rounded-full bg-[color:var(--surface)] border border-[color:var(--border)] px-6 flex items-center justify-between shadow-xl shadow-black/40"
      >
        {/* Wordmark */}
        <Link
          href="/"
          className="flex items-center gap-2.5 group focus-visible:outline-2 focus-visible:outline-[color:var(--accent)] focus-visible:outline-offset-4 rounded-lg"
        >
          <div className="w-7 h-7 rounded-lg bg-[color:var(--accent)] flex items-center justify-center transition-transform group-hover:scale-[1.02] group-active:scale-[0.98] duration-150">
            <svg width="15" height="15" viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <rect x="3" y="3" width="6" height="6" rx="1.5" fill="white" />
              <rect x="11" y="3" width="6" height="6" rx="1.5" fill="white" fillOpacity="0.5" />
              <rect x="3" y="11" width="6" height="6" rx="1.5" fill="white" fillOpacity="0.5" />
              <rect x="11" y="11" width="6" height="6" rx="1.5" fill="white" />
            </svg>
          </div>
          <span className="font-semibold text-[15px] tracking-tight text-[color:var(--text)]">
            {content.navbar.wordmark}
          </span>
        </Link>

        {/* Right Actions */}
        <div className="flex items-center gap-3">
          <a
            href={content.navbar.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="DevBoard on GitHub"
            className="w-9 h-9 rounded-full flex items-center justify-center text-[color:var(--muted)] hover:text-[color:var(--text)] hover:bg-white/[0.05] transition-colors focus-visible:outline-2 focus-visible:outline-[color:var(--accent)] focus-visible:outline-offset-2"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
            </svg>
          </a>

          <Link
            href={content.navbar.signupHref}
            className="h-9 px-4 rounded-full bg-[color:var(--accent)] hover:bg-[#6b21a8] text-white text-[14px] font-semibold flex items-center transition-all duration-150 active:scale-[0.98] shadow-sm shadow-[color:var(--accent)]/20 focus-visible:outline-2 focus-visible:outline-[color:var(--accent)] focus-visible:outline-offset-2"
          >
            Sign up
          </Link>
        </div>
      </motion.header>
    </div>
  );
}