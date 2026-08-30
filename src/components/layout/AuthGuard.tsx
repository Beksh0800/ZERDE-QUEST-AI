"use client";

import { useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { AppHeader } from "@/components/layout/AppHeader";
import { Alert, LoadingScreen } from "@/components/ui";
import { useAuth } from "@/context/AuthContext";
import { t } from "@/lib/i18n/kk";
import type { UserRole } from "@/lib/types";

interface Props {
  children: ReactNode;
  /** Пропустить редиректы на onboarding/diagnostic — для самих этих страниц. */
  allowIncomplete?: boolean;
  /** Убрать общую шапку — рабочее пространство рисует свою обвязку. */
  bare?: boolean;
  /** Кабинет тек осы рөлге арналған — сәйкессіздікте өз бетіне жібереді (мұғалім/оқушы). */
  requireRole?: UserRole;
  /** Екі рөлге де ортақ бет (мыс. Gallery) — рөл бойынша қайта бағыттамау. */
  anyRole?: boolean;
}

/**
 * Пускает дальше только авторизованных и доводит новичка
 * по маршруту onboarding → diagnostic → приложение (ТЗ §8).
 * Мұғалім аккаунты onboarding/diagnostic-ты аттап өтеді — оларға тек /teacher керек.
 */
export function AuthGuard({
  children,
  allowIncomplete = false,
  bare = false,
  requireRole,
  anyRole = false,
}: Props) {
  const router = useRouter();
  const { user, profile, loading, configured, dataError } = useAuth();
  const role: UserRole = profile?.role ?? "student";

  useEffect(() => {
    if (loading || !configured) return;
    if (!user) {
      router.replace("/login");
      return;
    }
    if (!profile) return;
    if (requireRole && role !== requireRole) {
      router.replace(role === "teacher" ? "/teacher" : "/dashboard");
      return;
    }
    if (!requireRole && !anyRole && role === "teacher") {
      router.replace("/teacher");
      return;
    }
    if (role === "teacher") return;
    if (allowIncomplete) return;
    if (!profile.onboardingDone) {
      router.replace("/onboarding");
      return;
    }
    if (!profile.diagnosticDone) {
      router.replace("/diagnostic");
    }
  }, [loading, configured, user, profile, role, requireRole, anyRole, allowIncomplete, router]);

  if (!configured) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16">
        <Alert>{t.auth.errors.notConfigured}</Alert>
      </div>
    );
  }

  if (loading || !user) return <LoadingScreen label={t.common.loading} />;

  if (dataError) {
    return (
      <>
        <AppHeader />
        <div className="mx-auto max-w-xl px-4 py-16">
          <Alert>
            {dataError === "forbidden"
              ? t.errors.databaseForbidden
              : t.errors.databaseUnavailable}
          </Alert>
        </div>
      </>
    );
  }

  return (
    <>
      {bare ? null : <AppHeader />}
      {children}
    </>
  );
}
