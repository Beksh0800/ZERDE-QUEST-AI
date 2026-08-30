"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AuthGuard } from "@/components/layout/AuthGuard";
import { PageShell, PageTitle } from "@/components/layout/PageShell";
import { Robot } from "@/components/art/Robot";
import { CATEGORY_ICON } from "@/components/art/registry";
import { SkillBars } from "@/components/quest/SkillBars";
import { Badge, Card, CardTitle, LinkButton, LoadingScreen, ProgressBar } from "@/components/ui";
import { SKILL_KEYS, TOTAL_STEPS } from "@/lib/constants";
import {
  completedStepCount,
  subscribeCompletedProjects,
  subscribeProjects,
  subscribeResearchProfile,
  subscribeStudents,
} from "@/lib/firebase/db";
import { t } from "@/lib/i18n/kk";
import type { Project, ResearchProfile, SkillKey, UserProfile } from "@/lib/types";

type StatusBucket = "topic" | "experiment" | "done";

interface StudentRow {
  profile: UserProfile;
  projects: Project[];
  activeProject: Project | null;
  researchProfile: ResearchProfile | null;
  bucket: StatusBucket;
}

const BUCKET_DOT: Record<StatusBucket, string> = {
  topic: "bg-rose-500",
  experiment: "bg-amber-500",
  done: "bg-emerald-500",
};

const STATUS_TONE: Record<Project["status"], string> = {
  draft: "bg-slate-100 text-slate-600",
  active: "bg-emerald-50 text-emerald-700",
  completed: "bg-brand-50 text-brand-700",
};

function bucketFor(project: Project | null): StatusBucket {
  if (!project) return "topic";
  if (project.status === "completed" || project.currentStep === 7) return "done";
  if (project.currentStep === 1) return "topic";
  return "experiment";
}

/**
 * Ережеге негізделген аналитика (нақты AI шақыртусыз): сынып бойынша ең әлсіз
 * және ең күшті дағдыны табады (ТЗ §14 идеясы, есептеу — детерминирленген).
 */
function classroomInsights(rows: StudentRow[]): string[] {
  const profiles = rows
    .map((r) => r.researchProfile)
    .filter((p): p is ResearchProfile => p !== null);
  if (profiles.length === 0) return [];

  let weakest: { skill: SkillKey; count: number } | null = null;
  let strongest: { skill: SkillKey; count: number } | null = null;

  for (const skill of SKILL_KEYS) {
    const beginnerCount = profiles.filter((p) => p[skill] === "beginner").length;
    const advancedCount = profiles.filter((p) => p[skill] === "advanced").length;
    if (beginnerCount > 0 && (!weakest || beginnerCount > weakest.count)) {
      weakest = { skill, count: beginnerCount };
    }
    if (advancedCount > 0 && (!strongest || advancedCount > strongest.count)) {
      strongest = { skill, count: advancedCount };
    }
  }

  const lines: string[] = [];
  if (weakest) {
    lines.push(t.teacher.insightWeak(t.skills.names[weakest.skill], weakest.count));
  }
  if (strongest) {
    lines.push(t.teacher.insightStrong(t.skills.names[strongest.skill], strongest.count));
  }
  return lines;
}

function ClassroomInsights({ rows }: { rows: StudentRow[] }) {
  const lines = classroomInsights(rows);

  return (
    <Card className="bg-gradient-to-r from-brand-50 to-white">
      <div className="flex items-start gap-4">
        <Robot size={72} pose="think" />
        <div className="min-w-0 flex-1">
          <p className="text-xs font-extrabold tracking-wider text-brand-600 uppercase">
            {t.teacher.insightsTitle}
          </p>
          {lines.length === 0 ? (
            <p className="mt-1.5 text-sm text-[color:var(--color-muted)]">
              {t.teacher.insightsEmpty}
            </p>
          ) : (
            <ul className="mt-1.5 space-y-1.5">
              {lines.map((line) => (
                <li key={line} className="text-sm font-semibold">
                  {line}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </Card>
  );
}

function StudentDetail({ row }: { row: StudentRow }) {
  return (
    <div className="mt-4 grid gap-4 border-t border-slate-100 pt-4 sm:grid-cols-2">
      <div>
        <p className="mb-2.5 text-xs font-extrabold tracking-wider text-[color:var(--color-muted)] uppercase">
          {t.teacher.skillsTitle}
        </p>
        {row.researchProfile ? (
          <SkillBars profile={row.researchProfile} compact />
        ) : (
          <p className="text-sm text-[color:var(--color-muted)]">{t.teacher.noSkillsYet}</p>
        )}
      </div>
      <div>
        <p className="mb-2.5 text-xs font-extrabold tracking-wider text-[color:var(--color-muted)] uppercase">
          {t.teacher.projectsTitle}
        </p>
        {row.projects.length === 0 ? (
          <p className="text-sm text-[color:var(--color-muted)]">{t.teacher.noProjectsYet}</p>
        ) : (
          <ul className="space-y-2.5">
            {row.projects.map((project) => {
              const done = completedStepCount(project);
              return (
                <li key={project.id} className="rounded-2xl border border-slate-100 p-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-sm font-bold">{project.title}</span>
                    <Badge tone={STATUS_TONE[project.status]}>
                      {t.projects.status[project.status]}
                    </Badge>
                  </div>
                  <div className="mt-2">
                    <ProgressBar percent={(done / TOTAL_STEPS) * 100} />
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}

function StudentRowCard({ row }: { row: StudentRow }) {
  const [open, setOpen] = useState(false);
  const done = row.activeProject ? completedStepCount(row.activeProject) : 0;

  return (
    <Card className="p-4 sm:p-5">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex w-full items-center gap-3 text-left"
      >
        <span aria-hidden className={`h-2.5 w-2.5 shrink-0 rounded-full ${BUCKET_DOT[row.bucket]}`} />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-extrabold">{row.profile.name}</span>
          <span className="block truncate text-xs text-[color:var(--color-muted)]">
            {row.activeProject
              ? `${row.activeProject.title} · ${t.teacher.progress(done, TOTAL_STEPS)}`
              : t.teacher.noActiveProject}
          </span>
        </span>
        <span className="shrink-0 text-xs font-bold text-brand-600">
          {open ? t.teacher.hideProfile : t.teacher.viewProfile}
        </span>
      </button>
      {open ? <StudentDetail row={row} /> : null}
    </Card>
  );
}

function ClassroomGroup({ label, rows }: { label: string; rows: StudentRow[] }) {
  const counts = rows.reduce(
    (acc, row) => {
      acc[row.bucket] += 1;
      return acc;
    },
    { topic: 0, experiment: 0, done: 0 } as Record<StatusBucket, number>,
  );

  return (
    <section className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-extrabold">{label}</h2>
        <div className="flex flex-wrap gap-2 text-xs font-bold">
          <Badge tone="bg-emerald-50 text-emerald-700">
            🟢 {counts.done} — {t.teacher.statuses.done}
          </Badge>
          <Badge tone="bg-amber-50 text-amber-700">
            🟡 {counts.experiment} — {t.teacher.statuses.experiment}
          </Badge>
          <Badge tone="bg-rose-50 text-rose-700">
            🔴 {counts.topic} — {t.teacher.statuses.topic}
          </Badge>
        </div>
      </div>
      <ClassroomInsights rows={rows} />
      <div className="grid gap-3">
        {rows.map((row) => (
          <StudentRowCard key={row.profile.uid} row={row} />
        ))}
      </div>
    </section>
  );
}

/** Аяқталған жобалардың қысқаша алдын ала көрінісі — сыныптар аз болғанда бет бос көрінбесін. */
function GalleryPreview() {
  const [projects, setProjects] = useState<Project[] | null>(null);

  useEffect(() => {
    return subscribeCompletedProjects(setProjects, (error) => {
      console.error("[teacher] gallery preview failed:", error);
      setProjects([]);
    });
  }, []);

  const items = (projects ?? []).slice(0, 4);

  return (
    <Card>
      <CardTitle
        emoji="🖼"
        title={t.gallery.title}
        action={
          <LinkButton href="/gallery" variant="ghost" size="sm">
            {t.gallery.previewSeeAll}
          </LinkButton>
        }
      />
      <p className="-mt-2 mb-4 text-sm text-[color:var(--color-muted)]">
        {projects === null
          ? t.common.loading
          : t.gallery.previewCount(projects.length)}
      </p>

      {projects !== null && items.length === 0 ? (
        <p className="text-sm text-[color:var(--color-muted)]">
          {t.gallery.previewEmpty}
        </p>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((project) => {
            const CategoryIcon = CATEGORY_ICON[project.category];
            return (
              <Link
                key={project.id}
                href={`/projects/${project.id}/result`}
                className="card card-pop block p-4"
              >
                <CategoryIcon size={40} />
                <h3 className="mt-2.5 line-clamp-2 text-sm font-extrabold">
                  {project.title}
                </h3>
                {project.authorName ? (
                  <p className="mt-1.5 truncate text-xs font-semibold text-brand-600">
                    {t.gallery.byAuthor(project.authorName)}
                  </p>
                ) : null}
              </Link>
            );
          })}
        </div>
      )}
    </Card>
  );
}

interface StudentData {
  projects: Project[];
  researchProfile: ResearchProfile | null;
}

/**
 * Тізім тірі: жаңа оқушы тіркелгенде немесе прогресс өзгергенде бет
 * қолмен жаңартылмай-ақ өзі жаңарады (Firestore onSnapshot).
 */
function useLiveStudentRows(): StudentRow[] | null {
  const [students, setStudents] = useState<UserProfile[] | null>(null);
  const [dataByUid, setDataByUid] = useState<Map<string, StudentData>>(new Map());
  const subsRef = useRef<Map<string, [() => void, () => void]>>(new Map());

  useEffect(() => {
    const unsubscribe = subscribeStudents(
      (next) => setStudents(next),
      (error) => {
        console.error("[teacher] students subscription failed:", error);
        setStudents([]);
      },
    );
    return unsubscribe;
  }, []);

  useEffect(() => {
    if (!students) return;
    const subs = subsRef.current;
    const nextUids = new Set(students.map((s) => s.uid));

    for (const [uid, [unsubProjects, unsubProfile]] of subs) {
      if (!nextUids.has(uid)) {
        unsubProjects();
        unsubProfile();
        subs.delete(uid);
        setDataByUid((prev) => {
          const next = new Map(prev);
          next.delete(uid);
          return next;
        });
      }
    }

    for (const uid of nextUids) {
      if (subs.has(uid)) continue;
      const unsubProjects = subscribeProjects(
        uid,
        (projects) =>
          setDataByUid((prev) => {
            const next = new Map(prev);
            next.set(uid, { ...(next.get(uid) ?? { researchProfile: null }), projects });
            return next;
          }),
        (error) => console.error("[teacher] projects subscription failed:", error),
      );
      const unsubProfile = subscribeResearchProfile(
        uid,
        (researchProfile) =>
          setDataByUid((prev) => {
            const next = new Map(prev);
            next.set(uid, { ...(next.get(uid) ?? { projects: [] }), researchProfile });
            return next;
          }),
        (error) => console.error("[teacher] research profile subscription failed:", error),
      );
      subs.set(uid, [unsubProjects, unsubProfile]);
    }
  }, [students]);

  useEffect(() => {
    const subs = subsRef.current;
    return () => {
      for (const [unsubProjects, unsubProfile] of subs.values()) {
        unsubProjects();
        unsubProfile();
      }
      subs.clear();
    };
  }, []);

  if (!students) return null;

  return students.map((profile) => {
    const data = dataByUid.get(profile.uid) ?? { projects: [], researchProfile: null };
    const activeProject =
      data.projects.find((p) => p.status === "active") ??
      data.projects.find((p) => p.status === "completed") ??
      null;
    return {
      profile,
      projects: data.projects,
      activeProject,
      researchProfile: data.researchProfile,
      bucket: bucketFor(activeProject),
    } satisfies StudentRow;
  });
}

function TeacherDashboard() {
  const rows = useLiveStudentRows();

  if (rows === null) return <LoadingScreen label={t.common.loading} />;

  const groups = new Map<string, StudentRow[]>();
  for (const row of rows) {
    const key = row.profile.classroom?.trim() || t.teacher.noClassroom;
    const list = groups.get(key) ?? [];
    list.push(row);
    groups.set(key, list);
  }
  const sortedGroups = Array.from(groups.entries()).sort((a, b) =>
    a[0].localeCompare(b[0], "kk"),
  );

  return (
    <PageShell>
      <PageTitle
        emoji="🏫"
        title={t.teacher.title}
        lead={t.teacher.lead}
        action={<Badge>{t.teacher.studentsCount(rows.length)}</Badge>}
      />

      {rows.length === 0 ? (
        <Card className="py-8 text-center">
          <p className="text-lg font-extrabold">{t.teacher.empty}</p>
          <p className="mt-1 text-sm text-[color:var(--color-muted)]">
            {t.teacher.emptyHint}
          </p>
        </Card>
      ) : (
        <div className="space-y-8">
          {sortedGroups.map(([label, groupRows]) => (
            <ClassroomGroup key={label} label={label} rows={groupRows} />
          ))}
        </div>
      )}

      <div className="mt-8">
        <GalleryPreview />
      </div>
    </PageShell>
  );
}

export default function TeacherPage() {
  return (
    <AuthGuard requireRole="teacher">
      <TeacherDashboard />
    </AuthGuard>
  );
}
