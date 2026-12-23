import type { LucideIcon } from "lucide-react";
import Link from "next/link";
import { ArrowUpRight, Leaf, RefreshCw } from "lucide-react";
import type { ReactNode } from "react";

export function DashboardHero({ eyebrow, title, description, actions, aside }: { eyebrow: string; title: string; description: string; actions?: ReactNode; aside?: ReactNode }) {
  return <section className="relative isolate overflow-hidden rounded-[28px] border border-emerald-900/10 bg-[radial-gradient(circle_at_85%_12%,rgba(167,243,208,.75),transparent_28%),linear-gradient(120deg,#073b31_0%,#0b5b45_52%,#117b5b_100%)] px-5 py-7 text-white shadow-[0_22px_60px_-35px_rgba(6,78,59,.65)] sm:px-8 sm:py-9">
    <div aria-hidden className="pointer-events-none absolute -right-8 -top-16 size-64 rounded-full border border-white/10" />
    <div aria-hidden className="pointer-events-none absolute -right-2 -top-8 size-48 rounded-full border border-white/10" />
    <div aria-hidden className="pointer-events-none absolute bottom-0 right-28 text-white/[.07]"><Leaf size={170} strokeWidth={1}/></div>
    <div className="relative z-10 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between"><div className="max-w-2xl"><span className="inline-flex items-center gap-2 rounded-full border border-emerald-100/20 bg-white/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[.2em] text-emerald-100"><span className="size-1.5 rounded-full bg-lime-300 shadow-[0_0_12px_#bef264]"/>{eyebrow}</span><h1 className="mt-4 text-3xl font-semibold tracking-[-.04em] sm:text-4xl">{title}</h1><p className="mt-3 max-w-xl text-sm leading-6 text-emerald-50/75 sm:text-base">{description}</p></div><div className="relative z-10 flex flex-wrap items-center gap-2">{actions}{aside}</div></div>
  </section>;
}

export function MetricCard({ label, value, icon: Icon, hint, tone = "green" }: { label: string; value: string | number; icon: LucideIcon; hint?: string; tone?: "green" | "lime" | "blue" | "amber" | "violet" }) {
  const tones = { green: "bg-emerald-50 text-emerald-700 ring-emerald-100", lime: "bg-lime-50 text-lime-700 ring-lime-100", blue: "bg-sky-50 text-sky-700 ring-sky-100", amber: "bg-amber-50 text-amber-700 ring-amber-100", violet: "bg-violet-50 text-violet-700 ring-violet-100" };
  return <article className="group relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_5px_22px_-18px_rgba(15,23,42,.28)] transition duration-300 hover:-translate-y-1 hover:border-emerald-200 hover:shadow-[0_18px_35px_-24px_rgba(5,150,105,.35)] sm:p-5">
    <div className="flex items-start justify-between gap-3"><div className="min-w-0"><p className="text-[11px] font-semibold uppercase tracking-[.12em] text-slate-500">{label}</p><p className="mt-3 break-words text-[26px] font-semibold leading-none tracking-[-.04em] text-slate-950 sm:text-[30px]">{value}</p></div><span className={`grid size-10 shrink-0 place-items-center rounded-xl ring-1 transition group-hover:scale-105 ${tones[tone]}`}><Icon size={18} strokeWidth={2}/></span></div>
    {hint && <p className="mt-3 text-xs text-slate-500">{hint}</p>}
    <div className="absolute inset-x-0 bottom-0 h-[2px] origin-left scale-x-0 bg-gradient-to-r from-emerald-500 to-lime-400 transition duration-300 group-hover:scale-x-100"/>
  </article>;
}

export function DashboardSectionTitle({ title, description, action }: { title: string; description?: string; action?: ReactNode }) {
  return <div className="mb-4 flex flex-wrap items-end justify-between gap-3"><div><h2 className="text-lg font-semibold tracking-tight text-slate-900 sm:text-xl">{title}</h2>{description && <p className="mt-1 text-xs leading-5 text-slate-500 sm:text-sm">{description}</p>}</div>{action}</div>;
}

export function DashboardActionCard({ href, title, description, icon: Icon, label = "Open workspace" }: { href: string; title: string; description: string; icon: LucideIcon; label?: string }) {
  return <Link href={href} className="group rounded-2xl border border-slate-200/80 bg-white p-5 transition duration-300 hover:-translate-y-1 hover:border-emerald-200 hover:shadow-[0_18px_35px_-24px_rgba(5,150,105,.35)]"><span className="grid size-11 place-items-center rounded-2xl bg-emerald-50 text-emerald-700 transition group-hover:bg-emerald-700 group-hover:text-white"><Icon size={20}/></span><h3 className="mt-4 font-semibold text-slate-900">{title}</h3><p className="mt-2 min-h-10 text-sm leading-5 text-slate-500">{description}</p><span className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-emerald-700">{label}<ArrowUpRight size={14} className="transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5"/></span></Link>;
}

export const dashboardButton = "inline-flex items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-xs font-semibold text-white backdrop-blur transition hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70";


export function DashboardLoadError({ title = "Dashboard data is unavailable", description = "We could not retrieve the latest dashboard information. Check your connection and try again.", onRetry }: { title?: string; description?: string; onRetry: () => void }) {
  return <section role="alert" className="mt-7 rounded-2xl border border-amber-200 bg-amber-50 px-5 py-6 text-center sm:px-8">
    <h2 className="text-base font-semibold text-amber-950">{title}</h2>
    <p className="mx-auto mt-2 max-w-xl text-sm leading-6 text-amber-800">{description}</p>
    <button type="button" onClick={onRetry} className="mt-4 inline-flex items-center justify-center gap-2 rounded-xl bg-amber-900 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-amber-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-700 focus-visible:ring-offset-2"><RefreshCw size={14}/> Try again</button>
  </section>;
}
