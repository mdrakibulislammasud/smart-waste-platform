import mongoose, { type InferSchemaType, type Model } from "mongoose";

const { Schema } = mongoose;

const areaSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    cityOrDistrict: { type: String, required: true, trim: true, maxlength: 120 },
    description: { type: String, trim: true, maxlength: 500, default: "" },
    isActive: { type: Boolean, default: true, index: true },
  },
  { timestamps: true, versionKey: false },
);

areaSchema.index({ name: 1, cityOrDistrict: 1 }, { unique: true });

export type AreaDocument = InferSchemaType<typeof areaSchema>;
export const Area =
  (mongoose.models.Area as Model<AreaDocument> | undefined) ??
  mongoose.model<AreaDocument>("Area", areaSchema);
