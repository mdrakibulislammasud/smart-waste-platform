import { Router, type Request, type Response, type NextFunction } from "express";
import multer from "multer";
import { fileTypeFromBuffer } from "file-type";
import { z } from "zod";
import { Types } from "mongoose";
import { Category } from "../models/Category.model.js";
import { Area } from "../models/Area.model.js";
import { CollectionRequest } from "../models/CollectionRequest.model.js";
import { RecyclingCenter } from "../models/RecyclingCenter.model.js";
import { authenticateBearerToken, requireRole } from "../middleware/auth.middleware.js";
import { deleteCategoryImage, uploadCategoryImage } from "../config/cloudinary.js";
import mongoose from "mongoose";
import { Notification } from "../models/Notification.model.js";
import { transitionStatus } from "../services/request-status.service.js";

export const adminRouter = Router();
adminRouter.use(authenticateBearerToken, requireRole("admin"));
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024, files: 1 } });
const asyncRoute = (fn: (req: Request, res: Response) => Promise<unknown>) =>
  (req: Request, res: Response, next: NextFunction) => { void fn(req, res).catch(next); };
const pageQuery = z.object({ page: z.coerce.number().int().min(1).default(1), limit: z.coerce.number().int().min(1).max(100).default(10), search: z.string().trim().max(100).default(""), active: z.enum(["all", "true", "false"]).default("all") });
const categoryInput = z.object({ name: z.string().trim().min(2).max(100), description: z.string().trim().min(2).max(1000), acceptedExamples: z.array(z.string().trim().min(1).max(80)).default([]), pricePerKg: z.coerce.number().min(0).max(1_000_000), isActive: z.coerce.boolean().default(true) });
const areaInput = z.object({ name: z.string().trim().min(2).max(120), cityOrDistrict: z.string().trim().min(2).max(120), description: z.string().trim().max(500).default(""), isActive: z.coerce.boolean().default(true) });
const idSchema = z.string().refine((value) => Types.ObjectId.isValid(value), "Invalid resource id");

function escapeRegex(value: string): string { return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }
function pagination<T>(items: T[], total: number, page: number, limit: number) {
  return { items, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } };
}
function parseBody<T>(schema: z.ZodType<T>, value: unknown): T {
  const parsed = schema.safeParse(value);
  if (!parsed.success) throw Object.assign(new Error(parsed.error.issues.map((i) => i.message).join("; ")), { status: 400 });
  return parsed.data;
}
function handleMulter(req: Request, res: Response, next: NextFunction) {
  upload.single("image")(req, res, (error: unknown) => {
    if (error) return res.status(400).json({ message: error instanceof Error ? error.message : "Invalid upload" });
    next();
  });
}

// Collection request administration: approval, assignment, rejection and reassignment.
const requestIdSchema = z.string().refine((value) => Types.ObjectId.isValid(value), "Invalid request id.");
const assignmentInput = z.object({ operatorId: z.string().refine((value) => Types.ObjectId.isValid(value), "Select a valid operator.") });
adminRouter.get("/requests", asyncRoute(async (req, res) => {
  const q = z.object({
    search: z.string().trim().max(100).default(""),
    status: z.enum(["all", "REQUESTED", "APPROVED", "REJECTED", "SCHEDULED", "COLLECTED", "AWAITING_PAYMENT", "PAID", "COMPLETED", "CANCELLED"]).default("all"),
    paymentStatus: z.enum(["all", "UNPAID", "PENDING", "PAID", "FAILED"]).default("all"),
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(50).default(10),
  }).parse(req.query);
  const filter: Record<string, unknown> = {};
  if (q.status !== "all") filter.status = q.status;
  if (q.paymentStatus !== "all") filter.paymentStatus = q.paymentStatus;
  const db = mongoose.connection.db;
  if (q.search) {
    const safe = escapeRegex(q.search);
    const customers = db ? await db.collection("user").find({ name: { $regex: safe, $options: "i" } }, { projection: { _id: 1 }, limit: 200 }).toArray() : [];
    filter.$or = [
      { requestNumber: { $regex: safe, $options: "i" } },
      { customer: { $in: customers.map((customer) => customer._id) } },
    ];
  }
  const [items, total, operators] = await Promise.all([
    CollectionRequest.find(filter).populate("area", "name cityOrDistrict").populate("items.recyclingCenter", "name address").sort({ createdAt: -1 }).skip((q.page - 1) * q.limit).limit(q.limit).lean(),
    CollectionRequest.countDocuments(filter),
    db ? db.collection("user").find({ role: "operator", isActive: { $ne: false } }, { projection: { name: 1, email: 1, phone: 1 } }).sort({ name: 1 }).toArray() : Promise.resolve([]),
  ]);
  const customerIds = items.map((item) => item.customer);
  const customers = db && customerIds.length ? await db.collection("user").find({ _id: { $in: customerIds } }, { projection: { name: 1 } }).toArray() : [];
  const customerNames = new Map(customers.map((customer) => [String(customer._id), String(customer.name ?? "Customer")]));
  res.json({
    items: items.map((item) => ({ ...item, customerName: customerNames.get(String(item.customer)) ?? "Customer" })),
    operators: operators.map((u) => ({ id: String(u._id), name: String(u.name ?? "Operator"), email: String(u.email ?? "") })),
    pagination: { page: q.page, limit: q.limit, total, totalPages: Math.ceil(total / q.limit) },
  });
}));
adminRouter.post("/requests/:id/approve", asyncRoute(async (req, res) => {
  const id = requestIdSchema.parse(req.params.id); const { operatorId } = assignmentInput.parse(req.body);
  const db = mongoose.connection.db; const operator = db ? await db.collection("user").findOne({ _id: new Types.ObjectId(operatorId), role: "operator", isActive: { $ne: false } }) : null;
  if (!operator) throw Object.assign(new Error("Choose an active operator account."), { status: 400 });
  const item = await CollectionRequest.findById(id); if (!item) throw Object.assign(new Error("Request not found."), { status: 404 });
  if (item.status !== "REQUESTED") throw Object.assign(new Error("Only requested items can be approved."), { status: 409 });
  item.operator = new Types.ObjectId(operatorId);
  await transitionStatus(item, "APPROVED", new Types.ObjectId(req.user!.id), "Approved by admin and assigned to an operator.");
  await Notification.create({ recipient: new Types.ObjectId(operatorId), title: "New collection assignment", message: `${item.requestNumber} has been assigned to you.`, type: "OPERATOR_ASSIGNED", collectionRequest: item._id });
  res.json({ item, message: "Request approved and operator assigned." });
}));
adminRouter.patch("/requests/:id/reject", asyncRoute(async (req, res) => {
  const id = requestIdSchema.parse(req.params.id); const body = z.object({ reason: z.string().trim().min(3).max(1000) }).parse(req.body);
  const item = await CollectionRequest.findById(id); if (!item) throw Object.assign(new Error("Request not found."), { status: 404 });
  item.rejectionReason = body.reason;
  await transitionStatus(item, "REJECTED", new Types.ObjectId(req.user!.id), `Rejected: ${body.reason}`);
  res.json({ item, message: "Request rejected." });
}));
adminRouter.patch("/requests/:id/reassign", asyncRoute(async (req, res) => {
  const id = requestIdSchema.parse(req.params.id); const { operatorId } = assignmentInput.parse(req.body);
  const db = mongoose.connection.db; const operator = db ? await db.collection("user").findOne({ _id: new Types.ObjectId(operatorId), role: "operator", isActive: { $ne: false } }) : null;
  if (!operator) throw Object.assign(new Error("Choose an active operator account."), { status: 400 });
  const item = await CollectionRequest.findById(id); if (!item) throw Object.assign(new Error("Request not found."), { status: 404 });
  if (!["APPROVED", "SCHEDULED"].includes(item.status)) throw Object.assign(new Error("Only approved or scheduled requests can be reassigned."), { status: 409 });
  const previous = item.operator ? String(item.operator) : ""; item.operator = new Types.ObjectId(operatorId); await item.save();
  const recipients = [item.customer, new Types.ObjectId(operatorId), ...(previous && previous !== operatorId ? [new Types.ObjectId(previous)] : [])];
  await Notification.insertMany([...new Map(recipients.map((r) => [String(r), r])).values()].map((recipient) => ({ recipient, title: "Operator assignment updated", message: `${item.requestNumber} operator assignment has been updated.`, type: "OPERATOR_ASSIGNED", collectionRequest: item._id })));
  res.json({ item, message: "Operator assignment updated." });
}));

// Categories
adminRouter.get("/categories", asyncRoute(async (req, res) => {
  const q = pageQuery.parse(req.query); const filter: Record<string, unknown> = {};
  if (q.search) filter.$or = [{ name: { $regex: escapeRegex(q.search), $options: "i" } }, { description: { $regex: escapeRegex(q.search), $options: "i" } }];
  if (q.active !== "all") filter.isActive = q.active === "true";
  const [items, total] = await Promise.all([Category.find(filter).sort({ createdAt: -1 }).skip((q.page - 1) * q.limit).limit(q.limit).lean(), Category.countDocuments(filter)]);
  res.json(pagination(items, total, q.page, q.limit));
}));
adminRouter.post("/categories", handleMulter, asyncRoute(async (req, res) => {
  if (!req.file) return res.status(400).json({ message: "Category image is required (JPG, PNG, or WebP; max 5 MB)." });
  const detected = await fileTypeFromBuffer(req.file.buffer);
  if (!detected || !["image/jpeg", "image/png", "image/webp"].includes(detected.mime)) return res.status(400).json({ message: "Only valid JPG, PNG, or WebP images are allowed." });
  const body = parseBody(categoryInput, { ...req.body, acceptedExamples: req.body.acceptedExamples ? JSON.parse(req.body.acceptedExamples) : [], isActive: req.body.isActive === "true" });
  const image = await uploadCategoryImage(req.file.buffer);
  const created = await Category.create({ ...body, image: image.url, imagePublicId: image.publicId });
  res.status(201).json({ item: created });
}));
adminRouter.patch("/categories/:id", handleMulter, asyncRoute(async (req, res) => {
  const id = idSchema.parse(req.params.id); const current = await Category.findById(id);
  if (!current) return res.status(404).json({ message: "Category not found." });
  const body = parseBody(categoryInput.partial(), { ...req.body, ...(req.body.acceptedExamples ? { acceptedExamples: JSON.parse(req.body.acceptedExamples) } : {}), ...(req.body.isActive !== undefined ? { isActive: req.body.isActive === "true" } : {}) });
  let imageData: { url: string; publicId: string } | undefined;
  if (req.file) {
    const detected = await fileTypeFromBuffer(req.file.buffer);
    if (!detected || !["image/jpeg", "image/png", "image/webp"].includes(detected.mime)) return res.status(400).json({ message: "Only valid JPG, PNG, or WebP images are allowed." });
    imageData = await uploadCategoryImage(req.file.buffer);
  }
  const previousImageId = current.imagePublicId;
  Object.assign(current, body, imageData ? { image: imageData.url, imagePublicId: imageData.publicId } : {});
  await current.save();
  if (imageData && previousImageId) await deleteCategoryImage(previousImageId).catch((error: unknown) => console.error("Old category image cleanup failed", error));
  res.json({ item: current });
}));
adminRouter.delete("/categories/:id", asyncRoute(async (req, res) => {
  const id = idSchema.parse(req.params.id); const item = await Category.findById(id);
  if (!item) return res.status(404).json({ message: "Category not found." });
  const [usedInRequests, usedInCenters] = await Promise.all([CollectionRequest.exists({ "items.category": id }), RecyclingCenter.exists({ acceptedCategories: id })]);
  const used = Boolean(usedInRequests || usedInCenters);
  if (used) { item.isActive = false; await item.save(); return res.json({ action: "deactivated", message: "Category is referenced by existing records, so it was deactivated." }); }
  await item.deleteOne(); if (item.imagePublicId) await deleteCategoryImage(item.imagePublicId).catch((error: unknown) => console.error("Category image cleanup failed", error)); res.json({ action: "deleted", message: "Category deleted." });
}));

// Areas
adminRouter.get("/areas", asyncRoute(async (req, res) => {
  const q = pageQuery.parse(req.query); const filter: Record<string, unknown> = {};
  if (q.search) filter.$or = [{ name: { $regex: escapeRegex(q.search), $options: "i" } }, { cityOrDistrict: { $regex: escapeRegex(q.search), $options: "i" } }];
  if (q.active !== "all") filter.isActive = q.active === "true";
  const [items, total] = await Promise.all([Area.find(filter).sort({ createdAt: -1 }).skip((q.page - 1) * q.limit).limit(q.limit).lean(), Area.countDocuments(filter)]);
  res.json(pagination(items, total, q.page, q.limit));
}));
adminRouter.post("/areas", asyncRoute(async (req, res) => { const body = parseBody(areaInput, req.body); const item = await Area.create(body); res.status(201).json({ item }); }));
adminRouter.patch("/areas/:id", asyncRoute(async (req, res) => { const id = idSchema.parse(req.params.id); const body = parseBody(areaInput.partial(), req.body); const item = await Area.findByIdAndUpdate(id, body, { new: true, runValidators: true }); if (!item) return res.status(404).json({ message: "Area not found." }); res.json({ item }); }));
adminRouter.delete("/areas/:id", asyncRoute(async (req, res) => { const id = idSchema.parse(req.params.id); const item = await Area.findById(id); if (!item) return res.status(404).json({ message: "Area not found." }); const [usedInRequests, usedInCenters] = await Promise.all([CollectionRequest.exists({ area: id }), RecyclingCenter.exists({ area: id })]); const used = Boolean(usedInRequests || usedInCenters); if (used) { item.isActive = false; await item.save(); return res.json({ action: "deactivated", message: "Area is referenced by existing records, so it was deactivated." }); } await item.deleteOne(); res.json({ action: "deleted", message: "Area deleted." }); }));

// Operators are Better Auth users. Provisioning is delegated to the private Next.js auth route.
adminRouter.get("/operators", asyncRoute(async (req, res) => {
  const q = pageQuery.parse(req.query); const params = new URLSearchParams({ page: String(q.page), limit: String(q.limit), search: q.search, active: q.active });
  const response = await fetch(`${process.env.CLIENT_APP_URL ?? "http://localhost:3000"}/api/internal/operators?${params}`, { headers: { "x-internal-api-secret": process.env.INTERNAL_API_SECRET ?? "" }, cache: "no-store" });
  const data: unknown = await response.json(); res.status(response.status).json(data);
}));
adminRouter.post("/operators", asyncRoute(async (req, res) => {
  const input = z.object({ name: z.string().trim().min(2).max(100), email: z.string().email(), phone: z.string().trim().max(30).optional() }).parse(req.body);
  const response = await fetch(`${process.env.CLIENT_APP_URL ?? "http://localhost:3000"}/api/internal/operators`, { method: "POST", headers: { "content-type": "application/json", "x-internal-api-secret": process.env.INTERNAL_API_SECRET ?? "" }, body: JSON.stringify(input) });
  const data: unknown = await response.json(); res.status(response.status).json(data);
}));
adminRouter.patch("/operators/:id", asyncRoute(async (req, res) => {
  const id = z.string().min(1).max(128).parse(req.params.id); const body = z.object({ isActive: z.boolean().optional(), name: z.string().trim().min(2).max(100).optional(), phone: z.string().trim().max(30).optional() }).refine((v) => Object.keys(v).length > 0).parse(req.body);
  const response = await fetch(`${process.env.CLIENT_APP_URL ?? "http://localhost:3000"}/api/internal/operators/${encodeURIComponent(id)}`, { method: "PATCH", headers: { "content-type": "application/json", "x-internal-api-secret": process.env.INTERNAL_API_SECRET ?? "" }, body: JSON.stringify(body) });
  const data: unknown = await response.json(); res.status(response.status).json(data);
}));
adminRouter.delete("/operators/:id", asyncRoute(async (req, res) => {
  const id = z.string().min(1).max(128).parse(req.params.id); const used = await CollectionRequest.exists({ operator: id });
  const response = await fetch(`${process.env.CLIENT_APP_URL ?? "http://localhost:3000"}/api/internal/operators/${encodeURIComponent(id)}`, { method: "PATCH", headers: { "content-type": "application/json", "x-internal-api-secret": process.env.INTERNAL_API_SECRET ?? "" }, body: JSON.stringify({ isActive: !used }) });
  if (used) { const data: unknown = await response.json(); return res.json({ action: "deactivated", message: "Operator is assigned to collection requests, so the account was deactivated.", data }); }
  const deleteResponse = await fetch(`${process.env.CLIENT_APP_URL ?? "http://localhost:3000"}/api/internal/operators/${encodeURIComponent(id)}`, { method: "DELETE", headers: { "x-internal-api-secret": process.env.INTERNAL_API_SECRET ?? "" } });
  const data: unknown = await deleteResponse.json(); res.status(deleteResponse.status).json(data);
}));
