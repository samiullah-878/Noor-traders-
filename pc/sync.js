// ============================================================
//  Noor Traders - POS se Blue Khata sync  (version 9)
//  v9 (2026-12-29): 🧾 malik ('Baqi bill 16' ki photo): 'jo bill post hai wo un-post dikha raha hai'. App se bill UPDATE + foran POST par yeh script (--foran) POS pehle
//     parh chuki hoti thi (khula), beech mein post ho kar khate par nishan 2 lagta, phir yeh wapas 1 likh deti — aur POS mein kuch na badle to dobara kabhi nahi dekhti.
//     Ab parhna + likhna EK transaction, aur hamare POS parhne ke BAAD laga post / unpost ka nishan (posStatusAt) wahi rehta hai. Bache hue purane: transfer-sync billMilaan. AI nahi.
//  v8 (2026-12-26): 🖨 bill EDIT par khate ki entry poori dobara likhi jati thi = 'parchi chhap chuki' ka nishan (posPrintedAt) mit jata tha aur pos-khata-sync chhoti
//     PURCHASE - CASH / UDHAR parchi phir nikal deta tha (malik: 'edit ke baad wo print bhi na nikle'). Ab nishan bachta hai. AI nahi.
//  v7 (2026-12-23): 📅 bill ki tareekh POS ki ghari se (dateStr UTC wale khane) — shaam 7 baje ke baad bana / badla bill khate mein AGLE din ka lagta tha
//     (mssql POS ka waqt UTC samajh kar deta hai, PC +5 par din nikalta tha). Sirf aage ke naye / badle bill; purani entries nahi chheri. last-sync wahi.
//  v6 (2026-12-23): ⚡ FORAN — app se bill bante / edit hote hi sync-bills.js isay `node sync.js --foran` se chalati hai (khata seconds mein, pehle 5 min tak ruk-ta:
//     bill 00003088 app se 2:15 par edit, khata 2:17). Bat wala har 5 min ka chakkar WAHI. Do nakal ek saath na chalein = chhota tala (port 47850): doosri pehli ke
//     khatam hone tak rukti hai, phir taza last-sync se. SQL mein kuch nahi likhta. AI nahi.
//  v5 (2026-12-14): ↪ EK DAFA — malik: "wo purchase wala bill apps ma la doo · only wohi aik bill". Bill 00003062 (Sheikh naiem karachi) sync.js ne
//     duplicate khate (pos-party-<PartyID>) mein daala tha. Sirf ISI bill ki entry (pos-<PurchaseID>) asal khate mein jati hai — asal khata = posLinks
//     'party:<id>' jis ka posPartyId wahi POS party ho (sirf EK mile, pos-party- nahi, delete nahi). SQL sirf parhta hai. updatedBy 'pos-sync-fix'
//     (v4 raasta aage sirf raqam / tareekh / haal badlega — khata wapas nahi). Baqi bill / aage ke bill pehle jaise. Nateeja sync-log + fix-move-done.json. AI nahi.
//  v4 (2026-12-06): ✏️ POS mein EDIT hua bill — khate ki entry app mein chhui ho (tasveer / reminder / Edit) tab bhi raqam / tareekh / post ka haal POS jaisa
//     (pehle 'aap ki edit ki hui' keh kar hamesha chhor deta: bill 00002964 POS 24,050, khata 14,430). Sirf AAJ ke baad edit hue bill (malik: purani entries mat chhero). AI nahi.
//  v3 (2026-10-26): ⛔ POS mein CANCEL hua purchase bill = khate ki entry bhi 🗑 (deleted, posStatus 3, note "⛔ POS mein CANCEL").
//     Pehle cancel bill bas chhor diya jata tha — purani entry khate mein pari rehti (malik: bill 00002710 Rs 298,500 cancel ke baad bhi dena dikha).
//     Har chakkar pichhle 60 din ke cancel bills bhi dekhta hai (cancel-done.json yaad — Firestore ki faltu reads nahi). AI nahi.
//
//  POS ki purchase ab SEEDHA blueKhata mein jati hai:
//    - har supplier ka asal party record banta hai
//    - sabqa baqaya ek entry ki soorat mein aata hai
//    - nayi purchase 'borrow' (hum ne dena hai) ban kar jurti hai
//    - wasooli aap app mein karte hain -> balance khud ghatta hai
//
//  SQL mein kuch LIKHTA nahi - sirf padhta hai.
// ============================================================

const sql = require('mssql');
const { initializeApp, cert } = require('firebase-admin/app');
const { getFirestore } = require('firebase-admin/firestore');
const fs = require('fs');
const net = require('net');

// ---------- SETTINGS ----------

const SQL_CONFIG = require('./sql-config.js');   // v2026-09-25: setting local-config.json se (PC Doctor) — password yahan NAHI

const BUSINESS_ID = 'noor-traders';

// Is tareekh se nayi purchase alag alag entry ban kar aayegi.
// Is se purana sab kuch ek "Sabqa baqaya" entry mein aa jayega.
const START_DATE = '2026-09-15';

// Jin DocStatusID ko chhorna hai (cancelled/draft)
const SKIP_STATUS = [3];
const CANCEL_DAYS = 60;                      // v3: itne din purane cancel bills har chakkar check
const CANCEL_FILE = './cancel-done.json';    // v3: jo cancel pehle hi khate se hat chuke

// ---------- neeche kuch badalne ki zaroorat nahi ----------

const STATE_FILE = './last-sync.json';
const FIX_BILLS = ['00003062'];               // v5: sirf yeh bill (malik ka hukum)
const FIX_FILE = './fix-move-done.json';
const WRITER = 'pos-sync';

const readLastSync = () => {
  try { return new Date(JSON.parse(fs.readFileSync(STATE_FILE, 'utf8')).lastSync); }
  catch { return new Date(START_DATE); }
};
const saveLastSync = d => fs.writeFileSync(STATE_FILE, JSON.stringify({ lastSync: d.toISOString() }));

const paisa = n => Math.round((Number(n) || 0) * 100);
// v7: POS ki tareekh = POS ki ghari wali tareekh. mssql (useUTC, default) POS ka waqt UTC samajh kar deta hai — PC ki ghari (+5) se din
//     nikala to shaam 7 baje ke baad bana bill AGLE din ka ban jata tha. Is liye UTC wale khane (= POS ka asal din). last-sync ka hisaab wahi (nahi chhera).
const POS_UTC = !(SQL_CONFIG.options && SQL_CONFIG.options.useUTC === false);
const dateStr = d => {
  const x = new Date(d), p = n => String(n).padStart(2, '0');
  return POS_UTC ? `${x.getUTCFullYear()}-${p(x.getUTCMonth() + 1)}-${p(x.getUTCDate())}` : `${x.getFullYear()}-${p(x.getMonth() + 1)}-${p(x.getDate())}`;
};
const now = () => new Date().toISOString();

// Sabqa baqaya: START_DATE se pehle ka poora ledger balance
const Q_OPENING = `
SELECT p.PartyID, p.PartyName, p.Phone1,
       SUM(ISNULL(vd.Credit,0) - ISNULL(vd.Debit,0)) AS Bal
FROM dbo.Party p
JOIN dbo.VoucherDetail vd ON vd.AccountID = p.AccountID
JOIN dbo.Voucher v       ON v.VoucherID  = vd.VoucherID
WHERE v.VoucherDate < @startDate
GROUP BY p.PartyID, p.PartyName, p.Phone1
HAVING SUM(ISNULL(vd.Credit,0) - ISNULL(vd.Debit,0)) <> 0
`;

// Nayi / badli hui purchases
const Q_PURCHASE = `
SELECT p.PurchaseID, p.PurchaseNo, p.PurchaseDate, p.PartyID,
       pt.PartyName, pt.Phone1, p.DocStatusID,
       ISNULL(p.UpdatedOn, p.CreatedOn) AS ChangedOn,
       SUM(d.Qty * d.Rate) + ISNULL(p.TaxAmount,0) - ISNULL(p.DiscountAmt,0) AS NetAmount
FROM dbo.Purchase p
JOIN dbo.Party pt         ON pt.PartyID   = p.PartyID
JOIN dbo.PurchaseDetail d ON d.PurchaseID = p.PurchaseID
WHERE ISNULL(p.UpdatedOn, p.CreatedOn) > @since
  AND p.PurchaseDate >= @startDate
GROUP BY p.PurchaseID, p.PurchaseNo, p.PurchaseDate, p.PartyID,
         pt.PartyName, pt.Phone1, p.DocStatusID,
         p.UpdatedOn, p.CreatedOn, p.TaxAmount, p.DiscountAmt
ORDER BY ChangedOn
`;

// v3: pichhle CANCEL_DAYS din ke cancel (DocStatusID 3) purchase bills
const Q_CANCELLED = `
SELECT p.PurchaseID, p.PurchaseNo, p.PartyID, ISNULL(p.UpdatedOn, p.CreatedOn) AS ChangedOn
FROM dbo.Purchase p
WHERE p.DocStatusID = 3 AND p.PurchaseDate >= @fromDate
`;
const readCancelDone = () => { try { return JSON.parse(fs.readFileSync(CANCEL_FILE, 'utf8')) || {}; } catch { return {}; } };
const saveCancelDone = o => { try { fs.writeFileSync(CANCEL_FILE, JSON.stringify(o)); } catch {} };

// v3: ⛔ cancel bill ki khata entry 🗑 — bina pooche, kyunke POS hi asal hai. 🗑 Hataye huye list se wapas aa sakti hai.
async function cancelEntries(col, cancelled) {
  const done = readCancelDone(); let n = 0, linked = 0;
  for (const r of cancelled) {
    const id = 'pos-' + r.PurchaseID;
    if (done[id]) continue;
    const snap = await col.doc(id).get();
    if (!snap.exists) { done[id] = 1; continue; }
    const e = snap.data() || {};
    if (e.deleted === true) { done[id] = 1; continue; }
    const note = String(e.note || '').includes('⛔') ? String(e.note || '') : (String(e.note || '') + ' — ⛔ POS mein CANCEL').trim();
    await col.doc(id).set({ ...e, deleted: true, posStatus: 3, note, cancelledAt: now(), updatedBy: WRITER, updatedAt: now(), rev: (e.rev || 1) + 1 });
    done[id] = 1; n++;
    console.log('⛔ Cancel bill ' + r.PurchaseNo + ' -> khata entry hatai (' + (e.amount / 100).toLocaleString('en-PK') + ')');
    // is bill se judi cash payment (purchaseCash posBillIds) ho to sirf nishan — malik khud dekhe
    try {
      const q = await col.where('posBillIds', 'array-contains', id).get();
      for (const d of q.docs) { const c = d.data() || {}; if (c.deleted || c.posCancelWarn) continue; await d.ref.set({ ...c, posCancelWarn: 'Bill ' + r.PurchaseNo + ' POS mein CANCEL — payment check karein', updatedAt: now() }); linked++; }
    } catch (err) { console.log('  (judi payment check nahi hui: ' + err.message + ')'); }
  }
  saveCancelDone(done);
  if (n || linked) console.log('Cancel bills khate se hataye :', n, linked ? '(judi payment par nishan: ' + linked + ')' : '');
}

// v5: ↪ duplicate khate (pos-party-N) wala EK bill asal (posLinks se jure) khate mein — sirf FIX_BILLS
const readFixDone = () => { try { return JSON.parse(fs.readFileSync(FIX_FILE, 'utf8')) || {}; } catch { return {}; } };
async function fixMove(db, col, fixRows, done) {
  const links = db.collection('businesses').doc(BUSINESS_ID).collection('posLinks');
  for (const no of Object.keys(fixRows)) {
    const rows = fixRows[no] || [], say = t => { console.log('↪ Bill ' + no + ': ' + t); done[no] = t; };
    if (rows.length !== 1) { say('POS mein ' + rows.length + ' chalu bill mile — kuch nahi badla'); continue; }
    const r = rows[0], dup = 'pos-party-' + r.PartyID, ref = col.doc('pos-' + r.PurchaseID);
    const snap = await ref.get();
    if (!snap.exists) { console.log('↪ Bill ' + no + ': khate mein entry abhi nahi — agle chakkar'); continue; }
    const e = snap.data() || {};
    if (e.deleted) { say('entry hatai hui hai — kuch nahi badla'); continue; }
    if (e.partyId !== dup) { say('pehle se khata ' + e.partyId + ' mein — kuch nahi badla'); continue; }
    const ids = new Set();
    for (const v of [Number(r.PartyID), String(r.PartyID)]) {
      const q = await links.where('posPartyId', '==', v).get();
      q.forEach(d => { const id = String(d.id); if (id.startsWith('party:') && !/^party:pos-party-/.test(id)) ids.add(id.slice(6)); });
    }
    const own = [];
    for (const id of ids) { const p = await col.doc(id).get(); if (p.exists && p.data().type === 'party' && !p.data().deleted) own.push({ id, name: p.data().name }); }
    if (own.length !== 1) { say('asal khata ' + own.length + ' mile (' + own.map(o => o.name).join(', ') + ') — kuch nahi badla'); continue; }
    await ref.update({ partyId: own[0].id, posMovedFrom: dup, posMovedAt: Date.now(), updatedBy: 'pos-sync-fix', updatedAt: Date.now(), rev: (Number(e.rev) || 1) + 1 });
    say('Rs ' + ((Number(e.amount) || 0) / 100).toLocaleString('en-PK') + ' — ' + dup + ' se asal khate "' + own[0].name + '" (' + own[0].id + ') mein ✅');
  }
  try { fs.writeFileSync(FIX_FILE, JSON.stringify(done)); } catch {}
}

async function main() {
  const since = readLastSync();
  const firstRun = !fs.existsSync(STATE_FILE);
  console.log('Pichhla sync:', since.toISOString());

  initializeApp({ credential: cert(require('./firebase-key.json')) });
  const db = getFirestore();
  const col = db.collection('businesses').doc(BUSINESS_ID).collection('blueKhata');

  const pool = await sql.connect(SQL_CONFIG);

  const readAt = Date.now();   // v9: POS parhne SE PEHLE ka waqt
  const purchases = (await pool.request()
    .input('since', sql.DateTime, since)
    .input('startDate', sql.Date, new Date(START_DATE))
    .query(Q_PURCHASE)).recordset;

  console.log('SQL se aayi purchases:', purchases.length);

  // pehli dafa: sabqa baqaya bhi le aayein
  let openings = [];
  if (firstRun) {
    openings = (await pool.request()
      .input('startDate', sql.Date, new Date(START_DATE))
      .query(Q_OPENING)).recordset;
    console.log('Sabqa baqaya wale suppliers:', openings.length);
  }

  // v3: cancel bills (pichhle CANCEL_DAYS din)
  let cancelled = [];
  try { cancelled = (await pool.request().input('fromDate', sql.Date, new Date(Date.now() - CANCEL_DAYS * 864e5)).query(Q_CANCELLED)).recordset; }
  catch (e) { console.log('Cancel bills nahi parhe: ' + e.message); }

  // v5: ↪ ek dafa wale bill (sirf parhna)
  const fixDone = readFixDone(), fixRows = {};
  for (const no of FIX_BILLS) {
    if (fixDone[no]) continue;
    try {
      fixRows[no] = (await pool.request().input('n', sql.VarChar(30), no).query(
        "SELECT PurchaseID, PurchaseNo, PartyID, DocStatusID FROM dbo.Purchase WHERE RIGHT('00000000' + LTRIM(RTRIM(PurchaseNo)), 8) = RIGHT('00000000' + @n, 8)")).recordset
        .filter(r => Number(r.DocStatusID) !== 3);
    } catch (e) { console.log('↪ Bill ' + no + ' parha nahi: ' + e.message); }
  }

  await pool.close();

  const parties = new Map();
  for (const r of purchases) parties.set(r.PartyID, { name: r.PartyName, phone: r.Phone1 });
  for (const r of openings)  if (!parties.has(r.PartyID)) parties.set(r.PartyID, { name: r.PartyName, phone: r.Phone1 });

  let madeParty = 0, madeOpening = 0, wrote = 0, skipped = 0, untouched = 0, fixed = 0;

  // ---- 1. party records (sirf ek dafa bantay hain) ----
  for (const [pid, info] of parties) {
    const id = 'pos-party-' + pid;
    const ref = col.doc(id);
    if ((await ref.get()).exists) continue;
    await ref.set({
      id, type: 'party',
      name: info.name || ('Supplier ' + pid),
      phone: info.phone || '',
      category: 'Supplier',
      opening: 0,
      by: WRITER, createdAt: now(), updatedBy: WRITER, updatedAt: now(), rev: 1
    });
    madeParty++;
  }

  // ---- 2. sabqa baqaya (ek entry, sirf pehli dafa) ----
  for (const r of openings) {
    const amt = paisa(r.Bal);
    if (amt <= 0) continue;                 // sirf jo hum ne dena hai
    const id = 'pos-opening-' + r.PartyID;
    const ref = col.doc(id);
    if ((await ref.get()).exists) continue;
    await ref.set({
      id, type: 'entry', kind: 'borrow',
      partyId: 'pos-party-' + r.PartyID,
      amount: amt,
      date: START_DATE,
      note: 'Sabqa baqaya (POS)',
      by: WRITER, createdAt: now(), updatedBy: WRITER, updatedAt: now(), rev: 1
    });
    madeOpening++;
  }

  // ---- 3. purchases ----
  let newest = since;
  for (const r of purchases) {
    const changed = new Date(r.ChangedOn);
    if (changed > newest) newest = changed;

    if (SKIP_STATUS.includes(r.DocStatusID)) { skipped++; continue; }

    const id = 'pos-' + r.PurchaseID;
    const ref = col.doc(id);
    // v9: parhna + likhna EK transaction. Post ka nishan (posStatusAt: app ka post / unpost, transfer-sync) hamare POS parhne ke BAAD ka ho to wohi rahe —
    //     pehle update + foran post par yeh script purana 'khula' (1) post (2) ke UPAR likh deti thi, aur bill hamesha 'baqi' nazar aata tha.
    const res = await db.runTransaction(async tx => {
      const snap = await tx.get(ref), c = snap.exists ? (snap.data() || {}) : null;
      const naya = !!c && Number(c.posStatusAt) > readAt && [1, 2].includes(Number(c.posStatus));
      const ps = naya ? Number(c.posStatus) : (Number(r.DocStatusID) || 1);

      // agar aap ne app mein khud edit kiya hai to usay chhera nahi jayega
      // v4: app mein chhui hui entry (tasveer / reminder / Edit) — POS mein bill EDIT hua to raqam / tareekh / post ka haal POS jaisa; baqi sab (tasveer, note, khata, jor) wahi
      if (c && c.updatedBy !== WRITER) {
        const amt = paisa(r.NetAmount), dt = dateStr(r.PurchaseDate);
        if (c.deleted || !(amt > 0) || (Number(c.amount) === amt && c.date === dt && (Number(c.posStatus) || 1) === ps)) return 'untouched';
        tx.update(ref, { amount: amt, date: dt, posStatus: ps, posFixAt: Date.now(), updatedAt: Date.now(), rev: (Number(c.rev) || 1) + 1 });
        return { fixed: Number(c.amount) || 0, amt };
      }

      const base = {
        id, type: 'entry', kind: 'borrow', purchase: true,
        partyId: 'pos-party-' + r.PartyID,
        amount: paisa(r.NetAmount),
        date: dateStr(r.PurchaseDate),
        note: 'POS Purchase ' + r.PurchaseNo,
        posStatus: ps,   /* v-posting */
        updatedBy: WRITER, updatedAt: now()
      };
      if (c) {
        const keep = {};
        for (const f of ['posPrintedAt', 'posPrintErr', 'posPrintTry', 'posStatusAt']) if (c[f] != null) keep[f] = c[f];   // v8: 🖨 parchi ka nishan bill edit par bhi wahi — warna chhoti parchi dobara nikalti thi · v9: posStatusAt bhi
        tx.set(ref, { ...base, ...keep, by: c.by || WRITER, createdAt: c.createdAt || now(), rev: (c.rev || 1) + 1 });
      } else tx.set(ref, { ...base, by: WRITER, createdAt: now(), rev: 1 });
      return 'wrote';
    });
    if (res === 'wrote') wrote++;
    else if (res === 'untouched') untouched++;
    else { fixed++; console.log('✏️ Bill ' + r.PurchaseNo + ' POS mein badla -> khata ' + (res.fixed / 100).toLocaleString('en-PK') + ' -> ' + (res.amt / 100).toLocaleString('en-PK')); }
  }

  saveLastSync(newest);
  try { await fixMove(db, col, fixRows, fixDone); } catch (e) { console.log('↪ Bill khate mein le jane mein masla: ' + e.message); }
  try { await cancelEntries(col, cancelled); } catch (e) { console.log('Cancel entries masla: ' + e.message); }

  console.log('Naye supplier accounts :', madeParty);
  console.log('Sabqa baqaya entries   :', madeOpening);
  console.log('Purchase entries likhi :', wrote);
  console.log('Chhori (cancelled)     :', skipped);
  console.log('Aap ki edit ki hui     :', untouched);
  console.log('POS edit se theek hui  :', fixed);
  console.log('Naya sync waqt         :', newest.toISOString());
}

// v6: ⚡ tala — ek waqt mein ek hi sync.js (process mare to Windows port khud chhor deta hai, tala kabhi phansa nahi rehta)
const FORAN = process.argv.includes('--foran');
const LOCK_PORT = 47850, LOCK_WAIT = 90000;
const takeLock = () => new Promise(done => {
  const t0 = Date.now();
  const go = () => {
    const s = net.createServer();
    s.once('error', e => {
      if (e.code !== 'EADDRINUSE') return done({ ok: true, close() {} });               // port hi na mile = purana tareeqa (bina tala)
      if (Date.now() - t0 < LOCK_WAIT) return setTimeout(go, 700);
      done({ ok: !FORAN, close() {} });                                                 // pehli atki hui: bat wala chakkar pehle jaisa chale, foran wala chhor de
    });
    s.listen(LOCK_PORT, '127.0.0.1', () => { s.unref(); done({ ok: true, close() { try { s.close(); } catch {} } }); });
  };
  go();
});

(async () => {
  const lock = await takeLock();
  if (!lock.ok) { console.log('⚡ foran: pehla chakkar abhi chal raha hai — chhora (5 min wala khud karega)'); process.exit(0); }
  try { await main(); }
  catch (e) { console.error('ERROR:', e.message); process.exit(1); }
  lock.close();
  if (FORAN) setTimeout(() => process.exit(0), 300);
})();
