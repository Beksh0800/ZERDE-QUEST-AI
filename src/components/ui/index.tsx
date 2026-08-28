"use client";

import Link from "next/link";
import { useState } from "react";
import type {
  ButtonHTMLAttributes,
  InputHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from "react";
import { t } from "@/lib/i18n/kk";

export function cx(...parts: (string | false | null | undefined)[]): string {
  return parts.filter(Boolean).join(" ");
}

/* -------------------------------- Card -------------------------------- */

export function Card({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return <div className={cx("card p-5 sm:p-6", className)}>{children}</div>;
}

export function CardTitle({
  emoji,
  title,
  action,
}: {
  emoji?: string;
  title: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-4 flex items-center justify-between gap-3">
      <h2 className="flex items-center gap-2 text-lg font-extrabold">
        {emoji ? <span aria-hidden>{emoji}</span> : null}
        {title}
      </h2>
      {action}
    </div>
  );
}

/** Иконка в цветной «пилюле» — базовый элемент карточек в макете. */
export function IconPill({
  emoji,
  tone = "bg-brand-50 text-brand-600",
  size = "md",
}: {
  emoji: string;
  tone?: string;
  size?: "sm" | "md" | "lg";
}) {
  const sizes = {
    sm: "h-9 w-9 text-lg",
    md: "h-11 w-11 text-xl",
    lg: "h-14 w-14 text-2xl",
  };
  return (
    <span
      aria-hidden
      className={cx(
        "inline-flex shrink-0 items-center justify-center rounded-2xl",
        sizes[size],
        tone,
      )}
    >
      {emoji}
    </span>
  );
}

/* ------------------------------- Button ------------------------------- */

type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";

const BUTTON_STYLES: Record<ButtonVariant, string> = {
  primary:
    "btn-3d [--btn-shadow:#3a2fbd] bg-gradient-to-b from-brand-500 to-brand-600 text-white hover:from-brand-400 hover:to-brand-500",
  secondary:
    "btn-3d [--btn-shadow:#c6ccff] border-2 border-brand-100 bg-white text-brand-700 hover:border-brand-300",
  ghost: "rounded-2xl font-extrabold text-brand-700 hover:bg-brand-50",
  danger:
    "btn-3d [--btn-shadow:#f3b4c4] border-2 border-rose-100 bg-white text-rose-600 hover:bg-rose-50",
};

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: "sm" | "md" | "lg";
  loading?: boolean;
}

export function Button({
  variant = "primary",
  size = "md",
  loading = false,
  className,
  children,
  disabled,
  ...rest
}: ButtonProps) {
  const sizes = {
    sm: "px-4 py-2.5 text-sm",
    md: "px-6 py-3 text-[0.95rem]",
    lg: "px-8 py-4 text-lg",
  };
  return (
    <button
      {...rest}
      disabled={disabled || loading}
      className={cx(
        "inline-flex items-center justify-center gap-2 rounded-2xl font-extrabold transition disabled:cursor-not-allowed disabled:opacity-45",
        BUTTON_STYLES[variant],
        sizes[size],
        className,
      )}
    >
      {loading ? <Spinner /> : null}
      {children}
    </button>
  );
}

export function LinkButton({
  href,
  variant = "primary",
  size = "md",
  className,
  children,
}: {
  href: string;
  variant?: ButtonVariant;
  size?: "sm" | "md" | "lg";
  className?: string;
  children: ReactNode;
}) {
  const sizes = {
    sm: "px-4 py-2.5 text-sm",
    md: "px-6 py-3 text-[0.95rem]",
    lg: "px-8 py-4 text-lg",
  };
  return (
    <Link
      href={href}
      className={cx(
        "inline-flex items-center justify-center gap-2 rounded-2xl font-extrabold transition",
        BUTTON_STYLES[variant],
        sizes[size],
        className,
      )}
    >
      {children}
    </Link>
  );
}

export function Spinner({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cx(
        "inline-block h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent",
        className,
      )}
    />
  );
}

/* -------------------------------- Inputs ------------------------------- */

export function Field({
  label,
  hint,
  error,
  children,
}: {
  label?: string;
  hint?: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <label className="block">
      {label ? (
        <span className="mb-1.5 block text-sm font-bold text-[color:var(--color-ink)]">
          {label}
        </span>
      ) : null}
      {children}
      {hint && !error ? (
        <span className="mt-1.5 block text-xs text-[color:var(--color-muted)]">
          {hint}
        </span>
      ) : null}
      {error ? (
        <span className="mt-1.5 block text-xs font-semibold text-rose-600">
          {error}
        </span>
      ) : null}
    </label>
  );
}

export function Input({
  className,
  ...rest
}: InputHTMLAttributes<HTMLInputElement>) {
  // suppressHydrationWarning: менеджеры паролей дописывают в поле свои атрибуты
  // до гидрации, и React ругается на несовпадение разметки.
  return (
    <input {...rest} suppressHydrationWarning className={cx("field", className)} />
  );
}

function EyeIcon({ open }: { open: boolean }) {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7Z" />
      <circle cx="12" cy="12" r="3" />
      {open ? <path d="m3 3 18 18" /> : null}
    </svg>
  );
}

/** Поле пароля с переключателем «показать / скрыть». */
export function PasswordInput({
  className,
  ...rest
}: Omit<InputHTMLAttributes<HTMLInputElement>, "type">) {
  const [visible, setVisible] = useState(false);
  return (
    <div className="relative">
      <input
        {...rest}
        suppressHydrationWarning
        type={visible ? "text" : "password"}
        className={cx("field pr-12", className)}
      />
      <button
        type="button"
        onClick={() => setVisible((v) => !v)}
        aria-label={visible ? t.auth.hidePassword : t.auth.showPassword}
        aria-pressed={visible}
        title={visible ? t.auth.hidePassword : t.auth.showPassword}
        className="absolute top-1/2 right-2 -translate-y-1/2 rounded-xl p-2 text-slate-400 transition hover:bg-slate-50 hover:text-brand-600"
      >
        <EyeIcon open={visible} />
      </button>
    </div>
  );
}

export function Textarea({
  className,
  ...rest
}: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea {...rest} className={cx("field min-h-32 resize-y", className)} />
  );
}

export function Select({
  className,
  children,
  ...rest
}: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select {...rest} className={cx("field", className)}>
      {children}
    </select>
  );
}

/* ------------------------------- Feedback ------------------------------ */

export function Alert({
  tone = "error",
  children,
}: {
  tone?: "error" | "info" | "success";
  children: ReactNode;
}) {
  const tones = {
    error: "border-rose-200 bg-rose-50 text-rose-700",
    info: "border-brand-200 bg-brand-50 text-brand-700",
    success: "border-emerald-200 bg-emerald-50 text-emerald-700",
  };
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={cx("rounded-2xl border px-4 py-3 text-sm font-semibold", tones[tone])}
    >
      {children}
    </div>
  );
}

export function ProgressBar({
  percent,
  tone = "bg-gradient-to-r from-brand-500 to-brand-400",
  className,
}: {
  percent: number;
  tone?: string;
  className?: string;
}) {
  const value = Math.max(0, Math.min(100, Math.round(percent)));
  return (
    <div
      role="progressbar"
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={100}
      className={cx(
        "h-4 w-full overflow-hidden rounded-full border-2 border-white bg-slate-100 shadow-inner",
        className,
      )}
    >
      <div
        className={cx(
          "relative h-full rounded-full transition-[width] duration-700 ease-out after:absolute after:inset-x-1 after:top-0.5 after:h-1 after:rounded-full after:bg-white/40",
          tone,
        )}
        style={{ width: `${value}%` }}
      />
    </div>
  );
}

export function Badge({
  children,
  tone = "bg-brand-50 text-brand-700",
}: {
  children: ReactNode;
  tone?: string;
}) {
  return (
    <span
      className={cx(
        "inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold",
        tone,
      )}
    >
      {children}
    </span>
  );
}

export function LoadingScreen({ label }: { label: string }) {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 text-[color:var(--color-muted)]">
      <Spinner className="h-8 w-8 text-brand-500" />
      <p className="text-sm font-semibold">{label}</p>
    </div>
  );
}
