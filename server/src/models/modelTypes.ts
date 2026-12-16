import type { Types } from "mongoose";

/** Better Auth owns user identity; these refs target its MongoDB user collection. */
export type UserId = Types.ObjectId;
