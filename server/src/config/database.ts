import mongoose from "mongoose";

let connectionPromise: Promise<typeof mongoose> | null = null;

export async function connectDatabase(uri: string): Promise<void> {
  if (mongoose.connection.readyState === 1) {
    return;
  }

  if (!connectionPromise) {
    mongoose.set("strictQuery", true);

    connectionPromise = mongoose.connect(uri).catch((error: unknown) => {
      connectionPromise = null;
      throw error;
    });
  }

  try {
    await connectionPromise;
    console.info("MongoDB connected");
  } finally {
    connectionPromise = null;
  }
}
