"use client";

import { useState } from "react";
import { Download } from "lucide-react";
import { fmtDate } from "@/lib/format";
import { Empty } from "@/components/ui/empty";
import { DataList, DataRow } from "@/components/ui/data-list";
import { triggerDownload } from "@/lib/download";
import { toastError } from "@/lib/toast";

const COLS = "grid-cols-[minmax(0,1fr)_auto] sm:grid-cols-[minmax(0,2fr)_160px_24px]";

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
    } catch {
      toastError("Téléchargement impossible.");
    } finally {
      setDownloadingId(null);
    }
  }

  return (
    <DataList cols={COLS} headers={["Patient", "Date", ""]}>
      {items.map((o) => (
        <DataRow key={o.id} cols={COLS} onClick={() => handleClick(o.id)} disabled={downloadingId === o.id}>
          <span className="truncate font-medium">
            {o.patient.deletedAt ? "Patient supprimé" : `${o.patient.prenom} ${o.patient.nom}`}
          </span>
          <span className="text-[12.5px] text-ink-600 sm:text-[13.5px] sm:text-ink-700">
            {downloadingId === o.id ? "Téléchargement…" : fmtDate(o.date)}
          </span>
          <Download size={15} className="hidden text-ink-400 sm:block" />
        </DataRow>
      ))}
    </DataList>
  );
}
