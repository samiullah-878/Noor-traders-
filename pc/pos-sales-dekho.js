// =========================================================
//  v2.31 (2026-12-29, malik: 'jo items larka likhta hai un ke naam sale screen ke chip mein'): ✍️ naam-se.js v1.0 — bill ki jo item scan ke bajaye naam likh kar lagi, us ki ginti posStats/naamse. Yahan sirf feed. AI nahi.
//  (2026-12-29: tl-slip.js v1.3 — chhoti tally parchi; yeh file sirf dobara chalne ke liye chhui)
//  (2026-12-27: tl-slip.js v1.2 — tally parchi par carton + piece; yeh file sirf dobara chalne ke liye chhui)
//  (2026-12-27: tl-slip.js v1.1 — tally parchi Urdu ke liye itemId + feed aate hi foran; yeh file sirf dobara chalne ke liye chhui)
//  v2.29 (2026-12-22, malik: 'minus wala bill bhi mujhe WhatsApp par bhej diya jaye'): ↩ rt-wa.js v1.0 — har Sale Return + minus line wala sale bill = malik ko tasveer
//  v2.28 (2026-12-22, malik: 'wholesale ke bill ke lafz kam karo, picture bhejta jao, picture par sab kuch, narration na ho'): 🖼 ws-wa.js v1.1 — wholesale bill malik ko
//    SIRF TASVEER (bina likhai). Yahan sirf chhua (module badla — doctor main file par hi dobara chalata hai). AI nahi.
//  v2.27 (2026-12-20, malik: 'har wholesale bill par sab PC par QR print — scan = wholesale rate list, larka staple kare'): 📋 ws-qr.js — chhape 'whole sale' bill par
//    wsQr/<SaleID> {h 'at PC:' host} -> us PC ka NT-PRINT (server par pos-khata-sync) QR parchi chhapta hai. Yahan sirf feed (sirf hawala, bill ka raasta nahi rukta). AI nahi.
//  v2.26 (2026-12-19, malik: app ki screenshot + PC ki Sale report ki photo 'Total Sale 2,309,077.75' — 'yahan par PC wali sale aani chahiye' · 'us ko minus karna chahiye'):
//    🖥 PC REPORT KA TOTAL SALE — pr-total.js (formula malik ki report wali raqam se MILA kar chuna, pr-formula.json; pichhle 10 din). Mila = sum.pr / prk / prF / prC / prR
//    + auto sale (fl) = wohi raqam (wapsi minus, stock fraq shamil — jo formula mile). Na mila = sum.prn (chhoti line) aur sab pehle jaisa. Sirf SELECT. AI nahi.
//  v2.25 (2026-12-01 raat): zinda v1.2 — network badla = 15 s mein jaanch, liveReq / scan / ocr jaisa koi sunne wala hissa net se toote = khud dobara (POS mein kuch nahi likhti). AI nahi.
//  v2.24 (2026-12-01 2:35 pm, malik: Bills screen net aane ke baad bhi atki — 2:10 se har likhai DEADLINE_EXCEEDED, PC ka network badla tha 192.168.1.72 -> 10.93…):
//    zinda.js v1.1 fsExit — likhai (bigPut / fastPut) ya Firebase jaanch 3 min lagatar atki + internet chal raha = script khud dobara (naya rabta). Yeh script POS mein
//    kuch nahi likhti, is liye dobara chalana mehfooz. 💓 zinda ki lines ab isi log mein.
//  v2.23 (2026-12-01, malik: 'OCR ko check kro — kiyu nai kaam kr rha'): ⚡ NAYE / BADLE bill ki items FORAN (sirf unhi bills ka chhota sawal, apni line) —
//    pehle items peeche ki lane mein sum / Daily Sale ke baad (30-60 s, kabhi timeout) aati thin, bill-clip video us se pehle bana leti thi = aadhi videos 'OCR nahi'.
//  v2.22 (2026-11-29, malik: 'larkon ka number lagayein to har bill jo un ke naam ka bane — total raqam + bill number chala jaye, total saath saath'): 👦 sm-wa.js
//        ko feed (SEL mein Sale.SupplyManID) — post hua bill = larke ke WhatsApp par bill number + raqam + aaj ka chalta total. Bill ka raasta nahi badla.
//  v2.21 (2026-11-29, malik: 'Auto sale 2878971 ani chahie' — POS report ka POORA): 29 Nov se auto sale = sum.g (cash + udhaar bill poore, Sale Return minus NAHI);
//    purane din pehle jaise (FULL_FROM). sum.fl 1 + sum.ca (purana cash wala hisaab, paisa). Malik ko bataya: udhaar ka baqi + wapsi galle mein nahi hote.
//  v2.20.1 (2026-11-27 1:10 pm): sirf chhua — post-pc.js v1.1 (POS posting = 'Cash Received By:' line) naya chale (doctor main file par hi dobara shuru karta hai).
//  v2.20 (2026-11-27, malik: 'es system ka ilawa koi aur system voucher posting mein involved ho to mujhe WhatsApp par text — time, naam' · 'chip PC script mein'):
//    🧾 post-pc.js (apni line, har 1 s) — yahan sirf feed(day, cache ki qataren) + pcName / onTime. Doosre PC se posted bill = malik ko WhatsApp. POS mein kuch nahi likhta. AI nahi.
//  v2.19 (2026-11-27, malik: 'Sab cameras ke layout mein jab bill ban raha ho tab naam sahi nahi aa raha' + 'PC se poori list'): 🔤 OCR NAAM = POS ka
//    ASAL naam — dekhe ja rahe counter ka posLive/<naam>__ocr suno, har qatar oc-naam.js se dbo.Items (POORI list, stock 0 bhi; 30 min yaad, sirf SELECT) se milao
//    -> posLive/<naam>.oc {qatar ki chaabi: [asal naam, %] | 0}. App live.js ocKey wahi chaabi. Na mile = 0 (app '?' / 'POS ke upar koi aur khirki'). AI nahi.
//  v2.18 (2026-11-26, malik: 'wholesale ke all bills mujhe mere number par WhatsApp mein — jaise hi bill bane, tadad · rate · total'): 📦 ws-wa.js
//    (apni line, har 1 s) — yahan sirf feed(day, cache ki qataren) + billOf (bills ka mapper ab function). Bill ka raasta kabhi nahi rukta. AI nahi.
//  v2.17 (2026-11-24, malik: 'live items ke names aayein — pehle bill bane items ke names'): 🧾 LIVE SCAN NAAM — counter NT-PRINT v1.36 Live dekhte waqt har
//    scan ka barcode posLive/<naam>__scan mein bhejta hai; yahan (sirf jab wohi counter dekha ja raha ho) har naye barcode ka item naam POS se (Items.ItemCode ·
//    ItemSubCode.SBBarCode + tadad · baqi barcode khane) → posLive/<naam>.sn = JSON {barcode: [naam, tadad]}. Har barcode ek dafa (yaad), na mile 5 min baad dobara.
//    Sirf SELECT, POS mein kuch nahi. AI nahi.
//  v2.16 (2026-11-23, malik: 'Bills screen aur tez — jitna kar sakte ho'): ⚡ jaanch har 0.15 s (pehle 0.5) · naya / badla bill PEHLE chhote doc posSales/<din>-f {d, at, b:[badle bill, aakhri 5 s]}
//    mein (chhota = internet se jaldi), poori list (posSales/<din>) us ke saath apni line mein (ek waqt ek, aakhri wali — jaanch ko nahi rokti). App dono ko mila kar dikhati hai.
//  v2.15 (2026-11-23): 🎛 Live 'Sab cameras' (liveReq pc '@sab') = us video ke sab counter (mo.k 'c') ka banta bill + POS screen ka hukum (6 counter tak); '@godam' / '@sab' khud counter nahi.
//  v2.12 (2026-11-22): ➕ / ➖ ITEMS SE HISAAB — posSales/<din>-it (har item ka plus / minus / wapsi ka jor; cancel + stock fraq bahar; SIRF dikhana) + blueAccess/saleItReq (purana din).
//  pos-sales-dekho.js  v2.14 (2026-11-17: counter ka naam = PC ka apna naam (pc-names v1.1 — Mithu / Abdurehman / Bilal jaise naam nahi; 🔗 app ke jore hue naam)) · v2.13 (2026-11-16: counter ka naam NT-PRINT ki setting se — pc-names.js) · v2.12 (2026-11-14: cancel bills ki RAQAM bhi — sum.cxRs; malik: 'POS report 21 lakh, app 11 lakh — farq kyun' · sirf dikhane ke liye, sale ka hisaab wahi)
//  v2.11 (2026-11-13: ↩ MINUS ITEMS — malik: "minus wali items ka hisaab dikhao, kahan kaun se bill mein" — sum.rtd mein har wapsi ki items (it) + sum.mn = sale bill ke andar minus tadad wali lines; SIRF dikhana, auto sale ka hisaab WAHI) · v2.10 (2026-11-11: 🖥 POS REPORT ka kul — sum.g (kul bikri) / gc (cash bills) / gu (udhaar bills) / un (udhaar jo cash nahi mila); sirf dikhane ke liye, Daily ki auto sale WAHI) · v2.9 (2026-11-10: 🖥 posLive/_want — dekhe ja rahe counter ko batao, NT-PRINT POS screen ki tasveer bheje) · v2.8 (2026-11-10: 🔴 live patti — BANTA bill ab aakhri chhape bill ke baad ke khule bills se (tareekh ki shart nahi, login → counter naqsha, andaza + 🩺 dg), har 0.6 s)
//  v2.7 (2026-11-10: 🎥 AAKHRI item ka waqt `lt` (bill-clip video pehli se aakhri item tak — malik: "6 items ke baad video phir se shuru") + 🔴 live patti par BANTA HUA bill (counter ke POS login CreatedBy se — "at PC:" print par aata hai) · v2.6 (2026-11-09: 🔴🧾 LIVE BILL — Live camera dekhte waqt us counter ka bante hue bill ki lines har 1 s posLive/<counter> mein (sirf parhna) · v2.5 (2026-11-09: 🎥 bill ki PEHLI ITEM ka waqt `ft` — POS har scan par SaleDetail likhta hai (save se pehle), PC har 1 s naye SaleID ki pehli line dekh kar waqt yaad (pos-first-seen.json); bill-clip clip pehli item se shuru karta hai (malik: "pehli item ka time likh le to kaisa rahe")) · v2.4 (2026-11-08: 🎥 bill ka `ct` = BANANE / PRINT ka waqt (SystemNotes "Created & Printed By:… On:… at PC:") — Bill tally ki clip post ke waqt se nahi, bill banane ke waqt se (malik: "Abdurehman ne jis time bill bana kar print kiya, PC us time se peeche jaye, posting se nahi")) · v2.3 (2026-11-06: 🔎 JAANCH malik: "jo wapsi bill ke andar minus ho chuki wo dobara nahi" — har wapsi ke saath juda SaleID, us bill ka TotalSale aur
//                     SaleDetail ka jor (Qty×Rate) → sum.rtd (app milane ke liye) + note mein "bill se juri N · alag N"; MINUS abhi pehle jaisa (qaida data dekh kar)) · v2.2 (2026-11-04: ↩ malik: "Daily Sale mein sale return add hai ke nahi" → POS ki SALE RETURN (dbo.SaleReturn, us din ki) ab auto sale se MINUS —
//                     cancel (DocStatusID 3) / stock fraq bahar; udhaar party ki wapsi (IsCreditRturn, wholesale nahi) = cash wapas nahi diya = minus NAHI (note mein ginti);
//                     wholesale ki wapsi poori minus (wholesale bill bhi poora gina jata hai). Note: "↩ wapsi N bill Rs X minus". Parh na sake = pehle jaisa (minus nahi)) · v2.1 (2026-10-31: ⚡ har ½ sec · sirf naye/badle bill parho (cache + COUNT/SUM se milao, na mile = poori list) · sum / Daily Sale / items alag peeche ki lane · doc.pm raftar) · v2.0 (2026-10-28: 📌 har posted bill par post ka waqt `pt` — PC ne pehli dafa posted dekha (pos-posted-seen.json), shuru se pehle wale = UpdatedOn) · v1.9 (2026-10-28: ⚡ malik — "posting POS mein jaldi, app mein late": har 1 sec; bills ka haal (posted / un-posted) PEHLE likho, items + Daily Sale
//                     baad mein; items aam chakkar mein sirf aakhri 40 bills ke (har 5 min sab)) · v1.8 (2026-10-16: malik — "haath se likhi jaye, auto sale band / on ka option": blueAccess/saleConfig.posAuto
//                     (default BAND) — band = possale-<aaj> hata do, kuch na likho (pichhle din wese hi); posSales/<din>.sum hamesha (app: sirf
//                     malik ko "POS ke hisaab se" milane ke liye, ginti mein nahi)) · v1.7 (2026-10-13 sham: malik (POS Sale Register Summary ki photo) — "wholesale ka bill sale mein, SYSTEM ki sale":
//                     'whole sale' party ka bill POORA (TotalSale) Sale mein, POS ke Total Sale jaisa; baqi udhaar bill pehle jaisa (cash)) · v1.6 (2026-10-13: 📦 WHOLESALE / udhaar bill ka usi waqt mila cash (CRV, DocumentNo = SaleID) bhi Sale mein; note mein
//                     wholesale bill / cash / udhaar alag) · v1.5 (2026-10-12: 🖥 POS KI SALE (AUTO) -> Daily Sale ka Sale khana, blueKhata 'possale-<din>'; "stock fraq" account ke bill nahi) · v1.4 (2026-10-06: 🔔 POS mein item judte hi (scan ya code) us PC ko beep — posBeep/<PC host>, har 0.4 sec) · v1.3 (2026-10-06: ⚡ har 2 sec + app ka bill bante / edit hote hi foran) · v1.2 (2026-10-06: ps = DocStatusID (1 un-posted / 2 posted), pc + by (SystemNotes se), items posSaleLines/<SaleID>, _sync har 30 sec) · v1.1 (2026-10-03: har 10 sec, pehle chhota sawal) · v1  (2026-10-03) — POS par bane AAJ ke SALE BILLS app mein (sirf SELECT, POS mein kuch nahi badalta)
//  Har 1 minute dbo.Sale (aaj) parhta hai -> Firestore posSales/<YYYY-MM-DD> (ek doc, sirf badle to likhta hai).
//  App: scanner screen ke baayein "Aaj ke bills" mein chips — ✓ cash/poora · ✗ udhaar · ⊘ cancel (DocStatusID 3).
//  App se bani sale (Description = "BK-APP <id>") ko app:<id> nishan — app wali chip se jod deta hai (do dafa na dikhe).
//  Chalana: node pos-sales-dekho.js (pos-sales-auto.bat loop mein). Log: pos-sales-log.txt · Lock 47824.
// =========================================================
const fs = require('fs');
const net = require('net');
const path = require('path');
const sql = require('mssql');
const { initializeApp, cert, getApps } = require('firebase-admin/app');
const { getFirestore } = require('firebase-admin/firestore');

const BUSINESS_ID = 'noor-traders';
const EVERY = 150;   // v2.16: 0.15 s (malik: 'aur tez') · pehle 500:                // v2.1 (2026-10-31): ½ sec (malik: "ek second mein bill pohnche") · v1.9 (2026-10-27): 1 sec (malik: "posting POS mein jaldi, app mein late") · v1.3: 2 sec (sirf ginti; Firestore par likhna sirf badlaav par) · v1.1: 10 sec — pehle sirf ginti/aakhri bill dekhta hai, badle to poori list
const FULL_EVERY = 5 * 60 * 1000;    // phir bhi har 5 min poori list (koi badlaav na chhoote)
let lastKey = '', lastFull = 0, lastLinesFull = 0;
const LOCK_PORT = 47824;
const cfgLocal = () => { try { return JSON.parse(fs.readFileSync(path.join(__dirname, 'local-config.json'), 'utf8')) || {}; } catch { return {}; } };
const DIR = __dirname;
// HEARTBEAT (doctor v2.3+): har 30 sec
const ZINDA = (() => { try { return require('./zinda.js')(__filename, { sql: true, fsExit: true, snapExit: true, log: (...a) => log(...a) }); } catch (e) { const f = require('path').join(__dirname, require('path').basename(__filename, '.js') + '.alive'), w = () => { try { require('fs').writeFileSync(f, String(Date.now())); } catch {} }; w(); setInterval(w, 30000).unref(); return { beat: w, guard: fn => fn }; } })();   // 2026-10-11: 💓 sachi dhadkan (zinda.js) — purani 30-sec khud-likhne wali hatayi
const log = (...a) => { const line = `[${new Date().toLocaleTimeString()}] ` + a.join(' '); console.log(line); try { fs.appendFileSync(path.join(DIR, 'pos-sales-log.txt'), line + '\r\n'); } catch {} };
const SQL_CONFIG = require('./sql-config.js');
SQL_CONFIG.options = { ...(SQL_CONFIG.options || {}), useUTC: false };
if (!getApps().length) initializeApp({ credential: cert(require(path.join(DIR, 'firebase-key.json'))) });
const db = getFirestore();
const col = db.collection('businesses').doc(BUSINESS_ID).collection('posSales');
const linesCol = db.collection('businesses').doc(BUSINESS_ID).collection('posSaleLines');   // v1.2: har bill ke items (edit / un-posted print)
// v1.2: PC ka naam (SystemNotes "at PC:DESKTOP-xxx") -> dukaan ka naam. local-config.json "pcNames": {"DESKTOP-xxx": "Naam"} se badlein.
const PC_DEFAULT = {};   // 2026-11-17 (pc-names v1.1): naam = PC ka apna (NT-PRINT se) — insaanon wale naam hata (malik: 'Abdurehman ki bajaye PC ka naam')
const PN = require('./pc-names.js'); PN.start(db.collection('businesses').doc(BUSINESS_ID)); const pcNames = () => PN.names(DIR);   // v2.13: naam NT-PRINT se (pc-names.js)
let OCN = null; try { OCN = require('./oc-naam.js'); } catch (e) { console.log('oc-naam.js nahi mila: ' + e.message); }   // v2.19: 🔤 OCR naam = POS ka asal naam
let WSWA = null; try { WSWA = require('./ws-wa.js'); } catch (e) { console.log('ws-wa.js nahi mila: ' + e.message); }
let RTWA = null; try { RTWA = require('./rt-wa.js'); } catch (e) { console.log('rt-wa.js nahi mila: ' + e.message); }   // v2.29: ↩ har minus (wapsi) bill malik ke WhatsApp par
let WSQR = null; try { WSQR = require('./ws-qr.js'); } catch (e) { console.log('ws-qr.js nahi mila: ' + e.message); }   // v2.27
let TLS = null; try { TLS = require('./tl-slip.js'); } catch (e) { console.log('tl-slip.js nahi mila: ' + e.message); }   // v2.30: 🧾 bill tally parchi
let NSE = null; try { NSE = require('./naam-se.js'); } catch (e) { console.log('naam-se.js nahi mila: ' + e.message); }   // v2.31: ✍️ naam likh kar lagi items
let SMWA = null; try { SMWA = require('./sm-wa.js'); } catch (e) { console.log('sm-wa.js nahi mila: ' + e.message); }
let POSTPC = null; try { POSTPC = require('./post-pc.js'); } catch (e) { console.log('post-pc.js nahi mila: ' + e.message); }   // v2.20: 🧾 doosre PC ki posting → malik ka WhatsApp   // v2.18: 📦 wholesale bill → malik ka WhatsApp
const lineHash = new Map();
let pool = null;
async function getPool() { if (pool && pool.connected) return pool; pool = await new sql.ConnectionPool(SQL_CONFIG).connect(); return pool; }
const r2 = v => Math.round((Number(v) || 0) * 100) / 100;
const dayOf = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
let lastHash = '';
// v2.0 (2026-10-28): 📌 POST KA WAQT (malik: "post hua bill number-wise aa raha hai, time-wise aa sakte hain") — PC jab pehli dafa bill ko posted
//   (DocStatusID 2) dekhe us waqt ko yaad (pos-posted-seen.json, din ke hisaab se). Script shuru hone se pehle ke posted = POS ka UpdatedOn (andaza).
const SEEN_FILE = path.join(__dirname, 'pos-posted-seen.json');
let postSeen = { day: '', m: {} }, seenBoot = true;
try { postSeen = JSON.parse(fs.readFileSync(SEEN_FILE, 'utf8')) || postSeen; if (!postSeen.m) postSeen.m = {}; } catch {}
// v2.5: 🎥 PEHLI ITEM ka waqt — har 1 s: naye SaleDetailID ki qataren → jis SaleID ki pehli line ab dikhi us ka waqt (PC ki ghari). Restart par purane bill = nahi (bill-clip setting wala waqt).
const FIRST_FILE = path.join(__dirname, 'pos-first-seen.json');
let firstSeen = { m: {} }, firstLast = 0, firstRun = false;
try { firstSeen = JSON.parse(fs.readFileSync(FIRST_FILE, 'utf8')) || firstSeen; if (!firstSeen.m) firstSeen.m = {}; } catch {}
if (!firstSeen.l) firstSeen.l = {};   // v2.7: AAKHRI item ka waqt (10 s gol) — bill-clip ki video aakhri item tak (malik: "6 items ke baad video phir se shuru")
async function firstTick() {
  if (firstRun) return; firstRun = true;
  try {
    const p = await getPool();
    if (!firstLast) { firstLast = Number((await p.request().query('SELECT MAX(SaleDetailID) AS m FROM dbo.SaleDetail')).recordset[0].m) || 0; return; }
    const r = (await p.request().input('l', sql.Int, firstLast).query('SELECT d.SaleID AS S, MIN(d.SaleDetailID) AS D, MAX(d.SaleDetailID) AS X FROM dbo.SaleDetail d WHERE d.SaleDetailID > @l GROUP BY d.SaleID')).recordset;
    if (!r.length) return;
    const now = Date.now(); let ch = false;
    const lt = Math.ceil(now / 10000) * 10000;   // v2.7: aakhri item 10 s gol (har scan par posSales dobara na likha jaye)
    for (const x of r) { firstLast = Math.max(firstLast, Number(x.X) || 0); const id = String(x.S); if (!firstSeen.m[id]) { firstSeen.m[id] = now; ch = true; } if (firstSeen.l[id] !== lt) { firstSeen.l[id] = lt; ch = true; } }
    if (ch) { const cut = now - 3 * 86400000; for (const [k, v] of Object.entries(firstSeen.m)) if (Number(v) < cut) { delete firstSeen.m[k]; delete firstSeen.l[k]; } try { fs.writeFileSync(FIRST_FILE, JSON.stringify(firstSeen)); } catch {} }
  } catch (e) { log('pehli item: ' + e.message); }
  finally { firstRun = false; }
}

// v2.6 (2026-11-09): 🔴🧾 LIVE BILL — malik: "camera ke upar transparent patti — jis waqt item NT print par aaye usi waqt camera par bhi chalti nazar aaye".
//   SIRF jab koi Live camera dekh raha ho (liveReq st 'ok' — doc har 15 s hb se badalta; PC ki ghari se 45 s ke andar dekha = zinda): us counter
//   (NAAM → host, pcNames ulta) ka aaj ka AAKHRI bill (SystemNotes "at PC: host") + us ki lines har 1 s → posLive/<counter naam>
//   {pc, sid, no, st (DocStatusID), pr (Printed By), t (TotalSale), j: JSON [[detailId, naam, qty, rate]], n, ft, at} — sirf badla ho ya 20 s baad.
//   POS mein KUCH nahi likhta (sirf parhna). Koi na dekh raha ho = koi sawal nahi. AI nahi.
const liveCol = db.collection('businesses').doc(BUSINESS_ID).collection('posLive');
const liveW = new Map(), liveLast = new Map(), liveUsers = new Map(); let liveRun = false, liveErrLog = 0;   // v2.7: liveUsers = counter (host) → POS login (CreatedBy)
function liveWatchStart() {
  db.collection('businesses').doc(BUSINESS_ID).collection('liveReq').where('st', '==', 'ok').onSnapshot(s => {
    const now = Date.now();
    s.docChanges().forEach(c => { if (c.type === 'removed') liveW.delete(c.doc.id); else { const dd = c.doc.data() || {}, mo = dd.mo || {}; liveW.set(c.doc.id, { pc: String(dd.pc || ''), cs: dd.pc === '@sab' && Array.isArray(mo.n) ? mo.n.filter((x, i) => (mo.k || [])[i] === 'c').map(String) : null, seen: now }); } });   // v2.15: 🎛 '@sab' = us video ke sab counter
  }, e => log('live bill listener: ' + e.message));
}
function liveHosts() {
  const now = Date.now(), names = pcNames(), want = new Set();
  for (const [id, w] of liveW) { if (now - w.seen > 45000) { liveW.delete(id); continue; } if (w.cs) w.cs.forEach(n => n && want.add(n)); else if (w.pc && w.pc[0] !== '@') want.add(w.pc); }
  const out = [];
  for (const nm of want) {
    let host = Object.keys(names).find(h => names[h] === nm) || (/^DESKTOP-/i.test(nm) ? nm : 'DESKTOP-' + nm);
    host = String(host).replace(/[^A-Za-z0-9.-]/g, '');
    if (host) out.push([nm, host]);
  }
  return out.slice(0, 6);   // v2.15: 🎛 sab cameras = 6 counter tak
}
// v2.9: 🖥 counter PCs (NT-PRINT v1.28) ko batao kaun sa counter Live dekha ja raha hai -> wo apni POS screen ki tasveer bhejte hain (posLive/<naam>__shot).
//   posLive/_want {hosts: {HOST: naam}, at} — badle to foran, warna dekhte waqt har 20 s (counter 75 s chup = khud band).
let wantK = '', wantAt = 0;
function wantTick() {
  const hosts = {}; for (const [nm, host] of liveHosts()) hosts[String(host).toUpperCase()] = nm;
  const k = JSON.stringify(hosts), now = Date.now();
  if (k === wantK && (k === '{}' || now - wantAt < 20000)) return;
  wantK = k; wantAt = now;
  liveCol.doc('_want').set({ hosts, at: now }).catch(e => { wantK = ''; if (now - liveErrLog > 60000) { liveErrLog = now; log('posLive/_want: ' + e.message); } });
}
async function livePut(nm, d) {
  const k = JSON.stringify(d), o = liveLast.get(nm);
  if (o && o.k === k && Date.now() - o.at < 20000) return;
  liveLast.set(nm, { k, at: Date.now() });
  await liveCol.doc(String(nm).replace(/\//g, '_').slice(0, 100)).set({ ...d, at: Date.now() });
}
// v2.17: 🧾 LIVE SCAN NAAM — dekhe ja rahe counter ka posLive/<naam>__scan (NT-PRINT v1.36) suno; naye barcode ka naam POS se (sirf SELECT)
const scanL = new Map(), scanNm = new Map(); let scanSrc;   // scanL: naam -> {un, codes} · scanNm: barcode -> {n, q, at}
function scanSync(W) {
  const want = new Set(W.map(x => x[0]));
  for (const [nm, o] of scanL) if (!want.has(nm)) { try { o.un && o.un(); } catch {} scanL.delete(nm); }
  for (const nm of want) if (!scanL.has(nm)) {
    const o = { codes: [], un: null }; scanL.set(nm, o);
    try { o.un = liveCol.doc(String(nm).replace(/\//g, '_').slice(0, 100) + '__scan').onSnapshot(d => { let a = []; try { a = JSON.parse(((d.exists && d.data()) || {}).a || '[]'); } catch {}
      o.codes = [...new Set((Array.isArray(a) ? a : []).map(x => String((x && x[1]) || '').trim().slice(0, 40)).filter(Boolean))].slice(-60); }, e => log('live scan suno: ' + e.message)); } catch (e) { log('live scan suno: ' + e.message); }
  }
}
async function scanNames(p, nm) {
  const o = scanL.get(nm); if (!o || !o.codes.length) return '';
  if (scanSrc === undefined) {
    try { scanSrc = (await p.request().query(`SELECT c.TABLE_SCHEMA AS S, c.TABLE_NAME AS T, c.COLUMN_NAME AS C FROM INFORMATION_SCHEMA.COLUMNS c
      JOIN INFORMATION_SCHEMA.TABLES t ON t.TABLE_SCHEMA = c.TABLE_SCHEMA AND t.TABLE_NAME = c.TABLE_NAME AND t.TABLE_TYPE = 'BASE TABLE'
      JOIN INFORMATION_SCHEMA.COLUMNS k ON k.TABLE_SCHEMA = c.TABLE_SCHEMA AND k.TABLE_NAME = c.TABLE_NAME AND k.COLUMN_NAME = 'ItemID'
      WHERE c.COLUMN_NAME LIKE '%barcode%' AND c.DATA_TYPE IN ('varchar', 'nvarchar', 'char', 'nchar')
        AND (c.TABLE_NAME LIKE '%barcode%' OR c.TABLE_NAME LIKE '%subcode%' OR c.TABLE_NAME = 'Items')`)).recordset || []; } catch (e) { scanSrc = []; log('live scan: barcode khane nahi mile — ' + e.message); }
  }
  const now = Date.now(); let left = 15;
  for (const c of o.codes) {
    const h = scanNm.get(c); if (h && (h.n || now - h.at < 5 * 60000)) continue; if (left-- <= 0) break;
    let n = '', q = 1;
    try { const r = (await p.request().input('c', sql.NVarChar(100), c).query(`SELECT TOP 1 N, Q FROM (
        SELECT i.ItemName AS N, CAST(1 AS float) AS Q, 1 AS P FROM dbo.Items i WHERE LTRIM(RTRIM(i.ItemCode)) = @c
        UNION ALL SELECT i.ItemName, CAST(ISNULL(s.SBItemQty, 1) AS float), 2 FROM dbo.ItemSubCode s JOIN dbo.Items i ON i.ItemID = s.ItemID WHERE LTRIM(RTRIM(s.SBBarCode)) = @c) z ORDER BY P`)).recordset[0];
      if (r) { n = String(r.N || '').trim(); q = Math.round((Number(r.Q) || 1) * 1000) / 1000; } } catch {}
    for (const src of n ? [] : scanSrc) {
      try { const col = `[${String(src.C).replace(/]/g, ']]')}]`, tbl = `[${String(src.S).replace(/]/g, ']]')}].[${String(src.T).replace(/]/g, ']]')}]`;
        const r = (await p.request().input('c', sql.NVarChar(100), c).query(`SELECT TOP 1 i.ItemName AS N FROM ${tbl} x JOIN dbo.Items i ON i.ItemID = x.ItemID WHERE LTRIM(RTRIM(CAST(x.${col} AS nvarchar(100)))) = @c`)).recordset[0];
        if (r) { n = String(r.N || '').trim(); break; } } catch {}
    }
    scanNm.set(c, { n: n.slice(0, 50), q: q > 0 ? q : 1, at: now });
  }
  if (scanNm.size > 4000) for (const k of [...scanNm.keys()].slice(0, 1000)) scanNm.delete(k);
  const m = {}; for (const c of o.codes) { const h = scanNm.get(c); if (h && h.n) m[c] = [h.n, h.q]; }
  return JSON.stringify(m);
}
// v2.19: 🔤 OCR NAAM — dekhe ja rahe counter ka posLive/<naam>__ocr (NT-PRINT v1.39) suno; qataren oc-naam.js se POS ki poori item list se milao (sirf SELECT)
const ocrL = new Map(); let ocIx = null, ocIxAt = 0;   // ocrL: naam -> {rows, v, cv, out, un}
function ocrSync(W) {
  if (!OCN) return;
  const want = new Set(W.map(x => x[0]));
  for (const [nm, o] of ocrL) if (!want.has(nm)) { try { o.un && o.un(); } catch {} ocrL.delete(nm); }
  for (const nm of want) if (!ocrL.has(nm)) {
    const o = { rows: null, v: 0, cv: -1, out: '', un: null }; ocrL.set(nm, o);
    try { o.un = liveCol.doc(String(nm).replace(/\//g, '_').slice(0, 100) + '__ocr').onSnapshot(d => { const x = (d.exists && d.data()) || {}; let r = null;
      if (Number(x.on) === 1) { try { r = JSON.parse(x.r || '[]'); } catch {} }
      o.rows = Array.isArray(r) ? r : null; o.v++; }, e => log('live ocr suno: ' + e.message)); } catch (e) { log('live ocr suno: ' + e.message); }
  }
}
async function ocrNames(p, nm) {
  const o = ocrL.get(nm); if (!OCN || !o || !o.rows || !o.rows.length) return '';
  if (!ocIx || Date.now() - ocIxAt > 30 * 60000) {
    ocIxAt = Date.now();
    try {
      let rs; try { rs = (await p.request().query('SELECT ItemID AS I, ItemName AS N FROM dbo.Items WHERE ISNULL(IsActive, 1) <> 0')).recordset; }
      catch { rs = (await p.request().query('SELECT ItemID AS I, ItemName AS N FROM dbo.Items')).recordset; }   // IsActive ka khana na ho
      ocIx = OCN.index((rs || []).map(x => ({ id: x.I, n: String(x.N || '') })));
      for (const z of ocrL.values()) z.cv = -1;
      log(`🔤 OCR naam: POS ki ${ocIx.L.length} items yaad`);
    } catch (e) { log('🔤 OCR naam: items nahi parhe — ' + e.message); if (!ocIx) { ocIxAt = Date.now() - 28 * 60000; return ''; } }   // 2 min baad dobara
  }
  if (o.cv === o.v) return o.out;
  o.out = JSON.stringify(OCN.mapRows(ocIx, o.rows)); o.cv = o.v; return o.out;
}
async function liveTick() {
  if (liveRun) return;
  const W = liveHosts(); try { scanSync(W); } catch {} try { ocrSync(W); } catch {} if (!W.length) return;
  liveRun = true;
  try {
    const p = await getPool(), d0 = new Date(); d0.setHours(0, 0, 0, 0);
    for (const [nm, host] of W) {
      let sn = ''; try { sn = await scanNames(p, nm); } catch (e) { log('live scan naam: ' + e.message); }   // v2.17
      let oc = ''; try { oc = await ocrNames(p, nm); } catch (e) { log('live ocr naam: ' + e.message); }   // v2.19
      let h = (await p.request().input('d', sql.DateTime, d0).input('h', sql.NVarChar(120), '%at PC:%' + host + '%').query(`SELECT TOP 1 s.SaleID, s.SaleNo, s.TotalSale, s.DocStatusID,
        CAST(s.SystemNotes AS NVARCHAR(600)) AS SN FROM dbo.Sale s WHERE s.SaleDate >= @d AND CAST(s.SystemNotes AS NVARCHAR(600)) LIKE @h ORDER BY s.SaleID DESC`)).recordset[0];
      // v2.7: 🔴 BANTA HUA BILL (malik: "bill banana start ho to bill screen par aa jaye") — POS counter ka naam ("at PC:") print par likhta hai,
      //   is liye bante hue bill ko us counter ke LOGIN (CreatedBy — pichhle 3 din ke us counter ke bill) se pehchano: aakhri chhape bill ke baad ka
      //   naya bill jis par abhi "at PC:" nahi aur jis mein item aa chuki = yehi counter ka bante hua bill. Na mile = aakhri bill (pehle jaisa).
      let src = h ? 'aakhri' : '', dg = '';
      // v2.8 (malik 10 Nov, screenshot: bill ban raha hai magar patti par pichhla #00135590): v2.7 ka sawal (SaleDate aaj + CreatedBy IN + SaleID > aakhri) kuch nahi laya.
      //   Ab: aakhri chhape bill ke baad ke 12 bill (tareekh ki shart NAHI) → jin par abhi "at PC:" nahi, post / cancel nahi, lines hain = BANTE HUE. Pehchan: (1) CreatedBy is
      //   counter ka (pichhle 3 din ke "at PC:" bills se login → counters) (2) login kisi counter ka maloom nahi / kai counters ka = andaza, jis mein abhi-abhi item aayi wo pehle.
      //   Login sirf DOOSRE counters ka ho = nahi. Jo mila / na mila = `dg` (app patti par 🩺 — andaza nahi, asal haal).
      try {
        if (!liveUsers.get('*') || Date.now() - liveUsers.get('*').at > 10 * 60000) {
          const d3 = new Date(Date.now() - 3 * 86400000), m = new Map();
          const rs = (await p.request().input('d', sql.DateTime, d3).query(`SELECT TOP 600 s.CreatedBy AS U, CAST(s.SystemNotes AS NVARCHAR(400)) AS SN FROM dbo.Sale s
            WHERE s.SaleDate >= @d AND CAST(s.SystemNotes AS NVARCHAR(400)) LIKE '%at PC:%' ORDER BY s.SaleID DESC`)).recordset;
          for (const x of rs) { const hh = ((String(x.SN || '').match(/at PC:\s*([A-Za-z0-9_.-]+)/i) || [])[1] || '').toUpperCase(), u = String(x.U ?? '').trim(); if (!hh || !u) continue; if (!m.has(u)) m.set(u, new Set()); m.get(u).add(hh); }
          liveUsers.set('*', { m, at: Date.now() });
        }
        const UM = liveUsers.get('*').m, H = host.toUpperCase();
        const mx = h ? Number(h.SaleID) || 0 : 0;
        const cs = (await p.request().input('a', sql.Int, mx).query(`SELECT TOP 12 s.SaleID, s.SaleNo, s.TotalSale, s.DocStatusID, s.CreatedBy AS U, CAST(s.SystemNotes AS NVARCHAR(600)) AS SN,
          (SELECT COUNT(*) FROM dbo.SaleDetail d WHERE d.SaleID = s.SaleID) AS LN FROM dbo.Sale s WHERE s.SaleID > @a ${mx ? '' : 'AND s.SaleID > (SELECT ISNULL(MAX(SaleID), 0) - 40 FROM dbo.Sale)'} ORDER BY s.SaleID DESC`)).recordset;
        const open = cs.filter(c => Number(c.LN) > 0 && Number(c.DocStatusID) !== 2 && Number(c.DocStatusID) !== 3 && !/at PC:/i.test(String(c.SN || '')));
        const rank = c => { const hs = UM.get(String(c.U ?? '').trim()); return !hs ? 1 : hs.has(H) ? (hs.size === 1 ? 3 : 2) : 0; };   // 3 = sirf isi counter ka login · 2 = kai counters · 1 = anjaan · 0 = doosre counter ka
        const act = c => Number(firstSeen.l[String(c.SaleID)]) || Number(firstSeen.m[String(c.SaleID)]) || 0;
        const ok = open.map(c => ({ c, r: rank(c), a: act(c) })).filter(x => x.r > 0 && (x.r === 3 || Date.now() - x.a < 15 * 60000)).sort((x, y) => (y.r - x.r) || (y.a - x.a) || (y.c.SaleID - x.c.SaleID));
        if (ok.length) { h = ok[0].c; src = ok[0].r === 3 ? 'chalu' : 'andaza'; }
        dg = `naye ${cs.length} · khule ${open.length}${open.length ? ' (' + open.slice(0, 3).map(c => `#${c.SaleID} login ${String(c.U ?? '?')}→${[...(UM.get(String(c.U ?? '').trim()) || ['?'])].map(x => x.replace(/^DESKTOP-/, '')).join('/')} ${c.LN} line`).join(', ') + ')' : ''}`;
      } catch (e) { dg = 'ghalti: ' + String(e.message || e).slice(0, 120); if (!liveErrLog) { liveErrLog = 1; log('live banta bill: ' + e.message); } }
      if (!h) { await livePut(nm, { pc: nm, sid: 0, no: '', st: 0, pr: 0, t: 0, j: '[]', n: 0, ft: 0, src: '', dg, sn, oc }); continue; }
      const L = (await p.request().input('s', sql.Int, h.SaleID).query(`SELECT TOP 150 d.SaleDetailID AS D, i.ItemName AS N, d.Qty AS Q, d.Rate AS R
        FROM dbo.SaleDetail d LEFT JOIN dbo.Items i ON i.ItemID = d.ItemID WHERE d.SaleID = @s ORDER BY d.SaleDetailID`)).recordset;
      const j = JSON.stringify(L.map(x => [Number(x.D) || 0, String(x.N || '').trim().slice(0, 50), Math.round((Number(x.Q) || 0) * 1000) / 1000, r2(x.R)]));
      await livePut(nm, { pc: nm, sid: Number(h.SaleID) || 0, no: String(h.SaleNo || '').trim(), st: Number(h.DocStatusID) || 0, pr: /Printed\s*By/i.test(String(h.SN || '')) ? 1 : 0,
        t: r2(h.TotalSale), j, n: L.length, ft: Number(firstSeen.m[String(h.SaleID)]) || 0, la: Number(firstSeen.l[String(h.SaleID)]) || 0, src, dg, sn, oc });
    }
  } catch (e) { log('live bill: ' + e.message); }
  finally { liveRun = false; }
}

// v1.5 (2026-10-12): 🖥 POS KI SALE (AUTO) — malik: "Sale screen (Daily Sale) mein sale auto aani chahiye, us mein farq wale account ki entry
// nahi aani chahiye. Khana abhi khula hi rahe, sale auto aati jaye". blueKhata/possale-<YYYY-MM-DD>: kind 'sale', posAuto (app mein edit /
// delete nahi), posNo (POS mein voucher nahi). Raqam = cash bill ka TotalSale + udhar bill mein jitna cash mila (min CashReceived, Total);
// cancel (DocStatusID 3) nahi; "stock fraq" party (ginti ka farq) bilkul nahi. Badle to likhta hai; har 5 min jaanch; shuru par kal ka bhi.
const KHATA = db.collection('businesses').doc(BUSINESS_ID).collection('blueKhata');
const isFarqName = n => /stock\s*['"]?\s*f[ae]?r?a?q/i.test(String(n || ''));
// v1.6: malik — "wholesale wala bill bhi sale mein". Wholesale (party "whole sale") = POS mein UDHAAR bill (CashReceived 0); jo cash usi
// waqt mila wo alag CRV (DocumentNo = SaleID, isi party ka — sale-post.js / POS jaisa). Ab udhaar bill ka cash = max(CashReceived, CRV)
// (bill se zyada nahi) — galla jaisa: sirf MILA HUA cash (malik ne A chuna), udhaar 'whole sale' khate mein hi. Khata-sync DocumentNo 0
// wale voucher hi laata hai — yeh CRV app mein wasooli nahi bante, do dafa nahi gine jate.
const isWsName = n => /whole\s*sale/i.test(String(n || ''));
const FULL_FROM = '2026-11-29';   // v2.21
const PRT = (() => { try { return require('./pr-total.js'); } catch (e) { return null; } })();
const PR_FILE = path.join(DIR, 'pr-formula.json');
let PRN = null;
let PRK = (() => { try { const k = String((JSON.parse(fs.readFileSync(PR_FILE, 'utf8')) || {}).k || ''); return PRT && PRT.NAMES[k] ? k : ''; } catch { return ''; } })();
function prOf(s) { if (!PRT || !PRK || !s || !s.px || !s.rok) return null; const v = PRT.total(PRK, s.px); return v == null ? null : { v, ...PRT.parts(PRK, s.px) }; }
function fullOf(day, s) {
  if (!(s && String(day) >= FULL_FROM)) return s;
  const pr = prOf(s), o = { ...s, ca: s.amt, amt: Math.round(Number(s.g) || 0) * 100, fl: 1 };
  if (pr) { o.amt = Math.round(pr.v * 100); o.pr = pr.v; o.prk = PRK; o.prF = pr.f; o.prC = pr.c; o.prR = pr.r; }
  return o;
}
function saleSum(rows, crv = new Map(), rets = null) {
  let cash = 0, n = 0, fq = 0, fqRs = 0, cx = 0, cxRs = 0, ws = 0, wsRs = 0, wsCash = 0, rt = 0, rtRs = 0, rtU = 0, gc = 0, gu = 0, un = 0;
  for (const r of rows) {
    if (Number(r.DocStatusID) === 3) { cx++; cxRs += Number(r.TotalSale) || 0; continue; }
    if (isFarqName(r.PartyName)) { fq++; fqRs += Number(r.TotalSale) || 0; continue; }
    const t = Number(r.TotalSale) || 0, c = Number(r.CashReceived) || 0, v = Number(crv.get(Number(r.SaleID))) || 0;
    const paid = r.IsCreditSale ? Math.max(0, Math.min(Math.max(c, v), t)) : t, wsB = isWsName(r.PartyName);
    cash += wsB ? t : paid; n++;   // v1.7: wholesale = POORA bill (POS Total Sale jaisa)
    if (wsB) { ws++; wsRs += t; wsCash += paid; }
    if (r.IsCreditSale) gu += t; else gc += t;
    un += t - (wsB ? t : paid);
  }
  let rAll = 0, rFqX = 0;
  const rtd = []; let rtL = 0, rtA = 0;   // v2.3: 🔎 jaanch — bill se juri (SaleID) / alag
  for (const r of rets || []) {   // v2.2: ↩ POS Sale Return
    if (Number(r.DocStatusID) === 3) continue;
    if (isFarqName(r.PartyName)) { rFqX += Math.max(0, Number(r.TotalSaleReturn) || 0); continue; }
    const t = Number(r.TotalSaleReturn) || 0; if (!(t > 0)) continue;
    rAll += t;
    const cr = r.IsCreditRturn === true || Number(r.IsCreditRturn) === 1, sid = Number(r.SaleID) || 0;
    rtd.push({ no: String(r.SaleReturnNo || r.SaleReturnID).trim(), p: String(r.PartyName || '').trim().slice(0, 30), t: Math.round(t), cr: cr ? 1 : 0, sid,
      sno: sid ? String(r.LSaleNo || '').trim() : '', st: sid ? Math.round(Number(r.LTotal) || 0) : 0, sd: sid ? Math.round(Number(r.LDet) || 0) : 0,
      sday: sid && r.LDate ? dayOf(new Date(r.LDate)) : '', at: r.SaleReturnDate ? new Date(r.SaleReturnDate).toISOString().slice(11, 16) : '',
      it: (r._it || []).slice(0, 12).map(x => [String(x.ItemName || '?').trim().slice(0, 30), Math.round((Number(x.Qty) || 0) * 1000) / 1000, Math.round((Number(x.Rate) || 0) * 100) / 100]), itn: (r._it || []).length });
    if (sid) rtL++; else rtA++;
    if (cr && !isWsName(r.PartyName)) { rtU++; continue; }   // udhaar party ki wapsi — galle se cash nahi gaya
    rt++; rtRs += t;
  }
  cash -= rtRs;
  return { amt: Math.round(cash * 100), n, fq, fqRs: Math.round(fqRs), cx, cxRs: Math.round(cxRs), ws, wsRs: Math.round(wsRs), wsCash: Math.round(wsCash), rt, rtRs: Math.round(rtRs), rtU, rtL, rtA, rtd: rtd.slice(0, 40), rok: rets != null, g: Math.round(gc + gu), gc: Math.round(gc), gu: Math.round(gu), un: Math.round(un),
    px: { gx: gc + gu, fq: fqRs, cx: cxRs, rAll, rCash: rtRs, rFq: rFqX } };
}
async function retFor(p, d0, d1) {   // v2.2: ↩ us din ki POS Sale Return (r.* — IsCreditRturn POS ke version par na ho to bhi chale) · ghalti = null (minus nahi)
  try {
    const rs = (await p.request().input('a', sql.DateTime, d0).input('b', sql.DateTime, d1).query(`
      SELECT r.*, pt.PartyName, s.SaleNo AS LSaleNo, CAST(s.TotalSale AS FLOAT) AS LTotal, s.SaleDate AS LDate,
        (SELECT SUM(CAST(d.Qty AS FLOAT) * CAST(d.Rate AS FLOAT)) FROM dbo.SaleDetail d WHERE d.SaleID = s.SaleID) AS LDet
      FROM dbo.SaleReturn r LEFT JOIN dbo.Party pt ON pt.PartyID = r.PartyID LEFT JOIN dbo.Sale s ON s.SaleID = r.SaleID
      WHERE r.SaleReturnDate >= @a AND r.SaleReturnDate < @b`)).recordset;
    try {   // v2.11: ↩ wapsi ki ITEMS (sirf dikhane ke liye — ghalti ho to wapsi ka hisaab pehle jaisa)
      const its = (await p.request().input('a', sql.DateTime, d0).input('b', sql.DateTime, d1).query(`
        SELECT d.SaleReturnID, i.ItemName, CAST(d.Qty AS FLOAT) AS Qty, CAST(d.Rate AS FLOAT) AS Rate
        FROM dbo.SaleReturnDetail d JOIN dbo.SaleReturn r ON r.SaleReturnID = d.SaleReturnID LEFT JOIN dbo.Items i ON i.ItemID = d.ItemID
        WHERE r.SaleReturnDate >= @a AND r.SaleReturnDate < @b`)).recordset;
      const by = new Map(); for (const x of its) { if (!by.has(x.SaleReturnID)) by.set(x.SaleReturnID, []); by.get(x.SaleReturnID).push(x); }
      for (const r of rs) r._it = by.get(r.SaleReturnID) || [];
    } catch (e) { log('Sale Return ki items nahi parhi: ' + e.message); }
    return rs;
  } catch (e) { log('Sale Return nahi parhi: ' + e.message); return null; }
}
async function minusFor(p, d0, d1) {   // v2.11: 🧾 aaj ke SALE bill ke andar MINUS tadad wali lines (sirf dikhane ke liye) — ghalti = null
  try {
    const rs = (await p.request().input('a', sql.DateTime, d0).input('b', sql.DateTime, d1).query(`
      SELECT s.SaleNo, s.SaleID, s.DocStatusID, i.ItemName, CAST(d.Qty AS FLOAT) AS Qty, CAST(d.Rate AS FLOAT) AS Rate
      FROM dbo.SaleDetail d JOIN dbo.Sale s ON s.SaleID = d.SaleID LEFT JOIN dbo.Items i ON i.ItemID = d.ItemID
      WHERE s.SaleDate >= @a AND s.SaleDate < @b AND d.Qty < 0 ORDER BY d.SaleID, d.SaleDetailID`)).recordset;
    const ok = rs.filter(r => Number(r.DocStatusID) !== 3);
    if (RTWA) { try { RTWA.feed(dayOf(d0), [...new Set(ok.map(r => Number(r.SaleID)))]); } catch (e) { log('rt-wa feed: ' + e.message); } }   // v2.29
    return ok.slice(0, 80).map(r => [String(r.SaleNo || r.SaleID).trim(), String(r.ItemName || '?').trim().slice(0, 30), Math.round((Number(r.Qty) || 0) * 1000) / 1000, Math.round((Number(r.Rate) || 0) * 100) / 100]);
  } catch (e) { log('Minus lines nahi parhi: ' + e.message); return null; }
}
// v2.12 (2026-11-22): ➕ / ➖ ITEMS SE HISAAB — malik: "jitne bhi bill hain un mein total raqam ke bajaye plus wali all items ka data nikalein, minus wali
//   alehda, udhaar wala bill bhi plus mein — phir pata chale kya sahi hai kya ghalat". SIRF PARHNA + SIRF DIKHANA (Daily ka hisaab is se nahi badalta).
//   posSales/<din>-it {day, at, tot{…}, pl, mn, rt (JSON text)} — cancel + stock fraq bahar; raqam RUPAY (Qty × Rate).
function itAgg(rows, rets) {
  const R2 = x => Math.round((Number(x) || 0) * 100) / 100, Q3 = x => Math.round((Number(x) || 0) * 1000) / 1000;
  const pl = new Map(), mn = new Map(), rt = new Map(), seen = new Set();
  const tot = { P: 0, Pc: 0, Pu: 0, M: 0, T: 0, nb: 0, nl: 0, Rc: 0, Ru: 0, RTc: 0, RTu: 0, nr: 0 };
  const add = (m, k, nm, q, a, no, f) => { let o = m.get(k); if (!o) { o = { n: nm, q: 0, a: 0, c: 0, u: 0, b: [] }; m.set(k, o); } o.q += q; o.a += a; if (f) o[f] += a; if (no && o.b.length < 8 && !o.b.includes(no)) o.b.push(no); o.nb = (o.nb || 0) + 1; };
  for (const r of rows || []) {
    if (isFarqName(r.PartyName)) continue;
    const sid = Number(r.SaleID) || 0, no = String(r.SaleNo || sid).trim(), cr = r.IsCreditSale === true || Number(r.IsCreditSale) === 1;
    if (!seen.has(sid)) { seen.add(sid); tot.T += Number(r.T) || 0; tot.nb++; }
    const q = Number(r.Qty) || 0; if (!q || r.ItemID == null) continue;
    const a = q * (Number(r.Rate) || 0), nm = String(r.ItemName || '?').trim().slice(0, 40), k = String(r.ItemID);
    tot.nl++;
    if (q > 0) { tot.P += a; if (cr) tot.Pu += a; else tot.Pc += a; add(pl, k, nm, q, a, no, cr ? 'u' : 'c'); }
    else { tot.M += -a; add(mn, k, nm, -q, -a, no, ''); }
  }
  for (const r of rets || []) {
    if (Number(r.DocStatusID) === 3 || isFarqName(r.PartyName)) continue;
    const t = Number(r.TotalSaleReturn) || 0; if (!(t > 0)) continue;
    const cr = (r.IsCreditRturn === true || Number(r.IsCreditRturn) === 1) && !isWsName(r.PartyName), no = String(r.SaleReturnNo || r.SaleReturnID).trim();
    tot.nr++; if (cr) tot.RTu += t; else tot.RTc += t;
    for (const x of r._it || []) { const q = Math.abs(Number(x.Qty) || 0), a = q * (Number(x.Rate) || 0), nm = String(x.ItemName || '?').trim().slice(0, 40); if (!q) continue; if (cr) tot.Ru += a; else tot.Rc += a; add(rt, nm.toLowerCase(), nm, q, a, no, cr ? 'u' : 'c'); }
  }
  for (const k of Object.keys(tot)) if (!/^n/.test(k)) tot[k] = R2(tot[k]);
  const out = (m, max, f) => [...m.values()].sort((x, y) => y.a - x.a).slice(0, max).map(f);
  return { tot,
    pl: out(pl, 1500, o => [o.n, Q3(o.q), R2(o.a), R2(o.c), R2(o.u), o.nb, o.b.join(',')]),
    mn: out(mn, 400, o => [o.n, Q3(o.q), R2(o.a), o.nb, o.b.join(',')]),
    rt: out(rt, 400, o => [o.n, Q3(o.q), R2(o.a), R2(o.u), o.nb, o.b.join(',')]),
    np: pl.size, nm: mn.size, nrt: rt.size };
}
let lastItAt = 0, lastItHash = '';
async function itemsWrite(p, d0, d1, day, rets, force) {
  if (!force && Date.now() - lastItAt < 60000) return;
  const rs = (await p.request().input('a', sql.DateTime, d0).input('b', sql.DateTime, d1).query(`
    SELECT s.SaleID, s.SaleNo, s.IsCreditSale, CAST(s.TotalSale AS FLOAT) AS T, pt.PartyName, d.ItemID, i.ItemName, CAST(d.Qty AS FLOAT) AS Qty, CAST(d.Rate AS FLOAT) AS Rate
    FROM dbo.Sale s LEFT JOIN dbo.Party pt ON pt.PartyID = s.PartyID LEFT JOIN dbo.SaleDetail d ON d.SaleID = s.SaleID LEFT JOIN dbo.Items i ON i.ItemID = d.ItemID
    WHERE s.SaleDate >= @a AND s.SaleDate < @b AND ISNULL(s.DocStatusID, 0) <> 3`)).recordset;
  const g = itAgg(rs, rets === undefined ? await retFor(p, d0, d1) : rets);
  let pl = JSON.stringify(g.pl); if (pl.length > 600000) pl = JSON.stringify(g.pl.slice(0, 700));
  const body = { day, tot: g.tot, np: g.np, nm: g.nm, nrt: g.nrt, pl, mn: JSON.stringify(g.mn), rt: JSON.stringify(g.rt) }, h = day + JSON.stringify(body);
  lastItAt = Date.now();
  if (!force && h === lastItHash) return;
  await col.doc(day + '-it').set({ ...body, at: Date.now() });
  if (day === dayOf(new Date())) lastItHash = h;
}
// app ka hukum: blueAccess/saleItReq {day 'YYYY-MM-DD', at} (malik) -> us din ka item hisaab (purana din bhi)
try { db.collection('businesses').doc(BUSINESS_ID).collection('blueAccess').doc('saleItReq').onSnapshot(async sn => {
  try {
    const x = sn.exists ? (sn.data() || {}) : {}, m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(x.day || ''));
    if (!m || !(Date.now() - (Number(x.at) || 0) < 10 * 60000)) return;
    const d0 = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])), d1 = new Date(d0); d1.setDate(d1.getDate() + 1);
    await itemsWrite(await getPool(), d0, d1, m[0], undefined, true); log('➕➖ Item hisaab (hukum): ' + m[0]);
  } catch (e) { log('Item hisaab (hukum) masla: ' + e.message); }
}, e => log('saleItReq nahi parha: ' + e.message)); } catch (e) { log('saleItReq: ' + e.message); }
async function crvFor(p, d0, d1) {   // v1.6: udhaar bill ke saath usi bill ka CRV (cash) — SaleID -> raqam
  const m = new Map();
  try {
    const rs = (await p.request().input('a', sql.DateTime, d0).input('b', sql.DateTime, d1).query(`
      SELECT v.DocumentNo AS SaleID, SUM(CAST(d.Debit AS FLOAT)) AS Cash
      FROM dbo.Voucher v JOIN dbo.VoucherDetail d ON d.VoucherID = v.VoucherID
      JOIN dbo.Sale s ON s.SaleID = v.DocumentNo AND s.PartyID = v.PartyID
      WHERE v.VoucherType = 'CRV' AND ISNULL(v.DocumentNo, 0) > 0 AND ISNULL(v.VoucherStatusID, 1) <> 3 AND d.Debit > 0
        AND s.SaleDate >= @a AND s.SaleDate < @b AND s.IsCreditSale = 1
      GROUP BY v.DocumentNo`)).recordset;
    for (const r of rs) m.set(Number(r.SaleID), Number(r.Cash) || 0);
  } catch (e) { log('Wholesale CRV nahi parhe: ' + e.message); }
  return m;
}
const saleSeen = new Map();
// v1.8: 🔘 AUTO SALE ON / BAND — blueAccess/saleConfig {posAuto} (app: Settings → 🖥 Daily Sale: POS ki sale khud). Default BAND.
//   Setting aane se pehle kuch nahi likhte / hatate (cfgReady). Band = sirf AAJ ki auto entry hatao (pichhle din ki wesi).
let AUTO = false, cfgReady = false;
try { db.collection('businesses').doc(BUSINESS_ID).collection('blueAccess').doc('saleConfig').onSnapshot(sn => {
  const v = !!(sn.exists && (sn.data() || {}).posAuto === true); const ch = !cfgReady || v !== AUTO; AUTO = v; cfgReady = true;
  if (ch) { saleSeen.clear(); lastKey = ''; log(`🔘 POS sale auto: ${AUTO ? 'ON — Daily Sale mein khud' : 'BAND — haath se (aaj ki auto entry hat jayegi)'}`); }
}, e => log('saleConfig nahi parha: ' + e.message)); } catch (e) { log('saleConfig: ' + e.message); }
async function writeSale(day, s, force = false) {
  if (!cfgReady) return;
  if (!AUTO) {
    if (day !== dayOf(new Date())) return;
    const ref = KHATA.doc('possale-' + day), ex = await ref.get(), old = ex.exists ? ex.data() : null;
    if (old && !old.deleted && old.posAuto) { await ref.set({ deleted: true, offBand: true, updatedAt: Date.now(), updatedBy: 'pc-sale' }, { merge: true }); log(`🔘 ${day}: auto sale BAND — POS sale entry hatayi (haath se likhein)`); }
    return;
  }
  const key = `${s.amt}|${s.n}|${s.fq}|${s.cx}|${s.ws}|${s.wsRs}|${s.rt}|${s.rtRs}|${s.rtU}`, prev = saleSeen.get(day);
  if (!force && prev && prev.key === key && Date.now() - prev.at < 5 * 60000) return;
  const ref = KHATA.doc('possale-' + day), ex = await ref.get(), old = ex.exists ? ex.data() : null, t = Date.now();
  saleSeen.set(day, { key, at: t }); if (saleSeen.size > 10) saleSeen.delete(saleSeen.keys().next().value);
  if (s.amt <= 0) { if (old && !old.deleted) { await ref.set({ deleted: true, updatedAt: t, updatedBy: 'pc-sale' }, { merge: true }); log(`🖥 ${day}: POS sale 0 — auto entry hatayi`); } return; }
  const note = `🖥 POS ki sale (auto)${s.pr != null ? ' · PC report ka Total Sale (udhaar shamil, wapsi minus)' : s.fl ? ' · POS report ka POORA (udhaar + wapsi shamil)' : ''} · ${s.n} bill${s.cx ? ' · ' + s.cx + ' cancel' : ''}${s.ws ? ` · 📦 Wholesale ${s.ws} bill Rs ${s.wsRs.toLocaleString('en-US')} POORA shamil (cash mila ${s.wsCash.toLocaleString('en-US')}${s.wsRs - s.wsCash > 0 ? ' · udhaar ' + (s.wsRs - s.wsCash).toLocaleString('en-US') : ''})` : ''}${s.fq ? ` · stock fraq ke ${s.fq} bill (Rs ${s.fqRs.toLocaleString('en-US')}) nahi gine` : ''}${s.rt ? ` · ↩ wapsi ${s.rt} bill Rs ${s.rtRs.toLocaleString('en-US')} minus` : ''}${s.rtU ? ` · udhaar wapsi ${s.rtU} (cash nahi — minus nahi)` : ''}${(s.rtL || s.rtA) ? ` · 🔎 wapsi: bill se juri ${s.rtL || 0} · alag ${s.rtA || 0}` : ''}`;   // v2.3: 🔎 jaanch · v2.2: ↩
  if (old && !old.deleted && old.amount === s.amt && old.note === note) return;
  await ref.set({ id: 'possale-' + day, type: 'entry', kind: 'sale', amount: s.amt, date: day, note, partyId: '', account: '', posAuto: true, posNo: true, deleted: false,
    by: 'pc-sale', updatedBy: 'pc-sale', createdAt: Number(old && old.createdAt) || t, updatedAt: t, rev: (Number(old && old.rev) || 0) + 1 }, { merge: true });
  log(`🖥 ${day}: Daily Sale mein POS sale Rs ${(s.amt / 100).toLocaleString('en-US')} (${s.n} bill${s.fq ? ', stock fraq ' + s.fq + ' nahi' : ''})`);
}
async function prScan() {
  if (!PRT || PRK) return;
  const p = await getPool(), days = [], t0 = new Date(); t0.setHours(0, 0, 0, 0);
  for (let i = 1; i <= 10; i++) {
    const a = new Date(t0); a.setDate(a.getDate() - i); const b = new Date(a); b.setDate(b.getDate() + 1);
    try { const s = await saleFor(p, a, b); if (s && s.rok) days.push({ day: dayOf(a), x: s.px, s }); } catch (e) { log('PC report jaanch ' + dayOf(a) + ': ' + e.message); }
  }
  const r = PRT.pick(days), A = PRT.ANCHORS[0];
  if (!r.k) {
    PRN = r.near ? { a: A, day: r.near.day, d: r.near.d } : { a: A };
    log(`PC report ka Total Sale (${A}) pichhle 10 din ke kisi hisaab se nahi mila` + (r.near ? ` — sab se qareeb ${r.near.day} '${PRT.NAMES[r.near.k]}' farq ${r.near.d}` : '') + ' — app pehle jaisi');
    return;
  }
  PRK = r.k;
  try { fs.writeFileSync(PR_FILE, JSON.stringify({ k: r.k, day: r.day, amb: r.amb, a: A, at: Date.now() })); } catch (e) { log('pr-formula.json: ' + e.message); }
  log(`PC report ka formula mil gaya: '${PRT.NAMES[r.k]}' (${r.day}${r.amb.length > 1 ? ', barabar: ' + r.amb.join('') : ''})`);
  for (const d of days) {
    if (d.day < FULL_FROM) continue;
    const pr = prOf(d.s); if (!pr) continue;
    try { const ref = col.doc(d.day), ex = await ref.get(); if (ex.exists && (ex.data() || {}).sum) await ref.set({ sum: { pr: pr.v, prk: PRK, prF: pr.f, prC: pr.c, prR: pr.r } }, { merge: true }); } catch (e) { log('PC report ' + d.day + ': ' + e.message); }
  }
}
async function saleFor(p, d0, d1) {
  const rows = (await p.request().input('a', sql.DateTime, d0).input('b', sql.DateTime, d1).query(`
    SELECT s.SaleID, s.TotalSale, s.CashReceived, s.IsCreditSale, s.DocStatusID, pt.PartyName FROM dbo.Sale s LEFT JOIN dbo.Party pt ON pt.PartyID = s.PartyID
    WHERE s.SaleDate >= @a AND s.SaleDate < @b`)).recordset;
  return saleSum(rows, await crvFor(p, d0, d1), await retFor(p, d0, d1));
}

// v1.2: aaj ke har bill ke items -> posSaleLines/<SaleID> {day, no, at, lines:[{i,n,q,r,g}]} — sirf badle hue likhe
async function syncLines(p, d0, d1, day, fromId = 0) {   // v1.9: fromId = sirf is SaleID se naye (aakhri 40) — 0 = sab
  const rs = (await p.request().input('a', sql.DateTime, d0).input('b', sql.DateTime, d1).input('f', sql.Int, Number(fromId) || 0).query(`
    SELECT d.SaleID, s.SaleNo, d.ItemID, i.ItemName, d.Qty, d.Rate, d.GBranchID
    FROM dbo.SaleDetail d JOIN dbo.Sale s ON s.SaleID = d.SaleID JOIN dbo.Items i ON i.ItemID = d.ItemID
    WHERE s.SaleDate >= @a AND s.SaleDate < @b AND s.SaleID >= @f ORDER BY d.SaleID, d.SaleDetailID`)).recordset;
  await putLines(day, rs, 'Items');
}
// v2.23: qataren (SaleDetail + Sale + Items) -> posSaleLines (sirf badle — lineHash). syncLines (peeche) aur linesFast (foran) dono isi se.
async function putLines(day, rs, tag) {
  const by = new Map();
  for (const r of rs) { if (!by.has(r.SaleID)) by.set(r.SaleID, { no: String(r.SaleNo || '').trim(), lines: [] });
    by.get(r.SaleID).lines.push({ i: r.ItemID, n: String(r.ItemName || '').trim().slice(0, 60), q: Math.round((Number(r.Qty) || 0) * 1000) / 1000, r: r2(r.Rate), g: Number(r.GBranchID) || 0 }); }
  let batch = db.batch(), n = 0, w = 0;
  for (const [id, v] of by) {
    const h = JSON.stringify(v.lines.slice(0, 150)); if (lineHash.get(id) === h) continue;
    batch.set(linesCol.doc(String(id)), { day, no: v.no, at: Date.now(), lines: v.lines.slice(0, 150) }); lineHash.set(id, h); n++; w++;
    if (n >= 400) { await batch.commit(); batch = db.batch(); n = 0; }
  }
  if (n) await batch.commit();
  if (w && tag) log(`${tag}: ${w} bills ke items app mein`);
  if (lineHash.size > 3000) lineHash.clear();
  return w;
}
// v2.23: ⚡ naye / badle bill (UpdatedOn / items ki ginti badli) ki items FORAN — sirf unhi SaleID ka sawal (SaleDetail.SaleID par, sasta), apni line, ek waqt ek.
//   Bill ka likhna kabhi is ka intezar nahi karta. Na chale (timeout) = 3 dafa dobara, phir peeche ki lane (har 5 min sab) wese hi.
const lfQ = new Map(), lfU = new Map(); let lfBusy = false, lfDay = '';
function linesQueue(day, rows, full) {
  if (lfDay !== day) { lfDay = day; lfU.clear(); lfQ.clear(); }
  const now = Date.now();
  for (const r of rows) {
    const id = Number(r.SaleID) || 0; if (!id || Number(r.DocStatusID) === 3) continue;
    const ut = r.UpdatedOn ? new Date(r.UpdatedOn).getTime() : 0, u = ut + '|' + (Number(r.N) || 0);
    if (lfU.get(id) === u) continue; lfU.set(id, u);
    if (full && !(ut > now - 15 * 60000)) continue;   // poori list (shuru / har 5 min) = sirf taaza badle — baqi peeche ki lane
    if (!lfQ.has(id)) lfQ.set(id, 0);
  }
  if (lfU.size > 3000) lfU.clear();
  if (lfQ.size && !lfBusy) linesFast(day).catch(e => log('⚡ items: ' + e.message));
}
async function linesFast(day) {
  lfBusy = true;
  try {
    while (lfQ.size) {
      const ids = [...lfQ.keys()].slice(0, 20), tries = new Map(ids.map(i => [i, lfQ.get(i)])); ids.forEach(i => lfQ.delete(i));
      try {
        const p = await getPool();
        const rs = (await p.request().query(`SELECT d.SaleID, s.SaleNo, d.ItemID, i.ItemName, d.Qty, d.Rate, d.GBranchID
          FROM dbo.SaleDetail d JOIN dbo.Sale s ON s.SaleID = d.SaleID JOIN dbo.Items i ON i.ItemID = d.ItemID
          WHERE d.SaleID IN (${ids.map(i => Number(i) || 0).join(',')}) ORDER BY d.SaleID, d.SaleDetailID`)).recordset;
        if (lfDay === day) await putLines(day, rs, '⚡ Items foran');
      } catch (e) {
        log('⚡ items foran masla: ' + e.message);
        for (const i of ids) { const t = (tries.get(i) || 0) + 1; if (t < 3) lfQ.set(i, t); }
        await new Promise(r => setTimeout(r, 2000));
      }
    }
  } finally { lfBusy = false; }
}
// v2.1 (2026-10-31): ⚡ malik — "yahan scan ho aur Bills screen par EK SECOND mein bill pohnche". Teen kaam:
//   1) jaanch har ½ sec (EVERY), saste COUNT/MAX query se (SaleID >= aaj ka pehla bill = sirf aaj ki qataren);
//   2) badlaav par POORI din ki list nahi — sirf naye (SaleID > pichhla max) + badle (UpdatedOn) + aakhri 15 bill (scan chal raha ho) parh kar
//      memory ki list (cache) mein jorna; phir COUNT / MAX / SUM khud mila kar dekhna — na mile (delete, purana bill badla) = foran poori list;
//   3) Daily Sale + items (posSaleLines) + sum ALAG peeche ki lane (slow) mein — bill ka likhna inhein ka intezar nahi karta.
//   Doc par `pm` {q: dekh+parhne ka ms, w: pichhle likhne ka ms, e: jaanch ms, f: 1 = poori list} — app ⋮ "⏱ Raftar".
// v2.4: SystemNotes ki pehli "On:<waqt> at PC:" line (POS "Created & Printed By:naam On:11/8/2026 5:30:12 PM at PC:DESKTOP-…") → ms. dd/mm ya mm/dd ka shak = SaleDate ke din se.
function onTime(sn, saleDate) {
  const m = String(sn || '').match(/Printed\s*By:[^\r\n]*?On:\s*([^\r\n]+?)\s+at PC/i) || String(sn || '').match(/On:\s*([^\r\n]+?)\s+at PC/i);
  if (!m) return 0;
  const sd = saleDate ? new Date(saleDate) : null; if (sd) sd.setHours(0, 0, 0, 0);
  const okDay = t => !isNaN(t) && t > 0 && (!sd || (t >= sd.getTime() - 3600000 && t <= sd.getTime() + 2 * 86400000));   // us din ka nahi = bharosa nahi
  const cands = [];
  const d = m[1].match(/(?<!\d)(\d{1,2})[-\/.](\d{1,2})[-\/.](\d{4})\D+(\d{1,2}):(\d{2})(?::(\d{2}))?\s*([AP]M)?/i);
  if (d) { let h = +d[4]; if (d[7]) { h %= 12; if (/pm/i.test(d[7])) h += 12; }
    const a = +d[1], b = +d[2], mk = (dd, mm) => new Date(+d[3], mm - 1, dd, h, +d[5], +(d[6] || 0)).getTime();
    const ddmm = a > 12 || (sd && a === sd.getDate() && b === sd.getMonth() + 1 && a !== b);   // default mm/dd (en-US)
    cands.push(ddmm ? mk(a, b) : mk(b, a), ddmm ? mk(b, a) : mk(a, b)); }
  cands.push(Date.parse(m[1]));
  for (const t of cands) if (okDay(t)) return t;
  return 0;
}
const SEL = `SELECT s.SaleID, s.SaleNo, s.SaleDate, s.TotalSale, s.CashReceived, s.IsCreditSale, s.DocStatusID, s.Description, s.SystemNotes, s.UpdatedOn, s.SupplyManID, pt.PartyName,
           (SELECT COUNT(*) FROM dbo.SaleDetail d WHERE d.SaleID = s.SaleID) AS N
    FROM dbo.Sale s LEFT JOIN dbo.Party pt ON pt.PartyID = s.PartyID`;
let cache = new Map(), cacheDay = '', firstId = 0, lastMax = 0, lastU = null, lastWm = 0, needFull = false, slowDirty = true;
function cacheAgg() {
  let C = 0, M = 0, X = 0, S = 0, T = 0, R = 0;
  for (const r of cache.values()) { C++; M = Math.max(M, Number(r.SaleID) || 0); const st = Number(r.DocStatusID) || 0; if (st === 3) X++; S += st; T += Number(r.TotalSale) || 0; R += Number(r.CashReceived) || 0; }
  return { C, M, X, S, T, R };
}
function aggOk(k) {
  const a = cacheAgg();
  return a.C === (Number(k.C) || 0) && a.M === (Number(k.M) || 0) && a.X === (Number(k.X) || 0) && a.S === (Number(k.S) || 0) && Math.abs(a.T - (Number(k.T) || 0)) < 1 && Math.abs(a.R - (Number(k.R) || 0)) < 1;
}
async function readFull(p, d0, d1) {
  const rows = (await p.request().input('a', sql.DateTime, d0).input('b', sql.DateTime, d1).query(`${SEL}
    WHERE s.SaleDate >= @a AND s.SaleDate < @b ORDER BY s.SaleID DESC`)).recordset;
  cache = new Map(rows.map(r => [Number(r.SaleID), r])); cacheDay = dayOf(d0); lastFull = Date.now(); needFull = false;
  firstId = rows.length ? Math.min(...rows.map(r => Number(r.SaleID) || 0)) : 0;
  return rows;
}
// v2.18: bill ka mapper (pehle once() ke andar) — ws-wa.js bhi isi se (pc / by / ct)
function billOf(r, names) {
  const desc = String(r.Description || ''), m = desc.match(/BK-APP[ :]([A-Za-z0-9_-]+)/);
  const sn = String(r.SystemNotes || ''), host = (sn.match(/at PC:\s*([A-Za-z0-9_.-]+)/i) || [])[1] || '', by = (sn.match(/By:\s*([^\r\n]+?)\s+On:/i) || [])[1] || '';
  const ct = onTime(sn, r.SaleDate);   // v2.4: banane / print ka waqt
  return { id: r.SaleID, ct, no: String(r.SaleNo || '').trim(), t: r2(r.TotalSale), c: r2(r.CashReceived), cr: r.IsCreditSale ? 1 : 0,
    x: Number(r.DocStatusID) === 3 ? 1 : 0, p: String(r.PartyName || '').slice(0, 60), n: Number(r.N) || 0,
    tm: r.SaleDate ? new Date(r.SaleDate).getTime() : 0, app: m ? m[1] : '',
    ps: Number(r.DocStatusID) || 0, pt: Number(postSeen.m[String(r.SaleID)]) || 0, ft: Number(firstSeen.m[String(r.SaleID)]) || 0, lt: Number(firstSeen.l[String(r.SaleID)]) || 0, pc: String(names[host] || host.replace(/^DESKTOP-/i, '') || '').slice(0, 30), by: /blue khata/i.test(by) ? '' : String(by).trim().slice(0, 20) };
}
async function once() {
  const t0 = Date.now();
  const p = await getPool();
  const d0 = new Date(); d0.setHours(0, 0, 0, 0); const d1 = new Date(d0); d1.setDate(d1.getDate() + 1);
  const day = dayOf(d0);
  if (cacheDay !== day) { cache = new Map(); firstId = 0; lastMax = 0; lastU = null; needFull = true; }
  const k = (await p.request().input('a', sql.DateTime, d0).input('b', sql.DateTime, d1).input('f', sql.Int, firstId).query(`
    SELECT COUNT(*) AS C, MAX(SaleID) AS M, SUM(CASE WHEN DocStatusID = 3 THEN 1 ELSE 0 END) AS X, SUM(DocStatusID) AS S, SUM(CAST(TotalSale AS FLOAT)) AS T, SUM(CAST(CashReceived AS FLOAT)) AS R, MAX(UpdatedOn) AS U
    FROM dbo.Sale WHERE SaleID >= @f AND SaleDate >= @a AND SaleDate < @b`)).recordset[0] || {};
  const key = `${day}|${k.C}|${k.M}|${k.X}|${k.S}|${Math.round(k.T || 0)}|${Math.round(k.R || 0)}|${k.U ? new Date(k.U).getTime() : 0}`;   // v1.2: post hona / edit bhi
  if (key === lastKey && Date.now() - lastFull < FULL_EVERY) return;   // kuch nahi badla
  let full = needFull || !cache.size || Date.now() - lastFull >= FULL_EVERY, rows;
  if (full) rows = await readFull(p, d0, d1);
  else {   // v2.1: sirf naye + badle + aakhri 15
    rows = (await p.request().input('a', sql.DateTime, d0).input('b', sql.DateTime, d1).input('f', sql.Int, firstId).input('m', sql.Int, lastMax)
      .input('u', sql.DateTime, lastU || d0).query(`${SEL}
      WHERE s.SaleID >= @f AND s.SaleDate >= @a AND s.SaleDate < @b AND (s.SaleID > @m OR s.UpdatedOn >= @u
        OR s.SaleID IN (SELECT TOP 15 x.SaleID FROM dbo.Sale x WHERE x.SaleID >= @f AND x.SaleDate >= @a AND x.SaleDate < @b ORDER BY x.SaleID DESC))`)).recordset;
    for (const r of rows) cache.set(Number(r.SaleID), r);
    if (!aggOk(k)) { full = true; rows = await readFull(p, d0, d1); }   // mila nahi (delete / purana badla) = poori list
  }
  lastKey = key; lastMax = Number(k.M) || 0; lastU = k.U || lastU;
  const names = pcNames();
  { if (postSeen.day !== day) postSeen = { day, m: {} }; let ch = false;   // v2.0: 📌 post ka waqt (v2.1: sirf parhi hui qataren — baqi wese hi)
    for (const r of rows) { const id = String(r.SaleID), posted = Number(r.DocStatusID) === 2;
      if (posted && !postSeen.m[id]) { postSeen.m[id] = seenBoot ? (r.UpdatedOn ? new Date(r.UpdatedOn).getTime() : Date.now()) : Date.now(); ch = true; }
      else if (!posted && postSeen.m[id]) { delete postSeen.m[id]; ch = true; } }   // un-post hua = bhool jao (dobara post par naya waqt)
    if (full) for (const id of Object.keys(postSeen.m)) if (!cache.has(Number(id))) { delete postSeen.m[id]; ch = true; }
    seenBoot = false; if (ch) { try { fs.writeFileSync(SEEN_FILE, JSON.stringify(postSeen)); } catch {} } }
  const all = [...cache.values()].sort((a, b) => (Number(b.SaleID) || 0) - (Number(a.SaleID) || 0));
  const bills = all.slice(0, 600).map(r => billOf(r, names));
  if (WSWA) { try { WSWA.feed(day, all); } catch (e) { log('ws-wa feed: ' + e.message); } }   // v2.18: sirf hawala
  if (WSQR) { try { WSQR.feed(day, all); } catch (e) { log('ws-qr feed: ' + e.message); } }   // v2.27: sirf hawala
  if (TLS) { try { TLS.feed(day, all); } catch (e) { log('tl-slip feed: ' + e.message); } }   // v2.30: sirf hawala
  if (NSE) { try { NSE.feed(day, all); } catch (e) { log('naam-se feed: ' + e.message); } }   // v2.31: sirf hawala
  if (SMWA) { try { SMWA.feed(day, all); } catch (e) { log('sm-wa feed: ' + e.message); } }
  if (POSTPC) { try { POSTPC.feed(day, all); } catch (e) { log('post-pc feed: ' + e.message); } }   // v2.20: sirf hawala
  try { linesQueue(day, rows, full); } catch (e) { log('⚡ items line: ' + e.message); }   // v2.23: naye bill ki items foran (apni line — yahan intezar nahi)
  const hash = day + JSON.stringify(bills);
  slowDirty = true;
  // v1.9: bills ka haal SAB SE PEHLE app ko · v2.1: sum / Daily Sale / items peeche ki lane mein (slow) — yahan intezar nahi
  if (hash !== lastHash) {
    const qm = Date.now() - t0, tw = Date.now();
    lastHash = hash;
    fastPut(day, bills, tw, qm);   // v2.16: ⚡ pehle sirf badle bill (chhota doc)
    bigPut(day, { day, at: tw, bills, pm: { q: qm, w: lastWm, e: EVERY, f: full ? 1 : 0 } }, `Aaj ke ${bills.length} POS bills app mein (cancel ${bills.filter(b => b.x).length}, udhaar ${bills.filter(b => b.cr && !b.x).length}) · parha ${qm}ms${full ? ' · poori list' : ''}`);
  }
}
// v2.16: ⚡ do likhai ki line — har ek mein ek waqt ek, hamesha AAKHRI wala (beech wala chhoot jaye to koi nuqsan nahi: aakhri mein sab hai). Jaanch (once) kabhi in ka intezar nahi karti.
const wrFail = e => { log('Bills likhai masla: ' + e.message); lastHash = ''; try { ZINDA.fsBad && ZINDA.fsBad(e); } catch {} if (e.code === 16 || /UNAUTHENTICATED/.test(String(e.message))) process.exit(1); };
let bigBusy = false, bigNext = null;
function bigPut(day, payload, note) {
  bigNext = { day, payload, note }; if (bigBusy) return; bigBusy = true;
  (async () => { while (bigNext) { const x = bigNext; bigNext = null; const tw = Date.now();
    try { await col.doc(x.day).set(x.payload, { merge: true }); lastWm = Date.now() - tw; try { ZINDA.fsOk && ZINDA.fsOk(); } catch {} log(`${x.note} · bheja ${lastWm}ms`); } catch (e) { wrFail(e); } }
  bigBusy = false; })();
}
let fPrev = new Map(), fDay = '', fRec = new Map(), fBusy = false, fNext = null, fSeq = 0;
function fastPut(day, bills, at, qm) {
  if (fDay !== day) { fDay = day; fPrev = new Map(); fRec = new Map(); }
  const first = !fPrev.size, cur = new Map();
  for (const b of bills) { const j = JSON.stringify(b); cur.set(b.id, j); if (!first && fPrev.get(b.id) !== j) fRec.set(b.id, { b, t: at }); }
  fPrev = cur;
  for (const [id, x] of fRec) if (at - x.t > 5000) fRec.delete(id);
  if (!fRec.size) return;   // pehli dafa / kuch khaas nahi = sirf poori list
  const b = [...fRec.values()].sort((x, y) => y.t - x.t).slice(0, 40).map(x => x.b);
  fNext = { day, body: { d: day, at, n: ++fSeq, q: qm, b } }; if (fBusy) return; fBusy = true;
  (async () => { while (fNext) { const x = fNext; fNext = null; try { await col.doc(x.day + '-f').set(x.body); try { ZINDA.fsOk && ZINDA.fsOk(); } catch {} } catch (e) { log('Tez doc masla: ' + e.message); try { ZINDA.fsBad && ZINDA.fsBad(e); } catch {} } }
  fBusy = false; })();
}
// v2.1: PEECHE KI LANE — sum (app milane ke liye) + Daily Sale (possale-<din>) + items (posSaleLines). Bill likhne ko kabhi nahi rokti.
let slowRun = false, lastSumHash = '';
async function slow() {
  if (slowRun || !cfgReady) return;
  const d0 = new Date(); d0.setHours(0, 0, 0, 0); const d1 = new Date(d0); d1.setDate(d1.getDate() + 1); const day = dayOf(d0);
  if (cacheDay !== day || !cache.size) return;
  const fullLines = Date.now() - lastLinesFull > FULL_EVERY;
  if (!slowDirty && !fullLines) return;
  slowRun = true; slowDirty = false;
  try {
    const p = await getPool(), rows = [...cache.values()], rets = await retFor(p, d0, d1), sm = fullOf(day, saleSum(rows, await crvFor(p, d0, d1), rets));
    const sum = { amt: sm.amt, n: sm.n, cx: sm.cx, cxRs: sm.cxRs || 0, fq: sm.fq, fqRs: sm.fqRs, ws: sm.ws, wsRs: sm.wsRs, wsCash: sm.wsCash, rt: sm.rt, rtRs: sm.rtRs, rtU: sm.rtU, rtL: sm.rtL, rtA: sm.rtA, rtd: JSON.stringify(sm.rtd || []), auto: AUTO, g: sm.g, gc: sm.gc, gu: sm.gu, un: sm.un, fl: sm.fl || 0, ca: sm.ca || 0 };
    if (sm.pr != null) Object.assign(sum, { pr: sm.pr, prk: sm.prk, prF: sm.prF, prC: sm.prC, prR: sm.prR }); else if (PRN && !PRK) sum.prn = JSON.stringify(PRN);
    const mn = await minusFor(p, d0, d1); if (mn) sum.mn = JSON.stringify(mn);   // v2.11: bill ke andar minus lines (JSON text)   // v2.3: rtd JSON text (list ke andar list nahi)   // v2.2: ↩ wapsi   // v1.8: app milane ke liye (ginti nahi)
    const sh = day + JSON.stringify(sum);
    if (sh !== lastSumHash) { await col.doc(day).set({ sum }, { merge: true }); lastSumHash = sh; }
    await writeSale(day, sm).catch(e => log('POS sale (auto) masla: ' + e.message));   // v1.5 · v1.6 wholesale CRV · v1.8 band = hata
    await itemsWrite(p, d0, d1, day, rets, fullLines).catch(e => log('Item hisaab masla: ' + e.message));   // v2.12
    if (fullLines) lastLinesFull = Date.now();
    const ids = rows.map(r => Number(r.SaleID) || 0).sort((a, b) => b - a);
    await syncLines(p, d0, d1, day, fullLines ? 0 : (ids[Math.min(39, ids.length - 1)] || 0)).catch(e => log('Items masla: ' + e.message));   // v1.9: aam chakkar = sirf aakhri 40 bills ke items, har 5 min sab
  } catch (e) { slowDirty = true; log('Peeche ki lane: ' + e.message); }
  finally { slowRun = false; }
}

const lock = net.createServer().listen(LOCK_PORT, '127.0.0.1');
lock.on('error', () => { console.log('pos-sales-dekho pehle se chal raha hai — yeh copy band.'); process.exit(3); });
lock.on('listening', async () => {
  try { await getPool(); log('SQL se jur gaya'); } catch (e) { log('SQL masla: ' + e.message); process.exit(1); }
  for (let i = 0; i < 50 && !cfgReady; i++) await new Promise(r => setTimeout(r, 200));   // v1.8: setting (10 sec tak)
  try { await prScan(); } catch (e) { log('PC report formula: ' + e.message); }
  try { const p = await getPool(), y1 = new Date(); y1.setHours(0, 0, 0, 0); const y0 = new Date(y1); y0.setDate(y0.getDate() - 1);   // v1.5: kal ki aakhri sale bhi (PC raat ko band ho gaya ho)
    await writeSale(dayOf(y0), fullOf(dayOf(y0), await saleFor(p, y0, y1)), true); } catch (e) { log('Kal ki POS sale: ' + e.message); }
  log('pos-sales-dekho v2.29 chal raha hai — har 0.15 second (sirf naye / badle bill parhta hai, bill pehle — Daily Sale / items peeche)…');
  if (WSWA) { try { WSWA.start({ db, BUSINESS_ID, getPool, sql, log, DIR, billOf: r => billOf(r, pcNames()), guard: (fn, ms, nm) => ZINDA.guard(fn, ms, nm) }); } catch (e) { log('ws-wa start: ' + e.message); } }   // v2.18
  if (RTWA) { try { RTWA.start({ db, BUSINESS_ID, getPool, sql, log, DIR, names: () => pcNames(), guard: (fn, ms, nm) => ZINDA.guard(fn, ms, nm) }); } catch (e) { log('rt-wa start: ' + e.message); } }   // v2.29
  if (WSQR) { try { WSQR.start({ db, BUSINESS_ID, log, DIR, billOf: r => billOf(r, pcNames()), guard: (fn, ms, nm) => ZINDA.guard(fn, ms, nm) }); } catch (e) { log('ws-qr start: ' + e.message); } }   // v2.27
  if (TLS) { try { TLS.start({ db, BUSINESS_ID, getPool, sql, log, DIR, billOf: r => billOf(r, pcNames()), guard: (fn, ms, nm) => ZINDA.guard(fn, ms, nm) }); } catch (e) { log('tl-slip start: ' + e.message); } }   // v2.30
  if (NSE) { try { NSE.start({ db, BUSINESS_ID, getPool, sql, log, DIR, names: () => pcNames(), billOf: r => billOf(r, pcNames()), guard: (fn, ms, nm) => ZINDA.guard(fn, ms, nm) }); } catch (e) { log('naam-se start: ' + e.message); } }   // v2.31
  if (SMWA) { try { SMWA.start({ db, BUSINESS_ID, log, DIR, getPool, guard: (fn, ms, nm) => ZINDA.guard(fn, ms, nm) }); } catch (e) { log('sm-wa start: ' + e.message); } }
  if (POSTPC) { try { POSTPC.start({ db, BUSINESS_ID, getPool, sql, log, DIR, onTime, pcName: h => { const n = pcNames(); return n[h] || n[String(h).toUpperCase()] || String(h).replace(/^DESKTOP-/i, ''); }, guard: (fn, ms, nm) => ZINDA.guard(fn, ms, nm) }); } catch (e) { log('post-pc start: ' + e.message); } }   // v2.20
  let running = false, again = false;
  const tick = async () => { if (running) { again = true; return; } running = true;
    try { await once(); } catch (e) { log('Masla: ' + e.message); if (e.code === 16 || /UNAUTHENTICATED/.test(String(e.message))) process.exit(1); }
    finally { running = false; if (again) { again = false; setTimeout(tick, 50); } } };
  await tick();
  setInterval(ZINDA.guard(tick, 5 * 60000, 'bills tick'), EVERY);   // 2026-10-11: chowkidar
  setInterval(ZINDA.guard(slow, 10 * 60000, 'peeche ki lane'), 1500);   // v2.1: sum + Daily Sale + items alag
  setInterval(ZINDA.guard(firstTick, 10 * 60000, 'pehli item'), 1000);   // v2.5: 🎥 pehli item ka waqt
  liveWatchStart(); setInterval(ZINDA.guard(liveTick, 10 * 60000, 'live bill'), 600); setInterval(() => { try { wantTick(); } catch (e) { log('want: ' + e.message); } }, 3000);   // v2.6: 🔴🧾 live bill (sirf jab koi dekh raha ho)
  firstTick();
  // v1.3: app ka bill POS mein bana (done) / edit hua -> foran dekho (2 sec ka intezar bhi nahi)
  const kick = () => setTimeout(() => { lastKey = ''; tick(); }, 150);
  const base = db.collection('businesses').doc(BUSINESS_ID), seen = new Map();
  const watch = (name, field) => base.collection(name).where(field, '>', Date.now() - 6 * 3600000).onSnapshot(sn => {
    sn.docChanges().forEach(c => { const d = c.doc.data() || {}, st = d.status, prev = seen.get(c.doc.id); seen.set(c.doc.id, st); if (prev !== undefined && st === 'done' && prev !== 'done') kick(); });
    if (seen.size > 5000) seen.clear();
  }, e => log('Foran-dekho listener: ' + e.message));
  watch('appSales', 'createdAt'); watch('saleEdits', 'at');
  // v1.4: 🔔 POS BEEP — nayi SaleDetail line (save se pehle bhi POS likhta hai) -> us PC (SystemNotes "at PC:") ke posBeep doc par waqt.
  // NT-PRINT (us PC par) dekh kar beep karta hai. App ke bill (BK-APP) aur bari kheep (> 30 line = save/import) par nahi.
  if (cfgLocal().posBeep === true) {   // v1.4.1: opt-in
    const beepCol = db.collection('businesses').doc(BUSINESS_ID).collection('posBeep');
    let lastLine = 0, bRun = false;
    const beepTick = async () => { if (bRun) return; bRun = true;
      try {
        if (!lastLine) { lastLine = Number((await p0.request().query('SELECT MAX(SaleDetailID) AS m FROM dbo.SaleDetail')).recordset[0].m) || 0; return; }
        const r = (await p0.request().input('l', sql.Int, lastLine).query(`SELECT TOP 200 d.SaleDetailID AS D, CAST(s.SystemNotes AS NVARCHAR(400)) AS SN,
          CAST(s.Description AS NVARCHAR(200)) AS DS, i.ItemName AS N FROM dbo.SaleDetail d JOIN dbo.Sale s ON s.SaleID = d.SaleID
          LEFT JOIN dbo.Items i ON i.ItemID = d.ItemID WHERE d.SaleDetailID > @l ORDER BY d.SaleDetailID`)).recordset;
        if (!r.length) return;
        lastLine = Math.max(lastLine, ...r.map(x => Number(x.D) || 0));
        if (r.length > 30) return;
        const by = new Map();
        for (const x of r) { if (/BK-APP/i.test(String(x.DS || ''))) continue;
          const host = ((String(x.SN || '').match(/at PC:\s*([A-Za-z0-9_.-]+)/i) || [])[1] || 'UNKNOWN').toUpperCase();
          const o = by.get(host) || { n: 0, item: '' }; o.n++; o.item = String(x.N || '').trim().slice(0, 40); by.set(host, o); }
        for (const [k, o] of by) beepCol.doc(k).set({ at: Date.now(), n: o.n, item: o.item }).catch(() => {});
      } catch (e) { log('POS beep: ' + e.message); }
      finally { bRun = false; } };
    const p0 = await getPool();
    setInterval(beepTick, 400);
    log('🔔 POS beep chalu — har nayi line par us PC ko awaz');
  }
  const beat = () => col.doc('_sync').set({ at: Date.now() }).catch(() => {});   // v1.2: app mein "PC sync X sec pehle"
  beat(); setInterval(beat, 30000);
});
// 6 Dec 2026: sm-wa v1.1 (larke ke WhatsApp ka haal shuru hote hi app ko) — is file ka code nahi badla, sirf dobara chalne ke liye.
// 13 Dec 2026: sm-wa v1.2 (larke ko apni jagah + godam / wholesale minus) — sm-wa ko getPool diya (sirf SELECT); bill ka raasta nahi badla.
