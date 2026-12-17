import mongoose, { type InferSchemaType, type Model } from "mongoose";

const { Schema } = mongoose;

const recyclingCenterSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 160 },
    address: { type: String, required: true, trim: true, maxlength: 500 },
    area: { type: Schema.Types.ObjectId, ref: "Area", required: true, index: true },
    acceptedCategories: [{ type: Schema.Types.ObjectId, ref: "Category" }],
    contactPhone: { type: String, trim: true, default: "" },
    isActive: { type: Boolean, default: true, index: true },
  },
  { timestamps: true, versionKey: false },
);

export type RecyclingCenterDocument = InferSchemaType<typeof recyclingCenterSchema>;
export const RecyclingCenter =
  (mongoose.models.RecyclingCenter as Model<RecyclingCenterDocument> | undefined) ??
  mongoose.model<RecyclingCenterDocument>("RecyclingCenter", recyclingCenterSchema);
