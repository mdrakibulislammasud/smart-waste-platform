import type { ReactNode } from "react";
import { requireRole } from "@/lib/require-role";
import { DashboardShell } from "@/components/dashboard/DashboardShell";

export default async function OperatorLayout({ children }: { children: ReactNode }) {
  await requireRole(["operator"]);
  return <DashboardShell role="operator">{children}</DashboardShell>;
}
