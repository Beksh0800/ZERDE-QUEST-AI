"use client";

import { useEffect, useMemo, useState } from "react";
import { AuthGuard } from "@/components/layout/AuthGuard";
import { PageShell, PageTitle } from "@/components/layout/PageShell";
import { ProjectCard } from "@/components/quest/ProjectCard";
import { EmptyProjectsScene } from "@/components/art/Scenes";
import { Card, cx, LinkButton, LoadingScreen } from "@/components/ui";
import { useAuth } from "@/context/AuthContext";
import { deleteProject, listProjects } from "@/lib/firebase/db";
import { t } from "@/lib/i18n/kk";
import type { Project, ProjectStatus } from "@/lib/types";

type Filter = "all" | ProjectStatus;
const FILTERS: Filter[] = ["all", "active", "draft", "completed"];

function ProjectsList() {
  const { user } = useAuth();
  const [projects, setProjects] = useState<Project[] | null>(null);
  const [filter, setFilter] = useState<Filter>("all");

  useEffect(() => {
    if (!user) return;
    listProjects(user.uid)
      .then(setProjects)
      .catch((error) => {
        console.error("[projects] load failed:", error);
        setProjects([]);
      });
  }, [user]);

  const visible = useMemo(
    () =>
      projects?.filter((p) => filter === "all" || p.status === filter) ?? [],
    [projects, filter],
  );

  async function handleDelete(project: Project) {
    if (!window.confirm(t.projects.deleteConfirm)) return;
    setProjects((prev) => prev?.filter((p) => p.id !== project.id) ?? prev);
    try {
      await deleteProject(project.id);
    } catch (error) {
      console.error("[projects] delete failed:", error);
      setProjects((prev) => (prev ? [...prev, project] : prev));
    }
  }

  if (projects === null) return <LoadingScreen label={t.common.loading} />;

  return (
    <PageShell>
      <PageTitle
        emoji="📁"
        title={t.projects.title}
        lead={t.projects.lead}
        action={
          <LinkButton href="/projects/new">+ {t.projects.newButton}</LinkButton>
        }
      />

      <div className="mb-5 flex flex-wrap gap-2">
        {FILTERS.map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => setFilter(key)}
            aria-pressed={filter === key}
            className={cx(
              "chip",
              filter === key
                ? "border-brand-500 bg-brand-50 text-brand-700"
                : "border-slate-200 bg-white hover:border-brand-300",
            )}
          >
            {t.projects.filters[key]}
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <Card className="py-8 text-center">
          <EmptyProjectsScene />
          <p className="mt-4 text-lg font-extrabold">{t.projects.empty}</p>
          <p className="mt-1 text-sm text-[color:var(--color-muted)]">
            {t.projects.emptyHint}
          </p>
          <LinkButton href="/projects/new" className="mt-4">
            {t.projects.newButton}
          </LinkButton>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((project) => (
            <ProjectCard key={project.id} project={project} onDelete={handleDelete} />
          ))}
        </div>
      )}
    </PageShell>
  );
}

export default function ProjectsPage() {
  return (
    <AuthGuard>
      <ProjectsList />
    </AuthGuard>
  );
}
