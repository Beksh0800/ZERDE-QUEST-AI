"use client";

import { SKILL_ICON } from "@/components/art/registry";
import { ProgressBar } from "@/components/ui";
import { LEVEL_PROGRESS, SKILL_KEYS } from "@/lib/constants";
import { t } from "@/lib/i18n/kk";
import type { ResearchProfile } from "@/lib/types";

const TONE = {
  beginner: "bg-gradient-to-r from-amber-400 to-amber-300",
  developing: "bg-gradient-to-r from-brand-500 to-brand-400",
  advanced: "bg-gradient-to-r from-emerald-500 to-emerald-400",
};

export function SkillBars({
  profile,
  compact = false,
}: {
  profile: ResearchProfile;
  compact?: boolean;
}) {
  return (
    <ul className={compact ? "space-y-3.5" : "space-y-5"}>
      {SKILL_KEYS.map((key) => {
        const level = profile[key];
        const Icon = SKILL_ICON[key];
        return (
          <li key={key} className="flex items-center gap-3">
            <Icon size={compact ? 34 : 44} />
            <div className="min-w-0 flex-1">
              <div className="mb-1.5 flex items-center justify-between gap-3">
                <span className="truncate text-sm font-extrabold">
                  {t.skills.names[key]}
                </span>
                <span className="shrink-0 text-xs font-extrabold text-[color:var(--color-muted)]">
                  {t.skills.levels[level]}
                </span>
              </div>
              <ProgressBar percent={LEVEL_PROGRESS[level]} tone={TONE[level]} />
            </div>
          </li>
        );
      })}
    </ul>
  );
}
