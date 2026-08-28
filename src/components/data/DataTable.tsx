"use client";

import { Button, Input } from "@/components/ui";
import { t } from "@/lib/i18n/kk";
import type { DataRow } from "@/lib/types";

function toNumber(value: string): number | null {
  if (!value.trim()) return null;
  const parsed = Number(value.replace(",", "."));
  return Number.isFinite(parsed) ? parsed : null;
}

export function DataTable({
  rows,
  seriesALabel,
  seriesBLabel,
  onChange,
}: {
  rows: DataRow[];
  seriesALabel: string;
  seriesBLabel: string;
  onChange: (rows: DataRow[]) => void;
}) {
  function update(id: string, patch: Partial<DataRow>) {
    onChange(rows.map((row) => (row.id === id ? { ...row, ...patch } : row)));
  }

  function addRow() {
    onChange([
      ...rows,
      {
        id: `${Date.now()}-${rows.length}`,
        label: String(rows.length + 1),
        seriesA: null,
        seriesB: null,
      },
    ]);
  }

  return (
    <div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-96 text-sm">
          <thead>
            <tr className="text-xs font-extrabold tracking-wider text-[color:var(--color-muted)] uppercase">
              <th className="px-2 pb-2 text-left">{t.step6.labelHeader}</th>
              <th className="px-2 pb-2 text-left">{seriesALabel}</th>
              <th className="px-2 pb-2 text-left">{seriesBLabel}</th>
              <th className="w-10 pb-2" />
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id}>
                <td className="px-1 py-1">
                  <Input
                    value={row.label}
                    onChange={(e) => update(row.id, { label: e.target.value })}
                    className="py-2 text-sm"
                  />
                </td>
                <td className="px-1 py-1">
                  <Input
                    inputMode="decimal"
                    value={row.seriesA ?? ""}
                    onChange={(e) =>
                      update(row.id, { seriesA: toNumber(e.target.value) })
                    }
                    className="py-2 text-sm"
                  />
                </td>
                <td className="px-1 py-1">
                  <Input
                    inputMode="decimal"
                    value={row.seriesB ?? ""}
                    onChange={(e) =>
                      update(row.id, { seriesB: toNumber(e.target.value) })
                    }
                    className="py-2 text-sm"
                  />
                </td>
                <td className="px-1 py-1 text-center">
                  <button
                    type="button"
                    aria-label={t.common.delete}
                    onClick={() => onChange(rows.filter((r) => r.id !== row.id))}
                    className="rounded-xl px-2.5 py-2 font-bold text-rose-500 transition hover:bg-rose-50"
                  >
                    ✕
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Button variant="secondary" size="sm" className="mt-3" onClick={addRow}>
        {t.step6.addRow}
      </Button>
    </div>
  );
}
