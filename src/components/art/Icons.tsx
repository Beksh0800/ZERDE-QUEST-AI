"use client";

import type { ReactNode } from "react";
import { cx } from "@/components/ui";

/**
 * Объёмные мультяшные иконки вместо плоских эмодзи.
 * Каждая — самостоятельный SVG с градиентом и бликом.
 */

const GRAD = {
  leaf: ["#4ade80", "#16a34a"],
  aqua: ["#67e8f9", "#0891b2"],
  sun: ["#fcd34d", "#f59e0b"],
  grape: ["#d8b4fe", "#9333ea"],
  berry: ["#f9a8d4", "#db2777"],
  brand: ["#a3aeff", "#5145e8"],
  sky: ["#93c5fd", "#2563eb"],
  earth: ["#fdba74", "#ea580c"],
} as const;

export type IconTone = keyof typeof GRAD;

function Shell({
  id,
  tone,
  children,
  size,
  className,
}: {
  id: string;
  tone: IconTone;
  children: ReactNode;
  size: number;
  className?: string;
}) {
  const [from, to] = GRAD[tone];
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden
      className={cx("shrink-0", className)}
    >
      <defs>
        <linearGradient id={`${id}-bg`} x1="8" y1="6" x2="56" y2="58">
          <stop stopColor={from} />
          <stop offset="1" stopColor={to} />
        </linearGradient>
      </defs>
      {/* «пухлая» подложка с бликом */}
      <rect x="2" y="4" width="60" height="58" rx="20" fill={to} opacity="0.35" />
      <rect x="2" y="2" width="60" height="58" rx="20" fill={`url(#${id}-bg)`} />
      <path
        d="M12 16c3-6 10-10 18-10"
        stroke="#fff"
        strokeWidth="4"
        strokeLinecap="round"
        opacity="0.55"
      />
      {children}
    </svg>
  );
}

const W = { stroke: "#fff", strokeWidth: 3.2, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };

/** Росток — тема «Табиғат», шаг «Тақырып». */
export function IconSprout({ size = 48, className }: { size?: number; className?: string }) {
  return (
    <Shell id="ic-sprout" tone="leaf" size={size} className={className}>
      <path d="M32 46V26" {...W} />
      <path d="M32 30c-8 0-12-4-12-11 7 0 12 4 12 11Z" fill="#fff" opacity="0.95" />
      <path d="M32 34c8 0 13-4 13-12-8 0-13 4-13 12Z" fill="#fff" opacity="0.8" />
      <path d="M22 48h20" {...W} />
    </Shell>
  );
}

/** Капля — «Су». */
export function IconDrop({ size = 48, className }: { size?: number; className?: string }) {
  return (
    <Shell id="ic-drop" tone="aqua" size={size} className={className}>
      <path
        d="M32 16c7 8 11 13 11 19a11 11 0 1 1-22 0c0-6 4-11 11-19Z"
        fill="#fff"
        opacity="0.95"
      />
      <circle cx="27" cy="37" r="3" fill="#0891b2" opacity="0.45" />
    </Shell>
  );
}

/** Колба — «Тәжірибе», «Ғылым». */
export function IconFlask({ size = 48, className }: { size?: number; className?: string }) {
  return (
    <Shell id="ic-flask" tone="grape" size={size} className={className}>
      <path d="M27 14v13L17 44a5 5 0 0 0 4 8h22a5 5 0 0 0 4-8L37 27V14" {...W} fill="none" />
      <path d="M24 34h16l6 10a4 4 0 0 1-3 6H21a4 4 0 0 1-3-6l6-10Z" fill="#fff" opacity="0.9" />
      <path d="M24 12h16" {...W} />
      <circle cx="29" cy="44" r="2.4" fill="#9333ea" opacity="0.5" />
      <circle cx="36" cy="41" r="1.8" fill="#9333ea" opacity="0.4" />
    </Shell>
  );
}

/** Лупа — «Проблема», наблюдение. */
export function IconMagnifier({ size = 48, className }: { size?: number; className?: string }) {
  return (
    <Shell id="ic-magnifier" tone="sky" size={size} className={className}>
      <circle cx="28" cy="28" r="12" fill="#fff" opacity="0.35" />
      <circle cx="28" cy="28" r="12" {...W} fill="none" />
      <path d="M37 37l10 10" {...W} />
    </Shell>
  );
}

/** Знак вопроса — «Зерттеу сұрағы». */
export function IconQuestion({ size = 48, className }: { size?: number; className?: string }) {
  return (
    <Shell id="ic-question" tone="berry" size={size} className={className}>
      <path
        d="M25 25a7 7 0 1 1 9.5 6.5c-1.8.8-2.5 2-2.5 4v1.5"
        {...W}
        fill="none"
      />
      <circle cx="32" cy="45" r="3" fill="#fff" />
    </Shell>
  );
}

/** Лампочка — «Гипотеза». */
export function IconBulb({ size = 48, className }: { size?: number; className?: string }) {
  return (
    <Shell id="ic-bulb" tone="sun" size={size} className={className}>
      <path
        d="M32 14a13 13 0 0 1 8 23.3V42H24v-4.7A13 13 0 0 1 32 14Z"
        fill="#fff"
        opacity="0.95"
      />
      <path d="M26 46h12M28 51h8" {...W} />
    </Shell>
  );
}

/** График — «Деректер». */
export function IconChart({ size = 48, className }: { size?: number; className?: string }) {
  return (
    <Shell id="ic-chart" tone="brand" size={size} className={className}>
      <path d="M18 46V24M32 46V16M46 46V30" {...W} />
      <path d="M14 52h36" {...W} />
    </Shell>
  );
}

/** Голова с мыслью — «Қорытынды». */
export function IconBrain({ size = 48, className }: { size?: number; className?: string }) {
  return (
    <Shell id="ic-brain" tone="grape" size={size} className={className}>
      <path
        d="M22 24a7 7 0 0 1 11-5 7 7 0 0 1 11 6c3 1 4 4 3 7-1 4-5 6-9 5v6h-8v-5c-5 0-9-4-9-9 0-2 .6-4 1-5Z"
        fill="#fff"
        opacity="0.95"
      />
      <path d="M32 30v10" stroke="#9333ea" strokeWidth="2.4" strokeLinecap="round" opacity="0.5" />
    </Shell>
  );
}

/** Лапка — «Жануарлар». */
export function IconPaw({ size = 48, className }: { size?: number; className?: string }) {
  return (
    <Shell id="ic-paw" tone="earth" size={size} className={className}>
      <ellipse cx="32" cy="42" rx="11" ry="9" fill="#fff" opacity="0.95" />
      <circle cx="20" cy="29" r="5" fill="#fff" opacity="0.9" />
      <circle cx="28" cy="23" r="5" fill="#fff" opacity="0.9" />
      <circle cx="37" cy="23" r="5" fill="#fff" opacity="0.9" />
      <circle cx="45" cy="29" r="5" fill="#fff" opacity="0.9" />
    </Shell>
  );
}

/** Переработка — «Экология». */
export function IconRecycle({ size = 48, className }: { size?: number; className?: string }) {
  return (
    <Shell id="ic-recycle" tone="leaf" size={size} className={className}>
      <path d="M32 16l7 12H25l7-12Z" fill="#fff" opacity="0.95" />
      <path d="M20 34l-4 10h14l-5-8" fill="#fff" opacity="0.8" />
      <path d="M44 34l4 10H36l5-8" fill="#fff" opacity="0.8" />
    </Shell>
  );
}

/** Солнце — «Энергия». */
export function IconSun({ size = 48, className }: { size?: number; className?: string }) {
  return (
    <Shell id="ic-sun" tone="sun" size={size} className={className}>
      <circle cx="32" cy="33" r="10" fill="#fff" opacity="0.95" />
      <path d="M32 15v4M32 47v4M14 33h4M46 33h4M20 21l3 3M41 42l3 3M44 21l-3 3M23 42l-3 3" {...W} />
    </Shell>
  );
}

/** Домик — «Күнделікті өмір». */
export function IconHome({ size = 48, className }: { size?: number; className?: string }) {
  return (
    <Shell id="ic-home" tone="berry" size={size} className={className}>
      <path d="M16 32L32 18l16 14v16a2 2 0 0 1-2 2H18a2 2 0 0 1-2-2V32Z" fill="#fff" opacity="0.95" />
      <rect x="28" y="38" width="8" height="12" rx="2" fill="#db2777" opacity="0.45" />
    </Shell>
  );
}

/** Микроскоп — заголовок «Ғылым» на лендинге. */
export function IconMicroscope({ size = 48, className }: { size?: number; className?: string }) {
  return (
    <Shell id="ic-micro" tone="brand" size={size} className={className}>
      <path d="M28 16l8 4-8 16-8-4 8-16Z" fill="#fff" opacity="0.95" />
      <path d="M24 36c-6 4-8 10-6 16h30" {...W} fill="none" />
      <path d="M20 52h28" {...W} />
    </Shell>
  );
}
