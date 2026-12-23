import { Router, type NextFunction, type Request, type Response } from "express";
import multer from "multer";
import { fileTypeFromBuffer } from "file-type";
import mongoose, { Types } from "mongoose";
import { z } from "zod";
import { CollectionRequest } from "../models/CollectionRequest.model.js";
import { RecyclingCenter } from "../models/RecyclingCenter.model.js";
import { Notification } from "../models/Notification.model.js";
import { authenticateBearerToken, requireRole } from "../middleware/auth.middleware.js";
import { isTrustedCloudinaryImageUrl, uploadWasteImage } from "../config/cloudinary.js";
import { transitionStatus } from "../services/request-status.service.js";
import { REQUEST_STATUSES } from "../constants/statuses.js";

export const operatorRouter = Router();
operatorRouter.use(authenticateBearerToken, requireRole("operator"));
const asyncRoute = (fn: (req: Request, res: Response) => Promise<unknown>) => (req: Request, res: Response, next: NextFunction) => { void fn(req, res).catch(next); };
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024, files: 1 } });
const idSchema = z.string().refine((v) => Types.ObjectId.isValid(v), "Invalid request id.");
const objectId = (id: string) => new Types.ObjectId(id);
const httpError = (message: string, status: number) => Object.assign(new Error(message), { status });

operatorRouter.get("/requests", asyncRoute(async (req, res) => {
  const query = z.object({
    search: z.string().trim().max(100).default(""),
    status: z.union([z.literal("all"), z.enum(REQUEST_STATUSES)]).default("all"),
    sort: z.enum(["newest", "oldest"]).default("newest"),
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(50).default(10),
  }).safeParse(req.query);
  if (!query.success) throw httpError("Invalid request filters.", 400);
  const { search, status, sort, page, limit } = query.data;
  const filter: Record<string, unknown> = { operator: objectId(req.user!.id) };
  if (status !== "all") filter.status = status;
  if (search) {
    const safe = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const db = mongoose.connection.db;
    const matchingUsers = db ? await db.collection("user").find(
      { name: { $regex: safe, $options: "i" } }, { projection: { _id: 1 }, limit: 200 },
    ).toArray() : [];
    filter.$or = [
      { requestNumber: { $regex: safe, $options: "i" } },
      { customer: { $in: matchingUsers.map((user) => user._id) } },
    ];
  }
  const [items, total] = await Promise.all([
    CollectionRequest.find(filter).populate("area", "name cityOrDistrict")
      .sort({ createdAt: sort === "oldest" ? 1 : -1 }).skip((page - 1) * limit).limit(limit).lean(),
    CollectionRequest.countDocuments(filter),
  ]);
  const db = mongoose.connection.db;
  const customerIds = items.map((item) => item.customer);
  const customers = db && customerIds.length ? await db.collection("user").find(
    { _id: { $in: customerIds } }, { projection: { name: 1 } },
  ).toArray() : [];
  const names = new Map(customers.map((customer) => [String(customer._id), String(customer.name ?? "Customer")]));
  res.json({ items: items.map((item) => ({ ...item, customerName: names.get(String(item.customer)) ?? "Customer" })), pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } });
}));

operatorRouter.get("/requests/:id", asyncRoute(async (req, res) => {
  const id = idSchema.parse(req.params.id);
  const item = await CollectionRequest.findOne({ _id: id, operator: objectId(req.user!.id) })
    .populate("area", "name cityOrDistrict").lean();
  if (!item) throw httpError("Assigned request not found.", 404);
  const db = mongoose.connection.db;
  const customerId = item.customer instanceof Types.ObjectId ? item.customer : objectId(String(item.customer));
  const customer = db ? await db.collection("user").findOne({ _id: customerId }, { projection: { name: 1, email: 1, phone: 1 } }) : null;
  res.json({ item: { ...item, customer: customer ? { name: customer.name, email: customer.email, phone: customer.phone } : null } });
}));

operatorRouter.patch("/requests/:id/schedule", asyncRoute(async (req, res) => {
  const id = idSchema.parse(req.params.id);
  const body = z.object({ confirmedDate: z.string().datetime(), confirmedTimeSlot: z.string().trim().min(2).max(80) }).parse(req.body);
  const item = await CollectionRequest.findOne({ _id: id, operator: objectId(req.user!.id) });
  if (!item) throw httpError("Assigned request not found.", 404);
  if (item.status !== "APPROVED") throw httpError("Only approved requests can be scheduled.", 409);
  if (new Date(body.confirmedDate).getTime() < new Date().setHours(0, 0, 0, 0)) throw httpError("Confirmed pickup date cannot be in the past.", 400);
  item.schedule.confirmedDate = new Date(body.confirmedDate);
  item.schedule.confirmedTimeSlot = body.confirmedTimeSlot;
  await transitionStatus(item, "SCHEDULED", objectId(req.user!.id), `Pickup confirmed for ${new Date(body.confirmedDate).toLocaleDateString("en-BD")} (${body.confirmedTimeSlot}).`);
  res.json({ item, message: "Pickup schedule confirmed." });
}));

operatorRouter.post("/requests/:id/collect", asyncRoute(async (req, res) => {
  const id = idSchema.parse(req.params.id);
  const body = z.object({
    weights: z.array(z.object({ itemId: z.string().refine((v) => Types.ObjectId.isValid(v)), actualWeight: z.number().min(0).max(100_000) })).min(1),
    collectionNotes: z.string().trim().max(2000).optional().default(""),
    proofImage: z.union([z.literal(""), z.string().url().max(2000).refine(isTrustedCloudinaryImageUrl, "Collection proof images must be uploaded through EcoCollect.")]).optional().default(""),
  }).parse(req.body);
  const item = await CollectionRequest.findOne({ _id: id, operator: objectId(req.user!.id) });
  if (!item) throw httpError("Assigned request not found.", 404);
  const isZeroFeeCorrection = item.status === "AWAITING_PAYMENT"
    && item.paymentStatus === "UNPAID"
    && Number(item.fees.finalCollectionFee ?? 0) === 0;
  if (item.status !== "SCHEDULED" && !isZeroFeeCorrection) {
    throw httpError("Only scheduled requests can be collected. A zero-fee unpaid collection may be corrected by its assigned operator.", 409);
  }
  if (new Set(body.weights.map((w) => w.itemId)).size !== body.weights.length || body.weights.length !== item.items.length) throw httpError("Provide an actual weight for every selected waste category exactly once.", 400);
  let totalActualWeight = 0;
  for (const weight of body.weights) {
    const wasteItem = item.items.id(weight.itemId);
    if (!wasteItem) throw httpError("A submitted waste item does not belong to this request.", 400);
    if (!Number.isFinite(weight.actualWeight) || weight.actualWeight < 0) {
      throw httpError("Enter a valid actual weight for every waste category.", 400);
    }
    wasteItem.actualWeight = weight.actualWeight;
    totalActualWeight += weight.actualWeight;
  }
  // Do not finalize a collection when every category is zero. Empty form fields
  // must be rejected by the client; this server-side guard prevents a BDT 0 fee.
  if (totalActualWeight <= 0) {
    throw httpError("Total actual collected weight must be greater than 0 kg. Enter the real collected weight for at least one category.", 400);
  }
  item.collectionNotes = body.collectionNotes;
  item.collectionProofImage = body.proofImage;
  if (!isZeroFeeCorrection) item.schedule.collectedAt = new Date();
  const finalCollectionFee = Number(item.items.reduce((sum, waste) => sum + Number(waste.actualWeight ?? 0) * waste.unitPrice, 0).toFixed(2));
  item.fees.finalCollectionFee = finalCollectionFee;

  if (isZeroFeeCorrection) {
    const note = `Operator corrected the actual collected weights. Final fee recalculated as BDT ${finalCollectionFee.toFixed(2)} using actual weights and saved unit prices.`;
    item.timeline.push({ status: "AWAITING_PAYMENT", note, changedBy: objectId(req.user!.id), changedAt: new Date() });
    await item.save();
    if (finalCollectionFee === 0) {
      item.paymentStatus = "NOT_REQUIRED";
      await transitionStatus(item, "NO_PAYMENT_DUE", objectId(req.user!.id), "No payment was due because the final collection fee is BDT 0.00.");
    } else {
      try {
        await Notification.create({ recipient: item.customer, title: "Collection fee corrected", message: `${item.requestNumber}: ${note}`, type: "GENERAL", collectionRequest: item._id });
      } catch (error) {
        console.error("Collection fee correction saved, but notification delivery failed:", error);
      }
    }
    res.json({ item, message: finalCollectionFee === 0 ? "Actual weights corrected. No payment is due for this collection." : "Actual weights corrected. The final fee has been recalculated." });
    return;
  }

  await transitionStatus(item, "COLLECTED", objectId(req.user!.id), "Operator recorded actual collected weights.");
  await transitionStatus(item, "AWAITING_PAYMENT", objectId(req.user!.id), `Final collection fee calculated as BDT ${finalCollectionFee.toFixed(2)} using actual weights and saved unit prices.`);
  if (finalCollectionFee === 0) {
    item.paymentStatus = "NOT_REQUIRED";
    await transitionStatus(item, "NO_PAYMENT_DUE", objectId(req.user!.id), "No payment was due because the final collection fee is BDT 0.00.");
  }
  res.json({ item, message: finalCollectionFee === 0 ? "Collection recorded. No payment is due." : "Collection recorded. Final fee is ready for payment." });
}));



// Paid requests awaiting waste sorting and recycling.
operatorRouter.get("/recycling", asyncRoute(async (req, res) => {
  const operatorId = objectId(req.user!.id);
  const [items, centers] = await Promise.all([
    CollectionRequest.find({ operator: operatorId, $or: [{ paymentStatus: "PAID", status: "PAID" }, { paymentStatus: "NOT_REQUIRED", status: "NO_PAYMENT_DUE" }] })
      .populate("area", "name cityOrDistrict")
      .populate("items.recyclingCenter", "name address")
      .sort({ updatedAt: 1 }).lean(),
    RecyclingCenter.find({ isActive: true }).select("name address area acceptedCategories").sort({ name: 1 }).lean(),
  ]);
  res.json({ items, centers });
}));

operatorRouter.patch("/requests/:id/recycling/:itemId", asyncRoute(async (req, res) => {
  const id = idSchema.parse(req.params.id);
  const itemId = idSchema.parse(req.params.itemId);
  const body = z.object({
    recyclableWeight: z.number().min(0).max(100_000),
    nonRecyclableWeight: z.number().min(0).max(100_000),
    recyclingCenterId: z.string().refine((value) => value === "" || Types.ObjectId.isValid(value)).optional().default(""),
    processingNotes: z.string().trim().max(1000).optional().default(""),
    processingStatus: z.enum(["PENDING", "PROCESSED"]).optional().default("PENDING"),
  }).parse(req.body);
  const request = await CollectionRequest.findOne({ _id: id, operator: objectId(req.user!.id), $or: [{ status: "PAID", paymentStatus: "PAID" }, { status: "NO_PAYMENT_DUE", paymentStatus: "NOT_REQUIRED" }] });
  if (!request) throw httpError("Paid assigned request not found.", 404);
  const waste = request.items.id(itemId);
  if (!waste) throw httpError("Waste category does not belong to this request.", 404);
  if (waste.actualWeight == null) throw httpError("Actual collected weight is missing for this category.", 409);
  const total = body.recyclableWeight + body.nonRecyclableWeight;
  if (Math.abs(total - waste.actualWeight) > 0.01) {
    throw httpError(`Recyclable + non-recyclable weight must equal actual weight (${waste.actualWeight} kg).`, 400);
  }
  let centerId: Types.ObjectId | null = null;
  if (body.recyclingCenterId) {
    const center = await RecyclingCenter.findOne({ _id: body.recyclingCenterId, isActive: true });
    if (!center) throw httpError("Selected recycling center is unavailable or inactive.", 400);
    if (center.acceptedCategories.length && !center.acceptedCategories.some((category) => String(category) === String(waste.category))) {
      throw httpError("This recycling center does not accept the selected waste category.", 400);
    }
    centerId = center._id;
  }
  // Update only the requested item in one database operation. This avoids
  // saving a stale whole-request document over another concurrent operator action.
  const updateResult = await CollectionRequest.updateOne(
    {
      _id: request._id,
      operator: objectId(req.user!.id),
      $or: [{ status: "PAID", paymentStatus: "PAID" }, { status: "NO_PAYMENT_DUE", paymentStatus: "NOT_REQUIRED" }],
      "items._id": itemId,
      [`items.${request.items.indexOf(waste)}.actualWeight`]: { $ne: null },
    },
    {
      $set: {
        "items.$.recyclableWeight": body.recyclableWeight,
        "items.$.nonRecyclableWeight": body.nonRecyclableWeight,
        "items.$.recyclingCenter": centerId,
        "items.$.processingNotes": body.processingNotes,
        "items.$.processingStatus": body.processingStatus,
      },
    },
    { runValidators: true },
  );
  if (updateResult.matchedCount !== 1) {
    throw httpError("This recycling record changed or the request is no longer available. Refresh and try again.", 409);
  }
  const updated = await CollectionRequest.findById(request._id).populate("items.recyclingCenter", "name address").lean();
  res.json({ item: updated, message: "Recycling information saved." });
}));

operatorRouter.post("/requests/:id/complete", asyncRoute(async (req, res) => {
  const id = idSchema.parse(req.params.id);
  const request = await CollectionRequest.findOne({ _id: id, operator: objectId(req.user!.id), $or: [{ status: "PAID", paymentStatus: "PAID" }, { status: "NO_PAYMENT_DUE", paymentStatus: "NOT_REQUIRED" }] });
  if (!request) throw httpError("Paid assigned request not found.", 404);
  const pending = request.items.filter((waste) => waste.processingStatus !== "PROCESSED");
  if (pending.length) throw httpError(`Process every waste category before completion. ${pending.length} category/categories remain.`, 409);
  for (const waste of request.items) {
    if (waste.actualWeight == null || Math.abs(Number(waste.recyclableWeight ?? 0) + Number(waste.nonRecyclableWeight ?? 0) - waste.actualWeight) > 0.01) {
      throw httpError(`Recycling weights are incomplete or invalid for ${waste.categorySnapshotName}.`, 409);
    }
  }
  await transitionStatus(
    request,
    "COMPLETED",
    objectId(req.user!.id),
    "All waste categories have been processed and recycling records saved.",
    {
      paymentStatus: request.paymentStatus,
      $expr: {
        $allElementsTrue: {
          $map: {
            input: "$items",
            as: "waste",
            in: {
              $and: [
                { $eq: ["$$waste.processingStatus", "PROCESSED"] },
                { $ne: ["$$waste.actualWeight", null] },
                { $lte: [{ $abs: { $subtract: [{ $add: ["$$waste.recyclableWeight", "$$waste.nonRecyclableWeight"] }, "$$waste.actualWeight"] } }, 0.01] },
              ],
            },
          },
        },
      },
    },
  );
  res.json({ item: request, message: "Request marked as completed." });
}));

operatorRouter.post("/requests/:id/proof-image", (req, res, next) => {
  upload.single("image")(req, res, (error: unknown) => error ? res.status(400).json({ message: error instanceof Error ? error.message : "Invalid image upload." }) : next());
}, asyncRoute(async (req, res) => {
  const id = idSchema.parse(req.params.id);
  const owned = await CollectionRequest.exists({
    _id: id,
    operator: objectId(req.user!.id),
    status: "SCHEDULED",
  });
  if (!owned) throw httpError("Only your scheduled collection requests can receive a proof image.", 404);
  if (!req.file) throw httpError("Choose a proof image.", 400);
  const detected = await fileTypeFromBuffer(req.file.buffer);
  if (!detected || !["image/jpeg", "image/png", "image/webp"].includes(detected.mime)) throw httpError("Only JPG, PNG, or WebP images are accepted.", 400);
  const image = await uploadWasteImage(req.file.buffer);
  res.status(201).json({ image: image.url });
}));
