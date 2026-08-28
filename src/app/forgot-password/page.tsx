"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { AuthCard } from "@/components/layout/AuthCard";
import { Alert, Button, Field, Input } from "@/components/ui";
import { useAuth } from "@/context/AuthContext";
import { authErrorMessage } from "@/lib/firebase/errors";
import { t } from "@/lib/i18n/kk";

export default function ForgotPasswordPage() {
  const { resetPassword, configured } = useAuth();
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [formError, setFormError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setFormError("");
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      setFormError(t.auth.errors.emailInvalid);
      return;
    }
    setLoading(true);
    try {
      await resetPassword(email.trim());
      setSent(true);
    } catch (error) {
      setFormError(authErrorMessage(error));
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthCard
      title={t.auth.forgotTitle}
      lead={t.auth.forgotLead}
      footer={
        <Link href="/login" className="font-bold text-brand-600 hover:underline">
          {t.auth.backToLogin}
        </Link>
      }
    >
      {sent ? (
        <Alert tone="success">{t.auth.resetSent}</Alert>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          {!configured ? <Alert>{t.auth.errors.notConfigured}</Alert> : null}
          {formError ? <Alert>{formError}</Alert> : null}

          <Field label={t.auth.email}>
            <Input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={t.auth.emailPlaceholder}
              autoComplete="email"
            />
          </Field>

          <Button type="submit" size="lg" loading={loading} className="w-full">
            {t.auth.resetButton}
          </Button>
        </form>
      )}
    </AuthCard>
  );
}
