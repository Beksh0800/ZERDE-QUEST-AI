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

export function Step3Question(props: StepProps) {
  const saved = props.project.steps["3"];
  const { analysis, saving, error, runAndSave } = useStepAnalysis(props);
  const [question, setQuestion] = useState(saved.researchQuestion);
  const shown = analysis ?? saved.aiAnalysis;

  usePublishDraft({ [t.step3.title]: question });

  return (
    <StepFrame
      step={3}
      title={t.step3.title}
      lead={t.step3.question}
      analysis={shown}
      saving={saving}
      error={error}
      canSave={question.trim().length > 3}
      onSave={() =>
        runAndSave({
          stepKey: "3",
          skill: "researchQuestion",
          task: t.step3.question,
          studentAnswer: question.trim(),
          context: stepContext(props.project),
          build: (result, completed) => ({
            status: completed ? "completed" : "in_progress",
            researchQuestion: question.trim(),
            aiAnalysis: result,
            supportLevel: props.supportType,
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
        value={question}
        onChange={(e) => setQuestion(e.target.value)}
        placeholder={t.step3.placeholder}
      />
      <p className="rounded-2xl bg-slate-50 px-4 py-3 text-xs font-semibold text-[color:var(--color-muted)]">
        💡 {t.step3.hint}
      </p>
    </StepFrame>
  );
}
