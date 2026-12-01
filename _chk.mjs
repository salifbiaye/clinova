import { launch, goto, fill, clickText, sleep } from "./presentation/demo/lib.mjs";
import { readFileSync } from "node:fs";
const acc = JSON.parse(readFileSync("presentation/demo/demo-accounts.local.json", "utf8"));
const { browser, page } = await launch();
await goto(page, "/login");
await fill(page, "Email", acc.doctorEmail, { delay: 0 });
await fill(page, "Mot de passe", acc.doctorPassword, { delay: 0 });
await clickText(page, "Se connecter");
await page.waitForNavigation({ waitUntil: "networkidle2", timeout: 60000 }).catch(() => {});
await goto(page, "/dashboard");
const out = [];
for (const href of ["/patients", "/agenda", "/ordonnances", "/certificats", "/settings"]) {
  const a = await page.$(`aside a[href="${href}"]`);
  const b = await a.boundingBox();
  await page.mouse.move(b.x + 20, b.y + b.height / 2);
  await sleep(150);
  out.push(href + " → " + (await a.evaluate((el) => el.querySelector(".nav-icon").getAnimations().map((x) => x.animationName).join(",") || "aucune")));
}
await goto(page, "/patients?clinique=none");
out.push("illustration → " + (await page.evaluate(() => [...document.querySelectorAll(".paper-illu, .paper-illu *")].flatMap((e) => e.getAnimations().map((x) => x.animationName)).join(",") || "pas d'illustration sur cette page")));
console.log(out.join("\n"));
await browser.close();
