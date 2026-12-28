// =========================================================
//  v1.1 (2026-12-28) — 🔢 CHHOTE CODE bhi (malik ki photo: garam masala 0.25, code '49' -> 'saaf nazar nahi aaya'): 1-3 harf wala code sirf CODE128 (apni jaanch rakhta hai) + 3 lakeeron par
//    ek jaisa parha ho. Naap: 150 asal tasveeron (parchi, screen, rasid) ke 1200 chakkar mein ek bhi jhoota chhota code nahi.
//  bc-read.js  v1.0 (2026-12-26) — 📷 TASVEER SE BARCODE PARHNA (AI ke baghair)
//  label-wa.js ka hissa (alag service nahi): worker_threads mein chalta hai taake wa-out (WhatsApp bhejna) ek pal bhi na ruke.
//  Library: @undecaf/zbar-wasm + jpeg-js — PC par apne folder bc-mods\ mein (label-wa.js lagata hai). Internet / AI nahi.
//  Raasta: seedhi tasveer -> 2 guna -> ghuma kar (35, 17, 60 darje dono taraf). Jis chakkar mein DUKAN ka koi barcode mil jaye wahin ruk jata hai.
//  Pehle zxing azmaya (24 mein 10), phir zbar (14), zbar + ghumana (18) — ghalat ek bhi nahi. Bohat dhundli / door ki = khali (label-wa AI se poochhta hai).
// =========================================================
const { parentPort, isMainThread, workerData } = require('worker_threads');

let Z = null, J = null;
function load(mods) {
  if (Z && J) return;
  Z = require(require.resolve('@undecaf/zbar-wasm', { paths: [mods] }));
  const j = require(require.resolve('jpeg-js', { paths: [mods] })); J = j.decode ? j : j.default;
}
function gray(d) {
  const n = d.width * d.height, g = new Uint8Array(n), s = d.data;
  for (let i = 0, k = 0; i < n; i++, k += 4) g[i] = (s[k] * 77 + s[k + 1] * 150 + s[k + 2] * 29) >> 8;
  return { w: d.width, h: d.height, g };
}
function half(s) {   // bohat bari tasveer = aadhi (tez)
  const W = s.w >> 1, H = s.h >> 1, o = new Uint8Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const p = y * 2 * s.w + x * 2; o[y * W + x] = (s.g[p] + s.g[p + 1] + s.g[p + s.w] + s.g[p + s.w + 1]) >> 2; }
  return { w: W, h: H, g: o };
}
function warp(s, ang, k) {
  const a = ang * Math.PI / 180, c = Math.cos(a), n = Math.sin(a);
  const W = Math.round((Math.abs(s.w * c) + Math.abs(s.h * n)) * k), H = Math.round((Math.abs(s.w * n) + Math.abs(s.h * c)) * k), o = new Uint8Array(W * H).fill(255), q = s.g;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const X = (x - W / 2) / k, Y = (y - H / 2) / k, u = X * c + Y * n + s.w / 2, v = -X * n + Y * c + s.h / 2, i = u | 0, j = v | 0;
    if (u < 0 || v < 0 || i >= s.w - 1 || j >= s.h - 1) continue;
    const f = u - i, g = v - j, p = j * s.w + i;
    o[y * W + x] = (q[p] * (1 - f) + q[p + 1] * f) * (1 - g) + (q[p + s.w] * (1 - f) + q[p + s.w + 1] * f) * g;
  }
  return { w: W, h: H, g: o };
}
// pakki qism = jis mein barcode khud apni jaanch rakhta hai; baqi (ITF, Codabar…) sirf jab dukan ka jana hua code ho
const STRONG = /EAN13|EAN8|UPCA|UPCE|ISBN13|CODE128/, OKQ = /EAN13|EAN8|UPCA|UPCE|ISBN13|CODE128|CODE39|CODE93|I25/;
async function scan(s) {
  const r = await Z.scanGrayBuffer(s.g.buffer.slice(s.g.byteOffset, s.g.byteOffset + s.g.byteLength), s.w, s.h);
  return r.map(x => ({ t: String(x.typeName || '').replace(/^ZBAR_/, ''), c: String(x.decode() || '').trim(), q: Number(x.quality) || 0 })).filter(x => x.c && OKQ.test(x.t) && (x.c.length >= 4 || (x.t === 'CODE128' && x.q >= 3 && /[1-9A-Za-z]/.test(x.c))));
}
// buf: JPEG · deep: ghuma kar bhi · isKnown(code) -> sach = dukan ka barcode
async function read(buf, { mods, deep = true, isKnown = () => false } = {}) {
  load(mods);
  const t0 = Date.now(); let s = gray(J.decode(buf, { useTArray: true, maxMemoryUsageInMB: 1024, maxResolutionInMP: 60 }));
  while (Math.max(s.w, s.h) > 2600) s = half(s);
  const big = Math.max(s.w, s.h) > 1700, k2 = big ? 1.5 : 2, kr = big ? 1.2 : 1.5;
  const P = deep ? [[0, 1], [0, k2], [35, kr], [-35, kr], [17, k2], [-17, k2], [60, kr], [-60, kr]] : [[0, 1], [0, k2]];
  const seen = new Map(); let hit = false, n = 0;
  for (const [a, k] of P) {
    n++;
    for (const x of await scan(!a && k === 1 ? s : warp(s, a, k))) { const ok = isKnown(x.c); if (!ok && !STRONG.test(x.t)) continue; if (!seen.has(x.c)) seen.set(x.c, { c: x.c, t: x.t, ok }); if (ok) hit = true; }
    if (hit) break;
  }
  return { codes: [...seen.values()], n, ms: Date.now() - t0 };
}
// POS mein likha code aur barcode ka 0 ka farq: UPC '036…' = EAN13 '0036…'
const forms = c => { const s = String(c || '').trim(), o = [s]; if (/^\d+$/.test(s)) { if (s.length === 13 && s[0] === '0') o.push(s.slice(1)); if (s.length === 12) o.push('0' + s); } return o; };
module.exports = { read, forms };

if (!isMainThread && workerData && workerData.bcRead) {
  let known = new Set();
  parentPort.on('message', async m => {
    if (m.known) { known = new Set(m.known); return; }
    try { const r = await read(Buffer.from(m.buf), { mods: workerData.mods, deep: m.deep, isKnown: c => forms(c).some(x => known.has(x)) }); parentPort.postMessage({ id: m.id, r }); }
    catch (e) { parentPort.postMessage({ id: m.id, err: String((e && e.message) || e).slice(0, 160) }); }
  });
}
