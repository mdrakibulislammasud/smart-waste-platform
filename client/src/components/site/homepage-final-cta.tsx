"use client";

import Link from "next/link";
import { ArrowUpRight, ClipboardList, LayoutDashboard } from "lucide-react";

import { authClient } from "@/lib/auth-client";
import { isUserRole, ROLE_HOME } from "@/lib/role-routing";

export function HomepageFinalCTA() {
  const { data: session, isPending } = authClient.useSession();

  let heading = "Let’s make your next pickup count.";
  let description = "Create your account and take the first step towards cleaner, more responsible collection.";
  let actionLabel = "Get started today";
  let destination = "/sign-up";
  let actionIcon = <ArrowUpRight size={17} />;

  if (isPending) {
    heading = "Welcome to EcoCollect.";
    description = "Checking your account so we can take you to the right place.";
    actionLabel = "Checking account…";
    destination = "";
  } else if (session) {
    const role: unknown = session.user.role;

    if (!isUserRole(role)) {
      heading = "Your account needs attention.";
      description = "We couldn’t identify your account role. Please contact an administrator.";
      actionLabel = "Continue";
      destination = "/unauthorized";
    } else if (role === "customer") {
      heading = "Ready for your next pickup?";
      description = "Your account is ready. Request a collection and manage your upcoming pickups from your customer dashboard.";
      actionLabel = "Request a pickup";
      destination = "/dashboard/request-pickup";
      actionIcon = <ClipboardList size={17} />;
    } else {
      heading = "Welcome back to EcoCollect.";
      description = "Continue to your workspace to manage collection operations and platform activity.";
      actionLabel = "Open dashboard";
      destination = ROLE_HOME[role];
      actionIcon = <LayoutDashboard size={17} />;
    }
  }

  return (
    <section className="pb-16 sm:pb-20">
      <div className="container-page">
        <div className="relative overflow-hidden rounded-[2rem] bg-emerald-700 px-6 py-14 text-center text-white sm:rounded-[2.5rem] sm:px-14">
          <div className="absolute -left-12 -top-24 size-64 rounded-full border-[40px] border-white/5" />
          <div className="absolute -bottom-32 -right-10 size-80 rounded-full border-[55px] border-white/5" />
          <div className="relative mx-auto max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[.22em] text-emerald-200">
              {session ? "Your EcoCollect workspace" : "Ready to make a difference?"}
            </p>
            <h2 className="mt-4 text-3xl font-black tracking-tight sm:text-5xl">{heading}</h2>
            <p className="mt-5 leading-7 text-emerald-100/80">{description}</p>
            {isPending ? (
              <span aria-live="polite" className="mt-8 inline-flex cursor-wait items-center justify-center rounded-full bg-white/80 px-7 py-4 text-sm font-extrabold text-emerald-800">
                {actionLabel}
              </span>
            ) : (
              <Link href={destination} className="mt-8 inline-flex items-center justify-center gap-2 rounded-full bg-white px-7 py-4 text-sm font-extrabold text-emerald-800 transition hover:-translate-y-1 hover:bg-emerald-50">
                {actionLabel} {actionIcon}
              </Link>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
