"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { AppHeader } from "@/components/layout/AppHeader";
import { AuthGuard } from "@/components/layout/AuthGuard";
import { AiAssistantPanel } from "@/components/quest/AiAssistantPanel";
import { DraftProvider } from "@/components/quest/DraftContext";
import { QuestSidebar } from "@/components/quest/QuestSidebar";
import { Step1Topic } from "@/components/quest/steps/Step1Topic";
import { Step2Problem } from "@/components/quest/steps/Step2Problem";
import { Step3Question } from "@/components/quest/steps/Step3Question";
import { Step4Hypothesis } from "@/components/quest/steps/Step4Hypothesis";
import { Step5Experiment } from "@/components/quest/steps/Step5Experiment";
import { Step6Data } from "@/components/quest/steps/Step6Data";
import { Step7Conclusion } from "@/components/quest/steps/Step7Conclusion";
import type { StepProps } from "@/components/quest/steps/shared";
import { Button, Card, cx, LinkButton, LoadingScreen } from "@/components/ui";
import { useAuth } from "@/context/AuthContext";
import { SKILL_BY_STEP, TOTAL_STEPS } from "@/lib/constants";
import {
  completedStepCount,
  getProject,
  raiseSkillLevel,
  saveStep,
  supportLevelFor,
} from "@/lib/firebase/db";
import { t } from "@/lib/i18n/kk";
import type { Project, ProjectSteps, StepNumber } from "@/lib/types";

type Panel = "quest" | "ai" | null;

function Workspace() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { user, profile, researchProfile, refresh } = useAuth();

  const [project, setProject] = useState<Project | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [step, setStep] = useState<StepNumber>(1);
  const [panel, setPanel] = useState<Panel>(null);

  useEffect(() => {
    if (!params?.id) return;
    getProject(params.id)
      .then((found) => {
        if (!found) {
          setNotFound(true);
          return;
        }
        setProject(found);
        // Возобновляем работу с последнего сохранённого шага (ТЗ §36).
        setStep(found.currentStep);
      })
      .catch((error) => {
        console.error("[workspace] load failed:", error);
        setNotFound(true);
      });
  }, [params?.id]);

  const handleSave = useCallback(
    async <K extends keyof ProjectSteps>(stepKey: K, data: ProjectSteps[K]) => {
      if (!project) return;
      const updated = await saveStep(project, stepKey, data);
      setProject(updated);

      // Успешно закрытый шаг может поднять уровень навыка в Research Profile.
      const analysis = "aiAnalysis" in data ? data.aiAnalysis : null;
      if (user && analysis && data.status === "completed") {
        await raiseSkillLevel(
          user.uid,
          SKILL_BY_STEP[Number(stepKey) as StepNumber],
          analysis.skillAssessment,
        );
      }
      await refresh();
    },
    [project, user, refresh],
  );

  const goNext = useCallback(() => {
    setStep((current) =>
      current < TOTAL_STEPS ? ((current + 1) as StepNumber) : current,
    );
  }, []);

  if (notFound) {
    return (
      <main className="mx-auto max-w-md px-4 py-20 text-center">
        <Card>
          <p className="text-lg font-extrabold">{t.errors.projectNotFound}</p>
          <LinkButton href="/dashboard" className="mt-4">
            {t.errors.backHome}
          </LinkButton>
        </Card>
      </main>
    );
  }

  if (!project) return <LoadingScreen label={t.common.loading} />;

  const supportType = supportLevelFor(researchProfile, step);
  const skillLevel = researchProfile
    ? researchProfile[SKILL_BY_STEP[step]]
    : "developing";

  const stepProps: StepProps = {
    project,
    step,
    supportType,
    skillLevel,
    studentAge: profile?.age ?? null,
    grade: profile?.grade ?? null,
    onSave: handleSave,
    onGoNext: goNext,
  };

  const allDone = completedStepCount(project) === TOTAL_STEPS;

  const stepView = {
    1: <Step1Topic {...stepProps} />,
    2: <Step2Problem {...stepProps} />,
    3: <Step3Question {...stepProps} />,
    4: <Step4Hypothesis {...stepProps} />,
    5: <Step5Experiment {...stepProps} />,
    6: <Step6Data {...stepProps} />,
    7: (
      <Step7Conclusion
        {...stepProps}
        onFinish={() => router.push(`/projects/${project.id}/result`)}
      />
    ),
  }[step];

  return (
    <>
      <AppHeader />

      <main className="mx-auto max-w-[1600px] px-4 py-5 sm:px-6">
        {/* Шапка проекта */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <Link
              href="/projects"
              className="text-xs font-bold text-[color:var(--color-muted)] hover:text-brand-600"
            >
              ← {t.nav.projects}
            </Link>
            <h1 className="truncate text-xl font-extrabold sm:text-2xl">
              {project.title}
            </h1>
          </div>
          {allDone ? (
            <LinkButton href={`/projects/${project.id}/result`} size="lg">
              {t.quest.finishResearch}
            </LinkButton>
          ) : null}
        </div>

        {/* Кнопки боковых панелей на мобильных */}
        <div className="mb-4 flex gap-2 xl:hidden">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setPanel(panel === "quest" ? null : "quest")}
          >
            📋 {t.quest.openQuest}
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setPanel(panel === "ai" ? null : "ai")}
          >
            🤖 {t.quest.openAi}
          </Button>
        </div>

        <DraftProvider>
        <div className="grid gap-5 xl:grid-cols-[16rem_minmax(0,1fr)_22rem]">
          <aside className={cx(panel === "quest" ? "block" : "hidden", "xl:block")}>
            <div className="xl:sticky xl:top-24">
              <QuestSidebar
                project={project}
                current={step}
                onSelect={(next) => {
                  setStep(next);
                  setPanel(null);
                }}
              />
            </div>
          </aside>

          <section className={cx(panel === null ? "block" : "hidden", "xl:block")}>
            {stepView}
          </section>

          <aside className={cx(panel === "ai" ? "block" : "hidden", "xl:block")}>
            <div className="xl:sticky xl:top-24">
              <AiAssistantPanel
                project={project}
                step={step}
                supportType={supportType}
              />
            </div>
          </aside>
        </div>
        </DraftProvider>
      </main>
    </>
  );
}

export default function ProjectWorkspacePage() {
  return (
    <AuthGuard bare>
      <Workspace />
    </AuthGuard>
  );
}
