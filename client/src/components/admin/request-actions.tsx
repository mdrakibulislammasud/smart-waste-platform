"use client";
import { useEffect, useState } from "react";
import { getApiBearerToken } from "@/lib/api-token";

const API = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api").replace(/\/+$/, "");
type Operator = { id: string; name: string; email: string };
type Action = "approve" | "reassign" | "reject" | "cancel";

export function AdminRequestActions({ requestId, status, onDone }: { requestId: string; status: string; onDone: () => void }) {
  const [operators, setOperators] = useState<Operator[]>([]);
  const [operatorId, setOperatorId] = useState("");
  const [closing, setClosing] = useState<"reject" | "cancel" | null>(null);
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const open = ["REQUESTED", "APPROVED", "SCHEDULED"].includes(status);

  useEffect(() => {
    if (!open) return;
    let active = true;
    (async () => {
      try {
        const token = await getApiBearerToken();
        const response = await fetch(`${API}/admin/operator-options`, { headers: { Authorization: `Bearer ${token}` }, cache: "no-store" });
        const data = await response.json();
        if (!response.ok) throw new Error(data.message ?? "Could not load operators.");
        if (active) setOperators(data.operators ?? []);
      } catch (cause) { if (active) setError(cause instanceof Error ? cause.message : "Could not load operators."); }
    })();
    return () => { active = false; };
  }, [open]);

  async function run(action: Action) {
    setError(""); setMessage("");
    const assigning = action === "approve" || action === "reassign";
    if (assigning && !operatorId) return setError("Select an operator first.");
    if (!assigning && reason.trim().length < 3) return setError("Enter a reason (at least 3 characters).");
    setBusy(true);
    try {
      const token = await getApiBearerToken();
      const response = await fetch(`${API}/admin/requests/${requestId}/${action}`, {
        method: action === "approve" ? "POST" : "PATCH",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify(assigning ? { operatorId } : { reason: reason.trim() }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message ?? "Action failed.");
      setMessage(data.message ?? "Request updated.");
      setClosing(null); setReason("");
      onDone();
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Action failed."); }
    finally { setBusy(false); }
  }

  return <section id="admin-actions" className="mt-5 rounded-2xl border border-emerald-200 bg-white p-5">
    <h2 className="font-bold">Manage request</h2>
    {message && <p role="status" className="mt-3 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800">{message}</p>}
    {error && <p role="alert" className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
    {!open ? <p className="mt-3 text-sm text-slate-500">No admin action is available once a request is {status.replaceAll("_", " ").toLowerCase()}.</p> : <>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <select value={operatorId} onChange={(e) => setOperatorId(e.target.value)} aria-label="Choose operator" className="w-full min-w-0 rounded-lg border px-3 py-2 text-sm sm:w-72">
          <option value="">Choose operator</option>
          {operators.map((o) => <option key={o.id} value={o.id}>{o.name} · {o.email}</option>)}
        </select>
        {status === "REQUESTED"
          ? <button type="button" disabled={busy} onClick={() => void run("approve")} className="rounded-lg bg-emerald-700 px-4 py-2 text-sm font-bold text-white disabled:opacity-50">Accept &amp; assign</button>
          : <button type="button" disabled={busy} onClick={() => void run("reassign")} className="rounded-lg border border-emerald-200 px-4 py-2 text-sm font-bold text-emerald-800 disabled:opacity-50">Reassign operator</button>}
        <button type="button" disabled={busy} onClick={() => setClosing("reject")} className="rounded-lg border border-red-200 px-4 py-2 text-sm font-bold text-red-700">Reject</button>
        <button type="button" disabled={busy} onClick={() => setClosing("cancel")} className="rounded-lg border border-red-200 px-4 py-2 text-sm font-bold text-red-700">Cancel request</button>
      </div>
      {closing && <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-4">
        <label className="block text-sm font-semibold">Reason to {closing} this request
          <textarea value={reason} onChange={(e) => setReason(e.target.value)} maxLength={1000} rows={3} className="mt-2 block w-full rounded-lg border bg-white p-2 text-sm font-normal" />
        </label>
        <div className="mt-3 flex gap-2">
          <button type="button" disabled={busy} onClick={() => void run(closing)} className="rounded-lg bg-red-700 px-4 py-2 text-sm font-bold text-white disabled:opacity-50">Confirm {closing}</button>
          <button type="button" disabled={busy} onClick={() => { setClosing(null); setReason(""); }} className="rounded-lg border bg-white px-4 py-2 text-sm font-bold">Keep request</button>
        </div>
      </div>}
    </>}
  </section>;
}
