"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Phone, Pencil } from "lucide-react";
import { Sheet } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import { toastSuccess, toastError } from "@/lib/toast";
import { StatutBadge } from "./statut-badge";
import { updateRendezVousStatut } from "../actions";
import { RDV_STATUTS } from "../schema";
import type { RdvItem } from "../types";

const STATUT_LABELS: Record<string, string> = {
  PLANIFIE: "Planifié",
  CONFIRME: "Confirmé",
  TERMINE: "Terminé",
  ABSENT: "Absent",
  ANNULE: "Annulé",
};

export function RendezVousDetailModal({
  rdv,
  onClose,
  onEdit,
}: {
  rdv: RdvItem;
  onClose: () => void;
  onEdit: () => void;
}) {
  const router = useRouter();
  const [pendingStatut, setPendingStatut] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function requestStatut(next: string) {
    if (next === rdv.statut) return;
    setError(null);
    setPendingStatut(next);
  }

  function confirmStatut() {
    if (!pendingStatut) return;
    startTransition(async () => {
      try {
        await updateRendezVousStatut(rdv.id, pendingStatut);
        toastSuccess("Statut du rendez-vous mis à jour.");
        router.refresh();
        setPendingStatut(null);
        onClose();
      } catch {
        setError("Une erreur est survenue. Réessayez.");
        toastError("Impossible de mettre à jour le statut.");
      }
    });
  }

  return (
    <Sheet title="Rendez-vous" onClose={onClose}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="font-display text-base font-semibold text-ink-900">
            {rdv.patient.prenom} {rdv.patient.nom}
          </div>
          <div className="mt-0.5 text-[13px] text-ink-600">
            {rdv.date.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" })} ·{" "}
            {rdv.date.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })} · {rdv.duree} min
          </div>
        </div>
        <StatutBadge statut={rdv.statut} />
      </div>

      <div className="mt-3 text-[13.5px] text-ink-700">{rdv.motif}</div>
      {rdv.patient.telephone && (
        <div className="mt-1.5 flex items-center gap-1.5 text-[13px] text-ink-500">
          <Phone size={13} /> {rdv.patient.telephone}
        </div>
      )}
      {rdv.notes && <div className="mt-2 whitespace-pre-wrap text-[13px] text-ink-600">{rdv.notes}</div>}

      <div className="mt-4 border-t border-line pt-4">
        <div className="mb-1.5 text-xs font-medium text-ink-600">Changer le statut</div>
        <div className="flex flex-wrap gap-1.5">
          {RDV_STATUTS.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => requestStatut(s)}
              disabled={s === rdv.statut}
              className={cn(
                "cursor-pointer rounded-full border px-2.5 py-1 text-[11px] font-semibold transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-50",
                pendingStatut === s
                  ? "border-pine-light bg-pine-light/15 text-pine-light"
                  : "border-line text-ink-600 hover:bg-paper-dim"
              )}
            >
              {STATUT_LABELS[s]}
            </button>
          ))}
        </div>

        {pendingStatut && (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-amber/40 bg-amber-soft px-3 py-2">
            <span className="text-[13px] text-[#7A5624] dark:text-amber">
              Confirmer le passage à « {STATUT_LABELS[pendingStatut]} » ?
            </span>
            <div className="flex gap-2">
              <Button variant="ghost" size="sm" type="button" onClick={() => setPendingStatut(null)}>
                Annuler
              </Button>
              <Button size="sm" type="button" disabled={isPending} onClick={confirmStatut}>
                {isPending ? "…" : "Confirmer"}
              </Button>
            </div>
          </div>
        )}
      </div>

      {error && (
        <div className="mt-3 rounded-lg border border-danger-line bg-danger-soft px-3 py-2 text-sm text-danger">
          {error}
        </div>
      )}

      <div className="mt-4 flex justify-end gap-2.5">
        <Button variant="ghost" type="button" onClick={onClose}>
          Fermer
        </Button>
        <Button variant="ghost" type="button" onClick={onEdit}>
          <Pencil size={15} /> Modifier
        </Button>
      </div>
    </Sheet>
  );
}
