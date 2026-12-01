import "server-only";
import puppeteer, { type Browser } from "puppeteer";

let browserPromise: Promise<Browser> | null = null;

/**
 * Navigateur partagé pour la génération des PDF. S'il se ferme ou plante (mise en veille, crash,
 * mémoire…), on l'oublie pour en relancer un au prochain document — sinon toutes les ordonnances
 * et certificats suivants échouaient avec « Connection closed » jusqu'au redémarrage du serveur.
 */
function getBrowser(): Promise<Browser> {
  if (browserPromise) return browserPromise;
  const launching = puppeteer
    .launch({ headless: true, args: ["--no-sandbox", "--disable-setuid-sandbox"] })
    .then((browser) => {
      browser.on("disconnected", () => {
        if (browserPromise === launching) browserPromise = null;
      });
      return browser;
    });
  launching.catch(() => {
    if (browserPromise === launching) browserPromise = null;
  });
  browserPromise = launching;
  return launching;
}

async function render(html: string): Promise<Buffer> {
  const browser = await getBrowser();
  if (!browser.connected) {
    browserPromise = null;
    throw new Error("browser-disconnected");
  }
  const page = await browser.newPage();
  try {
    await page.setContent(html, { waitUntil: "load" });
    const pdf = await page.pdf({
      format: "A4",
      printBackground: true,
      margin: { top: "0", bottom: "0", left: "0", right: "0" },
    });
    return Buffer.from(pdf);
  } finally {
    await page.close().catch(() => {});
  }
}

export async function renderPdf(html: string): Promise<Buffer> {
  try {
    return await render(html);
  } catch {
    // Une seconde tentative avec un navigateur neuf couvre le cas d'une instance morte entre-temps.
    browserPromise = null;
    return render(html);
  }
}
