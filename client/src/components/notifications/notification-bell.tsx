"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { Bell, CheckCheck, Loader2 } from "lucide-react";
import { getApiBearerToken } from "@/lib/api-token";
import { authClient } from "@/lib/auth-client";
import { notificationHref } from "@/lib/notification-href";

const API = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api").replace(/\/+$/, "");
type NotificationItem = { _id: string; title: string; message: string; type: string; isRead: boolean; createdAt: string; collectionRequest?: string | null };

export function NotificationBell() {
  const router = useRouter();
  const { data: session } = authClient.useSession();
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [unread, setUnread] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const rootRef = useRef<HTMLDivElement>(null);

  const load = useCallback(async (quiet = false) => {
    if (!quiet) setLoading(true);
    try {
      const token = await getApiBearerToken();
      const response = await fetch(`${API}/notifications?limit=6`, { headers: { Authorization: `Bearer ${token}` }, cache: "no-store" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message ?? "Could not load notifications.");
      setItems(data.items ?? []); setUnread(data.unreadCount ?? 0); setError("");
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Could not load notifications."); }
    finally { if (!quiet) setLoading(false); }
  }, []);

  useEffect(() => { void load(true); const timer = window.setInterval(() => void load(true), 60000); return () => window.clearInterval(timer); }, [load]);
  useEffect(() => { const close = (event: MouseEvent) => { if (!rootRef.current?.contains(event.target as Node)) setOpen(false); }; document.addEventListener("mousedown", close); return () => document.removeEventListener("mousedown", close); }, []);

  async function markRead(id: string) {
    try { const token = await getApiBearerToken(); const response = await fetch(`${API}/notifications/${id}/read`, { method: "PATCH", headers: { Authorization: `Bearer ${token}` } }); if (!response.ok) throw new Error("Could not update notification."); setItems((current) => current.map((item) => item._id === id ? { ...item, isRead: true } : item)); setUnread((count) => Math.max(0, count - (items.find((item) => item._id === id)?.isRead ? 0 : 1))); }
    catch (cause) { setError(cause instanceof Error ? cause.message : "Could not update notification."); }
  }

  return <div className="relative" ref={rootRef}>
    <button type="button" onClick={() => { const next = !open; setOpen(next); if (next) void load(); }} aria-label={`Notifications${unread ? `, ${unread} unread` : ""}`} aria-expanded={open} className="relative grid size-10 place-items-center rounded-xl border border-slate-200 bg-white text-slate-700 transition hover:border-emerald-300 hover:bg-emerald-50">
      <Bell size={19}/>{unread > 0 && <span className="absolute -right-1 -top-1 grid min-h-5 min-w-5 place-items-center rounded-full bg-rose-600 px-1 text-[10px] font-extrabold text-white">{unread > 99 ? "99+" : unread}</span>}
    </button>
    {open && <div className="absolute right-0 top-12 z-[70] w-[min(22rem,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl shadow-slate-900/15">
      <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3"><div><p className="font-extrabold text-slate-900">Notifications</p><p className="text-xs text-slate-500">{unread} unread</p></div><Link href="/notifications" onClick={() => setOpen(false)} className="text-xs font-bold text-emerald-700 hover:text-emerald-900">View all</Link></div>
      {error && <p className="px-4 py-3 text-xs text-rose-600">{error}</p>}
      {loading ? <div className="flex items-center justify-center gap-2 p-8 text-sm text-slate-500"><Loader2 className="animate-spin" size={17}/> Loading…</div> : items.length ? <div className="max-h-96 overflow-y-auto">{items.map((item) => <button key={item._id} type="button" onClick={() => { if (!item.isRead) void markRead(item._id); setOpen(false); router.push(notificationHref(item, session?.user.role)); }} className={`block w-full border-b border-slate-50 px-4 py-3 text-left transition hover:bg-emerald-50/60 ${!item.isRead ? "bg-emerald-50/40" : "bg-white"}`}><span className="flex items-start gap-2"><span className={`mt-1.5 size-2 shrink-0 rounded-full ${item.isRead ? "bg-slate-200" : "bg-emerald-600"}`}/><span className="min-w-0 flex-1"><span className="block text-sm font-bold text-slate-900">{item.title}</span><span className="mt-1 block text-xs leading-5 text-slate-600">{item.message}</span><span className="mt-1 block text-[10px] text-slate-400">{new Date(item.createdAt).toLocaleString()}</span></span></span></button>)}</div> : <div className="p-8 text-center"><Bell className="mx-auto text-slate-300" size={25}/><p className="mt-2 text-sm font-semibold text-slate-700">You’re all caught up</p><p className="mt-1 text-xs text-slate-500">New updates will appear here.</p></div>}
      <Link href="/notifications" onClick={() => setOpen(false)} className="flex items-center justify-center gap-2 px-4 py-3 text-xs font-bold text-emerald-700 hover:bg-emerald-50"><CheckCheck size={15}/> Open notification center</Link>
    </div>}
  </div>;
}
