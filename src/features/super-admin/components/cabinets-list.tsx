import { Building2 } from "lucide-react";
import { Empty } from "@/components/ui/empty";
import { DataList, DataRow } from "@/components/ui/data-list";
import { fmtDate } from "@/lib/format";

const COLS = "grid-cols-1 sm:grid-cols-[minmax(0,2.4fr)_96px_80px_140px]";

type CabinetRow = {
  id: string;
  nom: string;
  medecin: string;
  ville: string;
  createdAt: Date;
  _count: { users: number; patients: number };
};

export function CabinetsList({ cabinets }: { cabinets: CabinetRow[] }) {
  if (cabinets.length === 0) {
    return <Empty title="Aucun cabinet pour l'instant" note="Créez le premier cabinet et son médecin." />;
  }

  return (
    <DataList cols={COLS} headers={["Cabinet", "Utilisateurs", "Patients", "Créé le"]}>
      {cabinets.map((c) => (
        <DataRow key={c.id} cols={COLS}>
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand text-white">
              <Building2 size={16} />
            </span>
            <div className="min-w-0">
              <div className="truncate font-semibold">{c.nom}</div>
              <div className="truncate text-[12.5px] text-ink-600">
                {c.medecin} · {c.ville}
              </div>
            </div>
          </div>
          <div className="hidden text-ink-700 sm:block">{c._count.users}</div>
          <div className="hidden text-ink-700 sm:block">{c._count.patients}</div>
          <div className="hidden font-mono text-[12px] text-ink-600 sm:block">{fmtDate(c.createdAt)}</div>
        </DataRow>
      ))}
    </DataList>
  );
}
