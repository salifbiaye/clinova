import type { BadgeTone } from "@/components/ui/badge";
import type { GrossesseData } from "./schema";

export function modeCourt(mode: string): string {
  if (!mode) return "—";
  if (mode.includes("Césarienne")) return mode.includes("urgence") ? "Césarienne (urgence)" : "Césarienne";
  if (mode.includes("instrumentale")) return "Voie basse instrumentale";
  return "Voie basse";
}

/** Points d'attention d'une grossesse, affichés en pastilles dans les listes et le détail. */
export function alertes(data: GrossesseData): { label: string; tone: BadgeTone }[] {
  const result: { label: string; tone: BadgeTone }[] = [];
  const { prenatal, accouchement, postpartum } = data;
  if (prenatal.grossesseMultiple) result.push({ label: "Multiple", tone: "info" });
  if (prenatal.preEclampsie) result.push({ label: "Pré-éclampsie", tone: "warn" });
  if (prenatal.diabeteGestationnel) result.push({ label: "Diabète gest.", tone: "warn" });
  if (accouchement.hemorragie) result.push({ label: "Hémorragie", tone: "danger" });
  if (postpartum.suitesCouches === "compliquées") result.push({ label: "Suites compliquées", tone: "danger" });
  if (postpartum.fievrePuerperale) result.push({ label: "Fièvre puerpérale", tone: "danger" });
  if (postpartum.infectionPlaie) result.push({ label: "Infection plaie", tone: "danger" });
  if (postpartum.thrombose) result.push({ label: "Thrombose", tone: "danger" });
  if (postpartum.depression) result.push({ label: "Dépression PP", tone: "warn" });
  return result;
}
