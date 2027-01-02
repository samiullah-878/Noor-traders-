// purchase.js — v2.6.0 "POS Purchase" screen
// v2.6.1 (app v2.122.1): ✏️ EDIT mein upar ✅ bill check ka tick (malik: "idhar saath hi check ka option ho, kaam khatam").
// v2.6.0 (2026-10-26, app v2.121.0): ☰ COMPACT LINES (phone default) — har item 3 line, sab rate + nafa % nazar, side scroll nahi; chips
//          neeche ek chipki patti (chuna hua item: W / R chips · ↺ · 🏷 · 🏬 · ✕). PC default table. ⋮ Table / Lines / Card.
// v2.5.0 (2026-10-26, app v2.120.0): 📊 TABLE view (POS jaisi, default) — har item ek qatar, sab khane; naam par tap = neeche poora card;
//          upar ka form (supplier / godam / bill# / %) chun lene ke baad ek patti, tap = khule. ⋮ Table / Card. CAP pur.grid. AI nahi.
// v2.4.2: BILL KHUD JAWAB DETA HAI — har line par ginti × rate = kul; hisaab na mile to app kul ÷ rate (ya
//          kul ÷ ginti) nikal kar khud theek karti hai jab wo AI ke diye number se bilkul mile (jaise 357 + 357 ->
//          357), warna button "Bill se ginti / rate lagao". Card par zinda milan "Aap X · bill Y ✓". "1 CTN = 1"
//          ya khali = carton BAND (bill ka سائز nahi lagta, yaad rehta hai). Bill ka سائز carton size sirf tab jab
//          app ne سائز wala tareeqa chuna ho (1000 gram jaisa number khud carton nahi banta).
// v2.4.1: Jaanch card EK SCREEN mein — upar bill ki PATTI (sirf wohi line, AI ki di hui jagah y se), do qataarein
//          (CTN · PCS · Khareed/CTN · Khareed/PCS / W/CTN · W/PCS · R/CTN · R/PCS, har ek ke neeche "pehle"),
//          carton size khali ho to "1 CTN =" ka khana, neeche chipka ✓, swipe (daayein = ✓ agla, baayein = pichhla).
//          Poori tasveer: do ungliyon se zoom, khainchna, do dafa tap, "‹ Wapas Jaanch". "🧾 Jaanch kholo" button.
//          Bill ke neeche ginti ke total (ctnTotal / pcsTotal) se lines ka milan.
// v2.4.0: JAANCH MODE — AI ki har line ka rang (🟢 pakki / 🟡 dekh lein / 🔴 shak), hari ek tap par pakki, baqi
//          ek ek card mein ("✓ Theek — agla ›" dabate hi agli line). Line ka dimagh: PCS / CTN / bill ka سائز /
//          Dono — jo khareed pichhle ke qareeb ho wahi. Hisaab + stock ke pehre. Naqsha khud pakarna, supplier ki
//          misalein AI ko, carton size yaad, aakhri khulasa (farq, mehnge/saste, do dafa item). Enter = agla khana.
// v2.3.0: HAR SUPPLIER KE BILL KA NAQSHA — ginti PCS hai ya CTN, rate fi PCS hai ya fi CTN. Naqsha maloom ho to
//          AI ka jawab usi hisaab se lagta hai; na ho to upar ek patti poochti hai (ek tap). Aur jab aap bill
//          theek kar ke POS bhejte hain, app AI ke parhe hue se farq dekh kar naqsha KHUD seekh leti hai.
// v2.2.0: jo bill ki tasveer AI ko di, wohi screen par — upar chhoti si, "📄 Bill dekhein" (poori screen, zoom),
//          aur "📌 upar chipka do" (aadhi screen par chipki rahe, neeche items chalte rahein).
//          Tasveer sirf usi waqt tak (memory mein) — refresh par chali jati hai, kahin save nahi hoti.
// v2.1.0: (1) har item ka PICHHLA khareed aur nafa yaad — item dobara lagayein ya bill edit mode mein aayein to
//          wohi nafa (W aur R) naye khareed par khud lag jata hai; (2) line par "bill ki raqam" likhne ka khana
//          (raqam ÷ ginti = khareed); (3) AI khud sahi item chun le to wo naam bhi bina dabaye yaad ho jata hai.
// v2.0.0: AI ko humare items ki list bhi jati hai (itemId khud wapas karta hai) — matching pehli dafa hi sahi.
// v1.99.0: AI wale bill ki har line par "bill ka naam → system ka naam" — ✓ Yaad kar lo (naam us item ke
//          "Doosre naam" mein save) aur ✏️ Badlein (sahi item chunein; chunte hi naam khud yaad ho jata hai).
// v1.98.0: SAB purchase ka kaam isi ek screen par — upar do chip (Items wali bill / 📷 sirf photo + raqam),
//          "🤖 Bill ki tasveer se items" (AI bill parh kar seedhe isi cart mein), aur Save par isi supplier ki
//          photo-purchase ka dhyan (do dafa na chare — POS bill aate hi Milao se khud jur jati hai).
// v1.97.0: POS ka KHULA bill yahan EDIT (editOf) -> PC wohi bill number update karta hai; supplier ki smart chips
//          (istemal ke hisaab se); supplier chunte hi "is supplier se aksar aane wale items" chips. (Purchase tab ke andar nayi screen)
// Sale screen jaisi: barcode scan / smart search / Ctn + Pcs. Har item par khareed rate + 4 naye rate
// (Wholesale Ctn/Pcs, Parchoon Ctn/Pcs) — PURANE NAFA se khud, % chips se wholesale.
// Save -> Firestore "appPurchases" (status new) -> PC ka purchase-post.js POS mein ASLI purchase bill
// banata hai (POS ke apne procedures, DocStatusID 1 — baqi bills jaisa) aur naye rates POS items par lagata hai.
// POS mein Qty = PIECES, Rate = FI PIECE khareed. Yahan sab RUPAY (paisa nahi).

import { stockNewItemOpen, saleStock, setSaleScanHook, setSaleQtyHook, setSaleFindHook, setSaleCartHook, setSaleDelHook, setSaleLineGodamHook, openSaleCamera, stockWaitHTML } from './pos-stock.js?v=2.624.0';
import { smartSearch, noteHit, voiceSearch, notePartyPick, aliasOf, fold, smartHit } from './smart-search.js?v=2.624.0';
import { winKey, winFrom } from './win.js?v=2.624.0';   // v2.601.0: 🪟 har khirki ka apna adhoora bill
import { ghumaUrl, kuch } from './bill-seedha.js?v=2.624.0';   // v2.599.0: 🔄 leti bill tasveer khud seedhi
import { chhotaNaam } from './bill-naam.js?v=2.624.0';   // v2.599.0: SAM-SHAMPOO LRG -> 3 milte julte items
import { blurScore, blurText } from './pic-check.js?v=2.624.0';   // v2.103.43: 📷 dhundli check
import { bqSetup, bqOn, bqPanels, bqPane, bqBar, bqEmptyBar, bqStripBox, bqMenu, bqAfter, bqLater, bqFootGo, bqBill, bqKeep, bqReop, bqMiss, bqOld, bqDropClose, bqIn, bqFirst, bqOpened, bqSlim, bqLine, bqPvText, bqHeld } from './bill-quick.js?v=2.624.0';   // v2.602.0: ⚡ bill check jaldi (sirf bill · list + bill + tasveer)
import { kgSetup, kgHTML, kgFoot, kgPaint, kgSnap, kgFlowHTML, kgFlowFoot, kgReset, kgLeft, kgBack } from './kaghaz.js?v=2.624.0';   // v2.593.0: 📄 kaghaz wali screen (phone)

const $ = id => document.getElementById(id);
const esc = x => String(x ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const norm = s => String(s || '').toLowerCase().replace(/\s+/g, ' ').trim();
const NUMF = new Intl.NumberFormat('en-PK');
const num = n => NUMF.format(Math.round((Number(n) || 0) * 100) / 100);
const r2 = n => Math.round((Number(n) || 0) * 100) / 100;
const r3 = n => Math.round((Number(n) || 0) * 1000) / 1000;
const r4 = n => Math.round((Number(n) || 0) * 10000) / 10000;
const todayStr = () => { const d = new Date(), p = n => String(n).padStart(2, '0'); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`; };

const BILL_BRANCH = 1;              // purchase bill hamesha NOOR TRADERS (branch 1); godam line par
const DRAFT_KEY = 'sam-pp-draft';
const W_CHIPS = [1, 1.25, 1.5, 2, 3, 4, 5];   // v2.98.3: 3/4/5% bhi

let cloud = null, rerender = () => {}, notice = () => {}, isOwner = () => false, uidOf = () => '', nameOf = () => '';   // v2.21: nameOf (galla ke liye)
let partiesOf = () => [], partyOf = () => null, matchesOf = () => true, canUse = () => false, rankOf = null, billIdsOf = () => [], pcBillsOf = () => [];
let photoFormOf = null, aiBillOf = null, cashDupesOf = () => [], learnOf = null, unlearnOf = null, larkaOf = null;   // v2.104.0: larkaOf = save par larke ki entries (app.js)
let lastRatesOf = () => ({}), saveRatesOf = () => {};   // v2.1.0: har item ka pichhla khareed / nafa
let billFmtOf = () => null, saveBillFmtOf = () => {};   // v2.3.0: supplier ke bill ka naqsha   // v1.98.0: photo wala purchase form, AI bill reader, milan ka dhyan
let pcQ = '', pcWhen = 'all';   // v1.96: PC ke bill ki list
let navCur = 0, navBusy = '';   // v2.310.0: ‹ › = BILL NUMBER se (malik: "10 par ho to agla 11, pichhla 09") — navCur = khule / abhi bheje bill ka number, navBusy = "Bill N" khul raha
let editNav = null, editSnap = '';   // v2.96.2: ‹ › agla / pichhla bill — {list:[{id, partyId, minUpd, label}], i} (list se khola), editSnap = khulte waqt ki halat
let edit = null;            // v1.87: {purchaseId, billNo, stamp, partyId, posPartyId, date} — POS ka khula bill edit ho raha hai
const supItems = new Map();  // partyId -> {loading, list:[{id,n}]}
let supplier = '', godam = 0, day = ''   // v2.99.74: godam 0 = abhi nahi chuna (har naya bill khud chunein)
  , invoiceNo = '', note = '', cart = [], saving = false;
let xtra = 0, xtraName = '', pct = 0, disc = 0, kir = 0, xOpen = '';   // v2.508.0: kir = 🚚 kiraya (humne diya) — khareed mein plus, party ke khate mein NAHI (POS bill par utna discount)
//   // v2.4.6: bill ka kharcha (labour / kiraya) — items par RAQAM ke hisaab se · v2.10: pct = har item par +%
let supQuery = '', supOpen = false;
let today = [], todayDay = '', stopToday = null, todayErr = '';

export function ppSetup(o) {
  cloud = o.cloud; rerender = o.rerender || rerender; notice = o.notice || notice;
  isOwner = o.owner || isOwner; uidOf = o.uid || uidOf; nameOf = o.name || nameOf;
  partiesOf = o.parties ? () => o.parties().filter(p => !(p.kharcha || p.bank || p.card || p.chhoot || p.hzc) || String(p.id) === String(supplier)) : partiesOf; partyOf = o.party || partyOf; matchesOf = o.accountMatches || matchesOf; canUse = o.canUse || canUse;
  rankOf = o.rank || rankOf; billIdsOf = o.billIdsOf || billIdsOf; pcBillsOf = o.pcBills || pcBillsOf;
  photoFormOf = o.photoForm || photoFormOf; aiBillOf = o.aiBill || aiBillOf; cashDupesOf = o.cashDupes || cashDupesOf; learnOf = o.learn || learnOf; larkaOf = o.larka || larkaOf;
  unlearnOf = o.unlearn || unlearnOf; lastRatesOf = o.lastRates || lastRatesOf; saveRatesOf = o.saveRates || saveRatesOf;
  billFmtOf = o.billFmt || billFmtOf; saveBillFmtOf = o.saveBillFmt || saveBillFmtOf;
  kgSetup(KG);   // v2.593.0
  bqSetup(BQ);   // v2.602.0
  try {
    const d = JSON.parse(localStorage.getItem(winKey(DRAFT_KEY)) || 'null');
    if (d && d.saved === todayStr()) { fromEntry = d.fe && d.fe.id ? d.fe : null; supplier = d.supplier || ''; godam = d.godam ?? 0; day = d.day || ''; invoiceNo = d.invoiceNo || ''; note = d.note || ''; cart = Array.isArray(d.cart) ? d.cart : []; edit = d.edit || null; xtra = Number(d.xtra) || 0; xtraName = String(d.xtraName || ''); pct = Number(d.pct) || 0; disc = Number(d.disc) || 0; kir = Number(d.kir) || 0;
      if (d.jd && Array.isArray(d.jd.rows) && d.jd.rows.length) { aiRows = d.jd.rows; aiBillInfo = d.jd.info || null; jView = d.jd.view || 'list'; jIx = Number(d.jd.ix) >= 0 ? Number(d.jd.ix) : -1; aiFmtAuto = d.jd.fmt || ''; }   // v2.5.1
      if (edit && d.un) editSnap = cartSig();   // v2.601.0: khola hua POS bill waisa hi hai (kuch badla nahi) — refresh ke baad bhi yaad
    }
  } catch {}
  if (!ppOnce) {   // v2.19: app band ho kar khuli — draft ki tasveer wapas; phone ka Back jaanch mein ek qadam
    ppOnce = true; window.ppBack = ppBack;
    if ((cart.length || aiRows) && !billPics.length) {
      const old = winFrom(DRAFT_KEY, 'draft'), own = winKey('draft');   // v2.601.0: band khirki ka bill utha liya = us ki tasveer bhi
      picGet(old || own).then(v => { if (old && v?.pics?.length) { picPut(own, v); picDel(old); } if (v?.pics?.length && !billPics.length) { billPics = v.pics; billIx = 0; rerender(); } });
    }
  }
}
function keepDraft() {
  xtraApply();
  // v2.5.1: Jaanch bhi mehfooz — WhatsApp se wapas aayein to wahi card khula mile (tasveerein memory mein hi rehti hain)
  const jd = aiRows ? { rows: aiRows.map(r => ({ ...r, ai: r.ai, aiFix: r.aiFix || null })), info: aiBillInfo, view: jView, ix: jIx, fmt: aiFmtAuto } : null;
  try { localStorage.setItem(winKey(DRAFT_KEY), JSON.stringify({ saved: todayStr(), t: Date.now(), un: edit && editSnap && editSnap === cartSig() ? 1 : 0, supplier, godam, day, invoiceNo, note, cart, edit, xtra, xtraName, pct, disc, kir, jd, fe: fromEntry })); } catch {}
}

// ---------- data ----------
function stock() {
  const s = saleStock();
  const base = s.branches.includes(BILL_BRANCH) ? BILL_BRANCH : s.branches[0];
  const items = base == null ? [] : s.itemsFor(base);
  if (s.loaded && s.branches.length && Number(godam) && !s.branches.includes(Number(godam))) godam = base ?? BILL_BRANCH;   // v2.120.0: stock aane se PEHLE draft ka godam mat urao (pehle Godam 2 ka draft NOOR TRADERS ban jata tha)
  if (!Number(godam) && s.branches.length === 1) godam = s.branches[0];   // v2.99.74: ek hi godam ho to chunne ki zaroorat nahi
  return { ...s, base, items };
}
const packOf = l => Number(l.pack) > 1 ? Number(l.pack) : 0;
const linePcs = l => r3((Number(l.ctn) || 0) * packOf(l) + (Number(l.pcs) || 0));
const lineTotal = l => r2(linePcs(l) * (Number(l.costP) || 0));           // bill ki line jaisi (kharcha ke baghair)
const effCost = l => r4((Number(l.costP) || 0) * (1 + (Number(pct) || 0) / 100) + (Number(l.xs) || 0));      // v2.4.6/v2.10: khareed × (1+%) + kharcha ka hissa (POS mein yahi)
const cartTotal = () => r2(cart.reduce((n, l) => n + linePcs(l) * effCost(l), 0));   // POS bill ki items ki raqam (kiraya samet)
const kirOf = () => Math.max(0, Number(kir) || 0);
const payTotal = () => r2(cartTotal() - kirOf());   // v2.508.0: party ke khate wali raqam (kiraya ke baghair)
// v2.508.0: Kh ke khane ke saath ASAL khareed (mazdoori / kiraya / discount / % ke saath — POS mein yahi rate jata hai)
const effTxt = (l, m) => { const c = Number(l.costP) || 0, e = effCost(l); return c > 0 && Math.abs(e - c) > 0.004 ? '→ ' + num(r2(e * (m || 1))) : ''; };
const effTag = (l, i, m) => `<i class="pp-eff" data-pp-eff${m > 1 ? 'c' : ''}="${i}" title="Asal khareed — mazdoori / kiraya / discount ke saath (POS mein yahi)">${effTxt(l, m)}</i>`;
// v2.4.6: kharcha RAQAM ke hisaab se: har line ko (line ki raqam ÷ kul) × kharcha -> fi piece = kharcha × khareed ÷ kul (sab par ek hi %)
let pctLast = 0;
function xtraApply() {
  const base = cart.reduce((n, l) => n + lineTotal(l), 0);
  const X = Math.max((Number(xtra) || 0) + (Number(kir) || 0) - (Number(disc) || 0), -0.95 * base);   // v2.508.0: + 🚚 kiraya (rate mein, khate mein nahi)
  //   // v2.477.0: discount minus, mazdoori plus — dono raqam ke hisaab se sab items par
  const pctChanged = pctLast !== (Number(pct) || 0); pctLast = Number(pct) || 0;
  for (const l of cart) {
    const nx = X !== 0 && base > 0 && Number(l.costP) > 0 ? r4(X * Number(l.costP) / base) : 0;
    if (nx !== (Number(l.xs) || 0) || pctChanged) { l.xs = nx; recalc(l); }
  }
}
const xtraPct = () => { const b = cart.reduce((n, l) => n + lineTotal(l), 0); return b > 0 && xtra > 0 ? xtra / b * 100 : 0; };
const newKey = () => 'P' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
function findByCode(items, code) {
  const clean = String(code).trim(), bare = clean.replace(/^0+/, '');
  const codesOf = r => [r.code, ...(Array.isArray(r.bc) ? r.bc : [])].map(x => String(x || '').trim()).filter(Boolean);
  return items.find(r => codesOf(r).includes(clean)) || items.find(r => bare && codesOf(r).some(x => x.replace(/^0+/, '') === bare)) || null;
}

// purane rates (POS abhi jo hain) — sab FI PIECE: prate khareed, rate R CTN÷pack (SaleRate), rate2 R PCS (SaleRate2),
// wrate W CTN÷pack (SaleRate3), ws W PCS (SaleRateSize — sync-stock sirf farq ho to bhejti hai).
// v2.98.6: oldW = W PCS, oldWc = W CTN fi piece (pehle dono ek hi the — CTN = PCS × pack ban jata tha)
function oldOf(it) {
  const pk = Number(it.pack) > 1, wc = r2(Number(it.wrate) || 0), rp = r2(Number(it.rate2) || Number(it.rate) || 0);
  // v2.99.16: khula item (carton nahi) — R = POS "Peice Rate" (SaleRate2), bilkul Sale screen jaisa (pehle SaleRate aata tha)
  return { oldCost: r4(Number(it.prate) || 0), oldW: pk ? r2(Number(it.ws) || wc) : wc, oldWc: wc, oldR: pk ? r2(Number(it.rate) || 0) : rp, oldR2: rp };
}
// v2.98.6: CTN ka rate fi piece se wapas — POS fi piece 2 decimal rakhta hai (5150 ÷ 12 = 429.17 → × 12 = 5150.04 = asal 5150)
const ctnOf = (p, pk) => { const v = (Number(p) || 0) * pk, n = Math.round(v); return Math.abs(v - n) <= 0.005 * pk + 1e-6 ? n : r2(v); };
const wcBase = l => Number(l.oldWc) > 0 ? Number(l.oldWc) : (Number(l.oldW) || 0);   // W CTN fi piece (purani draft line par = W PCS)
// v2.98.6: yaad ke rate POS mein ab nahi milte = kisi ne POS mein HAATH se badle (ya POS mein seedhi purchase hui).
// Bhejne ke 20 minute tak yaad hi sahi (PC ne abhi POS mein lagaye na hon / stock sync baqi ho).
const MEM_GRACE = 20 * 60 * 1000;
function handMoved(o, m) {
  if (Date.now() - (Number(m.t) || 0) < MEM_GRACE) return false;
  const off = (a, b) => Number(a) > 0 && Number(b) > 0 && Math.abs(Number(a) - Number(b)) > 0.02;
  return off(m.r, o.oldR2) || off(m.w, o.oldW) || off(m.rc, o.oldR) || off(m.wc, o.oldWc);
}
// v2.1.0: pehle PICHHLE purchase ki yaad (khareed + us waqt lage hue rates), warna POS ke maujooda rates.
// Nafa isi se nikalta hai (recalc: oldW/oldCost), yani "jitna nafa pichhli dafa laga tha wohi is dafa bhi".
// v2.98.6: bl = POS bill ki line (Edit) -> BILKUL POS jaisa: us bill ke apne rate (sync-bills v7 sr), warna POS ke maujooda
//   item rate — yaad NAHI; nafa isi bill ke khareed par. Yaad ke rate POS se na milen (haath se badle) -> POS ke rate (posHand).
function baseOf(it, bl) {
  const o = oldOf(it), pk = Number(it.pack) > 1;
  let m = null; try { m = (lastRatesOf() || {})[String(it.id)] || null; } catch {}
  if (m && Number(m.m) > 0) { o.oldMrp = r2(Number(m.m)); o.mrpT = Number(m.mt) || 0; o.mrpH = Array.isArray(m.mh) ? m.mh.slice(-5) : []; }   // v2.96.3: 🏷 retail yaad (pehle / ab)
  if (bl) {
    const s = bl.sr && typeof bl.sr === 'object' ? bl.sr : null, n = v => r2(Number(v) || 0);
    if (s) {
      if (n(s.r) > 0) o.oldR = n(s.r);
      if (n(s.r2) > 0 || n(s.r) > 0) o.oldR2 = n(s.r2) || n(s.r);
      if (n(s.w) > 0) o.oldWc = n(s.w);
      const wp = pk ? (n(s.ws) || n(s.w)) : (n(s.w) || n(s.ws)); if (wp > 0) o.oldW = wp;
    }
    if (Number(bl.ratePcs) > 0) o.oldCost = r4(Number(bl.ratePcs));
    o.src = s ? 'bill' : 'pos';
    return o;
  }
  // v2.99.16 (malik: "jahan pehle rate likha hai woh ghalat rate batata hai — POS mein jo purana rate hai woh aaye"):
  //   "pehle" = POS ke MAUJOODA rate (khareed bhi). App ki yaad SIRF tab jab app ne abhi (20 min) naye rate bheje hon aur
  //   POS mein abhi na lage hon (PC ka sync baqi). Pehle yaad hamesha jeet-ti thi (khareed bhi) — POS ki purchase / haath ki tabdeeli chhup jati.
  if (!m || !(Number(m.c) > 0)) { o.src = 'pos'; return o; }
  if (Date.now() - (Number(m.t) || 0) >= MEM_GRACE || handMoved(o, m)) { if (!(o.oldCost > 0)) o.oldCost = r4(Number(m.c)); o.src = 'pos'; return o; }
  o.oldCost = r4(Number(m.c));
  if (Number(m.w) > 0) o.oldW = r2(Number(m.w));
  if (Number(m.r) > 0) o.oldR2 = r2(Number(m.r));
  // CTN: yaad mein ho (v2.98.6+) to woh; warna POS ka maujooda CTN rate (woh bhi pichhli dafa app ne hi lagaya tha); woh bhi na ho to PCS jaisa
  if (Number(m.rc) > 0) o.oldR = r2(Number(m.rc)); else if (!(o.oldR > 0) && Number(m.r) > 0) o.oldR = r2(Number(m.r));
  if (Number(m.wc) > 0) o.oldWc = r2(Number(m.wc)); else if (!(o.oldWc > 0) && Number(m.w) > 0) o.oldWc = r2(Number(m.w));
  if (!pk) { o.oldR = o.oldR2; o.oldWc = o.oldW; }   // khula item: ek hi rate
  o.mem = 1;
  return o;
}
const nafaPct = (a, b) => b > 0 && a > 0 ? Math.round((a / b - 1) * 1000) / 10 : null;
// cost ya mode badle to rates dobara (wMode: 'old' | % number | 'manual'; rMode: 'old' | 'manual')
// v2.4.5: bechne ke rate POORE RUPEE (upar ki taraf, nafa kam na ho); khareed mamooli badle (1 rupee / 0.5% se kam) to PURANE rate hi
const upR = v => { v = Number(v) || 0; const u = Math.ceil(v - 0.005); return v > 0 && (u - v) / v <= 0.01 ? u : r2(v); };   // 1% se zyada barhe (sasti cheez) to paise rahen
const tinyCost = l => l.oldCost > 0 && Math.abs(effCost(l) - l.oldCost) < Math.min(1, l.oldCost * 0.005);
function recalc(l) {
  const c = effCost(l), pk = packOf(l);
  if (!(c > 0)) return;
  const same = tinyCost(l) || (l.oldCost > 0 && c < l.oldCost);   // v2.10: khareed KAM ho to bhi purane rate (app khud kam nahi karti)
  // v2.508.0 (malik 14 Dec: 'purchase dalte hue app khud rate change na kare · mazdoori par khareed badle, neeche wala nahi'): mode 'old' = POS ka rate WAHI,
  //   khareed / mazdoori / kiraya kuch bhi badle. Purane nafa % se barhana sirf ↺ chip ('pn') ya % chips (malik ka apna hukum).
  const K = m => m === 'old', PN = m => m === 'old' || m === 'pn', S = m => K(m) || same;
  // v2.19: char alag taraf — W/PCS (wMode) · W/CTN (wcMode) · R/PCS (rMode) · R/CTN (rcMode). CTN wala khali ho to PCS ke peeche chalta hai (purane draft)
  const wp = l.wMode, wc = l.wcMode ?? l.wMode, rp = l.rMode, rc = l.rcMode ?? l.rMode;
  const oW = l.oldCost > 0 && l.oldW > 0, oWc = l.oldCost > 0 && wcBase(l) > 0, oR = l.oldCost > 0 && l.oldR > 0;
  if (PN(wp) && oW) l.wpcs = S(wp) ? r2(l.oldW) : upR(c * (l.oldW / l.oldCost));
  else if (typeof wp === 'number') l.wpcs = upR(c * (1 + wp / 100));
  if (pk) {   // v2.98.6: CTN apne purane CTN rate se (pehle W PCS × pack)
    if (PN(wc) && oWc) l.wctn = S(wc) ? ctnOf(wcBase(l), pk) : upR(c * (wcBase(l) / l.oldCost) * pk);
    else if (typeof wc === 'number') l.wctn = upR(c * (1 + wc / 100) * pk);
  } else if ((PN(wp) && oW) || typeof wp === 'number') l.wctn = 0;
  if (PN(rp) && oR) l.rpcs = S(rp) ? r2(pk ? l.oldR2 : l.oldR) : upR(c * ((pk ? l.oldR2 : l.oldR) / l.oldCost));
  else if (typeof rp === 'number') l.rpcs = upR(c * (1 + rp / 100));
  if (pk) {
    if (PN(rc) && oR) l.rctn = S(rc) ? ctnOf(l.oldR, pk) : upR(c * (l.oldR / l.oldCost) * pk);
    else if (typeof rc === 'number') l.rctn = upR(c * (1 + rc / 100) * pk);
  } else if ((PN(rp) && oR) || typeof rp === 'number') l.rctn = 0;
  if (!pk && l.one) { if (!l.wcOwn) l.wctn = r2(l.wpcs); if (!l.rcOwn) l.rctn = r2(l.rpcs); }   // v2.4.2: 1 ctn = 1 pcs
}
// ---------- v2.19: NAFA CHIPS — W/CTN · W/PCS · R/CTN · R/PCS alag alag ----------
const W_PCT = [1, 1.25, 1.5, 2, 3, 4, 5], R_PCT = [5, 10, 15, 20], PCT_CHIPS = [0.5, 1, 1.5, 2, 3];
const modeOf = (l, side) => side === 'wp' ? l.wMode : side === 'wc' ? (l.wcMode ?? l.wMode) : side === 'rp' ? l.rMode : (l.rcMode ?? l.rMode);
function setMode(l, side, v) {          // sirf ek taraf badle — baqi teen ki maujooda halat pehle pakki
  if (l.wcMode == null) l.wcMode = l.wMode;
  if (l.rcMode == null) l.rcMode = l.rMode;
  if (side === 'wp') l.wMode = v; else if (side === 'wc') l.wcMode = v; else if (side === 'rp') l.rMode = v; else l.rcMode = v;
}
const allModes = (l, v) => { l.wMode = v; l.wcMode = v; l.rMode = v; l.rcMode = v; };
function nafaNow(l, side) {             // abhi ka asal nafa % (khane mein jo rate hai us ke hisaab se)
  const c = effCost(l), pk = packOf(l); if (!(c > 0)) return null;
  const v = side === 'wp' ? Number(l.wpcs) : side === 'rp' ? Number(l.rpcs) : side === 'wc' ? (pk ? Number(l.wctn) / pk : 0) : (pk ? Number(l.rctn) / pk : 0);
  return v > 0 ? Math.round((v / c - 1) * 1000) / 10 : null;
}
// v2.96.2: chips ab DO line — Wholesale (Ctn + Pcs ek saath) aur Parchoon (Ctn + Pcs ek saath), rate ke khanon ke neeche
const grpSides = (l, grp) => { const pk = packOf(l); return grp === 'w' ? (pk ? ['wc', 'wp'] : ['wp']) : (pk ? ['rc', 'rp'] : ['rp']); };
function chipRow(l, ix, grp, idp = 'ppRc') {
  if (!l) return '';
  const sides = grpSides(l, grp), list = grp === 'w' ? W_PCT : R_PCT, ms = sides.map(sd => modeOf(l, sd)), m = ms.every(x => x === ms[0]) ? ms[0] : null;
  const ns = sides.map(sd => nafaNow(l, sd)).filter(n => n != null);
  const nTxt = !ns.length ? '' : Math.max(...ns) - Math.min(...ns) < 0.15 ? ns[0] + '%' : ns.join('% · ') + '%';
  return `<div class="rate-chips rc-inline" id="${idp}${grp}${ix}"><div class="rc-row"><span class="rc-lab">${grp === 'w' ? 'Wholesale' : 'Parchoon'}${nTxt ? `<i class="${Math.min(...ns) < 0 ? 'neg' : ''}">abhi ${nTxt}</i>` : ''}</span><span class="rc-set">${list.map(p => `<button type="button" class="rc${m === p ? ' on' : ''}" data-pp-rch="${ix}|${grp}|${p}">${p}%</button>`).join('')}${grp === 'r' && mrpOf(l) > 0 && canRetail() ? `<button type="button" class="rc rc-mrp${Math.abs((Number(l.rpcs) || 0) - mrpOf(l)) < 0.005 ? ' on' : ''}" data-pp-r2m="${ix}" title="Parchoon = Retail">🏷 = Retail ${num(mrpOf(l))}</button>` : ''}</span></div></div>`;   // v2.99.74: ek tap parchoon = retail
}
// v2.98.6: rate kahan se aaye — POS bill ke apne / POS mein haath se badle (yaad chhor di)
const srcChip = l => l.posHand ? '<div class="pp-src hand">✋ POS mein badla gaya — POS rate liye</div>' : l.src === 'bill' ? '<div class="pp-src bill">🧾 POS bill ke rate — bilkul POS jaise</div>' : l.src === 'pos' ? `<div class="pp-src bill">🧾 POS ke maujooda rate${posAge()}</div>` : l.mem ? '<div class="pp-src">📌 Abhi app se bheje rate (POS mein lag rahe hain)</div>' : '';
function posAge() {   // PC (sync-stock) kuch badle to likhta hai, warna ghante mein ek dafa — 70 min se purana = PC ka sync ruka hua
  try { const t = saleStock().syncedAt?.(BILL_BRANCH) || 0; if (!t) return ''; const m = Math.round((Date.now() - t) / 60000); return m > 70 ? ` · ⚠️ PC se ${m < 120 ? m + ' min' : Math.round(m / 60) + ' ghante'} se rate nahi aaye (PC / sync-stock check karein)` : ''; } catch { return ''; }
}
const allOldOf = l => ['wp', 'wc', 'rp', 'rc'].every(sd => modeOf(l, sd) === 'pn');   // v2.508.0: ↺ = purana nafa % ('pn'); 'old' = POS rate wahi
const oldBtn = (l, ix, idp = 'ppRc') => l.oldCost > 0 ? `<button type="button" class="rc-old${allOldOf(l) ? ' on' : ''}" id="${idp}Old${ix}" data-pp-rold="${ix}" title="Purana nafa" aria-label="Purana nafa">↺</button>` : '';
function rateChipsHTML(l, ix, idp = 'ppRc') {   // jaanch khirki: dono line ek dabbe mein
  if (!l) return '';
  return `<div class="rate-chips" id="${idp}${ix}"><div class="rc-head"><small>Nafa chips · naye khareed ke upar</small>${oldBtn(l, ix, idp + 'H')}</div>${chipRow(l, ix, 'w', idp + 'J')}${chipRow(l, ix, 'r', idp + 'J')}</div>`;
}
function paintChips(ix) {
  const l = cart[ix]; if (!l) return;
  for (const g of ['w', 'r']) { const b = document.getElementById('ppRc' + g + ix); if (b) b.outerHTML = chipRow(l, ix, g, 'ppRc'); const c = document.getElementById('ppCb' + g + ix); if (c) c.outerHTML = chipRow(l, ix, g, 'ppCb'); }   // v2.121.0: neeche ki patti bhi
  const o = document.getElementById('ppRcOld' + ix); if (o) o.classList.toggle('on', allOldOf(l));
  const o2 = document.getElementById('ppCbOld' + ix); if (o2) o2.classList.toggle('on', allOldOf(l));
  const j = document.getElementById('jcRc' + ix); if (j) j.outerHTML = rateChipsHTML(l, ix, 'jcRc');
}
const pctChipsHTML = () => `<div class="mchips pct-chips" id="ppPctChips"><small>+% jaldi:</small>${PCT_CHIPS.map(p => `<button type="button" class="rc${Number(pct) === p ? ' on' : ''}" data-pp-pctc="${p}">${p}%</button>`).join('')}</div>`;
function keepScan(el) {   // scan box upar nazar rahe; nayi line uske neeche — dono dikhein to screen na hile
  const sb = document.getElementById('search'); if (!el || !sb) return;
  const sl = el.closest?.('.bqk-cl'); if (sl) { slimShow(sl); return; }   // v2.603.0: patli lines mein nayi line neeche ke button ke peeche na khule
  const r = el.getBoundingClientRect(), s = sb.getBoundingClientRect(), vh = window.innerHeight || 800;
  if (r.top >= 0 && r.bottom <= vh && s.top >= 0 && s.bottom <= vh) return;
  window.scrollTo({ top: Math.max(0, (window.scrollY || 0) + s.top - 8), behavior: 'smooth' });
}
let ppAddAt = 0, ppScrolled = 0;
let openKey = '', lineView = 'one', lineFilter = 'all';
// v2.120.0: 📊 TABLE (POS jaisi) — har item ek qatar, sab khane ek nazar mein; naam par tap = neeche poora card. ⋮ se Card view wapas. Upar ka form chhota (patti), tap = khule.
let ppView = (() => { try { const v = localStorage.getItem('sam-pp-view'); return ['grid', 'rows', 'card'].includes(v) ? v : 'auto'; } catch { return 'auto'; } })(), hdOpen = false, selKey = '';
const canGrid = () => { try { return typeof window.ntCan !== 'function' || window.ntCan('pur.grid'); } catch { return true; } };
// v2.121.0: auto = PC (≥900px) table, phone compact lines (☰). Card = purana.
const CBAR_ON = false;   // v2.287.0 (malik 15 Nov: 'neeche ki patti khatam — upar daayein ek % chip, godam item ke andar'): phone ki neeche wali chips patti BAND
const JZ_PAGE = false;   // v2.286.0: 🤖 'Bill ki jaanch' ka alag page BAND (malik) — AI ke items seedhe bill ki list mein, har item par 📌 yaad / ❓ yaad nahi
// v2.320.0 (malik 18 Nov: 'yahan mobile jaisa ka option bhi three dots mein'): PC par ⋮ '📱 Mobile jaisa' = phone wali screen (pp-cmp, rows) — sirf is PC par (sam-pp-mob), default POS jaisa
let ppMob = (() => { try { return localStorage.getItem('sam-pp-mob') === '1'; } catch { return false; } })();
const isPcW = () => { try { return window.innerWidth >= 1100; } catch { return false; } };
const posMode = () => isPcW() && !ppMob;   // v2.247.0 (malik 13 Nov: 'PC par purchase screen POS software jaisi — same fonts, same rang, purani screen nahi')
const bqRows = () => { try { return !posMode() && window.innerWidth < 900 && bqSlim(); } catch { return false; } };   // v2.603.0: phone par bill check = hamesha patli lines (⋮ ka purana Table / Card chunao ise bara na kare)
const viewNow = () => posMode() ? 'grid' : bqRows() ? 'rows' : !canGrid() ? 'card' : ppView === 'auto' ? (!ppMob && window.innerWidth >= 900 ? 'grid' : 'rows') : ppView;
const isGrid = () => viewNow() === 'grid';
const isRows = () => viewNow() === 'rows';   // v2.96.4: CHHOTI PATTI — sirf ek item khula (openKey), 'all' = sab khule; filter all | warn | chg
let posX = false;
let wAll = (() => { try { return Number(localStorage.getItem('sam-pp-wall')) || 0; } catch { return 0; } })();
let wPc = (() => { try { const v = localStorage.getItem('sam-pp-wallp'); return v == null ? wAll : Number(v) || 0; } catch { return wAll; } })();
const wPut = l => { if (wAll > 0) l.wcMode = wAll; else if (l.wcMode == null) l.wcMode = l.wMode; if (wPc > 0) l.wMode = wPc; if (wAll > 0 || wPc > 0) recalc(l); };
// v2.477.0 (malik: 'upar discount aur mazdoori ke small chips — sab items par taqseem'): W % ke saath do chhote chips, dabao = neeche khana
const xChipHTML = k => { const d = k === 'd', kr = k === 'k', v = Number(d ? disc : kr ? kir : xtra) || 0, on = xOpen === k;   // v2.508.0: k = 🚚 kiraya · khali = sirf nishan (jagah)
  return `<span class="pp-wbox pp-xbox"><button type="button" class="pp-xchip ${d ? 'dc' : kr ? 'kr' : 'mz'}${v > 0 ? ' is-in' : ' e'}" data-pp-xchip="${k}" title="${d ? 'Discount — sab items se minus' : kr ? 'Kiraya (humne diya) — khareed mein plus, party ke khate mein NAHI' : 'Mazdoori — sab items par plus (party ke khate mein bhi)'}" aria-label="${d ? 'Discount' : kr ? 'Kiraya' : 'Mazdoori'}">${d ? '➖' : kr ? '🚚' : '👷'}${v > 0 ? ' ' + num(v) : ''}</button>${on ? `<div class="pp-wdrop pp-xdrop"><small>${d ? '➖ Discount Rs' : kr ? '🚚 Kiraya Rs (humne diya)' : '👷 Mazdoori Rs'}</small><div class="pp-wown"><input id="ppXin" type="number" min="0" step="any" inputmode="decimal" enterkeyhint="done" ${d ? 'data-pp-disc' : kr ? 'data-pp-kir' : 'data-pp-xtra'}="1" value="${v || ''}" placeholder="0"><button type="button" data-pp-xok="1">✓</button></div><button type="button" class="pp-woff" data-pp-xclr="${k}"><b>✕ Hatao</b><i></i></button><em>${d ? 'Har item ki khareed se raqam ke hisaab se minus' : kr ? 'Har item ki khareed mein plus — party ke khate mein pehle wali raqam (POS bill par utna discount)' : 'Har item ki khareed mein plus — party ke khate mein bhi judti hai'}</em></div>` : ''}</span>`; };
const xSync = t => { const a = t.dataset.ppDisc != null ? 'ppDisc' : t.dataset.ppKir != null ? 'ppKir' : 'ppXtra'; document.querySelectorAll(a === 'ppDisc' ? '[data-pp-disc]' : a === 'ppKir' ? '[data-pp-kir]' : '[data-pp-xtra]').forEach(i => { if (i !== t) i.value = t.value; }); };
document.addEventListener('click', e => {
  const c = e.target.closest?.('[data-pp-xchip]');
  if (c) { xOpen = xOpen === c.dataset.ppXchip ? '' : c.dataset.ppXchip; wOpen = false; rerender(); if (xOpen) setTimeout(() => { const i = $('ppXin'); if (i) { i.focus(); i.select?.(); } }, 30); return; }
  const x = e.target.closest?.('[data-pp-xclr]');
  if (x) { if (x.dataset.ppXclr === 'd') disc = 0; else if (x.dataset.ppXclr === 'k') kir = 0; else { xtra = 0; xtraName = ''; } xOpen = ''; xtraApply(); keepDraft(); rerender(); return; }
  if (e.target.closest?.('[data-pp-xok]')) { xOpen = ''; keepDraft(); rerender(); return; }
  if (xOpen && !e.target.closest?.('.pp-xdrop')) { xOpen = ''; if (document.querySelector('[data-pp-root]')) { keepDraft(); rerender(); } }
});
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target?.id === 'ppXin') { e.preventDefault(); e.stopPropagation(); xOpen = ''; keepDraft(); rerender(); } }, true);
let wOpen = false;   // v2.288.0 (malik: 'alag tab nahi — chips neeche ki taraf khulein'): ％ chip ke neeche patti
const W_PCTS = [1, 1.25, 1.5, 2, 2.5, 3, 4, 5];
let wLast = (() => { try { return Number(localStorage.getItem('sam-pp-wlast')) || 1; } catch { return 1; } })();
// v2.289.0 (malik ki tasveer: chamakta gol button + on/off switch · 'chaurai ki bajaye neeche ki taraf aaye aur percentage likha ho'): button ke NEECHE seedhi (ek ke neeche ek) list
const wDropHTML = side => { const wAllX = side === 'p' ? wPc : wAll; return `<div class="pp-wdrop" role="listbox">${W_PCTS.map(v => `<button type="button" class="${wAllX === v ? 'is-in' : ''}" data-pp-wset="${v}"><b>${v}%</b><i>${wAllX === v ? '✓' : ''}</i></button>`).join('')}
    <div class="pp-wown"><input id="ppWown" type="number" min="0" step="any" inputmode="decimal" placeholder="apna %" value="${wAllX > 0 && !W_PCTS.includes(wAllX) ? wAllX : ''}"><button type="button" data-pp-wset="own">✓</button></div>
    <button type="button" class="pp-woff${wAllX > 0 ? '' : ' is-in'}" data-pp-wset="0"><b>Band</b><i>${wAllX > 0 ? '' : '✓'}</i></button></div>`; };
document.addEventListener('click', e => {
  if (e.target.closest?.('[data-pp-wsw]')) { wOpen = false; wAllSet(wAll > 0 ? 0 : wLast); return; }   // switch = on / off (aakhri % yaad)
  { const c = e.target.closest?.('[data-pp-wchip]'); if (c) { const v = c.dataset.ppWchip; wOpen = wOpen === v ? '' : v; xOpen = ''; rerender(); return; } }
  const w = e.target.closest?.('[data-pp-wset]');
  if (!w) { if (wOpen && !e.target.closest?.('.pp-wdrop')) { wOpen = false; if (document.querySelector('[data-pp-root]')) rerender(); } return; }
  const v = w.dataset.ppWset === 'own' ? Number($('ppWown')?.value) || 0 : Number(w.dataset.ppWset) || 0;
  const sd = wOpen; wOpen = false; wAllSet(v, sd === 'c' || sd === 'p' ? sd : '');
});
function wAllSet(p, side) {
  if (side) { const v = p > 0 ? p : 0; if (side === 'p') wPc = v; else wAll = v; try { localStorage.setItem(side === 'p' ? 'sam-pp-wallp' : 'sam-pp-wall', String(v)); } catch {} cart.forEach(l => { if (v > 0) setMode(l, side === 'p' ? 'wp' : 'wc', v); recalc(l); }); keepDraft(); rerender(); return; }
  wAll = wPc = p > 0 ? p : 0; try { localStorage.setItem('sam-pp-wall', String(wAll)); localStorage.setItem('sam-pp-wallp', String(wAll)); } catch {}
  if (wAll > 0) { wLast = wAll; try { localStorage.setItem('sam-pp-wlast', String(wLast)); } catch {} }
  if (wAll > 0) { cart.forEach(l => { l.wMode = wAll; l.wcMode = wAll; recalc(l); }); keepDraft(); }
  rerender(); notice(wAll > 0 ? `Wholesale +${wAll}% sab items par (CTN + PCS) — naye item par bhi khud` : 'Wholesale % band — rate haath se');
}
let posJn = -1;
function posJ() {
  jView = 'list'; jIx = -1;
  const d = $('dialog'); try { if (d && d.open) d.close(); } catch {}
  rerender();
}
// ---------- v2.590.0: 🔗 SAME ITEM = EK LINE (malik 27 Dec, rocket pamper wala bill: 'agar same items ho to ikatthe aa sakein') ----------
//   Bill ki kai lines (size alag likhe) POS ke EK item par, khareed rate ek, godam ek (ya khali) = ek line, ginti jama. aiRows ki har row wahi rehti hai —
//   har naam ki yaad apni: jama hui rows ka key = wohi line, r.pt = us row ka apna hissa {c ctn, p pcs}. '✂️ Alag karo' = wapas alag (l.alg 1 = khud dobara
//   nahi jurti, 🔗 chip se). Haath se jori line (AI ki row nahi) kabhi khud nahi jurti — dohri entry chhup na jaye. Sirf ginti, AI nahi.
let mgOpen = '';
const rowsOf = l => (aiRows || []).filter(r => !r.skip && r.key === l.k);
const lineAt = r => (r && r.key && cart.find(l => l.k === r.key)) || null;
const ptOf = l => ({ c: Number(l.ctn) || 0, p: Number(l.pcs) || 0 });
const ptPcs = (l, t) => r3((Number(t && t.c) || 0) * packOf(l) + (Number(t && t.p) || 0));
const mgSet = (l, q) => { const pk = packOf(l); l.ctn = pk ? Math.floor(q / pk + 1e-9) : 0; l.pcs = pk ? r3(q - l.ctn * pk) : r3(q); };
function mgWhy(a, b) {   // '' = jur sakti hain, warna wajah
  if (a === b || String(a.id) !== String(b.id)) return 'alag item';
  const ga = Number(a.godam) || 0, gb = Number(b.godam) || 0, ca = Number(a.costP) || 0, cb = Number(b.costP) || 0, qa = linePcs(a), qb = linePcs(b), d = Math.abs(ca - cb);
  if (ga && gb && ga !== gb) return 'godam alag';
  if (!(ca > 0 && cb > 0)) return 'rate khali';
  if (d > 0.01 && !(d * Math.min(qa, qb) <= 1 && d <= ca * 0.001)) return 'rate alag';
  if (!(qa > 0 && qb > 0)) return 'ginti khali';
  if (a.kul > 0 || b.kul > 0 || !!a.one !== !!b.one) return 'ginti alag';
  return '';
}
function mgJoin(a, b) {   // b -> a (a ke rate / godam rehte hain)
  const ra = rowsOf(a), rb = rowsOf(b), qa = linePcs(a), qb = linePcs(b), ca = Number(a.costP) || 0, cb = Number(b.costP) || 0;
  if (ra.length === 1) ra[0].pt = ptOf(a);
  if (rb.length === 1) rb[0].pt = ptOf(b);
  for (const r of rb) r.key = a.k;
  a.ctn = r3((Number(a.ctn) || 0) + (Number(b.ctn) || 0)); a.pcs = r3((Number(a.pcs) || 0) + (Number(b.pcs) || 0));
  if (ca !== cb && qa + qb > 0) { a.costP = r4((qa * ca + qb * cb) / (qa + qb)); recalc(a); }
  if (!Number(a.godam)) a.godam = Number(b.godam) || 0;
  if (selKey === b.k) selKey = a.k;
  if (openKey === b.k) openKey = a.k;
  cart.splice(cart.indexOf(b), 1);
}
function mgAll(nk) {   // jitni jur sakti hain sab jodo; nk = abhi bani line (us ke bajaye purani line ke rate / godam rahein)
  if (!aiRows) return 0;
  let n = 0;
  for (;;) {
    const L = cart.filter(l => !l.alg && rowsOf(l).length); let h = null;
    for (let i = 0; i < L.length && !h; i++) for (let j = i + 1; j < L.length; j++) if (!mgWhy(L[i], L[j])) { h = [L[i], L[j]]; break; }
    if (!h) break;
    if (nk && h[0].k === nk) mgJoin(h[1], h[0]); else mgJoin(h[0], h[1]);
    n++;
  }
  if (n) cartBillOrder();
  return n;
}
function mgSplit(l, only, alg) {   // only = sirf yeh row bahar (item badalna) · warna sab rows apni apni line par
  const R = rowsOf(l); if (R.length < 2) return false;
  let at = cart.indexOf(l);
  const own = only ? 0 : Math.min(ptPcs(l, R[0].pt), linePcs(l));   // aap ne ginti kam ki ho to pehli line pehle bharti hai, minus kabhi nahi
  for (const r of only ? [only] : R.slice(1)) {
    const t = r.pt || { c: 0, p: 0 }, x = { ...l, k: newKey(), billName: String(r.ai?.name || '').slice(0, 60) }, have = linePcs(l), want = Math.min(ptPcs(l, t), Math.max(0, r3(have - own)));
    if (want === ptPcs(l, t) && (Number(l.ctn) || 0) >= t.c && (Number(l.pcs) || 0) >= t.p) { x.ctn = t.c; x.pcs = t.p; l.ctn = r3((Number(l.ctn) || 0) - t.c); l.pcs = r3((Number(l.pcs) || 0) - t.p); }
    else { mgSet(x, want); mgSet(l, r3(have - want)); }
    if (alg) x.alg = 1;
    r.key = x.k; delete r.pt; cart.splice(++at, 0, x);
  }
  if (alg) l.alg = 1;
  const left = rowsOf(l); if (left.length === 1) { delete left[0].pt; l.billName = String(left[0].ai?.name || '').slice(0, 60); }
  if (mgOpen === l.k) mgOpen = '';
  cartBillOrder();
  return true;
}
const mgOff = () => { for (const l of [...cart]) mgSplit(l); };   // sab alag — AI ki lines dobara jaanchne se pehle (baad mein mgAll)
const mgN = () => cart.reduce((n, l) => n + Math.max(0, rowsOf(l).length - 1), 0);
const mgMate = l => rowsOf(l).length ? cart.find(x => x !== l && String(x.id) === String(l.id) && rowsOf(x).length) || null : null;
const ptTxt = (l, t) => packOf(l) && Number(t.c) ? `${num(t.c)} ${esc(l.cName || 'Ctn')}${Number(t.p) ? ' + ' + num(t.p) : ''}` : `${num(ptPcs(l, t))} ${esc(l.uName || 'Pcs')}`;
const mgSum = (l, R) => { const c = packOf(l) > 0 && R.every(r => Number(r.pt?.c) > 0 && !Number(r.pt?.p)); return R.map(r => num(c ? r.pt.c : ptPcs(l, r.pt))).join(' + ') + ' ' + esc(c ? l.cName || 'Ctn' : l.uName || 'Pcs'); };
function jAtMap() {   // line -> pehli row ka number + sab se kharab rang (jama hui line par)
  const at = new Map(), cf = new Map(), no = [], w = { g: 1, y: 2, r: 3 };
  (aiRows || []).forEach((r, ix) => {
    if (r.skip) return; if (!r.key) { no.push(ix); return; }
    if (!at.has(r.key)) at.set(r.key, ix);
    const c = r.j?.conf || ''; if ((w[c] || 0) > (w[cf.get(r.key)] || 0)) cf.set(r.key, c);
  });
  return { at, cf, no };
}
const yOf = r => r.learn === 'ok' || r.learn === 'pehle se' || (r.mem && !r.memFz) ? ['ok', '📌 Yaad hai'] : r.memFz ? ['fz', '📌 Milta julta'] : ['no', '❓ Yaad nahi'];
const mgPanel = (l, R) => {
  const off = r3(linePcs(l) - R.reduce((n, r) => n + ptPcs(l, r.pt), 0));
  return `<div class="pp-mgp">${R.map(r => { const y = yOf(r); return `<div class="pp-mgr"><button type="button" class="pp-jt ${y[0]}" data-pp-pick="${aiRows.indexOf(r)}" title="Item badlein">${y[1]} ✏️</button><b>${esc(r.ai.name || '—')}</b><small>${ptTxt(l, r.pt)} · Rs ${num(r2(ptPcs(l, r.pt) * (Number(l.costP) || 0)))}</small></div>`; }).join('')}${off ? `<small class="pp-mgn">Ginti aap ne badli (bill se ${off > 0 ? '+' : ''}${num(off)} ${esc(l.uName || 'Pcs')})</small>` : ''}<button type="button" class="pp-mgo" data-pp-mgx="${esc(l.k)}">✂️ Alag karo</button></div>`;
};
function jTagHTML(l, tools, info) {   // v2.286.0: har AI item ke neeche — 📌 yaad / 📌 milta julta / ❓ yaad nahi + bill par likha naam (dabao = item badlo) · v2.590.0: info = phone par poori line (bill ka naam · 1 CTN = · pehle), kai lines jama = 🔗 chip
  const R = aiRows && !posMode() ? rowsOf(l) : [];
  if (!R.length) return tools ? `<div class="pp-jl"><small${info ? ' class="pp-inf"' : ''}>${info || ''}</small>${tools}</div>` : '';
  const many = R.length > 1, y = R.map(yOf), w = y.find(x => x[0] === 'no') || y.find(x => x[0] === 'fz') || y[0], mt = many ? null : mgMate(l), why = mt ? mgWhy(l, mt) : '';
  const nm = many ? `🔗 ${mgSum(l, R)}` : 'bill: ' + esc(R[0].ai.name || '—');
  const chip = many ? `<button type="button" class="pp-jt pp-mgc ${w[0]}" data-pp-mg="${esc(l.k)}" aria-expanded="${mgOpen === l.k}" title="Bill ki alag alag lines dekhein">🔗 ${R.length} line jama ${mgOpen === l.k ? '▴' : '▾'}</button>`
    : `<button type="button" class="pp-jt ${w[0]}" data-pp-pick="${aiRows.indexOf(R[0])}" title="Item badlein">${w[1]} ✏️</button>${mt && !why ? `<button type="button" class="pp-jt pp-mgj" data-pp-mgj="${esc(l.k)}" title="Same item — ek line mein jama">🔗 Jama</button>` : ''}`;
  const hint = mt && why ? ` · <i>yehi item 2 jagah (${esc(why)})</i>` : '';
  return (info ? `<div class="pp-in"><b>${nm}</b>${hint} · ${info}</div>` : '') + `<div class="pp-jl">${chip}${info ? '' : `<small>${nm}${hint}</small>`}${tools || ''}</div>` + (many && mgOpen === l.k ? mgPanel(l, R) : '');
}
document.addEventListener('click', e => {
  const b = e.target.closest?.('[data-pp-mg],[data-pp-mgx],[data-pp-mgj]'); if (!b || !aiRows) return;
  const d = b.dataset, l = cart.find(x => x.k === (d.ppMg || d.ppMgx || d.ppMgj)); if (!l) return;
  selKey = l.k;
  if (d.ppMg) { mgOpen = mgOpen === l.k ? '' : l.k; rerender(); return; }
  if (d.ppMgx) { const n = rowsOf(l).length; mgSplit(l, null, true); keepDraft(); rerender(); notice(`✂️ ${n} line alag ho gayin — 🔗 Jama se wapas ek`); return; }
  for (const x of cart) if (String(x.id) === String(l.id)) delete x.alg;
  const n = mgAll(); keepDraft(); rerender(); notice(n ? `🔗 Ek line ban gayi — ${l.name}` : 'Jama nahi hui — rate ya godam alag hai');
});
// v2.590.0: khane ki raqam kabhi na kate — lambi ho to usi khane ki likhai chhoti (phone ki patli lines)
let fitT = 0;
function fitRows() {
  cancelAnimationFrame(fitT);
  fitT = requestAnimationFrame(() => {
    const L = [...document.querySelectorAll('#list .pp-pur .pp-k input')]; if (!L.length) return;
    for (const i of L) if (i.style.fontSize) i.style.fontSize = '';
    const cs = getComputedStyle(L[0]), fs = parseFloat(cs.fontSize) || 13, pad = (parseFloat(cs.paddingLeft) || 0) + (parseFloat(cs.paddingRight) || 0), cx = document.createElement('canvas').getContext('2d');
    cx.font = `800 ${fs}px ${cs.fontFamily}`;
    const d0 = Math.max(...'0123456789'.split('').map(x => cx.measureText(x).width)), dt = cx.measureText('.').width;
    const M = L.map(i => { const v = String(i.value || ''), n = (v.match(/\d/g) || []).length; return [i, i.clientWidth - pad - 3, n * d0 + (v.length - n) * dt]; });
    for (const [i, room, need] of M) if (room > 10 && need > room) i.style.fontSize = Math.max(9.5, Math.floor(fs * room / need * 10) / 10) + 'px';
  });
}
document.addEventListener('input', e => { if (e.target?.closest?.('#list .pp-pur .pp-k')) fitRows(); });
window.addEventListener('resize', fitRows);
try { document.fonts?.ready?.then(fitRows); } catch {}
const jnDiv = ix => { const r = aiRows[ix], A = aiNum(r.ai); return `<div class="pp-jnr" data-pp-jn="${ix}"><button type="button" class="pp-jnb" data-pp-jn-pick="${ix}">❓ ${esc(r.ai.name || 'naam nahi parha')} — item chunein</button><small>${A.total ? 'Rs ' + num(A.total) : ''}</small><button type="button" class="pp-jnx" data-pp-jn-skip="${ix}" aria-label="Yeh line chhoro">✕</button></div>`; };
function posJrow() { if (!aiRows) return null; if (posJn >= 0 && aiRows[posJn] && !aiRows[posJn].key && !aiRows[posJn].skip) return aiRows[posJn]; return aiRows.find(r => !r.skip && r.key === selKey) || aiRows.find(r => !r.skip) || null; }
function posJpaint() {
  const b = $('ppPosPat'); if (!b || !aiRows) return; const r = posJrow(); if (!r) return;
  jPattiPaint(r, b);
  const w = $('ppPosWhy'); if (w) w.innerHTML = r.key ? (r.j && r.j.why && r.j.why.length ? (r.j.conf === 'g' ? '🟢 ' : r.j.conf === 'y' ? '🟡 ' : '🔴 ') + r.j.why.slice(0, 2).join(' · ') : '') : '🔴 Item nahi mila: <b>' + esc(r.ai.name || '') + '</b> — naam par click / Enter kar ke chunein';
  const ml = posMode() ? lineAt(r) : null, MR = ml ? rowsOf(ml) : [], mt = ml && MR.length === 1 ? mgMate(ml) : null;
  if (w && ml && MR.length > 1) w.insertAdjacentHTML('afterbegin', `<button type="button" data-pp-mgx="${esc(ml.k)}">✂️ Alag karo</button> 🔗 <b>${MR.map(x => esc(x.ai.name || '—') + ' ' + ptTxt(ml, x.pt)).join(' + ')}</b> · `);
  else if (w && mt && !mgWhy(ml, mt)) w.insertAdjacentHTML('afterbegin', `<button type="button" data-pp-mgj="${esc(ml.k)}">🔗 Same item jama karo</button> `);
}
function posJbar() {
  if (!aiRows) return '';
  const k = jCounts(), fmt = billFmtOf(supplier), { mine, bill } = jBillTotals(), no = aiRows.filter(r => !r.skip && !r.key).length;
  const ask = !(aiFmtAuto && !jForceAsk) && !(fmt && fmt.q && !jForceAsk);
  const sup = aiBillInfo?.supplier && !supplier && rankOf ? (rankOf(partiesOf(), aiBillInfo.supplier, 1)[0] || null) : null;
  return `${billPics.length ? '<div class="pp-pospat" id="ppPosPat" data-pp-pic="0" title="Poori tasveer"><div class="jc-mark"></div></div>' : ''}
    <div class="pp-posj"><span>🤖 <b>${k.all}</b> lines · 🟢 ${k.g} · 🟡 ${k.y} · 🔴 ${k.r}${no ? ' · ❓ ' + no + ' ka item nahi mila' : ''}</span>${bill ? `<span>${farqHTML(bill, mine)}</span>` : ''}
      ${ask ? `<span class="pp-posask"><b>Bill par ginti:</b> <button type="button" data-pp-fmt="pcs">PCS</button><button type="button" data-pp-fmt="ctn">CTN</button><button type="button" data-pp-fmt="both">Dono</button></span>` : `<span>📐 ${jModeName(aiFmtAuto && !jForceAsk ? aiFmtAuto : fmt.q)} <button type="button" data-pp-fmt="ask">badlein</button></span>`}
      ${sup ? `<button type="button" data-pp-sup="${esc(sup.id)}">👤 ${esc(sup.name)} lagayein</button>` : ''}<span class="pp-poswhy" id="ppPosWhy"></span></div>`;
}
document.addEventListener('click', e => {
  const a = e.target.closest?.('[data-pp-jn-pick],[data-pp-jn-skip]'); if (!a || !aiRows) return;
  if (a.dataset.ppJnSkip != null) { jSkip(Number(a.dataset.ppJnSkip)); return; }
  posJn = Number(a.dataset.ppJnPick); aiPickForm(posJn);
});
document.addEventListener('focusin', e => { const r = e.target?.closest?.('#list [data-pp-jn]'); if (r && aiRows) { posJn = Number(r.dataset.ppJn); posJpaint(); } else if (e.target?.closest?.('#list .pp-tr[data-pp-sel], #list .pp-cr[data-pp-sel]') && posJn >= 0) { posJn = -1; posJpaint(); } });
function posFit() {
  const tw = document.querySelector('.pp-postw'), L = $('list'), F = $('actions'); if (!tw || !L) return;
  tw.style.maxHeight = ''; tw.style.removeProperty('min-height');
  const r = tw.getBoundingClientRect(), k = r.height / (tw.offsetHeight || 1) || 1;
  const end = L.getBoundingClientRect().bottom + (window.scrollY || 0) * k, fr = F ? F.getBoundingClientRect() : null;
  const lim = fr && fr.height > 4 ? fr.top : window.innerHeight, over = end - lim + 8;
  if (over > 0) tw.style.maxHeight = Math.max(120, Math.round((r.height - over) / k)) + 'px';
  else if (over < -4) tw.style.setProperty('min-height', Math.round((r.height - over) / k) + 'px', 'important');
  const f = tw.querySelector('tr.fresh') || tw.querySelector('tr.sel'); if (f && tw.style.maxHeight) { try { f.scrollIntoView({ block: 'nearest' }); } catch {} }
}
window.addEventListener('resize', () => { if (document.querySelector('.pp-postw')) posFit(); });
document.addEventListener('keydown', e => {
  if (!document.querySelector('.pp-posr') || e.ctrlKey || e.altKey || e.metaKey) return;
  const t = e.target, hits = [...document.querySelectorAll('#list .sale-found [data-pp-add]')];
  if ((e.key === 'Tab' || e.key === 'Enter') && !e.shiftKey && t && t.closest && t.closest('.pp-postw') && t.matches('input')) {
    const tr0 = t.closest('tr'), ins = tr0 ? [...tr0.querySelectorAll('input')] : [];
    if (ins.length && ins[ins.length - 1] === t) { e.preventDefault(); try { t.blur(); } catch {} const q = $('search'); if (q) { q.focus(); try { q.select(); } catch {} } return; }
  }
  if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && t && t.closest && t.closest('.pp-postw') && t.matches('input,select')) {
    const td = t.closest('td'), tr = td && td.closest('tr'); if (!tr) return;
    e.preventDefault();
    const ix = [...tr.children].indexOf(td); let r = tr;
    for (;;) { r = e.key === 'ArrowDown' ? r.nextElementSibling : r.previousElementSibling; if (!r) return; const x = r.classList.contains('pp-tr') && r.children[ix] && r.children[ix].querySelector('input,select'); if (x) { x.focus(); try { x.select && x.select(); } catch {} return; } }
  }
  if (t && t.id === 'search') {
    if ((e.key === 'ArrowDown' || (e.key === 'Enter' && !/^\d{6,}$/.test(String(t.value || '').trim()))) && hits.length) { e.preventDefault(); e.stopPropagation(); hits[0].focus(); }
    return;
  }
  const i = hits.indexOf(t); if (i < 0) return;
  const go = j => { e.preventDefault(); const h = hits[Math.max(0, Math.min(hits.length - 1, j))]; h.focus(); try { h.scrollIntoView({ block: 'nearest', inline: 'nearest' }); } catch {} };
  if (e.key === 'ArrowRight' || e.key === 'ArrowDown') go(i + 1);
  else if (e.key === 'ArrowLeft') go(i - 1);
  else if (e.key === 'ArrowUp' || e.key === 'Escape') { e.preventDefault(); $('search')?.focus(); }
  else if ((e.key === 'Tab' && !e.shiftKey) || e.key === 'Enter') {
    e.preventDefault(); e.stopPropagation(); t.click();
    setTimeout(() => { const r = document.querySelector('.pp-postw tr.sel') || [...document.querySelectorAll('.pp-postw tr.pp-tr')].pop(), x = r && r.querySelector('input'); if (x) { x.focus(); try { x.select(); } catch {} } }, 120);
  }
}, true);
// v2.339.0 (malik 21 Nov, Dell laptop par '📱 Mobile jaisa' screen: 'search mein ↑ ↓ se list · Enter = item neeche bill mein · Tab = naya item (3 number) ·
//   Tab aage, Shift+Tab peeche · khane mein Enter = wapas search'): POS jaisi table wala keyboard (oopar) ab phone wali screen par bhi — SIRF asal keyboard
//   wale PC / laptop par (any-pointer fine + phone ka UA nahi); phone par Enter = agla khana (v2.4.0) pehle jaisa. ↑ ↓ khane mein = raqam nahi badalti (v2.254.0 jaisa).
const kbdPc = () => { try { return matchMedia('(any-pointer: fine)').matches && !/Android|iPhone|iPad|Mobile/i.test(navigator.userAgent || ''); } catch { return false; } };
const kbLines = () => [...document.querySelectorAll('#list .sale-cart .pp-line')];
const kbFields = ln => [...ln.querySelectorAll('input:not([type=hidden]):not([disabled]):not([readonly])')].filter(x => !x.closest('.pp-tl')).concat([...ln.querySelectorAll('select.pp-gsel')]);   // har item: khane, aakhir mein Goda
const kbKey = el => { const a = [...(el?.attributes || [])].find(x => /^data-pp-(?!sel$|line$)/.test(x.name)); return a ? [a.name, a.value] : null; };
function kbGo(el) {   // focus + select; change par list dobara bani ho to wahi khana dobara dhoondo
  if (!el) return;
  const cl = el.closest?.('.bqk-cl:not(.is-in)'); if (cl) slimOpen(Number(cl.dataset.ppLine), true);   // v2.603.0: khana band line mein ho to pehle line khule
  const k = kbKey(el), put = x => { try { x.focus(); if (x.select) x.select(); x.scrollIntoView({ block: 'nearest', inline: 'nearest' }); } catch {} };
  put(el);
  if (k) setTimeout(() => { const a = document.activeElement; if (el.isConnected || (a && a !== document.body && a.isConnected)) return; const y = document.querySelector(`#list .sale-cart [${k[0]}="${CSS.escape(k[1])}"]`); if (y) put(y); }, 40);
}
function kbSearch() { const q = $('search'); if (!q) return; try { q.focus(); q.select(); } catch {} }
function kbNewest() {   // abhi jora hua item (openKey — dobara jora = +1 wala bhi), phir chuna (selKey), warna aakhri — pehla khana
  const L = kbLines(), ln = L.find(x => x.dataset.ppSel === openKey) || L.find(x => x.dataset.ppSel === selKey) || L.find(x => Number(x.dataset.ppLine) === cart.length - 1) || L[L.length - 1];
  const f = ln && kbFields(ln); if (f && f.length) kbGo(f[0]);
}
document.addEventListener('keydown', e => {
  if (!document.querySelector('[data-pp-root]') || document.querySelector('.pp-posr') || e.ctrlKey || e.altKey || e.metaKey || !kbdPc()) return;
  const t = e.target; if (!t || !t.closest) return;
  const hits = [...document.querySelectorAll('#list .sale-found [data-pp-add]')];
  const stop = () => { e.preventDefault(); e.stopImmediatePropagation(); };
  if (t.id === 'search') {
    const v = String(t.value || '').trim();
    if (e.key === 'ArrowDown' && hits.length) { stop(); kbGo(hits[0]); return; }
    if (e.key === 'Enter' && v && hits.length && !/^\d{6,}$/.test(v) && !findByCode(stock().items, v)) { stop(); kbGo(hits[0]); return; }   // pehli Enter = roshni, doosri = jorna (barcode / pakka code = seedha)
    if (e.key === 'Tab' && !e.shiftKey && cart.length) { stop(); kbNewest(); }
    return;
  }
  const hi = hits.indexOf(t);
  if (hi >= 0) {
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') { stop(); kbGo(hits[Math.min(hits.length - 1, hi + 1)]); }
    else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') { stop(); if (hi > 0) kbGo(hits[hi - 1]); else kbSearch(); }
    else if (e.key === 'Escape') { stop(); kbSearch(); }
    else if (e.key === 'Enter') { stop(); t.click(); setTimeout(kbSearch, 60); }   // item bill mein, cursor wapas search (agla item)
    else if (e.key === 'Tab' && !e.shiftKey && cart.length) { stop(); kbNewest(); }
    return;
  }
  const ln = t.closest('#list .sale-cart .pp-line'); if (!ln) return;
  const L = kbLines(), F = L.flatMap(kbFields), i = F.indexOf(t); if (i < 0) return;
  if (e.key === 'Enter') { stop(); try { t.blur(); } catch {} kbSearch(); return; }
  if (e.key === 'Tab') { stop(); const nx = F[i + (e.shiftKey ? -1 : 1)]; if (nx) kbGo(nx); else kbSearch(); return; }
  if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && t.tagName === 'INPUT') {   // raqam kabhi na badle — upar / neeche wale item ka wohi khana
    stop();
    const k = kbKey(t); if (!k) return;
    for (let li = L.indexOf(ln) + (e.key === 'ArrowDown' ? 1 : -1); li >= 0 && li < L.length; li += e.key === 'ArrowDown' ? 1 : -1) { const y = L[li].querySelector(`[${k[0]}]`); if (y) { kbGo(y); return; } }
  }
}, true);
function addItem(it, again = true) {
  ppAddAt = Date.now();
  noteHit(it.id);
  const had = again && [...cart].reverse().find(l => String(l.id) === String(it.id));
  if (had) {   // dobara scan / chunna = +1 Ctn (khula item ho to +1 Pcs)
    if (packOf(had)) had.ctn = (Number(had.ctn) || 0) + 1; else had.pcs = r3((Number(had.pcs) || 0) + 1);
    openKey = had.k; keepDraft(); return { line: had, again: true };
  }
  const o = baseOf(it), pk = Number(it.pack) > 1 ? Number(it.pack) : 0;
  const l = {
    k: newKey(), id: it.id, code: it.code || '', name: it.name, pack: Number(it.pack) || 0, cName: it.cName || 'Ctn', uName: it.uName || 'Pcs',
    godam: (kgOn() && KG.mainGd()) || Number(cart[cart.length - 1]?.godam) || Number(godam) || 0, ctn: pk ? 1 : 0, pcs: pk ? 0 : 1, costP: o.oldCost, ...o,   // v2.310.0: phone par bhi pichhle item wala godam (upar ka godam khana hata)
    wpcs: o.oldW, wctn: pk ? ctnOf(wcBase(o), pk) : 0, rpcs: pk ? o.oldR2 : o.oldR, rctn: pk ? ctnOf(o.oldR, pk) : 0,   // v2.98.6: CTN apna rate
    wMode: 'old', rMode: 'old'
  };
  wPut(l);   // v2.287.0: phone par bhi (upar ka ％ chip)
  cart.push(l); openKey = l.k; selKey = l.k; keepDraft();
  return { line: l, again: false };
}

// ---------- camera / scanner hooks (Sale wale hi; jo screen khule woh apne laga leti hai) ----------
function installHooks() {
  setSaleLineGodamHook(null);   // v2.179.0: purchase mein line ka godam nahi (Sale / WhatsApp ka hook camera par godam chip na dikhaye)
  setSaleDelHook(key => { const i = cart.findIndex(l => l.k === key); if (i < 0) return; cart.splice(i, 1); keepDraft(); rerender(); });
  setSaleCartHook(() => cart.map(l => ({ key: l.k,
    item: { id: l.id, code: l.code, name: l.name, pack: Number(l.pack) || 0, cName: l.cName, uName: l.uName, rate: Number(l.costP) || 0, rate2: Number(l.costP) || 0 },
    pcs: Number(l.pcs) || 0, ctn: Number(l.ctn) || 0 })));
  setSaleFindHook(q => smartSearch(stock().items, q, 12));
  setSaleQtyHook((it, q, key) => {
    const l = (key && cart.find(x => x.k === key)) || [...cart].reverse().find(x => String(x.id) === String(it.id));
    if (!l) return; l.pcs = Number(q.pcs) || 0; l.ctn = Number(q.ctn) || 0; keepDraft(); rerender();
  });
  setSaleScanHook((code, direct) => {
    const it = direct || findByCode(stock().items, code);
    if (!it) return { state: null };
    const r = addItem(it);
    notice(r.again ? `+1 · ${it.name}` : `✓ ${it.name}`);
    const s = $('search'); if (s && s.value) s.value = '';
    rerender();
    return { state: 'added', item: it, line: r.line.k, pcs: Number(r.line.pcs) || 0, ctn: Number(r.line.ctn) || 0 };
  });
}

// ---------- aaj ke app purchase bills ----------
export function ppWatchToday() { try { watchToday(); } catch {} }   // v2.129.0: Purchase list bhi aaj ke app bills sunti hai (card ka status)
export function ppAppStatusOf(entryId) {   // larke ki entry (larka = id) se bana app bill: {status, no, err}
  const p = today.find(x => x.larka === entryId && !['cancelled', 'replaced'].includes(x.status)); if (!p) return null;
  return { status: p.status, no: p.purchaseNo || (p.purchaseId ? String(p.purchaseId) : ''), err: p.error || '', at: p.createdAt || 0 };
}
function watchToday() {
  const d = todayStr();
  if (stopToday && todayDay === d) return;
  if (stopToday) { stopToday(); stopToday = null; }
  if (!cloud?.listenAppPurchases) return;
  todayDay = d;
  stopToday = cloud.listenAppPurchases(d, list => {
    const sigOld = today.map(p => p.id + ':' + p.status + ':' + (p.purchaseNo || p.purchaseId || '')).join('|');
    today = list.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0)); todayErr = '';
    const b = $('ppTodayBtn'); if (b) b.textContent = todayLabel();
    const sigNew = today.map(p => p.id + ':' + p.status + ':' + (p.purchaseNo || p.purchaseId || '')).join('|');
    if (sigNew !== sigOld && today.some(p => p.larka)) { try { rerender(); } catch {} }   // v2.129.0: larke ki entry ke card par status (⏳ / ✅) taza
    if ($('dialog')?.open && $('dialogTitle')?.textContent.startsWith('Aaj ke app purchase')) { const open = [...document.querySelectorAll('#dialogBody details[open]')].length; openToday(); if (open) document.querySelectorAll('#dialogBody details').forEach(d => d.open = true); }
  }, e => { todayErr = e?.message || 'Load nahi hue'; stopToday = null; });
}
const statusText = p => p.status === 'done' ? `✓ POS bill ${esc(p.purchaseNo || '')}${p.editOf ? ' UPDATE ho gaya' : ''}${p.rates ? ' · ' + esc(String(p.rates)) + ' items ke rate lage' : ''}${p.rateError ? ' · <span class="red">rates: ' + esc(p.rateError) + '</span>' : ''}`
  : p.status === 'failed' ? `<span class="red">✕ Nahi bana: ${esc(p.error || '')}</span>`
  : p.status === 'cancelled' ? '<span class="red">✕ Cancel kiya gaya</span>'
  : p.status === 'replaced' ? '↪ Screen par khol kar naya bana diya gaya'
  : p.status === 'posting' ? '… PC bill bana raha hai' : '⏳ PC ka intezar (PC on ho)';
const todayLabel = () => { const w = today.filter(p => p.status === 'new' || p.status === 'posting').length; return `📋 Aaj ke app purchase (${today.length})${w ? ' · ' + w + ' intezar' : ''}`; };
function dlg(title, html) {
  const d = $('dialog'); if (!d) return;
  if (!d._ppClose) { d._ppClose = true; d.addEventListener('close', () => vTmpEnd()); }   // v2.19
  d.classList.remove('search-dialog', 'full-dialog', 'jaanch-dlg');
  $('dialogTitle').textContent = title; $('dialogBody').innerHTML = html;
  if (String(title).startsWith('🤖')) d.classList.add('full-dialog', 'jaanch-dlg');   // v2.38: jaanch kinare se kinare
  if (!d.open) d.showModal();
}
// v1.94: har app purchase par kaam — ✕ par Dobara bhejo / Screen par kholo, ✓ par Edit, ⏳ par Cancel
const mayTouch = p => isOwner() || (p.by === uidOf() && p.date === todayStr());
function billActs(p) {
  if (!mayTouch(p)) return '';
  const b = [];
  if (p.status === 'failed') b.push(`<button type="button" class="got" data-pp-retry="${esc(p.id)}">🔄 Dobara PC ko bhejo</button>`, `<button type="button" data-pp-reopen="${esc(p.id)}">✏️ Screen par kholo</button>`);
  if (p.status === 'cancelled') b.push(`<button type="button" data-pp-reopen="${esc(p.id)}">✏️ Screen par kholo</button>`);
  if (p.status === 'done' && p.purchaseId) b.push(`<button type="button" data-pp-editdone="${esc(p.id)}">✏️ Edit (POS bill ${esc(p.purchaseNo || '')})</button>`);
  if (p.status === 'new') b.push(`<button type="button" class="danger" data-pp-cancel="${esc(p.id)}">✕ Cancel</button>`);
  return b.length ? `<div class="pp-bill-acts">${b.join('')}</div>` : '';
}
// ✕/cancel wala bill screen par — NAYA bill (edit nahi); rates wahi jo bheje the
function loadFromJob(p) {
  const s = stock();
  if (!s.loaded) return 'Items abhi load ho rahe hain — thori der baad dobara dabayein.';
  const miss = [], next = [];
  for (const x of p.lines || []) {
    const it = s.items.find(r => String(r.id) === String(x.id));
    if (!it) { miss.push(x.name); continue; }
    const o = oldOf(it), pk = Number(it.pack) > 1 ? Number(it.pack) : 0, q = Number(x.qty) || 0;
    const hasW = Number(x.wctn) > 0 || Number(x.wpcs) > 0, hasR = Number(x.rctn) > 0 || Number(x.rpcs) > 0;
    next.push({ k: newKey(), id: it.id, code: it.code || '', name: it.name, pack: Number(it.pack) || 0, cName: it.cName || 'Ctn', uName: it.uName || 'Pcs',
      godam: Number(x.godam) || Number(p.godam) || BILL_BRANCH, ctn: pk ? Math.floor(q / pk + 1e-9) : 0, pcs: pk ? r3(q - Math.floor(q / pk + 1e-9) * pk) : q,
      costP: r4(Number(x.costP) || o.oldCost), ...o,
      wpcs: hasW ? r2(x.wpcs) : o.oldW, wctn: hasW ? r2(x.wctn) : (pk ? ctnOf(wcBase(o), pk) : 0),
      rpcs: hasR ? r2(x.rpcs) : (pk ? o.oldR2 : o.oldR), rctn: hasR ? r2(x.rctn) : (pk ? ctnOf(o.oldR, pk) : 0),
      wMode: hasW ? 'manual' : 'old', rMode: hasR ? 'manual' : 'old' });
  }
  if (!next.length) return 'Is bill ka koi item POS stock list mein nahi mila.';
  cart = next; edit = null; supplier = String(p.partyId || ''); supOpen = !partyOf(supplier); supQuery = '';
  godam = Number(p.godam) || BILL_BRANCH; invoiceNo = String(p.invoiceNo || ''); note = String(p.note || ''); day = '';
  keepDraft();
  return miss.length ? 'Yeh items stock list mein nahi mile, is liye chhor diye:\n' + miss.join('\n') : '';
}
const STATUS_WORD = { new: '⏳ PC ke intezar mein', posting: '… PC abhi bana raha hai', done: '✓ POS mein ban chuka', failed: '✕ Nahi bana', cancelled: '✕ Cancel ho chuka', replaced: '↪ Naya bana diya gaya' };
const NEEDS = { retry: ['failed'], reopen: ['failed', 'cancelled'], cancel: ['new'], editdone: ['done'] };
async function billAct(kind, id, btn) {
  const p0 = today.find(x => x.id === id); if (!p0 || !cloud?.updateAppPurchase) return;
  if (!mayTouch(p0)) { notice('Is bill par aap ki ijazat nahi'); return; }
  btn.disabled = true;
  let p = p0;
  try {
    // v1.95: dabane se pehle TAZA haalat (list purani ho sakti hai — PC ne beech mein utha liya ho)
    if (cloud.getAppPurchase) {
      const fresh = await cloud.getAppPurchase(id).catch(() => null);
      if (fresh) { p = { ...p0, ...fresh, id }; if (!NEEDS[kind].includes(fresh.status)) { alert(`Is bill ki haalat badal chuki hai:\n${STATUS_WORD[fresh.status] || fresh.status}\n\nList taza kar di — dobara dekhein.`); openToday(); return; } }
    }
    if (kind === 'retry') {
      if (!confirm(`${p.partyName} · Rs ${num(p.total)}\n\nYahi bill dobara PC ko bhejein?`)) return;
      await cloud.updateAppPurchase(id, { status: 'new', retryAt: Date.now(), error: '' });
      notice('🔄 Dobara bhej diya — PC POS mein bana dega');
    } else if (kind === 'cancel') {
      if (!confirm(`${p.partyName} · Rs ${num(p.total)}\n\nYeh bill CANCEL karein? (PC isay POS mein nahi banayega)`)) return;
      await cloud.updateAppPurchase(id, { status: 'cancelled', cancelledAt: Date.now() });
      notice('✕ Cancel ho gaya');
    } else if (kind === 'reopen') {
      if (cart.length && !confirm('POS Purchase screen par pehle se items hain — woh hata kar yeh bill kholein?')) return;
      if (p.status === 'failed') await cloud.updateAppPurchase(id, { status: 'replaced', replacedAt: Date.now() });   // PC ab isay dobara na uthaye (double bill se bachao)
      const r = loadFromJob(p); if (r) alert(r);
      $('dialog')?.close(); rerender(); notice('✏️ Bill screen par — theek kar ke "POS mein bhejo" dabayein');
    } else if (kind === 'editdone') {
      navFromApp(p);   // v2.96.2: ‹ › agla bill
      await openBillForEdit('pos-' + p.purchaseId, p.partyId, Number(p.doneAt) || 0);   // v1.97: taza tafseel ka intezar, phir khud khule
    }
  } catch (err) {
    const perm = err?.code === 'permission-denied' || /permission/i.test(String(err?.message || ''));
    alert(perm
      ? (kind === 'cancel' ? 'Cancel nahi ho saka — PC ne yeh bill utha liya hai.' : 'Ijazat nahi mili. Do wajah ho sakti hain:\n1) Is bill ki haalat abhi badli hai (list taza kar di)\n2) Firebase rules v1.94+ publish nahi hue (copy page ki 2nd line dekhein)')
      : 'Nahi hua: ' + (err?.message || err));
    openToday();
  } finally { btn.disabled = false; }
}
// ---------- v1.96: PC par bane KHULE purchase bill — list se chun kar EDIT ----------
function pcRows() {
  const t = todayStr(), y = (() => { const d = new Date(); d.setDate(d.getDate() - 1); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); })();
  const q = norm(pcQ);
  return pcBillsOf().filter(r => (isOwner() || r.date === t) && (pcWhen === 'all' || (pcWhen === 'today' ? r.date === t : r.date === y)))
    .filter(r => !q || smartHit(r.billNo + ' ' + r.partyName + ' ' + r.date, pcQ) || (/^[0-9.,\s]+$/.test(String(pcQ).trim()) && String(Math.round(Number(r.rs) || 0)).startsWith(String(pcQ).replace(/[^0-9]/g, ''))) || (matchesOf(partyOf(r.partyId) || { name: r.partyName }, pcQ)))   // v2.45: raqam se bhi
    .sort((a, b) => String(b.date).localeCompare(String(a.date)) || String(b.billNo).localeCompare(String(a.billNo))).slice(0, 60);
}
function pcListHTML() {
  const rows = pcRows();
  return rows.length ? rows.map(r => `<button type="button" class="pc-bill${r.posted ? ' posted' : ''}" data-pp-pcbill="${esc(r.id)}"${r.posted ? ' disabled' : ''}>
      <span><b>${esc(r.partyName || '')}</b><small>Bill ${esc(r.billNo || r.id)} · ${esc(r.date)}${r.posted ? ' · Posted — pehle Unpost' : ' · khula ✓'}</small></span><b>Rs ${num(r.rs)}</b></button>`).join('')
    : `<p class="stat-note">${isOwner() ? 'Is chunao mein koi PC ka purchase bill nahi.' : 'Aaj PC par koi purchase bill nahi bana (mulazim sirf aaj ka bill edit kar sakta hai).'}</p>`;
}
function openPcBills() {
  dlg('✏️ PC ka bill edit karein', `<p class="stat-note">PC par bane purchase bill — sirf <b>khule</b> (post na hue) edit hote hain.</p>
    <input id="ppPcQ" type="search" placeholder="🔍 Supplier ya bill number" value="${esc(pcQ)}" autocomplete="off">
    ${isOwner() ? `<div class="sort-chips" style="margin-top:8px">${[['today', 'Aaj'], ['yday', 'Kal'], ['all', 'Sab']].map(([k, l]) => `<button type="button" data-pp-pcwhen="${k}" class="${pcWhen === k ? 'on' : ''}">${l}</button>`).join('')}</div>` : ''}
    <div id="ppPcList" class="pc-bills">${pcListHTML()}</div>`);
  const i = $('ppPcQ'); if (i) i.oninput = () => { pcQ = i.value; const l = $('ppPcList'); if (l) l.innerHTML = pcListHTML(); };
}
async function openPcBill(id, btn) {
  const r = pcBillsOf().find(x => x.id === id); if (!r) return;
  btn.disabled = true;
  navFromPc(id);   // v2.96.2
  try { await openBillForEdit(id, r.partyId, 0); } finally { btn.disabled = false; }
}
// v1.97: bill ki poori (aur TAZA) tafseel — na ho to "⏳ aa rahi hai" khirki, har 5 second dekhna, aate hi edit khud khule
const billReady = (b, minUpdated) => !!(b && Number(b.purchaseId) && b.stamp && (b.lines || []).length && b.lines.every(l => l.itemId) && (Number(b.updatedAt) || 0) >= minUpdated);
function waitBill(id, minUpdated) {
  return new Promise(res => {
    const t0 = Date.now(); let done = false;
    const end = v => { if (done) return; done = true; res(v); };
    dlg('⏳ PC se tafseel aa rahi hai…', `<p>Bill abhi bana / badla hai — PC is ki poori tafseel bhej raha hai. Aate hi <b>edit khud khul jayega</b>, dobara dabane ki zaroorat nahi.</p><p class="stat-note" id="ppWaitSec">0 second</p><div class="account-tools"><button type="button" id="ppWaitStop">Band karo</button></div>`);
    $('ppWaitStop').onclick = () => { $('dialog')?.close(); end(null); };
    const tick = async () => {
      if (done) return;
      if (!$('dialog')?.open || !$('ppWaitSec')) { end(null); return; }   // khirki band kar di
      const s = $('ppWaitSec'); if (s) s.textContent = Math.round((Date.now() - t0) / 1000) + ' second';
      const b = await cloud.purchaseBill(id).catch(() => null);
      if (billReady(b, minUpdated)) { end(b); return; }
      if (Date.now() - t0 > 240000) { alert('4 minute mein bhi tafseel nahi aayi — PC par CHECK-BILLS.bat chalayein.'); $('dialog')?.close(); end(null); return; }
      setTimeout(tick, 5000);
    };
    setTimeout(tick, 2500);
  });
}
// ---------- v2.96.2: ‹ › AGLA / PICHHLA BILL — list par wapas jaye baghair ----------
// v2.562.0: discount / mazdoori / kiraya / +% bhi nishan mein — pehle sirf lines theen: kiraya likh kar ☐ check dabao to bill SAVE hue baghair check lag jata tha (aur ‹ › chup-chaap chhor deta).
const cartSig = () => JSON.stringify([supplier, invoiceNo, note, cart.map(l => [l.id, l.ctn, l.pcs, l.costP, l.wpcs, l.wctn, l.rpcs, l.rctn, l.godam]), [Number(xtra) || 0, Number(disc) || 0, Number(kir) || 0, Number(pct) || 0]]);
function navFromApp(p) {
  const seen = new Set(), L = [];
  for (const x of today) { if (x.status !== 'done' || !x.purchaseId || !mayTouch(x) || seen.has(x.purchaseId)) continue; seen.add(x.purchaseId);
    L.push({ id: 'pos-' + x.purchaseId, partyId: x.partyId, minUpd: Number(x.doneAt) || 0, label: `${x.partyName || ''} · Rs ${num(x.total)}` }); }
  editNav = { list: L, i: Math.max(0, L.findIndex(n => n.id === 'pos-' + p.purchaseId)) };
}
function navFromPc(id) {
  const L = pcRows().filter(r => !r.posted).map(r => ({ id: r.id, partyId: r.partyId, minUpd: 0, label: `${r.partyName || ''} · Bill ${r.billNo || ''} · Rs ${num(r.rs)}` }));
  editNav = { list: L, i: Math.max(0, L.findIndex(n => n.id === id)) };
}
// v2.310.0 (malik 17 Nov: "10 number bill khula ho to agla 11, pichhla 09"): ‹ › aur ☐ check / Check + Post ke baad agla = POS BILL NUMBER ki
//   tarteeb (pcBillsOf = khate ki POS purchase entries). Number na ho (cancel / ghayab) = agla maujood number. Cancel bill khud chhoot jata;
//   mulazim = sirf aaj ke khule. v2.379.0 (malik 25 Nov: "posted bill na aaye — agla posted ho to skip ho kar agla un-posted aaye"):
//   POSTED bhi SAB ke liye khud chhoot-ta (pehle malik se OK / Cancel sawal hota tha) — posted kholna / ↩ Unpost = Purchase list se do tap.
const billN = v => { const n = Number(String(v || '').replace(/\D/g, '')); return n > 0 ? n : 0; };
function numNbr(d) {
  const cur = navCur; if (!cur) return [];
  const t = todayStr(), own = isOwner(), seen = new Set(), out = [];
  const L = pcBillsOf().map(r => ({ r, n: billN(r.billNo) })).filter(x => x.n && !x.r.deleted && Number(x.r.posStatus) !== 3 && !x.r.posted && (d > 0 ? x.n > cur : x.n < cur) && (own || x.r.date === t) && (!bqOn() || bqIn(x.r)))
    .sort((a, b) => d > 0 ? a.n - b.n : b.n - a.n);
  for (const x of L) { if (seen.has(x.n)) continue; seen.add(x.n); out.push(x.r); if (out.length >= 15) break; }
  return out;
}
const nbrLbl = r => `Bill ${billN(r.billNo)} · ${r.partyName || partyOf(r.partyId)?.name || ''}`;
function navHTML(after) {
  if (!navCur) return '';
  const prev = numNbr(-1)[0], next = numNbr(1)[0]; if (!prev && !next && !after) return '';
  return `<div class="pp-nav${after ? ' after' : ''}">${after ? `<p>✅ Bill ${navCur} bhej diya${next ? '' : ' · aage koi khula bill nahi'}</p>` : ''}
    <div class="pp-nav-row"><button type="button" data-pp-nav="-1"${prev ? '' : ' disabled'}>‹ Pichhla</button>
    <span><b>Bill ${navCur}</b><small>${next ? 'Agla: ' + esc(nbrLbl(next)) : 'Aage koi khula bill nahi'}</small></span>
    <button type="button" class="got" data-pp-nav="1"${next ? '' : ' disabled'}>Agla ›</button></div></div>`;
}
async function navGo(d) {
  if (bcBusy) { notice('⏳ Pehla bill abhi post ho raha hai…'); return false; }
  if (navBusy) return false;
  const L = numNbr(d); if (!L.length) { notice(d > 0 ? 'Is ke baad koi khula bill nahi' : 'Is se pehle koi khula bill nahi'); return false; }
  if (cart.length && (!edit || editSnap !== cartSig()) && !confirm(`Is bill mein tabdeeli SAVE nahi hui — chhor kar ${d > 0 ? 'agla' : 'pichhla'} bill kholein?`)) return false;
  for (const r of L) {   // purana bill tab tak screen par — naya poora aaye tab hi badle (khali "naya bill" screen nahi)
    navBusy = 'Bill ' + billN(r.billNo); if (!bqOn() || !bqBill(r.id)) { rerender(); if (!bqOn()) notice('⏳ ' + nbrLbl(r) + ' khul raha hai…'); }   // v2.602.0: pehle se aaya bill = foran
    let res = false; try { res = await openBillForEdit(r.id, r.partyId, 0, false, { nav: d }); } catch (err) { notice('✕ ' + (err?.message || err)); } finally { navBusy = ''; }
    if (res === 'skip') continue;
    rerender(); return res === true;
  }
  rerender(); notice(d > 0 ? 'Aage koi khula bill nahi (posted / cancel chhor diye)' : 'Pichhe koi khula bill nahi (posted / cancel chhor diye)'); return false;   // v2.379.0: sab chhoot gaye = khamosh nahi
}
function heldBack(id) {   // v2.606.0: 'Theek hai' ke 5 s ke andar wohi bill dobara khola = post ruk jaye ('back' = aap ka badlaav wapas screen par)
  const k = bqHeld(id, 1); if (!k) return '';
  if (k === 'back' && BQ.dirty() && !confirm('POS Purchase screen par ek bill adhoora hai (save nahi hua) — usay chhor kar yeh bill kholein?')) return 'cancel';
  return bqHeld(id);
}
async function openBillForEdit(id, partyId, minUpdated, unposted, opt = {}) {
  if (!opt.nav) { const h = heldBack(id); if (h === 'back') { $('dialog')?.close(); return true; } if (h === 'cancel') return false; }
  const nav = Number(opt.nav) || 0, nx = nav > 0 ? 'agla' : 'pichhla';
  const bq = bqOn() && (nav || opt.force), cb = bq && !minUpdated && (nav || opt.baqi) ? bqBill(id) : null;   // v2.602.0: pehle se utra hua bill foran, taza wala peeche se
  let b = cb || await cloud.purchaseBill(id).catch(() => null);
  if (bq && b && !cb) bqKeep(id, b);
  if (nav && b && [2, 3].includes(Number(b.docStatus ?? b.status))) return 'skip';   // v2.310.0: cancel · v2.379.0: POSTED bhi — tafseel ka intezar bhi nahi
  if (nav && bq && !billReady(b, minUpdated)) { bqMiss(id, 'tafseel PC se nahi aayi'); return 'skip'; }   // v2.602.0: sawal nahi, list mein likha
  if (!billReady(b, minUpdated)) { b = await waitBill(id, minUpdated); if (!b) return false; }
  const st = opt.force && bqReop(id) && Number(b.docStatus ?? b.status) === 2 ? 1 : Number(b.docStatus ?? b.status);   // v2.610.0: abhi isi app se unpost hua, posBills ka haal 2 min purana ho sakta hai
  if (opt.baqi && [2, 3].includes(st)) { bqKeep(id, b); notice(`Bill ${billN(b.billNo)} POS mein ${st === 3 ? 'cancel' : 'post'} ho chuka hai, is liye Baqi se hata diya`); return false; }   // v2.610.0: Baqi list se dabaya = Unpost ka sawal nahi (OK se bill sach mein khul jata tha)
  if (st === 3) { if (nav) return 'skip'; alert('Yeh bill POS mein CANCEL hai.'); return false; }
  if (!isOwner() && b.date !== todayStr()) { if (nav) return 'skip'; alert('Mulazim sirf AAJ ka khula bill edit kar sakta hai.'); return false; }
  if (st === 2 && !unposted) {   // v2.149.0: malik = "↩ Unpost kar ke kholo" (PC jawab ke baad khulta hai)
    if (nav) return 'skip';   // v2.379.0 (malik): ‹ › / agla mein posted bill khud chhoot — sawal NAHI
    if (!isOwner() || typeof window.ntPostWait !== 'function') { alert('Yeh bill POSTED hai — pehle malik Unpost kare, phir edit.'); return false; }
    if (!confirm('Yeh bill POS mein POSTED hai.\n\n↩ Unpost kar ke edit ke liye kholein?')) return false;
    const pid = Number(b.purchaseId) || Number(String(id).replace(/^pos-/, '')) || 0;
    ppFlow = { pid, partyId, label: 'Bill ' + (b.billNo || b.purchaseNo || pid), st: 'unpost' }; rerender();
    const r = await window.ntPostWait('unpost', [pid]);
    if (!(r.ok > 0)) { ppFlow = { ...ppFlow, st: 'bad', why: 'Unpost nahi hua: ' + ((r.errors || [])[0] || '') }; rerender(); return false; }
    ppFlow = { ...ppFlow, st: 'unposted' };
  }
  const m = ppLoadBill(b, { partyId, force: !!nav || !!opt.force }); if (m === 'cancel') return false;
  if (m && nav && bq && stock().loaded) { bqMiss(id, m.startsWith('Yeh items') ? 'koi item stock list mein nahi' : 'tafseel poori nahi'); return 'skip'; }
  if (m) { if (nav) return confirm(m + `\n\nOK = isay chhor kar ${nx} bill`) ? 'skip' : false; alert(m); return false; }
  editSnap = cartSig(); keepDraft();
  $('dialog')?.close(); bqOpened(); rerender(); if (!bqOn()) notice('✏️ Edit mode — party, godam, ginti, rates badal kar "💾 POS bill UPDATE" dabayein');
  if (cb) void cloud.purchaseBill(id).then(f => {   // v2.602.0: yaad wala dikhaya — taza alag nikla to (malik ne kuch badla na ho) chup-chaap wohi laga do
    if (!f || !edit || 'pos-' + Number(edit.purchaseId) !== id) return; bqKeep(id, f);
    { const s = Number(f.docStatus ?? f.status); if ([2, 3].includes(s) && !bqReop(id)) { edit.gone = s; rerender(); notice(`Bill ${billN(f.billNo)} POS mein pehle hi ${s === 3 ? 'cancel' : 'post'} ho chuka hai, Baqi se hata diya`); return; } }   // v2.610.0: khula yaad se tha, beech mein kisi ne POS mein post kar diya
    if (String(f.stamp) === String(edit.stamp) || !billReady(f, 0) || editSnap !== cartSig()) return;
    if (!ppLoadBill(f, { partyId, force: true })) { editSnap = cartSig(); keepDraft(); rerender(); notice('🔄 Bill POS mein abhi badla tha, taza wala aa gaya'); }
  }).catch(() => {});
  return true;
}
// v2.98.0: 📒 KHATE SE "🧾 Bill dekhein" — khula bill isi screen par chhoti patti mein (‹ › isi supplier ke khule bill). Posted / cancel /
// tafseel na aayi / mulazim ka purana bill = false (app full-screen "Purchase bill" dikhati hai).
export async function ppOpenFromKhata(id, partyId) {
  { const h = heldBack(id); if (h === 'back') return true; if (h === 'cancel') return h; }
  const b = await cloud.purchaseBill(id).catch(() => null);
  if (!billReady(b, 0)) return false;
  const st = Number(b.docStatus ?? b.status); bqKeep(id, b);
  if (st === 2 || st === 3 || (!isOwner() && b.date !== todayStr())) return false;
  if (cart.length && (!edit || editSnap !== cartSig()) && !confirm('POS Purchase screen par ek bill adhoora hai (save nahi hua) — usay chhor kar yeh bill kholein?')) return 'cancel';
  for (let n = 0; n < 48 && !stock().loaded; n++) { if (n === 2) notice('⏳ Items aa rahe hain, bill khulne wala hai…'); await new Promise(r => setTimeout(r, 250)); }   // v2.604.0 (P4): app khulte hi pehla bill — stock 1-2 s baad aata hai
  const was = { cart, edit }; cart = []; edit = null;
  const m = ppLoadBill(b, { partyId }); if (m === 'cancel') { ({ cart, edit } = was); return 'cancel'; } if (m) { ({ cart, edit } = was); notice(m.split('\n')[0]); return false; }
  editSnap = cartSig(); keepDraft();
  const t = todayStr(), L = pcBillsOf().filter(r => r.partyId === partyId && !r.posted && (isOwner() || r.date === t))
    .sort((x, y) => String(y.date).localeCompare(String(x.date)) || String(y.billNo).localeCompare(String(x.billNo)))
    .map(r => ({ id: r.id, partyId: r.partyId, minUpd: 0, label: `Bill ${r.billNo || ''} · ${r.date} · Rs ${num(r.rs)}` }));
  editNav = L.length > 1 ? { list: L, i: Math.max(0, L.findIndex(n => n.id === id)) } : null;
  const bn = window.ntBcNav;   // v2.128.0: ✅ Bill check list se khula = ‹ › usi list ke (check nahi hue) bills, "✓ Check + 📌 Post ›" agla khud
  if (bn && Array.isArray(bn.list) && bn.list.some(n => n.id === id) && Date.now() - (Number(bn.at) || 0) < 120000) { editNav = { list: bn.list.map(n => ({ id: n.id, partyId: n.partyId, minUpd: 0, label: n.label })), i: bn.list.findIndex(n => n.id === id), bc: !bn.pu, pu: !!bn.pu }; }   // v2.309.0: pu = Purchase list (do tap) se
  return true;
}
export async function ppUnpostOpen(id, partyId) {   // v2.604.0 (P8): posted bill ki khirki se seedha (malik) — sawal, PC ka jawab, phir bill khula
  if (!isOwner()) return false;
  if (cart.length && (!edit || editSnap !== cartSig()) && !confirm('POS Purchase screen par ek bill adhoora hai (save nahi hua) — usay chhor kar yeh bill kholein?')) return false;
  const ok = await openBillForEdit(id, partyId, 0, false, { force: true }); rerender(); return ok === true;
}
function openToday() {
  gallaWatch();   // v2.21: har bill par galla ka haal
  dlg(`Aaj ke app purchase (${today.length})`, todayErr ? `<p>${esc(todayErr)}</p>` : !today.length ? '<p>Aaj app se koi purchase bill nahi bana.</p>' :
    today.map(p => `<details class="sale-hist"><summary><b>${p.editOf ? '✏️ ' + esc(p.editOf.billNo || '') + ' · ' : ''}${esc(p.partyName || '')} · Rs ${num(p.total)}</b><small>${esc(new Date(p.createdAt || 0).toLocaleTimeString('en-PK'))} · ${statusText(p)}</small></summary>
      <div style="overflow-x:auto"><table><thead><tr><th>Item</th><th>Qty</th><th>Khareed</th><th>Rs</th></tr></thead><tbody>
      ${(p.lines || []).map(l => `<tr><td>${esc(l.name)}</td><td>${qtyText(l)}</td><td>${num(l.costP)}/${esc(l.uName || 'Pcs')}</td><td>${num(r2(l.qty * l.costP))}</td></tr>`).join('')}
      </tbody></table></div>${p.invoiceNo ? `<p>Supplier bill # ${esc(p.invoiceNo)}</p>` : ''}${p.note ? `<p>${esc(p.note)}</p>` : ''}<div class="pp-bill-acts"><button type="button" data-pp-tpic="${esc(p.id)}">📄 Bill ki tasveer</button><span data-pg-bill="${esc(p.id)}">${gallaChip(p.id)}</span></div>${billActs(p)}</details>`).join(''));
}
function qtyText(l) {
  const pk = Number(l.pack) || 0, q = Number(l.qty) || 0;
  if (pk > 1 && q >= pk) { const c = Math.floor(q / pk + 1e-9), p = r3(q - c * pk); return `${num(c)} ${esc(l.cName || 'Ctn')}${p ? ' + ' + num(p) : ''}`; }
  return `${num(q)} ${esc(l.uName || 'Pcs')}`;
}

// ---------- screen ----------
function supplierBox() {
  const p = partyOf(supplier);
  const ini = n => String(n || '').trim().split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0]).join('').toUpperCase() || '?';   // v2.99.74: gol nishan
  if (p && !supOpen) return `<div class="pp-sup"><span class="pp-av" aria-hidden="true">${esc(ini(p.name))}</span><div class="pp-sup-t"><small>Supplier</small><b>${esc(p.name)}</b></div><button type="button" data-pp-sup-change>Badlein</button></div>`;
  return `<div class="pp-sup-pick${p ? '' : ' pp-need'}"><label>👤 Supplier chunein<input id="ppSupQ" type="search" placeholder="Naam / mobile (spelling ghalat bhi chalegi)" value="${esc(supQuery)}" autocomplete="off"></label>
    <div class="pp-sup-list">${supList()}</div></div>`;
}
function supList() {
  const q = supQuery.trim();
  const list = rankOf ? rankOf(partiesOf(), q, 25) : partiesOf().filter(x => !x.deleted && matchesOf(x, q)).slice(0, 25);
  return (list.length && !q ? '<small class="pchip-h">⭐ Aksar</small>' : '') + (list.map(x => `<button type="button" data-pp-sup="${esc(x.id)}"${String(x.id) === String(supplier) ? ' class="is-in"' : ''}>${String(x.id) === String(supplier) ? '✓ ' : ''}${esc(x.name)}</button>`).join('') || `<small>${q ? 'Koi supplier nahi mila' : 'Naam likhein'}</small>`);
}
function lineCardHTML(l, i, s, gopts) {   // v2.120.0: purana poora card (table mein naam par tap se neeche khulta hai)
    const pk = packOf(l), pcs = linePcs(l);
    const wN = nafaPct(l.oldW, l.oldCost), rN = nafaPct(pk ? l.oldR2 : l.oldR, l.oldCost), wcO = pk ? ctnOf(wcBase(l), pk) : 0, rcO = pk ? ctnOf(l.oldR, pk) : 0;   // v2.98.6: CTN apna
    const hint = v => v > 0 ? `pehle ${num(v)}` : '—';
    const ch = (v, now) => v > 0 && Math.abs((Number(now) || 0) - v) > 0.004 ? ' changed' : '';
    return `<div class="sale-line pp-line${i === cart.length - 1 && Date.now() - ppAddAt < 1800 && !isGrid() ? ' fresh' : ''}" data-pp-line="${i}">
      <div class="sale-line-top"><b><span class="pp-no">${i + 1}.</span> ${esc(l.name)}${l.billName && l.billName !== l.name ? `<small class="pp-billname">bill: ${esc(l.billName)}</small>` : ''}</b><span class="pp-topbtns">${lblChip(i)}${cart.length > 1 && lineView !== 'all' ? '<button type="button" class="pp-fold" data-pp-fold="1" title="Band karo" aria-label="Band karo">▲</button>' : ''}<button type="button" class="danger sale-x" data-pp-del="${i}" aria-label="Hatao">✕</button></span></div>
      <small>${esc(l.code)}${pk ? ' · 1 ' + esc(l.cName) + ' = ' + num(pk) : ''} · ${l.src === 'bill' ? '<b>POS bill</b> ka khareed' : l.posHand ? '<b>POS</b> khareed' : l.mem ? '<b>pichhli dafa</b> khareed' : 'purana khareed'} <b>${l.oldCost > 0 ? num(l.oldCost) + '/' + esc(l.uName) + (pk ? ' (' + num(r2(l.oldCost * pk)) + '/' + esc(l.cName) + ')' : '') : 'maloom nahi'}</b>${wN != null ? ' · nafa W ' + wN + '%' : ''}${rN != null ? ' · R ' + rN + '%' : ''}</small>
      <div class="sale-inputs pp-inputs">
        ${pk ? `<label>${esc(l.cName)} (${num(pk)})<input type="number" min="0" step="1" inputmode="numeric" data-pp-ctn="${i}" value="${l.ctn || ''}"></label>` : ''}
        <label>${esc(l.uName)}<input type="number" min="0" step="any" inputmode="decimal" data-pp-pcs="${i}" value="${l.pcs || ''}"></label>
        ${pk ? `<label>Khareed / ${esc(l.cName)}<input type="number" min="0" step="any" inputmode="decimal" data-pp-costc="${i}" value="${l.costP ? r2(l.costP * pk) : ''}"></label>` : ''}
        <label>Khareed / ${esc(l.uName)}<input type="number" min="0" step="any" inputmode="decimal" data-pp-costp="${i}" value="${l.costP ? r2(l.costP) : ''}"></label>
        ${s.branches.length > 1 ? `<label>Godam<select data-pp-lg="${i}">${gopts(l.godam)}</select></label>` : ''}
        <label class="sale-amt pp-amt"><small>${num(pcs)} ${esc(l.uName)} · bill ki raqam</small><input type="number" min="0" step="any" inputmode="decimal" data-pp-amt="${i}" id="ppAmt${i}" value="${lineTotal(l) ? r2(lineTotal(l)) : ''}" placeholder="raqam"></label>
      </div>
      <div class="pp-rates">
        <div class="pp-rates-hrow"><small class="pp-rates-h">Naye rates (POS mein lagenge)${l.wMode === 'pn' && l.rMode === 'pn' ? ' · purane nafa se' : l.wMode === 'old' && l.rMode === 'old' ? ' · POS ke rate (khud nahi badalte)' : ''}</small>${oldBtn(l, i)}</div>${srcChip(l)}
        <div class="pp-rgrps"><div class="pp-rgrp"><div class="pp-rate-grid pp-g2">
          ${pk ? `<label>Wholesale ${esc(l.cName)}<input class="${ch(wcO, l.wctn)}" type="number" min="0" step="any" inputmode="decimal" data-pp-wctn="${i}" value="${l.wctn || ''}" placeholder="${hint(wcO)}"><small>${hint(wcO)}</small><small class="pp-per" id="ppPerW${i}">${perHTML(l, 'w')}</small></label>` : ''}
          <label>Wholesale ${esc(l.uName)}<input class="${ch(l.oldW, l.wpcs)}" type="number" min="0" step="any" inputmode="decimal" data-pp-wpcs="${i}" value="${l.wpcs || ''}"><small>${hint(l.oldW)}</small></label>
        </div>${chipRow(l, i, 'w')}</div><div class="pp-rgrp"><div class="pp-rate-grid pp-g2">
          ${pk ? `<label>Parchoon ${esc(l.cName)}<input class="${ch(rcO, l.rctn)}" type="number" min="0" step="any" inputmode="decimal" data-pp-rctn="${i}" value="${l.rctn || ''}"><small>${hint(rcO)}</small><small class="pp-per" id="ppPerR${i}">${perHTML(l, 'r')}</small></label>` : ''}
          <label>Parchoon ${esc(l.uName)}<input class="${ch(pk ? l.oldR2 : l.oldR, l.rpcs)}" type="number" min="0" step="any" inputmode="decimal" data-pp-rpcs="${i}" value="${l.rpcs || ''}"><small>${hint(pk ? l.oldR2 : l.oldR)}</small></label>
        </div>${chipRow(l, i, 'r')}${sbHTML(l, i)}</div>${mrpGroupHTML(l, i)}</div>
      </div>
    </div>`;
}
// v2.120.0: 📊 TABLE — POS ki purchase screen jaisi: # · Code · Item · Ctn · Pcs · Kh/Ctn · Kh/Pcs · Godam · Raqam · W.Ctn · W.Pcs · R.Ctn · R.Pcs · Retail · ✕
function gridHTML(s, gopts) {
  const anyPk = cart.some(l => packOf(l) > 0), gd = s.branches.length > 1, rt = canRetail();
  const inp = (k, i, v, ph, cls = '') => `<input class="${cls}" type="number" min="0" step="any" inputmode="decimal" data-pp-${k}="${i}" value="${v === 0 || v === '' || v == null ? '' : v}" placeholder="${ph || ''}">`;
  const ch = (o, now) => o > 0 && Math.abs((Number(now) || 0) - o) > 0.004 ? 'chg' : '';
  const hint = v => v > 0 ? num(v) : '';
  const pos = posMode(), pkc = anyPk || pos;
  const cols = pos
    ? [['No.', 'n'], ['Item Code', 'cd'], ['Item Description', 'nm'], ['Amount', 'a'], ['CTN Price', 'r'], ['PCS Price', 'r'], ['Pack Qty', 'q'], ['Qty', 'q'], ...(gd ? [['Branch', 'g']] : []), ['R.CTN', 'r'], ['R.PCS', 'r'], ['W.CTN', 'r'], ['W.PCS', 'r'], ...(rt ? [['Retail', 'r']] : []), ['', 'x']]
    : [['#', 'n'], ['Code', 'cd'], ['Item', 'nm'], ...(anyPk ? [['Ctn', 'q']] : []), ['Pcs', 'q'], ...(anyPk ? [['Kh / Ctn', 'r']] : []), ['Kh / Pcs', 'r'], ...(gd ? [['Godam', 'g']] : []), ['Raqam', 'a'], ...(anyPk ? [['W Ctn', 'r']] : []), ['W Pcs', 'r'], ...(anyPk ? [['R Ctn', 'r']] : []), ['R Pcs', 'r'], ...(rt ? [['Retail', 'r']] : []), ['', 'x']];
  let tc = 0, tp = 0;
  const jOn = aiRows && aiRows.length, { at: jAt, cf: jCf, no: jNo } = jAtMap(); let jDone = 0;
  const jnRow = ix => { const r = aiRows[ix], A = aiNum(r.ai); return `<tr class="pp-tr jn" data-pp-jn="${ix}"><td class="n">?</td><td class="cd"></td><td class="nm" colspan="2"><button type="button" data-pp-jn-pick="${ix}">❓ ${esc(r.ai.name || 'naam nahi parha')} — item chunein</button></td><td colspan="${Math.max(1, cols.length - 5)}">${A.total ? 'bill: Rs ' + num(A.total) : ''}${A.n ? ' · ' + num(A.n) : ''}</td><td class="x"><button type="button" data-pp-jn-skip="${ix}" title="Yeh line chhoro">✕</button></td></tr>`; };
  const body = cart.map((l, i) => {
    const pk = packOf(l), fl = lineFlags(l), open = !pos && l.k === openKey, wcO = pk ? ctnOf(wcBase(l), pk) : 0, rcO = pk ? ctnOf(l.oldR, pk) : 0, oR = pk ? l.oldR2 : l.oldR, v = mrpOf(l);
    tc += pk ? Number(l.ctn) || 0 : 0; tp += Number(l.pcs) || 0;
    const C = {
      n: `<td class="n">${i + 1}</td>`, cd: `<td class="cd">${esc(l.code || '')}</td>`,
      nm: `<td class="nm"><button type="button" data-pp-open="${esc(l.k)}" title="Poora card (nafa chips, purana rate)"><b>${esc(l.name)}${jOn && rowsOf(l).length > 1 ? `<em class="pp-mgt">🔗${rowsOf(l).length}</em>` : ''}</b><small><u class="pp-tcd">${esc(l.code || '')} · </u>${pk ? '1 ' + esc(l.cName) + ' = ' + num(pk) + ' · ' : ''}pehle ${l.oldCost > 0 ? num(l.oldCost) : '—'}${fl.wn != null ? ' · W ' + fl.wn + '%' : ''}${fl.rn != null ? ' · R ' + fl.rn + '%' : ''}${fl.warn.length ? ' · <i>⚠ ' + esc(fl.warn.join(', ')) + '</i>' : ''}</small></button></td>`,
      ctn: pkc ? `<td class="q">${pk ? `<input type="number" min="0" step="1" inputmode="numeric" data-pp-ctn="${i}" value="${l.ctn || ''}">` : ''}</td>` : '',
      pcs: `<td class="q">${inp('pcs', i, l.pcs, '')}</td>`,
      costc: pkc ? `<td class="r pp-kh">${pk ? inp('costc', i, l.costP ? r2(l.costP * pk) : '', hint(l.oldCost > 0 ? r2(l.oldCost * pk) : 0), ch(l.oldCost > 0 ? r2(l.oldCost * pk) : 0, l.costP ? r2(l.costP * pk) : 0)) + effTag(l, i, pk) : ''}</td>` : '',
      costp: `<td class="r pp-kh">${inp('costp', i, l.costP ? r2(l.costP) : '', hint(l.oldCost), ch(l.oldCost, l.costP))}${effTag(l, i, 1)}</td>`,
      g: gd ? `<td class="g${Number(l.godam) ? '' : ' need'}"><select data-pp-lg="${i}">${gopts(l.godam)}</select></td>` : '',
      amt: `<td class="a">${inp('amt', i, lineTotal(l) ? r2(lineTotal(l)) : '', 'raqam')}</td>`,
      wctn: pkc ? `<td class="r">${pk ? inp('wctn', i, l.wctn, hint(wcO), ch(wcO, l.wctn)) : ''}</td>` : '',
      wpcs: `<td class="r">${inp('wpcs', i, l.wpcs, hint(l.oldW), ch(l.oldW, l.wpcs))}</td>`,
      rctn: pkc ? `<td class="r">${pk ? inp('rctn', i, l.rctn, hint(rcO), ch(rcO, l.rctn)) : ''}</td>` : '',
      rpcs: `<td class="r">${inp('rpcs', i, l.rpcs, hint(oR), ch(oR, l.rpcs))}</td>`,
      mrp: rt ? `<td class="r">${inp('mrp', i, v || '', l.oldMrp ? num(l.oldMrp) : 'retail')}</td>` : '',
      x: `<td class="x">${pos && lblOk() ? `<button type="button" class="pp-xl" data-pp-lbl="${i}" title="Barcode label">🏷</button>` : ''}<button type="button" class="danger sale-x" data-pp-del="${i}" aria-label="Hatao">✕</button></td>`,
    };
    const ord = pos ? ['n', 'cd', 'nm', 'amt', 'costc', 'costp', 'ctn', 'pcs', 'g', 'rctn', 'rpcs', 'wctn', 'wpcs', 'mrp', 'x'] : ['n', 'cd', 'nm', 'ctn', 'pcs', 'costc', 'costp', 'g', 'amt', 'wctn', 'wpcs', 'rctn', 'rpcs', 'mrp', 'x'];
    const jx = jOn ? jAt.get(l.k) : null, jr = jx != null ? aiRows[jx] : null, jc = jx != null ? jCf.get(l.k) || '' : '';
    let pre = ''; if (jOn && jx != null) while (jDone < jNo.length && jNo[jDone] < jx) pre += jnRow(jNo[jDone++]);
    const tr = pre + `<tr class="pp-line pp-tr${jc === 'y' ? ' jy' : jc === 'r' ? ' jr' : ''}${open ? ' open' : ''}${l.k === selKey ? ' sel' : ''}${fl.warn.length ? ' warn' : ''}${i === cart.length - 1 && Date.now() - ppAddAt < 1800 ? ' fresh' : ''}" data-pp-line="${i}" data-pp-sel="${esc(l.k)}"${jr && jr.j && jr.j.why ? ` title="${esc(jr.j.why.join(' | ').replace(/<[^>]+>/g, ''))}"` : ''}>${ord.map(k => C[k]).join('')}</tr>`;
    return tr + (open ? `<tr class="pp-trx"><td colspan="${cols.length}">${lineCardHTML(l, i, s, gopts)}</td></tr>` : '');
  }).join('') + (jOn ? jNo.slice(jDone).map(jnRow).join('') : '');
  if (pos) return `<div class="pp-tw pp-postw"><table class="pp-tbl"><thead><tr>${cols.map(([t, c]) => `<th class="${c}">${t}</th>`).join('')}</tr></thead><tbody>${body}</tbody></table></div>
    <div class="pp-posf"><span>Total Items: <b>${cart.length}</b></span><span>Total Pack: <b>${num(tc)}</b></span><span>Total Quantity: <b>${num(tp)}</b></span><span class="pp-posamt">Total Amount: <b id="ppTblTot">Total Rs ${num(payTotal())}</b></span></div>`;
  return `<div class="pp-tw"><table class="pp-tbl"><thead><tr>${cols.map(([t, c]) => `<th class="${c}">${t}</th>`).join('')}</tr></thead><tbody>${body}</tbody>
    <tfoot><tr><td class="n"></td><td class="cd"></td><td class="nm"><b>${cart.length} items</b></td>${anyPk ? `<td class="q"><b>${num(tc)}</b></td>` : ''}<td class="q"><b>${num(tp)}</b></td><td colspan="${cols.length - (anyPk ? 5 : 4) - (anyPk ? 1 : 0)}" class="tt"><b id="ppTblTot">Total Rs ${num(payTotal())}</b></td></tr></tfoot></table></div>`;
}
// ---------- v2.593.0: 📄 KAGHAZ (kaghaz.js) — phone par AI ka parha NAYA bill = bill ka apna kaghaz (malik 27 Dec, teen namoonon mein se chuna) ----------
//   Yahan sirf rishta: kaghaz ko data + purane kaam (item badlo, line chhoro, purana nafa, save). Edit wala bill, PC, aur haath se likha bill = purani screen.
//   ⋮ '↩ Purani screen' / '📄 Kaghaz' = sam-pp-kg (is phone par). CAP pur.kaghaz. Thappa = WAHI save() → PC ka jawab → postJobs → check ka nishan.
let kgWant = (() => { try { return localStorage.getItem('sam-pp-kg') !== '0'; } catch { return true; } })(), kgFind = false, kgF = null, kgSup = null, kgSupAt = 0;
const kgCan = () => { try { return typeof window.ntCan !== 'function' || window.ntCan('pur.kaghaz'); } catch { return true; } };
const kgAble = () => !posMode() && !isPcW() && !edit && kgCan() && !!(aiRows && aiRows.length);
const kgOn = () => !posMode() && !isPcW() && !edit && (!!kgF || (kgWant && kgAble()));
const KG_SKIP = /noor\s*trader|our\s*factory|stock\s*f[ae]?r?a?q|godam\s*stock|opening/i;
function kgSupLoad() {   // doosre supplier ka aakhri rate — item report wala data (posStats/irep-sup), sirf malik ko; nayi SQL nahi
  if (!isOwner() || !cloud?.getIrepSup || Date.now() - kgSupAt < 30 * 60000) return; kgSupAt = Date.now();
  Promise.resolve(cloud.getIrepSup()).then(d => { const m = new Map(); for (const [n, L] of d?.s || []) if (!KG_SKIP.test(String(n))) for (const [id, rate, dt] of L || []) { const k = String(id); if (!m.has(k)) m.set(k, []); m.get(k).push([String(n), Number(rate) || 0, String(dt || '')]); } kgSup = m; if (kgOn() && !kgF && document.querySelector('.kg-paper') && !document.activeElement?.closest?.('.kg-paper')) rerender(); }).catch(() => { kgSupAt = 0; });
}
function kgOthers(l) {
  const L = kgSup?.get(String(l.id)); if (!L) return null; const me = norm(partyOf(supplier)?.name || ''), pk = packOf(l), c = Number(l.oldCost) || Number(l.costP) || 0, lim = Date.now() - 75 * 86400000; let best = null;
  for (const [n, rate0, d] of L) { if (!(rate0 > 0) || (me && norm(n) === me)) continue; const t = Date.parse(d); if (!(t > lim)) continue;
    let rate = rate0; if (pk > 1 && c > 0 && Math.abs(Math.log(rate / pk / c)) < Math.abs(Math.log(rate / c))) rate = rate / pk;
    if (!best || rate < best.rate) best = { name: n, rate: r2(rate), d: new Date(t).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) }; }
  return best;
}
const KG = {
  esc, num, r2, rows: () => aiRows, cart: () => cart, pics: () => billPics, info: () => aiBillInfo, items: () => stock().items, owner: () => isOwner(),
  lineAt, rowsOf, ptPcs, packOf, linePcs, lineTotal, eff: effCost, nafa: nafaNow, nameOf: a => aiNameOf(a), yOf: r => jY(r), pageIx: r => jPageIx(r), keep: () => keepDraft(), rerender: () => rerender(),
  party: () => partyOf(supplier) || null, invoice: () => invoiceNo, godam: () => Number(godam) || 0, dateTxt: () => new Date().toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: '2-digit' }).replace(/\//g, '-'),
  godams: () => { const s = stock(); return s.branches.map(b => ({ id: Number(b), name: s.branchName(b, s.names) })); },
  godamName: () => { const g = [...new Set(cart.map(l => Number(l.godam)).filter(Boolean))], s = stock(); return g.length > 1 ? g.length + ' godam' : g.length ? s.branchName(g[0], s.names) : ''; },
  setGodam: g => { if (!(g > 0)) return; const o = KG.mainGd(); godam = g; cart.forEach(l => { if (!Number(l.godam) || Number(l.godam) === o) l.godam = g; }); mgAll(); keepDraft(); },
  find: (it, q, n) => smartSearch(it, q, n), supGuess: () => aiBillInfo?.supplier && rankOf ? (rankOf(partiesOf(), aiBillInfo.supplier, 2) || []).slice(0, 2) : [],
  supDrop: () => supOpen ? `<div class="pp-sup-pick pp-supdrop"><label class="pp-sdq"><span aria-hidden="true">🔍</span><input id="ppSupQ" type="search" placeholder="Supplier ka naam / mobile likhein" value="${esc(supQuery)}" autocomplete="off" enterkeyhint="search"></label><div class="pp-sup-list">${supList()}</div></div>` : '',
  fmtAsk: () => { if (!aiRows || !aiRows.some(r => !r.skip && r.key)) return false; const f = billFmtOf(supplier); return !(aiFmtAuto && !jForceAsk) && !(f && f.q && !jForceAsk); },
  // v2.598.0 (malik 28 Dec: 'bas ye sab zyada jagah na le'): paanch chip EK patli line — W Ctn · W Pcs · Discount · Mazdoori · Kiraya. --n = kul harf: raqamein lambi hon to likhai khud thori chhoti (style.css .kg-tr), line kabhi do nahi hoti
  tools: () => {
    const X = [['d', 'Discount', 'Disc', disc, '−'], ['m', 'Mazdoori', 'Mazd', xtra, '+'], ['k', 'Kiraya', 'Kir', kir, '+']].map(([k, n, sh, v, g]) => ({ k, n, g, v: Number(v) || 0, t: Number(v) > 0 ? sh + ' ' + g + num(v) : n }));
    const W = [['c', 'Ctn', wAll], ['p', 'Pcs', wPc]].map(([k, n, v]) => ({ k, n, v: Number(v) || 0, t: `W ${n} ${v > 0 ? num(v) : ''}%` }));
    return `<div class="kg-tw"><div class="kg-tr" style="--n:${[...W, ...X].reduce((n, c) => n + c.t.length, 0)}">${W.map(c => `<span class="kg-wb"><button type="button" class="kg-tc w${c.v > 0 ? ' on' : ''}${wOpen === c.k ? ' op' : ''}" data-pp-wchip="${c.k}" aria-expanded="${wOpen === c.k}" aria-label="Wholesale ${c.k === 'c' ? 'carton' : 'piece'} %, sab items par">${c.t}</button>${wOpen === c.k ? wDropHTML(c.k) : ''}</span>`).join('')}${X.map(c => `<span class="kg-wb"><button type="button" class="kg-tc ${c.k}${c.v > 0 ? ' on' : ''}${xOpen === c.k ? ' op' : ''}" data-pp-xchip="${c.k}" aria-expanded="${xOpen === c.k}" aria-label="${c.n}">${c.t}</button>${xOpen === c.k ? KG.xDrop(c) : ''}</span>`).join('')}</div></div>`;
  },
  xDrop: c => `<div class="pp-wdrop pp-xdrop kg-xd"><small>${c.n} kitna? (Rs)</small><div class="pp-wown"><input id="ppXin" type="number" min="0" step="any" inputmode="decimal" enterkeyhint="done" ${c.k === 'd' ? 'data-pp-disc' : c.k === 'k' ? 'data-pp-kir' : 'data-pp-xtra'}="1" value="${c.v || ''}" placeholder="0"><button type="button" data-pp-xok="1">✓</button></div>${c.v ? `<button type="button" class="pp-woff" data-pp-xclr="${c.k}"><b>✕ Hatao</b></button>` : ''}<em>${c.k === 'd' ? 'Sab items ki khareed se minus. Supplier ke khate mein bhi kam.' : c.k === 'k' ? 'Khareed mein plus. Supplier ke khate mein NAHI (humne diya).' : 'Sab items ki khareed mein plus. Supplier ke khate mein bhi.'}</em></div>`,
  mainGd: () => { const c = {}; for (const l of cart) if (Number(l.godam)) c[l.godam] = (c[l.godam] || 0) + 1; const g = Number(godam) || 0; return g && c[g] ? g : Number(Object.keys(c).sort((a, b) => c[b] - c[a])[0]) || g; },
  gdName: g => { const s = stock(); return s.branchName(g, s.names); },
  lineGd: (l, r, g) => { if (r && r.pt && rowsOf(l).length > 1) { mgSplit(l, r); l = lineAt(r); } l.godam = g; mgAll(); keepDraft(); },
  extras: () => { const o = []; if (Number(pct)) o.push(['Har item par', '+' + num(pct) + '%']); if (Number(xtra)) o.push([esc(xtraName || 'Mazdoori'), '+ ' + num(xtra)]); if (Number(disc)) o.push(['Discount', '− ' + num(disc)]); if (Number(kir)) o.push(['Kiraya (humne diya, party ke khate mein nahi)', num(kir)]); return o; },
  totals: () => ({ mine: r2(cart.reduce((n, l) => n + lineTotal(l), 0) + (Number(xtra) || 0) - (Number(disc) || 0)), bill: Number(aiBillInfo?.total) || 0 }), pay: () => payTotal(), others: l => kgOthers(l),
  slip: () => Number(aiBillInfo?.slip) || 0, slipOk: () => { if (aiBillInfo) aiBillInfo.slip = 0; keepDraft(); }, slipRedo: () => slipRedo(),   // v2.599.0
  sugg: nm => { const me = norm(partyOf(supplier)?.name || ''); return chhotaNaam(stock().items, nm, 3, { alias: aliasOf, plus: it => me && kgSup?.get(String(it.id))?.some(x => norm(x[0]) === me) ? 0.08 : 0 }); },
  modes: (r, l) => { const l1 = r.pt && rowsOf(l).length > 1 ? { ...l, ctn: r.pt.c, pcs: r.pt.p } : l; return jCandidates(l1, aiOf(r), r.band ? -1 : r.cs).filter(m => m.mode !== r.j?.mode && m.costP > 0 && (m.ctn || m.pcs)); },
  rowHTML: i => { const s = stock(); return `<div class="sale-cart pp-gridc pp-pur">${rowsHTML(s, b => (Number(b) ? '' : '<option value="0" selected disabled>— Godam chunein —</option>') + s.branches.map(x => `<option value="${x}"${Number(x) === Number(b) ? ' selected' : ''}>${esc(s.branchName(x, s.names))}</option>`).join(''), i)}</div>`; },
  newItem: i => aiNewItem(i), pick: i => aiPickForm(i), picked: (i, id) => aiPicked(i, id), skip: i => jSkip(i), unskip: i => jUnskip(i), learn: r => { learnRow(r); },
  fix: (i, w) => kgJudge(i, r => { const b = aiOf(r); r.aiFix = w === 'q' ? { ...b, ctn: 0, pcs: 0, qty: r.fixQ } : { ...b, rate: r.fixR }; r.aiFixUser = true; r.fixNote = 'Aap ne bill ke hisaab se lagaya'; r.force = ''; }),
  mode: (i, m) => kgJudge(i, r => { r.force = m; }),
  raiseW: l => { const x = { ...l }; KG.up(x); return x; },
  up: l => { for (const sd of ['wp', 'wc', 'rp', 'rc']) if (!(sd === 'wc' && wAll > 0) && !(sd === 'wp' && wPc > 0)) setMode(l, sd, 'pn'); recalc(l); },
  raise: l => { KG.up(l); keepDraft(); },
  add: () => { kgFind = true; rerender(); window.scrollTo({ top: 0 }); setTimeout(() => { const q = $('search'); if (q) { q.focus(); } }, 60); },
  stamp: () => { void kgStamp(); },
  fin: done => { kgF = null; kgReset(); rerender(); if (done) { try { window.ntPpSaved?.('new'); } catch {} } }
};
function kgJudge(i, f) { const r = aiRows && aiRows[i]; if (!r) return; if (r.pt && lineAt(r)) mgSplit(lineAt(r), r); f(r); jJudge(r, billFmtOf(supplier)); mgAll(); keepDraft(); }
async function kgStamp() {   // Thappa: save → PC POS mein bill banaye → (malik) post + check ka nishan → mohar. PC chup / ghalti = saaf wajah, post kabhi andaze se nahi
  if (saving || kgF) return;
  const own = isOwner() && typeof window.ntPostWait === 'function', { mine, bill } = KG.totals(), fq = r2(bill - mine), P = partyOf(supplier), amt = payTotal();
  if (bill > 0 && Math.abs(fq) >= 1 && !confirm(`Bill par Rs ${num(bill)} likha hai, hamari lines Rs ${num(mine)}.\nFarq Rs ${num(Math.abs(fq))}.\n\nPhir bhi bhejein?`)) return;
  const F = { snap: kgSnap(), st: 'send', why: '', lbl: P?.name || 'Supplier' };
  let r = null; try { r = await save({ kg: F, kgPost: own }); } catch (e) { r = { ok: false }; notice('Nahi gaya: ' + (e?.message || e)); }
  if (!r || !r.ok) { if (kgF === F) kgF = null; rerender(); return; }
  const step = (st, why = '') => { F.st = st; F.why = why; const seen = !!document.querySelector('.kg-desk'); if (kgF === F && seen) rerender(); else if (!['wait', 'post'].includes(st)) notice(`${st === 'bad' ? '⚠️' : '✅'} ${F.lbl} · Rs ${num(amt)}: ${st === 'ok' ? 'POST ho gaya' : st === 'made' ? 'POS mein bill ban gaya' : why}`); };
  step('wait');
  const u = await waitAppPurchase(r.id, 180000);
  if (!u.ok) { step('bad', u.late ? 'PC ne 3 minute mein jawab nahi diya. PC on hote hi bill khud ban jayega, post baad mein Purchase list se karein.' : 'POS mein bill nahi bana. ' + u.why.replace(/^Update nahi hua: /, '')); return; }
  const rw = u.rateError ? 'Bill ban gaya, magar rate nahi lage: ' + u.rateError : '';
  if (!own) { step('made', rw); return; }
  if (!(u.purchaseId > 0)) { step('bad', 'Bill ban gaya, post nahi hua (number nahi mila). Purchase list se post karein.'); return; }
  step('post');
  const g = await window.ntPostWait('post', [u.purchaseId]);
  if (!(g?.ok > 0)) { step('bad', 'Bill ban gaya, post NAHI hua: ' + ((g?.errors || [])[0] || 'PC se jawab nahi aaya') + '. Purchase list se post karein.'); return; }
  try { await cloud.setBillCheck?.('pos-' + u.purchaseId, true, { n: nameOf() || 'Malik', billNo: u.purchaseNo, date: todayStr(), pid: String(P?.id || ''), amt: Math.round(amt * 100) }); } catch {}
  step('ok', rw);
}
// v2.602.0: ⚡ bill-quick.js ka rishta — dikhana wahan, hisaab / save / kholna yahan ke PURANE raaste
const bqRow = (l, c) => ({ id: String(l.id), name: l.name, qty: linePcs(l), c: r4(c ?? effCost(l)), w: Number(l.wpcs) || 0, wc: Number(l.wctn) || 0, r: Number(l.rpcs) || 0, rc: Number(l.rctn) || 0, pk: packOf(l), g: Number(l.godam) || 0, o: l.q0 > 0 ? { q: l.q0, c: Number(l.c0) || 0, w: Number(l.oldW) || 0, wc: packOf(l) ? wcBase(l) * packOf(l) : 0, r: Number(packOf(l) ? l.oldR2 : l.oldR) || 0, rc: packOf(l) ? (Number(l.oldR) || 0) * packOf(l) : 0 } : null });   // o = bill khulte waqt ke hindse (haath ki ghalti: 132 ki jagah 1320)
const BQ = {
  get cloud() { return cloud; }, notice: t => notice(t), owner: () => isOwner(), rerender: () => rerender(), bills: () => pcBillsOf(),
  busy: () => saving || bcBusy || !!navBusy, dirty: () => cart.length > 0 && (!edit || editSnap !== cartSig()), pics: () => billPics, rows: () => cart.map(l => bqRow(l)), fit: () => { if (posMode()) posFit(); }, canAi: () => canUse() && !!aiBillOf,
  cur: () => edit && Number(edit.purchaseId) && cart.length ? { id: 'pos-' + Number(edit.purchaseId), pid: Number(edit.purchaseId), no: billN(edit.billNo) || edit.billNo, party: partyOf(supplier)?.name || 'Supplier', partyId: supplier, rs: payTotal(), stamp: edit.stamp, gone: edit.gone || 0 } : null,
  line: i => {   // v2.603.0: band (patli) line ke hindse — WAHI khane jo khuli line mein
    const l = cart[i]; if (!l) return null; const pk = packOf(l), c = Number(l.costP) || 0, e = effCost(l), n = {}, s = stock();
    for (const x of cart) n[Number(x.godam) || 0] = (n[Number(x.godam) || 0] || 0) + 1; const mg = Number(Object.entries(n).filter(x => Number(x[0])).sort((a, b) => b[1] - a[1])[0]?.[0]) || 0, g = Number(l.godam) || 0;
    const q = [pk && Number(l.ctn) > 0 ? num(l.ctn) + ' ' + String(l.cName || 'Ctn').toLowerCase() + ' ×' + num(pk).replace(/,/g, '') : '', Number(l.pcs) > 0 ? num(l.pcs) + ' ' + String(l.uName || 'Pcs').toLowerCase() : ''].filter(Boolean).join(' + ');
    return { id: String(l.id), name: l.name, pk, q: q || 'tadad?', amt: lineTotal(l), c, cc: pk ? r2(c * pk) : 0, eff: c > 0 && Math.abs(e - c) > 0.004 ? r2(e) : 0, w: Number(l.wpcs) || 0, wc: pk ? Number(l.wctn) || 0 : 0, r: Number(l.rpcs) || 0, rc: pk ? Number(l.rctn) || 0 : 0, nw: nafaNow(l, 'wp'), nwc: pk ? nafaNow(l, 'wc') : null, nr: nafaNow(l, 'rp'), nrc: pk ? nafaNow(l, 'rc') : null, g: s.branches.length > 1 ? (!g ? '?' : g !== mg ? s.branchName(g, s.names) : '') : '' };
  },
  openLine: (i, on) => slimOpen(i, on), undo: (t, fn) => undoBar(t, fn), naMila: () => (aiRows || []).filter(r => !r.skip && !r.key).length,   // v2.606.0: bill ki tasveer ki jin lines ka item nahi mila
  rowsOf: b => {   // baqi list ki ginti: bill khole baghair wohi rate jo khulne par lagte hain (ppLoadBill)
    const s = stock(); if (!s.loaded) return null;
    return (b.lines || []).map(x => { const it = s.items.find(r => String(r.id) === String(x.itemId)); if (!it) return null; const o = baseOf(it, x), pk = Number(it.pack) > 1 ? Number(it.pack) : 0;
      return { id: String(it.id), name: it.name, qty: Number(x.qtyPcs) || 0, c: r4(Number(x.ratePcs) || o.oldCost), w: Number(o.oldW) || 0, wc: pk ? ctnOf(wcBase(o), pk) : 0, r: Number(pk ? o.oldR2 : o.oldR) || 0, rc: pk ? ctnOf(o.oldR, pk) : 0, pk, g: Number(x.godamId) || 0 }; }).filter(Boolean);
  },
  save: () => save({ direct: true, bq: 1 }), waitApp: (id, ms) => waitAppPurchase(id, ms),
  open: (id, pid, upd) => { navBusy = 'Bill'; return openBillForEdit(id, pid, Number(upd) || 0, false, { force: 1, baqi: 1 }).catch(e => { notice('✕ ' + (e?.message || e)); return false; }).finally(() => { navBusy = ''; rerender(); }); },
  step: d => navGo(d),
  next: async () => {   // agla baqi bill; aage na ho to list ka pehla; kuch na ho = khatam
    editSnap = cart.length ? cartSig() : editSnap; editNav = null;
    if (numNbr(1).length) { await navGo(1); return; }
    for (let i = 0; i < 6; i++) { const f = bqFirst(); if (!f) break; const n0 = navCur; navBusy = 'Bill'; let r = false; try { r = await openBillForEdit(f.id, f.partyId, 0, false, { nav: 1 }); } catch (e) { notice('✕ ' + (e?.message || e)); } finally { navBusy = ''; } if (r === true) { rerender(); return; } if (r !== 'skip') break; if (navCur === n0) bqMiss(f.id, 'khul nahi saka'); }
    ppWipe(); keepDraft(); rerender(); notice(bqOld() > 0 ? `✅ Is list ke sab bill dekh liye. ${bqOld()} purane bill ab bhi khule hain, Baqi mein dekhein` : '✅ Is list ke sab bill dekh liye');
  },
  fresh: () => {
    if (cart.length && (!edit || editSnap !== cartSig()) && !confirm(edit ? 'Is bill mein tabdeeli SAVE nahi hui. Chhor kar naya purchase shuru karein?' : 'Yeh naya purchase adhoora hai. Saaf kar ke dobara shuru karein?')) return;
    ppWipe(); fromEntry = null; supOpen = true; keepDraft(); rerender(); setTimeout(() => $('ppSupQ')?.focus(), 60);
  },
  viewPics: (p, i) => { if (p.length) viewSavedPics(p, i); },
};
export function renderPP() {
  installHooks(); watchToday();
  if (kgF && (cart.length || (aiRows && aiRows.length) || edit)) kgF = null;   // naya kaam shuru = purani mohar hat gayi (peeche ka kaam chalta rehta hai)
  const kg = kgOn(); if (kg) kgSupLoad();
  const bq = !kg && bqOn(), bqE = bq && !!(edit && Number(edit.purchaseId)) && cart.length > 0;   // v2.602.0
  if (cart.length && !cart.some(l => l.k === selKey)) selKey = cart[cart.length - 1].k;   // v2.121.0: chips patti ke liye hamesha ek item chuna
  const s = stock();
  const total = payTotal();   // v2.508.0: party ke khate wali (kiraya ke baghair)
  const gopts = b => (Number(b) ? '' : '<option value="0" selected disabled>— Godam chunein —</option>') + s.branches.map(x => `<option value="${x}"${Number(x) === Number(b) ? ' selected' : ''}>${esc(s.branchName(x, s.names))}</option>`).join('');
  const pos = posMode();
  const P = partyOf(supplier), hdShow = pos && (hdOpen || supOpen);   // v2.120.0: supplier + godam chun liya = sirf patti · v2.310.0: phone par upar ka form KABHI nahi (malik: supplier = chip, godam item ke andar, Edit chhodo nahi)
  const ini2 = n => String(n || '').trim().split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0]).join('').toUpperCase() || '?';
  const hdBar = pos ? '' : `<button type="button" class="pp-hbar pp-supchip${P ? '' : ' pp-hbar-need'}${supOpen ? ' is-in' : ''}" data-pp-supdd="1" aria-expanded="${supOpen ? 'true' : 'false'}" title="Supplier chunein / badlein"><span class="pp-av">${P ? esc(ini2(P.name)) : '👤'}</span><b>${P ? esc(P.name) : 'Supplier chunein'}</b>${invoiceNo ? `<span class="pp-hsep">·</span><span>Bill# ${esc(invoiceNo)}</span>` : ''}${Number(pct) ? `<span class="pp-hsep">·</span><span>⚙️ +${num(pct)}%</span>` : ''}<i>${supOpen ? '▴' : '▾'}</i></button>`;
  const supDrop = !pos && supOpen ? `<div class="pp-sup-pick pp-supdrop"><label class="pp-sdq"><span aria-hidden="true">🔍</span><input id="ppSupQ" type="search" placeholder="Supplier ka naam / mobile likhein" value="${esc(supQuery)}" autocomplete="off" enterkeyhint="search"></label><div class="pp-sup-list">${supList()}</div></div>` : '';   // v2.310.0: chip dabao = neeche list (search + ⭐ Aksar), naam dabao = chun liya
  const posHd = pos ? `<div class="pp-posh"><fieldset><legend>Basic Information</legend>
      <label>Purchase No: <input readonly value="${esc(edit?.billNo || '(naya)')}"></label>
      <label>Party Inv No: <input maxlength="40" data-pp-inv="1" value="${esc(invoiceNo)}"></label>
      <label class="pp-posd">Date: <input readonly value="${esc(String(day || new Date().toLocaleDateString('en-GB')))}"></label>
      <label class="pp-poss">Supplier: <button type="button" class="pp-possup${P ? '' : ' need'}" data-pp-hd="1">${P ? esc(P.name) : '— Supplier chunein —'} ▾</button></label>
      ${bq ? `<div class="bqk-tools">${KG.tools()}</div>` : `<label class="pp-posw pp-posd" title="Har item ka Wholesale rate = khareed + itna % (CTN + PCS) — khud">W %: <input type="number" min="0" step="any" inputmode="decimal" data-pp-wpos="1" value="${wAll || ''}" placeholder="0"> <span title="Bill ka discount — sab items ki khareed se raqam ke hisaab se minus">Disc:</span> <input type="number" min="0" step="any" inputmode="decimal" data-pp-disc="1" value="${disc || ''}" placeholder="0"> <span title="Mazdoori / kiraya — sab items ki khareed mein raqam ke hisaab se plus">Mazd:</span> <input type="number" min="0" step="any" inputmode="decimal" data-pp-xtra="1" value="${xtra || ''}" placeholder="0"> <span title="Kiraya (humne diya) — sab items ki khareed mein plus, party ke khate mein NAHI">Kiraya:</span> <input type="number" min="0" step="any" inputmode="decimal" data-pp-kir="1" value="${kir || ''}" placeholder="0"></label>`}
    </fieldset></div>` : '';
  if (pos) wai.watch();
  const nxB = edit || navCur ? numNbr(1)[0] : null, pvB = edit ? numNbr(-1)[0] : null, hasNx = !!nxB;   // v2.310.0: bill number se agla / pichhla
  const goLbl = bcBusy ? '⏳' : pos ? '✓ Check + 📌 Post' + (hasNx ? ' · agla ›' : editNav?.bc ? ' · list ›' : '') : '✓ Check + 📌 Post' + (hasNx || editNav?.bc || editNav?.pu ? ' ›' : '');
  const bcOn = !bq && !!(edit && Number(edit.purchaseId) && typeof window.ntBcTick === 'function'), totIn = (bcOn || bqE) && !pos && cart.length > 0;   // v2.309.0: phone — total bhi isi patli patti mein (alag bara dabba nahi)
  const bcBar = bq ? (bqE ? bqBar() : bqEmptyBar()) : (bcOn ? `<div class="pp-bc${totIn ? ' pp-bc3' : ''}" data-mn-keep="1">${window.ntBcTick('pos-' + Number(edit.purchaseId), 'big')}${typeof window.ntBcGo === 'function' ? `<button type="button" class="got pp-bcgo" data-pp-bcgo="1"${bcBusy ? ' disabled' : ''}>${goLbl}</button>` : ''}${totIn ? `<span class="pp-btot"><small>${billN(edit.billNo) ? 'Bill ' + billN(edit.billNo) + ' · ' : ''}${cart.length} item</small><strong id="ppTotal">Rs ${num(total)}</strong></span>` : ''}</div>` : '');   // v2.128.0: ✓ Check + 📌 Post patti form band hone par bhi dikhe
  $('summary').innerHTML = `<div class="stock-head sale-head pp-head${pos ? ' pp-posr' : ' pp-cmp'}${kg ? ' kg-sum' + (kgFind ? ' kg-find' : '') : ''}" data-pp-root="1">
    ${pos ? posHd : kg ? '' : `<div class="pp-hrow">${hdBar}${xChipHTML('d')}${xChipHTML('m')}${xChipHTML('k')}<span class="pp-wbox"><span class="pp-wchip${wAll > 0 ? ' is-in' : ''}" data-pp-wchip="1" role="button" tabindex="0" title="Wholesale % — sab items par"><b>W ${wAll > 0 || wPc > 0 ? num(wAll) + (wPc !== wAll ? '/' + num(wPc) : '') + '%' : '%'}</b><em>${wOpen ? '▴' : '▾'}</em><span class="pp-wsw" data-pp-wsw="1" role="switch" aria-checked="${wAll > 0}" title="On / Off"><i></i></span></span>${wOpen ? wDropHTML() : ''}</span></div>${supDrop}`}${bcBar}${fromBarHTML()}<div class="pp-hd${hdShow ? '' : ' pp-hd-off'}">
    <div class="pp-modes"><button type="button" class="on">🧾 Items wali bill</button>${photoFormOf ? '<button type="button" data-pp-photo="1" data-mn="pp.photo" data-mn-i="📷" data-mn-t="Sirf photo" data-mn-s="photo + raqam (bina items)" data-mn-g="🧾 Purchase — kaam">📷 Sirf photo + raqam</button>' : ''}</div>
    ${billStripHTML()}
    ${edit && pos ? `<div class="pp-edit"><b>✏️ EDIT — POS bill ${esc(edit.billNo || '')}</b><small>Save par yahi bill POS mein UPDATE hoga (naya nahi banega)</small><button type="button" data-pp-edit-off="1">✕ Edit chhodo</button></div>` : ''}
    ${pos ? supplierBox() : ''}
    <div class="pp-meta">
      ${s.branches.length && pos ? `<label class="${Number(godam) ? '' : 'pp-need'}">Godam (sab items)<select data-pp-godam="1">${gopts(godam)}</select></label>` : ''}
      <label data-mn-box="pp.inv" data-mn-i="🔢" data-mn-t="Supplier bill #" data-mn-s="${esc(invoiceNo || 'ikhtiyari')}" data-mn-g="🧾 Purchase — kaam">Supplier bill # <input maxlength="40" data-pp-inv="1" value="${esc(invoiceNo)}" placeholder="ikhtiyari"></label>
    </div>
    <button type="button" class="pp-addpatti" id="ppAddPatti" data-mn-open="pp.xtra"${(Number(pct) || Number(xtra) || Number(disc) || Number(kir)) ? '' : ' hidden'}>${pattiTxt()}</button>
    <div class="pp-addbox" data-mn-box="pp.xtra" data-mn-i="⚙️" data-mn-t="% · Mazdoori" data-mn-s="har item ki khareed mein jorein" data-mn-g="🧾 Purchase — kaam">
    <div class="pp-meta pp-add">
      <label>+ % (har item par)<input type="number" min="0" step="any" inputmode="decimal" data-pp-pct="1" value="${pct || ''}" placeholder="0"></label>
      <label>Mazdoori / kharcha Rs${xtraName ? ' (' + esc(xtraName) + ')' : ''}<input type="number" min="0" step="any" inputmode="decimal" data-pp-xtra="1" value="${xtra || ''}" placeholder="0"></label>
      <label>Discount Rs (sab items se minus)<input type="number" min="0" step="any" inputmode="decimal" data-pp-disc="1" value="${disc || ''}" placeholder="0"></label>
      <label>🚚 Kiraya Rs (humne diya — party ke khate mein nahi)<input type="number" min="0" step="any" inputmode="decimal" data-pp-kir="1" value="${kir || ''}" placeholder="0"></label>
    </div>
    ${pctChipsHTML()}
    <p class="stat-note pp-addnote" id="ppXtraNote">${xtraNoteText()}</p>
    </div>
    ${P && !supOpen && (!s.branches.length || Number(godam)) ? '<button type="button" class="pp-hdup" data-pp-hd="0">▴ Form band</button>' : ''}
    </div>
    ${cart.length && !pos && !totIn && !kg ? `<div class="sale-total"><small>Purchase · ${cart.length} items</small><strong id="ppTotal">Rs ${num(total)}</strong></div>` : ''}
    <div class="account-tools pp-tools">${kg ? '' : bqMenu()}${waiChip()}${kgAble() ? `<button type="button" data-pp-kgsw="1" data-mn="pp.kg" data-mn-i="${kg ? '↩' : '📄'}" data-mn-t="${kg ? 'Purani screen' : 'Kaghaz wali screen'}" data-mn-s="is phone par yaad rahega" data-mn-g="🧾 Purchase — kaam">${kg ? '↩ Purani screen' : '📄 Kaghaz wali screen'}</button>` : ''}${kg && !kgF && isOwner() ? `<button type="button" data-pp-kgsend="1" data-mn="pp.kgsend" data-mn-i="💾" data-mn-t="Sirf POS mein bhejo" data-mn-s="post nahi hoga" data-mn-g="🧾 Purchase — kaam">💾 Sirf POS mein bhejo</button>` : ''}${isPcW() ? `<button type="button" data-pp-mob="1" data-mn="pp.mob" data-mn-i="${ppMob ? '🖥' : '📱'}" data-mn-t="${ppMob ? 'POS jaisa (table)' : 'Mobile jaisa'}" data-mn-s="screen ka dhancha · sirf is PC par" data-mn-g="🧾 Purchase — kaam">${ppMob ? '🖥 POS jaisa' : '📱 Mobile jaisa'}</button>` : ''}<button type="button" data-pp-newitem="1" data-mn="pp.newitem" data-mn-i="➕" data-mn-t="Naya item" data-mn-s="POS mein naya item banao" data-mn-g="🧾 Purchase — kaam">➕ Naya item</button><button class="sh-wide" id="ppTodayBtn" data-pp-today="1" data-mn="pp.today" data-mn-i="📋" data-mn-t="Aaj ke bill" data-mn-s="app se bane · POS haalat" data-mn-n="${today.length || ''}" data-mn-g="🧾 Purchase — kaam">${todayLabel()}</button>${pos && canUse() ? `<button class="sh-wide" data-pp-ai="1" data-mn="pp.ai"${bqE || (bq && bqPane()) ? '' : ' data-mn-keep="1"'} data-mn-i="📄" data-mn-t="Bill ki tasveer" data-mn-s="bill ki photo upar lagao" data-mn-g="🧾 Purchase — kaam">📄 Bill ki tasveer</button>` : aiBillOf && canUse() ? '<button class="sh-wide" data-pp-ai="1" data-mn="pp.ai" data-mn-i="🤖" data-mn-t="Tasveer se" data-mn-s="bill ki photo se items" data-mn-g="🧾 Purchase — kaam">🤖 Bill ki tasveer se items</button>' : ''}${aiRows && aiRows.length && !pos && !kg && !bqSlim() ? `<button class="sh-wide" data-pp-jopen="1" data-mn="pp.jaanch" data-mn-keep="1" data-mn-i="🔎" data-mn-t="Jaanch kholo" data-mn-s="AI ki parhi lines" data-mn-n="${aiRows.filter(r => !r.skip && !r.done).length || ''}" data-mn-g="🧾 Purchase — kaam">🧾 Jaanch kholo (${aiRows.filter(r => !r.skip && !r.done).length} baqi)</button>` : ''}${(() => { try { return typeof window.ntCan !== 'function' || window.ntCan('pur.check'); } catch { return true; } })() ? '<button class="sh-wide" data-bc-screen="1" data-mn="pp.check" data-mn-i="✅" data-mn-t="Bill check" data-mn-s="POS bills check / baqi" data-mn-g="🧾 Purchase — kaam">✅ Bill check</button>' : ''}${canUse() && !edit ? '<button class="sh-wide" data-pp-pcbills="1" data-mn="pp.pcbill" data-mn-i="✏️" data-mn-t="PC ka bill" data-mn-s="POS bill edit karein" data-mn-g="🧾 Purchase — kaam">✏️ PC ka bill edit karein</button>' : ''}${packGaps().length ? `<button data-pp-packs="1" data-mn="pp.packs" data-mn-i="📦" data-mn-t="Carton khali" data-mn-s="carton size likhein" data-mn-n="${packGaps().length}" data-mn-g="🧾 Purchase — kaam">📦 Carton size khali (${packGaps().length})</button>` : ''}${canGrid() && !kg && !bqRows() ? `<div class="pp-vseg" data-mn-seg="pp.view" data-mn-i="📊" data-mn-t="Bill ka look" data-mn-g="🧾 Purchase — kaam"><button type="button" class="${isGrid() ? 'is-in' : ''}" data-pp-view="grid">📊 Table</button><button type="button" class="${isRows() ? 'is-in' : ''}" data-pp-view="rows">☰ Lines</button><button type="button" class="${viewNow() === 'card' ? 'is-in' : ''}" data-pp-view="card">🗂 Card</button></div>` : ''}${supplier ? '<button data-pp-copy="1" data-mn="pp.copy" data-mn-i="📑" data-mn-t="Pichhla copy" data-mn-s="isi supplier ka pichhla bill" data-mn-g="🧾 Purchase — kaam">📑 Pichhla bill copy</button>' : ''}</div>
  </div>`;
  const si = $('search'); if (si) si.placeholder = '📷 scan ya item ka naam / code (Enter)';
  if (s.failed) { $('list').innerHTML = `<div class="empty"><strong>Items nahi mile</strong><p>${esc(s.failed)}</p></div>`; $('actions').innerHTML = ''; return; }
  if (!s.loaded) { $('list').innerHTML = stockWaitHTML(); $('actions').innerHTML = ''; return; }

  const q = norm(si?.value || '');
  const camRow = '';   // v2.128.0: malik — 🎤 mic + "Wohi item dobara" patti khatam; 📷 scan search ke andar (scanInSearch)
  scanInSearch(true);
  let found = '';
  if (q) {
    const hits = smartSearch(s.items, q, 25);
    found = `<div class="sale-found">${hits.length ? hits.map(r => `<button type="button" class="sale-hit" data-pp-add="${esc(r.id)}"><b>${esc(r.name)}</b><small>${esc(r.code || '')} · khareed ${num(r.prate)}${Number(r.pack) > 1 ? ' · 1 ' + esc(r.cName || 'Ctn') + ' = ' + num(r.pack) : ''}${window.ntCan?.('stock.see') !== false ? ' · stock ' + num(r.stock) : ''}</small></button>`).join('') : '<p class="stat-note">Koi item nahi mila</p>'}</div>`;
  }
  if (supplier && !q) loadSupItems(supplier);
  const si2 = supplier && !q && !cart.length ? (supItems.get(supplier)?.list || []).map(x => s.items.find(r => String(r.id) === String(x.id))).filter(Boolean).slice(0, 12) : [];
  if (si2.length) found = `<div class="sale-found"><p class="stat-note" style="margin:0 0 4px">📦 Is supplier se aksar aane wale</p><div class="mchips">${si2.map(r => `<button type="button" data-pp-add="${esc(r.id)}">${esc(r.name)}</button>`).join('')}</div></div>`;
  const bar = cart.length && !pos ? `<div class="ws-chips" data-mn-box="pp.nafa" data-mn-i="📈" data-mn-t="Nafa sab par" data-mn-s="wholesale % sab items par" data-mn-g="🧾 Purchase — kaam"><small>Wholesale nafa SAB items par (naye khareed ke upar):</small>${W_CHIPS.map(p => `<button type="button" data-pp-wall="${p}">+${p}%</button>`).join('')}<input id="ppWCustom" type="number" inputmode="decimal" min="0" step="0.01" placeholder="apni %"><button type="button" data-pp-wall-custom="1">Lagao</button><button type="button" data-pp-old-all="1">↺ Sab par purana nafa</button></div>` : '';
  if (kg) {
    const F = kgF, on = note || gallaMode !== 'none';
    $('list').innerHTML = (kgFind && q ? found : '') + (F ? kgFlowHTML(F) : kgHTML() + bar + `<div class="sale-pay kg-pay" data-mn-box="pp.pay" data-mn-i="💵" data-mn-t="Note · Galla se cash" data-mn-s="${gallaMode !== 'none' ? 'Rs ' + num(gallaRs()) : 'ikhtiyari'}" data-mn-g="🧾 Purchase — kaam"${on ? ' data-mn-keep="1"' : ''}><label>Note (ikhtiyari)<input maxlength="100" data-pp-note="1" value="${esc(note)}"></label>${gallaHTML()}</div>`);
    if (F && ['ok', 'made'].includes(F.st)) F.shown = true;
    const A = $('actions'); A.classList.remove('pp-foot', 'pp-small'); A.innerHTML = F ? kgFlowFoot(F) : kgFoot(saving, isOwner());
    kgPaint(F ? F.snap : null); return;
  }
  const rows = isGrid() ? gridHTML(s, gopts) : isRows() ? rowsHTML(s, gopts) : cart.map((l, i) => [l, i]).reverse().map(([l, i]) => {   // v2.33: nayi line upar (index wahi) · v2.120.0: table
    const fl = lineFlags(l), isOpen = lineView === 'all' || l.k === openKey || cart.length < 2;
    if (!isOpen) return passFilter(l, fl) ? lineMiniHTML(l, i, fl) : '';   // v2.96.4: chhoti patti
    return lineCardHTML(l, i, s, gopts);
  }).join('');
  const fN = !!(edit && navCur);   // v2.309.0: neeche ki patti mein ‹ › (malik) · v2.310.0: bill number se, har khule bill par
  const foot = cart.length && pos ? ((posX || gallaMode !== 'none') ? `<div class="sale-pay pp-posx"><label>Note (ikhtiyari)<input maxlength="100" data-pp-note="1" value="${esc(note)}"></label>${gallaHTML()}</div>` : '') + (edit && !fN ? navHTML() : '')
    : cart.length ? `<div class="sale-pay"><label>Note (ikhtiyari)<input maxlength="100" data-pp-note="1" value="${esc(note)}"></label>
    ${gallaHTML()}
    ${edit && !fN ? navHTML() : ''}
    <p class="stat-note">Bill POS mein baqi bills jaisa (credit, open) banega — post baad mein "📌 post" se. ${edit ? 'Payment ki entry pehle jaisi alag.' : 'Galla se cash chuna to galla wala "de diye" dabate hi supplier ko payment khata mein khud lag jayegi.'}</p></div>` : '';
  const pinned = billPin && billPics.length ? (billHide ? `<div class="pp-billbar pp-billmin"><button type="button" class="pp-bmin" data-pp-bshow="1">📄 Bill${billPics.length > 1 ? ' ' + (billIx + 1) + '/' + billPics.length : ''} · ▼ Dikhao</button><button type="button" data-pp-pin="1" aria-label="Hatao">✕</button></div>`   // v2.146.0: ▲ Chhupao = patli patti, items upar (malik)
    : `<div class="pp-billbar" data-zoom="${billZoom}"><div class="pp-billwrap"><img src="${billPics[Math.min(billIx, billPics.length - 1)]}" alt="bill"></div><div class="pp-billacts"><button type="button" class="pp-bhide" data-pp-bhide="1">▲ Chhupao</button><button type="button" data-pp-zoom="-1">−</button><button type="button" data-pp-zoom="1">+</button>${billPics.length > 1 ? `<button type="button" data-pp-nextpic="1">${billIx + 1}/${billPics.length} ›</button>` : ''}<button type="button" data-pp-pic="${billIx}">⤢ Poori screen</button>${aiBillOf && !aiRows ? '<button type="button" class="pp-picai" data-pp-picai="1">🤖 Is se items</button>' : ''}<button type="button" data-pp-pin="1">✕</button></div></div>`) : '';
  const pj = aiRows && aiRows.length && !bqSlim() ? posJbar() : '', showTbl = cart.length || (pj && aiRows.some(r => !r.skip && !r.key));
  $('list').innerHTML = (navBusy ? `<div class="pp-navbusy">⏳ ${esc(navBusy)} khul raha hai…</div>` : '') + (bq ? bqStripBox() : '') + flowHTML() + (pj || (bq && (bqE || bqPane())) ? '' : pinned) + pj + camRow + found + (showTbl ? bar + (isGrid() || isRows() ? '' : foldBarHTML()) + `<div class="sale-cart${isGrid() || isRows() ? ' pp-gridc' : ''}${isRows() ? ' pp-pur' + (isPcW() ? ' pp-wide' : '') : ''}">${rows || '<p class="stat-note">Is chunao mein koi item nahi</p>'}</div>` + foot :
    (q ? '' : edit && !navBusy ? `<div class="empty"><strong>Bill ${esc(billN(edit.billNo) || edit.billNo || '')} mein koi item nahi bacha</strong><p>POS mein kuch nahi badla. Khali bill nahi jata.</p><div class="pp-nav-row"><button type="button" class="got" data-pp-emp="open">Bill dobara kholo</button><button type="button" data-pp-emp="new">＋ Naya purchase</button></div></div>` : (navCur && !navBusy ? navHTML(!ppFlow) : '') + `<div class="empty"><strong>Naya purchase bill</strong><p>Upar supplier chunein, phir item ka naam likhein ya 📷 se scan karein.</p></div>`));
  if (Date.now() - ppAddAt < 1800 && ppAddAt !== ppScrolled) { ppScrolled = ppAddAt; requestAnimationFrame(() => keepScan(document.querySelector('.pp-line.fresh'))); }   // scan box upar rahe (nayi line us ke neeche)
  $('actions').parentElement && $('actions').classList.toggle('pp-foot', CBAR_ON && !pos && cart.length > 0 && (isGrid() || isRows()));   // v2.121.0: chips ki patti footer ke andar
  $('actions').classList.toggle('pp-small', cart.length > 0);   // v2.128.0: malik — neeche ke buttons chhote (📷 search mein chala gaya)
  const nvB = (d, on, t, lb) => fN ? `<button type="button" class="pp-nv" data-pp-nav="${d}"${on && !bcBusy ? '' : ' disabled'} aria-label="${lb}" title="${lb}">${t}</button>` : '';
  $('actions').innerHTML = (CBAR_ON && !pos && cart.length && (isGrid() || isRows()) ? cbarHTML() : '') + (cart.length ? `${nvB(-1, pvB && !navBusy, '‹', pvB ? 'Pichhla: ' + nbrLbl(pvB) : 'Pichhla bill')}${pos ? `<button type="button" data-pp-posx="1">📝 Note · 💵 Galla${note ? ' ✓' : ''}</button>` : ''}<button class="give" data-pp-clear="1">✕ Naya</button>
    <button class="got" data-pp-save="1"${saving ? ' disabled' : ''}>${saving ? '⏳ Bhej raha…' : saveLabel(total)}</button>${bqE ? bqFootGo() : ''}${nvB(1, nxB && !navBusy, '›', nxB ? 'Agla: ' + nbrLbl(nxB) : 'Agla bill')}` : '');
  if (pos) requestAnimationFrame(() => { posFit(); if (pj) posJpaint(); }); else if (pj) requestAnimationFrame(posJpaint);
  $('actions').classList.toggle('bqk-foot', bqE);
  if (isRows()) fitRows();
  bqAfter();
}
// v2.121.0: ☰ COMPACT LINES (phone) — malik ne preview OK kiya: har item 3 line (naam · pehle · Rs / tadad + khareed / W · R · Retail), nafa % khane ke upar;
// chips screen par NAHI — neeche ek chipki patti (cbarHTML) chune hue item ke liye (W / R chips · ↺ · 🏷 = Retail · 🏬 godam · ✕).
// v2.380.0 (malik 25 Nov, PC '📱 Mobile jaisa' ki tasveer: 'likhai gehri + bari · dabba sirf hindson jitna · naam dabbon ki seedh mein · W laal · parchoon neela ·
//   raqam peela · carton / piece ka rang na chherna'): sale-cart par .pp-pur (sirf purchase — wa-sale ki .pp-cr nahi) + PC (isPcW) par .pp-wide = har item EK qatar
//   (naam baayein, phir 10 chhote dabbe; tang screen par container query se do qatar). Dabbon par ppk-* (q · kc · kp · a · w · r · c · p · m), groups ppk-g1 / ppk-g2. Rang phone par bhi.
const nfI = (n, lo) => n == null ? '' : `<i class="${n < 0 ? 'neg' : lo ? 'lo' : ''}">${n}%</i>`;
// v2.603.0: bill check ki patli line dabao = wahin poori khule, doosri band (screen dobara nahi banti)
function slimOpen(i, on) {
  const l = cart[i], el = document.querySelector(`#list .pp-cr.bqk-cl[data-pp-line="${i}"]`); if (!l || !el) return;
  const o = on || !el.classList.contains('is-in'); openKey = o ? l.k : '';
  for (const x of document.querySelectorAll('#list .pp-cr.bqk-cl')) { const y = o && x === el; x.classList.toggle('is-in', y); x.querySelector('.bqk-s')?.setAttribute('aria-expanded', String(y)); }
  const L = $('list'); L.classList.add('bqk-nt'); clearTimeout(slimT); slimT = setTimeout(() => L.classList.remove('bqk-nt'), 480);
  if (o) { selSet(l.k); fitRows(); if (!on) requestAnimationFrame(() => slimShow(el)); }
}
// .bqk-nt = line khulte / band hote hi aadha second koi tap nahi ginta: jaldi do tap mein ungli ke neeche ✕ Hatao / godam aa jata tha aur item chup-chaap hat jata
let slimT = 0;
function slimShow(el) { const b = el.getBoundingClientRect(), f = $('actions')?.getBoundingClientRect(), h = document.querySelector('header')?.getBoundingClientRect(); if (b.bottom > (f?.height ? f.top : innerHeight) || b.top < (h?.bottom || 0)) el.scrollIntoView({ block: 'nearest' }); }
let undoT = 0, undoW = 0, ppSeq = 0, dels = [], delN = 0;   // v2.606.0: ppSeq = screen par kaun sa khula bill (dobara khula = naya number) · dels = is bill se hataye items · delN = abhi patti mein kitne
function undoBar(t, fn) {   // 7 second "↩ Wapas" (Dasti wali patti jaisi), neeche ke button ke upar. Screen se nikle / bill badla = patti khud band
  document.getElementById('bqkUndo')?.remove(); clearTimeout(undoT); clearInterval(undoW); if (!t) return;
  const u = document.createElement('div'); u.id = 'bqkUndo'; u.className = 'dc-undo'; u.innerHTML = `<span>${esc(t)}</span><button type="button">↩ Wapas</button>`;
  const f = $('actions')?.offsetHeight || 0; u.style.bottom = `calc(${f + 10}px + env(safe-area-inset-bottom, 0px))`;
  u.querySelector('button').addEventListener('click', () => { undoBar(''); fn(); }); document.body.append(u); undoT = setTimeout(() => undoBar(''), 7000);
  undoW = setInterval(() => { if (!document.querySelector('#summary [data-pp-root]')) undoBar(''); }, 200);
}
function delBar() {   // hataya item wapas — kai hataye hon to ek ek kar ke, aakhri pehle
  const d = dels[dels.length - 1], q = ppSeq; if (!d || delN < 1) { undoBar(''); return; }
  undoBar(delN > 1 ? `${delN} item hataye. Aakhri: ${d.x.name}` : `Hata diya: ${d.x.name}`, () => { if (q !== ppSeq || cart.includes(d.x)) return; dels.pop(); delN--; cart.splice(Math.min(d.i, cart.length), 0, d.x); keepDraft(); rerender(); delBar(); });
  document.getElementById('bqkUndo').dataset.del = '1';
}
const ppFresh = () => { ppSeq++; dels = []; delN = 0; undoBar(''); };   // screen par doosra bill / khali / wohi bill POS se dobara = purani patti ka matlab nahi
function putBack(keep) {   // bheja nahi gaya bill wapas screen par, jaisa tha
  ppFresh(); xtra = keep.xtra; xtraName = keep.xtraName; disc = keep.disc; kir = keep.kir; pct = keep.pct; aiRows = keep.rows; aiBillInfo = keep.info; cart = keep.cart; supplier = keep.supplier; godam = keep.godam; invoiceNo = keep.invoiceNo; note = keep.note; edit = keep.edit; day = keep.day;
  if (!billPics.length && keep.pics?.length) { billPics = keep.pics; if (keep.pics.every(isData)) picPut(winKey('draft'), { pics: keep.pics, at: Date.now() }); }
}
window.ntBqClose = () => { if (bqDropClose()) return true; const e = document.querySelector('#summary [data-pp-root]') && document.querySelector('#list .pp-cr.bqk-cl.is-in'); if (!e || !openKey) return false; slimOpen(Number(e.dataset.ppLine)); return true; };   // phone ka back
document.addEventListener('click', e => { const b = e.target.closest?.('#list .bqk-s'); if (b) { slimOpen(Number(b.dataset.bqkLn)); return; } const w = !e.target.closest?.('button') && e.target.closest?.('#list .bqk-cl:not(.is-in) .bqk-why'); if (w) slimOpen(Number(w.closest('.bqk-cl').dataset.ppLine)); });   // laal wajah par tap = wohi line khule
const pvTag = (l, more) => { const t = bqPvText(l.id); return `<span data-bqk-pv="${esc(l.id)}"${more ? ' data-sep=" · "' : ''}>${t ? (more ? ' · ' : '') + esc(t) : ''}</span>`; };
function rowsHTML(s, gopts, only = -1) {   // v2.593.0: only = sirf yeh line (kaghaz ke 'Sab khane')
  const gd = s.branches.length > 1, rt = canRetail();
  const inp = (k, i, v, ph, cls = '', q = false) => `<input class="${cls}${q ? ' q' : ''}" type="number" min="0" step="${q && k === 'ctn' ? '1' : 'any'}" inputmode="${q && k === 'ctn' ? 'numeric' : 'decimal'}" data-pp-${k}="${i}" value="${v === 0 || v === '' || v == null ? '' : v}" placeholder="${ph || ''}">`;
  const ch = (o, now) => o > 0 && Math.abs((Number(now) || 0) - o) > 0.004 ? 'chg' : '';
  const hint = v => v > 0 ? num(v) : '';
  const K = (lab, html, c = '') => `<label class="pp-k${c ? ' ' + c : ''}"><small>${lab}</small>${html}</label>`;   // v2.380.0: c = ppk-* (rang / chaurai)
  const jOn = aiRows && aiRows.length, { at: jAt, cf: jCf, no: jNo } = jAtMap(), W = isPcW(), sl = only < 0 && !W && bqSlim(); let jDone = 0;   // v2.286.0: AI ki lines seedhi yahan · v2.590.0: W = PC par info naam ke neeche (pehle jaisa), phone par apni line
  return cart.map((l, i) => {
    if (only >= 0 && i !== only) return '';
    const pk = packOf(l), fl = lineFlags(l), wcO = pk ? ctnOf(wcBase(l), pk) : 0, rcO = pk ? ctnOf(l.oldR, pk) : 0, oR = pk ? l.oldR2 : l.oldR, v = mrpOf(l), U = esc(l.uName || 'Pcs'), C = esc(l.cName || 'Ctn');
    const wc = nafaNow(l, 'wc'), wp = nafaNow(l, 'wp'), rc = nafaNow(l, 'rc'), rp = nafaNow(l, 'rp');
    const lo = (a, b) => a != null && b != null && a < b - 0.5;
    const g1 = pk ? [K(C, inp('ctn', i, l.ctn, '', '', true), 'ppk-q'), K(U, inp('pcs', i, l.pcs, '', '', true), 'ppk-q'), K('Kh / ' + C, inp('costc', i, l.costP ? r2(l.costP * pk) : '', hint(l.oldCost > 0 ? r2(l.oldCost * pk) : 0), ch(l.oldCost > 0 ? r2(l.oldCost * pk) : 0, l.costP ? r2(l.costP * pk) : 0)) + effTag(l, i, pk), 'ppk-kc'), K('Kh / ' + U, inp('costp', i, l.costP ? r2(l.costP) : '', hint(l.oldCost), ch(l.oldCost, l.costP)) + effTag(l, i, 1), 'ppk-kp'), K('Raqam', inp('amt', i, lineTotal(l) ? r2(lineTotal(l)) : '', 'raqam', 'a'), 'ppk-a')]
      : [K(U, inp('pcs', i, l.pcs, '', '', true), 'ppk-q'), K('Kh / ' + U, inp('costp', i, l.costP ? r2(l.costP) : '', hint(l.oldCost), ch(l.oldCost, l.costP)) + effTag(l, i, 1), 'ppk-kp'), K('Raqam', inp('amt', i, lineTotal(l) ? r2(lineTotal(l)) : '', 'raqam', 'a'), 'ppk-a')];
    const g2 = pk ? [K('W ' + C + ' ' + nfI(wc, lo(wc, wp)), inp('wctn', i, l.wctn, hint(wcO), ch(wcO, l.wctn)), 'ppk-w ppk-c'), K('W ' + U + ' ' + nfI(wp, lo(wp, wc)), inp('wpcs', i, l.wpcs, hint(l.oldW), ch(l.oldW, l.wpcs)), 'ppk-w ppk-p'), K('R ' + C + ' ' + nfI(rc, lo(rc, rp)), inp('rctn', i, l.rctn, hint(rcO), ch(rcO, l.rctn)), 'ppk-r ppk-c'), K('R ' + U + ' ' + nfI(rp, lo(rp, rc)), inp('rpcs', i, l.rpcs, hint(oR), ch(oR, l.rpcs)), 'ppk-r ppk-p'), rt ? K('🏷 Retail', inp('mrp', i, v || '', l.oldMrp ? num(l.oldMrp) : 'retail'), 'ppk-m') : '']
      : [K('W ' + U + ' ' + nfI(wp), inp('wpcs', i, l.wpcs, hint(l.oldW), ch(l.oldW, l.wpcs)), 'ppk-w ppk-p'), K('R ' + U + ' ' + nfI(rp), inp('rpcs', i, l.rpcs, hint(oR), ch(oR, l.rpcs)), 'ppk-r ppk-p'), rt ? K('🏷 Retail', inp('mrp', i, v || '', l.oldMrp ? num(l.oldMrp) : 'retail'), 'ppk-m') : ''];
    const jx = jOn ? jAt.get(l.k) : null, jc = jx != null ? jCf.get(l.k) || '' : '', mgd = jx != null && rowsOf(l).length > 1;
    let pre = ''; if (jOn && jx != null && only < 0) while (jDone < jNo.length && jNo[jDone] < jx) pre += jnDiv(jNo[jDone++]);
    const inf = [pk ? '1 ' + C + ' = ' + num(pk) : '', sl ? '' : 'pehle ' + (l.oldCost > 0 ? num(l.oldCost) : '—'), fl.warn.length ? '<i>⚠ ' + esc(fl.warn.join(', ')) + '</i>' : ''].filter(Boolean).join(' · ') + (sl ? pvTag(l, pk || fl.warn.length) : '');   // v2.603.0: POS bill ka 'pehle' = isi bill ka rate tha — check mein asal pichhli khareed
    return pre + `<div class="sale-line pp-line pp-cr${sl ? '' : (jc === 'y' ? ' jy' : jc === 'r' ? ' jr' : '') + (l.k === selKey ? ' sel' : '') + (fl.warn.length ? ' warn' : '')}${i === cart.length - 1 && Date.now() - ppAddAt < 1800 ? ' fresh' : ''}${sl ? ' bqk-cl' + (l.k === openKey ? ' is-in' : '') : ''}" data-pp-line="${i}" data-pp-sel="${esc(l.k)}">${sl ? `<button type="button" class="bqk-s" data-bqk-ln="${i}" aria-expanded="${l.k === openKey}">${bqLine(i)}</button>` : ''}
      <div class="pp-cr1"><span class="pp-no">${i + 1}.</span><b${mgd ? ` data-pp-mg="${esc(l.k)}"` : jx != null ? ` data-pp-pick="${jx}"` : ''}>${esc(l.name)}</b>${W ? `<small>${inf}</small>` : ''}<em class="pp-rs" data-pp-rs="${i}">Rs ${num(r2(lineTotal(l)))}</em></div>${jTagHTML(l, `<span class="pp-tl">${gd ? `<select class="pp-gsel${Number(l.godam) ? '' : ' need'}" data-pp-lg="${i}" aria-label="Godam">${gopts(l.godam).replace('— Godam chunein —', '🏬 Godam?')}</select>` : ''}${lblChip(i)}${oldBtn(l, i, 'ppCr')}<button type="button" class="pp-tx" data-pp-del="${i}" aria-label="Hatao">✕</button></span>`, W ? '' : inf)}
      <div class="pp-cg ppk-g1 pp-cg${g1.length}">${g1.join('')}</div><div class="pp-cg ppk-g2 pp-cg${pk ? 5 : 3}">${g2.join('')}</div>
    </div>`;
  }).join('') + (only >= 0 ? '' : jOn ? jNo.slice(jDone).map(jnDiv).join('') : '') + (only >= 0 ? '' : `<div class="pp-crf"><b>${cart.length} items${sl && gd && cart.length && cart.every(x => Number(x.godam) && Number(x.godam) === Number(cart[0].godam)) ? ` · ${cart.length > 1 ? 'sab ' : ''}${esc(s.branchName(Number(cart[0].godam), s.names))} mein` : ''}</b><b id="ppTblTot">Total Rs ${num(payTotal())}</b></div>`);
}
// ---------- v2.150.0: 🏷 BARCODE LABEL — malik: "yahan barcode ka chhota chip · save karne se pehle bhi click kare to barcode nikal aaye" ----------
//   Item card / patti ka 🏷 → khirki: asal code + packet wale (Show ✓) sub-barcode, har ek ki tadad + 🖨 (wahi cloud.requestLabel → PC label-print).
//   Rate = screen par likha NAYA R PCS (save na hua ho tab bhi); packet = tadad × naya rate jab "rate saath" ✓ (warna POS wala). Asal code par label = bill ke pieces.
//   CAP fp.lbl · rules 2.79: Sirf Purchase mulazim bhi labelJobs. AI NAHI.
const lblOk = () => { let ok = true; try { ok = typeof window.ntCan !== 'function' || window.ntCan('fp.lbl'); } catch {} return ok && !!cloud?.requestLabel; };
const lblChip = i => lblOk() ? `<button type="button" class="pp-lbl" data-pp-lbl="${i}" title="Barcode label" aria-label="Barcode label">🏷</button>` : '';
let lblRows = [];
function lblOpen(i) {
  const l = cart[i]; if (!l) return;
  const it = (stock().items || []).find(r => String(r.id) === String(l.id)) || {};
  const pos = r2(Number(it.rate2) || Number(it.rate) || 0), rp = Number(l.rpcs) > 0 ? r2(l.rpcs) : pos, U = l.uName || 'Pcs';
  const rows = [], seen = new Set(), add = x => { const c = String(x.code || '').trim(); if (!c || seen.has(c)) return; seen.add(c); rows.push({ ...x, code: c }); };
  const pcs = Math.round(linePcs(l));
  add({ code: l.code || it.code, qty: 1, price: rp, main: true, copies: Math.max(1, Math.min(1000, pcs || 1)) });
  const sbl = sblOf(l);
  for (const x of subsOf(l)) if (x.s !== false) { const q = Number(x.q) || 1; add({ code: x.b, qty: q, price: sbl && Number(l.rpcs) > 0 ? r2(q * Number(l.rpcs)) : r2(Number(x.r)), copies: 1 }); }
  for (const b of Array.isArray(it.bc) ? it.bc : []) add({ code: b, qty: 1, price: rp, copies: 1 });
  lblRows = rows.map(x => ({ ...x, itemId: String(l.id), name: String(l.name || '') }));
  const note = Number(l.rpcs) > 0 && Math.abs(Number(l.rpcs) - pos) > 0.004 ? `naya R ${esc(U)} <b>Rs ${num(rp)}</b> (POS mein abhi Rs ${num(pos)} — label par naya)` : `R ${esc(U)} <b>Rs ${num(rp)}</b>`;
  dlg('🏷 Barcode — ' + l.name, `<p class="pp-lbn">${note}${packOf(l) ? ` · 1 ${esc(l.cName || 'Ctn')} = ${num(packOf(l))}` : ''}${pcs ? ` · is bill mein ${num(pcs)} ${esc(U)}` : ''}</p>
    <div class="label-list">${lblRows.length ? lblRows.map((x, k) => `<div class="label-row"><div class="label-info"><b>${esc(x.code)}</b><small>${x.qty !== 1 ? 'Tadad ' + num(x.qty) + ' · ' : ''}Rs ${num(x.price)}${x.main ? ' · asal code' : ' · packet / doosra code'}</small></div>
      <input type="number" min="1" max="1000" inputmode="numeric" value="${x.copies}" data-pp-lblc="${k}" aria-label="Kitne label"><button type="button" class="primary" data-pp-lblgo="${k}">🖨</button><span class="pp-lbst" data-pp-lbst="${k}"></span></div>`).join('')
      : '<p>Is item ka koi barcode nahi — Stock screen par item ke 🏷 se ➕ Naya barcode banayein.</p>'}</div>
    <p class="muted" style="font-size:.85em;margin-top:8px">Label PC ke label printer par chhapta hai (PC par label-print chalna chahiye).</p>`);
}
async function lblGo(k, btn) {
  const x = lblRows[k]; if (!x || btn.disabled) return;
  const inp = document.querySelector(`[data-pp-lblc="${k}"]`), st = document.querySelector(`[data-pp-lbst="${k}"]`);
  const copies = Math.max(1, Math.min(1000, Math.floor(Number(inp?.value) || 1)));
  const parts = []; for (let left = copies; left > 0; left -= 200) parts.push(Math.min(200, left));
  if (parts.length > 1 && !confirm(`${copies} label — ${parts.length} hisson mein chhapenge (${parts.join(' + ')}). Theek?`)) return;
  const say = (t, c) => { if (st && st.isConnected) { st.textContent = t; st.className = 'pp-lbst' + (c ? ' ' + c : ''); } };
  btn.disabled = true; say('⏳');
  try {
    const jids = [];
    for (const c of parts) jids.push(await cloud.requestLabel({ itemId: x.itemId, code: x.code, name: x.name, qty: x.qty, rate: x.price, copies: c }));
    say('⏳ PC…');
    let ok = 0, done = false; const stops = [];
    const end = (t, good) => { if (done) return; done = true; stops.forEach(f => { try { f && f(); } catch {} }); btn.disabled = false; say(t, good ? 'ok' : 'bad'); notice(good ? `🏷 ${copies} label chhap gaye — ${x.name}` : '🏷 ' + t); };
    if (cloud.watchLabel) jids.forEach(j => { let seen = false; stops.push(cloud.watchLabel(j, d => {
      if (!d || seen) return;
      if (d.status === 'done') { seen = true; ok++; if (ok === jids.length) end('✅ ' + copies, true); else say(`⏳ ${ok}/${jids.length}`); }
      else if (['failed', 'skipped', 'cancelled'].includes(d.status)) { seen = true; end('✕ ' + (d.error || d.status), false); }
    })); });
    else end('✅ bhej diya', true);
    setTimeout(() => end('⚠️ PC se jawab nahi (label-print chal raha hai?)', false), 180000);
  } catch (e) { btn.disabled = false; say('✕', 'bad'); notice('🏷 Label nahi gaya: ' + (e?.message || e)); }
}
document.addEventListener('click', e => { const b = e.target.closest?.('[data-pp-lblgo]'); if (b) lblGo(Number(b.dataset.ppLblgo), b); });
function selLine() { const i = cart.findIndex(l => l.k === selKey); return i >= 0 ? i : (isRows() || isGrid()) && cart.length ? cart.length - 1 : -1; }
function cbarHTML() {
  const i = selLine(), l = cart[i]; if (!l) return '';
  const s = stock(), gd = s.branches.length > 1;
  const gopts = b => s.branches.map(x => `<option value="${x}"${Number(x) === Number(b) ? ' selected' : ''}>${esc(s.branchName(x, s.names))}</option>`).join('');
  return `<div class="pp-cbar" id="ppCbar"><div class="pp-cb1"><span class="pp-cbn">⚡ <b>${i + 1}. ${esc(l.name)}</b></span>${oldBtn(l, i, 'ppCb')}${gd ? `<select class="pp-cbg" data-pp-lg="${i}">${gopts(l.godam)}</select>` : ''}${lblOk() ? `<button type="button" class="pp-cbl" data-pp-lbl="${i}">🏷 Barcode</button>` : ''}<button type="button" class="pp-cbx" data-pp-del="${i}">✕</button></div>
    <div class="pp-cb2">${chipRow(l, i, 'w', 'ppCb')}${chipRow(l, i, 'r', 'ppCb')}</div></div>`;
}
function cbarPaint() { const b = $('ppCbar'); if (!b) return; const h = cbarHTML(); if (h) b.outerHTML = h; else b.remove(); }
function selSet(k) { if (!k || k === selKey) return; selKey = k; document.querySelectorAll('#list .pp-cr.sel, #list .pp-tr.sel').forEach(x => x.classList.remove('sel')); document.querySelectorAll(`#list [data-pp-sel="${CSS.escape(k)}"]`).forEach(x => x.classList.add('sel')); cbarPaint(); if (aiRows) { posJn = -1; posJpaint(); } }
document.addEventListener('focusin', e => { const r = e.target?.closest?.('#list .pp-cr, #list .pp-tr'); if (r && r.dataset.ppSel) selSet(r.dataset.ppSel); });
// v2.606.0: bill check ki khuli line mein khane par PEHLA tap = purana hindsa poora chuna hua (2 ki jagah 3 likho to 3 bane, 32 nahi). Usi khane par dobara tap = cursor wahin
let selT = null, selAt = 0; const selAll = t => { try { if (document.activeElement === t && t.value) t.select(); } catch {} };
document.addEventListener('focusin', e => { const t = e.target; if (!t?.matches?.('#list .bqk-cl input')) return; selT = t; selAt = Date.now(); setTimeout(() => selAll(t), 0); });
document.addEventListener('click', e => { if (selT && e.target === selT && Date.now() - selAt < 700) selAll(selT); selT = null; });
document.addEventListener('click', e => { const r = e.target?.closest?.('#list .pp-cr, #list .pp-tr'); if (r && r.dataset.ppSel && !e.target.closest('button,select')) selSet(r.dataset.ppSel); });

// v2.96.4: 📋 CHHOTI PATTI — 30 items ka bill jaldi check: har item 2 line, tap = khule; masle / badle hue alag
function lineFlags(l) {
  const dc = l.oldCost > 0 && Number(l.costP) > 0 ? r2(Number(l.costP) - l.oldCost) : 0, wn = nafaNow(l, 'wp'), rn = nafaNow(l, 'rp'), m = mrpOf(l), warn = [];
  if (!(Number(l.costP) > 0)) warn.push('khareed 0');
  if (dc > 0 && dc / l.oldCost > 0.002) warn.push('khareed barhi');
  if (!(Number(l.wpcs) > 0)) warn.push('W 0'); else if (wn != null && wn < 0) warn.push('W nuqsan');
  if (!(Number(l.rpcs) > 0)) warn.push('R 0'); else if (rn != null && rn < 0) warn.push('R nuqsan');
  if (m && Number(l.rpcs) > m) warn.push('parchoon > retail');
  const chg = Math.abs(dc) > 0.004 || ['wp', 'wc', 'rp', 'rc'].some(sd => modeOf(l, sd) !== 'old' && modeOf(l, sd) !== 'pn') || (l.mrp != null && Math.abs((Number(l.mrp) || 0) - (Number(l.oldMrp) || 0)) > 0.004);
  return { dc, wn, rn, warn, chg };
}
const passFilter = (l, f = lineFlags(l)) => lineFilter === 'all' || (lineFilter === 'warn' && f.warn.length > 0) || (lineFilter === 'chg' && f.chg);
function lineMiniHTML(l, i, f = lineFlags(l)) {
  const pk = packOf(l), q = pk ? `${num(l.ctn || 0)} ${esc(l.cName)}${Number(l.pcs) ? ' + ' + num(l.pcs) : ''}` : `${num(l.pcs || 0)} ${esc(l.uName)}`;
  const nf = n => n == null ? '' : ` <i class="${n < 0 ? 'neg' : n < 0.5 ? 'low' : ''}">${n}%</i>`;
  return `<button type="button" class="pp-mini${f.warn.length ? ' warn' : ''}${f.chg ? ' chg' : ''}" data-pp-open="${esc(l.k)}">
    <span class="pm-top"><span class="pp-no">${i + 1}.</span><b>${esc(l.name)}</b><em>Rs ${num(r2(lineTotal(l)))}</em></span>
    <span class="pm-sub"><span>${q} × ${num(r2(l.costP))}${f.dc ? ` <u class="${f.dc > 0 ? 'up' : 'dn'}">${f.dc > 0 ? '+' : ''}${num(f.dc)}</u>` : ''}</span><span>W ${num(l.wpcs)}${nf(f.wn)}</span><span>R ${num(l.rpcs)}${nf(f.rn)}</span>${mrpOf(l) ? `<span>🏷 ${num(mrpOf(l))}</span>` : ''}${f.chg ? '<span class="pm-c">✏️</span>' : ''}</span>
    ${f.warn.length ? `<span class="pm-w">⚠ ${f.warn.join(' · ')}</span>` : ''}</button>`;
}
function foldBarHTML() {
  if (cart.length < 2) return '';
  const F = cart.map(l => lineFlags(l)), nw = F.filter(f => f.warn.length).length, nc = F.filter(f => f.chg).length;
  const b = (k, lab, n) => `<button type="button" class="${lineFilter === k ? 'on' : ''}${k === 'warn' && n ? ' w' : ''}" data-pp-lf="${k}">${lab} <em>${n}</em></button>`;
  return `<div class="pp-fbar">${b('all', 'Sab', cart.length)}${b('warn', '⚠ Masle wale', nw)}${b('chg', '✏️ Badle hue', nc)}<button type="button" class="pp-lv" data-pp-lv="1">${lineView === 'all' ? '☰ Sab band' : '▢ Sab kholo'}</button></div>`;
}
// v2.96.3: 🏷 RETAIL (company ki likhi qeemat) — app mein yaad: pehle X -> ab Y, parchoon se muqabla
const mrpOf = l => Number(l.mrp ?? l.oldMrp) || 0;
const canRetail = () => { try { return typeof window.ntCan !== 'function' || window.ntCan('pur.retail'); } catch { return true; } };   // v2.99.74: Settings → Mulazim → Purchase
function mrpHint(l) {
  const v = mrpOf(l), o = Number(l.oldMrp) || 0, H = l.mrpH || [], last = H[H.length - 1], dt = t => t ? new Date(t).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) : '';
  const parts = [];
  if (o && v && Math.abs(v - o) > 0.004) parts.push(`<b class="${v > o ? 'up' : 'dn'}">pehle ${num(o)} → ab ${num(v)}</b>`);
  else if (o && last) parts.push(`pehle ${num(last.v)} (${dt(last.t)}) → ab ${num(o)}${l.mrpT ? ' (' + dt(l.mrpT) + ')' : ''}`);
  else if (o) parts.push(`yaad: ${num(o)}${l.mrpT ? ' (' + dt(l.mrpT) + ')' : ''}`);
  const rp = Number(l.rpcs) || 0;
  if (v && rp) { const d = r2(v - rp); parts.push(d >= 0 ? `parchoon retail se ${num(d)} kam` : `<b class="dn">⚠ parchoon retail se ${num(-d)} zyada</b>`); }
  return parts.join(' · ') || 'Company ki likhi retail (ikhtiyari) — agli dafa yaad rahegi';
}
// v2.98.4: 🏷 FARZI SUB-BARCODE (apna rate — jaise ilachi 11+ = 0.05 kg = Rs 625) kg / PCS ke naye PARCHOON rate ke saath.
// "rate saath ✓" = POS bill bhejte waqt PC (purchase-post v4.2) in ka rate = tadad × naya piece rate; ✕ = chhupe, nahi badlenge (yaad: itemRates.sl).
function subsOf(l) { try { const it = (stock().items || []).find(r => String(r.id) === String(l.id)); return Array.isArray(it?.sb) ? it.sb.filter(x => x && String(x.b || '').trim() && Number(x.r) > 0) : []; } catch { return []; } }
const sblOf = l => l.sbl != null ? !!l.sbl : (memOf(l.id) || {}).sl !== 0;
function sbHTML(l, i) {
  const S = subsOf(l); if (!S.length) return '';
  const on = sblOf(l), rp = Number(l.rpcs) || 0;
  const rows = on ? S.map(x => { const q = Number(x.q) || 1, old = r2(Number(x.r)), nw = rp ? r2(q * rp) : old, ch = Math.abs(nw - old) > 0.004;
    return `<div class="pp-sb-row${ch ? ' ch' : ''}"><b>${esc(String(x.b).trim())}</b><small>${num(q)} ${esc(l.uName || 'Pcs')}</small><span>Rs ${num(old)}${ch ? ` → <b>Rs ${num(nw)}</b>` : ' ✓'}</span></div>`; }).join('') : '';
  return `<div class="pp-sb" id="ppSb${i}"><button type="button" class="pp-sb-chip${on ? ' on' : ''}" data-pp-sbl="${i}">🏷 ${S.length} barcode · rate saath ${on ? '✓' : '✕'}</button>${rows ? `<div class="pp-sb-list">${rows}<small>Naya = tadad × parchoon ${esc(l.uName || 'Pcs')} rate · POS bill bhejte hi lagega</small></div>` : ''}</div>`;
}
function paintSb(i) { const l = cart[i], b = $('ppSb' + i); if (l && b) b.outerHTML = sbHTML(l, i); }
function mrpGroupHTML(l, i) {
  const pk = packOf(l), v = mrpOf(l);
  return `<div class="pp-rgrp pp-mrp"><div class="pp-rate-grid pp-g2">
    <label>🏷 Retail ${esc(l.uName)}<input type="number" min="0" step="any" inputmode="decimal" data-pp-mrp="${i}" value="${v || ''}" placeholder="${l.oldMrp ? num(l.oldMrp) : 'retail'}"></label>
    ${pk ? `<label>🏷 Retail ${esc(l.cName)}<input type="number" min="0" step="any" inputmode="decimal" data-pp-mrpc="${i}" value="${v ? r2(v * pk) : ''}"></label>` : '<span></span>'}
  </div><small class="pp-mrp-h" id="ppMrpH${i}">${mrpHint(l)}</small></div>`;
}
function paintMrp(i) {
  const l = cart[i]; if (!l) return; const pk = packOf(l), v = mrpOf(l);
  for (const [k, val] of [['mrp', v || ''], ['mrpc', v && pk ? r2(v * pk) : '']]) for (const el of document.querySelectorAll(`[data-pp-${k}="${i}"]`)) if (document.activeElement !== el) el.value = val;
  const h = $('ppMrpH' + i); if (h) h.innerHTML = mrpHint(l);
  paintChips(i);   // v2.99.74: '🏷 = Retail' chip foran
}
const saveLabel = t => edit && bqOn() && bqFootGo() ? '💾' : (edit ? '💾 UPDATE · Rs ' : '💾 POS bhejo · Rs ') + num(t);
let bcBusy = false;
// v2.149.0: ✓ CHECK + 📌 POST EK CLICK (malik: "Update ki bajaye Check + Post dabayein to bill update ho, rates lagein, post ho jaye · Unpost ka option")
//   flow: 💾 UPDATE (naye rates, bina "Bhejein?") → PC ka intezar (appPurchases status done) → ✓ check + 📌 post (PC jawab) → agla bill.
//   Update fail / PC 3 min chup = post KABHI nahi. ppFlow = upar ki patti {pid, partyId, label, st, why, rates} · ↩ Unpost sirf malik (postJobs rules).
let ppFlow = null;
function flowHTML() {
  const F = ppFlow; if (!F) return '';
  const T = { upd: '⏳ Update bhej raha…', wait: '⏳ POS update + rates…', post: '⏳ Check + 📌 post…', posted: '✅ Update + check + 📌 POST', checked: '✅ Update + check — 📌 post nahi', bad: '✕ Nahi hua', unpost: '⏳ ↩ Unpost…', unposted: '↩ Unpost ho gaya — edit karein' }[F.st] || '';   // v2.309.0: chhoti (patli patti)
  const busy = ['upd', 'wait', 'post', 'unpost'].includes(F.st);
  const acts = busy ? '' : `${F.st === 'posted' && isOwner() ? '<button type="button" class="pp-fl-b" data-pp-unpost="1">↩ Unpost</button>' : ''}${F.st === 'unposted' && !edit ? '<button type="button" class="pp-fl-b" data-pp-flopen="1">✏️ Kholo</button>' : ''}<button type="button" class="pp-fl-x" data-pp-flx="1" aria-label="Band karo">✕</button>`;
  return `<div class="pp-flow ${F.st}" data-mn-keep="1"><span class="pp-fl-t"><b>${T}</b><small>${esc(F.label || '')}${F.rates ? ' · ' + num(F.rates) + ' items ke rate lage' : ''}${F.why ? ' · ' + esc(F.why) : ''}</small></span>${acts}</div>`;
}
function waitAppPurchase(id, ms) {
  return new Promise(res => {
    let done = false, stop = null;
    const fin = r => { if (done) return; done = true; try { stop && stop(); } catch {} res(r); };
    if (!cloud?.watchAppPurchase) { fin({ ok: false, why: 'app purani hai — Update karein' }); return; }
    stop = cloud.watchAppPurchase(id, (p, e) => {
      if (e) { fin({ ok: false, why: 'status nahi parh saka: ' + (e.message || e) }); return; }
      if (!p) return;
      if (p.status === 'done') fin({ ok: true, rates: Number(p.rates) || 0, rateError: String(p.rateError || ''), doneAt: Number(p.doneAt) || Date.now(), purchaseId: Number(p.purchaseId) || 0, purchaseNo: String(p.purchaseNo || '') });
      else if (['failed', 'cancelled', 'replaced'].includes(p.status)) fin({ ok: false, why: p.status === 'failed' ? 'Update nahi hua: ' + (p.error || '') : 'Update ' + p.status });
    });
    setTimeout(() => fin({ ok: false, why: 'PC ne 3 minute mein update nahi kiya — PC on hai? (update baad mein ho jayega, post khud NAHI hoga)', late: 1 }), ms);
  });
}
let fromEntry = null;   // v2.128.0: 📎 larke ki purchase entry se POS bill — {id, partyId, amount (paisa), via, kind, date}; bhejte waqt wahi entry is bill se jur jati hai (PC purchase-post larka)
// v2.604.0 (P2): isi entry ka apna adhoora bill — button '✍️ adhoora' kehta hai, dabao = wahin se (AI ki list dobara upar nahi chadhti)
export const ppDraftOf = id => !edit && fromEntry && fromEntry.id === String(id) ? cart.length : 0;
export function ppOpenFrom(en) {
  if (!en || !en.id || !partyOf(en.partyId)) { notice('Entry ka supplier nahi mila'); return false; }
  if (ppDraftOf(en.id)) { supOpen = false; if (!billPics.length && Array.isArray(en.pics) && en.pics.length) { billPics = en.pics.slice(0, 4); billIx = 0; billZoom = zDef(); billPin = true; } keepDraft(); return 'draft'; }
  if (cart.length && (!edit || editSnap !== cartSig()) && !confirm('POS Purchase screen par ek bill adhoora hai — usay chhor kar is entry ka bill banayein?')) return false;
  cart = []; edit = null; editNav = null; navCur = 0; editSnap = ''; aiRows = null; openKey = ''; lineFilter = 'all';
  supplier = String(en.partyId); supOpen = false; supQuery = ''; day = ''; invoiceNo = ''; note = '';
  xtra = 0; disc = 0; kir = 0; xOpen = ''; xtraName = ''; pct = 0; aiBillInfo = null; preX = null;   // v2.589.0: naya bill saaf (chhore hue bill ki mazdoori / % na chipke)
  fromEntry = { id: String(en.id), partyId: String(en.partyId), amount: Number(en.amount) || 0, via: en.via === 'gaari' ? 'gaari' : en.via === 'supply' ? 'supply' : '', kind: en.kind || '', date: en.date || '' };
  if (Array.isArray(en.pics) && en.pics.length) { billPics = en.pics.slice(0, 4); billIx = 0; billZoom = zDef(); billPin = true; billHide = false; }   // v2.129.0: larke ki tasveer upar chipki (malik)
  keepDraft(); return true;
}
/* v2.589.0: 🤖 BILL PEHLE SE PARHA (bill-pre.js) — app.js baOpen nateeja yahan deta hai: wk = abhi parh raha · ok = tayyar (cart khali = khud lag jate hain,
   warna "＋ Lagao") · put = lag gaye · err = wajah + 🔄. Bill POS mein khud nahi jata, sirf lines tayyar. PC (posMode) par nahi aata. */
let preX = null;
export const ppPosMode = () => posMode();
export function ppPre(id, x) {
  if (!fromEntry || fromEntry.id !== String(id) || edit || (preX && preX.id === String(id) && preX.st === 'put')) return;
  if (cart.length && aiRows && aiRows.length) return;   // v2.604.0 (P2): AI ki lines is adhoore bill mein pehle se lagi hain
  preX = { ...x, id: String(id) };
  if (preX.st === 'ok' && !cart.length) { preGo(); return; }
  prePaint();
}
function preGo(force, n = 0) {
  const x = preX; if (!x || x.st !== 'ok' || !x.bill || !fromEntry || fromEntry.id !== x.id || edit || saving || aiBusy) return;
  if (!stock().loaded) { prePaint(); if (n < 200) setTimeout(() => { if (preX === x) preGo(force, n + 1); }, 300); return; }
  if (cart.length && !force) { prePaint(); return; }
  try {
    aiFmtAuto = ''; jView = 'list'; jIx = -1; jForceAsk = false;
    const no = aiPut(JSON.parse(JSON.stringify(x.bill)));
    preX = { id: x.id, st: 'put', n: aiRows.length, no }; void picSeedhi(x.bill.rot);
    keepDraft(); rerender(); aiRender(); if (aiBillInfo?.slip) slipSay();
    notice(`🤖 ${aiRows.length - no} lines lag gayin${mgN() ? ' · 🔗 same items jama (' + cart.length + ' items)' : ''}${no ? ' · ❓ ' + no + ' ka item chunein (laal line)' : ''} — dekh kar Save karein`);
  } catch (er) { preX = { id: x.id, st: 'err', why: (er && er.message) || 'Nahi lage' }; prePaint(); }
}
const preHTML = () => {
  const x = preX && fromEntry && preX.id === fromEntry.id ? preX : null; if (!x || !x.st) return '';
  if (x.st === 'wk') return '⏳ 🤖 AI bill parh raha hai — items khud lag jayenge';
  if (x.st === 'ok') return cart.length ? `🤖 AI ke ${x.n} items tayyar <u data-pp-prego="1" role="button" tabindex="0">＋ Lagao</u>` : `⏳ 🤖 ${x.n} items lag rahe hain…`;
  if (x.st === 'put') return `🤖 ${x.n} lines AI ne parhi${x.no ? ' · ❓ ' + x.no + ' ka item chunein' : ''} — tadad aur rate dekh kar Save`;
  return `⚠️ 🤖 ${esc(x.why || 'AI nahi chala')} <u data-pp-picai="1" role="button" tabindex="0">🔄 Dobara</u>`;
};
const prePaint = () => { const el = document.querySelector('[data-pp-pre]'); if (el) { el.innerHTML = preHTML(); el.hidden = !el.innerHTML; } };
document.addEventListener('click', e => { if (e.target.closest?.('[data-pp-prego]')) preGo(true); });
const fromBarHTML = () => fromEntry && fromEntry.partyId === String(supplier) ? `<div class="pp-from" data-mn-keep="1"><span>📎 Larke ki entry <b>Rs ${num(fromEntry.amount / 100)}</b> · ${fromEntry.date}${fromEntry.via === 'gaari' ? ' · 🚚 apni gaari' : fromEntry.via === 'supply' ? ' · 📦 supplier ki supply' : ''}<small>POS bill bhejte hi yahi entry is bill se jur jayegi (do dafa nahi ginti)</small><em class="pp-pre" data-pp-pre="1"${preHTML() ? '' : ' hidden'}>${preHTML()}</em></span><button type="button" data-pp-fromx="1" title="Entry se alag karo">✕</button></div>` : '';
export function scanInSearch(on) {   // v2.128.0: 📷 scan ka button search ke dabbe ke andar (daayein) — tap = camera; doosri screen par hata diya jata hai
  const lab = $('search')?.closest('label.search'); if (!lab) return; const b = lab.querySelector('.pp-scanbtn');
  if (!on) { b?.remove(); lab.classList.remove('has-scan'); return; }
  if (!b) { lab.insertAdjacentHTML('beforeend', `<span class="pp-scanbtn"><button type="button" data-pp-camera="1" title="Barcode scan — camera on/off">📷</button>${aiBillOf && canUse() ? '<button type="button" data-pp-ai="1" title="Bill ki tasveer se items (AI)">🤖</button>' : ''}</span>`); lab.classList.add('has-scan'); }
}
function xtraNoteText() {
  const parts = [];
  if (pct > 0) parts.push(`+${num(pct)}% har item par`);
  if (xtra > 0) parts.push(`Rs ${num(xtra)} raqam ke hisaab se sab par (+${num(Math.round(xtraPct() * 100) / 100)}%)`);
  if (disc > 0) parts.push(`Discount Rs ${num(disc)} sab items se minus`);
  if (kir > 0) parts.push(`🚚 Kiraya Rs ${num(kir)} khareed mein (party ke khate mein nahi)`);
  return parts.length ? parts.join(' · ') + (kir > 0 ? ` — party ke khate mein Rs ${num(payTotal())} · POS items Rs ${num(cartTotal())}` : ` — POS bill Rs ${num(cartTotal())}`) : 'Bill par % ya mazdoori / kiraya ho to upar likhein — har item ki khareed mein jud jayega.';
}
// v2.104.0: phone par chhoti patti (% / mazdoori laga hai) — tap = ⋮ wala hissa poori screen
const pattiTxt = () => `⚙️ ${[Number(pct) ? '+' + num(pct) + '% har item' : '', Number(xtra) ? 'Mazdoori Rs ' + num(xtra) : '', Number(disc) ? 'Discount Rs ' + num(disc) : '', Number(kir) ? 'Kiraya Rs ' + num(kir) : ''].filter(Boolean).join(' · ')} <i>badlo ›</i>`;
function refreshTotals() {
  const xn = $('ppXtraNote'); if (xn) xn.textContent = xtraNoteText();
  const ap = $('ppAddPatti'); if (ap) { ap.innerHTML = pattiTxt(); ap.hidden = !(Number(pct) || Number(xtra) || Number(disc) || Number(kir)); }
  const t = $('ppTotal'); if (t) t.textContent = 'Rs ' + num(payTotal());
  const tt = $('ppTblTot'); if (tt) tt.textContent = 'Total Rs ' + num(payTotal());
  cart.forEach((l, i) => { const e = document.querySelector(`[data-pp-rs="${i}"]`); if (e) e.textContent = 'Rs ' + num(r2(lineTotal(l))); });   // v2.121.0: lines ki Rs
  cart.forEach((l, i) => { for (const a of document.querySelectorAll(`[data-pp-amt="${i}"]`)) if (document.activeElement !== a) a.value = lineTotal(l) ? r2(lineTotal(l)) : ''; });
  const b = document.querySelector('[data-pp-save]'); if (b && !saving) b.textContent = saveLabel(payTotal());
  const g = $('ppGalla'); if (g && gallaMode !== 'own') g.outerHTML = gallaHTML();   // v2.21
  bqLater();   // v2.602.0: laal line dobara
}
// v2.98.5: CTN rate likho to neeche "= X fi PCS" (CTN ÷ pack) + PCS ke khane se farq — PCS khud NAHI badalta
function perHTML(l, g) {
  const pk = packOf(l), c = Number(g === 'w' ? l.wctn : l.rctn) || 0; if (!pk || !(c > 0)) return '';
  const per = r2(c / pk), pcs = Number(g === 'w' ? l.wpcs : l.rpcs) || 0, d = r2(pcs - per), u = esc(l.uName || 'PCS');
  return `= <b>${num(per)}</b> fi ${u}${pcs > 0 ? (Math.abs(d) < 0.01 ? ' ✓' : ` · <span class="pp-per-d">${u} mein ${num(pcs)} — ${num(Math.abs(d))} ${d > 0 ? 'zyada' : 'kam'}</span>`) : ''}`;
}
const jPerHTML = l => [['W', perHTML(l, 'w')], ['R', perHTML(l, 'r')]].filter(x => x[1]).map(([k, h]) => `<span>${k}/${esc(l.cName || 'CTN')} ${h}</span>`).join('');
// rates ke khane (focus kharab kiye baghair) taza karo
function paintRates(i) {
  const l = cart[i]; if (!l) return;
  for (const [k, v] of [['wctn', l.wctn], ['wpcs', l.wpcs], ['rctn', l.rctn], ['rpcs', l.rpcs], ['costc', l.costP ? r2(l.costP * packOf(l)) : ''], ['costp', l.costP ? r2(l.costP) : '']]) {
    for (const el of document.querySelectorAll(`[data-pp-${k}="${i}"]`)) if (document.activeElement !== el) el.value = v || '';   // v2.120.0: table + card dono
  }
  paintChips(i);   // v2.19: chips par nafa % bhi taza
  { const pk = packOf(l); for (const el of document.querySelectorAll(`[data-pp-eff="${i}"]`)) el.textContent = effTxt(l, 1); for (const el of document.querySelectorAll(`[data-pp-effc="${i}"]`)) el.textContent = effTxt(l, pk); }   // v2.508.0
  paintMrp(i);   // v2.96.3
  paintSb(i);   // v2.98.4
  for (const g of ['w', 'r']) { const e = $('ppPer' + g.toUpperCase() + i); if (e) e.innerHTML = perHTML(l, g); }   // v2.98.5
  const cr = document.querySelector(`#list .pp-cr[data-pp-line="${i}"]`);   // v2.121.0: ☰ line ke upar wale nafa % + chg rang
  if (cr) { const wc = nafaNow(l, 'wc'), wp = nafaNow(l, 'wp'), rc = nafaNow(l, 'rc'), rp = nafaNow(l, 'rp'), lo = (a, b) => a != null && b != null && a < b - 0.5, pk = packOf(l);
    const set = (k, n, isLo) => { const el = cr.querySelector(`[data-pp-${k}="${i}"]`)?.previousElementSibling; if (!el) return; const t = el.textContent.replace(/\s*-?[\d.]+%$/, ''); el.innerHTML = esc(t) + ' ' + nfI(n, isLo); };
    set('wctn', wc, lo(wc, wp)); set('wpcs', wp, pk ? lo(wp, wc) : false); set('rctn', rc, lo(rc, rp)); set('rpcs', rp, pk ? lo(rp, rc) : false);
    const wcO = pk ? ctnOf(wcBase(l), pk) : 0, rcO = pk ? ctnOf(l.oldR, pk) : 0, oR = pk ? l.oldR2 : l.oldR, chg = (k, o, now) => { const el = cr.querySelector(`[data-pp-${k}="${i}"]`); if (el) el.classList.toggle('chg', o > 0 && Math.abs((Number(now) || 0) - o) > 0.004); };
    chg('wctn', wcO, l.wctn); chg('wpcs', l.oldW, l.wpcs); chg('rctn', rcO, l.rctn); chg('rpcs', oR, l.rpcs); chg('costp', l.oldCost, l.costP); if (pk) chg('costc', r2(l.oldCost * pk), l.costP ? r2(l.costP * pk) : 0); fitRows(); }
}

// v2.288.0 (malik 15 Nov: 'raqam likhein aur rate likha ho to pcs khud aana chahiye'): tadad = raqam ÷ khareed (carton wala = CTN + bache PCS).
//   Sirf jab tadad khali ho ya pehle bhi isi tarah bani ho (qAuto) — larke ki likhi tadad kabhi nahi badalti (us soorat mein raqam se RATE banta hai, pehle jaisa).
function qFromAmt(l, i, amt) {
  const c = Number(l.costP) || 0, pk = packOf(l);
  if (!(amt > 0) || !(c > 0)) { if (l.qAuto) { l.pcs = 0; if (pk) l.ctn = 0; } else return false; }
  else {
    let q = amt / c; q = Math.abs(q - Math.round(q)) < 0.02 ? Math.round(q) : r3(q);
    if (pk) { l.ctn = Math.floor(q / pk + 1e-9); l.pcs = r3(q - l.ctn * pk); } else l.pcs = q;
    l.qAuto = true;
  }
  for (const [k, v] of pk ? [['ctn', l.ctn], ['pcs', l.pcs]] : [['pcs', l.pcs]]) for (const el of document.querySelectorAll(`[data-pp-${k}="${i}"]`)) if (document.activeElement !== el) el.value = v || '';
  return true;
}
// ---------- events ----------
const inPP = t => !!t?.closest?.('#list,#summary,#actions') && !!document.querySelector('[data-pp-root]');   // v2.121.0: footer ki chips patti (godam) bhi
document.addEventListener('input', e => {
  const t = e.target;
  if (t?.id === 'ppSupQ') { supQuery = t.value; const box = t.closest('.pp-sup-pick')?.querySelector('.pp-sup-list');
    if (box) box.innerHTML = supList(); return; }
  if (!inPP(t)) return;
  const d = t.dataset; let i;
  if ((i = d.ppCtn) != null) { cart[i].ctn = Math.max(0, Math.floor(Number(t.value) || 0)); cart[i].qAuto = false; cart[i].amtIn = 0; }
  else if ((i = d.ppPcs) != null) { cart[i].pcs = Math.max(0, Number(t.value) || 0); cart[i].qAuto = false; cart[i].amtIn = 0; }
  else if ((i = d.ppCostc) != null) { const l = cart[i]; l.costP = packOf(l) ? r4((Number(t.value) || 0) / packOf(l)) : Number(t.value) || 0; if ((linePcs(l) <= 0 || l.qAuto) && l.amtIn > 0) qFromAmt(l, i, l.amtIn); recalc(l); paintRates(i); }
  else if ((i = d.ppCostp) != null) { const l = cart[i]; l.costP = r4(Number(t.value) || 0); if ((linePcs(l) <= 0 || l.qAuto) && l.amtIn > 0) qFromAmt(l, i, l.amtIn); recalc(l); paintRates(i); }
  else if ((i = d.ppAmt) != null) {   // v2.1.0: bill ki raqam likho -> khareed = raqam ÷ ginti
    const l = cart[i], q = linePcs(l), amt = Number(t.value) || 0;
    if (q <= 0 || l.qAuto) { l.amtIn = amt; qFromAmt(l, i, amt); }   // v2.288.0 (malik): tadad khali + raqam + rate = tadad khud (raqam ÷ rate)
    else if (amt > 0) { l.costP = r4(amt / q); recalc(l); paintRates(i); }
  }
  // v2.98.3: PCS aur CTN rate BILKUL ALAG — ek badlo to doosra nahi badalta (v2.96.4 ka link hata diya)
  else if ((i = d.ppWctn) != null) { const l = cart[i], pk = packOf(l); l.wctn = Number(t.value) || 0; setMode(l, 'wc', 'manual'); paintRates(i); }   // v2.98.2: CTN badle to PCS NAHI badalta (sirf PCS -> CTN)
  else if ((i = d.ppWpcs) != null) { const l = cart[i], pk = packOf(l); l.wpcs = Number(t.value) || 0; setMode(l, 'wp', 'manual'); paintRates(i); }   // v2.98.3: PCS badle to CTN NAHI badalta
  else if ((i = d.ppRctn) != null) { const l = cart[i], pk = packOf(l); l.rctn = Number(t.value) || 0; setMode(l, 'rc', 'manual'); paintRates(i); }   // v2.98.2: CTN badle to PCS NAHI badalta
  else if ((i = d.ppRpcs) != null) { const l = cart[i], pk = packOf(l); l.rpcs = Number(t.value) || 0; setMode(l, 'rp', 'manual'); paintRates(i); }   // v2.98.3: PCS badle to CTN NAHI badalta
  else if ((i = d.ppMrp) != null) { cart[i].mrp = r2(Number(t.value) || 0); paintMrp(i); }   // v2.96.3
  else if ((i = d.ppMrpc) != null) { const pk = packOf(cart[i]); cart[i].mrp = pk ? r2((Number(t.value) || 0) / pk) : r2(Number(t.value) || 0); paintMrp(i); }
  else if (d.ppXtra != null) { xtra = Math.max(0, Number(t.value) || 0); xtraApply(); cart.forEach((_, j) => paintRates(j)); xSync(t); }
  else if (d.ppDisc != null) { disc = Math.max(0, Number(t.value) || 0); xtraApply(); cart.forEach((_, j) => paintRates(j)); xSync(t); }
  else if (d.ppKir != null) { kir = Math.max(0, Number(t.value) || 0); xtraApply(); cart.forEach((_, j) => paintRates(j)); xSync(t); }   // v2.508.0
  else if (d.ppPct != null) { pct = Math.max(0, Math.min(100, Number(t.value) || 0)); xtraApply(); cart.forEach((_, j) => paintRates(j)); const pc = $('ppPctChips'); if (pc) pc.outerHTML = pctChipsHTML(); }
  else if (d.ppNote != null) note = t.value.slice(0, 100);
  else if (d.ppInv != null) invoiceNo = t.value.slice(0, 40);
  else return;
  keepDraft(); refreshTotals();
});
document.addEventListener('change', e => { if (e.target?.dataset?.ppWpos != null) { wAllSet(Number(e.target.value) || 0); return; }

  const t = e.target; if (!inPP(t)) return;
  if (t.dataset.ppGodam != null) {
    godam = Number(t.value);
    cart.forEach(l => { if (!Number(l.godam)) l.godam = godam; });   // v2.99.74: jin ka godam abhi nahi chuna — khud
    if (cart.some(l => Number(l.godam) !== godam) && confirm('Sab items ka godam bhi yahi kar dein?')) cart.forEach(l => { l.godam = godam; });
    if (Number(godam) && partyOf(supplier) && !supOpen) hdOpen = false;   // v2.129.0: dono chun liye = form band, sirf patti
    keepDraft(); rerender(); return;
  }
  if (t.dataset.ppLg != null) { const l = cart[t.dataset.ppLg]; if (l) { const g = Number(t.value); l.godam = g; let n = 0; if (g) cart.forEach(x => { if (!Number(x.godam)) { x.godam = g; n++; } }); keepDraft(); t.closest('td')?.classList.toggle('need', !g); t.classList.toggle('need', !g); if (n) { notice('🏬 ' + n + ' aur item(s) ka godam bhi yahi'); rerender(); } else if (bqSlim()) rerender(); } return; }   // v2.310.0: khali godam wale baqi items bhi yahi
  if (t.dataset.ppDay != null) { day = t.value; keepDraft(); return; }
});
// v2.4.0: kisi khane mein Enter / Done = agla khana; line ka aakhri khana ho to agli line khud screen par
document.addEventListener('keydown', e => {
  if (e.key !== 'Enter' || !document.querySelector('[data-pp-root]')) return;
  const t = e.target; if (!t || t.tagName !== 'INPUT' || t.id === 'search') return;
  const box = t.closest('.sale-cart, .jc-card'); if (!box) return;
  e.preventDefault();
  const all = [...box.querySelectorAll('input:not([type=hidden]):not([disabled])')];
  const i = all.indexOf(t), nx = all[i + 1];
  const sl = nx && nx.offsetParent === null && nx.closest('.bqk-cl');
  if (sl) { slimOpen(Number(sl.dataset.ppLine), true); slimShow(sl); nx.focus(); try { nx.select?.(); } catch {} }   // v2.603.0: agli line patli (band) hai = khule, usi mein aage
  else if (nx) {
    const l1 = t.closest('.pp-line'), l2 = nx.closest('.pp-line');
    nx.focus(); try { nx.select?.(); } catch {}
    if (l1 !== l2 && l2) l2.scrollIntoView({ block: 'start' });
  } else if (box.classList.contains('jc-card')) {
    document.querySelector('[data-pp-jok]')?.click();
  } else t.blur();
}, true);
document.addEventListener('input', e => {       // v2.4.6: Khulase mein kharcha
  const t = e.target; if (t?.dataset?.ppJxtra == null && t?.dataset?.ppJpct == null) return;
  if (t.dataset.ppJpct != null) pct = Math.max(0, Math.min(100, Number(t.value) || 0)); else xtra = Math.max(0, Number(t.value) || 0);
  keepDraft();
  const n = $('jXtraNote'); if (n) n.textContent = xtra > 0 ? `Har item ki khareed mein raqam ke hisaab se (+${num(Math.round(xtraPct() * 100) / 100)}%)` : 'Na ho to khali chhor dein';
  const sb = document.querySelector('[data-pp-jsend]'); if (sb) sb.textContent = '💾 POS mein bhejo · Rs ' + num(payTotal());
  refreshTotals();
});
document.addEventListener('change', e => { if ((e.target?.dataset?.ppJxtra != null || e.target?.dataset?.ppJpct != null) && jView === 'sum') jSummary(); });   // farq dobara
document.addEventListener('input', e => {       // v2.4.1: Jaanch card ke khane seedha cart line mein (CTN rates bhi)
  const t = e.target, d = t?.dataset; if (!d || !t.closest?.('.jc-card')) return;
  const r = aiRows && aiRows[jIx]; const l = r && r.key ? cart.find(x => x.k === r.key) : null; if (!l) return;
  const v = Number(t.value) || 0, pk = packOf(l), cs = jCs(r, l), m = pk || cs;
  if (d.ppJcs != null) { r.cs = v > 1 ? v : -1; return; }                // 1 ya khali = carton BAND (change par card dobara)
  if (d.ppJbs != null) { r.cs = v > 1 ? v : 0; return; }                 // v2.99.68: bill ki 1 bori = ? (POS carton wale item) — change par card dobara
  if (d.ppJctn != null) { if (pk) l.ctn = Math.max(0, Math.floor(v)); else if (cs) l.pcs = r3(v * cs); if (l.kul > 0 && linePcs(l) > 0) { l.costP = r4(l.kul / linePcs(l)); recalc(l); } }   // v2.99.68: kul pakki ho to rate dobara
  else if (d.ppJpcs != null) { l.pcs = Math.max(0, v); if (l.kul > 0 && linePcs(l) > 0) { l.costP = r4(l.kul / linePcs(l)); recalc(l); } }   // kul raqam pakki, rate dobara
  else if (d.ppJtot != null) { l.kul = v; if (v > 0 && linePcs(l) > 0) { l.costP = r4(v / linePcs(l)); recalc(l); } }        // v2.4.4: kul ÷ ginti = net khareed
  else if (d.ppJkc != null) { if (m) { l.costP = r4(v / m); l.kul = 0; recalc(l); } }   // v2.99.68: khud rate likha = kul ka 🔒 khula
  else if (d.ppJcost != null) { l.costP = r4(v); l.kul = 0; recalc(l); }
  else if (d.ppJwc != null) { if (pk) { l.wctn = v; setMode(l, 'wc', 'manual'); } else if (cs) { l.wpcs = r2(v / cs); setMode(l, 'wp', 'manual'); } else { l.wctn = v; l.wcOwn = true; setMode(l, 'wc', 'manual'); } }   // v2.19
  else if (d.ppJw != null) { l.wpcs = v; if (!pk && l.one && !l.wcOwn) l.wctn = v; setMode(l, 'wp', 'manual'); }
  else if (d.ppJrc != null) { if (pk) { l.rctn = v; setMode(l, 'rc', 'manual'); } else if (cs) { l.rpcs = r2(v / cs); setMode(l, 'rp', 'manual'); } else { l.rctn = v; l.rcOwn = true; setMode(l, 'rc', 'manual'); } }
  else if (d.ppJr != null) { l.rpcs = v; if (!pk && l.one && !l.rcOwn) l.rctn = v; setMode(l, 'rp', 'manual'); }
  else if (d.ppJmrp != null) { l.mrp = r2(v); }                       // v2.99.74: 🏷 retail (company ki likhi)
  else if (d.ppJmrpc != null) { l.mrp = pk ? r2(v / pk) : r2(v); }
  else return;
  jRepaint(); keepDraft(); refreshTotals();
});
document.addEventListener('change', e => {      // v2.99.68: "Bill ki 1 bori =" (POS carton wale item) likh kar chhora -> card naye size se
  const t = e.target; if (!t?.dataset || t.dataset.ppJbs == null || !t.closest?.('.jc-card')) return;
  const r = aiRows && aiRows[jIx]; if (!r) return;
  r.force = Number(r.cs) > 1 ? 'size' : ''; r.bsSet = Number(r.cs) > 1 ? Number(r.cs) : -1;   // -1 = aap ne khali kiya (yaad se hatao)
  if (r.force) { const l = r.key ? cart.find(x => x.k === r.key) : null; if (l) l.kul = 0; }
  jJudge(r, billFmtOf(supplier)); keepDraft(); rerender(); jCard(jIx);
});
document.addEventListener('click', e => {       // v2.99.68: "Bill: X lagao" — kul raqam bill se, rate = kul ÷ ginti
  const b = e.target.closest?.('[data-pp-jtotb]'); if (!b || !b.closest('.jc-card')) return;
  const r = aiRows && aiRows[jIx]; const l = r && r.key ? cart.find(x => x.k === r.key) : null; if (!l) return;
  const v = Number(b.dataset.ppJtotb) || 0; if (!(v > 0)) return;
  l.kul = v; if (linePcs(l) > 0) { l.costP = r4(v / linePcs(l)); recalc(l); }
  jRepaint(); keepDraft(); refreshTotals();
});
document.addEventListener('change', e => {      // "1 CTN =" likh kar chhora -> card naye size se
  const t = e.target; if (!t?.dataset || t.dataset.ppJcs == null || !t.closest?.('.jc-card')) return;
  const r = aiRows && aiRows[jIx]; if (!r) return;
  r.force = Number(r.cs) > 1 ? 'size' : 'pcs'; jJudge(r, billFmtOf(supplier));
  if (Number(r.cs) === -1) {                    // carton band: hisaab PCS par — na mile to khareed = kul ÷ PCS
    const l = r.key ? cart.find(x => x.k === r.key) : null, tt = aiNum(r.ai).total, q = l ? linePcs(l) : 0;
    if (l && tt > 0 && q > 0 && !jNear(lineTotal(l), tt)) { l.costP = r4(tt / q); recalc(l); jJudge(r, billFmtOf(supplier)); }
  }
  keepDraft(); rerender(); jCard(jIx);
});
// ---------- v2.19: nafa chips · +% chips · jaanch tab / filter · purane bill ki tasveer ----------
document.addEventListener('click', async e => {
  if (!document.querySelector('[data-pp-root]')) return;
  const rc = e.target.closest?.('[data-pp-rch]');
  if (rc) {
    const [i, side, pv] = rc.dataset.ppRch.split('|'), ix = Number(i), l = cart[ix], v = Number(pv); if (!l) return;
    const sides = side === 'w' || side === 'r' ? grpSides(l, side) : [side];   // v2.96.2: ek tap = Ctn + Pcs dono
    const again = sides.every(sd => modeOf(l, sd) === v) && l.oldCost > 0;   // lagi hui chip dobara = purana nafa
    for (const sd of sides) setMode(l, sd, again ? 'old' : v);
    recalc(l); keepDraft(); paintRates(ix); refreshTotals();
    if ($('jcCard')) jRepaint(); else rerender();
    return;
  }
  const rm = e.target.closest?.('[data-pp-r2m]');   // v2.99.74: 🏷 = Retail — parchoon (PCS + CTN) retail ke barabar
  if (rm) { const ix = Number(rm.dataset.ppR2m), l = cart[ix], v = l ? mrpOf(l) : 0; if (!l || !(v > 0)) return; const pk = packOf(l);
    l.rpcs = r2(v); if (pk) l.rctn = ctnOf(v, pk); else if (l.one && !l.rcOwn) l.rctn = r2(v);
    setMode(l, 'rp', 'manual'); setMode(l, 'rc', 'manual'); keepDraft(); paintRates(ix); refreshTotals();
    if ($('jcCard')) jRepaint(); else rerender(); notice('🏷 Parchoon = Retail ' + num(v)); return; }
  const sbt = e.target.closest?.('[data-pp-sbl]');   // v2.98.4: 🏷 barcode rate saath ✓ / ✕
  if (sbt) { const ix = Number(sbt.dataset.ppSbl), l = cart[ix]; if (!l) return; l.sbl = !sblOf(l); keepDraft(); paintSb(ix); return; }
  const ro = e.target.closest?.('[data-pp-rold]');
  if (ro) { const ix = Number(ro.dataset.ppRold), l = cart[ix]; if (!l) return; allModes(l, 'pn'); recalc(l); keepDraft(); paintRates(ix); refreshTotals(); if ($('jcCard')) jRepaint(); else rerender(); notice('↺ Purana nafa'); return; }
  const gl = e.target.closest?.('[data-pp-gl]');   // v2.21: galla se cash
  if (gl) { gallaMode = gl.dataset.ppGl || 'none'; const g = $('ppGalla'); if (g) g.outerHTML = gallaHTML(); if (gallaMode === 'own') setTimeout(() => document.querySelector('[data-pp-glown]')?.focus(), 30); return; }
  const pc = e.target.closest?.('[data-pp-pctc]');
  if (pc) { const v = Number(pc.dataset.ppPctc); pct = Number(pct) === v ? 0 : v; xtraApply(); keepDraft(); rerender(); return; }
  if (e.target.closest?.('[data-pp-jtabcard]')) {
    if (!aiRows) return;
    const q = jQueue();
    const i = jLastIx >= 0 && aiRows[jLastIx] && !aiRows[jLastIx].skip ? jLastIx : (q[0] ?? aiRows.findIndex(r => !r.skip));   // v2.99.2: pehli baqi line
    if (i != null && i >= 0) jCard(i);
    return;
  }
  const jf = e.target.closest?.('[data-pp-jf]');
  if (jf) { jFilter = jf.dataset.ppJf || 'all'; jView = 'list'; jIx = -1; aiRender(); return; }
  const tp = e.target.closest?.('[data-pp-tpic]');
  if (tp) {
    tp.disabled = true;
    try {
      const id = tp.dataset.ppTpic, loc = await picGet('bill:' + id);
      let pics = loc?.pics?.length ? loc.pics : null;
      if (!pics && cloud?.getPhotos) { const ph = await cloud.getPhotos(id); if (Array.isArray(ph?.billPhotos) && ph.billPhotos.length) pics = ph.billPhotos; }
      if (!pics) { notice('Is bill ki tasveer save nahi hui (shayad v2.19 se pehle ka bill)'); return; }
      viewSavedPics(pics);
    } finally { tp.disabled = false; }
  }
});
document.addEventListener('input', e => {   // v2.21: galla — apni raqam
  if (!e.target.matches?.('[data-pp-glown]')) return;
  gallaOwn = Math.max(0, Math.round(Number(e.target.value) || 0));
  const sy = $('ppGallaSay'); if (sy) sy.innerHTML = gallaSayHTML();
});
// v2.4.1: card par ungli daayein = ✓ agla, baayein = pichhla (khane / button par nahi)
let jTouch = null;
document.addEventListener('touchstart', e => {
  const c = e.target.closest?.('.jc-card'); if (!c || e.target.closest('input,button,select,label')) { jTouch = null; return; }
  const t = e.touches[0]; jTouch = { x: t.clientX, y: t.clientY };
}, { passive: true });
document.addEventListener('touchend', e => {
  if (!jTouch || jView !== 'card') return;
  const t = e.changedTouches[0], dx = t.clientX - jTouch.x, dy = t.clientY - jTouch.y; jTouch = null;
  if (Math.abs(dx) < 70 || Math.abs(dy) > 60) return;
  if (dx > 0) document.querySelector('[data-pp-jok]')?.click(); else jPrev();
}, { passive: true });
document.addEventListener('keydown', e => {
  if (e.key !== 'Enter' || e.target?.id !== 'search' || !document.querySelector('[data-pp-root]')) return;
  const v = e.target.value.trim(); if (!v) return;
  e.preventDefault();
  const { items } = stock();
  let it = findByCode(items, v);
  if (!it) { const hs = smartSearch(items, v, 2); if (hs.length === 1) it = hs[0]; }
  if (!it) { notice('Ek item nahi mila — list se chunein'); return; }
  const r = addItem(it); e.target.value = ''; notice(r.again ? `+1 · ${it.name}` : `✓ ${it.name}`); rerender(); focusLine(r.line.k);
});
function focusLine(k) {
  setTimeout(() => { const i = cart.findIndex(l => l.k === k); const box = document.querySelector(`[data-pp-ctn="${i}"]`) || document.querySelector(`[data-pp-pcs="${i}"]`);
    if (box) keepScan(box.closest('.pp-line') || box); }, 60);
}
// v2.309.0 (malik 17 Nov: "upar bill check kiya par click kare to agla bill khul jaye"): is screen ke upar ka ☐ check = check + AGLA bill khud.
//   Badlaav save nahi hue = pehle WAHI 💾 UPDATE (Check + Post jaisa, PC ka intezar) — update na ho = na check, na agla. Un-tick = purana raasta (bill-check.js).
//   Agla na ho: Purchase list se aaye = wapas list, check list se aaye = wapas check list. Khate se (bina list) khula = sirf check (pehle jaisa).
document.addEventListener('click', e => {
  const lb = e.target.closest?.('#summary [data-pp-root] [data-bc-tickbox]'); if (!lb) return;
  const inp = lb.querySelector('input[data-bc-tick]'), N = editNav;
  if (!inp || inp.checked || inp.disabled || !edit || !Number(edit.purchaseId) || typeof window.ntBcSet !== 'function') return;
  if (!numNbr(1).length && !N?.pu && !N?.bc) return;   // v2.310.0: agla = agla bill number
  e.preventDefault(); e.stopPropagation();
  void tickNext();
}, true);
async function tickNext() {
  if (bcBusy || saving) return;
  const pid = Number(edit?.purchaseId); if (!pid) return;
  const id = 'pos-' + pid, N = editNav, pty = supplier, lbl = `${partyOf(supplier)?.name || 'Supplier'} · Bill ${edit.billNo || pid}`;
  let ok = false;
  bcBusy = true; rerender();
  try {
    if (cart.length && editSnap !== cartSig()) {
      ppFlow = { pid, partyId: pty, label: lbl, st: 'upd' }; rerender();
      let r; try { r = await save({ direct: true }); } catch (err) { r = { ok: false, why: [err?.message || String(err)] }; }
      if (!r || !r.ok) { ppFlow = r?.why?.length ? { pid, partyId: pty, label: lbl, st: 'bad', why: r.why[0] } : null; return; }
      ppFlow = { pid, partyId: pty, label: lbl + ' · Rs ' + num(r.total), st: 'wait' }; rerender();
      const u = await waitAppPurchase(r.id, 180000);
      if (!u.ok) { ppFlow = { ...ppFlow, st: 'bad', why: u.why }; notice('✕ Check nahi kiya — ' + u.why); return; }
      ppFlow = null;
    }
    ok = await window.ntBcSet(id, true);
  } finally { bcBusy = false; rerender(); }
  if (!ok) return;
  notice('✅ ' + lbl + ' — check ho gaya');
  if (numNbr(1).length) { await navGo(1); return; }
  if (N?.pu || N?.bc) {
    if (cart.length && editSnap === cartSig()) { cart = []; note = ''; invoiceNo = ''; edit = null; day = ''; xtra = 0; disc = 0; kir = 0; xOpen = ''; xtraName = ''; pct = 0; setBillPics([]); billPin = false; supplier = ''; godam = 0; supQuery = ''; supOpen = false; openKey = ''; gallaMode = 'none'; gallaOwn = 0; aiRows = null; aiBillInfo = null; jView = 'list'; jIx = -1; }
    editNav = null; navCur = 0; keepDraft(); rerender();
    notice('✅ List ke sab bill check ho gaye');
    if (N.pu) window.ntPuBack?.(); else window.ntBcBack?.();
  }
}
document.addEventListener('keydown', e => { if (e.key !== 'Enter' || e.target?.id !== 'ppSupQ' || !e.target.closest('.pp-supdrop')) return; const b = e.target.closest('.pp-supdrop').querySelector('.pp-sup-list [data-pp-sup]'); if (b) { e.preventDefault(); b.click(); } });   // v2.310.0: Enter = pehla naam
// v2.310.0: supplier list khuli ho aur bahar kahin dabaya = list band (sirf us ka dabba hatao — screen dobara paint nahi, dabaya hua kaam chale)
document.addEventListener('click', e => {
  if (!supOpen || posMode() || !document.querySelector('[data-pp-root] .pp-supdrop')) return;
  const path = typeof e.composedPath === 'function' ? e.composedPath() : [];
  if (path.some(el => el?.classList && (el.classList.contains('pp-supdrop') || el.classList.contains('pp-supchip')))) return;
  supOpen = false; supQuery = '';
  document.querySelector('[data-pp-root] .pp-supdrop')?.remove();   // v2.310.0
  const c = document.querySelector('[data-pp-root] .pp-supchip'); if (c) { c.classList.remove('is-in'); c.setAttribute('aria-expanded', 'false'); const i = c.querySelector('i'); if (i) i.textContent = '▾'; }
}, true);
document.addEventListener('click', async e => {
  if (!document.querySelector('[data-pp-root]')) return;
  const po = e.target.closest?.('[data-pp-open]');   // v2.96.4: patti tap = wohi item khule (baqi band)
  if (po) { openKey = isGrid() && openKey === po.dataset.ppOpen ? '' : po.dataset.ppOpen; rerender(); requestAnimationFrame(() => { const i = cart.findIndex(l => l.k === openKey), el = document.querySelector(`.pp-line[data-pp-line="${i}"]`); if (el) el.scrollIntoView({ block: 'start', behavior: 'smooth' }); }); return; }
  const sdd = e.target.closest?.('[data-pp-supdd]'); if (sdd) { supOpen = !supOpen; supQuery = ''; rerender(); return; }   // v2.310.0: 👤 Supplier chip = neeche list khule / band
  const hd = e.target.closest?.('[data-pp-hd]'); if (hd) { hdOpen = hd.dataset.ppHd === '1'; if (!hdOpen) supOpen = false; rerender(); return; }   // v2.120.0: upar ka form patti ⇄ poora
  if (e.target.closest?.('[data-pp-kgsw]')) { kgWant = !kgOn(); kgFind = false; kgReset(); try { localStorage.setItem('sam-pp-kg', kgWant ? '1' : '0'); } catch {} rerender(); return; }   // v2.593.0
  if (e.target.closest?.('[data-pp-kgsend]')) { save(); return; }
  const mb = e.target.closest?.('[data-pp-mob]'); if (mb) { ppMob = !ppMob; try { localStorage.setItem('sam-pp-mob', ppMob ? '1' : '0'); } catch {} openKey = ''; rerender(); return; }   // v2.320.0
  const vw = e.target.closest?.('[data-pp-view]'); if (vw) { ppView = ['grid', 'rows', 'card'].includes(vw.dataset.ppView) ? vw.dataset.ppView : 'auto'; try { localStorage.setItem('sam-pp-view', ppView); } catch {} openKey = ''; rerender(); return; }
  if (e.target.closest?.('[data-pp-fold]')) { openKey = ''; rerender(); return; }
  const lf = e.target.closest?.('[data-pp-lf]'); if (lf) { lineFilter = lf.dataset.ppLf || 'all'; rerender(); return; }
  if (e.target.closest?.('[data-pp-lv]')) { lineView = lineView === 'all' ? 'one' : 'all'; if (lineView === 'one') openKey = ''; rerender(); return; }
  const mic = e.target.closest?.('[data-pp-mic]');
  if (mic) { const ok = voiceSearch(t => { const s = $('search'); if (s) { s.value = t; s.dispatchEvent(new Event('input', { bubbles: true })); } }); if (!ok) notice('Is phone/browser mein awaz se search nahi chalti'); return; }
  const off = e.target.closest?.('[data-pp-edit-off]');
  if (off) { if (!confirm('Edit chhor dein? (POS ka bill waisa hi rahega; screen saaf ho jayegi)')) return; edit = null; editNav = null; navCur = 0; cart = []; note = ''; invoiceNo = ''; day = ''; xtra = 0; disc = 0; kir = 0; xOpen = ''; xtraName = ''; pct = 0; keepDraft(); rerender(); return; }
  const nv = e.target.closest?.('[data-pp-nav]'); if (nv) { nv.disabled = true; navGo(Number(nv.dataset.ppNav)).finally(() => { nv.disabled = false; }); return; }
  const pc = e.target.closest?.('[data-pp-pcbills],[data-pp-pcbill],[data-pp-pcwhen]');
  if (pc) { const d = pc.dataset; if (d.ppPcbills) openPcBills(); else if (d.ppPcwhen) { pcWhen = d.ppPcwhen; openPcBills(); } else if (d.ppPcbill) openPcBill(d.ppPcbill, pc); return; }
  const nw = e.target.closest?.('[data-pp-newitem],[data-pp-wai],[data-pp-waisel],[data-pp-waigo]');   // v2.247.0
  if (nw) { const d = nw.dataset;
    if (d.ppNewitem != null) { try { stockNewItemOpen({}); } catch (x) { notice(String(x?.message || x)); } }
    else if (d.ppWai != null) wai.open();
    else if (d.ppWaisel != null) wai.sel(d.ppWaisel);
    else wai.go();
    return; }
  const px = e.target.closest?.('[data-pp-photo],[data-pp-ai]');
  if (px) { if (px.dataset.ppPhoto != null) { if (photoFormOf) photoFormOf(); } else aiItems(); return; }
  const am = e.target.closest?.('[data-pp-aimode],[data-pp-airepro]');   // v2.99.78
  if (am) { if (am.dataset.ppAimode) { aiModeOnce = am.dataset.ppAimode; document.querySelectorAll('.pp-aimode').forEach(x => { x.outerHTML = aiModeHTML(); }); }
    else if (aiLastFiles && !aiBusy) aiRead(aiLastFiles, { mode: 'pakka' });
    return; }
  const cm = e.target.closest?.('[data-pp-aicam],[data-pp-aigal],[data-pp-camgo],[data-pp-camnext],[data-pp-camredo],[data-pp-camx]');
  if (cm) { const d = cm.dataset;          // v2.4.5: camera / gallery
    if (d.ppAicam != null || d.ppCamnext != null) aiPick(true);
    else if (d.ppAigal != null) aiPick(false);
    else if (d.ppCamredo != null) { camPages.pop(); aiPick(true); }
    else if (d.ppCamx != null) { camClear(); $('dialog')?.close?.(); }
    else if (d.ppCamgo != null && camPages.length) { const f = camPages.slice(); camClear(); aiRead(f); }
    return; }
  const bp = e.target.closest?.('[data-pp-pic],[data-pp-pin],[data-pp-zoom],[data-pp-nextpic],[data-pp-vzoom],[data-pp-vnext],[data-pp-bhide],[data-pp-bshow]');
  if (e.target.closest?.('[data-pp-picai]')) { picAi(); return; }
  if (bp) { const d = bp.dataset;
    if (d.ppBhide != null) { billHide = true; rerender(); }
    else if (d.ppBshow != null) { billHide = false; rerender(); }
    else if (d.ppPin != null) { billPin = !billPin; billHide = false; rerender(); }
    else if (d.ppZoom != null) { billZoom = Math.min(3, Math.max(posMode() ? 1 : 0.5, billZoom + Number(d.ppZoom) * 0.5)); rerender(); }
    else if (d.ppNextpic != null) { billIx = (billIx + 1) % billPics.length; rerender(); }
    else if (d.ppVzoom != null) { zStep(Number(d.ppVzoom)); }
    else if (d.ppVnext != null) { billIx = (billIx + 1) % billPics.length; zFocus = 0; billView(); }
    else { billIx = Math.min(Number(d.ppPic) || 0, billPics.length - 1); zFocus = Number(d.ppFocus) || 0; billView(); }
    return; }
  const fm = e.target.closest?.('[data-pp-fmt]');
  if (fm) {
    const v = fm.dataset.ppFmt;
    if (v === 'ask') { jForceAsk = true; aiFmtAuto = ''; jView = 'list'; aiRender(); return; }
    const q = v === 'ctn' ? 'ctn' : v === 'both' ? 'both' : 'pcs';
    const old = billFmtOf(supplier) || {};
    const next = { ...old, q, n: (Number(old.n) || 0) + 1, t: Date.now() };
    if (supplier && saveBillFmtOf) { try { Promise.resolve(saveBillFmtOf(supplier, next)).catch(() => {}); } catch {} }
    jForceAsk = false; aiFmtAuto = '';
    const fmtNow = next;
    mgOff();
    for (const r of aiRows || []) if (!r.skip) {          // aap ka tap = IS bill par zabardasti (agle bills par tarjeeh)
      const ln = r.key ? cart.find(l => l.k === r.key) : null;
      const has = ln ? jCandidates(ln, aiOf(r), r.band ? -1 : r.cs).map(c => c.mode) : [];
      r.force = q === 'pcs' ? 'pcs' : q === 'ctn' ? (has.includes('ctn') ? 'ctn' : has.includes('size') ? 'size' : '') : '';
      jJudge(r, fmtNow);
    }
    mgAll();
    keepDraft(); rerender(); jView = 'list'; aiRender();
    notice('📐 Naqsha yaad kar liya: ginti = ' + jModeName(q));
    return;
  }
  // v2.4.0: Jaanch mode ke button
  if (e.target.closest?.('[data-pp-jopen]')) { if (aiRows) aiRender(); return; }
  if (e.target.closest?.('[data-pp-jprev]')) { jPrev(); return; }   // pichhla card — current pakka nahi hota
  if (e.target.closest?.('[data-pp-jfixq],[data-pp-jfixr]')) {      // v2.4.2: bill ke hisaab se
    const r = aiRows && aiRows[jIx]; if (!r) return;
    const base = aiOf(r);
    if (e.target.closest('[data-pp-jfixq]')) r.aiFix = { ...base, ctn: 0, pcs: 0, qty: r.fixQ };
    else r.aiFix = { ...base, rate: r.fixR };
    r.aiFixUser = true; r.fixNote = 'Aap ne bill ke hisaab se lagaya'; r.force = '';
    jJudge(r, billFmtOf(supplier)); keepDraft(); rerender(); jCard(jIx); return;
  }
  if (e.target.closest?.('[data-pp-vback]')) { if (jView === 'card' && jIx >= 0) jCard(jIx); else if (aiRows) aiRender(); else $('dialog')?.close(); return; }
  const jb = e.target.closest?.('[data-pp-jgreen],[data-pp-jstart],[data-pp-jcard],[data-pp-jok],[data-pp-jskip],[data-pp-junskip],[data-pp-jmode],[data-pp-jsum],[data-pp-jsend],[data-pp-jlist],[data-pp-jmerge],[data-pp-jclose],[data-pp-packs]');
  if (jb) { const d = jb.dataset;
    if (d.ppJgreen) { for (let i = 0; i < aiRows.length; i++) if (!aiRows[i].skip && !aiRows[i].done && aiRows[i].j?.conf === 'g') await jAccept(i); notice('✓ Hari lines pakki'); jView = 'list'; aiRender(); }
    else if (d.ppJstart) { const q = jQueue(); jIx = q[0] ?? -1; if (jIx < 0) jSummary(); else jCard(jIx); }   // v2.99.2: hamesha bill ki pehli (baqi) line se — 1, 2, 3…
    else if (d.ppJcard != null) { jCard(Number(d.ppJcard)); }
    else if (d.ppJok) { const was = !!aiRows[jIx]?.done; await jAccept(jIx); jNext(was); }
    else if (d.ppJskip) { jSkip(jIx); jNext(); }
    else if (d.ppJunskip != null) { jUnskip(Number(d.ppJunskip)); jSummary(); }
    else if (d.ppJmode) { const r = aiRows[jIx]; if (r) { r.force = d.ppJmode; jJudge(r, billFmtOf(supplier)); keepDraft(); rerender(); jCard(jIx); } }
    else if (d.ppJsum) { jSummary(); }
    else if (d.ppJsend) { $('dialog')?.close(); save(); }
    else if (d.ppJlist) { jView = 'list'; jIx = -1; aiRender(); }
    else if (d.ppJmerge) { const [x, y] = d.ppJmerge.split('|').map(Number); jMerge(x, y); jSummary(); }
    else if (d.ppJclose) { $('dialog')?.close(); }
    else if (d.ppPacks) { packsView(); }
    return; }
  const al = e.target.closest?.('[data-pp-learn],[data-pp-pick],[data-pp-picked],[data-pp-ainew],[data-pp-aiback]');
  if (al) { const d = al.dataset;
    if (d.ppLearn != null) aiLearn(Number(d.ppLearn), al);
    else if (d.ppPick != null) aiPickForm(Number(d.ppPick));
    else if (d.ppAinew != null) aiNewItem(Number(d.ppAinew));
    else if (d.ppPicked != null) { const [i, id] = d.ppPicked.split('|'); aiPicked(Number(i), id); }
    else aiRender();
    return; }
  const ba = e.target.closest?.('[data-pp-retry],[data-pp-reopen],[data-pp-editdone],[data-pp-cancel]');
  if (ba) { const d = ba.dataset; billAct(d.ppRetry ? 'retry' : d.ppReopen ? 'reopen' : d.ppEditdone ? 'editdone' : 'cancel', d.ppRetry || d.ppReopen || d.ppEditdone || d.ppCancel, ba); return; }
  const t = e.target.closest?.('[data-pp-lbl],[data-pp-bcgo],[data-pp-unpost],[data-pp-flopen],[data-pp-flx],[data-pp-fromx],[data-pp-sup],[data-pp-sup-change],[data-pp-supfind],[data-pp-add],[data-pp-del],[data-pp-emp],[data-pp-clear],[data-pp-save],[data-pp-today],[data-pp-camera],[data-pp-old],[data-pp-w],[data-pp-wall],[data-pp-wall-custom],[data-pp-old-all],[data-pp-copy]');
  if (!t) return;
  const d = t.dataset;
  if (d.ppSup) { supplier = d.ppSup; notePartyPick(supplier); supOpen = false; supQuery = ''; hdOpen = !!(stock().branches.length && !Number(godam)); keepDraft(); rerender(); return; }   // v2.129.0: godam baqi ho to form khula rahe, warna patti
  if (d.ppSupChange != null) { supOpen = true; rerender(); setTimeout(() => $('ppSupQ')?.focus(), 50); return; }
  if (d.ppSupfind != null) { supOpen = true; supQuery = String(d.ppSupfind || '').split(/\s+/).slice(0, 2).join(' '); try { $('dialog')?.close(); } catch {} rerender(); setTimeout(() => { const q = $('ppSupQ'); if (q) { q.value = supQuery; q.focus(); q.dispatchEvent(new Event('input', { bubbles: true })); } }, 60); return; }
  if (d.ppAdd) { const it = stock().items.find(r => String(r.id) === d.ppAdd); if (it) { const r = addItem(it); kgFind = false; const s = $('search'); if (s) s.value = ''; if (r.again || !bqSlim()) notice(r.again ? `+1 · ${it.name}` : `✓ ${it.name}`); rerender(); focusLine(r.line.k); } return; }
  if (d.ppEmp) { if (navBusy || bcBusy) return; if (d.ppEmp === 'new') { ppWipe(); editSnap = ''; keepDraft(); rerender(); } else if (edit) void BQ.open('pos-' + Number(edit.purchaseId), supplier); return; }
  if (d.ppDel != null) {
    const sl = bqSlim(), i = Number(d.ppDel), x = cart.splice(i, 1)[0]; keepDraft(); rerender();   // v2.606.0: sl hatane se PEHLE — aakhri item hatate hi bill 'khula' nahi rehta, patti aati hi nahi thi
    if (x && sl) { delN = document.querySelector('#bqkUndo[data-del]') ? delN + 1 : 1; dels.push({ i, x }); delBar(); }
    return;
  }
  if (d.ppPosx) { posX = !posX; rerender(); return; }
  if (d.ppClear) { if (!confirm(edit ? 'Edit chhor kar screen saaf kar dein? (POS ka bill waisa hi rahega)' : 'Yeh purchase bill saaf kar dein?')) return; ppWipe(); keepDraft(); rerender(); return; }
  if (d.ppCamera) { openSaleCamera(); return; }
  if (d.ppFromx) { fromEntry = null; keepDraft(); rerender(); return; }
  if (d.ppLbl != null) { lblOpen(Number(d.ppLbl)); return; }   // v2.150.0: 🏷 barcode label (save se pehle bhi, naya R rate)
  if (d.ppBcgo) {   // v2.149.0: EK CLICK = 💾 UPDATE (naye rates, bina "Bhejein?") → PC ka intezar → ✓ check + 📌 post → agla bill (v2.128.0 wahi bcGo raasta)
    if (!edit || !Number(edit.purchaseId) || bcBusy) return;
    const pid = Number(edit.purchaseId), id = 'pos-' + pid, N = editNav, pty = supplier;
    const lbl = `${partyOf(supplier)?.name || 'Supplier'} · Bill ${edit.billNo || pid}`;
    bcBusy = true; ppFlow = { pid, partyId: pty, label: lbl, st: 'upd' }; rerender();
    let r; try { r = await save({ direct: true }); } catch (err) { r = { ok: false, why: [err?.message || String(err)] }; }
    if (!r || !r.ok) { bcBusy = false; ppFlow = r?.why?.length ? { pid, partyId: pty, label: lbl, st: 'bad', why: r.why[0] } : null; rerender(); return; }   // undefined = sawal par Cancel
    ppFlow = { pid, partyId: pty, label: lbl + ' · Rs ' + num(r.total), st: 'wait' }; rerender();
    const u = await waitAppPurchase(r.id, 180000);
    if (!u.ok) { bcBusy = false; ppFlow = { ...ppFlow, st: 'bad', why: u.why }; rerender(); notice('✕ Post nahi kiya — ' + u.why); return; }
    ppFlow = { ...ppFlow, st: 'post', rates: u.rates, upd: u.doneAt }; rerender();
    let g = null;
    try { g = typeof window.ntBcGoWait === 'function' ? await window.ntBcGoWait(id) : null; } catch (err) { g = { ok: false, why: err?.message || String(err) }; }
    if ((!g || g.why === 'nokhata') && isOwner() && typeof window.ntPostWait === 'function') { const pr = await window.ntPostWait('post', [pid]); g = { ok: pr.ok > 0, posted: pr.ok > 0, why: pr.ok > 0 ? '' : ((pr.errors || [])[0] || 'post nahi hua') }; }
    bcBusy = false;
    ppFlow = { ...ppFlow, st: g?.posted ? 'posted' : g?.ok ? 'checked' : 'bad', why: g?.posted ? (u.rateError ? 'rates: ' + u.rateError : '') : (g?.why === 'nokhata' ? 'bill khate mein nahi mila' : (g?.why || 'post nahi hua')) };
    notice(g?.posted ? '✅ ' + lbl + ' — update + rates + check + 📌 post' : '⚠️ ' + lbl + ' — post nahi hua' + (g?.why ? ': ' + g.why : ''));
    if (numNbr(1).length) { await navGo(1); rerender(); return; }   // v2.310.0: agla bill NUMBER
    editNav = null; navCur = 0; rerender(); if (N?.bc) { notice('✅ List ke sab bill check ho gaye'); window.ntBcBack?.(); } else if (N?.pu) { notice('✅ List ke sab bill check ho gaye'); window.ntPuBack?.(); }
    return;
  }
  if (d.ppUnpost) {   // v2.149.0: ↩ Unpost (malik) — abhi post hua bill wapas
    const F = ppFlow; if (!F || !isOwner() || bcBusy || typeof window.ntPostWait !== 'function') return;
    if (!confirm('↩ UNPOST karein?\n' + F.label + '\n\nPhir yeh bill dobara edit ho sakega.')) return;
    ppFlow = { ...F, st: 'unpost', why: '' }; rerender();
    const r = await window.ntPostWait('unpost', [F.pid]);
    ppFlow = { ...F, st: r.ok > 0 ? 'unposted' : 'bad', why: r.ok > 0 ? '' : 'Unpost nahi hua: ' + ((r.errors || [])[0] || '') }; rerender();
    return;
  }
  if (d.ppFlopen) { const F = ppFlow; if (!F || bcBusy) return; if (cart.length && !confirm('Screen par ek bill adhoora hai — chhor kar yeh bill kholein?')) return; cart = []; edit = null; notice('⏳ Bill khul raha hai…'); await openBillForEdit('pos-' + F.pid, F.partyId || '', Number(F.upd) || 0, true); rerender(); return; }   // upd = PC ka naya bill (purana stamp = PC edit rok deta)
  if (d.ppFlx) { if (!bcBusy) { ppFlow = null; rerender(); } return; }
  if (d.ppToday) { openToday(); return; }
  if (d.ppOld != null) { const l = cart[d.ppOld]; if (l) { allModes(l, 'pn'); recalc(l); keepDraft(); rerender(); } return; }
  if (d.ppW) { const [i, p] = d.ppW.split(':'); const l = cart[i]; if (l) { l.wMode = Number(p); l.wcMode = Number(p); recalc(l); keepDraft(); rerender(); } return; }
  if (d.ppWall || d.ppWallCustom) {
    const p = Number(d.ppWall || $('ppWCustom')?.value) || 0; if (!(p > 0)) { notice('Pehle % likhein'); return; }
    cart.forEach(l => { l.wMode = p; l.wcMode = p; recalc(l); }); keepDraft(); rerender(); notice(`Wholesale +${p}% sab items par (CTN + PCS)`); return;
  }
  if (d.ppOldAll) { cart.forEach(l => { allModes(l, 'pn'); recalc(l); }); keepDraft(); rerender(); return; }
  if (d.ppCopy) { copyLast(t); return; }
  if (d.ppSave) save();
});

// ---------- v1.98.0: bill ki tasveer -> AI items parhe -> SEEDHE isi bill ke cart mein ----------
// v1.99.0: har line par bill ka naam aur system ka naam — Yaad kar lo / Badlein
let aiBusy = false, aiRows = null, aiBillInfo = null;
// v2.2.0: bill ki tasveerein — sirf is waqt ke liye (object URL, memory mein; kahin save nahi hoti)
function zDef() { try { return posMode() ? 1 : 0.5; } catch { return 1; } }
let billPics = [], billPin = false, billIx = 0, billZoom = zDef(), billHide = false;   // v2.146.0: billHide = tasveer chhupi (patli patti)   // v2.19: billPics ab data-URL (mehfooz) — shuru mein blob
function setBillPics(files) {          // v2.19: foran dikhe (blob), phir chhoti ho kar phone mein mehfooz (IndexedDB)
  const list = [...(files || [])];
  for (const u of oldBlobs) { try { URL.revokeObjectURL(u); } catch {} }
  oldBlobs = billPics.filter(u => String(u).startsWith('blob:'));
  billPics = list.map(f => { try { return URL.createObjectURL(f); } catch { return ''; } }).filter(Boolean);
  billIx = 0; billZoom = zDef();
  const seq = ++picSeq;
  if (!list.length) { picDel(winKey('draft')); return; }
  Promise.all(list.slice(0, 6).map(shrinkPic)).then(arr => {
    const ok = arr.filter(Boolean); if (seq !== picSeq || !ok.length) return;
    oldBlobs.push(...billPics.filter(u => String(u).startsWith('blob:')));   // jo dikh rahi hain unhein baad mein chhoro
    billPics = ok; picPut(winKey('draft'), { pics: ok, at: Date.now() });
  }).catch(() => {});
}
// v2.105.0: 🔗 Milao → ✏️ POS bill edit — larke ki entry ki bill tasveer (data-URL) upar 📌 chipki, neeche bill ki lines edit
export function ppShowPics(pics, opt = {}) {   // opt: { pin: true, open: true (sab lines khuli = edit) }
  const pin = opt === false ? false : opt.pin !== false; if (opt && opt.open) { lineView = 'all'; openKey = ''; }
  const L = (pics || []).filter(u => typeof u === 'string' && u.startsWith('data:image/')).slice(0, 6); if (!L.length) return false;
  for (const u of oldBlobs) { try { URL.revokeObjectURL(u); } catch {} } oldBlobs = [];
  billPics = L; billIx = 0; billZoom = zDef(); picSeq++; billPin = !!pin; billHide = false; picPut(winKey('draft'), { pics: L, at: Date.now() });
  return true;
}
// ---------- v2.19: bill ki TASVEER — phone (IndexedDB) + bill ke sath cloud (entryPhotos/<bill id>, 3 tak) ----------
const PIC_DB = 'sam-pp-bills-v1', PIC_KEEP = 60, PIC_MAX = 260000;   // 3 x 260KB < Firestore ki 1MB hadd
let picDbP = null, picSeq = 0, vTmp = null, restoreSeq = 0, oldBlobs = [], ppOnce = false;
const isData = u => typeof u === 'string' && u.startsWith('data:image/');
function picDb() {
  if (picDbP) return picDbP;
  picDbP = new Promise((res, rej) => { try { const r = indexedDB.open(PIC_DB, 1); r.onupgradeneeded = () => r.result.createObjectStore('b'); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); } catch (e) { rej(e); } });
  picDbP.catch(() => { picDbP = null; });
  return picDbP;
}
async function picPut(key, val) { try { const db = await picDb(); await new Promise((res, rej) => { const tx = db.transaction('b', 'readwrite'); tx.objectStore('b').put(val, key); tx.oncomplete = res; tx.onerror = () => rej(tx.error); }); return true; } catch { return false; } }
async function picGet(key) { try { const db = await picDb(); return await new Promise((res, rej) => { const q = db.transaction('b').objectStore('b').get(key); q.onsuccess = () => res(q.result ?? null); q.onerror = () => rej(q.error); }); } catch { return null; } }
async function picDel(key) { try { const db = await picDb(); await new Promise(res => { const tx = db.transaction('b', 'readwrite'); tx.objectStore('b').delete(key); tx.oncomplete = res; tx.onerror = res; }); } catch {} }
async function picKeepBill(id, rec) {  // aakhri 60 bills ki tasveer + jaanch isi phone par
  await picPut('bill:' + id, rec);
  const ix = (await picGet('idx')) || [], nx = [{ id, at: Date.now() }, ...ix.filter(x => x.id !== id)];
  for (const x of nx.slice(PIC_KEEP)) await picDel('bill:' + x.id);
  await picPut('idx', nx.slice(0, PIC_KEEP));
}
function shrinkPic(file) {             // lamba kinara 1600px, JPEG — 260KB se kam
  return new Promise(res => {
    let url = ''; try { url = URL.createObjectURL(file); } catch { res(''); return; }
    const img = new Image();
    img.onload = () => {
      try {
        const W0 = img.naturalWidth, H0 = img.naturalHeight; let k = Math.min(1, 1600 / Math.max(W0, H0, 1)), q = 0.72, out = '';
        const cv = document.createElement('canvas'), cx = cv.getContext('2d');
        const draw = () => { cv.width = Math.max(1, Math.round(W0 * k)); cv.height = Math.max(1, Math.round(H0 * k)); cx.fillStyle = '#fff'; cx.fillRect(0, 0, cv.width, cv.height); cx.drawImage(img, 0, 0, cv.width, cv.height); out = cv.toDataURL('image/jpeg', q); };
        draw();
        while (out.length > PIC_MAX && q > 0.45) { q -= 0.09; out = cv.toDataURL('image/jpeg', q); }
        while (out.length > PIC_MAX && k > 0.3) { k *= 0.82; draw(); }
        res(out.length <= PIC_MAX ? out : '');
      } catch { res(''); }
      try { URL.revokeObjectURL(url); } catch {}
    };
    img.onerror = () => { try { URL.revokeObjectURL(url); } catch {} res(''); };
    img.src = url;
  });
}
// ---------- v2.21: 💵 GALLA — bill ke sath "abhi cash do" (galla wale ke phone par ghanti + Urdu awaaz) ----------
let gallaMode = 'none', gallaOwn = 0, gallaMap = new Map(), gallaStopFn = null, gallaDay = '';
const gallaRs = () => gallaMode === 'full' ? Math.round(payTotal()) : gallaMode === 'own' ? Math.max(0, Math.round(Number(gallaOwn) || 0)) : 0;
const gallaSayHTML = () => gallaRs() > 0 ? `🔊 Galla wala sunega: "<b>${esc(partyOf(supplier)?.name || 'Supplier')} ko ${num(gallaRs())} rupay dein</b>"` : '';
function gallaHTML() {
  if (edit || !cloud?.addGallaCall) return '';   // purana bill badalna = dobara paise nahi
  const full = Math.round(payTotal());
  return `<div class="pp-galla${gallaMode !== 'none' ? ' on' : ''}" id="ppGalla"><div class="pg-head"><b>💵 Galla se abhi cash</b><small>galla wale ke phone par awaaz jayegi</small></div>
    <div class="mchips"><button type="button" class="rc${gallaMode === 'none' ? ' on' : ''}" data-pp-gl="none">Kuch nahi (udhaar)</button><button type="button" class="rc${gallaMode === 'full' ? ' on' : ''}" data-pp-gl="full">Poora bill Rs ${num(full)}</button><button type="button" class="rc${gallaMode === 'own' ? ' on' : ''}" data-pp-gl="own">Apni raqam</button></div>
    ${gallaMode === 'own' ? `<label class="pg-own">Kitna cash? Rs<input type="number" inputmode="numeric" min="1" step="1" data-pp-glown="1" value="${gallaOwn || ''}"></label>` : ''}
    <p class="pg-say" id="ppGallaSay">${gallaSayHTML()}</p></div>`;
}
const pgMoney = paisa => 'Rs ' + num(Math.round((Number(paisa) || 0) / 100));
const pgClock = ms => { try { return new Date(ms).toLocaleTimeString('en-PK', { hour: 'numeric', minute: '2-digit' }); } catch { return ''; } };
function gallaChip(billId) {
  const c = gallaMap.get(String(billId)); if (!c) return '';
  return c.status === 'paid' ? `<span class="pg-chip ok">💵 ${pgMoney(c.amount)} · ✓ galla ne de diye ${esc(pgClock(c.paidAt))}${c.paidName ? ' · ' + esc(c.paidName) : ''}</span>`
    : `<span class="pg-chip wait">💵 ${pgMoney(c.amount)} · ⏳ galla ne abhi nahi diye</span>`;
}
function gallaWatch() {
  const d = todayStr(); if (gallaStopFn && gallaDay === d) return;
  try { gallaStopFn?.(); } catch {}
  gallaDay = d;
  gallaStopFn = cloud?.listenGallaCalls ? cloud.listenGallaCalls(d, list => {
    gallaMap = new Map((list || []).map(c => [String(c.billId || ''), c]));
    document.querySelectorAll('[data-pg-bill]').forEach(el => { el.innerHTML = gallaChip(el.dataset.pgBill); });
  }) : null;
}
function viewSavedPics(pics, ix = 0) { vTmp = { pics: billPics, ix: billIx }; billPics = pics; billIx = ix; billView(); }   // aaj ke bills ki tasveer
function vTmpEnd() { if (!vTmp) return; billPics = vTmp.pics; billIx = vTmp.ix; vTmp = null; }
async function restoreExtras(ed) {     // dobara bill khula (EDIT) -> us ki tasveer (phone ya cloud) + jaanch (phone)
  const seq = ++restoreSeq;
  if (!cloud?.appPurchasesOf || !ed?.partyId) return;
  let found = null;
  try {
    const pid = Number(ed.purchaseId) || 0, bno = String(ed.billNo || '');
    const list = (await cloud.appPurchasesOf(ed.partyId)) || [];
    const hits = list.filter(p => (pid && (Number(p.purchaseId) === pid || Number(p.editOf?.purchaseId) === pid)) || (bno && (String(p.purchaseNo || '') === bno || String(p.editOf?.billNo || '') === bno)))
      .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
    for (const p of hits.slice(0, 6)) {
      const loc = await picGet('bill:' + p.id);
      let pics = loc?.pics?.length ? loc.pics : null;
      if (!pics && cloud.getPhotos) { const ph = await cloud.getPhotos(p.id); if (Array.isArray(ph?.billPhotos) && ph.billPhotos.length) pics = ph.billPhotos; }
      if (pics || loc?.jd) { found = { pics, jd: loc?.jd || null }; break; }
    }
  } catch (e) { console.warn('bill ki tasveer nahi mili', e); }
  if (seq !== restoreSeq || !found || !edit || Number(edit.purchaseId) !== Number(ed.purchaseId)) return;
  if (found.pics && !billPics.length) { billPics = found.pics; billIx = 0; picPut(winKey('draft'), { pics: found.pics, at: Date.now() }); }
  let gotJ = false;
  if (found.jd && Array.isArray(found.jd.rows) && found.jd.rows.length && !aiRows) {
    const used = new Set(), was = new Map();   // v2.590.0: was = purani line -> nayi line (jama hui rows sab usi par)
    aiRows = found.jd.rows.map(r => {
      const mw = r.pt && r.key ? was.get(r.key) : null, ln = mw && String(mw.id) === String(r.itemId) ? mw : r.itemId ? cart.find(l => String(l.id) === String(r.itemId) && !used.has(l.k)) : null;
      if (ln && r.pt && r.key) was.set(r.key, ln);
      if (ln) { used.add(ln.k); if (!ln.billName && r.ai?.name) ln.billName = String(r.ai.name).slice(0, 60); }
      return { ...r, key: ln ? ln.k : null };
    });
    for (const r of aiRows) if (r.pt && !(r.key && aiRows.some(x => x !== r && !x.skip && x.key === r.key))) delete r.pt;
    aiBillInfo = found.jd.info || null; aiFmtAuto = found.jd.fmt || ''; jView = 'list'; jIx = -1; gotJ = true;
    // v2.562.0: yeh POS ka bana hua bill hai — tadad / rate POS wale hi SACH hain. Jaanch (rang / wajah) dobara banti hai magar AI ki purani
    //   parhi hui tadad / khareed lines par WAPAS nahi lagti (pehle lag jati thi: haath se theek ki hui tadad, mazdoori ka hissa ghayab, aur ☐ check par POS mein chali jati).
    const pos0 = cart.map(l => [l, { ...l }]);
    try { jJudgeAll(); } catch {}
    for (const [l, o] of pos0) { for (const k of Object.keys(l)) if (!(k in o)) delete l[k]; Object.assign(l, o); }
  }
  keepDraft(); rerender();
  const msg = found.pics ? '📄 Is bill ki tasveer aa gayi' + (gotJ ? ' · 🧾 jaanch bhi' : '') : gotJ ? '🧾 Is bill ki jaanch wapas aa gayi' : '';
  if (msg && !bqSlim()) notice(msg);
}
// ---------- v2.19: phone ka BACK = ek qadam peeche (tasveer -> card -> list -> band) ----------
function ppBack() {
  const d = $('dialog'); if (!d?.open) return false;
  const title = $('dialogTitle')?.textContent || '';
  if (vTmp && $('ppZoom')) { vTmpEnd(); openToday(); return true; }
  if ($('ppZoom') && aiRows) { if (jView === 'card' && jIx >= 0) jCard(jIx); else aiRender(); return true; }
  if (title.startsWith('✏️ Item chunein') && aiRows) { if (jView === 'card' && jIx >= 0) jCard(jIx); else aiRender(); return true; }
  if ($('jcCard') && aiRows) { jView = 'list'; jIx = -1; aiRender(); return true; }
  if (title.startsWith('🤖 Khulasa') && aiRows) { jView = 'list'; jIx = -1; aiRender(); return true; }
  return false;
}
export function ppStep() {   // v2.604.0 (P12): phone ka back = pehle khuli line / khuli list band, phir screen
  if (kgF) return false;
  if (supOpen && supplier) { supOpen = false; supQuery = ''; rerender(); return true; }
  if (wOpen || xOpen) { wOpen = ''; xOpen = ''; rerender(); return true; }
  if (kgOn() && kgBack()) return true;
  if (openKey && isGrid()) { openKey = ''; rerender(); return true; }
  return false;
}
function billStripHTML() {
  if (!billPics.length) return '';
  return `<div class="pp-pics">${billPics.map((u, i) => `<button type="button" class="pp-pic" data-pp-pic="${i}"><img src="${u}" alt="bill"></button>`).join('')}<button type="button" data-pp-pic="0">📄 Bill dekhein</button><button type="button" class="${billPin ? 'on' : ''}" data-pp-pin="1">${billPin ? '📌 Hata do' : '📌 Upar chipka do'}</button></div>`;
}
const aiQtyText = l => [(Number(l.ctn) || 0) && (num(l.ctn) + ' ctn'), (Number(l.pcs) || 0) && (num(l.pcs) + ' pcs')].filter(Boolean).join(' + ') || '—';
const aiNameOf = l => String(l.roman || l.name || '').trim();
// v2.19: yaad kiye hue naam se BILKUL barabar match (Urdu ke harf / hindse ek jaise kar ke) — AI ke andaze se bhi pehle
const nameKey = s => String(s || '').normalize('NFKC').toLowerCase()
  .replace(/[\u064B-\u065F\u0670\u0640]/g, '').replace(/[يى]/g, 'ی').replace(/ك/g, 'ک').replace(/[هۀە]/g, 'ہ')
  .replace(/[۰-۹]/g, x => String(x.charCodeAt(0) - 1776)).replace(/[٠-٩]/g, x => String(x.charCodeAt(0) - 1632))
  .replace(/[^a-z0-9\u0600-\u06ff]+/g, ' ').replace(/\s+/g, ' ').trim();
function memIndex(items) {             // v2.20: { ex: bilkul barabar, list: milta-julta dhoondne ke liye }
  const ex = new Map();
  for (const it of items || []) for (const a of aliasOf(it.id).split(',')) {
    const k = nameKey(a); if (k.length < 2) continue;
    if (!ex.has(k)) ex.set(k, it); else { const w = ex.get(k); if (w && String(w.id) !== String(it.id)) ex.set(k, null); }   // do items par ek naam = shak, istemal nahi
  }
  const list = [];
  for (const [k, it] of ex) if (it) { const z = memZ(k); if (z.s.length >= 4) list.push({ z, it }); }
  return { ex, list };
}
const memZ = k => { const s = fold(k).replace(/\s+/g, ''); return { s, d: (s.match(/\d+/g) || []).join(',') }; };
function osa(a, b, max) {              // harf ka farq (aage-peeche hue do harf = 1 farq)
  const la = a.length, lb = b.length; if (Math.abs(la - lb) > max) return max + 1;
  let p2 = null, p1 = Array.from({ length: lb + 1 }, (_, j) => j);
  for (let i = 1; i <= la; i++) {
    const cur = new Array(lb + 1); cur[0] = i; let mn = i;
    for (let j = 1; j <= lb; j++) {
      let v = Math.min(p1[j] + 1, cur[j - 1] + 1, p1[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, p2[j - 2] + 1);
      cur[j] = v; if (v < mn) mn = v;
    }
    if (mn > max) return max + 1;
    p2 = p1; p1 = cur;
  }
  return p1[lb];
}
function memFind(m, l) {               // pehle bilkul barabar; na mile to ~82%+ milta julta (hindse / size BILKUL barabar hon)
  if (!m) return null;
  for (const nm of [l?.name, l?.roman]) { const k = nameKey(nm); if (k && m.ex.get(k)) return { it: m.ex.get(k), how: 'exact' }; }
  let best = null, bs = 0, second = 0;
  for (const nm of [l?.name, l?.roman]) {
    const k = nameKey(nm); if (!k) continue;
    const q = memZ(k); if (q.s.length < 4) continue;
    for (const e of m.list) {
      if (e.z.d !== q.d) continue;                                  // 1kg vs 500g kabhi nahi milenge
      const L = Math.max(q.s.length, e.z.s.length), mx = Math.floor(L * 0.18);
      if (!mx || Math.abs(q.s.length - e.z.s.length) > mx) continue;
      const dist = osa(q.s, e.z.s, mx); if (dist > mx) continue;
      const sc = 1 - dist / L;
      if (sc > bs) { if (best && String(best.id) !== String(e.it.id)) second = Math.max(second, bs); best = e.it; bs = sc; }
      else if (best && String(best.id) !== String(e.it.id)) second = Math.max(second, sc);
    }
  }
  return best && bs >= 0.82 && bs - second >= 0.04 ? { it: best, how: 'fuzzy', sc: bs } : null;   // do items qareeb = shak, nahi lagao
}
// v2.4.0: jin items ka bill par carton size (سائز) mila magar POS mein "1 CTN = ?" khali ya alag hai
function packGaps() {
  let m = {}; try { m = lastRatesOf() || {}; } catch {}
  const { items } = stock(), out = [];
  for (const [id, v] of Object.entries(m)) {
    if (!(Number(v?.s) > 1)) continue;          // 1 = aap ne carton band kiya
    const it = items.find(x => String(x.id) === String(id)); if (!it) continue;
    const pk = Number(it.pack) > 1 ? Number(it.pack) : 0;
    if (!pk || Math.abs(pk - Number(v.s)) > 0.01) out.push({ it, s: Number(v.s), pk });
  }
  return out;
}
function packsView() {
  const g = packGaps();
  dlg('📦 Carton size khali / alag', (g.length ? g.map(x => `<div class="pc-row warn"><span>📦</span><div><b>${esc(x.it.name)}</b><br><small>Bill par 1 carton = <b>${num(x.s)}</b> · POS mein ${x.pk ? '1 CTN = ' + num(x.pk) : '<b>khali</b>'}</small></div></div>`).join('') : '<p>Koi item nahi.</p>') +
    '<p class="stat-note">App in items par bill ka size khud istemal karti hai. POS mein bhi bharna ho to abhi haath se bharein — PC ka "pack-lagao" script aane par yahin se ek tap mein bhar sakenge.</p>');
}
// ================= v2.4.0: LINE KA DIMAGH + JAANCH MODE =================
// Har AI line par app 3-4 tareeqe aazmati hai — PCS (ginti pieces, rate fi piece) · CTN (POS ka carton) ·
// SIZE (bill ka سائز: ginti × size = pieces, rate ÷ size) · DONO (bill par ctn aur pcs alag khane) — aur har ek
// ko parakhti hai: (1) nikla hua khareed PICHHLE khareed ke kitna qareeb, (2) supplier ka naqsha, phir
// line ka rang: 🟢 g (pakka) · 🟡 y (dekh lein) · 🔴 r (shak). Sath do pehre: hisaab (ginti × rate ≈ kul) aur
// stock (khareed maujooda stock ke muqable had se bari to nahi).
const J_OK = 0.10, J_WARN = 0.50;          // ±10% = hara, ±50% tak = peela, us se door = unit ka shak
const logR = (a, b) => (a > 0 && b > 0) ? Math.abs(Math.log(a / b)) : null;
function memOf(id) { try { return (lastRatesOf() || {})[String(id)] || null; } catch { return null; } }
// v2.99.68: yaad kiya bill ka size — POS carton wale item par 'b' (bill ki bori / peti, jaise 40 kg; POS ka carton 25 alag), warna 's'
function memSize(id, pk) { const m = memOf(id) || {}; return pk > 1 ? (Number(m.b) > 1 ? Number(m.b) : 0) : (Number(m.s) || 0); }
function aiNum(ai) {                          // AI ne jo ginti di: ctn + pcs, ya akeli qty
  const c = Number(ai.ctn) || 0, p = Number(ai.pcs) || 0, q = Number(ai.qty) || 0;
  return { c, p, n: r3((c + p) || q), rate: Number(ai.rate) || 0, total: Number(ai.net) || Number(ai.total) || 0 };   // v2.99.0: distributor bill = net (discount / tax ke baad)
}
// v2.4.2: AI ki line — agar app ne bill ke hisaab se theek ki ho to wahi
const aiOf = r => r.aiFix || r.ai;
const jNear = (a, b, t = 0.005) => b > 0 && Math.abs(a - b) / b <= t;
// v2.604.0 (P5): bill par carton AUR piece alag khane, rate fi carton ya fi piece — raqam se pakka (pehle carton + piece jama kar ke jhoota laal '?' aata tha). Wapas: khareed fi piece, ya 0
export function bothOf(A, pk) {
  const c = Number(A?.ctn) || 0, p = Number(A?.pcs) || 0, rate = Number(A?.rate) || 0, T = [Number(A?.amt) || 0, Number(A?.net) || 0, Number(A?.total) || 0].filter(x => x > 0);
  if (!(pk > 1 && c > 0 && p > 0 && rate > 0) || !T.length) return 0;
  if (T.some(t => jNear(rate * (c + p / pk), t, 0.01))) return rate / pk;
  return T.some(t => jNear(rate * (c * pk + p), t, 0.01)) ? rate : 0;
}
function jFix(r, ln) {
  if (r.aiFixUser) return;                       // aap ne button se lagaya — chhedo mat
  r.aiFix = null; r.fixNote = ''; r.fixQ = 0; r.fixR = 0;
  if (plusOf(r.ai, ln ? packOf(ln) : 0)) return;   // v2.599.0: "1+0" wala bill — raqam ÷ rate se pakka
  if (bothOf(r.ai, ln ? packOf(ln) : 0)) return;   // v2.604.0: carton + piece ka hisaab pakka — ginti nahi chhedte
  if (distOf(r.ai, ln)) return;                  // v2.99.0: distributor bill ka hisaab apna (Value ÷ Rate) — ginti / rate nahi chhedte
  const { c, p, n, rate, total } = aiNum(r.ai);
  if (!(total > 0) || !(rate > 0)) return;
  if (n > 0 && jNear(n * rate, total, 0.02)) return;              // hisaab pehle se theek
  const q = total / rate;
  let pick = [c, p].find(x => x > 0 && jNear(q, x, 0.01));       // bill ka kul ÷ rate = AI ka koi number
  if (!pick && c > 0 && c === p && jNear(c * rate, total, 0.20) && !jNear(2 * c * rate, total, 0.20)) pick = c;   // v2.4.4: ek number do khano mein (discount/tax 20% tak)
  if (pick) {
    r.aiFix = { ...r.ai, ctn: pick === c && !(c === p) ? c : 0, pcs: pick === p || c === p ? pick : 0, qty: pick };
    if (c === p) r.aiFix = { ...r.ai, ctn: 0, pcs: 0, qty: pick };   // ek hi number do khano mein tha
    r.fixNote = `Bill ke hisaab se theek kiya: ${num(pick)} × ${num(rate)} = ${num(total)}`;
    return;
  }
  const clean = Math.abs(q - Math.round(q * 1000) / 1000) < 1e-6 || Math.abs(q - Math.round(q)) < 0.02;
  // rate pichhle khareed se mil raha hai (fi pcs ya fi carton) -> ghalti ginti mein hai -> bill ki ginti khud lagao
  const old = Number(ln?.oldCost) || 0, pk = ln ? packOf(ln) : 0;
  const rateOk = old > 0 && (jNear(rate, old, 0.10) || (pk > 1 && jNear(rate, old * pk, 0.10)));
  if (q > 0 && clean && rateOk && Math.abs(q - Math.round(q)) < 0.02) {
    const g = Math.round(q), inCtn = pk > 1 && jNear(rate, old * pk, 0.10);
    r.aiFix = { ...r.ai, ctn: inCtn ? g : 0, pcs: 0, qty: g };
    r.fixNote = `Bill ke hisaab se theek kiya: ginti ${num(g)} (AI ne ${num(n)} parhi) · ${num(g)} × ${num(rate)} = ${num(total)}`;
    return;
  }
  if (q > 0 && clean) r.fixQ = r3(q);                             // button: bill se ginti
  if (n > 0) r.fixR = r4(total / n);                              // button: bill se rate
}
// v2.99.0: 🧾 DISTRIBUTOR BILL (Colgate / Unilever wale) — ginti CTN / PCS, rate FI PIECE (Trade Price), gross (Value Ex Tax) = pieces × rate,
//   net = discount / sales tax / trade offer ke baad line ki aakhri raqam. AI sirf parhta hai, hisaab yahan:
//   pieces = gross ÷ rate (poora number hona chahiye; CTN ho to bill ka 1 CTN = (pieces − pcs) ÷ ctn), khareed fi piece = net ÷ (pieces + free).
//   Rate fi CARTON ho (gross ÷ rate = ctn, POS pack > 1) to pieces = ctn × pack. Kuch na mile = null (purana tareeqa).
function distOf(A, ln) {
  const rate = Number(A?.rate) || 0, gross = Number(A?.gross) || 0, net = Number(A?.net) || 0;
  if (!(rate > 0 && gross > 0 && net > 0) || net < gross * 0.5 || net > gross * 2) return null;
  const U = gross / rate, Ur = Math.round(U);
  if (!(Ur >= 1) || Math.abs(U - Ur) > Math.max(0.02, Ur * 0.001)) return null;
  const c = Number(A.ctn) || 0, p = Number(A.pcs) || 0, free = Math.max(0, Number(A.free) || 0), pk = ln ? packOf(ln) : 0;
  let pieces = Ur, bpk = 0, perCtn = false;
  if (c > 0 && !(p > 0) && Ur === Math.round(c) && pk > 1) { perCtn = true; pieces = r3(c * pk); bpk = pk; }   // rate fi CARTON tha
  else if (c > 0) { const k = (Ur - p) / c; if (!(k >= 1) || Math.abs(k - Math.round(k)) > 0.01) return null; bpk = Math.round(k); }
  else if (p > 0 && Math.abs(p - Ur) > 0.01) return null;
  const all = r3(pieces + free);
  const sure = (pk > 1 && bpk === pk) || (!(c > 0) && p > 0);   // ginti ka unit bill ke hisaab se pakka (POS pack se mila / sirf pieces)
  return { pieces, free, all, bpk, pk, perCtn, sure, rate, gross, net, costP: r4(net / all) };
}
// v2.599.0 (malik 28 Dec, Hafiz & Sons): bill par ginti "1+0" / "0+24" = carton + piece, rate FI PIECE. Raqam ÷ rate = kul pieces (poora number hona chahiye):
//   1+0 × 391.66 = 18,799.68 -> 48 pieces = 1 carton 48 wala. Rate fi CARTON ho to bhi pakra jata hai. Kuch na mile = null (purana tareeqa).
export function plusOf(A, pk = 0) {
  if (!A?.plus) return null; const rate = Number(A.rate) || 0, tot = Number(A.amt) || Number(A.total) || 0, c = Number(A.ctn) || 0, p = Number(A.pcs) || 0;
  if (!(rate > 0 && tot > 0) || !(c + p > 0)) return null;
  const near = (a, b) => Math.abs(a - b) <= Math.max(1, b * 0.0015);
  if (c > 0 && pk > 1 && near(rate * (c + p / pk), tot)) return { pieces: r3(c * pk + p), bpk: pk, costP: rate / pk, sure: true };   // rate fi carton
  const U = tot / rate, n = Math.round(U); if (!(n >= 1) || Math.abs(U - n) > Math.max(0.02, n * 0.0015)) return null;
  if (!c) return n === Math.round(p) ? { pieces: p, bpk: 0, costP: rate, sure: true } : null;
  const k = (n - p) / c; if (!(k >= 1) || Math.abs(k - Math.round(k)) > 0.01) return null;
  return { pieces: n, bpk: Math.round(k) > 1 ? Math.round(k) : 0, costP: rate, sure: Math.round(k) > 1 };
}
function jCandidates(ln, ai, cs0) {
  const pk = packOf(ln), { c, p, n, rate } = aiNum(ai);
  const band = Number(cs0) === -1 || (!(Number(cs0) > 1) && Number(memOf(ln.id)?.s) === 1);   // carton band
  const size = band ? 0 : (Number(cs0) > 1 ? Number(cs0) : (Number(ai.size) || memSize(ln.id, pk)));
  const out = [{ mode: 'pcs', ctn: 0, pcs: n, costP: rate }];
  if (pk > 1) {
    const bc = bothOf(ai, pk);   // v2.604.0
    if (bc || (c > 0 && p > 0 && c !== p)) out.push({ mode: 'both', ctn: c, pcs: p, costP: bc || rate / pk, sure: !!bc });   // "5+3" = 5 ctn 3 pcs
    const whole = Math.floor(n + 1e-9);
    out.push({ mode: 'ctn', ctn: whole, pcs: r3((n - whole) * pk), costP: rate / pk });
  }
  if (size > 1 && !(pk > 1 && Math.abs(size - pk) < 0.01)) {
    const all = r3(n * size), w = pk > 1 ? Math.floor(all / pk + 1e-9) : 0;   // v2.99.68: POS carton ho to 400 kg = 16 CTN (25)
    out.push({ mode: 'size', ctn: w, pcs: pk > 1 ? r3(all - w * pk) : all, costP: rate / size, size });
  }
  const u = plusOf(ai, pk);   // v2.599.0
  if (u) { const w = pk > 1 ? Math.floor(u.pieces / pk + 1e-9) : 0;
    out.unshift({ mode: 'plus', ctn: w, pcs: pk > 1 ? r3(u.pieces - w * pk) : u.pieces, costP: u.costP, size: !(pk > 1) && u.bpk > 1 ? u.bpk : 0, d: u }); return out; }
  const d = distOf(ai, ln);   // v2.99.0
  if (d) { const w = pk > 1 ? Math.floor(d.all / pk + 1e-9) : 0;
    out.unshift({ mode: 'net', ctn: w, pcs: pk > 1 ? r3(d.all - w * pk) : d.all, costP: d.costP, size: !(pk > 1) && d.bpk > 1 ? d.bpk : 0, d }); }
  return out;
}
// naqsha ek "tarjeeh" hai, zabardasti nahi — pichhla khareed wazeh bata de to wahi jeetega
function jPrior(mode, fmt) {
  const q = fmt && fmt.q;
  if (!q || q === 'both') return 0;
  if (q === mode || (q === 'ctn' && (mode === 'size' || mode === 'both')) || (q === 'dist' && mode === 'net')) return -0.3;
  return 0;
}
// v2.4.2: carton BAND kab — POS mein carton size khali ho aur: aap ne 1 likha / yaad hai / bill par سائز 1
function jBand(r, ln, A, old) {
  if (packOf(ln)) return false;
  if (Number(r.cs) === -1) return true;
  if (Number(r.cs) > 1) return false;
  const ms = Number(memOf(ln.id)?.s) || 0;
  if (ms === 1) return true; if (ms > 1) return false;
  if (Number(A.size) !== 1) return false;
  const rate = Number(A.rate) || 0;                        // bill ka rate pichhle khareed ke qareeb ho tab hi
  return !(old > 0 && rate > 0) || Math.abs(rate / old - 1) <= J_WARN;
}
// v2.4.2: من ریٹ (fi 40 kg) se rate ka saboot
function jMan(A) {
  const mr = Number(A.mr) || 0, rate = Number(A.rate) || 0, sz = Number(A.size) || 0;
  if (!(mr > 0) || !(rate > 0)) return null;
  const per = mr / 40;
  if (jNear(rate, per, 0.01)) return { k: 'unit', t: `✓ من ریٹ ${num(mr)} ÷ 40 = ${num(r2(per))} = rate (fi kg / piece)` };
  if (sz > 1 && jNear(rate, per * sz, 0.01)) return { k: 'ctn', t: `✓ من ریٹ ${num(mr)} ÷ 40 × ${num(sz)} = ${num(r2(per * sz))} = rate (fi carton)` };
  if (sz >= 100 && jNear(rate, per * sz / 1000, 0.01)) return { k: 'unit', t: `✓ من ریٹ ${num(mr)} ÷ 40 × ${num(sz)}g = rate` };
  return { k: 'no', t: `من ریٹ ${num(mr)} se rate ${num(rate)} nahi milta — ek nazar` };
}
function jJudge(r, fmt) {
  const l0 = lineAt(r), ln = l0 && r.pt && rowsOf(l0).length > 1 ? { ...l0, ctn: r.pt.c, pcs: r.pt.p, kul: 0 } : l0;   // v2.590.0: jama hui line — sirf rang / wajah, line ki ginti nahi badalti
  if (!ln) { r.j = { conf: 'r', why: ['Item stock mein nahi mila'], mode: '' }; return; }
  jFix(r, ln);
  const A = aiOf(r);
  const old = Number(ln.oldCost) || 0;
  r.band = jBand(r, ln, A, old); ln.one = !!r.band;               // v2.4.2: carton = piece
  const cands = jCandidates(ln, A, r.band ? -1 : r.cs);
  let best = null, bestS = Infinity;
  for (const cd of cands) {
    const lr = logR(cd.costP, old);
    let s = (lr == null ? 0.5 : lr) + jPrior(cd.mode, fmt);
    if (cd.mode === 'net' || cd.mode === 'plus' || cd.sure) s -= 1;                          // v2.99.0: bill ke apne hisaab (Value ÷ Rate) se pakka
    if (r.force && cd.mode === r.force) s -= 100;           // aap ne khud unit chuna
    if (s < bestS - 1e-9) { bestS = s; best = cd; }
  }
  if (!best) best = cands[0];
  // purana andaza (naqsha / pichhla khareed dono na hon): pack wale item par ctn di ho to CTN
  if (!r.force && !(old > 0) && !(fmt && fmt.q) && best.mode !== 'net' && best.mode !== 'plus') {
    const { c } = aiNum(A);
    best = cands.find(x => x.mode === (packOf(ln) && c ? 'ctn' : 'pcs')) || best;
  }
  ln.ctn = best.ctn; ln.pcs = best.pcs;
  if (Number(ln.kul) > 0 && linePcs(ln) > 0) { ln.costP = r4(ln.kul / linePcs(ln)); recalc(ln); }   // v2.99.68: 🔒 kul raqam aap ne likhi — wahi sach, rate = kul ÷ nayi ginti
  else if (best.costP > 0) { ln.costP = r4(best.costP); recalc(ln); }
  const why = [], { n, rate, total } = aiNum(A);
  let conf = 'g';
  if (r.fixNote) { why.push(r.fixNote); }
  const ratio = old > 0 && ln.costP > 0 ? ln.costP / old : 0;
  if (ratio) {
    const d = Math.abs(ratio - 1);
    if (d > J_WARN) { conf = 'r'; why.push(`Khareed pichhle se ${ratio > 1 ? num(ratio) + ' guna zyada' : num(1 / ratio) + ' guna kam'} — unit / ginti check karein`); }
    else if (d > J_OK) { conf = 'y'; why.push(`Rate ${ratio > 1 ? '+' : '−'}${Math.round(d * 100)}% badla`); }
  } else if ((best.mode === 'net' || best.mode === 'plus') && best.d.sure) { why.push(`Pehli dafa — magar bill ka hisaab pakka${best.d.bpk > 1 ? ` (1 ${esc(ln.cName || 'CTN')} = ${num(best.d.bpk)})` : ''}`); }
  else { conf = 'y'; why.push('Pichhla khareed maloom nahi (pehli dafa)'); }
  if (best.mode === 'net') {                                   // v2.99.0: distributor bill — Value ÷ Rate = pieces, Net ÷ pieces = khareed
    const d = best.d, q0 = `${num(Number(A.ctn) || 0)} ${esc(ln.cName || 'CTN')}${Number(A.pcs) ? ' + ' + num(A.pcs) + ' ' + esc(ln.uName || 'PCS') : ''}`;
    why.push(`🧾 Distributor bill: ${q0} = ${num(d.pieces)} ${esc(ln.uName || 'PCS')} (Value ${num(d.gross)} ÷ Rate ${num(d.rate)}${d.perCtn ? ' fi carton' : ''})${d.free ? ' + ' + num(d.free) + ' free' : ''} · khareed = Net ${num(d.net)} ÷ ${num(d.all)} = ${num(r2(d.costP))}`);
    if (d.pk > 1 && d.bpk > 1 && d.bpk !== d.pk) { if (conf === 'g') conf = 'y'; why.push(`Bill ke hisaab se 1 ${esc(ln.cName || 'CTN')} = ${num(d.bpk)}, POS mein ${num(d.pk)} — pieces bill se lagaye`); }
    if (!(d.pk > 1) && d.bpk > 1) why.push(`Bill: 1 CTN = ${num(d.bpk)} (POS mein carton size khali — app yaad rakhegi)`);
  } else if (best.mode === 'plus') {                             // v2.599.0
    const d = best.d, pk = packOf(ln), P = esc(ln.uName || 'PCS'), K = esc(ln.cName || 'CTN');
    why.push(`✓ Bill par ${num(Number(A.ctn) || 0)}+${num(Number(A.pcs) || 0)} = ${num(d.pieces)} ${P} (raqam ÷ rate)${d.bpk > 1 ? ` · 1 ${K} = ${num(d.bpk)}` : ''}`);
    if (pk > 1 && d.bpk > 1 && d.bpk !== pk) { if (conf === 'g') conf = 'y'; why.push(`Bill ke hisaab se 1 ${K} = ${num(d.bpk)}, POS mein ${num(pk)} — pieces bill se lagaye`); }
  } else if (total > 0 && n > 0 && rate > 0) {                       // hisaab ka pehra (tax / discount ki gunjaish 20%)
    const calc = best.mode === 'both' ? r2(linePcs(ln) * (Number(ln.costP) || 0)) : n * rate;   // v2.604.0 (P5)
    if (Math.abs(calc - total) / total > 0.20) { conf = 'r'; why.push(best.mode === 'both' ? `Hisaab nahi milta: ${num(ln.ctn)} ${esc(ln.cName || 'CTN')} + ${num(ln.pcs)} ${esc(ln.uName || 'PCS')} = ${num(calc)}, bill par ${num(total)}` : `Hisaab nahi milta: ${num(n)} × ${num(rate)} = ${num(calc)}, bill par ${num(total)}`); }
  }
  const man = jMan(A);
  if (man) { why.push(man.t); if (man.k === 'no' && conf === 'g') conf = 'y'; }
  const exact = total > 0 && jNear(lineTotal(ln), total);
  if (exact) why.push(`✓ Hisaab bill se mila: ${num(linePcs(ln))} × ${num(r2(ln.costP))} = ${num(total)}`);
  if (r.band) why.push('Carton = piece (carton band) — ek hi ginti');
  const stockPcs = Math.max(0, Number(stock().items.find(x => String(x.id) === String(ln.id))?.stock) || 0);
  const add = linePcs(ln), pk = packOf(ln), cap = Math.max(stockPcs * 10, pk > 1 ? pk * 40 : 400);
  if (add > cap) {
    if (r.band || (man && man.k !== 'no')) why.push(`Stock ${num(stockPcs)} → ${num(stockPcs + add)} ${esc(ln.uName || 'Pcs')} (bada maal — sirf note)`);   // unit ka shak nahi
    else { conf = 'r'; why.push(`Stock ka pehra: ${num(stockPcs)} se ${num(stockPcs + add)} ${esc(ln.uName || 'Pcs')} ho jayega`); }
  }
  if (r.memFz && conf === 'g') { conf = 'y'; why.push('Naam yaad wale se milta julta — item ek nazar dekh lein'); }   // v2.20
  else if (!r.byAi && !r.mem && conf === 'g') { conf = 'y'; why.push('Item naam ke andaze se mila'); }
  if (r.fixNote && conf === 'g') conf = 'y';                       // app ne khud theek kiya — ek nazar dekh lein
  r.j = { conf, why, mode: best.mode, size: best.size || 0, old, ratio };
}
function jJudgeAll() { const fmt = billFmtOf(supplier); for (const r of aiRows || []) if (!r.skip) jJudge(r, fmt); }
// hari lines se naqsha KHUD pakro (aur yaad rakho) — sawal sirf tab jab pakra na ja sake
function jAutoFmt() {
  if (!aiRows) return;
  if (aiRows.some(r => !r.skip && r.ai?.plus) && !jForceAsk) aiFmtAuto = 'both';   // v2.599.0: "1+0" likha hai — bill khud batata hai, sawal nahi
  const fmt = supplier ? billFmtOf(supplier) : null; if (fmt && fmt.q) return;   // v2.99.0: supplier na chuna ho to bhi pakro (save baad mein)
  const modes = new Set(aiRows.filter(r => !r.skip && (r.j?.conf === 'g' || r.j?.mode === 'net' || r.j?.mode === 'plus')).map(r => r.j.mode === 'plus' ? 'both' : r.j.mode === 'size' || r.j.mode === 'both' ? 'ctn' : r.j.mode));
  if (!modes.size) return;
  const q = modes.has('net') ? 'dist' : modes.has('both') || (modes.has('pcs') && modes.has('ctn')) ? 'both' : [...modes][0];   // v2.99.0: distributor
  if (supplier) try { Promise.resolve(saveBillFmtOf(supplier, { ...(fmt || {}), q, t: Date.now() })).catch(() => {}); } catch {}
  aiFmtAuto = q;
}
let aiFmtAuto = '', jView = 'list', jIx = -1, jForceAsk = false;
const jMark = c => c === 'g' ? '🟢' : c === 'y' ? '🟡' : '🔴';
const jUnit = (ln) => ln ? (packOf(ln) && Number(ln.ctn) ? `${num(ln.ctn)} ${esc(ln.cName)}${Number(ln.pcs) ? ' + ' + num(ln.pcs) : ''}` : `${num(linePcs(ln))} ${esc(ln.uName)}`) : '';
const jModeName = m => ({ pcs: 'PCS', ctn: 'CTN', size: 'سائز', both: 'CTN + PCS', plus: 'CTN + PCS', net: '🧾 Net ÷ pieces', dist: '🧾 Distributor (Net ÷ pieces)' }[m] || m);
function jCounts() {
  const act = (aiRows || []).filter(r => !r.skip);
  return { all: act.length, g: act.filter(r => r.j?.conf === 'g').length, y: act.filter(r => r.j?.conf === 'y').length, r: act.filter(r => r.j?.conf === 'r').length,
    open: act.filter(r => !r.done).length, openNotG: act.filter(r => !r.done && r.j?.conf !== 'g').length };
}
// ---------- v2.19: jaanch — tab-patti + progress · filter chips · farq dhoondne wala madadgar ----------
let jLastIx = -1, jFilter = 'all';
function jTabsHTML(active) {
  if (!aiRows || !aiRows.length) return '';
  const act = aiRows.filter(r => !r.skip), done = act.filter(r => r.done).length, all = act.length, pc = all ? Math.round(done * 100 / all) : 0;
  const ci = active === 'card' ? jIx : jLastIx;
  return `<div class="jz-tabs"><button type="button" class="${active === 'list' ? 'on' : ''}" data-pp-jlist="1">☰ List</button><button type="button" class="${active === 'card' ? 'on' : ''}" data-pp-jtabcard="1">🃏 Card${ci >= 0 && aiRows[ci] ? ' ' + (ci + 1) + '/' + aiRows.length : ''}</button><button type="button" class="${active === 'sum' ? 'on' : ''}" data-pp-jsum="1">📋 Khulasa</button><button type="button" data-pp-newitem="1">➕ Naya item</button></div>`
    + `<div class="jz-prog"><span><i style="width:${pc}%"></i></span><small>${done}/${all} pakki</small></div>`;
}
const jfPass = (r, f = jFilter) => f === 'all' ? true : f === 'skip' ? !!r.skip : f === 'done' ? (!r.skip && !!r.done) : (!r.skip && (r.j?.conf || 'r') === f);
function jFilterHTML() {
  if (!aiRows || aiRows.length < 4) return '';
  const opts = [['all', 'Sab'], ['r', '🔴'], ['y', '🟡'], ['g', '🟢'], ['done', '✓ pakki'], ['skip', '✕ chhori']];
  return `<div class="mchips jz-filter">${opts.map(([f, lab]) => { const n = aiRows.filter(r => jfPass(r, f)).length;
    return (n || f === 'all' || f === jFilter) ? `<button type="button" class="${jFilter === f ? 'on' : ''}" data-pp-jf="${f}">${lab} ${n}</button>` : ''; }).join('')}</div>`;
}
function farqHTML(bill, mine) {
  const f = r2(bill - mine);
  if (Math.abs(f) < 1) return `Bill ${num(bill)} · lines ${num(mine)} · <b class="green">✓ barabar</b>${f ? ` <small>(sirf ${num(Math.abs(f))} ka farq — paise)</small>` : ''}`;
  return `Bill ${num(bill)} · lines ${num(mine)} · <b class="${Math.abs(f) > Math.max(10, bill * 0.02) ? 'red' : ''}">farq ${num(f)}</b>`;
}
function jQtySuspects(field, D) {     // kaun si line (ya do lines) ki ginti bilkul farq jitni hai
  if (!aiRows || !(D > 0)) return [];
  const val = r => field === 'n' ? (Number(aiNum(r.ai).n) || 0) : (Number(r.ai?.[field]) || 0);
  const act = aiRows.map((r, i) => ({ r, i, v: val(r) })).filter(x => !x.r.skip && x.v > 0);
  const tol = Math.max(0.5, D * 0.005);
  let hit = act.filter(x => Math.abs(x.v - D) <= tol).map(x => x.i);
  if (!hit.length) { outer: for (let a = 0; a < act.length; a++) for (let b = a + 1; b < act.length; b++) if (Math.abs(act[a].v + act[b].v - D) <= tol) { hit = [act[a].i, act[b].i]; break outer; } }
  if (!hit.length && field === 'ctn') hit = act.filter(x => Math.abs((Number(x.r.ai?.pcs) || 0) - x.v) < 0.001).map(x => x.i);   // CTN aur PCS dono khano mein wohi ginti
  return hit.slice(0, 4);
}
const susHTML = (list, D, what) => list.length ? `<div class="jz-sus"><small>🔍 Farq ${num(D)}${what ? ' ' + what : ''} — shayad ${list.length > 1 ? 'in lines' : 'is line'} ki wajah se (tap karke dekhein, phir PCS / CTN theek karein):</small><div class="mchips">${list.map(i => `<button type="button" data-pp-jcard="${i}">${esc(aiRows[i].ai.name || 'line ' + (i + 1))}</button>`).join('')}</div></div>` : '';
function jRsSuspects(bill, mine) {    // Rs ka farq kis line ki wajah se
  const D = r2(mine - bill); if (Math.abs(D) < 1 || !aiRows) return '';
  const tol = Math.max(1, Math.abs(D) * 0.01), out = [];
  aiRows.forEach((r, i) => { if (r.skip || !r.key) return; const ln = cart.find(l => l.k === r.key), t = Number(aiNum(r.ai).total) || 0; if (ln && t > 0 && Math.abs(((r.pt ? r2(ptPcs(ln, r.pt) * (Number(ln.costP) || 0)) : lineTotal(ln)) - t) - D) <= tol) out.push(i); });
  return susHTML(out.slice(0, 4), Math.abs(D), 'Rs');
}
function jQueue() { return (aiRows || []).map((r, i) => i).filter(i => !aiRows[i].skip && !aiRows[i].done); }
function jBillTotals() {
  const lines = [...new Set((aiRows || []).filter(r => !r.skip && r.key).map(lineAt).filter(Boolean))];
  return { mine: r2(lines.reduce((n, l) => n + lineTotal(l), 0) + (Number(xtra) || 0) - (Number(disc) || 0)), bill: Number(aiBillInfo?.total) || 0 };   // v2.4.6: + kharcha
}
// v2.4.1: bill ke neeche likhe ginti ke total vs AI ki lines — koi line chhooti / ghalat parhi to pata chale
function jColTotals() {
  const b = aiBillInfo || {}, ct = Number(b.ctnTotal) || 0, pt = Number(b.pcsTotal) || 0;
  if (!ct && !pt) return '';
  const L = b.lines || [], tol = T => Math.max(1, T * 0.005);
  let ok, txt, sus = '';
  if (ct && pt) {
    const sc = r3(L.reduce((n, l) => n + (Number(l.ctn) || 0), 0)), sp = r3(L.reduce((n, l) => n + (Number(l.pcs) || 0), 0));
    ok = Math.abs(sc - ct) <= tol(ct) && Math.abs(sp - pt) <= tol(pt);
    txt = `Bill par ginti: CTN ${num(ct)} · PCS ${num(pt)} — lines mein ${num(sc)} · ${num(sp)}`;
    if (!ok) { const dc = r3(sc - ct), dp = r3(sp - pt);   // v2.19: farq kis line se
      if (Math.abs(dc) > tol(ct)) sus += susHTML(jQtySuspects(dc > 0 ? 'ctn' : 'pcs', Math.abs(dc)), Math.abs(dc), 'CTN');
      if (Math.abs(dp) > tol(pt)) sus += susHTML(jQtySuspects(dp > 0 ? 'pcs' : 'ctn', Math.abs(dp)), Math.abs(dp), 'PCS'); }
  } else {
    const T = ct || pt, sn = r3(L.reduce((n, l) => n + aiNum(l).n, 0));
    ok = Math.abs(sn - T) <= tol(T);
    txt = `Bill par ginti ka total ${num(T)} — lines mein ${num(sn)}`;
    if (!ok && sn > T) sus = susHTML(jQtySuspects('n', r3(sn - T)), r3(sn - T), '');
  }
  return `<p class="${ok ? 'stat-note' : 'red'}">${ok ? '✓' : '⚠️'} ${txt}${ok ? '' : ' — koi line chhooti ya ghalat parhi?'}</p>${sus}`;
}
// ---------- overview (pehli khirki) ----------
function jListRows(items) {
  return `${aiRows.map((r, i) => {
      if (!jfPass(r)) return '';   // v2.19: filter
      const ln = r.key ? cart.find(l => l.k === r.key) : null;
      const it = r.itemId ? items.find(x => String(x.id) === String(r.itemId)) : null;
      return `<button type="button" class="jz-row ${r.skip ? 'skip' : r.j?.conf || 'r'}${r.done ? ' done' : ''}" data-pp-jcard="${i}">
        <span class="jz-n">${i + 1}</span><span class="jz-dot">${r.skip ? '✕' : r.done ? '✓' : jMark(r.j?.conf)}</span>
        <span class="jz-txt"><b>${esc(r.ai.name || '')}${r.memFz && !['ok', 'pehle se'].includes(r.learn) ? ' <em class="jz-mem fz">📌 milta</em>' : (r.mem || r.learn === 'ok' || r.learn === 'pehle se') ? ' <em class="jz-mem">📌 yaad</em>' : ''}</b><small>${it ? esc(it.name) + ' · ' + jUnit(ln) + ' · ' + num(ln?.costP || 0) + '/' + esc(ln?.uName || 'Pcs') : 'item nahi mila'}${r.j?.why?.length ? ' · ' + esc(r.j.why[0]) : ''}</small></span></button>`;
    }).join('') || '<p class="stat-note">Is filter mein koi line nahi</p>'}`;
}
function aiRender() {
  if (!aiRows || agentQuiet) return;   // v2.99.7: agent parh raha ho to jaanch ka dialog nahi (agent ki screen ke upar aa jata)
  if (posMode() || !JZ_PAGE) return posJ();   // v2.286.0 (malik 15 Nov: 'yeh poora page nahi hona chahiye — items par direct likha ho: naam yaad hai / nahi'): phone par bhi Jaanch ka page nahi
  if (jView === 'card' && jIx >= 0) return jCard(jIx);
  if (jView === 'sum') return jSummary();
  const k = jCounts(), fmt = billFmtOf(supplier), { mine, bill } = jBillTotals();
  const { items } = stock();
  const sup = aiBillInfo?.supplier && !supplier && rankOf ? (rankOf(partiesOf(), aiBillInfo.supplier, 1)[0] || null) : null;
  const stat = fmt && Number(fmt.b) ? ` · pichhle ${num(fmt.b)} bill · ${Math.round(Number(fmt.g) || 0)}% hari` : '';
  const fmtLine = aiFmtAuto && !jForceAsk
    ? `<p class="stat-note">📐 Naqsha <b>khud pakra</b>: ginti = <b>${jModeName(aiFmtAuto)}</b>${stat} <button type="button" data-pp-fmt="ask">badlein</button></p>`
    : fmt && fmt.q && !jForceAsk
      ? `<p class="stat-note">📐 Naqsha: ginti = <b>${jModeName(fmt.q)}</b>${stat} <button type="button" data-pp-fmt="ask">badlein</button></p>`
      : `<div class="pp-ask"><b>Is supplier ke bill par ginti kya hoti hai?</b><small>Pichhla khareed maloom na hone ki wajah se app khud nahi pakar saki${aiBillInfo?.qtyLabel ? ' (bill par column: ' + esc(aiBillInfo.qtyLabel) + ')' : ''}. Ek dafa bata dein.</small>
         <div class="mchips"><button type="button" data-pp-fmt="pcs">PCS (pieces)</button><button type="button" data-pp-fmt="ctn">CTN (carton / peti)</button><button type="button" data-pp-fmt="both">Dono (alag khane)</button></div></div>`;
  const askTop = /class="pp-ask"/.test(fmtLine);   // v2.250.0 (malik 13 Nov: 'items ke naam upar, baqi upar wale chips neeche, small, ek line mein — scroll kam'): list pehle, baqi sab .jz-low (neeche chipki patli line)
  dlg('🤖 Bill ki jaanch', `${askTop ? fmtLine : ''}<div class="jz-list jz-first">${jListRows(items)}</div><div class="jz-low">${jTabsHTML('list')}<div class="jz-head">
      <div class="jz-count"><b>${k.all}</b> lines · 🟢 ${k.g} · 🟡 ${k.y} · 🔴 ${k.r}${aiBillInfo?.mode === 'tez' ? ' · ⚡ tez' : aiBillInfo?.mode === 'pakka' ? ' · 🎯 pakka' : ''}</div>
      ${aiBillInfo?.mode === 'tez' && aiLastFiles && canPakka() ? '<button type="button" class="pp-airepro" data-pp-airepro="1">🎯 Ghalat lage? Pakka se dobara parho</button>' : ''}
      ${bill ? `<div class="jz-tot">${farqHTML(bill, mine)}</div>${jRsSuspects(bill, mine)}` : ''}
    </div>
    ${jColTotals()}
    ${askTop ? '' : fmtLine}
    ${sup ? `<p><button type="button" data-pp-sup="${esc(sup.id)}">👤 Supplier lagayein: ${esc(sup.name)}</button> <small>(tasveer par: ${esc(aiBillInfo.supplier)})</small></p>` : aiBillInfo?.supplier && !supplier ? `<p class="jz-supfind"><button type="button" data-pp-supfind="${esc(aiBillInfo.supplier)}">🔍 Supplier dhoondein: <b>${esc(aiBillInfo.supplier)}</b></button><small>khata na mila — tap karein, isi naam se list khulegi</small></p>` : ''}
    <div class="jz-acts">
      ${k.g && aiRows.some(r => !r.skip && !r.done && r.j?.conf === 'g') ? `<button type="button" class="got" data-pp-jgreen="1">✓ ${aiRows.filter(r => !r.skip && !r.done && r.j?.conf === 'g').length} hari pakki karein</button>` : ''}
      ${k.open ? `<button type="button" class="got" data-pp-jstart="1">Jaanch shuru — line ${(jQueue()[0] ?? 0) + 1} se (${k.open}) ›</button>` : `<button type="button" class="got" data-pp-jsum="1">Khulasa ›</button>`}
    </div>
    ${jFilterHTML()}</div>
    <p class="stat-note">⚠️ AI hamesha theek nahi parhta. Hari lines par bhi nazar daal lein; ✓ dabane se naam, unit aur rate app yaad kar leti hai.</p>`);
  const d = $('dialog'); if (d) d.classList.add('full-dialog');
}
// ---------- v2.4.1: ek screen ka card — bill ki patti, do qataarein (CTN·PCS·Khareed / W·R), "1 CTN =", swipe ----------
function jPageIx(r) { return Math.max(0, Math.min(billPics.length - 1, (Number(r?.ai?.page) || 1) - 1)); }
function jY(r) {                       // line ki jagah (0..1000): AI ne di ho to wahi, warna padosi lines se andaza
  const y = Number(r?.ai?.y) || 0; if (y > 0) return y;
  const pg = Number(r?.ai?.page) || 1;
  const same = (aiRows || []).filter(x => (Number(x.ai.page) || 1) === pg);
  const i = same.indexOf(r), n = same.length;
  const known = same.map((x, k) => [k, Number(x.ai.y) || 0]).filter(v => v[1] > 0);
  if (known.length >= 2) {
    const [k1, y1] = known[0], [k2, y2] = known[known.length - 1];
    return Math.max(0, Math.min(1000, y1 + (i - k1) * (y2 - y1) / Math.max(1, k2 - k1)));
  }
  return n > 1 ? 280 + i * 570 / (n - 1) : 450;
}
function jCs(r, ln) {                 // carton size: POS ka pack, warna aap ka likha / yaad kiya / bill ka سائز
  const pk = ln ? packOf(ln) : 0; if (pk) return pk;
  if (Number(r?.cs) === -1 || r?.band) return 0;                        // carton band
  if (Number(r?.cs) > 1) return Number(r.cs);
  const ms = Number(memOf(ln?.id)?.s) || 0; if (ms === 1) return 0; if (ms > 1) return ms;
  return r?.j?.mode === 'size' && Number(r?.ai?.size) > 1 ? Number(r.ai.size) : 0;   // bill ka سائز sirf jab wahi tareeqa laga
}
function jPattiPaint(r, bx) {
  const box = bx || $('jcPatti'); if (!box || !billPics.length) return;
  if (typeof Image === 'undefined') return;
  const src = billPics[jPageIx(r)], img = new Image();
  img.onload = () => {
    const W = box.clientWidth || 340, H = box.clientHeight || 120;
    const ih = W * img.naturalHeight / Math.max(1, img.naturalWidth);
    const yy = jY(r) / 1000 * ih, top = Math.max(0, Math.min(Math.max(0, ih - H), yy - H * 0.45));
    box.style.backgroundImage = `url("${src}")`;
    box.style.backgroundSize = `${W}px ${ih}px`;
    box.style.backgroundPosition = `0 ${-top}px`;
    const m = box.querySelector('.jc-mark'); if (m) m.style.top = Math.max(0, yy - top - 15) + 'px';
  };
  img.src = src;
}
const jF = v => (v || v === 0) && Number(v) ? r2(Number(v)) : '';
function jCard(i) {
  const r = aiRows[i]; if (!r) { jView = 'list'; return aiRender(); }
  if (posMode() || !JZ_PAGE) { if (r.key) selKey = r.key; posJn = r.key ? -1 : i; return posJ(); }
  jView = 'card'; jIx = i; jLastIx = i;   // v2.19: tab-patti ke liye
  const ln = r.key ? cart.find(l => l.k === r.key) : null;
  const { total } = aiNum(r.ai), pk = ln ? packOf(ln) : 0, cs = ln ? jCs(r, ln) : 0, m = pk || cs;
  const it = ln ? stock().items.find(x => String(x.id) === String(ln.id)) : null;
  const size = Number(r.cs) > 1 ? Number(r.cs) : r.band ? 0 : (Number(r.ai.size) || memSize(r.itemId, pk));
  const modes = ln ? jCandidates(ln, aiOf(r), r.band ? -1 : r.cs).map(c => c.mode) : [];
  const diff = ln && r.j?.old ? r2(ln.costP - r.j.old) : 0;
  const o = ln || {}, oW = Number(o.oldW) || 0, oR = pk ? (Number(o.oldR2) || Number(o.oldR) || 0) : (Number(o.oldR) || 0), oC = Number(o.oldCost) || 0;
  const ph = v => `<small class="jc-ph">${v ? 'pehle ' + num(r2(v)) : '&nbsp;'}</small>`;
  const fld = (lab, key, val, pehle, off) => `<label class="jc-f"><span>${lab}</span><input type="number" min="0" step="any" inputmode="decimal" data-pp-${key}="1" value="${val}"${off ? ' disabled placeholder="—"' : ''}>${ph(pehle)}</label>`;
  const patti = billPics.length ? `<div class="jc-patti" id="jcPatti" data-pp-pic="${jPageIx(r)}" data-pp-focus="${Math.round(jY(r))}" role="button" aria-label="Poori tasveer"><span class="jc-mark"></span><span class="jc-patti-z">⤢</span></div>` : '';
  const ctnVal = pk ? (ln.ctn || '') : cs ? jF(linePcs(ln) / cs) : '';
  dlg(`🤖 Jaanch · Line ${i + 1}/${aiRows.length}`, `${jTabsHTML('card')}${patti}
    <div class="jc-card ${r.j?.conf || 'r'}" id="jcCard">
      <div class="jc-top"><b><em class="jc-n" title="Bill ki line">${i + 1}</em>${esc(r.ai.name || '')}${ln ? ' → ' + esc(ln.name) : ''}</b><span id="jcAmt">${ln ? num(lineTotal(ln)) : ''}</span></div>
      ${ln && total ? `<div class="jc-milan" id="jcMilan">${jMilanHTML(ln, total)}</div>` : ''}
      <div id="jcLearn">${jLearnHTML(r)}</div>
      <div class="jc-bill">Bill: ${esc(aiQtyText(r.ai))}${Number(r.ai.free) > 0 ? ' + free ' + num(r.ai.free) : ''}${size ? ' · سائز ' + num(size) : ''} · ریٹ ${num(aiNum(r.ai).rate)}${Number(r.ai.gross) > 0 ? ' · Value ' + num(r.ai.gross) : ''}${total ? (Number(r.ai.net) > 0 ? ' · Net ' : ' · کل ') + num(total) : ''}</div>
      ${r.j?.why?.length ? `<div class="jc-why">${r.j.why.map(w => `<small>${jMark(r.j.conf)} ${esc(w)}</small>`).join('')}</div>` : '<div class="jc-why"><small>🟢 Sab theek lag raha hai</small></div>'}
      ${ln ? `<div class="jc-units"><div class="mchips jc-modes">${modes.map(md => `<button type="button" class="${r.j?.mode === md ? 'on' : ''}" data-pp-jmode="${md}">${jModeName(md)}${md === 'size' ? ' ×' + num(size) : ''}</button>`).join('')}</div>
        ${!pk ? `<label class="jc-cs"><span>1 CTN =</span><input type="number" min="0" step="any" inputmode="decimal" data-pp-jcs="1" value="${r.band ? '1' : (cs || '')}" placeholder="?"></label>`
          : `<label class="jc-cs jc-bs" title="Supplier ki bori / peti POS ke carton (${num(pk)}) se alag ho to"><span>Bill ki 1 bori =</span><input type="number" min="0" step="any" inputmode="decimal" data-pp-jbs="1" value="${Number(r.cs) > 1 ? Number(r.cs) : (r.j?.mode === 'size' && r.j.size > 1 ? Number(r.j.size) : '')}" placeholder="${num(pk)}"><em>${esc(ln.uName || 'PCS')}</em></label>`}</div>
      ${r.j?.mode === 'size' && pk && r.j.size > 1 ? `<div class="jc-bsnote">📦 Bill ki 1 bori = ${num(r.j.size)} ${esc(ln.uName || 'PCS')} (POS carton ${num(pk)}) — ${num(aiNum(aiOf(r)).n)} bori = ${num(linePcs(ln))} ${esc(ln.uName || 'PCS')}${memSize(ln.id, pk) === r.j.size ? ' · 📌 yaad hai' : ' · bill bhejte hi yaad'}</div>` : ''}
      <div class="jc-kulrow"><label class="jc-f jc-kul"><span>💰 Kul raqam <b id="jcKulLock">${ln.kul > 0 ? '🔒' : ''}</b></span><input type="number" min="0" step="any" inputmode="decimal" data-pp-jtot="1" value="${ln.kul > 0 ? jF(ln.kul) : jF(lineTotal(ln))}" placeholder="${total ? num(total) : 'bill ki raqam'}"></label>${total ? `<button type="button" class="jc-kulb" data-pp-jtotb="${total}">🧾 Bill: ${num(total)}<small>lagao</small></button>` : ''}</div>
      <div class="jc-div" id="jcDiv">${jDivHTML(ln)}</div>
      ${(r.fixQ || r.fixR) && r.j?.conf === 'r' ? `<div class="jc-fix">${r.fixQ ? `<button type="button" data-pp-jfixq="1">Bill se ginti lagao: ${num(r.fixQ)}</button>` : ''}${r.fixR ? `<button type="button" data-pp-jfixr="1">Bill se rate lagao: ${num(r2(r.fixR))}</button>` : ''}</div>` : ''}
      <div class="jc-g4">
        ${fld(esc(ln.cName || 'CTN') + (m ? ' (' + num(m) + ')' : ''), 'jctn', ctnVal, 0, !m)}
        ${fld(esc(ln.uName || 'PCS'), 'jpcs', pk ? (ln.pcs || '') : (ln.pcs || ''), 0)}
        ${fld('Kh/' + esc(ln.cName || 'CTN'), 'jkc', m ? jF(ln.costP * m) : '', m ? oC * m : 0, !m)}
        ${fld('Kh/' + esc(ln.uName || 'PCS'), 'jcost', jF(ln.costP), oC)}
      </div>
      <div class="jc-sub">Naye rates · pichhle nafa se${r.j?.old ? ` · khareed pichhli ${num(r.j.old)} <b class="${diff > 0 ? 'red' : 'green'}">${diff > 0 ? '+' : ''}${num(diff)}</b>` : ''}${Number(ln.xs) > 0 ? ` · kharcha +${num(r2(ln.xs))} (POS khareed ${num(r2(effCost(ln)))})` : ''}</div>
      <div class="jc-g4">
        ${fld('W/' + esc(ln.cName || 'CTN'), 'jwc', pk ? jF(ln.wctn) : cs ? jF(ln.wpcs * cs) : jF(ln.wctn), pk ? ctnOf(wcBase(o), pk) : cs ? oW * cs : (ln.one ? oW : 0))}
        ${fld('W/' + esc(ln.uName || 'PCS'), 'jw', jF(ln.wpcs), oW)}
        ${fld('R/' + esc(ln.cName || 'CTN'), 'jrc', pk ? jF(ln.rctn) : cs ? jF(ln.rpcs * cs) : jF(ln.rctn), pk ? ctnOf(Number(o.oldR) || 0, pk) : cs ? oR * cs : (ln.one ? oR : 0))}
        ${fld('R/' + esc(ln.uName || 'PCS'), 'jr', jF(ln.rpcs), oR)}
      </div>${pk ? `<div class="jc-per" id="jcPer">${jPerHTML(ln)}</div>` : ''}
      ${canRetail() ? `<div class="jc-g2 jc-mrp">${fld('🏷 Retail/' + esc(ln.uName || 'PCS'), 'jmrp', mrpOf(ln) ? jF(mrpOf(ln)) : '', Number(ln.oldMrp) || 0)}${pk ? fld('🏷 Retail/' + esc(ln.cName || 'CTN'), 'jmrpc', mrpOf(ln) ? jF(mrpOf(ln) * pk) : '', (Number(ln.oldMrp) || 0) * pk) : ''}</div>
      <small class="jc-mrph" id="jcMrpH">${mrpHint(ln)}</small>` : ''}
      ${rateChipsHTML(ln, cart.indexOf(ln), 'jcRc')}
      <small class="stat-note">Stock abhi ${num(Number(it?.stock) || 0)} ${esc(ln.uName)}${!pk && cs ? ' · POS mein carton size khali — CTN sirf app mein' : ''}</small>` :
      `<div class="jc-why"><small>🔴 Humare stock mein ye item nahi mila</small></div>`}
    </div>
    <div class="jc-acts jc-sticky">
      <div class="jc-okrow"><button type="button" class="jc-prev" data-pp-jprev="1"${jHasPrev() ? '' : ' disabled'} title="Pichhla" aria-label="Pichhla">‹</button>${ln ? '<button type="button" class="got jc-ok" data-pp-jok="1">✓ Theek ›</button>' : ''}</div>
      <button type="button" class="jc-mini" data-pp-pick="${i}" title="Item badlein" aria-label="Item badlein">${ln ? '✏️' : '✏️ Item chunein'}</button>
      <button type="button" class="danger jc-mini" data-pp-jskip="1" title="Chhor" aria-label="Chhor">✕</button>
      <button type="button" class="jc-mini" data-pp-jlist="1" title="List" aria-label="List">☰</button>
    </div>
    <small class="stat-note jc-hint">Ungli daayein khainchein = ✓ agla · baayein = pichhla</small>`);
  const d = $('dialog'); if (d) d.classList.add('full-dialog');
  jPattiPaint(r);
}
function jRepaint() {                 // card ke khane dobara bharo (jo khana likha ja raha ho use chhor kar)
  const r = aiRows && aiRows[jIx]; const l = r && r.key ? cart.find(x => x.k === r.key) : null; if (!l) return;
  const pk = packOf(l), cs = jCs(r, l), m = pk || cs, act = document.activeElement;
  const set = (k, v) => { const e = document.querySelector(`[data-pp-${k}]`); if (e && e !== act && !e.disabled) e.value = v; };
  set('jctn', pk ? (l.ctn || '') : cs ? jF(linePcs(l) / cs) : '');
  set('jpcs', l.pcs || '');
  set('jkc', m ? jF(l.costP * m) : ''); set('jcost', jF(l.costP));
  set('jtot', l.kul > 0 ? jF(l.kul) : jF(lineTotal(l)));
  const kl = $('jcKulLock'); if (kl) kl.textContent = l.kul > 0 ? '🔒' : '';
  const dv = $('jcDiv'); if (dv) dv.innerHTML = jDivHTML(l);
  set('jwc', pk ? jF(l.wctn) : cs ? jF(l.wpcs * cs) : jF(l.wctn)); set('jw', jF(l.wpcs));
  set('jrc', pk ? jF(l.rctn) : cs ? jF(l.rpcs * cs) : jF(l.rctn)); set('jr', jF(l.rpcs));
  const a = $('jcAmt'); if (a) a.textContent = num(lineTotal(l));
  const jp = $('jcPer'); if (jp) jp.innerHTML = jPerHTML(l);   // v2.98.5
  set('jmrp', mrpOf(l) ? jF(mrpOf(l)) : ''); set('jmrpc', mrpOf(l) && pk ? jF(mrpOf(l) * pk) : '');   // v2.99.74
  const mh = $('jcMrpH'); if (mh) mh.innerHTML = mrpHint(l);
  const mm = $('jcMilan'), tt = aiNum(r.ai).total; if (mm && tt) mm.innerHTML = jMilanHTML(l, tt);
  paintChips(cart.indexOf(l));   // v2.19
}
// v2.99.68: kul raqam ki taqseem — ÷ CTN = Kh/CTN, ÷ PCS = Kh/PCS (zarb: ginti × rate = kul)
function jDivHTML(l) {
  const t = l.kul > 0 ? Number(l.kul) : lineTotal(l), q = linePcs(l), pk = packOf(l), r = aiRows && aiRows[jIx], cs = r ? jCs(r, l) : 0, m = pk || cs;
  if (!(t > 0) || !(q > 0)) return '<small>Kul raqam likhein — CTN aur PCS par khud taqseem ho jayegi</small>';
  const c = m ? r3(q / m) : 0, u = esc(l.uName || 'PCS'), cn = esc(l.cName || 'CTN');
  const bz = r && r.j?.mode === 'size' && pk && Number(r.j.size) > 1 ? Number(r.j.size) : 0, bn = bz ? r3(q / bz) : 0;   // bill ki bori
  return `<small>${l.kul > 0 ? '🔒 ' : ''}${num(t)}${bn ? ` ÷ ${num(bn)} bori = <b>${num(r2(t / bn))}</b>` : ''}${c ? ` ÷ ${num(c)} ${cn} = <b>${num(r2(t / c))}</b>` : ''} · ÷ ${num(q)} ${u} = <b>${num(r2(t / q))}</b></small>`;
}
// v2.4.2: zinda milan — aap ki line vs bill ki kul raqam
function jMilanHTML(l, total) {
  const mine = lineTotal(l), d = total > 0 ? Math.abs(mine - total) / total : 1;
  const cls = d <= 0.005 ? 'ok' : d <= 0.20 ? 'near' : 'bad';
  const mark = cls === 'ok' ? '✓' : cls === 'near' ? '≈ (tax / discount?)' : '✗';
  return `<span class="${cls}">Aap ${num(mine)} · bill ${num(total)} ${mark}</span>`;
}
function jHasPrev() { return (aiRows || []).some((r, i) => i < jIx && !r.skip); }   // v2.4.2: "‹ Pichhla" button
function jPrev() {
  const act = (aiRows || []).map((r, i) => i).filter(i => !aiRows[i].skip);
  const before = act.filter(x => x < jIx);
  if (before.length) jCard(before[before.length - 1]);
}
// ---------- v2.4.1: poori tasveer — do ungliyon se zoom, khainchna, do dafa tap, "‹ Wapas Jaanch" ----------
let zS = 1, zX = 0, zY = 0, zFocus = 0;
function zApply() { const im = $('ppZoomImg'); if (im) im.style.transform = `translate(${zX}px, ${zY}px) scale(${zS})`; }
function zClamp() {
  const box = $('ppZoom'), im = $('ppZoomImg'); if (!box || !im) return;
  const W = box.clientWidth, H = box.clientHeight, iw = W * zS, ih = (im.naturalHeight / Math.max(1, im.naturalWidth)) * W * zS;
  zX = Math.min(0, Math.max(W - iw, zX)); zY = ih > H ? Math.min(0, Math.max(H - ih, zY)) : 0;
}
function zAt(ns, cx, cy) { ns = Math.max(1, Math.min(5, ns)); zX = cx - (cx - zX) * ns / zS; zY = cy - (cy - zY) * ns / zS; zS = ns; zClamp(); zApply(); }
function zStep(dir) { const box = $('ppZoom'); if (!box) return; zAt(zS + dir * 0.5, box.clientWidth / 2, box.clientHeight / 2); }
function zWire() {
  const box = $('ppZoom'), im = $('ppZoomImg'); if (!box || !im) return;
  const pts = new Map(); let start = null, lastTap = 0;
  const go = () => {
    zS = 1; zX = 0; zY = 0;
    if (zFocus > 0) {            // patti se aaye: seedha usi line par 2.2x
      const W = box.clientWidth, H = box.clientHeight, ih = (im.naturalHeight / Math.max(1, im.naturalWidth)) * W;
      zAt(2.2, 0, 0); zY = -(zFocus / 1000 * ih * zS - H / 2); zX = 0; zClamp(); zApply();
    } else zApply();
  };
  if (im.complete && im.naturalWidth) go(); else im.onload = go;
  box.addEventListener('pointerdown', e => {
    box.setPointerCapture?.(e.pointerId); pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const now = Date.now();
    if (pts.size === 1 && now - lastTap < 300) { const b = box.getBoundingClientRect(); zAt(zS > 1.2 ? 1 : 2.5, e.clientX - b.left, e.clientY - b.top); lastTap = 0; }
    else lastTap = now;
    start = null;
  });
  box.addEventListener('pointermove', e => {
    if (!pts.has(e.pointerId)) return;
    const prev = pts.get(e.pointerId); pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const b = box.getBoundingClientRect();
    if (pts.size === 1) { zX += e.clientX - prev.x; zY += e.clientY - prev.y; zClamp(); zApply(); return; }
    const [a, c] = [...pts.values()], dist = Math.hypot(a.x - c.x, a.y - c.y), mx = (a.x + c.x) / 2 - b.left, my = (a.y + c.y) / 2 - b.top;
    if (!start) { start = { dist, s: zS }; return; }
    zAt(start.s * dist / Math.max(1, start.dist), mx, my);
  });
  const up = e => { pts.delete(e.pointerId); if (pts.size < 2) start = null; };
  box.addEventListener('pointerup', up); box.addEventListener('pointercancel', up);
}

function jNext(reopened) {
  if (reopened && aiRows) {   // v2.19: ✓ ho chuki line dobara kholi thi — bill ki tarteeb mein agli line (✓ wali bhi), khulasa par nahi
    const nx = aiRows.findIndex((r, i) => i > jIx && !r.skip);
    if (nx >= 0) return jCard(nx);
    jView = 'sum'; jIx = -1; return jSummary();
  }
  const q = jQueue();   // v2.99.2: bill ki tarteeb mein AGLI line (hari bhi) — pehle sirf peeli / laal par koodta tha
  const after = q.find(x => x > jIx);
  const nx = after != null ? after : q[0];
  if (nx == null) { jView = 'sum'; jIx = -1; return jSummary(); }
  jCard(nx);
}
async function jAccept(i, quiet = true) {
  const r = aiRows[i]; if (!r || !r.key) return;
  r.done = true;
  if (r.itemId && learnOf && !['ok', 'pehle se', 'wait'].includes(r.learn)) await learnRow(r);   // ✓ = naam bhi yaad (v2.20: fail wala dobara, 2.5s se zyada nahi rukta)
  if (!quiet) notice('✓ ' + (r.ai.name || ''));
}
// v2.99.1: CART KI TARTEEB = BILL KI TARTEEB (aiRows) — jaanch mein item badla / chuna / chhori line wapas = apni jagah (pehle aakhir mein
//   chali jati thi aur POS bill ulta pulta banta tha). Haath se jore items apne pichhle padosi ke saath (jahan jore the) rehte hain.
function cartBillOrder() {
  if (!aiRows || !aiRows.length || cart.length < 2) return;
  const pos = new Map(); aiRows.forEach((r, i) => { if (r.key && !r.skip && !pos.has(r.key)) pos.set(r.key, i); });
  if (!pos.size) return;
  let last = -1;
  const k = cart.map((l, ci) => { const p = pos.get(l.k); if (p != null) last = p; return { l, ci, p: p != null ? p : last + 0.5 }; });
  k.sort((a, b) => (a.p - b.p) || (a.ci - b.ci));
  cart = k.map(x => x.l);
}
function jSkip(i) {
  const r = aiRows[i]; if (!r) return;
  if (r.pt && lineAt(r)) mgSplit(lineAt(r), r);
  if (r.key) { const ix = cart.findIndex(l => l.k === r.key); if (ix >= 0) { r.saved = cart[ix]; cart.splice(ix, 1); } }
  r.skip = true; r.done = false; keepDraft(); rerender();
}
function jUnskip(i) {
  const r = aiRows[i]; if (!r) return;
  if (r.saved) { cart.push(r.saved); r.key = r.saved.k; r.saved = null; }
  r.skip = false; cartBillOrder(); jJudge(r, billFmtOf(supplier)); keepDraft(); rerender();   // v2.99.1: apni jagah
}
// ek hi item bill par do dafa — mila do (ginti jama, khareed wazni ausat)
function jDupes() {
  const seen = new Map(), out = [];
  (aiRows || []).forEach((r, i) => { if (r.skip || !r.itemId) return; if (seen.has(r.itemId)) { if (aiRows[seen.get(r.itemId)].key !== r.key) out.push([seen.get(r.itemId), i]); } else seen.set(r.itemId, i); });
  return out;
}
function jMerge(a, b) {   // v2.590.0: wohi mgJoin (pehle doosri line "chhori hui" ban jati thi — naam ki yaad gum)
  const la = lineAt(aiRows[a]), lb = lineAt(aiRows[b]); if (!la || !lb || la === lb) return;
  mgJoin(la, lb); delete la.alg; cartBillOrder(); keepDraft(); rerender();
}
// ---------- aakhri khulasa ----------
function jSummary() {
  if (posMode()) return posJ();
  jView = 'sum'; jIx = -1;
  const k = jCounts(), { mine, bill } = jBillTotals();
  const up = [], down = [];
  for (const r of aiRows || []) {
    if (r.skip || !r.key) continue;
    const ln = cart.find(l => l.k === r.key); if (!ln || !(r.j?.old > 0)) continue;
    const d = r2(ln.costP - r.j.old);
    if (Math.abs(d) < 0.005) continue;
    (d > 0 ? up : down).push(`${esc(ln.name)} ${d > 0 ? '+' : ''}${num(d)}/${esc(ln.uName)}`);
  }
  const redLeft = (aiRows || []).filter(r => !r.skip && !r.done && r.j?.conf === 'r').length;
  const dup = jDupes(), skipped = (aiRows || []).map((r, i) => [r, i]).filter(([r]) => r.skip);
  const farq = r2(bill - mine);
  dlg('🤖 Khulasa', `${jTabsHTML('sum')}<div class="jz-head"><div class="jz-count">🟢 ${k.g} · 🟡 ${k.y} · 🔴 ${k.r} · pakki ${aiRows.filter(r => r.done).length}/${k.all}</div></div>
    ${bill ? `<div class="jc-card ${Math.abs(farq) > Math.max(10, bill * 0.02) ? 'y' : 'g'}"><div class="jc-sec"><small>Bill ka total</small><b>${num(bill)}</b><span>Aap ki lines ${num(mine)} · ${Math.abs(farq) < 1 ? '<b class="green">✓ barabar</b>' + (farq ? ' <small>(' + num(Math.abs(farq)) + ' ka farq — paise)</small>' : '') : 'farq <b>' + num(farq) + '</b>'}${Math.abs(farq) > 1 ? (farq > 0 ? ' — shayad tax / T.O. / mazdoori, ya koi line reh gayi' : ' — koi line zyada ya ginti ghalat') : ''}</span></div></div>` : ''}
    ${jColTotals()}
    <div class="jc-card ${xtra > 0 ? 'g' : ''}"><div class="jc-sec"><small>🧾 Bill par kharcha${xtraName ? ' — ' + esc(xtraName) : ' (labour / kiraya)'}</small>
      <label class="jc-xtra">Rs <input type="number" min="0" step="any" inputmode="decimal" data-pp-jxtra="1" value="${xtra || ''}" placeholder="0"></label>
      <label class="jc-xtra">+ % <input type="number" min="0" step="any" inputmode="decimal" data-pp-jpct="1" value="${pct || ''}" placeholder="0"></label>
      <span id="jXtraNote">${xtra > 0 ? `Har item ki khareed mein raqam ke hisaab se (+${num(Math.round(xtraPct() * 100) / 100)}%)` : 'Na ho to khali chhor dein'}</span></div></div>
    ${up.length ? `<div class="jc-card y"><div class="jc-sec"><small>📈 ${up.length} items mehnge</small><span>${up.join(' · ')}</span></div></div>` : ''}
    ${down.length ? `<div class="jc-card g"><div class="jc-sec"><small>📉 ${down.length} items saste</small><span>${down.join(' · ')}</span></div></div>` : ''}
    ${dup.map(([a, b]) => `<div class="jc-card y"><div class="jc-sec"><small>Ek item do dafa</small><span>${esc(aiRows[a].ai.name || '')} + ${esc(aiRows[b].ai.name || '')}</span></div><div class="jc-acts"><button type="button" data-pp-jmerge="${a}|${b}">Mila do</button></div></div>`).join('')}
    ${skipped.length ? `<div class="jc-card"><div class="jc-sec"><small>Chhori hui lines</small>${skipped.map(([r, i]) => `<span>${esc(r.ai.name || '')} <button type="button" data-pp-junskip="${i}">↺ wapas</button></span>`).join('')}</div></div>` : ''}
    ${redLeft ? `<p class="red"><b>${redLeft} laal line abhi pakki nahi</b> — bhejne se pehle dekh lein.</p>` : ''}
    <div class="jc-acts"><button type="button" class="got" data-pp-jsend="1">💾 POS mein bhejo · Rs ${num(payTotal())}</button><button type="button" data-pp-jlist="1">‹ Lines</button><button type="button" data-pp-jclose="1">Screen par dekhein</button></div>`);
  const d = $('dialog'); if (d) d.classList.add('full-dialog');
}
// ---------- sikhna: har bill ke baad naqsha, misalein, hari ka %, carton size ----------
function jLearnSave() {   // v2.286.0: save par — sirf wo lines jo AI ne list se chuni / milti julti thin / larke ne khud chuni, aur ab bhi bill mein hain
  if (!aiRows || !learnOf) return;
  for (const r of aiRows) if (!r.skip && r.key && r.itemId && (r.byAi || r.memFz) && cart.some(l => l.k === r.key) && !['ok', 'pehle se', 'wait'].includes(r.learn)) learnRow(r);
}
function learnFromBill() {
  if (!aiRows || !supplier || !saveBillFmtOf) return;
  const act = aiRows.filter(r => !r.skip && r.key && cart.some(l => l.k === r.key));
  if (!act.length) return;
  const old = billFmtOf(supplier) || {};
  const modes = new Set(act.map(r => r.j?.mode === 'plus' ? 'both' : r.j?.mode === 'size' || r.j?.mode === 'both' ? 'ctn' : r.j?.mode).filter(Boolean));
  const q = modes.has('net') ? 'dist' : modes.has('both') || (modes.has('pcs') && modes.has('ctn')) ? 'both' : [...modes][0] || old.q || '';   // v2.99.0
  const g = Math.round(act.filter(r => r.j?.conf === 'g').length * 100 / act.length);
  const b = (Number(old.b) || 0) + 1, avg = Math.round(((Number(old.g) || 0) * (b - 1) + g) / b);
  const ex0 = act.slice(0, 30).map(r => {
    const ln = cart.find(l => l.k === r.key);
    return `${String(r.ai.name || '').slice(0, 40)} => ${String(ln?.name || '').slice(0, 40)} | ${jModeName(r.j?.mode || '')}${r.j?.size ? ' x' + r.j.size : ''}`;
  });
  const exKey = x => String(x).split(' => ')[0].trim().toLowerCase();   // v2.99.68: purani misalein bhi (naye pehle, ek naam ek dafa) — 30 tak
  const ex = []; for (const x of [...ex0, ...(Array.isArray(old.ex) ? old.ex : [])]) if (x && !ex.some(y => exKey(y) === exKey(x))) ex.push(x);
  ex.splice(30);
  const rr = q === 'pcs' ? 'pcs' : q === 'ctn' ? 'ctn' : '';
  try { Promise.resolve(saveBillFmtOf(supplier, { q, r: rr, n: (Number(old.n) || 0) + 1, t: Date.now(), g: avg, b, ex })).catch(() => {}); } catch {}
}
function sizeMemFromBill() {           // bill ka سائز item ke sath yaad (carton size)
  const m = {};
  for (const r of aiRows || []) {
    const sz = Number(r.cs) > 1 ? Number(r.cs) : (Number(r.cs) === -1 || r.band) ? 1 : Number(r.j?.size) > 1 ? Number(r.j.size) : 0;
    if (r.skip || !r.key || !sz) continue;
    const ln = cart.find(l => l.k === r.key); if (ln && !packOf(ln)) m[String(ln.id)] = sz;
  }
  return m;
}
function boriMemFromBill() {           // v2.99.68: POS carton wale item par bill ki bori ka size (b) — 0 = aap ne khali kiya, yaad se hatao
  const m = {};
  for (const r of aiRows || []) {
    if (r.skip || !r.key) continue;
    const ln = cart.find(l => l.k === r.key), pk = ln ? packOf(ln) : 0; if (!ln || !(pk > 1)) continue;
    if (r.j?.mode === 'size' && Number(r.j.size) > 1 && Math.abs(r.j.size - pk) > 0.01) m[String(ln.id)] = Number(r.j.size);
    else if (r.bsSet === -1) m[String(ln.id)] = 0;
  }
  return m;
}

// v2.4.5: 🤖 Bill ki tasveer se items — pehle raasta chunein: 📷 camera (page ba page) ya 🖼️ gallery
let camPages = [], camUrls = [];
// v2.99.78: ⚡ TEZ (flash, 10-15 s) / 🎯 PAKKA (pro, 25-35 s) — malik: "AI bht time la rha ha". Phone yaad rakhta hai. 'pur.aipakka' band = sirf Tez.
const canPakka = () => { try { return typeof window.ntCan !== 'function' || window.ntCan('pur.aipakka'); } catch { return true; } };
// v2.103.90: malik — "pehla flash wala bht tez tha": hamesha ⚡ Tez se shuru; 🎯 Pakka sirf ISI bill ke liye (phone yaad nahi rakhta)
let aiModeOnce = 'tez'; try { localStorage.removeItem('pp-ai-mode'); } catch {}
const aiModeNow = () => aiModeOnce === 'pakka' && canPakka() ? 'pakka' : 'tez';
const aiModeHTML = () => { const m = aiModeNow(); return `<div class="pp-aimode"><button type="button" class="${m === 'tez' ? 'on' : ''}" data-pp-aimode="tez">⚡ Tez<small>10–15 sec</small></button>${canPakka() ? `<button type="button" class="${m === 'pakka' ? 'on' : ''}" data-pp-aimode="pakka">🎯 Pakka<small>25–50 sec · sirf is bill</small></button>` : ''}</div>`; };
let aiLastFiles = null;
// v2.247.0: 📲 WhatsApp se aayi bill ki tasveer (malik 13 Nov: 'business number par picture + "ai" likhein to seedhi purchase ki AI wali screen par chali jaye — larka baad mein app khol kar wahan se kaam kare')
//   PC wa-parchi -> purAi/<id> {at, nm, dn} + purAiImg/<id> {img Bytes}; yahan list -> chuno -> WAHI aiRead (AI app mein, pehle jaisa).
const wai = (() => {
  let L = [], stop = null, pick = new Set(), busy = false;
  const day = () => L.filter(x => Date.now() - Number(x.at) < 86400000);
  const fresh = () => day().filter(x => !x.dn);
  const tm = t => { try { return new Date(Number(t)).toLocaleString('en-GB', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }); } catch { return ''; } };
  function watch() { if (stop || !cloud?.listenPurAi) return; try { stop = cloud.listenPurAi(list => { const was = fresh().length; L = list || []; if (fresh().length !== was && document.querySelector('[data-pp-root]')) rerender(); if (document.querySelector('[data-wai-root]')) paint(); }); } catch {} }
  function body() {
    const F = day();
    if (!F.length) return inChoose ? '<div data-wai-root="1"></div>' : '<div data-wai-root="1"><p class="stat-note">Koi nayi tasveer nahi. Business WhatsApp par bill ki photo bhejein aur saath <b>ai</b> likhein — ya pehle bheji photo par reply mein <b>ai</b>.</p></div>';
    return `<div data-wai-root="1"><p class="stat-note">📲 WhatsApp se aayi (aaj ki) — ek bill ki tasveeron par tick (4 tak), phir ${posMode() ? '📄 Kholo' : '🤖 Parho'}. ✓ = pehle kholi, dobara bhi khul sakti hai.</p><div class="pp-wai">${F.map(x => `<button type="button" class="pp-wair${pick.has(x.id) ? ' is-in' : ''}" data-pp-waisel="${esc(x.id)}">${x.th ? `<img class="pp-waith" alt="" src="data:image/jpeg;base64,${esc(x.th)}">` : ''}<b>${pick.has(x.id) ? '☑' : '☐'} ${esc(x.nm || 'WhatsApp')}</b><small>${x.dn ? '✓ parhi · ' : ''}${esc(tm(x.at))}</small></button>`).join('')}</div>
      <button type="button" class="got" data-pp-waigo="1"${pick.size && !busy ? '' : ' disabled'}>${busy ? '⏳ Tasveer la raha…' : (posMode() ? '📄 Kholo (' : '🤖 Parho (') + pick.size + ')'}</button></div>`;
  }
  let inChoose = false;
  function paint() { const r = document.querySelector('[data-wai-root]'); if (r) r.outerHTML = body(); }
  return {
    watch, left: () => fresh().length,
    chips() { watch(); inChoose = true; pick = new Set(); return body(); },
    open() { watch(); inChoose = false; pick = new Set(fresh().length === 1 ? [fresh()[0].id] : []); dlg('📲 WhatsApp se aayi bill ki tasveer', body()); },
    sel(id) { if (pick.has(id)) pick.delete(id); else if (pick.size < 4) pick.add(id); else notice('Ek bill mein 4 tasveer tak'); paint(); },
    async go() {
      if (busy || !pick.size) return; if (aiBusy) { notice('AI abhi bill parh raha hai…'); return; } if (!aiBillOf && !posMode()) { notice('Is login par AI nahi chalta'); return; }
      busy = true; paint(); const ids = [...pick], files = [];
      try {
        for (const id of ids) { const u8 = await cloud.purAiImg(id); if (u8 && u8.length) files.push(new File([u8], 'wa-' + id + '.jpg', { type: 'image/jpeg' })); }
        if (!files.length) throw Error('Tasveer nahi mili (3 din se purani?)');
        cloud.purAiDone?.(ids, nameOf() || '').catch(() => {}); pick = new Set(); busy = false;
        aiRead(files);
      } catch (x) { busy = false; paint(); notice('❌ ' + String(x?.message || x)); }
    },
  };
})();
function waiChip() { const n = wai.left(); wai.watch(); return n ? `<button type="button" class="sh-wide pp-waic" data-pp-wai="1" data-mn="pp.wai" data-mn-keep="1" data-mn-i="📲" data-mn-t="WhatsApp se aayi" data-mn-s="bill ki tasveer — AI se items" data-mn-n="${n}" data-mn-g="🧾 Purchase — kaam">📲 WhatsApp se aayi (${n})</button>` : ''; }
function aiItems() {
  if (aiBusy) { notice('AI abhi bill parh raha hai…'); return; }
  const pos = posMode();
  if (!aiBillOf && !pos) { notice('Is login par AI nahi chalta'); return; }
  camClear();
  dlg(pos ? '📄 Bill ki tasveer' : '🤖 Bill ki tasveer se items', `${pos ? '' : aiModeHTML()}<div class="pp-aichoose">
      <button type="button" class="got" data-pp-aicam="1">📷 Camera se photo lo</button>
      <button type="button" data-pp-aigal="1">🖼️ Gallery se chunein</button>
      <button type="button" data-pp-newitem="1">➕ Naya item</button>
    </div>${wai.chips()}<p class="stat-note">${pos ? 'Tasveer chunein — poora bill screen par upar lag jayega, items neeche table mein khud likhein (AI nahi).' : 'Lamba bill ho to camera se ek ek page lein (4 tak) — sab ek saath parhe jayenge.'}</p>`);
}
function aiPick(cam) {                    // cam: seedha peeche wala camera (capture) — warna gallery (kai tasveerein)
  const inp = document.createElement('input');
  inp.type = 'file'; inp.accept = 'image/*'; inp.style.display = 'none';
  if (cam) inp.setAttribute('capture', 'environment'); else inp.multiple = true;
  document.body.appendChild(inp);
  inp.onchange = async () => {
    const files = [...(inp.files || [])].slice(0, 4); inp.remove();
    if (!files.length) return;
    if (cam) { camPages.push(files[0]); camPages = camPages.slice(0, 4); camShow(); camCheck(); return; }
    const bad = (await Promise.all(files.map(f => blurScore(f)))).filter(r => r.blur).length;   // v2.103.43: gallery wali bhi
    if (bad && !confirm(`⚠️ ${bad} tasveer dhundli lag rahi hai — AI ghalat parh sakta hai. Phir bhi parhein?`)) return;
    await aiRead(files);
  };
  inp.click();
}
let camQ = [];   // v2.103.43: har page ka blur natija
async function camCheck() { const i = camPages.length - 1, f = camPages[i]; if (!f) return; const r = await blurScore(f); if (camPages[i] !== f) return; camQ[i] = r; const el = document.getElementById('ppCamq' + i); if (el) { el.textContent = blurText(r); el.className = 'pp-camq ' + (r.blur ? 'bad' : 'ok'); } const go = document.querySelector('[data-pp-camgo]'); if (go && r.blur) go.textContent = `✓ Phir bhi parho (${camPages.length} page)`; const nt = document.getElementById('ppCamnote'); if (nt && r.blur) nt.innerHTML = '<b>⚠️ Aakhri photo dhundli hai</b> — 🔁 Dobara lo: bill par tap kar ke focus karein, phone seedha, roshni achhi.'; }
function camClear() { for (const u of camUrls) { try { URL.revokeObjectURL(u); } catch {} } camUrls = []; camPages = []; }
function camShow() {                      // li hui photos ki jhalak + agla page / dobara / parho
  for (const u of camUrls) { try { URL.revokeObjectURL(u); } catch {} }
  camUrls = camPages.map(f => { try { return URL.createObjectURL(f); } catch { return ''; } }); camQ = camQ.slice(0, camPages.length);
  const n = camPages.length;
  dlg(`📷 Bill ke page (${n})`, `<div class="pp-camthumbs">${camUrls.map((u, i) => `<div class="pp-camthumb${camQ[i]?.blur ? ' blur' : ''}">${u ? `<img src="${u}" alt="page ${i + 1}">` : ''}<small>Page ${i + 1}</small><span class="pp-camq ${camQ[i] ? (camQ[i].blur ? 'bad' : 'ok') : ''}" id="ppCamq${i}">${camQ[i] ? blurText(camQ[i]) : '⏳ dekh raha…'}</span></div>`).join('')}</div>
    ${aiModeHTML()}<p class="stat-note" id="ppCamnote">${camQ.some(r => r?.blur) ? '<b>⚠️ Dhundli photo hai</b> — 🔁 Dobara lo: bill par tap kar ke focus karein, phone seedha, roshni achhi.' : 'Photo saaf aur seedhi ho — sab likha nazar aaye. Dhundli ho to "Dobara lo".'}</p>
    <div class="pp-camacts">
      <button type="button" class="got" data-pp-camgo="1">${camQ.some(r => r?.blur) ? '✓ Phir bhi parho' : '✓ Bas, parho'} (${n} page)</button>
      ${n < 4 ? '<button type="button" data-pp-camnext="1">📷 Agla page</button>' : ''}
      <button type="button" data-pp-camredo="1">🔁 Aakhri dobara lo</button>
      <button type="button" class="danger" data-pp-camx="1">✕ Chhor dein</button>
    </div>`);
}
const slipSay = () => notice('⚠️ Ginti aur rate EK LINE KHISKE lagte hain — save na karein. Bill ki seedhi, saaf photo se dobara parhein.');
let aiFB = null;   // aiLastFiles kis bill ki hain
async function slipRedo() {   // ⚠️ laal sawal ka 'Dobara parho': AI wali lines hata kar wohi tasveer 🎯 pakke model se
  if (aiBusy || !aiBillOf || !billPics.length) { notice(aiBusy ? 'AI abhi bill parh raha hai…' : 'Bill ki tasveer nahi — dobara lagayein'); return; }
  const files = aiLastFiles && aiFB && aiFB === aiBillInfo ? [...aiLastFiles] : [];   // asal (bari) tasveer ho to wohi
  if (!files.length) for (const u of billPics.slice(0, 4)) { const b = await (await fetch(u)).blob(); files.push(new File([b], 'bill-' + (files.length + 1) + '.jpg', { type: b.type || 'image/jpeg' })); }
  const mine = new Set((aiRows || []).map(r => r.key).filter(Boolean)); cart = cart.filter(l => !mine.has(l.k)); kgReset();
  await aiRead(files, { ai: true, mode: 'pakka' });
}
async function picAi() {   // v2.287.0 (malik: 'jo picture bill ki lagi hai wo bhi AI mein use ho sake' · 'sab par'): lagi hui tasveer(en) -> wohi aiRead (phone + PC)
  if (aiBusy) { notice('AI abhi bill parh raha hai…'); return; }
  if (!aiBillOf || !billPics.length) { notice('Pehle bill ki tasveer lagayein'); return; }
  if (cart.length && !confirm('Bill mein pehle se items hain — AI ke items un ke saath jur jayenge. Chalayein?')) return;
  try {
    const files = [];
    for (const u of billPics.slice(0, 4)) { const b = await (await fetch(u)).blob(); files.push(new File([b], 'bill-' + (files.length + 1) + '.jpg', { type: b.type || 'image/jpeg' })); }
    await aiRead(files, { ai: true });
  } catch (er) { notice('Tasveer nahi parhi gayi: ' + ((er && er.message) || er)); }
}
function aiHit(items, memIx, l) {      // bill ki line -> humari item (yaad · AI ka id · naam ki search)
  const q = aiNameOf(l), memR = memFind(memIx, l), mem = memR ? memR.it : null;   // v2.20: milta-julta bhi
  const byAi = !mem && l.itemId ? items.find(x => String(x.id) === String(l.itemId)) : null;   // v2.0.0: AI ko humare items ki list di jati hai
  return { mem, memFz: memR?.how === 'fuzzy', byAi, hit: mem || byAi || (q ? (smartSearch(items, q, 1)[0] || null) : null) };
}
/* v2.599.0: ⚠️ KHISKI LINES — AI kabhi naam ek line ka aur ginti / rate / raqam PADOSI line ke utha leta hai. Har line ka hisaab aur bill ka kul phir bhi
   sahi rehta hai, is liye pakar sirf pichhle rate se: 2 ya zyada LAGATAR items jin ka rate apne pichhle se nahi, padosi (neeche ya upar) wali line se milta ho. */
export function khiski(L) {             // L = [{old, pk, rate, pg}] bill ki tarteeb mein; wapas: 0 theek · +1 / -1
  const door = (x, y) => !y || y.pg !== x.pg || !(y.rate > 0) ? 9 : Math.min(Math.abs(Math.log(y.rate / x.old)), x.pk > 1 ? Math.abs(Math.log(y.rate / x.pk / x.old)) : 9);
  for (const d of [1, -1]) { let run = 0; for (let i = 0; i < L.length; i++) { const x = L[i]; if (!(x.old > 0) || !L[i + d] || L[i + d].pg !== x.pg) continue; const n = door(x, L[i + d]); if (door(x, x) >= 0.08 && n < 0.08) { run += n < 0.03 ? 1.5 : 1; if (run >= 2) return d; } else run = 0; } }
  return 0;
}
function billKhiska(bill) {
  try {
    const { items } = stock(), ix = memIndex(items);
    return khiski(billOrder([...((bill && bill.lines) || [])]).map(l => { const h = aiHit(items, ix, l).hit; return { old: h ? Number(baseOf(h).oldCost) || 0 : 0, pk: h ? Number(h.pack) || 0 : 0, rate: Number(l.rate) || 0, pg: Number(l.page) || 1 }; }));
  } catch (e) { console.warn('khiski lines', e); return 0; }
}
async function picSeedhi(rot, src) {   // v2.599.0: AI ne jis tarah tasveer seedhi ki, app ki tasveer (kaghaz ke tukde, 📄 bill) bhi usi tarah
  if (!Array.isArray(rot) || !rot.some(kuch)) return;
  const seq = ++picSeq, L = src ? (await Promise.all([...src].slice(0, 6).map(shrinkPic))) : [...billPics];
  const out = await Promise.all(L.map((u, i) => u && kuch(rot[i]) ? ghumaUrl(u, rot[i], PIC_MAX).catch(() => u) : u));
  if (seq !== picSeq || !out.length || out.some(u => !u)) return;
  oldBlobs.push(...billPics.filter(u => String(u).startsWith('blob:'))); billPics = out; picPut(winKey('draft'), { pics: out, at: Date.now() }); rerender();
}
function aiPut(bill) {   // v2.589.0: AI ka parha bill -> cart ki lines (aiRead + 🤖 pehle se parha hua dono yahin se) — wapas: kitni lines ka item nahi mila
  const lines = (bill && bill.lines) || [];
  if (!lines.length) throw Error('Tasveer se koi item nahi parha gaya. Saaf photo (seedhi, poori bill) lagayein.');
  const { items } = stock();
  aiBillInfo = bill; aiRows = [];
  const bx = (bill.xtra || []).reduce((n, x) => n + (Number(x.amount) || 0), 0);   // v2.4.6: labour / kiraya
  if (bx > 0 && !(xtra > 0)) { xtra = bx; xtraName = (bill.xtra || []).map(x => x.name).filter(Boolean).join(' + ').slice(0, 40); }
  lines.splice(0, lines.length, ...billOrder(lines));   // v2.99.2: bill ki line tarteeb (S.No / AI ki tarteeb + door ja giri line wapas) — v2.99.1 sirf page se
  const memIx = memIndex(items);   // v2.19: aap ke yaad karwaye naam — pehli tarjeeh
  for (const l of lines) {
    const { mem, memFz, byAi, hit } = aiHit(items, memIx, l);
    if (!hit) { aiRows.push({ ai: l, key: null, itemId: '', learn: '' }); continue; }
    const ln = addItem(hit, false).line;
    ln.billName = String(l.name || '').slice(0, 60);          // v2.10: bill wala naam line ke saath
    aiRows.push({ ai: l, key: ln.k, itemId: String(hit.id), learn: mem && !memFz ? 'pehle se' : '', byAi: !!byAi, mem: !!mem, memFz });
  }
  jJudgeAll(); jAutoFmt();
  if (aiFmtAuto) jJudgeAll();          // naya naqsha mila — us ki tarjeeh ke sath dobara
  mgOpen = ''; mgAll();                // v2.590.0: same item + same rate = ek line
  bill.slip = billKhiska(bill);        // v2.599.0: ⚠️ laal sawal (kaghaz) / paigham
  return aiRows.filter(r => !r.key).length;
}
async function aiRead(files, opt = {}) {   // v2.99.7: opt.agent = 🤖 agent se (dialog nahi, status opt.onStatus, galti throw)
  setBillPics(files);   // v2.2.0: wohi tasveerein screen par bhi
  if (posMode() && !opt.agent && !opt.ai) { aiRows = null; aiBillInfo = null; billPin = true; billHide = false; billIx = 0; billZoom = 1; camClear(); const d0 = $('dialog'); try { if (d0 && d0.open) d0.close(); } catch {} keepDraft(); rerender(); notice('📄 Bill ki tasveer upar lag gayi — items neeche table mein likhein'); return; }
  aiLastFiles = files; const mode = opt.mode || aiModeNow();   // v2.99.78
  aiBusy = true; aiRows = null; aiBillInfo = null; aiFmtAuto = ''; jView = 'list'; jIx = -1; jForceAsk = false;
  if (!opt.agent) dlg('🤖 Bill ki tasveer se items', '<p id="ppAiMsg" role="status">Tayyari…</p><div id="ppAiOut"></div>');
  const say = x => { const m = $('ppAiMsg'); if (m) m.textContent = x; try { opt.onStatus?.(x); } catch {} };
  try {
    let bill = await aiBillOf({ files, onStatus: say, partyId: supplier, mode });
    if (mode !== 'pakka' && billKhiska(bill)) {   // v2.599.0: rate ek line khiske lagte hain — EK dafa 🎯 pakke model se
      say('⚠️ Rate ek line khiske lag rahe hain — dobara parh raha hoon…');
      try { const b2 = await aiBillOf({ files, onStatus: say, partyId: supplier, mode: 'pakka' }); if (b2?.lines?.length && !billKhiska(b2)) bill = b2; } catch (e) { console.warn('dobara parhna', e); }
    }
    const no0 = aiPut(bill); aiFB = aiBillInfo; void picSeedhi(bill.rot, files);
    if (preX && fromEntry && preX.id === fromEntry.id) preX = { id: preX.id, st: 'put', n: aiRows.length, no: no0 };
    keepDraft(); rerender(); aiRender();
    // v2.286.0: naam foran yaad NAHI (page nahi raha — larka ghalat item hata de to ghalat naam chipka na rahe); bill save par jLearnSave
    if (!opt.agent && aiBillInfo?.slip) slipSay();
    else if (!opt.agent) { const no = aiRows.filter(r => !r.key).length; notice(`🤖 ${aiRows.length - no} lines bill mein lag gayin${mgN() ? ' · 🔗 same items jama (' + cart.length + ' items)' : ''}${no ? ' · ❓ ' + no + ' ka item chunein (laal line)' : ''} — har item ke neeche likha hai naam yaad hai ya nahi`); }
  } catch (err) {
    say('❌ ' + ((err && err.message) || 'Nakam'));
    if (opt.agent) throw err;
  } finally { aiBusy = false; aiModeOnce = 'tez'; if (preX && preX.st === 'ok' && !cart.length) preGo(); }
}
// v2.99.2: BILL KI LINE TARTEEB (Jaanch ke cards + POS bill isi se) —
//   (1) bill par S.No / # ka khana ho aur number 1,2,3 jaisa silsila banayein (dohraaye nahi) to unhi se; har tasveer ke number aapas mein na
//       takrayein to poore bill par (2 tasveerein ulti lagi hon tab bhi sahi). Bina number wali line apni pichhli line ke foran baad.
//   (2) warna har tasveer (page) mein AI ki parhne ki tarteeb — magar jo line apni 'y' jagah se 3+ lines door ja giri ho (AI ne beech ki line
//       aage / peeche likh di) sirf WOHI apni jagah par. Paas wali lines ka chhota aage peeche (y andaza ghani table mein) nahi chherta (v2.99.1 wajah).
export function billOrder(lines) {
  const L = (lines || []).map((l, i) => ({ l, i, pg: Number(l.page) || 1, sn: Math.round(Number(l.sn) || 0), y: Number(l.y) || 0 }));
  const pages = new Map(); for (const x of L) { if (!pages.has(x.pg)) pages.set(x.pg, []); pages.get(x.pg).push(x); }
  const snOk = L.length >= 2 && [...pages.values()].every(P => {
    const S = P.filter(x => x.sn > 0).map(x => x.sn); if (!S.length || S.length < P.length * 0.6) return false;
    const u = [...new Set(S)].sort((a, b) => a - b); let st = 0;
    for (let k = 1; k < u.length; k++) if (u[k] - u[k - 1] === 1) st++;
    return u.length >= S.length * 0.9 && (u.length < 2 || st >= (u.length - 1) * 0.7);   // dohraaye ya silsila nahi = ginti ko S.No samjha
  });
  if (snOk) {
    const R = [...pages.entries()].map(([pg, P]) => { const s = P.filter(x => x.sn > 0).map(x => x.sn); return { pg, lo: Math.min(...s), hi: Math.max(...s) }; }).sort((a, b) => a.lo - b.lo);
    const whole = R.every((r, k) => k === 0 || r.lo > R[k - 1].hi);
    for (const [pg, P] of pages) { let last = R.find(r => r.pg === pg).lo - 0.5, b = 0; for (const x of P) { if (x.sn > 0) { last = x.sn; b = 0; x.k = x.sn; } else { b += 0.001; x.k = last + b; } } }
    return L.sort((a, c) => (whole ? 0 : a.pg - c.pg) || (a.k - c.k) || (a.i - c.i)).map(x => x.l);
  }
  const out = [];
  for (const pg of [...pages.keys()].sort((a, b) => a - b)) out.push(...yFix(pages.get(pg)).map(x => x.l));
  return out;
}
function yFix(P) {
  const n = P.length; if (n < 4) return P;
  const ys = P.map(x => x.y);
  if (ys.filter(y => y > 0).length < n * 0.8 || new Set(ys).size < n * 0.7) return P;   // y theek nahi diya — AI ki tarteeb hi
  const lim = Math.max(3, Math.round(n / 6));
  const yr = new Map([...P].sort((a, b) => (a.y - b.y) || (a.i - b.i)).map((x, k) => [x, k]));
  const rho = 1 - 6 * P.reduce((s, x, k) => s + (k - yr.get(x)) ** 2, 0) / (n * (n * n - 1));
  if (rho < 0.5) return P;   // y aur AI ki tarteeb bilkul alag — y andaza bekaar, AI ki tarteeb hi (bhool se poora bill ulta na ho)
  let seq = P.slice(); const stuck = new Set();
  for (let t = 0; t < n * 2; t++) {
    let worst = null, wd = 0, wk = -1;
    seq.forEach((x, k) => { const d = Math.abs(k - yr.get(x)); if (d > wd && !stuck.has(x)) { wd = d; worst = x; wk = k; } });
    if (!worst || wd < lim) break;
    const rest = seq.filter(x => x !== worst), want = yr.get(worst);
    let a = rest.findIndex(x => x.y > worst.y); if (a < 0) a = rest.length;              // pehli bari y se pehle
    let b = 0; rest.forEach((x, k) => { if (x.y < worst.y) b = k + 1; });                 // aakhri chhoti y ke baad
    const at = Math.abs(a - want) <= Math.abs(b - want) ? a : b;
    if (at === wk) { stuck.add(worst); continue; }
    rest.splice(at, 0, worst); seq = rest;
  }
  return seq;
}
// v2.4.1: bill poori screen par — do ungliyon se zoom, khainchna, do dafa tap; Jaanch se aaye to "‹ Wapas Jaanch"
function billView() {
  if (!billPics.length) return;
  const back = !vTmp && aiRows && (jView === 'card' || jView === 'list' || jView === 'sum');   // v2.19: vTmp = purane bill ki tasveer
  dlg('📄 Bill' + (billPics.length > 1 ? ` (${billIx + 1}/${billPics.length})` : ''),
    `<div class="pp-zoom" id="ppZoom"><img id="ppZoomImg" src="${billPics[billIx]}" alt="bill" draggable="false"></div>
     <div class="pp-billacts">${back ? '<button type="button" class="got" data-pp-vback="1">‹ Wapas Jaanch</button>' : ''}<button type="button" data-pp-vzoom="-1" aria-label="Chhota">−</button><button type="button" data-pp-vzoom="1" aria-label="Bara">+</button>${billPics.length > 1 ? '<button type="button" data-pp-vnext="1">Agli tasveer ›</button>' : ''}${vTmp ? '' : '<button type="button" data-pp-pin="1">📌</button>'}</div>
     <small class="stat-note">Do ungliyon se zoom · ek ungli se khainchein · do dafa tap = zoom</small>`);
  const d = $('dialog'); if (d) d.classList.add('full-dialog');
  zWire();
}
// v2.20: naam yaad karna — ek jagah. Offline / dheema net ho to 2.5 second baad aage (save peeche chalta rahe), nateeja card par
function learnRow(r) {
  if (!r || !r.itemId || !learnOf) return Promise.resolve('');
  if (r.learn === 'ok' || r.learn === 'pehle se') return Promise.resolve(r.learn);
  r.learn = 'wait';
  const p = Promise.resolve().then(() => learnOf(r.itemId, aiNameOf(r.ai) || r.ai.name, r.ai.name)).catch(e => (e && e.message) || 'Save nahi hua');
  p.then(res => {
    r.learn = res === 'ok' ? 'ok' : res === 'pehle se' ? 'pehle se' : (res || 'Save nahi hua');
    if (r.learn !== 'ok' && r.learn !== 'pehle se') notice('⚠️ Naam yaad nahi hua: ' + r.learn);
    try { keepDraft(); } catch {}
    const b = $('jcLearn'); if (b && aiRows && aiRows[jIx] === r) b.innerHTML = jLearnHTML(r);
  });
  return Promise.race([p, new Promise(res => setTimeout(() => res('wait'), 2500))]);
}
function jLearnHTML(r) {
  if (!r || !r.itemId) return '';
  const ok = r.learn === 'ok' || r.learn === 'pehle se';
  if (r.memFz && !ok) return '<div class="jc-memo fz">📌 Yaad wale naam se milta julta — item ek nazar dekh lein. ✓ dabate hi ye naya likhawat bhi yaad</div>';
  if (ok) return `<div class="jc-memo ok">📌 Naam yaad hai ✓ — agli dafa "${esc(r.ai?.name || '')}" par yahi item khud lagega</div>`;
  if (r.learn === 'wait') return '<div class="jc-memo">⏳ Naam save ho raha hai — internet aate hi pakka</div>';
  if (r.learn) return `<div class="jc-memo bad">⚠️ Naam save nahi hua — ${esc(r.learn)}</div>`;
  return '<div class="jc-memo off">Naam abhi yaad nahi — ✓ dabayein ya ✏️ Item se chunein, to yaad ho jayega</div>';
}
async function aiLearn(i, btn, quiet) {   // v2.20: learnRow se — offline mein atakta nahi, fail ho to saaf batata hai
  const r = aiRows && aiRows[i]; if (!r || !r.itemId || !learnOf) return;
  if (btn) btn.disabled = true;
  const res = await learnRow(r);
  if (!quiet) { if (res === 'ok') notice('✓ "' + (aiNameOf(r.ai) || '') + '" yaad kar liya'); else if (res === 'wait') notice('⏳ Naam internet aate hi yaad ho jayega'); }
  aiRender();
}
function aiPickForm(i) {
  const r = aiRows && aiRows[i]; if (!r) return;
  dlg('✏️ Item chunein — ' + (r.ai.name || ''),
    `<label>Item dhoondein<input id="ppPickQ" type="search" autocomplete="off" value="${esc(aiNameOf(r.ai))}"></label>
     <div class="pp-sup-list" id="ppPickList"></div>
     <p class="stat-note">Jo item chunenge, bill ka naam "<b>${esc(r.ai.name || '')}</b>" usi ke "Doosre naam" mein yaad ho jayega.</p>
     <p><button type="button" data-pp-ainew="${i}">➕ Naya item banao</button> <button type="button" data-pp-aiback="1">‹ Wapas list par</button></p>`);
  const paint = () => {
    const q = String($('ppPickQ')?.value || '').trim();
    const l = q ? smartSearch(stock().items, q, 20) : stock().items.slice(0, 20);
    $('ppPickList').innerHTML = l.map(x => `<button type="button" data-pp-picked="${i}|${esc(String(x.id))}">${esc(x.name)}${x.code ? ' <small>' + esc(x.code) + '</small>' : ''}</button>`).join('') || '<small>Koi item nahi mila</small>';
  };
  const q = $('ppPickQ'); if (q) q.oninput = paint;
  paint();
}
function aiNewItem(i) {   // v2.604.0 (P7): bill ka naam + khareed pehle se bhara
  const r = aiRows && aiRows[i]; if (!r) return;
  const A = aiOf(r), pk = Number(A.size) > 1 ? Number(A.size) : 0, c = !pk && Number(A.ctn) > 0 ? 0 : Number(A.rate) || 0;   // bill par carton hain magar size nahi likha = rate khud likhein (carton ka rate piece mein na chala jaye)
  try { stockNewItemOpen({ name: String(aiNameOf(r.ai) || r.ai.name || '').slice(0, 150), pack: pk, ...(pk ? { costC: r2(c), costP: r2(c / pk) } : { costP: r2(c) }) }); } catch (x) { notice(String(x?.message || x)); }
}
async function aiPicked(i, id) {
  const r = aiRows && aiRows[i]; if (!r) return;
  const it = stock().items.find(x => String(x.id) === String(id)); if (!it) return;
  if (r.pt && lineAt(r)) mgSplit(lineAt(r), r);   // v2.590.0: jama hui line mein se sirf yeh row bahar
  if (r.key) { const ix = cart.findIndex(l => l.k === r.key); if (ix >= 0) cart.splice(ix, 1); }
  // v2.1.0: pehle jo item laga tha (AI ka ya yaad kiya hua) us se yeh naam hata do — warna ghalat naam wahin chipka rehta
  if (r.itemId && String(r.itemId) !== String(it.id) && unlearnOf && (r.byAi || r.learn === 'ok' || r.learn === 'pehle se')) {
    try { await unlearnOf(r.itemId, aiNameOf(r.ai) || r.ai.name, r.ai.name); } catch {}
  }
  const ln = addItem(it, false).line; ln.billName = String(r.ai.name || '').slice(0, 60);
  r.key = ln.k; r.itemId = String(it.id); r.learn = ''; r.byAi = true; r.mem = false; r.memFz = false; r.force = ''; r.skip = false;   // aap ne khud chuna = pakka naam
  cartBillOrder();   // v2.99.1: nayi line bill wali jagah par (aakhir mein nahi)
  jJudge(r, billFmtOf(supplier));
  if (mgAll(ln.k)) notice(`🔗 ${it.name} — same item, ek line mein jama`);
  if (jView !== 'sum') { jView = 'card'; jIx = i; }
  keepDraft(); rerender(); aiRender();
  await aiLearn(i, null);
}

// isi supplier ka app se bana aakhri bill — items/tadad/khareed wapas (rates naye hisaab se)
async function copyLast(btn) {
  if (!cloud?.appPurchasesOf || !supplier) return;
  if (cart.length && !confirm('Maujooda items ke saath pichhle bill ke items bhi jor dein?')) return;
  btn.disabled = true;
  try {
    const list = (await cloud.appPurchasesOf(supplier)).filter(p => p.status !== 'failed').sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
    const last = list[0];
    if (!last) { notice('Is supplier ka app se koi pichhla bill nahi (pehla bill yahin se banayein)'); return; }
    const { items } = stock(); let n = 0;
    for (const x of last.lines || []) {
      const it = items.find(r => String(r.id) === String(x.id)); if (!it) continue;
      const r = addItem(it, false), l = r.line, pk = packOf(l), q = Number(x.qty) || 0;
      l.ctn = pk ? Math.floor(q / pk + 1e-9) : 0; l.pcs = pk ? r3(q - l.ctn * pk) : q;
      if (Number(x.costP) > 0) { l.costP = r4(x.costP); recalc(l); }
      l.godam = Number(x.godam) || l.godam; n++;
    }
    keepDraft(); rerender(); notice(`${n} items pichhle bill (${last.date}) se aa gaye — ginti/rate check karein`);
  } catch (err) { notice('Pichhla bill nahi mila: ' + (err?.message || err)); }
  finally { btn.disabled = false; }
}

// ---------- v2.104.0: 💾 SAVE PAR — 🚚 apni gaari ya 📦 supplier ki supply; supply ho to larke ki (photo wali) entry chuno → PC bill bante hi jor deta hai
//   (purchase-post v4.4: gaari = blueAccess/gaariBills 'b:pos-<id>' · larka = us entry par posBill). CAP 'pur.via' (Settings → Mulazim). AI nahi.
const viaOn = () => { try { return typeof window.ntCan !== 'function' || window.ntCan('pur.via'); } catch { return true; } };
let viaBusy = false;
function viaRows(L, sel) {
  return L.map(c => `<label class="via-e${sel === c.id ? ' is-in' : ''}"><input type="radio" name="viaE" value="${esc(c.id)}"${sel === c.id ? ' checked' : ''}><span class="via-ph">${c.ph || '🧾'}</span><span class="via-tx"><b>Rs ${num(c.amount)} · ${c.kind === 'cash' ? '💵 Cash' : '🧾 Credit'}</b><small>${esc(c.date)}${c.note ? ' · ' + esc(String(c.note).slice(0, 40)) : ''}</small>${c.party ? `<small class="via-oth">⚠️ doosra khata: ${esc(c.party)}</small>` : ''}<i class="${c.near ? 'ok' : 'bad'}">${c.near ? '✓ raqam barabar' : 'farq Rs ' + num(Math.abs(c.diff))}</i></span></label>`).join('')
    + `<label class="via-e${!sel ? ' is-in' : ''}"><input type="radio" name="viaE" value=""${!sel ? ' checked' : ''}><span class="via-ph">❔</span><span class="via-tx"><b>Abhi larke ki entry nahi bani</b><small>baad mein "🔗 Milao" se jorein</small></span></label>`;
}
function askVia(p, lines, total) {
  if (viaBusy) return Promise.resolve(null); viaBusy = true;
  let R = { cands: [], gaari: false }; try { R = (larkaOf && larkaOf(p.id, total)) || R; } catch (er) { console.warn('larka', er); }
  let L = (R.cands || []).map(c => ({ ...c, diff: r2((Number(c.amount) || 0) - total) }));
  let mode = R.gaari && !L.length ? 'gaari' : 'supply', sel = (L.find(c => c.near && !c.party) || {}).id || '';
  const paint = () => { const b = $('dialogBody'); if (!b?.querySelector('.via-root')) return;
    b.querySelectorAll('[data-via]').forEach(x => x.classList.toggle('is-in', x.dataset.via === mode));
    const box = $('viaList'); if (box) { box.hidden = mode !== 'supply'; box.innerHTML = `<p class="via-h">Larke ki entry chunein — ${esc(p.name)} (7 din)</p><small class="via-sub">Jo chunein wohi is POS bill se jur jayegi</small>${viaRows(L, sel)}`; }
    const go = b.querySelector('[data-via-go]'); if (go) go.textContent = mode === 'gaari' ? '✓ Bill bhejo (🚚 gaari)' : sel ? '✓ Bill bhejo + jor do' : '✓ Bill bhejo'; };
  return new Promise(res => {
    let done = false; const fin = v => { if (done) return; done = true; viaBusy = false; const d = $('dialog'); d?.removeEventListener('close', onClose); document.removeEventListener('click', onClick, true); document.removeEventListener('change', onChange, true); if (d?.open) d.close(); res(v); };
    const onClose = () => fin(null);
    const onClick = e => { const t = e.target; if (!t.closest?.('#dialogBody .via-root')) return;
      const m = t.closest('[data-via]'); if (m) { mode = m.dataset.via; paint(); return; }
      if (t.closest('[data-via-x]')) { fin(null); return; }
      if (t.closest('[data-via-go]')) { fin(mode === 'gaari' ? { via: 'gaari' } : { via: 'supply', ...(sel ? { larka: sel } : {}) }); } };
    const onChange = e => { const t = e.target; if (t?.name === 'viaE' && t.closest('#dialogBody .via-root')) { sel = t.value; paint(); } };
    dlg('💾 Bill bhejne se pehle — maal kaise aaya?', `<div class="via-root"><div class="via-sum"><b>${esc(p.name)}</b><span>${lines.length} items · <b>Rs ${num(total)}</b>${invoiceNo ? ' · bill # ' + esc(invoiceNo) : ''}</span></div>
      <div class="via-2"><button type="button" data-via="gaari">🚚 Apni gaari<small>gaari laayi — larke ki entry nahi</small></button><button type="button" data-via="supply">📦 Supplier ki supply<small>supplier ne bheja — larke ki entry jorein</small></button></div>
      <div id="viaList" class="via-list"></div><div class="via-acts"><button type="button" class="via-back" data-via-x="1">← Wapas</button><button type="button" class="got" data-via-go="1">✓ Bill bhejo</button></div></div>`);
    const d = $('dialog'); d?.addEventListener('close', onClose); document.addEventListener('click', onClick, true); document.addEventListener('change', onChange, true); paint();
    Promise.resolve(R.ready).then(F => { if (!done && Array.isArray(F)) { L = F.map(c => ({ ...c, diff: r2((Number(c.amount) || 0) - total) })); paint(); } }).catch(() => {});
  });
}
const ppWipe = () => { ppFresh(); cart = []; note = ''; invoiceNo = ''; edit = null; editNav = null; navCur = 0; day = ''; xtra = 0; disc = 0; kir = 0; xOpen = ''; xtraName = ''; pct = 0; supplier = ''; godam = 0; supQuery = ''; supOpen = false; gallaMode = 'none'; gallaOwn = 0; setBillPics([]); billPin = false; aiRows = null; aiBillInfo = null; jView = 'list'; jIx = -1; };   // v2.602.0: '✕ Naya' + '＋ Naya purchase' ek jaisa
async function save(opt = {}) {
  const auto = !!opt.auto, no = why => ({ ok: false, why: [why] });   // v2.99.7: 🤖 agent — har confirm / alert ki jagah "nahi bheja + wajah"
  { let ok = true; try { ok = typeof window.ntCan !== 'function' || window.ntCan('pur.post'); } catch {} if (!ok) { notice('POS mein bill bhejne ki ijazat nahi — malik se kahein'); return auto ? no('ijazat nahi') : undefined; } }   // v2.99.24
  if (saving) return auto ? no('pehla bill abhi ja raha hai') : undefined;
  if (edit?.gone && !auto) { const t = `Bill ${edit.billNo || ''} POS mein ${edit.gone === 3 ? 'cancel' : 'post'} ho chuka hai, badlaav nahi lag sakta`; notice(t); return opt.bq ? no(t) : undefined; }   // v2.610.0: khula hua tha, beech mein POS mein post ho gaya
  if (!canUse()) { notice('Is login par POS purchase ki ijazat nahi'); return auto ? no('POS purchase ki ijazat nahi') : undefined; }
  const p = partyOf(supplier);
  if (!p) { if (auto) return no('supplier nahi chuna'); notice('Pehle supplier chunein'); supOpen = true; rerender(); return; }
  if (!Number(godam) && cart.some(l => !Number(l.godam))) {   // v2.99.74: godam khud chunna hai (agent = Godam 1)
    if (auto) godam = BILL_BRANCH;
    else if (posMode()) { notice('⚠️ Har item ka godam (Branch) chunein — laal khana'); const g = [...document.querySelectorAll('select[data-pp-lg]')].find(x => !Number(x.value)); if (g) { g.scrollIntoView({ block: 'nearest' }); g.focus(); } return; }
    else { notice('⚠️ Har item ka 🏬 godam chunein — laal khana'); slimOpen(cart.findIndex(l => !Number(l.godam)), true); const g = [...document.querySelectorAll('select[data-pp-lg]')].find(x => !Number(x.value)); if (g) { g.scrollIntoView({ block: 'center' }); g.focus(); } return; }   // v2.310.0: upar ka godam khana hata — item ke andar
  }
  cartBillOrder();   // v2.99.1: POS bill bilkul bill ki tarteeb mein
  const lines = [], zero = [], noCost = [];
  xtraApply();
  for (const l of cart) {
    const qty = linePcs(l);
    if (!(qty > 0)) { zero.push(l.name); continue; }
    if (!(Number(l.costP) > 0)) noCost.push(l.name);
    lines.push({ id: String(l.id), code: String(l.code || ''), name: String(l.name || '').slice(0, 120), pack: Number(l.pack) || 0,
      cName: String(l.cName || 'Ctn'), uName: String(l.uName || 'Pcs'), godam: Number(l.godam) || Number(godam) || BILL_BRANCH,
      qty: r3(qty), costP: effCost(l), wctn: r2(l.wctn), wpcs: r2(l.wpcs), rctn: r2(l.rctn), rpcs: r2(l.rpcs), ...(sblOf(l) && subsOf(l).length ? { sbl: 1 } : {}) });   // v2.98.4: sbl = farzi barcode rate saath
  }
  if (!lines.length) { if (auto) return no('kisi item ki ginti nahi'); notice('Kisi item ki ginti likhein'); return; }
  if (auto && noCost.length) return no('khareed rate khali: ' + noCost.slice(0, 3).join(', '));
  if (auto && zero.length) return no('ginti khali: ' + zero.slice(0, 3).join(', '));
  if (noCost.length) { alert('In items ka khareed rate khali hai:\n\n' + noCost.join('\n')); return; }
  if (zero.length && !confirm('Jin items ki ginti khali hai woh bill mein nahi jayenge:\n' + zero.join('\n') + '\n\nTheek hai?')) return;
  const low = cart.filter(l => linePcs(l) > 0 && ((Number(l.wpcs) > 0 && Number(l.wpcs) < effCost(l)) || (Number(l.rpcs) > 0 && Number(l.rpcs) < effCost(l)))).map(l => l.name);
  if (auto && low.length) return no('naya sale rate khareed se kam: ' + low.slice(0, 3).join(', '));
  if (low.length && !(opt.kg && !kgLeft()) && !opt.bq && !confirm('Dhyan: in items ka naya sale rate KHAREED SE KAM hai:\n\n' + low.join('\n') + '\n\nPhir bhi bhejein?')) return;
  const total = r2(lines.reduce((n, l) => n + l.qty * l.costP, 0));
  const kirA = Math.min(kirOf(), Math.max(0, r2(total - 1)));   // v2.508.0: 🚚 kiraya — POS bill par utna discount (party ke khate mein nahi)
  const pay = r2(total - kirA), kirTxt = kirA > 0 ? `\n🚚 Kiraya Rs ${num(kirA)} rate mein (party ke khate mein nahi) · POS items Rs ${num(total)}` : '';
  const date = todayStr();   // v1.97.0: tareekh ka khana nahi — naya bill hamesha AAJ ka
  const date2 = edit ? edit.date : date;   // edit: bill ki apni purani tareekh
  if (!edit && !(fromEntry && fromEntry.partyId === String(p.id))) {   // v1.98.0: isi supplier ki photo wali purchase pehle se to nahi? (v2.128.0: 📎 entry se aaye = wahi entry hai, poochna nahi)
    const dup = (cashDupesOf(p.id, pay) || []).slice(0, 5);
    if (auto && dup.length) return no('isi supplier ki photo wali purchase pehle se maujood (' + dup.map(x => x.date + ' Rs ' + num(x.rs)).join(', ') + ')');
    if (dup.length && !(viaOn() && !auto) && !confirm('Dhyan: isi supplier ki photo wali purchase pehle se maujood hai:\n\n' +
      dup.map(x => `${x.date} · Rs ${num(x.rs)}${x.note ? ' · ' + x.note : ''}`).join('\n') +
      '\n\nAgar yeh WAHI kharid hai to POS bill aate hi woh khud jur jayegi (do dafa nahi ginti) — warna "Milao" se jorein.\n\nBill bhejein?')) return;
  }
  if (!edit && gallaRs() > 0) {   // v2.571.0: cash purchase ab bill se pehle hi khate mein payment gini jati hai — galle se dobara paisa na jaye
    const cd = (cashDupesOf(p.id, pay) || []).slice(0, 3);
    if (cd.length && (auto || !confirm('⚠️ Is supplier ko cash pehle se diya likha hai (khate mein payment gin chuki):\n\n' + cd.map(x => `${x.date} · Rs ${num(x.rs)}`).join('\n') + `\n\nPhir bhi galle se Rs ${num(gallaRs())} aur dein?`))) return;
  }
  let via = null;   // v2.104.0: 🚚 gaari / 📦 supply + larke ki entry — malik: "bill save karte waqt hi chunein, supply ho to larke ki entry saath jor do"
  const FE = !edit && fromEntry && fromEntry.partyId === String(p.id) ? fromEntry : null;   // v2.128.0: 📎 entry ke card se aaye = poochna nahi, wahi entry jurti hai
  if (FE) {
    const fRs = FE.amount / 100, mis = Math.abs(fRs - pay) > 1;
    if (auto && mis) return no('larke ki entry Rs ' + num(fRs) + ' aur bill Rs ' + num(pay) + ' mein farq');
    if (!auto && !confirm(`POS PURCHASE BILL\n${p.name}\n${lines.length} items · Rs ${num(pay)}${kirTxt}\n\n📎 Larke ki entry Rs ${num(fRs)} (${FE.date}) is bill se jur jayegi${mis ? '\n⚠️ RAQAM MEIN FARQ: entry Rs ' + num(fRs) + ' · bill Rs ' + num(pay) : ''}${FE.via === 'gaari' ? '\n🚚 Apni gaari' : '\n📦 Supplier ki supply'}\n\nBhejein?`)) return;
    via = { via: FE.via === 'gaari' ? 'gaari' : 'supply', larka: FE.id };
  }
  else if (!auto && !edit && viaOn()) { via = await askVia(p, lines, pay); if (!via) return; }
  else if (!auto && !opt.direct && !confirm(`${edit ? 'POS BILL ' + edit.billNo + ' — UPDATE' : 'POS PURCHASE BILL'}\n${p.name}\n${lines.length} items · Rs ${num(pay)}${kirTxt}${invoiceNo ? '\nSupplier bill # ' + invoiceNo : ''}${edit ? editDiff(pay) : ''}\n\n${edit ? 'POS mein yahi bill badlein (purani lines hat kar yeh lagengi) aur naye rates lagayein?' : opt.kgPost ? 'POS mein bill banayein, naye rates lagayein aur POST karein?' : 'POS mein bill banayein aur naye rates lagayein?'}`)) return;
  const id = 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  const doc = { id, date: date2, at: new Date().toISOString(), branch: BILL_BRANCH, godam: Number(godam) || BILL_BRANCH,
    partyId: String(p.id), partyName: String(p.name || '').slice(0, 120), invoiceNo: invoiceNo.trim(), note: note.trim(),
    lines, total, role: isOwner() ? 'owner' : 'staff', by: uidOf(), status: 'new', createdAt: Date.now(),
    ...(via?.via ? { via: via.via } : {}), ...(via?.larka ? { larka: String(via.larka).slice(0, 80) } : {}), ...(kirA > 0 || (edit && Number(edit.kirIn) > 0) ? { kir: kirA } : {}),
    ...(edit ? { editOf: { purchaseId: Number(edit.purchaseId), billNo: String(edit.billNo || ''), stamp: String(edit.stamp || ''), partyId: String(edit.partyId || ''), posPartyId: Number(edit.posPartyId) || 0 } } : {}) };
  const held = !!opt.bq && !!edit, late = [];   // v2.606.0: bill check ka 'Theek hai' = PC ko 5 s BAAD (bill-quick.js bhejta hai); 'Rok do' = kuch nahi gaya, bill wapas
  saving = true; rerender();
  let sentOk = auto ? no('bheja nahi ja saka') : undefined;
  try {
    const w = held ? Promise.resolve() : cloud.saveAppPurchase(doc);
    if (via) Promise.resolve(w).then(() => { if (window.ntViaOld && Date.now() - window.ntViaOld < 60000) notice(isOwner() ? '⚠️ Bill chala gaya — magar 🚚 / larke ki entry nahi juri: Firestore rules 2.67 publish karein' : '⚠️ Bill chala gaya — larke ki entry baad mein "🔗 Milao" se jorein'); }).catch(() => {});   // v2.104.0
    const picsNow = billPics.filter(isData);   // v2.19: tasveer bill ke sath — cloud (3 tak) + phone (jaanch bhi)
    const upPics = () => Promise.resolve(cloud.putBillPhotos(id, picsNow.slice(0, 3))).catch(er => { console.warn('bill ki tasveer cloud par nahi gayi', er); notice('⚠️ Bill chala gaya magar tasveer cloud par nahi gayi (phone mein mehfooz hai)'); });
    if (picsNow.length && cloud.putBillPhotos) { if (held) late.push(upPics); else upPics(); }
    // v2.20: bill ke sath jo lines gayin un sab ke bill wale naam yaad (✓ dabaya ho ya nahi) — peeche chalta hai, bill nahi rukta
    const learnLater = (aiRows || []).filter(r => !r.skip && r.itemId && r.key && cart.some(l => l.k === r.key) && !['ok', 'pehle se'].includes(r.learn));
    if (learnLater.length && learnOf) (async () => { for (const r of learnLater) { try { await Promise.race([learnOf(r.itemId, aiNameOf(r.ai) || r.ai.name, r.ai.name), new Promise(res => setTimeout(res, 4000))]); } catch {} } })();
    const gRs = !edit ? gallaRs() : 0;   // v2.21: galla wale ko "itne paise do" — bill cloud par pohanchne ke BAAD hi
    if (gRs > 0 && cloud.addGallaCall) {
      const gdoc = { id: 'p' + String(id).replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 60), kind: 'payment', amount: Math.round(gRs * 100), partyId: String(p.id), partyName: String(p.name || '').slice(0, 120),
        note: (invoiceNo ? 'Bill # ' + invoiceNo : 'POS purchase').slice(0, 300), billId: String(id), by: uidOf(), byName: String(nameOf() || (isOwner() ? 'Malik' : 'Mulazim')).slice(0, 60), at: Date.now(), date: todayStr(), status: 'new',
        ...((() => { try { return typeof window.ntGallaNeedCheck !== 'function' || window.ntGallaNeedCheck(); } catch { return true; } })() ? { needCheck: true } : {}) };   // v2.99.90: 💰 naqad supplier — pehle check + Urdu parchi
      Promise.resolve(w).then(() => cloud.addGallaCall(gdoc)).then(() => notice('💵 Galla wale ko awaaz chali gayi — Rs ' + num(gRs))).catch(er => notice('⚠️ Galla ko awaaz nahi gayi: ' + (er?.message || er)));
    }
    gallaMode = 'none'; gallaOwn = 0; if (FE) fromEntry = null;
    picKeepBill(id, { pics: picsNow, jd: aiRows ? { rows: aiRows.map(r => ({ ...r })), info: aiBillInfo, fmt: aiFmtAuto } : null, partyId: String(p.id), total, at: Date.now() }).catch(() => {});
    if (!held) await Promise.race([w, new Promise(r => setTimeout(r, 4000))]);
    try { jLearnSave(); } catch {}   // v2.286.0: bill mein reh gaye AI / milte julte naam ab yaad
    try { learnFromBill(); } catch {}   // v2.4.0: naqsha + misalein + hari ka % seekho
    try {   // v2.1.0: is bill ke rates yaad — agli dafa wohi nafa khud lagega
      const mem = {};
      const sz = sizeMemFromBill(), bz = boriMemFromBill();   // v2.4.0: bill ka سائز (carton size) bhi · v2.99.68: bori (b)
      for (const l of lines) if (l.id) { const m0 = memOf(l.id) || {}; mem[String(l.id)] = { c: r4(l.costP), w: r2(l.wpcs), r: r2(l.rpcs), t: Date.now(), ...(sz[String(l.id)] || m0.s ? { s: sz[String(l.id)] || m0.s } : {}), ...(String(l.id) in bz ? { b: bz[String(l.id)] } : Number(m0.b) > 1 ? { b: Number(m0.b) } : {}) };
        // v2.96.3: 🏷 retail yaad — badli ho to purani history mein (pehle X -> ab Y)
        const cl = cart.find(x => String(x.id) === String(l.id)), nv = cl ? mrpOf(cl) : 0, ov = Number(m0.m) || 0;
        { const ipk = Number((stock().items.find(x => String(x.id) === String(l.id)) || {}).pack) || 0;   // v2.98.6: CTN rate bhi yaad (fi piece, POS jaisa) — agli dafa CTN = PCS × pack nahi
          if (ipk > 1) { if (Number(l.wctn) > 0) mem[String(l.id)].wc = r2(l.wctn / ipk); if (Number(l.rctn) > 0) mem[String(l.id)].rc = r2(l.rctn / ipk); } }
        if (cl && subsOf(cl).length) mem[String(l.id)].sl = sblOf(cl) ? 1 : 0;   // v2.98.4: barcode rate saath ✓ / ✕ yaad
        if (nv > 0) { const H = Array.isArray(m0.mh) ? m0.mh.slice(-4) : []; const ch = ov > 0 && Math.abs(nv - ov) > 0.004; if (ch) H.push({ v: ov, t: Number(m0.mt) || Number(m0.t) || Date.now() });
          Object.assign(mem[String(l.id)], { m: r2(nv), mt: ch || !ov ? Date.now() : (Number(m0.mt) || Date.now()), ...(H.length ? { mh: H } : {}) }); }
        else if (ov > 0) Object.assign(mem[String(l.id)], { m: ov, ...(m0.mt ? { mt: m0.mt } : {}), ...(Array.isArray(m0.mh) && m0.mh.length ? { mh: m0.mh } : {}) }); }
      if (held) late.push(() => Promise.resolve(saveRatesOf(mem)).catch(() => {})); else Promise.resolve(saveRatesOf(mem)).catch(() => {});
    } catch {}
    const keep = { cart, invoiceNo, note, edit, day, pics: billPics, supplier, godam, xtra, xtraName, disc, kir, pct, rows: aiRows, info: aiBillInfo, snap: editSnap, dels };
    ppFresh();
    if (opt.kg) kgF = opt.kg;   // v2.593.0: bhejne ke baad bhi wahi kaghaz (mohar ke intezar mein)
    if (!keep.edit) { editNav = null; navCur = 0; }   // v2.96.2: naya bill bheja — agla/pichhla patti sirf edit list ke liye
    cart = []; note = ''; invoiceNo = ''; edit = null; day = ''; xtra = 0; disc = 0; kir = 0; xOpen = ''; xtraName = ''; pct = 0; setBillPics([]); billPin = false;
    supplier = ''; godam = 0; supQuery = ''; supOpen = false; openKey = ''; gallaMode = 'none'; gallaOwn = 0; keepDraft();   // v2.99.74: agla bill bilkul saaf — supplier / godam khud chunein   // v2.19: tasveer bill ke sath chali gayi
    aiRows = null; aiBillInfo = null; jView = 'list'; jIx = -1;   // v2.4.0: bheja hua bill — purani jaanch band
    if (!opt.kg && !held) notice(keep.edit ? 'Update PC ko bhej diya — PC POS mein wohi bill badal dega (Aaj ke app purchase mein status)' : 'Purchase bill bhej diya — PC POS mein bana dega (Aaj ke app purchase mein status)');
    sentOk = { ok: true, id, total, pay, n: lines.length, party: p.name, ...(held ? {
      send: () => { const r = cloud.saveAppPurchase(doc); for (const f of late.splice(0)) f(); return r; },
      back: () => { putBack(keep); editSnap = keep.snap; editNav = null; navCur = billN(keep.edit.billNo); openKey = ''; supOpen = false; dels = keep.dels; delN = dels.length; keepDraft(); bqOpened(); rerender(); delBar(); } } : {}) };
    if (!auto && !opt.direct && !opt.kg) { try { setTimeout(() => window.ntPpSaved?.(keep.edit ? 'edit' : 'new'), 80); } catch {} }   // v2.130.0: list se ✏️ aaye the to wapas list
    w.catch(err => {
      if (opt.kg && kgF === opt.kg) kgF = null;
      const bk = !cart.length;
      if (bk) { putBack(keep); keepDraft(); rerender(); }
      alert('Purchase bill PC tak NAHI gaya: ' + (err?.message || err) + (bk ? '\nBill wapas screen par hai — dobara bhejein.' : '\n' + (keep.edit ? 'Bill ' + keep.edit.billNo + ' ki tabdeeli nahi lagi — dobara khol kar lagayein.' : 'Bill dobara banana hoga.')));
    });
  } catch (err) { notice('Nahi gaya: ' + (err?.message || err)); sentOk = no(String(err?.message || err)); }
  finally { saving = false; rerender(); }
  return sentOk;
}

// ---------- v2.99.7: 🤖 AGENT — bill ki tasveer -> parhna + zarb-taqseem jaanch (wohi aiRead / jJudge) -> sab hara aur total barabar
//   ho to bina pooche POS (save auto: koi bhi confirm / shak = NAHI bhejta, wajah wapas). Warna agent "🧾 Jaanch kholo" deta hai.
let agentQuiet = false;
function jColOk() {
  const b = aiBillInfo || {}, ct = Number(b.ctnTotal) || 0, pt = Number(b.pcsTotal) || 0, L = b.lines || [], tol = T => Math.max(1, T * 0.005);
  if (!ct && !pt) return true;
  if (ct && pt) { const sc = r3(L.reduce((n, l) => n + (Number(l.ctn) || 0), 0)), sp = r3(L.reduce((n, l) => n + (Number(l.pcs) || 0), 0)); return Math.abs(sc - ct) <= tol(ct) && Math.abs(sp - pt) <= tol(pt); }
  const T = ct || pt, sn = r3(L.reduce((n, l) => n + aiNum(l).n, 0)); return Math.abs(sn - T) <= tol(T);
}
export function ppAgentSummary() {
  if (!aiRows) return null;
  const k = jCounts(), { mine, bill } = jBillTotals(), act = aiRows.filter(r => !r.skip);
  const noItem = act.filter(r => !r.key).length, farq = r2((Number(bill) || 0) - mine), tol = Math.max(1, (Number(bill) || 0) * 0.001), why = [];
  if (!supplier || !partyOf(supplier)) why.push('supplier nahi chuna');
  if (noItem) why.push(noItem + ' line ka item app mein nahi mila');
  if (k.y || k.r) why.push((k.y ? k.y + ' peeli ' : '') + (k.r ? k.r + ' laal ' : '') + 'line (zarb-taqseem / rate pakka nahi)');
  if (!(Number(bill) > 0)) why.push('bill ka total nahi parha gaya');
  else if (Math.abs(farq) > tol) why.push('bill total aur lines ke jama mein farq Rs ' + num(farq));
  if (!jColOk()) why.push('bill par likhi ginti ka total lines se nahi mila');
  return { lines: k.all, g: k.g, y: k.y, r: k.r, noItem, bill: Number(bill) || 0, mine, farq, supplierText: aiBillInfo?.supplier || '', supplierId: supplier || '',
    supplierName: partyOf(supplier)?.name || '', date: aiBillInfo?.date || '', ready: !why.length, why,
    rows: act.slice(0, 40).map(r => ({ name: String(r.ai?.name || ''), item: r.key ? (cart.find(l => l.k === r.key)?.name || '') : '', conf: r.key ? (r.j?.conf || 'r') : 'r', total: Number(aiNum(r.ai).total) || 0 })) };
}
export async function ppAgentBill(files, { onStatus } = {}) {
  if (!canUse()) throw Error('Is login par POS purchase ki ijazat nahi');
  if (aiBusy) throw Error('Purchase screen par pehle se ek bill parha ja raha hai');
  if (edit) throw Error('Purchase screen par POS ka purana bill EDIT khula hai — pehle usay band ya save karein');
  if (cart.length) throw Error('Purchase screen par pehle se ' + cart.length + ' items ka bill khula hai — pehle usay bhejein ya 🗑 saaf karein');
  agentQuiet = true;
  try { await aiRead(files, { agent: true, onStatus }); } finally { agentQuiet = false; }
  return ppAgentSummary();
}
export function ppAgentSupplier(id) {
  if (!partyOf(id)) return ppAgentSummary();
  supplier = String(id); notePartyPick(supplier);
  if (aiRows) { mgOff(); jJudgeAll(); jAutoFmt(); if (aiFmtAuto) jJudgeAll(); mgAll(); }
  keepDraft(); rerender(); return ppAgentSummary();
}
export async function ppAgentPost() {
  const s = ppAgentSummary(); if (!s) return { ok: false, why: ['koi bill nahi parha'] };
  if (!s.ready) return { ok: false, why: s.why };
  for (const r of aiRows || []) if (!r.skip && r.key && !r.done) r.done = true;
  return await save({ auto: true });
}
// v2.99.8: 🤖 AGENT — bol kar purchase: "Waqas se 10 carton Brite 500, 5 carton Surf" -> agent ke card par ✓ -> yahi cart (supplier + items + tadad,
//   khareed rate bola ho to woh, warna pichhla). Bhejna: user Purchase screen se, ya card ka "⬆️ POS bhejo" (save auto — har shak par NAHI bhejta).
export function ppAgentFill(supplierId, lines) {
  if (!canUse()) throw Error('Is login par POS purchase ki ijazat nahi');
  if (aiBusy || aiRows) throw Error('Purchase screen par tasveer wale bill ki jaanch khuli hai — pehle usay mukammal ya saaf karein');
  if (edit) throw Error('Purchase screen par POS ka purana bill EDIT khula hai — pehle usay band ya save karein');
  if (!partyOf(supplierId)) throw Error('Supplier ka khata nahi mila');
  if (cart.length && supplier && String(supplierId) !== String(supplier)) throw Error('Purchase screen par doosre supplier (' + (partyOf(supplier)?.name || '') + ') ka bill khula hai — pehle usay bhejein ya 🗑 saaf karein');
  const { items } = stock();
  const want = (lines || []).map(x => { const it = items.find(r => String(r.id) === String(x.id)); if (!it) throw Error('Item nahi mila: ' + (x.name || x.id)); return { x, it }; });
  if (!want.length) throw Error('Koi item nahi');
  supplier = String(supplierId); notePartyPick(supplier);
  for (const { x, it } of want) {
    const { line: l } = addItem(it, false), pk = packOf(l);
    if (pk) { l.ctn = Math.max(0, Number(x.ctn) || 0); l.pcs = Math.max(0, Number(x.pcs) || 0); }
    else { l.ctn = 0; l.pcs = r3(Math.max(0, Number(x.pcs) || 0) + Math.max(0, Number(x.ctn) || 0)); }
    if (Number(x.costCtn) > 0) { l.costP = pk ? r4(Number(x.costCtn) / pk) : r4(Number(x.costCtn)); recalc(l); }
    else if (Number(x.costPcs) > 0) { l.costP = r4(Number(x.costPcs)); recalc(l); }
  }
  keepDraft(); rerender();
  return ppAgentCart();
}
export function ppAgentCart() {
  return { supplierName: partyOf(supplier)?.name || '', n: cart.length, total: payTotal(),
    lines: cart.map(l => ({ name: l.name, ctn: Number(l.ctn) || 0, pcs: Number(l.pcs) || 0, pack: packOf(l), costCtn: packOf(l) ? r2(Number(l.costP) * packOf(l)) : r2(l.costP), total: lineTotal(l) })) };
}
export async function ppAgentSend() { if (aiRows) return { ok: false, why: ['tasveer wale bill ki jaanch khuli hai'] }; if (!cart.length) return { ok: false, why: ['cart khali hai'] }; return await save({ auto: true }); }
export function ppAgentJaanch() { if (aiRows) { jView = 'list'; jIx = -1; aiRender(); } }
// ---------- v1.87: is supplier se aksar aane wale items (app ke bills + POS ke pichhle 6 bills) ----------
async function loadSupItems(pid) {
  if (!pid || supItems.has(pid) || !cloud) return;
  supItems.set(pid, { loading: true, list: [] });
  try {
    const cnt = new Map(), add = id => { if (id != null && id !== '') cnt.set(String(id), (cnt.get(String(id)) || 0) + 1); };
    const apps = cloud.appPurchasesOf ? await cloud.appPurchasesOf(pid).catch(() => []) : [];
    apps.filter(p => p.status !== 'failed').forEach(p => (p.lines || []).forEach(l => add(l.id)));
    const { items } = stock();
    for (const id of billIdsOf(pid).slice(0, 6)) {
      const b = await cloud.purchaseBill(id).catch(() => null);
      for (const l of b?.lines || []) {
        if (l.itemId) { add(l.itemId); continue; }
        const it = items.find(r => norm(r.name) === norm(l.name)) || items.find(r => l.code && String(r.code) === String(l.code));
        if (it) add(it.id);
      }
    }
    supItems.set(pid, { loading: false, list: [...cnt].map(([id, n]) => ({ id, n })).sort((a, b) => b.n - a.n).slice(0, 12) });
  } catch { supItems.set(pid, { loading: false, list: [] }); }
  if (document.querySelector('[data-pp-root]') && supplier === pid && !$('search')?.value.trim()) rerender();
}

// ---------- v1.87: POS ka KHULA bill is screen par (edit) ----------
// b = posBills doc (sync-bills v5: purchaseId, stamp, posPartyId, invoiceNo, lines[{itemId, qtyPcs, ratePcs, godamId}])
const payOf0 = b => r2((b.lines || []).reduce((n, x) => n + (Number(x.qtyPcs) || 0) * (Number(x.ratePcs) || 0), 0) - (Number(b.discP) === 0 ? (Number(b.discount) || 0) / 100 : 0));
// v2.604.0 (P10): UPDATE ke sawal mein 'pehle -> ab' (6 line tak)
function editDiff(pay) {
  const o = edit?.o; if (!o || !Array.isArray(o.L)) return ''; const A = new Map(), B = new Map();
  const add = (M, id, name, q, c) => { const x = M.get(id) || { name, q: 0, v: 0 }; x.q += q; x.v += q * c; M.set(id, x); };
  for (const [id, n, q, c] of o.L) add(A, id, n, q, c); for (const l of cart) if (linePcs(l) > 0) add(B, String(l.id), l.name, linePcs(l), effCost(l));
  const T = [], rt = x => x.q ? r2(x.v / x.q) : 0;
  for (const [id, a] of A) { const b = B.get(id); if (!b) { T.push(`✕ ${a.name} (${num(r3(a.q))}) hata`); continue; } const w = []; if (Math.abs(a.q - b.q) > 0.0005) w.push(`tadad ${num(r3(a.q))} → ${num(r3(b.q))}`); if (Math.abs(rt(a) - rt(b)) > 0.011) w.push(`khareed ${num(rt(a))} → ${num(rt(b))}`); if (w.length) T.push(`${a.name}: ${w.join(' · ')}`); }
  for (const [id, b] of B) if (!A.has(id)) T.push(`＋ ${b.name} (${num(r3(b.q))} × ${num(rt(b))})`);
  const tot = Math.abs(o.t - pay) > 0.5 ? `Total Rs ${num(o.t)} → ${num(pay)}` : '';
  return T.length || tot ? '\n\nKYA BADLA:\n' + [tot, ...T.slice(0, 6), T.length > 6 ? `… aur ${T.length - 6}` : ''].filter(Boolean).join('\n') : '\n\nTadad, khareed aur total wahi hain.';
}
export function ppLoadBill(b, ent) {
  if (!b || !Number(b.purchaseId) || !b.stamp || !(b.lines || []).every(l => l.itemId)) return 'Is bill ki poori tafseel PC se abhi nahi aayi.\n\nPC par CHECK-BILLS.bat chalayein (sync-bills v5 chalu karti hai) — 2-3 minute baad dobara kholein.';
  const s = stock();
  if (!s.loaded) return 'Items abhi load ho rahe hain — thori der baad dobara dabayein.';
  if (cart.length && !ent?.force && !confirm('POS Purchase screen par pehle se items hain — woh hata kar yeh bill kholein?')) return 'cancel';   // v2.310.0: force = ‹ › (pehle hi poochh liya)
  const missing = [], next = [];
  const gcount = new Map();
  // v2.508.0: POS bill par RAQAM wala discount = 🚚 kiraya (app ne lagaya) — rate mein pehle se hai: khareed se nikaal kar kir mein (xtraApply wapas wahi rate banata hai)
  const kd = Number(b.discP) === 0 ? (Number(b.discount) || 0) / 100 : 0, G = b.lines.reduce((n, x) => n + (Number(x.qtyPcs) || 0) * (Number(x.ratePcs) || 0), 0);
  const kf = kd > 0 && G > kd ? (G - kd) / G : 1;
  for (const x of b.lines) {
    const it = s.items.find(r => String(r.id) === String(x.itemId));
    if (!it) { missing.push(x.name); continue; }
    const o = baseOf(it, x), pk = Number(it.pack) > 1 ? Number(it.pack) : 0, q = Number(x.qtyPcs) || 0;   // v2.98.6: bill ke apne rate (yaad nahi)
    const g = Number(x.godamId) || BILL_BRANCH; gcount.set(g, (gcount.get(g) || 0) + 1);
    next.push({ k: newKey(), id: it.id, code: it.code || '', name: it.name, pack: Number(it.pack) || 0, cName: it.cName || 'Ctn', uName: it.uName || 'Pcs',
      godam: g, ctn: pk ? Math.floor(q / pk + 1e-9) : 0, pcs: pk ? r3(q - Math.floor(q / pk + 1e-9) * pk) : q, costP: r4((Number(x.ratePcs) || o.oldCost) * kf), ...o, q0: q, c0: r4((Number(x.ratePcs) || o.oldCost) * kf),
      wpcs: o.oldW, wctn: pk ? ctnOf(wcBase(o), pk) : 0, rpcs: pk ? o.oldR2 : o.oldR, rctn: pk ? ctnOf(o.oldR, pk) : 0, wMode: 'old', rMode: 'old' });
    recalc(next[next.length - 1]);   // v2.98.6: khareed wohi = rate BILKUL POS bill wale; khareed badlein to usi nafa % se
  }
  if (missing.length) return 'Yeh items POS stock list mein nahi mile, is liye edit nahi ho sakta:\n' + missing.join('\n');
  ppFresh(); cart = next; openKey = cart.length === 1 && bqSlim() ? cart[0].k : ''; lineFilter = 'all';   // v2.96.4: khula bill = sab patti band (jaldi check)
  xtra = 0; xtraName = ''; disc = 0; kir = kf < 1 ? r2(kd) : 0; xOpen = ''; xtraApply();   // v2.508.0: POS ke rate poore hain — purani mazdoori / discount dobara na jude
  godam = [...gcount].sort((a, c) => c[1] - a[1])[0]?.[0] ?? BILL_BRANCH;
  supplier = String(ent?.partyId || ''); supOpen = !partyOf(supplier); supQuery = '';
  day = b.date || ''; invoiceNo = String(b.invoiceNo || ''); note = '';
  edit = { o: { t: payOf0(b), L: next.map(l => [String(l.id), l.name, linePcs(l), r4(Number(l.costP) || 0)]) }, purchaseId: Number(b.purchaseId), billNo: String(b.billNo || ''), stamp: String(b.stamp), partyId: supplier, posPartyId: Number(b.posPartyId) || 0, date: b.date || todayStr(), kirIn: kf < 1 ? r2(kd) : 0 };
  navCur = billN(b.billNo);   // v2.310.0: ‹ › isi number se
  aiRows = null; aiBillInfo = null; jView = 'list'; jIx = -1; setBillPics([]); billPin = false;   // v2.19: pichhle bill ki jaanch/tasveer nahi
  keepDraft();
  restoreExtras({ ...edit });   // v2.19: is bill ki apni tasveer + jaanch (mile to) khud aa jaye
  return '';
}
