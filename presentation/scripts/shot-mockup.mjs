// Capture quelques écrans de la maquette de référence (fichier HTML local) pour analyse visuelle.
// Usage : node presentation/scripts/shot-mockup.mjs <chemin-du-html>
import puppeteer from "puppeteer";
import { mkdirSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath, pathToFileURL } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT = join(__dirname, "..", "mockup-ref");
mkdirSync(OUT, { recursive: true });

const htmlPath = process.argv[2];
if (!htmlPath) {
  console.error("Chemin du HTML requis.");
  process.exit(1);
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const shots = [
  { name: "home", run: "setRole('capture'); go('home');" },
  { name: "admin-users", run: "setRole('adminf'); go('admin');" },
  { name: "transfers", run: "setRole('sup'); go('transfers');" },
  { name: "audit", run: "setRole('audit'); go('audit');" },
];

const browser = await puppeteer.launch({ headless: true });
const page = await browser.newPage();
await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
await page.goto(pathToFileURL(htmlPath).href, { waitUntil: "networkidle2", timeout: 30000 });
await sleep(800);

for (const s of shots) {
  await page.evaluate(s.run);
  await sleep(600);
  await page.screenshot({ path: join(OUT, `${s.name}.png`) });
  console.log(`saved ${s.name}.png`);
}

await browser.close();
