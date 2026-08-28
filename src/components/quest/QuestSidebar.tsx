"use client";

import { STEP_ICON } from "@/components/art/registry";
import { cx, ProgressBar } from "@/components/ui";
import { STEP_NUMBERS, TOTAL_STEPS } from "@/lib/constants";
import { t } from "@/lib/i18n/kk";
import type { Project, StepNumber } from "@/lib/types";

export function QuestSidebar({
  project,
  current,
  onSelect,
}: {
  project: Project;
  current: StepNumber;
  onSelect: (step: StepNumber) => void;
}) {
  const done = STEP_NUMBERS.filter(
    (n) => project.steps[String(n) as keyof Project["steps"]].status === "completed",
  ).length;

  return (
    <div className="card p-4">
      <h2 className="px-1 text-xs font-extrabold tracking-wider text-[color:var(--color-muted)] uppercase">
        {t.quest.title}
      </h2>

      <div className="mt-3 px-1">
        <div className="mb-1.5 flex items-center justify-between text-xs font-bold">
          <span>{t.projects.progress(done, TOTAL_STEPS)}</span>
          <span className="text-brand-600">
            {Math.round((done / TOTAL_STEPS) * 100)}%
          </span>
        </div>
        <ProgressBar percent={(done / TOTAL_STEPS) * 100} />
      </div>

      <ol className="mt-4 space-y-1">
        {STEP_NUMBERS.map((n) => {
          const status = project.steps[String(n) as keyof Project["steps"]].status;
          const active = n === current;
          // Шаг доступен, если он пройден, текущий или следующий за достигнутым.
          const unlocked = status !== "not_started" || n <= project.currentStep;
          const StepIcon = STEP_ICON[n];

          return (
            <li key={n}>
              <button
                type="button"
                onClick={() => unlocked && onSelect(n)}
                disabled={!unlocked}
                title={unlocked ? undefined : t.quest.lockedHint}
                className={cx(
                  "flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-left transition",
                  active
                    ? "bg-brand-50 ring-2 ring-brand-300"
                    : unlocked
                      ? "hover:bg-slate-50"
                      : "cursor-not-allowed opacity-45",
                )}
              >
                {status === "completed" ? (
                  <span
                    aria-hidden
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-b from-emerald-400 to-emerald-600 text-xl font-extrabold text-white shadow-[0_3px_0_0_#15803d]"
                  >
                    ✓
                  </span>
                ) : (
                  <StepIcon
                    size={44}
                    className={cx(
                      "shrink-0 transition",
                      active ? "scale-110" : "opacity-70 grayscale-[0.35]",
                    )}
                  />
                )}
                <span className="min-w-0">
                  <span className="block text-[11px] font-bold text-[color:var(--color-muted)]">
                    {t.quest.stepShort(n)}
                  </span>
                  <span
                    className={cx(
                      "block truncate text-sm font-bold",
                      active && "text-brand-700",
                    )}
                  >
                    {t.quest.steps[n]}
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
