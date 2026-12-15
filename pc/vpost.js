// =========================================================
//  vpost.js  v2.1 (2026-12-09) — 📌 VOUCHER POSTING (app v2.457.0, Sale screen ⋮ / Bills ⋮ → "📌 Voucher posting")
//  Malik: "voucher posting ki screen bana do — bill ka number likhein / scan karein to bina pooche bohat speed se post ·
//    koi bill post na ho to us ka number upar likha ho, net aate hi post · 8 hindse se lamba number khud saaf ·
//    rang aaj ke bill jaise (neela un-posted, laal posted) · ek bill do dafa likha jaye to bhi error nahi, kaam chalta rahe".
//  v2.2 (16 Dec): 🔒 udhaar bill ki party limit (app party.ul) se upar = 'hold' (ulHold) — jaanch na ho sake to rok nahi.
//  v2.0 (malik 8 Dec raat, jaanch dekh kar OK: "wholesale wala bill udhaar — wo bhi post ho sake, same jaise counter sale ·
//    es ki speed BHT zyada ho, sara kaam hi es ke sir par hai"):
//    POS ka "Cash Received" (jaanch v1.0 se PAKKA — bill 146751 ka waqt 1:39:29 aur proc ka waqt ek) = SIRF apna procedure
//    usp_Sale_UpdateNotesSPID(@SaleNO, @SPID, @SystemNotes) — Sale.DocStatusID 2 + SystemNotes ke aakhir mein note + SPID.
//    Voucher (SJV/SI) aur StockLedger bill bante waqt hi ban jate hain — posting un ko nahi chhooti (posted bill ka voucher haal bhi 1 hi rehta).
//    Hum WAHI procedure chalate hain (proc-fill ke saath) — apna UPDATE KABHI nahi. Pehle jaanch:
//      · bill mila + DocStatusID 1 (2 = 'pehle se', 3 = cancel)
//      · wohi SaleNo POS mein sirf EK chalu bill par (proc SaleNo se badalta hai — doosri branch ka wohi number = ruko, fx)
//      · SPID: cash bill = '👤 Cash kis ke naam' (blueAccess/vPostSet.sp, malik) warna khud = 3 din ke posted bills ka sab se aam SPID
//        (POS ka cashier); UDHAAR bill (IsCreditSale) ya commission wala (SPCommAmt > 0) = bill ka APNA SPID (salesman na badle)
//      · note: "Cash Received By:Blue Khata (<login>)  On:<M/D/YYYY h:mm:ss AM> at PC:<host>" — post-pc / admin-wa 'Blue Khata' = apna (chup)
//    Baad mein dobara parh kar DocStatusID 2 pakka = 'ok', warna 'err'.
//    RAFTAAR: claim ka transaction / 'wk' likhai HATA (ek hi server; dohra hukum = doosra 'pre' deta) · 4 bill ek saath · snapshot ka data
//      seedha (dobara read nahi) · jawab EK likhai · SPID / SalePerson ki list 30 min yaad.
//    Shuru par purane (v1) 'hold' (aaj + kal) khud dobara 'new'.
//
//  v2.1 (malik 9 Dec: "15-20 second lagte hain — milliseconds mein hona chahie" · plan OK): RAFTAAR + WAQT KA HISAAB
//    · ⏱ har jawab mein waqt (ms): via (l listener / p poll) · rx (server: likha → PC ko mila) · rxl (PC ghari − server likhai) · qw (qataar)
//      · gp (SQL pool) · fms (bill dhoondna) · dms (dohra jaanch, sirf jab alag sawal) · pms (POS procedure) · vms (jaanch) · ms (PC ka kul kaam)
//      → app '⏱ 18.2 s = bheja 0.4 · PC tak 15 · POS 1.2 · wapas 1.6' — pehli scan se pata chale der kahan hai (andaza nahi).
//    · ⚙️ PC ne pakra: kaam shuru hote hi { pk: <hukum ka at> } (intezar nahi — SQL ke saath saath) → app chip '⚙️ PC ne pakra'.
//    · SQL rabta garam: har 20 s 'SELECT 1' (pool 30 s khali = rabta band, agla bill naya rabta kholta).
//    · Kam sawal: app SaleID bheje to bill + dohra jaanch EK sawal (DN = wohi SaleNo ke chalu bill); SalePerson / aam SPID ki list
//      bill ke raaste se BAHAR (pehli dafa ke ilawa) — har 30 min peeche se.
//    · Listener chup = poll ne 6 s se purana 'new' pakra → listener dobara jorta hai (2 min mein ek dafa) + log.
//    · seen = id + hukum ka at (dobara bheja = foran, apni pk likhai / poll dohra = chhoro).
//
//  Module — transfer-sync.js ke andar chalta hai (POS posting wali service; purchase / voucher post bhi wahi karti hai).
//  App ka hukum: vPost/<vp + YYYYMMDD + 'x' + bill no> { st 'new', at, by, d 'YYYY-MM-DD', no (hindse, shuru ke 0 ke baghair), sid (app ne pehchana SaleID ya 0), nm }
//    dobara (ghalti / ruka): app sirf { st 'new', at, re } — wahi doc.
//  Jawab usi doc mein: { st, why, sid, sn (POS SaleNo), t (raqam), cr (udhaar 1), pre (pehle se posted 1), fx (dobara mat koshish 1), doneAt, ms, pv (VER), sp }
//    st: 'ok' (post) · 'hold' (ruka — wajah why) · 'nf' (bill nahi mila) · 'err' (ghalti)   ('wk' sirf purane v1 docs mein)
//  JAANCH (SIRF parhna) — v1.0 wali, 🩺 se dobara: blueAccess/vPostJaanch {v, at, sum, txt, done} + C:\khata-sync\vpost-jaanch.txt.
//  Haal: blueAccess/vPostPc { v, on, at, why, sp [[SPID, naam]] (sirf naam — SPPassword KABHI nahi), spu, spn, spa (1 = khud chuna) }.
//  Password jaisi likhai jaanch mein kabhi nahi (mask). AI nahi.
// =========================================================
const fs = require('fs');
const path = require('path');
const os = require('os');
const VER = '2.2';
const POST_ON = true;   // v2.0: malik ka OK (8 Dec raat) — POS ka apna 'Cash Received' procedure
const PAR = 4;           // ek saath kitne bill (SQL pool chhota kaam — POS ko bojh nahi)
const MAXTXT = 450000, DEF_CAP = 7000;
const p2 = n => String(n).padStart(2, '0');
const r2 = n => Math.round((Number(n) || 0) * 100) / 100;
const tms = t => (t && typeof t.toMillis === 'function') ? t.toMillis() : 0;   // Firestore Timestamp → ms
const strip = s => String(s || '').replace(/\D/g, '').replace(/^0+(?=\d)/, '');
const dk = d => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
const mask = t => String(t || '').replace(/(pass\w*|pwd)(\s*[=:]\s*)('[^']*'|"[^"]*"|[^\s,;)]+)/gi, '$1$2***');
const cap = (t, k) => { t = mask(t); return t.length > k ? t.slice(0, k) + `\n… (${t.length - k} harf aur — kaate)` : t; };

// bill dhoondo: (1) POS SaleNo bilkul yahi (shuru ke 0 chhor kar) (2) SaleID yahi (5+ hindse, 3 din) (3) aaj ke bills mein sirf EK ka aakhir yahi
async function findBill(p, sql, no, sid) {
  const dg = String(no || '').replace(/\D/g, ''), n = strip(dg); if (!n) return { why: 'Ghalat number' };   // dg = jaise likha (aakhir milane ke liye shuru ke 0 bhi), n = 0 ke baghair
  if (Number(sid) > 0) {
    // v2.1: EK sawal — bill + DN (wohi SaleNo ke chalu bill ki ginti; post() ka alag dohra sawal nahi)
    const r = (await p.request().input('i', sql.Int, Number(sid)).query(`SELECT TOP 1 s.SaleID, s.SaleNo, s.DocStatusID, s.TotalSale, s.IsCreditSale, s.SaleDate, s.SPID, s.SPCommAmt, RIGHT(ISNULL(s.SystemNotes, SPACE(0)), 2) AS NT,
      (SELECT COUNT(*) FROM dbo.Sale s2 WHERE s2.SaleNo = s.SaleNo AND s2.DocStatusID <> 3) AS DN FROM dbo.Sale s WHERE s.SaleID = @i`)).recordset[0];
    if (r && strip(r.SaleNo) === n) return { r };
  }
  const rows = (await p.request().input('n', sql.VarChar(20), dg).query(
    `SELECT TOP 40 SaleID, SaleNo, DocStatusID, TotalSale, IsCreditSale, SaleDate, SPID, SPCommAmt, RIGHT(ISNULL(SystemNotes, SPACE(0)), 2) AS NT FROM dbo.Sale
     WHERE SaleDate >= DATEADD(day, -3, CAST(GETDATE() AS date)) AND LTRIM(RTRIM(SaleNo)) LIKE '%' + @n ORDER BY SaleID DESC`)).recordset;
  const ex = rows.filter(r => strip(r.SaleNo) === n);
  if (ex.length) return { r: ex[0] };
  if (n.length >= 5 && /^\d+$/.test(n) && Number(n) < 2147483647) {
    const r = (await p.request().input('i', sql.Int, Number(n)).query(
      `SELECT TOP 1 SaleID, SaleNo, DocStatusID, TotalSale, IsCreditSale, SaleDate, SPID, SPCommAmt, RIGHT(ISNULL(SystemNotes, SPACE(0)), 2) AS NT FROM dbo.Sale WHERE SaleID = @i AND SaleDate >= DATEADD(day, -3, CAST(GETDATE() AS date))`)).recordset[0];
    if (r) return { r };
  }
  const d0 = new Date(); d0.setHours(0, 0, 0, 0);
  const today = rows.filter(r => r.SaleDate && new Date(r.SaleDate) >= d0);
  if (today.length === 1) return { r: today[0] };
  if (today.length > 1) return { why: `Kai bill ka aakhir ${dg} hai (${today.slice(0, 4).map(r => '#' + strip(r.SaleNo)).join(', ')}) — poora number likhein / scan karein`, fx: 1 };
  return { why: `POS mein bill #${n} nahi mila (aaj + pichhle 3 din)` };
}

// ---------- JAANCH (SIRF parhna) ----------
async function jaanch(p, sql) {
  const out = [], sum = [], T = (h) => out.push('', '==== ' + h + ' ====');
  const q = async (s, f) => { try { const r = p.request(); if (f) f(r); return (await r.query(s)).recordset || []; } catch (e) { out.push('  ✕ ' + String(e.message || e).slice(0, 200)); return null; } };
  out.push(`vpost jaanch v${VER} · ${new Date().toLocaleString('en-PK')} · SIRF parhna (POS mein kuch nahi likha)`);
  const dbn = await q('SELECT DB_NAME() AS d, @@VERSION AS v'); if (dbn && dbn[0]) out.push('DB: ' + dbn[0].d + ' · ' + String(dbn[0].v || '').split('\n')[0].slice(0, 120));

  T('1. dbo.Sale ke khane');
  const sc = await q("SELECT COLUMN_NAME AS c, DATA_TYPE AS t FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = 'Sale' ORDER BY ORDINAL_POSITION");
  if (sc) out.push('  ' + sc.map(x => x.c + ':' + x.t).join(' · '));

  T('2. Triggers (Sale / SaleDetail / Voucher / VoucherDetail / StockLedger / ItemBranchRate)');
  const tg = await q(`SELECT t.name AS n, OBJECT_NAME(t.parent_id) AS tb, t.is_disabled AS dis, OBJECT_DEFINITION(t.object_id) AS def FROM sys.triggers t
    WHERE OBJECT_NAME(t.parent_id) IN ('Sale','SaleDetail','Voucher','VoucherDetail','StockLedger','ItemBranchRate')`);
  if (tg) { if (!tg.length) out.push('  (koi trigger nahi)'); for (const t of tg) out.push(`  -- ${t.n} ON ${t.tb}${t.dis ? ' (BAND)' : ''}\n${cap(t.def, DEF_CAP)}`); sum.push(`Triggers: ${tg.length ? tg.map(t => t.n + '@' + t.tb).join(', ') : 'koi nahi'}`); }

  T('3. Naam mein "Sale" wale procedures (+ params)');
  const sp = await q(`SELECT p.name AS n, STUFF((SELECT ', ' + pa.name + ' ' + TYPE_NAME(pa.user_type_id) FROM sys.parameters pa WHERE pa.object_id = p.object_id ORDER BY pa.parameter_id FOR XML PATH('')), 1, 2, '') AS ps
    FROM sys.procedures p WHERE p.name LIKE '%Sale%' ORDER BY p.name`);
  if (sp) for (const x of sp) out.push(`  ${x.n} (${String(x.ps || '').slice(0, 900)})`);

  T('4. Jin procedures mein Sale + DocStatusID dono hain');
  const sm = await q(`SELECT OBJECT_NAME(m.object_id) AS n, LEN(m.definition) AS l FROM sys.sql_modules m
    WHERE m.definition LIKE '%Sale%' AND m.definition LIKE '%DocStatusID%' ORDER BY OBJECT_NAME(m.object_id)`);
  if (sm) out.push('  ' + sm.map(x => `${x.n} (${x.l})`).join(' · '));

  // definitions: post / status / cash / receive wale + InsertUpdate + Voucher_Post
  const want = new Set(['usp_Sale_InsertUpdate', 'usp_Voucher_Post']);
  const rx = /post|status|receiv|cash|close|approv|final|complet|counter|shift/i;
  for (const x of (sp || [])) if (rx.test(x.n)) want.add(x.n);
  for (const x of (sm || [])) if (x.n && rx.test(x.n)) want.add(x.n);
  sum.push('Post / status / cash wale procedures: ' + ([...want].filter(n => !/^usp_Sale_InsertUpdate$|^usp_Voucher_Post$/.test(n)).join(', ') || 'koi nahi'));
  T('5. Procedures ki likhai (har ek ' + DEF_CAP + ' harf tak)');
  for (const n of [...want].slice(0, 18)) {
    const d = await q('SELECT OBJECT_DEFINITION(OBJECT_ID(@n)) AS d', r => r.input('n', sql.VarChar(200), 'dbo.' + n));
    out.push(`  -------- ${n} --------\n${d && d[0] && d[0].d ? cap(d[0].d, n === 'usp_Sale_InsertUpdate' ? 14000 : DEF_CAP) : '(likhai nahi mili)'}`);
  }

  T('6. Haal hi mein chale procedures (POS khud kya chalata hai — aakhri 80)');
  const ps = await q(`SELECT TOP 80 OBJECT_NAME(ps.object_id, ps.database_id) AS n, ps.last_execution_time AS lt, ps.execution_count AS c
    FROM sys.dm_exec_procedure_stats ps WHERE ps.database_id = DB_ID() ORDER BY ps.last_execution_time DESC`);
  if (ps) { for (const x of ps) out.push(`  ${x.lt ? new Date(x.lt).toLocaleTimeString('en-PK') : '?'} · ${x.n} · ${x.c}x`);
    const rec = ps.filter(x => x.lt && Date.now() - new Date(x.lt).getTime() < 15 * 60000 && /sale|voucher|post|cash|receiv|stock/i.test(String(x.n || ''))).map(x => x.n);
    sum.push('Aakhri 15 min mein chale (sale / voucher / stock): ' + (rec.slice(0, 25).join(', ') || 'koi nahi')); }

  T('7. Haal hi ki SQL likhai jis mein Sale + (DocStatusID / CashReceived / Post) — aakhri 40');
  const qs = await q(`SELECT TOP 40 qs.last_execution_time AS lt, qs.execution_count AS c, SUBSTRING(st.text, 1, 1800) AS tx
    FROM sys.dm_exec_query_stats qs CROSS APPLY sys.dm_exec_sql_text(qs.sql_handle) st
    WHERE st.dbid = DB_ID() AND st.text LIKE '%Sale%' AND (st.text LIKE '%DocStatusID%' OR st.text LIKE '%CashReceived%' OR st.text LIKE '%Post%')
      AND st.text NOT LIKE '%vpost jaanch%' AND st.text NOT LIKE '%dm_exec%'
    ORDER BY qs.last_execution_time DESC`);
  if (qs) for (const x of qs) out.push(`  -- ${x.lt ? new Date(x.lt).toLocaleTimeString('en-PK') : '?'} · ${x.c}x\n${cap(x.tx, 1800)}`);

  T('8. Namoona: aaj ke 3 POSTED aur 3 UN-POSTED bill — kya kya bana');
  const slc = await q("SELECT COLUMN_NAME AS c, DATA_TYPE AS t FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = 'StockLedger' ORDER BY ORDINAL_POSITION");
  if (slc) out.push('  StockLedger khane: ' + slc.map(x => x.c).join(' · '));
  const intT = new Set(['int', 'bigint', 'numeric', 'decimal', 'varchar', 'nvarchar']);
  const refCols = (slc || []).filter(x => intT.has(String(x.t).toLowerCase()) && /doc|ref|no|trans|sale|inv|bill/i.test(x.c) && !/^(ItemID|BranchID|ItemNo)$/i.test(x.c)).map(x => x.c).slice(0, 8);
  const dateCol = (slc || []).find(x => /LedgerDate/i.test(x.c)) ? 'LedgerDate' : ((slc || []).find(x => /date/i.test(x.c)) || {}).c;
  const vTypes = { p: new Map(), u: new Map() }, slN = { p: 0, u: 0 };
  for (const [lab, st] of [['POSTED', 2], ['UN-POSTED', 1]]) {
    const bs = await q(`SELECT TOP 3 * FROM dbo.Sale WHERE DocStatusID = ${st} AND SaleDate >= DATEADD(day, -2, CAST(GETDATE() AS date)) ORDER BY SaleID DESC`);
    for (const b of (bs || [])) {
      const short = Object.entries(b).filter(([k, v]) => v != null && !/SystemNotes/i.test(k) && String(v).length < 60).map(([k, v]) => `${k}=${v instanceof Date ? v.toLocaleString('en-PK') : v}`).join(' · ');
      out.push(`  ---- ${lab} bill #${strip(b.SaleNo)} (SaleID ${b.SaleID})\n  ${short}\n  SystemNotes (aakhir): ${cap(String(b.SystemNotes || '').slice(-500), 600).replace(/\r?\n/g, ' ⏎ ')}`);
      const vs = await q(`SELECT v.VoucherID, v.VoucherCode, v.VoucherType, v.DocumentType, v.VoucherStatusID, v.VoucherDate,
        (SELECT COUNT(*) FROM dbo.VoucherDetail d WHERE d.VoucherID = v.VoucherID) AS dn, (SELECT SUM(ISNULL(d.Debit,0)) FROM dbo.VoucherDetail d WHERE d.VoucherID = v.VoucherID) AS dr
        FROM dbo.Voucher v WHERE v.DocumentNo = @i AND v.VoucherDate >= DATEADD(day, -3, CAST(GETDATE() AS date))`, r => r.input('i', sql.Int, Number(b.SaleID)));
      if (vs) { out.push('  Voucher (DocumentNo = SaleID): ' + (vs.length ? vs.map(v => `${String(v.VoucherCode || '').trim()} type ${v.VoucherType}/${v.DocumentType} haal ${v.VoucherStatusID} · ${v.dn} line · Dr ${r2(v.dr)}`).join(' | ') : 'koi nahi'));
        for (const v of vs) { const k = `${v.VoucherType}/${v.DocumentType}`, m = st === 2 ? vTypes.p : vTypes.u; m.set(k, (m.get(k) || 0) + 1); } }
      if (refCols.length) {
        const parts = [];
        for (const c of refCols) {
          const r = await q(`SELECT COUNT(*) AS n FROM dbo.StockLedger WHERE CAST([${c}] AS varchar(40)) IN (@a, @b)${dateCol ? ` AND [${dateCol}] >= DATEADD(day, -3, CAST(GETDATE() AS date))` : ''}`,
            rq => rq.input('a', sql.VarChar(40), String(b.SaleID)).input('b', sql.VarChar(40), String(b.SaleNo || '').trim()));
          if (r && r[0]) { parts.push(`${c}: ${r[0].n}`); if (Number(r[0].n) > 0) slN[st === 2 ? 'p' : 'u'] += Number(r[0].n); }
        }
        out.push('  StockLedger rows (SaleID / SaleNo se): ' + parts.join(' · '));
      }
    }
  }
  sum.push(`Posted bill ke saath voucher: ${[...vTypes.p].map(([k, n]) => k + ' ×' + n).join(', ') || 'koi nahi'} · un-posted ke saath: ${[...vTypes.u].map(([k, n]) => k + ' ×' + n).join(', ') || 'koi nahi'}`);
  sum.push(`StockLedger rows — posted bills: ${slN.p} · un-posted bills: ${slN.u}`);

  T('9. Voucher ki qismein (30 din)');
  const vt = await q('SELECT VoucherType AS a, DocumentType AS b, COUNT(*) AS n FROM dbo.Voucher WHERE VoucherDate >= DATEADD(day, -30, GETDATE()) GROUP BY VoucherType, DocumentType ORDER BY COUNT(*) DESC');
  if (vt) out.push('  ' + vt.map(x => `${x.a}/${x.b} ×${x.n}`).join(' · '));

  T('10. Tables jin ke naam mein Post / Receiv / Cash / Counter / Shift / Till');
  const tb = await q(`SELECT name AS n FROM sys.tables WHERE name LIKE '%Post%' OR name LIKE '%Receiv%' OR name LIKE '%Cash%' OR name LIKE '%Counter%' OR name LIKE '%Shift%' OR name LIKE '%Till%' ORDER BY name`);
  if (tb) out.push('  ' + (tb.map(x => x.n).join(' · ') || '(koi nahi)'));

  let txt = out.join('\n');
  if (txt.length > MAXTXT) txt = txt.slice(0, MAXTXT) + '\n… (kaata)';
  return { sum: sum.join('\n'), txt };
}

// POS ke notes jaisa waqt: 12/8/2026 1:39:29 PM
const posTime = d => { let h = d.getHours(); const ap = h < 12 ? 'AM' : 'PM'; h = h % 12 || 12; return `${d.getMonth() + 1}/${d.getDate()}/${d.getFullYear()} ${h}:${p2(d.getMinutes())}:${p2(d.getSeconds())} ${ap}`; };
const cleanWho = v => String(v || '').replace(/[^A-Za-z0-9 ._-]/g, '').replace(/\s+/g, ' ').trim().slice(0, 24) || 'scan';
const noteOf = (who, host, d) => `Cash Received By:Blue Khata (${cleanWho(who)})  On:${posTime(d || new Date())} at PC:${String(host || 'SERVER').replace(/[^A-Za-z0-9_.-]/g, '').slice(0, 40) || 'SERVER'} \r\n`;
// SPID ka faisla (pure): udhaar / commission wala bill = apna SPID · warna malik ka chuna (list mein ho) · warna khud wala · warna bill ka apna
function spFor(r, cfg, auto, list) {
  const own = Number(r.SPID) || 0;
  if (r.IsCreditSale || Number(r.SPCommAmt) > 0) return own;
  const ok = x => x > 0 && (!list || !list.length || list.some(y => Number(y[0]) === x));
  if (ok(Number(cfg) || 0)) return Number(cfg);
  if (ok(Number(auto) || 0)) return Number(auto);
  return own;
}

module.exports = function make({ biz, getPool, sql, log, DIR }) {
  const col = biz.collection('vPost'), jRef = biz.collection('blueAccess').doc('vPostJaanch'), pcRef = biz.collection('blueAccess').doc('vPostPc'), setRef = biz.collection('blueAccess').doc('vPostSet');
  const STF = path.join(DIR, 'vpost-state.json'), JF = path.join(DIR, 'vpost-jaanch.txt'), HOST = (() => { try { return os.hostname().toUpperCase(); } catch { return 'SERVER'; } })();
  const rd = () => { try { return JSON.parse(fs.readFileSync(STF, 'utf8')) || {}; } catch { return {}; } };
  const wr = o => { try { fs.writeFileSync(STF, JSON.stringify(o)); } catch {} };
  const seen = new Map(), busy = new Set(), waitQ = []; let run = 0, jBusy = false, jDone = 0;
  const SP = { list: [], auto: 0, autoN: 0, cfg: 0, at: 0 };
  const spName = id => { const x = SP.list.find(y => Number(y[0]) === Number(id)); return x ? x[1] : (id ? 'SPID ' + id : ''); };
  const spUse = () => spFor({ SPID: 0 }, SP.cfg, SP.auto, SP.list);
  const beat = why => { const u = spUse(); return pcRef.set({ v: VER, on: POST_ON ? 1 : 0, at: Date.now(), why: why || '', sp: SP.list.slice(0, 40).map(x => JSON.stringify(x)), spu: u, spn: spName(u), spa: SP.cfg && u === SP.cfg ? 0 : 1 }, { merge: true }).catch(() => {}); };

  function spLoad(p, force) {   // v2.1: promise (chalta ho to wohi) — bill ka raasta sirf PEHLI dafa ruke, baad mein peeche se har 30 min
    if (!force && SP.at && Date.now() - SP.at < 30 * 60000) return SP.p || Promise.resolve();
    SP.at = Date.now();
    SP.p = spLoad0(p).finally(() => { SP.done = 1; });
    return SP.p;
  }
  async function spLoad0(p) {
    let L = null;
    try { L = (await p.request().query('SELECT SPID, SPName FROM dbo.SalePerson WHERE ISNULL(IsActive, 1) = 1 ORDER BY SPName')).recordset; }
    catch { try { L = (await p.request().query('SELECT SPID, SPName FROM dbo.SalePerson ORDER BY SPName')).recordset; } catch (e) { log('📌 SalePerson list nahi mili: ' + e.message); } }
    if (L) SP.list = L.map(r => [Number(r.SPID), String(r.SPName || '').trim().slice(0, 30)]).filter(x => x[0] > 0);
    try {
      const a = (await p.request().query(`SELECT TOP 1 SPID, COUNT(*) AS n FROM dbo.Sale WHERE DocStatusID = 2 AND ISNULL(IsCreditSale, 0) = 0
        AND SaleDate >= DATEADD(day, -3, CAST(GETDATE() AS date)) AND SystemNotes LIKE '%Cash Received%' GROUP BY SPID ORDER BY COUNT(*) DESC`)).recordset[0];
      if (a) { SP.auto = Number(a.SPID) || 0; SP.autoN = Number(a.n) || 0; }
    } catch (e) { log('📌 aam SPID nahi mila: ' + e.message); }
    beat();
  }

  async function post(p, r, j, tm) {
    const sn = String(r.SaleNo || '').trim();
    const dupWhy = n => `Yeh bill number POS mein ${n} chalu bills par hai (doosri branch?) — ghalat bill post na ho, is liye POS se post karein`;
    if (r.DN != null) { if (Number(r.DN) !== 1) return { st: 'err', fx: 1, why: dupWhy(Number(r.DN)) }; }   // v2.1: findBill ke saath hi gina (bill khud chalu = 1)
    else {
      const d0 = Date.now();
      const dup = (await p.request().input('s', sql.VarChar(50), sn).query('SELECT SaleID, BranchID, DocStatusID FROM dbo.Sale WHERE SaleNo = @s AND DocStatusID <> 3')).recordset;
      tm.dms = Date.now() - d0;
      if (dup.length !== 1 || Number(dup[0].SaleID) !== Number(r.SaleID)) return { st: 'err', fx: 1, why: dupWhy(dup.length) };
    }
    if (!SP.done) await spLoad(p).catch(() => {});   // v2.1: sirf pehli dafa (aam cashier ka pata ho) — baad mein list peeche se taza
    const spid = spFor(r, SP.cfg, SP.auto, SP.list);
    const tail = String(r.NT || '');   // bill ke notes ka aakhir (findBill ne saath laya — ek SQL kam)
    const note = (tail && !/\n$/.test(tail) ? '\r\n' : '') + noteOf(j.nm, HOST);
    const p0 = Date.now();
    await p.request().input('SaleNO', sql.VarChar(20), sn).input('SPID', sql.Int, spid).input('SystemNotes', sql.VarChar(sql.MAX), note).execute('usp_Sale_UpdateNotesSPID');
    const v0 = Date.now(); tm.pms = v0 - p0;
    const v = (await p.request().input('i', sql.Int, Number(r.SaleID)).query('SELECT DocStatusID FROM dbo.Sale WHERE SaleID = @i')).recordset[0];
    tm.vms = Date.now() - v0;
    if (!v || Number(v.DocStatusID) !== 2) return { st: 'err', why: 'POS ka procedure chala magar bill abhi bhi un-posted hai (DocStatusID ' + (v ? v.DocStatusID : '?') + ')' };
    return { st: 'ok', sp: spid, why: '' };
  }

  // v2.2 (16 Dec, app v2.520.0 — malik: 'limit se zyada baqaya na ho, parchi na bane'): UDHAAR bill ki party ka app khata (posLinks) party.ul (PAISA) rakhta ho
  //   aur POS baqaya (cancel ke ilawa sab voucher, isi bill samet) limit se Rs 1+ upar = post NAHI ('hold' + wajah). Jaanch na ho sake = rok nahi (posting kabhi na ruke).
  async function ulHold(p, r) {
    try {
      const pr = (await p.request().input('i', sql.Int, Number(r.SaleID)).query('SELECT PartyID FROM dbo.Sale WHERE SaleID = @i')).recordset[0];
      const pid = pr && Number(pr.PartyID); if (!pid) return '';
      const ls = await biz.collection('posLinks').where('posPartyId', '==', pid).limit(5).get();
      const key = ls.docs.map(d => d.id).find(k => k.startsWith('party:')); if (!key) return '';
      const pd = await biz.collection('blueKhata').doc(key.slice(6)).get(), pa = pd.exists ? pd.data() || {} : null;
      const ul = pa && !pa.deleted ? Math.round(Number(pa.ul) || 0) : 0; if (!(ul > 0)) return '';
      const b = (await p.request().input('id', sql.Int, pid).query(`SELECT SUM(ISNULL(vd.Debit,0) - ISNULL(vd.Credit,0)) AS Bal FROM dbo.Party pp JOIN dbo.VoucherDetail vd ON vd.AccountID = pp.AccountID
        JOIN dbo.Voucher v ON v.VoucherID = vd.VoucherID WHERE pp.PartyID = @id AND ISNULL(v.VoucherStatusID, 1) <> 3`)).recordset[0];
      const bal = Math.round((Number(b && b.Bal) || 0) * 100);
      if (bal <= ul + 100) return '';
      const rs = n => 'Rs ' + Math.round(n / 100).toLocaleString('en-PK');
      return `🔒 Udhaar limit se zyada — ${String(pa.name || '').trim().slice(0, 40)}: baqaya ${rs(bal)} · limit ${rs(ul)} (${rs(bal - ul)} zyada). Malik limit badle to dobara scan karein`;
    } catch (e) { log('📌 limit jaanch: ' + e.message); return ''; }
  }

  async function one(id, d0, m) {
    const ref = col.doc(id), M = m || {};
    let j = d0 || null;
    if (!j) { try { const s = await ref.get(); j = s.exists ? s.data() : null; if (s.exists) { M.ut = tms(s.updateTime); M.rt = tms(s.readTime); } } catch (e) { log('📌 vPost parh nahi saka: ' + e.message); return; } }
    if (!j || j.st !== 'new') return;
    const key = id + '|' + (Number(j.at) || 0); if (seen.has(key)) return; seen.set(key, Date.now());   // v2.1: har hukum (at) ek dafa — dobara bheja = naya at = foran
    const t1 = Date.now();
    // ⏱ v2.1: waqt ka hisaab (ms) — app '⏱' line banati hai
    const tm = { via: M.via || '', qw: M.t ? Math.max(0, t1 - M.t) : 0, rx: M.ut && M.rt ? Math.max(0, M.rt - M.ut) : 0, rxl: M.ut && M.t ? M.t - M.ut : 0 };
    ref.update({ pk: Number(j.at) || 1 }).catch(() => {});   // ⚙️ PC ne pakra — intezar nahi (SQL saath saath)
    try {
      const g0 = Date.now(); const p = await getPool(); tm.gp = Date.now() - g0;
      const f0 = Date.now(); const f = await findBill(p, sql, j.no, j.sid); tm.fms = Date.now() - f0;
      if (!f.r) { await ref.update({ ...tm, st: 'nf', why: f.why || 'Bill nahi mila', fx: f.fx ? 1 : 0, doneAt: Date.now(), ms: Date.now() - t1, pv: VER }); log(`📌 #${j.no}: ${f.why}`); return; }
      const r = f.r, base = { ...tm, sid: Number(r.SaleID), sn: String(r.SaleNo || '').trim(), t: r2(r.TotalSale), cr: r.IsCreditSale ? 1 : 0, pv: VER };
      const s = Number(r.DocStatusID) || 0;
      if (s === 3) { await ref.update({ ...base, st: 'err', why: 'POS mein yeh bill CANCEL hai', fx: 1, doneAt: Date.now(), ms: Date.now() - t1 }); return; }
      if (s === 2) { await ref.update({ ...base, st: 'ok', pre: 1, why: 'Pehle se posted', doneAt: Date.now(), ms: Date.now() - t1 }); return; }
      if (!POST_ON) { await ref.update({ ...base, st: 'hold', why: 'POS mein posting BAND', doneAt: Date.now(), ms: Date.now() - t1 }); return; }
      if (r.IsCreditSale) { const lw = await ulHold(p, r); if (lw) { await ref.update({ ...base, st: 'hold', why: lw, ul: 1, doneAt: Date.now(), ms: Date.now() - t1 }); log(`📌 #${base.sn} ⏸ ${lw}`); return; } }   // v2.2: 🔒 udhaar limit
      const o = await post(p, r, j, tm);
      const ms = Date.now() - t1;
      await ref.update({ ...base, ...tm, ...o, fx: o.fx ? 1 : 0, doneAt: Date.now(), ms });
      log(o.st === 'ok' ? `📌 #${base.sn} POSTED ✓ (${base.cr ? 'udhaar' : 'cash'} · Rs ${base.t} · SPID ${o.sp} · PC ${ms} ms · tak ${tm.rxl} ms ${tm.via}${tm.qw > 50 ? ' · qataar ' + tm.qw : ''} · pool ${tm.gp} · dhoond ${tm.fms} · POS ${tm.pms} · jaanch ${tm.vms})` : `📌 #${base.sn} nahi: ${o.why}`);
    } catch (e) {
      log(`📌 #${j.no} ghalti: ${e.message}`);
      try { await ref.update({ ...tm, st: 'err', why: String(e.message || e).slice(0, 200), doneAt: Date.now(), ms: Date.now() - t1, pv: VER }); } catch {}
    }
  }
  // tez qataar: PAR bill ek saath, har id ek dafa
  function pump() {
    while (run < PAR && waitQ.length) {
      const [id, d, m] = waitQ.shift(); if (busy.has(id)) continue;
      busy.add(id); run++;
      one(id, d, m).catch(e => log('📌 vPost masla: ' + (e && e.message))).finally(() => { busy.delete(id); run--; pump(); });
    }
  }
  const push = (id, d, m) => { if (busy.has(id) || waitQ.some(x => x[0] === id)) return; waitQ.push([id, d || null, { ...(m || {}), t: Date.now() }]); pump(); };
  // v2.1: listener (dobara jorne ke qabil) — poll ne purana 'new' pakra = listener chup tha
  let unsub = null, failCb = null, reSubAt = 0;
  const onSnap = s => { const rt = tms(s.readTime); s.docChanges().forEach(c => { if (c.type !== 'removed') push(c.doc.id, c.doc.data(), { ut: tms(c.doc.updateTime), rt, via: 'l' }); }); };
  const sub = () => { try { unsub && unsub(); } catch {} unsub = col.where('st', '==', 'new').onSnapshot(onSnap, failCb || (e => log('📌 vPost listener: ' + e.message))); };

  const scan = async () => {
    try {
      const s = await col.where('st', '==', 'new').limit(60).get(), rt = tms(s.readTime); let miss = 0;
      s.forEach(d => { const x = d.data() || {}, ut = tms(d.updateTime);
        if (ut && rt && rt - ut > 6000 && !busy.has(d.id) && !waitQ.some(w => w[0] === d.id) && !seen.has(d.id + '|' + (Number(x.at) || 0))) miss++;
        push(d.id, x, { ut, rt, via: 'p' }); });
      if (miss && Date.now() - reSubAt > 120000) { reSubAt = Date.now(); log(`📌 ${miss} bill listener ne nahi diye (poll se mile) — listener dobara jor rahe`); sub(); }
    } catch (e) { log('📌 vPost poll: ' + e.message); }
    try { const w = await col.where('st', '==', 'wk').limit(30).get(); for (const d of w.docs) { const x = d.data() || {}; if (Date.now() - (Number(x.wkAt) || 0) > 120000) await d.ref.update({ st: 'new' }).catch(() => {}); } } catch {}   // purane v1 docs
  };
  async function reHold() {   // v1 (posting band) ke ruke bill — aaj + kal — khud dobara
    try {
      const y = new Date(); y.setDate(y.getDate() - 1); const d1 = dk(y), d2 = dk(new Date()); let n = 0;
      const s = await col.where('st', '==', 'hold').limit(300).get();
      for (const d of s.docs) { const x = d.data() || {}; if (x.pv === VER || (x.d !== d1 && x.d !== d2)) continue; await d.ref.update({ st: 'new', at: Date.now() }).catch(() => {}); n++; }
      if (n) log(`📌 ${n} ruke hue (qadam 1) bill dobara post ki qataar mein`);
    } catch (e) { log('📌 ruke bill: ' + e.message); }
  }

  async function runJaanch(reqAt) {
    if (jBusy) return; jBusy = true;
    try {
      log('📌 POS posting ki jaanch shuru (SIRF parhna)…');
      const p = await getPool(), r = await jaanch(p, sql);
      try { fs.writeFileSync(JF, r.txt.replace(/\r?\n/g, '\r\n')); } catch (e) { log('📌 jaanch file: ' + e.message); }
      await jRef.set({ v: VER, at: Date.now(), sum: r.sum, txt: r.txt, done: Number(reqAt) || Date.now() }, { merge: true });
      const st = rd(); st.jv = VER; wr(st); jDone = Number(reqAt) || 0;
      log('📌 jaanch tayyar — vpost-jaanch.txt + app (Voucher posting ⋮ 🩺)');
    } catch (e) { log('📌 jaanch ghalti: ' + e.message); try { await jRef.set({ v: VER, at: Date.now(), err: String(e.message || e).slice(0, 300) }, { merge: true }); } catch {} }
    finally { jBusy = false; }
  }

  return {
    VER,
    start(fail) {
      failCb = fail; sub();
      setInterval(scan, 15000);   // listener chup ho tab bhi (qaida: queue = onSnapshot + poll)
      setInterval(() => { getPool().then(p => p.request().query('SELECT 1 AS k')).catch(() => {}); }, 20000);   // v2.1: SQL rabta garam (pool 30 s khali = band)
      setInterval(() => { getPool().then(p => spLoad(p, true)).catch(() => {}); }, 30 * 60000);   // v2.1: SalePerson / aam SPID peeche se
      setRef.onSnapshot(s => { const v = Number((s.exists ? s.data() : {}).sp) || 0; if (v !== SP.cfg) { SP.cfg = v; log(`📌 Cash kis ke naam: ${v ? spName(v) || 'SPID ' + v : 'khud (aam cashier)'}`); beat(); } }, e => log('📌 vPostSet listener: ' + e.message));
      getPool().then(p => spLoad(p, true)).catch(e => log('📌 SP list: ' + e.message));
      beat(); setInterval(() => beat(), 10 * 60000);
      setTimeout(reHold, 5000);
      jRef.onSnapshot(s => { const d = s.exists ? s.data() : {}; const req = Number(d.req) || 0; if (req && req > (Number(d.done) || 0) && req > jDone) runJaanch(req); }, e => log('📌 jaanch listener: ' + e.message));
      if (!rd().jv) setTimeout(() => runJaanch(0), 45000);   // jaanch kabhi na hui ho tab hi khud
      setInterval(() => { const c = Date.now() - 3600000; for (const [k, v] of seen) if (v < c) seen.delete(k); }, 600000);
      log(`📌 Voucher posting v${VER} chalu — POS ka apna 'Cash Received' procedure (cash + udhaar) · ${PAR} bill ek saath · ⏱ waqt ka hisaab + SQL garam`);
    },
  };
};
module.exports.VER = VER;
module.exports._t = { strip, mask, cap, findBill, spFor, noteOf, posTime };
