import "server-only";

/** Échappe le texte injecté dans le HTML (noms, mots de passe… viennent de saisies utilisateur). */
export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

const BRAND = "#6A38DC";
const INK = "#1B2230";
const MUTED = "#5F6B80";
const LINE = "#E6EAEF";
const PAPER = "#FAFBFC";
const FONT = "-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif";

type EmailContent = {
  /** Texte d'aperçu affiché dans la liste de la boîte de réception. */
  preheader: string;
  title: string;
  /** Paragraphes (texte brut : échappé ici). */
  paragraphs: string[];
  /** Bloc d'informations clé/valeur (ex. identifiants). `mono` : police à chasse fixe, pour les mots de passe. */
  details?: { label: string; value: string; mono?: boolean }[];
  button?: { label: string; url: string };
  /** Petit texte sous le bouton (ex. "lien valable 1 heure"). */
  note?: string;
};

/**
 * Gabarit d'email aux couleurs d'ObstetiCare : mise en page en tableaux + styles en ligne, seule
 * approche supportée partout (Gmail, Outlook, Apple Mail). Le logo n'est inclus que si l'URL de
 * l'application est publique (https) : un email ne peut pas charger une image depuis localhost.
 */
export function renderEmail({ preheader, title, paragraphs, details, button, note }: EmailContent): string {
  const appUrl = process.env.BETTER_AUTH_URL || "";
  const logo = appUrl.startsWith("https://")
    ? `<img src="${escapeHtml(appUrl)}/logo.png" width="44" alt="" style="display:block;border:0;height:auto;" />`
    : "";

  const paragraphsHtml = paragraphs
    .map((p) => `<p style="margin:0 0 14px;font-size:15px;line-height:1.6;color:${INK};">${escapeHtml(p)}</p>`)
    .join("");

  const detailsHtml = details?.length
    ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:6px 0 20px;background:${PAPER};border:1px solid ${LINE};">
        ${details
          .map(
            (d) => `<tr><td style="padding:12px 16px;border-bottom:1px solid ${LINE};">
              <div style="font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:${MUTED};margin-bottom:4px;">${escapeHtml(d.label)}</div>
              <div style="font-size:${d.mono ? "17px" : "15px"};font-weight:600;color:${INK};${d.mono ? "font-family:'SFMono-Regular',Consolas,'Liberation Mono',monospace;letter-spacing:.04em;" : ""}overflow-wrap:anywhere;">${escapeHtml(d.value)}</div>
            </td></tr>`
          )
          .join("")}
      </table>`
    : "";

  const buttonHtml = button
    ? `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:8px 0 18px;"><tr>
        <td bgcolor="${BRAND}" style="background:${BRAND};">
          <a href="${escapeHtml(button.url)}" style="display:inline-block;padding:13px 28px;font-size:15px;font-weight:600;color:#ffffff;text-decoration:none;font-family:${FONT};">${escapeHtml(button.label)}</a>
        </td></tr></table>`
    : "";

  const noteHtml = note
    ? `<p style="margin:0 0 6px;font-size:13px;line-height:1.5;color:${MUTED};">${escapeHtml(note)}</p>`
    : "";

  return `<!doctype html>
<html lang="fr"><head><meta charset="utf-8" /><meta name="viewport" content="width=device-width,initial-scale=1" /><title>${escapeHtml(title)}</title></head>
<body style="margin:0;padding:0;background:${PAPER};font-family:${FONT};">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;">${escapeHtml(preheader)}</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${PAPER};padding:32px 12px;">
    <tr><td align="center">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;">
        <tr><td style="padding:0 0 18px;">
          <table role="presentation" cellpadding="0" cellspacing="0"><tr>
            ${logo ? `<td style="padding-right:12px;vertical-align:middle;">${logo}</td>` : ""}
            <td style="vertical-align:middle;font-size:20px;font-weight:700;letter-spacing:-.01em;color:${INK};">ObstetiCare</td>
          </tr></table>
        </td></tr>
        <tr><td style="background:#ffffff;border:1px solid ${LINE};border-top:4px solid ${BRAND};padding:32px 28px;">
          <h1 style="margin:0 0 18px;font-size:22px;line-height:1.3;font-weight:700;color:${INK};">${escapeHtml(title)}</h1>
          ${paragraphsHtml}
          ${detailsHtml}
          ${buttonHtml}
          ${noteHtml}
        </td></tr>
        <tr><td style="padding:18px 4px 0;font-size:12px;line-height:1.6;color:${MUTED};text-align:center;">
          Cet email a été envoyé automatiquement par ObstetiCare, votre espace de gestion de cabinet.<br />
          Merci de ne pas y répondre.
        </td></tr>
      </table>
    </td></tr>
  </table>
</body></html>`;
}
