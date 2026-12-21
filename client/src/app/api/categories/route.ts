import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

/**
 * Same-origin proxy for the public Express categories endpoint.
 * Normalizes the configured API URL and retries IPv4 localhost when Node's
 * localhost resolver selects ::1 but the Express process is listening on IPv4.
 */
function getApiCandidates(): string[] {
  const configured =
    process.env.API_BASE_URL?.trim() ||
    process.env.NEXT_PUBLIC_API_URL?.trim() ||
    "http://localhost:5000/api";

  const normalized = configured.replace(/\/+$/, "");
  const withApiPath = /\/api$/i.test(normalized) ? normalized : `${normalized}/api`;
  const candidates = [withApiPath];

  try {
    const parsed = new URL(withApiPath);
    if (parsed.hostname === "localhost") {
      parsed.hostname = "127.0.0.1";
      candidates.push(parsed.toString().replace(/\/+$/, ""));
    }
  } catch {
    // The fetch below will return a controlled error for an invalid URL.
  }

  return [...new Set(candidates)];
}

export async function GET() {
  const candidates = getApiCandidates();
  for (const apiBase of candidates) {
    try {
      const response = await fetch(`${apiBase}/categories`, {
        method: "GET",
        cache: "no-store",
        headers: { Accept: "application/json" },
        signal: AbortSignal.timeout(10_000),
      });

      const payload: unknown = await response.json().catch(() => null);
      if (!response.ok) {
        console.error(`Categories API returned ${response.status} from ${apiBase}`, payload);
        return NextResponse.json(
          { message: "Waste categories are temporarily unavailable. Check that the Express API and database are running." },
          { status: response.status >= 500 ? 503 : response.status },
        );
      }

      if (!payload || typeof payload !== "object" || !Array.isArray((payload as { items?: unknown }).items)) {
        console.error("Categories API returned an unexpected payload:", payload);
        return NextResponse.json(
          { message: "The collection service returned an unexpected response." },
          { status: 502 },
        );
      }

      return NextResponse.json(payload, {
        headers: { "Cache-Control": "no-store, max-age=0" },
      });
    } catch (error) {
      console.error(`Categories proxy could not reach ${apiBase}:`, error);
    }
  }

  return NextResponse.json(
    {
      message:
        "Cannot connect to the EcoCollect API. Start the Express server on port 5000 and check API_BASE_URL in client/.env.local.",
    },
    { status: 503, headers: { "Cache-Control": "no-store" } },
  );
}
