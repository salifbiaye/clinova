import { Badge, type BadgeTone } from "@/components/ui/badge";

const STATUT_LABELS: Record<string, string> = {
  PLANIFIE: "Planifié",
  CONFIRME: "Confirmé",
  ANNULE: "Annulé",
  TERMINE: "Terminé",
  ABSENT: "Absent",
};

const STATUT_TONES: Record<string, BadgeTone> = {
  PLANIFIE: "warn",
  CONFIRME: "ok",
  ANNULE: "danger",
  TERMINE: "neutral",
  ABSENT: "danger",
};

export function StatutBadge({ statut }: { statut: string }) {
  return <Badge tone={STATUT_TONES[statut] ?? "neutral"}>{STATUT_LABELS[statut] ?? statut}</Badge>;
}
