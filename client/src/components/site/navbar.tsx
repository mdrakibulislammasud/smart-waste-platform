"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Leaf, Menu, X, ChevronDown, LayoutDashboard, LogOut, UserRound, Recycle, Settings2 } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { NotificationBell } from "@/components/site/notification-bell";
import { ROLE_HOME, isUserRole } from "@/lib/role-routing";

const links = [
  { href: "/", label: "Home" },
  { href: "/#about-us", label: "About Us" },
  { href: "/services", label: "Services" },
  { href: "/waste-categories", label: "Waste categories" },
  { href: "/chat", label: "AI assistant" },
];

function profileHref(role: "admin" | "customer" | "operator") {
  if (role === "admin") return "/admin/dashboard/profile";
  if (role === "operator") return "/operator/dashboard/profile";
  return "/dashboard/profile";
}

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const roleValue: unknown = session?.user.role;
  const role = isUserRole(roleValue) ? roleValue : "customer";
  const dashboardHref = ROLE_HOME[role];
  const myProfileHref = profileHref(role);

  const signOut = async () => {
    await authClient.signOut();
    setProfileOpen(false);
    router.push("/");
    router.refresh();
  };

  return (
    <header className="sticky top-0 z-50 border-b border-emerald-950/5 bg-white/95 shadow-[0_4px_24px_rgba(15,23,42,0.035)] backdrop-blur-xl">
      <div className="container-page flex h-[76px] items-center justify-between gap-6">
        <Link href="/" className="flex shrink-0 items-center gap-2.5" aria-label="EcoCycle home">
          <span className="grid size-10 place-items-center rounded-2xl bg-gradient-to-br from-emerald-600 to-emerald-800 text-white shadow-lg shadow-emerald-900/20"><Leaf size={21}/></span>
          <span className="text-xl font-extrabold tracking-tight text-slate-900">eco<span className="text-emerald-700">cycle</span><span className="ml-1 align-top text-[9px] font-semibold uppercase tracking-widest text-emerald-700">BD</span></span>
        </Link>

        <nav className="hidden items-center gap-8 md:flex">
          {links.map(link => <Link key={link.href} href={link.href} className={`text-sm font-semibold transition hover:text-emerald-700 ${pathname === link.href ? "text-emerald-700" : "text-slate-600"}`}>{link.label}</Link>)}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          {isPending ? <div className="h-11 w-32 animate-pulse rounded-full bg-emerald-50"/> : session ? (
            <>
              <Link
                href={dashboardHref}
                className={`inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-bold transition hover:bg-emerald-50 hover:text-emerald-800 ${pathname === dashboardHref || pathname.startsWith(`${dashboardHref}/`) ? "bg-emerald-50 text-emerald-800" : "text-slate-700"}`}
              >
                <LayoutDashboard size={17} />
                Dashboard
              </Link>
              <NotificationBell/>
              <div className="relative">
                <button type="button" aria-haspopup="menu" aria-expanded={profileOpen} onClick={() => setProfileOpen(v => !v)} className="flex items-center gap-2 rounded-full border border-emerald-100 bg-white py-1.5 pl-1.5 pr-3 text-sm font-semibold text-slate-800 shadow-sm transition hover:border-emerald-300 hover:bg-emerald-50/70 focus:outline-none focus:ring-4 focus:ring-emerald-500/10">
                  <span className="grid size-9 place-items-center overflow-hidden rounded-full bg-emerald-100 text-emerald-800 ring-2 ring-white">{session.user.image ? <img src={session.user.image} alt="" className="size-full object-cover"/> : <UserRound size={17}/>}</span>
                  <span className="max-w-28 truncate">{session.user.name || "My account"}</span><ChevronDown size={15} className={`transition-transform ${profileOpen ? "rotate-180" : ""}`}/>
                </button>
                <AnimatePresence>
                  {profileOpen && <>
                    <button aria-label="Close account menu" className="fixed inset-0 z-40 cursor-default" onClick={() => setProfileOpen(false)}/>
                    <motion.div role="menu" initial={{opacity:0,y:8,scale:.98}} animate={{opacity:1,y:0,scale:1}} exit={{opacity:0,y:8,scale:.98}} transition={{duration:.14}} className="absolute right-0 top-[calc(100%+14px)] z-50 w-64 overflow-hidden rounded-2xl border border-slate-200 bg-white p-2 shadow-[0_18px_50px_rgba(15,23,42,.16)]">
                      <div className="mb-1 flex items-center gap-3 rounded-xl bg-gradient-to-r from-emerald-50 to-white px-3 py-3">
                        <span className="grid size-10 shrink-0 place-items-center overflow-hidden rounded-full bg-emerald-100 text-emerald-800">{session.user.image ? <img src={session.user.image} alt="" className="size-full object-cover"/> : <UserRound size={18}/>}</span>
                        <span className="min-w-0"><span className="block truncate text-sm font-bold text-slate-900">{session.user.name || "My account"}</span><span className="mt-0.5 block truncate text-xs capitalize text-slate-500">{role} account</span></span>
                      </div>
                      <Link role="menuitem" onClick={() => setProfileOpen(false)} href={myProfileHref} className="flex items-center gap-3 rounded-xl bg-emerald-50 px-3 py-3 text-sm font-bold text-emerald-900 ring-1 ring-inset ring-emerald-100 transition hover:bg-emerald-100">
                        <span className="grid size-8 place-items-center rounded-lg bg-white text-emerald-700 shadow-sm"><Settings2 size={17}/></span>
                        <span className="flex-1">Profile settings</span><span className="text-emerald-600">›</span>
                      </Link>
                      <div className="my-1 border-t border-slate-100"/>
                      <button role="menuitem" onClick={signOut} className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-semibold text-rose-600 transition hover:bg-rose-50"><LogOut size={17}/> Sign out</button>
                    </motion.div>
                  </>}
                </AnimatePresence>
              </div>
            </>
          ) : <><Link href="/sign-in" className="rounded-full px-4 py-2.5 text-sm font-bold text-slate-700 hover:bg-emerald-50">Sign in</Link><Link href="/sign-up" className="rounded-full bg-emerald-700 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-emerald-900/15 transition hover:-translate-y-0.5 hover:bg-emerald-800">Get started <span aria-hidden>↗</span></Link></>}
        </div>

        <button className="grid size-10 place-items-center rounded-xl border border-slate-200 text-slate-700 md:hidden" onClick={() => setMobileOpen(v => !v)} aria-label="Toggle menu">{mobileOpen ? <X/> : <Menu/>}</button>
      </div>

      <AnimatePresence>
        {mobileOpen && <motion.div initial={{height:0,opacity:0}} animate={{height:"auto",opacity:1}} exit={{height:0,opacity:0}} className="overflow-hidden border-t border-slate-100 bg-white md:hidden"><div className="container-page flex flex-col gap-1 py-4">
          {links.map(link => <Link key={link.href} href={link.href} onClick={() => setMobileOpen(false)} className="rounded-xl px-3 py-3 font-semibold text-slate-700 hover:bg-emerald-50">{link.label}</Link>)}
          {session ? <>
            <div className="my-2 border-t border-slate-100"/>
            <div className="flex items-center gap-3 px-3 py-2"><span className="grid size-10 place-items-center overflow-hidden rounded-full bg-emerald-100 text-emerald-800">{session.user.image ? <img src={session.user.image} alt="" className="size-full object-cover"/> : <UserRound size={17}/>}</span><span className="min-w-0"><span className="block truncate text-sm font-bold">{session.user.name || "My account"}</span><span className="text-xs capitalize text-slate-500">{role} account</span></span></div>
            <Link href={myProfileHref} onClick={() => setMobileOpen(false)} className="flex items-center gap-3 rounded-xl bg-emerald-50 px-3 py-3 font-bold text-emerald-900"><Settings2 size={18}/> Profile settings</Link>
            <div className="flex items-center gap-3 rounded-xl px-3 py-2">
              <NotificationBell />
              <Link href="/notifications" onClick={() => setMobileOpen(false)} className="flex-1 rounded-xl px-2 py-2 font-semibold text-slate-700 hover:bg-emerald-50">Notifications</Link>
            </div>
            <Link href={dashboardHref} onClick={() => setMobileOpen(false)} className="rounded-xl px-3 py-3 font-semibold text-slate-700 hover:bg-emerald-50"><span className="inline-flex items-center gap-2"><LayoutDashboard size={17}/> Dashboard</span></Link>
            <button onClick={signOut} className="rounded-xl px-3 py-3 text-left font-semibold text-rose-600 hover:bg-rose-50"><span className="inline-flex items-center gap-2"><LogOut size={17}/> Sign out</span></button>
          </> : <div className="flex gap-3 pt-2"><Link href="/sign-in" className="flex-1 rounded-full border px-4 py-3 text-center font-bold">Sign in</Link><Link href="/sign-up" className="flex-1 rounded-full bg-emerald-700 px-4 py-3 text-center font-bold text-white">Get started</Link></div>}
        </div></motion.div>}
      </AnimatePresence>
    </header>
  );
}
