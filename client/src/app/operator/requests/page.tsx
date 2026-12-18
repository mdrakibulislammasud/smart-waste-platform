"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { getApiBearerToken } from "@/lib/api-token";

const API = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api").replace(/\/$/, "");
const STATUSES = ["REQUESTED", "APPROVED", "REJECTED", "SCHEDULED", "COLLECTED", "AWAITING_PAYMENT", "PAID", "COMPLETED", "CANCELLED"];
type Item = { _id: string; requestNumber: string; customerName: string; pickupAddress: string; status: string; createdAt: string; items: Array<{ categorySnapshotName: string; estimatedWeight: number; actualWeight?: number | null }>; area?: { name: string; cityOrDistrict: string } | null; schedule: { preferredDate: string; preferredTimeSlot: string } };
type Page = { page: number; limit: number; total: number; totalPages: number };

export default function OperatorRequestsPage() {
  const [items, setItems] = useState<Item[]>([]);
  const [pagination, setPagination] = useState<Page>({ page: 1, limit: 10, total: 0, totalPages: 0 });
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [sort, setSort] = useState("newest");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async (page = 1) => {
    setLoading(true); setError("");
    try {
      const token = await getApiBearerToken();
      const params = new URLSearchParams({ search, status, sort, page: String(page), limit: "10" });
      const response = await fetch(`${API}/operator/requests?${params}`, { headers: { Authorization: `Bearer ${token}` }, cache: "no-store" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message ?? "Could not load assigned requests.");
      setItems(data.items ?? []); setPagination(data.pagination ?? { page, limit: 10, total: 0, totalPages: 0 });
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Could not load assigned requests."); }
    finally { setLoading(false); }
  }, [search, status, sort]);

  useEffect(() => { void load(1); }, [load]);

  return <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
    <div className="flex flex-wrap items-end justify-between gap-4"><div><p className="text-xs font-bold uppercase tracking-[.2em] text-emerald-700">Operator workspace</p><h1 className="mt-2 text-3xl font-bold text-slate-950">My assigned requests</h1><p className="mt-2 text-sm text-slate-500">Only collection requests assigned to your account are shown here.</p></div><span className="rounded-full bg-emerald-50 px-3 py-1.5 text-sm font-bold text-emerald-800">{pagination.total} requests</span></div>
    <div className="mt-6 grid gap-3 sm:grid-cols-[1fr_220px_180px]"><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search request number or customer…" className="rounded-xl border bg-white px-4 py-3 text-sm"/><select value={status} onChange={e => setStatus(e.target.value)} className="rounded-xl border bg-white px-4 py-3 text-sm"><option value="all">All statuses</option>{STATUSES.map(value => <option key={value} value={value}>{value.replaceAll("_", " ")}</option>)}</select><select value={sort} onChange={e => setSort(e.target.value)} className="rounded-xl border bg-white px-4 py-3 text-sm"><option value="newest">Newest first</option><option value="oldest">Oldest first</option></select></div>
    {error && <p role="alert" className="mt-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</p>}
    {loading ? <div className="mt-6 rounded-2xl border bg-white p-10 text-center text-sm text-slate-500">Loading assigned requests…</div> : <div className="mt-5 space-y-3">{items.map(item => <article key={item._id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><div className="flex flex-wrap items-start justify-between gap-3"><div><p className="font-mono text-sm font-bold text-slate-900">{item.requestNumber}</p><p className="mt-1 text-sm font-semibold text-slate-800">{item.customerName}</p><p className="mt-1 text-sm text-slate-500">{item.pickupAddress}</p><p className="mt-1 text-xs text-slate-500">{item.area?.name ?? item.area?.cityOrDistrict ?? "Service area"} · Preferred: {new Date(item.schedule.preferredDate).toLocaleDateString("en-BD")} · {item.schedule.preferredTimeSlot}</p></div><span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold">{item.status.replaceAll("_", " ")}</span></div><div className="mt-3 flex flex-wrap gap-2">{item.items.map((w, i) => <span key={`${w.categorySnapshotName}-${i}`} className="rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-900">{w.categorySnapshotName}: {w.actualWeight ?? w.estimatedWeight} kg</span>)}</div><div className="mt-4"><Link href={`/operator/requests/${item._id}`} className="inline-flex rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-bold text-white hover:bg-emerald-800">Manage request →</Link></div></article>)}{!items.length && <div className="rounded-2xl border bg-white p-12 text-center text-sm text-slate-500">No assigned requests match these filters.</div>}</div>}
    {!loading && pagination.totalPages > 1 && <div className="mt-5 flex items-center justify-between rounded-xl border bg-white p-3"><span className="text-sm text-slate-500">Page {pagination.page} of {pagination.totalPages}</span><div className="flex gap-2"><button disabled={pagination.page <= 1} onClick={() => void load(pagination.page - 1)} className="rounded-lg border px-3 py-2 text-sm disabled:opacity-40">Previous</button><button disabled={pagination.page >= pagination.totalPages} onClick={() => void load(pagination.page + 1)} className="rounded-lg border px-3 py-2 text-sm disabled:opacity-40">Next</button></div></div>}
  </main>;
}
