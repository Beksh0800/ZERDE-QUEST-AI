"use client";

import { useState } from "react";
import { analyzeStep } from "@/lib/ai/client";
import { t } from "@/lib/i18n/kk";
import type {
  AiAnalysis,
  Project,
  ProjectSteps,
  SkillKey,
  SkillLevel,
  StepNumber,
  SupportType,
} from "@/lib/types";

export interface StepProps {
  project: Project;
  step: StepNumber;
  supportType: SupportType;
  skillLevel: SkillLevel;
  studentAge: number | null;
  grade: number | null;
  onSave: <K extends keyof ProjectSteps>(
    step: K,
    data: ProjectSteps[K],
  ) => Promise<void>;
  onGoNext: () => void;
}

/**
 * Общий сценарий шага: отправить ответ на анализ AI, показать встречный вопрос,
 * сохранить. Шаг закрывается, только если AI не оценил ответ как «no» —
 * но ребёнок всегда может пойти дальше вручную (не блокируем прогресс).
 */
export function useStepAnalysis(props: StepProps) {
  const [analysis, setAnalysis] = useState<AiAnalysis | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function runAndSave<K extends keyof ProjectSteps>(input: {
    stepKey: K;
    skill: SkillKey;
    task: string;
    studentAnswer: string;
    context?: Record<string, string>;
    build: (analysis: AiAnalysis, completed: boolean) => ProjectSteps[K];
  }) {
    setSaving(true);
    setError("");
    try {
      const result = await analyzeStep({
        studentAge: props.studentAge,
        grade: props.grade,
        currentSkill: input.skill,
        currentLevel: props.skillLevel,
        currentStep: t.quest.steps[props.step],
        task: input.task,
        studentAnswer: input.studentAnswer,
        context: input.context,
      });

      const completed = result.success !== "no";
      setAnalysis(result);
      await props.onSave(input.stepKey, input.build(result, completed));
      if (completed) props.onGoNext();
    } catch (err) {
      console.error("[step] analyze failed:", err);
      setError(err instanceof Error ? err.message : t.errors.aiUnavailable);
    } finally {
      setSaving(false);
    }
  }

  /** Сохранение без анализа (шаги 1 и 5). */
  async function saveOnly<K extends keyof ProjectSteps>(
    stepKey: K,
    data: ProjectSteps[K],
    advance = true,
  ) {
    setSaving(true);
    setError("");
    try {
      await props.onSave(stepKey, data);
      if (advance) props.onGoNext();
    } catch (err) {
      console.error("[step] save failed:", err);
      setError(t.errors.saveFailed);
    } finally {
      setSaving(false);
    }
  }

  return { analysis, setAnalysis, saving, error, runAndSave, saveOnly };
}

/** Контекст предыдущих шагов, который получает AI. */
export function stepContext(project: Project): Record<string, string> {
  return {
    topic: project.steps["1"].topic,
    problem: project.steps["2"].problem,
    researchQuestion: project.steps["3"].researchQuestion,
    hypothesis: project.steps["4"].hypothesis,
  };
}
