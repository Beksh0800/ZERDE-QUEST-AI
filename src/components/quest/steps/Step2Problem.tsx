"use client";

import { useState } from "react";
import { usePublishDraft } from "@/components/quest/DraftContext";
import { StepFrame } from "@/components/quest/StepFrame";
import {
  stepContext,
  useStepAnalysis,
  type StepProps,
} from "@/components/quest/steps/shared";
import { Button, Textarea } from "@/components/ui";
import { t } from "@/lib/i18n/kk";

export function Step2Problem(props: StepProps) {
  const saved = props.project.steps["2"];
  const { analysis, saving, error, runAndSave } = useStepAnalysis(props);
  const [problem, setProblem] = useState(saved.problem);
  const shown = analysis ?? saved.aiAnalysis;

  usePublishDraft({ [t.step2.title]: problem });

  return (
    <StepFrame
      step={2}
      title={t.step2.title}
      lead={t.step2.question}
      analysis={shown}
      saving={saving}
      error={error}
      canSave={problem.trim().length > 3}
      onSave={() =>
        runAndSave({
          stepKey: "2",
          skill: "observation",
          task: t.step2.question,
          studentAnswer: problem.trim(),
          context: stepContext(props.project),
          build: (result, completed) => ({
            status: completed ? "completed" : "in_progress",
            problem: problem.trim(),
            aiAnalysis: result,
          }),
        })
      }
      extraAction={
        shown ? (
          <Button variant="secondary" size="lg" onClick={props.onGoNext}>
            {t.common.next}
          </Button>
        ) : null
      }
    >
      <Textarea
        value={problem}
        onChange={(e) => setProblem(e.target.value)}
        placeholder={t.step2.placeholder}
      />
      <p className="text-xs text-[color:var(--color-muted)]">{t.step2.example}</p>
    </StepFrame>
  );
}
