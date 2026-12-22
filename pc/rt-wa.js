// =========================================================
//  rt-wa.js v1.0 (2026-12-22, app v2.553.0) — ↩ HAR MINUS (WAPSI) BILL → MALIK KA WHATSAPP, SIRF TASVEER
//  malik: "minus wala bill bhi mujhe WhatsApp par bhej diya jaye" (plan par OK).
//  Module — pos-sales-dekho.js ke andar (alag service nahi). SIRF PARHTA hai (POS mein kuch nahi likhta).
//    1) dbo.SaleReturn: har 3 s ek chhota sawal (ginti / checksum); badla to aaj ki wapsi parho. Naya wapsi 4 s wahi rahe = tasveer waOut rp-rt-<SaleReturnID>.
//    2) SALE bill jis ke andar MINUS tadad wali line ho (aur us ki alag SaleReturn na ho) = rp-rt-s<SaleID>. feed() pos-sales-dekho ki peeche wali lane se.
//    Tasveer (wa-a4.ps1 -Mode ws, laal): WAPSI # · waqt · counter · kis ne | Asal bill # · party | wapas aayi items | asal bill ki items, wapsi wali LAAL | Kul |
//    galle ka asar: 'Bill mein pehle hi kam' (app ke pmbInS / sale-rep ka qaida) · 'Alag wapsi - cash gaya' · 'Udhaar - cash nahi gaya'.
//    Baad mein badle = BADLA (3 dafa tak) · cancel = CANCEL · POS se hata = 'POS SE HATA DIYA'.
//  Stock fraq (ginti) ke bill NAHI. Wholesale SALE bill ke andar minus line = ws-wa.js pehle se bhejta hai (yahan nahi); wholesale ki wapsi yahan.
//  Setting blueAccess/reportConfig.waRt (na ho = ON) · number waParchi.prFrom[0] = malik (kisi aur ko KABHI nahi) · haal blueAccess/rtWa {day, n, at, no, err, errAt, ver}.
//  Pehli dafa (rt-wa-state.json nahi) = us waqt maujood wapsi nahi bhejta. AI NAHI.
// =========================================================
const fs = require('fs');
const path = require('path');
const RL = require('./ret-ledger.js')._t;   // acts / pcName — kis PC / login se (EK qaida)
const WS = require('./ws-wa.js');           // tasveer banane ka raasta (picsFor) + chgRows

const VER = '1.0', EVERY = 3000, WAIT = 4000, MAX_AGE = 2 * 3600000, EDIT_MAX = 3, KEEP = 4 * 86400000, PER = 22, BILL_MAX = 18;
const isFarq = n => /stock\s*['"]?\s*f[ae]?r?a?q/i.test(String(n || ''));   // pos-sales-dekho jaisa
const isWs = n => /whole\s*sale/i.test(String(n || ''));
const num = v => Math.round((Number(v) || 0) * 100) / 100, q3 = v => Math.round((Number(v) || 0) * 1000) / 1000;
const nf = x => { const v = num(x); return (v < 0 ? '-' : '') + Math.abs(v).toLocaleString('en-US', { maximumFractionDigits: 2 }); };
const yes = v => v === true || Number(v) === 1;
const p2 = n => String(n).padStart(2, '0');
const dayOf = d => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
const tm12 = ms => { if (!ms) return ''; const d = new Date(ms); let h = d.getHours(); const ap = h < 12 ? 'am' : 'pm'; h = h % 12 || 12; return h + ':' + p2(d.getMinutes()) + ' ' + ap; };
const msOf = v => { if (v instanceof Date) return v.getTime(); const t = Date.parse(v); return Number.isFinite(t) ? t : 0; };
const no0 = x => String(x == null ? '' : x).trim().replace(/^0+(?=.)/, '');
const asc = x => WS._t.asc(x);

// ---------- POS ki qataren → wapsi ke model (pure — test hota hai) ----------
// R = SaleReturn + PtName, LSaleNo, LTotal, LDate, LSN, LDet · I = [{SaleReturnID, ItemID, ItemName, Qty, Rate}] · B = [{SaleID, ItemID, ItemName, Qty, Rate}]
function models(R, I, B, day, X = {}) {
  const it = new Map(), bl = new Map(), sum = new Map(), out = [];
  for (const x of I || []) { const k = Number(x.SaleReturnID); if (!it.has(k)) it.set(k, []); it.get(k).push(x); }
  for (const x of B || []) { const k = Number(x.SaleID); if (!bl.has(k)) bl.set(k, []); bl.get(k).push(x); }
  const live = r => Number(r.DocStatusID) !== 3 && !isFarq(r.PtName) && (Number(r.TotalSaleReturn) || 0) > 0;
  for (const r of R || []) if (live(r) && Number(r.SaleID)) sum.set(Number(r.SaleID), (sum.get(Number(r.SaleID)) || 0) + (Number(r.TotalSaleReturn) || 0));
  for (const r of R || []) {
    if (isFarq(r.PtName)) continue;
    const id = Number(r.SaleReturnID) || 0, t = num(r.TotalSaleReturn), sid = Number(r.SaleID) || 0, its = it.get(id) || [], ids = new Set(its.map(x => Number(x.ItemID)));
    const sday = sid && r.LDate ? dayOf(new Date(r.LDate)) : '', st = num(r.LTotal), sd = num(r.LDet);
    const cr = yes(r.IsCreditRturn) && !isWs(r.PtName);
    const inB = !!sid && (!sday || sday === day) && sd - st >= (sum.get(sid) || t) - 2;   // app ka pmbInS
    const A = RL.acts(r.SystemNotes)[0] || (inB ? RL.acts(r.LSN)[0] : null) || null;
    out.push({ key: 'r' + id, id, no: no0(r.SaleReturnNo || id), t, x: Number(r.DocStatusID) === 3 ? 1 : 0, p: String(r.PtName || '').trim().slice(0, 60),
      k: cr ? 'u' : inB ? 'in' : 'c', at: msOf(r.CreatedOn) || msOf(r.SaleReturnDate), sid, sno: sid ? no0(r.LSaleNo || sid) : '', sday, st, sd, ws: num(sum.get(sid) || t),
      pc: A ? RL.pcName(A.host, X.names || {}) : '', by: (A && A.by) || (X.users || {})[Number(r.CreatedBy) || 0] || '',
      L: its.map(x => [String(x.ItemName || '?').trim().slice(0, 60), q3(Math.abs(Number(x.Qty) || 0)), num(x.Rate)]),
      B: (bl.get(sid) || []).map(x => [String(x.ItemName || '?').trim().slice(0, 60), q3(x.Qty), num(x.Rate), ids.has(Number(x.ItemID)) ? 1 : 0]) });
  }
  return out;
}
// SALE bill jis ke andar minus line — H = {SaleID, SaleNo, TotalSale, PtName, SystemNotes, DocStatusID, SaleDate, CreatedOn, IsCreditSale}
function minusModel(H, B, X = {}) {
  const A = RL.acts(H.SystemNotes)[0] || null, L = (B || []).map(x => [String(x.ItemName || '?').trim().slice(0, 60), q3(x.Qty), num(x.Rate), Number(x.Qty) < 0 ? 1 : 0]), M = L.filter(l => l[3]);
  return { key: 's' + H.SaleID, id: Number(H.SaleID), mn: 1, no: no0(H.SaleNo || H.SaleID), t: num(M.reduce((s, l) => s - l[1] * l[2], 0)), x: Number(H.DocStatusID) === 3 ? 1 : 0, p: String(H.PtName || '').trim().slice(0, 60),
    k: 'in', at: msOf(H.CreatedOn) || msOf(H.SaleDate), sid: Number(H.SaleID), sno: no0(H.SaleNo || H.SaleID), sday: '', st: num(H.TotalSale), sd: 0, ws: 0,
    pc: A ? RL.pcName(A.host, X.names || {}) : '', by: (A && A.by) || '', L: M.map(l => [l[0], Math.abs(l[1]), l[2]]), B: L };
}
const hashOf = b => JSON.stringify([b.t, b.k, b.sid, b.L]);
const KTX = { in: 'Bill mein pehle hi kam', c: 'Alag wapsi - cash gaya', u: 'Udhaar - cash nahi gaya' };

// ---------- 🖼 tasveer ka naqsha (pure) ----------
function spec(kind, b, e, now) {   // kind: new | edit | cx | gone
  const row = (l, i, red) => ({ no: String(i + 1), n: asc(l[0]) || '?', q: String(q3(l[1])), r: nf(l[2]), a: nf(num(l[1] * l[2])), red: red ? 1 : 0 }), rows = [];
  if (!b.mn) b.L.forEach((l, i) => rows.push(row(l, i, 0)));
  const bill = b.B || [];
  if (bill.length) {
    let show = bill; if (bill.length > BILL_MAX) { let free = BILL_MAX - bill.filter(l => l[3]).length; show = bill.filter(l => l[3] || free-- > 0); }
    const oday = b.sday && b.sday !== dayOf(new Date(now)) ? '  (' + b.sday.split('-').reverse().join('-') + ')' : '';
    rows.push({ h: `BILL #${asc(b.sno)}${oday}  -  Rs ${nf(b.st)}  -  ${bill.length} item`, no: '', n: `BILL #${asc(b.sno)}`, q: '', r: '', a: '' });
    show.forEach((l, i) => rows.push(row(l, i, l[3])));
    if (show.length < bill.length) rows.push({ h: `aur ${bill.length - show.length} item isi bill mein`, no: '', n: `aur ${bill.length - show.length} item`, q: '', r: '', a: '' });
  }
  const n = Math.max(1, Math.ceil(rows.length / PER)), per = Math.max(1, Math.ceil(rows.length / n)), pages = [];
  for (let i = 0; i < rows.length; i += per) pages.push({ rows: rows.slice(i, i + per) });
  const w = kind === 'new' ? b.at : kind === 'edit' ? now : (e && e.at) || b.at, pty = asc(b.p);
  const s = { W: 900, fonts: { la: 'Segoe UI,Arial,Tahoma' }, hd: b.mn ? '' : 'Wapas aayi item', title: b.mn ? `MINUS  BILL #${asc(b.sno)}` : `WAPSI  #${asc(b.no)}`,
    sub: [w ? (kind === 'cx' || kind === 'gone' ? 'Bheja tha ' : '') + tm12(w) : '', b.pc, b.by].map(asc).filter(Boolean).join('   |   '),
    who: [b.mn ? '' : b.sno ? `Asal bill #${asc(b.sno)}` : 'Asal bill POS mein nahi likha', pty].filter(Boolean).join('   -   ').slice(0, 90), red: 1,
    kind: { new: '', edit: `BADLA (${((e && Number(e.e)) || 0) + 1})`, cx: 'CANCEL', gone: b.mn ? 'AB MINUS NAHI' : 'POS SE HATA DIYA' }[kind] || '', cht: '', ch: [],
    cnt: `${b.L.length} item wapas`, tot: `- Rs ${nf(b.t)}`, cash: '', udh: '', farq: '', pages };
  if (!b.mn && b.k === 'in' && b.sd) s.farq = `Bill ki items Rs ${nf(b.sd)}   -   Wapsi Rs ${nf(b.ws)}   =   Bill Rs ${nf(b.st)}`;
  if (kind === 'edit' && e) {
    s.cht = Math.abs(num(e.t) - b.t) >= 0.5 ? `Pehle Rs ${nf(e.t)}   ->   Ab Rs ${nf(b.t)}` : 'Kya badla:';
    s.ch = WS._t.chgRows(e.L || [], b.L); if (e.k && e.k !== b.k) s.ch.push(`${KTX[e.k] || e.k}  ->  ${KTX[b.k]}`);
  }
  if (kind === 'new' || kind === 'edit') { if (b.k === 'c') s.udh = KTX.c; else s.cash = KTX[b.k]; }
  return s;
}
// reply 'print' (thermal) + tasveer na bane to yehi likhai
function txt(kind, b, e) {
  const hd = b.mn ? `MINUS BILL #${b.sno}` : `WAPSI #${b.no}`, tg = { new: '', edit: ' BADLA', cx: ' CANCEL', gone: b.mn ? ' AB MINUS NAHI' : ' POS SE HATA DIYA' }[kind] || '';
  const L = [`↩ *${hd}${tg}*`, [tm12(b.at), b.pc, b.by].filter(Boolean).join(' · '), b.mn ? '' : b.sno ? `Asal bill #${b.sno}${b.st ? ' (Rs ' + nf(b.st) + ')' : ''}` : 'Asal bill POS mein nahi likha', b.p ? '👤 ' + b.p : ''];
  if (kind === 'edit' && e) L.push(`Pehle Rs ${nf(e.t)} -> ab Rs ${nf(b.t)}`);
  b.L.slice(0, 60).forEach((l, i) => L.push(`${i + 1}) ${l[0]}: ${q3(l[1])} x ${nf(l[2])} = ${nf(num(l[1] * l[2]))}`));
  L.push(`*Kul wapsi Rs ${nf(b.t)}*`); if (kind === 'new' || kind === 'edit') L.push(KTX[b.k]);
  return L.filter(Boolean).join('\n');
}

// ---------- faisla (pure) — m[key] = {d, seen, st, h0, h bheja, at, t, k, L, no, e, x, g, off, b (chhota model — hata diya to)} ----------
function plan(m, day, list, now, on, okR, okS) {   // okR / okS = us qism ki list POS se theek aayi (warna 'hata diya' ka faisla nahi)
  const jobs = [], seen = new Set();
  for (const b of list) {
    seen.add(b.key); const h = hashOf(b), e = m[b.key];
    if (!e) { if (!b.x && b.t > 0) m[b.key] = { d: day, seen: now, st: now, h0: h }; continue; }
    e.gone = 0; if (e.off) continue;
    if (!e.h) {
      if (b.x || !(b.t > 0)) { delete m[b.key]; continue; }
      if (e.h0 !== h) { e.h0 = h; e.st = now; continue; }
      if (!b.L.length && now - e.seen < 60000) continue;   // items abhi nahi likhin
      if (now - e.st < WAIT) continue;
      if (now - e.seen > MAX_AGE || !on) { e.off = 1; continue; }
      jobs.push({ b, kind: 'new' }); continue;
    }
    if (b.x) { if (!e.x) { if (on) jobs.push({ b, kind: 'cx' }); else e.x = 1; } continue; }
    if (h !== e.h) {
      if ((e.e || 0) >= EDIT_MAX) continue;
      if (e.h0 !== h) { e.h0 = h; e.st = now; continue; }
      if (now - e.st < WAIT) continue;
      if (!on) { e.h = h; e.t = b.t; e.k = b.k; e.L = b.L; continue; }
      jobs.push({ b, kind: 'edit' });
    }
  }
  for (const [k, e] of Object.entries(m)) {
    if (e.d !== day || seen.has(k) || e.off || e.x || e.g || !(k[0] === 'r' ? okR : okS)) continue;
    if (!e.h) { delete m[k]; continue; }
    if (!e.gone) { e.gone = now; continue; }
    if (now - e.gone >= 10000) { if (on && e.b) jobs.push({ b: e.b, kind: 'gone' }); else e.g = 1; }
  }
  return jobs;
}
function prune(m, now) { for (const [k, e] of Object.entries(m)) if (now - (Number(e.at) || Number(e.seen) || 0) > KEEP) delete m[k]; }

// ---------- chalana ----------
let O = null, S = null, on = true, to = '', cfgSeen = false, toSeen = false, started = false, busy = false, busyAt = 0, errLog = 0, lastErr = '', lastErrAt = 0;
let stamp = '', LR = null, LS = [], MF = null, mfDone = 0, users = {}, usersAt = 0, picErr = '';   // LR = aakhri parhi wapsi (null = abhi nahi) · MF = {day, ids, at} minus wale bill
const SF = () => path.join(O.DIR, 'rt-wa-state.json');
function load() { try { S = JSON.parse(fs.readFileSync(SF(), 'utf8')); } catch { S = null; } if (!S || typeof S !== 'object' || !S.m || typeof S.m !== 'object') S = { since: Date.now(), m: {}, fresh: 1 }; }
function save() { try { fs.writeFileSync(SF() + '.tmp', JSON.stringify(S)); fs.renameSync(SF() + '.tmp', SF()); } catch (e) { O.log('rt-wa state: ' + e.message); } }
const base = () => O.db.collection('businesses').doc(O.BUSINESS_ID), BA = () => base().collection('blueAccess');
async function status(p) { try { await BA().doc('rtWa').set({ ...p, ver: VER }, { merge: true }); } catch (e) { O.log('rt-wa haal: ' + e.message); } }
async function err(t) { if (t === lastErr && Date.now() - lastErrAt < 10 * 60000) return; lastErr = t; lastErrAt = Date.now(); O.log('↩ rt-wa: ' + t); await status({ err: t, errAt: Date.now() }); }
function range() { const a = new Date(); a.setHours(0, 0, 0, 0); const b = new Date(a); b.setDate(b.getDate() + 1); return { a, b, day: dayOf(a) }; }
const names = () => { try { return O.names ? O.names() || {} : {}; } catch { return {}; } };
async function billLines(p, ids) {
  if (!ids.length) return [];
  const rq = p.request(), ph = ids.map((id, i) => { rq.input('s' + i, O.sql.Int, Number(id)); return '@s' + i; });
  return (await rq.query(`SELECT d.SaleID, d.ItemID, i.ItemName, CAST(d.Qty AS FLOAT) AS Qty, CAST(d.Rate AS FLOAT) AS Rate FROM dbo.SaleDetail d LEFT JOIN dbo.Items i ON i.ItemID = d.ItemID
    WHERE d.SaleID IN (${ph.join(',')}) ORDER BY d.SaleID, d.SaleDetailID`)).recordset;
}
async function readAll(p, r, force) {   // true = wapsi ki list taza
  const rq = () => p.request().input('a', O.sql.DateTime, r.a).input('b', O.sql.DateTime, r.b);
  const k = (await rq().query(`SELECT COUNT(*) AS C, MAX(r.SaleReturnID) AS M, SUM(CAST(r.TotalSaleReturn AS FLOAT)) AS T, SUM(r.DocStatusID) AS D,
      CHECKSUM_AGG(CHECKSUM(r.SaleReturnID, r.TotalSaleReturn, r.DocStatusID, r.PartyID, r.SaleID)) AS H, SUM(CAST(s.TotalSale AS FLOAT)) AS ST
    FROM dbo.SaleReturn r LEFT JOIN dbo.Sale s ON s.SaleID = r.SaleID WHERE r.SaleReturnDate >= @a AND r.SaleReturnDate < @b`)).recordset[0] || {};
  const key = [r.day, k.C, k.M, k.T, k.D, k.H, k.ST].join('|');
  if (key === stamp && LR && !force) return;
  if (!Number(k.C)) { LR = []; stamp = key; return; }
  const R = (await rq().query(`SELECT r.*, pt.PartyName AS PtName, s.SaleNo AS LSaleNo, CAST(s.TotalSale AS FLOAT) AS LTotal, s.SaleDate AS LDate, s.SystemNotes AS LSN,
      (SELECT SUM(CAST(d.Qty AS FLOAT) * CAST(d.Rate AS FLOAT)) FROM dbo.SaleDetail d WHERE d.SaleID = s.SaleID) AS LDet
    FROM dbo.SaleReturn r LEFT JOIN dbo.Party pt ON pt.PartyID = r.PartyID LEFT JOIN dbo.Sale s ON s.SaleID = r.SaleID
    WHERE r.SaleReturnDate >= @a AND r.SaleReturnDate < @b`)).recordset;
  const I = (await rq().query(`SELECT d.SaleReturnID, d.ItemID, i.ItemName, CAST(d.Qty AS FLOAT) AS Qty, CAST(d.Rate AS FLOAT) AS Rate
    FROM dbo.SaleReturnDetail d JOIN dbo.SaleReturn r ON r.SaleReturnID = d.SaleReturnID LEFT JOIN dbo.Items i ON i.ItemID = d.ItemID
    WHERE r.SaleReturnDate >= @a AND r.SaleReturnDate < @b`)).recordset;
  if (Date.now() - usersAt > 30 * 60000) { usersAt = Date.now(); try { const u = {}; (await p.request().query('SELECT UserID, FullName FROM dbo.Users')).recordset.forEach(x => { u[Number(x.UserID)] = String(x.FullName || '').trim().slice(0, 20); }); users = u; } catch {} }
  const m = S.m, need = [...new Set(R.filter(x => Number(x.SaleID) && !isFarq(x.PtName) && !(m['r' + x.SaleReturnID] && m['r' + x.SaleReturnID].off)).map(x => Number(x.SaleID)))].slice(-60);
  const B = await billLines(p, need).catch(e => { O.log('rt-wa asal bill ki items: ' + e.message); return []; });
  LR = models(R, I, B, r.day, { names: names(), users }); stamp = key;
}
async function readMinus(p, r) {   // sale bill ke andar minus lines
  const f = MF; if (!f || f.day !== r.day || f.at === mfDone) return;
  const has = new Set((LR || []).map(b => b.sid).filter(Boolean)), ids = f.ids.filter(i => !has.has(Number(i))).slice(-30);
  if (!ids.length) { LS = []; mfDone = f.at; return; }
  const rq = p.request(), ph = ids.map((id, i) => { rq.input('s' + i, O.sql.Int, Number(id)); return '@s' + i; });
  const H = (await rq.query(`SELECT s.*, pt.PartyName AS PtName
    FROM dbo.Sale s LEFT JOIN dbo.Party pt ON pt.PartyID = s.PartyID WHERE s.SaleID IN (${ph.join(',')})`)).recordset.filter(h => !isFarq(h.PtName) && !isWs(h.PtName));
  const B = await billLines(p, H.map(h => h.SaleID)), X = { names: names() };
  LS = H.map(h => minusModel(h, B.filter(x => Number(x.SaleID) === Number(h.SaleID)), X)); mfDone = f.at;
}
async function put(id, x) {
  try { await base().collection('waOut').doc(id).create({ st: 'new', at: Date.now(), to, nm: 'Malik', kind: 'rem', eid: id, ...x }); }
  catch (e) { if (!/already exists|ALREADY_EXISTS/i.test(String(e.message || e)) && e.code !== 6) throw e; }
}
async function send(id, sp, tx) {   // tasveer(ein) bina likhai · na bane = likhai (chup kabhi nahi)
  let im = []; picErr = '';
  try { const r = await WS.picsFor(sp); im = r.im; picErr = im.length ? '' : r.err; } catch (e) { picErr = e.message; }
  const t0 = Date.now(); if (!im.length) return put(id, { txt: tx });
  for (let i = 0; i < im.length; i++) await put(i ? `${id}-s${i + 1}` : id, { im: im[i], txt: '', pt: tx, tl: 1, at: t0 + i });
}
const small = b => ({ ...b, B: [], L: b.L.slice(0, 40) });
async function step() {
  const now = Date.now(), r = range(), m = S.m, p = await O.getPool();
  if (S.day !== r.day) { S.day = r.day; stamp = ''; LR = null; LS = []; }
  await readAll(p, r, Object.values(m).some(e => e.d === r.day && !e.h && !e.off) && now - (S.rf || 0) > 10000 && (S.rf = now));   // intezar wali par 10 s mein ek dafa zabardasti taza (items baad mein likhi hon)
  await readMinus(p, r).catch(e => O.log('rt-wa minus lines: ' + e.message));
  const has = new Set((LR || []).map(b => b.sid).filter(Boolean)), list = [...(LR || []), ...LS.filter(b => !has.has(b.sid))], okS = !!MF && MF.day === r.day && mfDone === MF.at;
  if (S.fresh) { if (!MF && now - S.since < 120000) return; for (const b of list) m[b.key] = { d: r.day, off: 1, seen: now, at: now }; delete S.fresh; save(); O.log(`↩ rt-wa v${VER}: pehli dafa — aaj ki ${list.length} purani wapsi chhori; ab se har naya minus bill malik ke WhatsApp par`); await status({ day: r.day, n: 0, up: now }); return; }
  const jobs = plan(m, r.day, list, now, on, !!LR, okS);
  if (!jobs.length) { if (now - (S.pr || 0) > 3600000) { prune(m, now); S.pr = now; } if (now - (S.sv || 0) > 30000) { S.sv = now; save(); } return; }
  if (!to) { await err('Malik ka WhatsApp number nahi mila (WhatsApp setting ① upar wala) — wapsi ki tasveer ruki hai'); return; }
  let n = 0, no = '';
  try { for (const { b, kind } of jobs.slice(0, 4)) {
    const e = m[b.key]; if (!e) continue; busyAt = Date.now();
    const id = `rp-rt-${b.mn ? 's' : ''}${b.id}` + (kind === 'new' ? '' : kind === 'edit' ? '-e' + ((e.e || 0) + 1) : kind === 'cx' ? '-x' : '-g');
    await send(id, spec(kind, b, e, now), txt(kind, b, e));
    if (kind === 'cx') e.x = 1; else if (kind === 'gone') e.g = 1;
    else { if (kind === 'edit') e.e = (e.e || 0) + 1; else e.at = now; Object.assign(e, { h: hashOf(b), t: b.t, k: b.k, L: b.L, no: b.no, b: small(b) }); }
    n++; no = b.mn ? 'bill ' + b.sno : b.no;
  } } finally { save(); }
  if (n) {
    const c = Object.values(m).filter(e => e.d === r.day && e.h).length; lastErr = '';
    O.log(`↩ Minus bill → WhatsApp: ${n} tasveer (#${no}) · aaj ${c}${picErr ? ' · tasveer nahi bani: ' + picErr : ''}`);
    await status({ day: r.day, n: c, at: Date.now(), no, err: picErr ? 'Tasveer: ' + String(picErr).slice(0, 160) : '', errAt: picErr ? Date.now() : 0 });
  }
}
async function tick() {
  if (!started || !S || !cfgSeen || !toSeen) return;
  if (busy) { if (Date.now() - busyAt > 120000) { O.log('↩ rt-wa: 2 min se atka — chhor kar dobara'); busy = false; } else return; }
  busy = true; busyAt = Date.now();
  try { await step(); } catch (e) { if (Date.now() - errLog > 60000) { errLog = Date.now(); O.log('↩ rt-wa masla: ' + e.message); await err('POS / internet: ' + String(e.message).slice(0, 160)); } }
  finally { busy = false; }
}
function feed(day, ids) { const k = day + '|' + ids.join(','); if (MF && MF.k === k && Date.now() - MF.at < 60000) return; MF = { day, ids: [...ids], k, at: Date.now() }; }
function start(opts) {
  if (started) return; O = opts; started = true; load();
  BA().doc('reportConfig').onSnapshot(s => { on = !(s.exists && (s.data() || {}).waRt === false); cfgSeen = true; }, e => { O.log('rt-wa setting: ' + e.message); cfgSeen = true; });
  BA().doc('waParchi').onSnapshot(s => { const d = s.exists ? s.data() || {} : {}, pf = Array.isArray(d.prFrom) ? d.prFrom : []; to = String(pf[0] || '').trim(); toSeen = true; }, e => { O.log('rt-wa number: ' + e.message); toSeen = true; });
  setInterval(typeof O.guard === 'function' ? O.guard(tick, 5 * 60000, 'wapsi WhatsApp') : tick, EVERY);
  O.log(`↩ rt-wa v${VER}: har minus (wapsi) bill → malik ka WhatsApp (setting reportConfig.waRt)`);
}
module.exports = { start, feed, _t: { models, minusModel, spec, txt, plan, hashOf, VER, tick: () => tick(), init: (o, s, x = {}) => { O = o; S = s; on = x.on !== false; to = x.to || ''; started = cfgSeen = toSeen = true; stamp = ''; LR = null; LS = []; MF = null; mfDone = 0; } } };
