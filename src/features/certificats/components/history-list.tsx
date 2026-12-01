"use client";

import { useState } from "react";
import { Download } from "lucide-react";
import { fmtDate } from "@/lib/format";
import { Empty } from "@/components/ui/empty";
import { DataList, DataRow } from "@/components/ui/data-list";
import { triggerDownload } from "@/lib/download";
import { toastError } from "@/lib/toast";
import { certTypeLabel } from "../schema";

const COLS = "grid-cols-[minmax(0,1fr)_auto] sm:grid-cols-[minmax(0,2fr)_minmax(0,1.5fr)_160px_24px]";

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
    } catch {
      toastError("Téléchargement impossible.");
    } finally {
      setDownloadingId(null);
    }
  }

  return (
    <DataList cols={COLS} headers={["Patient", "Type", "Date", ""]}>
      {items.map((c) => (
        <DataRow key={c.id} cols={COLS} onClick={() => handleClick(c.id)} disabled={downloadingId === c.id}>
          <div className="min-w-0">
            <div className="truncate font-medium">
              {c.patient.deletedAt ? "Patient supprimé" : `${c.patient.prenom} ${c.patient.nom}`}
            </div>
            <div className="truncate text-[12px] text-ink-600 sm:hidden">{certTypeLabel(c.type)}</div>
          </div>
          <span className="hidden truncate text-ink-700 sm:block">{certTypeLabel(c.type)}</span>
          <span className="text-[12.5px] text-ink-600 sm:text-[13.5px] sm:text-ink-700">
            {downloadingId === c.id ? "Téléchargement…" : fmtDate(c.date)}
          </span>
          <Download size={15} className="hidden text-ink-400 sm:block" />
        </DataRow>
      ))}
    </DataList>
  );
}
