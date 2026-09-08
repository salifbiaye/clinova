"use client";

import { cn } from "@/lib/cn";
import { GRID_START_HOUR, HOUR_HEIGHT, GRID_HEIGHT } from "./grid-constants";
import type { RdvItem } from "../types";

const STATUT_STYLES: Record<string, string> = {
  PLANIFIE: "border-amber/40 bg-amber-soft text-[#7A5624] dark:text-amber",
  CONFIRME: "border-pine-light/40 bg-sage/15 text-pine-light",
  TERMINE: "border-line bg-paper-dim text-ink-600",
  ABSENT: "border-danger-line bg-danger-soft text-danger",
  ANNULE: "border-danger-line bg-danger-soft text-danger line-through opacity-70",
};

export function AppointmentBlock({ rdv, onClick }: { rdv: RdvItem; onClick: () => void }) {
  const startMin = (rdv.date.getHours() - GRID_START_HOUR) * 60 + rdv.date.getMinutes();
  const top = Math.min(Math.max((startMin / 60) * HOUR_HEIGHT, 0), GRID_HEIGHT - 4);
  const height = Math.max((rdv.duree / 60) * HOUR_HEIGHT, 24);

  return (
    <button
      type="button"
      onClick={onClick}
      style={{ top, height }}
      className={cn(
        "absolute inset-x-1 cursor-pointer overflow-hidden rounded-md border px-1.5 py-0.5 text-left text-[11px] leading-tight transition-shadow duration-150 hover:shadow-sm",
        STATUT_STYLES[rdv.statut] ?? "border-line bg-card text-ink-700"
      )}
    >
      <div className="truncate font-semibold">
        {rdv.patient.prenom} {rdv.patient.nom}
      </div>
      <div className="truncate">{rdv.motif}</div>
    </button>
  );
}
