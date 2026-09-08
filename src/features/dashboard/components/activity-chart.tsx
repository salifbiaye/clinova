"use client";

import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { useIsDark } from "@/lib/use-is-dark";

type DayActivity = { key: string; label: string; consultations: number; ordonnances: number; certificats: number };

const PALETTE = {
  light: {
    grid: "#DCD6C6",
    axis: "#5C6E62",
    tooltipBg: "#FFFFFF",
    tooltipBorder: "#DCD6C6",
    tooltipText: "#16241C",
    legendText: "#33473A",
    consultations: "#7C9A83",
    ordonnances: "#1E3B2E",
    certificats: "#B9843C",
    cursorFill: "rgba(22, 36, 28, 0.06)",
  },
  dark: {
    grid: "#383F4B",
    axis: "#9BA4AF",
    tooltipBg: "#262C36",
    tooltipBorder: "#383F4B",
    tooltipText: "#EEF1F4",
    legendText: "#CBD1D8",
    consultations: "#8FAD97",
    ordonnances: "#4C8A6C",
    certificats: "#DCAB6A",
    cursorFill: "rgba(238, 241, 244, 0.08)",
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

  return (
    <div className="rounded-2xl border border-line bg-card p-4 sm:p-5">
      <div className="mb-3 text-[13px] font-medium text-ink-700">Activité des 7 derniers jours</div>
      {hasActivity ? (
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={data} barGap={4} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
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
                borderRadius: 10,
                border: `1px solid ${colors.tooltipBorder}`,
                background: colors.tooltipBg,
                color: colors.tooltipText,
                fontSize: 13,
                fontFamily: "var(--font-body)",
              }}
              labelStyle={{ color: colors.tooltipText }}
            />
            <Legend
              wrapperStyle={{ fontSize: 12.5, paddingTop: 8, color: colors.legendText }}
              formatter={(value) => LEGEND_LABELS[value] ?? value}
            />
            <Bar dataKey="consultations" fill={colors.consultations} radius={[4, 4, 0, 0]} maxBarSize={28} />
            <Bar dataKey="ordonnances" fill={colors.ordonnances} radius={[4, 4, 0, 0]} maxBarSize={28} />
            <Bar dataKey="certificats" fill={colors.certificats} radius={[4, 4, 0, 0]} maxBarSize={28} />
          </BarChart>
        </ResponsiveContainer>
      ) : (
        <div className="flex h-[220px] items-center justify-center text-sm text-ink-400">
          Aucune activité cette semaine
        </div>
      )}
    </div>
  );
}
