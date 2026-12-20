// =========================================================
//  transfer-dekho.js  v1.4 (2026-12-20: pehla chakkar bhi chowkidar ke andar — 18 Dec se atka tha · 📋 haal blueAccess/ptSt · zinda fsExit) · v1.3 (2026-10-12: ❌ cancel + ✏️ edit pakadna) · v1.2  (2026-10-10: 🧾 Transfer check — createdOn (asal banne ka waqt) + har 1 minute) · v1.1  (2026-09-28: 60 din)  ·  v1  (2026-09-24) — POS ke STOCK TRANSFER app mein dikhane ke liye
//  POS ki dbo.StockTransfer + StockTransferDetail parhta hai (sirf SELECT — POS mein kuch nahi badalta)
//  aur pichhle DIN din ke transfer Firestore `posTransfers` mein rakhta hai. App ki
//  "📥 Aaya / gaya maal" screen wahi se dikhati hai — chahe transfer POS par bana ho ya app se.
//  App se bane transfer par SystemNotes mein "BK-APP" hota hai -> app:true (do dafa na dikhe).
//  Chalana: node transfer-dekho.js   (transfer-dekho-auto.bat loop mein). Log: transfer-dekho-log.txt
//  Lock port 47822.
// =========================================================
const fs = require('fs');
const os = require('os');
const net = require('net');
const path = require('path');
const sql = require('mssql');
const { initializeApp, cert, getApps } = require('firebase-admin/app');
const { getFirestore } = require('firebase-admin/firestore');

const BUSINESS_ID = 'noor-traders';
const DIN = 60;   // v1.1 (2026-09-28): 14 -> 60 — app ka 📋 Transfer register 60 din tak                 // kitne din ke transfer app mein rakhne hain
const EVERY = 60 * 1000;        // v1.2: har 1 minute (pehle 2) — app ka 🧾 Transfer check jaldi note dekhe
const LOCK_PORT = 47822;

const DIR = __dirname;
// 2026-10-01 HEARTBEAT: har 30 sec '<script>.alive' mein waqt — doctor 3 min purana dekhe to script ko latki samajh kar dobara chalata hai
const ZINDA = (() => { try { return require('./zinda.js')(__filename, { sql: true, fsExit: true }); } catch (e) { const f = require('path').join(__dirname, require('path').basename(__filename, '.js') + '.alive'), w = () => { try { require('fs').writeFileSync(f, String(Date.now())); } catch {} }; w(); setInterval(w, 30000).unref(); return { beat: w, guard: fn => fn }; } })();   // 2026-10-11: 💓 sachi dhadkan (zinda.js) — purani 30-sec khud-likhne wali hatayi
const log = (...a) => {
  const line = `[${new Date().toLocaleTimeString()}] ` + a.join(' ');
  console.log(line);
  try { fs.appendFileSync(path.join(DIR, 'transfer-dekho-log.txt'), line + '\r\n'); } catch {}
};
const SQL_CONFIG = require('./sql-config.js');   // v2026-09-25: setting local-config.json se (PC Doctor)
SQL_CONFIG.options = { ...(SQL_CONFIG.options || {}), useUTC: false };
if (!getApps().length) initializeApp({ credential: cert(require(path.join(DIR, 'firebase-key.json'))) });
const db = getFirestore();
const col = db.collection('businesses').doc(BUSINESS_ID).collection('posTransfers');

let pool = null;
async function getPool() { if (pool && pool.connected) return pool; pool = await new sql.ConnectionPool(SQL_CONFIG).connect(); return pool; }
const r3 = v => Math.round((Number(v) || 0) * 1000) / 1000;

let lastSent = new Map();       // TransferID -> kitni lines bheji thin (dobara na bhejein)
// v1.3 (2026-10-12): ❌ CANCEL + ✏️ EDIT — malik: "transfer note cancel ho gaya tha abhi bhi yahan aa raha ha … edit wale par nishan, maal dobara mila kar lo".
//   known: doc id -> {sig (itemId:qty), lines, cancelled, editCount} — shuru mein ek dafa Firestore se. Lines badli = edited (editCount++, prevLines, editedAt).
//   POS mein note na mile (mita diya) ya sab qty 0 = cancelled:true, cancelledAt. Wapas aa jaye = cancelled false.
let known = null;
const sigOf = ls => ls.map(l => String(l.ItemID ?? l.itemId) + ':' + r3(l.Qty ?? l.qty)).sort().join('|');

async function once() {
  const p = await getPool();
  const since = new Date(); since.setHours(0, 0, 0, 0); since.setDate(since.getDate() - (DIN - 1));
  const heads = (await p.request().input('d', sql.DateTime, since).query(`
    SELECT t.TransferID, t.FromBranchID, t.ToBranchID, t.TransferNo, t.TransferDate, t.CreatedOn,
           t.Description, t.Remarks, t.SystemNotes
    FROM dbo.StockTransfer t WHERE t.TransferDate >= @d ORDER BY t.TransferID`)).recordset;
  if (!heads.length) return 0;

  const ids = heads.map(h => h.TransferID);
  const lines = (await p.request().input('d', sql.DateTime, since).query(`
    SELECT d.TransferID, d.ItemID, d.Qty, d.Rate, d.TransferRate, i.ItemName, i.PackQty
    FROM dbo.StockTransferDetail d
    JOIN dbo.StockTransfer t ON t.TransferID = d.TransferID
    LEFT JOIN dbo.Items i ON i.ItemID = d.ItemID
    WHERE t.TransferDate >= @d`)).recordset;
  const byId = new Map();
  for (const l of lines) {
    if (!(Number(l.Qty) > 0)) continue;
    const a = byId.get(l.TransferID) || []; a.push(l); byId.set(l.TransferID, a);
  }

  if (!known) {
    known = new Map();
    const snap = await col.where('at', '>=', since.getTime()).get();
    for (const d of snap.docs) { const x = d.data(); known.set(d.id, { sig: x.sig || sigOf(x.lines || []), lines: x.lines || [], cancelled: !!x.cancelled, editCount: Number(x.editCount) || 0, at: x.at }); }
    log(`${known.size} purane transfer yaad kiye (cancel / edit pakadne ke liye)`);
  }
  let n = 0, batch = db.batch(), inBatch = 0;
  const keep = new Set();
  const flush = async () => { inBatch++; if (inBatch >= 400) { await batch.commit(); batch = db.batch(); inBatch = 0; } };
  for (const h of heads) {
    const ls = byId.get(h.TransferID) || [];
    if (!ls.length) continue;
    const id = 'T' + h.TransferID;
    keep.add(id);
    const sig = sigOf(ls), k = known.get(id);
    const lines = ls.slice(0, 200).map(l => ({ itemId: String(l.ItemID), name: String(l.ItemName || '').trim().slice(0, 120), qty: r3(l.Qty), pack: Number(l.PackQty) || 0, rate: r3(l.TransferRate || l.Rate) }));
    if (k && k.sig === sig && !k.cancelled) continue;      // pehle jaisa hi hai
    const extra = {};
    if (k && k.cancelled) { extra.cancelled = false; extra.cancelledAt = 0; }
    if (k && k.sig && k.sig !== sig) { extra.edited = true; extra.editedAt = Date.now(); extra.editCount = (k.editCount || 0) + 1; extra.prevLines = k.lines.slice(0, 200); log(`✏️ TN ${String(h.TransferNo || '').trim()} POS mein EDIT hua (${extra.editCount})`); }
    const at = new Date(h.TransferDate || h.CreatedOn || Date.now()).getTime();
    known.set(id, { sig, lines, cancelled: false, editCount: extra.editCount ?? (k ? k.editCount : 0), at });
    batch.set(col.doc(id), { ...extra, sig,
      transferId: Number(h.TransferID),
      transferNo: String(h.TransferNo || '').trim(),
      from: Number(h.FromBranchID) || 0,
      to: Number(h.ToBranchID) || 0,
      at, day: new Date(at).toISOString().slice(0, 10),
      createdOn: h.CreatedOn ? new Date(h.CreatedOn).getTime() || 0 : 0,   // v1.2: note asal mein kab bana (TransferDate mein waqt na ho to bhi)
      app: /BK-APP/i.test(String(h.SystemNotes || '')) || String(h.Remarks || '').trim().toLowerCase() === 'app',
      note: String(h.Description || h.Remarks || '').slice(0, 120),
      lines,
      syncedAt: Date.now(),
    }, { merge: true });
    n++; await flush();
  }
  // ❌ POS mein ab nahi (mita diya / sab qty 0) = cancel
  for (const [id, k] of known) {
    if (keep.has(id) || k.cancelled || !(k.at >= since.getTime())) continue;
    k.cancelled = true; batch.set(col.doc(id), { cancelled: true, cancelledAt: Date.now() }, { merge: true }); n++; await flush();
    log(`❌ ${id} POS mein nahi mila — cancel likha`);
  }
  if (inBatch) await batch.commit();

  // purane hata do (DIN din se bahar)
  const old = await col.where('at', '<', since.getTime()).limit(300).get();
  if (!old.empty) {
    let b2 = db.batch(); old.docs.forEach(d => b2.delete(d.ref)); await b2.commit();
    log(`${old.size} purane transfer hataye`);
  }
  if (n) log(`${n} transfer app mein bheje (kul ${heads.length} pichhle ${DIN} din ke)`);
  return heads.length;
}

// v1.4 (2026-12-20): 📋 haal app ko — blueAccess/ptSt {ok: aakhri kamyab chakkar, n, e, v}. Har 5 min (ya ginti badle) ek likhai.
//   App ka Transfer register 10 min purana 'ok' dekhe = peeli line "PC se transfer nahi aaye" (khamosh khali screen nahi).
const VER = '1.4';
const ST = db.collection('businesses').doc(BUSINESS_ID).collection('blueAccess').doc('ptSt');
let stAt = 0, stN = -1, stErrAt = 0;
async function stPut(o) { try { await ST.set({ ...o, v: VER, at: Date.now() }, { merge: true }); } catch (e) { log('Haal likhne mein masla: ' + e.message); } }

const lock = net.createServer().listen(LOCK_PORT, '127.0.0.1');
lock.on('error', () => { console.log('transfer-dekho pehle se chal raha hai — yeh copy band.'); process.exit(3); });
lock.on('listening', async () => {
  try { await getPool(); log('SQL se jur gaya'); } catch (e) { log('SQL masla: ' + e.message); process.exit(1); }
  log(`transfer-dekho v${VER} chal raha hai — har ${EVERY / 60000} minute POS ke transfer app mein…`);
  // v1.4 GHALTI (18 Dec 12:34 PM — 20 Dec): pehla chakkar chowkidar ke BAHAR tha aur atak gaya (net toot raha tha) — setInterval kabhi laga hi nahi,
  //   dhadkan (.alive) chalti rahi, 2 din koi transfer app mein nahi gaya. Ab PEHLA chakkar bhi guard ke andar (5 min atka = band -> bat dobara)
  //   aur ek waqt ek chakkar (busy).
  let busy = false;
  const tick = async () => {
    if (busy) return; busy = true;
    try {
      const r = await once(); ZINDA.fsOk?.();
      const now = Date.now();
      if (now - stAt >= 5 * 60000 || r !== stN) { stAt = now; stN = r; await stPut({ ok: now, n: r, e: '' }); }
    } catch (e) {
      log('Masla: ' + e.message); ZINDA.fsBad?.(e);
      if (Date.now() - stErrAt >= 5 * 60000) { stErrAt = Date.now(); stPut({ e: String(e.message || e).slice(0, 160), eAt: Date.now() }); }
    } finally { busy = false; }
  };
  const g = ZINDA.guard(tick, 5 * 60000, 'transfer tick');   // 2026-10-11: chowkidar
  setInterval(g, EVERY);
  await g();
});
