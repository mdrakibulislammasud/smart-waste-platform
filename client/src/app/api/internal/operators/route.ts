import { NextRequest, NextResponse } from "next/server";
import { ObjectId, type Document, type Filter } from "mongodb";
import { auth } from "@/lib/auth";
import { getMongoDb } from "@/lib/mongodb";

export const runtime = "nodejs";
function authorized(request: NextRequest) {
  const expected = process.env.INTERNAL_API_SECRET;
  return Boolean(expected && request.headers.get("x-internal-api-secret") === expected);
}
function collection() { return getMongoDb().then((db) => db.collection("user")); }

export async function GET(request: NextRequest) {
  if (!authorized(request)) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  const users = await collection(); const params = request.nextUrl.searchParams;
  const page = Math.max(1, Number(params.get("page") ?? 1)); const limit = Math.min(100, Math.max(1, Number(params.get("limit") ?? 10)));
  const search = (params.get("search") ?? "").trim(); const safeSearch = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); const active = params.get("active") ?? "all";
  const filter: Record<string, unknown> = { role: "operator" };
  if (search) filter.$or = [{ name: { $regex: safeSearch, $options: "i" } }, { email: { $regex: safeSearch, $options: "i" } }, { phone: { $regex: safeSearch, $options: "i" } }];
  if (active !== "all") filter.isActive = active === "true";
  const [items, total] = await Promise.all([users.find(filter, { projection: { _id: 1, name: 1, email: 1, phone: 1, isActive: 1, createdAt: 1 } }).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).toArray(), users.countDocuments(filter)]);
  return NextResponse.json({ items: items.map((item) => ({ ...item, id: String(item._id), _id: undefined })), pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } });
}

export async function POST(request: NextRequest) {
  if (!authorized(request)) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  const body = await request.json().catch(() => null);
  if (!body || typeof body.name !== "string" || body.name.trim().length < 2 || typeof body.email !== "string" || !/^\S+@\S+\.\S+$/.test(body.email) || typeof body.phone !== "string" || body.phone.replace(/\D/g, "").length < 7 || !/^[+0-9()\s-]{7,30}$/.test(body.phone) || typeof body.temporaryPassword !== "string" || body.temporaryPassword.length < 12 || body.temporaryPassword.length > 128) return NextResponse.json({ message: "Valid name, email, phone number and a temporary password of 12–128 characters are required." }, { status: 400 });
  const users = await collection();
  if (await users.findOne({ email: body.email.toLowerCase() })) return NextResponse.json({ message: "An account with this email already exists." }, { status: 409 });
  const temporaryPassword = body.temporaryPassword;
  try {
    const result = await auth.api.signUpEmail({ body: { name: body.name.trim(), email: body.email.trim().toLowerCase(), password: temporaryPassword, phone: body.phone.trim() } });
    const userId = result.user.id;
    const userKey: Filter<Document> = { role: "customer", $or: [...(ObjectId.isValid(userId) ? [{ _id: new ObjectId(userId) }] : []), { $expr: { $eq: [{ $toString: "$_id" }, userId] } }, { id: userId }] };
    const promotion = await users.updateOne(userKey, { $set: { role: "operator", phone: typeof body.phone === "string" ? body.phone.trim() : "", isActive: true } });
    if (!promotion.matchedCount) throw new Error("The Better Auth user was created but could not be promoted. Remove the incomplete account and retry.");
    return NextResponse.json({ item: { id: userId, name: body.name.trim(), email: body.email.trim().toLowerCase(), phone: body.phone.trim(), isActive: true }, temporaryPassword, message: "Operator created. Share the temporary password securely; it is shown only once." }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ message: error instanceof Error ? error.message : "Could not create operator." }, { status: 400 });
  }
}
