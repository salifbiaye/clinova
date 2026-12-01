import { createRequire } from "node:module";
import path from "node:path";
const require = createRequire(import.meta.url);
const sharp = require(path.resolve("node_modules/.pnpm/sharp@0.35.3_@types+node@20.19.43/node_modules/sharp"));
const src = process.argv[2];
const m = await sharp(src).metadata();
console.log(m.width, m.height, m.channels, m.hasAlpha, m.format);
const { data, info } = await sharp(src).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const px = (x, y) => Array.from(data.slice((y * info.width + x) * 4, (y * info.width + x) * 4 + 4));
console.log("corner", px(2, 2), "center-ish", px(Math.floor(info.width*0.5), Math.floor(info.height*0.5)), "body", px(Math.floor(info.width*0.37), Math.floor(info.height*0.3)));
const h = {};
let purple = 0;
for (let i = 0; i < info.width*info.height; i++) { const a = data[i*4+3]; const k = a===0?"0":a===255?"255":"mid"; h[k]=(h[k]||0)+1; if (data[i*4]<200 && data[i*4+3]===0) purple++; }
console.log(h, "rgb-dark-but-alpha0:", purple);
