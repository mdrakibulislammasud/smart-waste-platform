import { Router, type NextFunction, type Request, type Response } from "express";
import mongoose, { Types } from "mongoose";
import { CollectionRequest } from "../models/CollectionRequest.model.js";
import { Payment } from "../models/Payment.model.js";
import { authenticateBearerToken, requireRole } from "../middleware/auth.middleware.js";

export const analyticsRouter = Router();
analyticsRouter.use(authenticateBearerToken);
const asyncRoute = (fn: (req: Request, res: Response) => Promise<unknown>) =>
  (req: Request, res: Response, next: NextFunction) => { void fn(req, res).then((result) => { if (result !== undefined && !res.headersSent) res.json(result); }).catch(next); };
const userId = (req: Request) => new Types.ObjectId(req.user!.id);
const monthGroup = { $dateToString: { format: "%Y-%m", date: "$createdAt", timezone: "Asia/Dhaka" } };
const collectedMonthGroup = { $dateToString: { format: "%Y-%m", date: "$schedule.collectedAt", timezone: "Asia/Dhaka" } };
const actualWeightExpression = { $sum: { $map: { input: "$items", as: "item", in: { $ifNull: ["$$item.actualWeight", 0] } } } };

function mergeMonthlyCollections(
  requestRows: Array<{ month: string; requests: number; collectedKg?: number }>,
  collectionRows: Array<{ month: string; collectedKg: number }>,
) {
  const byMonth = new Map(requestRows.map((row) => [row.month, { ...row, collectedKg: 0 }]));
  for (const row of collectionRows) {
    const current = byMonth.get(row.month) ?? { month: row.month, requests: 0, collectedKg: 0 };
    current.collectedKg = Number(Number(row.collectedKg ?? 0).toFixed(2));
    byMonth.set(row.month, current);
  }
  return [...byMonth.values()].sort((a, b) => a.month.localeCompare(b.month));
}

// All analytics are computed from persisted MongoDB documents. Role filters are
// applied in the database query, never in the browser.
analyticsRouter.get("/admin", requireRole("admin"), asyncRoute(async () => {
  const db = mongoose.connection.db;
  const [userCounts, monthlyRequestRows, monthlyCollectedRows, monthlyRevenue, wasteByCategory, recyclingTotals, areaWise,
    centerPerformance, statusDistribution] = await Promise.all([
    db ? db.collection("user").aggregate([
      { $match: { isActive: { $ne: false } } },
      { $group: { _id: "$role", count: { $sum: 1 } } },
    ]).toArray() : [],
    CollectionRequest.aggregate([
      { $group: { _id: monthGroup, requests: { $sum: 1 } } },
      { $sort: { _id: 1 } }, { $project: { _id: 0, month: "$_id", requests: 1 } },
    ]),
    CollectionRequest.aggregate([
      { $match: { "schedule.collectedAt": { $ne: null } } },
      { $group: { _id: collectedMonthGroup, collectedKg: { $sum: actualWeightExpression } } },
      { $sort: { _id: 1 } }, { $project: { _id: 0, month: "$_id", collectedKg: { $round: ["$collectedKg", 2] } } },
    ]),
    Payment.aggregate([
      { $match: { status: "PAID" } },
      { $addFields: { revenueDate: { $ifNull: ["$verifiedAt", "$createdAt"] } } },
      { $group: { _id: { $dateToString: { format: "%Y-%m", date: "$revenueDate", timezone: "Asia/Dhaka" } }, revenue: { $sum: "$amount" }, transactions: { $sum: 1 } } },
      { $sort: { _id: 1 } }, { $project: { _id: 0, month: "$_id", revenue: { $round: ["$revenue", 2] }, transactions: 1 } },
    ]),
    CollectionRequest.aggregate([
      { $unwind: "$items" }, { $match: { "items.actualWeight": { $ne: null } } },
      { $group: { _id: "$items.categorySnapshotName", actualWeight: { $sum: "$items.actualWeight" }, recyclableWeight: { $sum: "$items.recyclableWeight" }, nonRecyclableWeight: { $sum: "$items.nonRecyclableWeight" } } },
      { $sort: { actualWeight: -1 } }, { $project: { _id: 0, category: "$_id", actualWeight: { $round: ["$actualWeight", 2] }, recyclableWeight: { $round: ["$recyclableWeight", 2] }, nonRecyclableWeight: { $round: ["$nonRecyclableWeight", 2] } } },
    ]),
    CollectionRequest.aggregate([
      { $unwind: "$items" }, { $match: { "items.actualWeight": { $ne: null } } },
      { $group: { _id: null, recyclable: { $sum: "$items.recyclableWeight" }, nonRecyclable: { $sum: "$items.nonRecyclableWeight" }, actual: { $sum: "$items.actualWeight" } } },
      { $project: { _id: 0, recyclable: { $round: ["$recyclable", 2] }, nonRecyclable: { $round: ["$nonRecyclable", 2] }, actual: { $round: ["$actual", 2] } } },
    ]),
    CollectionRequest.aggregate([
      { $lookup: { from: "areas", localField: "area", foreignField: "_id", as: "areaInfo" } },
      { $unwind: { path: "$areaInfo", preserveNullAndEmptyArrays: true } },
      { $group: { _id: { id: "$area", name: "$areaInfo.name", city: "$areaInfo.cityOrDistrict" }, requests: { $sum: 1 }, collectedKg: { $sum: { $sum: { $map: { input: "$items", as: "item", in: { $ifNull: ["$$item.actualWeight", 0] } } } } }, completed: { $sum: { $cond: [{ $eq: ["$status", "COMPLETED"] }, 1, 0] } } } },
      { $sort: { requests: -1 } }, { $project: { _id: 0, area: { $ifNull: ["$_id.name", "Unknown area"] }, city: { $ifNull: ["$_id.city", ""] }, requests: 1, completed: 1, collectedKg: { $round: ["$collectedKg", 2] } } },
    ]),
    CollectionRequest.aggregate([
      { $unwind: "$items" }, { $match: { "items.recyclingCenter": { $ne: null } } },
      { $lookup: { from: "recyclingcenters", localField: "items.recyclingCenter", foreignField: "_id", as: "center" } },
      { $unwind: { path: "$center", preserveNullAndEmptyArrays: false } },
      { $group: { _id: { id: "$center._id", name: "$center.name" }, categoriesProcessed: { $sum: { $cond: [{ $eq: ["$items.processingStatus", "PROCESSED"] }, 1, 0] } }, categoriesAssigned: { $sum: 1 }, recyclableKg: { $sum: "$items.recyclableWeight" }, nonRecyclableKg: { $sum: "$items.nonRecyclableWeight" } } },
      { $sort: { recyclableKg: -1 } }, { $project: { _id: 0, center: "$_id.name", categoriesProcessed: 1, categoriesAssigned: 1, recyclableKg: { $round: ["$recyclableKg", 2] }, nonRecyclableKg: { $round: ["$nonRecyclableKg", 2] } } },
    ]),
    CollectionRequest.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }, { $sort: { _id: 1 } }, { $project: { _id: 0, status: "$_id", count: 1 } }]),
  ]);
  const monthlyRequests = mergeMonthlyCollections(monthlyRequestRows, monthlyCollectedRows);
  const counts = Object.fromEntries(userCounts.map((x) => [String(x._id), Number(x.count)]));
  const recycling = recyclingTotals[0] ?? { recyclable: 0, nonRecyclable: 0, actual: 0 };
  // Reuse the status and monthly-revenue aggregates instead of scanning the
  // same collections again with separate countDocuments/aggregate queries.
  const requestCounts = Object.fromEntries(statusDistribution.map((row) => [row.status, Number(row.count)]));
  const totalRequests = statusDistribution.reduce((total, row) => total + Number(row.count ?? 0), 0);
  const totalRevenueRows = await Payment.aggregate([
    { $match: { status: "PAID" } },
    { $group: { _id: null, total: { $sum: "$amount" } } },
  ]);
  return {
    summary: {
      totalCustomers: counts.customer ?? 0, totalOperators: counts.operator ?? 0,
      totalRequests,
      pendingRequests: requestCounts.REQUESTED ?? 0,
      scheduledRequests: requestCounts.SCHEDULED ?? 0,
      completedRequests: requestCounts.COMPLETED ?? 0,
      totalWasteCollected: Number(recycling.actual ?? 0), totalRecycledWaste: Number(recycling.recyclable ?? 0),
      totalNonRecycledWaste: Number(recycling.nonRecyclable ?? 0), totalRevenue: Number(totalRevenueRows[0]?.total ?? 0),
    },
    charts: { monthlyRequests, monthlyRevenue, wasteByCategory, recycling: [recycling], areaWise, centerPerformance, statusDistribution },
  };
}));

analyticsRouter.get("/customer", requireRole("customer"), asyncRoute(async (req) => {
  const customer = userId(req);
  const [summaryRows, statusDistribution, monthlyRequestRows, monthlyCollectedRows, wasteByCategory, recentRequests, paidRows] = await Promise.all([
    CollectionRequest.aggregate([
      { $match: { customer } },
      { $group: { _id: null, totalRequests: { $sum: 1 }, pendingRequests: { $sum: { $cond: [{ $in: ["$status", ["REQUESTED", "APPROVED"]] }, 1, 0] } }, scheduledPickups: { $sum: { $cond: [{ $eq: ["$status", "SCHEDULED"] }, 1, 0] } }, completedCollections: { $sum: { $cond: [{ $eq: ["$status", "COMPLETED"] }, 1, 0] } }, totalWasteCollected: { $sum: { $sum: { $map: { input: "$items", as: "item", in: { $ifNull: ["$$item.actualWeight", 0] } } } } }, recyclable: { $sum: { $sum: { $map: { input: "$items", as: "item", in: { $ifNull: ["$$item.recyclableWeight", 0] } } } } } } },
    ]),
    CollectionRequest.aggregate([{ $match: { customer } }, { $group: { _id: "$status", count: { $sum: 1 } } }, { $project: { _id: 0, status: "$_id", count: 1 } }]),
    CollectionRequest.aggregate([{ $match: { customer } }, { $group: { _id: monthGroup, requests: { $sum: 1 } } }, { $sort: { _id: 1 } }, { $project: { _id: 0, month: "$_id", requests: 1 } }]),
    CollectionRequest.aggregate([{ $match: { customer, "schedule.collectedAt": { $ne: null } } }, { $group: { _id: collectedMonthGroup, collectedKg: { $sum: actualWeightExpression } } }, { $sort: { _id: 1 } }, { $project: { _id: 0, month: "$_id", collectedKg: { $round: ["$collectedKg", 2] } } }]),
    CollectionRequest.aggregate([{ $match: { customer } }, { $unwind: "$items" }, { $match: { "items.actualWeight": { $ne: null } } }, { $group: { _id: "$items.categorySnapshotName", actualWeight: { $sum: "$items.actualWeight" }, recyclable: { $sum: "$items.recyclableWeight" }, nonRecyclable: { $sum: "$items.nonRecyclableWeight" } } }, { $project: { _id: 0, category: "$_id", actualWeight: { $round: ["$actualWeight", 2] }, recyclable: { $round: ["$recyclable", 2] }, nonRecyclable: { $round: ["$nonRecyclable", 2] } } }, { $sort: { actualWeight: -1 } }]),
    CollectionRequest.find({ customer }).select("requestNumber status paymentStatus items fees createdAt").sort({ createdAt: -1 }).limit(5).lean(),
    Payment.aggregate([{ $match: { customer, status: "PAID" } }, { $group: { _id: null, total: { $sum: "$amount" } } }]),
  ]);
  const monthlyRequests = mergeMonthlyCollections(monthlyRequestRows, monthlyCollectedRows);
  const summary = summaryRows[0] ?? { totalRequests: 0, pendingRequests: 0, scheduledPickups: 0, completedCollections: 0, totalWasteCollected: 0, recyclable: 0 };
  return { summary: { ...summary, totalWasteCollected: Number(Number(summary.totalWasteCollected ?? 0).toFixed(2)), totalAmountPaid: Number(paidRows[0]?.total ?? 0) }, charts: { statusDistribution, monthlyRequests, wasteByCategory }, recentRequests };
}));

analyticsRouter.get("/operator", requireRole("operator"), asyncRoute(async (req) => {
  const operator = userId(req);
  const [summaryRows, statusDistribution, monthlyCollections, wasteByCategory, recentRequests] = await Promise.all([
    CollectionRequest.aggregate([
      { $match: { operator } },
      { $group: { _id: null, totalAssigned: { $sum: 1 }, newAssigned: { $sum: { $cond: [{ $eq: ["$status", "APPROVED"] }, 1, 0] } }, scheduledPickups: { $sum: { $cond: [{ $eq: ["$status", "SCHEDULED"] }, 1, 0] } }, collectedRequests: { $sum: { $cond: [{ $in: ["$status", ["COLLECTED", "AWAITING_PAYMENT", "NO_PAYMENT_DUE", "PAID"]] }, 1, 0] } }, completedRequests: { $sum: { $cond: [{ $eq: ["$status", "COMPLETED"] }, 1, 0] } }, totalWasteCollected: { $sum: { $sum: { $map: { input: "$items", as: "item", in: { $ifNull: ["$$item.actualWeight", 0] } } } } } } },
    ]),
    CollectionRequest.aggregate([{ $match: { operator } }, { $group: { _id: "$status", count: { $sum: 1 } } }, { $project: { _id: 0, status: "$_id", count: 1 } }]),
    CollectionRequest.aggregate([{ $match: { operator, "schedule.collectedAt": { $ne: null } } }, { $group: { _id: { $dateToString: { format: "%Y-%m", date: "$schedule.collectedAt", timezone: "Asia/Dhaka" } }, collections: { $sum: 1 }, collectedKg: { $sum: { $sum: { $map: { input: "$items", as: "item", in: { $ifNull: ["$$item.actualWeight", 0] } } } } } } }, { $sort: { _id: 1 } }, { $project: { _id: 0, month: "$_id", collections: 1, collectedKg: { $round: ["$collectedKg", 2] } } }]),
    CollectionRequest.aggregate([{ $match: { operator } }, { $unwind: "$items" }, { $match: { "items.actualWeight": { $ne: null } } }, { $group: { _id: "$items.categorySnapshotName", actualWeight: { $sum: "$items.actualWeight" } } }, { $project: { _id: 0, category: "$_id", actualWeight: { $round: ["$actualWeight", 2] } } }, { $sort: { actualWeight: -1 } }]),
    CollectionRequest.find({ operator }).select("requestNumber status paymentStatus items schedule area createdAt").populate("area", "name cityOrDistrict").sort({ createdAt: -1 }).limit(5).lean(),
  ]);
  const summary = summaryRows[0] ?? { totalAssigned: 0, newAssigned: 0, scheduledPickups: 0, collectedRequests: 0, completedRequests: 0, totalWasteCollected: 0 };
  return { summary: { ...summary, totalWasteCollected: Number(Number(summary.totalWasteCollected ?? 0).toFixed(2)) }, charts: { statusDistribution, monthlyCollections, wasteByCategory }, recentRequests };
}));
