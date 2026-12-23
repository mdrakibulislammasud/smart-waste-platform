import { Router, type NextFunction, type Request, type Response } from "express";
import multer from "multer";
import { fileTypeFromBuffer } from "file-type";
import mongoose, { Types } from "mongoose";
import { z } from "zod";
import { authenticateBearerToken, requireRole } from "../middleware/auth.middleware.js";
import { deleteCloudinaryImage, uploadProfileImage } from "../config/cloudinary.js";

export const profileRouter = Router();
profileRouter.use(authenticateBearerToken, requireRole("admin", "customer", "operator"));

const asyncRoute = (fn: (req: Request, res: Response) => Promise<unknown>) =>
  (req: Request, res: Response, next: NextFunction) => { void fn(req, res).catch(next); };
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024, files: 1 } });
const httpError = (message: string, status: number) => Object.assign(new Error(message), { status });

function userCollection() {
  const db = mongoose.connection.db;
  if (!db) throw httpError("Database connection is not ready.", 503);
  return db.collection("user");
}

profileRouter.get("/me", asyncRoute(async (req, res) => {
  if (!Types.ObjectId.isValid(req.user!.id)) throw httpError("Invalid user identity.", 401);
  const user = await userCollection().findOne(
    { _id: new Types.ObjectId(req.user!.id), role: req.user!.role },
    { projection: { name: 1, email: 1, image: 1, phone: 1, address: 1, role: 1 } },
  );
  if (!user) throw httpError("Profile not found.", 404);
  res.json({ profile: { id: String(user._id), name: user.name ?? "", email: user.email ?? "", image: user.image ?? "", phone: user.phone ?? "", address: user.address ?? "", role: user.role } });
}));

profileRouter.patch("/me", asyncRoute(async (req, res) => {
  if (!Types.ObjectId.isValid(req.user!.id)) throw httpError("Invalid user identity.", 401);
  const body = z.object({
    name: z.string().trim().min(2, "Name must contain at least 2 characters.").max(80),
    phone: z.string().trim().min(7, "Enter your phone number.").max(25).regex(/^[+0-9()\s-]+$/, "Enter a valid phone number.").refine((value) => value.replace(/\D/g, "").length >= 7, "Enter a valid phone number."),
    address: z.string().trim().max(250).optional().default(""),
  }).strict().parse(req.body);

  const result = await userCollection().findOneAndUpdate(
    { _id: new Types.ObjectId(req.user!.id), role: req.user!.role },
    { $set: { name: body.name, phone: body.phone, address: body.address, updatedAt: new Date() } },
    { returnDocument: "after", projection: { name: 1, email: 1, image: 1, phone: 1, address: 1, role: 1 } },
  );
  if (!result) throw httpError("Profile not found.", 404);
  res.json({ profile: { id: String(result._id), name: result.name ?? "", email: result.email ?? "", image: result.image ?? "", phone: result.phone ?? "", address: result.address ?? "", role: result.role }, message: "Profile updated successfully." });
}));

profileRouter.post("/me/avatar", (req, res, next) => {
  upload.single("image")(req, res, (error: unknown) => error ? res.status(400).json({ message: error instanceof Error ? error.message : "Invalid image upload." }) : next());
}, asyncRoute(async (req, res) => {
  if (!Types.ObjectId.isValid(req.user!.id)) throw httpError("Invalid user identity.", 401);
  if (!req.file) throw httpError("Choose a profile picture.", 400);
  const detected = await fileTypeFromBuffer(req.file.buffer);
  if (!detected || !["image/jpeg", "image/png", "image/webp"].includes(detected.mime)) throw httpError("Only JPG, PNG, or WebP images are accepted.", 400);

  const uploaded = await uploadProfileImage(req.file.buffer);
  const result = await userCollection().findOneAndUpdate(
    { _id: new Types.ObjectId(req.user!.id), role: req.user!.role },
    { $set: { image: uploaded.url, updatedAt: new Date() } },
    { returnDocument: "after", projection: { name: 1, email: 1, image: 1, phone: 1, address: 1, role: 1 } },
  );
  if (!result) {
    await deleteCloudinaryImage(uploaded.publicId).catch((error: unknown) => console.error("Orphan profile image cleanup failed:", error));
    throw httpError("Profile not found.", 404);
  }
  res.status(201).json({ profile: { id: String(result._id), name: result.name ?? "", email: result.email ?? "", image: result.image ?? "", phone: result.phone ?? "", address: result.address ?? "", role: result.role }, message: "Profile picture updated." });
}));
