"use client";

import { cx } from "@/components/ui";

/**
 * Векторная заглушка маскота — используется, пока нет PNG-поз в
 * public/illustrations/. Покачивается, моргает, антенна искрит.
 */
export function RobotSvg({
  size = 96,
  mood = "happy",
  animated = true,
  className,
}: {
  size?: number;
  mood?: "happy" | "thinking" | "cheer";
  animated?: boolean;
  className?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      role="img"
      aria-label="ZERDE AI"
      className={cx(animated && "animate-[var(--animate-float)]", className)}
    >
      <defs>
        <linearGradient id="rb-body" x1="24" y1="26" x2="96" y2="92">
          <stop stopColor="#ffffff" />
          <stop offset="0.55" stopColor="#eef0ff" />
          <stop offset="1" stopColor="#cdd3ff" />
        </linearGradient>
        <linearGradient id="rb-visor" x1="34" y1="40" x2="86" y2="70">
          <stop stopColor="#2a2560" />
          <stop offset="1" stopColor="#161238" />
        </linearGradient>
        <linearGradient id="rb-eye" x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#8ef2ff" />
          <stop offset="1" stopColor="#28c6f5" />
        </linearGradient>
        <radialGradient id="rb-cheek">
          <stop stopColor="#ff9ec4" />
          <stop offset="1" stopColor="#ff9ec4" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* тень под роботом */}
      <ellipse cx="60" cy="110" rx="30" ry="5.5" fill="#8f96d8" opacity="0.28" />

      {/* антенна */}
      <path d="M60 22V13" stroke="#8b93ff" strokeWidth="4" strokeLinecap="round" />
      <circle
        cx="60"
        cy="9"
        r="6"
        fill="#ffcf5a"
        className={animated ? "animate-[var(--animate-sparkle)]" : undefined}
        style={{ transformOrigin: "60px 9px" }}
      />

      {/* руки */}
      <rect x="8" y="52" width="13" height="26" rx="6.5" fill="#a3aeff" />
      <rect x="99" y="52" width="13" height="26" rx="6.5" fill="#a3aeff" />

      {/* корпус-голова */}
      <rect x="20" y="22" width="80" height="62" rx="26" fill="url(#rb-body)" />
      <rect
        x="20"
        y="22"
        width="80"
        height="62"
        rx="26"
        stroke="#c3c9ff"
        strokeWidth="2"
      />
      {/* блик */}
      <path
        d="M32 34c4-6 12-9 20-9"
        stroke="#ffffff"
        strokeWidth="5"
        strokeLinecap="round"
        opacity="0.9"
      />

      {/* визор */}
      <rect x="31" y="38" width="58" height="32" rx="16" fill="url(#rb-visor)" />

      {/* глаза */}
      <g
        className={animated ? "animate-[var(--animate-blink)]" : undefined}
        style={{ transformOrigin: "60px 54px" }}
      >
        {mood === "thinking" ? (
          <>
            <rect x="42" y="52" width="12" height="4.5" rx="2.25" fill="url(#rb-eye)" />
            <rect x="66" y="52" width="12" height="4.5" rx="2.25" fill="url(#rb-eye)" />
          </>
        ) : mood === "cheer" ? (
          <>
            <path d="M42 57c2-6 8-6 10 0" stroke="url(#rb-eye)" strokeWidth="4" strokeLinecap="round" fill="none" />
            <path d="M68 57c2-6 8-6 10 0" stroke="url(#rb-eye)" strokeWidth="4" strokeLinecap="round" fill="none" />
          </>
        ) : (
          <>
            <circle cx="48" cy="54" r="6" fill="url(#rb-eye)" />
            <circle cx="72" cy="54" r="6" fill="url(#rb-eye)" />
            <circle cx="50" cy="52" r="2" fill="#ffffff" />
            <circle cx="74" cy="52" r="2" fill="#ffffff" />
          </>
        )}
      </g>

      {/* щёчки */}
      <circle cx="34" cy="64" r="6" fill="url(#rb-cheek)" />
      <circle cx="86" cy="64" r="6" fill="url(#rb-cheek)" />

      {/* подставка */}
      <path d="M44 84h32l6 14H38l6-14Z" fill="#c6ccff" />
      <rect x="32" y="96" width="56" height="9" rx="4.5" fill="#a3aeff" />
    </svg>
  );
}
