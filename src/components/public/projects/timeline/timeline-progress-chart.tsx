"use client";

import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatDateId } from "@/lib/helpers/format-date";
import type { ProjectTimelineMilestone } from "@/types/project.types";

interface TimelineProgressChartProps {
  milestones: ProjectTimelineMilestone[];
}

interface ChartPoint {
  dateLabel: string;
  milestoneTitle: string;
  actual: number | null;
  target: number | null;
}

function CustomTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: Array<{ payload: ChartPoint }>;
}) {
  if (!active || !payload || payload.length === 0) return null;
  const point = payload[0]?.payload;
  if (!point) return null;

  const delta =
    point.actual !== null && point.target !== null ? point.actual - point.target : null;

  return (
    <div className="max-w-[240px] rounded-xl border border-border bg-card p-3 shadow-md">
      <p className="text-[11px] font-medium text-muted-foreground">{point.dateLabel}</p>
      <p className="mt-0.5 line-clamp-2 text-xs font-bold text-foreground">
        {point.milestoneTitle}
      </p>
      <div className="mt-2 space-y-1 border-t border-border/70 pt-2 text-xs tabular-nums">
        {point.actual !== null && (
          <div className="flex items-center justify-between gap-4">
            <span className="text-muted-foreground">Progres Aktual</span>
            <span className="font-mono font-bold text-foreground">{point.actual}%</span>
          </div>
        )}
        {point.target !== null && (
          <div className="flex items-center justify-between gap-4">
            <span className="text-muted-foreground">Target Jadwal</span>
            <span className="font-mono font-semibold text-editorial-gray">{point.target}%</span>
          </div>
        )}
        {delta !== null && (
          <div className="flex items-center justify-between gap-4">
            <span className="text-muted-foreground">Selisih</span>
            <span
              className={
                delta <= -15
                  ? "font-mono font-bold text-primary"
                  : delta >= 0
                    ? "font-mono font-bold text-emerald-700"
                    : "font-mono font-semibold text-foreground"
              }
            >
              {delta > 0 ? `+${delta}%` : `${delta}%`}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

export function TimelineProgressChart({ milestones }: TimelineProgressChartProps) {
  const chartData: ChartPoint[] = milestones
    .filter((item) => item.actualProgress !== null || item.targetProgress !== null)
    .map((item) => ({
      dateLabel: formatDateId(item.isoDate),
      milestoneTitle: item.title,
      actual: item.actualProgress,
      target: item.targetProgress,
    }));

  const actualRecordCount = chartData.filter((point) => point.actual !== null).length;
  if (actualRecordCount < 2) {
    return null;
  }

  return (
    <div className="rounded-2xl border border-border bg-card p-4 md:p-5">
      <div className="mb-4 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
        <div>
          <h3 className="font-heading text-sm font-bold text-foreground">
            Kurva Progres Aktual vs Target Jadwal
          </h3>
          <p className="text-xs text-muted-foreground">
            Perbandingan capaian fisik terhadap rencana jadwal pada setiap tanggal pelaporan.
          </p>
        </div>

        <div className="flex items-center gap-4 text-xs">
          <span className="inline-flex items-center gap-1.5 font-medium text-foreground">
            <span className="h-2 w-4 rounded-full bg-foreground" aria-hidden="true" />
            Aktual
          </span>
          <span className="inline-flex items-center gap-1.5 font-medium text-muted-foreground">
            <span
              className="h-0.5 w-4 border-t-2 border-dashed border-editorial-gray"
              aria-hidden="true"
            />
            Target
          </span>
        </div>
      </div>

      <div className="h-52 w-full sm:h-60">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={chartData} margin={{ top: 8, right: 12, left: -18, bottom: 0 }}>
            <defs>
              <linearGradient id="sorotActualFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#0d0d0f" stopOpacity={0.14} />
                <stop offset="95%" stopColor="#0d0d0f" stopOpacity={0.01} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="4 4" stroke="#e4e4e7" vertical={false} />
            <XAxis
              dataKey="dateLabel"
              tick={{ fontSize: 11, fill: "#3f3f46" }}
              tickLine={false}
              axisLine={{ stroke: "#e4e4e7" }}
            />
            <YAxis
              domain={[0, 100]}
              ticks={[0, 25, 50, 75, 100]}
              tickFormatter={(value) => `${value}%`}
              tick={{ fontSize: 11, fill: "#3f3f46" }}
              tickLine={false}
              axisLine={false}
            />
            <Tooltip content={<CustomTooltip />} />
            <Line
              type="monotone"
              dataKey="target"
              stroke="#52525b"
              strokeWidth={2}
              strokeDasharray="5 5"
              dot={{ r: 3, fill: "#52525b", strokeWidth: 0 }}
              connectNulls
            />
            <Area
              type="monotone"
              dataKey="actual"
              stroke="#0d0d0f"
              strokeWidth={2.5}
              fill="url(#sorotActualFill)"
              dot={{ r: 4, fill: "#0d0d0f", stroke: "#ffffff", strokeWidth: 2 }}
              activeDot={{ r: 5, fill: "#e62e2d", stroke: "#ffffff", strokeWidth: 2 }}
              connectNulls={false}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
