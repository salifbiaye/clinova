import { renderPdfDocument, esc, type CabinetInfo, type PatientInfo } from "@/lib/pdf-document";
import type { Medicament } from "./schema";

export function renderOrdonnancePdf({
  cabinet,
  patient,
  date,
  medicaments,
  medecinName,
  signatureImage,
}: {
  cabinet: CabinetInfo;
  patient: PatientInfo;
  date: Date | string;
  medicaments: Medicament[];
  medecinName?: string;
  signatureImage?: string | null;
}): string {
  const bodyHtml = `
    <div style="display:flex;flex-direction:column;gap:20px;">
      ${medicaments
        .map(
          (m, i) => `
        <div>
          <div style="font-weight:700;font-size:14.5px;">${i + 1}. ${esc(m.nom)}${m.dosage ? ` — ${esc(m.dosage)}` : ""}</div>
          <div style="font-size:13px;color:#333;margin-left:18px;margin-top:3px;">${esc(m.posologie || "")}${m.duree ? ` — pendant ${esc(m.duree)}` : ""}</div>
        </div>`
        )
        .join("")}
    </div>
  `;

  return renderPdfDocument({
    title: "Ordonnance",
    cabinet,
    patient,
    date,
    bodyHtml,
    footerNote: "Prière de rapporter cette ordonnance à la prochaine consultation.",
    medecinName,
    signatureImage,
  });
}
