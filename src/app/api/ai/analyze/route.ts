import { NextResponse } from "next/server";
import { chatJson } from "@/lib/ai/openrouter";
import {
  analyzeDiagnosticPrompt,
  analyzeStepPrompt,
  studentContext,
  SYSTEM_PROMPT,
} from "@/lib/ai/prompts";
import { badRequest, withAuth } from "@/lib/ai/respond";
import {
  analysisSchema,
  analyzeRequestSchema,
  diagnosticSchema,
} from "@/lib/ai/schema";

export const runtime = "nodejs";

export async function POST(request: Request) {
  return withAuth(request, async () => {
    const parsed = analyzeRequestSchema.safeParse(await request.json());
    if (!parsed.success) return badRequest(parsed.error.flatten());
    const input = parsed.data;

    const context = studentContext({
      studentAge: input.studentAge,
      grade: input.grade,
      currentStep: input.currentStep,
      previousAnswers: (input.context ?? {}) as Record<string, string>,
    });

    if (input.mode === "diagnostic") {
      const result = await chatJson(
        [
          { role: "system", content: SYSTEM_PROMPT },
          {
            role: "user",
            content: analyzeDiagnosticPrompt({
              context,
              answers: input.answers ?? {},
            }),
          },
        ],
        diagnosticSchema,
      );
      return NextResponse.json(result);
    }

    const result = await chatJson(
      [
        { role: "system", content: SYSTEM_PROMPT },
        {
          role: "user",
          content: analyzeStepPrompt({
            context,
            skill: input.currentSkill ?? "observation",
            level: input.currentLevel ?? "developing",
            task: input.task ?? "",
            studentAnswer: input.studentAnswer ?? "",
          }),
        },
      ],
      analysisSchema,
    );
    return NextResponse.json(result);
  });
}
