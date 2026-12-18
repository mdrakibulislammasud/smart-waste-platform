import mongoose, { type InferSchemaType, type Model } from "mongoose";

const { Schema } = mongoose;

const notificationSchema = new Schema(
  {
    recipient: { type: Schema.Types.ObjectId, ref: "user", required: true, index: true },
    title: { type: String, required: true, trim: true, maxlength: 160 },
    message: { type: String, required: true, trim: true, maxlength: 1000 },
    type: {
      type: String,
      enum: [
        "REQUEST_CREATED",
        "REQUEST_APPROVED",
        "REQUEST_REJECTED",
        "PICKUP_SCHEDULED",
        "WASTE_COLLECTED",
        "PAYMENT_COMPLETED",
        "RECYCLING_COMPLETED",
        "OPERATOR_ASSIGNED",
        "GENERAL",
      ],
      default: "GENERAL",
    },
    collectionRequest: { type: Schema.Types.ObjectId, ref: "CollectionRequest", default: null },
    isRead: { type: Boolean, default: false, index: true },
    readAt: { type: Date, default: null },
  },
  { timestamps: true, versionKey: false },
);

notificationSchema.index({ recipient: 1, createdAt: -1 });
// Supports the unread badge count without scanning all notifications for a user.
notificationSchema.index({ recipient: 1, isRead: 1 });

export type NotificationDocument = InferSchemaType<typeof notificationSchema>;
export const Notification =
  (mongoose.models.Notification as Model<NotificationDocument> | undefined) ??
  mongoose.model<NotificationDocument>("Notification", notificationSchema);
