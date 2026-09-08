import "server-only";
import { mkdir, readFile, writeFile, unlink } from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import { encryptBuffer, decryptBuffer } from "@/lib/crypto/envelope";

const STORAGE_DIR = process.env.ATTACHMENTS_DIR ?? path.join(process.cwd(), "storage", "attachments");

/** Chiffre et écrit un fichier sur disque sous STORAGE_DIR/<cabinetId>/<uuid>. Retourne le chemin relatif à stocker en base. */
export async function saveEncryptedAttachment(
  cabinetId: string,
  dek: Buffer,
  fileBuffer: Buffer
): Promise<string> {
  const dir = path.join(STORAGE_DIR, cabinetId);
  await mkdir(dir, { recursive: true });
  const relativePath = path.join(cabinetId, crypto.randomUUID());
  const encoded = encryptBuffer(fileBuffer, dek, Buffer.from(cabinetId, "utf8"));
  await writeFile(path.join(STORAGE_DIR, relativePath), Buffer.from(encoded, "base64"));
  return relativePath;
}

export async function readDecryptedAttachment(
  cabinetId: string,
  dek: Buffer,
  relativePath: string
): Promise<Buffer> {
  const raw = await readFile(path.join(STORAGE_DIR, relativePath));
  return decryptBuffer(raw.toString("base64"), dek, Buffer.from(cabinetId, "utf8"));
}

export async function deleteAttachmentFile(relativePath: string): Promise<void> {
  await unlink(path.join(STORAGE_DIR, relativePath)).catch(() => {});
}
