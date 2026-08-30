"use client";

import { useState } from "react";
import { usePublishDraft } from "@/components/quest/DraftContext";
import { StepFrame } from "@/components/quest/StepFrame";
import { useStepAnalysis, type StepProps } from "@/components/quest/steps/shared";
import { Button, Input } from "@/components/ui";
import { t } from "@/lib/i18n/kk";

export function Step1Topic(props: StepProps) {
  const { saving, error, saveOnly } = useStepAnalysis(props);
  const [topic, setTopic] = useState(
    props.project.steps["1"].topic || props.project.title,
  );
  const [editing, setEditing] = useState(false);

  usePublishDraft({ [t.step1.topicLabel]: topic });

  return (
    <StepFrame
      step={1}
      title={t.step1.title}
      lead={t.step1.lead}
      saving={saving}
      error={error}
      canSave={topic.trim().length > 0}
      saveLabel={t.step1.confirm}
      onSave={() =>
        saveOnly("1", { status: "completed", topic: topic.trim() })
      }
      extraAction={
        editing ? null : (
          <Button variant="secondary" size="lg" onClick={() => setEditing(true)}>
            {t.step1.change}
          </Button>
        )
      }
    >
      <div>
        <span className="mb-1.5 block text-sm font-bold">
          {t.step1.topicLabel}
        </span>
        {editing ? (
          <Input
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder={t.step1.changePlaceholder}
            autoFocus
          />
        ) : (
          <p className="rounded-2xl bg-brand-50 px-5 py-4 text-lg font-extrabold text-brand-800">
            {topic}
          </p>
        )}
      </div>

      {props.project.description ? (
        <p className="text-sm text-[color:var(--color-muted)]">
          {props.project.description}
        </p>
      ) : null}
    </StepFrame>
  );
}
