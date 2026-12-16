import type { ReactNode } from "react";
import { requireRole } from "@/lib/require-role";

export default async function OperatorDashboardLayout({ children }: { children: ReactNode }) {
  await requireRole(["operator"]);
  return children;
}
