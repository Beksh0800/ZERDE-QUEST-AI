import { z } from "zod";

export const skillLevelSchema = z.enum(["beginner", "developing", "advanced"]);
export const supportTypeSchema = z.enum([
  "guided",
  "guided_thinking",
  "independent",
]);

/** Ответ /api/ai/analyze (ТЗ §31). */
export const analysisSchema = z.object({
  success: z.enum(["yes", "partial", "no"]),
  skillAssessment: skillLevelSchema,
  needsSupport: z.boolean(),
  supportType: supportTypeSchema,
  feedback: z.string().min(1),
  nextQuestion: z.string(),
});

/** Ответ AI по итогам стартовой миссии (ТЗ §13). */
export const diagnosticSchema = z.object({
  observation: skillLevelSchema,
  researchQuestion: skillLevelSchema,
  hypothesis: skillLevelSchema,
  dataAnalysis: skillLevelSchema,
  conclusion: skillLevelSchema,
  feedback: z.string().min(1),
});

export const topicSchema = z.object({
  topics: z
    .array(
      z.object({
        emoji: z.string().default("🔬"),
        title: z.string().min(1),
        description: z.string().min(1),
      }),
    )
    .min(1)
    .max(5),
  clarifyingQuestion: z.string().optional(),
});

export const assistSchema = z.object({
  reply: z.string().min(1),
});

/* --------------------------- входные схемы ---------------------------- */

export const analyzeRequestSchema = z.object({
  mode: z.enum(["diagnostic", "step"]),
  studentAge: z.number().int().min(5).max(16).nullable(),
  grade: z.number().int().min(1).max(6).nullable(),
  currentSkill: z
    .enum([
      "observation",
      "researchQuestion",
      "hypothesis",
      "dataAnalysis",
      "conclusion",
    ])
    .optional(),
  currentLevel: skillLevelSchema.optional(),
  currentStep: z.string().optional(),
  task: z.string().optional(),
  studentAnswer: z.string().optional(),
  answers: z.record(z.string(), z.string()).optional(),
  context: z.record(z.string(), z.unknown()).optional(),
});

export const topicRequestSchema = z.object({
  studentAge: z.number().int().min(5).max(16).nullable(),
  grade: z.number().int().min(1).max(6).nullable(),
  interests: z.array(z.string()).default([]),
  category: z.string(),
  researchProfile: z.record(z.string(), z.string()).optional(),
  ownTopic: z.string().optional(),
  exclude: z.array(z.string()).default([]),
});

export const assistRequestSchema = z.object({
  studentAge: z.number().int().min(5).max(16).nullable(),
  grade: z.number().int().min(1).max(6).nullable(),
  studentName: z.string().optional(),
  supportType: supportTypeSchema,
  currentStep: z.string(),
  topic: z.string(),
  previousAnswers: z.record(z.string(), z.string()).default({}),
  /** Прогресс по квесту и незасохранённый черновик текущего шага. */
  progress: z.string().optional(),
  currentDraft: z.record(z.string(), z.string()).default({}),
  messages: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string().min(1).max(2000),
      }),
    )
    .min(1)
    .max(20),
});
