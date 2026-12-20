// =========================================================
//  pos-close-jaanch.js  v1.0 (2026-12-20) — 🔒 POS DAILY CASH CLOSING JAANCH (SIRF PARHNA — POS mein kuch nahi likhta)
//  Malik: "PC par closing cash ka system — raqam likhne ke baad date agle din ki ho jati hai · app se mulazim closing kar sake ·
//  cash auto parh jaye, Daily Sale mein".
//  Qadam 1 = sirf dekhna: POS ka form usp_DailyCashClosing_InsertUpdate ko kya bharta hai (pichhli closing ki qatarein),
//  Defaults.SaleDate / IsUseSaleDate, DCC voucher, Cash khate ka baqaya har closing ke waqt (TotalCash se milan = 'cash auto'
//  kahan se aata hai), closing ke aas paas bills ki tareekh. Users.Password / koi password khana KABHI nahi.
//  Nateeja: LOCAL file C:\khata-sync\pos-close-jaanch.txt (Claude device bridge se parhta hai). rate-change.js shuru mein
//  ek dafa chalata hai (V badle to dobara).
// =========================================================
const fs = require('fs'), path = require('path');
const V = 1;
const FLAG = path.join(__dirname, 'pos-close-jaanch.v');
const OUT = path.join(__dirname, 'pos-close-jaanch.txt');
const cut = (v, n = 160) => { const s = v === null || v === undefined ? '' : v instanceof Date ? v.toISOString().replace('T', ' ').slice(0, 19) : Buffer.isBuffer(v) ? '(binary)' : String(v); return s.length > n ? s.slice(0, n) + '…' : s; };
const rowTxt = (r) => Object.keys(r).map(k => k + '=' + cut(r[k])).join(' | ');

async function q(pool, text, inputs, lines, title, max = 40) {
  lines.push('', '== ' + title + ' ==');
  try {
    const rq = pool.request(); rq.timeout = 20000;
    for (const [k, t, v] of inputs || []) rq.input(k, t, v);
    const rs = (await rq.query(text)).recordset || [];
    if (!rs.length) lines.push('(kuch nahi)');
    rs.slice(0, max).forEach(r => lines.push(rowTxt(r)));
    if (rs.length > max) lines.push('… aur ' + (rs.length - max));
    return rs;
  } catch (e) { lines.push('✕ ' + cut(e.message || e, 300)); return []; }
}

async function run(pool, sql, log) {
  try { if (fs.readFileSync(FLAG, 'utf8').trim() === String(V)) return; } catch {}
  const L = ['POS DAILY CASH CLOSING JAANCH v' + V + ' — ' + new Date().toISOString(), 'Sirf parhna (SELECT). POS mein kuch nahi likha gaya.'];
  await q(pool, `SELECT GETDATE() AS ServerAbhi`, [], L, 'SQL server ka waqt');
  const def = await q(pool, `SELECT TOP 1 CashACID, DefBranchID, IsUseSaleDate, SaleDate, IsValidateCashOnSale, StartTime, EndTime, VoucherStatusID FROM Defaults`, [], L, 'Defaults (POS ki sale tareekh)');
  const cash = def[0] ? def[0].CashACID : null;
  if (cash) await q(pool, `SELECT AccountID, AccountCode, AccountName, AccountType, IsActive FROM Account WHERE AccountID = @c`, [['c', sql.Int, cash]], L, 'Cash khata (Defaults.CashACID)');
  const dcc = await q(pool, `SELECT TOP 15 d.DCCID, d.BranchID, b.BranchName, d.DCCNo, d.DCCDate, d.CreatedOn, d.UpdatedOn, d.CreatedBy, u.Username AS CreatedByUser,
      d.UpdatedBy, d.DocStatusID, d.Description, d.Remarks, LEFT(d.SystemNotes, 300) AS SystemNotes, d.MinimumCashInHand,
      d.note5000, d.note1000, d.note500, d.note100, d.note50, d.note20, d.note10, d.noteOther, d.TotalCash, d.ClosingCash,
      d.DCCToAccountID, a.AccountCode AS ToCode, a.AccountName AS ToName
    FROM DailyCashClosing d LEFT JOIN Users u ON u.UserID = d.CreatedBy LEFT JOIN Account a ON a.AccountID = d.DCCToAccountID
    LEFT JOIN Branch b ON b.BranchID = d.BranchID ORDER BY d.DCCID DESC`, [], L, 'Pichhli 15 closing (naye pehle)', 15);
  await q(pool, `SELECT d.BranchID, d.DCCToAccountID, a.AccountName AS ToName, d.DocStatusID, COUNT(*) AS N, MIN(d.DCCDate) AS Pehli, MAX(d.DCCDate) AS Aakhri
    FROM DailyCashClosing d LEFT JOIN Account a ON a.AccountID = d.DCCToAccountID GROUP BY d.BranchID, d.DCCToAccountID, a.AccountName, d.DocStatusID ORDER BY N DESC`, [], L, 'Sab closing — branch / khata / haal ki ginti');
  await q(pool, `SELECT CAST(DCCDate AS date) AS Din, COUNT(*) AS N FROM DailyCashClosing WHERE DocStatusID <> 3 OR DocStatusID IS NULL GROUP BY CAST(DCCDate AS date) HAVING COUNT(*) > 1 ORDER BY Din DESC`, [], L, 'Ek din mein 1 se zyada closing (cancel ke ilawa)', 20);
  await q(pool, `SELECT TOP 15 v.VoucherID, v.BranchID, v.VoucherCode, v.VoucherDate, v.VoucherType, v.DocumentNo, v.VoucherStatusID, v.CreatedOn, v.PostedOn, v.CreatedBy, v.YearID,
      (SELECT SUM(Debit) FROM VoucherDetail x WHERE x.VoucherID = v.VoucherID) AS Dr, (SELECT COUNT(*) FROM VoucherDetail x WHERE x.VoucherID = v.VoucherID) AS Lines
    FROM Voucher v WHERE v.DocumentType = 'DCC' ORDER BY v.VoucherID DESC`, [], L, 'DCC vouchers (naye pehle)', 15);
  // Cash khate ka baqaya har closing ke waqt — TotalCash / ClosingCash se milao ('cash auto' kahan se?)
  if (cash) {
    L.push('', '== Cash khate ka baqaya har closing ke waqt (closing se PEHLE wale vouchers) ==');
    for (const d of dcc.slice(0, 8)) {
      try {
        const rq = pool.request(); rq.timeout = 30000; rq.input('c', sql.Int, cash); rq.input('t', sql.DateTime, d.CreatedOn); rq.input('dt', sql.DateTime, d.DCCDate); rq.input('id', sql.Int, d.DCCID);
        const r = (await rq.query(`SELECT
            (SELECT SUM(vd.Debit - vd.Credit) FROM VoucherDetail vd JOIN Voucher v ON v.VoucherID = vd.VoucherID WHERE vd.AccountID = @c AND v.CreatedOn < @t AND NOT (v.DocumentType = 'DCC' AND v.DocumentNo = @id)) AS BalCreatedSe,
            (SELECT SUM(vd.Debit - vd.Credit) FROM VoucherDetail vd JOIN Voucher v ON v.VoucherID = vd.VoucherID WHERE vd.AccountID = @c AND v.VoucherDate <= @dt AND NOT (v.DocumentType = 'DCC' AND v.DocumentNo = @id)) AS BalTareekhTak,
            (SELECT SUM(vd.Debit - vd.Credit) FROM VoucherDetail vd JOIN Voucher v ON v.VoucherID = vd.VoucherID WHERE vd.AccountID = @c AND CAST(v.VoucherDate AS date) = CAST(@dt AS date) AND NOT (v.DocumentType = 'DCC' AND v.DocumentNo = @id)) AS UsDinKa,
            (SELECT SUM(vd.Debit - vd.Credit) FROM VoucherDetail vd JOIN Voucher v ON v.VoucherID = vd.VoucherID WHERE vd.AccountID = @c AND CAST(v.VoucherDate AS date) = CAST(@dt AS date) AND v.VoucherStatusID = 2 AND NOT (v.DocumentType = 'DCC' AND v.DocumentNo = @id)) AS UsDinKaPosted`)).recordset[0];
        L.push('DCC ' + d.DCCNo + ' (' + cut(d.DCCDate).slice(0, 10) + ') TotalCash=' + d.TotalCash + ' ClosingCash=' + d.ClosingCash + ' Min=' + d.MinimumCashInHand + ' || ' + rowTxt(r));
      } catch (e) { L.push('✕ ' + cut(e.message || e, 200)); }
    }
  }
  // closing ke aas paas bills ki tareekh (SaleDate) — tareekh kab agle din ki hui
  L.push('', '== Closing ke aas paas bills: SaleDate vs CreatedOn (closing se 3 ghante pehle / baad) ==');
  for (const d of dcc.slice(0, 4)) {
    try {
      const rq = pool.request(); rq.timeout = 20000; rq.input('t', sql.DateTime, d.CreatedOn);
      const rs = (await rq.query(`SELECT CAST(SaleDate AS date) AS BillTareekh, CASE WHEN CreatedOn < @t THEN 'pehle' ELSE 'baad' END AS Closing,
          COUNT(*) AS N, MIN(CreatedOn) AS Pehla, MAX(CreatedOn) AS Aakhri
        FROM Sale WHERE CreatedOn BETWEEN DATEADD(hour, -3, @t) AND DATEADD(hour, 15, @t)
        GROUP BY CAST(SaleDate AS date), CASE WHEN CreatedOn < @t THEN 'pehle' ELSE 'baad' END ORDER BY Pehla`)).recordset;
      L.push('-- DCC ' + d.DCCNo + ' bani ' + cut(d.CreatedOn) + ' (DCCDate ' + cut(d.DCCDate).slice(0, 10) + ')');
      rs.forEach(r => L.push('   ' + rowTxt(r)));
    } catch (e) { L.push('✕ ' + cut(e.message || e, 200)); }
  }
  await q(pool, `SELECT a.AccountID, a.AccountCode, a.AccountName, a.IsActive FROM Account a WHERE a.AccountName LIKE '%clos%' OR a.AccountName LIKE '%galla%' OR a.AccountName LIKE '%cash%'`, [], L, "Khate jin ke naam mein clos / galla / cash");
  await q(pool, `SELECT o.name AS Naam, o.type_desc AS Qism FROM sys.sql_modules m JOIN sys.objects o ON o.object_id = m.object_id
    WHERE m.definition LIKE '%DailyCashClosing%' OR m.definition LIKE '%Defaults%SaleDate%' OR m.definition LIKE '%SaleDate%Defaults%'`, [], L, 'Procedures / functions jo DailyCashClosing ya Defaults.SaleDate chhooti hain');
  await q(pool, `SELECT o.name AS Naam, LEFT(m.definition, 1500) AS Likhai FROM sys.sql_modules m JOIN sys.objects o ON o.object_id = m.object_id WHERE o.name = 'uf_GetMaxDCCNo'`, [], L, 'uf_GetMaxDCCNo ki likhai');
  try { fs.writeFileSync(OUT, L.join('\r\n')); fs.writeFileSync(FLAG, String(V)); log('🔒 closing jaanch v' + V + ' likhi: pos-close-jaanch.txt (' + L.length + ' lines)'); }
  catch (e) { log('🔒 closing jaanch file: ' + (e.message || e)); }
}

module.exports = { run, V };
