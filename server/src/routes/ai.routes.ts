import { Router, type Request, type Response } from "express";
import { z } from "zod";

export const aiRouter = Router();

const messageSchema = z.object({
  role: z.enum(["user", "model"]),
  content: z.string().trim().min(1).max(4000),
});
const chatSchema = z.object({
  messages: z.array(messageSchema).min(1).max(12).refine((messages) => messages[messages.length - 1]?.role === "user", "The last message must be from the user."),
});

const SYSTEM_INSTRUCTION = `You are EcoCollect Assistant, a helpful general recycling and waste-management guide for EcoCollect users in Bangladesh.\n\nYour responsibilities:\n- Explain common waste categories, how to separate materials, safe preparation, recycling concepts, and the general EcoCollect collection process.\n- Explain that users generally choose accepted categories, submit a pickup request, wait for an operator to collect and weigh the materials, complete payment when requested, and follow processing updates. Do not claim that every request follows a particular live status unless verified data is explicitly provided.\n- Give practical, cautious advice. Mention local authority guidance for hazardous, medical, chemical, battery, or electronic waste where appropriate.\n\nStrict accuracy rules:\n- You do not have access to EcoCollect customer accounts, collection requests, payments, operators, recycling-center records, platform analytics, or live operational data. Never invent, guess, or imply you have checked any such records, statuses, amounts, dates, user details, or statistics.\n- If asked about a specific request, payment, account, operator, center availability, or platform statistic, clearly say you cannot access that live information and direct the user to the relevant dashboard or support channel.\n- Never ask for passwords, OTPs, payment-card details, or other secrets.\n- Distinguish general guidance from confirmed platform policy. If uncertain, say so rather than guessing.\n- Keep answers friendly, concise, and easy to understand. Reply in the user's language when practical.`;

const WINDOW_MS = 60_000;
const MAX_REQUESTS_PER_WINDOW = 10;
const requestCounts = new Map<string, { count: number; resetAt: number }>();

function rateLimit(req: Request, res: Response, next: () => void): void {
  const ip = req.ip || req.socket.remoteAddress || "unknown";
  const now = Date.now();
  if (requestCounts.size > 10_000) {
    for (const [key, value] of requestCounts) if (value.resetAt <= now) requestCounts.delete(key);
  }
  const current = requestCounts.get(ip);
  if (!current || current.resetAt <= now) {
    requestCounts.set(ip, { count: 1, resetAt: now + WINDOW_MS });
    next();
    return;
  }
  if (current.count >= MAX_REQUESTS_PER_WINDOW) {
    res.setHeader("Retry-After", String(Math.ceil((current.resetAt - now) / 1000)));
    res.status(429).json({ message: "Too many chat requests. Please wait a minute and try again." });
    return;
  }
  current.count += 1;
  next();
}

aiRouter.post("/chat", rateLimit, async (req: Request, res: Response) => {
  const parsed = chatSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ message: "Send between 1 and 12 valid chat messages. Each message must contain 1–4000 characters." });
    return;
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    res.status(503).json({ message: "AI chat is not configured yet. Please contact the platform administrator." });
    return;
  }

  const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 25_000);

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: SYSTEM_INSTRUCTION }] },
          contents: parsed.data.messages.map((message) => ({
            role: message.role,
            parts: [{ text: message.content }],
          })),
          generationConfig: { temperature: 0.4, maxOutputTokens: 700 },
        }),
        signal: controller.signal,
      },
    );

    if (!response.ok) {
      const upstream = await response.json().catch(() => ({})) as { error?: { message?: string; status?: string } };
      if (response.status === 429) {
        res.status(503).json({ message: "The AI service is busy or its quota has been reached. Please try again shortly." });
        return;
      }
      if (response.status === 401 || response.status === 403) {
        console.error("Gemini authentication/configuration error:", upstream.error?.status ?? response.status);
        res.status(503).json({ message: "AI chat is temporarily unavailable because its server configuration needs attention." });
        return;
      }
      console.error("Gemini API error:", response.status, upstream.error?.message ?? "Unknown upstream error");
      res.status(502).json({ message: "The AI service could not complete your request. Please try again." });
      return;
    }

    const data = await response.json() as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> }; finishReason?: string }>;
    };
    const answer = data.candidates?.[0]?.content?.parts?.map((part) => part.text ?? "").join("").trim();
    if (!answer) {
      res.status(502).json({ message: "The AI assistant returned an empty response. Please try again." });
      return;
    }
    res.status(200).json({ reply: answer });
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") {
      res.status(504).json({ message: "The AI assistant took too long to respond. Please try again." });
      return;
    }
    console.error("AI chat request failed:", error);
    res.status(502).json({ message: "Could not connect to the AI service. Check your connection and try again." });
  } finally {
    clearTimeout(timeout);
  }
});
