import { writeFileSync } from "node:fs";
process.env.BETTER_AUTH_URL = "http://localhost:3001";
const { renderEmail } = await import("../src/lib/email-template.ts");
writeFileSync(".tmp-mail/creds.html", renderEmail({
  preheader: "x", title: "Bienvenue, Dr Anna Diop",
  paragraphs: ["Un compte vous a été créé sur ObstetiCare pour Cabinet Diop. Voici vos identifiants de connexion."],
  details: [{ label: "Email", value: "anna@exemple.com" }, { label: "Mot de passe temporaire", value: "Xk9-pL2m-Qw7r", mono: true }],
  button: { label: "Se connecter", url: "http://localhost:3001/login" },
  note: "Ce mot de passe est temporaire : changez-le dès votre première connexion.",
}).replace('<img src=', '<img src=').replace(/<td style="padding-right:12px[^]*?<\/td>/, '<td style="padding-right:12px;vertical-align:middle;"><img src="http://localhost:3001/logo.png" width="44" /></td>'));
