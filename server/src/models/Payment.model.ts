import mongoose, { type InferSchemaType } from "mongoose";

const { Schema } = mongoose;
import { PAYMENT_TRANSACTION_STATUSES } from "../constants/statuses.js";

const paymentSchema = new Schema(
  {
    collectionRequest: {
      type: Schema.Types.ObjectId,
      ref: "CollectionRequest",
      required: true,
      index: true,
    },
    customer: { type: Schema.Types.ObjectId, ref: "user", required: true, index: true },
    amount: { type: Number, required: true, min: 0 },
    currency: { type: String, default: "BDT", uppercase: true, minlength: 3, maxlength: 3 },
    provider: { type: String, enum: ["SSLCOMMERZ", "STRIPE"], required: true },
    transactionId: { type: String, trim: true, default: "" },
    providerSessionId: { type: String, trim: true, default: "" },
    status: {
      type: String,
      enum: PAYMENT_TRANSACTION_STATUSES,
      default: "PENDING",
      required: true,
      index: true,
    },
    verifiedAt: { type: Date, default: null },
    gatewayResponse: { type: Schema.Types.Mixed, default: undefined },
    idempotencyKey: { type: String, required: true, trim: true },
  },
  { timestamps: true, versionKey: false },
);

paymentSchema.index({ idempotencyKey: 1 }, { unique: true });
paymentSchema.index({ provider: 1, transactionId: 1 }, { unique: true, partialFilterExpression: { transactionId: { $type: "string", $gt: "" } } });
paymentSchema.index(
  { collectionRequest: 1, status: 1 },
  { unique: true, partialFilterExpression: { status: "PAID" } },
);

export type PaymentDocument = InferSchemaType<typeof paymentSchema>;
export const Payment = mongoose.models.Payment ?? mongoose.model("Payment", paymentSchema);
