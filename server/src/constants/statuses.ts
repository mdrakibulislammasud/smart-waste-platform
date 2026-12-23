/**
 * Canonical domain states. Request lifecycle and payment lifecycle are
 * intentionally separate; do not infer one from the other.
 */
export const REQUEST_STATUSES = [
  "REQUESTED",
  "APPROVED",
  "REJECTED",
  "SCHEDULED",
  "COLLECTED",
  "AWAITING_PAYMENT",
  "NO_PAYMENT_DUE",
  "PAID",
  "COMPLETED",
  "CANCELLED",
] as const;

export type RequestStatus = (typeof REQUEST_STATUSES)[number];

export const PAYMENT_STATUSES = ["UNPAID", "PENDING", "PAID", "FAILED", "NOT_REQUIRED"] as const;
export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];

export const PROCESSING_STATUSES = ["PENDING", "PROCESSED"] as const;
export type ProcessingStatus = (typeof PROCESSING_STATUSES)[number];

export const PAYMENT_TRANSACTION_STATUSES = ["PENDING", "PAID", "FAILED", "CANCELLED"] as const;
export type PaymentTransactionStatus = (typeof PAYMENT_TRANSACTION_STATUSES)[number];

/**
 * Allowed request-state transitions from the assignment workflow.
 * Authorization (who may perform a transition) must also be enforced in
 * the service/controller layer; this map is not an authorization policy.
 */
export const ALLOWED_REQUEST_TRANSITIONS: Readonly<
  Record<RequestStatus, readonly RequestStatus[]>
> = {
  REQUESTED: ["APPROVED", "REJECTED", "CANCELLED"],
  APPROVED: ["SCHEDULED", "REJECTED", "CANCELLED"],
  REJECTED: [],
  SCHEDULED: ["COLLECTED", "REJECTED", "CANCELLED"],
  COLLECTED: ["AWAITING_PAYMENT"],
  AWAITING_PAYMENT: ["PAID", "NO_PAYMENT_DUE"],
  NO_PAYMENT_DUE: ["COMPLETED"],
  PAID: ["COMPLETED"],
  COMPLETED: [],
  CANCELLED: [],
};

export function canTransitionRequest(
  current: RequestStatus,
  next: RequestStatus,
): boolean {
  return ALLOWED_REQUEST_TRANSITIONS[current].includes(next);
}
