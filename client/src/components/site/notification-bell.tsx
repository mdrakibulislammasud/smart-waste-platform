"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { Bell } from "lucide-react";
import { getApiBearerToken } from "@/lib/api-token";

const API = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api").replace(/\/+$/, "");

export function NotificationBell() {
  const [count, setCount] = useState(0);
  const requestInFlight = useRef(false);
  const mounted = useRef(false);

  const refresh = useCallback(async () => {
    if (requestInFlight.current || document.visibilityState === "hidden") return;
    requestInFlight.current = true;
    try {
      const token = await getApiBearerToken();
      const response = await fetch(`${API}/notifications?limit=1`, {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      });
      if (!response.ok) return;
      const data = await response.json();
      if (mounted.current) setCount(Number(data.unreadCount) || 0);
    } catch {
      // Keep the last known badge count if the API is temporarily unavailable.
    } finally {
      requestInFlight.current = false;
    }
  }, []);

  useEffect(() => {
    mounted.current = true;
    void refresh();

    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") void refresh();
    }, 60_000);
    const onFocus = () => void refresh();
    const onVisibilityChange = () => {
      if (document.visibilityState === "visible") void refresh();
    };
    const onUpdated = () => void refresh();

    window.addEventListener("focus", onFocus);
    document.addEventListener("visibilitychange", onVisibilityChange);
    window.addEventListener("ecocycle:notifications-updated", onUpdated);

    return () => {
      mounted.current = false;
      window.clearInterval(timer);
      window.removeEventListener("focus", onFocus);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.removeEventListener("ecocycle:notifications-updated", onUpdated);
    };
  }, [refresh]);

  return (
    <Link
      href="/notifications"
      aria-label={`Notifications${count ? `, ${count} unread` : ""}`}
      className="relative grid size-10 shrink-0 place-items-center rounded-full border border-emerald-100 bg-white text-slate-700 transition hover:bg-emerald-50 hover:text-emerald-800 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-500/20"
    >
      <Bell size={18} aria-hidden="true" />
      {count > 0 && (
        <span className="absolute -right-1 -top-1 grid min-h-5 min-w-5 place-items-center rounded-full bg-rose-600 px-1 text-[10px] font-bold text-white">
          {count > 99 ? "99+" : count}
        </span>
      )}
    </Link>
  );
}
