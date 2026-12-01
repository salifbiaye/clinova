import Link from "next/link";
import { cn } from "@/lib/cn";
import type { CliniqueRecord } from "../schema";

/** Onglets de filtrage des patients par clinique (liens : le filtre vit dans l'URL, ?clinique=…). */
export function CliniqueTabs({
  cliniques,
  total,
  active,
  search,
}: {
  cliniques: CliniqueRecord[];
  total: number;
  active?: string;
  search?: string;
}) {
  const href = (cliniqueId?: string) => {
    const params = new URLSearchParams();
    if (search) params.set("q", search);
    if (cliniqueId) params.set("clinique", cliniqueId);
    const qs = params.toString();
    return `/patients${qs ? `?${qs}` : ""}`;
  };

  const tabClass = (isActive: boolean) =>
    cn(
      "-mb-px flex shrink-0 items-center gap-2 border-b-2 px-4 py-2.5 text-[13px] font-medium transition-colors duration-150",
      isActive ? "border-brand text-brand-ink" : "border-transparent text-ink-600 hover:text-ink-900"
    );

  return (
    <div role="tablist" aria-label="Filtrer par clinique" className="flex overflow-x-auto overflow-y-hidden border-b border-line [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      <Link href={href()} className={tabClass(!active)}>
        Toutes <span className="text-ink-400">({total})</span>
      </Link>
      {cliniques.map((c) => (
        <Link key={c.id} href={href(c.id)} className={tabClass(active === c.id)}>
          <span className="h-2 w-2 rounded-full" style={{ background: c.couleur }} />
          {c.nom} <span className="text-ink-400">({c.patientCount})</span>
        </Link>
      ))}
    </div>
  );
}
