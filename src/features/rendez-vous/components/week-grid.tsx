"use client";

import Link from "next/link";
import { cn } from "@/lib/cn";
import { GRID_START_HOUR, GRID_END_HOUR, HOUR_HEIGHT, GRID_HEIGHT } from "./grid-constants";
import { AppointmentBlock } from "./appointment-block";
import { weekDates, todayStr } from "../date-utils";
import type { RdvItem } from "../types";

const HOURS = Array.from({ length: GRID_END_HOUR - GRID_START_HOUR }, (_, i) => GRID_START_HOUR + i);

export function WeekGrid({
  weekStart,
  items,
  onSelect,
}: {
  weekStart: string;
  items: RdvItem[];
  onSelect: (rdv: RdvItem) => void;
}) {
  const days = weekDates(weekStart);
  const today = todayStr();
  const byDay = new Map<string, RdvItem[]>();
  for (const d of days) byDay.set(d, []);
  for (const rdv of items) {
    const key = rdv.date.toISOString().slice(0, 10);
    byDay.get(key)?.push(rdv);
  }

  return (
    <div className="overflow-x-auto rounded-2xl border border-line bg-card pt-3">
      <div className="flex min-w-[720px]">
        <div className="w-14 shrink-0 border-r border-line">
          <div className="h-10 border-b border-line" />
          {HOURS.map((h) => (
            <div key={h} style={{ height: HOUR_HEIGHT }} className="relative">
              <span className="absolute top-0 right-2 text-[11px] text-ink-400">{h}:00</span>
            </div>
          ))}
        </div>
        {days.map((dateStr) => {
          const isToday = dateStr === today;
          const label = new Date(`${dateStr}T00:00:00`).toLocaleDateString("fr-FR", {
            weekday: "short",
            day: "numeric",
          });
          return (
            <div key={dateStr} className="flex-1 border-r border-line last:border-r-0">
              <Link
                href={`/agenda?date=${dateStr}&view=day`}
                className={cn(
                  "flex h-10 items-center justify-center border-b border-line text-[12px] font-medium capitalize transition-colors duration-150",
                  isToday ? "bg-pine-light/10 text-pine-light" : "text-ink-600 hover:bg-paper-dim"
                )}
              >
                {label}
              </Link>
              <div className="relative" style={{ height: GRID_HEIGHT }}>
                {HOURS.map((h, i) => (
                  <div key={h} className="absolute inset-x-0 border-t border-line/60" style={{ top: i * HOUR_HEIGHT }} />
                ))}
                {(byDay.get(dateStr) ?? []).map((rdv) => (
                  <AppointmentBlock key={rdv.id} rdv={rdv} onClick={() => onSelect(rdv)} />
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
