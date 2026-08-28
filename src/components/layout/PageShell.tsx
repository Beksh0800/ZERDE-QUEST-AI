import type { ReactNode } from "react";
import { cx } from "@/components/ui";

export function PageShell({
  children,
  className,
  width = "wide",
}: {
  children: ReactNode;
  className?: string;
  width?: "wide" | "narrow" | "full";
}) {
  const widths = {
    wide: "max-w-7xl",
    narrow: "max-w-3xl",
    full: "max-w-[1600px]",
  };
  return (
    <main className={cx("mx-auto px-4 py-6 sm:px-6 sm:py-8", widths[width], className)}>
      {children}
    </main>
  );
}

export function PageTitle({
  emoji,
  title,
  lead,
  action,
}: {
  emoji?: string;
  title: string;
  lead?: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="flex items-center gap-2.5 text-2xl font-extrabold sm:text-3xl">
          {emoji ? <span aria-hidden>{emoji}</span> : null}
          {title}
        </h1>
        {lead ? (
          <p className="mt-1.5 max-w-2xl text-sm text-[color:var(--color-muted)]">
            {lead}
          </p>
        ) : null}
      </div>
      {action}
    </div>
  );
}
