import "server-only";
import nodemailer from "nodemailer";
import { renderEmail } from "@/lib/email-template";

function getTransport() {
  const host = process.env.SMTP_HOST || "smtp.gmail.com";
  const port = Number(process.env.SMTP_PORT) || 465;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  if (!user || !pass) {
    throw new Error(
      "SMTP_USER / SMTP_PASS ne sont pas configurés — impossible d'envoyer l'email. Voir .env.example."
    );
  }

  return nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass },
  });
}

/** Cause lisible d'un échec SMTP, à afficher au super administrateur ou au médecin (aucun secret). */
export function smtpReason(error: unknown): string {
  const e = error as { message?: string; code?: string; responseCode?: number };
  const msg = e?.message ?? "";
  if (msg.includes("ne sont pas configurés")) return "le serveur d'envoi (SMTP) n'est pas configuré : SMTP_USER et SMTP_PASS manquent dans le .env.";
  if (e?.code === "EAUTH" || e?.responseCode === 535)
    return "le serveur SMTP a refusé l'identifiant ou le mot de passe. Avec Gmail, il faut un « mot de passe d'application » (16 caractères), pas le mot de passe du compte.";
  if (["ECONNECTION", "ETIMEDOUT", "ESOCKET", "ECONNREFUSED", "EDNS"].includes(e?.code ?? ""))
    return "le serveur SMTP est injoignable (hôte, port ou réseau à vérifier).";
  if (e?.code === "EENVELOPE") return "l'adresse du destinataire a été refusée.";
  return "erreur du serveur SMTP" + (e?.code ? " (" + e.code + ")" : "") + ".";
}

export async function sendMail({
  to,
  subject,
  html,
}: {
  to: string;
  subject: string;
  html: string;
}): Promise<void> {
  const transport = getTransport();
  const from = process.env.SMTP_FROM || process.env.SMTP_USER;
  await transport.sendMail({ from, to, subject, html });
}

/**
 * Envoie les identifiants d'un nouveau compte par email. Best-effort : n'importe pas si le
 * SMTP n'est pas configuré ou échoue — le mot de passe reste de toute façon affiché une fois
 * dans l'UI (voir CreateUserModal / CreateCabinetModal) pour ne rien perdre si l'email échoue.
 */
export async function sendCredentialsEmail({
  to,
  name,
  password,
  context,
}: {
  to: string;
  name: string;
  password: string;
  /** Ex. "Cabinet Médical" ou "votre nouveau cabinet" — pour personnaliser le message. */
  context?: string;
}): Promise<{ sent: boolean; reason?: string }> {
  try {
    const appUrl = process.env.BETTER_AUTH_URL || "";
    await sendMail({
      to,
      subject: "Votre compte ObstetiCare a été créé",
      html: renderEmail({
        preheader: "Vos identifiants de connexion à ObstetiCare.",
        title: `Bienvenue, ${name}`,
        paragraphs: [
          `Un compte vous a été créé sur ObstetiCare${context ? ` pour ${context}` : ""}. Voici vos identifiants de connexion.`,
        ],
        details: [
          { label: "Email", value: to },
          { label: "Mot de passe temporaire", value: password, mono: true },
        ],
        button: appUrl ? { label: "Se connecter", url: `${appUrl}/login` } : undefined,
        note: "Ce mot de passe est temporaire : changez-le dès votre première connexion (menu de votre profil, en haut à droite).",
      }),
    });
    return { sent: true };
  } catch (error) {
    console.error("Échec de l'envoi de l'email d'identifiants", error);
    return { sent: false, reason: smtpReason(error) };
  }
}

/** Email de réinitialisation de mot de passe (lien à usage unique, valable 1 heure). */
export async function sendResetPasswordEmail({ to, name, url }: { to: string; name: string; url: string }) {
  await sendMail({
    to,
    subject: "Réinitialisation de votre mot de passe — ObstetiCare",
    html: renderEmail({
      preheader: "Choisissez un nouveau mot de passe pour votre compte ObstetiCare.",
      title: "Réinitialisez votre mot de passe",
      paragraphs: [
        `Bonjour ${name},`,
        "Une demande de réinitialisation de mot de passe a été effectuée pour votre compte. Cliquez sur le bouton ci-dessous pour en choisir un nouveau.",
      ],
      button: { label: "Choisir un nouveau mot de passe", url },
      note: "Ce lien est valable 1 heure. Si vous n'êtes pas à l'origine de cette demande, ignorez simplement cet email : votre mot de passe actuel reste inchangé.",
    }),
  });
}
