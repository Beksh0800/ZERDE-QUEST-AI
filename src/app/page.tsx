"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { HeroScene } from "@/components/art/Scenes";
import { Illustration } from "@/components/art/Illustration";
import { STEP_ICON } from "@/components/art/registry";
import {
  IconBulb,
  IconChart,
  IconFlask,
  IconSprout,
} from "@/components/art/Icons";
import { Logo } from "@/components/layout/Logo";
import { Badge, Card, LinkButton } from "@/components/ui";
import { useAuth } from "@/context/AuthContext";
import { STEP_NUMBERS } from "@/lib/constants";
import { t } from "@/lib/i18n/kk";

const HOW_ICONS = [IconFlask, IconChart, IconSprout, IconBulb];

export default function LandingPage() {
  const router = useRouter();
  const { user, loading } = useAuth();

  useEffect(() => {
    if (!loading && user) router.replace("/dashboard");
  }, [loading, user, router]);

  return (
    <div className="min-h-screen">
      <header className="mx-auto flex max-w-7xl items-center justify-between px-4 py-5 sm:px-6">
        <Logo />
        <div className="flex items-center gap-2">
          <LinkButton href="/login" variant="secondary" size="sm">
            {t.landing.login}
          </LinkButton>
          <LinkButton href="/register" size="sm">
            {t.auth.registerButton}
          </LinkButton>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 pb-16 sm:px-6">
        {/* Hero */}
        <section className="card overflow-hidden p-6 sm:p-10">
          <div className="grid items-center gap-8 lg:grid-cols-[1.05fr_1fr]">
            <div className="animate-[var(--animate-pop)]">
              <Badge tone="bg-sun-soft text-amber-700">🔬 {t.brand.badge}</Badge>
              <h1 className="mt-4 bg-gradient-to-br from-brand-700 via-brand-600 to-brand-400 bg-clip-text text-5xl font-extrabold tracking-tight text-transparent sm:text-7xl">
                {t.landing.heroTitle}
              </h1>
              <p className="mt-4 text-xl font-extrabold text-[color:var(--color-ink)] sm:text-2xl">
                {t.brand.tagline}
              </p>
              <p className="mt-3 max-w-xl text-lg text-[color:var(--color-muted)]">
                {t.landing.heroLead}
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <LinkButton href="/register" size="lg">
                  ▶ {t.landing.start}
                </LinkButton>
                <LinkButton href="/login" variant="secondary" size="lg">
                  {t.landing.login}
                </LinkButton>
              </div>
            </div>

            <div className="relative flex justify-center">
              {/* У готового hero.png свой светлый фон — прячем его в скруглённую рамку. */}
              <div className="w-full overflow-hidden rounded-[2rem] border-2 border-white bg-gradient-to-br from-brand-50 to-cyan-50 shadow-[0_18px_40px_-24px_rgba(52,42,150,0.5)]">
                <Illustration
                  name="hero"
                  width={860}
                  height={457}
                  priority
                  className="w-full"
                  fallback={
                    <div className="flex justify-center p-4">
                      <HeroScene />
                    </div>
                  }
                />
              </div>
            </div>
          </div>
        </section>

        {/* Как это работает */}
        <section className="mt-10">
          <h2 className="mb-5 text-center text-2xl font-extrabold sm:text-3xl">
            {t.landing.howTitle}
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {t.landing.how.map((item, index) => {
              const Icon = HOW_ICONS[index];
              return (
                <Card key={item.title} className="card-pop text-center">
                  <div className="flex justify-center">
                    <Icon size={64} className="animate-[var(--animate-bounce-soft)]" />
                  </div>
                  <h3 className="mt-4 text-lg font-extrabold">{item.title}</h3>
                  <p className="mt-1.5 text-sm text-[color:var(--color-muted)]">
                    {item.text}
                  </p>
                </Card>
              );
            })}
          </div>
        </section>

        {/* 7 шагов */}
        <section className="mt-10">
          <Card>
            <h2 className="mb-6 text-center text-2xl font-extrabold">
              {t.landing.questTitle}
            </h2>
            <ol className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
              {STEP_NUMBERS.map((n) => {
                const Icon = STEP_ICON[n];
                return (
                  <li
                    key={n}
                    className="flex flex-col items-center gap-2 rounded-3xl border-2 border-brand-50 bg-white px-3 py-5 text-center transition hover:-translate-y-1 hover:border-brand-200"
                  >
                    <Icon size={52} />
                    <span className="mt-1 text-[11px] font-extrabold text-brand-500">
                      {t.quest.stepShort(n)}
                    </span>
                    <span className="text-sm font-extrabold">{t.quest.steps[n]}</span>
                  </li>
                );
              })}
            </ol>
          </Card>
        </section>

        {/* CTA */}
        <section className="mt-10">
          <div className="card relative flex flex-wrap items-center justify-between gap-6 overflow-hidden bg-gradient-to-br from-brand-600 via-brand-500 to-brand-400 p-8 text-white sm:p-10">
            <div className="pointer-events-none absolute -top-10 -right-10 h-48 w-48 rounded-full bg-white/10" />
            <div className="pointer-events-none absolute -bottom-16 left-24 h-56 w-56 rounded-full bg-white/10" />
            <div className="relative">
              <h2 className="text-3xl font-extrabold">{t.landing.ctaTitle}</h2>
              <p className="mt-2 text-lg text-white/90">{t.landing.ctaText}</p>
            </div>
            <Link
              href="/register"
              className="btn-3d relative rounded-2xl bg-white px-8 py-4 text-lg font-extrabold text-brand-700 transition hover:bg-brand-50 [--btn-shadow:#c6ccff]"
            >
              {t.landing.start}
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
}
