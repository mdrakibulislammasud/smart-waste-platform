import type { NextFunction, Request, Response } from "express";
import { createRemoteJWKSet, jwtVerify } from "jose";
import mongoose, { Types } from "mongoose";

export type AppRole = "admin" | "operator" | "customer";

const authBaseUrl = (process.env.BETTER_AUTH_URL ?? "http://localhost:3000").replace(/\/$/, "");
const jwks = createRemoteJWKSet(new URL(`${authBaseUrl.replace(/\/$/, "")}/api/auth/jwks`));

function isAppRole(value: unknown): value is AppRole {
  return value === "admin" || value === "operator" || value === "customer";
}

export async function authenticateBearerToken(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  const authorization = req.headers.authorization;
  const [scheme, token] = authorization?.split(" ") ?? [];

  if (scheme !== "Bearer" || !token) {
    res.status(401).json({ message: "A valid Bearer token is required." });
    return;
  }

  try {
    const { payload } = await jwtVerify(token, jwks, {
      issuer: authBaseUrl,
      audience: authBaseUrl,
    });

    const id = typeof payload.sub === "string" ? payload.sub : payload.id;
    if (typeof id !== "string" || !Types.ObjectId.isValid(id) || !isAppRole(payload.role) || payload.isActive === false) {
      res.status(401).json({ message: "The access token is missing a valid user identity or role." });
      return;
    }

    // JWT claims can outlive an Admin's account deactivation or role change.
    // Re-check the authoritative Better Auth user record on every API request.
    const db = mongoose.connection.db;
    if (!db) {
      res.status(503).json({ message: "Authentication service is temporarily unavailable." });
      return;
    }
    const user = await db.collection("user").findOne(
      { _id: new Types.ObjectId(id) },
      { projection: { role: 1, isActive: 1 } },
    );
    if (!user || user.isActive === false || !isAppRole(user.role) || user.role !== payload.role) {
      res.status(401).json({ message: "This account is inactive or its access permissions have changed. Please sign in again." });
      return;
    }

    req.user = { id, role: user.role };
    next();
  } catch {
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
