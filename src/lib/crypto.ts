import "server-only";
import { prisma } from "@/lib/prisma";
import { encryptBuffer, decryptBuffer, unwrapDek } from "@/lib/crypto/envelope";

export { generateDek, wrapDek, unwrapDek } from "@/lib/crypto/envelope";

const dekCache = new Map<string, Buffer>();

/** Récupère (et met en cache pour la durée du process) la DEK en clair d'un cabinet. */
export async function getCabinetDek(cabinetId: string): Promise<Buffer> {
  const cached = dekCache.get(cabinetId);
  if (cached) return cached;

  const secret = await prisma.cabinetSecret.findUniqueOrThrow({
    where: { cabinetId },
  });
  const dek = unwrapDek(secret.wrappedDek);
  dekCache.set(cabinetId, dek);
  return dek;
}

/** Chiffre un champ sensible avec la DEK du cabinet, lié cryptographiquement au cabinetId via AAD. */
export function encryptField(plaintext: string, dek: Buffer, cabinetId: string): string {
  return encryptBuffer(Buffer.from(plaintext, "utf8"), dek, Buffer.from(cabinetId, "utf8"));
}

/** Déchiffre un champ sensible. Lève une erreur si le cabinetId ne correspond pas (AAD invalide). */
export function decryptField(ciphertext: string, dek: Buffer, cabinetId: string): string {
  return decryptBuffer(ciphertext, dek, Buffer.from(cabinetId, "utf8")).toString("utf8");
}

export function decryptFieldOrNull(
  ciphertext: string | null,
  dek: Buffer,
  cabinetId: string
): string | null {
  if (ciphertext === null) return null;
  return decryptField(ciphertext, dek, cabinetId);
}
