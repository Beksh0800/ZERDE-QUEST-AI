"use client";

import { useParams } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { AuthGuard } from "@/components/layout/AuthGuard";
import { PageShell } from "@/components/layout/PageShell";
import { Confetti } from "@/components/art/Confetti";
import { FinishScene } from "@/components/art/Scenes";
import { DataChart } from "@/components/data/DataChart";
import { BadgeGrid } from "@/components/game/Achievements";
import {
  Alert,
  Button,
  Card,
  CardTitle,
  LinkButton,
  LoadingScreen,
  Textarea,
} from "@/components/ui";
import { useAuth } from "@/context/AuthContext";
import { TOTAL_STEPS } from "@/lib/constants";
import {
  completedStepCount,
  completeProject,
  getProject,
  saveStep,
} from "@/lib/firebase/db";
import { EMPTY_GAMIFICATION } from "@/lib/gamification";
import { t } from "@/lib/i18n/kk";
import type { Project } from "@/lib/types";

/** Блок итогового проекта: показывает значение и позволяет отредактировать его на месте. */
function Section({
  title,
  value,
  onSave,
  children,
}: {
  title: string;
  value?: string;
  onSave?: (next: string) => Promise<void>;
  children?: ReactNode;
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value ?? "");
  const [saving, setSaving] = useState(false);

  async function commit() {
    if (!onSave) return;
    setSaving(true);
    try {
      await onSave(draft.trim());
      setEditing(false);
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card>
      <CardTitle
        title={title}
        action={
          onSave && !editing ? (
            <Button
              variant="ghost"
              size="sm"
              className="no-print"
              onClick={() => {
                setDraft(value ?? "");
                setEditing(true);
              }}
            >
              {t.common.edit}
            </Button>
          ) : null
        }
      />

      {editing ? (
        <div className="space-y-3">
          <Textarea value={draft} onChange={(e) => setDraft(e.target.value)} />
          <div className="flex gap-2">
            <Button size="sm" loading={saving} onClick={commit}>
              {t.common.save}
            </Button>
            <Button size="sm" variant="secondary" onClick={() => setEditing(false)}>
              {t.common.cancel}
            </Button>
          </div>
        </div>
      ) : (
        (children ?? (
          <p className="text-sm leading-relaxed whitespace-pre-line">
            {value?.trim() || t.result.empty}
          </p>
        ))
      )}
    </Card>
  );
}

function ResultView() {
  const params = useParams<{ id: string }>();
  const { user, profile, refresh } = useAuth();
  const [project, setProject] = useState<Project | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [finishing, setFinishing] = useState(false);
  const [justFinished, setJustFinished] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!params?.id) return;
    getProject(params.id)
      .then((found) => (found ? setProject(found) : setNotFound(true)))
      .catch((err) => {
        console.error("[result] load failed:", err);
        setNotFound(true);
      });
  }, [params?.id]);

  if (notFound) {
    return (
      <PageShell width="narrow">
        <Card className="text-center">
          <p className="text-lg font-extrabold">{t.errors.projectNotFound}</p>
          <LinkButton href="/dashboard" className="mt-4">
            {t.errors.backHome}
          </LinkButton>
        </Card>
      </PageShell>
    );
  }

  if (!project) return <LoadingScreen label={t.common.loading} />;

  const s = project.steps;
  const done = completedStepCount(project);
  const isCompleted = project.status === "completed";
  // Gallery-де кез келген оқушы басқа біреудің аяқталған жобасын оқи алады — тек оқу режимі.
  const isOwner = user?.uid === project.userId;

  async function edit(field: "problem" | "researchQuestion" | "hypothesis" | "studentAnalysis" | "finalConclusion", next: string) {
    if (!project) return;
    const updated =
      field === "problem"
        ? await saveStep(project, "2", { ...s["2"], problem: next })
        : field === "researchQuestion"
          ? await saveStep(project, "3", { ...s["3"], researchQuestion: next })
          : field === "hypothesis"
            ? await saveStep(project, "4", { ...s["4"], hypothesis: next })
            : field === "studentAnalysis"
              ? await saveStep(project, "6", { ...s["6"], studentAnalysis: next })
              : await saveStep(project, "7", { ...s["7"], finalConclusion: next });
    setProject(updated);
  }

  async function finish() {
    if (!project) return;
    setFinishing(true);
    setError("");
    try {
      await completeProject(project);
      setProject({ ...project, status: "completed" });
      setJustFinished(true);
      await refresh();
    } catch (err) {
      console.error("[result] complete failed:", err);
      setError(t.errors.saveFailed);
    } finally {
      setFinishing(false);
    }
  }

  return (
    <PageShell width="narrow">
      {justFinished ? <Confetti /> : null}

      {/* Финальный экран (ТЗ §34) */}
      {isCompleted ? (
        <Card className="relative mb-6 overflow-hidden bg-gradient-to-br from-brand-600 via-brand-500 to-brand-400 text-center text-white">
          <div className="pointer-events-none absolute -top-16 -left-10 h-52 w-52 rounded-full bg-white/10" />
          <div className="pointer-events-none absolute -right-12 -bottom-20 h-56 w-56 rounded-full bg-white/10" />
          <div className="relative">
            <FinishScene />
          </div>
          <h1 className="relative mt-2 text-3xl font-extrabold">{t.result.doneTitle}</h1>
          <p className="relative mt-1 text-lg font-bold text-white/90">
            {t.result.doneText}
          </p>
          <p className="mt-3 text-sm text-white/80">
            {project.title} · {t.result.doneSteps(done)}
          </p>
          {isOwner ? (
            <div className="mt-5 flex flex-wrap justify-center gap-3 no-print">
              <LinkButton href="/projects/new" variant="secondary">
                {t.result.newResearch}
              </LinkButton>
              <LinkButton href="/dashboard" variant="secondary">
                {t.nav.home}
              </LinkButton>
            </div>
          ) : null}
        </Card>
      ) : null}

      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold sm:text-3xl">
            🏆 {t.result.title}
          </h1>
          <p className="mt-1 text-sm text-[color:var(--color-muted)]">
            {t.result.lead}
          </p>
        </div>
        <div className="flex flex-wrap gap-2 no-print">
          <Button variant="secondary" onClick={() => window.print()}>
            🖨 {t.result.print}
          </Button>
          {!isCompleted ? (
            <LinkButton href={`/projects/${project.id}`} variant="ghost">
              {t.result.backToQuest}
            </LinkButton>
          ) : null}
        </div>
      </div>

      {error ? (
        <div className="mb-5">
          <Alert>{error}</Alert>
        </div>
      ) : null}

      <div className="space-y-4">
        <Section title={t.result.sections.topic} value={s["1"].topic || project.title} />
        <Section
          title={t.result.sections.problem}
          value={s["2"].problem}
          onSave={isOwner ? (next) => edit("problem", next) : undefined}
        />
        <Section
          title={t.result.sections.question}
          value={s["3"].researchQuestion}
          onSave={isOwner ? (next) => edit("researchQuestion", next) : undefined}
        />
        <Section
          title={t.result.sections.hypothesis}
          value={s["4"].hypothesis}
          onSave={isOwner ? (next) => edit("hypothesis", next) : undefined}
        />

        <Section title={t.result.sections.experiment}>
          <dl className="space-y-3 text-sm">
            {[
              [t.result.experimentLabels.independent, s["5"].independentVariable],
              [t.result.experimentLabels.dependent, s["5"].dependentVariable],
              [
                t.result.experimentLabels.controlled,
                s["5"].controlledVariables.join(", "),
              ],
              [t.result.experimentLabels.duration, s["5"].duration],
            ].map(([label, value]) => (
              <div key={label} className="flex flex-wrap gap-2">
                <dt className="font-bold text-[color:var(--color-muted)]">
                  {label}:
                </dt>
                <dd className="font-semibold">{value || t.result.empty}</dd>
              </div>
            ))}
          </dl>
          {s["5"].experimentSteps.length > 0 ? (
            <ol className="mt-4 space-y-2">
              {s["5"].experimentSteps.map((item, index) => (
                <li key={index} className="flex gap-3 text-sm">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-xs font-extrabold text-brand-600">
                    {index + 1}
                  </span>
                  <span className="font-semibold">{item}</span>
                </li>
              ))}
            </ol>
          ) : null}
        </Section>

        <Section title={t.result.sections.data}>
          {s["6"].data.length === 0 ? (
            <p className="text-sm">{t.result.empty}</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-80 text-sm">
                <thead className="text-xs font-extrabold text-[color:var(--color-muted)] uppercase">
                  <tr>
                    <th className="px-3 pb-2 text-left">{t.step6.labelHeader}</th>
                    <th className="px-3 pb-2 text-right">
                      {s["6"].seriesALabel || t.step6.seriesADefault}
                    </th>
                    <th className="px-3 pb-2 text-right">
                      {s["6"].seriesBLabel || t.step6.seriesBDefault}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {s["6"].data.map((row) => (
                    <tr key={row.id} className="border-t border-slate-100">
                      <td className="px-3 py-2 font-bold">{row.label}</td>
                      <td className="px-3 py-2 text-right">{row.seriesA ?? "—"}</td>
                      <td className="px-3 py-2 text-right">{row.seriesB ?? "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Section>

        <Section title={t.result.sections.chart}>
          <DataChart
            rows={s["6"].data}
            chartType={s["6"].chartType}
            seriesALabel={s["6"].seriesALabel || t.step6.seriesADefault}
            seriesBLabel={s["6"].seriesBLabel || t.step6.seriesBDefault}
          />
        </Section>

        <Section
          title={t.result.sections.analysis}
          value={s["6"].studentAnalysis}
          onSave={isOwner ? (next) => edit("studentAnalysis", next) : undefined}
        />

        <Section title={t.result.sections.conclusion}>
          <dl className="space-y-3 text-sm">
            {[
              [t.result.conclusionLabels.learning, s["7"].learning],
              [
                t.result.conclusionLabels.hypothesis,
                s["7"].hypothesisResult
                  ? t.step7.hypothesisOptions[s["7"].hypothesisResult]
                  : "",
              ],
              [t.result.conclusionLabels.data, s["7"].dataConclusion],
              [t.result.conclusionLabels.final, s["7"].finalConclusion],
            ].map(([label, value]) => (
              <div key={label}>
                <dt className="font-bold text-[color:var(--color-muted)]">
                  {label}
                </dt>
                <dd className="mt-0.5 font-semibold whitespace-pre-line">
                  {value || t.result.empty}
                </dd>
              </div>
            ))}
          </dl>
        </Section>
      </div>

      {!isCompleted ? (
        <div className="mt-7 flex justify-center no-print">
          <Button
            size="lg"
            loading={finishing}
            disabled={done < TOTAL_STEPS}
            onClick={finish}
          >
            {t.result.confirm}
          </Button>
        </div>
      ) : isOwner ? (
        <Card className="mt-7">
          <CardTitle emoji="🏅" title={t.game.badgesTitle} />
          <BadgeGrid earned={(profile?.gamification ?? EMPTY_GAMIFICATION).badges} />
        </Card>
      ) : null}
    </PageShell>
  );
}

export default function ProjectResultPage() {
  return (
    <AuthGuard anyRole>
      <ResultView />
    </AuthGuard>
  );
}
