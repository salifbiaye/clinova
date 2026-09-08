import { fmtDate, age } from "@/lib/format";

export type CabinetInfo = {
  nom: string;
  medecin: string;
  specialite: string;
  adresse: string;
  ville: string;
  telephone: string;
  ordreNum: string | null;
  autorisationNum: string | null;
};

export type PatientInfo = {
  nom: string;
  prenom: string;
  dateNaissance: Date | string | null;
};

function esc(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function renderPdfDocument({
  title,
  cabinet,
  patient,
  date,
  bodyHtml,
  footerNote,
  medecinName,
  signatureImage,
}: {
  title: string;
  cabinet: CabinetInfo;
  patient: PatientInfo;
  date: Date | string;
  bodyHtml: string;
  footerNote?: string;
  /** Nom du médecin ayant réellement émis le document (peut différer de cabinet.medecin en multi-médecin). */
  medecinName?: string;
  /** Scan signature + cachet du médecin, en data URL base64. */
  signatureImage?: string | null;
}): string {
  const patientAge = age(patient.dateNaissance);
  const naissance =
    patient.dateNaissance && patientAge !== null
      ? ` — né(e) le ${fmtDate(patient.dateNaissance)} (${patientAge} ans)`
      : "";

  return `<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8" />
<style>
  @page { size: A4; margin: 0; }
  * { box-sizing: border-box; }
  body {
    font-family: Georgia, 'Times New Roman', serif;
    color: #111;
    margin: 0;
    padding: 55px 60px;
    font-size: 13px;
    line-height: 1.5;
    min-height: 297mm;
    display: flex;
    flex-direction: column;
  }
  .body-font { font-family: -apple-system, 'Segoe UI', Arial, sans-serif; }
  .header {
    display: flex;
    justify-content: space-between;
    border-bottom: 2px solid #16241C;
    padding-bottom: 16px;
  }
  .medecin-name { font-family: Georgia, serif; font-size: 21px; font-weight: 700; color: #16241C; }
  .muted { color: #444; font-size: 12px; }
  .muted-light { color: #666; font-size: 10.5px; }
  .cabinet-block { text-align: right; font-size: 11.5px; color: #444; }
  .cabinet-block .name { font-weight: 700; color: #16241C; }
  .patient-block { margin-top: 26px; font-size: 13px; }
  .emission { text-align: right; font-size: 12.5px; margin-top: -20px; color: #222; }
  .doc-title {
    margin-top: 30px;
    font-family: Georgia, serif;
    font-size: 17px;
    font-weight: 700;
    text-align: center;
    letter-spacing: 0.5px;
    text-transform: uppercase;
    color: #16241C;
  }
  .doc-body { margin-top: 26px; }
  .signature {
    /* Pousse la signature (et la note de bas de page) en bas de la page, quelle que soit la
       longueur du contenu — évite un document visuellement "coincé" en haut sur une page A4. */
    margin-top: auto;
    padding-top: 70px;
    text-align: right;
  }
  .signature-inner { display: inline-block; text-align: center; }
  .signature-label { font-size: 11.5px; color: #555; margin-bottom: 40px; }
  .signature-label.has-image { margin-bottom: 6px; }
  .signature-img { display: block; max-height: 90px; max-width: 220px; margin: 0 auto 4px; }
  .signature-name { border-top: 1px solid #999; padding-top: 4px; font-size: 12px; min-width: 170px; }
  .footer-note { margin-top: 40px; text-align: center; font-size: 11.5px; color: #666; font-style: italic; }
</style>
</head>
<body class="body-font">
  <div class="header">
    <div>
      <div class="medecin-name">${esc(cabinet.medecin)}</div>
      <div class="muted">${esc(cabinet.specialite)}</div>
      ${cabinet.ordreNum ? `<div class="muted-light">N&deg; Ordre National des M&eacute;decins du S&eacute;n&eacute;gal : ${esc(cabinet.ordreNum)}</div>` : ""}
      ${cabinet.autorisationNum ? `<div class="muted-light">Autorisation d'exercice n&deg; ${esc(cabinet.autorisationNum)}</div>` : ""}
    </div>
    <div class="cabinet-block">
      <div class="name">${esc(cabinet.nom)}</div>
      <div>${esc(cabinet.adresse)}</div>
      <div>${esc(cabinet.ville)}</div>
      <div>${esc(cabinet.telephone)}</div>
    </div>
  </div>

  <div class="patient-block">
    <strong>${esc(patient.prenom)} ${esc(patient.nom)}</strong>${naissance}
  </div>
  <div class="emission">${cabinet.ville ? `${esc(cabinet.ville)}, ` : ""}le ${fmtDate(date)}</div>

  <div class="doc-title">${esc(title)}</div>

  <div class="doc-body">${bodyHtml}</div>

  <div class="signature">
    <div class="signature-inner">
      <div class="signature-label${signatureImage ? " has-image" : ""}">Signature et cachet</div>
      ${signatureImage ? `<img class="signature-img" src="${esc(signatureImage)}" alt="" />` : ""}
      <div class="signature-name">${esc(medecinName ?? cabinet.medecin)}</div>
    </div>
  </div>

  ${footerNote ? `<div class="footer-note">${esc(footerNote)}</div>` : ""}
</body>
</html>`;
}

export { esc };
