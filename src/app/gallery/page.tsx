"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AuthGuard } from "@/components/layout/AuthGuard";
import { PageShell, PageTitle } from "@/components/layout/PageShell";
import { CATEGORY_ICON } from "@/components/art/registry";
import { Card, LoadingScreen } from "@/components/ui";
import { subscribeCompletedProjects } from "@/lib/firebase/db";
import { t } from "@/lib/i18n/kk";
import type { Project } from "@/lib/types";

function GalleryCard({ project }: { project: Project }) {
  const CategoryIcon = CATEGORY_ICON[project.category];
  return (
    <Link href={`/projects/${project.id}/result`} className="card card-pop block p-5">
      <CategoryIcon size={52} />
      <h3 className="mt-3 line-clamp-2 text-[0.95rem] font-extrabold">
        {project.title}
      </h3>
      <p className="mt-1 text-xs font-bold text-[color:var(--color-muted)]">
        {t.categories[project.category]}
      </p>
      {project.authorName ? (
        <p className="mt-3 truncate text-xs font-semibold text-brand-600">
          {t.gallery.byAuthor(project.authorName)}
        </p>
      ) : null}
    </Link>
  );
}

function Gallery() {
  const [projects, setProjects] = useState<Project[] | null>(null);

  useEffect(() => {
    return subscribeCompletedProjects(setProjects, (error) => {
      console.error("[gallery] load failed:", error);
      setProjects([]);
    });
  }, []);

  if (projects === null) return <LoadingScreen label={t.common.loading} />;

  return (
    <PageShell>
      <PageTitle emoji="🖼" title={t.gallery.title} lead={t.gallery.lead} />

      {projects.length === 0 ? (
        <Card className="py-8 text-center">
          <p className="text-lg font-extrabold">{t.gallery.empty}</p>
          <p className="mt-1 text-sm text-[color:var(--color-muted)]">
            {t.gallery.emptyHint}
          </p>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((project) => (
            <GalleryCard key={project.id} project={project} />
          ))}
        </div>
      )}
    </PageShell>
  );
}

export default function GalleryPage() {
  return (
    <AuthGuard anyRole>
      <Gallery />
    </AuthGuard>
  );
}
