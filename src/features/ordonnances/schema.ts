import { z } from "zod";

export const medicamentSchema = z.object({
  nom: z.string().trim().min(1),
  dosage: z.string().trim().optional().or(z.literal("")),
  posologie: z.string().trim().optional().or(z.literal("")),
  duree: z.string().trim().optional().or(z.literal("")),
});

export type Medicament = z.infer<typeof medicamentSchema>;

export const ordonnanceSchema = z.object({
  patientId: z.string().min(1, "Sélectionnez un patient"),
  date: z.string().trim().min(1),
  medicaments: z.array(medicamentSchema).min(1, "Ajoutez au moins un médicament"),
});

export type OrdonnanceInput = z.infer<typeof ordonnanceSchema>;
