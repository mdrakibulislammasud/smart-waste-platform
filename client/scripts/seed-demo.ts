import dotenv from "dotenv";
import { MongoClient, ObjectId } from "mongodb";

dotenv.config({ path: ".env.local" });

const mongoUri = process.env.MONGODB_URI;
const demoAccounts = [
  { role: "admin", email: (process.env.DEMO_ADMIN_EMAIL ?? "admin@ecocycle.local").trim().toLowerCase(), name: "EcoCollect Demo Admin", phone: process.env.DEMO_ADMIN_PHONE ?? "+8801700000001", password: process.env.DEMO_ADMIN_PASSWORD },
  { role: "operator", email: (process.env.DEMO_OPERATOR_EMAIL ?? "operator@ecocycle.local").trim().toLowerCase(), name: "EcoCollect Demo Operator", phone: process.env.DEMO_OPERATOR_PHONE ?? "+8801700000002", password: process.env.DEMO_OPERATOR_PASSWORD },
  { role: "customer", email: (process.env.DEMO_CUSTOMER_EMAIL ?? "customer@ecocycle.local").trim().toLowerCase(), name: "EcoCollect Demo Customer", phone: process.env.DEMO_CUSTOMER_PHONE ?? "+8801700000003", password: process.env.DEMO_CUSTOMER_PASSWORD },
] as const;

async function main() {
  if (!mongoUri) throw new Error("MONGODB_URI is required in client/.env.local.");
  const [{ auth }, client] = await Promise.all([
    import("../src/lib/auth.js"),
    new MongoClient(mongoUri).connect(),
  ]);
  try {
    const db = client.db();
    const users = db.collection("user");
    const accounts = new Map<string, ObjectId>();

    for (const account of demoAccounts) {
      let user = await users.findOne({ email: account.email });
      const accountAlreadyExists = Boolean(user);

      if (!user) {
        if (!account.password || account.password.length < 12) {
          throw new Error(`Set ${account.role.toUpperCase()} demo password (at least 12 characters) in client/.env.local before creating ${account.email}.`);
        }

        await auth.api.signUpEmail({
          body: {
            name: account.name,
            email: account.email,
            password: account.password,
            phone: account.phone,
          },
        });

        user = await users.findOne({ email: account.email });

        if (!user?._id) {
          throw new Error(`Could not create or locate demo ${account.role} account.`);
        }

        // Assign the role only to a newly created demo account.
        await users.updateOne(
          { _id: user._id },
          { $set: { role: account.role, isActive: true } }
        );
      } else {
        // Never modify the role or activation status of an existing account.
        const existingRole = typeof user.role === "string" ? user.role : "";

        if (existingRole !== account.role) {
          throw new Error(
            `Existing account ${account.email} has role "${existingRole || "unset"}"; expected "${account.role}". No account changes were made.`
          );
        }
      }

      if (!user?._id) {
        throw new Error(`Could not create or locate demo ${account.role} account.`);
      }

      const userId = user._id instanceof ObjectId
        ? user._id
        : new ObjectId(String(user._id));

      accounts.set(account.role, userId);

      console.info(
        `Demo ${account.role} ready: ${account.email}${accountAlreadyExists
          ? " (existing account reused; role verified; password was NOT changed)"
          : " (new account created)"}`
      );
    }
    const adminId = accounts.get("admin")!;
    const operatorId = accounts.get("operator")!;
    const customerId = accounts.get("customer")!;
    const areas = db.collection("areas");
    const categories = db.collection("categories");
    const requests = db.collection("collectionrequests");
    const notifications = db.collection("notifications");

    const areaResult = await areas.findOneAndUpdate(
      { name: "Dhanmondi", cityOrDistrict: "Dhaka" },
      { $set: { description: "Demo service area for EcoCollect collection testing.", isActive: true }, $setOnInsert: { createdAt: new Date() } },
      { upsert: true, returnDocument: "after" },
    );
    const areaId = areaResult?._id ?? (await areas.findOne({ name: "Dhanmondi", cityOrDistrict: "Dhaka" }))!._id;

    const categoryResult = await categories.findOneAndUpdate(
      { name: "Plastic Bottles" },
      { $set: { description: "Clean PET bottles and recyclable plastic containers.", image: "https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?w=800", acceptedExamples: ["PET bottles", "Water bottles", "Clean plastic containers"], pricePerKg: 18, isActive: true }, $setOnInsert: { createdAt: new Date() } },
      { upsert: true, returnDocument: "after" },
    );
    const categoryId = categoryResult?._id ?? (await categories.findOne({ name: "Plastic Bottles" }))!._id;

    const requestNumber = "SW-DEMO-0001";
    const now = new Date();
    const requestId = new ObjectId();
    await requests.updateOne(
      { requestNumber },
      { $setOnInsert: {
        _id: requestId, requestNumber, customer: customerId, operator: operatorId, area: areaId,
        items: [{ _id: new ObjectId(), category: categoryId, categorySnapshotName: "Plastic Bottles", description: "Demo clean plastic bottles", unitPrice: 18, estimatedWeight: 5, actualWeight: null, recyclableWeight: 0, nonRecyclableWeight: 0, processingStatus: "PENDING", recyclingCenter: null, processingNotes: "", wasteImage: "" }],
        pickupAddress: "House 12, Road 4, Dhanmondi, Dhaka", additionalInstructions: "Demo record created by seed:demo.",
        status: "SCHEDULED", paymentStatus: "UNPAID",
        schedule: { preferredDate: new Date(now.getTime() + 2 * 86400000), preferredTimeSlot: "10:00 AM - 12:00 PM", confirmedDate: new Date(now.getTime() + 2 * 86400000), confirmedTimeSlot: "10:00 AM - 12:00 PM", collectedAt: null },
        fees: { estimatedCollectionFee: 90, finalCollectionFee: null, serviceFee: 0, discount: 0, currency: "BDT" },
        timeline: [{ status: "REQUESTED", note: "Demo collection request submitted.", changedBy: customerId, changedAt: now }, { status: "APPROVED", note: "Demo request assigned to operator.", changedBy: adminId, changedAt: now }, { status: "SCHEDULED", note: "Demo pickup scheduled.", changedBy: operatorId, changedAt: now }],
        rejectionReason: "", collectionNotes: "", collectionProofImage: "", createdAt: now, updatedAt: now,
      } },
      { upsert: true },
    );
    const seededRequest = await requests.findOne({ requestNumber }, { projection: { _id: 1 } });

    const demoNotifications = [
      { recipient: customerId, title: "Demo pickup scheduled", message: `${requestNumber} has a demo pickup scheduled.`, type: "PICKUP_SCHEDULED" },
      { recipient: operatorId, title: "Demo collection assigned", message: `${requestNumber} is assigned to your demo operator account.`, type: "OPERATOR_ASSIGNED" },
      { recipient: adminId, title: "Demo request awaiting review", message: `${requestNumber} is available in the admin demo data.`, type: "REQUEST_CREATED" },
    ];
    for (const item of demoNotifications) {
      await notifications.updateOne(
        { recipient: item.recipient, title: item.title, message: item.message },
        { $setOnInsert: { ...item, collectionRequest: seededRequest?._id ?? requestId, isRead: false, readAt: null, createdAt: now, updatedAt: now } },
        { upsert: true },
      );
    }
    console.info("Demo sample data ready: Dhanmondi area, Plastic Bottles category, SW-DEMO-0001 and role-specific notifications.");
  } finally {
    await client.close();
  }
}

main().catch((error: unknown) => {
  console.error("Demo seed failed:", error);
  process.exitCode = 1;
});
