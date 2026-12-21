
"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  Leaf,
  Menu,
  X,
  ChevronDown,
  LayoutDashboard,
  LogOut,
  UserRound,
  Settings2,
} from "lucide-react";

import { authClient } from "@/lib/auth-client";
import { NotificationBell } from "@/components/site/notification-bell";
import { ROLE_HOME, isUserRole } from "@/lib/role-routing";

const links = [
  { href: "/", label: "Home" },
  { href: "/#about-us", label: "About Us" },
  { href: "/services", label: "Services" },
  { href: "/waste-categories", label: "Categories" },
  { href: "/chat", label: "AI Assistant" },
];

type UserRole = "admin" | "operator" | "customer";

function profileHref(role: UserRole) {
  switch (role) {
    case "admin":
      return "/admin/dashboard/profile";
    case "operator":
      return "/operator/dashboard/profile";
    default:
      return "/dashboard/profile";
  }
}

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();

  const { data: session, isPending } = authClient.useSession();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);

  const desktopProfileRef = useRef<HTMLDivElement>(null);
  const mobileProfileRef = useRef<HTMLDivElement>(null);

  const roleValue: unknown = session?.user.role;
  const role: UserRole = isUserRole(roleValue) ? roleValue : "customer";

  const dashboardHref = ROLE_HOME[role];
  const myProfileHref = profileHref(role);

  // Close menus after navigation.
  useEffect(() => {
    setMobileOpen(false);
    setProfileOpen(false);
  }, [pathname]);

  // Lock background scrolling while mobile menu is open.
  useEffect(() => {
    if (!mobileOpen) return;

    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [mobileOpen]);

  // Close profile dropdown on outside click or Escape.
  useEffect(() => {
    function handlePointerDown(event: PointerEvent) {
      const target = event.target as Node;

      const insideDesktop =
        desktopProfileRef.current?.contains(target) ?? false;

      const insideMobile =
        mobileProfileRef.current?.contains(target) ?? false;

      if (!insideDesktop && !insideMobile) {
        setProfileOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setProfileOpen(false);
        setMobileOpen(false);
      }
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  async function handleSignOut() {
    if (isSigningOut) return;

    setIsSigningOut(true);

    try {
      await authClient.signOut();
      setProfileOpen(false);
      setMobileOpen(false);
      router.replace("/");
      router.refresh();
    } catch (error) {
      console.error("Sign out failed:", error);
    } finally {
      setIsSigningOut(false);
    }
  }

  function isActive(href: string) {
    if (href === "/") return pathname === "/";
    if (href.startsWith("/#")) return false;

    return pathname === href || pathname.startsWith(`${href}/`);
  }

  return (
    <header className="sticky top-0 z-50 border-b border-emerald-950/5 bg-white/95 shadow-sm backdrop-blur-md">
      <div className="container-page flex h-[72px] items-center justify-between gap-4">
        {/* Brand */}
        <Link
          href="/"
          className="flex shrink-0 items-center gap-2.5"
          aria-label="EcoCycle home"
        >
          <span className="grid size-10 place-items-center rounded-xl bg-emerald-700 text-white">
            <Leaf size={21} />
          </span>

          <span className="text-xl font-extrabold tracking-tight text-slate-900">
            eco<span className="text-emerald-700">cycle</span>
            <span className="ml-1 align-top text-[9px] font-bold uppercase tracking-widest text-emerald-700">
              BD
            </span>
          </span>
        </Link>

        {/* Desktop navigation */}
        <nav
          aria-label="Main navigation"
          className="hidden items-center gap-6 lg:flex"
        >
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`whitespace-nowrap text-sm font-semibold transition-colors hover:text-emerald-700 ${
                isActive(link.href)
                  ? "text-emerald-700"
                  : "text-slate-600"
              }`}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Desktop actions */}
        <div className="hidden shrink-0 items-center gap-3 md:flex">
          {isPending ? (
            <div
              className="h-10 w-28 animate-pulse rounded-full bg-slate-100"
              aria-label="Loading account"
            />
          ) : session ? (
            <>
              <Link
                href={dashboardHref}
                className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-4 py-2.5 text-sm font-bold text-emerald-800 transition hover:bg-emerald-100"
              >
                <LayoutDashboard size={17} />
                Dashboard
              </Link>

              <NotificationBell />

              <div className="relative" ref={desktopProfileRef}>
                <button
                  type="button"
                  onClick={() => setProfileOpen((value) => !value)}
                  aria-expanded={profileOpen}
                  aria-haspopup="menu"
                  className="flex items-center gap-2 rounded-full border border-slate-200 bg-white py-1.5 pl-1.5 pr-3 text-sm font-semibold text-slate-800 transition hover:border-emerald-300 hover:bg-emerald-50"
                >
                  <span className="relative grid size-9 place-items-center overflow-hidden rounded-full bg-emerald-100 text-emerald-800">
                    {session.user.image ? (
                      <Image
                        src={session.user.image}
                        alt=""
                        fill unoptimized sizes="40px" className="object-cover"
                      />
                    ) : (
                      <UserRound size={18} />
                    )}
                  </span>

                  <span className="max-w-28 truncate">
                    {session.user.name || "My account"}
                  </span>

                  <ChevronDown
                    size={15}
                    className={`transition-transform ${
                      profileOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {profileOpen && (
                  <div
                    role="menu"
                    className="absolute right-0 top-[calc(100%+12px)] z-50 w-56 rounded-2xl border border-slate-200 bg-white p-2 shadow-xl"
                  >
                    <Link
                      role="menuitem"
                      href={myProfileHref}
                      onClick={() => setProfileOpen(false)}
                      className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-slate-700 transition hover:bg-emerald-50 hover:text-emerald-800"
                    >
                      <Settings2 size={18} />
                      Profile
                    </Link>

                    <button
                      type="button"
                      role="menuitem"
                      onClick={handleSignOut}
                      disabled={isSigningOut}
                      className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-semibold text-rose-600 transition hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <LogOut size={18} />
                      {isSigningOut ? "Logging out..." : "Logout"}
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <Link
                href="/sign-in"
                className="rounded-full px-4 py-2.5 text-sm font-bold text-slate-700 transition hover:bg-emerald-50"
              >
                Login
              </Link>

              <Link
                href="/sign-up"
                className="rounded-full bg-emerald-700 px-5 py-3 text-sm font-bold text-white transition hover:bg-emerald-800"
              >
                Register
              </Link>
            </>
          )}
        </div>

        {/* Mobile actions */}
        <div className="flex items-center gap-2 md:hidden">
          {!isPending && session && <NotificationBell />}

          <button
            type="button"
            onClick={() => setMobileOpen((value) => !value)}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            className="grid size-10 place-items-center rounded-xl border border-slate-200 text-slate-700 transition hover:bg-emerald-50"
          >
            {mobileOpen ? <X size={21} /> : <Menu size={21} />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="border-t border-slate-100 bg-white md:hidden">
          <nav
            aria-label="Mobile navigation"
            className="container-page flex max-h-[calc(100dvh-72px)] flex-col gap-1 overflow-y-auto overscroll-contain py-3 touch-pan-y [webkit-overflow-scrolling:touch]"
          >
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className={`shrink-0 rounded-xl px-3 py-3 text-sm font-semibold transition ${
                  isActive(link.href)
                    ? "bg-emerald-50 text-emerald-800"
                    : "text-slate-700 hover:bg-emerald-50"
                }`}
              >
                {link.label}
              </Link>
            ))}

            <div className="my-2 shrink-0 border-t border-slate-100" />

            {isPending ? (
              <div className="mx-3 h-10 shrink-0 animate-pulse rounded-lg bg-slate-100" />
            ) : session ? (
              <>
                <Link
                  href={dashboardHref}
                  onClick={() => setMobileOpen(false)}
                  className="flex shrink-0 items-center gap-3 rounded-xl px-3 py-3 text-sm font-bold text-emerald-800 transition hover:bg-emerald-50"
                >
                  <LayoutDashboard size={18} />
                  Dashboard
                </Link>

                <div className="relative shrink-0" ref={mobileProfileRef}>
                  <button
                    type="button"
                    onClick={() => setProfileOpen((value) => !value)}
                    aria-expanded={profileOpen}
                    aria-haspopup="menu"
                    className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left transition hover:bg-slate-50"
                  >
                    <span className="relative grid size-10 shrink-0 place-items-center overflow-hidden rounded-full bg-emerald-100 text-emerald-800">
                      {session.user.image ? (
                        <Image
                          src={session.user.image}
                          alt=""
                          fill unoptimized sizes="40px" className="object-cover"
                        />
                      ) : (
                        <UserRound size={18} />
                      )}
                    </span>

                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-bold text-slate-900">
                        {session.user.name || "My account"}
                      </span>
                      <span className="block text-xs capitalize text-slate-500">
                        {role} account
                      </span>
                    </span>

                    <ChevronDown
                      size={17}
                      className={`transition-transform ${
                        profileOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>

                  {profileOpen && (
                    <div
                      role="menu"
                      className="ml-3 mt-1 rounded-xl border border-slate-100 bg-slate-50 p-2"
                    >
                      <Link
                        role="menuitem"
                        href={myProfileHref}
                        onClick={() => {
                          setProfileOpen(false);
                          setMobileOpen(false);
                        }}
                        className="flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-semibold text-slate-700 hover:bg-white"
                      >
                        <Settings2 size={18} />
                        Profile
                      </Link>

                      <button
                        type="button"
                        role="menuitem"
                        onClick={handleSignOut}
                        disabled={isSigningOut}
                        className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left text-sm font-semibold text-rose-600 hover:bg-white disabled:opacity-50"
                      >
                        <LogOut size={18} />
                        {isSigningOut ? "Logging out..." : "Logout"}
                      </button>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="grid shrink-0 grid-cols-2 gap-3 pt-2">
                <Link
                  href="/sign-in"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-full border border-slate-200 px-4 py-3 text-center text-sm font-bold text-slate-700"
                >
                  Login
                </Link>

                <Link
                  href="/sign-up"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-full bg-emerald-700 px-4 py-3 text-center text-sm font-bold text-white"
                >
                  Register
                </Link>
              </div>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
