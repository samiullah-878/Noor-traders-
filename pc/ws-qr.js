// =========================================================
//  ws-qr.js v1.0 (2026-12-20, app v2.541.0) — 📋 WHOLESALE BILL KE SAATH QR PARCHI (har counter + server)
//  malik: "har wholesale bill banane ka sab PC par aik print aaye QR ka — wo scan kare to wholesale ki rate list nikle. Larka customer ko stapler kar ke de ga"
//  (namoona ka OK, server wala counter bhi).
//  pos-sales-dekho.js (server) har badlaav par feed(day, rows) deta hai. Yahan apni line (har 1 s): 'whole sale' party ka bill (cancel nahi, items > 0, app ka
//  BK-APP bill nahi) jis ke SystemNotes mein "at PC:<host>" aa gaya (POS ne chhap diya) = EK dafa wsQr/<SaleID> {h host, no, d din, at, pc naam, st 'new'} (create —
//  dohra kabhi nahi, ek bill = ek parchi; dobara print par nahi). Us PC par chhapta hai: counter = NT-PRINT v1.41 (wsQr where h == apna host) · server PC =
//  pos-khata-sync (aj) (NT-PRINT server par parchi nahi chhapta). Wahan st -> wk -> ok | err | old (3 min purana) + why.
//  Script band rahi (3 min+) / pehli dafa = us waqt maujood bill chhor (der se parchi nahi). Setting blueAccess/printConfig.wsQr (false = band; band mein aaye bill
//  chhoot jate hain — dobara ON par purane nahi). Haal blueAccess/wsQrSt {d, n, ok, bad, wt, L:[[no, pc, st, why, at]], at, ver} (aaj ke wsQr docs se) -> app
//  🖨 Print setting. 3 din purane wsQr docs khud mit-te. POS mein KUCH nahi likhta. AI NAHI.
// =========================================================
const fs = require('fs');
const path = require('path');

const VER = '1.0';
const GAP = 3 * 60000;          // script itni der band rahi = maujood bill chhor do
const STUCK = 2 * 60000;        // 'new' itni der = us PC ka NT-PRINT chup
const KEEP_D = 3;               // wsQr docs itne din

const isWs = n => /whole\s*sale/i.test(String(n || ''));
const hostOf = sn => ((String(sn || '').match(/at PC:\s*([A-Za-z0-9_.-]+)/i) || [])[1] || '').toUpperCase();
const isApp = r => /BK-APP/i.test(String(r.Description || ''));

// faisla (pure — test hota hai): state m {SaleID: waqt} + din ki qataren -> naye chhape wholesale bill
function plan(m, rows) {
  const out = [];
  for (const r of rows || []) {
    const id = String(r.SaleID);
    if (m[id] || !isWs(r.PartyName) || Number(r.DocStatusID) === 3 || !(Number(r.N) > 0) || isApp(r)) continue;
    const h = hostOf(r.SystemNotes); if (!h) continue;   // abhi POS ne chhapa nahi
    out.push({ id, h, no: String(r.SaleNo || '').trim(), r });
  }
  return out;
}
// aaj ke wsQr docs -> haal (pure)
function summary(docs, now) {
  const L = [...docs].sort((a, b) => (Number(b.at) || 0) - (Number(a.at) || 0));
  const st = d => d.st === 'new' && now - (Number(d.at) || now) > STUCK ? 'stuck' : String(d.st || '');
  return { n: L.length, ok: L.filter(d => d.st === 'ok').length, bad: L.filter(d => d.st === 'err' || d.st === 'old').length, wt: L.filter(d => st(d) === 'stuck').length,
    L: L.slice(0, 8).map(d => JSON.stringify([String(d.no || ''), String(d.pc || d.h || ''), st(d), String(d.why || '').slice(0, 80), Number(d.pt || d.at) || 0])) };
}

let O = null, S = null, F = null, on = true, cfgSeen = false, busy = false, busyAt = 0, started = false, errLog = 0;
let today = '', docs = new Map(), stopDay = null, stHash = '', stAt = 0, cleanAt = 0;
const SF = () => path.join(O.DIR, 'ws-qr-state.json');
function load() { try { S = JSON.parse(fs.readFileSync(SF(), 'utf8')); } catch { S = null; } if (!S || typeof S !== 'object' || !S.m || typeof S.m !== 'object') S = { m: {}, last: 0 }; }
function save() { try { S.last = Date.now(); fs.writeFileSync(SF() + '.tmp', JSON.stringify(S)); fs.renameSync(SF() + '.tmp', SF()); } catch (e) { O.log('ws-qr state: ' + e.message); } }
const biz = () => O.db.collection('businesses').doc(O.BUSINESS_ID);

function watchDay(day) {
  if (day === today) return;
  today = day; docs = new Map(); try { stopDay && stopDay(); } catch {}
  stopDay = biz().collection('wsQr').where('d', '==', day).onSnapshot(s => {
    for (const c of s.docChanges()) { if (c.type === 'removed') docs.delete(c.doc.id); else docs.set(c.doc.id, c.doc.data() || {}); }
    pushSt(false);
  }, e => { O.log('📋 ws-qr haal: ' + e.message); today = ''; });
}
async function pushSt(force) {
  const now = Date.now(); if (!force && now - stAt < 3000) return;
  const sm = summary(docs.values(), now), h = JSON.stringify([today, sm, on]);
  if (h === stHash && !force) return;
  stHash = h; stAt = now;
  try { await biz().collection('blueAccess').doc('wsQrSt').set({ d: today, on: on ? 1 : 0, ...sm, at: now, ver: VER }); } catch (e) { O.log('📋 ws-qr haal likhai: ' + e.message); }
}
async function clean() {
  const now = Date.now(); if (now - cleanAt < 3600000) return; cleanAt = now;
  const cut = new Date(now - KEEP_D * 86400000 + 5 * 3600000).toISOString().slice(0, 10);
  try { const s = await biz().collection('wsQr').where('d', '<', cut).limit(200).get(); if (s.empty) return;
    const b = O.db.batch(); s.docs.forEach(d => b.delete(d.ref)); await b.commit(); O.log(`📋 ws-qr: ${s.size} purane hukum mitaye`); } catch (e) { O.log('📋 ws-qr safai: ' + e.message); }
  for (const [id, t] of Object.entries(S.m)) if (now - Math.abs(Number(t) || 0) > (KEEP_D + 1) * 86400000) delete S.m[id];
}
async function step() {
  const now = Date.now(), { day, rows } = F;
  watchDay(day);
  if (!S.last || now - S.last > GAP) {   // pehli dafa / script band rahi: jo bill abhi maujood hain un ki parchi nahi (der se parchi = ghalat gahak)
    let k = 0; const was = S.last; for (const x of plan(S.m, rows)) { S.m[x.id] = -now; k++; }
    save(); O.log(`📋 ws-qr v${VER}: ${was ? 'wapas aaya' : 'pehli dafa'} — maujood ${k} wholesale bill chhore; ab se har naye chhape bill par QR parchi`); return;
  }
  const jobs = plan(S.m, rows);
  if (!jobs.length) { if (now - S.last > 30000) save(); await clean(); await pushSt(false); return; }
  for (const j of jobs) {
    S.m[j.id] = on ? now : -now; save();   // pehle yaad — dohra kabhi nahi
    if (!on) continue;
    let pc = ''; try { pc = String((O.billOf && O.billOf(j.r) || {}).pc || '').slice(0, 30); } catch {}
    try { await biz().collection('wsQr').doc(j.id).create({ h: j.h, no: j.no, d: day, at: Date.now(), pc, st: 'new' }); O.log(`📋 Wholesale QR #${j.no} -> ${j.h}${pc ? ' (' + pc + ')' : ''}`); }
    catch (e) { if (!(/already exists|ALREADY_EXISTS/i.test(String(e.message || e)) || e.code === 6)) { delete S.m[j.id]; save(); throw e; } }
  }
  await pushSt(true);
}
async function tick() {
  if (!started || !F || !S || !cfgSeen) return;
  if (busy) { if (Date.now() - busyAt > 120000) { O.log('📋 ws-qr: 2 min se atka — chhor kar dobara'); busy = false; } else return; }
  busy = true; busyAt = Date.now();
  try { await step(); } catch (e) { if (Date.now() - errLog > 60000) { errLog = Date.now(); O.log('📋 ws-qr masla: ' + e.message); } }
  finally { busy = false; }
}
function feed(day, rows) { F = { day, rows, at: Date.now() }; }
function start(opts) {
  if (started) return; O = opts; started = true; load();
  biz().collection('blueAccess').doc('printConfig').onSnapshot(s => { const d = s.exists ? s.data() || {} : {}; const was = on; on = d.wsQr !== false; cfgSeen = true; if (was !== on) pushSt(true); }, e => { O.log('ws-qr setting: ' + e.message); cfgSeen = true; });
  const g = typeof O.guard === 'function' ? O.guard(tick, 5 * 60000, 'wholesale QR') : tick;
  setInterval(g, 1000);
  O.log(`📋 ws-qr v${VER}: wholesale bill -> usi PC par QR parchi (setting printConfig.wsQr)`);
}
module.exports = { start, feed, _t: { plan, summary, isWs, hostOf, VER } };
