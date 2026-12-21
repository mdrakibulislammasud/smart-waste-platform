import dotenv from "dotenv";
import type { ObjectId } from "mongodb";

dotenv.config({ path: ".env.local" });

const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
const password = process.env.ADMIN_PASSWORD;
const name = process.env.ADMIN_NAME?.trim() || "Platform Admin";
const phone = process.env.ADMIN_PHONE?.trim() || "+8801700000000";

if (!email || !password) {
  throw new Error("Set ADMIN_EMAIL and ADMIN_PASSWORD in client/.env.local before running the seed script.");
}
if (password.length < 12) {
  throw new Error("ADMIN_PASSWORD must contain at least 12 characters.");
}

async function seedAdmin() {
  // Load auth only after .env.local has been read because auth.ts validates its secret at import time.
  const [{ auth }, { getMongoDb }] = await Promise.all([
    import("../src/lib/auth.js"),
    import("../src/lib/mongodb.js"),
  ]);
  const db = await getMongoDb();
  const users = db.collection<{ _id: ObjectId; email: string; role?: string }>("user");
  let user = await users.findOne({ email });

  if (!user) {
    const created = await auth.api.signUpEmail({
      body: { name, email: email!, password: password!, phone },
    });
    if (!created?.user?.id) throw new Error("Better Auth did not return the newly created admin user.");
    user = await users.findOne({ email });
  }

  if (!user) throw new Error("Could not locate the admin user in the Better Auth user collection.");
  await users.updateOne({ _id: user._id }, { $set: { role: "admin" } });
  console.info(`Admin account ready: ${email}`);
}

seedAdmin().catch((error: unknown) => {
  console.error("Admin seed failed:", error);
  process.exitCode = 1;
});
