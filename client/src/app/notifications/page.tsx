"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Bell, CheckCheck, Circle, RefreshCw } from "lucide-react";
import Link from "next/link";
import { authClient } from "@/lib/auth-client";
import { ROLE_HOME, isUserRole } from "@/lib/role-routing";
import { getApiBearerToken } from "@/lib/api-token";

type NotificationItem = { _id: string; title: string; message: string; type: string; isRead: boolean; createdAt: string; collectionRequest?: string | null };
const API = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api").replace(/\/+$/, "");

export default function NotificationsPage() {
  const router = useRouter();
  const { data: session } = authClient.useSession();
  const roleValue: unknown = session?.user.role;
  const dashboardHref = ROLE_HOME[isUserRole(roleValue) ? roleValue : "customer"];
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const notificationHref = (item: NotificationItem) => {
    const requestId = typeof item.collectionRequest === "string"
      ? item.collectionRequest
      : item.collectionRequest && typeof item.collectionRequest === "object"
        ? (item.collectionRequest as { _id?: string })._id
        : undefined;
    if (!requestId) return roleValue === "operator" ? "/operator/requests" : dashboardHref;

    const role = isUserRole(roleValue) ? roleValue : "customer";
    if (role === "admin") return `/admin/requests/${requestId}`;
    if (role === "operator") {
      // Assignment notifications should land on the schedule action, not just the read-only summary.
      if (item.type === "PAYMENT_COMPLETED") return `/operator/recycling`;
      return ["REQUEST_APPROVED", "OPERATOR_ASSIGNED"].includes(item.type) ? `/operator/requests/${requestId}` : `/operator/requests/${requestId}`;
    }
    // Payment-ready notifications take the Customer straight to the payment panel.
    return item.type === "GENERAL" && /final fee|payment/i.test(item.message)
      ? `/dashboard/requests/${requestId}`
      : `/dashboard/requests/${requestId}`;
  };

  async function openNotification(item: NotificationItem) {
    if (!item.isRead) await markRead(item._id);
    router.push(notificationHref(item));
  }

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const token = await getApiBearerToken();
      const response = await fetch(`${API}/notifications?limit=50`, { headers: { Authorization: `Bearer ${token}` }, cache: "no-store" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message ?? "Could not load notifications.");
      const loadedItems: NotificationItem[] = Array.isArray(data.items) ? data.items : [];
      const unread = Number(data.unreadCount) || 0;
      setItems(loadedItems);
      setUnreadCount(unread);
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Could not load notifications."); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { void load(); }, [load]);
  async function markRead(id: string) {
    setBusy(true);
    try {
      const token = await getApiBearerToken();
      const response = await fetch(`${API}/notifications/${id}/read`, { method: "PATCH", headers: { Authorization: `Bearer ${token}` } });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message ?? "Could not update notification.");
      setItems(current => current.map(item => item._id === id ? { ...item, isRead: true } : item));
      setUnreadCount(current => Math.max(0, current - 1));
      window.dispatchEvent(new Event("ecocycle:notifications-updated"));
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Could not update notification."); }
    finally { setBusy(false); }
  }
  async function markAllRead() {
    setBusy(true);
    try {
      const token = await getApiBearerToken();
      const response = await fetch(`${API}/notifications/read-all`, { method: "PATCH", headers: { Authorization: `Bearer ${token}` } });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message ?? "Could not update notifications.");
      setItems(current => current.map(item => ({ ...item, isRead: true })));
      setUnreadCount(0);
      window.dispatchEvent(new Event("ecocycle:notifications-updated"));
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Could not update notifications."); }
    finally { setBusy(false); }
  }
  return <main className="mx-auto min-h-[65vh] max-w-4xl px-4 py-8 sm:px-6 sm:py-12">
    <Link href={dashboardHref} className="mb-6 inline-flex min-h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 transition hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-800"><ArrowLeft size={16}/> Back to dashboard</Link>
    <div className="flex flex-wrap items-end justify-between gap-4"><div><p className="text-xs font-bold uppercase tracking-[.2em] text-emerald-700">Your updates</p><h1 className="mt-2 text-3xl font-extrabold text-slate-950">Notifications</h1><p className="mt-2 text-sm text-slate-500">Updates for your EcoCollect account and collection activity.</p></div><div className="flex items-center gap-2"><span className="rounded-full bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-800">{unreadCount} unread</span><button onClick={() => void load()} className="grid size-10 place-items-center rounded-xl border bg-white" aria-label="Refresh notifications"><RefreshCw size={16}/></button></div></div>
    {error && <p role="alert" className="mt-5 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">{error}</p>}
    <section className="mt-7 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"><div className="flex items-center justify-between gap-3 border-b p-4 sm:p-5"><div className="flex items-center gap-2 font-bold text-slate-900"><Bell size={18} className="text-emerald-700"/> Recent activity</div><button disabled={busy || unreadCount === 0} onClick={() => void markAllRead()} className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 disabled:opacity-40"><CheckCheck size={15}/> Mark all read</button></div>
      {loading ? <div className="space-y-3 p-4 sm:p-5">{[0,1,2,3].map(n=><div key={n} className="animate-pulse rounded-xl border p-4"><div className="h-4 w-1/3 rounded bg-slate-200"/><div className="mt-3 h-3 w-full rounded bg-slate-100"/><div className="mt-2 h-3 w-1/2 rounded bg-slate-100"/></div>)}</div> : items.length ? <div className="divide-y">{items.map(item=><article key={item._id} role="link" tabIndex={0} onClick={() => void openNotification(item)} onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); void openNotification(item); } }} aria-label={`Open notification: ${item.title}`} className={`flex cursor-pointer gap-3 p-4 transition hover:bg-emerald-50 sm:p-5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-emerald-500 ${item.isRead ? "bg-white" : "bg-emerald-50/50"}`}><span className={`mt-1 grid size-9 shrink-0 place-items-center rounded-xl ${item.isRead ? "bg-slate-100 text-slate-500" : "bg-emerald-100 text-emerald-800"}`}><Bell size={16}/></span><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><h2 className="text-sm font-bold text-slate-900">{item.title}</h2>{!item.isRead && <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-emerald-800">New</span>}</div><p className="mt-1 break-words text-sm leading-6 text-slate-600">{item.message}</p><p className="mt-2 text-xs text-slate-400">{new Date(item.createdAt).toLocaleString()}</p></div>{!item.isRead && <button disabled={busy} onClick={(event) => { event.stopPropagation(); void markRead(item._id); }} aria-label={`Mark ${item.title} as read`} className="self-start rounded-lg p-2 text-emerald-700 hover:bg-emerald-100 disabled:opacity-40"><Circle size={16}/></button>}</article>)}</div> : <div className="px-6 py-16 text-center"><Bell size={28} className="mx-auto text-slate-300"/><h2 className="mt-3 font-bold text-slate-800">You’re all caught up</h2><p className="mt-1 text-sm text-slate-500">New collection and account updates will appear here.</p></div>}
    </section>
  </main>;
}
