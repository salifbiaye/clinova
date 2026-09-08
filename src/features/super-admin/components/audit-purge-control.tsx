"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { Select } from "@/components/ui/field";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { toastSuccess, toastError } from "@/lib/toast";
import { purgeOldAuditLogs } from "../storage-actions";

const OPTIONS = [
  { days: 90, label: "3 mois" },
  { days: 180, label: "6 mois" },
  { days: 365, label: "1 an" },
];

export function AuditPurgeControl({ totalCount }: { totalCount: number }) {
  const [days, setDays] = useState(OPTIONS[0].days);
  const [confirming, setConfirming] = useState(false);
  const [result, setResult] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  function handleConfirm() {
    setError(null);
    startTransition(async () => {
      try {
        const { count } = await purgeOldAuditLogs(days);
        setResult(count);
        toastSuccess(`${count} entrée(s) supprimée(s).`);
        setConfirming(false);
        router.refresh();
      } catch (e) {
        const message = e instanceof Error ? e.message : "Une erreur est survenue.";
        setError(message);
        toastError(message);
      }
    });
  }

  return (
    <div className="rounded-xl border border-line bg-card p-4">
      <div className="text-[13.5px] font-medium text-ink-900">Purger les anciennes entrées</div>
      <p className="mt-1 text-xs text-ink-500">
        Supprime définitivement les entrées du journal d&apos;audit (tous cabinets) plus anciennes que la période
        choisie. {totalCount.toLocaleString("fr-FR")} entrée(s) au total actuellement.
      </p>
      <div className="mt-3 flex flex-wrap items-center gap-2.5">
        <Select value={days} onChange={(e) => setDays(Number(e.target.value))} className="w-auto">
          {OPTIONS.map((o) => (
            <option key={o.days} value={o.days}>
              Antérieures à {o.label}
            </option>
          ))}
        </Select>
        <Button variant="danger" type="button" onClick={() => setConfirming(true)}>
          <Trash2 size={15} /> Purger
        </Button>
      </div>
      {result !== null && (
        <div className="mt-2.5 text-xs font-medium text-pine-light">{result} entrée(s) supprimée(s).</div>
      )}
      {error && <div className="mt-2.5 text-xs text-danger">{error}</div>}

      {confirming && (
        <Modal title="Confirmer la purge" onClose={() => setConfirming(false)}>
          <p className="text-sm text-ink-700">
            Supprimer définitivement toutes les entrées du journal d&apos;audit antérieures à{" "}
            <strong>{OPTIONS.find((o) => o.days === days)?.label}</strong> ? Cette action est irréversible et
            concerne l&apos;ensemble des cabinets.
          </p>
          <div className="mt-4 flex justify-end gap-2.5">
            <Button variant="ghost" type="button" onClick={() => setConfirming(false)} disabled={isPending}>
              Annuler
            </Button>
            <Button variant="danger" type="button" onClick={handleConfirm} disabled={isPending}>
              <Trash2 size={15} /> {isPending ? "Suppression…" : "Confirmer la suppression"}
            </Button>
          </div>
        </Modal>
      )}
    </div>
  );
}
