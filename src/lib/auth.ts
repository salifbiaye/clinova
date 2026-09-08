import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { prisma } from "@/lib/prisma";
import { sendMail } from "@/lib/mailer";

export const auth = betterAuth({
  database: prismaAdapter(prisma, { provider: "postgresql" }),
  // Autorise l'accès depuis le téléphone en dev (IP LAN), en plus de BETTER_AUTH_URL — jamais en
  // production, où seul BETTER_AUTH_URL doit compter. On liste explicitement localhost aussi
  // (pas seulement l'IP LAN) pour ne pas dépendre du fallback interne de Better Auth.
  trustedOrigins:
    process.env.NODE_ENV === "production"
      ? []
      : ["http://localhost:3000", "http://192.168.1.42:3000"],
  rateLimit: {
    // Protège notamment /sign-in/email (3 tentatives / 10s par IP, règle intégrée à Better Auth)
    // contre le brute-force, même en développement.
    enabled: true,
  },
  emailAndPassword: {
    enabled: true,
    disableSignUp: true,
    resetPasswordTokenExpiresIn: 60 * 60, // 1 heure
    sendResetPassword: async ({ user, url }) => {
      await sendMail({
        to: user.email,
        subject: "Réinitialisation de votre mot de passe — Clinova",
        html: `
          <p>Bonjour ${user.name},</p>
          <p>Une demande de réinitialisation de mot de passe a été effectuée pour votre compte.</p>
          <p><a href="${url}">Cliquez ici pour choisir un nouveau mot de passe</a> (lien valable 1 heure).</p>
          <p>Si vous n'êtes pas à l'origine de cette demande, ignorez cet email.</p>
        `,
      });
    },
  },
  session: {
    expiresIn: 60 * 60 * 24 * 7, // 7 jours
    updateAge: 60 * 60 * 24, // rafraîchi si l'utilisateur revient après 1 jour
    // cookieCache désactivé : il embarque tout l'objet user (y compris le champ standard `image`)
    // dans le cookie de session. Un avatar en base64 (jusqu'à ~250 Ko) dépasse alors la taille
    // d'en-tête HTTP acceptée par le serveur → 431 Request Header Fields Too Large sur toutes les
    // pages, y compris après reconnexion. Sans cache, chaque requête relit la session en base
    // (coût négligeable à cette échelle), et le cookie ne contient plus qu'un jeton court.
  },
  user: {
    additionalFields: {
      role: {
        type: "string",
        required: true,
        input: false,
      },
      cabinetId: {
        type: "string",
        required: false,
        input: false,
      },
    },
  },
  databaseHooks: {
    session: {
      create: {
        after: async (session) => {
          const user = await prisma.user.findUnique({
            where: { id: session.userId },
            select: { cabinetId: true },
          });
          if (!user || !user.cabinetId) return; // SUPER_ADMIN sans cabinet : pas d'audit (log par cabinet uniquement)
          await prisma.auditLog.create({
            data: {
              cabinetId: user.cabinetId,
              userId: session.userId,
              action: "connexion",
              entity: "Session",
              entityId: session.id,
            },
          });
        },
      },
    },
  },
});
