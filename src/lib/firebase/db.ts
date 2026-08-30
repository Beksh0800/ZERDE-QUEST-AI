import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from "firebase/firestore";
import { getDb } from "@/lib/firebase/client";
import {
  createEmptySteps,
  SKILL_BY_STEP,
  SUPPORT_BY_LEVEL,
  TOTAL_STEPS,
} from "@/lib/constants";
import {
  awardXp,
  badgesForStep,
  EMPTY_GAMIFICATION,
  XP_DIAGNOSTIC,
  XP_PER_STEP,
  XP_PROJECT_COMPLETE,
} from "@/lib/gamification";
import type {
  CategoryKey,
  DiagnosticResult,
  Project,
  ProjectSteps,
  ResearchProfile,
  SkillKey,
  SkillLevel,
  StepNumber,
  SupportType,
  UserProfile,
  UserRole,
} from "@/lib/types";

const USERS = "users";
const PROFILES = "researchProfiles";
const DIAGNOSTICS = "diagnosticResults";
const PROJECTS = "projects";

const now = () => new Date().toISOString();

/* ------------------------------- users -------------------------------- */

export async function createUserProfile(
  uid: string,
  name: string,
  email: string,
  role: UserRole = "student",
): Promise<UserProfile> {
  const isTeacher = role === "teacher";
  const profile: UserProfile = {
    uid,
    name,
    email,
    role,
    age: null,
    grade: null,
    classroom: null,
    interests: [],
    // Мұғалімге алғашқы зерттеуші миссиясы мен onboarding қажет емес (ТЗ §7 — рөл тек оқушыға арналған).
    onboardingDone: isTeacher,
    diagnosticDone: isTeacher,
    gamification: EMPTY_GAMIFICATION,
    createdAt: now(),
    updatedAt: now(),
  };
  await setDoc(doc(getDb(), USERS, uid), profile);
  return profile;
}

export async function getUserProfile(uid: string): Promise<UserProfile | null> {
  const snap = await getDoc(doc(getDb(), USERS, uid));
  return snap.exists() ? (snap.data() as UserProfile) : null;
}

export async function updateUserProfile(
  uid: string,
  patch: Partial<UserProfile>,
): Promise<void> {
  await updateDoc(doc(getDb(), USERS, uid), { ...patch, updatedAt: now() });
}

export async function saveOnboarding(
  uid: string,
  data: {
    name: string;
    age: number;
    grade: number;
    classroom: string | null;
    interests: CategoryKey[];
  },
): Promise<void> {
  await updateUserProfile(uid, { ...data, onboardingDone: true });
}

/* ------------------------------ teacher --------------------------------- */

/** Барлық оқушылар (рөлі бойынша) — мұғалім кабинеті үшін (ТЗ-дан тыс, қосымша модуль). */
export async function listStudents(): Promise<UserProfile[]> {
  const q = query(collection(getDb(), USERS), where("role", "==", "student"));
  const snap = await getDocs(q);
  return snap.docs.map((d) => d.data() as UserProfile);
}

/** Тізім өзгерген сайын (жаңа оқушы тіркелгенде де) қайта шақырады — беттi қолмен жаңартпай. */
export function subscribeStudents(
  onChange: (students: UserProfile[]) => void,
  onError: (error: unknown) => void,
): () => void {
  const q = query(collection(getDb(), USERS), where("role", "==", "student"));
  return onSnapshot(
    q,
    (snap) => onChange(snap.docs.map((d) => d.data() as UserProfile)),
    onError,
  );
}

/** Бір оқушының жобалары өзгерген сайын қайта шақырады (мұғалім кабинеті). */
export function subscribeProjects(
  uid: string,
  onChange: (projects: Project[]) => void,
  onError: (error: unknown) => void,
): () => void {
  const q = query(
    collection(getDb(), PROJECTS),
    where("userId", "==", uid),
    orderBy("updatedAt", "desc"),
  );
  return onSnapshot(
    q,
    (snap) => onChange(snap.docs.map((d) => ({ ...(d.data() as Project), id: d.id }))),
    onError,
  );
}

/** Бір оқушының Research Profile-і өзгерген сайын қайта шақырады (мұғалім кабинеті). */
export function subscribeResearchProfile(
  uid: string,
  onChange: (profile: ResearchProfile | null) => void,
  onError: (error: unknown) => void,
): () => void {
  return onSnapshot(
    doc(getDb(), PROFILES, uid),
    (snap) => onChange(snap.exists() ? (snap.data() as ResearchProfile) : null),
    onError,
  );
}

/* --------------------------- research profile -------------------------- */

export async function getResearchProfile(
  uid: string,
): Promise<ResearchProfile | null> {
  const snap = await getDoc(doc(getDb(), PROFILES, uid));
  return snap.exists() ? (snap.data() as ResearchProfile) : null;
}

export async function saveResearchProfile(
  uid: string,
  levels: Record<SkillKey, SkillLevel>,
): Promise<ResearchProfile> {
  const profile: ResearchProfile = { ...levels, updatedAt: now() };
  await setDoc(doc(getDb(), PROFILES, uid), profile);
  return profile;
}

/** Повышает уровень навыка, если новая оценка выше сохранённой. Понижать не будем — это демотивирует ребёнка. */
export async function raiseSkillLevel(
  uid: string,
  skill: SkillKey,
  level: SkillLevel,
): Promise<void> {
  const order: SkillLevel[] = ["beginner", "developing", "advanced"];
  const current = await getResearchProfile(uid);
  if (!current) return;
  if (order.indexOf(level) <= order.indexOf(current[skill])) return;
  await updateDoc(doc(getDb(), PROFILES, uid), {
    [skill]: level,
    updatedAt: now(),
  });
}

export function supportLevelFor(
  profile: ResearchProfile | null,
  step: StepNumber,
): SupportType {
  if (!profile) return "guided_thinking";
  return SUPPORT_BY_LEVEL[profile[SKILL_BY_STEP[step]]];
}

/* ----------------------------- diagnostic ------------------------------ */

export async function saveDiagnosticResult(
  uid: string,
  result: Omit<DiagnosticResult, "createdAt">,
): Promise<void> {
  await setDoc(doc(getDb(), DIAGNOSTICS, uid), { ...result, createdAt: now() });
  await saveResearchProfile(uid, result.aiAnalysis);
  await addGamification(uid, XP_DIAGNOSTIC, ["first_mission"]);
  await updateUserProfile(uid, { diagnosticDone: true });
}

export async function getDiagnosticResult(
  uid: string,
): Promise<DiagnosticResult | null> {
  const snap = await getDoc(doc(getDb(), DIAGNOSTICS, uid));
  return snap.exists() ? (snap.data() as DiagnosticResult) : null;
}

/* ------------------------------ projects ------------------------------- */

export async function listProjects(uid: string): Promise<Project[]> {
  const q = query(
    collection(getDb(), PROJECTS),
    where("userId", "==", uid),
    orderBy("updatedAt", "desc"),
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ ...(d.data() as Project), id: d.id }));
}

export async function getProject(id: string): Promise<Project | null> {
  const snap = await getDoc(doc(getDb(), PROJECTS, id));
  return snap.exists() ? { ...(snap.data() as Project), id: snap.id } : null;
}

export async function createProject(
  uid: string,
  input: {
    title: string;
    description: string;
    category: CategoryKey;
    authorName: string;
  },
): Promise<string> {
  const project = {
    userId: uid,
    authorName: input.authorName,
    title: input.title,
    description: input.description,
    category: input.category,
    status: "active" as const,
    currentStep: 1 as StepNumber,
    steps: createEmptySteps(input.title),
    createdAt: now(),
    updatedAt: now(),
  };
  const ref = await addDoc(collection(getDb(), PROJECTS), project);
  await demoteOtherActiveProjects(uid, ref.id);
  return ref.id;
}

/** Аяқталған жобалар — ZERDE GALLERY үшін (ТЗ-дан тыс, қосымша модуль). Жаңа жоба аяқталған сайын өзі жаңарады. */
export function subscribeCompletedProjects(
  onChange: (projects: Project[]) => void,
  onError: (error: unknown) => void,
): () => void {
  const q = query(
    collection(getDb(), PROJECTS),
    where("status", "==", "completed"),
    orderBy("updatedAt", "desc"),
  );
  return onSnapshot(
    q,
    (snap) => onChange(snap.docs.map((d) => ({ ...(d.data() as Project), id: d.id }))),
    onError,
  );
}

/** Инвариант ТЗ §18: активным может быть только один проект. */
export async function demoteOtherActiveProjects(
  uid: string,
  keepId: string,
): Promise<void> {
  const q = query(
    collection(getDb(), PROJECTS),
    where("userId", "==", uid),
    where("status", "==", "active"),
  );
  const snap = await getDocs(q);
  const stale = snap.docs.filter((d) => d.id !== keepId);
  if (stale.length === 0) return;
  const batch = writeBatch(getDb());
  stale.forEach((d) => batch.update(d.ref, { status: "draft", updatedAt: now() }));
  await batch.commit();
}

export async function setActiveProject(
  uid: string,
  projectId: string,
): Promise<void> {
  await updateDoc(doc(getDb(), PROJECTS, projectId), {
    status: "active",
    updatedAt: now(),
  });
  await demoteOtherActiveProjects(uid, projectId);
}

export async function deleteProject(projectId: string): Promise<void> {
  await deleteDoc(doc(getDb(), PROJECTS, projectId));
}

/** Сохраняет данные одного шага; при завершении двигает currentStep и начисляет XP. */
export async function saveStep<K extends keyof ProjectSteps>(
  project: Project,
  step: K,
  data: ProjectSteps[K],
): Promise<Project> {
  const stepNumber = Number(step) as StepNumber;
  const wasCompleted = project.steps[step].status === "completed";
  const isCompleted = data.status === "completed";

  const nextSteps: ProjectSteps = { ...project.steps, [step]: data };
  const nextStepNumber =
    isCompleted && stepNumber < TOTAL_STEPS
      ? (Math.max(project.currentStep, stepNumber + 1) as StepNumber)
      : project.currentStep;

  await updateDoc(doc(getDb(), PROJECTS, project.id), {
    steps: nextSteps,
    currentStep: nextStepNumber,
    updatedAt: now(),
  });

  const updated: Project = {
    ...project,
    steps: nextSteps,
    currentStep: nextStepNumber,
    updatedAt: now(),
  };

  if (isCompleted && !wasCompleted) {
    await addGamification(
      project.userId,
      XP_PER_STEP,
      badgesForStep(stepNumber, updated),
    );
  }

  return updated;
}

export async function completeProject(project: Project): Promise<void> {
  await updateDoc(doc(getDb(), PROJECTS, project.id), {
    status: "completed",
    updatedAt: now(),
  });
  await addGamification(project.userId, XP_PROJECT_COMPLETE, ["first_project"]);
}

export function completedStepCount(project: Project): number {
  return Object.values(project.steps).filter((s) => s.status === "completed")
    .length;
}

/* ---------------------------- gamification ----------------------------- */

export async function addGamification(
  uid: string,
  xp: number,
  badges: string[] = [],
): Promise<void> {
  const profile = await getUserProfile(uid);
  if (!profile) return;
  const next = awardXp(profile.gamification ?? EMPTY_GAMIFICATION, xp, badges);
  await updateDoc(doc(getDb(), USERS, uid), {
    gamification: next,
    updatedAt: now(),
  });
}
