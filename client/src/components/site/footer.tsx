"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ArrowUpRight,
  Facebook,
  Instagram,
  Leaf,
  Linkedin,
  Mail,
  MapPin,
  Phone,
  Youtube,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { ROLE_HOME, isUserRole } from "@/lib/role-routing";

type Category = {
  _id: string;
  name: string;
};

const socialLinks = [
  {
    label: "Facebook",
    href: "https://www.facebook.com/",
    icon: Facebook,
  },
  {
    label: "Instagram",
    href: "https://www.instagram.com/",
    icon: Instagram,
  },
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/",
    icon: Linkedin,
  },
  {
    label: "YouTube",
    href: "https://www.youtube.com/",
    icon: Youtube,
  },
];

const linkClass =
  "w-fit transition-colors duration-200 hover:text-white";

const SUPPORT_EMAIL = "mdrakibulislammasud2@gmail.com";
const SUPPORT_PHONE = "+8801810430961";

export function Footer() {
  const { data: session } = authClient.useSession();
  const [categories, setCategories] = useState<Category[]>([]);

  useEffect(() => {
    const controller = new AbortController();

    async function loadCategories() {
      try {
        const response = await fetch("/api/categories", {
          signal: controller.signal,
          cache: "no-store",
        });

        if (!response.ok) {
          setCategories([]);
          return;
        }

        const payload = await response.json();

        const validCategories: Category[] = Array.isArray(payload?.items)
          ? payload.items.filter(
              (item: unknown): item is Category =>
                typeof item === "object" &&
                item !== null &&
                "_id" in item &&
                "name" in item &&
                typeof item._id === "string" &&
                typeof item.name === "string",
            )
          : [];

        setCategories(validCategories.slice(0, 5));
      } catch (error) {
        if (error instanceof Error && error.name !== "AbortError") {
          setCategories([]);
        }
      }
    }

    void loadCategories();

    return () => controller.abort();
  }, []);

  const role = isUserRole(session?.user.role)
    ? session.user.role
    : "customer";

  const isSignedIn = Boolean(session?.user);
  const dashboardHref = ROLE_HOME[role];

  const dashboardLabel =
    role === "admin"
      ? "Admin Dashboard"
      : role === "operator"
        ? "Operator Dashboard"
        : "Customer Dashboard";

  return (
    <footer className="bg-[#102b20] text-white">
      {/* Main Footer */}
      <div className="container-page grid grid-cols-1 gap-x-8 gap-y-10 py-12 sm:grid-cols-2 sm:gap-y-12 lg:grid-cols-5 lg:gap-8 lg:py-16">

        {/* Brand & Description */}
        <div className="sm:col-span-2 lg:col-span-1">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-2xl font-extrabold"
            aria-label="EcoCollect home"
          >
            <span className="grid size-10 place-items-center rounded-2xl bg-emerald-500 text-white">
              <Leaf size={22} />
            </span>
            EcoCollect
          </Link>

          <p className="mt-5 max-w-xs text-sm leading-7 text-emerald-100/70">
            A cleaner tomorrow starts with responsible waste collection,
            recycling, and community action. Let&apos;s make sustainable waste
            management simple for every community.
          </p>

          <p className="mt-5 text-xs font-semibold tracking-widest text-emerald-300">
            LESS WASTE. MORE LIFE.
          </p>
        </div>

        {/* Quick Navigation */}
        <div>
          <h2 className="font-bold text-white">Explore</h2>

          <nav
            aria-label="Footer navigation"
            className="mt-5 grid gap-3 text-sm text-emerald-100/70"
          >
            <Link href="/" className={linkClass}>
              Home
            </Link>

            <Link href="/about" className={linkClass}>
              About Us
            </Link>

            <Link href="/services" className={linkClass}>
              Our Services
            </Link>

            <Link
              href="/services#how-it-works"
              className={linkClass}
            >
              How It Works
            </Link>
          </nav>
        </div>

        {/* Dynamic Waste Categories */}
        <div>
          <h2 className="font-bold text-white">Waste Categories</h2>

          <div className="mt-5 grid gap-3 text-sm text-emerald-100/70">
            {categories.length > 0 ? (
              categories.map((category) => (
                <Link
                  key={category._id}
                  href={`/waste-categories?category=${encodeURIComponent(category._id)}`}
                  className={linkClass}
                >
                  {category.name}
                </Link>
              ))
            ) : (
              <Link
                href="/waste-categories"
                className={linkClass}
              >
                Browse All Categories
              </Link>
            )}

            <Link
              href="/waste-categories"
              className="mt-1 inline-flex w-fit items-center gap-1 font-medium text-emerald-300 transition-colors hover:text-white"
            >
              View All Categories
              <ArrowUpRight size={14} />
            </Link>
          </div>
        </div>

        {/* Account & Legal */}
        <div>
          <h2 className="font-bold text-white">Account & Legal</h2>

          <div className="mt-5 grid gap-3 text-sm text-emerald-100/70">
            {isSignedIn ? (
              <Link href={dashboardHref} className={linkClass}>
                {dashboardLabel}
              </Link>
            ) : (
              <>
                <Link href="/sign-in" className={linkClass}>
                  Sign In
                </Link>

                <Link href="/sign-up" className={linkClass}>
                  Create Account
                </Link>
              </>
            )}

            <Link href="/privacy-policy" className={linkClass}>
              Privacy Policy
            </Link>

            <Link href="/terms" className={linkClass}>
              Terms &amp; Conditions
            </Link>
          </div>
        </div>

        {/* Contact & Social Links */}
        <div>
          <h2 className="font-bold text-white">Get in Touch</h2>

          <div className="mt-5 grid gap-4 text-sm text-emerald-100/70">
            <p className="flex items-start gap-3 leading-6">
              <MapPin
                size={17}
                className="mt-1 shrink-0 text-emerald-300"
              />
              <span>Serving communities across Bangladesh</span>
            </p>

            <p className="flex items-start gap-3 break-all leading-6">
              <Mail
                size={17}
                className="mt-1 shrink-0 text-emerald-300"
              />
              <a
                href={`mailto:${SUPPORT_EMAIL}`}
                className="transition-colors hover:text-white"
              >
                {SUPPORT_EMAIL}
              </a>
            </p>

            <p className="flex items-start gap-3 leading-6">
              <Phone
                size={17}
                className="mt-1 shrink-0 text-emerald-300"
              />
              <a
                href={`tel:${SUPPORT_PHONE}`}
                className="transition-colors hover:text-white"
              >
                {SUPPORT_PHONE}
              </a>
            </p>
          </div>

          {/* Social Media */}
          <div className="mt-6">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-emerald-300">
              Follow Us
            </h3>

            <div className="mt-4 flex flex-wrap items-center gap-4 text-emerald-100/70">
              {socialLinks.map(({ label, href, icon: Icon }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Visit ${label}`}
                  title={label}
                  className="inline-flex size-9 items-center justify-center rounded-full border border-white/10 transition-all duration-200 hover:-translate-y-1 hover:border-emerald-400 hover:bg-emerald-500/15 hover:text-emerald-300"
                >
                  <Icon size={18} />
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Copyright */}
      <div className="border-t border-white/10">
        <div className="container-page flex flex-col justify-between gap-3 py-5 text-xs text-emerald-100/50 sm:flex-row sm:items-center">
          <span>
            © {new Date().getFullYear()} EcoCollect. All rights reserved.
          </span>

          <Link
            href="/"
            className="inline-flex w-fit items-center gap-1 transition-colors hover:text-white"
          >
            Building a greener Bangladesh
            <ArrowUpRight size={13} />
          </Link>
        </div>
      </div>
    </footer>
  );
}