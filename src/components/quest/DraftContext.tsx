"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

/** Черновик текущего шага: подпись поля (как её видит ребёнок) → введённый текст. */
export type StepDraft = Record<string, string>;

interface DraftValue {
  draft: StepDraft;
  publish: (next: StepDraft) => void;
}

const DraftContext = createContext<DraftValue>({ draft: {}, publish: () => {} });

/**
 * Держит то, что ребёнок печатает прямо сейчас, ещё до сохранения шага.
 * AI-помощник читает этот черновик, чтобы не просить написать уже написанное (ТЗ §30).
 */
export function DraftProvider({ children }: { children: ReactNode }) {
  const [draft, setDraft] = useState<StepDraft>({});

  const publish = useCallback((next: StepDraft) => {
    setDraft((current) => {
      const sameSize =
        Object.keys(current).length === Object.keys(next).length;
      if (sameSize && Object.entries(next).every(([k, v]) => current[k] === v)) {
        return current;
      }
      return next;
    });
  }, []);

  const value = useMemo(() => ({ draft, publish }), [draft, publish]);
  return <DraftContext.Provider value={value}>{children}</DraftContext.Provider>;
}

/** Вызывается из компонента шага: публикует текущее состояние формы. */
export function usePublishDraft(values: StepDraft) {
  const { publish } = useContext(DraftContext);
  const serialized = JSON.stringify(values);

  useEffect(() => {
    const parsed = JSON.parse(serialized) as StepDraft;
    const filled = Object.fromEntries(
      Object.entries(parsed).filter(([, v]) => v && v.trim()),
    );
    publish(filled);
  }, [serialized, publish]);
}

/** Читает черновик текущего шага (панель AI). */
export function useCurrentDraft(): StepDraft {
  return useContext(DraftContext).draft;
}
