"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { AuthGuard } from "@/components/layout/AuthGuard";
import { PageShell, PageTitle } from "@/components/layout/PageShell";
import { BadgeGrid, XpBar } from "@/components/game/Achievements";
import { SkillBars } from "@/components/quest/SkillBars";
import {
  Button,
  Card,
  CardTitle,
  cx,
  IconPill,
  LoadingScreen,
} from "@/components/ui";
import { useAuth } from "@/context/AuthContext";
import { INTEREST_CATEGORIES } from "@/lib/constants";
import { updateUserProfile } from "@/lib/firebase/db";
import { EMPTY_GAMIFICATION } from "@/lib/gamification";
import { t } from "@/lib/i18n/kk";
import type { CategoryKey } from "@/lib/types";

function ProfileView() {
  const router = useRouter();
  const { user, profile, researchProfile, refresh, logout } = useAuth();
  const [editing, setEditing] = useState(false);
  const [interests, setInterests] = useState<CategoryKey[]>([]);
  const [saving, setSaving] = useState(false);

  if (!profile) return <LoadingScreen label={t.common.loading} />;

  const game = profile.gamification ?? EMPTY_GAMIFICATION;

  function startEditing() {
    setInterests(profile?.interests ?? []);
    setEditing(true);
  }

  async function saveInterests() {
    if (!user) return;
    setSaving(true);
    try {
      await updateUserProfile(user.uid, { interests });
      await refresh();
      setEditing(false);
    } catch (error) {
      console.error("[profile] save failed:", error);
    } finally {
      setSaving(false);
    }
  }

  async function handleLogout() {
    await logout();
    router.push("/");
  }

  const rows = [
    { label: t.profile.name, value: profile.name },
    { label: t.profile.email, value: profile.email },
    {
      label: t.profile.age,
      value: profile.age ? t.profile.ageValue(profile.age) : t.result.empty,
    },
    {
      label: t.profile.grade,
      value: profile.grade ? t.profile.gradeValue(profile.grade) : t.result.empty,
    },
  ];

  return (
    <PageShell width="narrow">
      <PageTitle emoji="👤" title={t.profile.title} />

      <div className="grid gap-5">
        <Card>
          <dl className="divide-y divide-slate-100">
            {rows.map((row) => (
              <div
                key={row.label}
                className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0"
              >
                <dt className="text-sm font-bold text-[color:var(--color-muted)]">
                  {row.label}
                </dt>
                <dd className="text-sm font-extrabold">{row.value}</dd>
              </div>
            ))}
          </dl>
        </Card>

        <Card>
          <CardTitle
            emoji="✨"
            title={t.profile.interests}
            action={
              editing ? null : (
                <Button variant="ghost" size="sm" onClick={startEditing}>
                  {t.common.edit}
                </Button>
              )
            }
          />

          <div className="flex flex-wrap gap-2">
            {INTEREST_CATEGORIES.map((category) => {
              const selected = editing
                ? interests.includes(category.key)
                : profile.interests.includes(category.key);
              if (!editing && !selected) return null;
              return (
                <button
                  key={category.key}
                  type="button"
                  disabled={!editing}
                  onClick={() =>
                    setInterests((prev) =>
                      prev.includes(category.key)
                        ? prev.filter((i) => i !== category.key)
                        : [...prev, category.key],
                    )
                  }
                  className={cx(
                    "chip",
                    selected
                      ? "border-brand-500 bg-brand-50 text-brand-700"
                      : "border-slate-200 bg-white hover:border-brand-300",
                    !editing && "cursor-default",
                  )}
                >
                  <span aria-hidden>{category.emoji}</span>
                  {t.categories[category.key]}
                </button>
              );
            })}
          </div>

          {editing ? (
            <div className="mt-4 flex gap-2">
              <Button size="sm" loading={saving} onClick={saveInterests}>
                {t.common.save}
              </Button>
              <Button
                size="sm"
                variant="secondary"
                onClick={() => setEditing(false)}
              >
                {t.common.cancel}
              </Button>
            </div>
          ) : null}
        </Card>

        <Card>
          <CardTitle emoji="🏅" title={t.game.xpTitle} />
          <XpBar game={game} />
          <div className="mt-5">
            <p className="mb-2.5 text-xs font-extrabold tracking-wider text-[color:var(--color-muted)] uppercase">
              {t.game.badgesTitle}
            </p>
            <BadgeGrid earned={game.badges} />
          </div>
        </Card>

        {researchProfile ? (
          <Card>
            <CardTitle emoji="📊" title={t.skills.title} />
            <SkillBars profile={researchProfile} compact />
          </Card>
        ) : null}

        <Card>
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <IconPill emoji="🚪" tone="bg-rose-50 text-rose-600" />
              <span className="font-bold">{t.profile.logout}</span>
            </div>
            <Button variant="danger" onClick={handleLogout}>
              {t.nav.logout}
            </Button>
          </div>
        </Card>
      </div>
    </PageShell>
  );
}

export default function ProfilePage() {
  return (
    <AuthGuard>
      <ProfileView />
    </AuthGuard>
  );
}
