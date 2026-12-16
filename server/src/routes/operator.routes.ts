import { Router, type NextFunction, type Request, type Response } from "express";
import multer from "multer";
import { fileTypeFromBuffer } from "file-type";
import mongoose, { Types } from "mongoose";
import { z } from "zod";
import { CollectionRequest } from "../models/CollectionRequest.model.js";
import { Notification } from "../models/Notification.model.js";
import { authenticateBearerToken, requireRole } from "../middleware/auth.middleware.js";
import { uploadWasteImage } from "../config/cloudinary.js";
import { transitionStatus } from "../services/request-status.service.js";

export const operatorRouter = Router();
operatorRouter.use(authenticateBearerToken, requireRole("operator"));
const asyncRoute = (fn: (req: Request, res: Response) => Promise<unknown>) => (req: Request, res: Response, next: NextFunction) => { void fn(req, res).catch(next); };
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024, files: 1 } });
const idSchema = z.string().refine((v) => Types.ObjectId.isValid(v), "Invalid request id.");
const objectId = (id: string) => new Types.ObjectId(id);
const httpError = (message: string, status: number) => Object.assign(new Error(message), { status });

operatorRouter.get("/requests", asyncRoute(async (req, res) => {
  const items = await CollectionRequest.find({ operator: objectId(req.user!.id) })
    .populate("area", "name cityOrDistrict").sort({ createdAt: -1 }).lean();
  res.json({ items });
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
    proofImage: z.string().url().max(2000).optional().default(""),
  }).parse(req.body);
  const item = await CollectionRequest.findOne({ _id: id, operator: objectId(req.user!.id) });
  if (!item) throw httpError("Assigned request not found.", 404);
  if (item.status !== "SCHEDULED") throw httpError("Only scheduled requests can be marked as collected.", 409);
  if (new Set(body.weights.map((w) => w.itemId)).size !== body.weights.length || body.weights.length !== item.items.length) throw httpError("Provide an actual weight for every selected waste category exactly once.", 400);
  for (const weight of body.weights) {
    const wasteItem = item.items.id(weight.itemId);
    if (!wasteItem) throw httpError("A submitted waste item does not belong to this request.", 400);
    wasteItem.actualWeight = weight.actualWeight;
  }
  item.collectionNotes = body.collectionNotes;
  item.collectionProofImage = body.proofImage;
  item.schedule.collectedAt = new Date();
  await transitionStatus(item, "COLLECTED", objectId(req.user!.id), "Operator recorded actual collected weights.");
  const finalCollectionFee = Number(item.items.reduce((sum, waste) => sum + Number(waste.actualWeight ?? 0) * waste.unitPrice, 0).toFixed(2));
  item.fees.finalCollectionFee = finalCollectionFee;
  await transitionStatus(item, "AWAITING_PAYMENT", objectId(req.user!.id), `Final collection fee calculated as BDT ${finalCollectionFee.toFixed(2)} using actual weights and saved unit prices.`);
  res.json({ item, message: "Collection recorded. Final fee is ready for payment." });
}));

operatorRouter.post("/requests/:id/proof-image", (req, res, next) => {
  upload.single("image")(req, res, (error: unknown) => error ? res.status(400).json({ message: error instanceof Error ? error.message : "Invalid image upload." }) : next());
}, asyncRoute(async (req, res) => {
  const id = idSchema.parse(req.params.id);
  const owned = await CollectionRequest.exists({ _id: id, operator: objectId(req.user!.id) });
  if (!owned) throw httpError("Assigned request not found.", 404);
  if (!req.file) throw httpError("Choose a proof image.", 400);
  const detected = await fileTypeFromBuffer(req.file.buffer);
  if (!detected || !["image/jpeg", "image/png", "image/webp"].includes(detected.mime)) throw httpError("Only JPG, PNG, or WebP images are accepted.", 400);
  const image = await uploadWasteImage(req.file.buffer);
  res.status(201).json({ image: image.url });
}));
