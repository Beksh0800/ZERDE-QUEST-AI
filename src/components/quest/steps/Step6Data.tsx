"use client";

import { useState } from "react";
import { DataChart } from "@/components/data/DataChart";
import { DataTable } from "@/components/data/DataTable";
import { usePublishDraft } from "@/components/quest/DraftContext";
import { StepFrame } from "@/components/quest/StepFrame";
import { stepContext, useStepAnalysis, type StepProps } from "@/components/quest/steps/shared";
import { Button, cx, Field, Input, Textarea } from "@/components/ui";
import { t } from "@/lib/i18n/kk";
import type { ChartType, DataRow } from "@/lib/types";

function seedRows(): DataRow[] {
  return Array.from({ length: 3 }, (_, i) => ({
    id: `seed-${i}`,
    label: String(i + 1),
    seriesA: null,
    seriesB: null,
  }));
}

export function Step6Data(props: StepProps) {
  const saved = props.project.steps["6"];
  const { analysis, saving, error, runAndSave } = useStepAnalysis(props);

  const [seriesALabel, setSeriesALabel] = useState(
    saved.seriesALabel || t.step6.seriesADefault,
  );
  const [seriesBLabel, setSeriesBLabel] = useState(
    saved.seriesBLabel || t.step6.seriesBDefault,
  );
  const [rows, setRows] = useState<DataRow[]>(
    saved.data.length ? saved.data : seedRows(),
  );
  const [chartType, setChartType] = useState<ChartType>(saved.chartType);
  const [studentAnalysis, setStudentAnalysis] = useState(saved.studentAnalysis);

  const shown = analysis ?? saved.aiAnalysis;
  const filledRows = rows.filter(
    (row) => row.label.trim() && (row.seriesA !== null || row.seriesB !== null),
  );
  const aiQuestions = t.step6.aiQuestions;
  const aiQuestion =
    props.supportType === "independent"
      ? aiQuestions.independent
      : aiQuestions[props.supportType](seriesALabel, seriesBLabel);

  usePublishDraft({
    [t.step6.tableTitle]: filledRows
      .map(
        (row) =>
          `${row.label}: ${seriesALabel}=${row.seriesA ?? "-"}, ${seriesBLabel}=${row.seriesB ?? "-"}`,
      )
      .join("; "),
    [t.step6.analysisTitle]: studentAnalysis,
  });

  return (
    <StepFrame
      step={6}
      title={t.step6.title}
      analysis={shown}
      saving={saving}
      error={error}
      canSave={filledRows.length >= 2 && studentAnalysis.trim().length > 3}
      onSave={() =>
        runAndSave({
          stepKey: "6",
          skill: "dataAnalysis",
          task: aiQuestion,
          studentAnswer: studentAnalysis.trim(),
          context: {
            ...stepContext(props.project),
            data: filledRows
              .map(
                (row) =>
                  `${row.label}: ${seriesALabel}=${row.seriesA ?? "-"}, ${seriesBLabel}=${row.seriesB ?? "-"}`,
              )
              .join("; "),
          },
          build: (result, completed) => ({
            status: completed ? "completed" : "in_progress",
            seriesALabel,
            seriesBLabel,
            data: filledRows,
            chartType,
            studentAnalysis: studentAnalysis.trim(),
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
      {/* 28.1 — ввод данных */}
      <div className="rounded-2xl border border-slate-100 bg-white p-4">
        <h3 className="mb-3 font-extrabold">{t.step6.tableTitle}</h3>
        <div className="mb-4 grid gap-3 sm:grid-cols-2">
          <Field label={t.step6.seriesALabel}>
            <Input
              value={seriesALabel}
              onChange={(e) => setSeriesALabel(e.target.value)}
              className="py-2.5"
            />
          </Field>
          <Field label={t.step6.seriesBLabel}>
            <Input
              value={seriesBLabel}
              onChange={(e) => setSeriesBLabel(e.target.value)}
              className="py-2.5"
            />
          </Field>
        </div>
        <DataTable
          rows={rows}
          seriesALabel={seriesALabel}
          seriesBLabel={seriesBLabel}
          onChange={setRows}
        />
      </div>

      {/* 28.2 — автоматический график */}
      <div className="rounded-2xl border border-slate-100 bg-white p-4">
        <div className="mb-3 flex items-center justify-between gap-3">
          <h3 className="font-extrabold">{t.step6.chartTitle}</h3>
          <div className="flex gap-1.5">
            {(["line", "bar"] as ChartType[]).map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => setChartType(type)}
                aria-pressed={chartType === type}
                className={cx(
                  "rounded-xl px-3 py-1.5 text-xs font-bold transition",
                  chartType === type
                    ? "bg-brand-600 text-white"
                    : "border border-slate-200 hover:border-brand-300",
                )}
              >
                {type === "line" ? t.step6.chartLine : t.step6.chartBar}
              </button>
            ))}
          </div>
        </div>
        <DataChart
          rows={filledRows}
          chartType={chartType}
          seriesALabel={seriesALabel}
          seriesBLabel={seriesBLabel}
        />
      </div>

      {/* 28.3 — AI сначала спрашивает, потом ребёнок отвечает */}
      <div>
        <p className="mb-3 rounded-2xl bg-brand-50 px-4 py-3 text-sm font-bold text-brand-800">
          🤖 {aiQuestion}
        </p>
        <Field label={t.step6.analysisTitle}>
          <Textarea
            value={studentAnalysis}
            onChange={(e) => setStudentAnalysis(e.target.value)}
            placeholder={t.step6.analysisPlaceholder}
          />
        </Field>
      </div>
    </StepFrame>
  );
}
