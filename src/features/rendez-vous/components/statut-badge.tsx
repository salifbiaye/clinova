import { cn } from "@/lib/cn";

const STATUT_LABELS: Record<string, string> = {
  PLANIFIE: "Planifié",
  CONFIRME: "Confirmé",
  ANNULE: "Annulé",
  TERMINE: "Terminé",
  ABSENT: "Absent",
};

const STATUT_TONES: Record<string, string> = {
  PLANIFIE: "bg-amber-soft text-[#7A5624] dark:text-amber",
  CONFIRME: "bg-sage/15 text-pine-light",
  ANNULE: "bg-danger-soft text-danger",
  TERMINE: "bg-paper-dim text-ink-600",
  ABSENT: "bg-danger-soft text-danger",
};

export function StatutBadge({ statut }: { statut: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-semibold",
        STATUT_TONES[statut] ?? "bg-paper-dim text-ink-700"
      )}
    >
      {STATUT_LABELS[statut] ?? statut}
    </span>
  );
}
