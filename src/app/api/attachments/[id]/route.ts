import { NextResponse } from "next/server";
import { requireCabinetSession } from "@/lib/session";
import { getAttachmentForDownload } from "@/features/attachments/queries";
import { getCabinetDek } from "@/lib/crypto";
import { readDecryptedAttachment } from "@/lib/storage/attachments";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await requireCabinetSession();

  const attachment = await getAttachmentForDownload(session, id);
  if (!attachment) return NextResponse.json({ error: "Introuvable" }, { status: 404 });

  const dek = await getCabinetDek(session.user.cabinetId);
  const buffer = await readDecryptedAttachment(session.user.cabinetId, dek, attachment.cheminFichier);
  const filename = attachment.nom.replace(/[\r\n"]/g, "_");

  return new NextResponse(new Uint8Array(buffer), {
    headers: {
      "Content-Type": attachment.mimeType,
      "Content-Disposition": `attachment; filename="${filename}"`,
    },
  });
}
