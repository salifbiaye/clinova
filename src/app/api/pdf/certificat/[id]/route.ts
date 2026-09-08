import { NextResponse } from "next/server";
import { requireCabinetSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { renderPdf } from "@/lib/pdf";
import { getCertificatForPdf } from "@/features/certificats/queries";
import { renderCertificatPdf } from "@/features/certificats/pdf-template";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await requireCabinetSession();

  const certificat = await getCertificatForPdf(session, id);
  if (!certificat) return NextResponse.json({ error: "Introuvable" }, { status: 404 });

  const cabinet = await prisma.cabinet.findUniqueOrThrow({ where: { id: session.user.cabinetId } });

  const html = renderCertificatPdf({
    cabinet,
    patient: certificat.patient,
    date: certificat.date,
    type: certificat.type,
    texte: certificat.texte,
    dateDebut: certificat.dateDebut,
    dateFin: certificat.dateFin,
    medecinName: certificat.medecinName,
    signatureImage: certificat.signatureImage,
  });
  const pdf = await renderPdf(html);

  return new NextResponse(new Uint8Array(pdf), {
    headers: {
      "Content-Type": "application/pdf",
      // attachment (pas inline) : sur mobile en PWA installée, ouvrir un PDF dans un nouvel onglet
      // est bloqué/inconsistant (pas de barre d'onglets en mode standalone) — un téléchargement
      // natif contourne entièrement le problème, sans dépendre d'un nouveau contexte de navigation.
      "Content-Disposition": `attachment; filename="certificat-${certificat.patient.nom}-${id}.pdf"`,
    },
  });
}
