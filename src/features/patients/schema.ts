import { z } from "zod";

export const GROUPES_SANGUINS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"] as const;

export const SITUATIONS_MATRIMONIALES = ["Célibataire", "Marié(e)", "En couple", "Divorcé(e)", "Veuf(ve)"] as const;

export const patientSchema = z.object({
  prenom: z.string().trim().min(1, "Le prénom est requis"),
  nom: z.string().trim().min(1, "Le nom est requis"),
  dateNaissance: z.string().trim().optional().or(z.literal("")),
  sexe: z.enum(["F", "M", "A"]).optional().or(z.literal("")),
  telephone: z.string().trim().optional().or(z.literal("")),
  adresse: z.string().trim().optional().or(z.literal("")),
  allergies: z.string().trim().optional().or(z.literal("")),
  antecedents: z.string().trim().optional().or(z.literal("")),
  traitementsEnCours: z.string().trim().optional().or(z.literal("")),
  groupeSanguin: z.enum(GROUPES_SANGUINS).optional().or(z.literal("")),
  contactUrgenceNom: z.string().trim().optional().or(z.literal("")),
  contactUrgenceTelephone: z.string().trim().optional().or(z.literal("")),
  avatarImage: z.string().nullable().optional(),
  profession: z.string().trim().max(100).optional().or(z.literal("")),
  situationMatrimoniale: z.enum(SITUATIONS_MATRIMONIALES).optional().or(z.literal("")),
  email: z.string().trim().email("Adresse email invalide").optional().or(z.literal("")),
  cliniqueId: z.string().optional().or(z.literal("")),
  antecedentsChirurgicaux: z.string().trim().optional().or(z.literal("")),
  antecedentsObstetricaux: z.string().trim().optional().or(z.literal("")),
});

export type PatientInput = z.infer<typeof patientSchema>;

/** Forme telle que renvoyée par Prisma/queries.ts (champs nullable), utilisée pour préremplir le formulaire d'édition. */
export type PatientRecord = {
  id: string;
  prenom: string;
  nom: string;
  dateNaissance: Date | string | null;
  sexe: string | null;
  telephone: string | null;
  adresse: string | null;
  allergies: string | null;
  antecedents: string | null;
  traitementsEnCours: string | null;
  groupeSanguin: string | null;
  contactUrgenceNom: string | null;
  contactUrgenceTelephone: string | null;
  avatarImage: string | null;
  profession: string | null;
  situationMatrimoniale: string | null;
  email: string | null;
  cliniqueId: string | null;
  antecedentsChirurgicaux: string | null;
  antecedentsObstetricaux: string | null;
};

export const consultationSchema = z.object({
  motif: z.string().trim().min(1, "Le motif est requis"),
  notes: z.string().trim().optional().or(z.literal("")),
  poids: z.string().trim().optional().or(z.literal("")),
  taille: z.string().trim().optional().or(z.literal("")),
});

export type ConsultationInput = z.infer<typeof consultationSchema>;
