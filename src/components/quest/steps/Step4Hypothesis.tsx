"use client";

import { useState } from "react";
import { usePublishDraft } from "@/components/quest/DraftContext";
import { StepFrame } from "@/components/quest/StepFrame";
import {
  stepContext,
  useStepAnalysis,
  type StepProps,
} from "@/components/quest/steps/shared";
import { Button, Field, Textarea } from "@/components/ui";
import { t } from "@/lib/i18n/kk";

export function Step4Hypothesis(props: StepProps) {
  const saved = props.project.steps["4"];
  const { analysis, saving, error, runAndSave } = useStepAnalysis(props);
  const [hypothesis, setHypothesis] = useState(saved.hypothesis);
  const [reasoning, setReasoning] = useState(saved.reasoning);
  const shown = analysis ?? saved.aiAnalysis;

  usePublishDraft({
    [t.step4.title]: hypothesis,
    [t.step4.reasoningLabel]: reasoning,
  });

  return (
    <StepFrame
      step={4}
      title={t.step4.title}
      lead={t.step4.question}
      analysis={shown}
      saving={saving}
      error={error}
      canSave={hypothesis.trim().length > 3}
      onSave={() =>
        runAndSave({
          stepKey: "4",
          skill: "hypothesis",
          task: t.step4.question,
          studentAnswer: [hypothesis.trim(), reasoning.trim()]
            .filter(Boolean)
            .join(" — "),
          context: stepContext(props.project),
          build: (result, completed) => ({
            status: completed ? "completed" : "in_progress",
            hypothesis: hypothesis.trim(),
            reasoning: reasoning.trim(),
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
      {/* Подсказка зависит от уровня поддержки (ТЗ §26) — но не содержит готовой гипотезы. */}
      <p className="rounded-2xl bg-brand-50 px-4 py-3 text-sm font-bold text-brand-800">
        {t.step4.templates[props.supportType]}
      </p>

      <Textarea
        value={hypothesis}
        onChange={(e) => setHypothesis(e.target.value)}
        placeholder={t.step4.placeholder}
      />

      <Field label={t.step4.reasoningLabel}>
        <Textarea
          className="min-h-24"
          value={reasoning}
          onChange={(e) => setReasoning(e.target.value)}
          placeholder={t.step4.reasoningPlaceholder}
        />
      </Field>
    </StepFrame>
  );
}
