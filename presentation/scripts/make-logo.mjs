// Génère les assets du logo ObstetiCare à partir du PNG fourni (fond blanc) :
//  - public/logo.png     : logo détouré (fond transparent), le canal alpha sert aussi de masque CSS
//  - public/favicon.png  : icône d'application 512x512 (logo centré sur fond blanc)
//  - src/app/favicon.ico : favicon 48x48 (PNG embarqué dans un conteneur ICO)
// Usage : node presentation/scripts/make-logo.mjs "<chemin du logo source>"
import { createRequire } from "node:module";
import { writeFileSync } from "node:fs";
import path from "node:path";

const require = createRequire(import.meta.url);
const sharp = require(path.resolve("node_modules/.pnpm/sharp@0.35.3_@types+node@20.19.43/node_modules/sharp"));

const src = process.argv[2];
if (!src) throw new Error("Chemin du logo source requis");

const { data, info } = await sharp(src).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const W = info.width;
const H = info.height;

// Le logo est violet sur blanc : l'opacité se déduit de "à quel point le pixel s'éloigne du blanc".
// Le violet foncé (canal mini ≈ 20) devient opaque, le violet clair devient un violet translucide —
// la bicolore du logo est donc conservée par l'alpha seul, quelle que soit la couleur d'affichage.
const DARK_MIN = 20;
const out = Buffer.alloc(W * H * 4);
let minX = W, minY = H, maxX = 0, maxY = 0;
for (let i = 0; i < W * H; i++) {
  const r = data[i * 4], g = data[i * 4 + 1], b = data[i * 4 + 2];
  // Le PNG source est déjà détouré : on combine son alpha et l'éloignement du blanc.
  let a = ((data[i * 4 + 3] / 255) * (255 - Math.min(r, g, b))) / (255 - DARK_MIN);
  a = a < 0.04 ? 0 : Math.min(1, a);
  out[i * 4] = 91; // #5B14B8
  out[i * 4 + 1] = 20;
  out[i * 4 + 2] = 184;
  out[i * 4 + 3] = Math.round(a * 255);
  if (a > 0.1) {
    const x = i % W, y = (i / W) | 0;
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
  }
}

const crop = { left: minX, top: minY, width: maxX - minX + 1, height: maxY - minY + 1 };
const logo = await sharp(out, { raw: { width: W, height: H, channels: 4 } }).extract(crop).png().toBuffer();

// Version web : 640px de large suffisent (affichée à ≤ 160px, retina inclus).
const web = await sharp(logo).resize({ width: 640 }).png({ compressionLevel: 9 }).toBuffer();
writeFileSync("public/logo.png", web);
const webMeta = await sharp(web).metadata();

// Icône d'application : logo centré sur fond blanc, avec marge (zone sûre "maskable").
const ICON = 512;
const inner = await sharp(logo).resize({ width: 330, height: 330, fit: "inside" }).png().toBuffer();
const icon = await sharp({ create: { width: ICON, height: ICON, channels: 4, background: "#ffffff" } })
  .composite([{ input: inner, gravity: "center" }])
  .png({ compressionLevel: 9 })
  .toBuffer();
writeFileSync("public/favicon.png", icon);

// favicon.ico : un seul PNG 48x48 dans un conteneur ICO.
// (logo plus grand que dans l'icône d'application : à 16-48 px chaque pixel compte)
const inner48 = await sharp(logo).resize({ width: 44, height: 44, fit: "inside" }).png().toBuffer();
const roundedMask = Buffer.from(
  '<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48"><rect width="48" height="48" rx="10" ry="10" fill="#fff"/></svg>'
);
const png48 = await sharp({ create: { width: 48, height: 48, channels: 4, background: "#ffffff" } })
  .composite([{ input: inner48, gravity: "center" }, { input: roundedMask, blend: "dest-in" }])
  .png()
  .toBuffer();
const header = Buffer.alloc(22);
header.writeUInt16LE(0, 0); // réservé
header.writeUInt16LE(1, 2); // type : icône
header.writeUInt16LE(1, 4); // nombre d'images
header[6] = 48; // largeur
header[7] = 48; // hauteur
header.writeUInt16LE(1, 10); // plans
header.writeUInt16LE(32, 12); // bits par pixel
header.writeUInt32LE(png48.length, 14);
header.writeUInt32LE(22, 18);
writeFileSync("src/app/favicon.ico", Buffer.concat([header, png48]));

console.log(`logo.png ${webMeta.width}x${webMeta.height} (ratio ${(webMeta.width / webMeta.height).toFixed(4)})`);
