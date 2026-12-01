import puppeteer from "puppeteer";
import http from "node:http";
import { readFileSync, statSync } from "node:fs";
const file = "presentation/demo/ObstetiCare-demo.mp4";
const srv = http.createServer((req, res) => {
  if (req.url === "/") { res.setHeader("Content-Type","text/html"); return res.end('<video id=v src="/v.mp4" muted style="width:1280px"></video>'); }
  const size = statSync(file).size; const range = req.headers.range;
  if (range) { const [a,b] = range.replace("bytes=","").split("-"); const s = +a, e = b ? +b : size-1;
    res.writeHead(206, {"Content-Range":`bytes ${s}-${e}/${size}`,"Accept-Ranges":"bytes","Content-Length":e-s+1,"Content-Type":"video/mp4"});
    return res.end(readFileSync(file).subarray(s, e+1)); }
  res.setHeader("Content-Type","video/mp4"); res.end(readFileSync(file));
});
await new Promise(r => srv.listen(0, r));
const b = await puppeteer.launch({ headless: true });
const p = await b.newPage(); await p.setViewport({ width: 1280, height: 720 });
await p.goto(`http://localhost:${srv.address().port}/`);
const dur = await p.evaluate(() => new Promise(r => { const v = document.getElementById("v"); v.onloadedmetadata = () => r([v.duration, v.videoWidth, v.videoHeight]); if (v.readyState) r([v.duration, v.videoWidth, v.videoHeight]); }));
console.log("durée/taille", dur);
for (const t of [5, 40, 100, 150, 225]) {
  await p.evaluate(t => new Promise(r => { const v = document.getElementById("v"); v.onseeked = r; v.currentTime = t; }), t);
  await p.screenshot({ path: `presentation/demo/shots/video-${t}.png` });
}
await b.close(); srv.close();
