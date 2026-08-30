"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { Logo } from "@/components/layout/Logo";
import { cx } from "@/components/ui";
import { useAuth } from "@/context/AuthContext";
import { t } from "@/lib/i18n/kk";

const STUDENT_LINKS = [
  { href: "/dashboard", label: t.nav.home, emoji: "🔬" },
  { href: "/projects", label: t.nav.projects, emoji: "📁" },
  { href: "/gallery", label: t.nav.gallery, emoji: "🖼" },
  { href: "/research-profile", label: t.nav.skills, emoji: "📊" },
  { href: "/profile", label: t.nav.profile, emoji: "👤" },
];

const TEACHER_LINKS = [
  { href: "/teacher", label: t.nav.teacherHome, emoji: "🏫" },
  { href: "/gallery", label: t.nav.gallery, emoji: "🖼" },
];

export function AppHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const { profile, logout } = useAuth();
  const [open, setOpen] = useState(false);

  async function handleLogout() {
    await logout();
    router.push("/");
  }

  const isTeacher = profile?.role === "teacher";
  const LINKS = isTeacher ? TEACHER_LINKS : STUDENT_LINKS;
  const homeHref = isTeacher ? "/teacher" : "/dashboard";
  const initial = (profile?.name ?? "?").trim().charAt(0).toUpperCase();

  return (
    <header className="no-print sticky top-0 z-40 border-b border-white/70 bg-white/80 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Link href={homeHref} aria-label={t.brand.name}>
          <Logo compact />
        </Link>

        <nav className="hidden items-center gap-1 lg:flex">
          {LINKS.map((link) => {
            const active =
              pathname === link.href || pathname.startsWith(`${link.href}/`);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cx(
                  "flex items-center gap-2 rounded-2xl px-3.5 py-2 text-sm font-bold transition",
                  active
                    ? "bg-brand-50 text-brand-700"
                    : "text-[color:var(--color-muted)] hover:bg-slate-50 hover:text-[color:var(--color-ink)]",
                )}
              >
                <span aria-hidden>{link.emoji}</span>
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href={isTeacher ? "/teacher" : "/profile"}
            className="hidden items-center gap-2.5 rounded-2xl border border-slate-200 py-1.5 pr-3.5 pl-1.5 transition hover:border-brand-300 sm:flex"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-400 text-sm font-extrabold text-white">
              {initial}
            </span>
            <span className="text-sm font-bold">{profile?.name ?? "..."}</span>
          </Link>

          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-label={t.nav.menu}
            aria-expanded={open}
            className="rounded-2xl border border-slate-200 p-2.5 lg:hidden"
          >
            <span className="block h-0.5 w-5 bg-current" />
            <span className="mt-1 block h-0.5 w-5 bg-current" />
            <span className="mt-1 block h-0.5 w-5 bg-current" />
          </button>

          <button
            type="button"
            onClick={handleLogout}
            className="hidden rounded-2xl px-3.5 py-2 text-sm font-bold text-[color:var(--color-muted)] transition hover:bg-slate-50 lg:block"
          >
            {t.nav.logout}
          </button>
        </div>
      </div>

      {open ? (
        <nav className="border-t border-slate-100 bg-white px-4 py-3 lg:hidden">
          {LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setOpen(false)}
              className="flex items-center gap-2 rounded-2xl px-3 py-2.5 text-sm font-bold hover:bg-slate-50"
            >
              <span aria-hidden>{link.emoji}</span>
              {link.label}
            </Link>
          ))}
          <button
            type="button"
            onClick={handleLogout}
            className="mt-1 flex w-full items-center gap-2 rounded-2xl px-3 py-2.5 text-left text-sm font-bold text-rose-600 hover:bg-rose-50"
          >
            {t.nav.logout}
          </button>
        </nav>
      ) : null}
    </header>
  );
}
