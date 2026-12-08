// =========================================================
//  vpost.js  v1.0 (2026-12-08) — 📌 VOUCHER POSTING (app v2.453.0, Sale screen ⋮ / Bills ⋮ → "📌 Voucher posting")
//  Malik: "voucher posting ki screen bana do — bill ka number likhein / scan karein to bina pooche bohat speed se post ·
//    koi bill post na ho to us ka number upar likha ho, net aate hi post · 8 hindse se lamba number khud saaf ·
//    rang aaj ke bill jaise (neela un-posted, laal posted) · ek bill do dafa likha jaye to bhi error nahi, kaam chalta rahe".
//
//  Module — transfer-sync.js ke andar chalta hai (POS posting wali service; purchase / voucher post bhi wahi karti hai).
//  App ka hukum: vPost/<vp + YYYYMMDD + 'x' + bill no> { st 'new', at, by, d 'YYYY-MM-DD', no (hindse, shuru ke 0 ke baghair), sid (app ne pehchana SaleID ya 0), nm }
//    dobara (ghalti / ruka): app sirf { st 'new', at, re } — wahi doc.
//  Jawab usi doc mein: { st, why, sid, sn (POS SaleNo), t (raqam), cr (udhaar 1), pre (pehle se posted 1), fx (dobara mat koshish 1), doneAt, pv (VER) }
//    st: 'wk' (PC ne utha liya) · 'ok' (post) · 'hold' (bill mila, posting abhi BAND) · 'nf' (bill nahi mila) · 'err' (ghalti)
//
//  ⚠️ QADAM 1 (yeh version): POS mein posting BAND (POST_ON false). Hum ne aaj tak SALE bill POS mein kabhi post nahi kiya —
//    POS (Cognitive / Consus) "Cash Received" par andar kya likhta hai (stock / voucher / galla) maloom nahi. Is liye:
//    (a) har hukum par bill POS mein dhoondo (SIRF SELECT) aur haal batao ('hold' = mil gaya, un-posted, posting ka OK baqi)
//    (b) JAANCH (SIRF parhna): POS bill post karte waqt kaun sa procedure / trigger chalata hai, posted bill ke saath kaun se voucher /
//        stock ledger ki rows bante hain — blueAccess/vPostJaanch {v, at, sum, txt, done} + C:\khata-sync\vpost-jaanch.txt.
//    Qadam 2 (malik ke ALAG OK par) = POS ke APNE tareeqe se posting — andaze ka SQL UPDATE kabhi nahi.
//  Haal: blueAccess/vPostPc { v, on, at, why } — shuru hote hi + har 10 min (app 'PC chup / posting band' saaf dikhati hai).
//  Password jaisi likhai jaanch mein kabhi nahi (mask). AI nahi.
// =========================================================
const fs = require('fs');
const path = require('path');
const VER = '1.0';
const POST_ON = false;   // qadam 1 — malik ke alag OK ke baghair true mat karo
const HOLD_WHY = 'Bill mil gaya (POS mein un-posted) — POS mein posting abhi BAND: pehle POS ka apna tareeqa jaancha ja raha hai (malik ka OK baqi)';
const MAXTXT = 450000, DEF_CAP = 7000;
const p2 = n => String(n).padStart(2, '0');
const r2 = n => Math.round((Number(n) || 0) * 100) / 100;
const strip = s => String(s || '').replace(/\D/g, '').replace(/^0+(?=\d)/, '');
const dk = d => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
const mask = t => String(t || '').replace(/(pass\w*|pwd)(\s*[=:]\s*)('[^']*'|"[^"]*"|[^\s,;)]+)/gi, '$1$2***');
const cap = (t, k) => { t = mask(t); return t.length > k ? t.slice(0, k) + `\n… (${t.length - k} harf aur — kaate)` : t; };

// bill dhoondo: (1) POS SaleNo bilkul yahi (shuru ke 0 chhor kar) (2) SaleID yahi (5+ hindse, 3 din) (3) aaj ke bills mein sirf EK ka aakhir yahi
async function findBill(p, sql, no, sid) {
  const dg = String(no || '').replace(/\D/g, ''), n = strip(dg); if (!n) return { why: 'Ghalat number' };   // dg = jaise likha (aakhir milane ke liye shuru ke 0 bhi), n = 0 ke baghair
  if (Number(sid) > 0) {
    const r = (await p.request().input('i', sql.Int, Number(sid)).query('SELECT TOP 1 SaleID, SaleNo, DocStatusID, TotalSale, IsCreditSale, SaleDate FROM dbo.Sale WHERE SaleID = @i')).recordset[0];
    if (r && strip(r.SaleNo) === n) return { r };
  }
  const rows = (await p.request().input('n', sql.VarChar(20), dg).query(
    `SELECT TOP 40 SaleID, SaleNo, DocStatusID, TotalSale, IsCreditSale, SaleDate FROM dbo.Sale
     WHERE SaleDate >= DATEADD(day, -3, CAST(GETDATE() AS date)) AND LTRIM(RTRIM(SaleNo)) LIKE '%' + @n ORDER BY SaleID DESC`)).recordset;
  const ex = rows.filter(r => strip(r.SaleNo) === n);
  if (ex.length) return { r: ex[0] };
  if (n.length >= 5 && /^\d+$/.test(n) && Number(n) < 2147483647) {
    const r = (await p.request().input('i', sql.Int, Number(n)).query(
      `SELECT TOP 1 SaleID, SaleNo, DocStatusID, TotalSale, IsCreditSale, SaleDate FROM dbo.Sale WHERE SaleID = @i AND SaleDate >= DATEADD(day, -3, CAST(GETDATE() AS date))`)).recordset[0];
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
  const tg = await q(`SELECT t.name AS n, OBJECT_NAME(t.parent_id) AS tb, t.is_disabled AS off, OBJECT_DEFINITION(t.object_id) AS def FROM sys.triggers t
    WHERE OBJECT_NAME(t.parent_id) IN ('Sale','SaleDetail','Voucher','VoucherDetail','StockLedger','ItemBranchRate')`);
  if (tg) { if (!tg.length) out.push('  (koi trigger nahi)'); for (const t of tg) out.push(`  -- ${t.n} ON ${t.tb}${t.off ? ' (BAND)' : ''}\n${cap(t.def, DEF_CAP)}`); sum.push(`Triggers: ${tg.length ? tg.map(t => t.n + '@' + t.tb).join(', ') : 'koi nahi'}`); }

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

module.exports = function make({ biz, getPool, sql, log, DIR }) {
  const col = biz.collection('vPost'), jRef = biz.collection('blueAccess').doc('vPostJaanch'), pcRef = biz.collection('blueAccess').doc('vPostPc');
  const STF = path.join(DIR, 'vpost-state.json'), JF = path.join(DIR, 'vpost-jaanch.txt');
  const rd = () => { try { return JSON.parse(fs.readFileSync(STF, 'utf8')) || {}; } catch { return {}; } };
  const wr = o => { try { fs.writeFileSync(STF, JSON.stringify(o)); } catch {} };
  let q = Promise.resolve(); const seen = new Map(); let jBusy = false, jDone = 0;
  const later = fn => { q = q.then(fn).catch(e => log('📌 vPost masla: ' + (e && e.message))); };
  const beat = why => pcRef.set({ v: VER, on: POST_ON ? 1 : 0, at: Date.now(), why: why || (POST_ON ? '' : 'Qadam 1: POS mein posting BAND — jaanch') }, { merge: true }).catch(() => {});

  async function one(id) {
    const t0 = seen.get(id); if (t0 && Date.now() - t0 < 20000) return; seen.set(id, Date.now());
    const ref = col.doc(id);
    let j = null;
    try {
      j = await biz.firestore.runTransaction(async tx => { const s = await tx.get(ref); const d = s.exists ? s.data() : null; if (!d || d.st !== 'new') return null; tx.update(ref, { st: 'wk', wkAt: Date.now(), pv: VER }); return d; });
    } catch (e) { log('📌 vPost claim: ' + e.message); return; }
    if (!j) return;
    const t1 = Date.now();
    try {
      const p = await getPool();
      const f = await findBill(p, sql, j.no, j.sid);
      if (!f.r) { await ref.update({ st: 'nf', why: f.why || 'Bill nahi mila', fx: f.fx ? 1 : 0, doneAt: Date.now() }); log(`📌 #${j.no}: ${f.why}`); return; }
      const r = f.r, base = { sid: Number(r.SaleID), sn: String(r.SaleNo || '').trim(), t: r2(r.TotalSale), cr: r.IsCreditSale ? 1 : 0, doneAt: Date.now(), ms: Date.now() - t1 };
      const s = Number(r.DocStatusID) || 0;
      if (s === 3) { await ref.update({ ...base, st: 'err', why: 'POS mein yeh bill CANCEL hai', fx: 1 }); return; }
      if (s === 2) { await ref.update({ ...base, st: 'ok', pre: 1, why: 'Pehle se posted' }); return; }
      if (!POST_ON) { await ref.update({ ...base, st: 'hold', why: HOLD_WHY }); log(`📌 #${base.sn} mila (un-posted) — posting band (qadam 1)`); return; }
      await ref.update({ ...base, st: 'hold', why: 'Posting ka code abhi nahi laga' });
    } catch (e) {
      log(`📌 #${j.no} ghalti: ${e.message}`);
      try { await ref.update({ st: 'err', why: String(e.message || e).slice(0, 200), doneAt: Date.now() }); } catch {}
    }
  }
  const scan = async () => {
    try { const s = await col.where('st', '==', 'new').limit(60).get(); s.forEach(d => later(() => one(d.id))); } catch (e) { log('📌 vPost poll: ' + e.message); }
    try { const w = await col.where('st', '==', 'wk').limit(30).get(); for (const d of w.docs) { const x = d.data() || {}; if (Date.now() - (Number(x.wkAt) || 0) > 120000) await d.ref.update({ st: 'new' }).catch(() => {}); } } catch {}   // PC beech mein band hua = dobara
  };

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
      col.where('st', '==', 'new').onSnapshot(s => s.docChanges().forEach(c => { if (c.type !== 'removed') later(() => one(c.doc.id)); }), fail);
      setInterval(scan, 20000);   // listener chup ho tab bhi (qaida: queue = onSnapshot + poll)
      beat(); setInterval(() => beat(), 10 * 60000);
      jRef.onSnapshot(s => { const d = s.exists ? s.data() : {}; const req = Number(d.req) || 0; if (req && req > (Number(d.done) || 0) && req > jDone) runJaanch(req); }, e => log('📌 jaanch listener: ' + e.message));
      if (rd().jv !== VER) setTimeout(() => runJaanch(0), 45000);   // har naye version par ek dafa khud
      setInterval(() => { const c = Date.now() - 3600000; for (const [k, v] of seen) if (v < c) seen.delete(k); }, 600000);
      log(`📌 Voucher posting v${VER} chalu — ${POST_ON ? 'POS mein POSTING ON' : 'qadam 1: sirf bill pehchan + jaanch (POS mein posting BAND)'}`);
    },
  };
};
module.exports.VER = VER;
module.exports._t = { strip, mask, cap, findBill };
