import type {
  CategoryKey,
  ProjectSteps,
  SkillKey,
  SkillLevel,
  StepNumber,
  SupportType,
} from "@/lib/types";

export const STEP_NUMBERS: StepNumber[] = [1, 2, 3, 4, 5, 6, 7];
export const TOTAL_STEPS = STEP_NUMBERS.length;

export const SKILL_KEYS: SkillKey[] = [
  "observation",
  "researchQuestion",
  "hypothesis",
  "dataAnalysis",
  "conclusion",
];

/** Уровень поддержки AI по уровню навыка (ТЗ §16). */
export const SUPPORT_BY_LEVEL: Record<SkillLevel, SupportType> = {
  beginner: "guided",
  developing: "guided_thinking",
  advanced: "independent",
};

/** Какой навык тренируется на каждом шаге квеста (шаг 1 и 5 не оцениваются напрямую). */
export const SKILL_BY_STEP: Record<StepNumber, SkillKey> = {
  1: "observation",
  2: "observation",
  3: "researchQuestion",
  4: "hypothesis",
  5: "hypothesis",
  6: "dataAnalysis",
  7: "conclusion",
};

export const LEVEL_PROGRESS: Record<SkillLevel, number> = {
  beginner: 40,
  developing: 65,
  advanced: 95,
};

export interface CategoryMeta {
  key: CategoryKey;
  emoji: string;
  /** tailwind-классы фона/текста иконки */
  tone: string;
}

export const CATEGORIES: CategoryMeta[] = [
  { key: "nature", emoji: "🌱", tone: "bg-emerald-50 text-emerald-600" },
  { key: "animals", emoji: "🐾", tone: "bg-amber-50 text-amber-600" },
  { key: "water", emoji: "💧", tone: "bg-sky-50 text-sky-600" },
  { key: "ecology", emoji: "♻️", tone: "bg-lime-50 text-lime-600" },
  { key: "energy", emoji: "☀️", tone: "bg-orange-50 text-orange-600" },
  { key: "science", emoji: "🔬", tone: "bg-indigo-50 text-indigo-600" },
  { key: "daily", emoji: "🏠", tone: "bg-rose-50 text-rose-600" },
  { key: "other", emoji: "🔍", tone: "bg-slate-100 text-slate-600" },
];

/** Категории, доступные как интересы в onboarding (ТЗ §11) — без «Басқа». */
export const INTEREST_CATEGORIES = CATEGORIES.filter((c) => c.key !== "other");

/** Категории для создания проекта (ТЗ §19) — без «Күнделікті өмір», но с «Басқа». */
export const PROJECT_CATEGORIES = CATEGORIES.filter((c) => c.key !== "daily");

export const GRADES = [1, 2, 3, 4];

/** Сынып әрпі — таза топтау үшін, міндетті емес (ТЗ-дан тыс, мұғалім кабинеті). */
export const CLASS_LETTERS = ["А", "Ә", "Б", "В"];

export const DEFAULT_RESEARCH_PROFILE: Record<SkillKey, SkillLevel> = {
  observation: "developing",
  researchQuestion: "developing",
  hypothesis: "developing",
  dataAnalysis: "developing",
  conclusion: "developing",
};

/** Данные таблицы стартовой миссии (ТЗ §12, шаг 4). */
export const DIAGNOSTIC_TABLE = [
  { day: 1, light: "5 см", shade: "5 см" },
  { day: 3, light: "8 см", shade: "6 см" },
  { day: 5, light: "11 см", shade: "7 см" },
];

export function createEmptySteps(topic: string): ProjectSteps {
  return {
    "1": { status: "in_progress", topic },
    "2": { status: "not_started", problem: "", aiAnalysis: null },
    "3": {
      status: "not_started",
      researchQuestion: "",
      aiAnalysis: null,
      supportLevel: null,
    },
    "4": {
      status: "not_started",
      hypothesis: "",
      reasoning: "",
      aiAnalysis: null,
      supportLevel: null,
    },
    "5": {
      status: "not_started",
      independentVariable: "",
      dependentVariable: "",
      controlledVariables: [""],
      experimentSteps: ["", ""],
      duration: "",
      aiAnalysis: null,
    },
    "6": {
      status: "not_started",
      seriesALabel: "",
      seriesBLabel: "",
      data: [],
      chartType: "line",
      studentAnalysis: "",
      aiAnalysis: null,
    },
    "7": {
      status: "not_started",
      learning: "",
      hypothesisResult: null,
      dataConclusion: "",
      finalConclusion: "",
      aiAnalysis: null,
    },
  };
}
