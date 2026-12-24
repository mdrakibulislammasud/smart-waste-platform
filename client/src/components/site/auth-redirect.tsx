"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { ROLE_HOME, isUserRole } from "@/lib/role-routing";

/** Sends an already-authenticated user to the dashboard for their role (Customer, Operator or Admin). */
export function AuthRedirect() {
  const router = useRouter();
  const { data } = authClient.useSession();
  const role: unknown = data?.user?.role;

  useEffect(() => {
    if (data?.user && isUserRole(role)) router.replace(ROLE_HOME[role]);
  }, [data?.user, role, router]);

  return null;
}
