import { z } from "zod";

export const cabinetSchema = z.object({
  nom: z.string().trim().min(1, "Le nom du cabinet est requis"),
  medecin: z.string().trim().min(1, "Le nom du médecin est requis"),
  specialite: z.string().trim().min(1, "La spécialité est requise"),
  adresse: z.string().trim().optional().or(z.literal("")),
  ville: z.string().trim().min(1, "La ville est requise"),
  telephone: z.string().trim().optional().or(z.literal("")),
  ordreNum: z.string().trim().optional().or(z.literal("")),
  autorisationNum: z.string().trim().optional().or(z.literal("")),
  moduleObstetrique: z.boolean(),
});

export type CabinetInput = z.infer<typeof cabinetSchema>;
