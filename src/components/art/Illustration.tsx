"use client";

import { useState, type ReactNode } from "react";
import { cx } from "@/components/ui";

/** Файлы, которые заказчик может положить в public/illustrations/. */
export type IllustrationName =
  | "hero"
  | "robot"
  | "robot-cheer"
  | "mission"
  | "empty-projects"
  | "finish";

/**
 * Показывает готовый PNG из public/illustrations/, если он есть,
 * иначе — векторную заглушку. Подмена происходит без правок вёрстки:
 * достаточно положить файл с нужным именем.
 */
export function Illustration({
  name,
  fallback,
  width,
  height,
  className,
  priority = false,
}: {
  name: IllustrationName;
  fallback: ReactNode;
  width: number;
  height: number;
  className?: string;
  priority?: boolean;
}) {
  const [missing, setMissing] = useState(false);

  if (missing) return <>{fallback}</>;

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={`/illustrations/${name}.png`}
      alt=""
      width={width}
      height={height}
      loading={priority ? "eager" : "lazy"}
      onError={() => setMissing(true)}
      className={cx("h-auto max-w-full object-contain", className)}
    />
  );
}
