import type { AppRole } from "../middleware/auth.middleware.js";

declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string;
        role: AppRole;
      };
    }
  }
}

export {};
