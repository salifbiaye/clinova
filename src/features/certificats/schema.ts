import { z } from "zod";
import { fmtDate } from "@/lib/format";

export const CERT_TYPES = [
  { id: "aptitude_sport", label: "Certificat d'aptitude sportive" },
  { id: "bonne_sante", label: "Certificat de bonne santé" },
  { id: "arret_travail", label: "Arrêt de travail" },
  { id: "repos", label: "Certificat de repos" },
  { id: "absence_scolaire", label: "Certificat d'absence scolaire" },
  { id: "constat", label: "Certificat de constatation" },
  { id: "libre", label: "Certificat libre" },
] as const;

export type CertType = (typeof CERT_TYPES)[number]["id"];

export function certTypeLabel(type: string): string {
  return CERT_TYPES.find((c) => c.id === type)?.label ?? "Certificat";
}

export function defaultCertText(
  type: string,
  patient: { prenom: string; nom: string; dateNaissance?: Date | string | null }
): string {
  const nomComplet = `${patient.prenom} ${patient.nom}`;
  const naiss = patient.dateNaissance ? ` né(e) le ${fmtDate(patient.dateNaissance)}` : "";
  switch (type) {
    case "aptitude_sport":
      return `Je soussigné(e) certifie avoir examiné ce jour ${nomComplet}${naiss}, et ne pas avoir constaté à ce jour de contre-indication apparente à la pratique du sport en compétition.`;
    case "bonne_sante":
      return `Je soussigné(e) certifie avoir examiné ce jour ${nomComplet}${naiss}, et n'avoir pas constaté d'anomalie clinique apparente à la date de cet examen.`;
    case "arret_travail":
      return `Je soussigné(e) certifie que l'état de santé de ${nomComplet}${naiss} nécessite un arrêt de travail.`;
    case "repos":
      return `Je soussigné(e) certifie avoir examiné ce jour ${nomComplet}${naiss}, dont l'état de santé nécessite un repos.`;
    case "absence_scolaire":
      return `Je soussigné(e) certifie avoir examiné ce jour ${nomComplet}${naiss}, dont l'état de santé justifie une absence scolaire.`;
    case "constat":
      return `Je soussigné(e) certifie avoir examiné ce jour ${nomComplet}${naiss} et avoir constaté les éléments suivants : `;
    default:
      return "";
  }
}

export const certificatSchema = z.object({
  patientId: z.string().min(1, "Sélectionnez un patient"),
  date: z.string().trim().min(1),
  type: z.enum(CERT_TYPES.map((c) => c.id) as [string, ...string[]]),
  texte: z.string().trim().min(1, "Le texte du certificat est requis"),
  dateDebut: z.string().trim().optional().or(z.literal("")),
  dateFin: z.string().trim().optional().or(z.literal("")),
});

export type CertificatInput = z.infer<typeof certificatSchema>;
