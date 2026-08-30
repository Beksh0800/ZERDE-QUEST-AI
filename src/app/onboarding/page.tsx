"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { AuthGuard } from "@/components/layout/AuthGuard";
import { Logo } from "@/components/layout/Logo";
import { Alert, Button, cx, Field, Input } from "@/components/ui";
import { useAuth } from "@/context/AuthContext";
import { CLASS_LETTERS, GRADES, INTEREST_CATEGORIES } from "@/lib/constants";
import { saveOnboarding } from "@/lib/firebase/db";
import { t } from "@/lib/i18n/kk";
import type { CategoryKey } from "@/lib/types";

function OnboardingForm() {
  const router = useRouter();
  const { user, profile, refresh } = useAuth();
  const [name, setName] = useState("");
  const [age, setAge] = useState("");
  const [grade, setGrade] = useState<number | null>(null);
  const [letter, setLetter] = useState<string | null>(null);
  const [interests, setInterests] = useState<CategoryKey[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (profile?.name) setName((prev) => prev || profile.name);
  }, [profile?.name]);

  function toggleInterest(key: CategoryKey) {
    setInterests((prev) =>
      prev.includes(key) ? prev.filter((i) => i !== key) : [...prev, key],
    );
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setFormError("");
    const next: Record<string, string> = {};
    const ageNumber = Number(age);
    if (!name.trim()) next.name = t.onboarding.errors.name;
    if (!age || Number.isNaN(ageNumber) || ageNumber < 6 || ageNumber > 14) {
      next.age = t.onboarding.errors.age;
    }
    if (!grade) next.grade = t.onboarding.errors.grade;
    if (interests.length === 0) next.interests = t.onboarding.errors.interests;
    setErrors(next);
    if (Object.keys(next).length > 0 || !user) return;

    setLoading(true);
    try {
      await saveOnboarding(user.uid, {
        name: name.trim(),
        age: ageNumber,
        grade: grade as number,
        classroom: letter ? `${grade}${letter}` : `${grade}`,
        interests,
      });
      await refresh();
      router.push("/diagnostic");
    } catch (error) {
      console.error("[onboarding] save failed:", error);
      setFormError(t.errors.saveFailed);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto max-w-2xl px-4 py-8 sm:py-12">
      <div className="mb-6 flex justify-center">
        <Logo />
      </div>

      <div className="card p-6 sm:p-8">
        <h1 className="text-2xl font-extrabold">👋 {t.onboarding.title}</h1>
        <p className="mt-1.5 text-sm text-[color:var(--color-muted)]">
          {t.onboarding.lead}
        </p>

        <form onSubmit={handleSubmit} className="mt-7 space-y-5" noValidate>
          {formError ? <Alert>{formError}</Alert> : null}

          <Field label={t.onboarding.nameQuestion} error={errors.name}>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t.auth.namePlaceholder}
            />
          </Field>

          <Field label={t.onboarding.ageQuestion} error={errors.age}>
            <Input
              type="number"
              min={6}
              max={14}
              value={age}
              onChange={(e) => setAge(e.target.value)}
              placeholder="9"
            />
          </Field>

          <div>
            <span className="mb-2 block text-sm font-bold">
              {t.onboarding.gradeQuestion}
            </span>
            <div className="flex flex-wrap gap-2">
              {GRADES.map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setGrade(g)}
                  aria-pressed={grade === g}
                  className={cx(
                    "chip",
                    grade === g
                      ? "border-brand-500 bg-brand-50 text-brand-700"
                      : "border-slate-200 bg-white hover:border-brand-300",
                  )}
                >
                  {t.onboarding.grade(g)}
                </button>
              ))}
            </div>
            {errors.grade ? (
              <span className="mt-1.5 block text-xs font-semibold text-rose-600">
                {errors.grade}
              </span>
            ) : null}
          </div>

          <div>
            <span className="mb-2 block text-sm font-bold">
              {t.onboarding.letterQuestion}
            </span>
            <div className="flex flex-wrap gap-2">
              {CLASS_LETTERS.map((l) => (
                <button
                  key={l}
                  type="button"
                  onClick={() => setLetter((prev) => (prev === l ? null : l))}
                  aria-pressed={letter === l}
                  className={cx(
                    "chip",
                    letter === l
                      ? "border-brand-500 bg-brand-50 text-brand-700"
                      : "border-slate-200 bg-white hover:border-brand-300",
                  )}
                >
                  {l}
                </button>
              ))}
            </div>
          </div>

          <div>
            <span className="block text-sm font-bold">
              {t.onboarding.interestsQuestion}
            </span>
            <span className="mb-2 block text-xs text-[color:var(--color-muted)]">
              {t.onboarding.interestsHint}
            </span>
            <div className="flex flex-wrap gap-2">
              {INTEREST_CATEGORIES.map((category) => {
                const active = interests.includes(category.key);
                return (
                  <button
                    key={category.key}
                    type="button"
                    onClick={() => toggleInterest(category.key)}
                    aria-pressed={active}
                    className={cx(
                      "chip",
                      active
                        ? "border-brand-500 bg-brand-50 text-brand-700"
                        : "border-slate-200 bg-white hover:border-brand-300",
                    )}
                  >
                    <span aria-hidden>{category.emoji}</span>
                    {t.categories[category.key]}
                  </button>
                );
              })}
            </div>
            {errors.interests ? (
              <span className="mt-1.5 block text-xs font-semibold text-rose-600">
                {errors.interests}
              </span>
            ) : null}
          </div>

          <Button type="submit" size="lg" loading={loading} className="w-full">
            {t.onboarding.submit}
          </Button>
        </form>
      </div>
    </main>
  );
}

export default function OnboardingPage() {
  return (
    <AuthGuard allowIncomplete bare>
      <OnboardingForm />
    </AuthGuard>
  );
}
