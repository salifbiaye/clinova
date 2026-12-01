import puppeteer from "puppeteer";
import http from "node:http";
import { readFileSync, writeFileSync } from "node:fs";
const vid = readFileSync("presentation/demo/ObstetiCare-demo-ok.mp4");
const srv = http.createServer((q, r) => { if (q.url === "/v.mp4") { r.setHeader("Content-Type", "video/mp4"); r.setHeader("Accept-Ranges", "bytes"); const m = /bytes=(d+)-(d*)/.exec(q.headers.range || ""); if (m) { const a = +m[1], e = m[2] ? +m[2] : vid.length - 1; r.statusCode = 206; r.setHeader("Content-Range", `bytes ${a}-${e}/${vid.length}`); r.end(vid.subarray(a, e + 1)); } else r.end(vid); } else { r.setHeader("Content-Type", "text/html"); r.end('<video id="v" src="/v.mp4" muted></video><canvas id="c" width="960" height="540"></canvas>'); } });
await new Promise((r) => srv.listen(0, r));
const b = await puppeteer.launch({ headless: true }); const p = await b.newPage();
await p.goto(`http://localhost:${srv.address().port}/`);
for (const t of [40, 150, 265]) {
  const data = await p.evaluate(async (t) => { const v = document.getElementById("v"); if (v.readyState < 1) await new Promise((r) => v.onloadedmetadata = r);
    v.currentTime = t; await new Promise((r) => v.onseeked = r); await new Promise((r) => setTimeout(r, 300)); const c = document.getElementById("c"); c.getContext("2d").drawImage(v, 0, 0, 960, 540); return [c.toDataURL("image/jpeg", 0.8), v.duration]; }, t);
  writeFileSync(`presentation/demo/shots/video-${t}.jpg`, Buffer.from(data[0].split(",")[1], "base64")); console.log(t, "durée", data[1]);
}
await b.close(); srv.close();
