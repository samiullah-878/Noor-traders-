// =========================================================
//  ret-ledger.js  v1.0 (2026-12-07) — ↩ SALE RETURN LEDGER (malik: "sale return ka ledger — kis system se sale return dala gaya, with time,
//    amount · jaise stock ka ledger bana hai same waise")
//
//  SIRF PARHTI hai (POS mein kuch nahi likhti). Module — rate-change.js ke andar chalta hai (stock-ledger jaisa, alag service nahi).
//  App ka hukum: retLedReq/<id> { st 'new', at, by, f, t ('YYYY-MM-DD'), wa (1 = PDF malik ke WhatsApp par), nm }
//  Jawab usi doc mein: { st 'ok', j (JSON text), doneAt }  ya  { st 'err', err }   ·   wa: ws 'q' -> 'sent' / 'err' + we
//  Data: dbo.SaleReturn (+ Party, Sale ka bill no, Users.FullName) + dbo.SaleReturnDetail (items).
//    Kis PC se = SystemNotes ki POS likhai '… By:<login> On:<waqt> at PC:<host>' (post-pc.js wala ACT_RE) -> host -> naam (pc-names, NT-PRINT).
//    POS wapsi par 'at PC:' na likhe to PC khali — app saaf batati hai (D.smp = SystemNotes ka namoona, D.cols = SaleReturn ke khane).
//    Waqt = CreatedOn (entry kab bani) warna SaleReturnDate · din = SaleReturnDate (ledger usi se).
//  Cash / udhaar: pos-sales-dekho jaisa qaida — IsCreditRturn + party wholesale NAHI = udhaar (galle se minus nahi), baqi cash.
//  Stock fraq party (post-farq ke apne bill) list se BAHAR — sirf ginti (fq). Cancel (DocStatusID 3) list mein kata hua, jor mein nahi.
//  WhatsApp: PDF (pdf-lines) dukan ke Business number se SIRF malik ke number par (blueAccess/waParchi.prFrom[0]) — waOut 'rp-rl-<id>'.
//  Khareed rate / nafa KABHI nahi. AI nahi.
// =========================================================
const VER = '1.0', MAXR = 2500, MAXD = 93, MAXIT = 8, WA_HOUR = 30;
const p2 = n => String(n).padStart(2, '0'), r2 = n => Math.round((Number(n) || 0) * 100) / 100, r3 = n => Math.round((Number(n) || 0) * 1000) / 1000;
const dayOk = s => /^\d{4}-\d{2}-\d{2}$/.test(String(s || ''));
const dOf = s => { const [y, m, d] = String(s).split('-').map(Number); return new Date(y, m - 1, d); };
const dk = d => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
const dmy = s => String(s).split('-').reverse().join('-');
const num = n => { n = r3(n); return Math.abs(n - Math.round(n)) < 0.0005 ? String(Math.round(n)) : String(n); };
const rs = n => Math.round(Number(n) || 0).toLocaleString('en-US');
const normPh = x => { let d = String(x || '').replace(/\D/g, ''); if (/^92\d{10}$/.test(d)) d = '0' + d.slice(2); return /^03\d{9}$/.test(d) ? d : ''; };
const isFarqName = n => /stock\s*['"]?\s*f[ae]?r?a?q/i.test(String(n || ''));   // pos-sales-dekho jaisa
const isWsName = n => /whole\s*sale/i.test(String(n || ''));
const msOf = v => { if (v instanceof Date) return v.getTime(); const t = Date.parse(v); return Number.isFinite(t) ? t : 0; };
const yes = v => v === true || Number(v) === 1;

// POS ki likhai: "Created & Printed By:waqar On:12/07/2026 4:10:05 PM at PC:DESKTOP-X" (post-pc.js ACT_RE — ek line mein kai bhi)
const ACT_RE = /([^\r\n]*?)(?:\bBy\s*:\s*([^\r\n]*?)\s+)?On\s*:\s*([^\r\n]*?)\s+at\s*PC\s*:\s*([A-Za-z0-9_.-]+)/gi;
function acts(sn) {
  const out = [];
  for (const m of String(sn || '').matchAll(ACT_RE)) out.push({ a: String(m[1] || '').replace(/[\s:,;|-]+$/, '').trim().slice(0, 40), by: String(m[2] || '').trim().slice(0, 30), on: String(m[3] || '').trim().slice(0, 30), host: String(m[4] || '').toUpperCase() });
  return out;
}
const bare = h => String(h || '').trim().toUpperCase().replace(/^DESKTOP-/, '');
function pcName(host, names) {   // host -> NT-PRINT wala naam (pc-names), warna host bina DESKTOP-
  const h = String(host || '').toUpperCase(); if (!h) return '';
  const m = names || {}; return String(m[h] || m['DESKTOP-' + bare(h)] || m[bare(h)] || bare(h)).slice(0, 30);
}
async function branchMap(pool) {   // stock-ledger jaisa
  const t = await pool.request().query(`SELECT TOP 1 c.TABLE_NAME AS T, n.COLUMN_NAME AS N FROM INFORMATION_SCHEMA.COLUMNS c
    JOIN INFORMATION_SCHEMA.COLUMNS n ON n.TABLE_NAME = c.TABLE_NAME WHERE c.COLUMN_NAME = 'BranchID' AND c.TABLE_NAME LIKE '%Branch%' AND n.COLUMN_NAME LIKE '%Name%' ORDER BY LEN(c.TABLE_NAME)`);
  if (!t.recordset.length) return {};
  const { T, N } = t.recordset[0];
  const r = await pool.request().query(`SELECT BranchID, [${N}] AS BranchName FROM dbo.[${T}]`);
  const m = {}; r.recordset.forEach(x => { m[Number(x.BranchID)] = String(x.BranchName || '').trim(); }); return m;
}

// rows (dbo.SaleReturn + PtName / LSaleNo) + items Map(id -> [{ItemName, Qty, Rate}]) -> ledger (pure — test hota hai)
function shape(rows, itMap, X = {}) {
  const users = X.users || {}, names = X.names || {}, bm = X.bm || {};
  const out = [], pcs = {}, tot = { n: 0, rs: 0, c: 0, cRs: 0, u: 0, uRs: 0, x: 0, xRs: 0, fq: 0, fqRs: 0, np: 0 };
  let smp = '';
  for (const r of rows || []) {
    const t = Number(r.TotalSaleReturn) || 0, party = String(r.PtName ?? r.PartyName ?? '').trim();
    if (isFarqName(party)) { tot.fq++; tot.fqRs += t; continue; }
    const id = Number(r.SaleReturnID) || 0, x = Number(r.DocStatusID) === 3 ? 1 : 0;
    const cr = yes(r.IsCreditRturn) && !isWsName(party), sn = String(r.SystemNotes ?? r.SN ?? '');
    const A = acts(sn), A0 = A[0] || null;
    if (!A.length && !smp && sn.trim()) smp = sn.replace(/\s+/g, ' ').trim().slice(-160);
    const cb = Number(r.CreatedBy) || 0, ub = Number(r.UpdatedBy) || 0;
    const login = (A0 && A0.by) || users[cb] || (cb ? 'user ' + cb : '');
    const pc = A0 ? pcName(A0.host, names) : '';
    const atC = msOf(r.CreatedOn), atD = msOf(r.SaleReturnDate), at = atC || atD;
    const day = atD ? dk(new Date(atD)) : (at ? dk(new Date(at)) : '');
    const its = (itMap && itMap.get(id)) || [];
    const row = {
      id: String(id), no: String(r.SaleReturnNo || id).trim().slice(0, 20), at, d: day, p: party.slice(0, 40), t: r2(t), k: cr ? 'u' : 'c', x,
      b: String(bm[Number(r.BranchID)] || '').slice(0, 24), sno: Number(r.SaleID) ? String(r.LSaleNo || '').trim().slice(0, 20) : '',
      pc, h: A0 ? bare(A0.host) : '', u: String(login).slice(0, 30),
      a: A.slice(0, 5).map(z => [z.a, z.by, pcName(z.host, names), z.on]),
      ds: String(r.Description || r.Remarks || '').replace(/\s+/g, ' ').trim().slice(0, 60),
      it: its.slice(0, MAXIT).map(i => [String(i.ItemName || '?').trim().slice(0, 30), r3(Math.abs(Number(i.Qty) || 0)), r2(Number(i.Rate) || 0)]), itn: its.length,
    };
    const upAt = msOf(r.UpdatedOn); if (upAt && upAt - at > 60000) row.up = [users[ub] || (ub ? 'user ' + ub : ''), upAt];
    if (x) { tot.x++; tot.xRs += t; }
    else {
      tot.n++; tot.rs += t; if (cr) { tot.u++; tot.uRs += t; } else { tot.c++; tot.cRs += t; }
      const key = pc || '—'; const o = pcs[key] || (pcs[key] = [0, 0]); o[0]++; o[1] += t; if (pc) tot.np++;
    }
    out.push(row);
  }
  out.sort((a, b) => (a.at - b.at) || (Number(a.id) - Number(b.id)));
  for (const k of Object.keys(tot)) if (/Rs$|^rs$/.test(k)) tot[k] = r2(tot[k]);
  const pcl = Object.entries(pcs).map(([k, v]) => [k, v[0], r2(v[1])]).sort((a, b) => b[2] - a[2]);
  return { rows: out, tot, pcs: pcl, smp };
}

async function build(pool, sql, q, X = {}) {
  const today = dk(new Date());
  let f = dayOk(q.f) ? q.f : today, t = dayOk(q.t) ? q.t : today; if (f > t) [f, t] = [t, f];
  const from = dOf(f), toX = dOf(t); toX.setDate(toX.getDate() + 1);
  if ((toX - from) / 86400000 > MAXD) throw Error(`Zyada se zyada ${MAXD} din (3 mahine) — tareekh kam karein`);
  const R = () => pool.request().input('f', sql.DateTime, from).input('t', sql.DateTime, toX);
  const bm = await branchMap(pool).catch(() => ({}));
  let users = {}; try { (await pool.request().query('SELECT UserID, FullName FROM dbo.Users')).recordset.forEach(u => { users[Number(u.UserID)] = String(u.FullName || '').trim(); }); } catch {}
  const rows = (await R().query(`SELECT TOP ${MAXR + 1} r.*, pt.PartyName AS PtName, s.SaleNo AS LSaleNo
      FROM dbo.SaleReturn r LEFT JOIN dbo.Party pt ON pt.PartyID = r.PartyID LEFT JOIN dbo.Sale s ON s.SaleID = r.SaleID
      WHERE r.SaleReturnDate >= @f AND r.SaleReturnDate < @t ORDER BY r.SaleReturnDate, r.SaleReturnID`)).recordset;
  const cap = rows.length > MAXR; if (cap) rows.length = MAXR;
  const itMap = new Map(); let itErr = '';
  try {
    const its = (await R().query(`SELECT d.SaleReturnID, i.ItemName, CAST(d.Qty AS FLOAT) AS Qty, CAST(d.Rate AS FLOAT) AS Rate
        FROM dbo.SaleReturnDetail d JOIN dbo.SaleReturn r ON r.SaleReturnID = d.SaleReturnID LEFT JOIN dbo.Items i ON i.ItemID = d.ItemID
        WHERE r.SaleReturnDate >= @f AND r.SaleReturnDate < @t`)).recordset;
    for (const x of its) { const k = Number(x.SaleReturnID); if (!itMap.has(k)) itMap.set(k, []); itMap.get(k).push(x); }
  } catch (e) { itErr = String(e.message || e).slice(0, 120); }
  const S = shape(rows, itMap, { users, names: X.names ? X.names() : {}, bm });
  return { v: VER, at: Date.now(), f, t, cap: cap ? 1 : 0, ...S, itErr, cols: rows.length ? Object.keys(rows[0]).filter(k => !/^(PtName|LSaleNo)$/.test(k)).slice(0, 50) : [] };
}

// ---- PDF + likhai (WhatsApp / thermal) ----
const tm = at => { if (!at) return ''; const d = new Date(at); let h = d.getHours(); const a = h >= 12 ? 'pm' : 'am'; h = h % 12 || 12; return `${p2(d.getDate())}-${p2(d.getMonth() + 1)} ${h}:${p2(d.getMinutes())}${a}`; };
function pdfOf(D, PL) {
  const T = D.tot, rows = D.rows.map(r => [tm(r.at), '#' + r.no + (r.x ? ' CANCEL' : ''), r.p || '-', r.pc || '?', r.u || '-', r.sno ? '#' + r.sno : '-', r.k === 'u' ? 'Udhaar' : 'Cash', rs(r.t)]);
  const blocks = [
    { h: `Kul wapsi ${T.n}  -  Rs ${rs(T.rs)}   (Cash ${T.c}: Rs ${rs(T.cRs)}  -  Udhaar ${T.u}: Rs ${rs(T.uRs)})` },
    ...(D.pcs.length ? [{ cols: [{ h: 'Kis PC se', w: 22 }, { h: 'Wapsi', w: 7, r: 1 }, { h: 'Raqam', w: 12, r: 1 }], rows: D.pcs.map(p => [p[0] === '—' ? 'PC naam nahi' : p[0], String(p[1]), rs(p[2])]) }] : []),
    { cols: [{ h: 'Waqt', w: 13 }, { h: 'Return', w: 10 }, { h: 'Party', w: 16 }, { h: 'PC', w: 9 }, { h: 'Login', w: 9 }, { h: 'Bill', w: 9 }, { h: 'Qism', w: 6 }, { h: 'Raqam', w: 9, r: 1 }], rows: [...rows, ['', 'Kul', '', '', '', '', '', rs(T.rs)]], bold: i => i === rows.length || !!(D.rows[i] && D.rows[i].x) },
  ];
  if (T.x) blocks.push({ t: `Cancel ${T.x} (Rs ${rs(T.xRs)}) — jor mein nahi` });
  if (T.fq) blocks.push({ t: `Stock fraq ki ${T.fq} wapsi (Rs ${rs(T.fqRs)}) list se bahar — yeh app ke apne ginti wale bill hain` });
  if (D.cap) blocks.push({ t: `(sirf pehli ${MAXR} wapsi — tareekh kam karein)` });
  return PL.make({ title: 'NOOR TRADERS - SALE RETURN LEDGER', sub: [`Tareekh: ${dmy(D.f)} se ${dmy(D.t)}   -   bani: ${tm(D.at)}`], blocks, foot: ['PC = jis computer se wapsi dali (POS ki likhai se). Udhaar = party ke khate mein, galle se minus nahi.'] });
}
const capTxt = D => [`↩ *Sale return ledger*`, `📅 ${dmy(D.f)} se ${dmy(D.t)}`, `Kul ${D.tot.n} · *Rs ${rs(D.tot.rs)}* (cash ${rs(D.tot.cRs)} · udhaar ${rs(D.tot.uRs)})`, ...D.pcs.slice(0, 6).map(p => `🖥 ${p[0] === '—' ? 'PC naam nahi' : p[0]}: ${p[1]} · Rs ${rs(p[2])}`)].join('\n');
function slipTxt(D) {
  const T = D.tot, L = ['*SALE RETURN LEDGER*', `${dmy(D.f)} se ${dmy(D.t)}`, `Kul ${T.n} · Rs ${rs(T.rs)}`, `Cash ${rs(T.cRs)} · Udhaar ${rs(T.uRs)}`];
  if (D.pcs.length) { L.push('', '*Kis PC se*'); for (const p of D.pcs) L.push(`${(p[0] === '—' ? 'PC naam nahi' : p[0]).slice(0, 20)}: ${p[1]} · Rs ${rs(p[2])}`); }
  L.push('');
  for (const r of D.rows.slice(-150)) L.push(`${tm(r.at)} #${r.no}${r.x ? ' CANCEL' : ''}`, `   ${String(r.p || '-').slice(0, 20)} · ${r.pc || '?'} · ${r.u || '-'}`, `   ${r.k === 'u' ? 'Udhaar' : 'Cash'}  Rs ${rs(r.t)}`);
  return L.join('\n');
}

function start({ db, sql, SQL_CONFIG, log }) {
  const base = db.collection('businesses').doc('noor-traders'), Q = base.collection('retLedReq'), WQ = base.collection('waOut'), BA = base.collection('blueAccess');
  let PL = null; try { PL = require('./pdf-lines.js'); } catch (e) { log('↩ pdf-lines nahi: ' + e.message); }
  let PN = null; try { PN = require('./pc-names.js'); PN.start(base); } catch (e) { log('↩ pc-names nahi: ' + e.message); }
  const busy = new Set(), waAt = [];
  async function one(id, q) {
    if (busy.has(id)) return; busy.add(id);
    let pool;
    try {
      if (Date.now() - (Number(q.at) || 0) > 10 * 60000) { await Q.doc(id).set({ st: 'err', err: 'Hukum purana ho gaya — dobara dabayein', doneAt: Date.now() }, { merge: true }); return; }
      const t0 = Date.now();
      pool = await new sql.ConnectionPool(SQL_CONFIG).connect();
      const D = await build(pool, sql, q, { names: () => (PN ? PN.names() : {}) });
      let j = JSON.stringify(D);
      if (j.length > 850000) { D.rows.forEach(r => { r.it = []; r.a = r.a.slice(0, 1); }); D.cut = 1; j = JSON.stringify(D); }
      if (j.length > 850000) throw Error('Ledger bohat lamba hai — tareekh kam karein');
      const up = { st: 'ok', j, doneAt: Date.now(), err: '' };
      if (Number(q.wa) === 1) {
        const now = Date.now(); while (waAt.length && now - waAt[0] > 3600000) waAt.shift();
        let to = ''; try { const w = (await BA.doc('waParchi').get()).data() || {}; to = Array.isArray(w.prFrom) && w.prFrom.length ? normPh(w.prFrom[0]) : ''; } catch {}
        if (!to) { up.ws = 'err'; up.we = 'Malik ka number set nahi (WhatsApp Parchi setting)'; }
        else if (waAt.length >= WA_HOUR) { up.ws = 'err'; up.we = 'Ek ghante ki hadd — thori der baad'; }
        else if (!PL) { up.ws = 'err'; up.we = 'PC par PDF ka hissa nahi mila'; }
        else {
          const pdf = pdfOf(D, PL), fn = `Sale-return-ledger-${D.f}-${D.t}.pdf`;
          if (pdf.length > 700000) throw Error('PDF bohat bari — tareekh kam karein');
          await WQ.doc('rp-rl-' + id).create({ st: 'new', at: Date.now(), to, nm: 'Malik', kind: 'rem', eid: 'rp-rl-' + id, txt: capTxt(D), pt: slipTxt(D), doc: pdf, fn });
          waAt.push(now); up.ws = 'q'; watchWa(id);
        }
      }
      await Q.doc(id).set(up, { merge: true });
      log(`↩ return ledger ${D.f}..${D.t} · ${D.rows.length} wapsi · PC naam ${D.tot.np}/${D.tot.n} · ${Date.now() - t0} ms${up.ws ? ' · 📲 ' + up.ws : ''}${D.smp ? ' · at PC nahi mila — namoona: ' + D.smp.slice(0, 80) : ''}`);
    } catch (e) {
      log('↩ ❌ ' + (e.message || e));
      await Q.doc(id).set({ st: 'err', err: String(e.message || e).slice(0, 240), doneAt: Date.now() }, { merge: true }).catch(() => {});
    } finally { try { await pool?.close(); } catch {} busy.delete(id); }
  }
  function watchWa(id) {   // waOut ka nateeja hukum ke doc mein (app ⏳ -> ✅ / ✕) — 3 min tak
    let n = 0; const iv = setInterval(async () => {
      if (++n > 36) { clearInterval(iv); return; }
      try { const s = await WQ.doc('rp-rl-' + id).get(), d = s.exists ? s.data() : null, st = d && String(d.st || '');
        if (st && st !== 'new') { clearInterval(iv); await Q.doc(id).set({ ws: st === 'sent' ? 'sent' : 'err', we: st === 'sent' ? '' : String(d.why || d.err || st).slice(0, 120) }, { merge: true }); } } catch {}
    }, 5000);
  }
  const scan = async () => { try { const s = await Q.where('st', '==', 'new').limit(10).get(); s.forEach(d => one(d.id, d.data() || {})); } catch (e) { log('↩ poll: ' + (e.message || e)); } };
  let un = null;
  const listen = () => { try { un && un(); } catch {} try { un = Q.where('st', '==', 'new').onSnapshot(s => s.docChanges().forEach(c => { if (c.type !== 'removed') one(c.doc.id, c.doc.data() || {}); }), e => { log('↩ listener: ' + (e.message || e)); setTimeout(listen, 60000); }); } catch (e) { log('↩ listen: ' + (e.message || e)); } };
  listen(); setInterval(scan, 30000);   // listener chup ho tab bhi (qaida: queue = onSnapshot + poll)
  const clean = async () => { try { const s = await Q.where('at', '<', Date.now() - 36 * 3600000).limit(60).get(); const b = db.batch(); s.forEach(d => b.delete(d.ref)); if (!s.empty) await b.commit(); } catch {} };
  setTimeout(clean, 90000); setInterval(clean, 6 * 3600000);
  log(`↩ ret-ledger v${VER} tayyar (app ka hukum: retLedReq)`);
}
module.exports = { start, VER, _t: { build, shape, acts, pcName, pdfOf, capTxt, slipTxt } };
