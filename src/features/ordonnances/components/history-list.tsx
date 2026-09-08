"use client";

import { useState } from "react";
import { fmtDate } from "@/lib/format";
import { Empty } from "@/components/ui/empty";
import { triggerDownload } from "@/lib/download";

export function OrdonnancesHistory({
  items,
}: {
  items: { id: string; date: Date; patient: { prenom: string; nom: string; deletedAt: Date | null } }[];
}) {
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  if (items.length === 0) return <Empty title="Aucune ordonnance émise" />;

  async function handleClick(id: string) {
    setDownloadingId(id);
    try {
      await triggerDownload(`/api/pdf/ordonnance/${id}`);
    } finally {
      setDownloadingId(null);
    }
  }

  return (
    <div className="flex flex-col gap-2">
      {items.map((o) => (
        <button
          key={o.id}
          type="button"
          onClick={() => handleClick(o.id)}
          disabled={downloadingId === o.id}
          className="flex w-full items-center justify-between rounded-xl border border-line bg-card px-4 py-2.5 text-left text-[13.5px] transition-colors duration-200 hover:bg-paper-dim disabled:opacity-60"
        >
          <span>{o.patient.deletedAt ? "Patient supprimé" : `${o.patient.prenom} ${o.patient.nom}`}</span>
          <span className="font-mono text-xs text-ink-600">
            {downloadingId === o.id ? "Téléchargement…" : fmtDate(o.date)}
          </span>
        </button>
      ))}
    </div>
  );
}
