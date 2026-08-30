import Image from "next/image";
import { t } from "@/lib/i18n/kk";

/** Логотип-маскот — favicon-мен бірдей ZERDE роботының басы. */
export function AtomMark({ size = 40 }: { size?: number }) {
  return (
    <Image
      src="/logo-mark.png"
      alt=""
      width={size}
      height={size}
      className="shrink-0"
      priority
    />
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
