"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronRight, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Empty } from "@/components/ui/empty";
import { DataList, DataRow } from "@/components/ui/data-list";
import { fmtDate } from "@/lib/format";
import { GrossesseDetailSheet } from "./grossesse-detail-sheet";
import { alertes, modeCourt } from "../summary";
import type { GrossesseRecord } from "../schema";

const COLS = "grid-cols-1 sm:grid-cols-[minmax(0,1.5fr)_110px_minmax(0,1.3fr)_70px_minmax(0,1.8fr)_20px]";

type Mode = { kind: "none" } | { kind: "view"; id: string };

export function GrossesseSection({
  patientId,
  grossesses,
}: {
  patientId: string;
  grossesses: GrossesseRecord[];
}) {
  const [mode, setMode] = useState<Mode>({ kind: "none" });
  const router = useRouter();
  // Numéro d'ordre : la plus ancienne grossesse est la n° 1 (la liste, elle, est triée récent → ancien).
  const numero = (id: string) => grossesses.length - grossesses.findIndex((g) => g.id === id);
  const current = mode.kind === "view" ? grossesses.find((g) => g.id === mode.id) : undefined;

  return (
    <div>
      <div className="mb-3.5 flex items-center justify-between">
        <h2 className="text-base font-semibold tracking-tight text-ink-900 sm:text-lg">Dossier obstétrical</h2>
        <Link href={`/patients/${patientId}/grossesse/new`}>
          <Button size="sm" type="button">
            <Plus size={15} /> Nouvelle grossesse
          </Button>
        </Link>
      </div>

      {grossesses.length === 0 ? (
        <Empty title="Aucune grossesse enregistrée" note="Ajoutez la première pour ouvrir le dossier obstétrical." />
      ) : (
        <DataList cols={COLS} headers={["Grossesse", "Statut", "Accouchement", "Enfants", "Points d'attention", ""]}>
          {grossesses.map((g) => {
            const flags = alertes(g.data);
            const accouchee = Boolean(g.dateAccouchement);
            return (
              <DataRow key={g.id} cols={COLS} onClick={() => setMode({ kind: "view", id: g.id })}>
                <div className="min-w-0">
                  <div className="truncate font-semibold">Grossesse n° {numero(g.id)}</div>
                  <div className="truncate text-[12px] text-ink-600">
                    {g.dpa ? `DPA ${fmtDate(g.dpa)}` : "DPA non renseignée"}
                  </div>
                </div>
                <div>
                  <Badge tone={accouchee ? "ok" : "info"}>{accouchee ? "Accouchée" : "En cours"}</Badge>
                </div>
                <div className="hidden truncate text-ink-700 sm:block">
                  {g.dateAccouchement ? `${modeCourt(g.data.accouchement.mode)} · ${fmtDate(g.dateAccouchement)}` : "—"}
                </div>
                <div className="hidden text-ink-700 sm:block">{g.data.enfants.length}</div>
                <div className="flex flex-wrap gap-1">
                  {flags.length === 0 ? (
                    <span className="hidden text-ink-400 sm:inline">—</span>
                  ) : (
                    flags.slice(0, 3).map((f) => (
                      <Badge key={f.label} tone={f.tone}>
                        {f.label}
                      </Badge>
                    ))
                  )}
                </div>
                <ChevronRight size={16} className="hidden text-ink-400 sm:block" />
              </DataRow>
            );
          })}
        </DataList>
      )}

      {mode.kind === "view" && current && (
        <GrossesseDetailSheet
          grossesse={current}
          numero={numero(current.id)}
          onEdit={() => router.push(`/patients/${patientId}/grossesse/${current.id}/edit`)}
          onClose={() => setMode({ kind: "none" })}
        />
      )}
    </div>
  );
}
