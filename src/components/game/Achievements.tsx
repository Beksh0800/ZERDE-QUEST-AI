"use client";

import { cx, ProgressBar } from "@/components/ui";
import {
  BADGE_KEYS,
  LEVEL_THRESHOLDS,
  levelProgressPercent,
  MAX_LEVEL,
  nextLevelXp,
  type BadgeKey,
} from "@/lib/gamification";
import { t } from "@/lib/i18n/kk";
import type { Gamification } from "@/lib/types";

export function XpBar({ game }: { game: Gamification }) {
  const level = Math.min(game.level, MAX_LEVEL);
  const next = nextLevelXp(level);
  const percent = levelProgressPercent(game.xp, level);

  return (
    <div>
      <div className="flex items-center gap-3">
        <span
          aria-hidden
          className="hexagon flex h-14 w-14 animate-[var(--animate-bounce-soft)] items-center justify-center bg-gradient-to-b from-amber-300 to-amber-500 text-2xl"
        >
          ⭐
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-lg font-extrabold">
            {t.game.levels[level - 1] ?? t.game.levels[0]}
          </p>
          <p className="text-xs font-bold text-[color:var(--color-muted)]">
            {next === null
              ? t.game.maxLevel
              : t.game.xpOf(game.xp, LEVEL_THRESHOLDS[level] ?? next)}
          </p>
        </div>
      </div>
      <ProgressBar
        percent={percent}
        tone="bg-gradient-to-r from-amber-400 to-amber-300"
        className="mt-3"
      />
    </div>
  );
}

export function BadgeGrid({ earned }: { earned: string[] }) {
  if (earned.length === 0) {
    return (
      <p className="text-sm text-[color:var(--color-muted)]">
        {t.game.badgesEmpty}
      </p>
    );
  }

  return (
    <ul className="flex flex-wrap gap-2.5">
      {BADGE_KEYS.filter((key) => earned.includes(key)).map((key) => {
        const badge = t.game.badges[key as BadgeKey];
        return (
          <li
            key={key}
            className={cx(
              "flex w-24 animate-[var(--animate-pop)] flex-col items-center gap-2 rounded-3xl border-2 border-brand-50 bg-white px-2 py-3 text-center transition hover:-translate-y-1",
            )}
          >
            <span
              aria-hidden
              className="hexagon flex h-12 w-12 items-center justify-center bg-gradient-to-b from-brand-300 to-brand-500 text-xl"
            >
              {badge.emoji}
            </span>
            <span className="text-[11px] leading-tight font-extrabold">
              {badge.title}
            </span>
          </li>
        );
      })}
    </ul>
  );
}
