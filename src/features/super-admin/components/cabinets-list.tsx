import { Building2, ChevronRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Empty } from "@/components/ui/empty";
import { DataList, DataRow } from "@/components/ui/data-list";
import { fmtDate } from "@/lib/format";

const COLS = "grid-cols-[minmax(0,1fr)_auto] sm:grid-cols-[minmax(0,2.4fr)_110px_96px_80px_140px_20px]";

type CabinetRow = {
  id: string;
  nom: string;
  medecin: string;
  ville: string;
  createdAt: Date;
  suspendu: boolean;
  _count: { users: number; patients: number };
};

export function CabinetsList({ cabinets }: { cabinets: CabinetRow[] }) {
  if (cabinets.length === 0) {
    return <Empty title="Aucun cabinet pour l'instant" note="Créez le premier cabinet et son médecin." />;
  }

  return (
    <DataList cols={COLS} headers={["Cabinet", "Statut", "Utilisateurs", "Patients", "Créé le", ""]}>
      {cabinets.map((c) => (
        <DataRow key={c.id} cols={COLS} href={`/super-admin/cabinets/${c.id}/edit`}>
          <div className="flex min-w-0 items-center gap-3">
            <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-white ${c.suspendu ? "bg-ink-400" : "bg-brand"}`}>
              <Building2 size={16} />
            </span>
            <div className="min-w-0">
              <div className="truncate font-semibold">{c.nom}</div>
              <div className="truncate text-[12.5px] text-ink-600">
                {c.medecin} · {c.ville}
              </div>
            </div>
          </div>
          <div>
            <Badge tone={c.suspendu ? "danger" : "ok"}>{c.suspendu ? "Suspendu" : "Actif"}</Badge>
          </div>
          <div className="hidden text-ink-700 sm:block">{c._count.users}</div>
          <div className="hidden text-ink-700 sm:block">{c._count.patients}</div>
          <div className="hidden font-mono text-[12px] text-ink-600 sm:block">{fmtDate(c.createdAt)}</div>
          <ChevronRight size={16} className="hidden text-ink-400 sm:block" />
        </DataRow>
      ))}
    </DataList>
  );
}
