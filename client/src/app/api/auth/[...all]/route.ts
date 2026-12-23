import { toNextJsHandler } from "better-auth/next-js";
import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";

export const runtime = "nodejs";

const handlers = toNextJsHandler(auth);

export const GET = handlers.GET;

export async function POST(request: Request) {
  const pathname = new URL(request.url).pathname;
  if (pathname.endsWith("/sign-up/email")) {
    let body: unknown;
    try {
      body = await request.clone().json();
    } catch {
      return NextResponse.json(
        { code: "INVALID_BODY", message: "A valid JSON request body is required." },
        { status: 400 },
      );
    }

    const phone =
      typeof body === "object" && body !== null && "phone" in body
        ? (body as { phone?: unknown }).phone
        : undefined;
    const normalizedPhone = typeof phone === "string" ? phone.trim() : "";

    if (
      !/^[+0-9()\s-]{7,25}$/.test(normalizedPhone) ||
      normalizedPhone.replace(/\D/g, "").length < 7
    ) {
      return NextResponse.json(
        {
          code: "INVALID_PHONE",
          message: "Enter a valid phone number (7–25 characters and at least 7 digits).",
        },
        { status: 400 },
      );
    }
  }

  return handlers.POST(request);
}
