// 2026-12-31: 🧻 th-drv v1.11 (khali jagah simti, kaghaz kam) + nt-lay v1.0 + urdu-names v2.2 + nt-parchi v2.1 — yeh file sirf dobara shuru ke liye chhui (shared module badla).
// v23 (2026-12-29): 📋 AUDIT screen (app stock-audit.js) — ek jagah ek din mein rack rack kar ke gini jati hai (stockAudit/<audit>_<rack>_<item>).
//   (1) har ginti par USI LAMHE ka POS stock: sp / spT (stockAt, SIRF SELECT) — ginti ke dauran bikri hoti rahe to bhi farq theek. (2) audit ka bill = _adj-* {aud, kind 'dono'}: kam + zyada EK bill mein
//   (400 items tak), nateeja stockAudit/<audit>.bls.<bk> mein bhi. (3) jis jagah audit chal raha ho wahan ginti farq ka bill NAHI; pakke audit se pehle ki ginti (sirf un items ki) chhori jati hai (_aud.pk) — farq do dafa na kate.
// v22 (2026-12-25): ⛔ PURANE band items (feature / naye server se pehle wale) par app ka '↩️ Chalu' ab POS mein bhi ACTIVE karta hai (pehle sirf app khulti thi — naya server lagne par sab 144 'purane' maan liye gaye the).
//   Kis ne band / chalu kiya = _hidden.who[id] {n, at, on} (app likhe) → log mein naam · haal ke chalu app ko _bandDone.on[id] {at, name, code, pos 1 POS mein khola | 2 pehle se khula, by, why}.
//   Hifazat: _hidden doc na mile = kuch nahi khulta · ek saath 15 se zyada gayab hon to sirf wo khulein jin par app ka 'chalu' nishan (who.on 0) ho.
// v21 (2026-12-24): 🔁 farq bill ke BAAD dobara ginti — naya farq poora naye bill mein (pehle pichhla bill minus ho kar naya bill banta hi nahi tha / adhoora banta tha). _posted doc mein `at` {key: bill ka waqt}.
// 2026-12-02: th-drv v1.2 (transfer note ki table qatar) + urdu-names v1.9 + nt-parchi v1.4 — yeh file sirf dobara shuru ke liye chhui (shared module badla).
// 2026-12-02 (v2.430.0): th-drv v1.3 (purchase parchi ki table qatar PRow) + urdu-names v2.0 + nt-parchi v1.5 — yeh file sirf dobara shuru ke liye chhui (shared module badla).
// v20 (2026-11-30): 🖨 thermal Epson driver wala (Generic nahi) = parchi th-drv.js se tasveer ban kar driver se (RAW se phansti thi).
// 2026-11-30 shaam: th-drv v1.1 (thermal parchi ki likhai moti, Epson jaisi) — yeh service dobara shuru ho taake nayi th-drv lage.
// v19 (2026-11-13): ⚖️ stock theek ka Sale — POS se wapas parh kar jaanch ke PartyID = "stock fraq" (na ho = rollback) + _adj doc mein party / mode (app dikhata hai). Malik: "stock theek counter sale account mein jata hai — stock fraq select kare".
// v18 (2026-10-25): ⚖️ STOCK THEEK (app ⇄ khirki) — larkon ki ginti se ALAG: stockCount/_adj-<id> {type 'adj', status 'new', branch, kind kam|zyada, items[{id,name,qty}], afterTn}
//   → pehle afterTn wala TN 'done' (failed / 30 min = fail) → WAHI createBill (stock fraq Sale / Return, cost) magar ginti ka _posted ledger NAHI · POS Description
//   "Stock theek <id>" = dohra nahi · parchi "STOCK THEEK" · jawab status done + saleNo / returnNo (ya fail + error). Ginti / roz / farq pehle jaisa.
// v17.4 (2026-10-21): ⛔ purane band items (feature se pehle wale) ke NAAM bhi app ko (_bandDone.items[id].name) — app ki Stock screen par "⛔ Band items" list (POS mein inactive = posStock mein naam nahi hota).
//   Ek dafa SQL se (ghante mein ek koshish jab tak mil na jayein), band-state.json mein oldNm. POS mein KUCH nahi badalta.
// v17.3 (2026-10-20): 🔤 ginti farq + item band rasid par Urdu sar-khi + bari Urdu tareekh (urdu-names + nt-parchi) · item band rasid ab kaghaz kaat-ti hai.
// v17.2 (2026-10-20): _hidden.pw (mulazim ka band password, rules 2.66) foran mita do.
// v17.1 (2026-10-20): fail ki WAJAH app ko (_bandDone.fail[id] = {n, why}) + app ka 🔁 dobara (stockCount/_hidden.retry[id] = ts → fail reset).
// v17 (2026-10-20): band ka jawab app ko — stockCount/_bandDone {items:{id:{at,code,name,bills}}, fail:{id:n}} har bandOnce ke baad (badla ho to). App: '⏳ PC baqi' list, ✓ POS inactive, ❌ 3 dafa fail.
// v16 (2026-10-19): malik — "ginti ke baad sale ho to bhi bill bane": late rok sirf jab stockCount/_late {on: true} (app ⚙️ chip, default BAND).
//   stockAt pehle se ginti ke lamhe ka POS stock (ledger) nikalta hai — baad ki sale farq nahi bigarti.
// v15 (2026-10-19): 'nothing' par bhi chhore hue items (skipped: id, naam, wajah) app ko — malik: "bill baqi 10 magar POS mein bill nahi ban raha". App: "⚠️ N items chhore" + ⚡ Sab ko phir bhi shamil karo (forceBill).
// v14 (2026-10-16): 🧾 malik app mein items TICK kar ke alag Sale (kam) / Return (zyada) banata hai — _post {status approved, direct, kind, items}.
// v13 (2026-10-12): 🧾 ginti ke baad bill — farq wale item par `later` (StockLedger ginti ke baad) + bill mein chhoro jab tak recount / forceBill nahi.
// post-farq.js v2.1 — farq pehle jaisa "stock fraq" party par (khate mein). Adjustment sirf local-config farqMode "adjust". Purana:
// post-farq.js — stock ginti ka farq POS mein darj karta hai: KAM nikla = udhaar Sale, ZYADA nikla = usi Sale se jura Return.
// Bill POS ke apne procedures se banta hai (usp_Sale_InsertUpdate, usp_SaleReturn_InsertUpdate),
// is liye bilkul waisa hi banta hai jaise POS ki Sale screen se.
//
// Do tareeqe:
//   node post-farq.js          -> list yahan PC par, "haan" likhne par bill
//   node post-farq.js --auto   -> khud chalta rehta hai: list MOBILE app par jati hai,
//                                 malik app mein "Bill banao" dabaye to PC khud bill bana deta hai
//                                 (farq-auto.vbs isi ko chupke se chalata hai)

const fs = require('fs');
const os = require('os');
const path = require('path');
const readline = require('readline');
const sql = require('mssql');
require('./proc-fill.js').patch(sql, m => console.log(`[${new Date().toLocaleTimeString()}]`, m));   // 2026-10-20: POS update ke naye proc params khud (proc-fill.js)
const { initializeApp, cert, getApps } = require('firebase-admin/app');
const { getFirestore, FieldValue } = require('firebase-admin/firestore');

// ---------------- SETTINGS ----------------
const PARTY_NAME = 'stock fraq';   // POS ka account — naam mein "stock" ke baad "fraq" ya "farq" ho, quotes/space se farq nahi parta
const RATE_MODE = 'cost';          // 'cost' = bill khareed ke bhao par (koi munafa nahi) · 'sale' = sale ke bhao par
const CREATED_BY = 1;              // POS user: 1 = Administrator
const SALE_PERSON = 1;             // SPID
const BUSINESS_ID = 'noor-traders';
const AUTO_PRINT = true;           // rasid script hi chhapti hai (PRINTER_NAME par, notepad ke baghair)
const PRINT_WIDTH = 32;            // rasid ki chaurai (akshar ek line mein) — lines tooten to kam karein
let PRINTER_NAME = (() => { try { return require('./thermal-name.js').name(); } catch (e) { return 'TM-T88IV'; } })();   // Devices and Printers mein jo naam likha hai — ghalat ho to yahan theek karein
// 2026-12-01: printer ka naam har minute taza (thermal-name v1.5 quick) — 1 Dec: PC restart par printer dobara laga, naam '(1)' bana phir wapas, script purane naam par 'printer nahi mila' kehti rahi
setInterval(() => { try { const n = require('./thermal-name.js').quick(PRINTER_NAME); if (n && n !== PRINTER_NAME) { try { log('🖨 thermal printer ka naam badla: ' + PRINTER_NAME + ' -> ' + n); } catch {} PRINTER_NAME = n; } } catch {} }, 60000);
// ------------------------------------------

const DIR = __dirname;
// 2026-10-01 HEARTBEAT: har 30 sec '<script>.alive' mein waqt — doctor 3 min purana dekhe to script ko latki samajh kar dobara chalata hai
const ZINDA = (() => { try { return require('./zinda.js')(__filename, { sql: true }); } catch (e) { const f = require('path').join(__dirname, require('path').basename(__filename, '.js') + '.alive'), w = () => { try { require('fs').writeFileSync(f, String(Date.now())); } catch {} }; w(); setInterval(w, 30000).unref(); return { beat: w, guard: fn => fn }; } })();   // 2026-10-11: 💓 sachi dhadkan (zinda.js) — purani 30-sec khud-likhne wali hatayi
const LOCAL_LOG = path.join(DIR, 'posted-farq.json');
const round2 = n => Math.round((Number(n) || 0) * 100) / 100;
const round3 = n => Math.round((Number(n) || 0) * 1000) / 1000;
const norm = s => String(s || '').trim().toLowerCase().replace(/\s+/g, ' ');
const pad = (s, n) => String(s).slice(0, n).padEnd(n);

const SQL_CONFIG = require('./sql-config.js');   // v2026-09-25: setting local-config.json se (PC Doctor)
// POS apne PC ke waqt (Pakistan) par tareekh rakhta hai — UTC mein mat likho
SQL_CONFIG.options = { ...(SQL_CONFIG.options || {}), useUTC: false };

if (!getApps().length) initializeApp({ credential: cert(require(path.join(DIR, 'firebase-key.json'))) });
const db = getFirestore();
const countCol = db.collection('businesses').doc(BUSINESS_ID).collection('stockCount');

const ask = q => new Promise(res => {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  rl.question(q, a => { rl.close(); res(String(a || '').trim().toLowerCase()); });
});
const readLocal = () => { try { return JSON.parse(fs.readFileSync(LOCAL_LOG, 'utf8')); } catch { return {}; } };
const writeLocal = v => fs.writeFileSync(LOCAL_LOG, JSON.stringify(v, null, 1));


const AUTO = process.argv.includes('--auto');
const POLL_SECONDS = 20;
const log = (...a) => console.log(`[${new Date().toLocaleTimeString()}]`, ...a);


// ---- Item pehchano (ID + naam, warna sirf naam) ----
const PICK = `SELECT i.ItemID, i.ItemCode, i.ItemName, r.PurchaseRate AS Cost, r.SaleRate, r.CurrStock
  FROM dbo.Items i JOIN dbo.ItemBranchRate r ON r.ItemID = i.ItemID AND r.BranchID = @b`;
async function findItem(pool, c, branch) {
  if (Number.isFinite(Number(c.itemId))) {
    const byId = (await pool.request().input('id', Number(c.itemId)).input('b', branch)
      .query(PICK + ' WHERE i.ItemID = @id')).recordset[0];
    if (byId && norm(byId.ItemName) === norm(c.name)) return byId;
  }
  const byName = (await pool.request().input('n', String(c.name || '').trim()).input('b', branch)
    .query(PICK + ' WHERE LTRIM(RTRIM(i.ItemName)) = @n')).recordset;
  return byName.length === 1 ? byName[0] : null;
}

// ---- Ginti ke waqt POS ka stock ----
// abhi ka stock  -  ginti ke BAAD aaya maal  +  ginti ke BAAD gaya maal
async function stockAt(pool, it, branch, c) {
  if (!c.at) return Number(c.sys) || 0;
  const r = (await pool.request()
    .input('id', sql.Int, it.ItemID).input('b', sql.Int, branch)
    .input('t', sql.DateTime, new Date(Number(c.at)))
    .query(`SELECT ISNULL(SUM(QtyIn),0) AS qi, ISNULL(SUM(QtyOut),0) AS qo
      FROM dbo.StockLedger WHERE ItemID = @id AND BranchID = @b AND LedgerDate > @t`)).recordset[0];
  return round3(Number(it.CurrStock || 0) - Number(r.qi) + Number(r.qo));
}

// ---- v13 (2026-10-12): 🧾 GINTI KE BAAD BILL — late bill ka pata (malik: "jis item ka bill ban gaya … dobara count kar lena") ----
// Ginti ke BAAD jis farq wale item ki POS mein harkat hui (sale / purchase / transfer) us par count doc mein `later` likho -> app nishan
// dikhati hai "🧾 Ginti ke baad bill: 5 pcs — dobara gino". Bill (buildList) mein aise item CHHOR diye jate hain jab tak dobara na gine
// jayein (recount) ya malik "Phir bhi shamil karo" (forceBill) na kare — taake late bill + farq bill se stock do dafa na kate.
const REF_KEY = /^(document(no|type|code)|docno|doctype|refno|ref|voucherno|vouchercode|billno|saleno|purchaseno|transactiontype|trantype|type|remarks)$/i;
async function movesAfter(pool, it, branch, c) {
  if (!c.at) return [];
  const rs = (await pool.request()
    .input('id', sql.Int, it.ItemID).input('b', sql.Int, branch).input('t', sql.DateTime, new Date(Number(c.at)))
    .query(`SELECT TOP 10 * FROM dbo.StockLedger WHERE ItemID = @id AND BranchID = @b AND LedgerDate > @t ORDER BY LedgerDate`)).recordset;
  return rs.map(r => {
    const qi = Number(r.QtyIn) || 0, qo = Number(r.QtyOut) || 0, qty = round3(qi - qo);
    const refs = Object.keys(r).filter(k => REF_KEY.test(k) && r[k] != null && String(r[k]).trim()).slice(0, 2).map(k => String(r[k]).trim().slice(0, 24));
    const at = r.LedgerDate instanceof Date ? r.LedgerDate.getTime() : Date.parse(r.LedgerDate) || 0;
    return { at, qty, kind: qo > 0 && !qi ? 'sale' : qi > 0 && !qo ? 'purchase' : 'other', ref: refs.join(' ').slice(0, 40) };
  }).filter(m => Math.abs(m.qty) > 0.0005);
}
const sysOfC = c => (c.sysPos != null && c.sysPosAt === c.at) ? Number(c.sysPos) : Number(c.sys) || 0;
const farqOfC = c => round3(Number(c.total) - sysOfC(c));
const needsRecount = c => !c.recount && !c.forceBill;
let lateOn = false, lateAtT = 0;   // v16
async function lateRule() { if (Date.now() - lateAtT < 60000) return lateOn; lateAtT = Date.now(); try { const d = await countCol.doc('_late').get(); lateOn = d.exists && d.data().on === true; } catch {} return lateOn; }
let laterAt = 0;
async function fillLater(pool) {
  if (Date.now() - laterAt < 2 * 60000) return;   // har 2 minute (sirf farq wale items — sasta)
  laterAt = Date.now(); await lateRule();
  let n = 0;
  for (const d of [...roundDocs.values()]) {
    const c = d.data(); if (String(d.id).startsWith('_') || !c.at) continue;
    const old = Array.isArray(c.later) ? c.later : [];
    const want = lateOn && Math.abs(farqOfC(c)) > 0.001 && needsRecount(c) && Date.now() - Number(c.at) < 48 * 3600000;   // v16: rok band = later saaf
    if (!want) { if (old.length) { await d.ref.set({ later: [], laterFor: c.at, laterAt: Date.now() }, { merge: true }); n++; } continue; }
    const it = await findItem(pool, c, c.branch); if (!it) continue;
    const mv = await movesAfter(pool, it, c.branch, c);
    const sig = mv.map(m => m.at + ':' + m.qty).join('|');
    if (c.laterFor === c.at && (c.laterSig || '') === sig) continue;
    await d.ref.set({ later: mv, laterSig: sig, laterFor: c.at, laterAt: Date.now() }, { merge: true }); n++;
  }
  if (n) log(`🧾 ${n} farq wale items par "ginti ke baad bill" ka nishan likha`);
}

// ---- _round aur _post: LISTENER (v10). Pehle har 20 second get() hota tha = roz ~8,600 reads ----
let ctlRound;          // undefined = listener ka pehla jawab abhi nahi aaya
let ctlPost;           // _post ka aakhri snapshot
let kickFarq = null;   // _post badla -> foran tick
const listenFail = name => e => {
  log(`${name} listener toot gaya: ${e.message} — script band, bat 30 second mein dobara chalayega`);
  process.exit(1);
};
function watchCtl() {
  countCol.doc('_round').onSnapshot(d => { ctlRound = d.exists ? (d.data().round || '') : ''; }, listenFail('_round'));
  countCol.doc('_post').onSnapshot(d => {
    const first = ctlPost === undefined;
    ctlPost = d;
    if (!first && kickFarq) kickFarq();
  }, listenFail('_post'));
}

// ---- App ki PDF ke liye: har gini hui cheez par "sysPos" likh do ----
let lastRound = '';
// Ginti ki list LISTENER se: har 20 second poori list parhne ke bajaye sirf badli hui cheez aati hai
let roundUnsub = null, roundDocs = new Map();
function watchRound(round) {
  if (round === lastRound && roundUnsub) return;
  if (roundUnsub) { try { roundUnsub(); } catch {} }
  lastRound = round; roundDocs = new Map();
  roundUnsub = countCol.where('round', '==', round).onSnapshot(s => {
    s.docChanges().forEach(c => {
      if (c.type === 'removed') roundDocs.delete(c.doc.id); else roundDocs.set(c.doc.id, c.doc);
    });
  }, e => { log('Ginti listener masla: ' + e.message); roundUnsub = null; });
}
async function fillSysPos(pool) {
  let round = ctlRound;
  if (round === undefined) {   // listener abhi tayyar nahi (sirf shuru mein)
    const rd = await countCol.doc('_round').get();
    round = rd.exists ? rd.data().round : '';
  }
  if (!round) return;
  watchRound(round);
  let n = 0;
  for (const d of [...roundDocs.values()]) {
    const c = d.data();
    if (!c.at || c.sysPosAt === c.at || String(d.id).startsWith('_')) continue;
    const it = await findItem(pool, c, c.branch);
    if (!it) continue;
    const sysPos = await stockAt(pool, it, c.branch, c);
    await d.ref.set({ sysPos, sysPosAt: c.at }, { merge: true });
    n++;
  }
  if (n) log(`${n} ginti par POS ka us waqt ka stock likha`);
}

// ---- v23: 📋 Audit ka haal (stockCount/_aud {on: {<jagah>: audit}, pk: {<jagah>: {t, i: 'item,item'}}}) ----
async function audInfo() { try { const d = await countCol.doc('_aud').get(), x = d.exists ? d.data() || {} : {}, pk = {}; for (const [b, v] of Object.entries(x.pk || {})) pk[b] = { t: Number(v && v.t) || 0, ids: new Set(String((v && v.i) || '').split(',').filter(Boolean)) }; return { on: x.on || {}, pk }; } catch (e) { log('Audit ka haal nahi mila: ' + e.message); throw e; } }
const audGone = (a, c) => { const x = a.pk[c.branch]; return !!x && Number(c.at) <= x.t && x.ids.has(String(c.itemId)); };

// ---- App ke hukam ki list banao (SQL mein kuch nahi likhta) ----
async function buildList(pool, req) {
  const { round, branch } = req;
  const postedKey = `_posted-${round}-${branch}`;
  const postedDoc = await countCol.doc(postedKey).get();
  const already = { ...(readLocal()[postedKey] || {}), ...(postedDoc.exists ? postedDoc.data().items || {} : {}) };
  // v21 (2026-12-24): har item ke aakhri farq bill ka waqt — bill ke BAAD dobara gini item ka farq naye stock se hai, pichhla bill us mein se minus NAHI
  const billAt = { ...(readLocal()[postedKey + '@at'] || {}), ...(postedDoc.exists ? postedDoc.data().at || {} : {}) };

  const snap = await countCol.where('round', '==', round).get();
  const hidDoc = await countCol.doc('_hidden').get();
  const hidden = hidDoc.exists ? hidDoc.data().items || {} : {};
  const counts = snap.docs.map(d => d.data()).filter(c => c.branch === branch), late = await lateRule();   // v16

  const party = (await pool.request()
    .query(`SELECT PartyID, PartyName, AccountID FROM dbo.Party
      WHERE (LOWER(PartyName) LIKE '%stock%fraq%' OR LOWER(PartyName) LIKE '%stock%farq%')`)).recordset;
  if (party.length !== 1 && farqMode() !== 'sale') party.splice(0, party.length, { PartyID: 0, PartyName: 'POS Adjustment', AccountID: 0 });   // v2.0: adjustment ko party nahi chahiye
  if (party.length !== 1) {
    return { error: `POS mein "${PARTY_NAME}" naam ka ${party.length ? 'ek se zyada' : 'koi'} account mila` };
  }
  const P = party[0];

    const kam = [], zyada = [], skipped = [];
    // v14 (2026-10-16): malik app mein items chun kar "Sale (kam)" ya "Return (zyada)" alag alag banata hai — req.items / req.kind
    const only = Array.isArray(req.items) && req.items.length ? new Set(req.items.map(String)) : null, kind = req.kind === 'kam' || req.kind === 'zyada' ? req.kind : '';
    const aud = await audInfo();   // v23
    if (aud.on[branch]) return { error: 'Is jagah ka Audit chal raha hai — pehle ☰ Audit pakka karein' };
    for (const c of counts) {
      if (c.del) continue;
      if (audGone(aud, c)) continue;   // v23: is ke baad audit pakka ho chuka = farq audit ke bill mein
      if (only && !only.has(String(c.itemId))) continue;
      if (hidden[String(c.itemId)]) { skipped.push({ id: String(c.itemId), name: c.name, why: 'band item (safai ho chuki)' }); continue; }
      const it = await findItem(pool, c, branch);
      if (!it) {
        const d0 = round3(Number(c.total) - Number(c.sys));
        if (Math.abs(d0) >= 0.001) skipped.push({ id: String(c.itemId), name: c.name, why: 'POS mein yeh item pakka nahi pehchana gaya' });
        continue;
      }
      // Ginti ke lamhe ka asal stock (POS ledger se) — sync ki deri aur baad ki sale ka asar khatam
      const sysAt = await stockAt(pool, it, branch, c);
      const diff = round3(Number(c.total) - sysAt);
      if (Math.abs(diff) < 0.001) continue;
      if ((kind === 'kam' && diff > 0) || (kind === 'zyada' && diff < 0)) continue;
      // v13: ginti ke baad bill bana aur dobara nahi gina -> abhi bill mein NAHI (late bill ho sakta hai)
      if (late && needsRecount(c)) { const mv = await movesAfter(pool, it, branch, c); if (mv.length) { skipped.push({ id: String(c.itemId), name: c.name, why: 'ginti ke baad bill bana — dobara gino', late: true, qty: round3(mv.reduce((s, m) => s + m.qty, 0)) }); continue; } }
      const cost = Number(it.Cost) || 0;
      const rate = RATE_MODE === 'sale' ? (Number(it.SaleRate) || 0) : cost;
      // kam nikla = sale (key: ItemID) · zyada nikla = return (key: R + ItemID)
      const key = diff < 0 ? String(it.ItemID) : 'R' + it.ItemID;
      // v21: ginti us item ke aakhri farq bill ke BAAD ki (c.at > billAt) = sysAt mein wo bill pehle se shamil hai -> poora farq naya bill.
      // Pehle: bill 5 ka, dobara ginti mein 2 aur kam = 2 - 5 < 0 = naya bill kabhi nahi banta tha. Purane bill (billAt nahi) = purana qaida.
      const fresh = Number(billAt[key]) > 0 && Number(c.at) > Number(billAt[key]);
      const qty = round3(Math.abs(diff) - (fresh ? 0 : (Number(already[key]) || 0)));
      if (qty < 0.001) continue;
      const row = { ...it, key, qty, cost, rate, sys: sysAt, count: Number(c.total), amount: round2(qty * rate), cogs: round2(qty * cost) };
      (diff < 0 ? kam : zyada).push(row);
    }


  const sum = (list, f) => round2(list.reduce((s, k) => s + k[f], 0));
  const saleTotal = sum(kam, 'amount'), saleCogs = sum(kam, 'cogs');
  const retTotal = sum(zyada, 'amount'), retCogs = sum(zyada, 'cogs');
  return { P, round, branch, postedKey, already, billAt, kam, zyada, skipped,
    saleTotal, saleCogs, retTotal, retCogs, net: round2(saleTotal - retTotal) };
}

// Mobile par dikhane ke liye chhoti shakal
const brief = L => ({
  party: L.P.PartyName,
  kam: L.kam.map(k => ({ id: k.key, name: k.ItemName, sys: k.sys, count: k.count, qty: k.qty, rate: round2(k.rate), amount: k.amount })),
  zyada: L.zyada.map(k => ({ id: k.key, name: k.ItemName, sys: k.sys, count: k.count, qty: k.qty, rate: round2(k.rate), amount: k.amount })),
  skipped: L.skipped,
  kamRs: L.saleTotal, zyadaRs: L.retTotal, total: L.net
});
const sig = L => [...L.kam, ...L.zyada].map(k => `${k.key}:${k.qty}:${round2(k.rate)}`).sort().join('|');

function printList(L) {
  console.log(`\nGinti: ${L.round} · Branch ${L.branch} · Account: ${L.P.PartyName}\n`);
  const show = (title, list) => {
    if (!list.length) return;
    console.log(title);
    console.log(pad('Item', 32) + pad('Qty', 10) + pad('Bhao', 12) + 'Raqam');
    console.log('-'.repeat(66));
    list.forEach(k => console.log(pad(k.ItemName, 32) + pad(k.qty, 10) + pad(round2(k.rate), 12) + k.amount
      + (k.cost ? '' : '   <-- Cost nahi')));
    console.log('');
  };
  show('KAM nikle (Sale — stock kam hoga):', L.kam);
  show('ZYADA nikle (Return — stock barhega):', L.zyada);
  console.log('-'.repeat(66));
  console.log(`Kam: Rs ${L.saleTotal} (${L.kam.length} items) · Zyada: Rs ${L.retTotal} (${L.zyada.length} items)`);
  console.log(`Kul farq: Rs ${L.net}  ("${L.P.PartyName}" ke khate mein)\n`);
  if (L.skipped.length) {
    console.log('Yeh items chhor diye:');
    L.skipped.forEach(s => console.log('  ' + s.name + ' — ' + s.why));
    console.log('');
  }
}

// ---- POS mein bill banao (sab ya kuch nahi) ----
// v2.0 (2026-10-05): 🧮 FARQ = POS ADJUSTMENT (sale ke baghair) — malik: "stock farq sale mein na ho, sale disturb hoti hai".
//   usp_Adjustment_InsertUpdate (header, AdjustmentNo branch-wise agla) + usp_AdjustmentDetail_InsertUpdate (Qty: kam = minus,
//   zyada = plus; Rate = cost). Ek transaction; har line ke baad ItemBranchRate.CurrStock jaancha — POS ne stock na badla to
//   ROLLBACK + error (khud stock nahi chhedte, ledger kharab na ho). Purana tareeqa: local-config.json "farqMode": "sale".
async function createAdjustment(pool, L) {
  const { round, branch, kam, zyada } = L;
  const now = new Date();
  const note = `Created By:Administrator On:${now.toLocaleString('en-US')} at PC:${os.hostname()} (${L.adj ? 'stock theek app' : 'stock ginti ' + round})\r\n`;
  const rows = [...kam.map(k => ({ ...k, sq: -k.qty })), ...zyada.map(k => ({ ...k, sq: k.qty }))];
  const cogs = round2(rows.reduce((t, k) => t + k.sq * k.cost, 0));
  const tx = new sql.Transaction(pool);
  await tx.begin();
  let adjNo = '';
  try {
    const mx = (await new sql.Request(tx).input('b', sql.Int, branch)
      .query(`SELECT ISNULL(MAX(TRY_CAST(AdjustmentNo AS INT)),0) AS n FROM dbo.Adjustment WITH (UPDLOCK, HOLDLOCK) WHERE BranchID = @b`)).recordset[0].n;
    adjNo = String(Number(mx) + 1).padStart(8, '0');
    const h = await new sql.Request(tx)
      .input('AdjustmentID', sql.Int, 0).input('BranchID', sql.Int, branch).input('AdjustmentNo', sql.VarChar(50), adjNo)
      .input('AdjustmentDate', sql.DateTime, now).input('Description', sql.VarChar(150), L.desc || `Stock ginti farq ${round}`)
      .input('CreatedBy', sql.Int, CREATED_BY).input('CreatedOn', sql.DateTime, now).input('UpdatedBy', sql.Int, 0).input('UpdatedOn', sql.DateTime, null)
      .input('Remarks', sql.VarChar(150), L.adj ? 'Blue Khata stock theek' : 'Blue Khata ginti').input('SystemNotes', sql.VarChar(sql.MAX), note)
      .input('COGS', sql.Float, cogs).input('DocStatusID', sql.Int, 1).input('SaleID', sql.Int, 0)
      .execute('dbo.usp_Adjustment_InsertUpdate');
    let adjId = Number(h.recordset?.[0]?.AdjustmentID) || 0;
    if (h.recordset?.[0]?.AdjustmentNo) adjNo = String(h.recordset[0].AdjustmentNo);
    if (!adjId) adjId = Number((await new sql.Request(tx).input('b', sql.Int, branch).input('n', sql.VarChar(50), adjNo)
      .query(`SELECT TOP 1 AdjustmentID FROM dbo.Adjustment WHERE BranchID = @b AND AdjustmentNo = @n ORDER BY AdjustmentID DESC`)).recordset[0]?.AdjustmentID) || 0;
    if (!adjId) throw new Error('Adjustment ban gaya magar ID nahi mili');
    const cur = async id => Number((await new sql.Request(tx).input('i', sql.Int, id).input('b', sql.Int, branch)
      .query(`SELECT ISNULL(SUM(CurrStock),0) AS s FROM dbo.ItemBranchRate WHERE ItemID = @i AND BranchID = @b`)).recordset[0].s) || 0;
    for (const k of rows) {
      const before = await cur(k.ItemID);
      await new sql.Request(tx)
        .input('AdjustmentDetailID', sql.Int, 0).input('AdjustmentID', sql.Int, adjId).input('ItemID', sql.Int, k.ItemID)
        .input('Qty', sql.Float, k.sq).input('Rate', sql.Float, k.cost).input('AdjustmentRate', sql.Float, 0).input('Narration', sql.VarChar(150), '')
        .execute('dbo.usp_AdjustmentDetail_InsertUpdate');
      const after = await cur(k.ItemID);
      if (Math.abs(after - before - k.sq) > 0.01) throw new Error(`POS adjustment ne stock nahi badla (${k.ItemName}: ${before} -> ${after}, chahiye ${round3(before + k.sq)}) — kuch save NAHI kiya. Ek dafa POS se haath se adjustment bana kar dekhein ya farqMode "sale" rakhein.`);
    }
    await tx.commit();
  } catch (e) { await tx.rollback().catch(() => {}); throw e; }
  if (L.adj) { log(`🧮 ADJUSTMENT ${adjNo} (branch ${branch}, stock theek): ${kam.length} kam, ${zyada.length} zyada`); return { saleNo: 'ADJ-' + adjNo, returnNo: '', adjustment: adjNo }; }   // v18: ginti ka ledger nahi
  const items = { ...L.already }, at = { ...(L.billAt || {}) }, tB = Date.now();   // v21: bill ka waqt (commit ke BAAD ka — shak ho to purana qaida, dohra bill kabhi nahi)
  rows.forEach(k => { items[k.key] = round3((Number(items[k.key]) || 0) + k.qty); at[k.key] = tB; });
  const local = readLocal(); local[L.postedKey] = items; local[L.postedKey + '@at'] = at; writeLocal(local);
  await countCol.doc(L.postedKey).set({ round, branch, items, at, updatedAt: Date.now() }, { merge: true });
  log(`🧮 ADJUSTMENT ${adjNo} (branch ${branch}): ${kam.length} kam, ${zyada.length} zyada`);
  return { saleNo: 'ADJ-' + adjNo, returnNo: '', adjustment: adjNo };
}
const farqMode = () => { try { return String(JSON.parse(fs.readFileSync(path.join(DIR, 'local-config.json'), 'utf8')).farqMode || 'sale'); } catch { return 'sale'; } };   // v2.1: malik — PURANA tareeqa (stock fraq party, khate mein) hi default; 'adjust' sirf local-config se
async function createBill(pool, L) {
  if (farqMode() !== 'sale' && !L.adj) return createAdjustment(pool, L);   // v19: stock theek = HAMESHA "stock fraq" party ka Sale / Return (setting 'adjust' ho tab bhi)
  const { P, round, branch, kam, zyada, saleTotal, saleCogs, retTotal, retCogs } = L;
  const net = L.net;
  const now = new Date();
  const note = `Created By:Administrator On:${now.toLocaleString('en-US')} at PC:${os.hostname()} (${L.adj ? 'stock theek app' : 'stock ginti ' + round})\r\n`;
  const desc = L.desc || `Stock ginti farq ${round}`;   // v18: stock theek = "Stock theek <id>" (dohra rokne ka nishan)
  const tx = new sql.Transaction(pool);
  await tx.begin();
  let saleNo = '', returnNo = '';
  try {
      // 1) Sale (POS ki tarah: kam wali lines; TotalSale = kul farq)
      const s = await new sql.Request(tx)
        .input('SaleID', sql.Int, 0)
        .input('PartyID', sql.Int, P.PartyID)
        .input('BranchID', sql.Int, branch)
        .input('SaleNo', sql.VarChar(50), '')
        .input('SaleDate', sql.DateTime, now)
        .input('Description', sql.VarChar(150), desc)
        .input('CreatedBy', sql.Int, CREATED_BY)
        .input('CreatedOn', sql.DateTime, now)
        .input('UpdatedBy', sql.Int, 0)
        .input('UpdatedOn', sql.DateTime, null)
        .input('Remarks', sql.VarChar(150), P.PartyName)
        .input('SystemNotes', sql.VarChar(sql.MAX), note)
        .input('IsDiscPerc', sql.Bit, 1)
        .input('DiscountAmt', sql.Float, 0)
        .input('SaleDiscount', sql.Float, 0)
        .input('IsTaxPerc', sql.Bit, 1)
        .input('TaxAmount', sql.Float, 0)
        .input('SPID', sql.Int, SALE_PERSON)
        .input('SPCommPerc', sql.Float, 0)
        .input('SPCommAmt', sql.Float, 0)
        .input('CCNo', sql.VarChar(80), String(saleTotal))
        .input('MemoNo', sql.VarChar(50), '')
        .input('CashReceived', sql.Float, 0)
        .input('TotalSale', sql.Float, net)
        .input('IsCreditSale', sql.Bit, 1)
        .input('IsCreditCardSale', sql.Bit, 0)
        .input('COGS', sql.Float, saleCogs)
        .input('ItemsDiscount', sql.Float, 0)
        .input('DocStatusID', sql.Int, 1)
        .input('ItemsTax', sql.Float, 0)
        .input('CancelAndNew', sql.Bit, 1)
        .input('SaleCustomerPhone', sql.VarChar(50), '')
        .input('DONo', sql.VarChar(50), '0')
        .input('Transport', sql.VarChar(50), '0')
        .input('BiltyNo', sql.VarChar(50), zyada.length ? '0' : String(saleTotal))
        .input('BiltyDate', sql.DateTime, now)
        .input('DueDate', sql.DateTime, now)
        .input('IsOnlineSale', sql.Bit, 0)
        .input('vNetAmount', sql.Float, saleTotal)
        .input('IsCancleReturn', sql.Bit, 0)
        .input('SupplyManID', sql.Int, null)
        .execute('dbo.usp_Sale_InsertUpdate');
      const sale = s.recordset[0];
      saleNo = sale.SaleNo;
      if (L.adj) {   // v19 (13 Nov, malik: "stock theek ki sale jab PC banaye to account STOCK FRAQ select kare — counter sale nahi"): POS ne bill par wohi account rakha? warna kuch save nahi
        const ck = (await new sql.Request(tx).input('id', sql.Int, sale.SaleID).query('SELECT PartyID FROM dbo.Sale WHERE SaleID = @id')).recordset[0];
        if (!ck || Number(ck.PartyID) !== Number(P.PartyID)) throw new Error(`POS ne bill par "${P.PartyName}" account nahi rakha (PartyID ${ck ? ck.PartyID : '?'}) — kuch save NAHI kiya`);
      }

      for (const k of kam) {
        await new sql.Request(tx)
          .input('SaleDetailID', sql.Int, 0)
          .input('SaleID', sql.Int, sale.SaleID)
          .input('ItemID', sql.Int, k.ItemID)
          .input('Qty', sql.Float, k.qty)
          .input('Rate', sql.Float, k.rate)
          .input('Discount', sql.VarChar(10), '0')
          .input('Tax', sql.VarChar(10), '0')
          .input('Cost', sql.Float, k.cost)
          .input('ItemIncentive', sql.Float, 0)
          .input('Bonus', sql.Float, 0)
          .input('IsGetStore', sql.Bit, 0)
          .input('TradeOffer', sql.Float, 0)
          .input('Cotton', sql.Int, 0)
          .input('Bardana', sql.Int, 0)
          .input('GQgy', sql.Float, 0)
          .input('GBranchID', sql.Int, branch)
          .execute('dbo.usp_SaleDetail_InsertUpdate');
      }

      // 2) Isi Sale se jura Return (zyada wali lines) — POS minus lines ko aise hi save karta hai
      if (zyada.length) {
        const r = await new sql.Request(tx)
          .input('SaleReturnID', sql.Int, 0)
          .input('PartyID', sql.Int, P.PartyID)
          .input('BranchID', sql.Int, branch)
          .input('SaleID', sql.Int, sale.SaleID)
          .input('SaleReturnNo', sql.VarChar(50), '')
          .input('SaleReturnDate', sql.DateTime, now)
          .input('Description', sql.VarChar(150), desc)
          .input('CreatedBy', sql.Int, CREATED_BY)
          .input('CreatedOn', sql.DateTime, now)
          .input('UpdatedBy', sql.Int, 0)
          .input('UpdatedOn', sql.DateTime, null)
          .input('Remarks', sql.VarChar(150), P.PartyName)
          .input('SystemNotes', sql.VarChar(1000), note)
          .input('IsDiscPerc', sql.Bit, 0)
          .input('DiscountAmt', sql.Float, 0)
          .input('IsTaxPerc', sql.Bit, 0)
          .input('TaxAmount', sql.Float, 0)
          .input('TotalSaleReturn', sql.Float, retTotal)
          .input('COGS', sql.Float, retCogs)
          .input('SPID', sql.Int, null)
          .input('SPCommPerc', sql.Float, 0)
          .input('SPCommAmt', sql.Float, 0)
          .input('ItemsDiscount', sql.Float, 0)
          .input('DocStatusID', sql.Int, 1)
          .input('ItemsTax', sql.Float, 0)
          .input('DONo', sql.VarChar(50), '')
          .input('Transport', sql.VarChar(50), '')
          .input('BiltyNo', sql.VarChar(50), '')
          .input('BiltyDate', sql.DateTime, now)
          .input('SaleReturnDiscount', sql.Float, 0)
          .input('IsCreditRturn', sql.Bit, 1)
          .input('SupplyManID', sql.Int, null)
          .execute('dbo.usp_SaleReturn_InsertUpdate');
        const ret = r.recordset[0];
        returnNo = ret.SaleReturnNo;

        for (const k of zyada) {
          await new sql.Request(tx)
            .input('SaleReturnDetailID', sql.Int, 0)
            .input('SaleReturnID', sql.Int, ret.SaleReturnID)
            .input('ItemID', sql.Int, k.ItemID)
            .input('Qty', sql.Float, k.qty)
            .input('Rate', sql.Float, k.rate)
            .input('Discount', sql.VarChar(10), '0')
            .input('Tax', sql.VarChar(10), '0')
            .input('ItemIncentive', sql.Float, 0)
            .input('SaleReturnRate', sql.Float, k.cost)
            .input('Bonus', sql.Float, 0)
            .input('TradeOffer', sql.Float, 0)
            .input('Cotton', sql.Int, 0)
            .input('Bardana', sql.Int, 0)
            .input('GQgy', sql.Float, 0)
            .input('GBranchID', sql.Int, branch)
            .execute('dbo.usp_SaleReturnDetail_InsertUpdate');
        }
      }
      await tx.commit();
  } catch (e) {
    await tx.rollback().catch(() => {});
    throw e;
  }

  if (L.adj) return { saleNo, returnNo };   // v18: stock theek — ginti ka _posted ledger NAHI chhuta
  // Kitna bill mein chala gaya, yaad rakhein (dobara na jaye)
  const items = { ...L.already }, at = { ...(L.billAt || {}) }, tB = Date.now();   // v21: bill ka waqt (commit ke BAAD ka)
  [...kam, ...zyada].forEach(k => { items[k.key] = round3((Number(items[k.key]) || 0) + k.qty); at[k.key] = tB; });
  const local = readLocal(); local[L.postedKey] = items; local[L.postedKey + '@at'] = at; writeLocal(local);
  await countCol.doc(L.postedKey).set({ round, branch, items, at, updatedAt: Date.now() }, { merge: true });
  return { saleNo, returnNo };
}

// ---- Bill ki history app ke liye ----
async function saveHistory(L, r) {
  const v = brief(L);
  const doc = {
    round: L.round, branch: L.branch, saleNo: r.saleNo || '', returnNo: r.returnNo || '',
    party: v.party, kam: v.kam, zyada: v.zyada, kamRs: v.kamRs, zyadaRs: v.zyadaRs, total: v.total,
    lines: L.kam.length + L.zyada.length, doneAt: Date.now()
  };
  await countCol.doc('_bill-' + (r.saleNo || Date.now())).set(doc);
  return doc;
}

// ---- Rasid print ----
function receiptText(b) {
  const W = PRINT_WIDTH;
  const n = v => Number(v || 0).toLocaleString('en-PK', { maximumFractionDigits: 2 });
  const line = (l, r) => { l = String(l); r = String(r); return (l + ' '.repeat(Math.max(1, W - l.length - r.length))).slice(0, W - r.length) + r; };
  const center = t => { t = String(t).slice(0, W); return ' '.repeat(Math.floor((W - t.length) / 2)) + t; };
  const hr = '-'.repeat(W);
  const ESC = '\x1b', GS = '\x1d';
  const big = t => ESC + '!' + '\x30' + t + ESC + '!' + '\x00';
  const barcode = code => { const c = String(code || '').trim(); if (!c) return '';
    return GS + 'h' + '\x50' + GS + 'w' + '\x02' + GS + 'H' + '\x02' + GS + 'k' + '\x49' + String.fromCharCode(c.length + 2) + '{B' + c + '\n'; };
  const out = [ESC + '@', ESC + 'a' + '\x01', big('NOOR TRADERS'), b.aud ? 'AUDIT' : b.adj ? 'STOCK THEEK' : 'STOCK GINTI FARQ', ...urHead(b.aud ? 'آڈٹ' : b.adj ? 'اسٹاک درستی' : 'اسٹاک گنتی فرق', b.doneAt || Date.now()), ESC + 'a' + '\x00', hr,
    line('Sale No:', b.saleNo || '-')];
  if (b.saleNo) { out.push(ESC + 'a' + '\x01', barcode(String(b.saleNo).trim()), ESC + 'a' + '\x00'); }
  if (b.returnNo) out.push(line('Return No:', b.returnNo));
  out.push(line('Tareekh:', new Date(b.doneAt || Date.now()).toLocaleString('en-GB')));
  if (b.adj) { out.push(line('Kaam:', b.aud ? String(b.aud).replace(/[^\x20-\x7e]/g, '').slice(0, 30) : 'Stock theek (app)')); if (b.byName) out.push(line('Kis ne:', String(b.byName).replace(/[^\x20-\x7e]/g, '').slice(0, 20) || '-')); } else out.push(line('Ginti:', b.round || ''));
  out.push(line('Account:', String(b.party || '').replace(/["']/g, '')));
  const section = (title, list, sign) => {
    if (!list || !list.length) return;
    if (b.aud && (b.kam || []).length + (b.zyada || []).length > 40) { out.push(hr, line(title, list.length + ' items')); return; }   // v23: bara audit = sirf jor (kaghaz), items app ki PDF mein
    out.push(hr, title, hr);
    list.forEach(x => {
      out.push(String(x.name).slice(0, W));
      out.push(line(`  ${sign}${n(x.qty)} x ${n(x.rate)}`, sign + n(x.amount)));
    });
  };
  section('KAM NIKLE (Sale)', b.kam, '-');
  section('ZYADA NIKLE (Return)', b.zyada, '+');
  out.push(hr, line('Kam:', '-' + n(b.kamRs)), line('Zyada:', '+' + n(b.zyadaRs)), hr);
  out.push(line('KUL FARQ:', 'Rs ' + n(b.total)), hr, '');   // 2026-10-27: kaghaz kam
  out.push(GS + 'V' + '\x42' + '\x00');
  return out.join('\r\n');
}

// 2026-10-20: 🔤 Urdu sar-khi + bari Urdu tareekh (malik: har parchi par) — urdu-names + nt-parchi (tasveer); na chale to bina Urdu RAW
let UR = null; try { UR = require('./urdu-names.js'); UR.watch(db, BUSINESS_ID, m => console.log(m)); } catch (e) { console.log('urdu-names.js nahi: ' + e.message); UR = null; }
let PARCHI = null; const getParchi = () => PARCHI || (PARCHI = require('./nt-parchi.js').make({ dir: DIR, width: PRINT_WIDTH, dots: 512 }));
function urHead(t, date) { try { return UR && UR.isOn() && UR.dateLine ? [UR.line(t, 44, 1), UR.dateLine(date, 50), '\x1ba\x00'] : []; } catch { return []; } }
// RAW print: ESC/POS bytes seedha printer ko (barcode/bara text chalta hai)
function printText(text) {
  if (UR && UR.has(text)) return Promise.resolve().then(() => getParchi().sendJobs([UR.toJob(text, { font: getParchi().FONT_UR, dots: 512 })], PRINTER_NAME)).catch(e => (console.log('Urdu parchi masla: ' + e.message + ' — bina Urdu'), printText0(UR.strip(text))));
  return printText0(text);
}
const tdOf = () => { try { return require('./th-drv.js'); } catch { return null; } };   // 2026-11-30: 🖨 th-drv — Epson driver wala thermal = parchi tasveer ban kar driver se (RAW nahi)
function printText0(text) {
  const TD = tdOf(); if (TD && TD.isDrv(PRINTER_NAME)) return TD.sendText(text, PRINTER_NAME, 'Rasid');   // v20
  const file = path.join(DIR, 'farq-print.bin');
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
[RawCached]::Send($name,$bytes,'Rasid')
`;
  const psFile = path.join(DIR, 'farq-raw-print.ps1');
  fs.writeFileSync(psFile, ps);
  return new Promise(res => {
    require('child_process').execFile('powershell.exe',
      ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', psFile],
      { timeout: 20000 }, err => res(err));
  });
}

async function printBill(b) {
  if (!AUTO_PRINT) return;
  const err = await printText(receiptText(b));
  log(err ? 'Print nahi hua: ' + err.message : 'Rasid print ke liye bhej di: Sale ' + b.saleNo);
}

// ---- Tareeqa 1: PC par "haan" ----
async function manual() {
  const reqDoc = await countCol.doc('_post').get();
  const req = reqDoc.exists ? reqDoc.data() : null;
  if (!req || !['pending', 'preview', 'approved'].includes(req.status)) {
    console.log('App se koi naya hukam nahi aaya. Pehle app mein "Farq ka bill PC par banao" dabayein.');
    return;
  }
  const base = { round: req.round, branch: req.branch, at: req.at };
  const setStatus = d => countCol.doc('_post').set({ ...base, ...d, doneAt: Date.now() });
  const pool = await sql.connect(SQL_CONFIG);
  try {
    const L = await buildList(pool, req);
    if (L.error) { console.log(L.error + '. POS mein account theek karein.'); await setStatus({ status: 'failed', error: L.error }); return; }
    if (!L.kam.length && !L.zyada.length) { console.log('Bill ke liye koi naya farq wala item nahi.'); await setStatus({ status: 'nothing', skipped: (L.skipped || []).slice(0, 80) }); return; }
    printList(L);
    const ans = await ask('Bill banana hai? "haan" likh kar Enter dabayein: ');
    if (!['haan', 'han', 'ok'].includes(ans)) {
      console.log('Cancel. Kuch nahi bana.');
      await setStatus({ status: 'cancelled' });
      return;
    }
    try {
      const r = await createBill(pool, L);
      const h = await saveHistory(L, r).catch(e => { console.log('History nahi likhi: ' + e.message); return null; });
      await printBill(h || { ...brief(L), ...r, round: L.round });
      await setStatus({ status: 'done', ...r, total: L.net, kamRs: L.saleTotal, zyadaRs: L.retTotal, lines: L.kam.length + L.zyada.length });
      console.log(`\nBill ban gaya: Sale No ${r.saleNo}${r.returnNo ? ' · Return No ' + r.returnNo : ''} · Kul farq Rs ${L.net}`);
      console.log(`POS mein "${L.P.PartyName}" ka khata aur Sale Register dekh lein.`);
    } catch (e) {
      console.log('\nBill NAHI bana, POS mein kuch nahi badla. Wajah: ' + e.message);
      await setStatus({ status: 'failed', error: e.message });
    }
  } finally {
    await pool.close();
  }
}

// ---- Tareeqa 2: khud chalta rahe, OK mobile se ----
async function autoOnce() {
  const pool0 = await sql.connect(SQL_CONFIG);
  try { await fillSysPos(pool0); await fillLater(pool0); } finally { await pool0.close(); }
  const ref = countCol.doc('_post');
  const snap = ctlPost || await ref.get();   // listener wala snapshot; "posting" ka taala transaction mein taaza parhta hai
  const req = snap.exists ? snap.data() : null;
  if (!req || !['pending', 'approved'].includes(req.status)) return;
  const base = { round: req.round, branch: req.branch, at: req.at };

  const pool = await sql.connect(SQL_CONFIG);
  try {
    const L = await buildList(pool, req);
    if (L.error) { await ref.set({ ...base, status: 'failed', error: L.error, doneAt: Date.now() }); log(L.error); return; }
    if (!L.kam.length && !L.zyada.length) { await ref.set({ ...base, status: 'nothing', skipped: (L.skipped || []).slice(0, 80), doneAt: Date.now() }); log('Koi farq nahi' + (L.skipped?.length ? ` (${L.skipped.length} chhore)` : '')); return; }   // v15

    if (req.status === 'pending') {
      await ref.set({ ...base, status: 'preview', preview: brief(L), sig: sig(L), previewAt: Date.now() });
      log(`List mobile par bhej di: ${L.kam.length + L.zyada.length} items, kul farq Rs ${L.net}`);
      return;
    }

    // approved: list wahi honi chahiye jo malik ne dekhi thi (v14: req.direct = app mein items chun kar seedha OK — preview nahi)
    if (!req.direct && req.sig !== sig(L)) {
      await ref.set({ ...base, status: 'preview', preview: brief(L), sig: sig(L), previewAt: Date.now(),
        note: 'Ginti badal gayi thi — nayi list dekh kar dobara OK karein' });
      log('Ginti badal gayi, nayi list mobile par bhej di');
      return;
    }
    // Do dafa na bane: pehle "posting" par taala lagao
    const locked = await db.runTransaction(async t => {
      const cur = (await t.get(ref)).data();
      if (!cur || cur.status !== 'approved' || (!req.direct && cur.sig !== req.sig)) return false;
      t.set(ref, { ...cur, status: 'posting', postingAt: Date.now() });
      return true;
    });
    if (!locked) return;
    try {
      const r = await createBill(pool, L);
      const h = await saveHistory(L, r).catch(e => { log('History nahi likhi: ' + e.message); return null; });
      await printBill(h || { ...brief(L), ...r, round: L.round });
      await ref.set({ ...base, status: 'done', ...r, total: L.net, kamRs: L.saleTotal, zyadaRs: L.retTotal,
        lines: L.kam.length + L.zyada.length, doneAt: Date.now() });
      log(`Bill ban gaya: Sale ${r.saleNo}${r.returnNo ? ' / Return ' + r.returnNo : ''} · Rs ${L.net}`);
    } catch (e) {
      await ref.set({ ...base, status: 'failed', error: e.message, doneAt: Date.now() });
      log('Bill nahi bana: ' + e.message);
    }
  } finally {
    await pool.close();
  }
}

// ============================================================
//  "BAND" ITEMS: app mein Band ka tick -> POS mein stock 0 (stock fraq bill) + item INACTIVE
//  Tick hataya -> POS mein item dobara ACTIVE (stock wapas nahi aata)
//  Jo items yeh feature lagne se PEHLE band the, un ko nahi chheda jata
//  (un ke liye: node post-farq.js --band-old  /  --band-old --yes)
// ============================================================
const BAND_STATE = path.join(DIR, 'band-state.json');
const BAND_MAX_PER_TURN = 25;
const PARTY_SQL_TEXT = `SELECT PartyID, PartyName, AccountID FROM dbo.Party
  WHERE (LOWER(PartyName) LIKE '%stock%fraq%' OR LOWER(PartyName) LIKE '%stock%farq%')`;
const readBand = () => { try { return JSON.parse(fs.readFileSync(BAND_STATE, 'utf8')); } catch { return null; } };
const writeBand = v => fs.writeFileSync(BAND_STATE, JSON.stringify(v, null, 1));
let bandDoneLast = '';
const whoTxt = id => { const w = bandWho[String(id)]; return w && w.n ? ' · ' + String(w.n).slice(0, 40) : ''; };   // v22: kis ne
async function pushBandDone(st) {   // v17: app ko batao kis ka kaam ho gaya (purane = feature se pehle ke, unhe bhi "done" gino)
  const items = {}; for (const id of st.old || []) { const o = (st.oldNm || {})[id]; items[id] = { at: 0, note: 'purana', ...(o && o.n ? { name: String(o.n).slice(0, 80), code: String(o.c || '').slice(0, 40) } : {}) }; }   // v17.4: naam bhi
  for (const [id, d] of Object.entries(st.done || {})) items[id] = { at: Number(d.at) || 0, code: String(d.code || ''), name: String(d.name || '').slice(0, 80), bills: (d.bills || []).slice(0, 5).map(String), ...(d.note ? { note: String(d.note) } : {}) };
  const fail = {}; for (const [id, n] of Object.entries(st.fail || {})) fail[id] = { n: Number(n) || 0, why: String(st.why?.[id] || '').slice(0, 160) };
  const on = {}; for (const [id, d] of Object.entries(st.on || {})) on[id] = { at: Number(d.at) || 0, pos: Number(d.pos) || 0, name: String(d.name || '').slice(0, 80), code: String(d.code || '').slice(0, 40), ...(d.by ? { by: String(d.by).slice(0, 40) } : {}), ...(d.why ? { why: String(d.why).slice(0, 160) } : {}) };   // v22: haal ke chalu
  const j = JSON.stringify({ items, fail, on }); if (j === bandDoneLast) return; bandDoneLast = j;
  try { await countCol.doc('_bandDone').set({ items, fail, on, updatedAt: Date.now() }); } catch (e) { bandDoneLast = ''; log('_bandDone likhne mein masla: ' + e.message); }
}
const bandDay = () => { const x = new Date(), q = n => String(n).padStart(2, '0'); return `${x.getFullYear()}-${q(x.getMonth() + 1)}-${q(x.getDate())}`; };
const hiddenIds = d => { const m = d.exists ? d.data().items || {} : {}; return new Set(Object.keys(m).filter(k => m[k])); };
let bandHidden = null, bandRetry = {}, bandWho = {}, bandNoDoc = false, bandBigAt = 0;
let hasActiveCol = null;

function watchBand() {
  countCol.doc('_hidden').onSnapshot(d => {
    bandHidden = hiddenIds(d); bandRetry = (d.exists && d.data().retry) || {}; bandWho = (d.exists && d.data().who) || {}; bandNoDoc = !d.exists;
    if (d.exists && d.data().pw) countCol.doc('_hidden').update({ pw: FieldValue.delete() }).catch(() => {});   // v17.2: mulazim ka password field foran mitao (doosre parh na sakein)
    if (!readBand()) {
      writeBand({ old: [...bandHidden], done: {}, fail: {} });
      log(`Band feature chalu: ${bandHidden.size} purane band items ko nahi chheda jayega`);
    }
  }, listenFail('_hidden'));
}

async function activeCol(pool) {
  if (hasActiveCol === null) {
    hasActiveCol = (await pool.request().query(`SELECT COUNT(*) AS n FROM INFORMATION_SCHEMA.COLUMNS
      WHERE TABLE_NAME = 'Items' AND COLUMN_NAME = 'IsActive'`)).recordset[0].n > 0;
  }
  return hasActiveCol;
}

async function bandRows(pool, ids) {
  const list = ids.map(Number).filter(n => Number.isInteger(n) && n > 0);
  if (!list.length) return [];
  const act = (await activeCol(pool)) ? 'ISNULL(i.IsActive,1)' : '1';
  const rows = (await pool.request().query(`
    SELECT i.ItemID, i.ItemCode, i.ItemName, ${act} AS Active,
           r.BranchID, ISNULL(r.CurrStock,0) AS Stock, ISNULL(r.PurchaseRate,0) AS Cost
    FROM dbo.Items i LEFT JOIN dbo.ItemBranchRate r ON r.ItemID = i.ItemID
    WHERE i.ItemID IN (${list.join(',')})`)).recordset;
  const items = new Map();
  for (const r of rows) {
    if (!items.has(r.ItemID)) items.set(r.ItemID, { id: r.ItemID, code: String(r.ItemCode || '').trim(),
      name: String(r.ItemName || '').trim() || '-', active: !!r.Active, branches: [] });
    if (r.BranchID != null) items.get(r.ItemID).branches.push({ branch: r.BranchID, stock: round3(r.Stock), cost: Number(r.Cost) || 0 });
  }
  return [...items.values()];
}

function bandReceipt(L, r) {
  const W = PRINT_WIDTH;
  const n = v => Number(v || 0).toLocaleString('en-PK', { maximumFractionDigits: 2 });
  const row = (a, b) => { a = String(a); b = String(b); return (a + ' '.repeat(Math.max(1, W - a.length - b.length))).slice(0, W - b.length) + b; };
  const center = t => { t = String(t).slice(0, W); return ' '.repeat(Math.floor((W - t.length) / 2)) + t; };
  const hr = '-'.repeat(W);
  const out = ['\x1b@' + center('NOOR TRADERS'), center('ITEM BAND - STOCK 0'), ...urHead('آئٹم بند — اسٹاک صفر', Date.now()), hr, row('Sale No:', r.saleNo || '-')];
  if (r.returnNo) out.push(row('Return No:', r.returnNo));
  out.push(row('Branch:', L.branchName), row('Tareekh:', new Date().toLocaleString('en-GB')), hr);
  for (const k of [...L.kam, ...L.zyada]) {
    out.push(String(k.ItemName).slice(0, W));
    out.push(row(`  ${k.positive ? '-' : '+'}${n(k.qty)} x ${n(k.cost)}`, 'Rs ' + n(k.amount)));
  }
  out.push(hr, row('Kul:', 'Rs ' + n(L.net)), center('POS mein item INACTIVE'), '', '\x1dV\x42\x00');   // 2026-10-20: kaghaz kaato (pehle kat-ta nahi tha)
  return out.join('\r\n');
}

// v17.4: purane band items ke naam (sirf parhna — POS mein kuch nahi badalta). Ghante mein ek koshish jab tak sab na milein.
async function bandOldNames(st) {
  const nm = st.oldNm = st.oldNm || {};
  const keep = new Set(st.old || []); for (const id of Object.keys(nm)) if (!keep.has(id)) delete nm[id];
  const miss = (st.old || []).filter(id => !nm[id]).slice(0, 400);
  if (!miss.length || Date.now() - (Number(st.oldNmAt) || 0) < 3600e3) return;
  st.oldNmAt = Date.now();
  let pool = null;
  try {
    pool = await sql.connect(SQL_CONFIG);
    const L = await bandRows(pool, miss);
    for (const it of L) nm[String(it.id)] = { c: it.code, n: it.name };
    for (const id of miss) if (!nm[id]) nm[id] = { n: '' };   // POS mein hai hi nahi — dobara na dhoondo
    log(`Band: ${L.length} purane band items ke naam app ko`);
  } catch (e) { log('Purane band items ke naam nahi mile: ' + e.message); }
  finally { if (pool) { try { await pool.close(); } catch {} } }
}

// ids ka stock 0 + inactive. st (band-state) update karta hai.
async function bandProcess(pool, ids, st) {
  const items = await bandRows(pool, ids);
  const found = new Set(items.map(it => String(it.id)));
  for (const id of ids) if (!found.has(String(id))) { st.done[id] = { at: Date.now(), note: 'POS mein item nahi mila' }; }
  if (!items.length) return;
  const P = (await pool.request().query(PARTY_SQL_TEXT)).recordset;
  if (P.length !== 1) throw Error('"stock fraq" account POS mein nahi mila (ya ek se zyada)');
  const names = Object.fromEntries((await pool.request().query('SELECT BranchID, BranchName FROM dbo.Branch')
    .catch(() => ({ recordset: [] }))).recordset.map(b => [b.BranchID, String(b.BranchName || '').trim()]));
  const day = bandDay();
  const byBranch = new Map();
  for (const it of items) for (const b of it.branches) {
    if (Math.abs(b.stock) <= 0.0001) continue;
    if (!byBranch.has(b.branch)) byBranch.set(b.branch, []);
    byBranch.get(b.branch).push({ itemId: it.id, ItemID: it.id, ItemName: it.name, key: (b.stock > 0 ? '' : 'R') + it.id,
      qty: round3(Math.abs(b.stock)), cost: b.cost, rate: b.cost, amount: round2(Math.abs(b.stock) * b.cost),
      cogs: round2(Math.abs(b.stock) * b.cost), positive: b.stock > 0 });
  }
  const failed = new Set();
  const bills = {};
  for (const [branch, lines] of byBranch) {
    const kam = lines.filter(l => l.positive), zyada = lines.filter(l => !l.positive);
    const sum = (a, f) => round2(a.reduce((t, x) => t + x[f], 0));
    const postedKey = `_posted-band-${day}-${branch}`;
    const L = { P: P[0], round: 'band-' + day, branch, branchName: names[branch] || 'Branch ' + branch, postedKey,
      already: readLocal()[postedKey] || {}, kam, zyada, skipped: [],
      saleTotal: sum(kam, 'amount'), saleCogs: sum(kam, 'cogs'), retTotal: sum(zyada, 'amount'), retCogs: sum(zyada, 'cogs') };
    L.net = round2(L.saleTotal - L.retTotal);
    try {
      const r = await createBill(pool, L);
      log(`Band: ${L.branchName} stock 0 - Sale ${r.saleNo}${r.returnNo ? ' / Return ' + r.returnNo : ''} (${lines.length} items, Rs ${L.net})`);
      lines.forEach(l => { (bills[l.itemId] = bills[l.itemId] || []).push(r.saleNo + (r.returnNo ? '/' + r.returnNo : '')); });
      if (AUTO_PRINT) {
        const err = await printText(bandReceipt(L, r));
        log(err ? 'Print nahi hua: ' + err.message : 'Band rasid print ke liye bhej di');
      }
    } catch (e) {
      log(`Band: ${L.branchName} stock 0 NAHI HUA - ${e.message}`);
      st.why = st.why || {}; lines.forEach(l => { failed.add(l.itemId); st.why[String(l.itemId)] = `${L.branchName}: ${e.message}`; });
    }
  }
  const canOff = await activeCol(pool);
  for (const it of items) {
    const id = String(it.id);
    if (failed.has(it.id)) { st.fail[id] = (st.fail[id] || 0) + 1; continue; }
    try {
      if (canOff && it.active) await pool.request().input('id', sql.Int, it.id).query('UPDATE dbo.Items SET IsActive = 0 WHERE ItemID = @id');
      st.done[id] = { at: Date.now(), code: it.code, name: it.name, wasActive: it.active, bills: bills[it.id] || [] };
      delete st.fail[id]; if (st.why) delete st.why[id];
      st.old = (st.old || []).filter(x => x !== id);
      log(`Band: ${it.code} ${it.name} - POS mein inactive${whoTxt(id)}`); if (st.on) delete st.on[id];
    } catch (e) {
      st.fail[id] = (st.fail[id] || 0) + 1; st.why = st.why || {}; st.why[id] = 'inactive: ' + e.message;
      log(`Band: ${it.code} inactive NAHI HUA - ${e.message}`);
    }
  }
}

// v22: app mein "↩️ Chalu" = POS mein bhi ACTIVE. ids = band list se nikle hue (purane + is feature se band hue). Stock nahi badalta.
async function bandOpen(pool, ids, st) {
  st.on = st.on || {}; st.onFail = st.onFail || {};
  const rows = new Map((await bandRows(pool, ids)).map(it => [String(it.id), it])), can = await activeCol(pool);
  for (const id of ids) {
    const it = rows.get(id), d = st.done[id] || {}, o = (st.oldNm || {})[id] || {};
    const name = it?.name || d.name || o.n || '', code = it?.code || d.code || o.c || '', w = bandWho[id], by = w && Number(w.on) === 0 && w.n ? String(w.n) : '';
    const put = x => { st.on[id] = { at: Date.now(), name, code, ...(by ? { by } : {}), ...x }; delete st.done[id]; delete st.onFail[id]; st.old = (st.old || []).filter(k => k !== id); };
    try {
      if (!it) { put({ pos: 0, why: 'POS mein item nahi mila' }); log(`Band hataya: ${code || id} ${name} - POS mein item nahi mila${by ? ' · ' + by : ''}`); continue; }
      if (it.active || !can) { put({ pos: 2 }); log(`Band hataya: ${code || id} ${name} - POS mein pehle se chalu tha${by ? ' · ' + by : ''}`); continue; }
      await pool.request().input('id', sql.Int, Number(id)).query('UPDATE dbo.Items SET IsActive = 1 WHERE ItemID = @id');
      const now = (await bandRows(pool, [id]))[0];
      if (!now || !now.active) throw Error('POS mein active nahi hua');
      put({ pos: 1 });
      log(`Band hataya: ${code || id} ${name} - POS mein dobara active (stock wahi)${by ? ' · ' + by : ''}`);
    } catch (e) {
      st.onFail[id] = (st.onFail[id] || 0) + 1;
      log(`Band hataya: ${code || id} ${name} active NAHI HUA (${st.onFail[id]}/3) - ${e.message}`);
      if (st.onFail[id] >= 3) put({ pos: 0, why: e.message });
    }
  }
  const keep = Object.entries(st.on).sort((x, y) => (y[1].at || 0) - (x[1].at || 0)).slice(0, 40);
  st.on = Object.fromEntries(keep);
}

async function bandOnce() {
  if (!bandHidden) return;
  if (bandNoDoc) return;   // v22: _hidden hi na mile = sab "chalu" mat samjho
  const st = readBand();
  if (!st) return;
  st.done = st.done || {}; st.fail = st.fail || {}; st.old = st.old || [];
  const before = JSON.stringify(st);
  let back = [...new Set([...st.old, ...Object.keys(st.done)])].filter(id => !bandHidden.has(id));   // v22: purane bhi (pehle sirf done)
  if (back.length > 15) {
    const said = back.filter(id => Number(bandWho[id]?.on) === 0 && bandWho[id]?.at);
    if (said.length < back.length && Date.now() - bandBigAt > 3600e3) { bandBigAt = Date.now(); log(`⚠️ Band list se ${back.length} items ek saath gayab — sirf ${said.length} par app ka "chalu" nishan, baqi POS mein nahi khole`); }
    back = said;
  }
  for (const id of Object.keys(st.fail)) if (!bandHidden.has(id)) delete st.fail[id];
  st.retried = st.retried || {}; for (const [id, ts] of Object.entries(bandRetry)) { if (Number(ts) > (st.retried[id] || 0)) { st.retried[id] = Number(ts); if (st.fail[id]) { delete st.fail[id]; log(`Band: ${id} app se dobara koshish`); } } }   // v17.1
  const old = new Set(st.old);
  const fresh = [...bandHidden].filter(id => !old.has(id) && !st.done[id] && (st.fail[id] || 0) < 3);
  if (!fresh.length && !back.length) await bandOldNames(st);   // v17.4 (band ka asal kaam pehle)
  if (!fresh.length && !back.length) { if (JSON.stringify(st) !== before) writeBand(st); await pushBandDone(st); return; }
  const pool = await sql.connect(SQL_CONFIG);
  try {
    if (back.length) await bandOpen(pool, back, st);
    if (fresh.length) await bandProcess(pool, fresh.slice(0, BAND_MAX_PER_TURN), st);
  } finally {
    writeBand(st);
    await pool.close();
    await pushBandDone(st);
  }
}

// Feature se pehle ke band items: node post-farq.js --band-old [--yes]
async function bandOld(yes) {
  const d = await countCol.doc('_hidden').get();
  const hidden = hiddenIds(d);
  const st = readBand() || { old: [...hidden], done: {}, fail: {} };
  st.done = st.done || {}; st.fail = st.fail || {};
  const ids = (st.old || []).filter(id => hidden.has(id) && !st.done[id]);
  const pool = await sql.connect(SQL_CONFIG);
  try {
    const items = (await bandRows(pool, ids)).filter(it => it.active || it.branches.some(b => Math.abs(b.stock) > 0.0001));
    console.log('\n' + pad('Code', 16) + pad('Naam', 24) + pad('Status', 10) + 'Stock (branch: qty)');
    console.log('-'.repeat(90));
    for (const it of items) {
      const stock = it.branches.filter(b => Math.abs(b.stock) > 0.0001).map(b => `${b.branch}: ${b.stock}`).join(' · ') || '0';
      console.log(pad(it.code, 16) + pad(it.name, 24) + pad(it.active ? 'ACTIVE' : 'inactive', 10) + stock);
    }
    console.log('-'.repeat(90));
    console.log(`Purane band items jin ka kaam baqi: ${items.length}`);
    if (!yes) { console.log('\nTheek ho to chalayein:  node post-farq.js --band-old --yes'); writeBand(st); return; }
    for (let i = 0; i < items.length; i += BAND_MAX_PER_TURN) {
      await bandProcess(pool, items.slice(i, i + BAND_MAX_PER_TURN).map(it => String(it.id)), st);
      writeBand(st);
    }
    const doneNow = new Set(Object.keys(st.done));
    st.old = (st.old || []).filter(id => !doneNow.has(id));
    writeBand(st);
    console.log('Ho gaya.');
  } finally {
    await pool.close();
  }
}

// ============================================================
//  v18 (2026-10-25): ⚖️ STOCK THEEK — app ki ⇄ khirki se (malik / malik ki manzoori). Larkon ki GINTI se bilkul ALAG.
//  stockCount/_adj-<id>: {type 'adj', status 'new', branch, kind 'kam'|'zyada', items:[{id,name,qty}], afterTn, note, byName, at}
//  afterTn = pehle wo transfer note (sirf hisaab) 'done' ho — failed = yeh bhi fail, 30 min = fail. Bill WAHI createBill (L.adj: _posted ledger nahi).
//  Dohra nahi: transaction 'posting' + POS Description "Stock theek <id>" pehle dekho. Listener (type == adj) — get() har tick nahi.
// ============================================================
const ADJ_WAIT_MS = 30 * 60e3, ADJ_STUCK_MS = 10 * 60e3;
let adjDocs = new Map(), adjUnsub = null, adjCleanAt = 0;
const trJobCol = db.collection('businesses').doc(BUSINESS_ID).collection('transferJobs');
function watchAdj() {
  if (adjUnsub) return;
  adjUnsub = countCol.where('type', '==', 'adj').onSnapshot(s => {
    let fresh = false;
    s.docChanges().forEach(c => { if (c.type === 'removed') adjDocs.delete(c.doc.id); else { adjDocs.set(c.doc.id, c.doc); if ((c.doc.data() || {}).status === 'new') fresh = true; } });
    if (fresh && kickFarq) kickFarq();
  }, e => { log('Stock theek listener masla: ' + e.message + ' — 1 min baad dobara'); adjUnsub = null; setTimeout(watchAdj, 60000); });   // band nahi (listenFail nahi) — ginti ka kaam chalta rahe
}
async function adjList(pool, j, desc) {
  const party = (await pool.request().query(PARTY_SQL_TEXT)).recordset;
  if (party.length !== 1) return { error: `POS mein "${PARTY_NAME}" naam ka ${party.length ? 'ek se zyada' : 'koi'} account mila` };
  const P = party[0], branch = Number(j.branch) || 0, kam = [], zyada = [], skipped = [];
  for (const x of (Array.isArray(j.items) ? j.items : []).slice(0, j.aud ? 400 : 40)) {   // v23: audit ka bill bara hota hai
    const kind = (j.aud ? !!(x && x.z) : j.kind === 'zyada') ? 'zyada' : 'kam';   // v23: audit = har item ki apni taraf (z = zyada)
    const qty = round3(Number(x && x.qty) || 0); if (!(qty > 0)) continue;
    const it = await findItem(pool, { itemId: x.id, name: x.name }, branch);
    if (!it) { skipped.push({ id: String(x.id), name: x.name, why: 'POS mein yeh item pakka nahi pehchana gaya (naam / jagah)' }); continue; }
    const cost = Number(it.Cost) || 0, rate = RATE_MODE === 'sale' ? (Number(it.SaleRate) || 0) : cost, cur = Number(it.CurrStock) || 0;
    (kind === 'kam' ? kam : zyada).push({ ...it, xid: String(x.id), key: (kind === 'kam' ? '' : 'R') + it.ItemID, qty, cost, rate, sys: cur, count: round3(kind === 'kam' ? cur - qty : cur + qty), amount: round2(qty * rate), cogs: round2(qty * cost) });
  }
  const sum = (list, f) => round2(list.reduce((t, k) => t + k[f], 0));
  const saleTotal = sum(kam, 'amount'), saleCogs = sum(kam, 'cogs'), retTotal = sum(zyada, 'amount'), retCogs = sum(zyada, 'cogs');
  return { P, round: '', branch, postedKey: '', already: {}, kam, zyada, skipped, saleTotal, saleCogs, retTotal, retCogs, net: round2(saleTotal - retTotal), adj: true, desc };
}
// v23: 📋 audit ke bill ka nateeja audit ke apne doc mein bhi (app wahin se dekhti hai). it = jo WAQAI bill mein gaya
async function audBl(j, d) { if (!j.aud || !j.bk) return; const o = {}; for (const [k, v] of Object.entries(d)) if (v !== undefined) o[`bls.${j.bk}.${k}`] = v; try { await audCol.doc(String(j.aud)).update(o); } catch (e) { log('Audit ka nateeja nahi likha: ' + e.message); } }
async function adjJob(pool, ref, j, deps = {}) {
  const tag = j.aud ? '📋 Audit' : '⚖️ Stock theek';
  const make = deps.createBill || createBill, print = deps.printBill || printBill, now = Date.now();
  if (j.afterTn) {
    const t = await trJobCol.doc(String(j.afterTn)).get(), st = t.exists ? (t.data() || {}).status : '';
    if (st === 'failed') { await ref.set({ status: 'fail', error: 'Transfer note nahi bana — is liye bill bhi nahi bana', doneAt: now }, { merge: true }); log('⚖️ Stock theek: TN fail — bill nahi'); return 'fail'; }
    if (st !== 'done') {
      if (now - (Number(j.at) || now) > ADJ_WAIT_MS) { await ref.set({ status: 'fail', error: 'Transfer note 30 min mein nahi bana — bill nahi bana', doneAt: now }, { merge: true }); return 'fail'; }
      return 'wait';
    }
  }
  const got = await db.runTransaction(async t => {
    const cur = (await t.get(ref)).data(); if (!cur) return false;
    if (cur.status === 'new' || (cur.status === 'posting' && now - (Number(cur.postingAt) || 0) > ADJ_STUCK_MS)) { t.update(ref, { status: 'posting', postingAt: now }); return true; }
    return false;
  });
  if (!got) return 'skip';
  try {
    const desc = ('Stock theek ' + String(ref.id).replace(/^_adj-/, '')).slice(0, 150);
    let prev = (await pool.request().input('d', sql.VarChar(150), desc).query('SELECT TOP 1 SaleNo AS No FROM dbo.Sale WHERE Description = @d ORDER BY SaleID DESC')).recordset[0];
    if (!prev && farqMode() !== 'sale') { try { prev = (await pool.request().input('d', sql.VarChar(150), desc).query('SELECT TOP 1 AdjustmentNo AS No FROM dbo.Adjustment WHERE Description = @d ORDER BY AdjustmentID DESC')).recordset[0]; } catch (e) { log('Stock theek purana adjustment jaanch: ' + e.message); } }
    if (prev) { await ref.set({ status: 'done', saleNo: String(prev.No || '').trim(), again: true, doneAt: Date.now() }, { merge: true }); await audBl(j, { st: 'ok', dn: Date.now(), sale: String(prev.No || '').trim() }); log(tag + ' pehle se bana tha: ' + String(prev.No || '').trim()); return 'done'; }
    const L = await adjList(pool, j, desc);
    if (L.error) { await ref.set({ status: 'fail', error: L.error, doneAt: Date.now() }, { merge: true }); await audBl(j, { st: 'fail', dn: Date.now(), err: L.error }); log(tag + ': ' + L.error); return 'fail'; }
    if (!L.kam.length && !L.zyada.length) { await ref.set({ status: 'fail', error: (L.skipped[0] && L.skipped[0].why) || 'Tadad khali', doneAt: Date.now() }, { merge: true }); await audBl(j, { st: 'fail', dn: Date.now(), err: (L.skipped[0] && L.skipped[0].why) || 'Tadad khali' }); return 'fail'; }
    const r = await make(pool, L);
    await ref.set({ status: 'done', saleNo: r.saleNo || '', returnNo: r.returnNo || '', total: L.net, party: String((L.P && L.P.PartyName) || '').slice(0, 60), doneAt: Date.now() }, { merge: true });
    await audBl(j, { st: 'ok', dn: Date.now(), sale: r.saleNo || '', ret: r.returnNo || '', tot: L.net, n: L.kam.length + L.zyada.length, it: JSON.stringify(Object.fromEntries([...L.kam.map(k => [k.xid, -k.qty]), ...L.zyada.map(k => [k.xid, k.qty])])), ...(L.skipped.length ? { sk: L.skipped.length } : {}) });
    log(`${tag} bill: ${r.saleNo || ''}${r.returnNo ? ' / ' + r.returnNo : ''} · branch ${L.branch} · ${L.kam.length + L.zyada.length} item · Rs ${L.net}${j.byName ? ' · ' + j.byName : ''}`);
    try { await print({ ...brief(L), ...r, adj: true, ...(j.aud ? { aud: j.note || 'Audit' } : {}), byName: j.byName || '', doneAt: Date.now() }); } catch (e) { log('Stock theek print: ' + e.message); }
    return 'done';
  } catch (e) { await ref.set({ status: 'fail', error: String((e && e.message) || e).slice(0, 200), doneAt: Date.now() }, { merge: true }); await audBl(j, { st: 'fail', dn: Date.now(), err: String((e && e.message) || e).slice(0, 200) }); log(tag + ' bill nahi bana: ' + ((e && e.message) || e)); return 'fail'; }
}
async function adjOnce(deps = {}) {
  watchAdj();
  const now = Date.now();
  if (now - adjCleanAt > 3600e3) { adjCleanAt = now; for (const d of adjDocs.values()) { const x = d.data() || {}; if ((x.status === 'done' || x.status === 'fail') && now - (Number(x.doneAt) || Number(x.at) || now) > 14 * 864e5) d.ref.delete().catch(() => {}); } }   // 14 din purane saaf
  const due = [...adjDocs.values()].map(d => ({ d, x: d.data() || {} })).filter(({ x }) => x.status === 'new' || (x.status === 'posting' && now - (Number(x.postingAt) || 0) > ADJ_STUCK_MS))
    .sort((a, b) => (Number(a.x.at) || 0) - (Number(b.x.at) || 0));
  if (!due.length) return 0;
  const pool = deps.pool || await sql.connect(SQL_CONFIG);
  let n = 0;
  try { for (const { d, x } of due.slice(0, 10)) { if ((await adjJob(pool, d.ref, x, deps)) === 'done') n++; } }
  finally { if (!deps.pool) await pool.close(); }
  return n;
}

// ============================================================
//  v23 (2026-12-29): 📋 AUDIT — har ginti ke LAMHE ka POS stock. App: stockAudit/<audit>_<rack>_<item> {ty 'c', b, i, nm, t} -> yahan sp + spT (= t). SIRF SELECT.
//  Chalte audit + 2 din tak ke pakke (net wale phone ki der se aayi ginti). Ginti dobara badle (t naya) = dobara.
// ============================================================
const audCol = db.collection('businesses').doc(BUSINESS_ID).collection('stockAudit');
let audUnsub = null, audRows = new Map(), audStops = new Map();
const audDue = c => c && c.ty === 'c' && !c.del && Number(c.t) > 0 && c.spT !== c.t;
function watchAud() {
  if (audUnsub) return;
  audUnsub = audCol.where('ty', '==', 'p').onSnapshot(s => {
    const want = new Set(s.docs.filter(d => { const p = d.data() || {}; return p.st === 'on' || (p.st === 'pakka' && Date.now() - (Number(p.end) || 0) < 2 * 864e5); }).map(d => d.id));
    for (const [id, f] of audStops) if (!want.has(id)) { try { f(); } catch {} audStops.delete(id); for (const k of [...audRows.keys()]) if (k.startsWith(id + '_')) audRows.delete(k); }
    for (const id of want) if (!audStops.has(id)) audStops.set(id, audCol.where('a', '==', id).onSnapshot(r => {
      let fresh = false; r.docChanges().forEach(c => { if (c.type === 'removed' || !audDue(c.doc.data())) audRows.delete(c.doc.id); else { audRows.set(c.doc.id, c.doc); fresh = true; } });
      if (fresh && kickFarq) kickFarq();
    }, e => { log('Audit ginti listener masla: ' + e.message + ' — 1 min baad dobara'); audStops.delete(id); if (audUnsub) { try { audUnsub(); } catch {} audUnsub = null; setTimeout(watchAud, 60000); } }));
  }, e => { log('Audit listener masla: ' + e.message + ' — 1 min baad dobara'); audUnsub = null; for (const f of audStops.values()) { try { f(); } catch {} } audStops.clear(); setTimeout(watchAud, 60000); });
}
async function audOnce(deps = {}) {
  watchAud(); const due = [...audRows.values()].filter(d => audDue(d.data())).slice(0, 400); if (!due.length) return 0;
  const pool = deps.pool || await sql.connect(SQL_CONFIG); let n = 0;
  try {
    for (const d of due) {
      const c = d.data(), it = await findItem(pool, { itemId: c.i, name: c.nm }, Number(c.b)), up = it ? { sp: await stockAt(pool, it, Number(c.b), { at: c.t }), spT: c.t } : { spT: c.t, spE: 'POS mein is jagah yeh item nahi pehchana (naam / jagah)' };
      try { await d.ref.update(up); n++; } catch (e) { log('Audit ginti par stock nahi likha: ' + e.message); }
      const now = audRows.get(d.id); if (now && now.data().t === c.t) audRows.delete(d.id);
    }
  } finally { if (!deps.pool) await pool.close(); }
  if (n) log(`📋 Audit: ${n} ginti par us waqt ka POS stock likha`);
  return n;
}

async function autoLoop() {
  log(`post-farq v23 --auto chal raha hai. App ka hukam listener se (foran), SQL kaam har ${POLL_SECONDS} second. Band: Ctrl+C`);
  let busy = false, again = false, timer = null;
  const tick = async () => {
    if (busy) { again = true; return; }
    busy = true;
    do {
      again = false;
      try { await autoOnce(); } catch (e) { log('Masla: ' + e.message); }
      try { await bandOnce(); } catch (e) { log('Band masla: ' + e.message); }
      try { await audOnce(); } catch (e) { log('Audit masla: ' + e.message); }   // v23
      try { await adjOnce(); } catch (e) { log('Stock theek masla: ' + e.message); }   // v18
    } while (again);
    busy = false;
  };
  kickFarq = () => { if (timer) return; timer = setTimeout(() => { timer = null; tick(); }, 1500); };
  watchBand();
  watchCtl();
  watchAdj();   // v18: ⚖️ stock theek
  watchAud();   // v23: 📋 audit
  await tick();
  setInterval(ZINDA.guard(tick, 10 * 60000, 'farq tick'), POLL_SECONDS * 1000);   // 2026-10-11: chowkidar
}

module.exports = { _t: { adjOnce, adjJob, adjList, receiptText, adjDocs: () => adjDocs, audOnce, audRows: () => audRows, buildList }, createBill, PARTY_SQL: `SELECT PartyID, PartyName, AccountID FROM dbo.Party
  WHERE (LOWER(PartyName) LIKE '%stock%fraq%' OR LOWER(PartyName) LIKE '%stock%farq%')`, SQL_CONFIG, round2, round3 };

if (require.main === module) {
  const PRINT_ARG = process.argv.indexOf('--print');
  if (PRINT_ARG > 0) {
    const no = process.argv[PRINT_ARG + 1];
    countCol.doc('_bill-' + no).get().then(async d => {
      if (!d.exists) { console.log('Is bill ki history nahi mili. Pehle: node add-bill-history.js ' + no); return; }
      const err = await printText(receiptText(d.data()));
      console.log(err ? 'Print nahi hua: ' + err.message : 'Print ke liye bhej diya.');
    }).then(() => process.exit(0)).catch(e => { console.error(e.message); process.exit(1); });
  } else if (process.argv.includes('--band-old')) {
    bandOld(process.argv.includes('--yes')).then(() => process.exit(0)).catch(e => { console.error('Nahi hua:', e.message); process.exit(1); });
  } else if (AUTO) {
    autoLoop();
  } else {
    console.log('post-farq v9');
    manual().then(() => process.exit(0)).catch(e => { console.error('Nahi hua:', e.message); process.exit(1); });
  }
}
// th-drv v1.5 (2026-12-05): thermal ki aam likhai moti (Bold) — is service ko sirf dobara shuru karne ke liye chhua.
// th-drv v1.6 (2026-12-06): thermal par zero saada gol (8 jaisa na lage) — is service ko sirf dobara shuru karne ke liye chhua.
