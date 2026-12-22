import { Types } from "mongoose";
import { ALLOWED_REQUEST_TRANSITIONS, type RequestStatus } from "../constants/statuses.js";
import { CollectionRequest } from "../models/CollectionRequest.model.js";
import { Notification } from "../models/Notification.model.js";

const notificationMeta: Record<RequestStatus, { title: string; message: (number: string) => string; type: "REQUEST_CREATED" | "REQUEST_APPROVED" | "REQUEST_REJECTED" | "PICKUP_SCHEDULED" | "WASTE_COLLECTED" | "PAYMENT_COMPLETED" | "RECYCLING_COMPLETED" | "GENERAL" }> = {
  REQUESTED: { title: "Request submitted", message: (n) => `${n} was submitted.`, type: "REQUEST_CREATED" },
  APPROVED: { title: "Request approved", message: (n) => `${n} has been approved and an operator assigned.`, type: "REQUEST_APPROVED" },
  REJECTED: { title: "Request rejected", message: (n) => `${n} was rejected. Review the rejection reason in request details.`, type: "REQUEST_REJECTED" },
  SCHEDULED: { title: "Pickup scheduled", message: (n) => `${n} now has a confirmed pickup schedule.`, type: "PICKUP_SCHEDULED" },
  COLLECTED: { title: "Waste collected", message: (n) => `Collection for ${n} has been recorded.`, type: "WASTE_COLLECTED" },
  AWAITING_PAYMENT: { title: "Payment available", message: (n) => `Final fee for ${n} is ready for payment.`, type: "GENERAL" },
  PAID: { title: "Payment received", message: (n) => `Payment for ${n} has been confirmed.`, type: "PAYMENT_COMPLETED" },
  COMPLETED: { title: "Request completed", message: (n) => `${n} has been completed.`, type: "RECYCLING_COMPLETED" },
  CANCELLED: { title: "Request cancelled", message: (n) => `${n} has been cancelled.`, type: "GENERAL" },
};

/** Persists a valid lifecycle transition and notifies the customer and assigned operator. */
export async function transitionStatus(
  request: InstanceType<typeof CollectionRequest>,
  nextStatus: RequestStatus,
  actorId: Types.ObjectId,
  note: string,
): Promise<void> {
  const current = request.status as RequestStatus;
  if (!ALLOWED_REQUEST_TRANSITIONS[current]?.includes(nextStatus)) {
    throw Object.assign(new Error(`Transition ${current} → ${nextStatus} is not allowed.`), { status: 409 });
  }
  const changedAt = new Date();
  request.status = nextStatus;
  request.timeline.push({ status: nextStatus, note, changedBy: actorId, changedAt });
  await request.save();

  // Notify only the people who need to act on or know about this lifecycle step.
  // In particular, approval is sent to the Customer and the newly assigned Operator;
  // routine request progress must not create duplicate operational alerts for every Admin.
  const recipients = new Map<string, Types.ObjectId>();
  const addRecipient = (id: Types.ObjectId) => recipients.set(String(id), id);
  switch (nextStatus) {
    case "APPROVED":
      addRecipient(request.customer as Types.ObjectId);
      if (request.operator) addRecipient(request.operator as Types.ObjectId);
      break;
    case "REQUESTED":
    case "REJECTED":
    case "SCHEDULED":
    case "COLLECTED":
    case "AWAITING_PAYMENT":
    case "PAID":
    case "COMPLETED":
    case "CANCELLED":
      addRecipient(request.customer as Types.ObjectId);
      break;
  }
  const meta = notificationMeta[nextStatus];
  const docs = [...recipients.values()].map((recipient) => ({
    recipient, title: meta.title, message: `${meta.message(request.requestNumber)} ${note}`.trim(),
    type: meta.type, collectionRequest: request._id,
  }));
  // Notifications are a side effect, not part of the business-state commit.
  // A notification outage must never turn a successfully persisted transition
  // into an API failure that encourages clients to repeat the action.
  try {
    if (docs.length) await Notification.insertMany(docs, { ordered: false });
  } catch (error) {
    console.error("Request status saved, but notification delivery failed:", error);
  }
}
