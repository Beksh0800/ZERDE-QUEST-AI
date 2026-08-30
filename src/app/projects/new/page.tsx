"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { AuthGuard } from "@/components/layout/AuthGuard";
import { PageShell, PageTitle } from "@/components/layout/PageShell";
import { Robot } from "@/components/art/Robot";
import { CATEGORY_ICON } from "@/components/art/registry";
import { Alert, Button, Card, cx, Input, Spinner } from "@/components/ui";
import { useAuth } from "@/context/AuthContext";
import { generateTopics } from "@/lib/ai/client";
import { PROJECT_CATEGORIES } from "@/lib/constants";
import { createProject } from "@/lib/firebase/db";
import { t } from "@/lib/i18n/kk";
import type { CategoryKey, TopicSuggestion } from "@/lib/types";

function NewProject() {
  const router = useRouter();
  const { user, profile, researchProfile } = useAuth();

  const [category, setCategory] = useState<CategoryKey | null>(null);
  const [topics, setTopics] = useState<TopicSuggestion[]>([]);
  const [clarify, setClarify] = useState("");
  const [ownTopic, setOwnTopic] = useState("");
  const [showOwnTopic, setShowOwnTopic] = useState(false);
  const [loadingTopics, setLoadingTopics] = useState(false);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState("");

  async function fetchTopics(
    picked: CategoryKey,
    options: { more?: boolean; ownTopic?: string } = {},
  ) {
    setLoadingTopics(true);
    setError("");
    setClarify("");
    try {
      const result = await generateTopics({
        studentAge: profile?.age ?? null,
        grade: profile?.grade ?? null,
        interests: profile?.interests ?? [],
        category: t.categories[picked],
        researchProfile,
        ownTopic: options.ownTopic,
        exclude: options.more ? topics.map((topic) => topic.title) : [],
      });
      setTopics(result.topics);
      setClarify(result.clarifyingQuestion ?? "");
    } catch (err) {
      console.error("[new-project] topics failed:", err);
      setError(err instanceof Error ? err.message : t.errors.aiUnavailable);
    } finally {
      setLoadingTopics(false);
    }
  }

  function pickCategory(picked: CategoryKey) {
    setCategory(picked);
    setTopics([]);
    setShowOwnTopic(false);
    void fetchTopics(picked);
  }

  async function choose(topic: TopicSuggestion) {
    if (!user || !category) return;
    setCreating(true);
    setError("");
    try {
      const id = await createProject(user.uid, {
        title: topic.title,
        description: topic.description,
        category,
        authorName: profile?.name ?? "",
      });
      router.push(`/projects/${id}`);
    } catch (err) {
      console.error("[new-project] create failed:", err);
      setError(t.errors.saveFailed);
      setCreating(false);
    }
  }

  if (creating) {
    return (
      <PageShell width="narrow">
        <Card className="flex flex-col items-center gap-4 py-12 text-center">
          <Spinner className="h-8 w-8 text-brand-500" />
          <p className="font-bold">{t.newProject.creating}</p>
        </Card>
      </PageShell>
    );
  }

  return (
    <PageShell width="narrow">
      <PageTitle emoji="🔍" title={t.newProject.title} lead={t.newProject.lead} />

      {error ? (
        <div className="mb-5">
          <Alert>{error}</Alert>
        </div>
      ) : null}

      {/* Категории */}
      <Card>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {PROJECT_CATEGORIES.map((item) => {
            const Icon = CATEGORY_ICON[item.key];
            const active = category === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => pickCategory(item.key)}
                aria-pressed={active}
                className={cx(
                  "flex flex-col items-center gap-2.5 rounded-3xl border-2 px-3 py-5 transition active:translate-y-0.5",
                  active
                    ? "-translate-y-1 border-brand-400 bg-brand-50 shadow-[0_10px_24px_-14px_rgba(81,69,232,0.8)]"
                    : "border-slate-100 bg-white hover:-translate-y-1 hover:border-brand-200",
                )}
              >
                <Icon size={56} className={active ? "scale-110" : undefined} />
                <span className="text-sm font-extrabold">
                  {t.categories[item.key]}
                </span>
              </button>
            );
          })}
        </div>
      </Card>

      {/* Уточняющий вопрос AI по слишком широкой теме */}
      {clarify ? (
        <Card className="mt-5 bg-gradient-to-r from-brand-50 to-white">
          <div className="flex items-start gap-4">
            <Robot size={80} pose="think" />
            <div>
              <p className="text-xs font-extrabold tracking-wider text-brand-600 uppercase">
                {t.newProject.clarifyTitle}
              </p>
              <p className="mt-1 text-sm font-semibold">{clarify}</p>
            </div>
          </div>
        </Card>
      ) : null}

      {/* Темы */}
      {category ? (
        <section className="mt-5">
          {loadingTopics ? (
            <Card className="flex flex-col items-center gap-4 py-10 text-center">
              <Robot size={110} pose="think" />
              <Spinner className="h-6 w-6 text-brand-500" />
              <p className="text-sm font-bold">{t.newProject.generating}</p>
            </Card>
          ) : topics.length > 0 ? (
            <>
              <h2 className="mb-3 text-lg font-extrabold">
                {t.newProject.topicsTitle}
              </h2>
              <ul className="grid gap-3">
                {topics.map((topic) => (
                  <li key={topic.title}>
                    <Card className="card-pop flex items-start gap-4">
                      <span
                        aria-hidden
                        className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-b from-brand-100 to-brand-200 text-3xl"
                      >
                        {topic.emoji || "🔬"}
                      </span>
                      <div className="min-w-0 flex-1">
                        <h3 className="text-[0.95rem] font-extrabold">{topic.title}</h3>
                        <p className="mt-1 text-sm text-[color:var(--color-muted)]">
                          {topic.description}
                        </p>
                      </div>
                      <Button size="sm" onClick={() => choose(topic)}>
                        {t.newProject.choose}
                      </Button>
                    </Card>
                  </li>
                ))}
              </ul>

              <div className="mt-4 flex flex-wrap gap-2">
                <Button
                  variant="secondary"
                  onClick={() => fetchTopics(category, { more: true })}
                >
                  🔄 {t.newProject.more}
                </Button>
                <Button
                  variant="ghost"
                  onClick={() => setShowOwnTopic((v) => !v)}
                >
                  ✏️ {t.newProject.ownTopic}
                </Button>
              </div>
            </>
          ) : null}

          {showOwnTopic ? (
            <Card className="mt-4">
              <label
                htmlFor="own-topic"
                className="mb-1.5 block text-sm font-bold"
              >
                {t.newProject.ownTopicLabel}
              </label>
              <div className="flex flex-wrap gap-2">
                <Input
                  id="own-topic"
                  value={ownTopic}
                  onChange={(e) => setOwnTopic(e.target.value)}
                  placeholder={t.newProject.ownTopicPlaceholder}
                  className="min-w-56 flex-1"
                />
                <Button
                  onClick={() =>
                    fetchTopics(category, { ownTopic: ownTopic.trim() })
                  }
                  disabled={!ownTopic.trim()}
                >
                  {t.newProject.ownTopicSubmit}
                </Button>
              </div>
            </Card>
          ) : null}
        </section>
      ) : null}
    </PageShell>
  );
}

export default function NewProjectPage() {
  return (
    <AuthGuard>
      <NewProject />
    </AuthGuard>
  );
}
