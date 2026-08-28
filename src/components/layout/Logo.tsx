import { t } from "@/lib/i18n/kk";

/** Логотип-атом из макета: орбиты вокруг ядра. */
export function AtomMark({ size = 40 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden
      className="shrink-0"
    >
      <rect width="48" height="48" rx="14" fill="url(#zerde-mark)" />
      <g
        stroke="white"
        strokeWidth="1.8"
        opacity="0.95"
        transform="translate(24 24)"
      >
        <ellipse rx="13" ry="6" />
        <ellipse rx="13" ry="6" transform="rotate(60)" />
        <ellipse rx="13" ry="6" transform="rotate(120)" />
      </g>
      <circle cx="24" cy="24" r="3.4" fill="white" />
      <defs>
        <linearGradient id="zerde-mark" x1="0" y1="0" x2="48" y2="48">
          <stop stopColor="#4F5BD5" />
          <stop offset="1" stopColor="#6C7BF0" />
        </linearGradient>
      </defs>
    </svg>
  );
}

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <span className="flex items-center gap-2.5">
      <AtomMark size={compact ? 34 : 40} />
      <span className="leading-tight">
        <span className="block text-base font-extrabold tracking-tight">
          {t.brand.short}
        </span>
        <span className="block text-[11px] font-bold tracking-[0.18em] text-brand-600">
          QUEST AI
        </span>
      </span>
    </span>
  );
}
