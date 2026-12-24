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
import { PAYMENT_STATUSES, REQUEST_STATUSES } from "../constants/statuses.js";

export const adminRouter = Router();
adminRouter.use(authenticateBearerToken, requireRole("admin"));
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024, files: 1 } });
const asyncRoute = (fn: (req: Request, res: Response) => Promise<unknown>) =>
  (req: Request, res: Response, next: NextFunction) => { void fn(req, res).catch(next); };
const pageQuery = z.object({ page: z.coerce.number().int().min(1).default(1), limit: z.coerce.number().int().min(1).max(100).default(10), search: z.string().trim().max(100).default(""), active: z.enum(["all", "true", "false"]).default("all") });
const categoryInput = z.object({ name: z.string().trim().min(2).max(100), description: z.string().trim().min(2).max(1000), acceptedExamples: z.array(z.string().trim().min(1).max(80)).default([]), pricePerKg: z.coerce.number().positive("Price per kg must be greater than 0.").max(1_000_000), isActive: z.coerce.boolean().default(true) });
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

function parseJsonStringArray(value: unknown, fieldName: string): string[] {
  if (value === undefined || value === null || value === "") return [];
  if (Array.isArray(value)) {
    const parsed = z.array(z.string().trim().min(1).max(80)).max(100).safeParse(value);
    if (!parsed.success) throw Object.assign(new Error(`${fieldName} must be an array of non-empty strings.`), { status: 400 });
    return parsed.data;
  }
  if (typeof value !== "string") throw Object.assign(new Error(`${fieldName} must be a JSON array.`), { status: 400 });
  let decoded: unknown;
  try { decoded = JSON.parse(value); }
  catch { throw Object.assign(new Error(`${fieldName} contains invalid JSON.`), { status: 400 }); }
  const parsed = z.array(z.string().trim().min(1).max(80)).max(100).safeParse(decoded);
  if (!parsed.success) throw Object.assign(new Error(`${fieldName} must be an array of up to 100 non-empty strings.`), { status: 400 });
  return parsed.data;
}
function handleMulter(req: Request, res: Response, next: NextFunction) {
  upload.single("image")(req, res, (error: unknown) => {
    if (error) return res.status(400).json({ message: error instanceof Error ? error.message : "Invalid upload" });
    next();
  });
}

function internalOperatorsUrl(path: string): string {
  const baseUrl = process.env.CLIENT_APP_URL?.trim() || "http://localhost:3000";
  const secret = process.env.INTERNAL_API_SECRET?.trim();
  if (!secret) {
    throw Object.assign(
      new Error("Operator management is not configured. Set the same INTERNAL_API_SECRET in the client and server environments."),
      { status: 503 },
    );
  }
  return `${baseUrl.replace(/\/+$/, "")}${path}`;
}

async function callInternalOperators(path: string, init: RequestInit = {}): Promise<{ status: number; data: unknown }> {
  const url = internalOperatorsUrl(path);
  const secret = process.env.INTERNAL_API_SECRET!.trim();
  const response = await fetch(url, {
    ...init,
    headers: {
      "x-internal-api-secret": secret,
      ...(init.body ? { "content-type": "application/json" } : {}),
    },
    cache: "no-store",
  });
  const data: unknown = await response.json().catch(() => ({ message: "Operator management service returned an invalid response." }));
  if (response.status === 401) {
    throw Object.assign(
      new Error("Operator management service rejected the internal credential. Ensure INTERNAL_API_SECRET is identical in the client and server environments."),
      { status: 503 },
    );
  }
  return { status: response.status, data };
}

// Collection request administration: approval, assignment, rejection and reassignment.
const requestIdSchema = z.string().refine((value) => Types.ObjectId.isValid(value), "Invalid request id.");
const assignmentInput = z.object({ operatorId: z.string().refine((value) => Types.ObjectId.isValid(value), "Select a valid operator.") });
// Lightweight list for the "assign operator" dropdowns (avoids loading a whole page of requests just to get operators).
adminRouter.get("/operator-options", asyncRoute(async (_req, res) => {
  const db = mongoose.connection.db;
  const operators = db
    ? await db.collection("user").find({ role: "operator", isActive: { $ne: false } }, { projection: { name: 1, email: 1 } }).sort({ name: 1 }).toArray()
    : [];
  res.json({ operators: operators.map((u) => ({ id: String(u._id), name: String(u.name ?? "Operator"), email: String(u.email ?? "") })) });
}));
adminRouter.get("/requests", asyncRoute(async (req, res) => {
  const q = z.object({
    search: z.string().trim().max(100).default(""),
    status: z.union([z.literal("all"), z.enum(REQUEST_STATUSES)]).default("all"),
    paymentStatus: z.union([z.literal("all"), z.enum(PAYMENT_STATUSES)]).default("all"),
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(50).default(10),
    sort: z.enum(["newest", "oldest", "amount-high", "amount-low"]).default("newest"),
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
    CollectionRequest.find(filter).populate("area", "name cityOrDistrict").populate("items.recyclingCenter", "name address").sort(q.sort === "oldest" ? { createdAt: 1 } : q.sort === "amount-high" ? { "fees.estimatedCollectionFee": -1 } : q.sort === "amount-low" ? { "fees.estimatedCollectionFee": 1 } : { createdAt: -1 }).skip((q.page - 1) * q.limit).limit(q.limit).lean(),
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
adminRouter.get("/requests/:id", asyncRoute(async (req, res) => {
  const id = requestIdSchema.parse(req.params.id);
  const item = await CollectionRequest.findById(id).populate("area", "name cityOrDistrict").populate("items.recyclingCenter", "name address").lean();
  if (!item) throw Object.assign(new Error("Request not found."), { status: 404 });
  const db = mongoose.connection.db;
  const customer = db ? await db.collection("user").findOne({ _id: item.customer }, { projection: { name: 1, email: 1, phone: 1 } }) : null;
  const operator = db && item.operator ? await db.collection("user").findOne({ _id: item.operator }, { projection: { name: 1, email: 1, phone: 1 } }) : null;
  res.json({ item: { ...item, customer: customer ? { name: customer.name, email: customer.email, phone: customer.phone } : null, operator: operator ? { name: operator.name, email: operator.email, phone: operator.phone } : null } });
}));
adminRouter.patch("/requests/:id/cancel", asyncRoute(async (req, res) => {
  const id = requestIdSchema.parse(req.params.id);
  const body = z.object({ reason: z.string().trim().max(1000).optional().default("Cancelled by admin before collection started.") }).parse(req.body ?? {});
  const item = await CollectionRequest.findById(id);
  if (!item) throw Object.assign(new Error("Request not found."), { status: 404 });
  if (!["REQUESTED", "APPROVED", "SCHEDULED"].includes(item.status)) throw Object.assign(new Error("Only requests that have not been collected can be cancelled."), { status: 409 });
  await transitionStatus(item, "CANCELLED", new Types.ObjectId(req.user!.id), body.reason, { operator: item.operator ?? null });
  res.json({ item, message: "Request cancelled." });
}));

adminRouter.post("/requests/:id/approve", asyncRoute(async (req, res) => {
  const id = requestIdSchema.parse(req.params.id); const { operatorId } = assignmentInput.parse(req.body);
  const db = mongoose.connection.db; const operator = db ? await db.collection("user").findOne({ _id: new Types.ObjectId(operatorId), role: "operator", isActive: { $ne: false } }) : null;
  if (!operator) throw Object.assign(new Error("Choose an active operator account."), { status: 400 });
  const item = await CollectionRequest.findById(id); if (!item) throw Object.assign(new Error("Request not found."), { status: 404 });
  if (item.status !== "REQUESTED") throw Object.assign(new Error("Only requested items can be approved."), { status: 409 });
  // Keep the database's currently assigned operator as the compare-and-set value.
  // The document is updated in memory with the NEW operator so transitionStatus
  // can persist that assignment, but the atomic filter must match the OLD value.
  const previousOperator = item.operator ?? null;
  item.operator = new Types.ObjectId(operatorId);
  await transitionStatus(item, "APPROVED", new Types.ObjectId(req.user!.id), "Approved by admin and assigned to an operator.", { operator: previousOperator });
  res.json({ item, message: "Request approved and operator assigned." });
}));
adminRouter.patch("/requests/:id/reject", asyncRoute(async (req, res) => {
  const id = requestIdSchema.parse(req.params.id); const body = z.object({ reason: z.string().trim().min(3).max(1000) }).parse(req.body);
  const item = await CollectionRequest.findById(id); if (!item) throw Object.assign(new Error("Request not found."), { status: 404 });
  item.rejectionReason = body.reason;
  await transitionStatus(item, "REJECTED", new Types.ObjectId(req.user!.id), `Rejected: ${body.reason}`, { operator: item.operator ?? null });
  res.json({ item, message: "Request rejected." });
}));
adminRouter.patch("/requests/:id/reassign", asyncRoute(async (req, res) => {
  const id = requestIdSchema.parse(req.params.id); const { operatorId } = assignmentInput.parse(req.body);
  const db = mongoose.connection.db; const operator = db ? await db.collection("user").findOne({ _id: new Types.ObjectId(operatorId), role: "operator", isActive: { $ne: false } }) : null;
  if (!operator) throw Object.assign(new Error("Choose an active operator account."), { status: 400 });
  const item = await CollectionRequest.findById(id); if (!item) throw Object.assign(new Error("Request not found."), { status: 404 });
  if (!["APPROVED", "SCHEDULED"].includes(item.status)) throw Object.assign(new Error("Only approved or scheduled requests can be reassigned."), { status: 409 });
  const previous = item.operator ? String(item.operator) : "";
  const updated = await CollectionRequest.findOneAndUpdate(
    { _id: item._id, status: item.status, operator: item.operator ?? null },
    { $set: { operator: new Types.ObjectId(operatorId) } },
    { new: true, runValidators: true },
  );
  if (!updated) throw Object.assign(new Error("This request changed while you were reassigning it. Refresh and try again."), { status: 409 });
  const assigned = [updated.customer, new Types.ObjectId(operatorId)].map((recipient) => ({ recipient, title: "Operator assignment updated", message: `${item.requestNumber} operator assignment has been updated.`, type: "OPERATOR_ASSIGNED" as const, collectionRequest: item._id }));
  // The previous operator loses access, so their notice must not link to the request.
  const removed = previous && previous !== operatorId ? [{ recipient: new Types.ObjectId(previous), title: "Request reassigned", message: `${item.requestNumber} has been reassigned to another operator.`, type: "GENERAL" as const }] : [];
  try {
    await Notification.insertMany([...assigned, ...removed], { ordered: false });
  } catch (error) {
    console.error("Operator assignment saved, but notification delivery failed:", error);
  }
  res.json({ item: updated, message: "Operator assignment updated." });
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
  const body = parseBody(categoryInput, { ...req.body, acceptedExamples: parseJsonStringArray(req.body.acceptedExamples, "Accepted examples"), isActive: req.body.isActive === "true" });
  const image = await uploadCategoryImage(req.file.buffer);
  const created = await Category.create({ ...body, image: image.url, imagePublicId: image.publicId });
  res.status(201).json({ item: created });
}));
adminRouter.patch("/categories/:id", handleMulter, asyncRoute(async (req, res) => {
  const id = idSchema.parse(req.params.id); const current = await Category.findById(id);
  if (!current) return res.status(404).json({ message: "Category not found." });
  const body = parseBody(categoryInput.partial(), { ...req.body, ...(req.body.acceptedExamples !== undefined ? { acceptedExamples: parseJsonStringArray(req.body.acceptedExamples, "Accepted examples") } : {}), ...(req.body.isActive !== undefined ? { isActive: req.body.isActive === "true" } : {}) });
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

// Recycling centers
const recyclingCenterInput = z.object({
  name: z.string().trim().min(2).max(160),
  address: z.string().trim().min(5).max(500),
  area: idSchema,
  contactPhone: z.string().trim().max(30).default(""),
  acceptedCategories: z.array(idSchema).max(100).default([]),
  isActive: z.boolean().default(true),
});
adminRouter.get("/recycling-centers", asyncRoute(async (req, res) => {
  const q = pageQuery.parse(req.query);
  const filter: Record<string, unknown> = {};
  if (q.search) filter.$or = [
    { name: { $regex: escapeRegex(q.search), $options: "i" } },
    { address: { $regex: escapeRegex(q.search), $options: "i" } },
  ];
  if (q.active !== "all") filter.isActive = q.active === "true";
  const [items, total] = await Promise.all([
    RecyclingCenter.find(filter).populate("area", "name cityOrDistrict").populate("acceptedCategories", "name")
      .sort({ createdAt: -1 }).skip((q.page - 1) * q.limit).limit(q.limit).lean(),
    RecyclingCenter.countDocuments(filter),
  ]);
  res.json(pagination(items, total, q.page, q.limit));
}));
adminRouter.post("/recycling-centers", asyncRoute(async (req, res) => {
  const body = parseBody(recyclingCenterInput, req.body);
  const acceptedCategories = body.acceptedCategories ?? [];
  const [area, categories] = await Promise.all([
    Area.findOne({ _id: body.area, isActive: true }),
    acceptedCategories.length ? Category.countDocuments({ _id: { $in: acceptedCategories }, isActive: true }) : Promise.resolve(0),
  ]);
  if (!area) throw Object.assign(new Error("Choose an active service area."), { status: 400 });
  if (categories !== acceptedCategories.length) throw Object.assign(new Error("One or more selected categories are invalid or inactive."), { status: 400 });
  const item = await RecyclingCenter.create(body);
  const populated = await RecyclingCenter.findById(item._id).populate("area", "name cityOrDistrict").populate("acceptedCategories", "name");
  res.status(201).json({ item: populated, message: "Recycling center created." });
}));
adminRouter.patch("/recycling-centers/:id", asyncRoute(async (req, res) => {
  const id = idSchema.parse(req.params.id);
  const body = parseBody(recyclingCenterInput.partial(), req.body);
  if (body.area) {
    const area = await Area.findOne({ _id: body.area, isActive: true });
    if (!area) throw Object.assign(new Error("Choose an active service area."), { status: 400 });
  }
  if (body.acceptedCategories?.length) {
    const count = await Category.countDocuments({ _id: { $in: body.acceptedCategories }, isActive: true });
    if (count !== body.acceptedCategories.length) throw Object.assign(new Error("One or more selected categories are invalid or inactive."), { status: 400 });
  }
  const item = await RecyclingCenter.findByIdAndUpdate(id, body, { new: true, runValidators: true })
    .populate("area", "name cityOrDistrict").populate("acceptedCategories", "name");
  if (!item) return res.status(404).json({ message: "Recycling center not found." });
  res.json({ item, message: "Recycling center updated." });
}));
adminRouter.delete("/recycling-centers/:id", asyncRoute(async (req, res) => {
  const id = idSchema.parse(req.params.id);
  const item = await RecyclingCenter.findById(id);
  if (!item) return res.status(404).json({ message: "Recycling center not found." });
  const referenced = await CollectionRequest.exists({ "items.recyclingCenter": id });
  if (referenced) {
    item.isActive = false;
    await item.save();
    return res.json({ action: "deactivated", message: "This center is used in recycling records, so it was deactivated instead of deleted." });
  }
  await item.deleteOne();
  res.json({ action: "deleted", message: "Recycling center deleted." });
}));

// Operator profile, assigned requests and collection performance for Admin review.
adminRouter.get("/operators/:id/details", asyncRoute(async (req, res) => {
  const id = z.string().refine((value) => Types.ObjectId.isValid(value), "Invalid operator id.").parse(req.params.id);
  const operatorId = new Types.ObjectId(id);
  const db = mongoose.connection.db;
  const operator = db ? await db.collection("user").findOne(
    { _id: operatorId, role: "operator" },
    { projection: { name: 1, email: 1, phone: 1, isActive: 1, createdAt: 1 } },
  ) : null;
  if (!operator) throw Object.assign(new Error("Operator not found."), { status: 404 });
  const [requests, statusCounts, totals] = await Promise.all([
    CollectionRequest.find({ operator: operatorId })
      .select("requestNumber status paymentStatus pickupAddress schedule fees items createdAt updatedAt")
      .populate("area", "name cityOrDistrict")
      .sort({ createdAt: -1 }).limit(100).lean(),
    CollectionRequest.aggregate([
      { $match: { operator: operatorId } },
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]),
    CollectionRequest.aggregate([
      { $match: { operator: operatorId } },
      { $project: {
        actualKg: { $sum: { $map: { input: "$items", as: "item", in: { $ifNull: ["$$item.actualWeight", 0] } } } },
        recycledKg: { $sum: { $map: { input: "$items", as: "item", in: { $ifNull: ["$$item.recyclableWeight", 0] } } } },
        paidAmount: { $cond: [{ $eq: ["$paymentStatus", "PAID"] }, { $ifNull: ["$fees.finalCollectionFee", 0] }, 0] },
      } },
      { $group: { _id: null, totalActualKg: { $sum: "$actualKg" }, totalRecycledKg: { $sum: "$recycledKg" }, totalPaidAmount: { $sum: "$paidAmount" }, totalRequests: { $sum: 1 } } },
    ]),
  ]);
  res.json({
    operator: { id: String(operator._id), name: operator.name ?? "Operator", email: operator.email ?? "", phone: operator.phone ?? "", isActive: operator.isActive !== false, createdAt: operator.createdAt ?? null },
    statistics: { totalRequests: totals[0]?.totalRequests ?? 0, totalActualKg: Number((totals[0]?.totalActualKg ?? 0).toFixed(2)), totalRecycledKg: Number((totals[0]?.totalRecycledKg ?? 0).toFixed(2)), totalPaidAmount: Number((totals[0]?.totalPaidAmount ?? 0).toFixed(2)), byStatus: Object.fromEntries(statusCounts.map((row) => [String(row._id), Number(row.count)])) },
    requests,
  });
}));

// Operators are Better Auth users. Provisioning is delegated to the private Next.js auth route.
adminRouter.get("/operators", asyncRoute(async (req, res) => {
  const q = pageQuery.parse(req.query); const params = new URLSearchParams({ page: String(q.page), limit: String(q.limit), search: q.search, active: q.active });
  const result = await callInternalOperators(`/api/internal/operators?${params}`);
  res.status(result.status).json(result.data);
}));
adminRouter.post("/operators", asyncRoute(async (req, res) => {
  const input = z.object({ name: z.string().trim().min(2).max(100), email: z.string().email(), phone: z.string().trim().min(7).max(30).regex(/^[+0-9()\s-]+$/), temporaryPassword: z.string().min(12).max(128) }).parse(req.body);
  const result = await callInternalOperators("/api/internal/operators", { method: "POST", body: JSON.stringify(input) });
  res.status(result.status).json(result.data);
}));
adminRouter.patch("/operators/:id", asyncRoute(async (req, res) => {
  const id = z.string().min(1).max(128).parse(req.params.id); const body = z.object({ isActive: z.boolean().optional(), name: z.string().trim().min(2).max(100).optional(), phone: z.string().trim().max(30).optional() }).refine((v) => Object.keys(v).length > 0).parse(req.body);
  const result = await callInternalOperators(`/api/internal/operators/${encodeURIComponent(id)}`, { method: "PATCH", body: JSON.stringify(body) });
  res.status(result.status).json(result.data);
}));
adminRouter.delete("/operators/:id", asyncRoute(async (req, res) => {
  const id = z.string().min(1).max(128).parse(req.params.id); const used = await CollectionRequest.exists({ operator: id });
  if (used) {
    const result = await callInternalOperators(`/api/internal/operators/${encodeURIComponent(id)}`, { method: "PATCH", body: JSON.stringify({ isActive: false }) });
    return res.status(result.status).json({ action: "deactivated", message: "Operator is assigned to collection requests, so the account was deactivated.", data: result.data });
  }
  const result = await callInternalOperators(`/api/internal/operators/${encodeURIComponent(id)}`, { method: "DELETE" });
  res.status(result.status).json(result.data);
}));
