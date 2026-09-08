import { z } from "zod";

export const RDV_MOTIFS = [
  "Consultation de suivi",
  "Première consultation",
  "Douleur",
  "Fièvre",
  "Renouvellement d'ordonnance",
  "Certificat médical",
  "Vaccination",
  "Autre",
];

export const RDV_DUREES = [15, 30, 45, 60, 90] as const;

export const RDV_STATUTS = ["PLANIFIE", "CONFIRME", "ANNULE", "TERMINE", "ABSENT"] as const;

export const rendezVousSchema = z.object({
  patientId: z.string().min(1, "Sélectionnez un patient."),
  date: z.string().min(1, "La date est requise."),
  heure: z.string().min(1, "L'heure est requise."),
  duree: z.coerce.number().int().min(5).max(240),
  motif: z.string().min(1).max(120),
  notes: z.string().max(500).optional().or(z.literal("")),
});

export type RendezVousInput = z.infer<typeof rendezVousSchema>;

export const rendezVousStatutSchema = z.enum(RDV_STATUTS);
