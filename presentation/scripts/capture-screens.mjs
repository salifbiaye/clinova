// Capture les écrans Clinova (desktop dark+light, plus quelques vues mobile) pour le deck de
// présentation. À exécuter par l'utilisateur lui-même (ses identifiants ne doivent jamais
// transiter ailleurs que dans ses propres variables d'environnement) :
//
//   CLINOVA_URL=http://localhost:3000 CLINOVA_EMAIL=... CLINOVA_PASSWORD=... node presentation/scripts/capture-screens.mjs
//
import puppeteer from "puppeteer";
import { existsSync, mkdirSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT = join(__dirname, "..", "pdf-assets");
const BASE_URL = process.env.CLINOVA_URL || "http://localhost:3000";
const EMAIL = process.env.CLINOVA_EMAIL;
const PASSWORD = process.env.CLINOVA_PASSWORD;

if (!EMAIL || !PASSWORD) {
  console.error("CLINOVA_EMAIL et CLINOVA_PASSWORD sont requis (variables d'environnement, jamais en dur dans ce fichier).");
  process.exit(1);
}

if (!existsSync(OUT)) mkdirSync(OUT, { recursive: true });

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const DESKTOP_VP = { width: 1440, height: 900, deviceScaleFactor: 2 };
const MOBILE_VP = { width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true };

// Écrans desktop, capturés en dark ET light (le thème est piloté via localStorage("theme"),
// exactement le mécanisme que l'app elle-même utilise — voir THEME_INIT_SCRIPT dans layout.tsx).
const desktopTargets = [
  { slug: "login", title: "Connexion", path: "/login", auth: false },
  { slug: "dashboard", title: "Tableau de bord", path: "/dashboard", auth: true },
  { slug: "patients", title: "Patients", path: "/patients", auth: true },
  { slug: "patient-detail", title: "Fiche patient", path: "/patients", auth: true, followFirstPatient: true },
  { slug: "agenda", title: "Agenda", path: "/agenda", auth: true },
  { slug: "ordonnances", title: "Ordonnances", path: "/ordonnances", auth: true },
  { slug: "certificats", title: "Certificats", path: "/certificats", auth: true },
  { slug: "settings", title: "Cabinet & utilisateurs", path: "/settings", auth: true },
];

// Écrans mobiles, une seule capture chacun (dark uniquement, cohérent avec le reste du deck).
const mobileTargets = [
  { slug: "dashboard-mobile", title: "Tableau de bord (mobile)", path: "/dashboard" },
  { slug: "agenda-mobile", title: "Agenda (mobile)", path: "/agenda" },
  { slug: "account-mobile", title: "Compte (mobile)", path: "/account" },
];

async function login(page) {
  await page.goto(`${BASE_URL}/login`, { waitUntil: "networkidle2" });
  await page.waitForSelector('input[type="email"]', { timeout: 15000 });
  await page.type('input[type="email"]', EMAIL, { delay: 15 });
  await page.type('input[type="password"]', PASSWORD, { delay: 15 });
  await Promise.all([
    page.waitForNavigation({ waitUntil: "networkidle2", timeout: 20000 }),
    page.click('button[type="submit"]'),
  ]);
}

async function setTheme(page, mode) {
  await page.evaluateOnNewDocument((m) => {
    window.localStorage.setItem("theme", m);
  }, mode);
}

// Clinova enregistre un service worker PWA sur chaque page (ServiceWorkerRegister dans le layout
// racine). Comme le script réutilise UN SEUL navigateur pour toutes les captures, le service
// worker installé lors de la toute première page interceptait ensuite les navigations suivantes
// et servait des réponses en cache — ce qui rendait dark et light identiques, quel que soit
// localStorage. On bloque simplement la requête vers /sw.js pour que rien ne s'installe jamais
// pendant la session de capture.
async function disableServiceWorker(page) {
  await page.setRequestInterception(true);
  page.on("request", (request) => {
    if (request.url().endsWith("/sw.js")) {
      request.abort();
    } else {
      request.continue();
    }
  });
}

async function waitForThemeClass(page, expectDark) {
  await page
    .waitForFunction(
      (expected) => document.documentElement.classList.contains("dark") === expected,
      { timeout: 5000 },
      expectDark
    )
    .catch(() => {
      console.log("  AVERTISSEMENT: la classe de thème ne s'est pas stabilisée à temps.");
    });
}

async function captureDesktop(browser, target, mode) {
  const path = join(OUT, `${target.slug}-${mode}.png`);
  const page = await browser.newPage();
  await page.setViewport(DESKTOP_VP);
  await disableServiceWorker(page);
  await setTheme(page, mode);

  let url = `${BASE_URL}${target.path}`;
  await page.goto(url, { waitUntil: "networkidle2", timeout: 30000 });

  if (target.followFirstPatient) {
    const href = await page.$eval('a[href^="/patients/"]', (el) => el.getAttribute("href")).catch(() => null);
    if (!href) {
      console.log(`  AVERTISSEMENT: aucun patient trouvé pour "${target.slug}" — capture de la liste à la place.`);
    } else {
      await page.goto(`${BASE_URL}${href}`, { waitUntil: "networkidle2", timeout: 30000 });
    }
  }

  await waitForThemeClass(page, mode === "dark");
  await sleep(200); // laisse les transitions/animations se stabiliser après la classe
  await page.screenshot({ path, type: "png" });
  await page.close();
  console.log(`  saved ${target.slug}-${mode}.png`);
}

async function captureMobile(browser, target) {
  const path = join(OUT, `${target.slug}.png`);
  const page = await browser.newPage();
  await page.setViewport(MOBILE_VP);
  await disableServiceWorker(page);
  await page.emulateMediaFeatures([{ name: "prefers-color-scheme", value: "dark" }]);

  await page.goto(`${BASE_URL}${target.path}`, { waitUntil: "networkidle2", timeout: 30000 });
  await waitForThemeClass(page, true);
  await sleep(200);
  await page.screenshot({ path, type: "png" });
  await page.close();
  console.log(`  saved ${target.slug}.png`);
}

async function run() {
  const browser = await puppeteer.launch({ headless: true });

  // L'écran de connexion doit être capturé AVANT authentification (sinon /login redirige
  // automatiquement vers /dashboard puisqu'une session existe déjà).
  const loginTarget = desktopTargets.find((t) => t.slug === "login");
  const otherTargets = desktopTargets.filter((t) => t.slug !== "login");

  console.log("\n=== CONNEXION (avant authentification) ===");
  for (const mode of ["dark", "light"]) {
    await captureDesktop(browser, loginTarget, mode);
  }

  // Authentification unique : le cookie de session est partagé par toutes les pages du même
  // navigateur, inutile (et cassant — rate limit + redirection auto) de se reconnecter à chaque capture.
  console.log("\n=== AUTHENTIFICATION ===");
  const authPage = await browser.newPage();
  await authPage.setViewport(DESKTOP_VP);
  await disableServiceWorker(authPage);
  await login(authPage);
  await authPage.close();
  console.log("  connecté");

  console.log("\n=== DESKTOP — DARK ===");
  for (const target of otherTargets) {
    console.log(`  ${target.title}`);
    await captureDesktop(browser, target, "dark");
  }

  console.log("\n=== DESKTOP — LIGHT ===");
  for (const target of otherTargets) {
    console.log(`  ${target.title}`);
    await captureDesktop(browser, target, "light");
  }

  console.log("\n=== MOBILE ===");
  for (const target of mobileTargets) {
    console.log(`  ${target.title}`);
    await captureMobile(browser, target);
  }

  await browser.close();
  console.log(`\nToutes les captures sont dans ${OUT}`);
}

run().catch((error) => {
  console.error(error);
  process.exit(1);
});
