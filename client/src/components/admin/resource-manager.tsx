"use client";

import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import { getApiBearerToken } from "@/lib/api-token";
import Link from "next/link";
import Image from "next/image";
import { z } from "zod";

type ResourceKind = "categories" | "areas" | "operators";
type Row = { _id?: string; id?: string; name?: string; email?: string; phone?: string; description?: string; cityOrDistrict?: string; image?: string; pricePerKg?: number; acceptedExamples?: string[]; isActive?: boolean; createdAt?: string };
type PageData = { items: Row[]; pagination: { page: number; limit: number; total: number; totalPages: number } };
const API = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api").replace(/\/+$/, "");
const TITLES: Record<ResourceKind, string> = { categories: "Waste categories", areas: "Collection areas", operators: "Operators" };
const categoryFormSchema = z.object({ name: z.string().trim().min(2).max(100), description: z.string().trim().min(2).max(1000), pricePerKg: z.coerce.number().finite().min(0).max(1_000_000) });
const areaFormSchema = z.object({ name: z.string().trim().min(2).max(120), cityOrDistrict: z.string().trim().min(2).max(120), description: z.string().max(500) });
const operatorFormSchema = z.object({ name: z.string().trim().min(2).max(100), email: z.string().email(), phone: z.string().trim().min(7, "Enter the Operator phone number.").max(30).regex(/^[+0-9()\s-]+$/, "Enter a valid phone number."), temporaryPassword: z.string().min(12, "Temporary password must be at least 12 characters.").max(128) });

export function ResourceManager({ kind }: { kind: ResourceKind }) {
  const [data, setData] = useState<PageData>({ items: [], pagination: { page: 1, limit: 10, total: 0, totalPages: 0 } });
  const [search, setSearch] = useState(""); const [active, setActive] = useState("all"); const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true); const [error, setError] = useState(""); const [notice, setNotice] = useState("");
  const [editing, setEditing] = useState<Row | null>(null); const [showForm, setShowForm] = useState(false); const [saving, setSaving] = useState(false);
  const [confirmTarget, setConfirmTarget] = useState<Row | null>(null); const [tempPassword, setTempPassword] = useState("");
  const [name, setName] = useState(""); const [description, setDescription] = useState(""); const [city, setCity] = useState(""); const [price, setPrice] = useState("0"); const [examples, setExamples] = useState(""); const [phone, setPhone] = useState(""); const [email, setEmail] = useState(""); const [temporaryPasswordInput, setTemporaryPasswordInput] = useState(""); const [image, setImage] = useState<File | null>(null); const [isActive, setIsActive] = useState(true);

  const endpoint = useMemo(() => `${API}/admin/${kind}`, [kind]);
  const request = useCallback(async (url: string, init: RequestInit = {}) => {
    const token = await getApiBearerToken();
    const headers = new Headers(init.headers); headers.set("Authorization", `Bearer ${token}`);
    if (!(init.body instanceof FormData) && init.body !== undefined) headers.set("Content-Type", "application/json");
    const response = await fetch(url, { ...init, headers, cache: "no-store" });
    const body = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(body.message ?? `Request failed (${response.status})`);
    return body;
  }, []);
  const load = useCallback(async () => {
    setLoading(true); setError("");
    try { const params = new URLSearchParams({ page: String(page), limit: "10", search, active }); setData(await request(`${endpoint}?${params}`)); }
    catch (e) { setError(e instanceof Error ? e.message : "Could not load records."); }
    finally { setLoading(false); }
  }, [active, endpoint, page, request, search]);
  useEffect(() => { void load(); }, [load]);

  function resetForm(row: Row | null = null) {
    setEditing(row); setName(row?.name ?? ""); setDescription(row?.description ?? ""); setCity(row?.cityOrDistrict ?? ""); setPrice(String(row?.pricePerKg ?? 0)); setExamples(row?.acceptedExamples?.join(", ") ?? ""); setPhone(row?.phone ?? ""); setEmail(row?.email ?? ""); setTemporaryPasswordInput(""); setImage(null); setIsActive(row?.isActive ?? true); setShowForm(true); setError("");
  }
  async function submit(event: FormEvent) {
    event.preventDefault(); setSaving(true); setError(""); setNotice("");
    const validation = kind === "categories" ? categoryFormSchema.safeParse({ name, description, pricePerKg: price }) : kind === "areas" ? areaFormSchema.safeParse({ name, cityOrDistrict: city, description }) : operatorFormSchema.safeParse({ name, email: editing ? (email || "operator@example.com") : email, phone, temporaryPassword: editing ? "NotUsedTempPassword123!" : temporaryPasswordInput });
    if (!validation.success) { setError(validation.error.issues[0]?.message ?? "Please check the form fields."); setSaving(false); return; }
    if (kind === "categories" && !editing && !image) { setError("A category image is required."); setSaving(false); return; }
    if (image && (image.size > 5 * 1024 * 1024 || !["image/jpeg", "image/png", "image/webp"].includes(image.type))) { setError("Choose a JPG, PNG, or WebP image no larger than 5 MB."); setSaving(false); return; }
    try {
      let body: BodyInit; const headers: HeadersInit = {}; const method = editing ? "PATCH" : "POST"; const url = editing ? `${endpoint}/${editing._id ?? editing.id}` : endpoint;
      if (kind === "categories") {
        const form = new FormData(); form.set("name", name); form.set("description", description); form.set("pricePerKg", price); form.set("acceptedExamples", JSON.stringify(examples.split(",").map((v) => v.trim()).filter(Boolean))); form.set("isActive", String(isActive)); if (image) form.set("image", image); body = form;
      } else if (kind === "areas") {
        body = JSON.stringify({ name, cityOrDistrict: city, description, isActive });
      } else {
        body = JSON.stringify(editing ? { name, phone } : { name, email, phone, temporaryPassword: temporaryPasswordInput });
      }
      const result = await request(url, { method, headers, body });
      if (kind === "operators" && result.temporaryPassword) setTempPassword(result.temporaryPassword);
      setShowForm(false); setNotice(result.message ?? `${TITLES[kind]} saved successfully.`); await load();
    } catch (e) { setError(e instanceof Error ? e.message : "Could not save record."); }
    finally { setSaving(false); }
  }
  async function remove(row: Row) {
    setSaving(true); setError(""); setNotice("");
    try { const id = row._id ?? row.id; const result = await request(`${endpoint}/${id}`, { method: "DELETE" }); setNotice(result.message ?? (result.action === "deactivated" ? "Record deactivated because it is in use." : "Record deleted.")); setConfirmTarget(null); await load(); }
    catch (e) { setError(e instanceof Error ? e.message : "Action failed."); }
    finally { setSaving(false); }
  }
  async function toggleOperator(row: Row) {
    if (!window.confirm(`${row.isActive ? "Deactivate" : "Activate"} operator ${row.email ?? row.name}?`)) return;
    try { await request(`${endpoint}/${row.id ?? row._id}`, { method: "PATCH", body: JSON.stringify({ isActive: !row.isActive }) }); setNotice(`Operator ${row.isActive ? "deactivated" : "activated"}.`); await load(); }
    catch (e) { setError(e instanceof Error ? e.message : "Could not update operator."); }
  }

  return <section className="mx-auto w-full max-w-7xl space-y-6 px-4 py-8 sm:px-6">
    <div className="flex flex-wrap items-end justify-between gap-4"><div><p className="text-sm font-medium text-emerald-700">Administration</p><h1 className="text-3xl font-bold tracking-tight">{TITLES[kind]}</h1><p className="mt-1 text-sm text-slate-500">Manage records, search, filter and control availability.</p><nav className="mt-3 flex flex-wrap gap-3 text-sm"><Link className="text-emerald-700 hover:underline" href="/admin/dashboard">Overview</Link><Link className="text-emerald-700 hover:underline" href="/admin/categories">Categories</Link><Link className="text-emerald-700 hover:underline" href="/admin/areas">Areas</Link><Link className="text-emerald-700 hover:underline" href="/admin/operators">Operators</Link></nav></div><button onClick={() => resetForm()} className="rounded-lg bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800">{kind === "operators" ? "Create operator" : `Add ${kind === "areas" ? "area" : "category"}`}</button></div>
    {notice && <p role="status" className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800">{notice}</p>}{error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
    <div className="flex flex-col gap-3 rounded-xl border bg-white p-4 sm:flex-row"><input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder={`Search ${kind}...`} className="min-w-0 flex-1 rounded-lg border px-3 py-2 text-sm outline-none focus:border-emerald-600"/><select value={active} onChange={(e) => { setActive(e.target.value); setPage(1); }} className="rounded-lg border px-3 py-2 text-sm"><option value="all">All statuses</option><option value="true">Active</option><option value="false">Inactive</option></select></div>
    <div className="overflow-hidden rounded-xl border bg-white"><div className="overflow-x-auto"><table className="stack-table w-full min-w-[680px] text-left text-sm"><thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500"><tr><th className="px-4 py-3">{kind === "operators" ? "Operator" : "Name"}</th><th className="px-4 py-3">{kind === "categories" ? "Rate / kg" : kind === "areas" ? "City / district" : "Phone"}</th><th className="px-4 py-3">Status</th><th className="px-4 py-3 text-right">Actions</th></tr></thead><tbody className="divide-y">{loading ? <tr><td colSpan={4} className="px-4 py-10 text-center text-slate-500">Loading...</td></tr> : data.items.length === 0 ? <tr><td colSpan={4} className="px-4 py-10 text-center text-slate-500">No records found.</td></tr> : data.items.map((row) => <tr key={row._id ?? row.id}>
      <td data-label="Name" className="px-4 py-3">{kind === "categories" && row.image && <Image src={row.image} alt="" width={40} height={40} unoptimized className="mr-3 inline-block h-10 w-10 rounded-lg object-cover"/>}<span className="font-medium text-slate-900">{row.name ?? row.email}</span>{kind === "operators" && <div className="text-xs text-slate-500">{row.email}</div>}{kind === "areas" && <div className="text-xs text-slate-500">{row.description}</div>}</td>
      <td data-label="Details" className="px-4 py-3 text-slate-600">{kind === "categories" ? new Intl.NumberFormat("en-BD", { style: "currency", currency: "BDT", maximumFractionDigits: 2 }).format(Number(row.pricePerKg ?? 0)) : kind === "areas" ? row.cityOrDistrict : row.phone || "—"}</td>
      <td data-label="Status" className="px-4 py-3"><span className={`rounded-full px-2.5 py-1 text-xs font-medium ${row.isActive ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"}`}>{row.isActive ? "Active" : "Inactive"}</span></td>
      <td data-label="Actions" className="px-4 py-3 text-right"><div className="inline-flex flex-wrap justify-end gap-2">{kind === "operators" ? <><Link href={`/admin/operators/${row._id ?? row.id}`} className="rounded-md border px-3 py-1.5 text-xs">View details</Link><button onClick={() => resetForm(row)} className="rounded-md border px-3 py-1.5 text-xs">Edit</button><button onClick={() => void toggleOperator(row)} className="rounded-md border px-3 py-1.5 text-xs">{row.isActive ? "Deactivate" : "Activate"}</button></> : <button onClick={() => resetForm(row)} className="rounded-md border px-3 py-1.5 text-xs">Edit</button>}<button onClick={() => setConfirmTarget(row)} className="rounded-md border border-red-200 px-3 py-1.5 text-xs text-red-700">{kind === "operators" ? "Delete" : "Delete"}</button></div></td>
    </tr>)}</tbody></table></div><div className="flex items-center justify-between border-t px-4 py-3 text-sm text-slate-500"><span>{data.pagination.total} total records</span><div className="flex items-center gap-3"><button disabled={page <= 1} onClick={() => setPage((v) => v - 1)} className="rounded border px-3 py-1.5 disabled:opacity-40">Previous</button><span>Page {page} of {Math.max(1, data.pagination.totalPages)}</span><button disabled={page >= data.pagination.totalPages} onClick={() => setPage((v) => v + 1)} className="rounded border px-3 py-1.5 disabled:opacity-40">Next</button></div></div></div>

    {showForm && <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/50 p-4"><form onSubmit={submit} className="max-h-[90vh] w-full max-w-xl space-y-4 overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl"><div className="flex items-center justify-between"><h2 className="text-xl font-bold">{editing ? "Edit" : "Create"} {kind === "operators" ? "operator" : kind === "areas" ? "area" : "category"}</h2><button type="button" onClick={() => setShowForm(false)} aria-label="Close" className="text-2xl text-slate-400">×</button></div>
      <label className="block text-sm font-medium">{kind === "operators" ? "Full name" : "Name"}<input required minLength={2} maxLength={120} value={name} onChange={(e) => setName(e.target.value)} className="mt-1 w-full rounded-lg border px-3 py-2"/></label>
      {kind === "categories" && <><label className="block text-sm font-medium">Description<textarea required value={description} onChange={(e) => setDescription(e.target.value)} className="mt-1 w-full rounded-lg border px-3 py-2" rows={3}/></label><label className="block text-sm font-medium">Price per kg (BDT)<input type="number" min="0" step="0.01" required value={price} onChange={(e) => setPrice(e.target.value)} className="mt-1 w-full rounded-lg border px-3 py-2"/></label><label className="block text-sm font-medium">Accepted examples (comma separated)<input value={examples} onChange={(e) => setExamples(e.target.value)} className="mt-1 w-full rounded-lg border px-3 py-2"/></label><label className="block text-sm font-medium">Category image {editing ? "(optional replacement)" : "(required)"}<input type="file" accept="image/jpeg,image/png,image/webp" required={!editing} onChange={(e) => setImage(e.target.files?.[0] ?? null)} className="mt-1 block w-full text-sm"/><span className="text-xs text-slate-500">JPG, PNG or WebP; maximum 5 MB.</span></label></>}
      {kind === "areas" && <><label className="block text-sm font-medium">City / district<input required value={city} onChange={(e) => setCity(e.target.value)} className="mt-1 w-full rounded-lg border px-3 py-2"/></label><label className="block text-sm font-medium">Description<textarea value={description} onChange={(e) => setDescription(e.target.value)} className="mt-1 w-full rounded-lg border px-3 py-2" rows={3}/></label></>}
      {kind === "operators" && <><label className="block text-sm font-medium">Email<input type="email" required disabled={Boolean(editing)} value={email} onChange={(e) => setEmail(e.target.value)} className="mt-1 w-full rounded-lg border px-3 py-2 disabled:bg-slate-100"/></label><label className="block text-sm font-medium">Phone<input required minLength={7} maxLength={30} pattern="[+0-9()\s-]{7,30}" value={phone} onChange={(e) => setPhone(e.target.value)} className="mt-1 w-full rounded-lg border px-3 py-2"/></label>{!editing && <label className="block text-sm font-medium">Temporary password<input type="password" required minLength={12} maxLength={128} value={temporaryPasswordInput} onChange={(e) => setTemporaryPasswordInput(e.target.value)} autoComplete="new-password" className="mt-1 w-full rounded-lg border px-3 py-2"/><span className="mt-1 block text-xs font-normal text-slate-500">Use at least 12 characters. Share it securely with the Operator.</span></label>}</>}
      {kind !== "operators" && <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={isActive} onChange={(e) => setIsActive(e.target.checked)}/> Active</label>}
      {error && <p className="text-sm text-red-700">{error}</p>}<div className="flex justify-end gap-2"><button type="button" onClick={() => setShowForm(false)} className="rounded-lg border px-4 py-2">Cancel</button><button disabled={saving} className="rounded-lg bg-emerald-700 px-4 py-2 font-semibold text-white disabled:opacity-50">{saving ? "Saving..." : "Save"}</button></div></form></div>}
    {confirmTarget && <div role="dialog" aria-modal="true" aria-labelledby="confirm-title" className="fixed inset-0 z-[60] grid place-items-center bg-slate-950/50 p-4"><div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"><h2 id="confirm-title" className="text-lg font-bold">Confirm delete</h2><p className="mt-2 text-sm text-slate-600">Delete “{confirmTarget.name ?? confirmTarget.email}”? If existing records reference it, it will be deactivated instead.</p><div className="mt-6 flex justify-end gap-2"><button onClick={() => setConfirmTarget(null)} className="rounded-lg border px-4 py-2">Cancel</button><button disabled={saving} onClick={() => void remove(confirmTarget)} className="rounded-lg bg-red-700 px-4 py-2 font-semibold text-white">Confirm</button></div></div></div>}
    {tempPassword && <div role="dialog" aria-modal="true" className="fixed inset-0 z-[70] grid place-items-center bg-slate-950/50 p-4"><div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"><h2 className="text-lg font-bold">Operator created</h2><p className="mt-2 text-sm text-slate-600">Copy this temporary password and share it securely. It will not be shown again.</p><code className="mt-4 block break-all rounded-lg bg-slate-100 p-3">{tempPassword}</code><div className="mt-5 flex justify-end gap-2"><button onClick={() => void navigator.clipboard.writeText(tempPassword)} className="rounded-lg border px-4 py-2">Copy</button><button onClick={() => setTempPassword("")} className="rounded-lg bg-emerald-700 px-4 py-2 text-white">Done</button></div></div></div>}
  </section>;
}
