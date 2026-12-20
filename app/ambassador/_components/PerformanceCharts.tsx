"use client";

import { useState } from "react";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { chartSeries, formatCompact, formatDate, formatMoney, formatNumber, type ChartPoint, type ChartRange } from "@/lib/ambassador";
import { cn } from "@/lib/utils";
import type { PortalData } from "@/services/dtos/ambassador";
import { focusRing, Panel } from "./ui";

// Checked for contrast and colour blindness on white.
const PURPLE = "#7955cb";
const GREEN = "#0f9f7a";

const RANGES: { value: ChartRange; label: string }[] = [
  { value: "4w", label: "4 weeks" },
  { value: "12w", label: "12 weeks" },
  { value: "all", label: "All time" },
];

type Row = { label: string; color?: string; value: (p: ChartPoint) => string };

const VIEW_ROWS: Row[] = [
  { label: "Total views", color: PURPLE, value: (p) => formatNumber(p.views) },
  { label: "Posts published", color: PURPLE, value: (p) => String(p.posts) },
];
const EARNING_ROWS: Row[] = [
  { label: "Earned", color: PURPLE, value: (p) => formatMoney(p.earned) },
  { label: "Paid", color: GREEN, value: (p) => formatMoney(p.paid) },
  { label: "Not paid yet", value: (p) => formatMoney(p.earned - p.paid) },
];

function ChartTooltip({ active, payload, rows }: { active?: boolean; payload?: readonly { payload?: ChartPoint }[]; rows: Row[] }) {
  const point = payload?.[0]?.payload;
  if (!active || !point) return null;
  return (
    <div className="rounded-lg border border-line bg-white px-3 py-2 text-[13px] text-ink shadow-md">
      <p className="mb-1 font-semibold">{formatDate(point.date)}</p>
      {rows.map((row) => (
        <p key={row.label} className="flex items-center gap-2">
          <span className="h-0.5 w-3 rounded-full" style={{ background: row.color }} aria-hidden />
          <span className="text-ink-muted">{row.label}</span>
          <span className="ml-auto pl-4 font-semibold tabular-nums">{row.value(point)}</span>
        </p>
      ))}
    </div>
  );
}

function DataTable({ series, rows, caption }: { series: ChartPoint[]; rows: Row[]; caption: string }) {
  return (
    <details className="mt-3 text-sm">
      <summary className={cn("w-fit cursor-pointer rounded font-semibold text-brand-deep", focusRing)}>View as table</summary>
      <div className="mt-2 max-h-56 overflow-auto" tabIndex={0} role="region" aria-label={caption}>
        <table className="w-full text-left tabular-nums">
          <caption className="sr-only">{caption}</caption>
          <thead className="sticky top-0 bg-white text-ink-muted">
            <tr>
              <th scope="col" className="py-1.5 pr-3 font-semibold">Date</th>
              {rows.map((r) => <th key={r.label} scope="col" className="py-1.5 pr-3 font-semibold">{r.label}</th>)}
            </tr>
          </thead>
          <tbody>
            {series.map((p) => (
              <tr key={p.date} className="border-t border-line">
                <td className="py-1.5 pr-3">{formatDate(p.date)}</td>
                {rows.map((r) => <td key={r.label} className="py-1.5 pr-3">{r.value(p)}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  );
}

const xAxis = {
  dataKey: "date",
  tickFormatter: (d: string) => formatDate(d, false),
  tick: { fontSize: 12, fill: "#5c5670" },
  tickLine: false,
  axisLine: { stroke: "#e2dbf7" },
  minTickGap: 32,
};
const yAxis = { tick: { fontSize: 12, fill: "#5c5670" }, tickLine: false, axisLine: false, width: 48 };
const grid = <CartesianGrid vertical={false} stroke="#efeaff" />;
const cursor = { stroke: "#5c5670", strokeWidth: 1 };
const margin = { top: 8, right: 8, bottom: 0, left: 0 };

export function PerformanceCharts({ campaigns, posts, payments }: PortalData) {
  const [range, setRange] = useState<ChartRange>("12w");
  const series = chartSeries(campaigns, posts, payments, range);
  const bucket = range === "4w" ? "day" : "week";

  return (
    <section aria-label="Performance">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-bold">Performance</h2>
        <div role="group" aria-label="Date range" className="flex rounded-lg border border-line bg-white p-1">
          {RANGES.map(({ value, label }) => (
            <button
              key={value}
              type="button"
              aria-pressed={range === value}
              onClick={() => setRange(value)}
              className={cn("h-8 rounded-md px-3 text-[13px] font-semibold", focusRing, range === value ? "bg-surface-raised text-brand-deep" : "text-ink-muted hover:text-ink")}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
      <div className="grid gap-5 xl:grid-cols-2">
        <Panel title="Views over time">
          <p className="mb-2 text-[13px] text-ink-muted">Total organic views, by the day each post went live</p>
          <ResponsiveContainer width="100%" height={180}>
            <AreaChart data={series} margin={margin} syncId="views">
              {grid}
              <XAxis {...xAxis} hide />
              <YAxis {...yAxis} tickFormatter={formatCompact} />
              <Tooltip cursor={cursor} content={({ active, payload }) => <ChartTooltip active={active} payload={payload} rows={VIEW_ROWS} />} />
              <Area dataKey="views" stroke={PURPLE} strokeWidth={2} fill={PURPLE} fillOpacity={0.1} isAnimationActive={false} activeDot={{ r: 4, stroke: "#fff", strokeWidth: 2 }} />
            </AreaChart>
          </ResponsiveContainer>
          <p className="mb-1 mt-3 text-[13px] text-ink-muted">Posts published each {bucket}</p>
          <ResponsiveContainer width="100%" height={84}>
            <BarChart data={series} margin={margin} syncId="views">
              <XAxis {...xAxis} />
              <YAxis {...yAxis} allowDecimals={false} tickCount={3} />
              <Tooltip cursor={{ fill: "#f3effd" }} content={() => null} />
              <Bar dataKey="posts" fill={PURPLE} radius={[4, 4, 0, 0]} maxBarSize={20} isAnimationActive={false} />
            </BarChart>
          </ResponsiveContainer>
          <DataTable series={series} rows={VIEW_ROWS} caption="Views over time" />
        </Panel>
        <Panel title="Earnings over time">
          <div className="mb-2 flex flex-wrap gap-x-4 gap-y-1 text-[13px] text-ink-muted">
            {EARNING_ROWS.slice(0, 2).map((row) => (
              <span key={row.label} className="inline-flex items-center gap-1.5">
                <span className="h-0.5 w-4 rounded-full" style={{ background: row.color }} aria-hidden />
                {row.label}
              </span>
            ))}
            <span>The gap between the lines is what you are still owed</span>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={series} margin={margin}>
              {grid}
              <XAxis {...xAxis} />
              <YAxis {...yAxis} tickFormatter={(cents: number) => `$${formatCompact(cents / 100)}`} />
              <Tooltip cursor={cursor} content={({ active, payload }) => <ChartTooltip active={active} payload={payload} rows={EARNING_ROWS} />} />
              <Line dataKey="earned" stroke={PURPLE} strokeWidth={2} dot={false} isAnimationActive={false} activeDot={{ r: 4, stroke: "#fff", strokeWidth: 2 }} />
              <Line dataKey="paid" type="stepAfter" stroke={GREEN} strokeWidth={2} dot={false} isAnimationActive={false} activeDot={{ r: 4, stroke: "#fff", strokeWidth: 2 }} />
            </LineChart>
          </ResponsiveContainer>
          <DataTable series={series} rows={EARNING_ROWS} caption="Earnings over time" />
        </Panel>
      </div>
    </section>
  );
}
