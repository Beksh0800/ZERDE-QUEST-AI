"use client";

import { useEffect, useState } from "react";

const COLORS = ["#5145e8", "#22c55e", "#f59e0b", "#ec4899", "#06b6d4", "#a855f7"];

/**
 * Праздничное конфетти. Само исчезает через 2.6 с и не перехватывает клики.
 * Уважает prefers-reduced-motion через глобальное правило в globals.css.
 */
export function Confetti({ pieces = 40 }: { pieces?: number }) {
  const [items, setItems] = useState<
    { left: number; delay: number; duration: number; color: string; size: number }[]
  >([]);

  // Генерируем только на клиенте: Math.random() ломает совпадение SSR-разметки.
  useEffect(() => {
    setItems(
      Array.from({ length: pieces }, () => ({
        left: Math.random() * 100,
        delay: Math.random() * 0.9,
        duration: 1.9 + Math.random() * 1.4,
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
        size: 7 + Math.random() * 8,
      })),
    );
  }, [pieces]);

  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 z-50 overflow-hidden no-print"
    >
      {items.map((item, index) => (
        <span
          key={index}
          className="absolute top-0 animate-[var(--animate-confetti)]"
          style={{
            left: `${item.left}%`,
            width: item.size,
            height: item.size * 0.55,
            background: item.color,
            borderRadius: 2,
            animationDelay: `${item.delay}s`,
            animationDuration: `${item.duration}s`,
          }}
        />
      ))}
    </div>
  );
}
