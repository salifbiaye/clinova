"use client";

import { useState } from "react";
import { fmtDate } from "@/lib/format";
import { Empty } from "@/components/ui/empty";
import { triggerDownload } from "@/lib/download";
import { certTypeLabel } from "../schema";

export function CertificatsHistory({
  items,
}: {
  items: {
    id: string;
    date: Date;
    type: string;
    patient: { prenom: string; nom: string; deletedAt: Date | null };
  }[];
}) {
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  if (items.length === 0) return <Empty title="Aucun certificat émis" />;

  async function handleClick(id: string) {
    setDownloadingId(id);
    try {
      await triggerDownload(`/api/pdf/certificat/${id}`);
    } finally {
      setDownloadingId(null);
    }
  }

  return (
    <div className="flex flex-col gap-2">
      {items.map((c) => (
        <button
          key={c.id}
          type="button"
          onClick={() => handleClick(c.id)}
          disabled={downloadingId === c.id}
          className="flex w-full items-center justify-between rounded-xl border border-line bg-card px-4 py-2.5 text-left text-[13.5px] transition-colors duration-200 hover:bg-paper-dim disabled:opacity-60"
        >
          <span>
            {c.patient.deletedAt ? "Patient supprimé" : `${c.patient.prenom} ${c.patient.nom}`} ·{" "}
            {certTypeLabel(c.type)}
          </span>
          <span className="font-mono text-xs text-ink-600">
            {downloadingId === c.id ? "Téléchargement…" : fmtDate(c.date)}
          </span>
        </button>
      ))}
    </div>
  );
}
