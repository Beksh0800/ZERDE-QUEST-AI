"use client";

import { useEffect, useState } from "react";
import { AuthGuard } from "@/components/layout/AuthGuard";
import { PageShell } from "@/components/layout/PageShell";
import { Robot } from "@/components/art/Robot";
import { EmptyProjectsScene } from "@/components/art/Scenes";
import { BadgeGrid, XpBar } from "@/components/game/Achievements";
import { ProjectCard } from "@/components/quest/ProjectCard";
import { SkillBars } from "@/components/quest/SkillBars";
import {
  Card,
  CardTitle,
  LinkButton,
  LoadingScreen,
  ProgressBar,
} from "@/components/ui";
import { useAuth } from "@/context/AuthContext";
import { TOTAL_STEPS } from "@/lib/constants";
import { EMPTY_GAMIFICATION } from "@/lib/gamification";
import { completedStepCount, listProjects } from "@/lib/firebase/db";
import { t } from "@/lib/i18n/kk";
import type { Project } from "@/lib/types";

function Dashboard() {
  const { user, profile, researchProfile } = useAuth();
  const [projects, setProjects] = useState<Project[] | null>(null);

  useEffect(() => {
    if (!user) return;
    listProjects(user.uid)
      .then(setProjects)
      .catch((error) => {
        console.error("[dashboard] projects load failed:", error);
        setProjects([]);
      });
  }, [user]);

  if (!profile || projects === null) return <LoadingScreen label={t.common.loading} />;

  const active = projects.find((p) => p.status === "active") ?? null;
  const done = active ? completedStepCount(active) : 0;
  const game = profile.gamification ?? EMPTY_GAMIFICATION;

  const aiMessage = active
    ? t.dashboard.aiDefault
    : projects.some((p) => p.status === "completed")
      ? t.dashboard.aiCompleted
      : t.dashboard.aiNoProject;

  return (
    <PageShell>
      <h1 className="mb-6 animate-[var(--animate-pop)] text-3xl font-extrabold sm:text-4xl">
        {t.dashboard.greeting(profile.name)}
      </h1>

      <div className="grid gap-5 lg:grid-cols-[1.6fr_1fr]">
        {/* Главный блок */}
        <Card className="relative overflow-hidden bg-gradient-to-br from-brand-600 via-brand-500 to-brand-400 text-white">
          <div className="pointer-events-none absolute -top-12 -right-8 h-44 w-44 rounded-full bg-white/10" />
          <div className="pointer-events-none absolute -bottom-20 left-16 h-52 w-52 rounded-full bg-white/10" />
          <p className="relative text-sm font-extrabold text-white/85">{t.dashboard.mainTitle}</p>

          {active ? (
            <>
              <h2 className="relative mt-2 text-3xl font-extrabold">{active.title}</h2>
              <div className="mt-5">
                <div className="mb-2 flex items-center justify-between text-sm font-bold text-white/85">
                  <span>{t.projects.progress(done, TOTAL_STEPS)}</span>
                  <span>{Math.round((done / TOTAL_STEPS) * 100)}%</span>
                </div>
                <ProgressBar
                  percent={(done / TOTAL_STEPS) * 100}
                  tone="bg-white"
                  className="bg-white/25"
                />
              </div>
              <LinkButton
                href={`/projects/${active.id}`}
                variant="secondary"
                size="lg"
                className="mt-6"
              >
                {t.dashboard.continueResearch}
              </LinkButton>
            </>
          ) : (
            <>
              <h2 className="relative mt-2 text-3xl font-extrabold">
                {t.dashboard.newResearch}
              </h2>
              <p className="mt-2 max-w-md text-white/85">{t.dashboard.noProject}</p>
              <LinkButton
                href="/projects/new"
                variant="secondary"
                size="lg"
                className="mt-6"
              >
                {t.dashboard.newResearch}
              </LinkButton>
            </>
          )}
        </Card>

        {/* ZERDE AI */}
        <Card>
          <CardTitle title={t.dashboard.aiTitle} />
          <div className="flex items-start gap-4">
            <Robot size={84} pose="wave" />
            <p className="animate-[var(--animate-pop)] rounded-3xl rounded-tl-md border-2 border-brand-100 bg-brand-50 px-4 py-3 text-sm font-semibold text-brand-800">
              {aiMessage}
            </p>
          </div>
        </Card>

        {/* Навыки */}
        <Card>
          <CardTitle
            emoji="📊"
            title={t.dashboard.skillsTitle}
            action={
              <LinkButton href="/research-profile" variant="ghost" size="sm">
                {t.common.seeAll}
              </LinkButton>
            }
          />
          {researchProfile ? (
            <SkillBars profile={researchProfile} compact />
          ) : (
            <p className="text-sm text-[color:var(--color-muted)]">
              {t.skills.noProfile}
            </p>
          )}
        </Card>

        {/* Достижения */}
        <Card>
          <CardTitle emoji="🏅" title={t.dashboard.achievementsTitle} />
          <XpBar game={game} />
          <div className="mt-5">
            <p className="mb-2.5 text-xs font-extrabold tracking-wider text-[color:var(--color-muted)] uppercase">
              {t.game.badgesTitle}
            </p>
            <BadgeGrid earned={game.badges} />
          </div>
        </Card>
      </div>

      {/* Проекты */}
      <section className="mt-8">
        <div className="mb-4 flex items-center justify-between gap-4">
          <h2 className="text-xl font-extrabold">{t.dashboard.projectsTitle}</h2>
          <LinkButton href="/projects/new" size="sm">
            + {t.projects.newButton}
          </LinkButton>
        </div>

        {projects.length === 0 ? (
          <Card className="py-8 text-center">
            <EmptyProjectsScene />
            <p className="mt-4 text-lg font-extrabold">{t.projects.empty}</p>
            <p className="mt-1 text-sm text-[color:var(--color-muted)]">
              {t.projects.emptyHint}
            </p>
          </Card>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {projects.slice(0, 6).map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </div>
        )}
      </section>
    </PageShell>
  );
}

export default function DashboardPage() {
  return (
    <AuthGuard>
      <Dashboard />
    </AuthGuard>
  );
}
