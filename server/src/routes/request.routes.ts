import { Router, type NextFunction, type Request, type Response } from "express";
import multer from "multer";
import { fileTypeFromBuffer } from "file-type";
import { randomBytes } from "node:crypto";
import mongoose, { Types, type HydratedDocument } from "mongoose";
import { z } from "zod";
import { Area } from "../models/Area.model.js";
import { Category } from "../models/Category.model.js";
import { CollectionRequest, type CollectionRequestDocument } from "../models/CollectionRequest.model.js";
import { Notification } from "../models/Notification.model.js";
import { REQUEST_STATUSES } from "../constants/statuses.js";
import { authenticateBearerToken, requireRole } from "../middleware/auth.middleware.js";
import { isTrustedCloudinaryImageUrl, uploadWasteImage } from "../config/cloudinary.js";
import { transitionStatus } from "../services/request-status.service.js";

export const requestRouter = Router();
requestRouter.use(authenticateBearerToken, requireRole("customer"));

const asyncRoute = (fn: (req: Request, res: Response) => Promise<unknown>) =>
  (req: Request, res: Response, next: NextFunction) => { void fn(req, res).catch(next); };
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024, files: 1 } });
const idSchema = z.string().refine((value) => Types.ObjectId.isValid(value), "Invalid request id.");
const requestInput = z.object({
  items: z.array(z.object({
    categoryId: z.string().refine((value) => Types.ObjectId.isValid(value), "Invalid category."),
    estimatedWeight: z.number().positive().max(100_000),
    description: z.string().trim().max(500).optional().default(""),
    wasteImage: z.union([z.literal(""), z.string().url().max(2000).refine(isTrustedCloudinaryImageUrl, "Waste images must be uploaded through EcoCollect.")]).optional().default(""),
  })).min(1).max(30),
  areaId: z.string().refine((value) => Types.ObjectId.isValid(value), "Select a valid service area."),
  pickupDistrict: z.string().trim().min(2).max(120),
  pickupAddress: z.string().trim().min(8).max(1000),
  preferredDate: z.string().datetime(),
  preferredTimeSlot: z.string().trim().min(2).max(80),
  additionalInstructions: z.string().trim().max(1000).optional().default(""),
});
const listQuery = z.object({
  search: z.string().trim().max(100).default(""),
  status: z.union([z.literal("all"), z.enum(REQUEST_STATUSES)]).default("all"),
  sort: z.enum(["newest", "oldest"]).default("newest"),
});

function httpError(message: string, status: number) {
  return Object.assign(new Error(message), { status });
}
function normalizeDistrict(value: string): string {
  return value.normalize("NFKC").trim().toLowerCase().replace(/\s+/g, " ");
}
function requestNumber() {
  const date = new Date();
  const ymd = `${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, "0")}${String(date.getDate()).padStart(2, "0")}`;
  return `SW-${ymd}-${randomBytes(4).toString("hex").toUpperCase()}`;
}
function isDuplicateKey(error: unknown): boolean {
  return typeof error === "object" && error !== null && "code" in error && error.code === 11000;
}

requestRouter.get("/areas", asyncRoute(async (_req, res) => {
  const items = await Area.find({ isActive: true }).select("name cityOrDistrict description").sort({ cityOrDistrict: 1, name: 1 }).lean();
  res.json({ items });
}));

requestRouter.post("/images", (req, res, next) => {
  upload.single("image")(req, res, (error: unknown) => {
    if (error) return res.status(400).json({ message: error instanceof Error ? error.message : "Invalid image upload." });
    next();
  });
}, asyncRoute(async (req, res) => {
  if (!req.file) throw httpError("Choose an image to upload.", 400);
  const detected = await fileTypeFromBuffer(req.file.buffer);
  if (!detected || !["image/jpeg", "image/png", "image/webp"].includes(detected.mime)) {
    throw httpError("Only JPG, PNG, or WebP images are accepted.", 400);
  }
  const image = await uploadWasteImage(req.file.buffer);
  res.status(201).json({ image: image.url });
}));

requestRouter.post("/", asyncRoute(async (req, res) => {
  const parsed = requestInput.safeParse(req.body);
  if (!parsed.success) throw httpError(parsed.error.issues.map((issue) => issue.message).join("; "), 400);
  if (!Types.ObjectId.isValid(req.user!.id)) throw httpError("The signed-in user id is invalid for this database.", 401);
  const input = parsed.data;
  if (new Set(input.items.map((item) => item.categoryId)).size !== input.items.length) {
    throw httpError("Each waste category can only be added once.", 400);
  }
  if (input.preferredDate.slice(0, 10) < new Date().toISOString().slice(0, 10)) {
    throw httpError("Preferred pickup date cannot be in the past.", 400);
  }
  const [area, categories] = await Promise.all([
    Area.findOne({ _id: input.areaId, isActive: true }).lean(),
    Category.find({ _id: { $in: [...new Set(input.items.map((item) => item.categoryId))] }, isActive: true }).lean(),
  ]);
  if (!area) throw httpError("This service area is no longer active. Please choose another area.", 400);
  if (normalizeDistrict(area.cityOrDistrict) !== normalizeDistrict(input.pickupDistrict)) {
    throw httpError("The selected service area does not match your pickup district. Please reselect your district.", 400);
  }
  if (categories.length !== new Set(input.items.map((item) => item.categoryId)).size) {
    throw httpError("One or more selected waste categories are unavailable. Refresh and try again.", 400);
  }
  if (categories.some((category) => !(Number(category.pricePerKg) > 0))) {
    throw httpError("A selected waste category has no collection price set yet. Please choose another category or contact the administrator.", 400);
  }
  const categoryMap = new Map(categories.map((category) => [String(category._id), category] as const));
  const requestItems = input.items.map((item) => {
    const category = categoryMap.get(item.categoryId)!;
    return {
      category: category._id,
      categorySnapshotName: category.name,
      description: item.description,
      unitPrice: category.pricePerKg,
      estimatedWeight: item.estimatedWeight,
      wasteImage: item.wasteImage,
    };
  });
  // Fee is always calculated from current active database prices, never client totals.
  const estimatedCollectionFee = Number(requestItems.reduce((sum, item) => sum + item.unitPrice * item.estimatedWeight, 0).toFixed(2));
  if (estimatedCollectionFee < 10) {
    throw httpError("The estimated collection fee must be at least BDT 10.00 so it can be paid online. Please increase the estimated weight.", 400);
  }
  const customerId = new Types.ObjectId(req.user!.id);
  let created: HydratedDocument<CollectionRequestDocument> | null = null;
  for (let attempt = 0; attempt < 4; attempt += 1) {
    try {
      created = await CollectionRequest.create({
        requestNumber: requestNumber(), customer: customerId, area: area._id, items: requestItems,
        pickupAddress: input.pickupAddress,
        additionalInstructions: input.additionalInstructions,
        schedule: { preferredDate: new Date(input.preferredDate), preferredTimeSlot: input.preferredTimeSlot },
        fees: { estimatedCollectionFee, currency: "BDT" },
        status: "REQUESTED", paymentStatus: "UNPAID",
        timeline: [{ status: "REQUESTED", note: "Collection request submitted.", changedBy: customerId, changedAt: new Date() }],
      });
      break;
    } catch (error) {
      if (!isDuplicateKey(error) || attempt === 3) throw error;
    }
  }
  if (!created) throw new Error("Unable to generate a unique request number. Please try again.");

  // Better Auth stores users in the `user` collection; notify every active admin.
  const db = mongoose.connection.db;
  if (db) {
    try {
      const admins = await db.collection("user").find({ role: "admin", isActive: { $ne: false } }, { projection: { _id: 1 } }).toArray();
      if (admins.length) {
        await Notification.insertMany(admins.map((admin) => ({
          recipient: admin._id,
          title: "New collection request",
          message: `${created!.requestNumber} has been submitted and is waiting for review.`,
          type: "REQUEST_CREATED",
          collectionRequest: created!._id,
        })), { ordered: false });
      }
    } catch (error) {
      console.error("Admin notification delivery failed for", created.requestNumber, error);
    }
  }
  res.status(201).json({ item: created, message: "Your pickup request has been submitted." });
}));

requestRouter.get("/", asyncRoute(async (req, res) => {
  const parsed = listQuery.safeParse(req.query);
  if (!parsed.success) throw httpError("Invalid request filters.", 400);
  const { search, status, sort } = parsed.data;
  const filter: Record<string, unknown> = { customer: req.user!.id };
  if (status !== "all") filter.status = status;
  if (search) filter.requestNumber = { $regex: search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" };
  const items = await CollectionRequest.find(filter).populate("area", "name cityOrDistrict").sort({ createdAt: sort === "oldest" ? 1 : -1 }).lean();
  res.json({ items });
}));

requestRouter.get("/:id", asyncRoute(async (req, res) => {
  const id = idSchema.parse(req.params.id);
  const item = await CollectionRequest.findOne({ _id: id, customer: req.user!.id })
    .populate("area", "name cityOrDistrict")
    .populate("items.recyclingCenter", "name address")
    .lean();
  if (!item) throw httpError("Collection request not found.", 404);
  let operator: { name?: string; email?: string; phone?: string } | null = null;
  const db = mongoose.connection.db;
  if (item.operator && db) {
    const operatorId = item.operator instanceof Types.ObjectId ? item.operator : new Types.ObjectId(String(item.operator));
    const user = await db.collection("user").findOne({ _id: operatorId }, { projection: { name: 1, email: 1, phone: 1 } });
    if (user) operator = { name: String(user.name ?? "Operator"), email: user.email ? String(user.email) : undefined, phone: user.phone ? String(user.phone) : undefined };
  }
  res.json({ item: { ...item, operator } });
}));

requestRouter.patch("/:id/cancel", asyncRoute(async (req, res) => {
  const id = idSchema.parse(req.params.id);
  const customerId = new Types.ObjectId(req.user!.id);
  const item = await CollectionRequest.findOne({ _id: id, customer: customerId });
  if (!item) throw httpError("Collection request not found.", 404);
  if (!["REQUESTED", "APPROVED", "SCHEDULED"].includes(item.status)) {
    throw httpError("This request can no longer be cancelled directly. Contact support if you need help.", 409);
  }
  await transitionStatus(item, "CANCELLED", customerId, "Cancelled by customer.", { customer: customerId, operator: item.operator ?? null });
  res.json({ item, message: "Your request has been cancelled." });
}));

