"use client";

import type { ReactNode } from "react";
import { Robot, type RobotPose } from "@/components/art/Robot";
import { STEP_ICON } from "@/components/art/registry";
import { Alert, Button } from "@/components/ui";
import { t } from "@/lib/i18n/kk";
import type { AiAnalysis, StepNumber } from "@/lib/types";

/** Ответ AI по шагу: похвала + встречный вопрос. Готового ответа тут быть не может. */
export function AiFeedback({
  analysis,
  pose = "thumbsup",
}: {
  analysis: AiAnalysis;
  pose?: RobotPose;
}) {
  return (
    <div className="animate-[var(--animate-pop)] rounded-3xl border-2 border-brand-100 bg-gradient-to-r from-brand-50 to-white p-4">
      <div className="flex items-start gap-3">
        <Robot size={64} pose={pose} animated={false} />
        <div className="min-w-0">
          <p className="text-xs font-extrabold tracking-wider text-brand-600 uppercase">
            {t.brand.ai}
          </p>
          <p className="mt-1 text-sm font-semibold">{analysis.feedback}</p>
          {analysis.nextQuestion ? (
            <>
              <p className="mt-2.5 rounded-2xl rounded-tl-sm border-2 border-brand-100 bg-white px-3.5 py-2.5 text-sm font-bold text-brand-800">
                {analysis.nextQuestion}
              </p>
              <p className="mt-2 text-xs font-semibold text-[color:var(--color-muted)]">
                {t.quest.replyAboveHint}
              </p>
            </>
          ) : null}
        </div>
      </div>
    </div>
  );
}

export function StepFrame({
  step,
  title,
  lead,
  children,
  analysis,
  error,
  saving,
  canSave,
  onSave,
  saveLabel,
  extraAction,
}: {
  step: StepNumber;
  title: string;
  lead?: string;
  children: ReactNode;
  analysis?: AiAnalysis | null;
  error?: string;
  saving: boolean;
  canSave: boolean;
  onSave: () => void;
  saveLabel?: string;
  extraAction?: ReactNode;
}) {
  const StepIcon = STEP_ICON[step];
  return (
    <div className="card p-5 sm:p-7">
      <div className="flex items-center gap-4">
        <StepIcon size={64} className="animate-[var(--animate-bounce-soft)]" />
        <div>
          <p className="text-xs font-extrabold tracking-wider text-brand-500 uppercase">
            {t.quest.stepShort(step)} · {t.quest.steps[step]}
          </p>
          <h1 className="text-xl font-extrabold sm:text-2xl">{title}</h1>
        </div>
      </div>

      {lead ? (
        <p className="mt-3 text-sm text-[color:var(--color-muted)]">{lead}</p>
      ) : null}

      <div className="mt-6 space-y-5">{children}</div>

      {analysis ? (
        <div className="mt-6">
          <AiFeedback analysis={analysis} />
        </div>
      ) : null}

      {error ? (
        <div className="mt-5">
          <Alert>{error}</Alert>
        </div>
      ) : null}

      <div className="mt-7 flex flex-wrap items-center gap-3">
        <Button size="lg" loading={saving} disabled={!canSave} onClick={onSave}>
          {saveLabel ?? t.common.save}
        </Button>
        {extraAction}
      </div>
    </div>
  );
}
