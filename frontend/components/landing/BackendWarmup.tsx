"use client";

import { useEffect } from "react";

export function BackendWarmup() {
  useEffect(() => {
    const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL;
    if (!backendUrl) return;

    // Fire and forget warmup request once per session
    const WARMED_KEY = "devboard_backend_warmed";
    if (!sessionStorage.getItem(WARMED_KEY)) {
      sessionStorage.setItem(WARMED_KEY, "true");
      fetch(backendUrl, { mode: "no-cors" }).catch(() => {
        // Ignore response or error, it's just to wake up Render free tier
      });
    }
  }, []);

  return null;
}
