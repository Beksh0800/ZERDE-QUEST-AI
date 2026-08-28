"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { AuthCard } from "@/components/layout/AuthCard";
import { Alert, Button, Field, Input, PasswordInput } from "@/components/ui";
import { useAuth } from "@/context/AuthContext";
import { authErrorMessage } from "@/lib/firebase/errors";
import { t } from "@/lib/i18n/kk";

export default function LoginPage() {
  const router = useRouter();
  const { login, configured } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [formError, setFormError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setFormError("");
    if (!email.trim() || !password) {
      setFormError(t.auth.errors.emailRequired);
      return;
    }
    setLoading(true);
    try {
      await login(email.trim(), password);
      router.push("/dashboard");
    } catch (error) {
      setFormError(authErrorMessage(error));
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthCard
      title={t.auth.loginTitle}
      lead={t.auth.loginLead}
      footer={
        <>
          {t.auth.noAccount}{" "}
          <Link href="/register" className="font-bold text-brand-600 hover:underline">
            {t.auth.registerButton}
          </Link>
        </>
      }
    >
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

        <Field label={t.auth.password}>
          <PasswordInput
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
          />
        </Field>

        <div className="text-right">
          <Link
            href="/forgot-password"
            className="text-sm font-bold text-brand-600 hover:underline"
          >
            {t.auth.forgotLink}
          </Link>
        </div>

        <Button type="submit" size="lg" loading={loading} className="w-full">
          {t.auth.loginButton}
        </Button>
      </form>
    </AuthCard>
  );
}
