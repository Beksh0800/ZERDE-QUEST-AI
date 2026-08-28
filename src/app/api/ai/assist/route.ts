import { NextResponse } from "next/server";
import { chatText } from "@/lib/ai/openrouter";
import { assistSystemPrompt, studentContext } from "@/lib/ai/prompts";
import { badRequest, withAuth } from "@/lib/ai/respond";
import { assistRequestSchema } from "@/lib/ai/schema";

export const runtime = "nodejs";

export async function POST(request: Request) {
  return withAuth(request, async () => {
    const parsed = assistRequestSchema.safeParse(await request.json());
    if (!parsed.success) return badRequest(parsed.error.flatten());
    const input = parsed.data;

    const context = studentContext({
      studentAge: input.studentAge,
      grade: input.grade,
      supportType: input.supportType,
      topic: input.topic,
      currentStep: input.currentStep,
      previousAnswers: input.previousAnswers,
      progress: input.progress,
      currentDraft: input.currentDraft,
    });

    const reply = await chatText([
      { role: "system", content: assistSystemPrompt(context) },
      ...input.messages,
    ]);

    return NextResponse.json({ reply });
  });
}
