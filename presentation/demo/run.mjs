// Démo vidéo ObstetiCare — le parcours du Dr Anna Dia (mode clair, ordinateur puis mobile).
//
// Chaque scène est enregistrée dans son propre dossier (.frames/NN-nom) : on peut rejouer une scène
// sans tout refaire. L'encodage final fusionne les scènes dans l'ordre.
//
//   DEMO_ADMIN_EMAIL=… DEMO_ADMIN_PASSWORD=… node presentation/demo/run.mjs            (toutes les scènes + encodage)
//   … node presentation/demo/run.mjs 05 06                                             (seulement ces scènes)
//   node presentation/demo/run.mjs encode                                              (encodage seul)
//
// Le compte du médecin de démonstration est généré au premier passage et noté dans
// presentation/demo/demo-accounts.local.json (ignoré par git).
import { existsSync, readFileSync, writeFileSync, readdirSync } from "node:fs";
import { randomBytes } from "node:crypto";
import {
  launch, goto, click, clickText, findText, fill, setValue, select, toggle, shot, sleep,
  Recorder, encode, mergeScenes, BASE, waitText, deleteAllPatients,
} from "./lib.mjs";

const ROOT = "presentation/demo/.frames";
const ACCOUNTS = "presentation/demo/demo-accounts.local.json";

function accounts() {
  if (existsSync(ACCOUNTS)) return JSON.parse(readFileSync(ACCOUNTS, "utf8"));
  const acc = { doctorEmail: "anna.dia@obsteticare.test", doctorPassword: "Demo-" + randomBytes(6).toString("base64url") };
  writeFileSync(ACCOUNTS, JSON.stringify(acc, null, 2));
  return acc;
}
const ACC = accounts();
const ADMIN = { email: process.env.DEMO_ADMIN_EMAIL, password: process.env.DEMO_ADMIN_PASSWORD };

// Données de la démo — inspirées du dossier du Dr Anna (cliniques réelles de ses consultations).
const CLINIQUES = ["Clinique Raby", "Croix Bleue", "Internationale", "La Madeleine", "Amitié"];
const PATIENTS = [
  { prenom: "Aminata", nom: "Sow", naissance: "1994-05-12", tel: "771234567", clinique: "Clinique Raby", profession: "Enseignante", situation: "Marié(e)", groupe: "O+" },
  { prenom: "Fatou", nom: "Ndiaye", naissance: "1990-09-03", tel: "776543210", clinique: "Croix Bleue", profession: "Commerçante", situation: "Marié(e)", groupe: "A+" },
  { prenom: "Mariama", nom: "Ba", naissance: "1998-01-22", tel: "781112233", clinique: "Internationale", profession: "Étudiante", situation: "Célibataire", groupe: "B+" },
  { prenom: "Khady", nom: "Diop", naissance: "1987-11-30", tel: "775556677", clinique: "La Madeleine", profession: "Infirmière", situation: "Marié(e)", groupe: "AB+" },
  { prenom: "Awa", nom: "Fall", naissance: "1995-07-08", tel: "709998877", clinique: "Amitié", profession: "Couturière", situation: "Marié(e)", groupe: "O-" },
];

// ───────────────────────── Aides de session ─────────────────────────
async function logoutHard(page) {
  const cookies = await page.cookies(BASE);
  if (cookies.length) await page.deleteCookie(...cookies);
}
async function login(page, email, password, { typed = false } = {}) {
  await goto(page, "/login");
  await fill(page, "Email", email, { delay: typed ? 45 : 0 });
  await fill(page, "Mot de passe", password, { delay: typed ? 45 : 0 });
  await clickText(page, "Se connecter");
  await page.waitForNavigation({ waitUntil: "networkidle2", timeout: 60000 }).catch(() => {});
  await sleep(800);
  if (page.url().includes("/login")) throw new Error("Connexion refusée pour " + email);
}
async function asDoctor(page) {
  await logoutHard(page);
  await login(page, ACC.doctorEmail, ACC.doctorPassword);
}
async function asAdmin(page) {
  await logoutHard(page);
  await login(page, ADMIN.email, ADMIN.password);
}
/** Compile les pages à l'avance (Next en mode dev) pour que la vidéo n'attende jamais. */
async function warm(page, paths) {
  for (const p of paths) await goto(page, p).catch(() => {});
}

async function next(page) {
  await clickText(page, "Suivant");
  await sleep(700);
}

async function createPatient(page, p, { fast = false } = {}) {
  const d = fast ? 0 : 40;
  await goto(page, "/patients/new");
  await fill(page, "Prénom *", p.prenom, { delay: d });
  await fill(page, "Nom *", p.nom, { delay: d });
  await setValue(page, "Date de naissance", p.naissance);
  await select(page, "Situation matrimoniale", p.situation);
  await fill(page, "Profession", p.profession, { delay: d });
  await next(page);
  await fill(page, "Téléphone", p.tel, { delay: d });
  await select(page, "Clinique", p.clinique);
  await next(page);
  await select(page, "Groupe sanguin", p.groupe);
  if (!fast) await fill(page, "Antécédents médicaux", "RAS", { delay: d });
  await clickText(page, "Créer le dossier");
  await page.waitForFunction(() => /\/patients\/[^/]+$/.test(location.pathname) && !location.pathname.endsWith("/new"), { timeout: 30000 });
  await sleep(fast ? 300 : 1500);
}

async function openPatient(page, fullName) {
  await goto(page, "/patients");
  await clickText(page, fullName, { tag: "a" });
  await page.waitForFunction(() => /\/patients\/[^/]+$/.test(location.pathname), { timeout: 30000 });
  await sleep(900);
}

function tomorrow() {
  const d = new Date(Date.now() + 24 * 3600 * 1000);
  return d.toISOString().slice(0, 10);
}

// ───────────────────────── Scènes ─────────────────────────
const SCENES = {
  async "01-intro"(page, rec) {
    await logoutHard(page);
    await goto(page, "/login");
    rec.caption("ObstetiCare — la gestion du cabinet et du suivi obstétrical, en toute confidentialité.");
    await sleep(3500);
    rec.caption("Le super administrateur se connecte pour ouvrir le cabinet du Dr Anna Dia.");
    await fill(page, "Email", ADMIN.email, { delay: 45 });
    await fill(page, "Mot de passe", ADMIN.password, { delay: 45 });
    await clickText(page, "Se connecter");
    await page.waitForNavigation({ waitUntil: "networkidle2", timeout: 60000 }).catch(() => {});
    await sleep(2500);
  },

  async "02-cabinet"(page, rec) {
    rec.pause();
    await asAdmin(page);
    await warm(page, ["/super-admin/cabinets", "/super-admin/cabinets/new"]);
    await goto(page, "/super-admin/dashboard");
    rec.resume();
    rec.caption("Création du cabinet en deux étapes : d'abord le cabinet…");
    await clickText(page, "Cabinets", { tag: "a" });
    await sleep(1200);
    await clickText(page, "Nouveau cabinet");
    await page.waitForFunction(() => location.pathname.endsWith("/cabinets/new"));
    await sleep(1000);
    await fill(page, "Nom du cabinet *", "Cabinet du Dr Anna Dia");
    await fill(page, "Médecin (ex. Dr Nom) *", "Dr Anna Dia");
    await fill(page, "Spécialité *", "Gynécologie-obstétrique");
    await fill(page, "Ville *", "Dakar");
    await fill(page, "Téléphone", "338250000");
    await fill(page, "Adresse", "Point E, rue de Fatick");
    await next(page);
    rec.caption("… puis le compte de connexion du médecin, avec un mot de passe temporaire.");
    await fill(page, "Email *", ACC.doctorEmail);
    await fill(page, "Mot de passe *", ACC.doctorPassword, { delay: 25 });
    await sleep(600);
    await clickText(page, "Créer le cabinet");
    await waitText(page, "Cabinet créé", "h2", 90000);
    rec.caption("Le cabinet est prêt : les identifiants sont affichés une seule fois et envoyés par email.");
    await sleep(3500);
    await clickText(page, "Fermer");
    await sleep(2000);
  },

  async "03-premiere-connexion"(page, rec) {
    rec.pause();
    await asDoctor(page);
    await warm(page, ["/settings", "/settings?tab=cliniques", "/patients", "/patients/new", "/agenda", "/ordonnances", "/certificats", "/dashboard"]);
    await logoutHard(page);
    await goto(page, "/login");
    rec.resume();
    rec.caption("Le Dr Anna Dia se connecte à son espace.");
    await fill(page, "Email", ACC.doctorEmail, { delay: 40 });
    await fill(page, "Mot de passe", ACC.doctorPassword, { delay: 40 });
    await clickText(page, "Se connecter");
    await page.waitForNavigation({ waitUntil: "networkidle2", timeout: 60000 }).catch(() => {});
    await sleep(2500);
  },

  async "04-parametres"(page, rec) {
    rec.pause();
    await asDoctor(page);
    await goto(page, "/dashboard");
    rec.resume();
    rec.caption("Dans les paramètres, elle active le module obstétrique de son cabinet.");
    await clickText(page, "Cabinet", { tag: "aside a", exact: true });
    await sleep(1200);
    await toggle(page, "Module obstétrique");
    await sleep(500);
    await clickText(page, "Enregistrer");
    await sleep(1800);
    rec.caption("Puis elle déclare les cliniques où elle consulte.");
    await clickText(page, "Cliniques", { tag: "a, [role=tab]" });
    await sleep(1200);
    for (const [i, nom] of CLINIQUES.entries()) {
      const live = i < 2;
      if (!live) rec.pause();
      await clickText(page, "Ajouter une clinique");
      await sleep(500);
      await fill(page, "Nom de la clinique", nom, { delay: live ? 45 : 0 });
      const colors = await page.$$('button[aria-label^="Couleur"]');
      if (colors[i]) await click(page, colors[i], { pause: 200 });
      await clickText(page, "Enregistrer");
      await sleep(live ? 1500 : 900);
      if (!live) rec.resume();
    }
    rec.caption("Cinq cliniques : Raby, Croix Bleue, Internationale, La Madeleine et Amitié.");
    await sleep(3000);
  },

  async "05-patient"(page, rec) {
    rec.pause();
    await asDoctor(page);
    await deleteAllPatients(page);
    await goto(page, "/patients");
    rec.resume();
    rec.caption("Nouveau dossier patient : un formulaire en trois étapes, rattaché à une clinique.");
    await clickText(page, "Nouveau patient");
    await page.waitForFunction(() => location.pathname.endsWith("/patients/new"));
    await sleep(900);
    rec.caption("Les champs obligatoires sont vérifiés avant de passer à l'étape suivante.");
    await clickText(page, "Suivant");
    await sleep(1800);
    const p = PATIENTS[0];
    rec.caption("Nouveau dossier patient : un formulaire en trois étapes, rattaché à une clinique.");
    await fill(page, "Prénom *", p.prenom);
    await fill(page, "Nom *", p.nom);
    await setValue(page, "Date de naissance", p.naissance);
    await select(page, "Situation matrimoniale", p.situation);
    await fill(page, "Profession", p.profession);
    await next(page);
    await fill(page, "Téléphone", p.tel);
    await select(page, "Clinique", p.clinique);
    await fill(page, "Adresse", "Sacré-Cœur 3, Dakar");
    await next(page);
    await select(page, "Groupe sanguin", p.groupe);
    await fill(page, "Allergies connues", "Pénicilline");
    await fill(page, "Antécédents médicaux", "Anémie légère en 2023");
    await clickText(page, "Créer le dossier");
    await page.waitForFunction(() => /\/patients\/[^/]+$/.test(location.pathname) && !location.pathname.endsWith("/new"), { timeout: 30000 });
    rec.caption("Le dossier est créé : informations, dossier obstétrical, consultations, rendez-vous et pièces jointes en onglets.");
    await sleep(3500);
    // Les autres patientes sont saisies hors caméra.
    rec.pause();
    for (const other of PATIENTS.slice(1)) await createPatient(page, other, { fast: true });
    await goto(page, "/patients");
    rec.resume();
  },

  async "05b-filtres"(page, rec) {
    rec.pause();
    await asDoctor(page);
    await goto(page, "/patients");
    rec.resume();
    rec.caption("Les patientes se filtrent par clinique.");
    await sleep(1500);
    for (const t of ["Clinique Raby", "Croix Bleue", "La Madeleine", "Toutes"]) {
      await clickText(page, t, { tag: "[role=tablist] a, [role=tablist] button" });
      await sleep(1800);
    }
  },

  async "06-grossesse"(page, rec) {
    rec.pause();
    await asDoctor(page);
    await openPatient(page, "Aminata Sow");
    rec.resume();
    rec.caption("Dossier obstétrical : chaque grossesse est suivie de la consultation prénatale au post-partum.");
    await clickText(page, "Dossier obstétrical", { tag: "a, [role=tab]" });
    await sleep(1500);
    await clickText(page, "Nouvelle grossesse");
    await page.waitForFunction(() => location.pathname.endsWith("/grossesse/new"));
    await sleep(1000);
    await setValue(page, "Début du suivi", "2026-08-20");
    await setValue(page, "Dernières règles (DDR)", "2026-06-07");
    await setValue(page, "Terme prévu (DPA)", "2027-03-14");
    await fill(page, "Tension artérielle", "12/8");
    await fill(page, "Gestité (nb de grossesses) *", "2");
    await fill(page, "Parité (nb d'accouchements) *", "1");
    await fill(page, "Fausses couches", "0");
    await toggle(page, "Diabète gestationnel");
    await fill(page, "Suivi des échographies", "Écho T1 (12 SA) normale. Écho T2 (22 SA) : morphologie normale.");
    await next(page);
    rec.caption("L'accouchement et les enfants se complètent plus tard, le jour venu.");
    await sleep(1500);
    await next(page);
    await sleep(1200);
    await next(page);
    await sleep(1200);
    await clickText(page, "Créer la grossesse");
    await page.waitForFunction(() => location.search.includes("tab=obstetrique"), { timeout: 30000 });
    rec.caption("La grossesse apparaît avec ses points d'attention (ici le diabète gestationnel).");
    await sleep(3000);
  },

  async "07-consultation-rdv"(page, rec) {
    rec.pause();
    await asDoctor(page);
    await openPatient(page, "Aminata Sow");
    rec.resume();
    rec.caption("Consultation du jour : motif, mesures puis notes cliniques (chiffrées dans la base).");
    await clickText(page, "Consultations", { tag: "a, [role=tab]" });
    await sleep(1200);
    await clickText(page, "Ajouter");
    await page.waitForFunction(() => location.pathname.endsWith("/consultations/new"));
    await sleep(900);
    await select(page, "Motif *", "Consultation de suivi");
    await fill(page, "Poids (kg)", "68.5");
    await fill(page, "Taille (cm)", "165");
    await next(page);
    await fill(page, "Notes cliniques", "28 SA. TA 12/8. Glycémie à jeun à contrôler. Mouvements actifs fœtaux perçus.", { delay: 22 });
    await clickText(page, "Enregistrer la consultation");
    await page.waitForFunction(() => location.search.includes("tab=consultations"), { timeout: 30000 });
    await sleep(2500);
    rec.caption("Rendez-vous de contrôle, planifié directement depuis la fiche : la patiente est déjà choisie.");
    await clickText(page, "Rendez-vous", { tag: "a, [role=tab]" });
    await sleep(1200);
    await clickText(page, "Planifier");
    await page.waitForFunction(() => location.pathname.endsWith("/agenda/new"));
    await sleep(1000);
    await setValue(page, "Date *", tomorrow());
    await setValue(page, "Heure *", "10:30");
    await select(page, "Durée", "45 min");
    await next(page);
    await fill(page, "Notes (facultatif)", "Contrôle glycémie + écho de croissance.", { delay: 30 });
    await clickText(page, "Créer le rendez-vous");
    await page.waitForFunction(() => location.search.includes("tab=rendez-vous"), { timeout: 30000 });
    await sleep(3000);
  },

  async "08-documents"(page, rec) {
    rec.pause();
    await asDoctor(page);
    await openPatient(page, "Aminata Sow");
    rec.resume();
    rec.caption("Ordonnance en quelques secondes, avec sa signature et son cachet, en PDF.");
    await clickText(page, "Faire une ordonnance");
    await page.waitForFunction(() => location.pathname.startsWith("/ordonnances"));
    await sleep(1500);
    await fill(page, "Médicament", "Acide folique");
    await fill(page, "Dosage", "5 mg");
    await fill(page, "Posologie", "1 comprimé par jour");
    await fill(page, "Durée", "3 mois");
    await clickText(page, "Générer le PDF");
    await sleep(3500);
    rec.caption("Certificats et ordonnances sont regroupés avec leur historique.");
    await clickText(page, "Historique", { tag: "a, [role=tab]" });
    await sleep(3000);
  },

  async "09-agenda-dashboard"(page, rec) {
    rec.pause();
    await asDoctor(page);
    await goto(page, "/dashboard");
    rec.resume();
    rec.caption("L'agenda du cabinet, jour par jour ou à la semaine.");
    await clickText(page, "Agenda", { tag: "a" });
    await sleep(1500);
    await click(page, await page.$('button[aria-label="Période suivante"]'));
    await sleep(1800);
    const rdv = await findText(page, "Aminata", "button, a, div[role=button]").catch(() => null);
    if (rdv) {
      await click(page, rdv);
      await sleep(2500);
      await page.keyboard.press("Escape");
      await sleep(800);
    }
    await clickText(page, "Semaine");
    await sleep(2500);
    rec.caption("Le tableau de bord résume l'activité du cabinet.");
    await clickText(page, "Tableau de bord", { tag: "a" });
    await sleep(4000);
  },

  async "10-mobile"(page, rec) {
    rec.pause();
    await asDoctor(page);
    await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
    await warm(page, ["/dashboard", "/patients", "/account"]);
    await goto(page, "/dashboard");
    rec.resume();
    rec.caption("Sur téléphone, ObstetiCare s'utilise comme une application, avec sa barre de navigation.");
    await sleep(2500);
    await page.evaluate(() => window.scrollTo({ top: 600, behavior: "smooth" }));
    await sleep(1500);
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: "smooth" }));
    await sleep(800);
    await clickText(page, "Patients", { tag: "nav a" });
    await sleep(1800);
    await clickText(page, "Aminata Sow", { tag: "a" });
    await sleep(2200);
    await page.evaluate(() => window.scrollTo({ top: 400, behavior: "smooth" }));
    await sleep(1800);
    await clickText(page, "Documents", { tag: "nav button" });
    await sleep(2200);
    await page.keyboard.press("Escape");
    await sleep(600);
    await clickText(page, "Agenda", { tag: "nav a" });
    await sleep(2500);
    rec.caption("ObstetiCare — le suivi de vos patientes, de la première consultation à l'accouchement.");
    await sleep(4000);
    await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
  },
};

// ───────────────────────── Exécution ─────────────────────────
const args = process.argv.slice(2);
const names = Object.keys(SCENES);

if (args[0] !== "encode") {
  if (!ADMIN.email || !ADMIN.password) throw new Error("DEMO_ADMIN_EMAIL / DEMO_ADMIN_PASSWORD requis.");
  const wanted = args.length ? names.filter((n) => args.some((a) => n.startsWith(a))) : names;
  const { browser, page } = await launch();
  for (const name of wanted) {
    console.log("▶ scène", name);
    const rec = new Recorder(`${ROOT}/${name}`);
    await rec.attach(page);
    try {
      await SCENES[name](page, rec);
    } catch (e) {
      await shot(page, "erreur-" + name);
      await rec.stop();
      await browser.close();
      console.error("✖ échec scène", name, ":", e.message, "@", page.url(), e.stack?.split("\n").slice(1, 4).join(" / "));
      process.exit(1);
    }
    await rec.stop();
    console.log("  ✓", rec.frames.length, "images");
  }
  await browser.close();
  if (args.length) process.exit(0);
}

const done = readdirSync(ROOT).filter((d) => names.includes(d)).sort();
mergeScenes(ROOT, done);
console.log("Encodage de", done.length, "scènes…");
const out = await encode(ROOT, "presentation/demo/ObstetiCare-demo");
console.log("Vidéo :", out);
