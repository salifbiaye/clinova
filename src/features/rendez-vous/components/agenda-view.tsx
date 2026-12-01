"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Empty } from "@/components/ui/empty";
import { DayGrid } from "./day-grid";
import { WeekGrid } from "./week-grid";
import { RendezVousDetailModal } from "./rendez-vous-detail-modal";
import { shiftDate, mondayOf, todayStr } from "../date-utils";
import type { RdvItem } from "../types";

function fmtDateLabel(dateStr: string) {
  return new Date(`${dateStr}T00:00:00`).toLocaleDateString("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
}
function fmtWeekLabel(weekStart: string) {
  const start = new Date(`${weekStart}T00:00:00`);
  const end = new Date(`${weekStart}T00:00:00`);
  end.setDate(end.getDate() + 6);
  const fmt = (d: Date) => d.toLocaleDateString("fr-FR", { day: "numeric", month: "short" });
  return `${fmt(start)} – ${fmt(end)}`;
}

export function AgendaView({
  dateStr,
  viewMode,
  items,
}: {
  dateStr: string;
  viewMode: "day" | "week";
  items: RdvItem[];
}) {
  const router = useRouter();
  const [detail, setDetail] = useState<RdvItem | null>(null);

  function goTo(nextDate: string, nextView: "day" | "week" = viewMode) {
    router.push(`/agenda?date=${nextDate}&view=${nextView}`);
  }

  function shiftBy(delta: number) {
    goTo(shiftDate(dateStr, viewMode === "week" ? delta * 7 : delta));
  }

  // La vue semaine n'est pas exploitable sur mobile (7 colonnes trop étroites) — si on y arrive
  // via un lien direct/redimensionnement, on repasse en vue jour plutôt que de l'afficher cassée.
  useEffect(() => {
    if (viewMode === "week" && window.matchMedia("(max-width: 639px)").matches) {
      router.replace(`/agenda?date=${dateStr}&view=day`);
    }
  }, [viewMode, dateStr, router]);

  const weekStart = mondayOf(dateStr);
  const isCurrentPeriod = viewMode === "week" ? weekStart === mondayOf(todayStr()) : dateStr === todayStr();

  return (
    <div>
      <div className="sticky top-[var(--topbar-h,64px)] z-20 -mx-4 flex flex-wrap items-center justify-between gap-3 border-b border-line bg-paper/95 px-4 py-3 backdrop-blur sm:-mx-8 sm:px-8">
        <div className="flex items-center gap-1.5">
          <Button variant="ghost" size="sm" type="button" onClick={() => shiftBy(-1)} aria-label="Période précédente">
            <ChevronLeft size={16} />
          </Button>
          <div className="min-w-40 text-center font-display text-base font-semibold capitalize text-ink-900 sm:text-lg">
            {viewMode === "week" ? fmtWeekLabel(weekStart) : fmtDateLabel(dateStr)}
          </div>
          <Button variant="ghost" size="sm" type="button" onClick={() => shiftBy(1)} aria-label="Période suivante">
            <ChevronRight size={16} />
          </Button>
          {!isCurrentPeriod && (
            <Button variant="ghost" size="sm" type="button" onClick={() => goTo(todayStr())}>
              Aujourd&apos;hui
            </Button>
          )}
        </div>
        <div className="flex items-center gap-2.5">
          <div className="hidden rounded-lg border border-line p-0.5 sm:flex">
            <button
              type="button"
              onClick={() => goTo(dateStr, "day")}
              className={`cursor-pointer rounded-md px-3 py-1.5 text-[13px] font-medium transition-colors duration-150 ${
                viewMode === "day" ? "bg-brand text-white" : "text-ink-600 hover:bg-paper-dim"
              }`}
            >
              Jour
            </button>
            <button
              type="button"
              onClick={() => goTo(dateStr, "week")}
              className={`cursor-pointer rounded-md px-3 py-1.5 text-[13px] font-medium transition-colors duration-150 ${
                viewMode === "week" ? "bg-brand text-white" : "text-ink-600 hover:bg-paper-dim"
              }`}
            >
              Semaine
            </button>
          </div>
          <Link href={`/agenda/new?date=${dateStr}`}>
            <Button type="button">
              <Plus size={16} /> <span className="hidden sm:inline">Nouveau rendez-vous</span>
              <span className="sm:hidden">Nouveau</span>
            </Button>
          </Link>
        </div>
      </div>

      <div className="mt-6">
        {viewMode === "day" && items.length === 0 ? (
          <Empty
            title="Aucun rendez-vous ce jour"
            note="Cliquez sur « Nouveau rendez-vous » pour en planifier un."
          />
        ) : viewMode === "day" ? (
          <DayGrid items={items} onSelect={setDetail} />
        ) : (
          <WeekGrid weekStart={weekStart} items={items} onSelect={setDetail} />
        )}
      </div>

      {detail && (
        <RendezVousDetailModal
          rdv={detail}
          onClose={() => setDetail(null)}
          onEdit={() => router.push(`/agenda/${detail.id}/edit`)}
        />
      )}
    </div>
  );
}
