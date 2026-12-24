import { NextRequest, NextResponse } from "next/server";
import { ObjectId, type Document, type Filter } from "mongodb";
import { getMongoDb } from "@/lib/mongodb";
export const runtime = "nodejs";
function authorized(request: NextRequest) { const expected = process.env.INTERNAL_API_SECRET; return Boolean(expected && request.headers.get("x-internal-api-secret") === expected); }
async function findUser(id: string) {
  const users = (await getMongoDb()).collection("user");
  const query: Filter<Document> = { role: "operator", $or: [...(ObjectId.isValid(id) ? [{ _id: new ObjectId(id) }] : []), { $expr: { $eq: [{ $toString: "$_id" }, id] } }, { id }] };
  return { users, query };
}
export async function PATCH(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  if (!authorized(request)) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  const { id } = await context.params; const body = await request.json().catch(() => null);
  if (!body || (typeof body.isActive !== "boolean" && typeof body.name !== "string" && typeof body.phone !== "string")) return NextResponse.json({ message: "Provide a valid operator update." }, { status: 400 });
  const updates: Record<string, unknown> = {};
  if (typeof body.isActive === "boolean") updates.isActive = body.isActive;
  if (typeof body.name === "string" && body.name.trim().length >= 2) updates.name = body.name.trim();
  if (typeof body.phone === "string") updates.phone = body.phone.trim();
  const { users, query } = await findUser(id); const result = await users.updateOne(query, { $set: updates });
  if (!result.matchedCount) return NextResponse.json({ message: "Operator not found." }, { status: 404 });
  if (body.isActive === false) {
    // Sign a deactivated operator out everywhere.
    const user = await users.findOne(query, { projection: { _id: 1 } });
    if (user) await (await getMongoDb()).collection("session").deleteMany({ userId: { $in: [user._id, String(user._id)] } });
  }
  return NextResponse.json({ action: body.isActive === undefined ? "updated" : body.isActive ? "activated" : "deactivated" });
}
export async function DELETE(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  if (!authorized(request)) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  const { id } = await context.params; const { users, query } = await findUser(id); const user = await users.findOne(query, { projection: { _id: 1 } });
  if (!user) return NextResponse.json({ message: "Operator not found." }, { status: 404 });
  await Promise.all([users.deleteOne({ _id: user._id }), (await getMongoDb()).collection("account").deleteMany({ userId: { $in: [user._id, String(user._id)] } }), (await getMongoDb()).collection("session").deleteMany({ userId: { $in: [user._id, String(user._id)] } })]);
  return NextResponse.json({ action: "deleted" });
}
