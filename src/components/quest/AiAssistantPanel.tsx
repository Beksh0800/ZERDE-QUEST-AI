"use client";

import { useEffect, useRef, useState } from "react";
import { Robot } from "@/components/art/Robot";
import { useCurrentDraft } from "@/components/quest/DraftContext";
import { Alert, Button, cx, Input, Spinner } from "@/components/ui";
import { useAuth } from "@/context/AuthContext";
import { askAssistant } from "@/lib/ai/client";
import { STEP_NUMBERS } from "@/lib/constants";
import { t } from "@/lib/i18n/kk";
import type { AssistMessage, Project, StepNumber, SupportType } from "@/lib/types";

const QUICK_ACTIONS = ["hint", "example", "question", "check"] as const;

/** Собирает уже написанные ребёнком ответы — AI обязан отвечать в контексте (ТЗ §30). */
function previousAnswers(project: Project): Record<string, string> {
  return {
    topic: project.steps["1"].topic,
    problem: project.steps["2"].problem,
    researchQuestion: project.steps["3"].researchQuestion,
    hypothesis: project.steps["4"].hypothesis,
    experiment: [
      project.steps["5"].independentVariable,
      project.steps["5"].dependentVariable,
    ]
      .filter(Boolean)
      .join(" / "),
    dataAnalysis: project.steps["6"].studentAnalysis,
  };
}

/** Что уже закрыто, а что впереди — чтобы AI знал, на каком месте пути ребёнок. */
function questProgress(project: Project, step: StepNumber): string {
  const done = STEP_NUMBERS.filter(
    (n) => project.steps[String(n) as keyof typeof project.steps].status === "completed",
  );
  const left = STEP_NUMBERS.filter((n) => !done.includes(n) && n !== step);
  const names = (list: StepNumber[]) =>
    list.map((n) => t.quest.steps[n]).join(", ");
  return [
    `step ${step} of ${STEP_NUMBERS.length}`,
    done.length ? `completed: ${names(done)}` : "nothing completed yet",
    left.length ? `still ahead: ${names(left)}` : "this is the last open step",
  ].join(" | ");
}

export function AiAssistantPanel({
  project,
  step,
  supportType,
}: {
  project: Project;
  step: StepNumber;
  supportType: SupportType;
}) {
  const { profile } = useAuth();
  const draft = useCurrentDraft();
  const [messages, setMessages] = useState<AssistMessage[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages, loading]);

  async function send(text: string) {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    const next: AssistMessage[] = [...messages, { role: "user", content: trimmed }];
    setMessages(next);
    setInput("");
    setLoading(true);
    setError("");

    try {
      const reply = await askAssistant({
        studentAge: profile?.age ?? null,
        grade: profile?.grade ?? null,
        studentName: profile?.name,
        supportType,
        currentStep: t.quest.steps[step],
        topic: project.title,
        previousAnswers: previousAnswers(project),
        progress: questProgress(project, step),
        currentDraft: draft,
        messages: next.slice(-10),
      });
      setMessages([...next, { role: "assistant", content: reply }]);
    } catch (err) {
      console.error("[assistant] failed:", err);
      setError(err instanceof Error ? err.message : t.errors.aiUnavailable);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="card flex h-full max-h-[calc(100vh-7rem)] flex-col p-4">
      <div className="flex items-center gap-3 border-b-2 border-brand-50 pb-3">
        <Robot size={60} pose="laptop" animated={false} />
        <div className="min-w-0">
          <p className="truncate font-extrabold">{t.assistant.title}</p>
          <p className="truncate text-xs text-[color:var(--color-muted)]">
            {t.quest.steps[step]}
          </p>
        </div>
      </div>

      <div ref={scrollRef} className="min-h-40 flex-1 space-y-3 overflow-y-auto py-4">
        <p className="animate-[var(--animate-pop)] rounded-3xl rounded-tl-md border-2 border-brand-100 bg-brand-50 px-4 py-3 text-sm font-semibold text-brand-800">
          {t.assistant.greeting(profile?.name ?? "")}
        </p>

        {messages.map((message, index) => (
          <p
            key={`${message.role}-${index}`}
            className={cx(
              "max-w-[92%] animate-[var(--animate-pop)] px-4 py-3 text-sm font-semibold",
              message.role === "user"
                ? "ml-auto rounded-3xl rounded-tr-md bg-gradient-to-b from-brand-500 to-brand-600 text-white"
                : "rounded-3xl rounded-tl-md border-2 border-slate-100 bg-slate-50 text-[color:var(--color-ink)]",
            )}
          >
            {message.content}
          </p>
        ))}

        {loading ? (
          <p className="flex items-center gap-2 rounded-2xl bg-slate-50 px-4 py-3 text-sm font-semibold text-[color:var(--color-muted)]">
            <Spinner className="text-brand-500" />
            {t.common.thinking}
          </p>
        ) : null}

        {error ? <Alert>{error}</Alert> : null}
      </div>

      <div className="flex flex-wrap gap-1.5 border-t-2 border-brand-50 pt-3">
        {QUICK_ACTIONS.map((key) => (
          <button
            key={key}
            type="button"
            disabled={loading}
            onClick={() => send(t.assistant.quickPrompts[key])}
            className="rounded-xl border-2 border-brand-100 bg-white px-3 py-1.5 text-xs font-extrabold text-brand-700 transition hover:border-brand-300 hover:bg-brand-50 active:translate-y-0.5 disabled:opacity-50"
          >
            {t.assistant.quick[key]}
          </button>
        ))}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          void send(input);
        }}
        className="mt-2.5 flex gap-2"
      >
        <Input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={t.assistant.placeholder}
          className="py-2.5 text-sm"
        />
        <Button type="submit" disabled={!input.trim() || loading} aria-label={t.assistant.send}>
          ➤
        </Button>
      </form>
    </div>
  );
}
