"use client";

import { useState } from "react";
import { RobotSvg } from "@/components/art/RobotSvg";
import { cx } from "@/components/ui";

/**
 * Позы маскота ZERDE AI. Каждой соответствует файл
 * public/illustrations/robot-<поза>.png с прозрачным фоном.
 */
export type RobotPose =
  | "wave"
  | "thumbsup"
  | "search"
  | "tablet"
  | "laptop"
  | "think"
  | "idea"
  | "cheer"
  | "peek"
  | "read"
  | "fly";

/** Настроение из старого API — оставлено, чтобы не переписывать все вызовы. */
type Mood = "happy" | "thinking" | "cheer";

const MOOD_POSE: Record<Mood, RobotPose> = {
  happy: "wave",
  thinking: "think",
  cheer: "cheer",
};

/**
 * Маскот. Сначала пробует PNG-иллюстрацию нужной позы;
 * если файла нет — рисует векторную заглушку.
 */
export function Robot({
  size = 96,
  pose,
  mood = "happy",
  animated = true,
  className,
}: {
  size?: number;
  pose?: RobotPose;
  mood?: Mood;
  animated?: boolean;
  className?: string;
}) {
  const [missing, setMissing] = useState(false);
  const actual = pose ?? MOOD_POSE[mood];

  if (missing) {
    return (
      <RobotSvg size={size} mood={mood} animated={animated} className={className} />
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={`/illustrations/robot-${actual}.png`}
      alt=""
      width={size}
      height={size}
      loading="lazy"
      onError={() => setMissing(true)}
      className={cx(
        "shrink-0 object-contain",
        animated && "animate-[var(--animate-float)]",
        className,
      )}
      style={{ width: size, height: size }}
    />
  );
}
