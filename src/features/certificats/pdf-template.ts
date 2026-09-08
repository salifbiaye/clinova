import { renderPdfDocument, esc, type CabinetInfo, type PatientInfo } from "@/lib/pdf-document";
import { fmtDate } from "@/lib/format";
import { certTypeLabel } from "./schema";

export function renderCertificatPdf({
  cabinet,
  patient,
  date,
  type,
  texte,
  dateDebut,
  dateFin,
  medecinName,
  signatureImage,
}: {
  cabinet: CabinetInfo;
  patient: PatientInfo;
  date: Date | string;
  type: string;
  texte: string;
  dateDebut?: Date | string | null;
  dateFin?: Date | string | null;
  medecinName?: string;
  signatureImage?: string | null;
}): string {
  const bodyHtml = `
    <div style="font-size:13.5px;line-height:1.8;white-space:pre-wrap;">${esc(texte)}</div>
    ${
      type === "arret_travail" && dateDebut
        ? `<div style="margin-top:12px;font-size:13.5px;">Dur&eacute;e de l'arr&ecirc;t : du ${fmtDate(dateDebut)}${dateFin ? ` au ${fmtDate(dateFin)}` : ""}, sauf complications.</div>`
        : ""
    }
    ${
      type === "repos" && dateDebut
        ? `<div style="margin-top:12px;font-size:13.5px;">Dur&eacute;e du repos : du ${fmtDate(dateDebut)}${dateFin ? ` au ${fmtDate(dateFin)}` : ""}, sauf complications.</div>`
        : ""
    }
    <div style="margin-top:18px;font-size:13.5px;">Certificat &eacute;tabli &agrave; la demande de l'int&eacute;ress&eacute;(e) et remis en main propre pour faire valoir ce que de droit.</div>
  `;

  return renderPdfDocument({
    title: certTypeLabel(type),
    cabinet,
    patient,
    date,
    bodyHtml,
    medecinName,
    signatureImage,
  });
}
