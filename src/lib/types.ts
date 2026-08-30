/** Уровень владения исследовательским навыком (ТЗ §14). */
export type SkillLevel = "beginner" | "developing" | "advanced";

/** Уровень поддержки AI (ТЗ §16). */
export type SupportType = "guided" | "guided_thinking" | "independent";

/** Пять исследовательских навыков Research Profile. */
export type SkillKey =
  | "observation"
  | "researchQuestion"
  | "hypothesis"
  | "dataAnalysis"
  | "conclusion";

export type ProjectStatus = "draft" | "active" | "completed";
export type StepStatus = "not_started" | "in_progress" | "completed";
export type StepNumber = 1 | 2 | 3 | 4 | 5 | 6 | 7;
export type ChartType = "line" | "bar";
export type CategoryKey =
  | "nature"
  | "animals"
  | "water"
  | "ecology"
  | "energy"
  | "science"
  | "daily"
  | "other";

export interface Gamification {
  xp: number;
  level: number;
  badges: string[];
}

/** Роль аккаунта — упрощённый выбор при регистрации, без кодов приглашения. */
export type UserRole = "student" | "teacher";

export interface UserProfile {
  uid: string;
  name: string;
  email: string;
  role: UserRole;
  age: number | null;
  grade: number | null;
  /** Сынып (мыс. «4Ә») — используется мұғалім кабинетінде топтау үшін. */
  classroom: string | null;
  interests: CategoryKey[];
  onboardingDone: boolean;
  diagnosticDone: boolean;
  gamification: Gamification;
  createdAt: string;
  updatedAt: string;
}

export type ResearchProfile = Record<SkillKey, SkillLevel> & {
  updatedAt: string;
};

export interface AiAnalysis {
  success: "yes" | "partial" | "no";
  skillAssessment: SkillLevel;
  needsSupport: boolean;
  supportType: SupportType;
  feedback: string;
  nextQuestion: string;
}

export interface DiagnosticResult {
  observationAnswer: string;
  questionAnswer: string;
  hypothesisAnswer: string;
  dataAnalysisAnswer: string;
  aiAnalysis: Record<SkillKey, SkillLevel>;
  feedback: string;
  createdAt: string;
}

export interface DataRow {
  id: string;
  label: string;
  seriesA: number | null;
  seriesB: number | null;
}

export interface Step1Data {
  status: StepStatus;
  topic: string;
}

export interface Step2Data {
  status: StepStatus;
  problem: string;
  aiAnalysis: AiAnalysis | null;
}

export interface Step3Data {
  status: StepStatus;
  researchQuestion: string;
  aiAnalysis: AiAnalysis | null;
  supportLevel: SupportType | null;
}

export interface Step4Data {
  status: StepStatus;
  hypothesis: string;
  reasoning: string;
  aiAnalysis: AiAnalysis | null;
  supportLevel: SupportType | null;
}

export interface Step5Data {
  status: StepStatus;
  independentVariable: string;
  dependentVariable: string;
  controlledVariables: string[];
  experimentSteps: string[];
  duration: string;
  aiAnalysis: AiAnalysis | null;
}

export interface Step6Data {
  status: StepStatus;
  seriesALabel: string;
  seriesBLabel: string;
  data: DataRow[];
  chartType: ChartType;
  studentAnalysis: string;
  aiAnalysis: AiAnalysis | null;
}

export type HypothesisResult = "yes" | "no" | "partial";

export interface Step7Data {
  status: StepStatus;
  learning: string;
  hypothesisResult: HypothesisResult | null;
  dataConclusion: string;
  finalConclusion: string;
  aiAnalysis: AiAnalysis | null;
}

export interface ProjectSteps {
  "1": Step1Data;
  "2": Step2Data;
  "3": Step3Data;
  "4": Step4Data;
  "5": Step5Data;
  "6": Step6Data;
  "7": Step7Data;
}

export interface Project {
  id: string;
  userId: string;
  /** Автор атауы — толықтырылған кезде (Gallery-де оқушының профилін оқымау үшін). */
  authorName: string;
  title: string;
  description: string;
  category: CategoryKey;
  status: ProjectStatus;
  currentStep: StepNumber;
  steps: ProjectSteps;
  createdAt: string;
  updatedAt: string;
}

export interface TopicSuggestion {
  emoji: string;
  title: string;
  description: string;
}

/** Ответ /api/ai/topic: либо готовые темы, либо уточняющий вопрос по слишком широкой теме. */
export interface TopicResponse {
  topics: TopicSuggestion[];
  clarifyingQuestion?: string;
}

export interface AssistMessage {
  role: "user" | "assistant";
  content: string;
}
