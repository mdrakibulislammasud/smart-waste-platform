import { ROLE_HOME, isUserRole } from "@/lib/role-routing";

type LinkableNotification = { type: string; message: string; collectionRequest?: unknown };

/** Where a notification should open for the signed-in role (the exact request, with its actions). */
export function notificationHref(item: LinkableNotification, roleValue: unknown): string {
  const role = isUserRole(roleValue) ? roleValue : "customer";
  const ref = item.collectionRequest;
  const requestId = typeof ref === "string" ? ref : ref && typeof ref === "object" ? (ref as { _id?: string })._id : undefined;
  if (!requestId) return role === "operator" ? "/operator/requests" : ROLE_HOME[role];

  if (role === "admin") return `/admin/requests/${requestId}#admin-actions`; // approve / reject / reassign / cancel panel
  if (role === "operator") {
    if (item.type === "PAYMENT_COMPLETED") return "/operator/recycling"; // paid: ready for sorting & recycling
    return item.type === "REQUEST_APPROVED" ? `/operator/requests/${requestId}#pickup-action` : `/operator/requests/${requestId}`;
  }
  return item.type === "GENERAL" && /final fee|payment/i.test(item.message)
    ? `/dashboard/requests/${requestId}#payment-action`
    : `/dashboard/requests/${requestId}`;
}
