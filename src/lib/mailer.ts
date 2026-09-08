import "server-only";
import nodemailer from "nodemailer";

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
}): Promise<{ sent: boolean }> {
  try {
    const appUrl = process.env.BETTER_AUTH_URL || "";
    await sendMail({
      to,
      subject: "Votre compte Clinova a été créé",
      html: `
        <p>Bonjour ${name},</p>
        <p>Un compte vous a été créé sur Clinova${context ? ` pour ${context}` : ""}.</p>
        <p><strong>Email :</strong> ${to}<br/>
        <strong>Mot de passe temporaire :</strong> ${password}</p>
        <p>Ce mot de passe est temporaire — pensez à le changer dès votre première connexion (menu en haut à droite une fois connecté(e)).</p>
        ${appUrl ? `<p><a href="${appUrl}/login">Se connecter</a></p>` : ""}
      `,
    });
    return { sent: true };
  } catch (error) {
    console.error("Échec de l'envoi de l'email d'identifiants", error);
    return { sent: false };
  }
}
