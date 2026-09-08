import { z } from "zod";

export const createCabinetSchema = z.object({
  nom: z.string().trim().min(1, "Le nom du cabinet est requis"),
  medecin: z.string().trim().min(1, "Le nom du médecin est requis"),
  specialite: z.string().trim().min(1, "La spécialité est requise"),
  adresse: z.string().trim().optional().or(z.literal("")),
  ville: z.string().trim().min(1, "La ville est requise"),
  telephone: z.string().trim().optional().or(z.literal("")),
  ordreNum: z.string().trim().optional().or(z.literal("")),
  autorisationNum: z.string().trim().optional().or(z.literal("")),
  medecinName: z.string().trim().min(1, "Le nom du médecin est requis"),
  medecinEmail: z.string().trim().email("Adresse email invalide"),
  medecinPassword: z.string().min(8, "Le mot de passe doit contenir au moins 8 caractères"),
});

export type CreateCabinetInput = z.infer<typeof createCabinetSchema>;
