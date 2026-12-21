import type { ReactNode } from "react";
import { requireRole } from "@/lib/require-role";
import { DashboardShell } from "@/components/dashboard/DashboardShell";

export default async function CustomerDashboardLayout({ children }: { children: ReactNode }) {
  await requireRole(["customer"]);
  return <DashboardShell role="customer">{children}</DashboardShell>;
}
