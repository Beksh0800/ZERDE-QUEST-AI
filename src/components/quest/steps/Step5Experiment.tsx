"use client";

import { useState } from "react";
import { usePublishDraft } from "@/components/quest/DraftContext";
import { StepFrame } from "@/components/quest/StepFrame";
import { useStepAnalysis, type StepProps } from "@/components/quest/steps/shared";
import { Button, Field, IconPill, Input } from "@/components/ui";
import { t } from "@/lib/i18n/kk";

/** Редактируемый список строк — используется для условий и шагов плана. */
function ListEditor({
  values,
  onChange,
  placeholder,
  addLabel,
  numbered = false,
}: {
  values: string[];
  onChange: (next: string[]) => void;
  placeholder: string;
  addLabel: string;
  numbered?: boolean;
}) {
  return (
    <div className="space-y-2">
      {values.map((value, index) => (
        <div key={index} className="flex items-center gap-2">
          {numbered ? (
            <span
              aria-hidden
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-sm font-extrabold text-brand-600"
            >
              {index + 1}
            </span>
          ) : null}
          <Input
            value={value}
            placeholder={placeholder}
            onChange={(e) => {
              const next = [...values];
              next[index] = e.target.value;
              onChange(next);
            }}
            className="py-2.5"
          />
          {values.length > 1 ? (
            <button
              type="button"
              aria-label={t.common.delete}
              onClick={() => onChange(values.filter((_, i) => i !== index))}
              className="rounded-xl px-3 py-2 text-sm font-bold text-rose-500 transition hover:bg-rose-50"
            >
              ✕
            </button>
          ) : null}
        </div>
      ))}
      <Button variant="ghost" size="sm" onClick={() => onChange([...values, ""])}>
        {addLabel}
      </Button>
    </div>
  );
}

export function Step5Experiment(props: StepProps) {
  const saved = props.project.steps["5"];
  const { saving, error, saveOnly } = useStepAnalysis(props);
  const [independent, setIndependent] = useState(saved.independentVariable);
  const [dependent, setDependent] = useState(saved.dependentVariable);
  const [controlled, setControlled] = useState(
    saved.controlledVariables.length ? saved.controlledVariables : [""],
  );
  const [steps, setSteps] = useState(
    saved.experimentSteps.length ? saved.experimentSteps : ["", ""],
  );
  const [duration, setDuration] = useState(saved.duration);

  const filledSteps = steps.filter((s) => s.trim());

  usePublishDraft({
    [t.step5.independentLabel]: independent,
    [t.step5.dependentLabel]: dependent,
    [t.step5.controlledLabel]: controlled.filter((c) => c.trim()).join("; "),
    [t.step5.stepsLabel]: filledSteps
      .map((s, i) => `${i + 1}) ${s}`)
      .join(" "),
    [t.step5.durationLabel]: duration,
  });
  const canSave =
    independent.trim().length > 1 &&
    dependent.trim().length > 1 &&
    filledSteps.length >= 2;

  return (
    <StepFrame
      step={5}
      title={t.step5.title}
      lead={t.step5.lead}
      saving={saving}
      error={error}
      canSave={canSave}
      onSave={() =>
        saveOnly("5", {
          status: "completed",
          independentVariable: independent.trim(),
          dependentVariable: dependent.trim(),
          controlledVariables: controlled.map((c) => c.trim()).filter(Boolean),
          experimentSteps: filledSteps.map((s) => s.trim()),
          duration: duration.trim(),
          aiAnalysis: saved.aiAnalysis,
        })
      }
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-slate-100 bg-white p-4">
          <div className="mb-3 flex items-center gap-2.5">
            <IconPill emoji="🔄" tone="bg-amber-50 text-amber-600" size="sm" />
            <span className="font-extrabold">{t.step5.independentLabel}</span>
          </div>
          <Input
            value={independent}
            onChange={(e) => setIndependent(e.target.value)}
            placeholder={t.step5.independentPlaceholder}
          />
        </div>

        <div className="rounded-2xl border border-slate-100 bg-white p-4">
          <div className="mb-3 flex items-center gap-2.5">
            <IconPill emoji="📏" tone="bg-sky-50 text-sky-600" size="sm" />
            <span className="font-extrabold">{t.step5.dependentLabel}</span>
          </div>
          <Input
            value={dependent}
            onChange={(e) => setDependent(e.target.value)}
            placeholder={t.step5.dependentPlaceholder}
          />
        </div>
      </div>

      <div className="rounded-2xl border border-slate-100 bg-white p-4">
        <div className="mb-3 flex items-center gap-2.5">
          <IconPill emoji="⚖️" tone="bg-emerald-50 text-emerald-600" size="sm" />
          <span className="font-extrabold">{t.step5.controlledLabel}</span>
        </div>
        <ListEditor
          values={controlled}
          onChange={setControlled}
          placeholder={t.step5.controlledPlaceholder}
          addLabel={t.step5.addControlled}
        />
      </div>

      <div className="rounded-2xl border border-slate-100 bg-white p-4">
        <div className="mb-3 flex items-center gap-2.5">
          <IconPill emoji="🧪" tone="bg-brand-50 text-brand-600" size="sm" />
          <span className="font-extrabold">{t.step5.stepsLabel}</span>
        </div>
        <ListEditor
          values={steps}
          onChange={setSteps}
          placeholder={t.step5.stepsPlaceholder}
          addLabel={t.step5.addStep}
          numbered
        />
      </div>

      <Field label={t.step5.durationLabel}>
        <Input
          value={duration}
          onChange={(e) => setDuration(e.target.value)}
          placeholder={t.step5.durationPlaceholder}
        />
      </Field>
    </StepFrame>
  );
}
