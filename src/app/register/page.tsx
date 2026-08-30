"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { AuthCard } from "@/components/layout/AuthCard";
import { Alert, Button, Field, Input, PasswordInput } from "@/components/ui";
import { useAuth } from "@/context/AuthContext";
import { authErrorMessage } from "@/lib/firebase/errors";
import { t } from "@/lib/i18n/kk";
import { cx } from "@/components/ui";
import type { UserRole } from "@/lib/types";

export default function RegisterPage() {
  const router = useRouter();
  const { register, configured } = useAuth();
  const [role, setRole] = useState<UserRole>("student");
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirm: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState("");
  const [loading, setLoading] = useState(false);

  function set(key: keyof typeof form, value: string) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function validate(): boolean {
    const next: Record<string, string> = {};
    if (!form.name.trim()) next.name = t.auth.errors.nameRequired;
    if (!form.email.trim()) next.email = t.auth.errors.emailRequired;
    else if (!/^\S+@\S+\.\S+$/.test(form.email)) next.email = t.auth.errors.emailInvalid;
    if (form.password.length < 6) next.password = t.auth.errors.passwordShort;
    if (form.password !== form.confirm) next.confirm = t.auth.errors.passwordMismatch;
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setFormError("");
    if (!validate()) return;
    setLoading(true);
    try {
      await register(form.name.trim(), form.email.trim(), form.password, role);
      router.push(role === "teacher" ? "/teacher" : "/onboarding");
    } catch (error) {
      setFormError(authErrorMessage(error));
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthCard
      title={t.auth.registerTitle}
      lead={t.auth.registerLead}
      footer={
        <>
          {t.auth.haveAccount}{" "}
          <Link href="/login" className="font-bold text-brand-600 hover:underline">
            {t.auth.loginButton}
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        {!configured ? <Alert>{t.auth.errors.notConfigured}</Alert> : null}
        {formError ? <Alert>{formError}</Alert> : null}

        <div>
          <span className="mb-2 block text-sm font-bold">{t.auth.roleQuestion}</span>
          <div className="grid grid-cols-2 gap-2">
            {(["student", "teacher"] as UserRole[]).map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => setRole(option)}
                aria-pressed={role === option}
                className={cx(
                  "chip justify-center",
                  role === option
                    ? "border-brand-500 bg-brand-50 text-brand-700"
                    : "border-slate-200 bg-white hover:border-brand-300",
                )}
              >
                {t.auth.roles[option]}
              </button>
            ))}
          </div>
        </div>

        <Field label={t.auth.name} error={errors.name}>
          <Input
            value={form.name}
            onChange={(e) => set("name", e.target.value)}
            placeholder={t.auth.namePlaceholder}
            autoComplete="name"
          />
        </Field>

        <Field label={t.auth.email} error={errors.email}>
          <Input
            type="email"
            value={form.email}
            onChange={(e) => set("email", e.target.value)}
            placeholder={t.auth.emailPlaceholder}
            autoComplete="email"
          />
        </Field>

        <Field label={t.auth.password} error={errors.password}>
          <PasswordInput
            value={form.password}
            onChange={(e) => set("password", e.target.value)}
            placeholder={t.auth.passwordPlaceholder}
            autoComplete="new-password"
          />
        </Field>

        <Field label={t.auth.passwordConfirm} error={errors.confirm}>
          <PasswordInput
            value={form.confirm}
            onChange={(e) => set("confirm", e.target.value)}
            autoComplete="new-password"
          />
        </Field>

        <Button type="submit" size="lg" loading={loading} className="w-full">
          {t.auth.registerButton}
        </Button>
      </form>
    </AuthCard>
  );
}
