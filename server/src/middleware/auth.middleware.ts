import type { NextFunction, Request, Response } from "express";
import mongoose, { Types } from "mongoose";
import { createRemoteJWKSet, jwtVerify } from "jose";

export type AppRole = "admin" | "operator" | "customer";

const authBaseUrl = (process.env.BETTER_AUTH_URL ?? "http://localhost:3000").replace(/\/$/, "");
const jwks = createRemoteJWKSet(new URL(`${authBaseUrl}/api/auth/jwks`));

function isAppRole(value: unknown): value is AppRole {
  return value === "admin" || value === "operator" || value === "customer";
}

/** Verify the signed token, then load the current account state from MongoDB.
 * Never authorize from role/isActive claims alone: those claims can be stale
 * after an administrator changes or disables an account.
 */
export async function authenticateBearerToken(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  const authorization = req.headers.authorization;
  const [scheme, token, extra] = authorization?.trim().split(/\s+/) ?? [];
  if (scheme !== "Bearer" || !token || extra) {
    res.status(401).json({ message: "A valid Bearer token is required." });
    return;
  }

  try {
    const { payload } = await jwtVerify(token, jwks, {
      issuer: authBaseUrl,
      audience: authBaseUrl,
    });
    const id = typeof payload.sub === "string" ? payload.sub : payload.id;
    if (typeof id !== "string" || !id.trim()) {
      res.status(401).json({ message: "The access token is missing a valid user identity." });
      return;
    }

    const db = mongoose.connection.db;
    if (!db) {
      res.status(503).json({ message: "Authentication service is temporarily unavailable." });
      return;
    }
    if (!Types.ObjectId.isValid(id)) {
      res.status(401).json({ message: "The access token contains an invalid user identity." });
      return;
    }
    const userId = new Types.ObjectId(id);
    const user = await db.collection("user").findOne(
      { _id: userId },
      { projection: { role: 1, isActive: 1 } },
    );
    if (!user || user.isActive === false || !isAppRole(user.role)) {
      res.status(401).json({ message: "This account is unavailable. Please sign in again or contact an administrator." });
      return;
    }

    req.user = { id: String(user._id), role: user.role };
    next();
  } catch (error) {
    if (error instanceof Error && error.name === "MongoServerSelectionError") {
      res.status(503).json({ message: "Authentication service is temporarily unavailable." });
      return;
    }
    res.status(401).json({ message: "Invalid or expired access token." });
  }
}

export function requireRole(...roles: AppRole[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ message: "Authentication is required." });
      return;
    }
    if (!roles.includes(req.user.role)) {
      res.status(403).json({ message: "You do not have permission to access this resource." });
      return;
    }
    next();
  };
}
