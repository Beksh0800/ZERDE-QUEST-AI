import { NextResponse } from "next/server";
import { chatJson } from "@/lib/ai/openrouter";
import {
  ownTopicPrompt,
  studentContext,
  SYSTEM_PROMPT,
  topicPrompt,
} from "@/lib/ai/prompts";
import { badRequest, withAuth } from "@/lib/ai/respond";
import { topicRequestSchema, topicSchema } from "@/lib/ai/schema";

export const runtime = "nodejs";

export async function POST(request: Request) {
  return withAuth(request, async () => {
    const parsed = topicRequestSchema.safeParse(await request.json());
    if (!parsed.success) return badRequest(parsed.error.flatten());
    const input = parsed.data;

    const profile = input.researchProfile
      ? Object.entries(input.researchProfile)
          .map(([k, v]) => `${k}=${v}`)
          .join(", ")
      : "";

    const context = [
      studentContext({ studentAge: input.studentAge, grade: input.grade }),
      profile ? `Research profile: ${profile}` : "",
    ]
      .filter(Boolean)
      .join("\n");

    const prompt = input.ownTopic
      ? ownTopicPrompt({ context, ownTopic: input.ownTopic })
      : topicPrompt({
          context,
          category: input.category,
          interests: input.interests,
          exclude: input.exclude,
        });

    const result = await chatJson(
      [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: prompt },
      ],
      topicSchema,
    );
    return NextResponse.json(result);
  });
}
