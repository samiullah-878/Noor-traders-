// =========================================================
//  sync-bills.js  v10 (2026-12-23: 📅 posBills.date POS ki ghari wali tareekh — shaam 7 ke baad ka bill agle din ka nahi) ·
//  v9 (2026-12-23: ⚡ naye / edit bill ke nishan (bills-now.flag) par khata bhi FORAN — `node sync.js --foran` saath chalati hai, nishan har 2 s dekhti hai)
//  v8 (2026-12-14: discount wale bill par discP = IsDiscPerc (0 = raqam) — app 🚚 kiraya pehchanti hai) · v4.2 (2026-09-30: lines POS ki tarteeb se)  —  POS ke purchase bill ki poori tafseel
//  item, godam, CTN rate, PCS rate, qty, total
//  SQL mein kuch LIKHTA nahi - sirf padhta hai.
//  v7 (2026-10-08): har line par sr = us BILL ke bechne ke rate, FI PIECE (PurchaseDetail ke khane — POS purchase screen
//     wale R.CTN/R.PCS/W.CTN/W.PCS): { r: SaleRate (R CTN ÷ pack), r2: SaleRate2 (R PCS), w: SaleRate3 (W CTN ÷ pack),
//     ws: SaleRateSize (W PCS) }. App bill Edit mein BILKUL yahi rate dikhati hai (pehle apni yaad se lagati thi).
//     Khana na mile / sab 0 hon to sr nahi bhejte (app POS ke maujooda item rate leti hai). stamp par koi asar nahi.
//  v6 (22-Sep-2026): bills-now.flag (purchase-post v4 likhta hai) har 5 second dekhti hai — ho to FORAN chakkar (2 minute
//     ka intezar nahi). Baqi sab v5 jaisa.
//  v5 (22-Sep-2026, ASAL v4 par): app ki "✏️ POS Purchase screen mein Edit" ke liye bill par purchaseId, posPartyId,
//     docStatus, invoiceNo, stamp (purchase-post.js edit se pehle isi se milata hai) aur har line par itemId, qtyPcs
//     (asal Qty = pieces), ratePcs (asal Rate fi piece), godamId. v4 ke saare field (qty/loose/status...) waise hi.
// =========================================================

const sql = require('mssql');
// 2026-10-01 HEARTBEAT: har 30 sec '<script>.alive' mein waqt — doctor 3 min purana dekhe to script ko latki samajh kar dobara chalata hai
const ZINDA = (() => { try { return require('./zinda.js')(__filename, { sql: true }); } catch (e) { const f = require('path').join(__dirname, require('path').basename(__filename, '.js') + '.alive'), w = () => { try { require('fs').writeFileSync(f, String(Date.now())); } catch {} }; w(); setInterval(w, 30000).unref(); return { beat: w, guard: fn => fn }; } })();   // 2026-10-11: 💓 sachi dhadkan (zinda.js) — purani 30-sec khud-likhne wali hatayi
const { initializeApp, cert, getApps } = require('firebase-admin/app');
const { getFirestore } = require('firebase-admin/firestore');
const crypto = require('crypto');
const fs = require('fs');

// ---------- SETTINGS ----------

const SQL_CONFIG = require('./sql-config.js');   // v2026-09-25: setting local-config.json se (PC Doctor) — password yahan NAHI

const BUSINESS_ID = 'noor-traders';
const START_DATE = '2026-09-15';   // is tareekh se aage ke bill
const ENTRY_PREFIX = 'pos-';       // sync.js wali id ka shuruati hissa
const LOOP_MINUTES = 2;            // 0 = ek dafa
const STATE_FILE = './last-bills.json';
const MAX_DELETE = 20;             // is se zyada bill ek dafa "gayab" hon to kuch nahi mitata (SQL ki ghalti ho sakti hai)

// ---------- neeche kuch badalne ki zaroorat nahi ----------

if (!getApps().length) {
  initializeApp({ credential: cert(require('./firebase-key.json')) });
}
const db = getFirestore();
const billCol = db.collection('businesses').doc(BUSINESS_ID).collection('posBills');

const paisa = n => Math.round((Number(n) || 0) * 100);
const num = n => Math.round((Number(n) || 0) * 1000) / 1000;
const hashOf = v => crypto.createHash('sha1').update(JSON.stringify(v)).digest('hex');
const readState = () => { try { return JSON.parse(fs.readFileSync(STATE_FILE, 'utf8')); } catch { return {}; } };
const saveState = st => { try { fs.writeFileSync(STATE_FILE, JSON.stringify(st)); } catch {} };
// v10: POS ki tareekh = POS ki ghari wali (mssql useUTC default: UTC wale khane = POS ka asal din) — shaam 7 ke baad ka bill agle din ka na bane
const POS_UTC = !(SQL_CONFIG.options && SQL_CONFIG.options.useUTC === false);
const dateStr = d => { const x = new Date(d), p = n => String(n).padStart(2, '0');
  return POS_UTC ? x.getUTCFullYear() + '-' + p(x.getUTCMonth() + 1) + '-' + p(x.getUTCDate()) : x.getFullYear() + '-' + p(x.getMonth() + 1) + '-' + p(x.getDate()); };

// Column ka naam alag ho sakta hai — jo mile wahi le lein
function pick(row, names) {
  for (const n of names) {
    for (const key of Object.keys(row)) {
      if (key.toLowerCase() === n.toLowerCase() && row[key] != null) return row[key];
    }
  }
  return null;
}

// Branch ke asal naam (Noor Traders, Godam 1 waghera)
// v5: bill ki haalat ka nishan — purchase-post.js mein BILKUL yahi function hai (dono ek jaise rehne chahiyein)
function billStamp(partyId, rows) {
  const s = rows.map(r => [Number(r.ItemID), Number(r.Qty), Number(r.Rate), Number(r.GBranchID) || 0].join('|')).sort().join(';');
  return crypto.createHash('sha1').update(String(partyId) + '#' + s).digest('hex').slice(0, 16);
}

async function branchNames(pool) {
  try {
    const t = await pool.request().query(`
      SELECT TOP 1 c.TABLE_NAME AS T, n.COLUMN_NAME AS N
      FROM INFORMATION_SCHEMA.COLUMNS c
      JOIN INFORMATION_SCHEMA.COLUMNS n ON n.TABLE_NAME = c.TABLE_NAME
      WHERE c.COLUMN_NAME = 'BranchID' AND c.TABLE_NAME LIKE '%Branch%'
        AND n.COLUMN_NAME LIKE '%Name%'
      ORDER BY LEN(c.TABLE_NAME)`);
    if (!t.recordset.length) return {};
    const { T, N } = t.recordset[0];
    const r = await pool.request().query(`SELECT BranchID, [${N}] AS BranchName FROM dbo.[${T}]`);
    const map = {};
    r.recordset.forEach(x => { map[x.BranchID] = String(x.BranchName || '').trim(); });
    return map;
  } catch { return {}; }
}

const Q_HEAD = `
SELECT p.PurchaseID, p.PurchaseNo, p.PurchaseDate, p.DocStatusID, p.PartyID, p.PartyInvoiceNo,
       pt.PartyName, pt.Phone1,
       ISNULL(p.TaxAmount,0) AS TaxAmount,
       ISNULL(p.DiscountAmt,0) AS DiscountAmt,
       ISNULL(p.IsDiscPerc,0) AS IsDiscPerc
FROM dbo.Purchase p
JOIN dbo.Party pt ON pt.PartyID = p.PartyID
WHERE p.PurchaseDate >= @startDate
`;

// d.* — taake har column mil jaye, naam chahe kuch bhi ho
const Q_LINES = `
SELECT d.*, i.ItemName, i.ItemCode, i.PackQty AS ItemPackQty, i.PackQtyName, i.QtyName
FROM dbo.PurchaseDetail d
JOIN dbo.Items i ON i.ItemID = d.ItemID
JOIN dbo.Purchase p ON p.PurchaseID = d.PurchaseID
WHERE p.PurchaseDate >= @startDate
ORDER BY d.PurchaseID, d.PurchaseDetailID   -- 2026-09-30: jis tarteeb se item lage (POS ki line ID), wohi tarteeb app mein
`;

async function readBills(pool, names) {
  const heads = (await pool.request().input('startDate', sql.Date, START_DATE).query(Q_HEAD)).recordset;
  const lines = (await pool.request().input('startDate', sql.Date, START_DATE).query(Q_LINES)).recordset;

  const byId = new Map();
  for (const h of heads) {
    byId.set(h.PurchaseID, {
      id: ENTRY_PREFIX + h.PurchaseID,
      billNo: String(h.PurchaseNo || '').trim(),
      status: Number(h.DocStatusID) || 1,   /* v-posting */
      date: dateStr(h.PurchaseDate),
      partyName: String(h.PartyName || '').trim(),
      partyPhone: String(h.Phone1 || '').trim(),
      tax: paisa(h.TaxAmount),
      discount: paisa(h.DiscountAmt),
      ...(Number(h.DiscountAmt) ? { discP: Number(h.IsDiscPerc) ? 1 : 0 } : {}),   // v8: sirf discount wale bill (baqi ka hash wahi)
      purchaseId: h.PurchaseID,                      /* v5 */
      posPartyId: h.PartyID,
      docStatus: h.DocStatusID == null ? null : Number(h.DocStatusID),
      invoiceNo: String(h.PartyInvoiceNo || '').trim(),
      lines: [],
      _raw: []
    });
  }

  for (const l of lines) {
    const bill = byId.get(l.PurchaseID);
    if (!bill) continue;

    // GBranchID = godam. Qty = carton ki ginti. Rate = ek carton ka bhao.
    const branchId = pick(l, ['GBranchID','BranchID']);
    // v4: Qty = pieces (kg) aur Rate = fi piece (POS PurchaseDetail) — carton khud nikaalo
    const pcsQty   = Number(pick(l, ['Qty','Quantity']) ?? 0);          // kul pieces
    const pcsRate  = Number(pick(l, ['Rate','PreRate']) ?? 0);          // ek piece ka bhao
    const perCtn   = Number(l.ItemPackQty) || 0;                        // ek carton mein kitne pcs
    const ctnQty   = perCtn > 1 ? Math.floor(pcsQty / perCtn + 1e-9) : pcsQty;
    const loosePcs = perCtn > 1 ? Math.round((pcsQty - ctnQty * perCtn) * 1000) / 1000 : 0;
    const ctnRate  = perCtn > 1 ? pcsRate * perCtn : pcsRate;
    const bonus    = pick(l, ['Bonus','BonusQty']);
    const amount   = pick(l, ['Amount','NetAmount','TotalAmount','LineTotal']);
    const total    = amount != null ? Number(amount) : pcsRate * pcsQty;
    // v7: is bill ke bechne ke rate (fi piece) — POS purchase screen par jo dikhte hain
    const r4 = v => Math.round((Number(v) || 0) * 10000) / 10000;
    const sr = { r: r4(pick(l, ['SaleRate'])), r2: r4(pick(l, ['SaleRate2'])), w: r4(pick(l, ['SaleRate3'])), ws: r4(pick(l, ['SaleRateSize'])) };
    const hasSr = sr.r > 0 || sr.r2 > 0 || sr.w > 0 || sr.ws > 0;

    bill.lines.push({
      name: String(l.ItemName || '').trim(),
      code: String(l.ItemCode || '').trim(),
      godam: branchId != null ? (names[branchId] || ('Branch ' + branchId)) : '',
      qty: num(ctnQty),                                   // poore carton
      loose: perCtn > 1 ? num(loosePcs) : null,           // baqi khule pcs
      perCtn: perCtn > 1 ? num(perCtn) : null,            // 1 carton = kitne pcs
      totalPcs: perCtn > 1 ? num(pcsQty) : null,          // kul pieces
      ctn: paisa(ctnRate),                                // carton ka rate
      pcs: perCtn > 1 ? paisa(pcsRate) : null,            // ek piece ka rate
      bonus: bonus != null ? num(bonus) : null,
      cName: String(l.PackQtyName || 'Ctn').trim(),
      uName: String(l.QtyName || 'Pcs').trim(),
      total: paisa(total),
      itemId: l.ItemID,                                   // v5
      qtyPcs: num(pcsQty),
      ratePcs: Math.round((pcsRate || 0) * 10000) / 10000,
      godamId: branchId != null ? Number(branchId) : null,
      ...(hasSr ? { sr } : {})                            // v7
    });
    bill._raw.push(l);
  }

  for (const bill of byId.values()) {
    bill.stamp = billStamp(bill.posPartyId, bill._raw);   // v5
    delete bill._raw;
    bill.items = bill.lines.length;
    bill.net = bill.lines.reduce((s, l) => s + l.total, 0) + bill.tax - bill.discount;
  }
  return [...byId.values()];
}

// v9: ⚡ app se bill bana / edit hua -> khate ki entry bhi abhi (sync.js ka wahi kaam, 5 min ka intezar nahi). Ek waqt ek; beech mein naya nishan aaye to aakhir mein ek aur.
// sync-log.txt mein nahi likhta (bat us file ko khula rakhti hai) — ek line yahin bills-log mein.
const { spawn } = require('child_process');
let khBusy = false, khAgain = false;
function khataNow() {
  if (khBusy) { khAgain = true; return; }
  khBusy = true;
  const t0 = Date.now(); let out = '', over = false, kill = null;
  const done = why => {
    if (over) return; over = true; clearTimeout(kill);
    const n = k => { const m = out.match(new RegExp(k + '\\s*:\\s*(\\d+)')); return m ? Number(m[1]) : 0; };
    const bad = ((out.match(/ERROR: .*/) || [''])[0] || why).slice(0, 160);
    console.log(`[${new Date().toLocaleTimeString()}] ⚡ khata foran: ${bad ? '⚠️ ' + bad + ' — 5 min wala chakkar khud karega' : n('Purchase entries likhi') + n('POS edit se theek hui') + ' bill khate mein'} (${((Date.now() - t0) / 1000).toFixed(1)} s)`);
    khBusy = false;
    if (khAgain) { khAgain = false; khataNow(); }
  };
  try {
    const c = spawn(process.execPath, [require('path').join(__dirname, 'sync.js'), '--foran'], { cwd: __dirname, windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'] });
    const add = d => { if (out.length < 20000) out += d; };
    c.stdout.on('data', add); c.stderr.on('data', add);
    c.on('error', e => done('nahi chali: ' + e.message));
    c.on('close', code => done(code === 0 ? '' : 'beech mein ruki'));
    kill = setTimeout(() => { try { c.kill(); } catch {} done('3 min mein jawab nahi'); }, 180000);
  } catch (e) { done('nahi chali: ' + e.message); }
}

let firstRun = true;   // script shuru hone par ek dafa Firestore se milaan (purane bache hue bill)

async function push(bills) {
  const state = readState(), fresh = {};
  if (!bills.length) {   // SQL se kuch na aaya: kuch mat mitao, purani haalat rakho
    return { written: 0, skipped: 0, removed: 0, total: 0 };
  }
  let written = 0, skipped = 0;
  for (let i = 0; i < bills.length; i += 400) {
    const batch = db.batch();
    let inBatch = 0;
    for (const bill of bills.slice(i, i + 400)) {
      const hash = hashOf(bill);
      fresh[bill.id] = hash;
      if (state[bill.id] === hash) { skipped++; continue; }
      batch.set(billCol.doc(bill.id), { ...bill, updatedAt: Date.now() });
      written++; inBatch++;
    }
    if (inBatch) await batch.commit();
  }

  // POS mein delete hue bill app se bhi hatao (sirf "pos-" wale, START_DATE ke baad ke)
  const gone = new Set(Object.keys(state).filter(id => !(id in fresh)));
  if (firstRun) {
    const snap = await billCol.where('date', '>=', START_DATE).select().get();
    snap.forEach(d => { if (d.id.startsWith(ENTRY_PREFIX) && !(d.id in fresh)) gone.add(d.id); });
  }
  let removed = 0;
  if (gone.size > MAX_DELETE) {
    console.log(`KHABARDAR: ${gone.size} bill POS mein nahi mile — ehtiyatan kuch nahi mitaya`);
    for (const id of gone) if (state[id]) fresh[id] = state[id];   // agli dafa phir dekhein
  } else if (gone.size) {
    const batch = db.batch();
    gone.forEach(id => batch.delete(billCol.doc(id)));
    await batch.commit();
    removed = gone.size;
  }
  firstRun = false;
  saveState(fresh);
  return { written, skipped, removed, total: bills.length };
}

async function runOnce() {
  const pool = await sql.connect(SQL_CONFIG);
  try {
    const names = await branchNames(pool);
    const bills = await readBills(pool, names);
    const r = await push(bills);
    console.log(`[${new Date().toLocaleTimeString()}] Bills: ${r.total} | likhe ${r.written} | chhore ${r.skipped} | hataye ${r.removed}`);
  } finally {
    await pool.close();
  }
}

(async () => {
  try {
    await runOnce();
    if (LOOP_MINUTES > 0) {
      console.log(`Har ${LOOP_MINUTES} minute par dobara chalega. Band karne ke liye Ctrl+C.`);
      let busy = false;   // pichla chakkar khatam na hua ho to naya shuru na ho (SQL connection takrata tha)
      setInterval(async () => {
        if (busy) { console.log('Pichla chakkar abhi chal raha hai — yeh chakkar chhora'); return; }
        busy = true;
        try { await ZINDA.guard(runOnce, 15 * 60000, 'bill sync')(); } catch (e) { console.error('Bill sync fail:', e.message); } finally { busy = false; }   // 2026-10-11: chowkidar
      }, LOOP_MINUTES * 60 * 1000);
      // v6: purchase-post ne bill banaya/badla -> bills-now.flag -> foran chakkar (v9: khata bhi)
      const FLAG = require('path').join(__dirname, 'bills-now.flag');
      setInterval(async () => {
        if (busy || !fs.existsSync(FLAG)) return;
        try { fs.unlinkSync(FLAG); } catch {}
        khataNow();
        busy = true;
        console.log(`[${new Date().toLocaleTimeString()}] App/PC ne naya bill bataya — foran sync`);
        try { await ZINDA.guard(runOnce, 15 * 60000, 'bill sync')(); } catch (e) { console.error('Bill sync fail:', e.message); } finally { busy = false; }   // 2026-10-11: chowkidar
      }, 2000);
    } else { process.exit(0); }
  } catch (e) {
    console.error('Bill sync fail:', e);
    process.exit(1);
  }
})();
