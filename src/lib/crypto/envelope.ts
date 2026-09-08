import crypto from "node:crypto";

const ALGORITHM = "aes-256-gcm";
const IV_LENGTH = 12;
const AUTH_TAG_LENGTH = 16;
const DEK_LENGTH = 32;

export function getMasterKey(): Buffer {
  const hex = process.env.MASTER_KEY;
  if (!hex) throw new Error("MASTER_KEY is not set");
  const key = Buffer.from(hex, "hex");
  if (key.length !== DEK_LENGTH) {
    throw new Error("MASTER_KEY must decode to exactly 32 bytes (64 hex chars)");
  }
  return key;
}

export function encryptBuffer(plaintext: Buffer, key: Buffer, aad?: Buffer): string {
  const iv = crypto.randomBytes(IV_LENGTH);
  const cipher = crypto.createCipheriv(ALGORITHM, key, iv);
  if (aad) cipher.setAAD(aad);
  const ciphertext = Buffer.concat([cipher.update(plaintext), cipher.final()]);
  const authTag = cipher.getAuthTag();
  return Buffer.concat([iv, authTag, ciphertext]).toString("base64");
}

export function decryptBuffer(payload: string, key: Buffer, aad?: Buffer): Buffer {
  const raw = Buffer.from(payload, "base64");
  const iv = raw.subarray(0, IV_LENGTH);
  const authTag = raw.subarray(IV_LENGTH, IV_LENGTH + AUTH_TAG_LENGTH);
  const ciphertext = raw.subarray(IV_LENGTH + AUTH_TAG_LENGTH);
  const decipher = crypto.createDecipheriv(ALGORITHM, key, iv);
  if (aad) decipher.setAAD(aad);
  decipher.setAuthTag(authTag);
  return Buffer.concat([decipher.update(ciphertext), decipher.final()]);
}

/** Génère une nouvelle DEK (Data Encryption Key) aléatoire pour un cabinet. */
export function generateDek(): Buffer {
  return crypto.randomBytes(DEK_LENGTH);
}

/** Enveloppe une DEK avec la MASTER_KEY, pour stockage dans CabinetSecret.wrappedDek. */
export function wrapDek(dek: Buffer): string {
  return encryptBuffer(dek, getMasterKey());
}

/** Déballe une DEK enveloppée. */
export function unwrapDek(wrappedDek: string): Buffer {
  return decryptBuffer(wrappedDek, getMasterKey());
}
