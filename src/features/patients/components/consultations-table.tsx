"use client";

import { useState } from "react";
import { ChevronRight, FileText } from "lucide-react";
import { DataList, DataRow } from "@/components/ui/data-list";
import { Modal } from "@/components/ui/modal";
import { fmtDate } from "@/lib/format";

type Consultation = {
  id: string;
  date: Date;
  motif: string | null;
  poids: number | string | null;
  taille: number | string | null;
  notes: string | null;
};

const COLS = "grid-cols-[minmax(0,1fr)_auto] sm:grid-cols-[minmax(0,2fr)_110px_130px_minmax(0,2fr)_20px]";

function mesures(c: Consultation) {
  return [c.poids ? `${c.poids} kg` : null, c.taille ? `${c.taille} cm` : null].filter(Boolean).join(" · ");
}

/** Historique des consultations en tableau (date, motif, mesures, aperçu des notes) ; un clic ouvre le détail complet. */
export function ConsultationsTable({ items }: { items: Consultation[] }) {
  const [selected, setSelected] = useState<Consultation | null>(null);

  return (
    <>
      <DataList cols={COLS} headers={["Consultation", "Date", "Mesures", "Notes", ""]}>
        {items.map((c) => (
          <DataRow key={c.id} cols={COLS} onClick={() => setSelected(c)}>
            <div className="flex min-w-0 items-center gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center bg-brand-soft text-brand-ink">
                <FileText size={18} />
              </span>
              <div className="min-w-0">
                <div className="truncate font-semibold">{c.motif || "Consultation"}</div>
                <div className="font-mono text-[12px] text-ink-600 sm:hidden">{fmtDate(c.date)}</div>
              </div>
            </div>
            <div className="hidden font-mono text-[12.5px] text-ink-700 sm:block">{fmtDate(c.date)}</div>
            <div className="hidden text-ink-700 sm:block">{mesures(c) || "—"}</div>
            <div className="hidden min-w-0 truncate text-ink-600 sm:block">{c.notes || "—"}</div>
            <ChevronRight size={16} className="hidden text-ink-400 sm:block" />
          </DataRow>
        ))}
      </DataList>

      {selected && (
        <Modal title={selected.motif || "Consultation"} onClose={() => setSelected(null)}>
          <div className="text-[13px] text-ink-600">{fmtDate(selected.date)}</div>
          {mesures(selected) && (
            <div className="mt-3 inline-block bg-paper-dim px-2.5 py-1 text-[12.5px] font-medium text-ink-700">
              {mesures(selected)}
            </div>
          )}
          <div className="mt-4 text-[11px] font-semibold uppercase tracking-wider text-ink-400">Notes cliniques</div>
          <p className="mt-1.5 whitespace-pre-wrap text-[14px] leading-relaxed text-ink-900">
            {selected.notes || "Aucune note pour cette consultation."}
          </p>
        </Modal>
      )}
    </>
  );
}
