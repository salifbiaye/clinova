// Montage final de la démo : carte titre, voix off (voix Windows « Julie »), musique d'ambiance générée,
// sous-titres dans une bande SOUS l'écran (jamais par-dessus l'interface), maquette de téléphone pour
// les scènes mobiles. Entrée : les scènes enregistrées par run.mjs (presentation/demo/.frames/NN-*).
//
//   node presentation/demo/produce.mjs
import { readFileSync, writeFileSync, readdirSync, copyFileSync, existsSync, mkdirSync } from "node:fs";
import { execFileSync } from "node:child_process";
import http from "node:http";
import path from "node:path";
import puppeteer from "puppeteer";
import { mergeScenes } from "./lib.mjs";
import { remux } from "./remux.mjs";

const ROOT = "presentation/demo/.frames";
const OUT = "presentation/demo/ObstetiCare-demo";
const INTRO = 5200; // carte titre
const OUTRO = 6000; // carte de fin

// Texte dit (et sous-titré) pour chaque sous-titre enregistré. Clé : début du texte d'origine + n° d'occurrence.
const NARRATION = [
  ["ObstetiCare — la gestion", 0, "Tout commence sur la page de connexion, simple et sécurisée."],
  ["Le super administrateur se connecte", 0, "Le super administrateur de la plateforme se connecte, pour ouvrir le cabinet du docteur Anna Dia."],
  ["Création du cabinet en deux étapes", 0, "La création d'un cabinet se fait en deux étapes. D'abord le cabinet : son nom, la spécialité, la ville et les coordonnées."],
  ["… puis le compte de connexion", 0, "Ensuite, le compte de connexion du médecin, avec un mot de passe temporaire."],
  ["Le cabinet est prêt", 0, "Le cabinet est prêt. Les identifiants ne s'affichent qu'une seule fois, et sont envoyés au médecin par email."],
  ["Le Dr Anna Dia se connecte", 0, "Le docteur Anna Dia se connecte à son propre espace. Les données de chaque cabinet sont chiffrées, et séparées des autres."],
  ["Dans les paramètres", 0, "Dans les paramètres, elle active le module obstétrique : chaque fiche patiente aura désormais son dossier de grossesse."],
  ["Puis elle déclare les cliniques", 0, "Elle déclare ensuite les cliniques où elle consulte."],
  ["Cinq cliniques", 0, "Cinq cliniques : Raby, Croix Bleue, Internationale, La Madeleine et Amitié, chacune avec sa couleur."],
  ["Nouveau dossier patient", 0, "Nouvelle patiente : le dossier se remplit en trois étapes. Identité, contact, puis dossier médical."],
  ["Les champs obligatoires", 0, "Les champs obligatoires sont vérifiés : sans prénom ni nom, impossible de passer à l'étape suivante."],
  ["Nouveau dossier patient", 1, "La patiente est rattachée à sa clinique, ici la clinique Raby, avec ses allergies et ses antécédents."],
  ["Le dossier est créé", 0, "Le dossier est créé. Tout est regroupé en onglets : informations, dossier obstétrical, consultations, rendez-vous et pièces jointes."],
  ["Les patientes se filtrent", 0, "Dans la liste, les patientes se filtrent par clinique, en un clic."],
  ["Dossier obstétrical", 0, "Le dossier obstétrical suit chaque grossesse : terme prévu, gestité, parité, échographies et facteurs de risque."],
  ["L'accouchement et les enfants", 0, "L'accouchement, les enfants et le post-partum se complètent plus tard, le moment venu."],
  ["La grossesse apparaît", 0, "La grossesse apparaît avec ses points d'attention : ici, le diabète gestationnel."],
  ["Consultation du jour", 0, "Consultation du jour : le motif, le poids et la taille, puis les notes cliniques, chiffrées dans la base de données."],
  ["Rendez-vous de contrôle", 0, "Le rendez-vous de contrôle se planifie directement depuis la fiche : la patiente est déjà sélectionnée."],
  ["Ordonnance en quelques secondes", 0, "Une ordonnance se rédige en quelques secondes, puis se génère en PDF, avec la signature et le cachet du médecin."],
  ["Certificats et ordonnances", 0, "Ordonnances et certificats gardent tout leur historique."],
  ["L'agenda du cabinet", 0, "L'agenda du cabinet s'affiche jour par jour, ou à la semaine. Le rendez-vous d'Aminata y est déjà."],
  ["Le tableau de bord", 0, "Enfin, le tableau de bord résume l'activité du cabinet."],
  ["Sur téléphone", 0, "Sur téléphone, ObstetiCare s'utilise comme une vraie application, avec sa barre de navigation en bas de l'écran."],
  ["ObstetiCare — le suivi", 0, "ObstetiCare : le suivi de vos patientes, de la première consultation jusqu'à l'accouchement."],
];
const INTRO_VOICE = "Voici ObstetiCare : la plateforme de gestion de cabinet médical, pensée pour le suivi obstétrical.";

function wavDuration(file) {
  const b = readFileSync(file);
  // Cherche le bloc "fmt " (débit) et "data" (taille) — en-têtes RIFF classiques.
  let byteRate = 0, dataSize = 0;
  for (let i = 12; i < b.length - 8; ) {
    const id = b.toString("ascii", i, i + 4), size = b.readUInt32LE(i + 4);
    if (id === "fmt ") byteRate = b.readUInt32LE(i + 16);
    if (id === "data") { dataSize = size; break; }
    i += 8 + size + (size % 2);
  }
  return Math.round((dataSize / byteRate) * 1000);
}

// ───────── 1. Fusion des scènes + texte de narration ─────────
const scenes = readdirSync(ROOT).filter((d) => /^\d\d/.test(d) && existsSync(path.join(ROOT, d, "meta.json"))).sort();
const meta = mergeScenes(ROOT, scenes);
const seen = {};
const lines = [{ id: "v00", text: INTRO_VOICE, t: 600 }];
for (const c of meta.captions) {
  const entry = NARRATION.find(([start, occ]) => c.text.startsWith(start) && (seen[start] ?? 0) === occ);
  const key = entry?.[0];
  if (key) seen[key] = (seen[key] ?? 0) + 1;
  const text = entry?.[2] ?? c.text;
  lines.push({ id: "v" + String(lines.length).padStart(2, "0"), text, t: c.t + INTRO });
}

// ───────── 2. Voix off ─────────
const voiceDir = path.join(ROOT, "voix");
mkdirSync(voiceDir, { recursive: true });
writeFileSync(path.join(ROOT, "narration.json"), JSON.stringify(lines.map(({ id, text }) => ({ id, text }))));
console.log("Synthèse vocale de", lines.length, "répliques…");
execFileSync("powershell", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-File", "presentation/demo/tts.ps1",
  "-InFile", path.join(ROOT, "narration.json"), "-OutDir", voiceDir], { stdio: "inherit" });
for (const l of lines) l.dur = wavDuration(path.join(voiceDir, l.id + ".wav"));

// La carte titre dure au moins le temps de sa voix (+ une respiration) : jamais deux voix en même temps.
let intro = INTRO;
const introNeeded = 700 + 250 + lines[0].dur + 900;
if (introNeeded > INTRO) {
  intro = introNeeded;
  const d = introNeeded - INTRO;
  for (let k = 1; k < lines.length; k++) lines[k].t += d;
  meta.frames.forEach((f) => (f.t += d));
  meta.end += d;
}

// ───────── 3. Chronologie : on décale tout de l'intro, et on fige l'image quand la voix est plus longue que la scène ─────────
const frames = meta.frames.map((f) => ({ ...f, t: f.t + INTRO }));
let end = meta.end + INTRO;
const LEAD = 250, TAIL = 700;
for (let i = 1; i < lines.length; i++) {
  const next = i + 1 < lines.length ? lines[i + 1].t : end;
  const need = LEAD + lines[i].dur + TAIL;
  if (next - lines[i].t < need) {
    const delta = need - (next - lines[i].t);
    for (const f of frames) if (f.t >= next) f.t += delta;
    for (let j = i + 1; j < lines.length; j++) lines[j].t += delta;
    end += delta;
  }
}
lines[0].t = 700; // voix de la carte titre
end += OUTRO;
const final = { frames, lines: lines.map((l) => ({ ...l, file: "voix/" + l.id + ".wav" })), end, intro, outro: OUTRO };
// Contrôle : aucune réplique ne doit commencer avant la fin de la précédente.
for (let k = 0; k + 1 < lines.length; k++) if (lines[k].t + 250 + lines[k].dur > lines[k + 1].t + 250) throw new Error("Voix superposées : " + lines[k].id);
writeFileSync(path.join(ROOT, "final.json"), JSON.stringify(final));
copyFileSync("public/logo.png", path.join(ROOT, "logo.png"));
console.log("Durée finale :", Math.round(end / 1000), "s");

// ───────── 4. Encodage (Chromium : canvas + Web Audio + MediaRecorder) ─────────
const HTML = `<!doctype html><meta charset="utf-8"><body style="margin:0;background:#000">
<canvas id="c" width="1920" height="1080"></canvas>
<script>
const W = 1920, H = 1080, SX = 240, SY = 28, SW = 1440, SH = 900, BAND = SY + SH + 14;
const cv = document.getElementById('c'); const ctx = cv.getContext('2d');
const INK = '#1D1A3A', MUTED = '#5E5A82', BRAND = '#6A38DC';

function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
function bgCanvas(withScreen) {
  const b = document.createElement('canvas'); b.width = W; b.height = H; const g = b.getContext('2d');
  const grd = g.createLinearGradient(0, 0, W, H); grd.addColorStop(0, '#F4F1FD'); grd.addColorStop(1, '#E6E0F8');
  g.fillStyle = grd; g.fillRect(0, 0, W, H);
  g.fillStyle = 'rgba(106,56,220,0.07)'; g.beginPath(); g.arc(W - 120, 120, 260, 0, 7); g.fill(); g.beginPath(); g.arc(90, H - 60, 200, 0, 7); g.fill();
  if (withScreen) { g.save(); g.shadowColor = 'rgba(40,20,100,0.22)'; g.shadowBlur = 48; g.shadowOffsetY = 14; g.fillStyle = '#fff'; rr(g, SX, SY, SW, SH, 14); g.fill(); g.restore(); }
  return b;
}
const BG_DESK = bgCanvas(true), BG_PLAIN = bgCanvas(false);
function wrap(text, max) { const words = text.split(' '); const out = []; let line = '';
  for (const w of words) { const t = line ? line + ' ' + w : w; if (ctx.measureText(t).width > max && line) { out.push(line); line = w; } else line = t; }
  if (line) out.push(line); return out; }

function card(logo, title, sub, small, alpha) {
  ctx.globalAlpha = alpha; ctx.drawImage(BG_PLAIN, 0, 0);
  const lh = 230, lw = lh * logo.width / logo.height; ctx.drawImage(logo, (W - lw) / 2, 230, lw, lh);
  ctx.textAlign = 'center'; ctx.fillStyle = INK; ctx.font = '800 96px Inter, Segoe UI, Arial'; ctx.fillText(title, W / 2, 590);
  ctx.fillStyle = MUTED; ctx.font = '500 38px Inter, Segoe UI, Arial'; ctx.fillText(sub, W / 2, 660);
  if (small) { ctx.fillStyle = BRAND; ctx.font = '700 26px Inter, Segoe UI, Arial'; ctx.fillText(small.toUpperCase(), W / 2, 740); }
  ctx.textAlign = 'left'; ctx.globalAlpha = 1;
}

function drawFrame(img) {
  if (img.height > img.width) { // téléphone
    ctx.drawImage(BG_PLAIN, 0, 0);
    const h = SH - 20, w = img.width * h / img.height, x = (W - w) / 2, y = SY + 10, pad = 14;
    ctx.save(); ctx.shadowColor = 'rgba(40,20,100,0.30)'; ctx.shadowBlur = 50; ctx.shadowOffsetY = 18;
    ctx.fillStyle = '#16132A'; rr(ctx, x - pad, y - pad, w + pad * 2, h + pad * 2, 52); ctx.fill(); ctx.restore();
    ctx.save(); rr(ctx, x, y, w, h, 40); ctx.clip(); ctx.drawImage(img, x, y, w, h); ctx.restore();
  } else {
    ctx.drawImage(BG_DESK, 0, 0);
    const s = Math.min(SW / img.width, SH / img.height), w = img.width * s, h = img.height * s;
    ctx.save(); rr(ctx, SX, SY, SW, SH, 14); ctx.clip(); ctx.drawImage(img, SX + (SW - w) / 2, SY + (SH - h) / 2, w, h); ctx.restore();
  }
}

function drawCaption(text, alpha) {
  ctx.globalAlpha = alpha; ctx.font = '600 31px Inter, Segoe UI, Arial'; ctx.textAlign = 'center';
  const lines = wrap(text, 1360).slice(0, 2); const lh = 42; const y0 = BAND + (H - BAND - lines.length * lh) / 2 + 30;
  ctx.fillStyle = BRAND; ctx.fillRect(W / 2 - 30, BAND + 6, 60, 4);
  ctx.fillStyle = INK; lines.forEach((l, k) => ctx.fillText(l, W / 2, y0 + k * lh));
  ctx.textAlign = 'left'; ctx.globalAlpha = 1;
}

// ─── Musique d'ambiance générée (accords doux + arpège + basse), sans fichier externe ───
function buildMusic(ac, out, t0, dur) {
  const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2200; lp.Q.value = 0.3;
  const dry = ac.createGain(); dry.gain.value = 0.75; const wet = ac.createGain(); wet.gain.value = 0.45;
  const rev = ac.createConvolver(); const len = ac.sampleRate * 3.2; const ir = ac.createBuffer(2, len, ac.sampleRate);
  for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6); }
  rev.buffer = ir; lp.connect(dry).connect(out); lp.connect(rev).connect(wet).connect(out);
  const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
  const CH = [[48, 55, 59, 62, 64], [45, 52, 55, 60, 64], [41, 48, 52, 57, 60], [43, 50, 55, 59, 62]];
  const BAR = 8; let seed = 7; const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
  for (let k = 0, t = t0; t < t0 + dur; k++, t += BAR) {
    const chord = CH[k % CH.length];
    for (const m of chord) for (const det of [-6, 6]) {
      const o = ac.createOscillator(); o.type = det < 0 ? 'triangle' : 'sine'; o.frequency.value = hz(m); o.detune.value = det;
      const g = ac.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.018, t + 2.6); g.gain.setValueAtTime(0.018, t + BAR - 1.2); g.gain.linearRampToValueAtTime(0, t + BAR + 2.2);
      o.connect(g).connect(lp); o.start(t); o.stop(t + BAR + 2.4);
    }
    const b = ac.createOscillator(); b.type = 'sine'; b.frequency.value = hz(chord[0] - 12);
    const bg = ac.createGain(); bg.gain.setValueAtTime(0, t); bg.gain.linearRampToValueAtTime(0.07, t + 1.5); bg.gain.linearRampToValueAtTime(0, t + BAR + 0.5);
    b.connect(bg).connect(lp); b.start(t); b.stop(t + BAR + 0.6);
    for (let s = 0; s < BAR; s += 0.5) {
      if (rnd() < 0.42) continue;
      const m = chord[1 + Math.floor(rnd() * 4)] + 12; const tt = t + s;
      const o = ac.createOscillator(); o.type = 'sine'; o.frequency.value = hz(m);
      const g = ac.createGain(); g.gain.setValueAtTime(0, tt); g.gain.linearRampToValueAtTime(0.03, tt + 0.015); g.gain.exponentialRampToValueAtTime(0.0008, tt + 1.6);
      o.connect(g).connect(lp); o.start(tt); o.stop(tt + 1.7);
    }
  }
}

async function run() {
  const meta = await (await fetch('/final.json')).json();
  const logo = await createImageBitmap(await (await fetch('/logo.png')).blob());
  const ac = new AudioContext({ sampleRate: 48000 });
  const dest = ac.createMediaStreamDestination();
  const comp = ac.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 3; comp.connect(dest);
  const music = ac.createGain(); music.gain.value = 0; music.connect(comp);
  const voice = ac.createGain(); voice.gain.value = 1.15; voice.connect(comp);
  const buffers = await Promise.all(meta.lines.map(async (l) => ac.decodeAudioData(await (await fetch('/' + l.file)).arrayBuffer())));

  const type = ['video/mp4;codecs=avc1.640028,mp4a.40.2', 'video/mp4;codecs=avc1,mp4a.40.2', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm'].find(t => MediaRecorder.isTypeSupported(t));
  const stream = new MediaStream([...cv.captureStream(30).getVideoTracks(), ...dest.stream.getAudioTracks()]);
  const rec = new MediaRecorder(stream, { mimeType: type, videoBitsPerSecond: 7_000_000, audioBitsPerSecond: 192_000 });
  const chunks = []; rec.ondataavailable = e => e.data.size && chunks.push(e.data);
  const done = new Promise(r => rec.onstop = r);

  card(logo, 'ObstetiCare', 'Gestion de cabinet & suivi obstétrical', 'Démo — Cabinet du Dr Anna Dia', 1);
  rec.start(1000);
  const A0 = ac.currentTime + 0.35; const start = performance.now() + 350;
  const D = meta.end / 1000;
  // musique : fondu d'entrée, baisse sous la voix, fondu de sortie
  buildMusic(ac, music, A0, D + 2);
  const MUS = 0.9, DUCK = 0.32;
  music.gain.setValueAtTime(0, A0); music.gain.linearRampToValueAtTime(MUS, A0 + 2.5);
  meta.lines.forEach((l, i) => {
    const t = A0 + (l.t + 250) / 1000; const d = buffers[i].duration;
    const src = ac.createBufferSource(); src.buffer = buffers[i]; src.connect(voice); src.start(t);
    music.gain.setTargetAtTime(DUCK, t - 0.35, 0.12); music.gain.setTargetAtTime(MUS, t + d + 0.2, 0.5);
  });
  music.gain.setTargetAtTime(0, A0 + D - 3, 0.8);

  let cur = null, curIdx = -1, loading = false;
  const load = async (i) => { loading = true; const next = await createImageBitmap(await (await fetch('/' + meta.frames[i].file)).blob()); const old = cur; cur = next; curIdx = i; loading = false; if (old) old.close(); };
  await load(0);
  await new Promise(resolve => {
    const tick = () => {
      const t = (ac.currentTime - A0) * 1000;
      if (t >= meta.end) return resolve();
      let i = Math.max(curIdx, 0); while (i + 1 < meta.frames.length && meta.frames[i + 1].t <= t) i++;
      if (i !== curIdx && !loading && meta.frames[i].t <= t) load(i);
      if (t < meta.intro) {
        card(logo, 'ObstetiCare', 'Gestion de cabinet & suivi obstétrical', 'Démo — Cabinet du Dr Anna Dia', 1);
      } else if (t > meta.end - meta.outro) {
        if (cur) drawFrame(cur);
        card(logo, 'ObstetiCare', 'Le suivi de vos patientes, de la consultation à l\\'accouchement', 'Merci de votre attention', Math.min(1, (t - (meta.end - meta.outro)) / 900));
      } else {
        if (cur) drawFrame(cur);
        const fadeIn = t - meta.intro; if (fadeIn < 700) card(logo, 'ObstetiCare', 'Gestion de cabinet & suivi obstétrical', 'Démo — Cabinet du Dr Anna Dia', 1 - fadeIn / 700);
        let li = -1; for (let k = 1; k < meta.lines.length; k++) if (meta.lines[k].t <= t) li = k;
        if (li > 0) {
          const l = meta.lines[li]; const shownFor = t - l.t; const until = l.t + 250 + l.dur + 2600;
          const a = Math.min(1, shownFor / 250) * (t > until ? Math.max(0, 1 - (t - until) / 400) : 1);
          if (a > 0) drawCaption(l.text, a);
        }
      }
      setTimeout(tick, 1000 / 30);
    };
    tick();
  });
  rec.stop(); await done;
  await fetch('/upload?type=' + encodeURIComponent(type), { method: 'POST', body: new Blob(chunks, { type }) });
  window.__done = true;
}
run().catch(e => { window.__error = String(e && e.stack || e); });
</script>`;
writeFileSync(path.join(ROOT, "produce.html"), HTML);

let outPath = null;
const TYPES = { ".html": "text/html", ".json": "application/json", ".jpg": "image/jpeg", ".png": "image/png", ".wav": "audio/wav" };
const server = http.createServer((req, res) => {
  const url = new URL(req.url, "http://x");
  if (req.method === "POST" && url.pathname === "/upload") {
    const type = url.searchParams.get("type") ?? "";
    outPath = `${OUT}.${type.includes("mp4") ? "mp4" : "webm"}`;
    const chunks = [];
    req.on("data", (c) => chunks.push(c));
    req.on("end", () => { writeFileSync(outPath, Buffer.concat(chunks)); res.end("ok"); });
    return;
  }
  const file = path.join(ROOT, url.pathname === "/" ? "produce.html" : decodeURIComponent(url.pathname));
  if (!existsSync(file)) { res.statusCode = 404; return res.end(); }
  res.setHeader("Content-Type", TYPES[path.extname(file)] ?? "application/octet-stream");
  res.end(readFileSync(file));
});
await new Promise((r) => server.listen(0, r));
const browser = await puppeteer.launch({ headless: true, args: ["--autoplay-policy=no-user-gesture-required"] });
const page = await browser.newPage();
await page.setViewport({ width: 1920, height: 1080 });
page.on("console", (m) => m.type() === "error" && console.error("page:", m.text()));
page.on("error", (e) => console.error("crash:", e.message));
page.on("pageerror", (e) => console.error("pageerror:", e.message));
const t0 = Date.now(); const timer = setInterval(() => console.log("… " + Math.round((Date.now() - t0) / 1000) + " s"), 30000);
console.log("Encodage en temps réel…");
await page.goto(`http://localhost:${server.address().port}/`);
// Boucle côté Node : un waitForFunction de plusieurs minutes dépasse le délai du protocole CDP.
while (!(await page.evaluate("window.__done === true || !!window.__error"))) await new Promise((r) => setTimeout(r, 2000));
clearInterval(timer);
const err = await page.evaluate("window.__error");
await browser.close();
server.close();
if (err) throw new Error(err);
// MediaRecorder écrit un MP4 fragmenté sans durée : on le convertit en MP4 classique (durée, avance rapide).
if (outPath.endsWith(".mp4")) remux(outPath, outPath);
console.log("Vidéo :", outPath);
