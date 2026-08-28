import type { Gamification, Project, StepNumber } from "@/lib/types";

export const XP_PER_STEP = 30;
export const XP_DIAGNOSTIC = 50;
export const XP_PROJECT_COMPLETE = 100;

/** Порог XP для входа в уровень (индекс = уровень - 1). */
export const LEVEL_THRESHOLDS = [0, 100, 250, 450, 700];
export const MAX_LEVEL = LEVEL_THRESHOLDS.length;

export const BADGE_KEYS = [
  "first_mission",
  "first_question",
  "first_hypothesis",
  "first_experiment",
  "first_data",
  "data_analyst",
  "nature_friend",
  "first_project",
] as const;

export type BadgeKey = (typeof BADGE_KEYS)[number];

export const EMPTY_GAMIFICATION: Gamification = { xp: 0, level: 1, badges: [] };

export function levelForXp(xp: number): number {
  let level = 1;
  for (let i = 0; i < LEVEL_THRESHOLDS.length; i += 1) {
    if (xp >= LEVEL_THRESHOLDS[i]) level = i + 1;
  }
  return level;
}

/** XP, нужный для следующего уровня; null — если уровень максимальный. */
export function nextLevelXp(level: number): number | null {
  return level >= MAX_LEVEL ? null : LEVEL_THRESHOLDS[level];
}

export function levelProgressPercent(xp: number, level: number): number {
  const floor = LEVEL_THRESHOLDS[level - 1];
  const ceiling = nextLevelXp(level);
  if (ceiling === null) return 100;
  return Math.round(((xp - floor) / (ceiling - floor)) * 100);
}

/** Бейдж, который выдаётся за завершение конкретного шага квеста. */
const BADGE_BY_STEP: Partial<Record<StepNumber, BadgeKey>> = {
  3: "first_question",
  4: "first_hypothesis",
  5: "first_experiment",
  6: "first_data",
};

export function badgesForStep(step: StepNumber, project: Project): BadgeKey[] {
  const earned: BadgeKey[] = [];
  const badge = BADGE_BY_STEP[step];
  if (badge) earned.push(badge);
  if (step === 6 && project.steps["6"].data.length >= 5) {
    earned.push("data_analyst");
  }
  if (step === 7 && project.category === "nature") {
    earned.push("nature_friend");
  }
  return earned;
}

/** Чистое начисление: возвращает новое состояние геймификации. */
export function awardXp(
  current: Gamification,
  xp: number,
  badges: string[] = [],
): Gamification {
  const nextXp = current.xp + xp;
  const merged = Array.from(new Set([...current.badges, ...badges]));
  return { xp: nextXp, level: levelForXp(nextXp), badges: merged };
}
