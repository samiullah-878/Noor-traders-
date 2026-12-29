// =========================================================
//  naam-se.js v1.0 (2026-12-29, app v2.607.0) — ✍️ LIKHI HUI ITEMS (jo larke scan ke bajaye NAAM likh kar lagate hain)
//  malik: "search kar ke jo items larka likhta hai … hame report aaye taake ham barcode add kar sakein … names sale ki screen mein chip ke oper aa jayein,
//  phir names remove bhi karwaye ja sakein" · "wo chip mein aaye to wahan se ham label print kar sakein ge" (khud print NAHI).
//  pos-sales-dekho.js (server) har badlaav par feed(day, rows) deta hai. Har chhapa sale bill EK dafa:
//   · counter (POS) ka bill: us PC ka NT-PRINT v1.46 posAdds/<HOST> mein likhta hai: s = POS ki "Search Items" khirki kab khuli, a = item kab juda (ADD),
//     o = OCR ka har naya naam + waqt. Khirki khuli -> us ke baad jo item PEHLI dafa screen par aayi = naam se lagi (pairs()).
//   · app ka bill (BK-APP): appSales/<id>.lines[].nm == 1 = app ki search se lagi (yeh pakka hai).
//  POS wala hisaab ANDAZA hai: ek dafa ki ghalti se koi item list mein na aaye, is liye POS ki item tab hi jab 2+ dafa ho AUR us ke 25%+ bill naam se hon
//  (jo item roz scan hoti hai wo kabhi list mein nahi aati). Ek bill + ek item = ek ginti.
//  Nateeja posStats/naamse {at, v, from, j: JSON [[itemId, naam, likhi, kul bill, aakhri waqt, app se, ab tak ki kul ginti]], dg: JSON [[counter, aaj khirki, aaj jori, aaj bill, 1|0]]}
//  — app (likhi.js) dikhati hai. Hatane / wapas lane ka nishan app rakhti hai (blueAccess/naamse), PC us ko nahi chhuta.
//  POS mein KUCH nahi likhta (sirf SELECT). 30 din. AI NAHI.
// =========================================================
'use strict';
const fs = require('fs');
const path = require('path');

const VER = '1.0';
const DAYS = 30, WAIT = 25000, LATE = 45 * 60000, PUT_GAP = 60000, MAXROW = 250;

let OCN = null; try { OCN = require('./oc-naam.js'); } catch {}
const hostOf = sn => ((String(sn || '').match(/at PC:\s*([A-Za-z0-9_.-]+)/i) || [])[1] || '').toUpperCase();
const appOf = r => (String(r.Description || '').match(/BK-APP[ :]([A-Za-z0-9_-]+)/) || [])[1] || '';
const isSf = n => /stock\s*fra?q/i.test(String(n || ''));

// ---------- naam milana (bill-clip.js ocChain jaisa) ----------
const fold = s => { const t = String(s || '').split(/\s+/).filter(w => /[A-Za-z]/.test(w)).join(' '); return OCN && OCN.fold ? OCN.fold(t) : t.toLowerCase().replace(/[^a-z0-9 ]+/g, '').replace(/\s+/g, ' ').trim(); };
const grams = s => { const p = ' ' + s + ' ', g = new Set(); for (let i = 0; i < p.length - 1; i++) g.add(p.slice(i, i + 2)); return g; };
function sim(A, B) { let n = 0; for (const x of A) if (B.has(x)) n++; return n ? Math.max(2 * n / (A.size + B.size), 0.9 * n / A.size) : 0; }
// har item PEHLI dafa kab nazar aayi (0 = nahi mili)
function firstSeen(names, ents, lo, hi) {
  const N = names.map(n => { const f = fold(n); return f.replace(/ /g, '').length >= 3 ? grams(f) : null; }), F = names.map(() => 0), memo = new Map();
  for (const [t, nm] of ents) {
    if (t < lo || t > hi) continue;
    let hit = memo.get(nm);
    if (!hit) {
      hit = []; const f = fold(nm);
      if (f.replace(/ /g, '').length >= 3) { const G = grams(f), sc = N.map(g => g ? sim(g, G) : 0), best = Math.max(0, ...sc); if (best >= 0.72) sc.forEach((v, i) => { if (v >= best - 0.02) hit.push(i); }); }
      if (hit.length > 1) hit = [];   // do items barabar milti hon = pakka nahi, chhor do
      memo.set(nm, hit);
    }
    for (const i of hit) if (!F[i]) F[i] = t;
  }
  return F;
}
// khirki ke waqt S + ADD ke waqt A + OCR naam O -> kaun si items naam se lagi (index ka Set). Sab waqt server ki ghari par. (pure)
function pairs(names, S, A, O, lo, hi) {
  const out = new Set(), F = firstSeen(names, O, lo, hi), W = [];
  for (const t of [...S].sort((a, b) => a - b)) if (t >= lo && t <= hi && (!W.length || t - W[W.length - 1] > 1500)) W.push(t);
  W.forEach((s, k) => {
    const nx = k + 1 < W.length ? W[k + 1] : hi, ad = A.find(t => t > s && t <= Math.min(nx, s + 90000));
    if (A.length && !ad) return;   // khirki khul kar band hui, koi item nahi judi
    const end = Math.min(nx, ad ? ad + 5000 : s + 30000);
    let bi = -1; F.forEach((t, i) => { if (t && !out.has(i) && t >= s - 300 && t <= end && (bi < 0 || t < F[bi])) bi = i; });
    if (bi >= 0) out.add(bi);
  });
  return out;
}

// ---------- hisaab (pure) ----------
const newState = now => ({ v: 1, st: now, m: {}, d: {}, k: {}, nm: {} });
function dayBox(S, day) { return S.d[day] || (S.d[day] = { i: {}, h: {} }); }
// ek bill: items [[id, naam]] (ek item ek dafa), typed Set(id), src 'app' | host
function addBill(S, day, items, typed, src, at) {
  const D = dayBox(S, day);
  for (const [id, nm] of items) {
    const x = D.i[id] || (D.i[id] = [0, 0, 0, 0]); x[1]++;
    if (!typed.has(id)) continue;
    x[0]++; x[2] = Math.max(x[2], at); if (src === 'app') x[3]++;
    S.k[id] = (S.k[id] || 0) + 1; S.nm[id] = String(nm || '').slice(0, 60);
  }
  const h = D.h[src] || (D.h[src] = [0, 0, 0, 1]); h[1] += typed.size; h[2]++;
}
function prune(S, now) {
  const cut = new Date(now - DAYS * 86400000 + 5 * 3600000).toISOString().slice(0, 10);
  for (const d of Object.keys(S.d)) if (d < cut) delete S.d[d];
  for (const [id, t] of Object.entries(S.m)) if (now - Math.abs(Number(t) || 0) > 2 * 86400000) delete S.m[id];
}
function rowsOf(S) {
  const by = {};
  for (const D of Object.values(S.d)) for (const [id, x] of Object.entries(D.i)) { const y = by[id] || (by[id] = [0, 0, 0, 0]); y[0] += x[0]; y[1] += x[1]; y[2] = Math.max(y[2], x[2]); y[3] += x[3]; }
  return Object.entries(by).filter(([, y]) => y[3] > 0 || (y[0] >= 2 && y[0] / Math.max(1, y[1]) >= 0.25))
    .sort((a, b) => b[1][0] - a[1][0] || b[1][2] - a[1][2]).slice(0, MAXROW)
    .map(([id, y]) => [id, S.nm[id] || '', y[0], y[1], y[2], y[3], S.k[id] || y[0]]);
}

// ---------- chalana ----------
let O = null, S = null, F = null, started = false, busy = false, busyAt = 0, dirty = false, saveAt = 0, putAt = 0, sig = '', errLog = 0, first = true, seen = new Map();
const SF = () => path.join(O.DIR, 'naam-se-state.json');
const biz = () => O.db.collection('businesses').doc(O.BUSINESS_ID);
function load() { try { S = JSON.parse(fs.readFileSync(SF(), 'utf8')); } catch { S = null; } if (!S || S.v !== 1 || !S.m || !S.d) S = newState(Date.now()); S.k = S.k || {}; S.nm = S.nm || {}; }
function save(force) { const now = Date.now(); if (!dirty || (!force && now - saveAt < 20000)) return; try { fs.writeFileSync(SF() + '.tmp', JSON.stringify(S)); fs.renameSync(SF() + '.tmp', SF()); saveAt = now; dirty = false; } catch (e) { O.log('✍️ naam-se state: ' + e.message); } }
const cap = (p, ms = 20000) => { let t; return Promise.race([p, new Promise((_, j) => { t = setTimeout(() => j(new Error('20 s mein jawab nahi')), ms); })]).finally(() => clearTimeout(t)); };   // koi sawal hamesha ke liye na atke (guard 5 min mein poori script dobara chala deta hai)
const tries = new Map();
const today = () => new Date(Date.now() + 5 * 3600000).toISOString().slice(0, 10);

async function linesOf(id) {
  const p = await cap(O.getPool()), rq = p.request(); rq.input('s', O.sql.Int, Number(id));
  const rs = (await cap(rq.query('SELECT d.ItemID AS I, MIN(d.SaleDetailID) AS D, MAX(i.ItemName) AS N FROM dbo.SaleDetail d LEFT JOIN dbo.Items i ON i.ItemID = d.ItemID WHERE d.SaleID = @s AND d.Qty > 0 GROUP BY d.ItemID ORDER BY MIN(d.SaleDetailID)'))).recordset;
  return rs.filter(r => Number(r.I) > 0).map(r => [String(r.I), String(r.N || '').replace(/\s+/g, ' ').trim()]);
}
// counter ka posAdds (ek bill par ek read; 4 s ki yaad). Counter ki ghari ka farq server ke waqt se nikalta hai.
async function addsOf(host) {
  const c = seen.get(host); if (c && Date.now() - c.t < 4000) return c.v;
  const s = await cap(biz().collection('posAdds').doc(host).get()); let v = null;
  if (s.exists) {
    const x = s.data() || {}, ms = t => (t && t.toMillis ? t.toMillis() : 0), nums = a => (Array.isArray(a) ? a : []).map(Number).filter(t => t > 0).sort((p, q) => p - q);
    let off = ms(s.updateTime) && Number(x.now) > 0 ? ms(s.updateTime) - Number(x.now) + (ms(s.readTime) ? Date.now() - ms(s.readTime) : 0) : 0;
    if (Math.abs(off) > 6 * 3600000 || Math.abs(off) < 1500) off = 0;
    let o = []; try { o = JSON.parse(x.o || '[]').filter(e => Array.isArray(e) && Number(e[0]) > 0).map(e => [Number(e[0]) + off, String(e[1] || '')]).sort((p, q) => p[0] - q[0]); } catch {}
    v = { ok: Number(x.sv) >= 1, s: nums(x.s).map(t => t + off), a: nums(x.a).map(t => t + off), o, sn: Number(x.sn) || 0, sd: String(x.sd || '') };
  }
  seen.set(host, { t: Date.now(), v }); return v;
}
const ctOf = r => { let b = {}; try { b = (O.billOf && O.billOf(r)) || {}; } catch {} return { ct: Number(b.ct) || 0, lt: Number(b.lt) || 0 }; };

async function one(day, r, rows) {
  const id = String(r.SaleID), app = appOf(r);
  if (app) {
    const s = await cap(biz().collection('appSales').doc(app).get()), L = s.exists && Array.isArray(s.data().lines) ? s.data().lines : [];
    const by = new Map(), ty = new Set(); for (const l of L) { const i = String((l && l.id) || ''); if (!i || !(Number(l.qty) > 0)) continue; if (!by.has(i)) by.set(i, l.name || ''); if (Number(l.nm) === 1) ty.add(i); }
    if (by.size) { addBill(S, day, [...by], ty, 'app', Date.now()); if (ty.size) O.log(`✍️ App bill #${r.SaleNo || id}: ${ty.size} item naam likh kar`); }
    return;
  }
  const host = hostOf(r.SystemNotes); if (!host) return;
  const x = await addsOf(host), D = dayBox(S, day), h = D.h[host] || (D.h[host] = [0, 0, 0, 0]);
  if (!x || !x.ok) { h[3] = 0; return; }   // purana NT-PRINT: khirki ka waqt nahi bhejta
  h[3] = 1; if (x.sd === day) h[0] = Math.max(h[0], x.sn);
  const { ct, lt } = ctOf(r), an = Math.max(ct, lt || 0); if (!an) return;
  let prev = 0; for (const y of rows) { if (y === r || hostOf(y.SystemNotes) !== host || Number(y.SaleID) >= Number(r.SaleID)) continue; const t = ctOf(y).ct; if (t && t < an - 1000 && t > prev) prev = t; }
  const L = await linesOf(id); if (!L.length) return;
  const lo = Math.max(prev + 1500, an - 20 * 60000), hi = an + 8000, ix = pairs(L.map(l => l[1]), x.s, x.a, x.o, lo, hi), ty = new Set([...ix].map(i => L[i][0]));
  addBill(S, day, L, ty, host, Date.now());
  if (ty.size) O.log(`✍️ #${r.SaleNo || id} (${host}): naam likh kar ${[...ix].map(i => L[i][1]).join(' · ').slice(0, 160)}`);
}
async function put() {
  const now = Date.now(); if (now - putAt < PUT_GAP) return;
  const D = S.d[today()] || { h: {} }, names = (O.names && O.names()) || {}, nm = h => h === 'app' ? 'Blue Khata' : String(names[h] || h.replace(/^DESKTOP-/i, '')).slice(0, 30);
  const j = JSON.stringify(rowsOf(S)), dg = JSON.stringify(Object.entries(D.h).map(([h, x]) => [nm(h), x[0], x[1], x[2], x[3]])), k = j + dg;
  if (k === sig) return;
  putAt = now;   // na likha jaye to bhi 1 minute baad hi dobara
  await cap(biz().collection('posStats').doc('naamse').set({ at: now, v: VER, from: new Date(S.st + 5 * 3600000).toISOString().slice(0, 10), j, dg }));
  sig = k;
}
async function step() {
  const now = Date.now(), { day, rows } = F; let n = 0;
  for (const r of rows) {
    const id = String(r.SaleID); if (S.m[id] || Number(r.DocStatusID) === 3 || !(Number(r.N) > 0) || isSf(r.PartyName)) continue;
    const { ct } = ctOf(r), age = ct ? now - ct : first ? LATE + 1 : WAIT;   // waqt na likha ho: chalte waqt aaya bill = abhi ka, shuru mein mojood = purana
    if (!appOf(r) && !hostOf(r.SystemNotes)) continue;            // abhi chhapa nahi
    if (!appOf(r) && age < WAIT) continue;                        // counter ka data (6-12 s) aane do
    S.m[id] = now; dirty = true;                                  // pehle yaad: ek bill do dafa kabhi nahi
    if (age > LATE) continue;                                     // PC band tha: purana bill chhor do
    try { await one(day, r, rows); tries.delete(id); } catch (e) {   // addBill sab sawalon ke BAAD hota hai, is liye dobara karne se ginti dohri nahi
      const k = (tries.get(id) || 0) + 1; tries.set(id, k); if (k < 4) delete S.m[id];
      if (Date.now() - errLog > 60000) { errLog = Date.now(); O.log(`✍️ naam-se #${r.SaleNo || id}: ${e.message}`); }
      break;
    }
    if (++n >= 8 || Date.now() - now > 60000) break;
  }
  if (n < 8) first = false;
  if (n) prune(S, now);
  save(false); await put();
}
async function tick() {
  if (!started || !F || !S) return;
  if (busy) { if (Date.now() - busyAt > 120000) busy = false; else return; }
  busy = true; busyAt = Date.now();
  try { await step(); } catch (e) { if (Date.now() - errLog > 60000) { errLog = Date.now(); O.log('✍️ naam-se masla: ' + e.message); } }
  finally { busy = false; }
}
function feed(day, rows) { F = { day, rows }; }
function start(opts) {
  if (started) return; O = opts; load(); started = true;
  const g = typeof O.guard === 'function' ? O.guard(tick, 5 * 60000, 'likhi hui items') : tick;
  setInterval(g, 5000); process.on('exit', () => { try { save(true); } catch {} });
  O.log(`✍️ naam-se v${VER}: jo items naam likh kar lagti hain un ki ginti (30 din) -> Nayi Sale ka chip`);
}
module.exports = { start, feed, _t: { pairs, firstSeen, addBill, rowsOf, prune, newState, appOf, hostOf, VER } };
