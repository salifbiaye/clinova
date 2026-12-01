import { z } from "zod";

export const CLINIQUE_COULEURS = ["#6A38DC", "#3B82E8", "#0F9EB3", "#1F9D6B", "#E08A2E", "#D6437C", "#64748B"] as const;

export const cliniqueSchema = z.object({
  nom: z.string().trim().min(1, "Le nom est requis").max(60),
  couleur: z.string().regex(/^#[0-9A-Fa-f]{6}$/, "Couleur invalide"),
});

export type CliniqueInput = z.infer<typeof cliniqueSchema>;

export type CliniqueRecord = { id: string; nom: string; couleur: string; patientCount: number };
