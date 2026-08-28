import "server-only";
import type { ZodType } from "zod";

const ENDPOINT = "https://openrouter.ai/api/v1/chat/completions";
const TIMEOUT_MS = 30_000;

export class AiError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "AiError";
  }
}

export interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

function models(): string[] {
  const primary = process.env.OPENROUTER_MODEL || "openai/gpt-4o-mini";
  const fallback =
    process.env.OPENROUTER_MODEL_FALLBACK || "google/gemini-2.5-flash-lite";
  return primary === fallback ? [primary] : [primary, fallback];
}

async function callModel(
  model: string,
  messages: ChatMessage[],
  json: boolean,
): Promise<string> {
  const key = process.env.OPENROUTER_API_KEY;
  if (!key || key === "your_api_key_here") {
    throw new AiError("OPENROUTER_API_KEY_MISSING");
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(ENDPOINT, {
      method: "POST",
      signal: controller.signal,
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
        "HTTP-Referer": process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
        "X-Title": "ZERDE QUEST AI",
      },
      body: JSON.stringify({
        model,
        messages,
        temperature: json ? 0.2 : 0.6,
        max_tokens: 900,
        ...(json ? { response_format: { type: "json_object" } } : {}),
      }),
    });

    if (!res.ok) {
      const body = await res.text();
      throw new AiError(`OpenRouter ${res.status}: ${body.slice(0, 300)}`);
    }

    const payload = (await res.json()) as {
      choices?: { message?: { content?: string } }[];
    };
    const content = payload.choices?.[0]?.message?.content?.trim();
    if (!content) throw new AiError("EMPTY_RESPONSE");
    return content;
  } finally {
    clearTimeout(timer);
  }
}

/** Вытаскивает JSON даже если модель обернула его в ```json ... ```. */
function parseJson(raw: string): unknown {
  const fenced = raw.match(/```(?:json)?\s*([\s\S]*?)```/);
  const candidate = (fenced ? fenced[1] : raw).trim();
  const start = candidate.indexOf("{");
  const end = candidate.lastIndexOf("}");
  const slice = start >= 0 && end > start ? candidate.slice(start, end + 1) : candidate;
  return JSON.parse(slice);
}

/**
 * Запрашивает у модели структурированный JSON и валидирует его схемой.
 * Основная модель, при любой ошибке — запасная (ТЗ §6, решение по моделям).
 */
export async function chatJson<T>(
  messages: ChatMessage[],
  schema: ZodType<T>,
): Promise<T> {
  let lastError: unknown;
  for (const model of models()) {
    try {
      const raw = await callModel(model, messages, true);
      const parsed = schema.safeParse(parseJson(raw));
      if (parsed.success) return parsed.data;
      lastError = new AiError(`SCHEMA_MISMATCH: ${parsed.error.message}`);
    } catch (error) {
      lastError = error;
      // Отсутствующий ключ фолбэком не лечится.
      if (error instanceof AiError && error.message === "OPENROUTER_API_KEY_MISSING") {
        throw error;
      }
    }
  }
  throw lastError instanceof Error ? lastError : new AiError("AI_FAILED");
}

/** Свободный текстовый ответ (AI Assistant). */
export async function chatText(messages: ChatMessage[]): Promise<string> {
  let lastError: unknown;
  for (const model of models()) {
    try {
      return await callModel(model, messages, false);
    } catch (error) {
      lastError = error;
      if (error instanceof AiError && error.message === "OPENROUTER_API_KEY_MISSING") {
        throw error;
      }
    }
  }
  throw lastError instanceof Error ? lastError : new AiError("AI_FAILED");
}
