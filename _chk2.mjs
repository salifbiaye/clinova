import { launch, goto, fill, clickText, sleep } from "./presentation/demo/lib.mjs";
import { readFileSync } from "node:fs";
const acc = JSON.parse(readFileSync("presentation/demo/demo-accounts.local.json", "utf8"));
const { browser, page } = await launch();
await goto(page, "/login");
await fill(page, "Email", acc.doctorEmail, { delay: 0 });
await fill(page, "Mot de passe", acc.doctorPassword, { delay: 0 });
await clickText(page, "Se connecter");
await page.waitForNavigation({ waitUntil: "networkidle2", timeout: 60000 }).catch(() => {});
await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
await goto(page, "/patients");
console.log(await page.evaluate(() => {
  const W = document.documentElement.clientWidth;
  const wide = [...document.querySelectorAll("body *")].filter(e => e.getBoundingClientRect().right > W + 1).slice(0, 8).map(e => e.tagName + "." + String(e.className).slice(0, 80) + " r=" + Math.round(e.getBoundingClientRect().right));
  return { W, sw: document.documentElement.scrollWidth, inner: innerWidth, vv: visualViewport.width, scale: visualViewport.scale, wide };
}));
await browser.close();
