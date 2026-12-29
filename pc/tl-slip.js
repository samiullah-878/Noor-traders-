// =========================================================
//  tl-slip.js v1.3 (2026-12-29: chhoti parchi (nt-parchi v2.0) — 150 se zyada item par poori list ka carton / piece jor `sm`, items na milein to `er` 1) · v1.2 (2026-12-27, app v2.587.0: har qatar mein carton size bhi [naam, tadad, raqam, id, PackQty] — parchi par CTN + PCS) · v1.1 (2026-12-27, app v2.584.0: URDU parchi ke liye har qatar mein itemId [naam, tadad, raqam, id] + TEZ: feed aate hi foran (1 s ka intezar nahi)) · v1.0 (app v2.580.0) — 🧾 BILL TALLY PARCHI (har counter + server)
//  malik: "jo NT print sab systems par laga ho wahan sale ka bill tally karne ke liye — print ki raseed jaise hi print hui to alehda alehda sab se print aaye"
//  + "fonts zyada bare na karo · jis tarteeb se items parchi par hain usi tarteeb se · option: items ko ikattha kar ke bhi print kar sake".
//  pos-sales-dekho.js (server) har badlaav par feed(day, rows) deta hai. Yahan apni line (har 1 s): POS ka chhapa sale bill (SystemNotes "at PC:<host>", cancel nahi,
//  items > 0, stock fraq nahi, app ka BK-APP bill nahi) = EK dafa tlSlip/<SaleID> {h host, no, d, at, pc, st 'new', j JSON {p, by, t, c, cr, tm, mg, L:[[naam, tadad, raqam]]}}
//  (create — ek bill = ek parchi; dobara print par nahi). Items bill ki tarteeb mein (SaleDetailID); printConfig.tlM = wohi item ikatthi (pehli jagah par, tadad + raqam jama).
//  Us PC par chhapta hai: counter = NT-PRINT v1.42 (tlSlip where h == apna host) · server PC = pos-khata-sync (an). 3 min purana hukum kabhi nahi chhapta.
//  Setting blueAccess/printConfig.tl (true = chalu; na ho = BAND — malik khud chalu kare; band mein aaye bill chhoot jate hain). Script band rahi / pehli dafa =
//  maujood bill chhor. Haal blueAccess/tlSlipSt. 3 din purane docs khud mit-te. POS mein KUCH nahi likhta (sirf SELECT). AI NAHI.
// =========================================================
const fs = require('fs');
const path = require('path');

const VER = '1.3';
const GAP = 3 * 60000, STUCK = 2 * 60000, KEEP_D = 3, MAXL = 150;

const hostOf = sn => ((String(sn || '').match(/at PC:\s*([A-Za-z0-9_.-]+)/i) || [])[1] || '').toUpperCase();
const isApp = r => /BK-APP/i.test(String(r.Description || ''));
const isSf = n => /stock\s*fra?q/i.test(String(n || ''));
const r3 = x => Math.round((Number(x) || 0) * 1000) / 1000, r2 = x => Math.round((Number(x) || 0) * 100) / 100;

// faisla (pure): state m + din ki qataren -> naye chhape bill
function plan(m, rows) {
  const out = [];
  for (const r of rows || []) {
    const id = String(r.SaleID);
    if (m[id] || isSf(r.PartyName) || Number(r.DocStatusID) === 3 || !(Number(r.N) > 0) || isApp(r)) continue;
    const h = hostOf(r.SystemNotes); if (!h) continue;
    out.push({ id, h, no: String(r.SaleNo || '').trim(), r });
  }
  return out;
}
// qataren [[naam, tadad, raqam]] -> wohi item ikatthi (pehli dafa wali jagah par; pure)
function merge(L) {
  const by = new Map(), out = [];
  for (const [n, q, a, id, pk] of L || []) { const k = String(n).toLowerCase(); if (by.has(k)) { const x = by.get(k); x[1] = r3(x[1] + q); x[2] = r2(x[2] + a); } else { const x = [n, q, a, id || 0, pk || 0]; by.set(k, x); out.push(x); } }
  return out.filter(x => x[1] !== 0 || x[2] !== 0);
}
function summary(docs, now) {
  const L = [...docs].sort((a, b) => (Number(b.at) || 0) - (Number(a.at) || 0));
  const st = d => d.st === 'new' && now - (Number(d.at) || now) > STUCK ? 'stuck' : String(d.st || '');
  return { n: L.length, ok: L.filter(d => d.st === 'ok').length, bad: L.filter(d => d.st === 'err' || d.st === 'old').length, wt: L.filter(d => st(d) === 'stuck').length,
    L: L.slice(0, 8).map(d => JSON.stringify([String(d.no || ''), String(d.pc || d.h || ''), st(d), String(d.why || '').slice(0, 80), Number(d.pt || d.at) || 0])) };
}

let O = null, S = null, F = null, on = false, mg = false, cfgSeen = false, busy = false, busyAt = 0, started = false, errLog = 0;
let today = '', docs = new Map(), stopDay = null, stHash = '', stAt = 0, cleanAt = 0;
const SF = () => path.join(O.DIR, 'tl-slip-state.json');
function load() { try { S = JSON.parse(fs.readFileSync(SF(), 'utf8')); } catch { S = null; } if (!S || typeof S !== 'object' || !S.m || typeof S.m !== 'object') S = { m: {}, last: 0 }; }
function save() { try { S.last = Date.now(); fs.writeFileSync(SF() + '.tmp', JSON.stringify(S)); fs.renameSync(SF() + '.tmp', SF()); } catch (e) { O.log('tl-slip state: ' + e.message); } }
const biz = () => O.db.collection('businesses').doc(O.BUSINESS_ID);

async function linesOf(id) {
  const p = await O.getPool(), rq = p.request(); rq.input('s', O.sql.Int, Number(id));
  const rs = (await rq.query(`SELECT d.SaleDetailID, d.ItemID, i.ItemName, i.PackQty, d.Qty, d.Rate FROM dbo.SaleDetail d LEFT JOIN dbo.Items i ON i.ItemID = d.ItemID WHERE d.SaleID = @s ORDER BY d.SaleDetailID`)).recordset;
  return rs.map(r => [String(r.ItemName || '?').trim().slice(0, 60), r3(r.Qty), r2((Number(r.Qty) || 0) * (Number(r.Rate) || 0)), Number(r.ItemID) || 0, Number(r.PackQty) > 1 ? Number(r.PackQty) : 0]);
}
function watchDay(day) {
  if (day === today) return;
  today = day; docs = new Map(); try { stopDay && stopDay(); } catch {}
  stopDay = biz().collection('tlSlip').where('d', '==', day).onSnapshot(s => {
    for (const c of s.docChanges()) { if (c.type === 'removed') docs.delete(c.doc.id); else { const d = c.doc.data() || {}; docs.set(c.doc.id, { no: d.no, pc: d.pc, h: d.h, st: d.st, why: d.why, at: d.at, pt: d.pt }); } }
    pushSt(false);
  }, e => { O.log('🧾 tally parchi haal: ' + e.message); today = ''; });
}
async function pushSt(force) {
  const now = Date.now(); if (!force && now - stAt < 5000) return;
  const sm = summary(docs.values(), now), h = JSON.stringify([today, sm, on, mg]);
  if (h === stHash && !force) return;
  stHash = h; stAt = now;
  try { await biz().collection('blueAccess').doc('tlSlipSt').set({ d: today, on: on ? 1 : 0, mg: mg ? 1 : 0, ...sm, at: now, ver: VER }); } catch (e) { O.log('🧾 tally haal likhai: ' + e.message); }
}
async function clean() {
  const now = Date.now(); if (now - cleanAt < 3600000) return; cleanAt = now;
  const cut = new Date(now - KEEP_D * 86400000 + 5 * 3600000).toISOString().slice(0, 10);
  try { const s = await biz().collection('tlSlip').where('d', '<', cut).limit(300).get(); if (!s.empty) { const b = O.db.batch(); s.docs.forEach(d => b.delete(d.ref)); await b.commit(); O.log(`🧾 tally: ${s.size} purane hukum mitaye`); } } catch (e) { O.log('🧾 tally safai: ' + e.message); }
  for (const [id, t] of Object.entries(S.m)) if (now - Math.abs(Number(t) || 0) > (KEEP_D + 1) * 86400000) delete S.m[id];
}
async function step() {
  const now = Date.now(), { day, rows } = F;
  if (!on) {   // band: jo bill aaye wo yaad (chalu hone par purane na chhapein), Firestore / SQL ko haath nahi
    let k = 0; for (const x of plan(S.m, rows)) { S.m[x.id] = -now; k++; }
    if (k || now - S.last > 30000) save();
    await pushSt(false); return;
  }
  watchDay(day);
  if (!S.last || now - S.last > GAP) {
    let k = 0; const was = S.last; for (const x of plan(S.m, rows)) { S.m[x.id] = -now; k++; }
    save(); O.log(`🧾 tally parchi v${VER}: ${was ? 'wapas aaya' : 'pehli dafa'} — maujood ${k} bill chhore; ab se har naye chhape bill par`); return;
  }
  const jobs = plan(S.m, rows);
  if (!jobs.length) { if (now - S.last > 30000) save(); await clean(); await pushSt(false); return; }
  for (const j of jobs) {
    S.m[j.id] = now; save();   // pehle yaad — dohra kabhi nahi
    let b = {}; try { b = (O.billOf && O.billOf(j.r)) || {}; } catch {}
    let L = [], er = 0; try { L = await linesOf(j.id); } catch (e) { er = 1; O.log(`🧾 tally #${j.no}: items nahi mile (${e.message}) — sirf total`); }
    if (mg) L = merge(L);
    const more = Math.max(0, L.length - MAXL); let sm; if (more) try { sm = require('./nt-parchi.js').tlSum(L); } catch {}
    const jj = JSON.stringify({ p: String(b.p || j.r.PartyName || '').slice(0, 50), by: String(b.by || '').slice(0, 20), t: r2(j.r.TotalSale), c: r2(j.r.CashReceived), cr: j.r.IsCreditSale ? 1 : 0, tm: Number(b.ct) || Number(b.tm) || now, mg: mg ? 1 : 0, more, sm, er: er || undefined, L: L.slice(0, MAXL) });
    const pc = String(b.pc || '').slice(0, 30);
    try { await biz().collection('tlSlip').doc(j.id).create({ h: j.h, no: j.no, d: day, at: Date.now(), pc, st: 'new', j: jj }); O.log(`🧾 Tally parchi #${j.no} -> ${j.h}${pc ? ' (' + pc + ')' : ''} · ${L.length} item`); }
    catch (e) { if (!(/already exists|ALREADY_EXISTS/i.test(String(e.message || e)) || e.code === 6)) { delete S.m[j.id]; save(); throw e; } }
  }
  await pushSt(true);
}
async function tick() {
  if (!started || !F || !S || !cfgSeen) return;
  if (busy) { if (Date.now() - busyAt > 120000) { O.log('🧾 tally: 2 min se atka — chhor kar dobara'); busy = false; } else return; }
  busy = true; busyAt = Date.now();
  try { await step(); } catch (e) { if (Date.now() - errLog > 60000) { errLog = Date.now(); O.log('🧾 tally masla: ' + e.message); } }
  finally { busy = false; }
}
function feed(day, rows) { F = { day, rows, at: Date.now() }; if (on && !busy) tick(); }   // v1.1: naya bill aate hi foran (1 s wala chakkar sirf hifazat)
function start(opts) {
  if (started) return; O = opts; started = true; load();
  biz().collection('blueAccess').doc('printConfig').onSnapshot(s => {
    const d = s.exists ? s.data() || {} : {}, was = on, wm = mg; on = d.tl === true; mg = d.tlM === true; cfgSeen = true;
    if (was !== on) { O.log('🧾 tally parchi ' + (on ? 'CHALU' : 'BAND') + (mg ? ' · items ikatthi' : '')); if (on) { S.last = 0; } }   // chalu hote hi: maujood bill chhor, sirf naye
    if (was !== on || wm !== mg) pushSt(true);
  }, e => { O.log('tally setting: ' + e.message); cfgSeen = true; });
  const g = typeof O.guard === 'function' ? O.guard(tick, 5 * 60000, 'tally parchi') : tick;
  setInterval(g, 1000);
  O.log(`🧾 tl-slip v${VER}: chhapa sale bill -> usi PC par tally parchi (setting printConfig.tl, shuru BAND)`);
}
module.exports = { start, feed, _t: { plan, merge, summary, hostOf, VER } };
