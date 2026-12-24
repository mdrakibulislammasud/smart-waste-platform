"use client";
import { useEffect, useRef } from "react";

/** Scroll to the URL #anchor once, after client-loaded content is on screen. */
export function useScrollToHash(ready: boolean) {
  const done = useRef(false);
  useEffect(() => {
    if (!ready || done.current || !window.location.hash) return;
    const frame = window.requestAnimationFrame(() => {
      const target = document.getElementById(window.location.hash.slice(1));
      if (!target) return;
      done.current = true;
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [ready]);
}
