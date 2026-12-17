import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import { connectDatabase } from "./config/database.js";
import { adminRouter } from "./routes/admin.routes.js";
import { Category } from "./models/Category.model.js";
import { requestRouter } from "./routes/request.routes.js";
import { operatorRouter } from "./routes/operator.routes.js";
import { paymentRouter, paymentCallbackRouter } from "./routes/payment.routes.js";
import { analyticsRouter } from "./routes/analytics.routes.js";
import { aiRouter } from "./routes/ai.routes.js";
import { notificationRouter } from "./routes/notification.routes.js";
import { profileRouter } from "./routes/profile.routes.js";

const app = express();
const port = Number(process.env.PORT ?? 5000);

app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_URL ?? "http://localhost:3000", credentials: true }));
app.use(morgan("dev"));
// SSLCommerz sends callback and IPN payloads as application/x-www-form-urlencoded.
app.use(express.urlencoded({ extended: false, limit: "1mb" }));
app.use(express.json({ limit: "1mb" }));
app.use("/api/payments/callback", paymentCallbackRouter);

app.get("/", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "Welcome to EcoCollect API",
    description: "Smart Waste Collection & Recycling Platform",
    status: "Running",
    version: "1.0.0",
    endpoints: { health: "/health", categories: "/api/categories", requests: "/api/requests", admin: "/api/admin", payments: "/api/payments", analytics: "/api/analytics", aiChat: "/api/ai/chat", notifications: "/api/notifications", profile: "/api/profile" },
  });
});

app.get("/health", (_req, res) => {
  res.status(200).json({ success: true, status: "Healthy", message: "EcoCollect API is running." });
});

app.get("/api/categories", async (_req, res, next) => {
  try {
    const items = await Category.find({ isActive: true }).select("name description image acceptedExamples pricePerKg").sort({ name: 1 }).lean();
    res.json({ items });
  } catch (error) { next(error); }
});

app.use("/api/requests", requestRouter);
app.use("/api/admin", adminRouter);
app.use("/api/operator", operatorRouter);
app.use("/api/payments", paymentRouter);
app.use("/api/analytics", analyticsRouter);
app.use("/api/ai", aiRouter);
app.use("/api/notifications", notificationRouter);
app.use("/api/profile", profileRouter);

app.use((error: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error(error);
  const status = typeof error === "object" && error !== null && "status" in error && typeof error.status === "number" ? error.status : 400;
  res.status(status).json({ message: error instanceof Error ? error.message : "Request failed." });
});

async function start(): Promise<void> {
  const mongoUri = process.env.MONGODB_URI;
  if (!mongoUri) throw new Error("MONGODB_URI is required");
  await connectDatabase(mongoUri);
  app.listen(port, () => console.info("EcoCollect API listening on http://localhost:" + port));
}

start().catch((error: unknown) => {
  console.error("Failed to start API:", error);
  process.exit(1);
});
