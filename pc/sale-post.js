// 2026-12-02: th-drv v1.2 (transfer note ki table qatar) + urdu-names v1.9 + nt-parchi v1.4 — yeh file sirf dobara shuru ke liye chhui (shared module badla).
// 2026-12-02 (v2.430.0): th-drv v1.3 (purchase parchi ki table qatar PRow) + urdu-names v2.0 + nt-parchi v1.5 — yeh file sirf dobara shuru ke liye chhui (shared module badla).
// ============================================================
// 2026-11-30 shaam: th-drv v1.1 (thermal parchi ki likhai moti, Epson jaisi) — yeh service dobara shuru ho taake nayi th-drv lage.
//  sale-post.js — Blue Khata app ki "Nayi Sale" -> POS Sale bill (v1)
//  v1.19 (2026-12-29): ✏️ mulazim ka bill Edit = bill ka apna rate rehta hai (aaj ka POS rate nahi lagta) · saleEdits par "old" + "ch" (kya badla) ·
//                     ↩ "Wapsi bill #N" wali sale = us bill ke rates, bike se zyada wapas nahi
//  v1.18 (2026-11-30): 🖨 thermal Epson driver wala (Generic nahi) = rasid th-drv.js se tasveer ban kar driver se (nt-parchi v1.3 + yahan purana raasta bhi).
//  v1.17 (2026-11-09): 🚚 sale rasid ke upar delivery patti — DELIVERY AVAILABLE HAR GAON + charges, Urdu bari (urdu-names v1.8 dlv; app 🖨 Print setting)
//  v1.16 (2026-11-07): 🧾 rasid table 5 khane — Items | PCS | CTN | Rate | Amt ek qatar, Font B (malik: POS bill jaisa)
//  v1.15 (2026-11-06): 🔤 gate pass par item ka Urdu naam na ho to bina AI Urdu (urdu-names v1.7 item) — line kabhi gayab nahi ·
//  v1.14 (2026-11-04): 👦 LARKA — app ka chuna larka (doc.sm) POS bill ke SupplyManID mein (sirf agar POS ki SupplyMan list mein ho; warna pehle jaisa khali) ·
//                     SP Man list app ko blueAccess/supplyMen {men:[{id,n}]} (sirf badle to; pehle parho, parh na sake to likhna nahi) ·
//                     🚪 gate pass switch (doc.gate > 0) = NOOR TRADERS (bill ki branch) wali lines ki bhi ALAG gate pass parchi (app 'Yehi device' jaisi)
//  v1.13 (2026-10-26): 🧾 rasid ki items table dabbe (side lines) mein — boxTable (nt-print v1.23 jaisa)
//  v1.12 (2026-10-20): 📅 rasid + gate pass par upar Urdu tareekh (urdu-names v1.5) · rasid par 'Sale No' poora (32 harf mein kat jata tha)
//  v1.11 (2026-10-14): 🔤 GATE PASS par har item ke neeche URDU naam (urdu-names.js, app ke Urdu naam) — tasveer, nt-parchi worker se
//  v1.10 (2026-10-14): 🚪 GATE PASS sirf item + quantity, bara aur gehra font (heading / bill no / barcode / total / dastakhat hata diye)
//  v1.9.1 (2026-10-06): ✏️ edit — doosre counter ka naya bill (beech mein) ab edit nahi rokta; sirf APNE notes wala naya bill = wapas
//  v1.9 (2026-10-06): ⚡ TEZ PRINT — rasid/gate pass bhi nt-parchi worker se (PowerShell ek dafa khula), status 'done' aur print saath saath
//  v1.8 (2026-10-06): ✏️ BILL EDIT (saleEdits) — sirf UN-POSTED (DocStatusID 1) POS bill, wahi SaleID / SaleNo; minus (wapsi) lines
//  v1.6 (2026-10-04): rasid + gate pass ke baad har crate ka TOKEN bhi usi counter printer par (nt-parchi.js saanjha)
//  v1.5.2 (2026-10-04): counter 'local' / 'pc:<id>' par print NAHI (app / NT-PRINT khud chhapte hain) — pehle local par bhi PC chhapta tha
//
//  App sale Firestore "appSales" mein status "new" ke saath likhta hai. Yeh script:
//   1) POS ke apne procedures (usp_Sale_InsertUpdate / usp_SaleDetail_InsertUpdate) se bill banati hai
//      — bilkul POS ki Sale screen jaisa (SJV voucher, stock kam, StockLedger sab POS khud karta hai)
//   2) Counter  = party COUNTER SALE (Defaults.DefCustomerID), cash
//      Wholesale = party "whole sale" (SaleAllowedParty mein), udhaar + usi waqt ka cash CRV (POS jaisa)
//   3) Mulazim (role staff) ki sale hamesha POS ke rate se (R / W). Malik ka likha rate chalta hai.
//   4) Rasid default printer par. App ka "Dobara print" (printReq) sirf print karta hai, kuch save nahi.
//   5) Ek sale do dafa na bane: Firestore transaction ("posting") + Sale.Description mein "BK-APP <id>" nishan.
//
//  Chalana:  node sale-post.js          (sale-auto.bat isi ko chalata rehta hai)
//            node sale-post.js --print 00115120   (POS ki kisi bhi sale ki rasid, kuch save nahi)
//  v1.6 (2026-09-21): GATE PASS — jis line ka godam bill ki branch se alag ho: (a) POS mein IsGetStore=1
//        (POS ka apna gate pass isi nishan se banta hai), (b) har godam ke liye alag "GATE PASS" thermal
//        rasid bhi chhapti hai (godam ka naam, bill no, customer, items CTN/PCS — rate nahi).
//  v1.5.1: tadad 3 decimal tak (sub-barcode 0.125 -> 0.13 nahi). Raqam 2 decimal.
//  v1.5 (2026-09-19): mulazim ki COUNTER sale POS jaisi — poore carton SaleRate (Cotton Rate / pack) se,
//        khule piece SaleRate2 ("Peice Rate", 0 ho to SaleRate) se; carton+piece wali line POS mein do lines.
//        Rasid (text/ESC-POS) waisi hi — v1.3 wali.
// ============================================================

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
const CREATED_BY = 1;              // POS user: Administrator
const SALE_PERSON = 1;             // SPID
const WHOLESALE_NAME = 'whole sale';
const AUTO_PRINT = true;           // rasid script hi chhapti hai (PRINTER_NAME par, notepad ke baghair)
const PRINT_WIDTH = 32;
let PRINTER_NAME = (() => { try { return require('./thermal-name.js').name(); } catch (e) { return 'TM-T88IV'; } })();   // Devices and Printers mein jo naam likha hai — ghalat ho to yahan theek karein
// 2026-12-01: printer ka naam har minute taza (thermal-name v1.5 quick) — 1 Dec: PC restart par printer dobara laga, naam '(1)' bana phir wapas, script purane naam par 'printer nahi mila' kehti rahi
setInterval(() => { try { const n = require('./thermal-name.js').quick(PRINTER_NAME); if (n && n !== PRINTER_NAME) { try { log('🖨 thermal printer ka naam badla: ' + PRINTER_NAME + ' -> ' + n); } catch {} PRINTER_NAME = n; } } catch {} }, 60000);
// 2026-10-03: COUNTER printer — app 'counter' (abdurehman / bilal / mithu) bhejti hai; naam local-config.json counterPrinters mein (COUNTER-PRINTER.bat)
function printerFor(counter) { try { const m = JSON.parse(fs.readFileSync(path.join(DIR, 'local-config.json'), 'utf8')).counterPrinters || {}; const n = counter && m[String(counter)]; return n ? String(n) : PRINTER_NAME; } catch { return PRINTER_NAME; } }
const LOCK_PORT = 47815;           // ek hi sale-post chale
const MARK = 'BK-APP ';            // Sale.Description mein nishan
// ------------------------------------------

const DIR = __dirname;
// 2026-10-01 HEARTBEAT: har 30 sec '<script>.alive' mein waqt — doctor 3 min purana dekhe to script ko latki samajh kar dobara chalata hai
const ZINDA = (() => { try { return require('./zinda.js')(__filename, { sql: true }); } catch (e) { const f = require('path').join(__dirname, require('path').basename(__filename, '.js') + '.alive'), w = () => { try { require('fs').writeFileSync(f, String(Date.now())); } catch {} }; w(); setInterval(w, 30000).unref(); return { beat: w, guard: fn => fn }; } })();   // 2026-10-11: 💓 sachi dhadkan (zinda.js) — purani 30-sec khud-likhne wali hatayi
const log = (...a) => console.log(`[${new Date().toLocaleTimeString()}]`, ...a);
const r2 = n => Math.round((Number(n) || 0) * 100) / 100;
const r3 = n => Math.round((Number(n) || 0) * 1000) / 1000;   // v1.5.1: TADAD 3 decimal (0.125)
const clip = (s, n) => String(s ?? '').slice(0, n);

const SQL_CONFIG = require('./sql-config.js');   // v2026-09-25: setting local-config.json se (PC Doctor)
SQL_CONFIG.options = { ...(SQL_CONFIG.options || {}), useUTC: false };

if (!getApps().length) initializeApp({ credential: cert(require(path.join(DIR, 'firebase-key.json'))) });
const db = getFirestore();
const UR = require('./urdu-names.js'); UR.watch(db, BUSINESS_ID, m => log(m));   // v1.11
const saleCol = db.collection('businesses').doc(BUSINESS_ID).collection('appSales');
const editCol = db.collection('businesses').doc(BUSINESS_ID).collection('saleEdits');   // v1.8
const smDoc = db.collection('businesses').doc(BUSINESS_ID).collection('blueAccess').doc('supplyMen');   // v1.14: 👦 larkon (SP Man) ki list app ke liye

let pool = null;
async function getPool() {
  if (pool && pool.connected) return pool;
  pool = await new sql.ConnectionPool(SQL_CONFIG).connect();
  pool.on('error', e => { log('SQL masla: ' + e.message); pool = null; });
  return pool;
}

// ---- POS ki buniyadi cheezein (ek dafa) ----
let base = null;
async function basics(p) {
  if (base) return base;
  const d = (await p.request().query('SELECT TOP 1 DefCustomerID, CashACID FROM dbo.Defaults')).recordset[0] || {};
  const counter = (await p.request().input('id', sql.Int, d.DefCustomerID || 1)
    .query('SELECT PartyID, PartyName, AccountID FROM dbo.Party WHERE PartyID = @id')).recordset[0];
  let whole = [];
  const hasAllowed = (await p.request().query("SELECT OBJECT_ID('dbo.SaleAllowedParty') AS t")).recordset[0].t;
  if (hasAllowed) {
    whole = (await p.request().input('n', sql.VarChar(60), `%${WHOLESALE_NAME}%`).query(`SELECT p.PartyID, p.PartyName, p.AccountID
      FROM dbo.SaleAllowedParty a JOIN dbo.Party p ON p.PartyID = a.PartyID WHERE p.PartyName LIKE @n`)).recordset;
  }
  if (whole.length !== 1) {
    whole = (await p.request().input('n', sql.VarChar(60), `%${WHOLESALE_NAME}%`).query(`SELECT PartyID, PartyName, AccountID
      FROM dbo.Party WHERE PartyName LIKE @n`)).recordset;
  }
  if (!counter) throw new Error('COUNTER SALE party nahi mili');
  if (whole.length !== 1) throw new Error(`"${WHOLESALE_NAME}" party ${whole.length ? 'ek se zyada' : 'nahi'} mili: ` + whole.map(w => w.PartyName).join(', '));
  base = { counter, whole: whole[0], cashAc: d.CashACID || 11 };
  log(`Counter: ${counter.PartyName.trim()} [${counter.PartyID}] · Wholesale: ${base.whole.PartyName.trim()} [${base.whole.PartyID}] · Cash a/c ${base.cashAc}`);
  return base;
}

// ---- v1.14: 👦 LARKA (POS SP Man = dbo.SupplyMan) ----
let MEN = null, menSig = null;   // MEN: Map id -> naam (POS se) · menSig: Firestore mein jo likha hai (parha ho to)
async function loadMen(p) {
  const rows = (await p.request().query('SELECT * FROM dbo.SupplyMan')).recordset;
  const m = new Map();
  for (const r of rows) {
    const id = Number(r.SupplyManID), n = String(r.SupplyManName || '').trim();
    if (!(id > 0) || !n) continue;
    if ('IsActive' in r && (r.IsActive === false || r.IsActive === 0)) continue;   // POS mein band larka list mein nahi
    m.set(id, n.slice(0, 40));
  }
  MEN = m; return m;
}
async function pushMen() {
  try {
    const m = await loadMen(await getPool());
    const men = [...m].map(([id, n]) => ({ id, n })).sort((a, b) => a.n.localeCompare(b.n));
    const sig = JSON.stringify(men);
    if (menSig === null) { const d = await smDoc.get(); menSig = d.exists ? JSON.stringify(d.data().men || []) : ''; }   // pehle parho (parh na sake = catch, likhna nahi)
    if (sig === menSig) return;
    await smDoc.set({ men, at: Date.now(), pc: os.hostname() });
    menSig = sig; log(`👦 Larke (SP Man) app ko bheje: ${men.length}`);
  } catch (e) { log('Larka list masla: ' + e.message); }
}
async function larkaOf(p, s) {   // app ka chuna larka — POS list mein ho to hi (warna null, jaise pehle)
  const id = Number(s.sm) || 0;
  if (!(id > 0)) return null;
  if (!MEN || !MEN.has(id)) await loadMen(p).catch(() => {});
  if (MEN && MEN.has(id)) return id;
  log(`  Larka ${id} POS ki SP Man list mein nahi — bill bina larka`);
  return null;
}

// v1.19: mulazim ka purana bill Edit / Wapsi = us bill ka APNA rate chalta hai (pehle aaj ka POS rate lag jata tha — bina kahe total badal jata).
//   keep = Map(ItemID -> [us bill ke rates]); app ka rate in mein se ho tabhi, warna POS ka rate (pehle jaisa). negOnly = sirf minus (wapsi) lines par.
const rateMap = rows => { const m = new Map(); for (const r of rows) { const a = m.get(Number(r.ItemID)) || []; a.push(Number(r.Rate) || 0); m.set(Number(r.ItemID), a); } return m; };
const keptRate = (keep, l) => { const a = keep && keep.get(Number(l.id)), r = Number(l.rate); return a && r > 0 ? a.find(x => Math.abs(x - r) < 0.006) : undefined; };
// v1.19: ↩ Wapsi bill (note "Wapsi bill #<number>") — us bill ke rates + bike se zyada wapas nahi
async function returnOf(p, s) {
  const no = (String(s.note || '').match(/Wapsi bill #\s*([A-Za-z0-9\/-]{1,30})/) || [])[1];
  if (!no || !(s.lines || []).some(l => Number(l.qty) < 0)) return null;
  const h = (await p.request().input('n', sql.VarChar(50), no).query('SELECT TOP 1 SaleID FROM dbo.Sale WHERE LTRIM(RTRIM(SaleNo)) = @n AND DocStatusID <> 3 ORDER BY SaleID DESC')).recordset[0];
  if (!h) { log(`  Wapsi: bill #${no} POS mein nahi mila — aaj ke rate`); return null; }
  const rows = (await p.request().input('id', sql.Int, h.SaleID).query('SELECT ItemID, Qty, Rate FROM dbo.SaleDetail WHERE SaleID = @id')).recordset;
  const sold = new Map(), back = new Map(), nm = new Map();
  rows.forEach(r => sold.set(Number(r.ItemID), r3((sold.get(Number(r.ItemID)) || 0) + (Number(r.Qty) || 0))));
  for (const l of s.lines) { const q = Number(l.qty) || 0, i = Number(l.id); if (q < 0) { back.set(i, r3((back.get(i) || 0) - q)); nm.set(i, l.name); } }
  for (const [i, q] of back) if (q > (sold.get(i) || 0) + 0.001) throw new Error(`Bill #${no} mein "${nm.get(i)}" sirf ${sold.get(i) || 0} bika — ${q} wapas nahi ho sakta`);
  return rateMap(rows);
}
// v2.95: lines (POS rate / cost) — naya bill aur EDIT dono isi se
async function buildLines(p, s, godam, wholesale, staff, keep, negOnly) {
  // lines: POS se item + rate + cost — v1.2: SAB items EK sawal mein (tez)
  const want = (s.lines || []).filter(l => r3(l.qty) !== 0).map(l => ({ id: Number(l.id), g: Number(l.godam) || godam }));
  const itemMap = new Map();
  if (want.length) {
    const ids = [...new Set(want.map(w => w.id))].filter(Number.isFinite), gs = [...new Set(want.map(w => w.g))];
    const rows = (await p.request().query(`
      SELECT i.ItemID, i.ItemName, i.PackQty, r.BranchID, r.SaleRate, r.SaleRate2, r.SaleRate3, r.SaleRateSize, r.PurchaseRate, r.CurrStock
      FROM dbo.Items i JOIN dbo.ItemBranchRate r ON r.ItemID = i.ItemID
      WHERE i.ItemID IN (${ids.join(',')}) AND r.BranchID IN (${gs.join(',')})`)).recordset;
    rows.forEach(r => itemMap.set(r.ItemID + '|' + r.BranchID, r));
  }
  const lines = [];
  for (const l of s.lines || []) {
    const qty = r3(l.qty);
    if (!qty) continue;   // v2.95: minus (wapsi) line bhi
    const lg = Number(l.godam) || godam;
    const it = itemMap.get(Number(l.id) + '|' + lg);
    if (!it) throw new Error(`Item nahi mila: ${l.name} (${l.id}) godam ${lg}`);
    const posRate = wholesale ? (Number(it.SaleRate3) || Number(it.SaleRateSize) || Number(it.SaleRate) || 0) : (Number(it.SaleRate) || 0);
    if (Number(it.CurrStock) < qty) log(`  Stock kam: ${String(it.ItemName).trim()} (stock ${it.CurrStock}, sale ${qty})`);
    const base = { ItemID: it.ItemID, name: String(it.ItemName).trim(), cost: Number(it.PurchaseRate) || 0, godam: lg, pack: Number(it.PackQty) || 0 };
    const kr = staff && (!negOnly || qty < 0) ? keptRate(keep, l) : undefined;
    if (kr !== undefined) lines.push({ ...base, qty, rate: r2(kr) });
    else if (staff && !wholesale) {
      // v1.5: POS ki Sale screen jaisa — poore carton "Cotton Rate" (SaleRate fi piece), khule piece "Peice Rate" (SaleRate2)
      const pk = Number(it.PackQty) || 0;
      const ctnRate = r2(Number(it.SaleRate) || 0), pcsRate = r2(Number(it.SaleRate2) || Number(it.SaleRate) || 0);
      // app v1.61 line ki ikai batati hai (unit 'ctn' / 'pcs'); purani app (unit nahi) -> pack se khud taqseem
      const cq = l.unit === 'ctn' ? qty : l.unit === 'pcs' ? 0 : (pk > 1 && qty > 0 ? Math.floor(qty / pk + 1e-9) * pk : 0), pq = r3(qty - cq);
      if (cq) lines.push({ ...base, qty: cq, rate: ctnRate });
      if (pq) lines.push({ ...base, qty: pq, rate: pcsRate });
    } else {
      const rate = r2(staff ? posRate : (Number(l.rate) >= 0 ? Number(l.rate) : posRate));
      lines.push({ ...base, qty, rate });
    }
  }
  if (!lines.length) throw new Error('Bill mein koi item nahi');
  const total = r2(lines.reduce((n, l) => n + l.qty * l.rate, 0));
  const cogs = lines.reduce((n, l) => n + l.qty * l.cost, 0);
  return { lines, total, cogs };
}

// ---- ek sale POS mein ----
async function postSale(s) {
  const p = await getPool();
  const B = await basics(p);
  const marker = MARK + s.id;

  // pehle ban chuki? (script beech mein band hui ho)
  const had = (await p.request().input('m', sql.VarChar(150), marker)
    .query('SELECT TOP 1 SaleID, SaleNo, TotalSale FROM dbo.Sale WHERE Description = @m AND DocStatusID <> 3')).recordset[0];
  if (had) {
    const crv = (await p.request().input('id', sql.Int, had.SaleID)
      .query("SELECT TOP 1 VoucherCode FROM dbo.Voucher WHERE DocumentType = 'CRV' AND DocumentNo = @id")).recordset[0];
    return { saleId: had.SaleID, saleNo: had.SaleNo, total: had.TotalSale, crvNo: crv?.VoucherCode || '', again: true };
  }

  const wholesale = s.mode === 'wholesale';
  const party = wholesale ? B.whole : B.counter;
  const godam = Number(s.godam) || 1, branch = Number(s.branch) || 1;
  const staff = s.role !== 'owner';

  const { lines, total, cogs } = await buildLines(p, s, godam, wholesale, staff, staff ? await returnOf(p, s) : null, true);
  const sm = await larkaOf(p, s);   // v1.14: 👦
  const cash = wholesale ? (total < 0 ? 0 : r2(Math.min(Math.max(Number(s.cash) || 0, 0), total))) : total;   // v2.95: wapsi bill (minus) — wholesale khate mein
  if (staff && Math.abs(total - Number(s.total)) > 0.5) log(`  Mulazim ka total ${s.total} tha, POS rate se ${total}`);

  const now = new Date();
  const who = s.role === 'owner' ? 'Malik' : 'Mulazim';
  let notes = `Created & Printed By:Blue Khata app (${who}) On:${now.toLocaleString('en-US')} at PC:${os.hostname()}\r\n`;
  if (wholesale && cash > 0) notes += `Cash Received By:Blue Khata app (${who}) On:${now.toLocaleString('en-US')} at PC:${os.hostname()}\r\n`;

  const tx = new sql.Transaction(p);
  await tx.begin();
  try {
    const sale = (await new sql.Request(tx)
      .input('SaleID', sql.Int, 0)
      .input('PartyID', sql.Int, party.PartyID)
      .input('BranchID', sql.Int, branch)
      .input('SaleNo', sql.VarChar(50), '')
      .input('SaleDate', sql.DateTime, now)
      .input('Description', sql.VarChar(150), marker)
      .input('CreatedBy', sql.Int, CREATED_BY)
      .input('CreatedOn', sql.DateTime, now)
      .input('UpdatedBy', sql.Int, 0)
      .input('UpdatedOn', sql.DateTime, null)
      .input('Remarks', sql.VarChar(150), clip(s.note ? `${party.PartyName.trim()} - ${s.note}` : party.PartyName, 150))
      .input('SystemNotes', sql.VarChar(sql.MAX), notes)
      .input('IsDiscPerc', sql.Bit, 0)
      .input('DiscountAmt', sql.Float, 0)
      .input('SaleDiscount', sql.Float, 0)
      .input('IsTaxPerc', sql.Bit, 1)
      .input('TaxAmount', sql.Float, 0)
      .input('SPID', sql.Int, SALE_PERSON)
      .input('SPCommPerc', sql.Float, 0)
      .input('SPCommAmt', sql.Float, 0)
      .input('CCNo', sql.VarChar(80), String(total))
      .input('MemoNo', sql.VarChar(50), '')
      .input('CashReceived', sql.Float, wholesale ? 0 : total)
      .input('TotalSale', sql.Float, total)
      .input('IsCreditSale', sql.Bit, wholesale ? 1 : 0)
      .input('IsCreditCardSale', sql.Bit, 0)
      .input('COGS', sql.Float, cogs)
      .input('ItemsDiscount', sql.Float, 0)
      .input('DocStatusID', sql.Int, 1)
      .input('ItemsTax', sql.Float, 0)
      .input('CancelAndNew', sql.Bit, 1)
      .input('SaleCustomerPhone', sql.VarChar(50), '')
      .input('DONo', sql.VarChar(50), '0')
      .input('Transport', sql.VarChar(50), '0')
      .input('BiltyNo', sql.VarChar(50), String(total))
      .input('BiltyDate', sql.DateTime, now)
      .input('DueDate', sql.DateTime, now)
      .input('IsOnlineSale', sql.Bit, 0)
      .input('vNetAmount', sql.Float, total)
      .input('IsCancleReturn', sql.Bit, 0)
      .input('SupplyManID', sql.Int, sm)   // v1.14: 👦 larka (POS list se jaancha hua) ya null
      .execute('dbo.usp_Sale_InsertUpdate')).recordset[0];

    for (const l of lines) {
      await new sql.Request(tx)
        .input('SaleDetailID', sql.Int, 0)
        .input('SaleID', sql.Int, sale.SaleID)
        .input('ItemID', sql.Int, l.ItemID)
        .input('Qty', sql.Float, l.qty)
        .input('Rate', sql.Float, l.rate)
        .input('Discount', sql.VarChar(10), '0')
        .input('Tax', sql.VarChar(10), '0')
        .input('Cost', sql.Float, l.cost)
        .input('ItemIncentive', sql.Float, 0)
        .input('Bonus', sql.Float, 0)
        .input('IsGetStore', sql.Bit, (l.godam || godam) !== branch ? 1 : 0)   // v1.6: godam wali line par POS gate pass
        .input('TradeOffer', sql.Float, 0)
        .input('Cotton', sql.Int, 0)
        .input('Bardana', sql.Int, 0)
        .input('GQgy', sql.Float, 0)
        .input('GBranchID', sql.Int, l.godam || godam)
        .execute('dbo.usp_SaleDetail_InsertUpdate');
    }

    // Wholesale ka usi waqt mila cash: CRV (POS jaisa: Cash Dr / party Cr, DocumentNo = SaleID)
    let crvNo = '';
    if (wholesale && cash > 0) {
      const v = (await new sql.Request(tx)
        .input('VoucherID', sql.Int, 0).input('BranchID', sql.Int, branch)
        .input('VoucherCode', sql.VarChar(20), '').input('VoucherDate', sql.DateTime, now)
        .input('VoucherType', sql.VarChar(10), 'CRV').input('DocumentType', sql.VarChar(10), 'CRV')
        .input('DocumentNo', sql.Int, sale.SaleID).input('VoucherStatusID', sql.Int, 1)
        .input('VoucherDesc', sql.VarChar(500), '').input('CreatedOn', sql.DateTime, now)
        .input('CreatedBy', sql.Int, CREATED_BY).input('UpdatedOn', sql.DateTime, null)
        .input('UpdatedBy', sql.Int, null).input('PostedOn', sql.DateTime, now)
        .input('PostedBy', sql.Int, CREATED_BY).input('ChequeDate', sql.DateTime, now)
        .input('ChequeNo', sql.VarChar(20), '').input('VoucherRemarks', sql.VarChar(500), `Sale No: ${sale.SaleNo}`)
        .input('SystemNote', sql.VarChar(8000), notes)
        .input('PartyID', sql.Int, party.PartyID).input('IsPresented', sql.Bit, 0).input('YearID', sql.Int, null)
        .execute('dbo.usp_Voucher_InsertUpdate')).recordset[0];
      for (const [ac, dr, cr] of [[B.cashAc, cash, 0], [party.AccountID, 0, cash]]) {
        await new sql.Request(tx)
          .input('VoucherDetailID', sql.Int, 0).input('VoucherID', sql.Int, v.VoucherID).input('CostCenterID', sql.Int, 0)
          .input('AccountID', sql.Int, ac).input('Description', sql.VarChar(500), `Sale No: ${sale.SaleNo}`)
          .input('Debit', sql.Float, dr).input('Credit', sql.Float, cr)
          .execute('dbo.usp_VoucherDetail_InsertUpdate');
      }
      crvNo = v.VoucherCode || '';
    }
    await tx.commit();
    return { saleId: sale.SaleID, saleNo: sale.SaleNo, total, cash, crvNo, lines, branch, partyName: String(party.PartyName || '').trim(), sm };
  } catch (e) {
    await tx.rollback().catch(() => {});
    throw e;
  }
}

// ================= v1.8: ✏️ BILL EDIT =================
// Sirf UN-POSTED (DocStatusID 1) bill. POS ke apne procedures: usp_Sale_InsertUpdate (wahi SaleID / SaleNo),
// usp_SaleDetail_DeleteBySaleID, usp_SaleDetail_InsertUpdate. Ek transaction. Hifazat: (1) baad mein bhi wahi SaleNo,
// DocStatusID 1, koi naya bill nahi bana, lines ginti theek; (2) stock — ya to bilkul POS ke hisaab se badla
// (purane wapas + naye kam) ya bilkul nahi chhua (un-posted par stock na lagta ho). Beech ki surat = ROLLBACK.
// Wholesale ka cash / CRV NAHI chhedte (sirf items / total) — party wahi.
const procCache = new Map();
async function procParams(p, name) {
  if (procCache.has(name)) return procCache.get(name);
  const r = (await p.request().input('n', sql.VarChar(200), name).query("SELECT PARAMETER_NAME AS n, DATA_TYPE AS t, CHARACTER_MAXIMUM_LENGTH AS l FROM INFORMATION_SCHEMA.PARAMETERS WHERE SPECIFIC_NAME = @n AND PARAMETER_MODE = 'IN' ORDER BY ORDINAL_POSITION")).recordset;
  if (!r.length) throw new Error('POS procedure nahi mila: ' + name);
  procCache.set(name, r); return r;
}
const sqlType = (t, l) => { const L = Number(l) > 0 ? Number(l) : sql.MAX; return ({ int: sql.Int, bigint: sql.BigInt, smallint: sql.SmallInt, tinyint: sql.TinyInt, bit: sql.Bit, float: sql.Float, real: sql.Real, decimal: sql.Decimal(18, 4), numeric: sql.Decimal(18, 4), money: sql.Money,
  datetime: sql.DateTime, datetime2: sql.DateTime2, date: sql.Date, smalldatetime: sql.SmallDateTime, varchar: sql.VarChar(L), nvarchar: sql.NVarChar(L), char: sql.Char(Number(l) > 0 ? Number(l) : 1), nchar: sql.NChar(Number(l) > 0 ? Number(l) : 1), text: sql.Text, ntext: sql.NText })[String(t).toLowerCase()] || sql.VarChar(sql.MAX); };
async function execProc(tx, p, name, vals) {
  const ps = await procParams(p, name), req = new sql.Request(tx), keys = Object.keys(vals);
  for (const x of ps) { const k = x.n.replace(/^@/, ''); const key = keys.find(z => z.toLowerCase() === k.toLowerCase()); req.input(k, sqlType(x.t, x.l), key ? vals[key] : null); }
  return req.execute('dbo.' + name);
}
// v1.19: edit mein kya badla — app ki bill line par "ghee: 5 -> 3" (kis ne / kab doc mein pehle se)
function editDiff(old, now) {
  const m = new Map(), put = (id, n, q, r, k) => { const x = m.get(id) || { n: '', a: 0, b: 0, ra: 0, rb: 0 }; if (n) x.n = String(n).trim(); x[k] = r3(x[k] + q); x['r' + k] += q * r; m.set(id, x); };
  old.forEach(o => put(Number(o.ItemID), o.ItemName, Number(o.Qty) || 0, Number(o.Rate) || 0, 'a'));
  now.forEach(l => put(Number(l.ItemID), l.name, l.qty, l.rate, 'b'));
  const out = [];
  for (const x of m.values()) {
    if (Math.abs(x.a - x.b) > 0.0005) out.push(!x.b ? `${x.n}: ${x.a} → hataya` : !x.a ? `${x.n}: naya ${x.b}` : `${x.n}: ${x.a} → ${x.b}`);
    if (x.a && x.b && Math.abs(x.ra / x.a - x.rb / x.b) > 0.01) out.push(`${x.n}: rate ${r2(x.ra / x.a)} → ${r2(x.rb / x.b)}`);
  }
  return out.slice(0, 12).map(t => clip(t, 90));
}
async function editSale(e) {
  const p = await getPool();
  const id = Number(e.posId);
  const head = (await p.request().input('id', sql.Int, id).query('SELECT * FROM dbo.Sale WHERE SaleID = @id')).recordset[0];
  if (!head) throw new Error('Bill POS mein nahi mila');
  const no = String(head.SaleNo || '').trim();
  if (e.saleNo && no !== String(e.saleNo).trim()) throw new Error(`Bill number mel nahi khata (${no} / ${e.saleNo})`);
  if (Number(head.DocStatusID) === 2) throw new Error('Bill POST ho chuka hai — edit nahi ho sakta');
  if (Number(head.DocStatusID) !== 1) throw new Error('Bill cancel / band hai — edit nahi ho sakta');
  const branch = Number(head.BranchID) || 1, wholesale = !!head.IsCreditSale, staff = e.role !== 'owner';
  const old = (await p.request().input('id', sql.Int, id).query('SELECT d.ItemID, d.Qty, d.Rate, d.GBranchID, i.ItemName FROM dbo.SaleDetail d LEFT JOIN dbo.Items i ON i.ItemID = d.ItemID WHERE d.SaleID = @id')).recordset;
  const built = await buildLines(p, { ...e, mode: wholesale ? 'wholesale' : 'counter' }, branch, wholesale, staff, rateMap(old), false);
  if (wholesale && built.total > 0 && Number(head.CashReceived) > built.total + 0.5) throw new Error(`Is bill par cash Rs ${head.CashReceived} mila hai — naya total Rs ${built.total} us se kam hai. POS mein khud edit karein`);
  const delta = new Map(), add = (i, b, q) => { const k = i + '|' + b; delta.set(k, r3((delta.get(k) || 0) + q)); };
  old.forEach(o => add(o.ItemID, Number(o.GBranchID) || branch, Number(o.Qty) || 0));
  built.lines.forEach(l => add(l.ItemID, Number(l.godam) || branch, -l.qty));
  const keys = [...delta.keys()], ids = [...new Set(keys.map(k => Number(k.split('|')[0])))].filter(Number.isFinite);
  const stockOf = async req => { const out = new Map(); if (!ids.length) return out;
    (await req.query(`SELECT ItemID, BranchID, CurrStock FROM dbo.ItemBranchRate WHERE ItemID IN (${ids.join(',')})`)).recordset.forEach(x => out.set(x.ItemID + '|' + x.BranchID, Number(x.CurrStock) || 0)); return out; };
  for (const n of ['usp_Sale_InsertUpdate', 'usp_SaleDetail_DeleteBySaleID', 'usp_SaleDetail_InsertUpdate']) await procParams(p, n);
  const maxBefore = (await p.request().query('SELECT MAX(SaleID) AS m FROM dbo.Sale')).recordset[0].m;
  const now = new Date(), who = e.role === 'owner' ? 'Malik' : 'Mulazim';
  const notes = String(head.SystemNotes || '') + `Edited By:Blue Khata app (${who}${e.byName ? ' ' + e.byName : ''}) On:${now.toLocaleString('en-US')} at PC:${os.hostname()}\r\n`;
  const tx = new sql.Transaction(p);
  await tx.begin();
  try {
    const before = await stockOf(new sql.Request(tx));
    const total = built.total;
    await execProc(tx, p, 'usp_Sale_InsertUpdate', { ...head, SaleID: id, SaleNo: head.SaleNo, UpdatedBy: CREATED_BY, UpdatedOn: now, SystemNotes: notes.slice(-7900),
      TotalSale: total, COGS: built.cogs, CashReceived: wholesale ? head.CashReceived : total, CCNo: String(total), BiltyNo: String(total), vNetAmount: total,
      CancelAndNew: 0, IsCancleReturn: 0, SaleCustomerPhone: head.SaleCustomerPhone ?? '', DocStatusID: 1 });
    await execProc(tx, p, 'usp_SaleDetail_DeleteBySaleID', { SaleID: id });
    for (const l of built.lines) {
      await new sql.Request(tx)
        .input('SaleDetailID', sql.Int, 0).input('SaleID', sql.Int, id).input('ItemID', sql.Int, l.ItemID)
        .input('Qty', sql.Float, l.qty).input('Rate', sql.Float, l.rate).input('Discount', sql.VarChar(10), '0').input('Tax', sql.VarChar(10), '0')
        .input('Cost', sql.Float, l.cost).input('ItemIncentive', sql.Float, 0).input('Bonus', sql.Float, 0)
        .input('IsGetStore', sql.Bit, (l.godam || branch) !== branch ? 1 : 0).input('TradeOffer', sql.Float, 0).input('Cotton', sql.Int, 0)
        .input('Bardana', sql.Int, 0).input('GQgy', sql.Float, 0).input('GBranchID', sql.Int, l.godam || branch)
        .execute('dbo.usp_SaleDetail_InsertUpdate');
    }
    // ---- hifazat ----
    const chk = (await new sql.Request(tx).input('id', sql.Int, id).query('SELECT SaleNo, DocStatusID, (SELECT COUNT(*) FROM dbo.SaleDetail WHERE SaleID = @id) AS N, (SELECT MAX(SaleID) FROM dbo.Sale) AS M FROM dbo.Sale WHERE SaleID = @id')).recordset[0];
    if (!chk || String(chk.SaleNo || '').trim() !== no) throw new Error('POS ne bill number badal diya — edit wapas');
    if (Number(chk.M) !== Number(maxBefore)) {   // v1.9.1: dukaan chal rahi — doosre PC ne bill banaya ho to theek; sirf hamare hukam se nayi Sale bani ho to wapas
      const mine = (await new sql.Request(tx).input('m', sql.Int, Number(maxBefore) || 0).input('n', sql.NVarChar(sql.MAX), notes.slice(-7900))
        .query('SELECT COUNT(*) AS c FROM dbo.Sale WHERE SaleID > @m AND CAST(SystemNotes AS NVARCHAR(MAX)) = @n')).recordset[0].c;
      if (Number(mine)) throw new Error('POS ne naya bill bana diya (purana nahi badla) — edit wapas');
    }
    if (Number(chk.N) !== built.lines.length) throw new Error(`Lines ${chk.N} bani, chahiye ${built.lines.length} — edit wapas`);
    if (Number(chk.DocStatusID) !== 1) throw new Error('Bill ka haal badal gaya — edit wapas');
    const after = await stockOf(new sql.Request(tx));
    let allExp = true, allZero = true;
    for (const k of keys) { const d = (after.get(k) || 0) - (before.get(k) || 0); if (Math.abs(d) > 0.01) allZero = false; if (Math.abs(d - delta.get(k)) > 0.01) allExp = false; }
    if (!allExp && !allZero) throw new Error('POS ne stock theek se nahi badla — kuch save NAHI kiya (POS se khud edit karein)');
    await tx.commit();
    return { saleNo: no, total, old: r2(Number(head.TotalSale) || 0), ch: editDiff(old, built.lines), stock: allExp ? 'theek' : 'un-posted par stock nahi lagta' };
  } catch (err) { await tx.rollback().catch(() => {}); throw err; }
}
// v1.13 (sale-post): 🧾 DABBE WALI TABLE (malik: "POS wali rasid jaisi side wali lines rasid ke andar") — har item dabbe mein,
//   Items | PCS | CTN | Rate; naam lamba ho to usi khane mein agli line; neeche daayein Amount; aakhir mein Total ka dabba. W ke hisaab se.
function boxTable(W, items, pcsSum, ctnSum) {
  // 2026-11-07 (malik: "POS wale bill jaisa — pehle Rate phir Amount usi qatar mein"): 5 khane Items | PCS | CTN | Rate | Amt ek qatar;
  //   Font B (chhota, W × 4/3 akshar) mein taake 5 khane aa jayein; naam lamba = usi khane mein agli line; "Rs …" wali alag line NAHI.
  const WB = Math.floor(W * 4 / 3);
  const cols = [Math.max(8, WB - 6 - 4 - 3 - 7 - 7), 4, 3, 7, 7];              // Items · PCS · CTN · Rate · Amt (+ 6 '|' = WB)
  const padL = (t, w) => { t = String(t ?? ''); return t.length > w ? t.slice(0, w) : t.padEnd(w); };
  const padR = (t, w) => { t = String(t ?? ''); return t.length > w ? t.slice(0, w) : t.padStart(w); };
  const fit = (t, w) => { t = String(t ?? ''); if (t.length > w) t = t.replace(/,/g, ''); if (t.length > w && t.includes('.')) t = t.replace(/\.\d+$/, ''); return t; };
  const row = c => '|' + padL(c[0], cols[0]) + '|' + padR(c[1], cols[1]) + '|' + padR(c[2], cols[2]) + '|' + padR(fit(c[3], cols[3]), cols[3]) + '|' + padR(fit(c[4], cols[4]), cols[4]) + '|';
  const sep = '+' + cols.map(w => '-'.repeat(w)).join('+') + '+';
  const wrap = (t, w) => { const o = []; let cur = ''; for (const x of String(t || '').trim().split(/\s+/).filter(Boolean)) { for (let y = x; y; y = y.slice(w)) { const c = y.slice(0, w); if (!cur) cur = c; else if ((cur + ' ' + c).length <= w) cur += ' ' + c; else { o.push(cur); cur = c; } } } if (cur) o.push(cur); return o.length ? o : ['']; };
  const out = [sep, row(['Items', 'PCS', 'CTN', 'Rate', 'Amt']), sep];
  for (const it of items) {
    const nm = wrap(it.name, cols[0]);
    nm.forEach((t, i) => out.push(row([t, i ? '' : it.pcs, i ? '' : it.ctn, i ? '' : it.rate, i ? '' : it.amt])));
    out.push(sep);
  }
  out.push('|' + padL('Total: PCS ' + pcsSum + ' / CTN ' + ctnSum, WB - 2) + '|', sep);
  return out;
}
async function handleEdit(doc) {
  const key = 'e' + doc.id;
  if (busy.has(key)) return;
  busy.add(key);
  try {
    const ref = editCol.doc(doc.id);
    const ok = await db.runTransaction(async t => { const cur = (await t.get(ref)).data(); if (!cur || cur.status !== 'new') return null; t.update(ref, { status: 'posting', postingAt: Date.now(), pc: os.hostname() }); return cur; });
    if (!ok) return;
    try {
      const r = await editSale(ok);
      await ref.update({ status: 'done', doneAt: Date.now(), total: r.total, old: r.old, ch: r.ch, stockNote: r.stock });
      if (ok.appId) await saleCol.doc(String(ok.appId)).update({ lines: ok.lines, total: r.total, editedAt: Date.now(), editedBy: String(ok.byName || '') }).catch(() => {});
      log(`✏️ Bill EDIT: ${r.saleNo} -> Rs ${r.total} (${ok.byName || ok.role}) · stock ${r.stock}`);
    } catch (e) {
      log(`✏️ Edit NAHI hua (${ok.saleNo}): ${e.message}`);
      await ref.update({ status: 'failed', error: clip(e.message, 300), doneAt: Date.now() }).catch(() => {});
    }
  } finally { busy.delete(key); }
}

// ---- Rasid (POS se parh kar — kuch save nahi hota) ----
// ---- Rasid (POS jaisi): naam, barcode, jadwal, total, cash, balance, neeche shop ki lines ----
const SHOP = {
  name: 'NOOR TRADERS',
  phone: '03450412515',
  lines: [
    'Agar hamare bill mein koi cheez aap ke ghar nahi',
    'pohanchi ya koi bhi maslaha ho to is number par',
    'rabta karein: 03450412515 Sami Ullah',
    '',
    'Bank HBL',
    'IBAN: PK90HABB0002577900846303',
    'Accounts title: Noor Traders',
    '',
    'Saman nikalwane ya home delivery ke liye list',
    'WhatsApp karein. Delivery/packing time 3 to 5 ghante.'
  ]
};

async function receiptFor(saleNo, saleId) {
  const p = await getPool();
  const req = p.request();
  const head = (await (saleId ? req.input('id', sql.Int, saleId).query(`SELECT s.*, pt.PartyName, pt.Address1 AS PartyArea FROM dbo.Sale s
      LEFT JOIN dbo.Party pt ON pt.PartyID = s.PartyID WHERE s.SaleID = @id`)
    : req.input('n', sql.VarChar(50), saleNo).query(`SELECT TOP 1 s.*, pt.PartyName, pt.Address1 AS PartyArea FROM dbo.Sale s
      LEFT JOIN dbo.Party pt ON pt.PartyID = s.PartyID WHERE LTRIM(RTRIM(s.SaleNo)) = @n AND s.DocStatusID <> 3 ORDER BY s.SaleID DESC`))).recordset[0];
  if (!head) throw new Error('Sale nahi mili: ' + (saleNo || saleId));
  const lines = (await p.request().input('id', sql.Int, head.SaleID).query(`SELECT d.Qty, d.Rate, d.Bonus, i.ItemName, i.PackQty
    FROM dbo.SaleDetail d JOIN dbo.Items i ON i.ItemID = d.ItemID WHERE d.SaleID = @id ORDER BY d.SaleDetailID`)).recordset;
  const crv = (await p.request().input('id', sql.Int, head.SaleID).query(`SELECT SUM(vd.Debit) AS cash FROM dbo.Voucher v
    JOIN dbo.VoucherDetail vd ON vd.VoucherID = v.VoucherID WHERE v.DocumentType = 'CRV' AND v.DocumentNo = @id`)).recordset[0];

  const W = PRINT_WIDTH;
  const n = v => Number(v || 0).toLocaleString('en-PK', { maximumFractionDigits: 2 });
  const n3 = v => Number(v || 0).toLocaleString('en-PK', { maximumFractionDigits: 3 });   // v1.5.1: tadad
  const pad = (t, w, right) => { t = String(t ?? ''); if (t.length > w) t = t.slice(0, w); return right ? t.padStart(w) : t.padEnd(w); };
  const line = (l, r) => { l = String(l); r = String(r); return (l + ' '.repeat(Math.max(1, W - l.length - r.length))).slice(0, W - r.length) + r; };
  const center = t => { t = String(t).slice(0, W); return ' '.repeat(Math.max(0, Math.floor((W - t.length) / 2))) + t; };
  const hr = '-'.repeat(W);

  // ESC/POS: barcode (CODE128) + bara/chhota text
  const ESC = '\x1b', GS = '\x1d';
  const big = t => ESC + '!' + '\x30' + t + ESC + '!' + '\x00';        // double height+width
  const bold = t => ESC + 'E' + '\x01' + t + ESC + 'E' + '\x00';
  const barcode = code => {
    const c = String(code || '').trim();
    if (!c) return '';
    return GS + 'h' + '\x50' + GS + 'w' + '\x02' + GS + 'H' + '\x02' + GS + 'k' + '\x49' + String.fromCharCode(c.length + 2) + '{B' + c + '\n';
  };

  const total = Number(head.TotalSale) || 0;
  const cash = head.IsCreditSale ? (Number(crv?.cash) || 0) : (Number(head.CashReceived) || 0);
  const out = [];
  out.push(ESC + '@');                                   // reset
  out.push(ESC + 'a' + '\x01');                          // center
  out.push(big(SHOP.name));
  out.push(SHOP.phone);
  if (UR.isOn() && UR.dateLine) out.push(UR.dateLine(head.SaleDate, 50));   // v1.12 (2026-10-20): 📅 Urdu tareekh bari
  try { const D = UR.dlv && UR.dlv(); if (D) { out.push(bold(D.en1)); if (D.ur) out.push(UR.line(D.ur1, 62, 1)); out.push(bold(D.en2)); if (D.ur) out.push(UR.line(D.ur2, 56, 1)); } } catch {}   // v1.17 (2026-11-09): 🚚 delivery patti (printConfig.dlv / dlvChg)
  out.push(ESC + 'a' + '\x00');                          // left
  out.push(hr);
  { const no = 'Sale No: ' + String(head.SaleNo || '').trim(), dt = new Date(head.SaleDate).toLocaleString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: true });   // v1.12: 32 harf mein number kat jata tha
    if (no.length + dt.length + 1 <= W) out.push(line(no, dt)); else out.push(ESC + 'E\x01' + no + ESC + 'E\x00', ESC + 'a\x02' + dt + ESC + 'a\x00'); }
  out.push(ESC + 'a' + '\x01');
  out.push(barcode(String(head.SaleNo || '').trim()));
  out.push(ESC + 'a' + '\x00');
  out.push('Customer: ' + String(head.PartyName || '').trim());
  if (head.PartyArea && String(head.PartyArea).trim()) out.push(String(head.PartyArea).trim());
  out.push(hr);
  let pcsSum = 0, ctnSum = 0; const items = [];
  for (const l of lines) {
    const pack = Number(l.PackQty) || 0, qty = Number(l.Qty) || 0;
    const ctn = pack > 1 ? Math.floor(qty / pack) : 0;
    const pcs = pack > 1 ? r3(qty - ctn * pack) : qty;
    pcsSum += pcs; ctnSum += ctn;
    const amt = Math.round(qty * Number(l.Rate) * 100) / 100;
    items.push({ name: String(l.ItemName || '').trim().slice(0, 60), pcs: n3(pcs), ctn: n(ctn), rate: n(l.Rate), amt: n(amt) });
  }
  out.push(ESC + '!\x01'); for (const x of boxTable(W, items, n3(r3(pcsSum)), n(ctnSum))) out.push(x); out.push(ESC + '!\x00');   // v1.16: 5 khane, Font B
  out.push(ESC + 'a' + '\x02');                          // right
  out.push(big('Rs.' + n(total)));
  out.push(ESC + 'a' + '\x00');
  out.push(line('Cash Received:', 'Rs.' + n(cash)));
  out.push(line(head.IsCreditSale ? 'Balance (Udhaar):' : 'Balance:', 'Rs.' + n(Math.round((total - cash) * 100) / 100)));
  out.push(hr);
  for (const t of SHOP.lines) out.push(t);
  out.push('');   // 2026-10-27: kaghaz kam (GS V 66 khud kaatne tak)
  out.push(GS + 'V' + '\x42' + '\x00');                  // paper cut
  return out.join('\r\n');
}

// RAW print: ESC/POS bytes seedha printer ko (barcode/bara text chalta hai)
const tdOf = () => { try { return require('./th-drv.js'); } catch { return null; } };   // 2026-11-30: 🖨 th-drv — Epson driver wala thermal = parchi tasveer ban kar driver se (RAW nahi)
function printText(text, printer = PRINTER_NAME) {   // v1.9: worker se (tez); worker na chale to nt-parchi khud purana tareeqa
  if (UR.has(text)) { try { const P = getParchi(); return P.sendJobs([UR.toJob(text, { font: P.FONT_UR, dots: P.DOTS })], printer || PRINTER_NAME); } catch (e) { text = UR.strip(text); } }   // v1.11: Urdu tasveer
  try { return getParchi().sendRaw(text, printer || PRINTER_NAME); } catch (e) { return printTextOld(text, printer); }
}
function printTextOld(text, printer = PRINTER_NAME) {
  const TD = tdOf(); if (TD && TD.isDrv(printer || PRINTER_NAME)) return TD.sendText(text, printer || PRINTER_NAME, 'Rasid');   // v1.18
  const file = path.join(DIR, 'sale-print.bin');
  fs.writeFileSync(file, Buffer.from(text, 'binary'));
  const ps = `
$ErrorActionPreference='Stop'
$name='${String(printer || PRINTER_NAME).replace(/'/g, "''")}'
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
[RawCached]::Send($name,$bytes,'Rasid')
`;
  const psFile = path.join(DIR, 'raw-print.ps1');
  fs.writeFileSync(psFile, ps);
  return new Promise(res => {
    require('child_process').execFile('powershell.exe',
      ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', psFile],
      { timeout: 20000 }, err => res(err));
  });
}
// ---- v1.10 (2026-10-14): GATE PASS — malik: "sab kuch khatam, sirf item ki quantity" + bara, gehra font.
//      Heading / godam / Sale No / waqt / barcode / customer / total / dastakhat SAB hata diye. Har item: naam (mota + do guna
//      ooncha), neeche daayein quantity (mota + do guna bara). Signature wahi (godamName, saleNo, partyName, when ab istemal nahi).
function gatePassText(godamName, rows, saleNo, partyName, when) {
  const ESC = '\x1b', GS = '\x1d', W = PRINT_WIDTH;
  const n3 = v => Number(v || 0).toLocaleString('en-PK', { maximumFractionDigits: 3 });
  const r3v = v => Math.round((Number(v) || 0) * 1000) / 1000;
  const wrap = (t, w) => { const o = []; let cur = ''; for (const x of String(t || '').trim().split(/\s+/).filter(Boolean)) { for (let y = x; y; y = y.slice(w)) { const c = y.slice(0, w); if (!cur) cur = c; else if ((cur + ' ' + c).length <= w) cur += ' ' + c; else { o.push(cur); cur = c; } } } if (cur) o.push(cur); return o.length ? o : ['']; };
  const out = [ESC + '@', ESC + 'G' + '\x01'];   // ESC G 1 = double-strike (gehra)
  if (UR.isOn() && UR.dateLine) out.push(UR.dateLine(when || Date.now(), 44));   // v1.12 (2026-10-20): 📅 upar Urdu tareekh
  const byItem = new Map();   // ek item ki carton/piece wali do lines jama kar ke ek qatar
  for (const l of rows) { const k = l.ItemID; const o = byItem.get(k) || { name: l.name, pack: l.pack, qty: 0, ur: UR.item ? UR.item(k, l.name) : UR.get(k) };   /* v1.15: na ho to bina AI Urdu */ o.qty = r3v(o.qty + l.qty); byItem.set(k, o); }
  let i = 0;
  for (const o of byItem.values()) {
    const pack = Number(o.pack) || 0, qty = o.qty;
    const ctn = pack > 1 ? Math.floor(qty / pack + 1e-9) : 0;
    const pcs = pack > 1 ? r3v(qty - ctn * pack) : qty;
    const q = ctn && pcs ? ctn + ' CTN + ' + n3(pcs) + ' PCS' : ctn ? ctn + ' CTN' : n3(pcs) + ' PCS';
    if (i++) out.push(ESC + '!' + '\x00' + '-'.repeat(W));
    for (const t of wrap(o.name, W)) out.push(ESC + '!' + '\x18' + t);   // mota + do guna ooncha
    if (o.ur) out.push(UR.line(o.ur, 48));   // v1.11: 🔤 Urdu naam (bara, mota)
    out.push(ESC + 'a' + '\x02' + ESC + '!' + (q.length * 2 <= W ? '\x38' : '\x18') + q + ESC + '!' + '\x00' + ESC + 'a' + '\x00');   // mota + do guna bara
  }
  out.push(ESC + 'G' + '\x00', '');   // 2026-10-27: kaghaz kam
  out.push(GS + 'V' + '\x42' + '\x00');
  return out.join('\r\n');
}
async function printGatePasses(r, printer = PRINTER_NAME, gateOn = false) {   // v1.14: gateOn = app ka 🚪 switch — branch (NOOR TRADERS) wali lines ki bhi parchi
  if (!AUTO_PRINT || !Array.isArray(r.lines)) return;
  const gp = r.lines.filter(l => Number(l.godam) && (gateOn || Number(l.godam) !== Number(r.branch)));
  if (!gp.length) return;
  const p = await getPool();
  const names = {};
  (await p.request().query('SELECT BranchID, BranchName FROM dbo.Branch')).recordset
    .forEach(x => { names[x.BranchID] = String(x.BranchName || '').trim(); });
  const godams = [...new Set(gp.map(l => Number(l.godam)))];
  const when = new Date();
  for (const g of godams) {
    const err = await printText(gatePassText(names[g] || ('Godam ' + g), gp.filter(l => Number(l.godam) === g), r.saleNo, r.partyName, when), printer);   // bill wale printer par hi
    log(err ? 'Gate pass print nahi hua (' + (names[g] || g) + '): ' + err.message : 'GATE PASS print: ' + (names[g] || g) + ' · Sale ' + r.saleNo);
  }
}
// 2026-10-04: TOKEN parchi (bara number + Urdu "اس بل کے N کریٹ ہیں" + Crate i/N + Bill #) — wahi jo app 'Yehi device' / NT-PRINT par chhapti hai.
// nt-parchi.js saanjha: raster PowerShell (NtPrint1.dll) se, har parchi ALAG job + cut.
let PARCHI = null;
const getParchi = () => PARCHI || (PARCHI = require('./nt-parchi.js').make({ dir: DIR, width: PRINT_WIDTH }));
async function printTokens(d, saleNo, printer) {
  const tok = Number(d.token) || 0, n = Math.max(1, Math.min(20, Number(d.crates) || 1));
  if (!tok && !Number(d.crates)) return;
  const err = await getParchi().sendJobs(PARCHI.tokenJobs({ saleNo, token: tok, crates: n, doneAt: Date.now() }), printer || PRINTER_NAME);
  if (err) log('Token parchi nahi hui (' + printer + '): ' + err.message); else log(`Token parchi: ${tok || '-'} x${n} -> ${printer || PRINTER_NAME}`);
}
async function printSale(saleNo, saleId, copies = 1, printer = PRINTER_NAME) {   // 2026-10-01: bill `copies` dafa (1-3), gate pass alag (ek hi)
  if (!AUTO_PRINT) return;
  const text = await receiptFor(saleNo, saleId), n = Math.min(3, Math.max(1, Number(copies) || 1));
  for (let i = 0; i < n; i++) { const err = await printText(text, printer); if (err) { log('Print nahi hua (' + printer + '): ' + err.message); return; } }
  log('Rasid print: Sale ' + saleNo + (n > 1 ? ' x' + n : '') + (printer !== PRINTER_NAME ? ' -> ' + printer : ''));
}

// ---- Firestore se kaam ----
const busy = new Set();
let queue = Promise.resolve();
const later = fn => { queue = queue.then(fn).catch(e => { log('Masla: ' + e.message); if (e?.code === 16 || /UNAUTHENTICATED|invalid authentication credentials/i.test(String(e?.message))) { log('Firebase ka rabta toot gaya (UNAUTHENTICATED) — script 30 sec mein nayi chabi se dobara shuru hogi'); setTimeout(() => process.exit(1), 500); } }); };   // 2026-09-30: pehle bas likh kar aage chal padti thi, bill atak jate

// 2026-10-04: counter 'local' (app khud chhapti) ya 'pc:<id>' (us PC ka NT-PRINT) — yeh script print NAHI karti
const notHere = c => c === 'local' || String(c || '').startsWith('pc:');
async function handleSale(doc) {
  const id = doc.id;
  if (busy.has(id)) return;
  busy.add(id);
  try {
    const ref = saleCol.doc(id);
    const ok = await db.runTransaction(async t => {
      const cur = (await t.get(ref)).data();
      if (!cur || !['new', 'posting'].includes(cur.status)) return null;
      t.update(ref, { status: 'posting', postingAt: Date.now(), pc: os.hostname() });
      return cur;
    });
    if (!ok) return;
    try {
      const r = await postSale({ ...ok, id });
      const upd = ref.update({ status: 'done', saleNo: r.saleNo, saleId: r.saleId, crvNo: r.crvNo || '', total: r.total,
        ...(r.cash != null ? { cash: r.cash } : {}), doneAt: Date.now(), error: FieldValue.delete() });   // v1.9: intezar nahi — print saath saath
      upd.catch(() => {});   // (rad ho to neeche await par pakra jata hai)
      if (r.again || notHere(ok.counter)) await upd;
      log(`${r.again ? 'Pehle se bani thi' : 'Sale ban gayi'}: ${r.saleNo} · ${ok.mode} · Rs ${r.total}${r.crvNo ? ' · ' + r.crvNo : ''}${r.sm && MEN?.get(r.sm) ? ' · 👦 ' + MEN.get(r.sm) : ''}`);
      if (!r.again && notHere(ok.counter)) log(`Print yahan nahi: counter ${ok.counter} (${String(ok.counter).startsWith('pc:') ? 'NT-PRINT us PC par chhapega' : 'app usi device par chhapti hai'})`);
      else if (!r.again) {
        const pr = printerFor(ok.counter);
        await printSale(r.saleNo, r.saleId, ok.copies, pr).catch(e => log('Print masla: ' + e.message));
        await printGatePasses(r, pr, Number(ok.gate) > 0).catch(e => log('Gate pass masla: ' + e.message));   // v1.14: 🚪 switch ON = NOOR TRADERS ki bhi
        await printTokens(ok, r.saleNo, pr).catch(e => log('Token masla: ' + e.message));   // 2026-10-04: har crate ka TOKEN bhi (nt-parchi)
        await upd;
      }
    } catch (e) {
      log(`Sale NAHI bani (${id}): ${e.message}`);
      await ref.update({ status: 'failed', error: clip(e.message, 300), doneAt: Date.now() }).catch(() => {});
    }
  } finally { busy.delete(id); }
}

async function handlePrint(doc) {
  const d = doc.data();
  if (notHere(d.counter)) return;   // 2026-10-04: 💻 PC / yehi device wala dobara print yahan nahi
  const key = 'p' + doc.id;
  if (busy.has(key)) return;
  busy.add(key);
  try {
    if (d.status === 'done' && d.saleNo) await printSale(d.saleNo, d.saleId, d.copies, printerFor(d.counter));
    await doc.ref.update({ printReq: FieldValue.delete(), printedAt: Date.now() });
  } catch (e) { log('Dobara print masla: ' + e.message); }
  finally { busy.delete(key); }
}

function listen() {
  const fail = name => e => { log(`${name} listener toot gaya: ${e.message} — band, bat 30 second mein dobara chalayega`); process.exit(1); };
  saleCol.where('status', 'in', ['new', 'posting']).onSnapshot(s => {
    s.docChanges().forEach(c => { if (c.type !== 'removed') later(() => handleSale(c.doc)); });
  }, fail('Sale'));
  editCol.where('status', '==', 'new').onSnapshot(s => {   // v1.8: ✏️ bill edit
    s.docChanges().forEach(c => { if (c.type !== 'removed') later(() => handleEdit(c.doc)); });
  }, fail('Edit'));
  saleCol.where('printReq', '>', 0).onSnapshot(s => {
    s.docChanges().forEach(c => { if (c.type !== 'removed') later(() => handlePrint(c.doc)); });
  }, fail('Print'));
}

// ---- shuru ----
if (process.argv.includes('--print')) {
  const no = process.argv[process.argv.indexOf('--print') + 1];
  printSale(no).then(() => process.exit(0)).catch(e => { console.error('Nahi hua:', e.message); process.exit(1); });
} else {
  const lock = net.createServer();
  lock.once('error', () => { console.log('sale-post pehle se chal raha hai.'); process.exit(3); });
  lock.listen(LOCK_PORT, '127.0.0.1', async () => {
    try {
      await basics(await getPool());
      try { getParchi().warm(); } catch {}   // v1.9: PowerShell print worker pehle se garam
      log('sale-post v1.14 chal raha hai — app ki sale ka intezar. Band: Ctrl+C');
      listen();
      pushMen(); setInterval(pushMen, 10 * 60 * 1000);   // v1.14: 👦 larkon ki list (har 10 min, sirf badle to likhe)
    } catch (e) { log('Shuru nahi hua: ' + e.message); process.exit(1); }
  });
}
// th-drv v1.5 (2026-12-05): thermal ki aam likhai moti (Bold) — is service ko sirf dobara shuru karne ke liye chhua.
// th-drv v1.6 (2026-12-06): thermal par zero saada gol (8 jaisa na lage) — is service ko sirf dobara shuru karne ke liye chhua.
