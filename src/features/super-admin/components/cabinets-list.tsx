import { Building2 } from "lucide-react";
import { Empty } from "@/components/ui/empty";
import { fmtDate } from "@/lib/format";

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
    <div className="flex flex-col gap-2.5">
      {cabinets.map((c) => (
        <div
          key={c.id}
          className="flex items-center gap-3.5 rounded-xl border border-line bg-card px-4 py-3.5"
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-pine">
            <Building2 size={17} className="text-[#F5F1E4]" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="truncate text-[14.5px] font-semibold text-ink-900">{c.nom}</div>
            <div className="truncate text-[12.5px] text-ink-600">
              {c.medecin} · {c.ville}
            </div>
          </div>
          <div className="hidden shrink-0 gap-4 text-right sm:flex">
            <div>
              <div className="text-[14px] font-semibold text-ink-900">{c._count.users}</div>
              <div className="text-[11px] text-ink-500">utilisateurs</div>
            </div>
            <div>
              <div className="text-[14px] font-semibold text-ink-900">{c._count.patients}</div>
              <div className="text-[11px] text-ink-500">patients</div>
            </div>
          </div>
          <div className="shrink-0 font-mono text-[11px] text-ink-500">{fmtDate(c.createdAt)}</div>
        </div>
      ))}
    </div>
  );
}
