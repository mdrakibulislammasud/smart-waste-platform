"use client";
import { useEffect } from "react";
import Lenis from "lenis";
import type { ReactNode } from "react";
export function LenisProvider({ children }: { children: ReactNode }) { useEffect(() => { if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return; const lenis = new Lenis({ duration: 1.05, smoothWheel: true }); let frame = 0; const raf = (time: number) => { lenis.raf(time); frame = requestAnimationFrame(raf); }; frame = requestAnimationFrame(raf); return () => { cancelAnimationFrame(frame); lenis.destroy(); }; }, []); return <>{children}</>; }
