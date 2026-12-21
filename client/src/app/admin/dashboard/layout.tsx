import type { ReactNode } from "react";
import { requireRole } from "@/lib/require-role";
import { DashboardShell } from "@/components/dashboard/DashboardShell";

export default async function AdminDashboardLayout({ children }: { children: ReactNode }) {
  await requireRole(["admin"]);
  return <DashboardShell role="admin">{children}</DashboardShell>;
}
