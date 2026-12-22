
"use client";

import type { ReactNode } from "react";
import Link from "next/link";

import { authClient } from "@/lib/auth-client";
import { isUserRole, ROLE_HOME } from "@/lib/role-routing";

type Props = {
  children: ReactNode;
  className: string;
  categoryId?: string;
};

export function RequestCollectionCTA({
  children,
  className,
  categoryId,
}: Props) {
  const { data: session, isPending } = authClient.useSession();

  // Wait until authentication status is checked
  if (isPending) {
    return (
      <span
        aria-label="Checking account..."
        className={`${className} cursor-wait opacity-60`}
      >
        {children}
      </span>
    );
  }

  // Logged-out users go to registration
  let destination = "/sign-up";

  if (session) {
    const role: unknown = session.user.role;

    if (!isUserRole(role)) {
      destination = "/unauthorized";
    } else if (role === "customer") {
      destination = "/dashboard/request-pickup";
    } else {
      destination = ROLE_HOME[role];
    }
  }

  if (categoryId && destination === "/dashboard/request-pickup") {
    destination = `${destination}?categoryId=${encodeURIComponent(categoryId)}`;
  }

  return (
    <Link href={destination} className={className}>
      {children}
    </Link>
  );
}
