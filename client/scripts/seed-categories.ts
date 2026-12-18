import dotenv from "dotenv";
import { MongoClient } from "mongodb";

dotenv.config({ path: ".env.local" });
const uri = process.env.MONGODB_URI;
const categories = [
  { name: "Paper & Cardboard", description: "Clean, dry paper and cardboard suitable for sorting and recycling.", image: "https://images.unsplash.com/photo-1605600659873-d808a13e4d9a?w=1000", acceptedExamples: ["Newspapers", "Office paper", "Cardboard boxes", "Paper packaging"], pricePerKg: 12 },
  { name: "Glass Waste", description: "Reusable and recyclable glass containers, separated safely by type.", image: "https://images.unsplash.com/photo-1513558161293-cdaf765edfd4?w=1000", acceptedExamples: ["Glass bottles", "Glass jars", "Food containers"], pricePerKg: 5 },
  { name: "Metal Waste", description: "Sorted metal scrap and clean metal packaging for recovery and recycling.", image: "https://images.unsplash.com/photo-1504917595217-d4dc5ebe6122?w=1000", acceptedExamples: ["Aluminium cans", "Steel tins", "Metal scraps"], pricePerKg: 35 },
  { name: "Electronic Waste", description: "Small household electronics and accessories that need responsible handling.", image: "https://images.unsplash.com/photo-1550009158-9ebf69173e03?w=1000", acceptedExamples: ["Cables", "Keyboards", "Small devices", "Chargers"], pricePerKg: 80 },
  { name: "Organic Waste", description: "Separate biodegradable kitchen and garden waste for appropriate composting.", image: "https://images.unsplash.com/photo-1540420773420-3366772f4999?w=1000", acceptedExamples: ["Fruit peels", "Vegetable scraps", "Leaves", "Food scraps"], pricePerKg: 3 },
];
async function main() {
  if (!uri) throw new Error("MONGODB_URI is required in client/.env.local.");
  const client = new MongoClient(uri); await client.connect();
  try {
    const collection = client.db().collection("categories");
    const existingPlastic = await collection.findOne({ name: "Plastic Bottles" });
    if (!existingPlastic) { const now = new Date(); await collection.insertOne({ name: "Plastic Bottles", description: "Clean PET bottles and recyclable plastic containers.", image: "https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?w=1000", imagePublicId: "", acceptedExamples: ["PET bottles", "Water bottles", "Clean plastic containers"], pricePerKg: 18, isActive: true, createdAt: now, updatedAt: now }); console.info("Created missing Plastic Bottles category."); }
    for (const category of categories) {
      const existing = await collection.findOne({ name: category.name });
      if (existing) { console.info(`Preserved existing category: ${category.name}`); continue; }
      const now = new Date(); await collection.insertOne({ ...category, imagePublicId: "", isActive: true, createdAt: now, updatedAt: now });
      console.info(`Created category: ${category.name}`);
    }
    console.info("Category setup finished. Existing category records and prices were not modified.");
    console.warn("Starter BDT/kg rates are editable examples, not verified market quotations. Review them in Admin > Categories before accepting real requests.");
  } finally { await client.close(); }
}
main().catch((error: unknown) => { console.error("Category setup failed:", error); process.exitCode = 1; });
