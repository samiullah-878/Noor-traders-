// 🧮 tel-tajziya.js v1.0 (26 Dec 2026, malik: 'baqi oil par bhi nazar ho · sab mila kar tajziya · oil ghee tez hoga ke nahi ye batana aap · is se behter socho'):
//   GHEE / TEL aage (1, 2, 3 mahine) tez hoga ya nahi — pichhle 12 saal ke asal rate se naapa hua hisaab, andaze ke number nahi.
//   NAAP (WFP / PBS mahana ghee 2014-2026 · IMF palm $ · dollar): palm ka 10% -> dukan ka ghee ~5%, SAB SE ZYADA 2-4 MAHINE baad (3-6 hafte wali baat ghalat thi).
//   Hisaab f(h) = B0 + B1 x (palm ka woh hissa jo h mahine mein dukan tak pohnchega) + B2 x (ghee ki apni pichhle mahine ki chaal). Soya / crude jorne se behtar NAHI hua
//   (un ka asar palm ke rate mein pehle se hai) — is liye sirf dikhate hain, hisaab mein nahi. Jaanch un mahino par jo hisaab ne dekhe nahi the (2018-2026) = REC.
//   Data: Claude ki mandi wali scheduled task C:\khata-sync\mandi\tel-aaj.json likhti hai -> mandi-wa (raat-report) ingest() -> tel-hist.json + tel-hisaab.json (+ blueAccess/telTaj nakal).
//   'rate' ka jawab (oil-rate.js), subah ki mandi ki khabar (ur) aur madadgar (wa-dimagh) isi se. PC par AI NAHI. Guarantee kabhi nahi likhni.
'use strict';
const fs = require('fs'), path = require('path');
const VER = '1.0', DAY = 864e5;
const K = [.02, .10, .12, .10, .08, .05, .02, 0, 0, 0];   // palm ki tabdeeli ka kitna hissa kis mahine dukan tak (0 = usi mahine)
const B = { 1: [.0028, .6291, .2828], 2: [.0080, .7618, .2039], 3: [.0135, .7686, .2683] };
const PHAILAO = { 1: [-1.2, .8], 2: [-2.4, 1.8], 3: [-3.2, 2.9] };   // 10 mein se 6 dafa asal rate is ghere mein
// band: 3 mahine ka andaza % -> naam, kitna maal, purana record (n = kitne mahine, up / dn = 1% se zyada barha / gira)
const BAND = [
  { k: 'manda', to: -1.5, rm: 'MANDA', ur: 'مندا', maal: 'kam lein: 1-2 hafte ka maal', maalUr: 'کم لو: 1-2 ہفتے کا مال', n: 7, up: 14, dn: 86 },
  { k: 'thehra', to: 2, rm: 'THEHRA', ur: 'ٹھہرا', maal: 'zaroorat jitna: 2-3 hafte ka maal', maalUr: 'ضرورت جتنا: 2-3 ہفتے کا مال', n: 46, up: 54, dn: 28 },
  { k: 'halka', to: 4, rm: 'HALKA TEZ', ur: 'ہلکا تیز', maal: 'lein: 3-4 hafte ka maal', maalUr: 'لو: 3-4 ہفتے کا مال', n: 20, up: 75, dn: 20 },
  { k: 'tez', to: 1e9, rm: 'TEZ', ur: 'تیز', maal: 'lein: 5-6 hafte ka maal', maalUr: 'لو: 5-6 ہفتے کا مال', n: 30, up: 87, dn: 10 }
];
// shuru ka data: palm = Bursa benchmark band bhao $ / ton (Business Recorder) · gh = PBS mulk ka aam [2.5kg ghee, 1kg, oil 5L] · soya = Chicago cent · crude = Brent sauda $
const SEED = {
  palm: [['2026-05-22', 1131.15], ['2026-05-26', 1134.17], ['2026-06-05', 1131.43], ['2026-06-10', 1116.61], ['2026-06-22', 1126.63], ['2026-06-30', 1114.4], ['2026-07-03', 1106.4], ['2026-07-07', 1122.39], ['2026-07-22', 1131.77], ['2026-07-29', 1140.93], ['2026-08-03', 1130.96], ['2026-08-14', 1153.53], ['2026-08-28', 1206.61], ['2026-09-04', 1220.24], ['2026-09-11', 1184.37], ['2026-09-15', 1196.08], ['2026-09-24', 1168.22], ['2026-10-06', 1117.1], ['2026-10-09', 1124.66], ['2026-10-28', 1149.9], ['2026-11-25', 1027.95, 4229], ['2026-11-27', 1052.98, 4333], ['2026-12-03', 1043.81, 4301], ['2026-12-11', 1024.02, 4263], ['2026-12-21', 1117.59, 4676], ['2026-12-22', 1132.76, 4727], ['2026-12-24', 1138.84, 4733]],
  pkr: [['2026-06-15', 278.5], ['2026-07-15', 276.7], ['2026-08-15', 277.4], ['2026-09-15', 277.5], ['2026-10-15', 276.8], ['2026-12-26', 276.45]],
  gh: [['2026-09-17', 1571.29, 612.71, 3089.92], ['2026-10-08', 1571.29, 612.71, 3089.92], ['2026-10-22', 1574.2, 617.51, 3095.81], ['2026-11-05', 1578.69, 618.9, 3095.81], ['2026-11-12', 1584.55, 621.73, 3101.17], ['2026-11-19', 1593.12, 624.51, 3103.58], ['2026-11-26', 1597.39, 625.18, 3111.04], ['2026-12-03', 1602.98, 625.77, 3131.41], ['2026-12-10', 1612.09, 629.04, 3148.04], ['2026-12-17', 1621.82, 630.78, 3159.53], ['2026-12-24', 1627.13, 633.45, 3168.39]],
  soya: [['2026-10-28', 66.6], ['2026-11-04', 63.53], ['2026-11-18', 61.55], ['2026-11-23', 59.66], ['2026-12-24', 58.6]],
  crude: [['2026-11-02', 104.77], ['2026-11-09', 92.57], ['2026-11-16', 92.44], ['2026-11-23', 89.37], ['2026-11-24', 91.4], ['2026-12-24', 88.31]],
  sun: [], canola: [], snap: []
};
// [kam se kam, zyada se zyada, ek dafa mein kitna % badal sakta hai]
const HAD = { palm: [400, 3000, 20], pkr: [150, 600, 12], g25: [900, 4000, 12], g1: [350, 1600, 12], o5: [1800, 8000, 12], soya: [20, 150, 25], crude: [20, 250, 35], sun: [500, 4000, 30], canola: [300, 2500, 30] };
const DRE = /^\d{4}-\d\d-\d\d$/, MAH = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const UMAH = ['جنوری', 'فروری', 'مارچ', 'اپریل', 'مئی', 'جون', 'جولائی', 'اگست', 'ستمبر', 'اکتوبر', 'نومبر', 'دسمبر'];
const ord = d => Math.round(Date.parse(d + 'T00:00:00Z') / DAY), dayOf = t => new Date(Number(t) + 5 * 3600000).toISOString().slice(0, 10);
const dRm = d => { const x = new Date(d + 'T00:00:00Z'); return x.getUTCDate() + ' ' + MAH[x.getUTCMonth()]; }, dUr = d => { const x = new Date(d + 'T00:00:00Z'); return x.getUTCDate() + ' ' + UMAH[x.getUTCMonth()]; };
const nf = n => Math.round(Number(n) || 0).toLocaleString('en-US'), sg = (x, n) => { const v = Number(x.toFixed(n == null ? 1 : n)); return (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v) + '%'; };
const last = L => L && L.length ? L[L.length - 1] : null;
// L = [[din, qeemat…]] -> us din ki qeemat (beech = seedhi lakeer, aakhir ke baad = aakhri)
function at(L, o, i) { i = i || 1; const n = L.length; if (!n) return 0; if (o <= ord(L[0][0])) return L[0][i]; for (let q = n - 1; q >= 0; q--) { const a = ord(L[q][0]); if (o >= a) { if (q === n - 1) return L[q][i]; const b = ord(L[q + 1][0]); return L[q][i] + (L[q + 1][i] - L[q][i]) * (o - a) / (b - a); } } return L[0][i]; }
const put = (L, row) => { const o = L.filter(r => r[0] !== row[0]); o.push(row); o.sort((a, b) => a[0] < b[0] ? -1 : 1); return o.slice(-400); };
const merge = h => { const o = { ...(h || {}) }; for (const k of Object.keys(SEED)) { if (k === 'snap') { o.snap = Array.isArray(o.snap) ? o.snap : []; continue; } let L = SEED[k].slice(); for (const r of Array.isArray(o[k]) ? o[k] : []) if (Array.isArray(r) && DRE.test(r[0]) && r[1] > 0) L = put(L, r); o[k] = L; } return o; };

// Claude ka parcha -> { h, ok: [jo liya], bad: [jo nahi liya + wajah] }. Ajeeb / purani / aage ki tareekh wali cheez KABHI nahi li jati.
function ingest(h0, x, now) {
  const h = merge(h0), today = ord(dayOf(now)), ok = [], bad = []; x = x || {};
  const chk = (k, v, d, prev) => { v = Number(v); if (!(v > 0)) return 'khali'; if (!DRE.test(String(d || ''))) return 'tareekh nahi'; const o = ord(d); if (o > today) return 'aage ki tareekh ' + d; if (o < today - 45) return 'bohat purana ' + d; const c = HAD[k]; if (v < c[0] || v > c[1]) return 'ajeeb raqam ' + v; if (prev > 0 && Math.abs(v / prev - 1) * 100 > c[2]) return `pichhle ${prev} se ${Math.round((v / prev - 1) * 100)}% door`; return ''; };
  const one = (k, v, d, extra) => { if (v == null || v === '') return; const e = chk(k, v, d, DRE.test(String(d || '')) ? at(h[k], ord(d)) : 0); if (e) { bad.push(k + ': ' + e); return; } h[k] = put(h[k], [d, Number(v), ...(extra || [])]); ok.push(k); };
  for (const p of [].concat(x.palm || []).filter(q => q && q.d).sort((a, b) => a.d < b.d ? -1 : 1).slice(-12)) one('palm', p.usd, p.d, Number(p.rm) > 1500 && Number(p.rm) < 12000 ? [Number(p.rm)] : []);
  one('pkr', x.pkr && x.pkr.v, x.pkr && x.pkr.d); for (const k of ['soya', 'crude', 'sun', 'canola']) one(k, x[k] && x[k].v, x[k] && x[k].d);
  const g = x.gh || {}; if (g.g25 != null) { const pv = last(h.gh), e = chk('g25', g.g25, g.d, pv && pv[1]) || (g.g1 != null && chk('g1', g.g1, g.d, pv && pv[2])) || (g.o5 != null && chk('o5', g.o5, g.d, pv && pv[3])); if (e) bad.push('ghee: ' + e); else { h.gh = put(h.gh, [g.d, Number(g.g25), Number(g.g1) || (pv ? pv[2] : 0), Number(g.o5) || (pv ? pv[3] : 0)]); ok.push('ghee'); } }
  if (ok.length) h.inAt = now; h.bad = bad; return { h, ok, bad };
}

function calc(h0, now) {
  const h = merge(h0), t = ord(dayOf(now)), P = last(h.palm), G = last(h.gh), rs = o => at(h.palm, o) * at(h.pkr, o) / 1000;
  const win = []; for (let j = 0; j < 7; j++) { let s = 0; for (let i = 0; i < 30; i++) s += rs(t - 30 * j - i); win.push(s / 30); }
  const ch = []; for (let j = 0; j < 6; j++) ch.push(Math.log(win[j] / win[j + 1]));
  const spot = Math.log(rs(t) / win[0]), go = ord(G[0]), mo = Math.log(G[1] / at(h.gh, go - 28));
  const W = (j, n) => { let s = 0; for (let i = j + 1; i <= j + n; i++) s += K[i] || 0; return s; }, S = n => K.slice(0, n).reduce((a, b) => a + b, 0);
  const f = {}, part = {}; for (const n of [1, 2, 3]) { let old = 0; for (let j = 1; j < 6; j++) old += ch[j] * W(j, n); const nw = ch[0] * W(0, n) + spot * S(n), b = B[n]; f[n] = (Math.exp(b[0] + b[1] * (old + nw) + b[2] * mo) - 1) * 100; part[n] = { old: b[1] * old * 100, nw: b[1] * nw * 100 }; }
  const band = BAND.find(b => f[3] < b.to), iB = BAND.indexOf(band), age = t - ord(P[0]), gAge = t - go;
  const mv = k => { const L = h[k], a = last(L); if (!a || t - ord(a[0]) > 21 || ord(a[0]) - ord(L[0][0]) < 20) return null; return { v: a[1], d: a[0], pc: (a[1] / at(L, ord(a[0]) - 30) - 1) * 100 }; };
  // palm kis had par jaye to agla darja: f3 mein kami / (B1 x S(3))
  const lvl = goal => { const x = P[1] * Math.exp((goal - f[3]) / 100 / (B[3][1] * S(3))); return Math.abs(x / P[1] - 1) < .13 ? x : 0; }, rm = P[2] ? P[2] / P[1] : 0;
  const up = iB < 3 ? lvl(band.to) : 0, dn = iB > 0 ? lvl(BAND[iB - 1].to) : 0;
  return { t: dayOf(now), f, part, band, palm: { usd: P[1], rm: P[2] || 0, d: P[0], age, pc: (P[1] / at(h.palm, ord(P[0]) - 30) - 1) * 100 }, gh: { d: G[0], g25: G[1], g1: G[2], o5: G[3], age: gAge }, mv: { soya: mv('soya'), crude: mv('crude'), sun: mv('sun'), canola: mv('canola') }, up: up && rm ? Math.round(up * rm / 10) * 10 : 0, dn: dn && rm ? Math.round(dn * rm / 10) * 10 : 0, stale: age > 10, rec: record(h, t) };
}
// hafte mein ek andaza likh lo; baad mein asal PBS rate se jaancho
function snap(h, c) { const L = Array.isArray(h.snap) ? h.snap : [], a = last(L); if (c.stale || (a && ord(c.t) - ord(a.d) < 7)) return false; h.snap = [...L, { d: c.t, g: c.gh.g25, f: [1, 2, 3].map(n => Number(c.f[n].toFixed(2))), b: c.band.k }].slice(-120); return true; }
function record(h, t) {
  const G = last(h.gh), g0 = G ? ord(G[0]) : 0; let n = 0, ok = 0, n3 = 0, ok3 = 0;
  for (const s of Array.isArray(h.snap) ? h.snap : []) {
    const o = ord(s.d), real = d => (at(h.gh, o + d) / s.g - 1) * 100;
    if (g0 >= o + 28 && t >= o + 28) { n++; if (Math.abs(real(28) - s.f[0]) <= 1.5) ok++; }
    if (g0 >= o + 90 && t >= o + 90) { n3++; const r = real(90); if (s.b === 'manda' ? r < -.5 : s.b === 'thehra' ? Math.abs(r) <= 3 : r > .5) ok3++; }
  }
  return { n, ok, n3, ok3 };
}

const why = c => { const p = c.part[3], L = []; if (p.old <= -.3) L.push(['Pichhle 2-4 mahine palm gira tha, us ka asar abhi dukan tak aa raha hai', 'پچھلے 2-4 مہینے پام گرا تھا، اس کا اثر ابھی دکان تک آ رہا ہے']); else if (p.old >= .3) L.push(['Pichhle mahino ki palm ki tezi abhi dukan tak aa rahi hai', 'پچھلے مہینوں کی پام کی تیزی ابھی دکان تک آ رہی ہے']); if (p.nw >= .3) L.push(['Abhi ki palm ki tezi 2-4 mahine baad pohnchegi', 'ابھی کی پام کی تیزی 2-4 مہینے بعد پہنچے گی']); else if (p.nw <= -.3) L.push(['Palm abhi gir raha hai, us ka asar 2-4 mahine baad', 'پام ابھی گر رہا ہے، اس کا اثر 2-4 مہینے بعد']); if (!L.length) L.push(['Palm mein bari tabdeeli nahi', 'پام میں بڑی تبدیلی نہیں']); return L; };
const ar = p => Math.abs(p) < 1 ? '=' : p > 0 ? '↑' : '↓';
const others = c => [['Soya', 'سویا', c.mv.soya, v => v.toFixed(1) + ' cent'], ['Crude', 'کروڈ', c.mv.crude, v => '$' + v.toFixed(0)], ['Sunflower', 'سورج مکھی', c.mv.sun, v => '$' + nf(v)], ['Canola', 'کینولا', c.mv.canola, v => nf(v)]].filter(r => r[2]);
// palm chadha magar soya + crude neeche (ya ulta) = khabardar. Hisaab mein nahi (purane data mein is se andaza behtar nahi hua)
const alone = c => { const s = c.mv.soya, o = c.mv.crude; if (!s || !o) return 0; if (c.palm.pc > 3 && s.pc < -1 && o.pc < -1) return 1; if (c.palm.pc < -3 && s.pc > 1 && o.pc > 1) return -1; return 0; };

function roman(c) {
  const g = c.gh.g25, x = n => g * (1 + n / 100), r = PHAILAO[3], L = [];
  L.push(`🧮 *Ghee / tel aage: ${c.band.rm}*`, `Maal: ${c.band.maal}`, '');
  L.push(`Dukan ka rate: 1 mahina ${sg(c.f[1])} · 2 mahine ${sg(c.f[2])} · 3 mahine ${sg(c.f[3])}`);
  L.push(`2.5 kg ghee ${nf(g)} (PBS ${dRm(c.gh.d)}) → 3 mahine baad ~${nf(x(c.f[3]))} (${nf(x(c.f[3] + r[0]))} se ${nf(x(c.f[3] + r[1]))})`);
  for (const w of why(c)) L.push('• ' + w[0]);
  if (c.up || c.dn) L.push('👀 ' + [c.up && `palm ${nf(c.up)} se upar tike = ${BAND[BAND.indexOf(c.band) + 1].rm.toLowerCase()}`, c.dn && `${nf(c.dn)} se neeche = ${BAND[BAND.indexOf(c.band) - 1].rm.toLowerCase()}`].filter(Boolean).join(' · '));
  const O = others(c); L.push('', `🌍 *30 din mein:* Palm ${ar(c.palm.pc)} ${sg(c.palm.pc, 0)}` + O.map(q => ` · ${q[0]} ${ar(q[2].pc)} ${sg(q[2].pc, 0)} (${q[3](q[2].v)})`).join(''));
  const a = alone(c); if (a) L.push(a > 0 ? '⚠️ Palm akela upar hai, soya aur crude neeche — tezi kamzor par sakti hai' : '⚠️ Palm akela neeche hai, soya aur crude upar — wapas chadh sakta hai');
  L.push('', `_Purana record (2018-26): "${c.band.rm.toLowerCase()}" kaha to 10 mein ${Math.round(c.band.up / 10)} dafa barha, ${Math.round(c.band.dn / 10)} dafa gira. Andaza hai, guarantee nahi._`);
  if (c.rec.n >= 3) L.push(`🎯 Is hisaab ke 1 mahine wale ${c.rec.n} andaze jaanche: ${c.rec.ok} sahi` + (c.rec.n3 >= 3 ? ` · 3 mahine wale ${c.rec.n3}: ${c.rec.ok3} sahi` : ''));
  if (c.stale) L.push(`⚠️ Palm ka rate ${c.palm.age} din purana (${dRm(c.palm.d)}) — nayi mandi ki khabar aane par taza hoga`);
  return L.join('\n');
}
// subah ki khabar ka 🛢 hissa (malik ka chunao: Urdu harf, chhota)
function urdu(c) {
  const g = c.gh.g25, L = [`🛢 *گھی / تیل — ${c.band.ur} · ${c.band.maalUr}*`, `دکان کا ریٹ: 1 مہینہ ${sg(c.f[1])} · 2 مہینے ${sg(c.f[2])} · 3 مہینے ${sg(c.f[3])} (2.5kg گھی ${nf(g)} سے ~${nf(g * (1 + c.f[3] / 100))})`, why(c).map(w => w[1]).join('۔ ') + '۔'];
  L.push(`30 دن میں: پام ${ar(c.palm.pc)} ${sg(c.palm.pc, 0)}${c.palm.rm ? ` (${nf(c.palm.rm)})` : ''}` + others(c).map(q => ` · ${q[1]} ${ar(q[2].pc)} ${sg(q[2].pc, 0)}`).join(''));
  const a = alone(c); if (a) L.push(a > 0 ? '⚠️ پام اکیلا اوپر ہے، سویا اور کروڈ نیچے — تیزی کمزور پڑ سکتی ہے' : '⚠️ پام اکیلا نیچے ہے، سویا اور کروڈ اوپر');
  if (c.up) L.push(`👀 پام ${nf(c.up)} سے اوپر ٹکے تو ${BAND[BAND.indexOf(c.band) + 1].ur}`);
  L.push(`پرانا ریکارڈ: ایسے وقت 10 میں ${Math.round(c.band.up / 10)} دفعہ بڑھا، ${Math.round(c.band.dn / 10)} دفعہ گرا`);
  return L.join('\n');
}

function make({ DIR, biz, log }) {
  const L = (...a) => { try { log('🧮 tel tajziya:', ...a); } catch {} }, root = path.join(DIR, 'mandi'), F = { h: path.join(root, 'tel-hist.json'), i: path.join(root, 'tel-aaj.json'), o: path.join(root, 'tel-hisaab.json') };
  const read = f => { try { return JSON.parse(fs.readFileSync(f, 'utf8').replace(/^\uFEFF/, '')); } catch { return null; } };
  const write = (f, x) => { fs.mkdirSync(root, { recursive: true }); fs.writeFileSync(f + '.tmp', JSON.stringify(x)); fs.renameSync(f + '.tmp', f); };
  const now_ = now => calc(read(F.h), now || Date.now());
  let seen = '', day = '', restored = false;
  // sirf mandi-wa (raat-report) bulata hai: nayi file ho to parho, din badla ho to hisaab taza
  async function tick(now) {
    now = now || Date.now(); let st = null; try { st = fs.statSync(F.i); } catch {}
    const key = st ? st.mtimeMs + ':' + st.size : '', nayi = !!st && key !== seen && now - st.mtimeMs > 2500, d = dayOf(now); if (!nayi && d === day) return false;
    let h = read(F.h); if (!h && !restored && biz) { restored = true; try { const s = await biz.collection('blueAccess').doc('telTaj').get(); h = s.exists ? JSON.parse((s.data() || {}).j || 'null') : null; if (h) L('purana record Firestore se wapas'); } catch (e) { L('telTaj: ' + e.message); } }
    h = merge(h); let ok = [], bad = [], err = '';
    if (nayi) { seen = key; if (key !== h.key) { const x = st.size < 20000 ? read(F.i) : null; if (!x) err = 'tel-aaj.json parhi nahi gayi (JSON ghalat)'; else { const r = ingest(h, x, now); h = r.h; ok = r.ok; bad = r.bad; h.key = key; } } }
    const c = calc(h, now), sn = snap(h, c); write(F.h, h); day = d;
    write(F.o, { at: new Date(now).toISOString(), v: VER, liya: ok, nahi: bad, err, band: c.band.rm, f: [c.f[1], c.f[2], c.f[3]].map(n => Number(n.toFixed(2))), stale: c.stale, ur: urdu(c), rm: roman(c) });
    if (ok.length || bad.length || err || sn) { L(`${c.band.rm} (${sg(c.f[1])} / ${sg(c.f[2])} / ${sg(c.f[3])})${ok.length ? ' · liya: ' + ok.join(', ') : ''}${bad.length ? ' · NAHI liya: ' + bad.join(' | ') : ''}${err ? ' · ' + err : ''}`); if (biz) biz.collection('blueAccess').doc('telTaj').set({ j: JSON.stringify(h), at: now }).catch(e => L('telTaj nahi likha: ' + e.message)); }
    return true;
  }
  return { tick, calc: now_, roman: now => roman(now_(now)), urdu: now => urdu(now_(now)), palm: () => { const P = last(merge(read(F.h)).palm); return P && P[2] ? { m: P[2], at: Date.parse(P[0] + 'T10:00:00Z') } : null; } };
}
module.exports = { make, calc, ingest, merge, roman, urdu, snap, record, BAND, SEED, VER };
