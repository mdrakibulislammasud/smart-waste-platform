import { authClient } from "@/lib/auth-client";

/**
 * Short-lived Better Auth JWT for `Authorization: Bearer` API calls.
 * The token is cached in memory until shortly before it expires, and concurrent callers share one request,
 * so a page no longer pays an extra auth round trip for every API call.
 */
type CachedToken = { token: string; expiresAt: number };

const EXPIRY_SKEW_MS = 60_000; // refresh one minute early
let cached: CachedToken | null = null;
let inflight: Promise<string> | null = null;
let listening = false;

function readExpiry(token: string): number {
  try {
    const payload = token.split(".")[1];
    const json = JSON.parse(atob(payload.replace(/-/g, "+").replace(/_/g, "/")));
    return typeof json.exp === "number" ? json.exp * 1000 : 0;
  } catch {
    return 0; // unreadable expiry -> do not cache
  }
}

/** Forget the cached token (call on sign-in / sign-out / account switch). */
export function clearApiTokenCache() {
  cached = null;
  inflight = null;
}

function watchSessionChanges() {
  if (listening || typeof window === "undefined") return;
  listening = true;
  try {
    authClient.$store.listen("$sessionSignal", () => clearApiTokenCache());
  } catch {
    /* the explicit clear on sign-out still applies */
  }
}

export async function getApiBearerToken(): Promise<string> {
  watchSessionChanges();
  if (cached && cached.expiresAt - EXPIRY_SKEW_MS > Date.now()) return cached.token;
  if (inflight) return inflight;

  inflight = (async () => {
    try {
      const { data, error } = await authClient.token();
      if (error || !data?.token) {
        throw new Error(error?.message ?? "Unable to obtain an API access token.");
      }
      const expiresAt = readExpiry(data.token);
      cached = expiresAt ? { token: data.token, expiresAt } : null;
      return data.token;
    } finally {
      inflight = null;
    }
  })();
  return inflight;
}
