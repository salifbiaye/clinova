import { z } from "zod";

// Un utilisateur créé depuis un cabinet est toujours SECRETAIRE : le médecin (propriétaire
// unique du cabinet) ne peut créer que des secrétaires, jamais un autre médecin ni un admin.
export const createUserSchema = z.object({
  name: z.string().trim().min(1, "Le nom est requis"),
  email: z.string().trim().toLowerCase().email("Adresse email invalide"),
  password: z.string().min(8, "Le mot de passe doit contenir au moins 8 caractères"),
});

export type CreateUserInput = z.infer<typeof createUserSchema>;

export const updateUserProfileSchema = z.object({
  userId: z.string().min(1),
  name: z.string().trim().min(1, "Le nom est requis"),
  email: z.string().trim().toLowerCase().email("Adresse email invalide"),
  image: z.string().nullable().optional(),
});

export type UpdateUserProfileInput = z.infer<typeof updateUserProfileSchema>;
