"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { AuthGuard } from "@/components/layout/AuthGuard";
import { Logo } from "@/components/layout/Logo";
import { Robot } from "@/components/art/Robot";
import { MissionScene } from "@/components/art/Scenes";
import { SKILL_ICON } from "@/components/art/registry";
import {
  Alert,
  Button,
  Card,
  cx,
  ProgressBar,
  Spinner,
  Textarea,
} from "@/components/ui";
import { useAuth } from "@/context/AuthContext";
import { analyzeDiagnostic } from "@/lib/ai/client";
import { DIAGNOSTIC_TABLE } from "@/lib/constants";
import { saveDiagnosticResult } from "@/lib/firebase/db";
import { t } from "@/lib/i18n/kk";

type StepKey = "observation" | "question" | "hypothesis" | "dataAnalysis";
const STEPS: StepKey[] = ["observation", "question", "hypothesis", "dataAnalysis"];

/** Ситуация с двумя растениями (ТЗ §12, шаг 1). */
function PlantScene() {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {[
        {
          title: t.diagnostic.plantA,
          note: t.diagnostic.plantANote,
          height: t.diagnostic.heightA,
          tone: "from-emerald-50 to-lime-50",
          emoji: "🌿",
        },
        {
          title: t.diagnostic.plantB,
          note: t.diagnostic.plantBNote,
          height: t.diagnostic.heightB,
          tone: "from-slate-50 to-indigo-50",
          emoji: "🌱",
        },
      ].map((plant) => (
        <div
          key={plant.title}
          className={cx(
            "rounded-2xl border border-slate-100 bg-gradient-to-br p-5 text-center",
            plant.tone,
          )}
        >
          <div className="text-4xl" aria-hidden>
            {plant.emoji}
          </div>
          <h3 className="mt-2 font-extrabold">{plant.title}</h3>
          <p className="text-xs text-[color:var(--color-muted)]">{plant.note}</p>
          <p className="mt-2 text-2xl font-extrabold text-brand-600">
            {plant.height}
          </p>
        </div>
      ))}
    </div>
  );
}

/** Таблица данных (ТЗ §12, шаг 4). */
function DataScene() {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-80 overflow-hidden rounded-2xl border border-slate-100 text-sm">
        <thead className="bg-brand-50 text-brand-700">
          <tr>
            <th className="px-4 py-2.5 text-left font-bold">
              {t.diagnostic.tableHeaders.day}
            </th>
            <th className="px-4 py-2.5 text-right font-bold">
              {t.diagnostic.tableHeaders.light}
            </th>
            <th className="px-4 py-2.5 text-right font-bold">
              {t.diagnostic.tableHeaders.shade}
            </th>
          </tr>
        </thead>
        <tbody>
          {DIAGNOSTIC_TABLE.map((row) => (
            <tr key={row.day} className="border-t border-slate-100">
              <td className="px-4 py-2.5 font-bold">{row.day}</td>
              <td className="px-4 py-2.5 text-right">{row.light}</td>
              <td className="px-4 py-2.5 text-right">{row.shade}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function DiagnosticMission() {
  const router = useRouter();
  const { user, profile, refresh } = useAuth();
  const [started, setStarted] = useState(false);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<StepKey, string>>({
    observation: "",
    question: "",
    hypothesis: "",
    dataAnalysis: "",
  });
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState("");

  const stepKey = STEPS[index];
  const step = t.diagnostic.steps[stepKey];
  const StepIcon =
    SKILL_ICON[stepKey === "question" ? "researchQuestion" : stepKey];
  const isLast = index === STEPS.length - 1;
  const answer = answers[stepKey];
  const answerTooShort = answer.trim().length > 0 && answer.trim().length < 4;
  const canProceed = answer.trim().length >= 4;

  async function finish() {
    if (!user) return;
    setAnalyzing(true);
    setError("");
    try {
      const result = await analyzeDiagnostic({
        studentAge: profile?.age ?? null,
        grade: profile?.grade ?? null,
        answers: {
          observation: answers.observation,
          question: answers.question,
          hypothesis: answers.hypothesis,
          dataAnalysis: answers.dataAnalysis,
        },
      });

      await saveDiagnosticResult(user.uid, {
        observationAnswer: answers.observation,
        questionAnswer: answers.question,
        hypothesisAnswer: answers.hypothesis,
        dataAnalysisAnswer: answers.dataAnalysis,
        aiAnalysis: {
          observation: result.observation,
          researchQuestion: result.researchQuestion,
          hypothesis: result.hypothesis,
          dataAnalysis: result.dataAnalysis,
          conclusion: result.conclusion,
        },
        feedback: result.feedback,
      });

      await refresh();
      router.push("/research-profile");
    } catch (err) {
      console.error("[diagnostic] failed:", err);
      setError(err instanceof Error ? err.message : t.errors.aiUnavailable);
    } finally {
      setAnalyzing(false);
    }
  }

  if (analyzing) {
    return (
      <main className="mx-auto flex min-h-screen max-w-lg flex-col items-center justify-center px-4 text-center">
        <Robot size={150} pose="read" />
        <Spinner className="mt-6 h-8 w-8 text-brand-500" />
        <h1 className="mt-5 text-xl font-extrabold">{t.diagnostic.analyzing}</h1>
        <p className="mt-1.5 text-sm text-[color:var(--color-muted)]">
          {t.diagnostic.analyzingHint}
        </p>
      </main>
    );
  }

  if (!started) {
    return (
      <main className="mx-auto max-w-2xl px-4 py-8 sm:py-12">
        <div className="mb-6 flex justify-center">
          <Logo />
        </div>
        <Card className="text-center">
          <div className="flex justify-center">
            <MissionScene />
          </div>
          <h1 className="mt-3 text-2xl font-extrabold sm:text-3xl">
            {t.diagnostic.title}
          </h1>
          <p className="mx-auto mt-2 max-w-md text-sm text-[color:var(--color-muted)]">
            {t.diagnostic.lead}
          </p>
          <div className="mt-6 rounded-3xl border-2 border-brand-100 bg-brand-50 px-5 py-4">
            <p className="text-lg font-extrabold text-brand-700">
              {t.diagnostic.scenarioTitle}
            </p>
          </div>
          <Button size="lg" className="mt-6" onClick={() => setStarted(true)}>
            {t.diagnostic.start}
          </Button>
        </Card>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-3xl px-4 py-6 sm:py-10">
      <div className="mb-5 flex items-center justify-between gap-4">
        <Logo compact />
        <span className="text-sm font-bold text-[color:var(--color-muted)]">
          {t.diagnostic.stepLabel(index + 1, STEPS.length)}
        </span>
      </div>

      <ProgressBar percent={((index + 1) / STEPS.length) * 100} className="mb-5" />

      <Card>
        <div className="flex items-center gap-4">
          <StepIcon size={64} className="animate-[var(--animate-bounce-soft)]" />
          <div>
            <p className="text-xs font-bold tracking-wider text-brand-500 uppercase">
              {t.diagnostic.title}
            </p>
            <h1 className="text-xl font-extrabold">{step.title}</h1>
          </div>
        </div>

        <div className="mt-5">
          {stepKey === "dataAnalysis" ? <DataScene /> : <PlantScene />}
        </div>

        <h2 className="mt-6 text-lg font-extrabold">{step.question}</h2>

        <Textarea
          className="mt-3"
          value={answer}
          onChange={(e) =>
            setAnswers((prev) => ({ ...prev, [stepKey]: e.target.value }))
          }
          placeholder={step.placeholder}
          autoFocus
        />

        {answerTooShort ? (
          <p className="mt-2 text-xs font-semibold text-amber-600">
            {t.diagnostic.tooShort}
          </p>
        ) : null}

        {error ? (
          <div className="mt-4">
            <Alert>{error}</Alert>
          </div>
        ) : null}

        <div className="mt-5 flex items-center justify-between gap-3">
          <Button
            variant="ghost"
            onClick={() => setIndex((i) => Math.max(0, i - 1))}
            disabled={index === 0}
          >
            {t.common.back}
          </Button>
          {isLast ? (
            <Button size="lg" onClick={finish} disabled={!canProceed}>
              {t.diagnostic.finish}
            </Button>
          ) : (
            <Button
              size="lg"
              onClick={() => setIndex((i) => i + 1)}
              disabled={!canProceed}
            >
              {t.common.next}
            </Button>
          )}
        </div>
      </Card>
    </main>
  );
}

export default function DiagnosticPage() {
  return (
    <AuthGuard allowIncomplete bare>
      <DiagnosticMission />
    </AuthGuard>
  );
}
