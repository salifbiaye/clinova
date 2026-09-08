import { z } from "zod";

const MAX_SIGNATURE_BASE64_LENGTH = 400_000; // ~300 Ko décodé, large marge pour un scan signature/cachet

export const updateSignatureSchema = z.object({
  image: z
    .string()
    .regex(/^data:image\/(png|jpeg|jpg|webp);base64,/, "Format d'image non supporté (PNG, JPEG ou WebP attendu)")
    .max(MAX_SIGNATURE_BASE64_LENGTH, "Image trop lourde (300 Ko maximum)")
    .nullable(),
});

export type UpdateSignatureInput = z.infer<typeof updateSignatureSchema>;
