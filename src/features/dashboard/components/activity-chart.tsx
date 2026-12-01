"use client";

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { useIsDark } from "@/lib/use-is-dark";

type DayActivity = { key: string; label: string; consultations: number; ordonnances: number; certificats: number };

const PALETTE = {
  light: {
    grid: "#E6E3F2",
    axis: "#66638A",
    tooltipBg: "#FFFFFF",
    tooltipBorder: "#E6E3F2",
    tooltipText: "#1D1A3A",
    legendText: "#3A3660",
    consultations: "#6A38DC",
    ordonnances: "#3B82E8",
    certificats: "#E08A2E",
    cursorFill: "rgba(106, 56, 220, 0.06)",
  },
  dark: {
    grid: "#2D2945",
    axis: "#A09DC4",
    tooltipBg: "#1A1728",
    tooltipBorder: "#2D2945",
    tooltipText: "#EEEDF8",
    legendText: "#CFCCE8",
    consultations: "#8F6BF3",
    ordonnances: "#6FA3F0",
    certificats: "#E0A94F",
    cursorFill: "rgba(238, 237, 248, 0.08)",
  },
};

const LEGEND_LABELS: Record<string, string> = {
  consultations: "Consultations",
  ordonnances: "Ordonnances",
  certificats: "Certificats",
};

export function ActivityChart({ data }: { data: DayActivity[] }) {
  const isDark = useIsDark();
  const colors = isDark ? PALETTE.dark : PALETTE.light;
  const hasActivity = data.some((d) => d.consultations > 0 || d.ordonnances > 0 || d.certificats > 0);

  const totals = {
    consultations: data.reduce((sum, d) => sum + d.consultations, 0),
    ordonnances: data.reduce((sum, d) => sum + d.ordonnances, 0),
    certificats: data.reduce((sum, d) => sum + d.certificats, 0),
  };

  return (
    <div className="border border-line bg-card p-5 sm:p-6">
      <div className="mb-5 flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
        <div>
          <div className="text-[15px] font-semibold text-ink-900">Activité des 7 derniers jours</div>
          <div className="mt-0.5 text-xs text-ink-600">Consultations, ordonnances et certificats par jour</div>
        </div>
        <div className="flex gap-5">
          {(Object.keys(totals) as (keyof typeof totals)[]).map((key) => (
            <div key={key}>
              <div className="flex items-center gap-1.5 text-[11px] text-ink-600">
                <span className="h-2.5 w-2.5" style={{ background: colors[key] }} />
                {LEGEND_LABELS[key]}
              </div>
              <div className="mt-0.5 text-xl font-semibold tracking-tight text-ink-900">{totals[key]}</div>
            </div>
          ))}
        </div>
      </div>
      {hasActivity ? (
        <ResponsiveContainer width="100%" height={260}>
          <BarChart data={data} barGap={3} barCategoryGap="28%" margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke={colors.grid} vertical={false} />
            <XAxis
              dataKey="label"
              tick={{ fontSize: 12, fill: colors.axis }}
              axisLine={{ stroke: colors.grid }}
              tickLine={false}
            />
            <YAxis
              allowDecimals={false}
              tick={{ fontSize: 12, fill: colors.axis }}
              axisLine={false}
              tickLine={false}
              width={28}
            />
            <Tooltip
              cursor={{ fill: colors.cursorFill }}
              contentStyle={{
                borderRadius: 0,
                border: `1px solid ${colors.tooltipBorder}`,
                background: colors.tooltipBg,
                color: colors.tooltipText,
                fontSize: 13,
                fontFamily: "var(--font-body)",
              }}
              labelStyle={{ color: colors.tooltipText, fontWeight: 600 }}
              formatter={(value, name) => [value, LEGEND_LABELS[String(name)] ?? name]}
            />
            <Bar dataKey="consultations" fill={colors.consultations} radius={0} maxBarSize={22} />
            <Bar dataKey="ordonnances" fill={colors.ordonnances} radius={0} maxBarSize={22} />
            <Bar dataKey="certificats" fill={colors.certificats} radius={0} maxBarSize={22} />
          </BarChart>
        </ResponsiveContainer>
      ) : (
        <div className="flex h-[260px] items-center justify-center text-sm text-ink-400">
          Aucune activité cette semaine
        </div>
      )}
    </div>
  );
}
