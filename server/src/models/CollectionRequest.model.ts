import mongoose, { type InferSchemaType, type Model } from "mongoose";

const { Schema } = mongoose;
import {
  PAYMENT_STATUSES,
  PROCESSING_STATUSES,
  REQUEST_STATUSES,
} from "../constants/statuses.js";

const requestItemSchema = new Schema(
  {
    category: { type: Schema.Types.ObjectId, ref: "Category", required: true },
    // Snapshot preserves the agreed category identity and rate if the category changes later.
    categorySnapshotName: { type: String, required: true, trim: true, maxlength: 100 },
    description: { type: String, trim: true, maxlength: 500, default: "" },
    unitPrice: { type: Number, required: true, min: 0 },
    estimatedWeight: { type: Number, required: true, min: 0.001 },
    actualWeight: { type: Number, min: 0, default: null },
    recyclableWeight: { type: Number, min: 0, default: 0 },
    nonRecyclableWeight: { type: Number, min: 0, default: 0 },
    processingStatus: {
      type: String,
      enum: PROCESSING_STATUSES,
      default: "PENDING",
      required: true,
    },
    recyclingCenter: { type: Schema.Types.ObjectId, ref: "RecyclingCenter", default: null },
    processingNotes: { type: String, trim: true, maxlength: 1000, default: "" },
    wasteImage: { type: String, trim: true, default: "" },
  },
  { _id: true },
);

const scheduleSchema = new Schema(
  {
    preferredDate: { type: Date, required: true },
    preferredTimeSlot: { type: String, required: true, trim: true },
    confirmedDate: { type: Date, default: null },
    confirmedTimeSlot: { type: String, trim: true, default: "" },
    collectedAt: { type: Date, default: null },
  },
  { _id: false },
);

const feesSchema = new Schema(
  {
    estimatedCollectionFee: { type: Number, required: true, min: 0 },
    finalCollectionFee: { type: Number, min: 0, default: null },
    serviceFee: { type: Number, min: 0, default: 0 },
    discount: { type: Number, min: 0, default: 0 },
    currency: { type: String, default: "BDT", uppercase: true, minlength: 3, maxlength: 3 },
  },
  { _id: false },
);

const timelineEntrySchema = new Schema(
  {
    status: { type: String, enum: REQUEST_STATUSES, required: true },
    note: { type: String, trim: true, maxlength: 1000, default: "" },
    changedBy: { type: Schema.Types.ObjectId, required: true, ref: "user" },
    changedAt: { type: Date, default: Date.now, required: true },
  },
  { _id: false },
);

const collectionRequestSchema = new Schema(
  {
    requestNumber: { type: String, required: true, unique: true, index: true, trim: true },
    customer: { type: Schema.Types.ObjectId, required: true, ref: "user", index: true },
    area: { type: Schema.Types.ObjectId, ref: "Area", required: true, index: true },
    items: { type: [requestItemSchema], required: true, validate: [(v: unknown[]) => v.length > 0, "At least one waste item is required"] },
    pickupAddress: { type: String, required: true, trim: true, maxlength: 1000 },
    additionalInstructions: { type: String, trim: true, maxlength: 1000, default: "" },
    status: { type: String, enum: REQUEST_STATUSES, default: "REQUESTED", required: true, index: true },
    paymentStatus: { type: String, enum: PAYMENT_STATUSES, default: "UNPAID", required: true, index: true },
    operator: { type: Schema.Types.ObjectId, ref: "user", default: null, index: true },
    schedule: { type: scheduleSchema, required: true },
    fees: { type: feesSchema, required: true },
    timeline: { type: [timelineEntrySchema], default: [] },
    rejectionReason: { type: String, trim: true, maxlength: 1000, default: "" },
    collectionNotes: { type: String, trim: true, maxlength: 2000, default: "" },
    collectionProofImage: { type: String, trim: true, default: "" },
  },
  { timestamps: true, versionKey: false },
);

collectionRequestSchema.index({ customer: 1, createdAt: -1 });
// Speeds up customer dashboard status summaries and recent-request filtering.
collectionRequestSchema.index({ customer: 1, status: 1, createdAt: -1 });
collectionRequestSchema.index({ operator: 1, status: 1, createdAt: -1 });
collectionRequestSchema.index({ status: 1, paymentStatus: 1, createdAt: -1 });
collectionRequestSchema.index({ area: 1, status: 1, createdAt: -1 });

export type CollectionRequestDocument = InferSchemaType<typeof collectionRequestSchema>;
export const CollectionRequest =
  (mongoose.models.CollectionRequest as Model<CollectionRequestDocument> | undefined) ??
  mongoose.model<CollectionRequestDocument>("CollectionRequest", collectionRequestSchema);
