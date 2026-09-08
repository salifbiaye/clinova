"use server";

import { requireSession, requireRole } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { updateSignatureSchema, type UpdateSignatureInput } from "./schema";

export async function updateSignature(input: UpdateSignatureInput) {
  const session = await requireSession();
  requireRole(session, ["MEDECIN"]);
  const data = updateSignatureSchema.parse(input);

  await prisma.user.update({
    where: { id: session.user.id },
    data: { signatureImage: data.image },
  });
}

export async function getMySignature(): Promise<string | null> {
  const session = await requireSession();
  requireRole(session, ["MEDECIN"]);
  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { signatureImage: true },
  });
  return user?.signatureImage ?? null;
}
