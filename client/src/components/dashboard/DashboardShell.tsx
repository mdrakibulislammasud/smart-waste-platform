"use client";
import { useState } from "react";
import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Banknote, ClipboardList, LayoutDashboard, Leaf, MapPinned, Menu, Recycle, Settings2, Truck, UserRoundCog, X } from "lucide-react";

type Role = "admin" | "operator" | "customer";
const navigation = {
 admin: [
  {href:"/admin/dashboard",label:"Overview",icon:LayoutDashboard},
  {href:"/admin/dashboard/requests",label:"Collection requests",icon:ClipboardList},
  {href:"/admin/dashboard/categories",label:"Waste categories",icon:Recycle},
  {href:"/admin/dashboard/areas",label:"Collection areas",icon:MapPinned},
  {href:"/admin/dashboard/operators",label:"Operators",icon:UserRoundCog},
  {href:"/admin/dashboard/recycling-centers",label:"Recycling centers",icon:Leaf},
  {href:"/admin/dashboard/profile",label:"Profile settings",icon:Settings2},
 ],
 operator: [
  {href:"/operator/dashboard",label:"Overview",icon:LayoutDashboard},
  {href:"/operator/requests",label:"Assigned requests",icon:ClipboardList},
  {href:"/operator/recycling",label:"Recycling records",icon:Recycle},
  {href:"/operator/dashboard/profile",label:"Profile settings",icon:Settings2},
 ],
 customer: [
  {href:"/dashboard",label:"Overview",icon:LayoutDashboard},
  {href:"/dashboard/request-pickup",label:"Request a pickup",icon:Truck},
  {href:"/dashboard/requests",label:"My requests",icon:ClipboardList},
  {href:"/dashboard/payments",label:"Payment history",icon:Banknote},
  {href:"/dashboard/profile",label:"Profile settings",icon:Settings2},
 ],
};
const roleMeta = {admin:{label:"Administrator",caption:"Platform control"},operator:{label:"Collection operator",caption:"Field operations"},customer:{label:"Customer account",caption:"Personal workspace"}};
export function DashboardShell({role,children}:{role:Role;children:ReactNode}) {
 const pathname=usePathname();const [open,setOpen]=useState(false);const items=navigation[role];const meta=roleMeta[role];
 const active=(href:string)=>href===(role==="customer"?"/dashboard":role==="admin"?"/admin/dashboard":"/operator/dashboard")?pathname===href:pathname===href||pathname.startsWith(`${href}/`);
 const nav=<><div className="mb-6 flex items-center gap-3 px-2"><span className="grid size-10 place-items-center rounded-2xl bg-emerald-700 text-white shadow-lg shadow-emerald-900/15"><Leaf size={20}/></span><div><p className="text-sm font-bold tracking-tight text-slate-900">EcoCollect <span className="text-emerald-700">BD</span></p><p className="mt-0.5 text-[10px] font-medium uppercase tracking-[.14em] text-slate-400">{meta.caption}</p></div></div><div className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[.18em] text-slate-400">Workspace</div><nav aria-label="Dashboard navigation" className="space-y-1">{items.map(({href,label,icon:Icon})=><Link key={href} href={href} onClick={()=>setOpen(false)} aria-current={active(href)?"page":undefined} className={`group flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-semibold transition ${active(href)?"bg-emerald-700 text-white shadow-md shadow-emerald-900/10":"text-slate-600 hover:bg-emerald-50 hover:text-emerald-800"}`}><Icon size={17} className={active(href)?"text-white":"text-slate-400 group-hover:text-emerald-700"}/>{label}{active(href)&&<span className="ml-auto size-1.5 rounded-full bg-lime-300"/>}</Link>)}</nav><div className="mt-8 rounded-2xl border border-emerald-100 bg-gradient-to-br from-emerald-50 to-lime-50 p-4"><span className="grid size-8 place-items-center rounded-xl bg-white text-emerald-700 shadow-sm"><Leaf size={16}/></span><p className="mt-3 text-xs font-bold text-emerald-950">Small actions, greener cities.</p><p className="mt-1 text-[11px] leading-5 text-emerald-800/70">Keep collections moving and help valuable materials find a second life.</p></div></>;
 return <div className="min-h-[calc(100vh-72px)] bg-[#f5f8f6] md:flex"><aside className="sticky top-[72px] hidden h-[calc(100vh-72px)] w-[252px] shrink-0 overflow-y-auto border-r border-slate-200/80 bg-white px-4 py-6 md:block">{nav}</aside><div className="min-w-0 flex-1"><div className="sticky top-[72px] z-30 flex items-center justify-between border-b border-slate-200/80 bg-white/95 px-4 py-2.5 backdrop-blur md:hidden"><div><p className="text-xs font-bold text-slate-900">{meta.label}</p><p className="text-[10px] text-slate-500">EcoCollect workspace</p></div><button type="button" onClick={()=>setOpen(v=>!v)} aria-label={open?"Close dashboard menu":"Open dashboard menu"} aria-expanded={open} className="grid size-9 place-items-center rounded-xl border border-slate-200 text-slate-700">{open?<X size={18}/>:<Menu size={18}/>}</button></div>{open&&<div className="fixed inset-x-0 bottom-0 top-[116px] z-40 bg-slate-950/30 md:hidden" onClick={()=>setOpen(false)}><aside className="h-full w-[min(86vw,310px)] overflow-y-auto border-r border-slate-200 bg-white px-4 py-6 shadow-2xl" onClick={e=>e.stopPropagation()}>{nav}</aside></div>}{children}</div></div>;
}
