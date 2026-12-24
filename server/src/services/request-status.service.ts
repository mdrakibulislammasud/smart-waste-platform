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

/** Persist a lifecycle transition with a compare-and-set on the observed status.
 * This prevents two requests based on the same stale document from both winning.
 */
export async function transitionStatus(
  request: InstanceType<typeof CollectionRequest>,
  nextStatus: RequestStatus,
  actorId: Types.ObjectId,
  note: string,
  additionalFilter: Record<string, unknown> = {},
): Promise<void> {
  const current = request.status as RequestStatus;
  if (!ALLOWED_REQUEST_TRANSITIONS[current]?.includes(nextStatus)) {
    throw Object.assign(new Error(`Transition ${current} → ${nextStatus} is not allowed.`), { status: 409 });
  }

  const changedAt = new Date();
  const timelineEntry = { status: nextStatus, note, changedBy: actorId, changedAt };
  const snapshot = request.toObject() as Record<string, unknown>;
  delete snapshot._id;
  delete snapshot.createdAt;
  delete snapshot.updatedAt;
  delete snapshot.timeline;
  delete snapshot.__v;

  const result = await CollectionRequest.updateOne(
    { _id: request._id, status: current, ...additionalFilter },
    { $set: { ...snapshot, status: nextStatus }, $push: { timeline: timelineEntry } },
    { runValidators: true },
  );
  if (result.matchedCount !== 1) {
    throw Object.assign(new Error("This request was updated by another action. Refresh and try again."), { status: 409 });
  }

  request.status = nextStatus;
  request.timeline.push(timelineEntry);

  // Notifications are a side effect, not part of the business-state commit.
  const recipients = new Map<string, Types.ObjectId>();
  const addRecipient = (id: Types.ObjectId) => recipients.set(String(id), id);
  switch (nextStatus) {
    case "APPROVED":
      addRecipient(request.customer as Types.ObjectId);
      if (request.operator) addRecipient(request.operator as Types.ObjectId);
      break;
    case "REJECTED":
    case "CANCELLED":
      addRecipient(request.customer as Types.ObjectId);
      if (request.operator) addRecipient(request.operator as Types.ObjectId);
      break;
    case "REQUESTED":
    case "SCHEDULED":
    case "COLLECTED":
    case "AWAITING_PAYMENT":
    case "PAID":
      addRecipient(request.customer as Types.ObjectId);
      // The operator records recycling next.
      if (request.operator) addRecipient(request.operator as Types.ObjectId);
      break;
    case "COMPLETED":
      addRecipient(request.customer as Types.ObjectId);
      break;
  }
  const meta = notificationMeta[nextStatus];
  const docs = [...recipients.values()].map((recipient) => ({
    recipient, title: meta.title, message: `${meta.message(request.requestNumber)} ${note}`.trim(),
    type: meta.type, collectionRequest: request._id,
  }));
  try {
    if (docs.length) await Notification.insertMany(docs, { ordered: false });
  } catch (error) {
    console.error("Request status saved, but notification delivery failed:", error);
  }
}
