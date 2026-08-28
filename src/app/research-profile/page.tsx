"use client";

import { useEffect, useState } from "react";
import { AuthGuard } from "@/components/layout/AuthGuard";
import { PageShell, PageTitle } from "@/components/layout/PageShell";
import { Robot } from "@/components/art/Robot";
import { SkillBars } from "@/components/quest/SkillBars";
import { Card, LinkButton, LoadingScreen } from "@/components/ui";
import { useAuth } from "@/context/AuthContext";
import { getDiagnosticResult } from "@/lib/firebase/db";
import { t } from "@/lib/i18n/kk";

function ResearchProfileView() {
  const { user, researchProfile, loading } = useAuth();
  const [feedback, setFeedback] = useState("");

  useEffect(() => {
    if (!user) return;
    getDiagnosticResult(user.uid)
      .then((result) => setFeedback(result?.feedback ?? ""))
      .catch((error) => console.error("[research-profile] load failed:", error));
  }, [user]);

  if (loading) return <LoadingScreen label={t.common.loading} />;

  if (!researchProfile) {
    return (
      <PageShell width="narrow">
        <Card className="text-center">
          <p className="text-sm text-[color:var(--color-muted)]">
            {t.skills.noProfile}
          </p>
          <LinkButton href="/diagnostic" className="mt-4">
            {t.skills.goToMission}
          </LinkButton>
        </Card>
      </PageShell>
    );
  }

  return (
    <PageShell width="narrow">
      <PageTitle emoji="📊" title={t.skills.title} lead={t.skills.lead} />

      {feedback ? (
        <Card className="mb-5 animate-[var(--animate-pop)] bg-gradient-to-r from-brand-50 to-white">
          <div className="flex items-start gap-4">
            <Robot size={84} pose="cheer" />
            <div>
              <p className="text-xs font-extrabold tracking-wider text-brand-600 uppercase">
                {t.brand.ai}
              </p>
              <p className="mt-1 text-sm font-semibold">{feedback}</p>
            </div>
          </div>
        </Card>
      ) : null}

      <Card>
        <SkillBars profile={researchProfile} />
      </Card>

      <div className="mt-6 flex justify-center">
        <LinkButton href="/dashboard" size="lg">
          {t.skills.startResearch}
        </LinkButton>
      </div>
    </PageShell>
  );
}

export default function ResearchProfilePage() {
  return (
    <AuthGuard allowIncomplete>
      <ResearchProfileView />
    </AuthGuard>
  );
}
