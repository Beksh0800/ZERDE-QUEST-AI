"use client";

import Link from "next/link";
import { CATEGORY_ICON } from "@/components/art/registry";
import { Badge, cx, ProgressBar } from "@/components/ui";
import { TOTAL_STEPS } from "@/lib/constants";
import { completedStepCount } from "@/lib/firebase/db";
import { t } from "@/lib/i18n/kk";
import type { Project, ProjectStatus } from "@/lib/types";

const STATUS_TONE: Record<ProjectStatus, string> = {
  draft: "bg-slate-100 text-slate-600",
  active: "bg-emerald-50 text-emerald-700",
  completed: "bg-brand-50 text-brand-700",
};

export function ProjectCard({
  project,
  onDelete,
}: {
  project: Project;
  /** Беріл­се, карточкада жою батырмасы көрінеді (тек толық тізім бетінде). */
  onDelete?: (project: Project) => void;
}) {
  const done = completedStepCount(project);
  const CategoryIcon = CATEGORY_ICON[project.category];
  const href =
    project.status === "completed"
      ? `/projects/${project.id}/result`
      : `/projects/${project.id}`;

  return (
    <Link
      href={href}
      className="card card-pop relative block p-5"
    >
      {onDelete ? (
        <button
          type="button"
          aria-label={t.common.delete}
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onDelete(project);
          }}
          className="absolute top-2.5 right-2.5 z-10 flex h-7 w-7 items-center justify-center rounded-xl text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
        >
          ✕
        </button>
      ) : null}

      <div className={cx("flex items-start justify-between gap-3", onDelete && "pr-8")}>
        <CategoryIcon size={52} />
        <Badge tone={STATUS_TONE[project.status]}>
          {t.projects.status[project.status]}
        </Badge>
      </div>

      <h3 className="mt-3 line-clamp-2 text-[0.95rem] font-extrabold">{project.title}</h3>
      <p className="mt-1 text-xs font-bold text-[color:var(--color-muted)]">
        {t.categories[project.category]}
      </p>

      <div className="mt-4">
        <div className="mb-1.5 flex items-center justify-between text-xs font-bold text-[color:var(--color-muted)]">
          <span>{t.projects.progress(done, TOTAL_STEPS)}</span>
          <span>{Math.round((done / TOTAL_STEPS) * 100)}%</span>
        </div>
        <ProgressBar percent={(done / TOTAL_STEPS) * 100} />
      </div>
    </Link>
  );
}
