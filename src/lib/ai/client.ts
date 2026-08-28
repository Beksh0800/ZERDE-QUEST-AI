import { getFirebaseAuth } from "@/lib/firebase/client";
import { t } from "@/lib/i18n/kk";
import type {
  AiAnalysis,
  AssistMessage,
  CategoryKey,
  ResearchProfile,
  SkillKey,
  SkillLevel,
  SupportType,
} from "@/lib/types";

export interface DiagnosticAiResult extends Record<SkillKey, SkillLevel> {
  feedback: string;
}

async function post<T>(path: string, body: unknown): Promise<T> {
  const user = getFirebaseAuth().currentUser;
  if (!user) throw new Error(t.errors.aiUnavailable);
  const token = await user.getIdToken();

  const res = await fetch(path, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const payload = (await res.json().catch(() => ({}))) as { error?: string };
    console.error(`[ai] ${path} failed:`, res.status, payload.error);
    throw new Error(t.errors.aiUnavailable);
  }
  return (await res.json()) as T;
}

export function analyzeDiagnostic(input: {
  studentAge: number | null;
  grade: number | null;
  answers: Record<string, string>;
}): Promise<DiagnosticAiResult> {
  return post<DiagnosticAiResult>("/api/ai/analyze", {
    mode: "diagnostic",
    ...input,
  });
}

export function analyzeStep(input: {
  studentAge: number | null;
  grade: number | null;
  currentSkill: SkillKey;
  currentLevel: SkillLevel;
  currentStep: string;
  task: string;
  studentAnswer: string;
  context?: Record<string, string>;
}): Promise<AiAnalysis> {
  return post<AiAnalysis>("/api/ai/analyze", { mode: "step", ...input });
}

export function generateTopics(input: {
  studentAge: number | null;
  grade: number | null;
  interests: CategoryKey[];
  category: string;
  researchProfile?: ResearchProfile | null;
  ownTopic?: string;
  exclude?: string[];
}): Promise<{
  topics: { emoji: string; title: string; description: string }[];
  clarifyingQuestion?: string;
}> {
  const { researchProfile, ...rest } = input;
  const profile = researchProfile
    ? {
        observation: researchProfile.observation,
        researchQuestion: researchProfile.researchQuestion,
        hypothesis: researchProfile.hypothesis,
        dataAnalysis: researchProfile.dataAnalysis,
        conclusion: researchProfile.conclusion,
      }
    : undefined;
  return post("/api/ai/topic", { ...rest, researchProfile: profile });
}

export async function askAssistant(input: {
  studentAge: number | null;
  grade: number | null;
  studentName?: string;
  supportType: SupportType;
  currentStep: string;
  topic: string;
  previousAnswers: Record<string, string>;
  progress?: string;
  currentDraft?: Record<string, string>;
  messages: AssistMessage[];
}): Promise<string> {
  const { reply } = await post<{ reply: string }>("/api/ai/assist", input);
  return reply;
}
