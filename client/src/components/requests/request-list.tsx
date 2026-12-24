"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { ArrowDownUp, CalendarDays, ChevronRight, CreditCard, Loader2, Search, XCircle } from "lucide-react";
import { getApiBearerToken } from "@/lib/api-token";

const API = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api").replace(/\/+$/, "");
type RequestItem = { _id: string; requestNumber: string; status: string; paymentStatus: string; createdAt: string; fees: { estimatedCollectionFee: number; finalCollectionFee?: number | null }; schedule: { preferredDate: string; preferredTimeSlot: string }; area?: { name: string; cityOrDistrict: string } };
const statuses = ["all", "REQUESTED", "APPROVED", "REJECTED", "SCHEDULED", "COLLECTED", "AWAITING_PAYMENT", "PAID", "COMPLETED", "CANCELLED"];
const cancellable = ["REQUESTED", "APPROVED", "SCHEDULED"];
const statusClass: Record<string, string> = { REQUESTED: "bg-blue-50 text-blue-700", APPROVED: "bg-emerald-50 text-emerald-700", REJECTED: "bg-red-50 text-red-700", SCHEDULED: "bg-violet-50 text-violet-700", COLLECTED: "bg-cyan-50 text-cyan-700", AWAITING_PAYMENT: "bg-amber-50 text-amber-800", PAID: "bg-green-100 text-green-800", COMPLETED: "bg-green-100 text-green-800", CANCELLED: "bg-slate-100 text-slate-600" };
const label = (value: string) => value.replaceAll("_", " ").toLowerCase().replace(/\b\w/g, (letter) => letter.toUpperCase());
const money = (value: number) => new Intl.NumberFormat("en-BD", { style: "currency", currency: "BDT", maximumFractionDigits: 2 }).format(value);

export function RequestList() {
  const [items, setItems] = useState<RequestItem[]>([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [payingId, setPayingId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true); setError("");
    try {
      const token = await getApiBearerToken();
      const params = new URLSearchParams({ search, status, sort });
      const response = await fetch(`${API}/requests?${params}`, { headers: { Authorization: `Bearer ${token}` }, cache: "no-store" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message ?? "Could not load your requests.");
      setItems(data.items ?? []);
    } catch (e) { setError(e instanceof Error ? e.message : "Could not load requests."); }
    finally { setLoading(false); }
  }, [search, status, sort]);

  useEffect(() => {
    const initial = window.setTimeout(() => { void load(); }, 250);
    // Refresh request statuses while this page is open so newly calculated fees
    // and their Pay now actions appear without a manual browser reload.
    const poll = window.setInterval(async () => {
      try {
        const token = await getApiBearerToken();
        const params = new URLSearchParams({ search, status, sort });
        const response = await fetch(`${API}/requests?${params}`, { headers: { Authorization: `Bearer ${token}` }, cache: "no-store" });
        const data = await response.json();
        if (response.ok) setItems(data.items ?? []);
      } catch { /* Preserve the last successfully loaded list. */ }
    }, 10000);
    return () => { window.clearTimeout(initial); window.clearInterval(poll); };
  }, [load, search, status, sort]);

  async function startPayment(item: RequestItem) {
    setPayingId(item._id); setError(""); setNotice("");
    try {
      const token = await getApiBearerToken();
      const response = await fetch(`${API}/payments/checkout/${item._id}`, { method: "POST", headers: { Authorization: `Bearer ${token}` } });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message ?? "Could not start checkout.");
      if (!data.checkoutUrl) throw new Error("The payment gateway did not return a checkout URL.");
      window.location.assign(data.checkoutUrl);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not start payment.");
      setPayingId(null);
    }
  }

  async function cancelRequest(item: RequestItem) {
    const confirmed = window.confirm(`Cancel pickup request ${item.requestNumber}? This action cannot be undone.`);
    if (!confirmed) return;
    setCancellingId(item._id); setError(""); setNotice("");
    try {
      const token = await getApiBearerToken();
      const response = await fetch(`${API}/requests/${item._id}/cancel`, { method: "PATCH", headers: { Authorization: `Bearer ${token}` } });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message ?? "Could not cancel this request.");
      setItems((current) => current.map((request) => request._id === item._id ? { ...request, status: data.item?.status ?? "CANCELLED" } : request));
      setNotice(data.message ?? `Request ${item.requestNumber} has been cancelled.`);
    } catch (e) { setError(e instanceof Error ? e.message : "Could not cancel this request."); }
    finally { setCancellingId(null); }
  }

  const pages = Math.max(1, Math.ceil(items.length / 10));
  const current = Math.min(page, pages);
  const visible = items.slice((current - 1) * 10, current * 10);

  return <div className="mx-auto max-w-6xl">
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4"><div><p className="text-sm font-semibold text-emerald-700">YOUR ACTIVITY</p><h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">My collection requests</h1><p className="mt-2 text-slate-600">Track every pickup request and see what happens next.</p></div><Link href="/dashboard/request-pickup" className="rounded-xl bg-emerald-700 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-800">+ New pickup request</Link></div>
    <div className="mb-5 grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 md:grid-cols-[1fr_220px_190px]"><label className="relative block"><Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" /><input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="Search request number…" className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-emerald-600" /></label><select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-emerald-600">{statuses.map((value) => <option key={value} value={value}>{value === "all" ? "All statuses" : label(value)}</option>)}</select><button type="button" onClick={() => setSort((value) => value === "newest" ? "oldest" : "newest")} className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"><ArrowDownUp size={16} /> {sort === "newest" ? "Newest first" : "Oldest first"}</button></div>
    {error && <div role="alert" className="mb-4 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</div>}
    {notice && <div role="status" className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">{notice}</div>}
    {loading ? <div className="rounded-2xl border bg-white p-12 text-center text-slate-500"><Loader2 className="mx-auto mb-2 animate-spin" />Loading requests…</div> : items.length === 0 ? <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center"><div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-700"><CalendarDays /></div><h2 className="mt-4 text-lg font-bold text-slate-900">No requests found</h2><p className="mt-1 text-sm text-slate-500">Try another search or submit your first pickup request.</p><Link href="/dashboard/request-pickup" className="mt-5 inline-flex rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white">Request a pickup</Link></div> : <div className="space-y-3">{visible.map((item) => <article key={item._id} className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-emerald-300 hover:shadow-sm"><Link href={`/dashboard/requests/${item._id}`} className="group min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><p className="font-mono text-sm font-bold text-slate-900">{item.requestNumber}</p><span className={`rounded-full px-2.5 py-1 text-xs font-bold ${statusClass[item.status] ?? "bg-slate-100 text-slate-700"}`}>{label(item.status)}</span></div><p className="mt-2 text-sm text-slate-600">{item.area ? `${item.area.name}, ${item.area.cityOrDistrict}` : "Pickup area"} · {new Date(item.schedule.preferredDate).toLocaleDateString("en-BD", { dateStyle: "medium" })}</p><p className="mt-1 text-xs text-slate-400">Submitted {new Date(item.createdAt).toLocaleDateString("en-BD", { dateStyle: "medium" })} · Payment {label(item.paymentStatus)}</p><span className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">View details <ChevronRight size={14} className="transition group-hover:translate-x-1" /></span></Link><div className="flex w-full flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3 sm:w-auto sm:justify-end sm:border-0 sm:pt-0"><div className="sm:text-right"><p className="text-xs text-slate-500">{item.status === "AWAITING_PAYMENT" && item.fees.finalCollectionFee != null ? "Final fee due" : "Estimated fee"}</p><p className="font-bold text-slate-900">{money(item.status === "AWAITING_PAYMENT" && item.fees.finalCollectionFee != null ? item.fees.finalCollectionFee : item.fees.estimatedCollectionFee)}</p></div>{item.status === "AWAITING_PAYMENT" && ["UNPAID", "FAILED"].includes(item.paymentStatus) && Number(item.fees.finalCollectionFee ?? 0) >= 10 && Number(item.fees.finalCollectionFee ?? 0) <= 500000 && <button type="button" onClick={() => void startPayment(item)} disabled={payingId === item._id} className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-emerald-800 disabled:opacity-60">{payingId === item._id ? <Loader2 size={15} className="animate-spin" /> : <CreditCard size={15} />}{payingId === item._id ? "Preparing…" : `Pay ${money(item.fees.finalCollectionFee ?? 0)}`}</button>}{item.status === "AWAITING_PAYMENT" && item.paymentStatus === "PENDING" && <span className="rounded-xl bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-800">Payment processing</span>}{cancellable.includes(item.status) && <button type="button" onClick={() => void cancelRequest(item)} disabled={cancellingId === item._id} className="inline-flex items-center justify-center gap-2 rounded-xl border border-red-200 bg-white px-3 py-2.5 text-sm font-semibold text-red-700 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60">{cancellingId === item._id ? <Loader2 size={15} className="animate-spin" /> : <XCircle size={15} />}{cancellingId === item._id ? "Cancelling…" : "Cancel request"}</button>}</div></article>)}</div>}
    {!loading && pages > 1 && <div className="mt-4 flex items-center justify-center gap-3 text-sm"><button type="button" disabled={current === 1} onClick={() => setPage(current - 1)} className="rounded-lg border px-3 py-1.5 disabled:opacity-40">Previous</button><span>Page {current} of {pages}</span><button type="button" disabled={current === pages} onClick={() => setPage(current + 1)} className="rounded-lg border px-3 py-1.5 disabled:opacity-40">Next</button></div>}
  </div>;
}
