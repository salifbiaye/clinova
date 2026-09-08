import { NextResponse } from "next/server";
import { requireCabinetSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { renderPdf } from "@/lib/pdf";
import { getOrdonnanceForPdf } from "@/features/ordonnances/queries";
import { renderOrdonnancePdf } from "@/features/ordonnances/pdf-template";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await requireCabinetSession();

  const ordonnance = await getOrdonnanceForPdf(session, id);
  if (!ordonnance) return NextResponse.json({ error: "Introuvable" }, { status: 404 });

  const cabinet = await prisma.cabinet.findUniqueOrThrow({ where: { id: session.user.cabinetId } });

  const html = renderOrdonnancePdf({
    cabinet,
    patient: ordonnance.patient,
    date: ordonnance.date,
    medicaments: ordonnance.medicaments,
    medecinName: ordonnance.medecinName,
    signatureImage: ordonnance.signatureImage,
  });
  const pdf = await renderPdf(html);

  return new NextResponse(new Uint8Array(pdf), {
    headers: {
      "Content-Type": "application/pdf",
      // attachment (pas inline) : sur mobile en PWA installée, ouvrir un PDF dans un nouvel onglet
      // est bloqué/inconsistant (pas de barre d'onglets en mode standalone) — un téléchargement
      // natif contourne entièrement le problème, sans dépendre d'un nouveau contexte de navigation.
      "Content-Disposition": `attachment; filename="ordonnance-${ordonnance.patient.nom}-${id}.pdf"`,
    },
  });
}
