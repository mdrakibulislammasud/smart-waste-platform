import { Badge } from "@/components/ui/badge";
import type { ComponentProps } from "react";
type Status = "REQUESTED" | "APPROVED" | "REJECTED" | "SCHEDULED" | "COLLECTED" | "AWAITING_PAYMENT" | "NO_PAYMENT_DUE" | "PAID" | "COMPLETED" | "CANCELLED" | "UNPAID" | "PENDING" | "FAILED" | "NOT_REQUIRED";
const variants: Record<Status, NonNullable<ComponentProps<typeof Badge>["variant"]>> = {
  REQUESTED: "info", APPROVED: "success", REJECTED: "danger", SCHEDULED: "info", COLLECTED: "info",
  AWAITING_PAYMENT: "warning", NO_PAYMENT_DUE: "info", PAID: "success", COMPLETED: "success", CANCELLED: "default",
  UNPAID: "warning", PENDING: "info", FAILED: "danger", NOT_REQUIRED: "info",
};
export function StatusBadge({ status, className }: { status: string; className?: string }) { const key = status.toUpperCase() as Status; return <Badge variant={variants[key] ?? "default"} className={className}>{status.replaceAll("_", " ")}</Badge>; }
