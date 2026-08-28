"use client";

import { useState } from "react";
import { usePublishDraft } from "@/components/quest/DraftContext";
import { StepFrame } from "@/components/quest/StepFrame";
import { useStepAnalysis, type StepProps } from "@/components/quest/steps/shared";
import { Button, cx, Field, Textarea } from "@/components/ui";
import { t } from "@/lib/i18n/kk";
import type { HypothesisResult } from "@/lib/types";

const OPTIONS: HypothesisResult[] = ["yes", "no", "partial"];

export function Step7Conclusion(
  props: StepProps & { onFinish: () => void },
) {
  const saved = props.project.steps["7"];
  const { analysis, saving, error, runAndSave } = useStepAnalysis(props);
  const [learning, setLearning] = useState(saved.learning);
  const [result, setResult] = useState<HypothesisResult | null>(
    saved.hypothesisResult,
  );
  const [dataConclusion, setDataConclusion] = useState(saved.dataConclusion);
  const [finalConclusion, setFinalConclusion] = useState(saved.finalConclusion);

  const shown = analysis ?? saved.aiAnalysis;

  usePublishDraft({
    [t.step7.learningLabel]: learning,
    [t.step7.hypothesisLabel]: result ? t.step7.hypothesisOptions[result] : "",
    [t.step7.dataLabel]: dataConclusion,
    [t.step7.finalLabel]: finalConclusion,
  });
  const canSave =
    learning.trim().length > 3 &&
    result !== null &&
    dataConclusion.trim().length > 3 &&
    finalConclusion.trim().length > 3;

  return (
    <StepFrame
      step={7}
      title={t.step7.title}
      lead={t.step7.lead}
      analysis={shown}
      saving={saving}
      error={error}
      canSave={canSave}
      onSave={() =>
        runAndSave({
          stepKey: "7",
          skill: "conclusion",
          task: t.step7.finalLabel,
          studentAnswer: finalConclusion.trim(),
          context: {
            researchQuestion: props.project.steps["3"].researchQuestion,
            hypothesis: props.project.steps["4"].hypothesis,
            dataAnalysis: props.project.steps["6"].studentAnalysis,
            learning: learning.trim(),
            hypothesisResult: result ?? "",
            dataConclusion: dataConclusion.trim(),
          },
          build: (aiResult, completed) => ({
            status: completed ? "completed" : "in_progress",
            learning: learning.trim(),
            hypothesisResult: result,
            dataConclusion: dataConclusion.trim(),
            finalConclusion: finalConclusion.trim(),
            aiAnalysis: aiResult,
          }),
        })
      }
      extraAction={
        saved.status === "completed" || shown ? (
          <Button variant="secondary" size="lg" onClick={props.onFinish}>
            {t.step7.finish}
          </Button>
        ) : null
      }
    >
      <Field label={`1. ${t.step7.learningLabel}`}>
        <Textarea
          className="min-h-24"
          value={learning}
          onChange={(e) => setLearning(e.target.value)}
          placeholder={t.step7.learningPlaceholder}
        />
      </Field>

      <div>
        <span className="mb-2 block text-sm font-bold">
          2. {t.step7.hypothesisLabel}
        </span>
        <div className="flex flex-wrap gap-2">
          {OPTIONS.map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => setResult(option)}
              aria-pressed={result === option}
              className={cx(
                "chip",
                result === option
                  ? "border-brand-500 bg-brand-50 text-brand-700"
                  : "border-slate-200 bg-white hover:border-brand-300",
              )}
            >
              {t.step7.hypothesisOptions[option]}
            </button>
          ))}
        </div>
      </div>

      <Field label={`3. ${t.step7.dataLabel}`}>
        <Textarea
          className="min-h-24"
          value={dataConclusion}
          onChange={(e) => setDataConclusion(e.target.value)}
          placeholder={t.step7.dataPlaceholder}
        />
      </Field>

      <Field label={`4. ${t.step7.finalLabel}`}>
        <Textarea
          value={finalConclusion}
          onChange={(e) => setFinalConclusion(e.target.value)}
          placeholder={t.step7.finalPlaceholder}
        />
      </Field>
    </StepFrame>
  );
}
