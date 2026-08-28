"use client";

import {
  IconBrain,
  IconBulb,
  IconChart,
  IconDrop,
  IconFlask,
  IconHome,
  IconMagnifier,
  IconMicroscope,
  IconPaw,
  IconQuestion,
  IconRecycle,
  IconSprout,
  IconSun,
} from "@/components/art/Icons";
import type { CategoryKey, SkillKey, StepNumber } from "@/lib/types";

type IconComponent = (props: { size?: number; className?: string }) => React.ReactElement;

/** Иконка категории исследования. */
export const CATEGORY_ICON: Record<CategoryKey, IconComponent> = {
  nature: IconSprout,
  animals: IconPaw,
  water: IconDrop,
  ecology: IconRecycle,
  energy: IconSun,
  science: IconFlask,
  daily: IconHome,
  other: IconMagnifier,
};

/** Иконка шага квеста. */
export const STEP_ICON: Record<StepNumber, IconComponent> = {
  1: IconSprout,
  2: IconMagnifier,
  3: IconQuestion,
  4: IconBulb,
  5: IconFlask,
  6: IconChart,
  7: IconBrain,
};

/** Иконка исследовательского навыка. */
export const SKILL_ICON: Record<SkillKey, IconComponent> = {
  observation: IconMagnifier,
  researchQuestion: IconQuestion,
  hypothesis: IconBulb,
  dataAnalysis: IconChart,
  conclusion: IconBrain,
};

export { IconMicroscope };
