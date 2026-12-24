import { MongoClient, type Db } from "mongodb";

const uri = process.env.MONGODB_URI;
if (!uri) throw new Error("MONGODB_URI is required for Better Auth");

const globalForMongo = globalThis as typeof globalThis & { mongoClient?: MongoClient };

// The driver connects on first use, so no top-level await is needed (seed scripts run as CommonJS).
export const mongoClient = globalForMongo.mongoClient ?? new MongoClient(uri);
if (process.env.NODE_ENV !== "production") globalForMongo.mongoClient = mongoClient;

export async function getMongoDb(): Promise<Db> {
  return mongoClient.db();
}
