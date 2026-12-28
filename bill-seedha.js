/* 🔄 bill-seedha.js — v1.0 (app v2.599.0): BILL KI TASVEER KHUD SEEDHI
   Malik (28 Dec 2026, Hafiz & Sons ka bill leta hua): AI ne ginti / rate EK LINE KHISKA diye — Dove par upar wali item ka maal. Har line ka hisaab phir
   bhi sahi (ginti × rate = raqam) aur kul bhi barabar, is liye app ki koi jaanch nahi pakar saki. Ilaaj = AI ko hamesha seedhi tasveer.
   1) naapo()  — phone khud dekhta hai ke likhai ki qatarein leti hain ya khari (AI nahi, ~50 ms). Leti lage = AI se EK chhota sawal: teen rukh mein kaun sa
      seedha (phone sirf SHAK karta hai, faisla AI ka — khari lakeeron wali table par ghalti na ho).
   2) jhukao() — thora tirchha / door-qareeb wala kaghaz (upar ki lines zyada jhuki, neeche kam): har khari patti upar neeche khiska kar qatarein seedhi.
   3) wohi t = {r, a, b, c} app ki apni tasveer par bhi lagta hai (ghumaUrl) — kaghaz ke tukde aur AI ki "y" EK hi tasveer par hon.
   r = 0 | 90 | 180 | 270 (ghari ki taraf) · jhukao: y(asal) = y + dhal × (x − W/2), dhal = a + b·u + c·u² (had ±9%), u = y/H − ½. Naap se azaad — chhoti bari dono tasveeron par wahi. */
const N = 900;
const cnv = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
const load = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(Error('tasveer nahi khuli')); i.src = src; });
const W = x => x.naturalWidth || x.width, H = x => x.naturalHeight || x.height;

/* syahi ke nuqte: apne ird-gird se saaf gehra, ird-gird roshan (kaghaz), paas aur bhi syahi ho (mez ki kharonch / daag nahi) */
function ink(im) {
  const k = Math.min(1, N / Math.max(W(im), H(im))), c = cnv(W(im) * k, H(im) * k), g = c.getContext('2d', { willReadFrequently: true });
  g.imageSmoothingQuality = 'high'; g.drawImage(im, 0, 0, c.width, c.height);
  const w = c.width, h = c.height, d = g.getImageData(0, 0, w, h).data, L = new Float32Array(w * h), M = new Uint8Array(w * h);
  for (let i = 0; i < w * h; i++) L[i] = d[i * 4] * 0.3 + d[i * 4 + 1] * 0.59 + d[i * 4 + 2] * 0.11;
  const sum = A => { const S = new Float64Array((w + 1) * (h + 1)); for (let y = 0; y < h; y++) { let r = 0; for (let x = 0; x < w; x++) { r += A[y * w + x]; S[(y + 1) * (w + 1) + x + 1] = S[y * (w + 1) + x + 1] + r; } } return S; };
  const box = (S, x, y, R, avg) => { const x0 = Math.max(0, x - R), x1 = Math.min(w, x + R + 1), y0 = Math.max(0, y - R), y1 = Math.min(h, y + R + 1), v = S[y1 * (w + 1) + x1] - S[y0 * (w + 1) + x1] - S[y1 * (w + 1) + x0] + S[y0 * (w + 1) + x0]; return avg ? v / ((x1 - x0) * (y1 - y0)) : v; };
  const S = sum(L); for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const m = box(S, x, y, 14, true); if (m > 95 && m - L[y * w + x] > Math.max(22, m * 0.18)) M[y * w + x] = 1; }
  const D = sum(M), F = new Uint8Array(w * h);                  // F: 1 = lafz · 2 = lambi khari lakeer · 4 = lambi leti lakeer (table / kaghaz ka kinara)
  for (let x = 0; x < w; x++) for (let y = 0, r = 0; y <= h; y++) if (y < h && M[y * w + x]) r++; else { if (r >= 22) for (let j = y - r; j < y; j++) F[j * w + x] |= 2; r = 0; }
  for (let y = 0; y < h; y++) for (let x = 0, r = 0; x <= w; x++) if (x < w && M[y * w + x]) r++; else { if (r >= 22) for (let j = x - r; j < x; j++) F[y * w + j] |= 4; r = 0; }
  const X = [], Y = [], Q = []; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (M[y * w + x] && box(D, x, y, 8) >= 22) { X.push(x); Y.push(y); Q.push(F[y * w + x]); }
  return { w, h, X, Y, Q };
}
const pts = (I, no) => { const X = [], Y = []; for (let i = 0; i < I.X.length; i++) if (!(I.Q[i] & no)) { X.push(I.X[i]); Y.push(I.Y[i]); } return { w: I.w, h: I.h, X, Y }; };
const kam = (I, n) => { const s = Math.ceil(I.X.length / n); return s < 2 ? I : { w: I.w, h: I.h, X: I.X.filter((_, i) => i % s === 0), Y: I.Y.filter((_, i) => i % s === 0) }; };
const DH = 0.09, dhal = (a, b, c, u) => Math.max(-DH, Math.min(DH, a + b * u + c * u * u));   // jagah u par qatar ki dhalan — had ke saath (upar neeche ke kinare na khinchein)
/* qatarein kitni saaf: (a, b, c) jhukao par har qatar ki syahi, padosi qatar se farq² */
function saaf(I, a, b, c) {
  const { w, h, X, Y } = I, P = new Float32Array(h + 2), cx = w / 2, n = X.length;
  for (let i = 0; i < n; i++) { const dx = X[i] - cx, y0 = Y[i]; const t = (y0 - dhal(a, b, c, y0 / h - 0.5) * dx) / h - 0.5, y = y0 - dhal(a, b, c, t) * dx; if (y >= 0 && y < h) P[y | 0]++; }
  let s = 0; for (let i = 1; i < h; i++) { const d = P[i] - P[i - 1]; s += d * d; }
  return n ? s / n : 0;
}
/* rukh: harf / lafz ke dabbe — likhai mein sab se qareebi padosi EK HI qatar ka hota hai. Padosi baayein-daayein = khari, upar-neeche = leti.
   (Pehla tareeqa "qatarein kis taraf saaf" malik ke ek bill par theek tha magar 128 mein se 111 banaye hue bills par ULTA nikla — 28 Dec. Yeh 500 par: khari k <= 0.34, leti k >= 2.9.) */
export function naapo(im) {               // leta ho to side true
  const I = pts(ink(im), 6), { w, h, X, Y } = I, id = new Int32Array(w * h), C = [], st = [];
  for (let i = 0; i < X.length; i++) id[Y[i] * w + X[i]] = 1;
  for (let i = 0; i < X.length; i++) {
    const s0 = Y[i] * w + X[i]; if (id[s0] !== 1) continue;
    let x0 = w, x1 = 0, y0 = h, y1 = 0, n = 0; id[s0] = 2; st.push(s0);
    while (st.length) { const q = st.pop(), x = q % w, y = (q / w) | 0; n++; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) { const u = x + a, v = y + b; if (u < 0 || v < 0 || u >= w || v >= h) continue; const z = v * w + u; if (id[z] === 1) { id[z] = 2; st.push(z); } } }
    const lo = Math.min(x1 - x0, y1 - y0) + 1, hi = Math.max(x1 - x0, y1 - y0) + 1; if (n >= 6 && lo >= 3 && hi >= 4 && lo <= 70 && hi <= 260 && !(hi >= 20 && lo / hi < 0.14)) C.push([x0, x1, y0, y1]);
  }
  const G = 40, R = 45, T = new Map(), key = (a, b) => a * 10000 + b; let A = 0, V = 0;
  C.forEach((b, i) => { for (let a = (b[0] / G) | 0; a <= ((b[1] / G) | 0); a++) for (let c = (b[2] / G) | 0; c <= ((b[3] / G) | 0); c++) { const k = key(a, c); if (!T.has(k)) T.set(k, []); T.get(k).push(i); } });
  C.forEach((b, i) => {
    let gx = 1e9, gy = 1e9; const seen = new Set([i]), bw = b[1] - b[0] + 1, bh = b[3] - b[2] + 1;
    for (let a = ((b[0] - R) / G) | 0; a <= ((b[1] + R) / G) | 0; a++) for (let c = ((b[2] - R) / G) | 0; c <= ((b[3] + R) / G) | 0; c++) for (const j of T.get(key(a, c)) || []) {
      if (seen.has(j)) continue; seen.add(j); const d = C[j], ox = Math.min(b[1], d[1]) - Math.max(b[0], d[0]) + 1, oy = Math.min(b[3], d[3]) - Math.max(b[2], d[2]) + 1;
      if (ox <= 0 && oy >= (Math.min(bh, d[3] - d[2] + 1)) * 0.5) gx = Math.min(gx, -ox); if (oy <= 0 && ox >= (Math.min(bw, d[1] - d[0] + 1)) * 0.5) gy = Math.min(gy, -oy);
    }
    if (gx < R && gx < gy * 0.8) A++; else if (gy < R && gy < gx * 0.8) V++;
    if (bw >= 16 && bw > bh * 1.8) A += Math.min(6, bw / bh); else if (bh >= 16 && bh > bw * 1.8) V += Math.min(6, bh / bw);
  });
  const k = Math.round((V + 3) / (A + 3) * 100) / 100; return { side: C.length >= 25 && k > 0.7, k, n: C.length };
}
export function jhukao(im) {              // seedhi tasveer ka tirchhapan / mura kaghaz — faida saaf ho tab hi
  const I = pts(ink(im), 2), no = { a: 0, b: 0, c: 0 }; if (I.X.length < 400) return no;
  const K = kam(I, 9000), s0 = saaf(I, 0, 0, 0);
  const naram = z => { z.s = saaf(I, z.a, z.b, z.c); for (let st = 1; st > 0.1; st /= 2) for (let go = 0, mv = true; mv && go < 6; go++) { mv = false; for (const [da, db, dc] of z.ek ? [[1, 0, 0], [-1, 0, 0]] : [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]) { const a = z.a + da * st * 0.008, b = z.b + db * st * 0.02, c = z.c + dc * st * 0.08; if (Math.abs(a) > 0.15 || Math.abs(b) > 0.25 || Math.abs(c) > 0.4) continue; const s = saaf(I, a, b, c); if (s > z.s) { z = { ...z, s, a, b, c }; mv = true; } } } return z; };
  let e = { s: saaf(K, 0, 0, 0), a: 0, b: 0, c: 0, ek: 1 }, z = { ...e, ek: 0 };
  for (let a = -0.12; a <= 0.1201; a += 0.0075) { const s = saaf(K, a, 0, 0); if (s > e.s) e = { ...e, s, a }; }
  for (let a = -0.09; a <= 0.0901; a += 0.015) for (let b = -0.2; b <= 0.201; b += 0.04) for (const c of [0, 0.15, 0.3, -0.15, -0.3]) { const s = saaf(K, a, b, c); if (s > z.s) z = { ...z, s, a, b, c }; }
  e = naram(e); z = naram(z); if (z.s < e.s * 1.2) z = e;       // sada tirchhapan kaafi ho to mura kaghaz mat maano (thori lines par ghalat baithta hai)
  const big = Math.max(...[-0.4, -0.2, 0, 0.2, 0.4].map(t => Math.abs(dhal(z.a, z.b, z.c, t)))), r = v => Math.round(v * 1e4) / 1e4;
  return z.s > s0 * 1.15 && big > 0.008 ? { a: r(z.a), b: r(z.b), c: r(z.c) } : no;
}
export const kuch = t => !!t && !!(t.r || t.a || t.b || t.c);
export function lagao(im, t) {            // t lagi hui tasveer (canvas)
  const r = ((Number(t?.r) || 0) % 360 + 360) % 360, sw = r % 180 !== 0, w = sw ? H(im) : W(im), h = sw ? W(im) : H(im);
  const k = cnv(w, h), g = k.getContext('2d', { willReadFrequently: true }); g.fillStyle = '#fff'; g.fillRect(0, 0, w, h);
  g.save(); g.translate(w / 2, h / 2); g.rotate(r * Math.PI / 180); g.drawImage(im, -W(im) / 2, -H(im) / 2); g.restore();
  const a = Number(t?.a) || 0, b = Number(t?.b) || 0, c = Number(t?.c) || 0; if (!a && !b && !c) return k;
  const A = g.getImageData(0, 0, w, h), O = g.createImageData(w, h), o = A.data, d = O.data, cx = w / 2;
  for (let y = 0; y < h; y++) {
    const m = dhal(a, b, c, y / h - 0.5);
    for (let x = 0; x < w; x++) {
      const v = Math.min(h - 1, Math.max(0, y + m * (x - cx))), v0 = v | 0, f = v - v0, i = (v0 * w + x) * 4, j = v0 < h - 1 ? i + w * 4 : i, q = (y * w + x) * 4;
      d[q] = o[i] + (o[j] - o[i]) * f; d[q + 1] = o[i + 1] + (o[j + 1] - o[i + 1]) * f; d[q + 2] = o[i + 2] + (o[j + 2] - o[i + 2]) * f; d[q + 3] = 255;
    }
  }
  g.putImageData(O, 0, 0); return k;
}
const jpg = (c, q) => { const u = c.toDataURL('image/jpeg', q); return { mime: 'image/jpeg', data: u.slice(u.indexOf(',') + 1) }; };

const SAWAL = 'Is tasveer mein EK HI bill teen dafa hai, alag alag rukh mein, upar A, B aur C likha hai. Kis mein bill ki likhai SEEDHI hai — yani sar upar, lafz baayein se daayein (Urdu daayein se baayein) bina gardan ghumaye parhe jayein? Sirf yeh JSON do: {"s":"A"} ya {"s":"B"} ya {"s":"C"}';
async function rukh(im, ask) {            // A = jaisi hai · B = 270 · C = 90
  const B = 620, G = 26, P = [0, 270, 90].map(r => { const k = B / Math.max(W(im), H(im)), s = cnv(W(im) * k, H(im) * k); const g = s.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(im, 0, 0, s.width, s.height); return lagao(s, { r }); });
  const c = cnv(P.reduce((n, p) => n + p.width, 0) + G * 4, B + 64), g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);
  g.fillStyle = '#000'; g.font = 'bold 40px sans-serif'; g.textAlign = 'center'; let x = G;
  P.forEach((p, i) => { g.fillText('ABC'[i], x + p.width / 2, 44); g.drawImage(p, x, 58); g.strokeRect(x, 58, p.width, p.height); x += p.width + G; });
  const t = String(await ask([jpg(c, 0.85)], SAWAL) || ''), m = t.match(/"s"\s*:\s*"([ABC])"/i) || t.match(/\b([ABC])\b/);
  return m ? { A: 0, B: 270, C: 90 }[m[1].toUpperCase()] : null;
}
/* AI ko jane wali tasveerein [{mime, data}] -> {images, rot: [{r,a,b,c}…]} (kuch na badla ho to rot []). ask(images, prompt) -> AI ka jawab. Kabhi nahi girta: ghalti = asal tasveer. */
const YAAD = new Map(), pata = L => L.map(x => x.data.length + x.data.slice(400, 440) + x.data.slice(-60)).join('|');   // wohi tasveer dobara parhi jaye to rukh dobara nahi poochna (aakhri 3)
export async function seedhi(images, ask) {
  const key = pata(images); if (YAAD.has(key)) return YAAD.get(key);
  const p = Promise.all(images.map(async x => {
    try {
      const im = await load('data:' + x.mime + ';base64,' + x.data), n = naapo(im); let r = 0;
      if (n.side) { try { r = await rukh(im, ask); } catch (e) { console.warn('bill rukh', e); r = null; } if (r === null) { YAAD.delete(key); r = n.k > 1.5 ? 270 : 0; } }   /* AI chup: saaf leti ho to aam rukh (ghalat nikla to AI "ulta" batata hai) */
      const c0 = r ? lagao(im, { r }) : im, t = { r, ...jhukao(c0) };
      return kuch(t) ? { im: jpg(lagao(im, t), 0.92), t } : { im: x, t };
    } catch (e) { console.warn('bill seedha', e); return { im: x, t: { r: 0, a: 0, b: 0, c: 0 } }; }
  })).then(L => ({ images: L.map(z => z.im), rot: L.some(z => kuch(z.t)) ? L.map(z => z.t) : [] }));
  YAAD.set(key, p); if (YAAD.size > 3) YAAD.delete(YAAD.keys().next().value); return p;
}
/* AI ne kaha yeh page ULTE hain (sar neeche) -> 180 aur; jhukao dobara naapa jata hai */
export async function ulta(images, rot, pages) {
  const im2 = images.slice(), r2 = images.map((_, i) => rot[i] || { r: 0, a: 0, b: 0, c: 0 });
  for (const p of pages) { const i = p - 1; if (!im2[i]) continue; const im = await load('data:' + im2[i].mime + ';base64,' + im2[i].data); im2[i] = jpg(lagao(im, { r: 180 }), 0.92); r2[i] = { r: (r2[i].r + 180) % 360, a: r2[i].a, b: -r2[i].b || 0, c: r2[i].c }; }
  return { images: im2, rot: r2 };
}
/* app ki apni tasveer (data-URL) par wohi t — max = data-URL ki hadd (harf) */
export async function ghumaUrl(url, t, max = 260000) {
  if (!kuch(t)) return url;
  const c = lagao(await load(url), t); let q = 0.8, u = c.toDataURL('image/jpeg', q), z = c;
  while (u.length > max && q > 0.45) { q -= 0.08; u = c.toDataURL('image/jpeg', q); }
  for (let k = 0.85; u.length > max && k > 0.3; k *= 0.85) { z = cnv(c.width * k, c.height * k); z.getContext('2d').drawImage(c, 0, 0, z.width, z.height); u = z.toDataURL('image/jpeg', 0.6); }
  return u;
}
