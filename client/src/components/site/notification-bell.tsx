"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { Bell } from "lucide-react";
import { getApiBearerToken } from "@/lib/api-token";

const API = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api").replace(/\/$/, "");
export function NotificationBell() {
  const [count, setCount] = useState(0);
  const refresh = useCallback(async () => {
    try {
      const token = await getApiBearerToken();
      const response = await fetch(`${API}/notifications?limit=1`, { headers: { Authorization: `Bearer ${token}` }, cache: "no-store" });
      if (!response.ok) return;
      const data = await response.json();
      setCount(Number(data.unreadCount) || 0);
    } catch { /* The notification page displays a recoverable error if the API is unavailable. */ }
  }, []);
  useEffect(() => {
    void refresh();
    const timer = window.setInterval(() => void refresh(), 60_000);
    const onFocus = () => void refresh();
    const onUpdated = () => void refresh();
    window.addEventListener("focus", onFocus);
    window.addEventListener("ecocycle:notifications-updated", onUpdated);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("focus", onFocus);
      window.removeEventListener("ecocycle:notifications-updated", onUpdated);
    };
  }, [refresh]);
  return <Link href="/notifications" aria-label={`Notifications${count ? `, ${count} unread` : ""}`} className="relative grid size-10 shrink-0 place-items-center rounded-full border border-emerald-100 text-slate-700 transition hover:bg-emerald-50 hover:text-emerald-800">
    <Bell size={18}/>{count > 0 && <span className="absolute -right-1 -top-1 grid min-h-5 min-w-5 place-items-center rounded-full bg-rose-600 px-1 text-[10px] font-bold text-white">{count > 99 ? "99+" : count}</span>}
  </Link>;
}
