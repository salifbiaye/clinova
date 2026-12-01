// Test rapide de la chaîne : connexion admin + 8 s d'enregistrement + encodage.
// Usage : DEMO_ADMIN_EMAIL=… DEMO_ADMIN_PASSWORD=… node presentation/demo/test-pipeline.mjs
import { launch, goto, fill, clickText, sleep, Recorder, encode, shot } from "./lib.mjs";

const { browser, page } = await launch();
const rec = new Recorder("presentation/demo/.frames-test");
await rec.attach(page);
await goto(page, "/login");
rec.caption("Test : connexion du super administrateur");
await fill(page, "Email", process.env.DEMO_ADMIN_EMAIL);
await fill(page, "Mot de passe", process.env.DEMO_ADMIN_PASSWORD, { delay: 20 });
await clickText(page, "Se connecter");
await page.waitForNavigation({ waitUntil: "networkidle2", timeout: 30000 }).catch(() => {});
await sleep(2500);
console.log("URL après connexion :", page.url());
await shot(page, "test-after-login");
await rec.stop();
await browser.close();
console.log("frames :", rec.frames.length);
const out = await encode("presentation/demo/.frames-test", "presentation/demo/test");
console.log("vidéo :", out);
