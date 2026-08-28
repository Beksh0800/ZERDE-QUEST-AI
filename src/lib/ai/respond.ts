import "server-only";
import { NextResponse } from "next/server";
import { rateLimited, verifyIdToken } from "@/lib/ai/guard";
import { AiError } from "@/lib/ai/openrouter";

/** Общая обвязка AI-роутов: проверка токена, rate-limit, единый формат ошибок. */
export async function withAuth(
  request: Request,
  handler: (uid: string) => Promise<NextResponse>,
): Promise<NextResponse> {
  const uid = await verifyIdToken(request.headers.get("authorization"));
  if (!uid) {
    return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
  }
  if (rateLimited(uid)) {
    return NextResponse.json({ error: "RATE_LIMITED" }, { status: 429 });
  }
  try {
    return await handler(uid);
  } catch (error) {
    if (error instanceof AiError && error.message === "OPENROUTER_API_KEY_MISSING") {
      console.error("[ai] OPENROUTER_API_KEY is not set");
      return NextResponse.json({ error: "AI_NOT_CONFIGURED" }, { status: 503 });
    }
    console.error("[ai] request failed:", error);
    return NextResponse.json({ error: "AI_FAILED" }, { status: 502 });
  }
}

export function badRequest(details: unknown) {
  return NextResponse.json({ error: "BAD_REQUEST", details }, { status: 400 });
}
