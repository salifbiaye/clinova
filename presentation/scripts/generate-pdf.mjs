// Assemble le deck de présentation Clinova à partir des captures produites par
// capture-screens.mjs. Ne nécessite aucun identifiant — uniquement du HTML/CSS rendu en PDF via
// Puppeteer (déjà une dépendance du projet).
import puppeteer from "puppeteer";
import { existsSync, readFileSync, writeFileSync } from "fs";
import { dirname, join } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, "..");
const ASSETS = join(ROOT, "pdf-assets");
const OUT = join(ROOT, "Clinova-UI-Presentation.pdf");
const OUT_HTML = join(ROOT, "Clinova-UI-Presentation.html");

function assetB64(name) {
  const path = join(ASSETS, name);
  if (!existsSync(path)) return "";
  return `data:image/png;base64,${readFileSync(path).toString("base64")}`;
}

// Écrans desktop (dark + light), dans l'ordre d'apparition du deck.
const screens = [
  { id: "01", slug: "login", title: "Connexion", group: "Système", path: "clinova.app/login", note: "Authentification, session chiffrée et accès par cabinet." },
  { id: "02", slug: "dashboard", title: "Tableau de bord", group: "Core", path: "clinova.app/dashboard", note: "Statistiques du cabinet, activité récente et accès rapides." },
  { id: "03", slug: "patients", title: "Patients", group: "Core", path: "clinova.app/patients", note: "Liste recherchable, dossiers et historique par patient." },
  { id: "04", slug: "patient-detail", title: "Fiche patient", group: "Core", path: "clinova.app/patients/[id]", note: "Informations médicales, consultations, rendez-vous et pièces jointes." },
  { id: "05", slug: "agenda", title: "Agenda", group: "Core", path: "clinova.app/agenda", note: "Planning jour/semaine, prise de rendez-vous et statuts." },
  { id: "06", slug: "ordonnances", title: "Ordonnances", group: "Documents", path: "clinova.app/ordonnances", note: "Émission et historique des ordonnances, génération PDF." },
  { id: "07", slug: "certificats", title: "Certificats", group: "Documents", path: "clinova.app/certificats", note: "Certificats médicaux types, personnalisables et signés." },
  { id: "08", slug: "settings", title: "Cabinet & utilisateurs", group: "Compte", path: "clinova.app/settings", note: "Paramètres du cabinet, gestion des comptes secrétaire/médecin." },
];

const mobileScreens = [
  { slug: "dashboard-mobile", title: "Tableau de bord" },
  { slug: "agenda-mobile", title: "Agenda" },
  { slug: "account-mobile", title: "Compte" },
];

const screenStartPage = 5;
const totalPages = screenStartPage + screens.length + 2; // + page mobile + dos

function pageNumberFor(index) {
  return String(screenStartPage + index).padStart(2, "0");
}

function browserWindow(src, mode, url) {
  return `
    <figure class="device browser ${mode}">
      <div class="browser-frame">
        <div class="browser-bar">
          <span class="dot dot-a"></span><span class="dot dot-b"></span><span class="dot dot-c"></span>
          <div class="browser-url">${url}</div>
        </div>
        <div class="browser-screen">
          ${src ? `<img src="${src}" alt="${mode} screen" />` : '<div class="missing">Capture manquante</div>'}
        </div>
      </div>
      <figcaption>${mode === "dark" ? "Mode sombre" : "Mode clair"}</figcaption>
    </figure>
  `;
}

function phone(src, label) {
  return `
    <figure class="device phone">
      <div class="phone-frame">
        <div class="phone-notch"></div>
        <div class="phone-screen">
          ${src ? `<img src="${src}" alt="${label}" />` : '<div class="missing">Capture manquante</div>'}
        </div>
        <div class="phone-home"></div>
      </div>
      <figcaption>${label}</figcaption>
    </figure>
  `;
}

function screenPage(screen, index) {
  const dark = assetB64(`${screen.slug}-dark.png`);
  const light = assetB64(`${screen.slug}-light.png`);
  return `
    <section class="page screen-page">
      <div class="page-grid"></div>
      <aside class="screen-meta">
        <div class="kicker">${screen.group}</div>
        <div class="screen-index">${screen.id}</div>
        <h2>${screen.title}</h2>
        <p>${screen.note}</p>
        <div class="mode-stack"><span>Dark</span><span>Light</span></div>
      </aside>
      <main class="screen-duo">
        ${browserWindow(dark, "dark", screen.path)}
        ${browserWindow(light, "light", screen.path)}
      </main>
      <footer class="folio"><span>Clinova UI Presentation</span><strong>${pageNumberFor(index)}</strong></footer>
    </section>
  `;
}

function tocRows(items) {
  return items
    .map(
      (screen) => `
        <div class="toc-row">
          <span class="toc-id">${screen.id}</span>
          <span>
            <strong class="toc-title">${screen.title}</strong>
            <small class="toc-note-line">${screen.note}</small>
          </span>
          <span class="toc-group">${screen.group}</span>
        </div>
      `
    )
    .join("");
}

function figureRows() {
  return screens
    .map(
      (screen, index) => `
        <div class="figure-row">
          <span>Fig. ${screen.id}</span>
          <strong>${screen.title}</strong>
          <em>${screen.group}</em>
          <small>Dark + Light</small>
          <b>${pageNumberFor(index)}</b>
        </div>
      `
    )
    .join("");
}

const html = `<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,500;9..144,600&family=Inter:wght@400;500;600;700&family=IBM+Plex+Mono:wght@400;500&display=swap" rel="stylesheet">
<style>
@page { size: A4 landscape; margin: 0; }
* { box-sizing: border-box; }
body {
  margin: 0;
  background: #1B1F27;
  color: #EEF1F4;
  font-family: 'Inter', Arial, sans-serif;
  print-color-adjust: exact;
  -webkit-print-color-adjust: exact;
}
.page { width: 297mm; height: 210mm; position: relative; overflow: hidden; page-break-after: always; background: #1B1F27; }
.page-grid {
  position: absolute; inset: 0; opacity: .9;
  background-image:
    linear-gradient(rgba(255,255,255,.035) 1px, transparent 1px),
    linear-gradient(90deg, rgba(255,255,255,.035) 1px, transparent 1px);
  background-size: 28px 28px;
}
.cover {
  display: grid; place-items: center;
  background:
    radial-gradient(circle at 50% 45%, rgba(76,138,108,.22), transparent 26%),
    linear-gradient(135deg, #1B1F27 0%, #16241C 100%);
}
.corner { position: absolute; width: 54px; height: 54px; border-color: rgba(76,138,108,.75); }
.tl { top: 34px; left: 34px; border-top: 1px solid; border-left: 1px solid; }
.tr { top: 34px; right: 34px; border-top: 1px solid; border-right: 1px solid; }
.bl { bottom: 34px; left: 34px; border-bottom: 1px solid; border-left: 1px solid; }
.br { bottom: 34px; right: 34px; border-bottom: 1px solid; border-right: 1px solid; }
.cover-content { position: relative; z-index: 2; text-align: center; }
.eyebrow { font-family: 'IBM Plex Mono', monospace; color: #4C8A6C; font-size: 11px; letter-spacing: 5px; text-transform: uppercase; }
.cover-logo {
  margin: 22px auto; width: 92px; height: 92px; border: 1px solid rgba(76,138,108,.4); border-radius: 26px;
  display: grid; place-items: center; font: 600 42px 'Fraunces', serif; color: #4C8A6C;
  background: rgba(255,255,255,.04); box-shadow: 0 30px 90px rgba(0,0,0,.45);
}
.cover h1 { margin: 0; font: 500 46px 'Fraunces', serif; letter-spacing: -.4px; }
.cover p { margin: 14px auto 0; max-width: 620px; color: rgba(238,241,244,.58); font-size: 15px; line-height: 1.6; }
.cover-foot {
  position: absolute; left: 48px; right: 48px; bottom: 36px; display: flex; justify-content: space-between;
  color: rgba(238,241,244,.36); font: 10px 'IBM Plex Mono', monospace; letter-spacing: 2px; text-transform: uppercase;
}
.toc-page, .figures-page { padding: 52px 66px 42px; }
.section-label {
  display: flex; align-items: center; gap: 18px; margin-bottom: 30px;
  font: 10px 'IBM Plex Mono', monospace; letter-spacing: 4px; color: #4C8A6C; text-transform: uppercase;
}
.section-label::after { content: ""; height: 1px; flex: 1; background: rgba(238,241,244,.11); }
.toc-page h2, .figures-page h2 { margin: 0 0 22px; font: 500 42px 'Fraunces', serif; }
.toc-note { color: rgba(238,241,244,.48); font-size: 13px; line-height: 1.55; margin: -8px 0 24px; max-width: 520px; }
.toc-row, .figure-row { display: grid; align-items: center; border-bottom: 1px solid rgba(238,241,244,.09); min-height: 30px; color: rgba(238,241,244,.82); }
.toc-row { grid-template-columns: 42px minmax(0, 1fr) 140px; min-height: 74px; column-gap: 18px; }
.toc-id, .figure-row span, .figure-row b { font: 10px 'IBM Plex Mono', monospace; color: #4C8A6C; }
.toc-title { display: block; font-size: 18px; font-weight: 600; line-height: 1.15; }
.toc-note-line { display: block; margin-top: 7px; max-width: 480px; color: rgba(238,241,244,.45); font-size: 11px; line-height: 1.35; }
.toc-group { color: rgba(238,241,244,.38); font: 9px 'IBM Plex Mono', monospace; text-transform: uppercase; }
.figure-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 0 34px; }
.figure-row { grid-template-columns: 58px 1fr 100px 86px 26px; }
.figure-row strong { font-size: 12px; }
.figure-row em, .figure-row small { color: rgba(238,241,244,.42); font: 10px 'IBM Plex Mono', monospace; font-style: normal; text-transform: uppercase; }

.screen-page { display: grid; grid-template-columns: 250px 1fr; padding: 34px 42px 38px; column-gap: 28px; }
.screen-meta { position: relative; z-index: 2; align-self: center; }
.kicker { color: #4C8A6C; font: 10px 'IBM Plex Mono', monospace; letter-spacing: 4px; text-transform: uppercase; }
.screen-index { margin-top: 28px; font: 64px 'IBM Plex Mono', monospace; color: rgba(76,138,108,.3); line-height: 1; }
.screen-meta h2 { margin: 8px 0 14px; font: 500 30px 'Fraunces', serif; line-height: 1.1; }
.screen-meta p { margin: 0; color: rgba(238,241,244,.58); font-size: 13px; line-height: 1.55; }
.mode-stack { margin-top: 32px; display: flex; gap: 8px; }
.mode-stack span { border: 1px solid rgba(238,241,244,.12); border-radius: 999px; padding: 7px 12px; color: rgba(238,241,244,.62); font: 10px 'IBM Plex Mono', monospace; text-transform: uppercase; }

.screen-duo { position: relative; z-index: 2; display: flex; justify-content: center; align-items: center; gap: 30px; }
.device { margin: 0; text-align: center; }
.browser-frame {
  width: 400px; border-radius: 12px; overflow: hidden; background: #05090d;
  border: 1px solid rgba(255,255,255,.12); box-shadow: 0 32px 90px rgba(0,0,0,.5), inset 0 0 0 1px rgba(255,255,255,.04);
}
.device.light .browser-frame { background: #111; }
.browser-bar { display: flex; align-items: center; gap: 6px; padding: 8px 10px; background: #14181f; }
.device.light .browser-bar { background: #e7e5df; }
.dot { width: 7px; height: 7px; border-radius: 50%; background: rgba(255,255,255,.2); }
.dot-a { background: #e5695a; } .dot-b { background: #e3b341; } .dot-c { background: #57ab5a; }
.browser-url {
  margin-left: 8px; flex: 1; background: rgba(255,255,255,.06); border-radius: 5px; padding: 3px 10px;
  font: 9px 'IBM Plex Mono', monospace; color: rgba(238,241,244,.5); text-align: left;
}
.device.light .browser-url { background: rgba(0,0,0,.06); color: rgba(22,36,28,.5); }
.browser-screen { width: 100%; background: #1B1F27; }
.browser-screen img { width: 100%; display: block; }
.missing { height: 220px; display: grid; place-items: center; color: rgba(255,255,255,.35); font: 11px 'IBM Plex Mono', monospace; }

.phone-frame {
  width: 220px; height: 476px; padding: 8px 7px 7px; border-radius: 32px; background: #05090d;
  border: 1px solid rgba(255,255,255,.12); box-shadow: 0 32px 90px rgba(0,0,0,.52), inset 0 0 0 1px rgba(255,255,255,.04);
  position: relative;
}
.phone-notch { position: absolute; top: 8px; left: 50%; transform: translateX(-50%); width: 74px; height: 18px; border-radius: 0 0 12px 12px; background: #050505; z-index: 3; }
.phone-screen { width: 100%; height: 100%; border-radius: 25px; overflow: hidden; background: #1B1F27; }
.phone-screen img { width: 100%; height: 100%; object-fit: cover; object-position: top center; display: block; }
.phone-home { position: absolute; bottom: 10px; left: 50%; transform: translateX(-50%); width: 78px; height: 4px; border-radius: 999px; background: rgba(255,255,255,.32); }

figcaption { margin-top: 12px; color: rgba(238,241,244,.48); font: 10px 'IBM Plex Mono', monospace; letter-spacing: 2px; text-transform: uppercase; }
.folio {
  position: absolute; left: 42px; right: 42px; bottom: 20px; display: flex; justify-content: space-between; align-items: center;
  color: rgba(238,241,244,.32); font: 9px 'IBM Plex Mono', monospace; letter-spacing: 2px; text-transform: uppercase;
}
.folio strong { color: #4C8A6C; font-weight: 400; }

.mobile-page { display: flex; flex-direction: column; padding: 40px 52px 38px; }
.mobile-page .kicker { margin-bottom: 8px; }
.mobile-page h2 { margin: 8px 0 6px; font: 500 34px 'Fraunces', serif; }
.mobile-page > p { margin: 0 0 30px; color: rgba(238,241,244,.55); font-size: 13px; max-width: 560px; }
.mobile-duo { flex: 1; display: flex; justify-content: center; align-items: center; gap: 46px; position: relative; z-index: 2; }

.back { display: grid; place-items: center; }
.back h2 { margin: 0; color: rgba(76,138,108,.28); font: 500 90px 'Fraunces', serif; }
.back p { margin: 12px 0 0; color: rgba(238,241,244,.45); font: 11px 'IBM Plex Mono', monospace; letter-spacing: 3px; text-transform: uppercase; }
</style>
</head>
<body>
  <section class="page cover">
    <div class="page-grid"></div>
    <div class="corner tl"></div><div class="corner tr"></div><div class="corner bl"></div><div class="corner br"></div>
    <div class="cover-content">
      <div class="eyebrow">Web UI Deck</div>
      <div class="cover-logo">C</div>
      <h1>Clinova</h1>
      <p>Présentation visuelle des écrans web, avec comparaison systématique des modes sombre et clair, et un aperçu responsive mobile.</p>
    </div>
    <div class="cover-foot"><span>Confidentiel</span><span>${totalPages} pages</span></div>
  </section>

  <section class="page toc-page">
    <div class="section-label">Sommaire</div>
    <h2>Système & cœur applicatif</h2>
    <p class="toc-note">Authentification, tableau de bord, patients et agenda.</p>
    <div class="toc-grid">${tocRows(screens.slice(0, 5))}</div>
  </section>

  <section class="page toc-page">
    <div class="section-label">Sommaire</div>
    <h2>Documents & compte</h2>
    <p class="toc-note">Ordonnances, certificats et paramètres du cabinet.</p>
    <div class="toc-grid">${tocRows(screens.slice(5))}</div>
  </section>

  <section class="page figures-page">
    <div class="section-label">Table des figures</div>
    <h2>Inventaire visuel</h2>
    <div class="figure-grid">${figureRows()}</div>
  </section>

  ${screens.map((screen, index) => screenPage(screen, index)).join("")}

  <section class="page mobile-page">
    <div class="page-grid"></div>
    <div class="kicker">Responsive</div>
    <h2>Vue mobile</h2>
    <p>Le même parcours, adapté à l'écran du téléphone — navigation par barre basse, contenu recomposé.</p>
    <div class="mobile-duo">
      ${mobileScreens.map((s) => phone(assetB64(`${s.slug}.png`), s.title)).join("")}
    </div>
    <footer class="folio"><span>Clinova UI Presentation</span><strong>${String(screenStartPage + screens.length).padStart(2, "0")}</strong></footer>
  </section>

  <section class="page back">
    <div class="page-grid"></div>
    <div>
      <h2>C</h2>
      <p>Clinova UI Presentation</p>
    </div>
  </section>
</body>
</html>`;

async function run() {
  const browser = await puppeteer.launch({ headless: true });
  const page = await browser.newPage();
  await page.setViewport({ width: 1123, height: 794, deviceScaleFactor: 1 });
  writeFileSync(OUT_HTML, html, "utf8");
  await page.setContent(html, { waitUntil: "networkidle0" });
  await page.pdf({
    path: OUT,
    format: "A4",
    landscape: true,
    printBackground: true,
    margin: { top: 0, right: 0, bottom: 0, left: 0 },
    preferCSSPageSize: true,
  });
  await browser.close();
  console.log(`PDF généré : ${OUT}`);
}

run().catch((error) => {
  console.error(error);
  process.exit(1);
});
