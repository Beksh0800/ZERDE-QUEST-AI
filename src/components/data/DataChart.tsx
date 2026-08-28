"use client";

import { useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { t } from "@/lib/i18n/kk";
import type { ChartType, DataRow } from "@/lib/types";

const COLOR_A = "#22c55e";
const COLOR_B = "#4f5bd5";

interface Point {
  name: string;
  [key: string]: string | number | null;
}

/**
 * Карточка с полными данными по одной точке графика — открывается прямо
 * поверх графика по клику/тапу, чтобы не листать вверх-вниз к таблице
 * (актуально и на мобильных, и на десктопе).
 */
function PointDetail({
  point,
  seriesALabel,
  seriesBLabel,
  onClose,
}: {
  point: Point;
  seriesALabel: string;
  seriesBLabel: string;
  onClose: () => void;
}) {
  const a = point[seriesALabel];
  const b = point[seriesBLabel];
  const diff =
    typeof a === "number" && typeof b === "number"
      ? Math.round((a - b) * 100) / 100
      : null;

  return (
    <div className="absolute inset-2 z-10 flex flex-col rounded-2xl border-2 border-brand-100 bg-white/98 p-4 shadow-lg backdrop-blur-sm animate-[var(--animate-pop)]">
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-extrabold text-[color:var(--color-muted)]">
          {t.step6.labelHeader}{" "}
          <span className="text-base text-[color:var(--color-ink)]">
            {point.name}
          </span>
        </p>
        <button
          type="button"
          aria-label={t.common.close}
          onClick={onClose}
          className="rounded-xl px-2 py-1 text-sm font-bold text-[color:var(--color-muted)] transition hover:bg-slate-100"
        >
          ✕
        </button>
      </div>

      <div className="mt-3 flex flex-1 flex-col justify-center gap-2.5">
        <div className="flex items-center justify-between rounded-xl bg-emerald-50 px-3.5 py-2.5">
          <span className="flex items-center gap-2 text-sm font-bold text-emerald-800">
            <span
              aria-hidden
              className="inline-block h-2.5 w-2.5 rounded-full"
              style={{ background: COLOR_A }}
            />
            {seriesALabel}
          </span>
          <span className="text-lg font-extrabold text-emerald-700">
            {a ?? "—"}
          </span>
        </div>

        <div className="flex items-center justify-between rounded-xl bg-indigo-50 px-3.5 py-2.5">
          <span className="flex items-center gap-2 text-sm font-bold text-indigo-800">
            <span
              aria-hidden
              className="inline-block h-2.5 w-2.5 rounded-full"
              style={{ background: COLOR_B }}
            />
            {seriesBLabel}
          </span>
          <span className="text-lg font-extrabold text-indigo-700">
            {b ?? "—"}
          </span>
        </div>

        {diff !== null ? (
          <div className="flex items-center justify-between px-3.5 pt-1 text-xs font-bold text-[color:var(--color-muted)]">
            <span>{t.step6.diffLabel}</span>
            <span>{diff > 0 ? `+${diff}` : diff}</span>
          </div>
        ) : null}
      </div>
    </div>
  );
}

export function DataChart({
  rows,
  chartType,
  seriesALabel,
  seriesBLabel,
}: {
  rows: DataRow[];
  chartType: ChartType;
  seriesALabel: string;
  seriesBLabel: string;
}) {
  const [selected, setSelected] = useState<Point | null>(null);

  const usable = rows.filter(
    (row) => row.label.trim() && (row.seriesA !== null || row.seriesB !== null),
  );

  if (usable.length === 0) {
    return (
      <div className="flex h-64 items-center justify-center rounded-2xl border border-dashed border-slate-200 text-sm text-[color:var(--color-muted)]">
        {t.step6.noData}
      </div>
    );
  }

  const data: Point[] = usable.map((row) => ({
    name: row.label,
    [seriesALabel]: row.seriesA,
    [seriesBLabel]: row.seriesB,
  }));

  function openPoint(point: Point | undefined) {
    if (point) setSelected(point);
  }

  const axes = (
    <>
      <CartesianGrid strokeDasharray="4 4" stroke="#e6e9f5" vertical={false} />
      <XAxis dataKey="name" stroke="#6b7392" fontSize={12} tickLine={false} />
      <YAxis stroke="#6b7392" fontSize={12} tickLine={false} axisLine={false} />
      <Tooltip
        contentStyle={{
          borderRadius: 16,
          border: "1px solid #e6e9f5",
          fontSize: 13,
          fontWeight: 700,
        }}
      />
      <Legend wrapperStyle={{ fontSize: 12, fontWeight: 700 }} />
    </>
  );

  return (
    <div>
      <div className="relative h-72 w-full">
        <ResponsiveContainer width="100%" height="100%">
          {chartType === "bar" ? (
            <BarChart
              data={data}
              margin={{ top: 10, right: 10, left: -18, bottom: 0 }}
              onClick={(state) =>
                openPoint(state?.activePayload?.[0]?.payload as Point)
              }
            >
              {axes}
              <Bar
                dataKey={seriesALabel}
                fill={COLOR_A}
                radius={[6, 6, 0, 0]}
                className="cursor-pointer"
              />
              <Bar
                dataKey={seriesBLabel}
                fill={COLOR_B}
                radius={[6, 6, 0, 0]}
                className="cursor-pointer"
              />
            </BarChart>
          ) : (
            <LineChart
              data={data}
              margin={{ top: 10, right: 10, left: -18, bottom: 0 }}
              onClick={(state) =>
                openPoint(state?.activePayload?.[0]?.payload as Point)
              }
            >
              {axes}
              <Line
                type="monotone"
                dataKey={seriesALabel}
                stroke={COLOR_A}
                strokeWidth={3}
                dot={{ r: 4, className: "cursor-pointer" }}
                activeDot={{ r: 6, className: "cursor-pointer" }}
                connectNulls
              />
              <Line
                type="monotone"
                dataKey={seriesBLabel}
                stroke={COLOR_B}
                strokeWidth={3}
                dot={{ r: 4, className: "cursor-pointer" }}
                activeDot={{ r: 6, className: "cursor-pointer" }}
                connectNulls
              />
            </LineChart>
          )}
        </ResponsiveContainer>

        {selected ? (
          <PointDetail
            point={selected}
            seriesALabel={seriesALabel}
            seriesBLabel={seriesBLabel}
            onClose={() => setSelected(null)}
          />
        ) : null}
      </div>

      <p className="mt-2 text-center text-xs font-semibold text-[color:var(--color-muted)]">
        👆 {t.step6.tapHint}
      </p>
    </div>
  );
}
