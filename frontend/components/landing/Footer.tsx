"use client";

import Link from "next/link";
import { content } from "@/app/content";

export function Footer() {
  return (
    <footer className="py-12 border-t border-[color:var(--border)] mt-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
    <div className="mb-12 text-center">
      <h2 className="text-2xl font-semibold tracking-tight text-[color:var(--text)] mb-4">Ready to move faster?</h2>
      <p className="text-base text-[color:var(--muted)] max-w-xl mx-auto leading-relaxed mb-6">Join DevBoard today and see how real-time collaboration works.</p>
      <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5">
        <Link href={content.footer.signupHref} className="px-7 py-3 rounded-full bg-[color:var(--accent)] hover:bg-[#6b21a8] text-white text-[14px] font-semibold tracking-tight transition-all duration-150 active:scale-[0.98]">Sign up</Link>
        <Link href={content.footer.signinHref} className="px-7 py-3 rounded-full bg-[color:var(--surface)] hover:bg-[#1f1f23] border border-[color:var(--border)] text-[color:var(--text)] text-[14px] font-semibold tracking-tight transition-all duration-150 active:scale-[0.98]">Sign in</Link>
      </div>
    </div>
    <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
        {/* Brand */}
        <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-md bg-[color:var(--text)] flex items-center justify-center">
              <svg width="10" height="10" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                <rect x="3" y="3" width="6" height="6" rx="1.5" fill="black" />
                <rect x="11" y="3" width="6" height="6" rx="1.5" fill="black" fillOpacity="0.5" />
                <rect x="3" y="11" width="6" height="6" rx="1.5" fill="black" fillOpacity="0.5" />
                <rect x="11" y="11" width="6" height="6" rx="1.5" fill="black" />
              </svg>
            </div>
            <span className="font-semibold text-sm tracking-tight text-[color:var(--text)]">
              {content.navbar.wordmark}
            </span>
        </div>

        {/* Links */}
        <div className="flex items-center gap-6">
          <a
            href={content.footer.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm text-[color:var(--muted)] hover:text-[color:var(--text)] transition-colors"
          >
            GitHub
          </a>
          <Link
            href={content.footer.signinHref}
            className="text-sm text-[color:var(--muted)] hover:text-[color:var(--text)] transition-colors"
          >
            {content.footer.signinLabel}
          </Link>
          <Link
            href={content.footer.signupHref}
            className="text-sm text-[color:var(--text)] font-medium hover:text-[color:var(--accent-text)] transition-colors"
          >
            {content.footer.signupLabel}
          </Link>
        </div>

        {/* Copyright */}
        <p className="text-sm text-[color:var(--muted)]">
          © {new Date().getFullYear()} DevBoard
        </p>
        </div>
      </div>
    </footer>
  );
}