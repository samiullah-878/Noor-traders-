// v4.32 (2026-12-31, malik ki photo: 'paper BHT zyaya ho Raha ha .... Paper Ka zaya Hona Kam kr do' + namoona 1 ka OK 'Chhoti, bina dastakhat'): 🧻 transfer note chhota — 3 item ~19 cm -> ~9.6 (transferText, nt-lay ki qatarein).
//   Item + tadad ki naap wahi, barcode rahe (app ka Transfer check), neeche 'N ITEM | N CTN + N PCS'. Dobara print / badla hua note = kaali patti upar. nt-lay na ho = purani shakal (transferText0).
// v4.30 (2026-12-29, malik 'Ok' — label wala WhatsApp): ✏️ note badalne se PEHLE dekho ke naya note ban sakta hai (editCheck: godam ka stock + purane note ka maal) — na ban sake to purana note WAISA HI rehta hai (pehle hat jata tha)
//   · group / godam ki tasveer par 'note 901 ki jagah' · WhatsApp se cancel hua note = group / godam ko 'maal mat dein'.
// v4.29 (2026-12-29, malik ki 'Baqi bill 16' ki photo: 'jo bill post hai wo un-post dikha raha hai'): 🧾 billMilaan har 10 min (app ka asal nishan vs POS, dono taraf) · applyStatus posBills.docStatus bhi · khata entry na mile to 'ho gaya' yaad nahi. Saath sync.js v9.
// v4.28 (2026-12-29, malik: Bank ki Baqi screen + 'Ok'): bank-parchi v3.0 — raat ko PC band tha to kal ka aaya paisa subah khud lagta hai, kal ki tareekh se (yeh file dobara shuru ke liye chhui).
// v4.27 (2026-12-29, insaan jaanch -> malik: 'sab theek kar do'): note ki parchi chhapi ya nahi = transferJobs.pr 'ok' | 'err' + prErr (app 'Dobara chhapo' dikhati hai;
//   pehle printer band ho to bhi app 'printer par' kehti thi) · edit aadha fail (purana hata, naya nahi bana) = oldGone 1 · status 'stop' (app ka 'Rok do') = PC uthata hi nahi.
// v4.26 (2026-12-26, malik: 'dobara print ka option purchase par sirf malik — baqi sab ke liye band, wo bolein to malik ko call karo'): printJobs kind 'purchase' = dobara-ok.js se jaanch (malik, ya mulazim jis par app.purredo ka tick) — warna 'failed' + 'malik ko call karein'. Naye / badle bill ki khud wali parchi wahi. AI nahi.
// v4.25 (2026-12-24, malik: 'wholesale ki percentage carton aur pieces ki alag alag'): purchase-parchi v1.8 + pur-wa v1.6 + wa-a4.ps1 v1.12 (yeh file dobara shuru ke liye chhui).
// v4.33 (2027-01-02, malik: 'sab transfer note ek hi parchi par … bas system mein sab dekhe aur ikatha kar ke ek hi parchi nikal de'): 🧾 EK PARCHI — printJobs kind 'jama' (ek-parchi.js, WhatsApp '+p').
//   Har note POS se TAZA parha jata hai (cancel = bahar, badla hua = transferJobs ke oldId se naya wala), POS mein kuch nahi likha jata. Ek item = ek line (neeche '2 NOTE: 20 + 30'), do raaste = do hisse,
//   number J1001 (blueAccess/tnJama) + barcode; transferJobs.jp par nishan = app ki Transfer notes mein scan / 'J1001' likho to usi ke sab note. Wohi notes dobara = nahi chhapta (same), rep = 'DOBARA PRINT'. 10 min se purana hukum nahi chhapta.
// v4.24 (2026-12-22, malik: 'Transfer notes ki bhi picture bana do same aisi' · 'Dono tick khatam'): tn-wa v1.2 + gate-pic v1.1 — note bante hi WhatsApp par URDU TASVEER (sirf khabar), reply 1 / 2 aur dono tick khatam (yeh file dobara shuru ke liye chhui).
// v4.23 (2026-12-16, malik: 'carton rate chhota kar do, piece rate bara'): th-drv v1.8 — purchase parchi mein carton item par upar bara '1 pc', neeche chhota 'ctn' (yeh file dobara shuru ke liye chhui).
// v4.22 (2026-12-16): vpost.js v2.2 — 🔒 udhaar limit se zyada bill Voucher posting par hold (yeh file dobara shuru ke liye chhui).
// 2026-12-14: pur-wa v1.5 — malik ki purchase tasveer RANGEEN (wa-a4.ps1 -Mode pur: khareed + bechna + nafa %) (yeh file dobara shuru ke liye chhui).
// v4.21 (2026-12-14, malik: 'purchase bill parchi jaisa ho jo WhatsApp par aa raha hai · lambi parchi PDF mein'): pur-wa v1.4 + purchase-parchi v1.7 + th-drv v1.7 — malik ki
//   purchase tasveer = wohi thermal parchi (printer ke baghair th-drv renderOut, print ke baad wohi qatar); lambi = PDF. Shared modules = main file chhui.
// v4.20 (2026-12-09, malik: "15-20 second lagte hain — milliseconds mein"): vpost.js v2.1 — ⏱ har posting ka waqt (PC tak / POS / qataar) app ko,
//   ⚙️ PC ne pakra (pk), SQL rabta garam (SELECT 1 har 20 s), bill + dohra jaanch EK sawal, SalePerson list peeche se, listener chup = dobara jore. Shared module = main file chhui.
// v4.19 (2026-12-08 raat, malik: "wholesale udhaar bhi post ho · speed BHT zyada"): vpost.js v2.0 — POS mein ASAL posting ON (POS ka apna
//   usp_Sale_UpdateNotesSPID = 'Cash Received'), cash + udhaar, 4 bill ek saath, claim ka transaction hata (tez). Shared module = main file chhui.
// v4.18 (2026-12-08, malik: "voucher posting ki screen — bill number scan / likhein to bina pooche foran post"): vpost.js v1.0 — vPost hukum ki apni
//   qataar. QADAM 1: bill POS mein dhoondo (SIRF SELECT) + jaanch ke POS khud sale bill kaise post karta hai; POS mein posting BAND (malik ka alag OK).
// 2026-12-14: purchase-parchi v1.6 + pur-wa v1.3 — parchi ke upar 'WHOLESALE: +N%' (yeh file dobara shuru ke liye chhui).
// 2026-12-04: purchase-parchi v1.5 + urdu-names v2.1 + th-drv v1.4 + pur-wa v1.1 — carton item par 1 piece ka rate (yeh file dobara shuru ke liye chhui).
// =========================================================
// v4.17 (2026-12-02, malik: "purchase bill bhi WhatsApp group mein PDF ki shakal mein · lazmi default · purchase parchi table · kaali lines"):
//   purchase watcher (purchase-parchi v1.4 — parchi ab table) ko onBill / onGone = pur-wa.js v1.0 (blueAccess/purWa ka group, waOut pu-*); tn-wa v1.1 group bhi.
// v4.16 (2026-12-02, malik: "transfer note ki parchi ginti report jaisi — lines ke saath · oper Urdu neeche English · moti lakeer · aage tadad ·
//   kitna stock reh gaya WhatsApp par shift · godam ki setting ke number par TN ka paigham · reply 1 = dukan ke larke ko · wo 1 = 'Aane wala maal' se hat jaye"):
//   (1) transferText = TABLE (urdu-names v1.9 row → th-drv v1.2 tasveer): har item ki qatar = Urdu naam upar, English neeche, moti khari lakeer, daayein
//       tadad (Ctn / + Pcs neeche · packet = N pkt + size). Har item ke neeche 'pehle -> baad' stock ki lines HATA (ab WhatsApp par, sirf godam ka bacha).
//   (2) tn-wa.js onNew — TN bante hi (app ka + POS ka) nikalne wali jagah ke number par paigham (5 tak likhai, zyada = lines wali PDF). Jawab wa-out.js mein.
// 2026-11-30 shaam: th-drv v1.1 (thermal parchi ki likhai moti, Epson jaisi) — yeh service dobara shuru ho taake nayi th-drv lage.
//  transfer-sync.js  (2026-11-30: 🖨 thermal Epson driver wala = parchi th-drv.js se tasveer ban kar driver se) · v3  (2026-09-20: + POS POSTING — postJobs, usp_Voucher_Post, status app mein) — Blue Khata app se POS STOCK TRANSFER NOTE (STN) + PURCHASE BILL PRINT
//  1) transferJobs: app (Stock -> ⇄ Transfer) ka hukum -> POS ke apne procedures usp_StockTransfer_InsertUpdate +
//     usp_StockTransferDetail_InsertUpdate (bilkul POS ki Transfer screen jaisa: STN no, dono godam ka stock, ledger, voucher).
//     op 'delete' -> usp_StockTransfer_Delete. Note thermal printer (TM-T88IV) par bhi chhapta hai.
//  2) printJobs (kind 'purchase'): POS purchase bill (posBills) ya larke ki cash purchase ki rasid TM-T88IV par.
//  3) v4 (2026-10-10): 🖨 PURCHASE AUTO PRINT — purchase-parchi.js: POS mein naya purchase bill (POS / app) aate hi tafseeli
//     parchi (stock pehle -> ab, pichla rate, nafa, din ka maal, DHYAN); badla = "BADLA HUA BILL" + tabdeeli; mita / cancel =
//     chhoti parchi. App ka "Dobara print" bhi yahi tafseeli parchi. Setting: blueAccess/printConfig (malik). SQL sirf SELECT.
//  v4.1 (2026-10-11): app ke transfer note ki parchi par STN ka BARCODE (POS wali parchi jaisa) — Transfer check mein scan ho.
//  v4.2 (2026-10-11): har item ke neeche 'Baqi <se>: X | <ko>: Y' — transfer ke BAAD dono godam ka stock usi parchi par (alag parchi nahi). Reprint par bhi.
//  v4.3 (2026-10-11): har item ke neeche dono godam ka stock PEHLE -> BAAD ("Godam 1: 15 Ctn + 3 Pcs -> 12 Ctn + 3 Pcs"). Pehle = baad +/- transfer ki qty.
//  v4.4 (2026-10-11): POS MEIN BANE transfer note ki bhi yahi parchi (stock pehle -> baad) — POS apni parchi mein kuch jodne nahi deta, is liye
//     naya POS note aate hi (10 s mein) hamari parchi alag se. Sirf SELECT. Purane note kabhi nahi chhapte. Band: POS_NOTE_PRINT = false.
//  v4.6 (2026-10-12): printJobs kind 'voucher' chhor deta hai (pos-khata-sync chhapta hai).
//  v4.7 (2026-10-13): MALIK ke liye (app ki ⇄ Transfer screen): (1) 🖨 POS par bane note ka bhi dobara print — printJobs id 'pos:<TransferID>'
//     (POS se lines + dono godam ka abhi ka stock, upar "DOBARA PRINT"). (2) ❌ Cancel POS wala note bhi — job.force (sirf malik, rules 2.47).
//     (3) ✏️ op 'edit' = purana note usp_StockTransfer_Delete + naya createTransfer (naya STN). Naya na bane to saaf error (purana hat chuka).
//  v4.5 (2026-10-12): 💰 HBL parchi — bank-parchi.js: HBL Inbox mein naya SMS / email aate hi "PAISE AAYE" parchi. Setting printConfig.bankAuto.
//  v4.9 (2026-10-19): 📦 SUB-BARCODE PACKET — line.pk [{z,n,nm}] (app ka transfer / rack bharo): item ke neeche '> 500 gm x 20 packet' (mota),
//     qty ki jagah 'POS: 10' (POS mein wazan); neeche 'Kul POS' + 'Kul packet'. Reprint (tj.lines) mein bhi pk.
//  v4.10 (2026-10-20): 📅 transfer note / purchase bill par Urdu sar-khi + bari Urdu tareekh · 📝 Note / Wajah Urdu bara (AI, urdu-names v1.5, 4 s)
//  v4.11 (2026-10-21): 📦 malik — "har item ke aage hi us ka piece aaye, upar neeche nahi": packet wale item ki pehli (mota) line = naam + '250 gm x 15 packet' (pkNameLines);
//     POS ka wazan Urdu naam ke baad chhota daayein · 📝 Note / Wajah Urdu label ('نوٹ:' / 'وجہ:') + bina AI bhi Urdu (urdu-names v1.6 roman2ur).
//  v4.8 (2026-10-14): 🔤 TRANSFER NOTE PAR URDU — har item ke English naam ke neeche Urdu naam (urdu-names.js: blueAccess/urduNames LIVE,
//     printConfig.urduSlip). Urdu wali parchi nt-parchi ke tez worker se (tasveer); Urdu na ho to pehle jaisa RAW.
//  v4.12 (2026-11-06): 🔤 malik — "capri jumbo 3in1 ka Urdu nahi bana": item ka Urdu naam na ho to parchi par bina AI Urdu (UR.item, roman2ur) +
//     har 10 min POS ke chalu items mein jin ka Urdu naam nahi un ka AI se khud (urdu-names v1.7 fillItems — malik ka likha kabhi nahi badalta).
//  v4.15 (2026-11-19): 🏦 bank-parchi v2.8 — Alfa app ki NOTIFICATION se bhi aaye paise khud (wahi Tx ID wala SMS = jurwan, double nahi). (Sirf module badla — doctor main file dekh kar dobara chalata hai.)
//  v4.14 (2026-11-09): 🏦 bank-parchi v2.7 — apne naam (Sami Ullah / Noor Traders) se AAYA paisa: 5 min mein GAYE (wahi raqam) na mile = dukan ka, khud lagao.
//  v4.13 (2026-11-08): 🏦 bank-parchi v2.6 — Alfalah FT SMS "on 10-Nov-26 15:19:18" parse + bank ki VALUE DATE (Sunday = agla din) par bhi aaye paise khud (entry aaj). (Sirf module badla — doctor restart ke liye yeh line.)
//  Chalana:  node transfer-sync.js   (transfer-auto.bat loop mein)
// =========================================================
const fs = require('fs');
const os = require('os');
const net = require('net');
const path = require('path');
const sql = require('mssql');
require('./proc-fill.js').patch(sql, m => console.log(`[${new Date().toLocaleTimeString()}]`, m));   // 2026-10-20: POS update ke naye proc params khud (proc-fill.js)
const { initializeApp, cert, getApps } = require('firebase-admin/app');
const { getFirestore, FieldValue } = require('firebase-admin/firestore');

// ---------------- SETTINGS ----------------
const BUSINESS_ID = 'noor-traders';
const CREATED_BY = 1;                // POS user: Administrator
let PRINTER_NAME = (() => { try { return require('./thermal-name.js').name(); } catch (e) { return 'TM-T88IV'; } })();     // thermal rasid printer (sale-post wala)
// 2026-12-01: printer ka naam har minute taza (thermal-name v1.5 quick) — 1 Dec: PC restart par printer dobara laga, naam '(1)' bana phir wapas, script purane naam par 'printer nahi mila' kehti rahi
setInterval(() => { try { const n = require('./thermal-name.js').quick(PRINTER_NAME); if (n && n !== PRINTER_NAME) { try { log('🖨 thermal printer ka naam badla: ' + PRINTER_NAME + ' -> ' + n); } catch {} PRINTER_NAME = n; } } catch {} }, 60000);
const PRINT_WIDTH = 42;
const AUTO_PRINT = true;             // transfer note banate hi print
const SHOP_NAME = 'NOOR TRADERS', SHOP_PHONE = '03450412515';
const LOCK_PORT = 47818;
// ------------------------------------------

const DIR = __dirname;
// 2026-10-01 HEARTBEAT: har 30 sec '<script>.alive' mein waqt — doctor 3 min purana dekhe to script ko latki samajh kar dobara chalata hai
const ZINDA = (() => { try { return require('./zinda.js')(__filename, { sql: true }); } catch (e) { const f = require('path').join(__dirname, require('path').basename(__filename, '.js') + '.alive'), w = () => { try { require('fs').writeFileSync(f, String(Date.now())); } catch {} }; w(); setInterval(w, 30000).unref(); return { beat: w, guard: fn => fn }; } })();   // 2026-10-11: 💓 sachi dhadkan (zinda.js) — purani 30-sec khud-likhne wali hatayi
const log = (...a) => console.log(`[${new Date().toLocaleTimeString()}]`, ...a);
let PP = null; try { PP = require('./purchase-parchi.js'); } catch (e) { log('purchase-parchi.js nahi mili (' + e.message + ') — purchase auto-print band, baqi sab chalta'); }   // v4
let PW = null;
const SQL_CONFIG = require('./sql-config.js');   // v2026-09-25: setting local-config.json se (PC Doctor)
SQL_CONFIG.options = { ...(SQL_CONFIG.options || {}), useUTC: false };
if (!getApps().length) initializeApp({ credential: cert(require(path.join(DIR, 'firebase-key.json'))) });
const db = getFirestore();
const UR = require('./urdu-names.js'); UR.watch(db, BUSINESS_ID, m => { try { log(m); } catch { console.log(m); } });   // v4.8
let TNW = null; try { TNW = require('./tn-wa.js')({ biz: db.collection('businesses').doc(BUSINESS_ID), log: (...a) => console.log(`[${new Date().toLocaleTimeString()}]`, ...a), FieldValue }); } catch (e) { console.log('tn-wa.js nahi chala: ' + e.message); }   // v4.16: 📦 TN WhatsApp par
let PARCHI = null; const getParchi = () => PARCHI || (PARCHI = require('./nt-parchi.js').make({ dir: DIR, width: PRINT_WIDTH, dots: 512 }));
const biz = db.collection('businesses').doc(BUSINESS_ID);
let DOB = null; try { DOB = require('./dobara-ok.js')(biz); } catch (e) { log('dobara-ok.js nahi mili — purchase ki dobara parchi band: ' + e.message); }   // v4.26
const trCol = biz.collection('transferJobs'), prCol = biz.collection('printJobs'), poCol = biz.collection('postJobs');
const khataCol = biz.collection('blueKhata'), linksCol = biz.collection('posLinks'), billsCol = biz.collection('posBills');

let pool = null;
async function getPool() { if (pool && pool.connected) return pool; pool = await new sql.ConnectionPool(SQL_CONFIG).connect(); return pool; }
const r2 = n => Math.round((Number(n) || 0) * 100) / 100;
const r3 = n => Math.round((Number(n) || 0) * 1000) / 1000;
const n = v => Number(v || 0).toLocaleString('en-PK', { maximumFractionDigits: 3 });
const clip = (s, k) => String(s ?? '').slice(0, k);

// ---------- STOCK TRANSFER ----------
async function branchNames(p) {
  const r = await p.request().query('SELECT BranchID, BranchName FROM dbo.Branch');
  const map = {}; r.recordset.forEach(x => { map[x.BranchID] = String(x.BranchName || '').trim(); }); return map;
}
async function createTransfer(j) {
  const p = await getPool();
  const from = Number(j.from), to = Number(j.to);
  if (!from || !to || from === to) throw new Error('Godam sahi chunein (se / ko alag hon)');
  const names = await branchNames(p);
  if (!names[from] || !names[to]) throw new Error('Godam POS mein nahi mila');
  const lines = Array.isArray(j.lines) ? j.lines : [];
  if (!lines.length) throw new Error('Koi item nahi');
  const rows = [];
  for (const l of lines) {
    const itemId = Number(l.itemId), qty = r3(l.qty);
    l._ui = { ctn: Number(l.ctn) || 0, pcs: Number(l.pcs) || 0, pack: Number(l.pack) || 0, cName: l.cName, uName: l.uName, ...(Array.isArray(l.pk) && l.pk.length ? { pk: l.pk.filter(p => Number(p.z) > 0 && Number(p.n) > 0).slice(0, 8) } : {}) };   // v4.9: 📦 packet
    if (!itemId || !(qty > 0)) throw new Error('Item / tadad ghalat');
    const r = (await p.request().input('i', sql.Int, itemId).input('b', sql.Int, from).query(
      `SELECT i.ItemName, ISNULL(r.CurrStock,0) AS Stock, ISNULL(NULLIF(r.PurchaseRate,0), i.PurchaseRate) AS PRate, ISNULL(NULLIF(r.SaleRate,0), i.SaleRate) AS SRate,
              (SELECT COUNT(*) FROM dbo.ItemBranchRate WHERE ItemID = @i AND BranchID = ${to}) AS HasTo
       FROM dbo.Items i LEFT JOIN dbo.ItemBranchRate r ON r.ItemID = i.ItemID AND r.BranchID = @b WHERE i.ItemID = @i`)).recordset[0];
    if (!r) throw new Error('Item POS mein nahi mila (ID ' + itemId + ')');
    const name = String(r.ItemName).trim();
    // POS ka qanoon: GODAM (branch 1 ke ilawa) mein stock kam ho to nahi
    if (from !== 1 && Number(r.Stock) < qty - 0.0005) throw new Error(`${name}: ${names[from]} mein stock ${n(r.Stock)}, chahiye ${n(qty)}`);
    if (!Number(r.HasTo)) {
      // "ko" godam mein item ka record na ho to POS ki tarah bana do (stock 0) — warna procedure ka Update kuch nahi badalta
      await p.request().input('i', sql.Int, itemId).input('t', sql.Int, to).input('f', sql.Int, from).query(
        `INSERT INTO dbo.ItemBranchRate (BranchID, ItemID, SaleRate, SaleRate2, SaleRate3, SaleRateSize, CurrStock, PurchaseRate, PackQty, SaleRate2Size)
         SELECT @t, i.ItemID, ISNULL(r.SaleRate, i.SaleRate), ISNULL(r.SaleRate2, i.SaleRate2), ISNULL(r.SaleRate3, i.SaleRate3), ISNULL(r.SaleRateSize, i.SaleRateSize), 0,
                ISNULL(r.PurchaseRate, i.PurchaseRate), ISNULL(r.PackQty, i.PackQty), ISNULL(r.SaleRate2Size, i.SaleRate2Size)
         FROM dbo.Items i LEFT JOIN dbo.ItemBranchRate r ON r.ItemID = i.ItemID AND r.BranchID = @f WHERE i.ItemID = @i`);
    }
    rows.push({ itemId, name, qty, prate: r2(r.PRate), srate: r2(r.SRate), ...l._ui });
  }
  const cogs = r2(rows.reduce((s, x) => s + x.qty * x.prate, 0));
  const mark = 'BK-APP ' + j.id;
  const tx = new sql.Transaction(p);
  await tx.begin();
  try {
    const now = new Date();
    await new sql.Request(tx)
      .input('TransferID', sql.Int, 0).input('FromBranchID', sql.Int, from).input('ToBranchID', sql.Int, to)
      .input('TransferNo', sql.VarChar(50), '').input('TransferDate', sql.DateTime, now)
      .input('Description', sql.VarChar(150), clip(j.note || 'Transfer (app)', 150))
      .input('CreatedBy', sql.Int, CREATED_BY).input('CreatedOn', sql.DateTime, now)
      .input('UpdatedBy', sql.Int, 0).input('UpdatedOn', sql.DateTime, now)
      .input('Remarks', sql.VarChar(150), clip(j.byName ? 'App: ' + j.byName : 'App', 150))
      .input('SystemNotes', sql.VarChar(1000), `Created By: Blue Khata app On: ${now.toLocaleString('en-PK')} [${mark}]`)
      .input('COGS', sql.Float, cogs).input('DocumentNo', sql.Int, 0).input('DocumentType', sql.VarChar(5), '')
      .execute('dbo.usp_StockTransfer_InsertUpdate');
    const h = (await new sql.Request(tx).input('m', sql.VarChar(1000), '%[' + mark + ']%').query(
      'SELECT TOP 1 TransferID, TransferNo FROM dbo.StockTransfer WHERE SystemNotes LIKE @m ORDER BY TransferID DESC')).recordset[0];
    if (!h) throw new Error('Transfer header nahi bana');
    for (const x of rows) {
      await new sql.Request(tx)
        .input('TransferDetailID', sql.Int, 0).input('TransferID', sql.Int, h.TransferID).input('ItemID', sql.Int, x.itemId)
        .input('Qty', sql.Float, x.qty).input('Rate', sql.Float, x.srate).input('TransferRate', sql.Float, x.prate)
        .execute('dbo.usp_StockTransferDetail_InsertUpdate');
    }
    await tx.commit();
    await addBaqi(p, rows, from, to);   // v4.2: har item ka baqi stock (se / ko) — usi parchi par chhapta hai
    return { transferId: h.TransferID, transferNo: String(h.TransferNo).trim(), from: names[from], to: names[to], rows, cogs, at: now };
  } catch (e) { try { await tx.rollback(); } catch {} throw e; }
}
// v4.2: transfer ke BAAD dono godam ka taza stock (POS ItemBranchRate.CurrStock) har row mein daal do: baqiFrom / baqiTo
async function addBaqi(p, rows, from, to) {
  for (const x of rows) {
    try {
      const q = (await p.request().input('i', sql.Int, x.itemId).input('f', sql.Int, from).input('t', sql.Int, to).query(
        `SELECT (SELECT ISNULL(CurrStock,0) FROM dbo.ItemBranchRate WHERE ItemID = @i AND BranchID = @f) AS F,
                (SELECT ISNULL(CurrStock,0) FROM dbo.ItemBranchRate WHERE ItemID = @i AND BranchID = @t) AS T`)).recordset[0] || {};
      x.baqiFrom = r3(q.F); x.baqiTo = r3(q.T);
    } catch (e) { log('Baqi stock nahi mila (' + x.name + '): ' + e.message); }
  }
}
// 2026-10-18: 🔧 DELETE procedure ka parameter naam POS se khud parho (pehle '@i' / '@s' bhejte the -> "expects parameter '@TransferID'")
async function execById(p, proc, id) {
  const ps = (await p.request().input('n', sql.NVarChar(200), proc).query('SELECT name FROM sys.parameters WHERE object_id = OBJECT_ID(@n) ORDER BY parameter_id')).recordset.map(r => String(r.name || '').replace(/^@/, ''));
  if (!ps.length) throw new Error(proc + ' — POS mein parameter nahi mile');
  return p.request().input(ps[0], sql.Int, id).execute(proc);
}
// v4.30: edit se pehle — naya note ban sakta hai? (ghalti = Error, purana note chhua nahi jata)
async function editCheck(j) {
  const p = await getPool(), id = Number(j.transferId), from = Number(j.from), to = Number(j.to), names = await branchNames(p);
  const h = (await p.request().input('i', sql.Int, id).query('SELECT FromBranchID, ToBranchID, SystemNotes FROM dbo.StockTransfer WHERE TransferID = @i')).recordset[0];
  if (!h) throw new Error('Transfer note POS mein nahi mila (pehle se hata hua?)');
  if (!from || !to || from === to || !names[from] || !names[to]) throw new Error('Godam sahi chunein (se / ko alag hon)');
  const need = new Map(); for (const l of Array.isArray(j.lines) ? j.lines : []) { const i = Number(l.itemId), q = r3(l.qty); if (!i || !(q > 0)) throw new Error('Item / tadad ghalat'); need.set(i, r3((need.get(i) || 0) + q)); }
  if (!need.size) throw new Error('Koi item nahi');
  const was = new Map((await p.request().input('i', sql.Int, id).query('SELECT ItemID, SUM(Qty) AS Q FROM dbo.StockTransferDetail WHERE TransferID = @i GROUP BY ItemID')).recordset.map(r => [Number(r.ItemID), Number(r.Q) || 0]));
  for (const [i, q] of need) {
    const r = (await p.request().input('i', sql.Int, i).input('b', sql.Int, from).query('SELECT i.ItemName, ISNULL(r.CurrStock,0) AS Stock FROM dbo.Items i LEFT JOIN dbo.ItemBranchRate r ON r.ItemID = i.ItemID AND r.BranchID = @b WHERE i.ItemID = @i')).recordset[0];
    if (!r) throw new Error('Item POS mein nahi mila (ID ' + i + ')'); if (from === 1) continue;
    const w = was.get(i) || 0, have = r3(Number(r.Stock) + (Number(h.FromBranchID) === from ? w : Number(h.ToBranchID) === from ? -w : 0));   // purana note hatne par godam mein itna hoga
    if (have < q - 0.0005) throw new Error(`${String(r.ItemName).trim()}: ${names[from]} mein stock ${n(have)}, chahiye ${n(q)}`);
  }
}
async function deleteTransfer(j) {
  const p = await getPool();
  const id = Number(j.transferId);
  const h = (await p.request().input('i', sql.Int, id).query('SELECT TransferID, TransferNo, SystemNotes, TransferDate FROM dbo.StockTransfer WHERE TransferID = @i')).recordset[0];
  if (!h) throw new Error('Transfer note POS mein nahi mila (pehle se hata hua?)');
  if (!/BK-APP/.test(String(h.SystemNotes || '')) && j.force !== true) throw new Error('Yeh note POS se bana tha — POS mein hi delete karein');   // v4.7: malik (force) app se bhi
  await execById(p, 'dbo.usp_StockTransfer_Delete', id);   // 2026-10-18: @TransferID (pehle @i = error)
  return { transferNo: String(h.TransferNo).trim() };
}

// ---------- RAW ESC/POS print (sale-post jaisa) ----------
const ESC = '\x1b', GS = '\x1d';
const pad = (s, w, right) => { s = String(s ?? '').slice(0, w); return right ? s.padStart(w) : s.padEnd(w); };
const line = (l, r) => pad(l, PRINT_WIDTH - String(r).length) + r;
const ascii = s => String(s ?? '').replace(/[^\x20-\x7e]/g, '').replace(/\s+/g, ' ').trim();
function stamp(d) { const x = new Date(d); const h = x.getHours() % 12 || 12; return `${String(x.getDate()).padStart(2, '0')}-${['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][x.getMonth()]}-${x.getFullYear()} ${h}:${String(x.getMinutes()).padStart(2, '0')} ${x.getHours() < 12 ? 'am' : 'pm'}`; }
function head(title, urT, date) {   // v4.10 (2026-10-20): urT = Urdu sar-khi · date = Urdu tareekh bari (malik: har parchi par)
  const o = [ESC + '@', ESC + 'a' + '\x01', ESC + '!' + '\x30' + SHOP_NAME + ESC + '!' + '\x00', SHOP_PHONE, ESC + '!' + '\x08' + title + ESC + '!' + '\x00'];
  if (UR.isOn()) { if (urT) o.push(UR.line(urT, 44, 1)); if (date != null && date !== '' && !isNaN(new Date(date)) && UR.dateLine) o.push(UR.dateLine(date, 56)); }
  o.push(ESC + 'a' + '\x00', '-'.repeat(PRINT_WIDTH)); return o;
}
const qtyText = l => { const pk = Number(l.pack) || 0; if (pk > 1 && (Number(l.ctn) || Number(l.pcs) != null)) { const c = Number(l.ctn) || 0, p = Number(l.pcs) || 0; return (c ? n(c) + ' ' + ascii(l.cName || 'Ctn') : '') + (c && p ? ' + ' : '') + (p || !c ? n(p) + ' ' + ascii(l.uName || 'Pcs') : '') + ' (' + n(l.qty) + ')'; } return n(l.qty); };
// v4.2: stock ka matn — pack ho to "12 Ctn + 3 Pcs", warna seedha qty
const ctnPcs = (q, l) => { const pk = Number(l.pack) || 0, v = Number(q) || 0; if (pk > 1) { const c = Math.floor(v / pk + 1e-9), p = r3(v - c * pk); return (c ? n(c) + ' ' + ascii(l.cName || 'Ctn') : '') + (c && p ? ' + ' : '') + (p || !c ? n(p) + ' ' + ascii(l.uName || 'Pcs') : ''); } return n(v); };
// v4.3: har godam ki line " <godam>: <pehle> -> <baad>" (transfer se pehle aur baad ka stock). Pehle = baad + qty (jahan se nikla) /
// baad - qty (jahan gaya) — alag SQL nahi, reprint par bhi wahi. 42 chars se lamba ho to do lines: "<godam> pehle: .." / "<godam> baad : ..".
function baqiText(x, r) {
  if (x.baqiFrom == null && x.baqiTo == null) return '';
  const q = Number(x.qty) || 0, out = [];
  const one = (name, after, before) => {
    const N = ascii(name);
    if (after == null) { out.push(` ${N}: ?`.slice(0, PRINT_WIDTH)); return; }
    const b = ctnPcs(before, x), a = ctnPcs(after, x), l = ` ${N}: ${b} -> ${a}`;
    if (l.length <= PRINT_WIDTH) out.push(l);
    else out.push(` ${N} pehle: ${b}`.slice(0, PRINT_WIDTH), ` ${N} baad : ${a}`.slice(0, PRINT_WIDTH));   // godam ka naam kabhi na gire
  };
  one(r.from, x.baqiFrom, x.baqiFrom == null ? null : r3(Number(x.baqiFrom) + q));
  one(r.to, x.baqiTo, x.baqiTo == null ? null : r3(Number(x.baqiTo) - q));
  return out.join('\r\n');
}
// v4.11 (2026-10-21): malik — "har item ke aage hi us ka piece aaye, upar neeche nahi": packet wale item ki pehli line = naam + "250 gm x 15 packet"
//   (mota, ek hi line). Lamba ho to naam chhota (kam az kam 14 harf), phir bhi na aaye to baqi packet agli line par daayein. POS ka wazan Urdu naam ke baad chhota.
function pkNameLines(nm, pkL) {
  const B0 = ESC + '!' + '\x08', B1 = ESC + '!' + '\x00', pk = pkL.map(p => `${ascii(p.nm || n(p.z))} x ${n(p.n)}`), all = pk.join(' + ') + ' packet';
  if (nm.length + 1 + all.length <= PRINT_WIDTH) return [B0 + pad(nm, PRINT_WIDTH - all.length) + all + B1];
  const first = pk[0] + (pk.length > 1 ? ' +' : ' packet'), room = PRINT_WIDTH - first.length - 1;
  if (room >= 14) { const out = [B0 + pad(nm.length > room ? nm.slice(0, room - 1) + '.' : nm, PRINT_WIDTH - first.length) + first + B1]; if (pk.length > 1) { const rest = pk.slice(1).join(' + ') + ' packet'; out.push(B0 + pad('', Math.max(0, PRINT_WIDTH - rest.length)) + rest.slice(0, PRINT_WIDTH) + B1); } return out; }
  return [B0 + nm.slice(0, PRINT_WIDTH) + B1, B0 + pad('', Math.max(0, PRINT_WIDTH - all.length)) + all.slice(0, PRINT_WIDTH) + B1];
}
// v4.16: 🧾 table ki qatar ki tadad — {q bari, q2 neeche chhoti, pkl doosri English line (kai packet size), pk packet ki likhai}
function tqOf(x) {
  const pkL = Array.isArray(x.pk) && x.pk.length ? x.pk.filter(p => Number(p.n) > 0) : null;
  if (pkL && pkL.length) { const pt = pkL.map(p => `${ascii(p.nm || n(p.z))} x ${n(p.n)}`).join(' + '), tot = pkL.reduce((s, p) => s + (Number(p.n) || 0), 0), one = pkL.length === 1;
    return { q: n(tot) + ' pkt', q2: one ? ascii(pkL[0].nm || n(pkL[0].z)) : '', pkl: one ? '' : pt, pk: pt, w: n(tot) + ' pkt' + (one ? ' (' + ascii(pkL[0].nm || n(pkL[0].z)) + ')' : '') }; }
  const pk = Number(x.pack) || 0, cn = ascii(x.cName || 'Ctn'), un = ascii(x.uName || 'Pcs');
  if (pk > 1) {
    let c = Number(x.ctn) || 0, p = Number(x.pcs) || 0;
    if (!c && !p) { const v = Number(x.qty) || 0; c = Math.floor(v / pk + 1e-9); p = r3(v - c * pk); }
    const q = c ? n(c) + ' ' + cn : n(p) + ' ' + un, q2 = c && p ? '+ ' + n(p) + ' ' + un : '';
    return { q, q2, pkl: '', pk: '', w: q + (q2 ? ' ' + q2 : '') };
  }
  const q = n(x.qty) + (ascii(x.uName) && !/^pcs$/i.test(ascii(x.uName)) ? ' ' + ascii(x.uName) : '');
  return { q, q2: '', pkl: '', pk: '', w: q };
}
// v4.16: stock (minus bhi) ka matn — "3 Ctn + 2 Pcs" / "-10 Ctn"
const bachaTxt = (v, l) => { const x = Number(v); if (!Number.isFinite(x)) return ''; return x < 0 ? '-' + ctnPcs(-x, l) : ctnPcs(x, l); };
function transferText0(r, note, reprint) {
  const out = head('STOCK TRANSFER NOTE', 'اسٹاک ٹرانسفر نوٹ', r.at);
  out.push(line('STN No: ' + r.transferNo, stamp(r.at)));
  { const c = String(r.transferNo || '').replace(/[^\x20-\x7e]/g, '').trim(); if (c) out.push(ESC + 'a' + '\x01' + GS + 'h' + '\x50' + GS + 'w' + '\x02' + GS + 'H' + '\x02' + GS + 'k' + '\x49' + String.fromCharCode(c.length + 2) + '{B' + c + '\n' + ESC + 'a' + '\x00'); }   // v4.1: barcode (CODE128) — app ka 🧾 Transfer check scan
  out.push(`Se : ${ascii(r.from)}`, `Ko : ${ascii(r.to)}`);
  if (r.pos) out.push('(POS se bana note)');   // v4.4
  if (note) { if (UR.note) { const u = UR.note(note, 50, 'نوٹ'); if (u) out.push(u); } out.push(ESC + 'a' + '\x00' + 'Note: ' + ascii(note).slice(0, PRINT_WIDTH - 6)); }   // v4.10: 📝 Note Urdu bara (AI)
  out.push(UR.row({ k: 1, e: 'ITEM', q: 'TADAD' }));   // v4.16: 🧾 table (sar-khi kaali patti)
  for (const x of r.rows) {
    const t = tqOf(x), ur = UR.item ? UR.item(x.itemId, x.name) : UR.get(x.itemId);   // v4.8 / v4.12: Urdu naam (na ho to bina AI Urdu)
    out.push(UR.row({ k: 2, u: ur || '', e: ascii(x.name) + (t.pkl ? '\n' + t.pkl : ''), q: t.q, q2: t.q2 }));   // v4.16: Urdu upar · English neeche · moti lakeer · tadad aage (stock pehle -> baad ab WhatsApp par)
  }
  out.push(line('Items: ' + r.rows.length, 'Kul POS: ' + n(r.rows.reduce((s, x) => s + (Number(x.qty) || 0), 0))));
  { const kp = r.rows.reduce((s, x) => s + (Array.isArray(x.pk) ? x.pk.reduce((t, p) => t + (Number(p.n) || 0), 0) : 0), 0); if (kp) out.push(line('', 'Kul packet: ' + n(kp))); }   // v4.9
  if (reprint) {
    out.push('', ESC + 'a' + '\x01', ESC + '!' + '\x30' + 'DOBARA PRINT (' + reprint.n + ')' + ESC + '!' + '\x00', ESC + 'a' + '\x00');
    if (UR.note && reprint.reason) { const u = UR.note(reprint.reason, 44, 'وجہ'); if (u) out.push(u); }   // v4.10: 📝 Wajah Urdu (AI)
    out.push(ESC + 'a' + '\x00' + 'Wajah: ' + ascii(reprint.reason).slice(0, PRINT_WIDTH - 7), stamp(reprint.at) + (reprint.by ? ' · ' + ascii(reprint.by) : ''));
  }
  out.push('', 'Dastakhat (nikala): ____________', '', 'Dastakhat (mila):   ____________', '', GS + 'V' + '\x42' + '\x00');   // 2026-10-27: kaghaz kam
  return out.join('\r\n');
}
// v4.32 (2026-12-31): 🧻 CHHOTI PARCHI — malik ki photo ("paper BHT zyaya ho Raha ha"), namoona 1 ka OK: 3 item ~19 cm -> ~9. Item + tadad ki likhai wahi naap.
//   Upar: unwan | Urdu tareekh · number + waqt | barcode (📷 Transfer check isi ko scan karta hai) · "Se -> Ko" ek moti line · note English | Urdu · table (Urdu upar, English neeche)
//   · kaali patti "N ITEM | N CTN + N PCS". Hata: dukan ka naam + phone, English unwan, doosri tareekh, ITEM / TADAD patti, 'Kul POS', dono dastakhat.
//   Dobara print / badla hua note = kaali patti upar hi. old = is note ki jagah bana (edit).
function trKul(rows) {   // app ke tnnSum jaisa: carton / piece / kg / packet alag alag (jama kabhi nahi milate)
  const m = new Map(), add = (u, v) => { v = Number(v) || 0; if (v) m.set(u, r3((m.get(u) || 0) + v)); };
  for (const x of rows) {
    const pk = Array.isArray(x.pk) ? x.pk.filter(p => Number(p.n) > 0) : []; if (pk.length) { for (const p of pk) add('PACKET', p.n); continue; }
    const pack = Number(x.pack) || 0, un = (ascii(x.uName) || 'Pcs').toUpperCase(), q = Number(x.qty) || 0;
    if (pack > 1) { let c = Number(x.ctn) || 0, p = Number(x.pcs) || 0; if (!c && !p) { c = Math.floor(q / pack + 1e-9); p = r3(q - c * pack); } add((ascii(x.cName) || 'Ctn').toUpperCase(), c); add(un, p); } else add(un, q);
  }
  const K = [...m.keys()].sort((a, b) => (a === 'PACKET') - (b === 'PACKET')); return K.map(u => n(m.get(u)) + ' ' + u).join(' + ');
}
// note ka English hissa: Urdu saath hai to lafz hi kaafi; akele hindse ("5") bina naam ke tadad lagte hain — Urdu note ke hindse dobara nahi, warna 'Note:' saath
const enNote = (t, lab, max) => { const a = ascii(t).slice(0, max); if (!a) return ''; if (/[a-z]/i.test(a)) return UR.isOn() ? a : lab + a; return /[\u0600-\u06ff]/.test(String(t)) ? '' : lab + a; };
// kai packet size: '250 gm x 4 + 500 gm x 4' — size aur ginti kabhi alag line par nahi (godam wala isi se ginta hai); 27 harf = khane ki chauraai
const pkSplit = t => { const out = []; for (const p of String(t || '').split(' + ').filter(Boolean)) { const l = out[out.length - 1]; if (l != null && (l + ' + ' + p).length <= 27) out[out.length - 1] = l + ' + ' + p; else out.push(p); } return out.map((l, i) => i < out.length - 1 && (l + ' +').length <= 27 ? l + ' +' : l); };
const nmOf = t => /[\u0600-\u06ff]/.test(String(t || '')) && !/[a-z]/i.test(String(t || '')) ? '' : ascii(t);   // sirf Urdu naam ("… 2") = angrezi mein akela hindsa nahi
function transferText(r, note, reprint, old) {
  if (!UR.lay) return transferText0(r, old ? (note ? note + ' · ' : '') + 'EDIT (purana ' + old + ')' : note, reprint);   // urdu-names purani ho to purani parchi
  const C = ESC + 'a\x01', L0 = ESC + 'a\x00', B = t => ESC + '!\x08' + t + ESC + '!\x00', big = t => ESC + '!\x30' + t + ESC + '!\x00', rv = t => GS + 'B\x01' + t + GS + 'B\x00';
  const no = String(r.transferNo || '').replace(/[^\x20-\x7e]/g, '').trim(), st = stamp(r.at), sh = v => stamp(v).replace(/-\d{4} /, ' '), on = UR.isOn(), out = [ESC + '@' + L0];
  const okD = r.at != null && r.at !== '' && !isNaN(new Date(r.at)), ud = on && okD && UR.dateUr ? UR.dateUr(r.at).t : '';
  out.push(UR.lay({ g: 8, c: [{ t: on ? 'ٹرانسفر نوٹ' : 'TRANSFER NOTE', px: on ? 34 : 21, sy: on ? 1 : 1.7, w: 170, mn: 22 }, { c: 1, t: ud || st.split(' ')[0], px: ud ? 40 : 21, sy: ud ? 1 : 1.7, sx: ud ? 1 : 1.35, w: 324, mn: 26 }], x: C + B('STOCK TRANSFER NOTE') + '\r\n' + L0 + line('STN No: ' + no, st) }));
  out.push(UR.lay({ g: 10, s: 9, c: [{ t: no + (r.pos ? ' POS' : ''), px: 30, w: 240, mn: 18 }, { t: sh(r.at), px: 21, w: 240 }, { c: 1, y: 'b', t: no, px: 56, sx: 2 }],
    x: no ? C + GS + 'h\x50' + GS + 'w\x02' + GS + 'H\x02' + GS + 'k\x49' + String.fromCharCode(no.length + 2) + '{B' + no + '\n' + L0 + (r.pos ? '(POS se bana note)' : '') : '' }));   // v4.1: barcode (CODE128) — app ka 🧾 Transfer check scan · v4.4: POS mein bana
  if (old) out.push(UR.lay({ inv: 1, h: 38, g: 8, c: [{ t: 'BADLA HUA NOTE', px: 21, sx: 1.2, sy: 1.2 }, { c: 1, t: 'purana ' + ascii(old), px: 21 }], x: L0 + rv(' BADLA HUA NOTE - purana ' + ascii(old) + ' ') }));   // v4.7: edit
  if (reprint) {
    const wj = String(reprint.reason || '').replace(/\s+/g, ' ').trim(), by = ascii(reprint.by);
    out.push(UR.lay({ inv: 1, h: 38, g: 8, c: [{ t: 'DOBARA PRINT ' + reprint.n, px: 21, sx: 1.2, sy: 1.2 }, { c: 1, t: sh(reprint.at) + (by ? ' ' + by : ''), px: 21, w: 290, mn: 15 }], x: C + big('DOBARA PRINT (' + reprint.n + ')') + '\r\n' + L0 + stamp(reprint.at) + (by ? ' ' + by : '') }));
    if (wj) out.push(UR.lay({ g: 8, rf: 1, c: [{ t: enNote(wj, 'Wajah: ', 84), px: 21, mn: 18 }], nt: { t: wj, px: 35, lab: 'وجہ', c: 1, mn: 28 }, x: L0 + 'Wajah: ' + ascii(wj).slice(0, PRINT_WIDTH - 7) }));   // v4.10: 📝 Wajah Urdu (AI)
  }
  out.push(UR.lay({ g: 8, c: [{ t: ascii(r.from) + ' -> ' + ascii(r.to), px: 21, sx: 1.35, sy: 1.7, mn: 19 }], x: L0 + 'Se : ' + ascii(r.from) + '\r\nKo : ' + ascii(r.to) }));
  if (note) out.push(UR.lay({ g: 8, rf: 1, c: [{ t: enNote(note, 'Note: ', 200), px: 21, mn: 18 }], nt: { t: String(note), px: 38, lab: 'نوٹ', c: 1, mn: 30 }, x: ascii(note) ? L0 + 'Note: ' + ascii(note).slice(0, PRINT_WIDTH - 6) : '' }));   // v4.10: 📝 Note Urdu (AI)
  out.push(UR.lay({ k: 2, h: 3, x: '-'.repeat(PRINT_WIDTH) }));
  for (const x of r.rows) {
    const t = tqOf(x), nm = nmOf(x.name), ur = (UR.item ? UR.item(x.itemId, x.name) : UR.get(x.itemId)) || (nm ? '' : String(x.name || ''));   // v4.8 / v4.12: Urdu naam (na ho to bina AI Urdu)
    out.push(UR.lay({ k: 1, h: 44, c: [{ t: ur, px: 31, w: 325, mn: 31 }, { t: nm || (ur ? '' : 'Item ' + x.itemId), px: 21, w: 325, mn: 21 }, ...pkSplit(t.pkl).map(p => ({ t: p, px: 21, w: 325, mn: 18 })), { c: 1, t: t.q, px: 31, w: 144, mn: 15 }, { c: 1, t: t.q2, px: 18, w: 144, mn: 12 }],
      tr: { u: ur, e: nm + (t.pkl ? '\n' + t.pkl : ''), q: t.q, q2: t.q2 }, x: UR.rowPlain({ k: 2, e: (nm || 'Item ' + x.itemId) + (t.pkl ? '\n' + t.pkl : ''), q: t.q, q2: t.q2 }).join('\r\n') }));   // v4.16: Urdu upar · English neeche · moti lakeer · tadad aage
  }
  const N = r.rows.length, kul = trKul(r.rows);
  out.push(UR.lay({ inv: 1, h: 38, p: 5, c: [{ t: N + ' ITEM', px: 21 }, { c: 1, t: kul, px: 21, w: 380, mn: 15 }], x: kul.length <= 30 ? L0 + rv(line(' ' + N + ' ITEM', kul + ' ')) : L0 + rv(line(' ' + N + ' ITEM', ' ')) + '\r\n' + kul }));
  out.push(GS + 'V\x42\x00');
  return out.join('\r\n');
}
// v4.16: 📦📲 TN WhatsApp par — rows [[English, Urdu, tadad, packet, godam ka bacha]] · bacha SIRF godam wali taraf (malik: Noor Traders ka nahi)
function tnWa(r, fId, tId, note, old) {   // old (v4.30) = is note ki jagah bana
  try {
    if (!TNW || !r || !r.transferId) return;
    const shopN = nm => /noor/i.test(String(nm || '')) && !/godam/i.test(String(nm || ''));
    const gSide = !shopN(r.from) ? 'f' : !shopN(r.to) ? 't' : 'f', gn = gSide === 'f' ? r.from : r.to;
    const rows = r.rows.map(x => { const t = tqOf(x), b = gSide === 'f' ? x.baqiFrom : x.baqiTo, ur = UR.item ? UR.item(x.itemId, x.name) : UR.get(x.itemId); return [ascii(x.name), ur || '', t.w, t.pk, b == null ? '' : bachaTxt(b, x)]; });
    TNW.onNew({ key: 'T' + r.transferId, id: r.transferId, no: r.transferNo, f: Number(fId) || 0, t: Number(tId) || 0, fn: ascii(r.from), tnm: ascii(r.to), at: r.at instanceof Date ? r.at.getTime() : Number(r.at) || Date.now(), rows, gn: ascii(gn), note, ...(old ? { old: String(old) } : {}) }).catch(e => log('TN WhatsApp masla: ' + e.message));
  } catch (e) { log('TN WhatsApp masla: ' + e.message); }
}
// ---------- v4.33: 🧾 EK PARCHI (WhatsApp '+p') ----------
// note abhi POS mein kaisa hai -> {id, no, j (transferJobs id), f, t, at, rows} | null (cancel). x = {id, no, j}
async function jamaNote(p, x) {
  let id = Number(x.id) || 0, jb = String(x.j || ''); 
  for (let k = 0; id && k < 8; k++) {
    const h = (await p.request().input('i', sql.Int, id).query('SELECT TransferID, FromBranchID, ToBranchID FROM dbo.StockTransfer WHERE TransferID = @i')).recordset[0];
    if (h) {
      const d = await posNoteData(p, id), j = jb ? (await trCol.doc(jb).get()).data() || {} : {}, L = Number(j.transferId) === id && Array.isArray(j.lines) ? j.lines : [], rows = [], left = new Map(d.r.rows.map(r => [Number(r.itemId), r]));
      for (const l of L) { const i = Number(l.itemId), r = left.get(i); if (!r) continue; left.delete(i); const A = L.filter(z => Number(z.itemId) === i), same = Math.abs(r3(A.reduce((t, z) => t + (Number(z.qty) || 0), 0)) - r.qty) < 0.0005;   // tadad POS wali; carton / packet ka size hukum se, sirf jab tadad wohi ho
        rows.push(same && A.length === 1 ? { ...r, pack: Number(l.pack) || 0, ctn: Number(l.ctn) || 0, pcs: Number(l.pcs) || 0, cName: l.cName || r.cName, uName: l.uName || r.uName, ...(Array.isArray(l.pk) && l.pk.length ? { pk: l.pk.filter(z => Number(z.z) > 0 && Number(z.n) > 0) } : {}) } : r); }
      return { id, no: d.r.transferNo, j: jb, f: Number(h.FromBranchID), t: Number(h.ToBranchID), from: d.r.from, to: d.r.to, rows: [...rows, ...left.values()] };
    }
    let nx = 0; const q = await trCol.where('oldId', '==', id).limit(10).get(); q.forEach(s => { const j = s.data() || {}; if (j.op === 'edit' && j.status === 'done' && Number(j.transferId) > nx) { nx = Number(j.transferId); jb = s.id; } }); id = nx;
  }
  return null;
}
// ek item = ek line. Packet wali aur khuli tadad alag line (wazan kabhi nahi milate)
function jamaJor(N) {
  const S = new Map(); for (const d of N) { const k = d.f + '|' + d.t; if (!S.has(k)) S.set(k, { from: d.from, to: d.to, m: new Map() }); const m = S.get(k).m;
    for (const r of d.rows) { const pk = Array.isArray(r.pk) && r.pk.length ? r.pk : null, key = r.itemId + (pk ? 'p' : 'q'), c = pk ? pk.reduce((t, z) => t + (Number(z.n) || 0), 0) : 0, hi = pk ? n(c) : tqOf(r).w; let a = m.get(key);
      if (!a) { m.set(key, a = { ...r, ...(pk ? { pk: pk.map(z => ({ ...z })) } : {}), parts: [hi], pj: d.pj ? [[d.pj, hi]] : [] }); continue; }
      if (d.pj) a.pj.push([d.pj, hi]); a.parts.push(hi); a.qty = r3(a.qty + r.qty); a.ctn = (Number(a.ctn) || 0) + (Number(r.ctn) || 0); a.pcs = r3((Number(a.pcs) || 0) + (Number(r.pcs) || 0));
      if (pk) for (const z of pk) { const o = a.pk.find(y => Number(y.z) === Number(z.z)); if (o) o.n = Number(o.n) + Number(z.n); else a.pk.push({ ...z }); } } }
  return [...S.values()].map(s => ({ from: s.from, to: s.to, rows: [...s.m.values()] }));
}
const jamaSig = N => require('crypto').createHash('md5').update(N.map(d => d.id + ':' + d.rows.map(r => r.itemId + '=' + r.qty).sort().join(',')).sort().join('|')).digest('hex').slice(0, 16);
// o = {no, at, notes: [note number], sec: jamaJor, who, rep (dobara), old: [{no, full, n}]}
function jamaText(o) {
  const C = ESC + 'a\x01', L0 = ESC + 'a\x00', big = t => ESC + '!\x30' + t + ESC + '!\x00', rv = t => GS + 'B\x01' + t + GS + 'B\x00', on = UR.isOn(), N = o.notes.length, st = stamp(o.at), sh = st.replace(/-\d{4} /, ' '), ud = on && UR.dateUr ? UR.dateUr(o.at).t : '', out = [ESC + '@' + L0];
  const row = c => out.push(UR.lay(c)), patti = (en, ur, ro) => row({ inv: 1, h: on ? 50 : 38, g: 8, p: 4, c: [{ t: on ? en : en + ro, px: 21, w: on ? 262 : 490, mn: 15 }, ...(on ? [{ c: 1, t: ur, px: 30, w: 226, mn: 20 }] : [])], x: L0 + rv(' ' + en + ro + ' ') });
  row({ g: 8, c: [{ t: on ? 'اکٹھا ٹرانسفر نوٹ' : 'SAB NOTE KI EK PARCHI', px: on ? 36 : 21, w: on ? 230 : 330, mn: on ? 24 : 15 }, { c: 1, t: ud || st.split(' ')[0], px: ud ? 38 : 21, w: ud ? 262 : 170, mn: ud ? 26 : 15 }], x: C + big('EK PARCHI ' + o.no) + '\r\n' + L0 + line(N + ' NOTE KI EK PARCHI', st) });
  row({ g: 10, s: 9, c: [{ t: o.no, px: 30, w: 240, mn: 18 }, { t: sh + (o.who ? ' ' + ascii(o.who) : ''), px: 21, w: 250, mn: 14 }, { c: 1, y: 'b', t: o.no, px: 56, sx: 2 }], x: C + GS + 'h\x50' + GS + 'w\x02' + GS + 'H\x02' + GS + 'k\x49' + String.fromCharCode(o.no.length + 2) + '{B' + o.no + '\n' + L0 });
  if (o.rep) row({ inv: 1, h: 38, g: 8, c: [{ t: 'DOBARA PRINT', px: 21, sx: 1.2, sy: 1.2 }, { c: 1, t: sh, px: 21 }], x: C + big('DOBARA PRINT') + L0 });
  patti(N + ' NOTE KI EK PARCHI', 'مال ایک ہی دفعہ دیں', ', MAAL EK DAFA DEIN');
  for (const v of o.old || []) { if (v.full) patti('PEHLE WALI ' + v.no, 'وہ پرچی پھاڑ دیں', ' PHAAR DEIN'); else patti(v.no + ' KE ' + v.n + ' NOTE BHI HAIN', 'وہ مال دوبارہ نہ دیں', ', DOBARA NA DEIN'); }
  o.sec.forEach((s, k) => {
    row({ g: 8, c: [{ t: ascii(s.from) + ' -> ' + ascii(s.to), px: 21, sx: 1.35, sy: 1.7, mn: 19 }], x: L0 + 'Se : ' + ascii(s.from) + '\r\nKo : ' + ascii(s.to) }); row({ k: 2, h: 3, x: '-'.repeat(PRINT_WIDTH) });
    for (const x of s.rows) { const t = tqOf(x), nm = nmOf(x.name), ur = (UR.item ? UR.item(x.itemId, x.name) : UR.get(x.itemId)) || (nm ? '' : String(x.name || '')), pr = x.parts.length > 1 ? x.parts.length + ' NOTE: ' + x.parts.join(x.parts.some(z => z.includes('+')) ? ' | ' : ' + ') : '', pz = [...new Set((x.pj || []).map(z => z[0]))].map(k => { const A = x.pj.filter(z => z[0] === k).map(z => z[1]); return k + ' PAR THA: ' + A.join(A.some(z => z.includes('+')) ? ' | ' : ' + '); }), ex = (t.pkl ? '\n' + t.pkl : '') + (pr ? '\n' + pr : '') + pz.map(z => '\n' + z).join('');
      row({ k: 1, h: 44, c: [{ t: ur, px: 31, w: 325, mn: 31 }, { t: nm || (ur ? '' : 'Item ' + x.itemId), px: 21, w: 325, mn: 21 }, ...pkSplit(t.pkl).map(p => ({ t: p, px: 21, w: 325, mn: 18 })), ...[pr, ...pz].filter(Boolean).map(z => ({ t: z, px: 19, w: 325, mn: 15 })), { c: 1, t: t.q, px: 31, w: 144, mn: 15 }, { c: 1, t: t.q2, px: 18, w: 144, mn: 12 }],
        tr: { u: ur, e: nm + ex, q: t.q, q2: t.q2 }, x: UR.rowPlain({ k: 2, e: (nm || 'Item ' + x.itemId) + ex, q: t.q, q2: t.q2 }).join('\r\n') }); }
    const kul = trKul(s.rows), I = new Set(s.rows.map(r => r.itemId)).size; row({ inv: 1, h: 38, p: 5, g: k < o.sec.length - 1 ? 14 : 8, c: [{ t: I + ' ITEM', px: 21 }, { c: 1, t: kul, px: 21, w: 380, mn: 15 }], x: kul.length <= 30 ? L0 + rv(line(' ' + I + ' ITEM', kul + ' ')) : L0 + rv(line(' ' + I + ' ITEM', ' ')) + '\r\n' + kul });
  });
  const nt = []; for (let i = 0; i < N; i += 4) nt.push((i ? '' : 'Note: ') + o.notes.slice(i, i + 4).join(' ')); for (const t of nt) row({ g: 4, c: [{ t, px: 21, w: 500, mn: 16 }], x: L0 + t });
  out.push(GS + 'V\x42\x00'); return out.join('\r\n');
}
async function jamaPrint(ref, j) {
  if (Date.now() - Number(j.at) > 10 * 60000) throw new Error('Yeh hukum 10 minute se purana hai');
  const p = await getPool(), N = [], gone = []; for (const x of (Array.isArray(j.notes) ? j.notes : []).slice(0, 200)) { const d = await jamaNote(p, x); if (d && d.rows.length) { if (!N.some(y => y.id === d.id)) N.push({ ...d, x: Number(x.id) }); } else gone.push(ascii(x.no) || String(x.id)); }
  let oth = 0; if (j.all) try { oth = (await p.request().input('a', sql.DateTime, new Date(Number(j.from) - 60000)).input('b', sql.DateTime, new Date(Number(j.to) || Date.now())).query("SELECT TOP 500 TransferID FROM dbo.StockTransfer WHERE ISNULL(CreatedOn, TransferDate) BETWEEN @a AND @b AND ISNULL(SystemNotes, '') NOT LIKE '%BK-APP wa%' AND ISNULL(Description, '') NOT LIKE '%sirf hisa%'")).recordset.filter(r => !N.some(d => d.id === Number(r.TransferID))).length; } catch (e) { log('ek parchi: baqi note nahi gine: ' + e.message); }
  const done = o => ref.update({ status: 'done', doneAt: Date.now(), error: FieldValue.delete(), n: N.length, no1: (N[0] && N[0].no) || '', gone, oth, ...o }), prev = Array.isArray(j.prev) ? j.prev : [];
  if (!N.length || (N.length === 1 && !j.rep)) { await done({ no: '' }); log(`🧾 Ek parchi: ${N.length} note — chhapne ki zaroorat nahi`); return; }
  const sig = jamaSig(N), same = prev.find(v => v.sig && v.sig === sig); if (same && !j.rep) { await done({ no: same.no, same: 1, sig }); log(`🧾 Ek parchi ${same.no} pehle nikal chuki — dobara nahi`); return; }
  const rep = !!(j.rep && same), at = Date.now(), cn = biz.collection('blueAccess').doc('tnJama');
  const no = rep ? same.no : 'J' + await db.runTransaction(async t => { const v = Math.max(1000, Number(((await t.get(cn)).data() || {}).n) || 0) + 1; t.set(cn, { n: v, at }, { merge: true }); return v; });
  const old = rep ? [] : prev.filter(v => v.no !== no).map(v => ({ no: ascii(v.no), full: !!v.full, n: Number(v.n) || 0 })); if (!rep) for (const d of N) { const v = prev.filter(v => Array.isArray(v.t) && v.t.map(Number).includes(d.x)).pop(); if (v) d.pj = ascii(v.no); }   // yeh note kis purani ikathi parchi par tha
  const who = [...new Set((j.notes || []).map(x => ascii(x.w)).filter(Boolean))], sec = jamaJor(N);
  const e = await sendRaw(jamaText({ no, at, notes: N.map(d => ascii(d.no).replace(/^0+/, '')), sec, who: who.length === 1 ? who[0] : '', rep, old }), 'Ek parchi ' + no); if (e) throw e;
  if (!rep) for (const d of N) if (d.j) await trCol.doc(d.j).update({ jp: FieldValue.arrayUnion(no) }).catch(() => {});
  await done({ no, sig, pAt: at, it: new Set(N.flatMap(d => d.rows.map(r => r.itemId))).size, old: old.filter(v => v.full).map(v => v.no), part: old.filter(v => !v.full).map(v => ({ no: v.no, n: v.n })) }); log(`🧾 Ek parchi ${no}: ${N.length} note, ${sec.reduce((t, s) => t + s.rows.length, 0)} line${rep ? ' (dobara)' : ''}`);
}
function purchaseText(b, entry) {
  const money = c => (Math.round((Number(c) || 0)) / 100).toLocaleString('en-PK', { maximumFractionDigits: 2 });
  const out = head('PURCHASE BILL', 'خریداری بل', b ? b.date : entry ? entry.date : null);
  if (b) {
    out.push(line('Bill No: ' + b.billNo, b.date), 'Supplier: ' + ascii(b.partyName).slice(0, PRINT_WIDTH - 10));
    out.push('-'.repeat(PRINT_WIDTH), pad('Item', 18) + pad('Qty', 8, true) + pad('Rate', 8, true) + pad('Rs', 8, true), '-'.repeat(PRINT_WIDTH));
    for (const l of b.lines || []) {
      out.push(ascii(l.name).slice(0, PRINT_WIDTH));
      out.push(pad('', 18) + pad(l.qty + ' ' + ascii(l.cName || 'Ctn'), 8, true) + pad(money(l.ctn), 8, true) + pad(money(l.total), 8, true));
    }
    out.push('-'.repeat(PRINT_WIDTH));
    if (b.discount) out.push(line('Discount:', money(b.discount)));
    if (b.tax) out.push(line('Tax:', money(b.tax)));
    out.push(ESC + 'a' + '\x02', ESC + '!' + '\x30' + 'Rs.' + money(b.net) + ESC + '!' + '\x00', ESC + 'a' + '\x00');
  } else if (entry) {
    out.push(line('Cash purchase', entry.date), 'Supplier: ' + ascii(entry.partyName || '').slice(0, PRINT_WIDTH - 10));
    if (entry.note) { if (UR.note) { const u = UR.note(entry.note, 50, 'نوٹ'); if (u) out.push(u); } out.push(ESC + 'a' + '\x00' + 'Note: ' + ascii(entry.note).slice(0, PRINT_WIDTH - 6)); }
    out.push('-'.repeat(PRINT_WIDTH), ESC + 'a' + '\x02', ESC + '!' + '\x30' + 'Rs.' + money(entry.amount) + ESC + '!' + '\x00', ESC + 'a' + '\x00');
  }
  out.push('', GS + 'V' + '\x42' + '\x00');   // 2026-10-27: kaghaz kam
  return out.join('\r\n');
}
const tdOf = () => { try { return require('./th-drv.js'); } catch { return null; } };   // 2026-11-30: 🖨 th-drv — Epson driver wala thermal = parchi tasveer ban kar driver se (RAW nahi)
setTimeout(() => { try { const TD = tdOf(); if (TD && TD.warm) TD.warm(PRINTER_NAME); } catch {} }, 5000).unref?.();   // 2026-12-31: printer ka madadgar pehle se tayyar (nayi DLL banne ka waqt pehli parchi na khaye)
function sendRaw(text, docName) {
  if (UR.hasNote ? UR.hasNote(text) : UR.NOTE && String(text).includes(UR.NOTE)) return UR.fillNotes(text, 4000).catch(() => UR.strip(text)).then(t => sendRaw(t, docName));   // v4.10: 📝 Note / Wajah Urdu (AI 4 s) pehle
  if (UR.has(text)) {   // v4.8: Urdu tasveer wali parchi — nt-parchi worker (tez). Na chale to bina Urdu purana tareeqa (parchi kabhi na ruke)
    return Promise.resolve().then(() => getParchi().sendJobs([UR.toJob(text, { font: getParchi().FONT_UR, dots: 512 })], PRINTER_NAME))
      .catch(e => (log('Urdu parchi masla: ' + e.message + ' — bina Urdu'), sendRaw(UR.strip(text), docName)));   // printer ki ghalti (Error wapas) = wahi lautao, dobara mat chhapo
  }
  const TD = tdOf(); if (TD && TD.isDrv(PRINTER_NAME)) return TD.sendText(text, PRINTER_NAME, docName);   // 2026-11-30
  const file = path.join(DIR, 'transfer-print.bin');
  fs.writeFileSync(file, Buffer.from(text, 'binary'));
  const ps = `
$ErrorActionPreference='Stop'
$name='${PRINTER_NAME.replace(/'/g, "''")}'
$bytes=[System.IO.File]::ReadAllBytes('${file.replace(/'/g, "''")}')
# 2026-10-02 TEZ PRINT: C# helper ek dafa RawCached.dll mein compile, phir har print par sirf load (pehle har dafa compile = 3-8 sec)
$dll=Join-Path (Split-Path -Parent $MyInvocation.MyCommand.Path) 'RawCached.dll'
if(!(Test-Path $dll)){ Add-Type -TypeDefinition @"
using System;using System.IO;using System.Runtime.InteropServices;
public class RawCached{
 [StructLayout(LayoutKind.Sequential,CharSet=CharSet.Unicode)] public struct DI{[MarshalAs(UnmanagedType.LPWStr)]public string n;[MarshalAs(UnmanagedType.LPWStr)]public string o;[MarshalAs(UnmanagedType.LPWStr)]public string t;}
 [DllImport("winspool.Drv",EntryPoint="OpenPrinterW",SetLastError=true,CharSet=CharSet.Unicode)] public static extern bool OpenPrinter(string p,out IntPtr h,IntPtr d);
 [DllImport("winspool.Drv",EntryPoint="ClosePrinter")] public static extern bool ClosePrinter(IntPtr h);
 [DllImport("winspool.Drv",EntryPoint="StartDocPrinterW",SetLastError=true,CharSet=CharSet.Unicode)] public static extern bool StartDocPrinter(IntPtr h,int l,ref DI di);
 [DllImport("winspool.Drv",EntryPoint="EndDocPrinter")] public static extern bool EndDocPrinter(IntPtr h);
 [DllImport("winspool.Drv",EntryPoint="StartPagePrinter")] public static extern bool StartPagePrinter(IntPtr h);
 [DllImport("winspool.Drv",EntryPoint="EndPagePrinter")] public static extern bool EndPagePrinter(IntPtr h);
 [DllImport("winspool.Drv",EntryPoint="WritePrinter")] public static extern bool WritePrinter(IntPtr h,IntPtr b,int c,out int w);
 public static void Send(string printer,byte[] data,string doc){IntPtr h;if(!OpenPrinter(printer,out h,IntPtr.Zero))throw new Exception("printer nahi mila: "+printer);
  DI di=new DI();di.n=doc;di.t="RAW";StartDocPrinter(h,1,ref di);StartPagePrinter(h);
  IntPtr p=Marshal.AllocCoTaskMem(data.Length);Marshal.Copy(data,0,p,data.Length);int w;WritePrinter(h,p,data.Length,out w);
  Marshal.FreeCoTaskMem(p);EndPagePrinter(h);EndDocPrinter(h);ClosePrinter(h);}
}
"@ -OutputAssembly $dll }
Add-Type -Path $dll
[RawCached]::Send($name,$bytes,"${docName.replace(/"/g, "")}")
`;
  const psFile = path.join(DIR, 'transfer-raw.ps1');
  fs.writeFileSync(psFile, ps);
  return new Promise(res => require('child_process').execFile('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', psFile],
    { timeout: 20000 }, (err, so, se) => { if (err) err.message = String(se || '').trim().split(/\r?\n/)[0] || err.message; res(err); }));
}

// ---------- jobs ----------
const busy = new Set();
let queue = Promise.resolve();
const later = fn => { queue = queue.then(fn).catch(e => { log('Masla: ' + e.message); if (e?.code === 16 || /UNAUTHENTICATED|invalid authentication credentials/i.test(String(e?.message))) { log('Firebase ka rabta toot gaya (UNAUTHENTICATED) — script 30 sec mein nayi chabi se dobara shuru hogi'); setTimeout(() => process.exit(1), 500); } }); };   // 2026-09-30: pehle bas likh kar aage chal padti thi, bill atak jate
async function claim(ref, workingStatus) {
  return db.runTransaction(async t => {
    const cur = (await t.get(ref)).data();
    if (!cur || cur.status !== 'new') return null;
    t.update(ref, { status: workingStatus, pc: os.hostname(), pickedAt: Date.now() });
    return cur;
  });
}
const prMark = (ref, e) => ref.update(e ? { pr: 'err', prErr: String(e.message || e).slice(0, 120), prAt: Date.now() } : { pr: 'ok', prAt: Date.now() }).catch(() => {});   // v4.27
async function handleTransfer(doc) {
  if (busy.has(doc.id)) return; busy.add(doc.id);
  try {
    const ref = trCol.doc(doc.id), j = await claim(ref, 'working'); if (!j) return;
    try {
      if (j.op === 'delete') {
        const r = await deleteTransfer(j);
        await ref.update({ status: 'done', doneAt: Date.now(), error: FieldValue.delete(), oldNo: r.transferNo });
        if (j.via === 'wa' && TNW && TNW.onCancel) TNW.onCancel({ id: Number(j.transferId) || 0, no: r.transferNo, f: Number(j.from) || 0 }).catch(e => log('TN WhatsApp masla: ' + e.message));   // v4.30
        log(`Transfer note HATAYA: ${r.transferNo}${j.reason ? ' · wajah: ' + j.reason : ''}`);
      } else if (j.op === 'edit') {   // v4.7: purana hatao, naya banao
        await editCheck(j);   // v4.30: na ban sake to purana waisa hi
        const old = await deleteTransfer(j);
        log(`✏️ Edit: purana note ${old.transferNo} hataya — naya bana raha hoon`);
        let r;
        try { r = await createTransfer({ ...j, id: doc.id }); }
        catch (e) { await ref.update({ oldGone: 1, oldNo: old.transferNo }).catch(() => {}); throw new Error(`Purana note ${old.transferNo} cancel ho gaya magar naya NAHI bana: ${e.message} — app se naya note dobara banayein`); }
        await ref.update({ status: 'done', transferId: r.transferId, transferNo: r.transferNo, oldNo: old.transferNo, oldId: Number(j.transferId) || 0, cogs: r.cogs, doneAt: Date.now(), error: FieldValue.delete(), baqi: r.rows.map(x => ({ itemId: x.itemId, f: x.baqiFrom ?? null, t: x.baqiTo ?? null })) });
        log(`✏️ Edit ho gaya: ${old.transferNo} -> naya ${r.transferNo} · ${r.rows.length} items`);
        tnWa(r, j.from, j.to, j.note, old.transferNo);   // v4.16
        { const nC = Math.min(3, Math.max(1, Number(j.copies) || 1)), txt = transferText(r, j.note, null, old.transferNo); let e = null; for (let i = 0; i < nC && !e; i++) e = await sendRaw(txt, 'STN ' + r.transferNo); if (e) log('Print masla: ' + e.message); await prMark(ref, e); }
      } else {
        const r = await createTransfer({ ...j, id: doc.id });
        await ref.update({ status: 'done', transferId: r.transferId, transferNo: r.transferNo, cogs: r.cogs, doneAt: Date.now(), error: FieldValue.delete(), baqi: r.rows.map(x => ({ itemId: x.itemId, f: x.baqiFrom ?? null, t: x.baqiTo ?? null })) });   // v4.2: baqi save — reprint par bhi dikhe
        log(`Transfer note bana: ${r.transferNo} · ${r.from} -> ${r.to} · ${r.rows.length} items`);
        tnWa(r, j.from, j.to, j.note);   // v4.16: 📦📲 godam ke number par paigham
        if (AUTO_PRINT || j.print) { const nC = Math.min(3, Math.max(1, Number(j.copies) || 1)), txt = transferText(r, j.note); let e = null; for (let i = 0; i < nC && !e; i++) e = await sendRaw(txt, 'STN ' + r.transferNo); if (e) log('Print masla: ' + e.message); else log('Transfer note print ho gaya' + (nC > 1 ? ' x' + nC : '')); await prMark(ref, e); }   // 2026-10-02: copies 1-3
      }
    } catch (e) {
      await ref.update({ status: 'failed', error: String(e.message).slice(0, 250), doneAt: Date.now() });
      log(`Transfer NAHI hua: ${e.message}`);
    }
  } finally { busy.delete(doc.id); }
}
async function handlePrint(doc) {
  if ((doc.data() || {}).kind === 'voucher') return;   // v4.6: voucher dobara print pos-khata-sync karta hai
  if (busy.has('p' + doc.id)) return; busy.add('p' + doc.id);
  try {
    const ref = prCol.doc(doc.id), j = await claim(ref, 'printing'); if (!j) return;
    try {
      if (j.kind === 'jama') { await jamaPrint(ref, j); return; }   // v4.33: 🧾 WhatsApp '+p'
      let text = null;
      if (j.kind === 'purchase') {
        if (!DOB || !(await DOB.ok(j.by))) throw new Error(DOB ? DOB.MSG : 'Dobara parchi ki jaanch nahi hui — PC dobara chalayein');   // v4.26: 🔒 sirf malik (ya jise malik ne tick diya)
        const bill = (await biz.collection('posBills').doc(String(j.id)).get()).data();
        if (bill && Number(bill.purchaseId) > 0 && PW) {   // v4: tafseeli parchi (stock / rate / nafa)
          try {
            await PW.reprint(Number(bill.purchaseId), j.copies, sendRaw);
            await ref.update({ status: 'done', doneAt: Date.now(), error: FieldValue.delete() });
            log(`Print ho gaya (tafseeli): purchase ${j.id}`); return;
          } catch (e) { log('Tafseeli parchi nahi bani (' + e.message + ') — purani saadi parchi'); }
        }
        const entry = bill ? null : (await biz.collection('blueKhata').doc(String(j.id)).get()).data();
        if (!bill && !entry) throw new Error('Purchase nahi mili');
        if (entry && entry.partyId) { const pd = (await biz.collection('blueKhata').doc(entry.partyId).get()).data(); entry.partyName = pd?.name || j.partyName || ''; }
        text = purchaseText(bill, entry);
      } else if (j.kind === 'transfer' && /^pos:\d+$/.test(String(j.id))) {   // v4.7: POS par bana note — dobara print
        const d = await posNoteData(await getPool(), Number(String(j.id).slice(4)));
        text = transferText(d.r, d.note, { n: 1, reason: j.reason || '', at: Date.now(), by: j.byName || '' });
      } else if (j.kind === 'transfer') {
        const tRef = trCol.doc(String(j.id)), tj = (await tRef.get()).data();
        if (!tj || tj.status !== 'done') throw new Error('Transfer note nahi mila');
        const names = await branchNames(await getPool());
        const rp = { n: (Array.isArray(tj.reprints) ? tj.reprints.length : 0) + 1, reason: j.reason || '', at: Date.now(), by: j.byName || '' };
        text = transferText({ transferNo: tj.transferNo, at: tj.doneAt || Date.now(), from: names[tj.from] || tj.from, to: names[tj.to] || tj.to, rows: (tj.lines || []).map(l => { const b = (tj.baqi || []).find(z => Number(z.itemId) === Number(l.itemId)); return b ? { ...l, baqiFrom: b.f, baqiTo: b.t } : l; }) }, tj.note, rp, tj.op === 'edit' ? tj.oldNo || '' : '');   // v4.2: reprint par bhi baqi
        await tRef.update({ reprints: FieldValue.arrayUnion({ at: rp.at, reason: rp.reason, by: j.by || '', n: rp.n }) });
      } else throw new Error('Print ki qisam nahi pehchani: ' + j.kind);
      const nC = Math.min(3, Math.max(1, Number(j.copies) || 1)); let e = null; for (let i = 0; i < nC && !e; i++) e = await sendRaw(text, 'Print ' + j.kind);   // 2026-10-02: copies 1-3
      if (e) throw e;
      await ref.update({ status: 'done', doneAt: Date.now(), error: FieldValue.delete() });
      log(`Print ho gaya: ${j.kind} ${j.id}`);
    } catch (e) {
      await ref.update({ status: 'failed', error: String(e.message).slice(0, 250), doneAt: Date.now() });
      log(`Print NAHI hua (${j.kind}): ${e.message}`);
    }
  } finally { busy.delete('p' + doc.id); }
}

// ---------- v3: POS POSTING (VoucherStatus 1 = UnPosted, 2 = Posted, 3 = Cancelled) ----------
const POST_TYPES = ['PO', 'CPV', 'CRV', 'JV', 'BPV', 'BRV'];
const SWEEP_DAYS = 60, SWEEP_MS = 5 * 60 * 1000;
const STATUS_FILE = path.join(DIR, 'post-status.json');
function readStatus() { try { return JSON.parse(fs.readFileSync(STATUS_FILE, 'utf8')); } catch { return null; } }
function saveStatus(o) { try { fs.writeFileSync(STATUS_FILE, JSON.stringify(o)); } catch {} }
// POS voucher -> app ki doc ids (khata entries)
async function appIdsFor(v) {
  if (v.DocumentType === 'PO') return ['pos-' + v.DocumentNo];
  const snap = await linksCol.where('voucherId', '==', v.VoucherID).get();
  const ids = [];
  snap.forEach(d => { const k = d.id; if (k.startsWith('entry:')) ids.push(k.slice(6)); else if (k.startsWith('transfer:')) ids.push(`transfer-${k.slice(9)}-out`, `transfer-${k.slice(9)}-in`); });
  return ids;
}
async function applyStatus(v, status) {   // v4.29: { n: kitni entries badlin, miss: purchase bill ki khata entry abhi bani hi nahi }
  const ids = await appIdsFor(v), po = v.DocumentType === 'PO'; let n = 0, miss = false;
  for (const id of ids) {
    const ref = khataCol.doc(id), sn = await ref.get();
    if (!sn.exists) { if (po) miss = true; continue; }
    if (Number(sn.data().posStatus || 1) === status) continue;
    await ref.set({ posStatus: status, posStatusAt: Date.now() }, { merge: true }); n++;
  }
  if (po) {   // v4.29: docStatus bhi foran (app bill kholte waqt yahi dekhti hai; pehle sync-bills ke 2 min tak purana rehta)
    const b = billsCol.doc('pos-' + v.DocumentNo), bs = await b.get(), x = bs.exists ? bs.data() : null, set = status === 3 ? { status } : { status, docStatus: status };
    if (x && Object.keys(set).some(k => Number(x[k] || 1) !== status)) await b.set(set, { merge: true });
  }
  return { n, miss };
}
async function findVoucher(p, it) {
  const r = p.request();
  if (it.kind === 'purchase') r.input('n', sql.Int, Number(it.purchaseId));
  else r.input('c', sql.VarChar(50), String(it.code || '').trim());
  const q = it.kind === 'purchase'
    ? `SELECT TOP 1 VoucherID, DocumentType, DocumentNo, VoucherStatusID, VoucherCode FROM dbo.Voucher WHERE DocumentType = 'PO' AND DocumentNo = @n ORDER BY VoucherID DESC`
    : `SELECT TOP 1 VoucherID, DocumentType, DocumentNo, VoucherStatusID, VoucherCode FROM dbo.Voucher WHERE VoucherCode = @c ORDER BY VoucherID DESC`;
  return (await r.query(q)).recordset[0] || null;
}
async function handlePost(doc) {
  if (busy.has('o' + doc.id)) return; busy.add('o' + doc.id);
  try {
    const ref = poCol.doc(doc.id), j = await claim(ref, 'working'); if (!j) return;
    const p = await getPool(), want = j.op === 'unpost' ? 1 : 2, errors = []; let ok = 0;
    for (const it of (j.items || []).slice(0, 100)) {
      const label = it.kind === 'purchase' ? 'Purchase ' + it.purchaseId : String(it.code);
      try {
        const v = await findVoucher(p, it);
        if (!v) throw new Error('POS mein voucher nahi mila');
        if (Number(v.VoucherStatusID) === 3) throw new Error('POS mein Cancelled hai');
        if (Number(v.VoucherStatusID) !== want) {
          const note = `${want === 2 ? 'Posted' : 'UnPosted'} By: Blue Khata app On: ${new Date().toLocaleString('en-PK')}\r\n`;
          await p.request().input('VoucherID', sql.Int, v.VoucherID).input('DocumentType', sql.VarChar(10), String(v.DocumentType || '').trim())
            .input('DocumentNo', sql.Int, Number(v.DocumentNo) || 0).input('VoucherStatusID', sql.Int, want)
            .input('PostedBy', sql.Int, CREATED_BY).input('SystemNote', sql.VarChar(sql.MAX), note).execute('dbo.usp_Voucher_Post');
        }
        await applyStatus(v, want);
        const st = readStatus(); if (st) { st.v[v.VoucherID] = want; saveStatus(st); }
        ok++; log(`${want === 2 ? 'POST' : 'UNPOST'}: ${String(v.VoucherCode || '').trim() || label}`);
      } catch (e) { errors.push(label + ': ' + e.message); log(`Post nahi hua (${label}): ${e.message}`); }
    }
    await ref.update({ status: ok || !errors.length ? 'done' : 'failed', ok, errors: errors.slice(0, 20), doneAt: Date.now() });
  } finally { busy.delete('o' + doc.id); }
}
// Har 5 minute: POS mein status badla ho (POS se post / unpost / cancel) to app mein bhi
async function sweepStatus() {
  try {
    const p = await getPool();
    const rows = (await p.request().query(`SELECT VoucherID, DocumentType, DocumentNo, VoucherStatusID FROM dbo.Voucher
      WHERE DocumentType IN ('${POST_TYPES.join("','")}') AND VoucherDate >= DATEADD(day, -${SWEEP_DAYS}, GETDATE())`)).recordset;
    let st = readStatus(); const first = !st; if (!st) st = { v: {} };
    if (!st.m) st.m = {};
    let changed = 0;
    for (const v of rows) {
      const s = Number(v.VoucherStatusID) || 1, old = st.v[v.VoucherID];
      if (old === s) continue;
      if (old === undefined && s === 1) { st.v[v.VoucherID] = s; continue; }   // naya khula voucher: app mein pehle se khula
      try {
        const r = await applyStatus(v, s); changed += r.n;
        if (r.miss && (st.m[v.VoucherID] = (st.m[v.VoucherID] || 0) + 1) < 12) continue;   // v4.29: khata entry abhi nahi bani — 1 ghanta har chakkar dobara (pehle 'ho gaya' yaad ho jata tha)
        delete st.m[v.VoucherID]; st.v[v.VoucherID] = s;
      } catch (e) { log('Status masla: ' + e.message); }
    }
    saveStatus(st);
    if (changed || first) log(`POS status milaya: ${rows.length} voucher dekhe, ${changed} app mein badle`);
  } catch (e) { log('Status sweep masla: ' + e.message); }
}

// ---------- v4.29 (2026-12-29): 🧾 PURCHASE BILL KA MILAAN — app ka ASAL nishan vs POS ----------
// Malik (Baqi bill 16 ki photo): "jo bill post hai wo un-post dikha raha hai". Upar wala sweepStatus sirf APNI yaad (post-status.json) se milata hai — app ka nishan
// kisi aur ne wapas 'khula' likh diya to usay kabhi pata nahi chalta. Yahan har 10 min app se poochho: (1) app mein KHULE purchase bill, jo POS mein posted = 2 ·
// (2) POS mein KHULE bill, jo app mein 'posted' likhe hain = 1 (warna woh bill baqi list se gum rehta hai). Sirf posStatus + posStatusAt — raqam / khata / POS kuch nahi.
// Cancel (3) aur hataye hue par haath nahi (woh sync.js). Parhai ~ khule bill x 2. Pehli dafa ek poora chakkar (jin entries par nishan likha hi nahi).
const BILL_FROM = '2026-09-15', ML_MS = 10 * 60 * 1000; let mlErr = '';   // sync.js START_DATE
const billHaal = r => Number(r.D) === 3 ? 3 : Number(r.D) === 2 || Number(r.V) === 2 ? 2 : 1;
async function billMilaan() {
  try {
    const p = await getPool(), readAt = Date.now();
    const rows = (await p.request().input('d', sql.Date, new Date(BILL_FROM)).query(`SELECT p.PurchaseID AS I, ISNULL(p.DocStatusID, 1) AS D,
        (SELECT TOP 1 v.VoucherStatusID FROM dbo.Voucher v WHERE v.DocumentType = 'PO' AND v.DocumentNo = p.PurchaseID ORDER BY v.VoucherID DESC) AS V
      FROM dbo.Purchase p WHERE p.PurchaseDate >= @d`)).recordset;
    if (!rows.length) return;   // POS se kuch na aaya = kuch mat badlo
    const pos = new Map(rows.map(r => ['pos-' + r.I, billHaal(r)])), st = readStatus() || { v: {} }, full = !st.full;
    const snap = full ? await khataCol.where('purchase', '==', true).get() : await khataCol.where('purchase', '==', true).where('posStatus', '==', 1).get();
    const fix = new Map();
    snap.forEach(d => { const x = d.data() || {}; if (x.deleted || !pos.has(d.id)) return; const a = Number(x.posStatus) || 1, t = pos.get(d.id); if (a === 1 && t === 2 && !(Number(x.posStatusAt) > readAt)) fix.set(d.id, 2); });
    const open = [...pos].filter(([, t]) => t === 1).map(([id]) => khataCol.doc(id));
    for (let i = 0; i < open.length; i += 100) for (const d of await db.getAll(...open.slice(i, i + 100))) { const x = d.exists ? d.data() : null; if (x && !x.deleted && Number(x.posStatus) === 2 && !(Number(x.posStatusAt) > readAt)) fix.set(d.id, 1); }
    const L = [...fix];
    for (let i = 0; i < L.length; i += 400) { const b = db.batch(); for (const [id, s] of L.slice(i, i + 400)) b.set(khataCol.doc(id), { posStatus: s, posStatusAt: Date.now() }, { merge: true }); await b.commit(); }
    if (full) { const s2 = readStatus() || st; s2.full = 1; saveStatus(s2); }
    if (L.length || full) log(`🧾 purchase bill milaan: app mein khule magar POS mein POSTED ${L.filter(x => x[1] === 2).length} theek · app mein posted magar POS mein khule ${L.filter(x => x[1] === 1).length} theek · POS mein khule kul ${open.length}`);
    mlErr = '';
  } catch (e) { const m = String(e && e.message).slice(0, 160); if (mlErr !== m) { mlErr = m; log('🧾 purchase bill milaan masla: ' + m); } }
}

// ---------- v4.4: POS MEIN BANE transfer note ki bhi hamari parchi (har item ka stock pehle -> baad) ----------
// POS apni parchi khud chhapta hai aur us mein hum kuch nahi jod sakte. Is liye POS mein naya note (dbo.StockTransfer, jis par app ka
// nishan BK-APP nahi) aate hi yahi parchi alag se chhapti hai. POS mein sirf SELECT. Pehli dafa: aaj tak ke sab note "ho chuke"
// (purane kabhi nahi chhapte). Stock = abhi ka CurrStock (transfer ke baad); pehle = baad +/- qty — is liye 15 minute se purana note
// nahi chhapta (stock badal chuka hoga).
const POS_NOTE_PRINT = true, TN_EVERY_MS = 10000, TN_SETTLE_SEC = 8, TN_MAX_AGE_SEC = 900;
const TN_FILE = path.join(DIR, 'transfer-print.json');
const tnRead = () => { try { const o = JSON.parse(fs.readFileSync(TN_FILE, 'utf8')); return Number.isFinite(Number(o.last)) ? { last: Number(o.last) } : null; } catch { return null; } };
const tnSave = o => { try { fs.writeFileSync(TN_FILE, JSON.stringify(o)); } catch {} };
let tnWarned = 0, tnErr = '';
// v4.7: POS ke kisi bhi note ki lines + dono godam ka abhi ka stock (dobara print ke liye)
async function posNoteData(p, id) {
  const h = (await p.request().input('i', sql.Int, id).query('SELECT TransferID, FromBranchID, ToBranchID, TransferNo, Remarks, TransferDate FROM dbo.StockTransfer WHERE TransferID = @i')).recordset[0];
  if (!h) throw new Error('Transfer note POS mein nahi mila (hata diya gaya?)');
  const det = (await p.request().input('i', sql.Int, id).input('f', sql.Int, Number(h.FromBranchID)).input('t', sql.Int, Number(h.ToBranchID)).query(
    `SELECT d.ItemID, SUM(d.Qty) AS Qty, MAX(i.ItemName) AS ItemName, MAX(i.PackQty) AS PackQty, MAX(i.PackQtyName) AS PackQtyName, MAX(i.QtyName) AS QtyName,
            (SELECT TOP 1 ISNULL(r.CurrStock,0) FROM dbo.ItemBranchRate r WHERE r.ItemID = d.ItemID AND r.BranchID = @f) AS F,
            (SELECT TOP 1 ISNULL(r.CurrStock,0) FROM dbo.ItemBranchRate r WHERE r.ItemID = d.ItemID AND r.BranchID = @t) AS T
     FROM dbo.StockTransferDetail d LEFT JOIN dbo.Items i ON i.ItemID = d.ItemID
     WHERE d.TransferID = @i AND d.Qty > 0 GROUP BY d.ItemID ORDER BY MAX(i.ItemName)`)).recordset;
  const names = await branchNames(p);
  const rows = det.map(d => { const qty = r3(d.Qty), pack = Number(d.PackQty) || 0, c = pack > 1 ? Math.floor(qty / pack + 1e-9) : 0;
    return { itemId: Number(d.ItemID), name: String(d.ItemName || 'Item ' + d.ItemID).trim(), qty, pack, ctn: c, pcs: pack > 1 ? r3(qty - c * pack) : 0,
      cName: String(d.PackQtyName || 'Ctn').trim(), uName: String(d.QtyName || 'Pcs').trim(), baqiFrom: d.F == null ? null : r3(d.F), baqiTo: d.T == null ? null : r3(d.T) }; });
  return { r: { transferNo: String(h.TransferNo ?? '').trim(), at: h.TransferDate ? new Date(h.TransferDate).getTime() : Date.now(), from: names[h.FromBranchID] || 'Godam ' + h.FromBranchID, to: names[h.ToBranchID] || 'Godam ' + h.ToBranchID, rows, pos: true }, note: String(h.Remarks || '').trim() };
}
async function posNotesOnce(p, st, print) {
  const heads = (await p.request().input('l', sql.Int, st.last).query(
    `SELECT TOP 5 t.TransferID, t.FromBranchID, t.ToBranchID, t.TransferNo, t.Remarks, t.SystemNotes,
            DATEDIFF(second, ISNULL(t.CreatedOn, t.TransferDate), GETDATE()) AS AgeSec
     FROM dbo.StockTransfer t WHERE t.TransferID > @l ORDER BY t.TransferID`)).recordset;
  for (const h of heads) {
    const id = Number(h.TransferID), no = String(h.TransferNo ?? '').trim(), age = Number(h.AgeSec);
    if (/BK-APP/.test(String(h.SystemNotes || ''))) { st = { last: id }; continue; }     // app ka note — us ki parchi handleTransfer chhap chuka
    if (age >= 0 && age < TN_SETTLE_SEC) break;                                          // abhi ban raha hai — agli dafa
    if (age > TN_MAX_AGE_SEC) { log(`POS transfer note ${no}: ${Math.round(age / 60)} minute purana — stock ki parchi nahi chhapi (script band thi?)`); st = { last: id }; continue; }
    const det = (await p.request().input('i', sql.Int, id).input('f', sql.Int, Number(h.FromBranchID)).input('t', sql.Int, Number(h.ToBranchID)).query(
      `SELECT d.ItemID, SUM(d.Qty) AS Qty, MAX(i.ItemName) AS ItemName, MAX(i.PackQty) AS PackQty, MAX(i.PackQtyName) AS PackQtyName, MAX(i.QtyName) AS QtyName,
              (SELECT TOP 1 ISNULL(r.CurrStock,0) FROM dbo.ItemBranchRate r WHERE r.ItemID = d.ItemID AND r.BranchID = @f) AS F,
              (SELECT TOP 1 ISNULL(r.CurrStock,0) FROM dbo.ItemBranchRate r WHERE r.ItemID = d.ItemID AND r.BranchID = @t) AS T
       FROM dbo.StockTransferDetail d LEFT JOIN dbo.Items i ON i.ItemID = d.ItemID
       WHERE d.TransferID = @i AND d.Qty > 0 GROUP BY d.ItemID ORDER BY MAX(i.ItemName)`)).recordset;
    if (!det.length) { if (age >= 0 && age < 120) break; st = { last: id }; continue; }   // lines abhi nahi aayin — thora intezar; 2 minute baad chhor do
    const names = await branchNames(p);
    const rows = det.map(d => {
      const qty = r3(d.Qty), pack = Number(d.PackQty) || 0, c = pack > 1 ? Math.floor(qty / pack + 1e-9) : 0;
      return { itemId: Number(d.ItemID), name: String(d.ItemName || 'Item ' + d.ItemID).trim(), qty, pack, ctn: c, pcs: pack > 1 ? r3(qty - c * pack) : 0,
        cName: String(d.PackQtyName || 'Ctn').trim(), uName: String(d.QtyName || 'Pcs').trim(), baqiFrom: d.F == null ? null : r3(d.F), baqiTo: d.T == null ? null : r3(d.T) };
    });
    const pr = { transferId: id, transferNo: no, at: Date.now(), from: names[h.FromBranchID] || 'Godam ' + h.FromBranchID, to: names[h.ToBranchID] || 'Godam ' + h.ToBranchID, rows, pos: true };
    const text = transferText(pr, String(h.Remarks || '').trim(), null);
    tnWa(pr, h.FromBranchID, h.ToBranchID, String(h.Remarks || '').trim());   // v4.16: 📦📲 POS ka note bhi (dohra nahi — waOut create)
    const err = await print(text, 'Transfer ' + no);
    if (err) { if (tnWarned !== id) { tnWarned = id; log(`POS transfer note ${no} ki stock parchi print NAHI hui: ${err.message} — dobara koshish hogi`); } break; }
    log(`POS transfer note ${no} ki stock parchi chhapi (${rows.length} items)`);
    st = { last: id };
  }
  return st;
}
async function posNotes() {
  if (!POS_NOTE_PRINT) return;
  try {
    const p = await getPool(); const st = tnRead();
    if (!st) {
      const m = (await p.request().query('SELECT ISNULL(MAX(TransferID), 0) AS M FROM dbo.StockTransfer')).recordset[0];
      const first = { last: Number(m && m.M) || 0 }; tnSave(first);
      log(`POS transfer note ki stock parchi chalu — TransferID ${first.last} ke BAAD wale note chhapenge (purane nahi)`);
      return;
    }
    const nx = await posNotesOnce(p, st, sendRaw);
    if (nx.last !== st.last) tnSave(nx);
    tnErr = '';
  } catch (e) { const m = String(e && e.message).slice(0, 160); if (tnErr !== m) { tnErr = m; log('POS transfer note dekhne mein masla: ' + m); } }
}

// v4.12 (2026-11-06): 🔤 malik — "capri jumbo 3in1 ka Urdu nahi bana, larke ne nahi diya": POS ke chalu items mein jin ka Urdu naam nahi = AI se (sirf SELECT)
let urErr = '';
async function urItems() {
  try {
    const p = await getPool();
    const r = await p.request().query("SELECT ItemID AS id, LTRIM(RTRIM(ItemName)) AS name FROM dbo.Items WHERE IsActive = 1 AND LTRIM(RTRIM(ISNULL(ItemName, ''))) <> ''");
    await UR.fillItems({ db, businessId: BUSINESS_ID, items: r.recordset || [], log });
    urErr = '';
  } catch (e) { const m = String(e && e.message).slice(0, 160); if (urErr !== m) { urErr = m; log('🔤 Item Urdu naam: ' + m); } }
}

const lock = net.createServer();
lock.once('error', () => { console.log('transfer-sync pehle se chal raha hai.'); process.exit(3); });
lock.listen(LOCK_PORT, '127.0.0.1', async () => {
  try { await getPool(); } catch (e) { log('SQL se nahi jura: ' + e.message); process.exit(1); }
  log('transfer-sync v4.33 chal raha hai — transfer note, print, POSTING aur 🖨 purchase auto-print. Band: Ctrl+C');
  const fail = name => e => { log(`${name} listener toot gaya: ${e.message} — band, bat 30 sec mein dobara chalayega`); process.exit(1); };
  trCol.where('status', '==', 'new').onSnapshot(s => { s.docChanges().forEach(c => { if (c.type !== 'removed') later(() => handleTransfer(c.doc)); }); }, fail('transfer'));
  prCol.where('status', '==', 'new').onSnapshot(s => { s.docChanges().forEach(c => { if (c.type !== 'removed') later(() => handlePrint(c.doc)); }); }, fail('print'));
  poCol.where('status', '==', 'new').onSnapshot(s => { s.docChanges().forEach(c => { if (c.type !== 'removed') later(() => handlePost(c.doc)); }); }, fail('post'));
  // v4.18 / v4.19: 📌 Voucher posting screen (vpost.js) — apni alag qataar (print ke peeche nahi). v2.0: POS ka apna 'Cash Received' procedure se posting.
  try { require('./vpost.js')({ biz, getPool, sql, log, DIR }).start(fail('vPost')); } catch (e) { log('⚠️ vpost.js nahi chala (' + e.message + ') — baqi sab chalta'); }
  setTimeout(() => later(sweepStatus), 20000); setInterval(() => later(sweepStatus), SWEEP_MS);
  setTimeout(() => later(billMilaan), 30000); setInterval(() => later(billMilaan), ML_MS);   // v4.29
  if (POS_NOTE_PRINT) { setTimeout(() => later(posNotes), 15000); setInterval(() => later(posNotes), TN_EVERY_MS); }   // v4.4: POS ke note ki stock parchi (printer wali hi qataar)
  // v4.12: 🔤 jin items ka Urdu naam nahi un ka AI se khud (urdu-names fillItems) — print ki qataar se BAHAR (parchi kabhi AI ka intezar na kare)
  if (UR.fillItems) { setTimeout(urItems, 90000); setInterval(urItems, 10 * 60000); }
  // v4: 🖨 purchase auto-print — printer ka kaam transfer / print jobs wali queue mein (ek waqt ek parchi, files na takrayein)
  if (PP) {
    try {
      const sendQ = (text, docName) => new Promise(res => { later(async () => res(await sendRaw(text, docName))); });
      let PUW = null; try { PUW = require('./pur-wa.js')({ biz, log, PP }); } catch (e) { log('⚠️ pur-wa.js nahi chala (' + e.message + ') — purchase WhatsApp band, print chalta'); }   // v4.17
      PW = PP.createWatcher({ getPool, sql, log, sendRaw: sendQ, branchNames, cfgRef: biz.collection('blueAccess').doc('printConfig'), onBill: PUW ? PUW.onBill : null, onGone: PUW ? PUW.onGone : null,
        stateFile: path.join(DIR, 'purchase-print.json'),
        appWho: async id => { const d = (await biz.collection('appPurchases').doc(String(id)).get()).data(); return d ? (d.role === 'owner' ? 'Malik' : 'Mulazim') : ''; } });
      PW.start();
    } catch (e) { log('Purchase auto-print shuru nahi hua: ' + e.message); }
  }
  // v4.5: 💰 HBL parchi — naya SMS / email (bankSms) aate hi "PAISE AAYE" parchi (printConfig.bankAuto)
  try {
    const BP = require('./bank-parchi.js');
    const sendQ2 = (text, docName) => new Promise(res => { later(async () => res(await sendRaw(text, docName))); });
    BP.createBankWatcher({ biz, log, head, sendRaw: sendQ2, stateFile: path.join(DIR, 'bank-print.json'), cfgRef: biz.collection('blueAccess').doc('printConfig') }).start(fail('HBL parchi'));
  } catch (e) { log('HBL parchi shuru nahi hui: ' + e.message); }
});
// th-drv v1.5 (2026-12-05): thermal ki aam likhai moti (Bold) — is service ko sirf dobara shuru karne ke liye chhua.
// th-drv v1.6 (2026-12-06): thermal par zero saada gol (8 jaisa na lage) — is service ko sirf dobara shuru karne ke liye chhua.
// pur-wa v1.2 (2026-12-13): purchase ki tasveer malik ke WhatsApp par — is service ko sirf dobara shuru karne ke liye chhua.
// bank-parchi v2.9 (2026-12-24): naam SAAF alag = jurwan nahi (doosri payment chhupti thi) — yeh file sirf dobara shuru ke liye chhui (bank-parchi isi ke andar chalta hai).
