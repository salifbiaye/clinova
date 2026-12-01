// Convertit le MP4 « fragmenté » produit par MediaRecorder (moov sans durée + moof/mdat) en MP4
// classique : un seul mdat et des tables d'échantillons complètes (stts, ctts, stss, stsc, stsz, co64).
// Résultat : durée correcte, barre de lecture et avance rapide fonctionnelles dans tous les lecteurs.
//
//   node presentation/demo/remux.mjs entree.mp4 sortie.mp4
import { readFileSync, writeFileSync } from "node:fs";

const CONTAINERS = new Set(["moov", "trak", "mdia", "minf", "stbl", "mvex", "moof", "traf", "edts", "dinf"]);

function parse(buf, start, end) {
  const out = [];
  let i = start;
  while (i + 8 <= end) {
    let size = buf.readUInt32BE(i);
    const type = buf.toString("ascii", i + 4, i + 8);
    let hdr = 8;
    if (size === 1) { size = Number(buf.readBigUInt64BE(i + 8)); hdr = 16; }
    if (size === 0) size = end - i;
    const box = { type, start: i, size, hdr, data: buf.subarray(i + hdr, i + size) };
    if (CONTAINERS.has(type)) box.children = parse(buf, i + hdr, i + size);
    out.push(box);
    i += size;
  }
  return out;
}
const find = (boxes, type) => boxes?.find((b) => b.type === type);
const findAll = (boxes, type) => boxes?.filter((b) => b.type === type) ?? [];

function box(type, payload) {
  const parts = Array.isArray(payload) ? payload : [payload];
  const len = parts.reduce((n, p) => n + p.length, 0);
  const head = Buffer.alloc(8);
  head.writeUInt32BE(8 + len, 0);
  head.write(type, 4, "ascii");
  return Buffer.concat([head, ...parts]);
}
const serialize = (b) => (b.children ? box(b.type, b.children.map(serialize)) : box(b.type, Buffer.from(b.data)));
const fullHeader = (version = 0, flags = 0) => Buffer.from([version, (flags >> 16) & 255, (flags >> 8) & 255, flags & 255]);
function u32s(values) { const b = Buffer.alloc(values.length * 4); values.forEach((v, k) => b.writeUInt32BE(v >>> 0, k * 4)); return b; }

export function remux(inFile, outFile) {
  const buf = readFileSync(inFile);
  const top = parse(buf, 0, buf.length);
  const moov = find(top, "moov");
  const mvex = find(moov.children, "mvex");
  if (!mvex) { writeFileSync(outFile, buf); return { fragmented: false }; }

  // Valeurs par défaut de chaque piste (trex)
  const trex = {};
  for (const t of findAll(mvex.children, "trex")) {
    const d = t.data;
    trex[d.readUInt32BE(4)] = { dur: d.readUInt32BE(12), size: d.readUInt32BE(16), flags: d.readUInt32BE(20) };
  }

  // Échantillons de chaque piste, regroupés par « chunk » (une course de fragment = un chunk)
  const tracks = {}; // id -> { chunks: [{ samples: [{ off, size, dur, cto, sync }] }] }
  for (const moof of findAll(top, "moof")) {
    for (const traf of findAll(moof.children, "traf")) {
      const tfhd = find(traf.children, "tfhd").data;
      const tf = tfhd.readUInt32BE(0) & 0xffffff;
      const id = tfhd.readUInt32BE(4);
      let p = 8;
      let base = moof.start;
      if (tf & 0x1) { base = Number(tfhd.readBigUInt64BE(p)); p += 8; }
      if (tf & 0x2) p += 4;
      const def = { ...trex[id] };
      if (tf & 0x8) { def.dur = tfhd.readUInt32BE(p); p += 4; }
      if (tf & 0x10) { def.size = tfhd.readUInt32BE(p); p += 4; }
      if (tf & 0x20) { def.flags = tfhd.readUInt32BE(p); p += 4; }
      const tr = (tracks[id] ??= { chunks: [] });
      for (const trun of findAll(traf.children, "trun")) {
        const d = trun.data;
        const version = d[0];
        const fl = d.readUInt32BE(0) & 0xffffff;
        const count = d.readUInt32BE(4);
        let q = 8;
        let dataOffset = 0;
        if (fl & 0x1) { dataOffset = d.readInt32BE(q); q += 4; }
        let firstFlags = null;
        if (fl & 0x4) { firstFlags = d.readUInt32BE(q); q += 4; }
        let off = base + dataOffset;
        const samples = [];
        for (let k = 0; k < count; k++) {
          const dur = fl & 0x100 ? d.readUInt32BE((q += 4) - 4) : def.dur;
          const size = fl & 0x200 ? d.readUInt32BE((q += 4) - 4) : def.size;
          let flags = fl & 0x400 ? d.readUInt32BE((q += 4) - 4) : def.flags;
          if (k === 0 && firstFlags !== null) flags = firstFlags;
          let cto = 0;
          if (fl & 0x800) { cto = version ? d.readInt32BE(q) : d.readUInt32BE(q); q += 4; }
          samples.push({ off, size, dur, cto, sync: (flags & 0x10000) === 0 });
          off += size;
        }
        if (samples.length) tr.chunks.push({ samples });
      }
    }
  }

  // Nouveau mdat : les chunks dans l'ordre d'origine (pistes entrelacées, comme le fichier source)
  const order = [];
  for (const moof of findAll(top, "moof")) for (const traf of findAll(moof.children, "traf")) order.push(find(traf.children, "tfhd").data.readUInt32BE(4));
  const cursor = {};
  const pieces = [];
  let mdatLen = 0;
  const chunkPos = {}; // id -> positions relatives dans le mdat
  for (const id of order) {
    const k = (cursor[id] = (cursor[id] ?? -1) + 1);
    const chunk = tracks[id].chunks[k];
    if (!chunk) continue;
    (chunkPos[id] ??= []).push(mdatLen);
    for (const s of chunk.samples) { pieces.push(buf.subarray(s.off, s.off + s.size)); mdatLen += s.size; }
  }

  const mvhd = find(moov.children, "mvhd");
  const movieTs = mvhd.data[0] ? mvhd.data.readUInt32BE(20) : mvhd.data.readUInt32BE(12);
  let movieDur = 0;

  const ftyp = box("ftyp", [Buffer.from("isom"), u32s([512]), Buffer.from("isomiso2avc1mp41")]);
  const build = (mdatStart) => {
    const traks = [];
    for (const trak of findAll(moov.children, "trak")) {
      const tkhd = find(trak.children, "tkhd");
      const id = tkhd.data[0] ? tkhd.data.readUInt32BE(20) : tkhd.data.readUInt32BE(12);
      const tr = tracks[id];
      const mdia = find(trak.children, "mdia");
      const mdhd = find(mdia.children, "mdhd");
      const ts = mdhd.data[0] ? mdhd.data.readUInt32BE(20) : mdhd.data.readUInt32BE(12);
      const all = tr ? tr.chunks.flatMap((c) => c.samples) : [];
      const mediaDur = all.reduce((n, s) => n + s.dur, 0);
      const trackDur = Math.round((mediaDur * movieTs) / ts);
      movieDur = Math.max(movieDur, trackDur);

      // durées : tkhd (échelle du film) et mdhd (échelle de la piste)
      const tk = Buffer.from(tkhd.data);
      if (tk[0]) tk.writeBigUInt64BE(BigInt(trackDur), 28); else tk.writeUInt32BE(trackDur, 20);
      const md = Buffer.from(mdhd.data);
      if (md[0]) md.writeBigUInt64BE(BigInt(mediaDur), 24); else md.writeUInt32BE(mediaDur, 16);

      // tables d'échantillons
      const stts = [];
      for (const s of all) { const last = stts[stts.length - 1]; if (last && last[1] === s.dur) last[0]++; else stts.push([1, s.dur]); }
      const hasCto = all.some((s) => s.cto !== 0);
      const ctts = [];
      for (const s of all) { const last = ctts[ctts.length - 1]; if (last && last[1] === s.cto) last[0]++; else ctts.push([1, s.cto]); }
      const syncIdx = all.map((s, k) => (s.sync ? k + 1 : 0)).filter(Boolean);
      const stsc = [];
      tr?.chunks.forEach((c, k) => { const last = stsc[stsc.length - 1]; if (!last || last[1] !== c.samples.length) stsc.push([k + 1, c.samples.length, 1]); });
      const positions = (chunkPos[id] ?? []).map((p) => BigInt(mdatStart + p));

      const minf = find(mdia.children, "minf");
      const stbl = find(minf.children, "stbl");
      const stsd = find(stbl.children, "stsd");
      const co64 = Buffer.alloc(positions.length * 8);
      positions.forEach((p, k) => co64.writeBigUInt64BE(p, k * 8));
      const newStbl = [
        serialize(stsd),
        box("stts", [fullHeader(), u32s([stts.length, ...stts.flat()])]),
        ...(hasCto ? [box("ctts", [fullHeader(1), u32s([ctts.length, ...ctts.flat()])])] : []),
        ...(syncIdx.length && syncIdx.length < all.length ? [box("stss", [fullHeader(), u32s([syncIdx.length, ...syncIdx])])] : []),
        box("stsc", [fullHeader(), u32s([stsc.length, ...stsc.flat()])]),
        box("stsz", [fullHeader(), u32s([0, all.length, ...all.map((s) => s.size)])]),
        box("co64", [fullHeader(), u32s([positions.length]), co64]),
      ];
      const newMinf = box("minf", minf.children.map((c) => (c.type === "stbl" ? box("stbl", newStbl) : serialize(c))));
      const newMdia = box("mdia", mdia.children.map((c) => (c.type === "mdhd" ? box("mdhd", md) : c.type === "minf" ? newMinf : serialize(c))));
      traks.push(box("trak", trak.children.map((c) => (c.type === "tkhd" ? box("tkhd", tk) : c.type === "mdia" ? newMdia : serialize(c)))));
    }
    const mv = Buffer.from(mvhd.data);
    if (mv[0]) mv.writeBigUInt64BE(BigInt(movieDur), 24); else mv.writeUInt32BE(movieDur, 16);
    const rest = moov.children.filter((c) => !["mvhd", "trak", "mvex"].includes(c.type)).map(serialize);
    return box("moov", [box("mvhd", mv), ...traks, ...rest]);
  };

  // moov placé AVANT les données (« faststart ») : on calcule sa taille, puis les décalages réels.
  const probe = build(0);
  const mdatHeader = Buffer.alloc(16);
  mdatHeader.writeUInt32BE(1, 0);
  mdatHeader.write("mdat", 4, "ascii");
  mdatHeader.writeBigUInt64BE(BigInt(16 + mdatLen), 8);
  const mdatStart = ftyp.length + probe.length + 16;
  const moovFinal = build(mdatStart);
  writeFileSync(outFile, Buffer.concat([ftyp, moovFinal, mdatHeader, ...pieces]));
  return { fragmented: true, seconds: movieDur / movieTs };
}

if (process.argv[1]?.endsWith("remux.mjs")) {
  const [, , input, output] = process.argv;
  console.log(remux(input, output ?? input.replace(/\.mp4$/, "-ok.mp4")));
}
