import puppeteer from "puppeteer";
import http from "node:http";
import { readFileSync, writeFileSync } from "node:fs";
import { remux } from "./presentation/demo/remux.mjs";
const vid = readFileSync("presentation/demo/ObstetiCare-demo-ok.mp4");
const srv = http.createServer((q, r) => { if (q.url === "/v.mp4") { r.setHeader("Content-Type", "video/mp4"); r.end(vid); } else { r.setHeader("Content-Type", "text/html"); r.end('<video id="v" src="/v.mp4" muted></video><canvas id="c" width="480" height="270"></canvas>'); } });
await new Promise((r) => srv.listen(0, r));
const b = await puppeteer.launch({ headless: true, args: ["--autoplay-policy=no-user-gesture-required"] }); const p = await b.newPage();
await p.goto(`http://localhost:${srv.address().port}/`);
await p.evaluate(async () => { const v = document.getElementById("v"); v.playbackRate = 16; await v.play(); });
for (let k = 0; k < 6; k++) {
  await new Promise((r) => setTimeout(r, 2500));
  const [img, t] = await p.evaluate(() => { const v = document.getElementById("v"); const c = document.getElementById("c"); c.getContext("2d").drawImage(v, 0, 0, 480, 270); return [c.toDataURL("image/jpeg", 0.7), v.currentTime]; });
  writeFileSync(`presentation/demo/shots/play-${k}.jpg`, Buffer.from(img.split(",")[1], "base64")); console.log(k, Math.round(t));
}
await b.close(); srv.close();
