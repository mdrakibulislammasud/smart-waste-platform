"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Leaf, Menu, X, ChevronDown, LayoutDashboard, LogOut, UserRound, Recycle } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { ROLE_HOME, isUserRole } from "@/lib/role-routing";

const links = [{ href: "/", label: "Home" }, { href: "/services", label: "Services" }, { href: "/waste-categories", label: "Waste categories" }];
export function Navbar() {
  const pathname = usePathname(); const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const [mobileOpen, setMobileOpen] = useState(false); const [profileOpen, setProfileOpen] = useState(false);
  const role = session?.user && isUserRole((session.user as { role?: unknown }).role) ? (session.user as { role: "customer" | "operator" | "admin" }).role : "customer";
  const dashboardHref = ROLE_HOME[role];
  const signOut = async () => { await authClient.signOut(); setProfileOpen(false); router.push("/"); router.refresh(); };
  return <header className="sticky top-0 z-50 border-b border-emerald-950/5 bg-white/90 backdrop-blur-xl">
    <div className="container-page flex h-[76px] items-center justify-between gap-6">
      <Link href="/" className="flex shrink-0 items-center gap-2.5" aria-label="EcoCycle home"><span className="grid size-10 place-items-center rounded-2xl bg-emerald-700 text-white shadow-lg shadow-emerald-900/15"><Leaf size={21}/></span><span className="text-xl font-extrabold tracking-tight">eco<span className="text-emerald-700">cycle</span><span className="ml-1 align-top text-[9px] font-semibold uppercase tracking-widest text-emerald-700">BD</span></span></Link>
      <nav className="hidden items-center gap-8 md:flex">{links.map(link => <Link key={link.href} href={link.href} className={`text-sm font-semibold transition hover:text-emerald-700 ${pathname === link.href ? "text-emerald-700" : "text-slate-600"}`}>{link.label}</Link>)}</nav>
      <div className="hidden items-center gap-3 md:flex">
        {isPending ? <div className="h-10 w-28 animate-pulse rounded-full bg-emerald-50"/> : session ? <div className="relative"><button onClick={() => setProfileOpen(v=>!v)} className="flex items-center gap-2 rounded-full border border-emerald-100 px-3 py-2 text-sm font-semibold hover:bg-emerald-50"><span className="grid size-8 place-items-center rounded-full bg-emerald-100 text-emerald-800"><UserRound size={16}/></span><span className="max-w-28 truncate">{session.user.name || "My account"}</span><ChevronDown size={15}/></button><AnimatePresence>{profileOpen && <motion.div initial={{opacity:0,y:8}} animate={{opacity:1,y:0}} exit={{opacity:0,y:8}} className="absolute right-0 top-14 w-56 rounded-2xl border bg-white p-2 shadow-xl shadow-slate-900/10"><Link onClick={()=>setProfileOpen(false)} href={dashboardHref} className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold hover:bg-emerald-50"><LayoutDashboard size={16}/> Dashboard</Link><button onClick={signOut} className="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-rose-600 hover:bg-rose-50"><LogOut size={16}/> Sign out</button></motion.div>}</AnimatePresence></div> : <><Link href="/sign-in" className="rounded-full px-4 py-2.5 text-sm font-bold text-slate-700 hover:bg-emerald-50">Sign in</Link><Link href="/sign-up" className="rounded-full bg-emerald-700 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-emerald-900/15 transition hover:-translate-y-0.5 hover:bg-emerald-800">Get started <span aria-hidden>↗</span></Link></>}
      </div>
      <button className="grid size-10 place-items-center rounded-xl border md:hidden" onClick={()=>setMobileOpen(v=>!v)} aria-label="Toggle menu">{mobileOpen?<X/>:<Menu/>}</button>
    </div>
    <AnimatePresence>{mobileOpen && <motion.div initial={{height:0,opacity:0}} animate={{height:"auto",opacity:1}} exit={{height:0,opacity:0}} className="overflow-hidden border-t bg-white md:hidden"><div className="container-page flex flex-col gap-1 py-4">{links.map(link=><Link key={link.href} href={link.href} onClick={()=>setMobileOpen(false)} className="rounded-xl px-3 py-3 font-semibold hover:bg-emerald-50">{link.label}</Link>)}{session ? <><Link href={dashboardHref} onClick={()=>setMobileOpen(false)} className="rounded-xl px-3 py-3 font-semibold text-emerald-800 hover:bg-emerald-50">Dashboard</Link><button onClick={signOut} className="rounded-xl px-3 py-3 text-left font-semibold text-rose-600">Sign out</button></> : <div className="flex gap-3 pt-2"><Link href="/sign-in" className="flex-1 rounded-full border px-4 py-3 text-center font-bold">Sign in</Link><Link href="/sign-up" className="flex-1 rounded-full bg-emerald-700 px-4 py-3 text-center font-bold text-white">Get started</Link></div>}</div></motion.div>}</AnimatePresence>
  </header>;
}
