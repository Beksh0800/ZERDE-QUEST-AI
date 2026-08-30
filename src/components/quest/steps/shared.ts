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
 * сохранить. Авто-өту тек "yes" болғанда — "partial"/"no" кезінде AI-дың кері
 * байланысын оқитын уақыт беру үшін бетті өзгертпейміз, бала «Келесі» батырмасын
 * өзі басады (кіші сынып оқушысы AI мәтінін секундта оқи алмайды).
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

      // "partial" — AI-дың нақтылайтын сұрағы бар дегенді білдіреді, оны оқуға
      // уақыт керек (кіші сынып оқушысы тез оқи алмайды), сондықтан авто-өтпейміз —
      // тек толық "yes" болғанда ғана өзі жалғасады, қалғанында бала өзі «Келесі» басады.
      const completed = result.success === "yes";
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

/**
 * Толық жоба контексті — тақырыптан бастап барлық толтырылған қадамдар.
 * AI дұрыс сұрақ қою үшін не тақырып, не бұрынғы жауаптарды болжамауы керек —
 * барлығын осы жерден нақты алады (тек толтырылған өрістер, бос жолды жібермейміз).
 */
export function stepContext(project: Project): Record<string, string> {
  const experiment = project.steps["5"];
  const raw: Record<string, string> = {
    topic: project.steps["1"].topic,
    problem: project.steps["2"].problem,
    researchQuestion: project.steps["3"].researchQuestion,
    hypothesis: project.steps["4"].hypothesis,
    independentVariable: experiment.independentVariable,
    dependentVariable: experiment.dependentVariable,
    experimentSteps: experiment.experimentSteps.filter(Boolean).join("; "),
    dataAnalysis: project.steps["6"].studentAnalysis,
  };
  return Object.fromEntries(
    Object.entries(raw).filter(([, value]) => value && value.trim()),
  );
}
