
import "dotenv/config";
import mongoose from "mongoose";
import { connectDatabase } from "../src/config/database.js";
import { Area } from "../src/models/Area.model.js";

// Bangladesh's 64 administrative districts.
const DISTRICTS = [
  "Bagerhat", "Bandarban", "Barguna", "Barishal", "Bhola", "Bogura",
  "Brahmanbaria", "Chandpur", "Chapainawabganj", "Chattogram", "Chuadanga",
  "Cox's Bazar", "Cumilla", "Dhaka", "Dinajpur", "Faridpur", "Feni",
  "Gaibandha", "Gazipur", "Gopalganj", "Habiganj", "Jamalpur", "Jashore",
  "Jhalokati", "Jhenaidah", "Joypurhat", "Khagrachhari", "Khulna",
  "Kishoreganj", "Kurigram", "Kushtia", "Lakshmipur", "Lalmonirhat",
  "Madaripur", "Magura", "Manikganj", "Meherpur", "Moulvibazar",
  "Munshiganj", "Mymensingh", "Naogaon", "Narail", "Narayanganj",
  "Narsingdi", "Natore", "Netrokona", "Nilphamari", "Noakhali", "Pabna",
  "Panchagarh", "Patuakhali", "Pirojpur", "Rajbari", "Rajshahi", "Rangamati",
  "Rangpur", "Satkhira", "Shariatpur", "Sherpur", "Sirajganj", "Sunamganj",
  "Sylhet", "Tangail", "Thakurgaon",
] as const;

async function main() {
  const uri = (globalThis as typeof globalThis & {
    process?: { env?: Record<string, string | undefined> };
  }).process?.env?.MONGODB_URI;

  if (!uri) {
    throw new Error("MONGODB_URI is missing from server/.env");
  }

  await connectDatabase(uri);

  let created = 0;
  let existingCount = 0;

  for (const district of DISTRICTS) {
    // Preserve existing areas and their active/inactive status.
    const existing = await Area.findOne({
      cityOrDistrict: district,
    });

    if (existing) {
      existingCount += 1;
      continue;
    }

    // Create an area only when the district does not exist.
    await Area.create({
      name: `${district} Collection Service`,
      cityOrDistrict: district,
      description: `Collection service area for ${district} District.`,
      isActive: true,
    });

    created += 1;
  }

  // Verify all districts exist, regardless of active status.
  const existingDistricts = await Area.distinct("cityOrDistrict", {
    cityOrDistrict: { $in: [...DISTRICTS] },
  });

  // Count districts that currently have an active service area.
  const activeDistricts = await Area.distinct("cityOrDistrict", {
    isActive: true,
    cityOrDistrict: { $in: [...DISTRICTS] },
  });

  const inactiveDistricts = await Area.distinct("cityOrDistrict", {
    isActive: false,
    cityOrDistrict: { $in: [...DISTRICTS] },
  });

  console.log("\nBangladesh service-area seed completed.");
  console.log("----------------------------------------");
  console.log(`Districts in seed: ${DISTRICTS.length}`);
  console.log(`New areas created: ${created}`);
  console.log(`Existing districts preserved: ${existingCount}`);
  console.log(`Districts found: ${existingDistricts.length}/64`);
  console.log(`Active districts: ${activeDistricts.length}`);
  console.log(`Inactive districts: ${inactiveDistricts.length}`);
  console.log("----------------------------------------");

  if (existingDistricts.length !== 64) {
    throw new Error(
      "Not all 64 districts have an area record. Please inspect the database.",
    );
  }

  console.log("All 64 districts have an area record.");
  console.log("Existing active/inactive statuses were preserved.");
}

main()
  .catch((error: unknown) => {
    console.error("Failed to seed Bangladesh service areas:", error);
    (globalThis as typeof globalThis & { process: { exitCode: number } }).process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
