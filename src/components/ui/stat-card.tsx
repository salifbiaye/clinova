import type { LucideIcon } from "lucide-react";

/** Indicateur chiffré (KPI) : libellé + pastille-icône ronde, puis la valeur en grand. */
export function StatCard({
  icon: Icon,
  value,
  label,
  className,
}: {
  icon: LucideIcon;
  value: number | string;
  label: string;
  className?: string;
}) {
  return (
    <div className={`border border-line bg-card px-4 py-4 sm:px-5 ${className ?? ""}`}>
      <div className="flex items-start justify-between gap-2">
        <span className="text-[12.5px] leading-snug text-ink-600">{label}</span>
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-soft text-brand-ink">
          <Icon size={15} />
        </span>
      </div>
      <div className="mt-2 text-2xl font-semibold tracking-tight text-ink-900 sm:text-3xl">{value}</div>
    </div>
  );
}
