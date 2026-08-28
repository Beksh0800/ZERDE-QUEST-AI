"use client";

import { Robot } from "@/components/art/Robot";

/** Векторная сцена лендинга: юный исследователь, робот и лабораторный стол. */
export function HeroScene() {
  return (
    <svg viewBox="0 0 420 320" fill="none" role="img" aria-label="ZERDE QUEST AI" className="w-full max-w-md">
      <defs>
        <linearGradient id="hs-table" x1="40" y1="250" x2="380" y2="290">
          <stop stopColor="#c6ccff" />
          <stop offset="1" stopColor="#a3aeff" />
        </linearGradient>
        <linearGradient id="hs-liquid" x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#67e8f9" />
          <stop offset="1" stopColor="#0891b2" />
        </linearGradient>
        <linearGradient id="hs-hood" x1="120" y1="120" x2="200" y2="240">
          <stop stopColor="#6b6ef5" />
          <stop offset="1" stopColor="#5145e8" />
        </linearGradient>
      </defs>

      {/* пузыри фона */}
      <circle cx="60" cy="60" r="26" fill="#e0e4ff" />
      <circle cx="370" cy="80" r="18" fill="#cffafe" />
      <circle cx="330" cy="36" r="10" fill="#fce7f3" />

      {/* ребёнок-исследователь */}
      <g>
        <ellipse cx="165" cy="288" rx="52" ry="8" fill="#8f96d8" opacity="0.25" />
        <path d="M126 250c0-30 17-48 39-48s39 18 39 48v34h-78v-34Z" fill="url(#hs-hood)" />
        <circle cx="165" cy="168" r="38" fill="#ffd9b8" />
        <path d="M129 160c2-24 16-36 36-36s34 12 36 36c-10-8-22-12-36-12s-26 4-36 12Z" fill="#3f3a52" />
        <circle cx="152" cy="172" r="4.5" fill="#3f3a52" />
        <circle cx="180" cy="172" r="4.5" fill="#3f3a52" />
        <path d="M156 188c5 6 13 6 18 0" stroke="#3f3a52" strokeWidth="3.5" strokeLinecap="round" fill="none" />
        <circle cx="140" cy="183" r="6" fill="#ffb3c9" opacity="0.7" />
        <circle cx="192" cy="183" r="6" fill="#ffb3c9" opacity="0.7" />
        {/* лупа в руке */}
        <g className="animate-[var(--animate-wiggle)]" style={{ transformOrigin: "244px 214px" }}>
          <path d="M216 250l22-26" stroke="#f59e0b" strokeWidth="9" strokeLinecap="round" />
          <circle cx="252" cy="206" r="26" fill="#cffafe" opacity="0.65" />
          <circle cx="252" cy="206" r="26" stroke="#f59e0b" strokeWidth="8" fill="none" />
        </g>
      </g>

      {/* лабораторный стол */}
      <rect x="40" y="284" width="340" height="16" rx="8" fill="url(#hs-table)" />

      {/* растение */}
      <g>
        <path d="M78 284v-34" stroke="#16a34a" strokeWidth="6" strokeLinecap="round" />
        <path d="M78 258c-16 0-24-8-24-22 14 0 24 8 24 22Z" fill="#4ade80" />
        <path d="M78 264c16 0 26-8 26-24-16 0-26 8-26 24Z" fill="#22c55e" />
        <path d="M62 284h32l-4 22a4 4 0 0 1-4 4H70a4 4 0 0 1-4-4l-4-22Z" fill="#fb923c" />
      </g>

      {/* колба */}
      <g>
        <path d="M310 226v-22h18v22l16 30a10 10 0 0 1-9 15h-32a10 10 0 0 1-9-15l16-30Z" fill="#eef0ff" stroke="#a3aeff" strokeWidth="4" />
        <path d="M300 254h38l10 20a8 8 0 0 1-7 12h-44a8 8 0 0 1-7-12l10-20Z" fill="url(#hs-liquid)" />
        <circle cx="316" cy="272" r="4" fill="#fff" opacity="0.7" />
        <circle cx="330" cy="266" r="3" fill="#fff" opacity="0.55" />
        <path d="M306 202h26" stroke="#a3aeff" strokeWidth="6" strokeLinecap="round" />
      </g>

      {/* робот */}
      <g transform="translate(196 112) scale(0.82)">
        <Robot size={120} pose="wave" />
      </g>
    </svg>
  );
}

/** Сцена стартовой миссии: два растения — на свету и в тени. */
export function MissionScene() {
  return (
    <svg viewBox="0 0 360 190" fill="none" role="img" aria-label="" className="w-full max-w-sm">
      <defs>
        <radialGradient id="ms-sun" cx="0.5" cy="0.5">
          <stop stopColor="#fde68a" />
          <stop offset="1" stopColor="#fde68a" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="80" cy="34" r="46" fill="url(#ms-sun)" />
      <circle cx="80" cy="34" r="17" fill="#fcd34d" />

      {/* растение на свету — высокое */}
      <path d="M92 158v-62" stroke="#16a34a" strokeWidth="7" strokeLinecap="round" />
      <path d="M92 112c-19 0-28-10-28-26 17 0 28 10 28 26Z" fill="#4ade80" />
      <path d="M92 122c19 0 30-10 30-28-18 0-30 10-30 28Z" fill="#22c55e" />
      <path d="M74 158h36l-5 26a5 5 0 0 1-5 4H84a5 5 0 0 1-5-4l-5-26Z" fill="#fb923c" />

      {/* растение в тени — низкое */}
      <rect x="220" y="10" width="110" height="120" rx="14" fill="#c7d2fe" opacity="0.4" />
      <path d="M270 158v-32" stroke="#15803d" strokeWidth="7" strokeLinecap="round" />
      <path d="M270 136c-14 0-21-7-21-19 13 0 21 7 21 19Z" fill="#4d9c62" />
      <path d="M252 158h36l-5 26a5 5 0 0 1-5 4h-16a5 5 0 0 1-5-4l-5-26Z" fill="#c2703b" />

      <rect x="30" y="186" width="300" height="4" rx="2" fill="#a3aeff" />
    </svg>
  );
}

/** Пустой список проектов — робот выглядывает снизу. */
export function EmptyProjectsScene() {
  return (
    <div className="flex justify-center">
      <Robot size={150} pose="peek" />
    </div>
  );
}

/** Финальный экран — робот радуется, вокруг звёзды. */
export function FinishScene() {
  return (
    <div className="relative mx-auto flex w-full max-w-64 justify-center py-2">
      {[
        ["6%", "18%", "1.6rem", "0s"],
        ["88%", "12%", "1.2rem", "0.4s"],
        ["2%", "70%", "1rem", "0.8s"],
        ["92%", "64%", "1.4rem", "0.2s"],
      ].map(([left, top, size, delay], i) => (
        <span
          key={i}
          aria-hidden
          className="absolute animate-[var(--animate-sparkle)] text-amber-300"
          style={{ left, top, fontSize: size, animationDelay: delay }}
        >
          ★
        </span>
      ))}
      <Robot size={170} pose="cheer" />
    </div>
  );
}
