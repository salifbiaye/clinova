// Outils de la démo vidéo : pilotage de l'application avec Puppeteer, curseur visible, sous-titres et
// enregistrement vidéo SANS ffmpeg (images capturées via CDP, puis encodées par le MediaRecorder de Chromium).
import puppeteer from "puppeteer";
import http from "node:http";
import { mkdirSync, rmSync, writeFileSync, readFileSync, existsSync } from "node:fs";
import path from "node:path";

export const BASE = process.env.DEMO_BASE_URL ?? "http://localhost:3001";
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// ───────────────────────── Enregistreur ─────────────────────────
export class Recorder {
  constructor(dir) {
    this.dir = dir;
    this.frames = []; // { t, file }
    this.captions = []; // { t, text }
    this.t0 = Date.now();
    this.pausedAt = null;
    this.skipped = 0;
    this.count = 0;
    rmSync(dir, { recursive: true, force: true });
    mkdirSync(dir, { recursive: true });
  }
  now() {
    return Date.now() - this.t0 - this.skipped;
  }
  async attach(page) {
    this.cdp = await page.createCDPSession();
    this.cdp.on("Page.screencastFrame", async ({ data, sessionId }) => {
      this.cdp.send("Page.screencastFrameAck", { sessionId }).catch(() => {});
      if (this.pausedAt !== null) return;
      const file = `f${String(this.count++).padStart(6, "0")}.jpg`;
      writeFileSync(path.join(this.dir, file), Buffer.from(data, "base64"));
      this.frames.push({ t: this.now(), file });
    });
    await this.cdp.send("Page.startScreencast", { format: "jpeg", quality: 82, everyNthFrame: 1 });
  }
  pause() {
    if (this.pausedAt === null) this.pausedAt = Date.now();
  }
  resume() {
    if (this.pausedAt !== null) {
      this.skipped += Date.now() - this.pausedAt;
      this.pausedAt = null;
    }
  }
  caption(text) {
    this.captions.push({ t: this.now(), text });
  }
  async stop() {
    await this.cdp.send("Page.stopScreencast").catch(() => {});
    const meta = { frames: this.frames, captions: this.captions, end: this.now() + 600 };
    writeFileSync(path.join(this.dir, "meta.json"), JSON.stringify(meta));
    return meta;
  }
}

// ───────────────────────── Encodage (Chromium) ─────────────────────────
const ENCODER_HTML = `<!doctype html><meta charset="utf-8"><body style="margin:0;background:#000">
<canvas id="c" width="1280" height="720"></canvas>
<script>
const W = 1280, H = 720;
const cv = document.getElementById('c'); const ctx = cv.getContext('2d');
const wrap = (text, max) => { const words = text.split(' '); const lines = []; let line = '';
  for (const w of words) { const t = line ? line + ' ' + w : w; if (ctx.measureText(t).width > max && line) { lines.push(line); line = w; } else line = t; }
  if (line) lines.push(line); return lines; };
async function run() {
  const meta = await (await fetch('/meta.json')).json();
  const type = ['video/mp4;codecs=avc1', 'video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'].find(t => MediaRecorder.isTypeSupported(t));
  const stream = cv.captureStream(30);
  const rec = new MediaRecorder(stream, { mimeType: type, videoBitsPerSecond: 5_000_000 });
  const chunks = []; rec.ondataavailable = e => e.data.size && chunks.push(e.data);
  const done = new Promise(r => rec.onstop = r);
  let cur = null, curIdx = -1, loading = false, capText = '', capIdx = -1;
  const load = async (i) => { loading = true; const b = await (await fetch('/' + meta.frames[i].file)).blob(); cur = await createImageBitmap(b); curIdx = i; loading = false; };
  await load(0);
  rec.start(1000);
  const start = performance.now();
  await new Promise(resolve => {
    const tick = () => {
      const t = performance.now() - start;
      if (t >= meta.end) return resolve();
      let i = curIdx; while (i + 1 < meta.frames.length && meta.frames[i + 1].t <= t) i++;
      if (i !== curIdx && !loading) load(i);
      while (capIdx + 1 < meta.captions.length && meta.captions[capIdx + 1].t <= t) { capIdx++; capText = meta.captions[capIdx].text; }
      ctx.fillStyle = '#ECE8F8'; ctx.fillRect(0, 0, W, H);
      if (cur) { const s = Math.min(W / cur.width, H / cur.height); const w = cur.width * s, h = cur.height * s; ctx.drawImage(cur, (W - w) / 2, (H - h) / 2, w, h); }
      if (capText) {
        ctx.font = '600 26px Inter, Segoe UI, Arial'; ctx.textAlign = 'center';
        const lines = wrap(capText, W - 200); const lh = 36; const bh = lines.length * lh + 26; const y0 = H - bh - 28;
        ctx.fillStyle = 'rgba(20,16,40,0.86)'; ctx.fillRect(80, y0, W - 160, bh);
        ctx.fillStyle = '#7C54EE'; ctx.fillRect(80, y0, 6, bh);
        ctx.fillStyle = '#fff'; lines.forEach((l, k) => ctx.fillText(l, W / 2, y0 + 13 + lh * (k + 0.72)));
        ctx.textAlign = 'left';
      }
      setTimeout(tick, 1000 / 30);
    };
    tick();
  });
  rec.stop(); await done;
  const blob = new Blob(chunks, { type });
  await fetch('/upload?type=' + encodeURIComponent(type), { method: 'POST', body: blob });
  window.__done = true;
}
run().catch(e => { window.__error = String(e); });
</script>`;

export async function encode(dir, outBase) {
  writeFileSync(path.join(dir, "encoder.html"), ENCODER_HTML);
  let outPath = null;
  const server = http.createServer((req, res) => {
    const url = new URL(req.url, "http://x");
    if (req.method === "POST" && url.pathname === "/upload") {
      const type = url.searchParams.get("type") ?? "";
      outPath = `${outBase}.${type.includes("mp4") ? "mp4" : "webm"}`;
      const chunks = [];
      req.on("data", (c) => chunks.push(c));
      req.on("end", () => {
        writeFileSync(outPath, Buffer.concat(chunks));
        res.end("ok");
      });
      return;
    }
    const file = path.join(dir, url.pathname === "/" ? "encoder.html" : url.pathname);
    if (!existsSync(file)) {
      res.statusCode = 404;
      return res.end();
    }
    res.setHeader("Content-Type", file.endsWith(".html") ? "text/html" : file.endsWith(".json") ? "application/json" : "image/jpeg");
    res.end(readFileSync(file));
  });
  await new Promise((r) => server.listen(0, r));
  const port = server.address().port;
  const browser = await puppeteer.launch({ headless: true, protocolTimeout: 0, args: ["--autoplay-policy=no-user-gesture-required", "--disable-background-timer-throttling", "--disable-renderer-backgrounding"] });
  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 720 });
  await page.goto(`http://localhost:${port}/`);
  while (!(await page.evaluate("window.__done === true || !!window.__error"))) await sleep(2000);
  const err = await page.evaluate("window.__error");
  await browser.close();
  server.close();
  if (err) throw new Error("Encodage : " + err);
  return outPath;
}

// ───────────────────────── Curseur visible ─────────────────────────
const CURSOR_SCRIPT = `
(() => {
  if (window.__cursorInstalled) return; window.__cursorInstalled = true;
  const make = () => {
    if (document.getElementById('__cur')) return;
    const c = document.createElement('div'); c.id = '__cur';
    c.style.cssText = 'position:fixed;left:-50px;top:-50px;width:22px;height:22px;margin:-11px 0 0 -11px;border-radius:50%;background:rgba(124,84,238,.35);border:2px solid #7C54EE;z-index:2147483647;pointer-events:none;transition:transform .12s;';
    document.documentElement.appendChild(c);
    const st = document.createElement('style');
    st.textContent = '@keyframes __rip{from{transform:scale(1);opacity:.7}to{transform:scale(3.2);opacity:0}}';
    document.documentElement.appendChild(st);
  };
  const pos = JSON.parse(sessionStorage.getItem('__curpos') || 'null');
  addEventListener('DOMContentLoaded', () => { make(); if (pos) { const c = document.getElementById('__cur'); c.style.left = pos.x + 'px'; c.style.top = pos.y + 'px'; } });
  addEventListener('mousemove', e => { make(); const c = document.getElementById('__cur'); c.style.left = e.clientX + 'px'; c.style.top = e.clientY + 'px'; sessionStorage.setItem('__curpos', JSON.stringify({ x: e.clientX, y: e.clientY })); }, true);
  addEventListener('mousedown', e => { make(); const r = document.createElement('div');
    r.style.cssText = 'position:fixed;left:' + e.clientX + 'px;top:' + e.clientY + 'px;width:22px;height:22px;margin:-11px 0 0 -11px;border-radius:50%;background:#7C54EE;z-index:2147483646;pointer-events:none;animation:__rip .5s ease-out forwards;';
    document.documentElement.appendChild(r); setTimeout(() => r.remove(), 600); }, true);
})();`;

// ───────────────────────── Pilotage de l'interface ─────────────────────────
export async function launch({ width = 1440, height = 900 } = {}) {
  const browser = await puppeteer.launch({
    headless: true,
    defaultViewport: { width, height, deviceScaleFactor: 1 },
    args: ["--lang=fr-FR", "--force-color-profile=srgb", "--hide-scrollbars"],
  });
  const page = await browser.newPage();
  await page.setViewport({ width, height, deviceScaleFactor: 1 });
  await page.setExtraHTTPHeaders({ "Accept-Language": "fr-FR,fr;q=0.9" });
  await page.emulateTimezone("Africa/Dakar");
  await page.evaluateOnNewDocument(CURSOR_SCRIPT);
  await page.evaluateOnNewDocument(() => {
    try { localStorage.setItem("theme", "light"); } catch {}
    addEventListener("DOMContentLoaded", () => {
      const st = document.createElement("style");
      st.textContent = "nextjs-portal{display:none!important}";
      document.documentElement.appendChild(st);
    });
  });
  await page.emulateMediaFeatures([{ name: "prefers-color-scheme", value: "light" }]);
  // Le service worker (PWA) met les pages en cache : inutile pour la démo et trompeur pour les thèmes.
  await page.setRequestInterception(true);
  page.on("request", (req) => (req.url().endsWith("/sw.js") ? req.abort() : req.continue()));
  page.on("dialog", (d) => d.accept().catch(() => {}));
  return { browser, page };
}

export async function goto(page, p) {
  await page.goto(p.startsWith("http") ? p : BASE + p, { waitUntil: "networkidle2", timeout: 60000 });
  await sleep(400);
}

/** Déplace le curseur de façon fluide jusqu'à l'élément, puis clique. */
export async function click(page, handle, { pause = 350 } = {}) {
  await handle.evaluate((el) => el.scrollIntoView({ block: "center", behavior: "instant" }));
  await sleep(150);
  const box = await handle.boundingBox();
  if (!box) throw new Error("Élément sans dimensions (invisible ?)");
  const x = box.x + box.width / 2;
  const y = box.y + Math.min(box.height / 2, 24);
  await page.mouse.move(x, y, { steps: 18 });
  await sleep(pause / 2);
  await page.mouse.click(x, y);
  await sleep(pause);
}

/** Élément (button, a, …) dont le texte contient `text` (visible). */
export async function findText(page, text, tag = "button, a, [role=tab], [role=option]", { exact = false } = {}) {
  const handle = await page.evaluateHandle(
    (text, tag, exact) => {
      const els = [...document.querySelectorAll(tag)].filter((e) => {
        const r = e.getBoundingClientRect();
        const t = e.textContent.replace(/\s+/g, " ").trim();
        return r.width > 0 && r.height > 0 && (exact ? t === text : t.includes(text));
      });
      return els[els.length - 1] ?? null; // le dernier = le plus "devant" (fenêtres, listes déroulantes)
    },
    text,
    tag,
    exact
  );
  const el = handle.asElement();
  if (!el) throw new Error(`Texte introuvable : « ${text} »`);
  return el;
}
export async function clickText(page, text, opts) {
  await click(page, await findText(page, text, opts?.tag, opts), opts);
}

async function labelEl(page, label) {
  const h = await page.evaluateHandle((label) => {
    const ls = [...document.querySelectorAll("label")].filter((l) => {
      const d = l.querySelector("div");
      return d && d.textContent.replace(/\s+/g, " ").trim().startsWith(label);
    });
    return ls[0] ?? null;
  }, label);
  const el = h.asElement();
  if (!el) throw new Error(`Champ introuvable : « ${label} »`);
  return el;
}

/** Tape dans un champ texte retrouvé par son libellé. */
export async function fill(page, label, value, { delay = 35 } = {}) {
  const l = await labelEl(page, label);
  const input = await l.$("input, textarea");
  await click(page, input, { pause: 120 });
  // Vide le champ d'abord (ex. email pré-rempli par « Se souvenir de moi »).
  // (sauf un simple indicatif « +221 » de champ téléphone, qu on garde)
  const clear = await input.evaluate((el) => !!el.value && !/^\+\d{1,4}\s*$/.test(el.value));
  if (clear) {
    await input.evaluate((el) => el.select?.());
    await page.keyboard.press("Backspace");
  } else {
    await input.evaluate((el) => {
      try { el.setSelectionRange(el.value.length, el.value.length); } catch {}
    });
  }
  await page.keyboard.type(String(value), { delay });
  await sleep(120);
}

/** Valeur directe (dates, champs où la frappe locale est capricieuse). */
export async function setValue(page, label, value) {
  const l = await labelEl(page, label);
  const input = await l.$("input, textarea");
  await click(page, input, { pause: 150 });
  await input.evaluate((el, v) => {
    const proto = el instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
    Object.getOwnPropertyDescriptor(proto, "value").set.call(el, v);
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
  }, value);
  await sleep(200);
}

/** Choix dans un sélecteur personnalisé (ui/select.tsx). */
export async function select(page, label, optionText) {
  const l = await labelEl(page, label);
  const trigger = await l.$("button[role=combobox]");
  if (!trigger) throw new Error(`Pas de sélecteur dans « ${label} »`);
  await click(page, trigger, { pause: 250 });
  await sleep(250);
  const opt = await findText(page, optionText, "[role=option]");
  await click(page, opt, { pause: 250 });
}

/** Active un interrupteur (ToggleField) par son libellé. */
export async function toggle(page, label) {
  const el = await findText(page, label, "label, button, [role=switch]");
  await click(page, el);
}

export async function shot(page, name) {
  mkdirSync("presentation/demo/shots", { recursive: true });
  await page.screenshot({ path: `presentation/demo/shots/${name}.png` });
}

/** Fusionne les enregistrements de plusieurs scènes (sous-dossiers de root) en un seul meta.json. */
export function mergeScenes(root, scenes) {
  const merged = { frames: [], captions: [], end: 0 };
  let offset = 0;
  for (const sc of scenes) {
    const meta = JSON.parse(readFileSync(path.join(root, sc, "meta.json"), "utf8"));
    for (const fr of meta.frames) merged.frames.push({ t: fr.t + offset, file: sc + "/" + fr.file });
    for (const c of meta.captions) merged.captions.push({ t: c.t + offset, text: c.text });
    offset += meta.end;
  }
  merged.end = offset;
  writeFileSync(path.join(root, "meta.json"), JSON.stringify(merged));
  return merged;
}

/** Attend qu'un texte apparaisse (actions serveur lentes, envoi d'email…). */
export async function waitText(page, text, tag = "body *", timeout = 60000) {
  await page.waitForFunction(
    (text, tag) => [...document.querySelectorAll(tag)].some((e) => e.textContent.includes(text) && e.getBoundingClientRect().height > 0),
    { timeout, polling: 300 },
    text,
    tag
  );
}

/** Supprime toutes les patientes du cabinet connecté (préparation hors caméra d une scène). */
export async function deleteAllPatients(page) {
  for (let i = 0; i < 30; i++) {
    await goto(page, "/patients");
    const link = await page.$("main a[href^=\"/patients/\"]:not([href$=\"/new\"])");
    if (!link) return;
    const href = await link.evaluate((a) => a.getAttribute("href"));
    await goto(page, href);
    await click(page, await page.$("button[aria-label=Supprimer]"));
    await page.waitForFunction(() => location.pathname === "/patients", { timeout: 30000 }).catch(() => {});
    await sleep(500);
  }
}
