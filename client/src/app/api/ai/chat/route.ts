import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

function getApiCandidates(): string[] {
  const configured =
    process.env.API_BASE_URL?.trim() ||
    process.env.NEXT_PUBLIC_API_URL?.trim() ||
    "http://localhost:5000/api";

  const normalized = configured.replace(/\/+$/, "");
  const apiBase = /\/api$/i.test(normalized) ? normalized : `${normalized}/api`;
  const candidates = [apiBase];

  try {
    const parsed = new URL(apiBase);
    if (parsed.hostname === "localhost") {
      parsed.hostname = "127.0.0.1";
      candidates.push(parsed.toString().replace(/\/+$/, ""));
    }
  } catch {
    // Return a controlled configuration error below if the URL is invalid.
  }

  return [...new Set(candidates)];
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ message: "The chat message must be valid JSON." }, { status: 400 });
  }

  let lastError: unknown;
  for (const apiBase of getApiCandidates()) {
    try {
      const upstream = await fetch(`${apiBase}/ai/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(body),
        cache: "no-store",
        signal: AbortSignal.timeout(30_000),
      });

      const payload: unknown = await upstream.json().catch(() => null);
      if (!payload || typeof payload !== "object") {
        return NextResponse.json(
          { message: "The EcoCollect API returned an invalid response. Check the Express server logs." },
          { status: 502 },
        );
      }

      return NextResponse.json(payload, {
        status: upstream.status,
        headers: { "Cache-Control": "no-store" },
      });
    } catch (error) {
      lastError = error;
      console.error(`AI chat proxy could not reach ${apiBase}:`, error);
    }
  }

  console.error("AI chat proxy failed to reach the Express API:", lastError);
  return NextResponse.json(
    {
      message:
        "Cannot connect to the EcoCollect API. Make sure the Express server is running and API_BASE_URL in client/.env.local points to it.",
    },
    { status: 503, headers: { "Cache-Control": "no-store" } },
  );
}
