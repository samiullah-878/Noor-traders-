// =========================================================
//  sm-wa.js v1.2 (2026-12-13: 🏆 apni jagah + godam / wholesale minus) · v1.0 (2026-11-29, app v2.406.0) — 👦 LARKE KA BILL → LARKE KA WHATSAPP (bill number + raqam + aaj ka chalta total)
//  malik: "larkon ka number lagayein to har bill jo un ke naam ka bane — only us ki total raqam aur bill number chala jaye ·
//          PC se larkon ke naam utha liye jayein, naam ke aage number · total bhi saath saath hota rahe".
//  pos-sales-dekho.js (server) har badlaav par feed(day, rows) deta hai (sirf hawala — bill ka raasta kabhi nahi rukta). Yahan apni line (har 1 s):
//    bill POST hua (DocStatusID 2) + us par larka (Sale.SupplyManID) + us larke ka number laga ho (blueAccess/larkaWa.m[<SupplyManID>]) + 3 s wahi
//      → waOut sw-<SaleID>-<i> {kind 'sm', to larka} : "Bill 138841 · Rs 4,250" + "Aaj ka total: Rs 38,600 (9 bill)".
//    Aaj ka total = us larke ke aaj ke POSTED (cancel nahi) bill, poora bill total — har paigham par din ki list se dobara gina (cancel = khud minus).
//    Bhejne ke baad: cancel = "Bill … CANCEL" + naya total · un-post ke baad dobara post aur raqam badli = "Bill … badla" (3 dafa tak; wohi raqam = kuch nahi).
//  Items / rate / nafa KABHI nahi. Number sirf malik lagata hai (app 🏆 Ranking → 📲 Larkon ke number). Ek naam par 2 number tak (jori).
//  Pehli dafa (sm-wa-state.json nahi) aur number lagne se PEHLE ke bill = paigham nahi (sailaab nahi). Din ki hadd DAY_MAX. Haal: blueAccess/smWa.
//  v1.2 (13 Dec 2026, malik: 'jis larke ko sale ki counting ja rahi hai us ko pata chale wo aage hai ya peeche' -> sirf apni jagah (doosron ki raqam nahi) ·
//       'is mein godam se load hone wali items aur wholesale ki sale minus honi chahie'): total = aaj ke posted bill − godam ki lines (GBranchID / bill ki branch,
//       naam mein 'godam' — larka-stats gdSrc jaisa, SIRF SELECT) − 'whole sale' party ke bill (poore). Jagah = sab larkon mein (number laga ho ya na ho).
//       Godam ka hisaab na mil sake = pichhla hisaab / bina minus + log (paigham kabhi na ruke).
//  POS mein KUCH nahi likhta. AI NAHI.
// =========================================================
const fs = require('fs');
const path = require('path');

const VER = '1.2';   // v1.1 (6 Dec): shuru hote hi + har 10 min haal (up) — app 'PC ka jawab nahi aaya' jhoota na dikhaye
const WAIT = 3000;             // post hone ke baad itni der wahi rahe
const EDIT_MAX = 3;            // ek bill ke "badla" paigham
const KEEP = 3 * 86400000;     // state mein itne din
const DAY_MAX = 800;           // ek din mein kul paigham (hifazat)

const num = v => Math.round((Number(v) || 0) * 100) / 100;
const fmt = x => { const v = Math.round(Number(x) || 0); return (v < 0 ? '−' : '') + Math.abs(v).toLocaleString('en-US'); };
const RS = x => 'Rs ' + fmt(x);
const normPh = p => { let d = String(p || '').replace(/\D/g, ''); if (d.startsWith('0092')) d = d.slice(4); else if (d.startsWith('92') && d.length === 12) d = d.slice(2); if (d.length === 10 && d[0] === '3') d = '0' + d; return d; };
const isMob = p => /^03\d{9}$/.test(String(p || ''));
const numsOf = v => [...new Set(String(v || '').split(/[,;\/\n]+/).map(normPh).filter(isMob))].slice(0, 2);
const smOf = r => Number(r && r.SupplyManID) || 0;
const stOf = r => Number(r && r.DocStatusID) || 0;

// ---------- pure (test hote hain) ----------
const isWs = r => /whole\s*sale/i.test(String((r && r.PartyName) || ''));
const gaOf = (r, G) => Math.max(0, Number(G && G[String(r.SaleID)]) || 0);
const netOf = (r, G) => isWs(r) ? 0 : Math.max(0, (Number(r.TotalSale) || 0) - gaOf(r, G));
function totOf(rows, sm, G) { let t = 0, n = 0; for (const r of rows || []) if (smOf(r) === sm && stOf(r) === 2) { const v = netOf(r, G); if (v > 0) { t += v; n++; } } return { t: num(t), n }; }
function board(rows, G) { const m = new Map(); for (const r of rows || []) { const sm = smOf(r); if (!sm || stOf(r) !== 2) continue; const v = netOf(r, G); if (v > 0) m.set(sm, (m.get(sm) || 0) + v); }
  return [...m].map(([sm, t]) => ({ sm, t: num(t) })).sort((a, b) => b.t - a.t || a.sm - b.sm); }
function rankLine(B, sm) {
  const i = (B || []).findIndex(x => x.sm === sm), N = (B || []).length; if (i < 0 || N < 2) return '';
  if (i === 0) { const g = Math.round(B[0].t - B[1].t); return `🏆 Aap *1* number par (${N} mein se)` + (g > 0 ? ` · doosre se ${RS(g)} aage` : ' · doosre ke barabar'); }
  const g = Math.round(B[i - 1].t - B[i].t);
  return `🏆 Aap *${i + 1}* number par (${N} mein se)` + (g > 0 ? ` · apne se upar wale se ${RS(g)} peeche` : ' · upar wale ke barabar');
}
function noteOf(r, G) { if (isWs(r)) return '📦 Wholesale bill — total mein shamil nahi'; const g = Math.round(gaOf(r, G)); return g > 0 ? `🏬 Godam ka maal ${RS(g)} — total mein shamil nahi` : ''; }
const totLine = T => `Aaj ka total: *${RS(T.t)}* (${T.n} bill) · godam / wholesale ke baghair`;
function txtNew(no, t, T, X) { return [`🧾 Bill *${no}* · *${RS(t)}*`, X && X.nt, totLine(T), X && X.rk].filter(Boolean).join('\n'); }
function txtEdit(no, t0, t1, T, X) { return [`✏️ Bill *${no}* badla: ${RS(t0)} → *${RS(t1)}*`, X && X.nt, totLine(T), X && X.rk].filter(Boolean).join('\n'); }
function txtCancel(no, t, T, X) { return [`⛔ Bill *${no}* CANCEL (${RS(t)})`, totLine(T), X && X.rk].filter(Boolean).join('\n'); }

// e = {d, seen, st (thehrav), t, sm, h (bheja = 1), at, no, e (badla ginti), x, off, ct, cst}
function plan(m, day, rows, now, has) {
  const jobs = [];
  for (const r of rows || []) {
    const id = String(r.SaleID), sm = smOf(r), s = stOf(r), t = num(r.TotalSale), e = m[id];
    if (!e) { if (s === 2 && sm) m[id] = { d: day, seen: now, st: now, t, sm }; continue; }
    if (e.off) continue;
    if (!e.h) {   // abhi bheja nahi
      if (s !== 2 || !sm) { delete m[id]; continue; }   // intezar mein un-post / cancel / larka hata = bhool jao
      if (e.t !== t || e.sm !== sm) { e.t = t; e.sm = sm; e.st = now; continue; }
      if (now - e.st < WAIT) continue;
      if (!has(sm)) { e.off = 1; continue; }   // number nahi / band = is bill ka paigham kabhi nahi (baad mein number lage to sailaab nahi)
      jobs.push({ id, r, kind: 'new' }); continue;
    }
    if (s === 3) { if (!e.x) { if (has(e.sm)) jobs.push({ id, r, kind: 'cx' }); else e.x = 1; } continue; }
    if (s !== 2 || e.x) continue;   // un-post = chup (total din ki list se khud kam)
    if (e.t !== t) {
      if ((e.e || 0) >= EDIT_MAX || !has(e.sm)) { e.t = t; continue; }
      const k = String(t); if (e.ct !== k) { e.ct = k; e.cst = now; continue; }
      if (now - (e.cst || now) < WAIT) continue;
      jobs.push({ id, r, kind: 'edit' });
    }
  }
  return jobs;
}
function prune(m, now) { for (const [id, e] of Object.entries(m)) if (now - (Number(e.at) || Number(e.seen) || 0) > KEEP) delete m[id]; }

// ---------- chalana ----------
let O = null, S = null, F = null, CF = { on: false, m: {} }, MEN = {}, cfgSeen = false, busy = false, busyAt = 0, errLog = 0, lastErr = '', lastErrAt = 0, started = false;
const SF = () => path.join(O.DIR, 'sm-wa-state.json');
function load() { try { S = JSON.parse(fs.readFileSync(SF(), 'utf8')); } catch { S = null; } if (!S || typeof S !== 'object' || !S.m || typeof S.m !== 'object') S = { m: {}, fresh: 1 }; }
function save() { try { fs.writeFileSync(SF() + '.tmp', JSON.stringify(S)); fs.renameSync(SF() + '.tmp', SF()); } catch (e) { O.log('sm-wa state: ' + e.message); } }
const BA = () => O.db.collection('businesses').doc(O.BUSINESS_ID).collection('blueAccess');
async function status(p) { try { await BA().doc('smWa').set({ ...p, ver: VER }, { merge: true }); } catch (e) { O.log('sm-wa haal: ' + e.message); } }
async function err(txt) { if (txt === lastErr && Date.now() - lastErrAt < 10 * 60000) return; lastErr = txt; lastErrAt = Date.now(); O.log('👦 sm-wa: ' + txt); await status({ err: txt, errAt: Date.now() }); }
const nums = sm => CF.on ? numsOf(CF.m[String(sm)]) : [];
const has = sm => nums(sm).length > 0;
async function put(id, to, nm, txt) {
  try { await O.db.collection('businesses').doc(O.BUSINESS_ID).collection('waOut').doc(id).create({ st: 'new', at: Date.now(), to, nm: String(nm || 'Larka').slice(0, 30), kind: 'sm', eid: id, txt }); return 1; }
  catch (e) { if (/already exists|ALREADY_EXISTS/i.test(String(e.message || e)) || e.code === 6) return 0; throw e; }
}
// v1.2: aaj ke posted (larke wale, wholesale nahi) bills ki godam wali lines ka jor {SaleID: Rs} — SIRF SELECT, 15 s yaad
let GD = { sig: '', at: 0, m: {} }, gdLog = 0;
async function gdMap(rows) {
  const ids = []; let sum = 0;
  for (const r of rows || []) if (stOf(r) === 2 && smOf(r) && !isWs(r)) { const id = Number(r.SaleID) || 0; if (id) { ids.push(id); sum += Number(r.TotalSale) || 0; } }
  const sig = ids.length + ':' + Math.round(sum);
  if (sig === GD.sig && Date.now() - GD.at < 15000) return GD.m;
  if (!ids.length || typeof O.getPool !== 'function') { GD = { sig, at: Date.now(), m: {} }; return GD.m; }
  try {
    const p = await O.getPool(), m = {};
    for (let i = 0; i < ids.length; i += 800) {
      const rs = (await p.request().query(`SELECT d.SaleID, SUM(CASE WHEN LOWER(ISNULL(b.BranchName, '')) LIKE '%godam%' THEN CAST(d.Qty AS FLOAT) * CAST(d.Rate AS FLOAT) ELSE 0 END) AS GA
        FROM dbo.SaleDetail d JOIN dbo.Sale h ON h.SaleID = d.SaleID LEFT JOIN dbo.Branch b ON b.BranchID = ISNULL(NULLIF(d.GBranchID, 0), h.BranchID)
        WHERE d.SaleID IN (${ids.slice(i, i + 800).join(',')}) GROUP BY d.SaleID`)).recordset;
      for (const r of rs) { const g = Number(r.GA) || 0; if (g > 0) m[String(r.SaleID)] = num(g); }
    }
    GD = { sig, at: Date.now(), m };
  } catch (e) { if (Date.now() - gdLog > 300000) { gdLog = Date.now(); O.log('👦 sm-wa godam hisaab nahi mila (pichhla / bina minus): ' + e.message); } }
  return GD.m;
}
async function step() {
  const now = Date.now(), m = S.m, { day, rows } = F;
  if (S.fresh) {   // pehli dafa: aaj ke post hue bill ka paigham nahi
    let k = 0; for (const r of rows || []) if (stOf(r) === 2 && smOf(r)) { m[String(r.SaleID)] = { d: day, off: 1, seen: now, at: now, t: num(r.TotalSale), sm: smOf(r) }; k++; }
    delete S.fresh; save(); O.log(`👦 sm-wa v${VER}: pehli dafa — aaj ke ${k} post hue bill chhore; ab se har naya post hua bill larke ke WhatsApp par`); return;
  }
  const jobs = plan(m, day, rows, now, has);
  if (!jobs.length) { if (now - (S.pr || 0) > 3600000) { prune(m, now); S.pr = now; } if (now - (S.sv || 0) > 30000) { S.sv = now; save(); } return; }
  if (S.dd !== day) { S.dd = day; S.dn = 0; }
  if ((S.dn || 0) >= DAY_MAX) { for (const j of jobs) { const e = m[j.id]; if (e && j.kind === 'new') e.off = 1; } save(); await err(`Aaj ki hadd ${DAY_MAX} paigham poori — baqi bill ka paigham nahi`); return; }
  let sent = 0, lastNo = '';
  const G = await gdMap(rows), B = board(rows, G);
  try { for (const j of jobs.slice(0, 6)) {
    const e = m[j.id]; if (!e) continue;
    const r = j.r, no = String(r.SaleNo || '').trim() || String(r.SaleID), t = num(r.TotalSale), T = totOf(rows, e.sm, G), P = nums(e.sm), X = { rk: rankLine(B, e.sm), nt: noteOf(r, G) }, nm = MEN[String(e.sm)] || 'Larka';
    let key, txt;
    if (j.kind === 'new') { key = `sw-${j.id}`; txt = txtNew(no, t, T, X); }
    else if (j.kind === 'edit') { key = `sw-${j.id}-e${(e.e || 0) + 1}`; txt = txtEdit(no, e.t, t, T, X); }
    else { key = `sw-${j.id}-x`; txt = txtCancel(no, e.t != null ? e.t : t, T, X); }
    for (let i = 0; i < P.length; i++) sent += await put(`${key}-${i}`, P[i], nm, txt);
    if (j.kind === 'new') { e.h = 1; e.at = now; e.no = no; }
    else if (j.kind === 'edit') { e.e = (e.e || 0) + 1; e.t = t; e.ct = ''; }
    else e.x = 1;
    lastNo = no;
  } } finally { save(); }
  if (sent) {
    S.dn = (S.dn || 0) + sent; save();
    O.log(`👦 Larke ka bill → WhatsApp: ${sent} paigham (#${lastNo}) · aaj ${S.dn}`);
    lastErr = ''; await status({ day, n: S.dn, at: Date.now(), no: lastNo, err: '', errAt: 0 });
  }
}
async function tick() {
  if (!started || !F || !S || !cfgSeen) return;
  if (busy) { if (Date.now() - busyAt > 120000) { O.log('👦 sm-wa: 2 min se atka — chhor kar dobara'); busy = false; } else return; }
  busy = true; busyAt = Date.now();
  try { await step(); } catch (e) { if (Date.now() - errLog > 60000) { errLog = Date.now(); O.log('👦 sm-wa masla: ' + e.message); } }
  finally { busy = false; }
}
function feed(day, rows) { F = { day, rows, at: Date.now() }; }
function start(opts) {
  if (started) return; O = opts; started = true; load();
  BA().doc('larkaWa').onSnapshot(s => { const d = s.exists ? s.data() || {} : {}; CF = { on: d.on === true, m: d.m && typeof d.m === 'object' ? d.m : {} }; cfgSeen = true; }, e => { O.log('sm-wa setting: ' + e.message); cfgSeen = true; });
  BA().doc('supplyMen').onSnapshot(s => { const d = s.exists ? s.data() || {} : {}, o = {}; for (const x of Array.isArray(d.men) ? d.men : []) if (x && x.id != null) o[String(x.id)] = String(x.n || '').trim(); MEN = o; }, () => {});
  const g = typeof O.guard === 'function' ? O.guard(tick, 5 * 60000, 'larka WhatsApp') : tick;
  setInterval(g, 1000);
  status({ up: Date.now() }); setInterval(() => { status({ up: Date.now() }); }, 10 * 60000);
  O.log(`👦 sm-wa v${VER}: larke ka post hua bill → larke ka WhatsApp (setting blueAccess/larkaWa)`);
}
module.exports = { start, feed, _t: { plan, totOf, board, rankLine, noteOf, netOf, txtNew, txtEdit, txtCancel, numsOf, normPh, prune, VER } };
