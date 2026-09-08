"use client";

import { GRID_START_HOUR, GRID_END_HOUR, HOUR_HEIGHT, GRID_HEIGHT } from "./grid-constants";
import { AppointmentBlock } from "./appointment-block";
import type { RdvItem } from "../types";

const HOURS = Array.from({ length: GRID_END_HOUR - GRID_START_HOUR }, (_, i) => GRID_START_HOUR + i);

export function DayGrid({ items, onSelect }: { items: RdvItem[]; onSelect: (rdv: RdvItem) => void }) {
  return (
    <div className="flex overflow-x-auto rounded-2xl border border-line bg-card pt-3">
      <div className="w-14 shrink-0 border-r border-line">
        {HOURS.map((h) => (
          <div key={h} style={{ height: HOUR_HEIGHT }} className="relative">
            <span className="absolute top-0 right-2 text-[11px] text-ink-400">{h}:00</span>
          </div>
        ))}
      </div>
      <div className="relative flex-1" style={{ height: GRID_HEIGHT }}>
        {HOURS.map((h, i) => (
          <div key={h} className="absolute inset-x-0 border-t border-line/60" style={{ top: i * HOUR_HEIGHT }} />
        ))}
        {items.map((rdv) => (
          <AppointmentBlock key={rdv.id} rdv={rdv} onClick={() => onSelect(rdv)} />
        ))}
      </div>
    </div>
  );
}
