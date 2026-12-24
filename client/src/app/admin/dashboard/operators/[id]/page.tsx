"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { getApiBearerToken } from "@/lib/api-token";

const API = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api").replace(/\/+$/, "");
type OperatorDetails = {
  operator: { id: string; name: string; email: string; phone: string; isActive: boolean; createdAt: string | null };
  statistics: { totalRequests: number; totalActualKg: number; totalRecycledKg: number; totalPaidAmount: number; byStatus: Record<string, number> };
  requests: Array<{ _id: string; requestNumber: string; status: string; paymentStatus: string; pickupAddress: string; createdAt: string; fees?: { finalCollectionFee?: number | null }; area?: { name?: string; cityOrDistrict?: string } | null; items?: Array<{ actualWeight?: number | null }> }>;
};

export default function AdminOperatorDetailsPage() {
  const params = useParams<{ id: string }>();
  const [data, setData] = useState<OperatorDetails | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const load = useCallback(async () => {
    try {
      setLoading(true); setError("");
      const token = await getApiBearerToken();
      const response = await fetch(`${API}/admin/operators/${encodeURIComponent(params.id)}/details`, { headers: { Authorization: `Bearer ${token}` }, cache: "no-store" });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.message ?? "Could not load operator details.");
      setData(payload);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not load operator details.");
    } finally { setLoading(false); }
  }, [params.id]);
  useEffect(() => { void load(); }, [load]);
  const money = (amount: number) => new Intl.NumberFormat("en-BD", { style: "currency", currency: "BDT", maximumFractionDigits: 2 }).format(amount);
  const stats = data?.statistics;
  return <main className="mx-auto max-w-7xl px-4 py-8">
    <Link href="/admin/operators" className="text-sm font-semibold text-emerald-700 hover:underline">← Back to Operators</Link>
    <div className="mt-5 flex flex-wrap items-start justify-between gap-3"><div><p className="text-xs font-bold tracking-widest text-emerald-700">ADMIN · OPERATOR PROFILE</p><h1 className="mt-2 text-3xl font-bold text-slate-900">{data?.operator.name ?? "Operator details"}</h1><p className="mt-2 text-sm text-slate-500">{data?.operator.email ?? ""} {data?.operator.phone ? `· ${data.operator.phone}` : ""}</p></div>{data && <span className={`rounded-full px-3 py-1 text-sm font-semibold ${data.operator.isActive ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"}`}>{data.operator.isActive ? "Active" : "Inactive"}</span>}</div>
    {error && <p role="alert" className="mt-5 rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
    {loading ? <p className="mt-8 text-sm text-slate-500">Loading operator data…</p> : data && <>
      <section className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {[["Assigned requests", stats!.totalRequests], ["Actual collected", `${stats!.totalActualKg} kg`], ["Recycled waste", `${stats!.totalRecycledKg} kg`], ["Paid collection value", money(stats!.totalPaidAmount)], ["Completed", stats!.byStatus.COMPLETED ?? 0]].map(([label, value]) => <article key={String(label)} className="rounded-2xl border bg-white p-5"><p className="text-sm text-slate-500">{label}</p><p className="mt-2 text-2xl font-bold text-slate-900">{value}</p></article>)}
      </section>
      <section className="mt-7 rounded-2xl border bg-white p-5"><h2 className="text-lg font-bold">Request status breakdown</h2><div className="mt-4 flex flex-wrap gap-2">{Object.entries(stats!.byStatus).length ? Object.entries(stats!.byStatus).map(([status, count]) => <span key={status} className="rounded-lg bg-slate-100 px-3 py-2 text-sm">{status.replaceAll("_", " ")}: <strong>{count}</strong></span>) : <p className="text-sm text-slate-500">No assigned requests yet.</p>}</div></section>
      <section className="mt-7 overflow-hidden rounded-2xl border bg-white"><div className="border-b p-5"><h2 className="text-lg font-bold">Assigned collection requests</h2><p className="mt-1 text-sm text-slate-500">Latest 100 requests assigned to this operator.</p></div><div className="overflow-x-auto"><table className="stack-table w-full min-w-[760px] text-left text-sm"><thead className="bg-slate-50 text-xs uppercase text-slate-500"><tr><th className="px-4 py-3">Request</th><th className="px-4 py-3">Area</th><th className="px-4 py-3">Pickup address</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Payment</th><th className="px-4 py-3">Actual kg</th><th className="px-4 py-3">Date</th></tr></thead><tbody className="divide-y">{data.requests.map((request) => <tr key={request._id}><td data-label="Request" className="px-4 py-3 font-mono font-semibold">{request.requestNumber}</td><td data-label="Area" className="px-4 py-3">{request.area?.name ?? "—"}</td><td data-label="Pickup address" className="max-w-xs truncate px-4 py-3">{request.pickupAddress}</td><td data-label="Status" className="px-4 py-3">{request.status.replaceAll("_", " ")}</td><td data-label="Payment" className="px-4 py-3">{request.paymentStatus}</td><td data-label="Actual kg" className="px-4 py-3">{(request.items ?? []).reduce((sum, item) => sum + (item.actualWeight ?? 0), 0).toFixed(2)}</td><td data-label="Date" className="px-4 py-3">{new Date(request.createdAt).toLocaleDateString("en-BD")}</td></tr>)}{!data.requests.length && <tr><td colSpan={7} className="px-4 py-10 text-center text-slate-500">No assigned requests found.</td></tr>}</tbody></table></div></section>
    </>}
  </main>;
}
