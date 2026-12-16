import { authClient } from "@/lib/auth-client";

/** Gets a short-lived Better Auth JWT for Authorization: Bearer API calls. */
export async function getApiBearerToken(): Promise<string> {
  const { data, error } = await authClient.token();
  if (error || !data?.token) {
    throw new Error(error?.message ?? "Unable to obtain an API access token.");
  }
  return data.token;
}
