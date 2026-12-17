import { Router, type NextFunction, type Request, type Response } from "express";
import { Types } from "mongoose";
import { Notification } from "../models/Notification.model.js";
import { authenticateBearerToken } from "../middleware/auth.middleware.js";

export const notificationRouter = Router();
notificationRouter.use(authenticateBearerToken);

const asyncRoute = (fn: (req: Request, res: Response) => Promise<unknown>) =>
  (req: Request, res: Response, next: NextFunction) => { void fn(req, res).catch(next); };
const validId = (value: string) => Types.ObjectId.isValid(value);

// A user can only read or update notifications addressed to their own account.
notificationRouter.get("/", asyncRoute(async (req, res) => {
  if (!validId(req.user!.id)) return res.status(401).json({ message: "Invalid user identity." });
  const limit = Math.min(Math.max(Number(req.query.limit) || 20, 1), 50);
  const recipient = new Types.ObjectId(req.user!.id);
  const [items, unreadCount] = await Promise.all([
    Notification.find({ recipient }).sort({ createdAt: -1 }).limit(limit).lean(),
    Notification.countDocuments({ recipient, isRead: false }),
  ]);
  res.json({ items, unreadCount });
}));

notificationRouter.patch("/read-all", asyncRoute(async (req, res) => {
  if (!validId(req.user!.id)) return res.status(401).json({ message: "Invalid user identity." });
  await Notification.updateMany(
    { recipient: new Types.ObjectId(req.user!.id), isRead: false },
    { $set: { isRead: true, readAt: new Date() } },
  );
  res.json({ success: true, message: "All notifications marked as read." });
}));

notificationRouter.patch("/:id/read", asyncRoute(async (req, res) => {
  if (!validId(req.user!.id) || !validId(req.params.id)) {
    return res.status(400).json({ message: "Invalid user or notification id." });
  }
  const item = await Notification.findOneAndUpdate(
    { _id: req.params.id, recipient: new Types.ObjectId(req.user!.id) },
    { $set: { isRead: true, readAt: new Date() } },
    { new: true },
  ).lean();
  if (!item) return res.status(404).json({ message: "Notification not found." });
  res.json({ item });
}));
