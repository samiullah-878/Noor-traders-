// 2026-12-31 (ar): 🧻 CHHOTI PARCHI (malik ki photo: 'paper BHT zyaya ho Raha ha .... Paper Ka zaya Hona Kam kr do' + namoona 1 ka OK): voucher / kharcha / cash + udhar purchase = receiptN, HBL / Alfalah = bankN (nt-lay ki qatarein).
//   wasooli ~19 cm -> ~11 · kharcha 14 -> ~8 · bank 18 -> ~9. Naam / raqam / baqaya ki naap wahi; dohra unwan + dohri tareekh + barcode + khali lines gayin; dastakhat sirf paisa dene wali parchi par.
//   nt-lay na mile ya qatar na bane = purani shakal (receiptBig0). Baqi sab parchiyan: th-drv v1.11 khali jagah khud simta deta hai. AI nahi.
// 2026-12-29 (aq): 🧾 tally parchi chhoti (nt-parchi v2.0, th-drv v1.10) — yeh file sirf dobara chalne ke liye chhui. AI nahi.
// 2026-12-27 (ap): 🧾 tally parchi par CARTON + PIECE alag khane (app v2.587.0, malik: 'cotton pieces jaise ana chahie') — server wali parchi ab bilkul counter wali (nt-parchi tlJob, qatar NtRow2); Urdu band = saadi English. AI nahi.
// 2026-12-26 (am): 🔒 PURCHASE KI DOBARA PARCHI SIRF MALIK (app v2.573.0) — printJobs 'PUR:' / cash purchase ka CPV = dobara-ok.js jaanch (malik, ya app.purredo ka tick), warna 'malik ko call karein'.
//   + bill EDIT par chhoti PURCHASE - CASH / UDHAR parchi dobara nahi: sync.js har edit par entry poori dobara likhta tha = posPrintedAt mit jata tha = yahan 'nayi' lagti (malik). Ab nishan bachta hai
//   (sync.js v8) aur PC par bhi yaad (pu-slip.json, 3 din). Gahak ki payment / wasooli / kharcha ka dobara print pehle jaisa. AI nahi.
// 2026-12-25 (al): 💵 CASH PURCHASE = FORAN CPV (app v2.571.0, malik: 'cash purchase ka jaise hi voucher bane, supplier ke khate mein bhi lag jaye · bill na chadhe to khate mein farq nazar aaye')
//   — 25 Dec (CASH_ALWAYS_FROM) se har larke ki cash purchase bill ka intezar kiye baghair POS mein CPV (tez raasta, seconds) + khate mein payment. Is se pehle ki: sirf juri hui (pehle jaisi).
//   Parchi: cash purchase ki EK hi parchi (PURCHASE - CASH, tasveeron ke saath, voucher number bhi) — CPV ki alag parchi nahi; purani entry jore to kuch nahi chhapta. Cash se udhaar badla = CPV khud hat-ta. AI nahi.
// 2026-12-22 (ak): 📈 mandi ki khabar ab Urdu harf mein — reply 'print' (txtSlip) par Urdu line = Urdu tasveer (pehle Urdu gum ho kar sirf hindse chhapte). AI nahi.
// 2026-12-20 (aj): 📋 WHOLESALE QR PARCHI (app v2.541.0, ws-qr.js) — server PC wala counter: wsQr where h == is PC ka naam -> claim (st new -> wk, 3 min purana = old)
//   -> wsqrSlip (NOOR TRADERS · WHOLESALE RATE LIST · QR = nt-parchi qrRaster · scan karein + Urdu · Bill # + tareekh) -> printReceipt (aage) -> st ok / err. AI nahi.
// 2026-12-19 (ai): 🕘 HISTORY mein PC ki tabdeeli (app v2.530.0, malik: 'pehle kya tha, baad mein kya kiya — sab aana chahiye') — app listener par jo record PC ki kisi script (updatedBy pc-* / pos-sync) ne BADLA, us ka pehle -> baad auditLog mein (histPc). POS sale auto (pc-sale) ki din mein EK line (subah ki raqam -> abhi ki, 5 min mein ek likhai). POS / khata mein kuch nahi likhta.
// 2026-12-16 (ah): 🔒 UDHAAR LIMIT (app v2.520.0) — POS baqaya (posLedger wala m) party.ul se upar + pichhli dekhi raqam se BARHA = malik ko WhatsApp (waOut ul-*) · limit lagi / badli = chup bunyad (ul-alert.json). POS / app mein kuch nahi likhta.
// 2026-12-15 (ag): 🧾 DAILY PARCHI = TABLE (malik ki Akhrajat parchi photo: 'Fonts' -> namoona Table 1 ka OK) — daySlip: har entry UR.row qatar (moti lakeerein, kaali sar-khi, raqam daayein bari), baqi likhai Font A moti, KUL kaale dabbe mein. Sale / Wasooli / Akhrajat / Sab print.
// 2026-12-12 (af): ijazat nama ki tarteeb — tasveer SAB SE UPAR (320 dots), phir naam / code, waqt, wajah, ijazat; dukan ka naam + tareekh aakhir mein chhoti (malik ki parchi photo).
// 2026-12-12 (ae): 🖨 IJAZAT NAMA (hz-wa v1.12) — khataPrints j.k 'ij' -> ijSlip: Urdu tareekh + sar-khi, naam bara (English + Urdu), larke ki tasveer (hzPic/<code>, jpeg), wajah (Urdu bhi), waqt, kis ne di.
// 2026-12-02: th-drv v1.2 (transfer note ki table qatar) + urdu-names v1.9 + nt-parchi v1.4 — yeh file sirf dobara shuru ke liye chhui (shared module badla).
// 2026-12-02 (v2.430.0): th-drv v1.3 (purchase parchi ki table qatar PRow) + urdu-names v2.0 + nt-parchi v1.5 — yeh file sirf dobara shuru ke liye chhui (shared module badla).
// 2026-12-10 (ad): 💼 Dasti payment ki list (app v2.474.0) — listSlip t 'd' = dastiSlip: [ ] / [x] tick, aakhri entry, tick ka waqt + likha, Font A.
// 2026-12-10 (ac): 🖨 khata parchi (khataSlip v2) ki table BARI likhai — Font A 42 akshar + moti (malik: "Fonts", namoona B ka OK); kaghaz utna hi, raqam kabhi nahi katti.
// 2026-12-08 (ab, v2.456.0): 📲 gahak ka number har shakal mein (`waPh`): 92-300…, +92 300…, 0092…, 92-0300…, Urdu hindse, ek khane mein do number = pehla; bahar ka sirf + / 00 ke saath (wa-out okPh jaisa). Adhoora number = log mein ek dafa.
// 2026-12-08 (aa): 📸 gahak ko TASVEER wali parchi (wa-a4.ps1 -Mode gahak) — har Customer khata jis par mobile ho (tick nahi), ⋮ se band = p.waOff.
// 2026-12-05 (y2): voucher parchi (receiptBig) — lakeerein moti kaali patti + Sabqa / Ab baqaya bare (malik).
// ============================================================
// 2026-12-01 raat (x2): khata / Daily print, dobara-print, galla parchi, POS taza ka sunne wala hissa NET ki ghalti se toote = main listener jaisa script dobara
//   (chalta voucher / print poora hone ke baad, 90 s tak) — pehle sirf log likh kar chup ho jata tha (net badalne ke baad print nahi). Permission / index ki ghalti par nahi.
// 2026-11-30 shaam: th-drv v1.1 (thermal parchi ki likhai moti, Epson jaisi) — yeh service dobara shuru ho taake nayi th-drv lage.
//  pos-khata-sync.js — Blue Khata app  <->  POS  (dono taraf)
//  2026-11-30 (z2): 🖨 thermal Epson driver wala (Generic nahi) = parchi th-drv.js se tasveer ban kar driver se — RAW se parchi phansti thi (Thermal ROKA).
//  2026-11-27 (z): 🩹 VOUCHER NUMBER WAPAS — voucher POS mein bana (link) magar app entry par posCode mit gaya = har chakkar + 📤 par fixCode number wapas
//    likhta hai (sirf khali par, minute mein 60 tak). Waleed 6,00,000 CPV-2829 (26 Nov) app par 'POS mein nahi' dikh raha tha. Voucher banana BILKUL nahi chheda.
//  2026-11-23 (y): 🖨 KHATON KI LIST — khataPrints j.k 'list' (app v2.359.0: khata list ⋮ 🖨 Customers / Suppliers print) -> listSlip: naam + baqaya (mota),
//    neeche aakhri entry ki tareekh + raqam, aakhir mein Kul lene / dene. Malik: 'thermal print · supplier aur customer ka alehda · last entry ki date · neeche total'.
//  2026-11-17 (x): 🖨 Daily print — app v2.317.0 ne closing cash HATA di (malik: 'closing cash ki ab zaroorat nahi'): J.nc = 1 ho to
//    'Closing cash' line / KAM-ZYADA / 'CLOSING GINTI BAQI' nahi — sirf 'GALLE MEIN HONA CHAHIYE Rs …'. Purana app (nc nahi) = pehle jaisa.
//  2026-11-22 (w7): 🧾 Purchase parchi (cash + udhar) par BILL ki pehli tasveer bhi (samaan ki tasveer ke neeche, poori, 480 dots tak) — malik: "is par bill ki photo bhi aani chahiye". 12 Oct ka 'Bill ki tasveer NAHI' mansookh.
//  2026-11-17 (w6): ⚖️ Ek voucher (@balance) = SIRF EK JV (khata ↔ Equity) — transfer pehle milanSendOne se alag voucher jate the, ab nahi (malik: "aik hi voucher · sab entries nahi"); transfer ki dono taraf posNo + balFix. App ka ✕ Rok do = status 'stop' (yeh script sirf 'new' uthati hai).
//  2026-11-17 (w5): 🚫 app v2.313.0 'POS mein na bhejo' (entry posNo + posX) — voucher pehle se nahi banta (posNo); ab milanDiffPc bhi posX ko gin-ta nahi, taake ⚖️ Barabar (@balance) / 🤖 autoMilan us ki raqam POS mein na daalein.
//  2026-11-16 (w4): ↩ 🤖 PC ke KHUD barabar (autoMilan, dir 'auto') wale kaam bhi wapas — har voucher ki taraf log se (app mein likh diya = POS ka asal + app copy; baqi = [app: wala POS voucher / opening JV). Bill jaanch wale 'auto' kabhi nahi.
//  2026-11-16 (w3): ↩ WAPAS SIRF TICK WALE (app 🗑 Din ki entries -> ⚖️ Barabar se bani): milanJobs ['@undo-job', job, ...codes] = sirf wohi voucher (isi job ke bane); asal job par `undone` list, sab ho jayein to undoneAt.
//  2026-11-16 (w2): 🖨 KHATA PARCHI PAR HAR ENTRY KA BAQAYA (malik: 'baqaya kitna tha wo nahi likha aa raha kisi bhi amount par') — app khataTpData L/R row[3] = us entry ke baad ka baqaya (PAISA, + lene) -> khataSlip teesri patli line 'Baqaya X LENE'. Purani app (row[3] nahi) = pehle jaisa.
//  2026-11-16 (w): ↩ BARABAR WALA KAAM WAPAS (malik: haseeb cus par '📱 App ko POS jaisa' se 10 bani — 'POS se bhi delete ho jaiya or apps se bhi jo voucher abhi bana hain'): milanJobs ids ['@undo-job', <job>] -> SIRF us job ki BANI hui cheezein (fix.mk, purane job mein log ki 'done' lines): POS voucher delete + app entry 🗑 (deleted, link deleted). Kabhi khud nahi, sirf malik ke chip + list ke OK se. AI nahi.
//  2026-11-14 (v): 🖨 WHATSAPP REPORT KA PRINT — khataPrints j.k 'txt' (wa-out v1.24: malik report par reply 'print') -> txtSlip thermal; nateeja malik ko waOut (doc mein `wa`). Voucher / baqi print nahi chhede.
//  2026-11-13 (u): 🏷 PARTY KA NAAM PARCHI KE UPAR (English mota + Urdu) — malik: "party name upar aaye Urdu English mein, sab wasooli / kharcha / payment di / li / transfer par". Beech wala naam hata. Bank (HBL / Alfalah) parchi wahi.
//  2026-11-04 (q): ⚡ VOUCHER + PARCHI FORAN (malik: "waiting time nahi — parchi usi time, voucher bhi foran, har entry") — nayi entry ka voucher ALAG line
//    (vRun — kisi print / khata print / Daily print ke peeche nahi), parchi printer mein SAB SE AAGE (prHi) + Urdu Tafseel bina AI intezar (roman2ur foran,
//    AI peeche yaad karta hai), har print ki hadd PR_CAP (atka kaam line nahi rokta), naya kharcha khata: POS account bante hi foran (waitAcct),
//    log / printConfig.voucherLog mein 's' = server par entry se voucher / parchi tak kitne sec. Voucher banana (posWriteVoucher) BILKUL wahi.
//  2026-11-03 (p): 🐞 bug safai (malik OK) — 🏦 bank parchi ka naam (HBL / ALFALAH) ab BANK wale khate se (pehle doosri party ke naam mein "Alfalah" = HBL ki parchi par ALFALAH) ·
//    🖨 khata / daily print ka "10 min purana" ab SERVER ke waqt se (phone ki ghari aage / peeche = ghalat "purana hukum" nahi) ·
//    ⚖️ POS milan "Taza karo" ka jawab (req) kabhi nahi khota (har second wala likhna bhi req saath rakhta hai, ek waqt ek likhna). Voucher banana BILKUL nahi chheda.
//  2026-11-07 (s): 📲 GAHAK KO WHATSAPP PARCHI — nayi khata entry (jis gahak ke khate par 📲 WhatsApp tick + mobile) ki parchi text waOut/<entryId>
//    mein (st 'new') → wa-out.js naye number se bhejta hai. Bank / transfer / kharcha khata / purani (edit) entry par nahi. (malik: "WhatsApp wala karna hai, naya number")
//  2026-11-07 (r): 🏦 BANK PARCHI (HBL / Alfalah aaye-gaye) par Sabqa baqaya / Ab baqaya nahi — sirf raqam, lafzon mein, Tafseel (malik)
//  2026-11-02 (o): 🖨 Daily — Sale khana, Change/Closing khana, SAB PRINT (akhrajat 2-2 khane, neeche wasooli 2-2, phir + / − hisaab + KAM / ZYADA)
//  2026-11-02 (n): 🖨 DAILY KHANE KA PRINT — Wasooli / Akhrajat alag (khataPrints j.k 'day' → daySlip), koi bhi mulazim (rules 2.83)
//  2026-11-02 (m3): 🖨 khata parchi par SIRF RAQAM mota (ESC E line ke andar — tareekh / note patle) · tarteeb app wali (khOrd, app bhejti hai)
//  2026-11-02 (m2): 🖨 khata parchi ki raqam ÷100 (app PAISA bhejti hai — pehli parchi ×100 chhapi thi, meri ghalti)
//  2026-11-02 (m): 🖨 KHATA DUKAN PRINTER — app khataPrints/<id> {j} (do side: ledgerTitles ke khane, tareekh filter wahi) → thermal parchi Font B 27 | 27, status done/failed
//  2026-11-02 (l): ⏱ POS BAQAYA HAR SECOND (malik: "har second check · auto") — ledgerWatch har 1 sec chhota sawal (Voucher ginti / max id / UpdatedOn /
//    status + VoucherDetail ginti); badla = ~3 s mein sirf BAQAYE (balPush, lines nahi) blueAccess/posLedger mein. Farq khud barabar NAHI (malik: "hum khud dekh lenge").
//  2026-11-02 (k): 💵 voucher parchi par "RAQAM WASOOL HUI" / "RAQAM DI GAYI" BARI (party naam jitni) + Urdu · 🏦 ALFALAH parchi (bara ulta ALFALAH, "ALFALAH MEIN PAISE AAYE";
//    note 'Alfalah aaye' = aaye — pehle 'HBL SE PAISE GAYE' chhapta tha) · bank parchi ki Tafseel Urdu bina AI (foran) + 'Server … > Parchi …' waqt
//  2026-10-29 (j): ↩ OPENING THEEK WAPAS (milanJobs ids ['@undo-opening', job]) malik ki ijazat se · opening mein 15-Sep se pehle ki SAB app entries · autoMilan opening KABHI khud nahi · bank khata opening nahi
//  2026-10-28 (i): 📜 OPENING FARQ malik ki ijazat se — milanJobs ids ['@opening'] (dir pos = POS JV 'Opening balance farq (app)' · dir app = app mein 'Sabqa baqaya farq theek (POS jaisa)' posNo entry)
//  2026-10-28 (h): 🔎 BILL JAANCH — farq wale khate ki POS purchase bill entry (App mein hai — POS mein nahi) ka POS mein asal haal; delete / cancel / party / raqam / 📌 khud theek, baqi wajah blueAccess/billJaanch (app chip)
//  2026-10-27 (g): 🤖 AUTO MILAN — har 15 min pakke farq khud barabar (POS→app voucher, app→POS entry, opening farq = app wala JV) + milanJobs dir auto + blueAccess/autoMilan
//  2026-10-27 (e): ⚖️ milan job / 📤 ab purana ⇄ TRANSFER bhi POS JV (milanTransfer — POS mein pehle se ho to sirf jor); har milan entry pehle [app:id] marker dekhti hai
//  2026-10-27 (d): ⚡ 'Saman liya' bhi tez raaste (quickEntries) — seconds mein JV + parchi (malik: "instant voucher")
//  2026-10-27 (c): 📦 khate ka 'Saman liya' (app wala, BORROW_FROM ke baad / milan se jura) bhi POS JV — Purchase account Dr / party Cr, parchi UDHAR PURCHASE VOUCHER
//  2026-10-27 (b): 🔄 POS baqaya/lines foran taza (app Taza karo = blueAccess/posLedgerReq, milan job ke baad khud) · sync ghalti se ledger na ruke · cancel voucher baqaye mein nahi · job 'skip'
//  2026-10-27: ⚖️ BARABAR KARO — app ke Farq screen se milanJobs (dir app/pos): chuni hui purani entries / vouchers doosri taraf (runMilanJobs, importVoucher force)
//  2026-10-26: ⚖️ POS MILAN — har 15 min jude khaton ka POS ledger balance blueAccess/posLedger (app: har khate par POS baqaya + milan screen)
//  2026-10-26: 🔒 app mein "Khata band" (party.active false) = POS Account IsActive 0; chalu = 1 (appHashParty mein a)
//  2026-10-23: 🏦 bank / khate se kharcha (dailyIncluded false — HBL / transfer se) ki KHARCHA parchi par bara "BANK / KHATE SE · GALLE SE NAHI" (pehle "Kharcha diya" = galle wala dhoka)
//  2026-10-21 (b): 📷 party entry ki tasveer (app v2.105.8) har voucher / kharcha parchi ke neeche — pehli + dobara print (entry-photo.js) · 🐞 dobara print par voucher no / tareekh wapas · purchase tasveer ka intezar (pn object) theek
//  2026-10-21: 📝 malik — "Tafseel ka lafz Urdu mein bara, har print par": Urdu line 'تفصیل: …' (52px) — AI 4 s mein na aaye to bhi (urdu-names v1.6 roman2ur)
//  2026-10-20: 📅 har voucher par Urdu tareekh bari (upar + neeche) · 📝 Tafseel Urdu bari (AI, urdu-names v1.5 fillNotes, 4 s) · 🏦 HBL Urdu sar-khi · dobara print: udhar sale ka sahi naam, BPV/BRV naam
//
//  ACCOUNTS
//    app mein "POS mein bhi banao" wala account   -> POS mein Party + Account banta hai
//    POS ka supplier account                       -> app mein aata hai (pos-party-<id>)
//    naam / mobile badla                           -> doosri taraf bhi badalta hai
//    delete                                        -> khali account delete, entries wala sirf BAND (inactive)
//
//  ENTRIES (sirf in accounts ki)
//    app "Party ko payment"  <->  POS Cash Payment  (CPV)
//    app "Wasooli"           <->  POS Cash Receipt  (CRV)
//    app Transfer            <->  POS Journal       (JV)
//    naya / edit / delete    -> doosri taraf bhi
//
//  Purchase pehle ki tarah sync.js hi laata hai. Sale/Purchase ke bill yahan nahi chhere jate.
//
//  Chalane ka tareeqa:
//    node pos-khata-sync.js --dry     -> sirf batata hai kya karega, kuch nahi likhta  (PEHLE YEH)
//    node pos-khata-sync.js           -> ek dafa sync
//    node pos-khata-sync.js --auto    -> har 60 second (khata-sync-auto.vbs isi ko chalata hai)
//    node pos-khata-sync.js --print-voucher CPV-000123  -> koi bhi voucher dobara print (kuch save nahi)
//  2026-10-12: ⚡ tez raasta (quickEntries) — nayi payment / wasooli / udhar entry ka voucher + parchi seconds mein, poora sync baad mein.
//  2026-10-12: 🛒 app purchase ki parchi + samaan ki chhoti tasveer (photo-print.js, jpeg-decode.js).
//  2026-10-12: 🖨 printer ki haalat — printConfig.voucherLog / vLast / vErr / vAlive, entry par posPrintedAt / posPrintErr, printJobs kind voucher = dobara print.
//  2026-10-15: 💰 galla ki Urdu parchi (galla-parchi.js) — naqad supplier ki payment check hone par EK dafa (gallaCalls prnState).
//  2026-10-12: 🏦 HBL parchi — HBL account / HBL SMS-email wali entry: upar bara ulta "HBL", barcode nahi, raqam + baqaya lafzon mein (inWords, lakh/crore).
//  v8: voucher rasid (CPV/CRV/Transfer/Udhar) notepad ki jagah seedha TM-T88IV par, sale rasid jaisi
// ============================================================

const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');
const sql = require('mssql');
require('./proc-fill.js').patch(sql, m => console.log(`[${new Date().toLocaleTimeString()}]`, m));   // 2026-10-20: POS update ke naye proc params khud (proc-fill.js)
const { initializeApp, cert, getApps } = require('firebase-admin/app');
const { getFirestore } = require('firebase-admin/firestore');

// ---------------- SETTINGS ----------------
const BUSINESS_ID = 'noor-traders';
const START_DATE = '2026-09-15';     // is se pehle ke POS vouchers nahi aate (sync.js wali tareekh)
const BRANCH_ID = 1;                 // NOOR TRADERS
const CASH_ACCOUNT_ID = 11;          // CASH in hand (POS Defaults.CashACID)
const EQUITY_ACCOUNT_ID = 13;
const SALE_ACCOUNT_ID = 7;           // Total Sales (POS Defaults.SaleACID) — app ki udhaar sale is ke khilaf        // shuru ke baqaye ka doosra khana (POS Defaults.EquityACID)
const CREATED_BY = 1;                // POS user: Administrator
const IMPORT_NEW_SUPPLIERS = true;   // POS mein NAYE bane supplier app mein laayein (purane app mein pehle se hain)
const LOOP_SECONDS = 60;
const BORROW_FROM = Date.parse('2026-10-27T00:00:00+05:00');   // 2026-10-27: 📦 'Saman liya' (app-origin borrow) is waqt ke baad bani = POS JV khud (purani = app 'Sab khate POS mein bhejo' / milanJobs)
const AUTO_PRINT = true;             // app se POS mein nayi entry bante hi rasid print
const PRINT_WIDTH = 42;              // rasid ki chaurai (TM-T88IV 80mm = 42 akshar)
let PRINTER_NAME = (() => { try { return require('./thermal-name.js').name(); } catch (e) { return 'TM-T88IV'; } })();     // Windows mein printer ka naam (sale-post.js wala)
// 2026-12-01: printer ka naam har minute taza (thermal-name v1.5 quick) — 1 Dec: PC restart par printer dobara laga, naam '(1)' bana phir wapas, script purane naam par 'printer nahi mila' kehti rahi
setInterval(() => { try { const n = require('./thermal-name.js').quick(PRINTER_NAME); if (n && n !== PRINTER_NAME) { try { log('🖨 thermal printer ka naam badla: ' + PRINTER_NAME + ' -> ' + n); } catch {} PRINTER_NAME = n; } } catch {} }, 60000);
const SHOP_PHONE = '03450412515';
// ------------------------------------------

const DIR = __dirname;
// 2026-10-01 HEARTBEAT: har 30 sec '<script>.alive' mein waqt — doctor 3 min purana dekhe to script ko latki samajh kar dobara chalata hai
const ZINDA = (() => { try { return require('./zinda.js')(__filename, { sql: true }); } catch (e) { const f = require('path').join(__dirname, require('path').basename(__filename, '.js') + '.alive'), w = () => { try { require('fs').writeFileSync(f, String(Date.now())); } catch {} }; w(); setInterval(w, 30000).unref(); return { beat: w, guard: fn => fn }; } })();   // 2026-10-11: 💓 sachi dhadkan (zinda.js) — purani 30-sec khud-likhne wali hatayi
const DRY = process.argv.includes('--dry');
const AUTO = process.argv.includes('--auto');
const WRITER = 'pos-sync';
const STATE_FILE = path.join(DIR, 'pos-khata-state.json');
const log = (...a) => console.log(`[${new Date().toLocaleTimeString()}]`, ...a);

const SQL_CONFIG = require('./sql-config.js');   // v2026-09-25: setting local-config.json se (PC Doctor)
SQL_CONFIG.options = { ...(SQL_CONFIG.options || {}), useUTC: false };

if (!getApps().length) initializeApp({ credential: cert(require(path.join(DIR, 'firebase-key.json'))) });
const db = getFirestore();
const UR = require('./urdu-names.js'); UR.watch(db, BUSINESS_ID, m => log(m));   // 2026-10-14: 🔤 voucher par party ke Urdu naam
// 2026-10-14: 🤖 jin parties ka Urdu naam nahi — Server PC khud AI se (har 10 min, pehli dafa 1 min baad). Print ke waqt AI nahi.
const urFill = () => UR.fillParties({ db, businessId: BUSINESS_ID, parties: [...app.values()].filter(r => r && r.type === 'party' && !r.deleted), log }).catch(() => {});
setTimeout(urFill, 60000).unref?.(); setInterval(urFill, 10 * 60000).unref?.();   // unref: --print-voucher jaise ek-dafa kaam par script na atke
let PARCHI = null; const getParchi = () => PARCHI || (PARCHI = require('./nt-parchi.js').make({ dir: DIR, width: PRINT_WIDTH, dots: 512 }));
const biz = db.collection('businesses').doc(BUSINESS_ID);
const khata = biz.collection('blueKhata');
const linksCol = biz.collection('posLinks');

// ---------- chhote kaam ----------
const paisa = n => Math.round((Number(n) || 0) * 100);
const rupees = p => Math.round(Number(p || 0)) / 100;
const hash = v => crypto.createHash('sha1').update(JSON.stringify(v)).digest('hex').slice(0, 16);
const ymd = d => { const x = new Date(d), p = n => String(n).padStart(2, '0'); return `${x.getFullYear()}-${p(x.getMonth() + 1)}-${p(x.getDate())}`; };
const ms = v => typeof v === 'number' ? v : (v && v.toMillis ? v.toMillis() : (Date.parse(v) || 0));
const clip = (s, n) => String(s || '').slice(0, n);
const nowIso = () => Date.now();
const readState = () => { try { return JSON.parse(fs.readFileSync(STATE_FILE, 'utf8')); } catch { return {}; } };
const state = readState();
if (!state.enabledAt) { state.enabledAt = Date.now(); if (!DRY) fs.writeFileSync(STATE_FILE, JSON.stringify(state)); }
// Is waqt se pehle app mein bani entries POS mein NAHI bheji jatin (purana hisaab dobara na jaye)
const ENABLED_AT = state.enabledAt;

// ---------- app data (listener se, taake har chakkar mein poora na parhna pare) ----------
const app = new Map();
let appReady = false;
let kick = null, fresh = new Set(), lastAcct = null;
const ctOf = new Map(), waitAcct = new Map();   // (q) ctOf: entry server par kab bani · waitAcct: naya khata — POS account ka intezar (id -> waqt)
const inFlight = new Set(), syncMine = new Set();   // ⚡ tez raasta aur poora sync aik hi entry do baar na banayein   // app mein nayi/badli entry aate hi sync foran chalane ke liye
const SIDE_NET = new Set([1, 2, 4, 10, 13, 14, 16]);
function sideBroke(nm, e) {   // 2026-12-01 raat: side listener toota = main jaisa (sirf net ki ghalti)
  const m = String((e && e.message) || e || ''), c = Number(e && e.code);
  if (!(SIDE_NET.has(c) || /retries|DEADLINE|UNAVAILABLE|RST_STREAM|ECONNRESET|ETIMEDOUT|socket|network/i.test(m))) { log(nm + ' listener masla: ' + m); return; }
  log(nm + ' listener toot gaya: ' + m + ' — chalta kaam poora kar ke script band, bat dobara chalayegi');
  const t0 = Date.now(), go = () => { let b = false; try { b = vBusy || pBusy; } catch {} if (b && Date.now() - t0 < 90000) return setTimeout(go, 2000); process.exit(1); };
  setTimeout(go, 500);
}
// ---------- (ai) 🕘 History: PC ki tabdeeli ka pehle -> baad ----------
const H_PCW = /^(pos-sync|pc-)/, H_LBL = { 'pc-sale': 'POS sale auto', 'pc-bank': 'bank SMS', 'pc-wa': 'WhatsApp', 'pos-sync': 'POS sync', 'pos-sync-fix': 'POS sync', 'pc-purchase-post': 'purchase post' };
const H_SKIP = new Set(['id', 'type', 'createdAt', 'by', 'updatedAt', 'updatedBy', 'rev']);
const H_MAIN = ['amount', 'partyId', 'date', 'note', 'deleted', 'kind', 'name', 'phone', 'opening'];
const H_LAB = { amount: 'raqam', partyId: 'party', date: 'tareekh', note: 'note', deleted: 'delete', kind: 'qism', name: 'naam', phone: 'phone', opening: 'opening', posBill: 'POS bill', posBillIds: 'POS bills', posStatus: 'POS post', cash: 'cash', change: 'change' };
const H_KIND = { purchaseCash: 'Cash purchase', sale: 'Daily sale', collection: 'Wasooli', payment: 'Party ko payment', expense: 'Akhrajat', credit: 'Udhar diya', borrow: 'Hum ne dena hai' };
const hRs = v => 'Rs ' + (Math.round(Number(v) || 0) / 100).toLocaleString('en-US');
const hDay = ms => { const d = new Date(ms); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
function hFmt(k, v) {
  if (v == null || v === '') return '—';
  if (typeof v === 'boolean') return v ? 'haan' : 'nahi';
  if (/^(amount|cash|change|opening|limit|ul)$/.test(k) && typeof v === 'number') return hRs(v);
  if (/artyId$/.test(k)) { const p = app.get(String(v)); return String((p && p.name) || v).slice(0, 80); }
  if (k === 'kind') return H_KIND[v] || String(v);
  if (typeof v === 'object') { try { return JSON.stringify(v).slice(0, 80); } catch { return '…'; } }
  return String(v).slice(0, 80);
}
const hRoll = new Map();   // possale record id|din -> { a: din ki pehli raqam, n, last, timer, pend }
function histPc(prev, cur) {
  try {
    if (DRY || !prev || !cur) return;
    const w = String(cur.updatedBy || '');
    if (!H_PCW.test(w) || !['entry', 'party', 'closing'].includes(cur.type)) return;
    const sale = w === 'pc-sale';
    const keys = sale ? ['amount', 'deleted'] : w === 'pos-sync' ? H_MAIN : Object.keys(cur).filter(k => !H_SKIP.has(k));
    const diff = [];
    for (const k of keys) {
      const a = prev[k], b = cur[k];
      if (JSON.stringify(a == null ? null : a) === JSON.stringify(b == null ? null : b)) continue;
      if (!a && !b) continue;
      diff.push({ f: String(H_LAB[k] || k).slice(0, 40), a: hFmt(k, a), b: hFmt(k, b) });
      if (diff.length >= 12) break;
    }
    if (!diff.length) return;
    const at = Number(cur.updatedAt) > 1e12 ? Math.round(Number(cur.updatedAt)) : Date.now();
    const pn = cur.type === 'party' ? cur.name : (cur.partyId ? ((app.get(String(cur.partyId)) || {}).name || '') : (cur.account || ''));
    const what = cur.type === 'entry' ? (H_KIND[cur.kind] || 'Entry') : cur.type === 'party' ? 'Khata (party)' : 'Closing cash';
    const d = { at, day: hDay(at), by: w, byName: ('🖥 PC' + (H_LBL[w] ? ' · ' + H_LBL[w] : '')).slice(0, 60), role: 'pc', scope: '',
      area: 'khata', act: cur.deleted && !prev.deleted ? 'del' : !cur.deleted && prev.deleted ? 'restore' : 'edit', what: String(what).slice(0, 120),
      ref: String(cur.id).slice(0, 120), refType: 'khata', party: String(pn || '').slice(0, 120), note: '', diff };
    if (cur.type === 'entry') d.amount = Math.round(Number(cur.amount) || 0) / 100;
    const put = (id, doc) => biz.collection('auditLog').doc(id).set({ ...doc, id }).catch(e => log('🕘 history (PC) nahi likhi: ' + e.message));
    if (!sale) { put('pc' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8), d); return; }
    // POS sale auto: din ki EK line — pehli raqam yaad, 5 min mein ek likhai (har bill par nahi)
    const key = String(cur.id) + '|' + d.day, id = ('pcs-' + cur.id + '-' + d.day).replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 80);
    let r = hRoll.get(key);
    const go = async () => {
      try {
        const x = hRoll.get(key); if (!x || !x.pend) return;
        if (x.a === undefined) { const ex = await biz.collection('auditLog').doc(id).get(); const o = ex.exists ? ((ex.data().diff || []).find(q => q.f === 'raqam') || {}) : {}; x.a = o.a != null ? o.a : x.a0; if (ex.exists) x.n += Number(ex.data().n) || 0; }
        const { amt100, ...p } = x.pend; x.pend = null; x.last = Date.now();
        await put(id, { ...p, roll: true, n: x.n, diff: [{ f: 'raqam', a: x.a, b: hFmt('amount', amt100) }].concat(p.diff.filter(q => q.f !== 'raqam')).map(q => ({ f: q.f, a: q.a, b: q.b })), note: 'aaj ' + x.n + ' dafa badli (har bill par)' });
      } catch (e) { log('🕘 history (POS sale) masla: ' + e.message); }
    };
    if (!r) { r = { a: undefined, a0: hFmt('amount', prev.amount), n: 0, last: 0, timer: null, pend: null }; hRoll.set(key, r); if (hRoll.size > 20) hRoll.delete(hRoll.keys().next().value); }
    r.n++; r.pend = { ...d, amt100: cur.amount };
    if (r.timer) return;
    const wait = Math.max(0, 5 * 60000 - (Date.now() - r.last));
    r.timer = setTimeout(() => { r.timer = null; go(); }, wait); try { r.timer.unref(); } catch {}
  } catch (e) { try { log('🕘 history (PC) masla: ' + e.message); } catch {} }
}
function listenApp() {
  return new Promise((resolve, reject) => {
    khata.onSnapshot(s => {
      let userChange = false;
      s.docChanges().forEach(c => {
        if (appReady && c.type === 'modified') histPc(app.get(c.doc.id), { ...c.doc.data(), id: c.doc.id });   // (ai) 🕘 PC ki tabdeeli History mein
        if (c.type === 'removed') app.delete(c.doc.id);
        else app.set(c.doc.id, { ...c.doc.data(), id: c.doc.id });
        if (c.type === 'added' && appReady) { try { ctOf.set(c.doc.id, c.doc.createTime.toMillis()); } catch {} }   // (q) server par kab bani (sec ginne ke liye)
        if (c.type === 'removed' || c.doc.data().updatedBy !== WRITER) userChange = true;
        if (appReady && c.type !== 'removed' && c.doc.data().type === 'entry' && c.doc.data().updatedBy !== WRITER) fresh.add(c.doc.id);   // 2026-10-12: ⚡ tez raasta
      });
      if (appReady && userChange && kick) kick();
      if (!appReady) { appReady = true; resolve(); }
    }, e => {
      // Shuru ke baad listener toota to purane data par chalte rehna khatarnak hai -> band ho jao, bat dobara chalayega
      if (!appReady) return reject(e);
      log('App listener toot gaya: ' + e.message + ' — script band, bat 60 second mein dobara chalayega');
      process.exit(1);
    });
  });
}
const links = new Map();
function loadLinks() {
  // live: doosra script (pos-milan) link likhe to foran pata chale
  return new Promise((resolve, reject) => {
    let first = true;
    linksCol.onSnapshot(s => {
      s.docChanges().forEach(c => {
        if (c.type === 'removed') links.delete(c.doc.id);
        else links.set(c.doc.id, { ...(links.get(c.doc.id) || {}), ...c.doc.data() });
      });
      if (first) { first = false; resolve(); }
    }, e => {
      if (first) return reject(e);
      log('Links listener toot gaya: ' + e.message + ' — script band, bat 60 second mein dobara chalayega');
      process.exit(1);
    });
  });
}
async function setLink(key, v) {
  const next = { ...(links.get(key) || {}), ...v, syncedAt: Date.now() };
  links.set(key, next);
  if (!DRY) await linksCol.doc(key.replace(/\//g, '_')).set(next, { merge: true });
}
async function dropLink(key) {
  links.delete(key);
  if (!DRY) await linksCol.doc(key.replace(/\//g, '_')).delete();
}
async function appWrite(id, data, old) {
  const rec = { ...data, id, updatedBy: WRITER, updatedAt: nowIso(),
    by: old?.by || WRITER, createdAt: old?.createdAt || nowIso(), rev: (old?.rev || 0) + 1 };
  if (DRY) { log('  (dry) app likhta:', id, data.kind || data.type, data.amount != null ? rupees(data.amount) : '', data.deleted ? 'DELETE' : ''); return rec; }
  await khata.doc(id).set(rec);
  app.set(id, rec);
  return rec;
}

const isParty = r => r && r.type === 'party';
const partySynced = p => isParty(p) && (String(p.id).startsWith('pos-party-') || p.posSync === true);
const posHashOf = (name, phone) => hash({ n: String(name || '').trim(), ph: String(phone || '').trim() });
const appHashParty = p => hash({ n: String(p.name || '').trim(), ph: String(p.phone || '').trim(), c: p.category, d: !!p.deleted });
const appHashEntry = e => hash({ k: e.kind, p: e.partyId, a: e.amount, d: e.date, n: e.note || '', x: !!e.deleted,
  f: e.fromPartyId || '', t: e.toPartyId || '' });

// ---------- POS: accounts ----------
const TYPE = {
  Supplier: { partyType: 2, group: 2, head: 6, sub: 4, accType: 'Payables', prefix: '02' },
  Customer: { partyType: 1, group: 1, head: 1, sub: 3, accType: 'Receivables', prefix: '01' }
};
const nextNum = (max, width) => String((parseInt(String(max || '0').replace(/\D/g, '').slice(-width), 10) || 0) + 1).padStart(width, '0');

async function posCreateParty(tx, p) {
  const t = TYPE[p.category === 'Supplier' ? 'Supplier' : 'Customer'];
  const r = new sql.Request(tx);
  const acc = (await r.input('g', t.group).input('h', t.head).input('s', t.sub).query(`
    SELECT ISNULL(MAX(AccountCode),'') AS mx, (SELECT AccountSubHeadCode FROM dbo.AccountSubHead WHERE AccountSubHeadID=@s) AS sub
    FROM dbo.Account WITH (UPDLOCK, HOLDLOCK) WHERE AccountGroupID=@g AND AccountHeadID=@h AND AccountSubHeadID=@s`)).recordset[0];
  const accountCode = `${acc.sub}-${nextNum(acc.mx, 4)}`;
  const name = clip(String(p.name).trim(), 50);
  const accountId = (await new sql.Request(tx)
    .input('AccountID', sql.Int, 0).input('AccountGroupID', sql.Int, t.group).input('AccountHeadID', sql.Int, t.head)
    .input('AccountSubHeadID', sql.Int, t.sub).input('AccountCode', sql.VarChar(13), accountCode)
    .input('AccountName', sql.VarChar(100), name).input('AccountType', sql.VarChar(20), t.accType)
    .input('IsActive', sql.Bit, 1).input('AccountNoteID', sql.Int, null).input('AccountBudget', sql.Float, 0)
    .execute('dbo.usp_Account_InsertUpdate')).recordset[0];
  const newAccountId = Number(Object.values(accountId)[0]);

  const px = (await new sql.Request(tx).input('t', t.partyType).query(`
    SELECT ISNULL(MAX(PartyCode),'') AS pc, ISNULL(MAX(MemNo),'') AS mn FROM dbo.Party WITH (UPDLOCK, HOLDLOCK) WHERE PartyTypeID=@t`)).recordset[0];
  const partyCode = `${t.prefix}-${nextNum(px.pc, 4)}`;
  const memNo = '00' + String(t.partyType) + nextNum(String(px.mn).slice(3), 3);
  const d = new Date(), pad = n => String(n).padStart(2, '0');
  const barcode = clip(memNo + pad(d.getDate()) + pad(d.getMonth() + 1) + d.getFullYear(), 15);
  const partyRow = (await new sql.Request(tx)
    .input('PartyID', sql.Int, 0).input('AccountID', sql.Int, newAccountId).input('PartyTypeID', sql.Int, t.partyType)
    .input('PartyCode', sql.VarChar(50), partyCode).input('PartyName', sql.VarChar(50), name)
    .input('ContactPerson', sql.VarChar(35), '').input('Phone1', sql.VarChar(15), clip(p.phone || '0', 15))
    .input('Phone2', sql.VarChar(15), '').input('FaxNo', sql.VarChar(15), '').input('Address1', sql.VarChar(100), '')
    .input('Address2', sql.VarChar(100), '').input('Email', sql.VarChar(50), '').input('STNO', sql.VarChar(50), '')
    .input('NTNNO', sql.VarChar(50), '').input('City', sql.VarChar(50), '').input('MemNo', sql.VarChar(6), memNo)
    .input('RefNo', sql.VarChar(10), '').input('CNIC', sql.VarChar(15), '').input('Barcode', sql.VarChar(15), barcode)
    .input('CreditLimit', sql.Float, 0).input('OpenningBalance', sql.Float, 0).input('Discount', sql.Float, 0)
    .input('AreaID', sql.Int, 0).input('SaleRate', sql.VarChar(20), t.partyType === 1 ? 'RT' : '')
    .input('PartyUrduName', sql.NVarChar(200), '')
    .execute('dbo.usp_Party_InsertUpdate')).recordset[0];
  return { partyId: Number(Object.values(partyRow)[0]), accountId: newAccountId, accountCode };
}

async function posUpdateParty(pool, posPartyId, p) {
  const cur = (await pool.request().input('id', posPartyId).query('SELECT * FROM dbo.Party WHERE PartyID=@id')).recordset[0];
  if (!cur) return false;
  const name = clip(String(p.name).trim(), 50);
  await pool.request().input('id', posPartyId).input('n', sql.VarChar(50), name).input('ph', sql.VarChar(15), clip(p.phone || cur.Phone1 || '0', 15))
    .query('UPDATE dbo.Party SET PartyName=@n, Phone1=@ph WHERE PartyID=@id');
  await pool.request().input('a', cur.AccountID).input('n', sql.VarChar(100), name)
    .query('UPDATE dbo.Account SET AccountName=@n WHERE AccountID=@a');
  return true;
}

async function posRemoveParty(pool, posPartyId) {
  const cur = (await pool.request().input('id', posPartyId).query('SELECT PartyID, AccountID FROM dbo.Party WHERE PartyID=@id')).recordset[0];
  if (!cur) return 'gone';
  const used = (await pool.request().input('a', cur.AccountID).query('SELECT COUNT(*) AS n FROM dbo.VoucherDetail WHERE AccountID=@a')).recordset[0].n;
  if (used > 0) {
    await pool.request().input('a', cur.AccountID).query('UPDATE dbo.Account SET IsActive=0 WHERE AccountID=@a');
    return 'inactive';
  }
  await pool.request().input('PartyID', sql.Int, posPartyId).execute('dbo.usp_Party_Delete');
  return 'deleted';
}

// ---------- POS: vouchers ----------
// lines: [{accountId, debit, credit, desc}]
// ⚡ tez raasta + poora sync saath chal sakte hain -> POS mein voucher aik waqt mein aik hi likha jaye (code / number takrao na)
let pwvLock = Promise.resolve();
function posWriteVoucher(pool, o) { const p = pwvLock.then(() => posWriteVoucherRaw(pool, o)); pwvLock = p.catch(() => {}); return p; }
async function posWriteVoucherRaw(pool, { voucherId = 0, type, date, remarks, marker, lines }) {
  const tx = new sql.Transaction(pool);
  await tx.begin();
  try {
    const now = new Date();
    const vdate = new Date(`${date}T${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:00`);
    const note = voucherId
      ? null
      : `Created By:Blue Khata app On:${now.toLocaleString('en-US')} at PC:${os.hostname()} [app:${marker}]`;
    const req = new sql.Request(tx)
      .input('VoucherID', sql.Int, voucherId).input('BranchID', sql.Int, BRANCH_ID)
      .input('VoucherCode', sql.VarChar(20), '').input('VoucherDate', sql.DateTime, vdate)
      .input('VoucherType', sql.VarChar(10), type).input('DocumentType', sql.VarChar(10), type)
      .input('DocumentNo', sql.Int, 0).input('VoucherStatusID', sql.Int, 1)
      .input('VoucherDesc', sql.VarChar(500), '').input('CreatedOn', sql.DateTime, now)
      .input('CreatedBy', sql.Int, CREATED_BY).input('UpdatedOn', sql.DateTime, voucherId ? now : null)
      .input('UpdatedBy', sql.Int, voucherId ? CREATED_BY : null).input('PostedOn', sql.DateTime, vdate)
      .input('PostedBy', sql.Int, CREATED_BY).input('ChequeDate', sql.DateTime, vdate)
      .input('ChequeNo', sql.VarChar(20), '').input('VoucherRemarks', sql.VarChar(500), clip(remarks, 500))
      .input('PartyID', sql.Int, null).input('IsPresented', sql.Bit, 0).input('YearID', sql.Int, null);
    if (voucherId) {
      const old = (await new sql.Request(tx).input('id', voucherId).query('SELECT SystemNote FROM dbo.Voucher WHERE VoucherID=@id')).recordset[0];
      req.input('SystemNote', sql.VarChar(8000), clip((old?.SystemNote || '') + `\r\nModified By:Blue Khata app On:${now.toLocaleString('en-US')}`, 8000));
    } else {
      req.input('SystemNote', sql.VarChar(8000), note);
    }
    const v = (await req.execute('dbo.usp_Voucher_InsertUpdate')).recordset[0];
    const id = v.VoucherID;
    await new sql.Request(tx).input('VoucherID', sql.Int, id).execute('dbo.usp_VoucherDetail_DeleteByVoucherID');
    for (const l of lines) {
      await new sql.Request(tx)
        .input('VoucherDetailID', sql.Int, 0).input('VoucherID', sql.Int, id).input('CostCenterID', sql.Int, 0)
        .input('AccountID', sql.Int, l.accountId).input('Description', sql.VarChar(500), clip(l.desc, 500))
        .input('Debit', sql.Float, l.debit).input('Credit', sql.Float, l.credit)
        .execute('dbo.usp_VoucherDetail_InsertUpdate');
    }
    await tx.commit();
    return { voucherId: id, code: v.VoucherCode };
  } catch (e) {
    await tx.rollback().catch(() => {});
    throw e;
  }
}
// POS se aaye (do line wale) voucher mein sirf raqam / tareekh / note badlo — accounts wahi rahen
async function posEditSimple(pool, voucherId, partyAccountId, amount, date, note) {
  const lines = (await pool.request().input('id', voucherId).query('SELECT * FROM dbo.VoucherDetail WHERE VoucherID=@id')).recordset;
  if (lines.length !== 2) throw Error('Is voucher mein 2 se zyada lines hain — POS mein hi badlein');
  const tx = new sql.Transaction(pool);
  await tx.begin();
  try {
    for (const l of lines) {
      const mine = l.AccountID === partyAccountId;
      await new sql.Request(tx).input('id', l.VoucherDetailID)
        .input('d', sql.Float, l.Debit > 0 ? amount : 0).input('c', sql.Float, l.Credit > 0 ? amount : 0)
        .input('t', sql.VarChar(500), mine ? clip(note, 500) : l.Description)
        .query('UPDATE dbo.VoucherDetail SET Debit=@d, Credit=@c, Description=@t WHERE VoucherDetailID=@id');
    }
    const now = new Date();
    await new sql.Request(tx).input('id', voucherId).input('dt', sql.VarChar(10), date).input('now', sql.DateTime, now)
      .input('n', sql.VarChar(200), `\r\nModified By:Blue Khata app On:${now.toLocaleString('en-US')}`)
      .query(`UPDATE dbo.Voucher SET VoucherDate = DATEADD(day, DATEDIFF(day, CAST(VoucherDate AS date), CAST(@dt AS date)), VoucherDate),
        UpdatedOn=@now, UpdatedBy=${CREATED_BY}, SystemNote = ISNULL(SystemNote,'') + @n WHERE VoucherID=@id`);
    await tx.commit();
  } catch (e) { await tx.rollback().catch(() => {}); throw e; }
}

async function posDeleteVoucher(pool, voucherId) {
  const tx = new sql.Transaction(pool);
  await tx.begin();
  try {
    await new sql.Request(tx).input('VoucherID', sql.Int, voucherId).execute('dbo.usp_VoucherDetail_DeleteByVoucherID');
    await new sql.Request(tx).input('VoucherID', sql.Int, voucherId).execute('dbo.usp_Voucher_Delete');
    await tx.commit();
  } catch (e) { await tx.rollback().catch(() => {}); throw e; }
}

// ---------- app mein entry par POS ka haal ----------
// v9 (2026-09-20): entry POS mein na ja sake to wajah entry par likh do (app "POS mein nahi bani: ..." dikhati hai)
async function noteSkip(e, base, isTransfer, msg) {
  const fromPos = String(e.id).startsWith('posv-') || String(e.transferId || '').startsWith('posv');
  if (fromPos || base.deleted || ms(base.createdAt) < ENABLED_AT) return;
  const ids = isTransfer ? [`transfer-${e.transferId}-out`, `transfer-${e.transferId}-in`] : [e.id];
  if (ids.every(id => (app.get(id) || {}).posError === msg)) return;
  log('POS mein nahi bhej sakta: ' + msg);
  await markApp(ids, { posError: msg });
}
const nameOf = id => String((app.get(id) || {}).name || id);
const notInPos = id => nameOf(id) + ' POS mein nahi hai — Account edit > POS mein bhi banao';

async function markApp(ids, fields) {
  if (DRY) return;
  for (const id of ids) {
    if (!app.has(id)) continue;
    await khata.doc(id).set(fields, { merge: true });
    app.set(id, { ...app.get(id), ...fields });
  }
}
// 2026-11-27 (z): 🩹 VOUCHER NUMBER WAPAS — POS mein voucher bana (link mein code) magar app entry par posCode mit gaya (baad ki kisi app save ne
//   poora doc likha) = app 'POS mein nahi' dikhati thi (Waleed 6,00,000 CPV-2829, 26 Nov — malik ne 📤 dabaya, PC ne 'pehle se' kaha).
//   Ab har chakkar + 📤 par link ka number wapas — sirf jab app par khali ho. Voucher KABHI dobara nahi banta, sirf nishan.
let fixWin = 0, fixCnt = 0;   // pehli dafa purani kai entries hon to ek minute mein 60 tak (sync na ruke); 📤 par hadd nahi
async function fixCode(docIds, link, why) {
  const code = String(link?.code || '').trim(); if (DRY || !code || !link.voucherId || link.deleted) return false;
  const miss = docIds.filter(id => app.has(id) && !app.get(id).deleted && !String(app.get(id).posCode || '').trim());
  if (!miss.length) return false;
  if (why !== '📤') { if (Date.now() - fixWin > 60000) { fixWin = Date.now(); fixCnt = 0; } if (fixCnt >= 60) return false; fixCnt += miss.length; }
  await markApp(miss, { posCode: code, posError: null });
  log(`🩹 ${code}: app entry par voucher number wapas likha (${why}) · ${miss.length} entry`);
  return true;
}

// ---------- rasid (v8: seedha TM-T88IV par, sale rasid jaisi — notepad ke baghair) ----------
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const ascii = s => String(s ?? '').replace(/[^\x20-\x7e]/g, '').replace(/\s+/g, ' ').trim();   // printer Urdu nahi chhapta
function wrap(t, W) {
  const out = []; let cur = '';
  for (const w of ascii(t).split(' ')) {
    if (!w) continue;
    if ((cur ? cur.length + 1 : 0) + w.length <= W) cur = cur ? cur + ' ' + w : w;
    else { if (cur) out.push(cur); cur = w.length > W ? w.slice(0, W) : w; }
  }
  if (cur) out.push(cur);
  return out;
}
// 2026-10-02: larke ki CASH purchase jo POS ke purchase bill se juri ho = us bill ki CASH ADAYGI (app mein payment jaisi, POS mein CPV)
const CASH_LINK_FROM = '2026-09-20';
const CASH_ALWAYS_FROM = '2026-12-25';   // (al) is din se har cash purchase = payment, bill juri ho ya na ho (app model.js jaisa — ek badlo to dono + kh-wa / hz-card / raat-report)
const cashHasBill = e => (Array.isArray(e.posBillIds) && e.posBillIds.length > 0) || !!e.posBill;
const cashPays = e => e.kind === 'purchaseCash' && !e.deleted && (String(e.date || '') >= CASH_ALWAYS_FROM || (String(e.date || '') >= CASH_LINK_FROM && cashHasBill(e)));
// (al) cash purchase -> POS ka CPV: note aakhir mein pakka (bill baad mein jure to voucher dobara na likha jaye)
const cashBase = e => ({ ...e, kind: 'payment', note: (String(e.note || '').trim() ? String(e.note).trim() + ' · ' : '') + (String(e.date || '') >= CASH_ALWAYS_FROM ? 'Cash purchase' : 'Cash purchase (POS bill)') });
function appBalance(partyId, skip) {   // 2026-10-09: skip = in entries ke baghair (parchi ka "Sabqa baqaya")
  const p = app.get(partyId);
  let b = p?.opening || 0;
  for (const e of app.values()) {
    if (e.type !== 'entry' || e.deleted || e.partyId !== partyId) continue;
    if (skip && skip.has(e.id)) continue;
    if (['credit', 'payment'].includes(e.kind) || cashPays(e)) b += e.amount;
    else if (['borrow', 'collection'].includes(e.kind)) b -= e.amount;
  }
  return b;
}
// 2026-10-12: raqam LAFZON mein (Pakistani lakh / crore) — HBL parchi par (malik: "lambe lafzo main")
function inWords(rs) {
  let n = Math.floor(Math.abs(Number(rs) || 0)); if (!n) return 'Rupees Zero Only';
  const a = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
  const t = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
  const two = x => x < 20 ? a[x] : t[Math.floor(x / 10)] + (x % 10 ? ' ' + a[x % 10] : '');
  const three = x => (x >= 100 ? a[Math.floor(x / 100)] + ' Hundred' + (x % 100 ? ' ' : '') : '') + (x % 100 ? two(x % 100) : '');
  const parts = [], cr = Math.floor(n / 1e7); n %= 1e7; const lk = Math.floor(n / 1e5); n %= 1e5; const th = Math.floor(n / 1e3); n %= 1e3;
  if (cr) parts.push((cr > 999 ? inWords(cr).replace(/^Rupees | Only$/g, '') : three(cr)) + ' Crore'); if (lk) parts.push(two(lk) + ' Lakh'); if (th) parts.push(two(th) + ' Thousand'); if (n) parts.push(three(n));
  return 'Rupees ' + parts.join(' ') + ' Only';
}
// 2026-10-14: 🔤 voucher par URDU — malik: "jitna bhi print … urdu bhi saath". Party ka Urdu naam blueAccess/urduParties (app: 🖨 Print setting),
//   pid na ho (POS se dobara print) to app ke khaton mein naam se. Setting printConfig.urduSlip. Urdu wali parchi nt-parchi worker se (tasveer).
const UR_TITLE = { 'TRANSFER VOUCHER': 'ٹرانسفر واؤچر', 'CASH PAYMENT VOUCHER': 'رقم دی گئی', 'CASH RECEIPT VOUCHER': 'رقم وصول ہوئی', 'UDHAR SALE VOUCHER': 'ادھار سیل', 'KHARCHA VOUCHER': 'خرچہ', 'PURCHASE - CASH': 'خریداری — نقد', 'PURCHASE - UDHAR': 'خریداری — ادھار', 'BANK PAYMENT VOUCHER': 'بینک سے ادائیگی', 'BANK RECEIPT VOUCHER': 'بینک میں وصولی' };
const nameKey = t => String(t || '').toLowerCase().replace(/[^a-z0-9]/g, '');
function urPartyOf(l) {
  if (!UR.isOn() || !l) return '';
  let ur = l.pid ? UR.party(l.pid) : '';
  if (!ur && l.name) { const k = nameKey(l.name); if (k) for (const r of app.values()) if (r && r.type === 'party' && !r.deleted && nameKey(r.name) === k) { ur = UR.party(r.id); if (ur) break; } }
  return ur;
}
// 2026-10-16: 🔠 BARA NAAM + BARI RAQAM (malik: "Arman palydar 500 bara ho, baqi lafz chhote — galle wala banda paise de de").
//   Party ka naam 2 guna (English) + Urdu 60px, raqam 3 guna; voucher no / tareekh / sabqa / ab baqaya chhote (Font B).
//   Setting blueAccess/printConfig.bigSlip (default ON; app: 🖨 Print setting). Band = purani parchi. HBL parchi wahi purani.
let BIG_SLIP = true;
// 2026-10-17: 💵 PAYMENT DE DO / COPY (malik: "purchase cash ka koi bhi print dobara print karne se waisa nahi hoga jis par likha ho
//   payment de do bara sa"). Cash purchase (PURCHASE - CASH, ya POS bill se juri cash purchase ka CPV) ki PEHLI parchi = bara
//   "ادائیگی کر دیں · PAYMENT DE DO" — galla isi se paise de. Dobara print (aur har CPV ki dobara) = bara "کاپی — ادائیگی نہیں ·
//   COPY - PAYMENT NAHI". Pehli parchi chhapi hi nahi thi (posPrintedAt nahi) to agli = pehli. printConfig.payDo (default ON).
let PAY_DO = true;
const payMark = (pay, ur, big, C) => {   // pay 'do' | 'copy' | 'nocash' — ulta (kala) bara patta + Urdu
  if (pay !== 'do' && pay !== 'copy' && pay !== 'nocash') return [];
  const GS = '\x1d', rv = t => GS + 'B\x01' + t + GS + 'B\x00', o = [''];
  if (pay === 'nocash') { if (UR.isOn()) o.push(UR.line('بینک / کھاتے سے — گلے سے پیسے نہیں', 50, 1)); o.push(C + rv(big(' BANK / KHATE SE ')), C + rv(big(' GALLE SE NAHI ')), ''); return o; }   // 2026-10-23: 🏦 bank / khate wala kharcha
  if (UR.isOn()) o.push(UR.line(pay === 'do' ? 'ادائیگی کر دیں' : 'کاپی — ادائیگی نہیں', pay === 'do' ? 64 : 50, 1));
  o.push(C + rv(big(pay === 'do' ? ' PAYMENT DE DO ' : ' COPY-PAYMENT NAHI ')), '');
  return o;
};
// 2026-10-18: 📅 BARI TAREEKH (malik: "ya bill kal ki date ka hai — upar likha ho bara sa aur neeche"). Voucher ki tareekh upar aur neeche 2 guna;
//   aaj ka nahi to kala patta "KAL KA BILL" / "N DIN PURANA" + Urdu. Print ka waqt ALAG ("Print: 18-Oct 12:50 pm") — pehle voucher ki tareekh ke
//   saath aaj ka waqt chhapta tha (17-Oct 12:50 pm = dhoka).
function dateInfo(date, now = new Date()) {
  const d = /^\d{4}-\d{2}-\d{2}$/.test(String(date)) ? new Date(date + 'T00:00:00') : new Date(date);
  if (isNaN(d)) return null;
  const d0 = new Date(d.getFullYear(), d.getMonth(), d.getDate()), n0 = new Date(now.getFullYear(), now.getMonth(), now.getDate()), age = Math.round((n0 - d0) / 864e5);
  return { age, txt: `${String(d.getDate()).padStart(2, '0')} ${MON[d.getMonth()].toUpperCase()} ${d.getFullYear()}` };
}
const printStamp = (now = new Date()) => { const hh = now.getHours() % 12 || 12; return `Print: ${String(now.getDate()).padStart(2, '0')}-${MON[now.getMonth()]} ${hh}:${String(now.getMinutes()).padStart(2, '0')} ${now.getHours() < 12 ? 'am' : 'pm'}`; };
const dateMark = (date, big, C, where) => {   // where 'top' | 'bot'
  const I = dateInfo(date); if (!I) return [];
  const GS = '\x1d', rv = t => GS + 'B\x01' + t + GS + 'B\x00', o = [];
  if (UR.isOn() && UR.dateLine) o.push(UR.dateLine(date, 56));   // 2026-10-20: 📅 Urdu tareekh bari (آج — ۲۰ اکتوبر ۲۰۲۶ / کل کا بل — … / N دن پرانا — …) upar + neeche
  if (I.age === 0) { o.push(C + big('AAJ - ' + I.txt)); return o; }
  const tag = I.age === 1 ? 'KAL KA BILL' : I.age > 1 ? I.age + ' DIN PURANA' : 'AAGE KI TAREEKH';
  if (where === 'top') o.push(C + rv(big(' ' + tag + ' ')));
  o.push(C + big(I.txt));
  if (where === 'bot') o.push(C + rv(' ' + tag + ' '));
  return o;
};
// 2026-12-31: 🧻 CHHOTI PARCHI (nt-lay ki qatarein) — malik ki photo: 'paper BHT zyaya ho Raha ha .... Paper Ka zaya Hona Kam kr do' + namoona 1 'Chhoti, bina dastakhat'.
//   Naam, raqam, sabqa / ab baqaya ki likhai WAHI naap; hata: dohra unwan (…VOUCHER), dohri tareekh (AAJ - 31 DEC + Tareekh:), barcode (app mein koi nahi parhta), 'Tafseel:' lafz, khali lines, dohri patti.
//   Dastakhat SIRF paisa dene wali parchi par. Rahi: KAL KA BILL / N DIN PURANA patti, PAYMENT DE DO / COPY / GALLE SE NAHI, (Dobara print), samaan + bill ki tasveer. nt-lay na mile = purani parchi (receiptBig0 / purani bank).
const V_BIG = { 'CASH RECEIPT VOUCHER': ['RAQAM WASOOL HUI', 'رقم وصول ہوئی'], 'CASH PAYMENT VOUCHER': ['RAQAM DI GAYI', 'رقم دی گئی'], 'UDHAR SALE VOUCHER': ['UDHAR SALE', 'ادھار سیل'], 'UDHAR PURCHASE VOUCHER': ['UDHAR PURCHASE', 'ادھار خریداری'],
  'KHARCHA VOUCHER': ['KHARCHA', 'خرچہ'], 'PURCHASE - CASH': ['PURCHASE - CASH', 'خریداری نقد'], 'PURCHASE - UDHAR': ['PURCHASE - UDHAR', 'خریداری ادھار'], 'TRANSFER VOUCHER': ['TRANSFER', 'ٹرانسفر'],
  'BANK PAYMENT VOUCHER': ['BANK PAYMENT', 'بینک سے ادائیگی'], 'BANK RECEIPT VOUCHER': ['BANK RECEIPT', 'بینک میں وصولی'] };
const V_LAB = ['wasool kiye', 'diye', 'udhar', 'kharcha diya', 'bank / khate se', 'maal liya (udhar)', 'cash diya (maal liya)', 'udhar maal liya'];   // yeh label unwan mein aa chuke
const vKit = date => {   // dono parchiyon ke saanjhe hisse
  const ESC = '\x1b', GS = '\x1d', C = ESC + 'a\x01', L = ESC + 'a\x00', W = PRINT_WIDTH, now = new Date();
  const k = { ESC, GS, C, L, W, big: t => ESC + '!\x38' + t + ESC + '!\x00', bold: t => ESC + 'E\x01' + t + ESC + 'E\x00', rv: t => GS + 'B\x01' + t + GS + 'B\x00', on: UR.isOn(),
    n: v => Number(v || 0).toLocaleString('en-US', { maximumFractionDigits: 2 }), lr: (a, b) => { a = String(a); b = String(b); return (a + ' '.repeat(Math.max(1, W - a.length - b.length))).slice(0, Math.max(0, W - b.length)) + b; },
    I: dateInfo(date, now), ps: printStamp(now).replace('Print: ', '') };
  k.ud = k.on && k.I && UR.dateUr ? UR.dateUr(date, now).t : ''; k.dt = k.I ? k.I.txt : String(date || '');
  k.bar = () => UR.lay({ k: 2, h: 5, g: 8, x: '-'.repeat(W) });
  k.mid = (t, px, sx, sy, x, o = {}) => UR.lay({ g: 8, ...(o.g != null ? { g: o.g } : {}), c: [{ c: 2, t, px, sx, sy, mx: o.mx, mn: o.mn }], ...(o.xu ? { xu: [t, Math.round(px * 0.9)] } : {}), x });
  k.ur = (t, px, o = {}) => t && k.on ? [UR.lay({ g: o.g != null ? o.g : 8, c: [{ c: 2, t, px, mn: Math.round(px * 0.7) }], xu: [t, px] })] : [];
  k.dob = () => UR.lay({ inv: 1, h: 38, g: 8, c: [{ c: 2, t: 'DOBARA PRINT', px: 21, sx: 1.4, sy: 1.2 }], x: C + k.rv(' DOBARA PRINT ') });   // chhoti parchi mein nayi aur dobara ek jaisi na lagein
  k.lab = (l, many3) => { const t = String(l.label || '').toUpperCase() + (many3 ? '  Rs.' + k.n(l.amount) : ''); return k.mid(t, 21, 1, 1, C + k.bold(t), { g: 6 }); };
  k.old = () => !k.I || k.I.age === 0 ? [] : [UR.lay({ inv: 1, h: 48, g: 8, c: [{ t: k.I.age === 1 ? 'KAL KA BILL' : k.I.age > 1 ? k.I.age + ' DIN PURANA' : 'AAGE KI TAREEKH', px: 21, sx: 1.6, sy: 1.8, mx: 1 }, { c: 1, t: k.dt, px: 21, sx: 1.4, sy: 1.8, mx: 1 }], x: C + k.rv(k.big(' ' + (k.I.age === 1 ? 'KAL KA BILL' : k.I.age > 1 ? k.I.age + ' DIN PURANA' : 'AAGE KI TAREEKH') + ' ')) })];
  k.nm = l => /[\u0600-\u06ff]/.test(String(l.name || '')) && !/[a-z]/i.test(String(l.name || '')) ? '' : ascii(l.name);   // '… 2' = akela hindsa naam nahi
  k.name = l => { const nm = k.nm(l).toUpperCase(), ur = urPartyOf(l) || (nm ? '' : String(l.name || '').trim());   // naam sirf Urdu mein ho to wohi chhape
    return [...(nm ? [UR.lay({ g: 8, c: [{ c: 2, t: nm, px: 21, sx: 2, sy: 2, mx: 1.7, mn: 21 }], x: wrap(nm, Math.floor(W / 2)).slice(0, 3).map(x => C + k.big(x.trim())).join('\r\n') })] : []), ...(ur ? [UR.lay({ g: 8, c: [{ c: 2, t: ur, px: 48, mn: 34 }], xu: [ur, 48], x: nm ? '' : C + '(NAAM URDU MEIN)' })] : [])]; };
  k.note = (note, px, lab, now0) => { const t = String(note || '').replace(/\s+/g, ' ').trim(); if (!t) return [];
    const a0 = ascii(t), as = !a0 ? '' : /[a-z]/i.test(a0) ? (k.on ? a0 : 'Tafseel: ' + a0) : /[\u0600-\u06ff]/.test(t) ? '' : 'Tafseel: ' + a0;   // akele hindse bina naam ke raqam lagte hain
    const en = as ? UR.lay({ g: 8, c: [{ t: as, px: as.length > 84 ? 17 : 21, mn: 17 }], x: wrap(as, W).map((z, i) => (i ? '' : L) + z).join('\r\n') }) : '';
    if (now0) { const u = k.on ? (/[a-z]/i.test(t) ? UR.roman2ur(t.slice(0, 160)) : t.slice(0, 160)) : ''; return [...(/[\u0600-\u06ff]/.test(u) ? k.ur(lab + ': ' + u, px, { g: 6 }) : []), en].filter(Boolean); }   // bank: bina AI foran
    return [...(/[a-z\u0600-\u06ff]/i.test(t) ? [UR.lay({ g: 6, nt: { t, px, lab, c: 2, mn: 32 }, x: '' })] : []), en].filter(Boolean); };
  return k;
};
function receiptN({ title, code, date, lines, note, copy, pay }) {
  const k = vKit(date), { C, L, n } = k, many = lines.length > 1, T = V_BIG[title] || [title, ''], one = lines[0] || {}, out = [k.ESC + '@' + L];
  out.push(UR.lay({ g: 8, s: 8, c: [{ t: 'NOOR TRADERS', px: 21, w: 200 }, { t: SHOP_PHONE, px: 19, w: 200 }, { c: 1, t: k.ud || k.dt, px: k.ud ? 40 : 21, sx: k.ud ? 1 : 1.5, sy: k.ud ? 1 : 2, w: 340, mn: 26 }], x: C + k.bold('NOOR TRADERS') + '  ' + SHOP_PHONE + '\r\n' + C + k.big((k.I && k.I.age === 0 ? 'AAJ - ' : '') + k.dt) }));
  out.push(...k.old());
  for (const l of lines) { if (many) out.push(k.lab(l, lines.length > 2)); out.push(...k.name(l)); }
  out.push(k.bar());
  out.push(k.mid(T[0], 21, 2, 2, C + k.big(T[0]), { mx: 1.1, g: 6 }));
  if (!many && one.label && !V_LAB.includes(String(one.label).toLowerCase())) out.push(k.mid(String(one.label).toUpperCase(), 21, 1, 1, C + k.bold(String(one.label).toUpperCase())));
  if (copy && pay !== 'copy') out.push(k.dob());
  else if (copy) out.push(k.mid('(Dobara print)', 21, 1, 1, C + '(Dobara print)'));
  if (pay === 'do') out.push(...k.ur('ادائیگی کر دیں', 51), UR.lay({ inv: 1, h: 58, g: 8, c: [{ c: 2, t: 'PAYMENT DE DO', px: 21, sx: 2, sy: 2 }], x: C + k.rv(k.big(' PAYMENT DE DO ')) }));
  else if (pay === 'copy') out.push(...k.ur('کاپی: ادائیگی نہیں', 45), UR.lay({ inv: 1, h: 58, g: 8, c: [{ c: 2, t: 'COPY-PAYMENT NAHI', px: 21, sx: 2, sy: 2 }], x: C + k.rv(k.big(' COPY-PAYMENT NAHI ')) }));
  else if (pay === 'nocash') out.push(...k.ur('بینک / کھاتے سے: گلے سے پیسے نہیں', 40), UR.lay({ inv: 1, h: 58, g: 8, c: [{ t: 'BANK / KHATE SE', px: 21, sx: 1.35, sy: 2 }, { c: 1, t: 'GALLE SE NAHI', px: 21, sx: 1.35, sy: 2 }], x: C + k.rv(k.big(' BANK / KHATE SE ')) + '\r\n' + C + k.rv(k.big(' GALLE SE NAHI ')) }));
  else out.push(...k.ur(T[1], 45));
  const total = 'Rs.' + n(Math.max(0, ...lines.map(l => Number(l.amount) || 0)));
  out.push(k.mid(total, 21, 3, 3, C + k.GS + '!' + (total.length <= 14 ? '\x22' : '\x11') + k.bold(total) + k.GS + '!\x00', { mx: 1.9, g: 10 }), k.bar());
  let bq = 0;
  for (const l of lines) {   // sabqa + ab baqaya: do guna oonche; do party hon to naam saath
    const who = many ? (k.nm(l) || String(l.label || '').split(' ')[0].toUpperCase() || 'Party').slice(0, 20) + ' ' : '', bk = many ? '' : ' baqaya', side = v => (v > 0 ? 'Lene ' : v < 0 ? 'Dene ' : '') + 'Rs.' + n(Math.abs(v)), tall = t => k.ESC + '!\x18' + t + k.ESC + '!\x00';
    const pair = (a, b) => { bq++; out.push(UR.lay({ g: 8, s: 4, c: [{ t: a, px: 21, sy: 2 }, { c: 1, t: b, px: 21, sy: 2 }], x: a.length + b.length + 3 <= k.W ? L + tall(k.lr(' ' + a, b + ' ')) : L + tall(' ' + a.slice(0, k.W - 2)) + '\r\n' + tall(k.lr('', b + ' ')) })); };
    if (l.before != null) pair(who + 'Sabqa' + bk + ':', side(Number(l.before) || 0));
    if (l.after != null) { const a = Number(l.after) || 0; pair(who + 'Ab' + bk + ' ' + (a > 0 ? 'LENE' : a < 0 ? 'DENE' : 'BARABAR') + ':', 'Rs.' + n(Math.abs(a))); }
  }
  if (bq) out.push(k.bar());
  out.push(...k.note(note, 42, 'تفصیل'));
  out.push(UR.lay({ g: 2, c: [{ t: ascii(code), px: 21 }, { c: 1, t: 'Print ' + k.ps, px: 21 }], x: L + k.lr(ascii(code), 'Print ' + k.ps) }));
  if ((title === 'CASH PAYMENT VOUCHER' || title === 'PURCHASE - CASH') && pay !== 'copy') out.push(UR.lay({ k: 3, h: 58, c: [{ c: 1, t: k.on ? 'دستخط:' : 'Dastakhat', px: k.on ? 28 : 21 }], x: '\r\n' + L + 'Dastakhat: ______________________' }));
  out.push(k.GS + 'V\x42\x00');
  return out.join('\r\n');
}
function bankN({ code, date, lines, note, copy, bank }) {   // 🏦 HBL / Alfalah: baqaya nahi (malik 7 Nov), raqam lafzon mein (malik 12 Oct)
  const k = vKit(date), { C, L, n } = k, many = lines.length > 1, out = [k.ESC + '@' + L], BK = bank.bk === 'ALFALAH' ? 'ALFALAH' : 'HBL', go = bank.dir === 'out';
  const hE = BK + (go ? ' SE PAISE GAYE' : ' MEIN PAISE AAYE'), hU = (BK === 'ALFALAH' ? 'الفلاح' : 'ایچ بی ایل') + (go ? ' سے پیسے گئے' : ' میں پیسے آئے'), tall = t => k.ESC + '!\x18' + t + k.ESC + '!\x00';
  out.push(UR.lay({ g: 8, c: [{ y: 'v', t: BK, px: 21, sx: BK === 'HBL' ? 3 : 1.6, sy: BK === 'HBL' ? 2.6 : 2.2, w: 190 }, { c: 1, t: k.ud || k.dt, px: k.ud ? 38 : 21, sx: k.ud ? 1 : 1.5, sy: k.ud ? 1 : 2, w: BK === 'HBL' ? 350 : 290, mn: 24 }], x: C + k.rv(k.big(' ' + BK + ' ')) + '\r\n' + C + k.dt }));
  if (k.I && k.I.age !== 0 && !k.on) out.push(...k.old());
  out.push(k.on ? UR.lay({ g: 8, c: [{ c: 2, t: hU, px: 42, mn: 30 }], xu: [hU, 40], x: L + tall(' ' + hE) }) : k.mid(hE, 21, 1.35, 2, L + tall(' ' + hE), { mx: 1 }));
  if (copy) out.push(k.dob());
  out.push(k.bar());
  for (const l of lines) { if (many) out.push(k.lab(l, lines.length > 2)); out.push(...k.name(l)); }
  const amt = Math.max(0, ...lines.map(l => Number(l.amount) || 0)), total = 'Rs.' + n(amt), w = inWords(amt);
  out.push(k.mid(total, 21, 3, 3, C + k.GS + '!' + (total.length <= 14 ? '\x22' : '\x11') + k.bold(total) + k.GS + '!\x00', { mx: 1.9 }), k.mid(w, 21, 1, 1, wrap(w, k.W - 2).map(x => C + x.trim()).join('\r\n'), { mn: 18 }), k.bar());
  out.push(...k.note(note, 34, 'تفصیل', true));
  const s = bank.at > 0 ? Math.max(0, Math.round((Date.now() - bank.at) / 1000)) : -1;   // ⏱ entry bante hi parchi tak kitni dair (malik 2 Nov: 'der kahan') — ab waqt ke saath
  const wt = k.ps + (s >= 0 && s < 86400 ? ' (' + s + ' s)' : '');
  out.push(UR.lay({ g: 2, c: [{ t: ascii(code), px: 21 }, { c: 1, t: wt, px: 21 }], x: L + k.lr(ascii(code), wt) }), k.GS + 'V\x42\x00');
  return out.join('\r\n');
}
function receiptBig0({ title, code, date, lines, note, copy, pay }) {
  const W = PRINT_WIDTH, WB = 56;                                  // Font A 42 / Font B 56 akshar (TM-T88IV 80mm)
  const n = v => Number(v || 0).toLocaleString('en-US', { maximumFractionDigits: 2 });
  const rowW = (w, l, r) => { l = String(l); r = String(r); return (l + ' '.repeat(Math.max(1, w - l.length - r.length))).slice(0, w - r.length) + r; };
  const ESC = '\x1b', GS = '\x1d';
  const C = ESC + 'a\x01', L = ESC + 'a\x00';
  const sm = t => ESC + '!\x01' + t + ESC + '!\x00';               // chhota (Font B)
  const smb = t => ESC + '!\x09' + t + ESC + '!\x00';              // chhota mota
  const bold = t => ESC + 'E\x01' + t + ESC + 'E\x00';
  const big2 = t => ESC + '!\x38' + t + ESC + '!\x00';              // 2 guna + mota (naam)
  const huge = t => GS + '!' + (t.length <= 14 ? '\x22' : '\x11') + ESC + 'E\x01' + t + ESC + 'E\x00' + GS + '!\x00';   // 3 guna raqam (lambi ho to 2 guna)
  // 2026-12-05 (y2): malik — "lines ghari black": ‑ ‑ ‑ ki jagah moti kaali patti (GS v 0 tasveer, 512 dots × 5, upar neeche 3 khali). Patti agli line ke SAATH judti hai (alag line = khali feed, kaghaz zyada).
  const BAR = GS + 'v0\x00' + String.fromCharCode(64, 0, 11, 0) + '\x00'.repeat(64 * 3) + '\xff'.repeat(64 * 5) + '\x00'.repeat(64 * 3);
  const hr = BAR, hrB = BAR;
  const bar = c => { c = ascii(c); return c ? GS + 'h\x40' + GS + 'w\x02' + GS + 'H\x00' + GS + 'k\x49' + String.fromCharCode(c.length + 2) + '{B' + c : ''; };
  const d = /^\d{4}-\d{2}-\d{2}$/.test(String(date)) ? new Date(date + 'T00:00:00') : new Date(date);
  const dt = isNaN(d) ? String(date) : `${String(d.getDate()).padStart(2, '0')}-${MON[d.getMonth()]}-${d.getFullYear()}`;
  const now = new Date(), hh = now.getHours() % 12 || 12;
  const tm = `${hh}:${String(now.getMinutes()).padStart(2, '0')} ${now.getHours() < 12 ? 'am' : 'pm'}`;
  const out = [ESC + '@', C + bold('NOOR TRADERS') + sm('  ' + SHOP_PHONE)];
  // 2026-11-13 (u): malik — "party ka naam UPAR aaye, Urdu + English mein — wasooli, kharcha, payment di / li, transfer sab par" (beech wala naam hata — kaghaz kam)
  { const manyT = lines.length > 1;
    for (const l of lines) {
      const nmT = ascii(l.name);
      if (manyT) out.push(C + smb(String(l.label || '').toUpperCase()));
      for (const x of (nmT ? wrap(nmT.toUpperCase(), Math.floor(W / 2)).slice(0, 3) : ['(NAAM URDU MEIN)'])) out.push(C + big2(x.trim()));
      { const ur = urPartyOf(l); if (ur) out.push(UR.line(ur, 60, 1)); }
    }
    out.push(C + hr); }
  out.push(bold(title));
  if (UR.isOn() && UR_TITLE[title]) out.push(UR.line(UR_TITLE[title], 30, 1));
  if (copy) out.push(sm('(Dobara print)'));
  out.push(...payMark(pay, true, big2, C));
  out.push(...dateMark(date, big2, C, 'top'));   // 2026-10-18: 📅 bari tareekh
  out.push(L + sm(rowW(WB, ascii(code), 'Tareekh: ' + dt)), L + sm(rowW(WB, '', printStamp(now))), C + bar(code), L + hr);
  let total = 0; const many = lines.length > 1;
  for (const l of lines) {
    total = Math.max(total, Number(l.amount) || 0);
  }
  if (!many && lines[0]) {   // 2026-11-02: malik — "raqam wasool hui / raqam di gayi — full size"
    const lb = String(lines[0].label || ''), LB = { 'Wasool kiye': ['RAQAM WASOOL HUI', 'رقم وصول ہوئی'], 'Diye': ['RAQAM DI GAYI', 'رقم دی گئی'] }[lb];
    if (LB) { out.push(C + big2(LB[0])); if (UR.isOn()) out.push(UR.line(LB[1], 56, 1)); }
    else out.push(C + smb(lb.toUpperCase()));   // 2026-12-05: upar pehle se patti hai (dohri nahi)
  }
  out.push(C + huge('Rs.' + n(total)), '');
  if (pay === 'copy') out.push(C + smb('*** COPY - IS PAR PAISE NA DEIN ***'), '');
  if (pay === 'nocash') out.push(C + smb('*** GALLE SE PAISE NAHI GAYE ***'), '');   // 2026-10-23
  out.push(L + hr);
  // sabqa + ab baqaya — chhote (Font B), do party hon to naam saath
  for (const l of lines) {
    if (l.before == null && l.after == null) continue;
    const who = many ? (ascii(l.name) || 'Party').slice(0, 20) + ': ' : '';
    const side = v => (v > 0 ? 'Lene ' : v < 0 ? 'Dene ' : '') + 'Rs.' + n(Math.abs(v));
    // 2026-12-05 (y2): malik — "sabqa baqaya ka font bara, nazar aaye": Font A do guna oonchi + moti; lamba ho to naam ek line, raqam daayein agli line (pehle chhoti likhai mein raqam upar wali line par chali jati thi)
    const tall = t => ESC + '!\x18' + t + ESC + '!\x00';
    const pair = (lb, rv) => { lb = ' ' + lb; rv = rv + ' '; return (lb.length + rv.length + 1 <= W) ? [L + tall(rowW(W, lb, rv))] : [L + tall(lb.slice(0, W)), L + tall(rowW(W, '', rv))]; };   // kinare par ek khali (do guna harf kat-ta tha)
    if (l.before != null) out.push(...pair(who + 'Sabqa baqaya:', side(Number(l.before) || 0)));
    if (l.after != null) { const a = Number(l.after) || 0; out.push(...pair(who + 'Ab baqaya ' + (a > 0 ? 'LENE' : a < 0 ? 'DENE' : 'BARABAR') + ':', 'Rs.' + n(Math.abs(a)))); }
  }
  const nl = wrap(note, WB);
  if (nl.length) out.push(hrB, ...(UR.note ? [UR.note(note, 52, 'تفصیل')].filter(Boolean) : []), sm('Tafseel:'), ...nl.map(sm));   // 2026-10-20: 📝 Tafseel Urdu (AI, print se pehle fillNotes)
  out.push(hrB, L + sm('Dastakhat: ______________________'), '');   // 2026-10-27: malik — neeche tareekh NAHI, 'Blue Khata app' + khali lines nahi (kaghaz kam; GS V 66 khud kaatne tak le jata hai)
  out.push(GS + 'V\x42\x00');                                    // kaghaz kaato
  for (let i = out.length - 2; i >= 0; i--) if (String(out[i]).endsWith(BAR) && !String(out[i + 1]).startsWith('\u0001')) { out[i + 1] = out[i] + out[i + 1]; out.splice(i, 1); }   // patti agli SAADI line se jodo (Urdu nishan wali line \u0001 se shuru — us se nahi, warna Urdu na pehchani jaye)
  return out.join('\r\n');
}
// 2026-11-07 (s): 📲 gahak ko WhatsApp parchi — sirf text (wa-out.js bhejta hai). Khata par p.wa (malik ka tick) + mobile zaroori.
function waText({ T, code, date, l, note }) {
  const d = String(date || '').match(/^(\d{4})-(\d{2})-(\d{2})$/), ds = d ? `${d[3]}-${d[2]}-${d[1]}` : String(date || '');
  const n = v => 'Rs ' + Number(v || 0).toLocaleString('en-US', { maximumFractionDigits: 2 });
  const after = Number(l.afterN) || 0;
  const out = ['*NOOR TRADERS*', `${String(l.name || '').trim()}`, `Tareekh: ${ds}`, `${l.label}: ${n(l.amount)}`];
  if (l.before != null) out.push(`Sabqa baqaya: ${n(l.before)}`);
  if (l.after != null) out.push(`Ab baqaya: ${n(l.after)}${after > 0.004 ? ' (aap ke zimme)' : after < -0.004 ? ' (hum ne dene hain)' : ' (hisaab barabar)'}`);
  if (note) out.push(`Tafseel: ${String(note).slice(0, 120)}`);
  if (code) out.push(`Voucher: ${code}`);
  out.push('Shukriya 🙏');
  return out.join('\n');
}
// 2026-12-08 (aa): 📸 gahak ko TASVEER wali parchi (malik: 'picture jaye, SMS nahi · khate ka naam bhi aaye') — wa-a4.ps1 -Mode gahak.
//   Kis ko: Customer khata + sahi mobile; supplier / bank / kharcha / larke ka khata / chhoot / card nahi; p.waOff (khate ke ⋮ se band) nahi. Tick (p.wa) ki zaroorat nahi.
//   Tasveer na bane (PowerShell / Windows nahi) = purani likhai (waText) — kabhi chup nahi.
const waMoney = v => 'Rs ' + Number(v || 0).toLocaleString('en-US', { maximumFractionDigits: 2 });
const waSide = v => (v > 0.004 ? 'aap ke zimme' : v < -0.004 ? 'hum ne dene hain' : 'hisaab barabar');
function waSpec({ code, date, l, note }) {
  const d = String(date || '').match(/^(\d{4})-(\d{2})-(\d{2})$/), ds = d ? `${d[3]}-${d[2]}-${d[1]}` : String(date || '');
  const after = Number(l.afterN) || 0, hasB = l.before != null && l.before !== '', before = Number(l.before) || 0;
  const tone = hasB ? (after <= before ? 'g' : 'r') : (/wasool/i.test(String(l.label || '')) ? 'g' : 'r');
  const lab = /wasool/i.test(String(l.label || '')) ? 'RAQAM WASOOL HUI' : /^diye/i.test(String(l.label || '')) ? 'RAQAM DI GAYI' : String(l.label || 'Raqam').toUpperCase();
  const rows = [];
  if (hasB) rows.push({ k: 'Sabqa baqaya', v: waMoney(Math.abs(before)), c: '' });
  rows.push({ k: 'Ab baqaya', v: waMoney(Math.abs(after)), c: after > 0.004 ? 'r' : after < -0.004 ? 'g' : '' });
  return { W: 900, fonts: { la: 'Arial' }, title: 'NOOR TRADERS', sub: 'Khata ki parchi', name: String(l.name || '').trim().slice(0, 60),
    meta: [ds, code ? 'Voucher ' + code : ''].filter(Boolean).join('   |   '), lab, amt: waMoney(l.amount), tone, rows,
    hint: '(' + waSide(after) + ')', hc: after > 0.004 ? 'r' : after < -0.004 ? 'g' : '', note: note ? 'Tafseel: ' + String(note).replace(/\s+/g, ' ').slice(0, 70) : '', foot: 'Shukriya' };
}
async function waImg(spec) {   // JPEG Buffer | null
  const PS1 = path.join(DIR, 'wa-a4.ps1'), TMP = path.join(DIR, 'wa-tmp');
  if (process.platform !== 'win32' || !fs.existsSync(PS1)) return null;
  try { fs.mkdirSync(TMP, { recursive: true }); } catch {}
  const base = path.join(TMP, 'gahak-' + Date.now() + '-' + Math.random().toString(36).slice(2, 7)), specF = base + '.json', outF = base + '-1.jpg';
  const ps = () => new Promise(res => require('child_process').execFile('powershell.exe', ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-File', PS1, '-Mode', 'gahak', '-Spec', specF, '-Out', base],
    { timeout: 45000, windowsHide: true, maxBuffer: 1 << 20 }, (e, so, se) => res({ out: String(so || ''), err: String(se || (e && e.message) || '') })));
  try {
    for (const q of [84, 66, 50]) {
      fs.writeFileSync(specF, JSON.stringify({ ...spec, q }), 'utf8');
      const r = await ps();
      if (!r.out.includes('OK ') || !fs.existsSync(outF)) { log('📸 gahak ki tasveer nahi bani: ' + (r.out + ' ' + r.err).replace(/\s+/g, ' ').slice(0, 200)); return null; }
      const b = fs.readFileSync(outF); if (b.length <= 850000) return b;
    }
    log('📸 gahak ki tasveer bohat bari — likhai jayegi'); return null;
  } catch (e) { log('📸 gahak ki tasveer: ' + e.message); return null; }
  finally { for (const f of [specF, outF]) { try { fs.unlinkSync(f); } catch {} } }
}
const WA_UD = s => String(s ?? '').replace(/[\u0660-\u0669\u06f0-\u06f9]/g, c => String((c.charCodeAt(0) - 0x660) % 0x90)).replace(/[\u200b-\u200f\u202a-\u202e\u2066-\u2069\ufeff]/g, '');
function waPhOne(t) {
  t = String(t || '').trim(); let d = t.replace(/\D/g, ''); const intl = /^(\+|00)/.test(t);
  if (d.startsWith('00')) d = d.slice(2);
  if (d.length === 13 && d.startsWith('920')) d = '92' + d.slice(3);   // 92-0300… (0 bhi likh diya)
  if (d.length === 12 && d.startsWith('92')) d = '0' + d.slice(2);
  else if (d.length === 10 && d.startsWith('3')) d = '0' + d;
  if (/^03\d{9}$/.test(d)) return d;
  if (intl && /^[1-9]\d{9,12}$/.test(d) && !d.startsWith('92')) return d;   // Saudi 9665… / UAE 9715… (sirf + / 00 ke saath)
  return '';
}
function waPh(raw) {   // v2.456.0: khate ka number kisi bhi shakal mein → 03xxxxxxxxx (ya bahar ka); na bane = ''
  const s = WA_UD(raw); const all = waPhOne(s); if (all) return all;
  for (const x of s.match(/(?<!\d)(?:(?:\+|00)?92[\s.\-()]{0,2}0?|0)?3(?:[\s.\-()]{0,2}\d){9}(?!\d)/g) || []) { const p = waPhOne(x); if (p) return p; }
  for (const x of s.match(/(?:\+|(?<!\d)00)(?:[\s.\-()]{0,2}\d){10,13}(?!\d)/g) || []) { const p = waPhOne(x); if (p) return p; }
  return '';
}
const waBadSeen = new Set();
function waOkParty(p) {
  if (!p || p.deleted || p.waOff || p.active === false) return false;
  if (p.bank || p.kharcha || p.hzc || p.chhoot || p.card || p.ccd || p.loan) return false;
  return p.category !== 'Supplier';
}
async function waQueue(e, T, code, plines, bank) {
  try {
    if (DRY || bank || !e || !e.partyId || !e.id) return;
    const p = app.get(e.partyId); if (!waOkParty(p)) return;
    const to = waPh(p.phone);
    if (!to) { const raw = String(p.phone || '').trim(); if (raw && !waBadSeen.has(p.id || p.name)) { waBadSeen.add(p.id || p.name); log(`📲 WhatsApp tasveer nahi gayi — number adhoora / ghalat: ${p.name} (${raw})`); } return; }
    const ref = biz.collection('waOut').doc(String(e.id));
    try { if ((await ref.get()).exists) return; } catch {}   // pehle ja chuki = tasveer dobara mat banao
    const l = { ...(plines[0] || {}), name: String(p.name || (plines[0] || {}).name || '').trim(), afterN: rupees(appBalance(e.partyId)) };
    const note = String(e.note || '').trim();
    let im = null; try { im = await waImg(waSpec({ code, date: e.date, l, note })); } catch { im = null; }
    const doc = { st: 'new', to, nm: String(p.name || '').slice(0, 40), pid: String(e.partyId), eid: String(e.id), code: String(code || ''), amt: Number(l.amount) || 0, at: Date.now() };
    if (im) { doc.im = im; doc.txt = 'Noor Traders - ' + String(p.name || '').slice(0, 40); } else doc.txt = waText({ T, code, date: e.date, l, note });
    await ref.create(doc);
    log(`📲 WhatsApp parchi queue (${im ? 'tasveer' : 'likhai'}): ${p.name} · ${to} · ${code}`);
  } catch (err) { if (!/already exists/i.test(String(err.message || err))) log('📲 waOut: ' + (err.message || err)); }
}
function receipt({ title, code, date, lines, note, copy, bank, pay }) {
  if (bank) lines = lines.map(l => ({ ...l, before: null, after: null }));   // 2026-11-07 (r): 🏦 bank parchi par Sabqa / Ab baqaya NAHI (malik: "banks ki parchiyon par baqaya jaat nahi")
  if (bank || (!PAY_DO && pay !== 'nocash')) pay = '';   // 2026-10-23: 'nocash' (galle se nahi) payDo band ho tab bhi
  if (UR.lay && (bank || BIG_SLIP)) { try { return bank ? bankN({ code, date, lines, note, copy, bank }) : receiptN({ title, code, date, lines, note, copy, pay }); } catch (e) { log('Chhoti parchi nahi bani (' + e.message + ') — purani shakal'); } }   // 2026-12-31: 🧻
  if (!bank && BIG_SLIP) return receiptBig0({ title, code, date, lines, note, copy, pay });
  const W = PRINT_WIDTH;
  const n = v => Number(v || 0).toLocaleString('en-US', { maximumFractionDigits: 2 });
  const row = (l, r) => { l = String(l); r = String(r); return (l + ' '.repeat(Math.max(1, W - l.length - r.length))).slice(0, W - r.length) + r; };
  const hr = '-'.repeat(W);
  const ESC = '\x1b', GS = '\x1d';
  const C = ESC + 'a\x01', L = ESC + 'a\x00', R = ESC + 'a\x02';
  const big = t => ESC + '!\x30' + t + ESC + '!\x00';          // double height + width
  const tall = t => ESC + '!\x18' + t + ESC + '!\x00';         // bold + double height
  const bold = t => ESC + 'E\x01' + t + ESC + 'E\x00';
  const bar = c => { c = ascii(c); return c ? GS + 'h\x50' + GS + 'w\x02' + GS + 'H\x02' + GS + 'k\x49' + String.fromCharCode(c.length + 2) + '{B' + c : ''; };
  const d = /^\d{4}-\d{2}-\d{2}$/.test(String(date)) ? new Date(date + 'T00:00:00') : new Date(date);
  const dt = isNaN(d) ? String(date) : `${String(d.getDate()).padStart(2, '0')}-${MON[d.getMonth()]}-${d.getFullYear()}`;
  const now = new Date(), hh = now.getHours() % 12 || 12;
  const tm = `${hh}:${String(now.getMinutes()).padStart(2, '0')} ${now.getHours() < 12 ? 'am' : 'pm'}`;

  // 2026-10-12: 🏦 HBL PARCHI (sirf HBL account / HBL SMS-email wali entry) — upar bara ulta "HBL", barcode nahi, raqam + baqaya lafzon mein
  const huge = t => GS + '!\x33' + t + GS + '!\x00', rev = t => GS + 'B\x01' + t + GS + 'B\x00';
  const words = v => wrap(inWords(v), W - 2).map(x => '  ' + x.trim());
  const BK = bank && bank.bk === 'ALFALAH' ? 'ALFALAH' : 'HBL', BKU = BK === 'ALFALAH' ? 'الفلاح' : 'ایچ بی ایل';   // 2026-11-02: 🏦 Alfalah ki apni parchi
  const out = bank
    ? [ESC + '@', C + rev(huge(' ' + BK + ' ')), '', bold('NOOR TRADERS') + '  ' + SHOP_PHONE, '', tall(BK + (bank.dir === 'out' ? ' SE PAISE GAYE' : ' MEIN PAISE AAYE'))]
    : [ESC + '@', C + big('NOOR TRADERS'), SHOP_PHONE, '', ...lines.flatMap(l => { const ur = urPartyOf(l); return [tall(ascii(l.name).slice(0, W) || '(naam Urdu mein)'), ...(ur ? [UR.line(ur, 44)] : [])]; }), tall(title)];   // (u) naam upar
  if (!bank && UR.isOn() && UR_TITLE[title]) out.push(UR.line(UR_TITLE[title], 40));   // 2026-10-14: 🔤 Urdu
  if (bank && UR.isOn()) { out.push(UR.line(BKU + (bank.dir === 'out' ? ' سے پیسے گئے' : ' میں پیسے آئے'), 50, 1)); if (UR.dateLine) out.push(UR.dateLine(date, 56)); }   // 2026-10-20: 🏦 Urdu sar-khi + tareekh
  if (copy) out.push('(Dobara print)');
  out.push(...payMark(pay, false, big, C));   // 2026-10-17: 💵 payment de do / copy
  if (!bank) out.push(...dateMark(date, big, C, 'top'));   // 2026-10-18: 📅 bari tareekh
  if (bank) out.push(L + hr, row('Tareekh: ' + dt, 'Waqt: ' + tm), row('Voucher: ' + ascii(code), ''), L + hr);
  else out.push(L + hr, row('Voucher No: ' + ascii(code), ''), row('Tareekh: ' + dt, ''), row('', printStamp(now)), C + bar(code), L + hr);
  let total = 0; const bq = [];
  for (const l of lines) {
    total = Math.max(total, Number(l.amount) || 0);
    if (bank || lines.length > 1) out.push(bold(ascii(l.name).slice(0, W) || '(naam Urdu mein)'));   // (u) bank parchi / do party = baqaya ki qatar ke saath naam rahe; warna naam upar chhap chuka
    if (bank) { const ur = urPartyOf(l); if (ur) out.push(UR.line(ur, 44)); }   // 2026-10-14: 🔤 party ka Urdu naam
    if (l.before != null) { const b0 = Number(l.before) || 0; out.push(bold(row('  Sabqa baqaya:', (b0 > 0 ? 'Lene ' : b0 < 0 ? 'Dene ' : '') + 'Rs.' + n(Math.abs(b0))))); }   // 2026-10-09: malik — sabqa raqam upar
    out.push(row('  ' + l.label, 'Rs.' + n(l.amount)));
    if (l.after != null) bq.push(l);
  }
  out.push(hr, R + big('Rs.' + n(total)), L);
  if (pay === 'copy') out.push(C + bold('*** COPY - IS PAR PAISE NA DEIN ***'), L);
  if (bank) out.push(...words(total));
  // 2026-10-09: AB BAQAYA bhi BARA (malik: "baqaya wali raqam bhi big size mein") — mota "Ab baqaya - LENE / DENE", raqam double size;
  //   do party hon (transfer voucher) to har ek ka naam saath. Pehle chhoti line upar thi — ab sirf yahan (do dafa nahi).
  for (const l of bq) {
    const a = Number(l.after) || 0, side = a > 0 ? ' - LENE' : a < 0 ? ' - DENE' : ' - BARABAR';
    const who = bq.length > 1 ? (ascii(l.name) || 'Party').slice(0, 16) + ': ' : '';
    out.push(L + hr, bold((who + 'Ab baqaya' + side).slice(0, W)));
    if (UR.isOn()) out.push(UR.line((bq.length > 1 && urPartyOf(l) ? urPartyOf(l) + ': ' : '') + 'اب بقایا — ' + (a > 0 ? 'لینے ہیں' : a < 0 ? 'دینے ہیں' : 'برابر'), 36));   // 2026-10-14
    out.push(R + big('Rs.' + n(Math.abs(a))));
    if (bank) out.push(L + words(a).join('\r\n'));
  }
  if (bq.length) out.push(L + hr);
  const nl = wrap(note, W);
  const urN = () => { try { const t = String(note || '').replace(/\s+/g, ' ').trim().slice(0, 160), u = UR.isOn() && UR.roman2ur ? UR.roman2ur(t) : ''; return u ? [UR.line('تفصیل: ' + u, 46, 1)] : []; } catch { return []; } };   // 2026-11-02: 🏦 bank parchi = bina AI foran
  if (nl.length) out.push(...(bank ? urN() : UR.note ? [UR.note(note, 52, 'تفصیل')].filter(Boolean) : []), L + 'Tafseel:', ...nl, hr);   // 2026-10-20: 📝 Tafseel Urdu
  if (bank && bank.at > 0) { const t2 = x => { const q = new Date(x), h = q.getHours() % 12 || 12; return `${h}:${String(q.getMinutes()).padStart(2, '0')}:${String(q.getSeconds()).padStart(2, '0')}`; }; out.push(L + `Waqt: Server ${t2(bank.at)} > Parchi ${t2(now)} (${Math.max(0, Math.round((now - bank.at) / 1000))} s)`); }   // 2026-11-02: ⏱ der kahan
  out.push('', L + 'Dastakhat: ______________________', '');   // 2026-10-27: malik — neeche tareekh nahi, faltu khali kaghaz nahi
  out.push(GS + 'V\x42\x00');                                    // kaghaz kaato
  return out.join('\r\n');
}
// RAW print: ESC/POS bytes seedha PRINTER_NAME ko (sale-post.js wala tareeqa, apni alag files)
const tdOf = () => { try { return require('./th-drv.js'); } catch { return null; } };   // 2026-11-30: 🖨 th-drv — Epson driver wala thermal = parchi tasveer ban kar driver se (RAW nahi)
setTimeout(() => { try { const TD = tdOf(); if (TD && TD.warm) TD.warm(PRINTER_NAME); } catch {} }, 40000).unref?.();   // 2026-12-31: printer ka madadgar pehle se tayyar (nayi DLL banne ka waqt pehli parchi na khaye); transfer-sync 5 s par banata hai, yeh baad mein sirf load
const RAW_PS = String.raw`param([string]$Printer, [string]$Bin)
$ErrorActionPreference='Stop'
$bytes=[System.IO.File]::ReadAllBytes($Bin)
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
[RawCached]::Send($Printer,$bytes,'Voucher')
`;
// 2026-10-12: 🖨 PRINTER KI HAALAT (TSC label jaisa) — har parchi blueAccess/printConfig.voucherLog (aakhri 20) + vLast / vErr / vAlive.
//   App har entry par chip dikhati hai (posPrintedAt / posPrintErr) aur "🖨 Dobara print" = printJobs {kind:'voucher', id: CPV-…} (yahi script chhapta hai).
let lastPrintErr = '', vlog = null;
const cfgDoc = () => biz.collection('blueAccess').doc('printConfig');
try { cfgDoc().onSnapshot(s => { BIG_SLIP = !(s.exists && (s.data() || {}).bigSlip === false); PAY_DO = !(s.exists && (s.data() || {}).payDo === false); }, () => {}); } catch {}   // 2026-10-17: 💵 payDo   // 2026-10-16: 🔠 bara naam + raqam
async function logPrint(e) {
  if (DRY) return;
  try {
    if (!vlog) { const s = await cfgDoc().get(); vlog = (s.exists && Array.isArray(s.data().voucherLog)) ? s.data().voucherLog : []; }
    vlog = vlog.concat([{ code: String(e.code || ''), name: ascii(e.name).slice(0, 40), amt: Number(e.amt) || 0, at: Date.now(), ok: !!e.ok, err: e.ok ? '' : String(e.err || lastPrintErr || 'print nahi hua').slice(0, 120), again: !!e.again, bank: !!e.bank, ...(Number(e.s) > 0 ? { s: Math.round(Number(e.s)) } : {}) }]).slice(-20);   // (q) s = kitne sec
    await cfgDoc().set({ voucherLog: vlog, vLast: Date.now(), vErr: e.ok ? '' : String(e.err || lastPrintErr || '').slice(0, 160), vAlive: Date.now() }, { merge: true });
  } catch (er) { log('printConfig haalat nahi likhi: ' + er.message); }
}
let aliveAt = 0;
async function beatPrinter() { if (DRY || Date.now() - aliveAt < 5 * 60000) return; aliveAt = Date.now(); try { await cfgDoc().set({ vAlive: aliveAt }, { merge: true }); } catch {} }
// 2026-10-15: printer ek waqt ek kaam (voucher + 💰 galla parchi aapas mein na takrayein)
// 2026-11-04 (q): DO LINE — prHi = nayi entry ki parchi (hamesha AAGE), prLo = khata / Daily / galla / dobara print. Har kaam ki hadd PR_CAP
//   (atki print — worker / spooler — poori line kabhi nahi rokti; hadd par kaam 'printer jawab nahi' = app par ⚠️ + 🖨 dobara).
const PR_CAP = 45000, prHi = [], prLo = []; let prBusy = false;
function prPump() {
  if (prBusy) return; const j = prHi.shift() || prLo.shift(); if (!j) return; prBusy = true; let t = null;
  const cap = new Promise((_, rej) => { t = setTimeout(() => rej(new Error('printer ' + PR_CAP / 1000 + ' sec mein jawab nahi')), PR_CAP); });
  Promise.race([Promise.resolve().then(j.fn), cap]).then(j.res, j.rej).finally(() => { clearTimeout(t); prBusy = false; prPump(); });
}
const withPrinter = (fn, hi = false) => new Promise((res, rej) => { (hi ? prHi : prLo).push({ fn, res, rej }); prPump(); });
const printReceipt = (text, hi = false) => withPrinter(() => printReceipt0(text, hi), hi).catch(e => { lastPrintErr = String(e?.message || e).slice(0, 160); log('Print nahi hua: ' + lastPrintErr); return false; });
async function printReceipt0(text, hi = false) {
  if (!AUTO_PRINT || DRY) return false;
  if (UR.fillNotes) { try { text = await UR.fillNotes(text, hi ? 1 : 4000); } catch { text = UR.strip(text); } }   // (q) nayi parchi: AI ka intezar nahi — yaad ho to wohi, warna roman2ur foran (AI peeche agli dafa ke liye)   // 2026-10-20: 📝 Tafseel Urdu (AI 4 s; na aaye = English hi)
  if (UR.has(text)) {   // 2026-10-14: 🔤 Urdu tasveer — nt-parchi worker (tez). Exception = bina Urdu purana tareeqa. Printer ki ghalti = dobara nahi.
    try { const P = getParchi(), e = await P.sendJobs([UR.toJob(text, { font: P.FONT_UR, dots: 512 })], PRINTER_NAME);
      lastPrintErr = e ? String(e.message || e).slice(0, 160) : ''; log(e ? 'Print nahi hua: ' + lastPrintErr : 'Voucher rasid print ho gayi (Urdu)'); return !e; }
    catch (er) { log('Urdu parchi masla: ' + er.message + ' — bina Urdu'); text = UR.strip(text); }
  }
  const TD = tdOf(); if (TD && TD.isDrv(PRINTER_NAME)) {   // (z2) Epson driver = tasveer
    const e = await TD.sendText(text, PRINTER_NAME, 'Voucher'); lastPrintErr = e ? String(e.message || e).slice(0, 160) : '';
    log(e ? 'Print nahi hua: ' + lastPrintErr : 'Voucher rasid print ho gayi (driver)'); return !e;
  }
  const bin = path.join(DIR, 'khata-print.bin'), ps = path.join(DIR, 'khata-raw-print.ps1');
  fs.writeFileSync(bin, Buffer.from(text, 'latin1'));
  fs.writeFileSync(ps, RAW_PS.replace(/\r?\n/g, '\r\n'));
  return new Promise(res => require('child_process').execFile('powershell.exe',
    ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', ps, '-Printer', PRINTER_NAME, '-Bin', bin], { timeout: 30000 }, (err, so, se) => {
      lastPrintErr = err ? (String(se || '').trim().split(/\r?\n/)[0] || err.message).slice(0, 160) : '';
      log(err ? 'Print nahi hua: ' + lastPrintErr : 'Voucher rasid print ho gayi');
      res(!err);
    }));
}
// node pos-khata-sync.js --print-voucher CPV-000123  -> POS ka koi bhi voucher dobara print (kuch save nahi hota)
async function reprintVoucher(code, copies = 1, fromJob = false) {
  const pool = await sql.connect(SQL_CONFIG);
  try {
    const rows = (await pool.request().input('c', sql.VarChar(30), String(code || '').trim()).query(`
      SELECT v.VoucherCode, v.VoucherType, v.VoucherDate, v.VoucherRemarks, vd.AccountID, vd.Debit, vd.Credit, a.AccountName
      FROM dbo.Voucher v JOIN dbo.VoucherDetail vd ON vd.VoucherID = v.VoucherID
      LEFT JOIN dbo.Account a ON a.AccountID = vd.AccountID
      WHERE LTRIM(RTRIM(v.VoucherCode)) = @c ORDER BY vd.VoucherDetailID`)).recordset;
    if (!rows.length) throw new Error('Voucher nahi mila: ' + code);
    const type = String(rows[0].VoucherType || '').trim().toUpperCase();
    const lines = rows.filter(r => !(['CPV', 'CRV'].includes(type) && r.AccountID === CASH_ACCOUNT_ID)).map(r => {
      const dr = Number(r.Debit) || 0, cr = Number(r.Credit) || 0;
      const label = type === 'CPV' ? (dr ? 'Diye' : 'Wapas') : type === 'CRV' ? (cr ? 'Wasool kiye' : 'Wapas') : (cr ? 'Se (nikla)' : 'Ko (gaya)');
      return { name: String(r.AccountName || '').trim(), label, amount: dr || cr };
    });
    const rem = String(rows[0].VoucherRemarks || ''), bank = /^HBL (aaye|gaye)/.test(rem.trim()) ? { dir: /^HBL gaye/.test(rem.trim()) ? 'out' : 'in' } : null;   // 2026-10-12: HBL design
    // 2026-10-17: 💵 CPV dobara = COPY-PAYMENT NAHI; sirf cash purchase jis ki pehli parchi chhapi hi nahi thi = PAYMENT DE DO
    const e0 = [...app.values()].find(e => e.type === 'entry' && !e.deleted && String(e.posCode || '').trim() === String(code).trim());
    const pay = type !== 'CPV' ? '' : e0 && e0.kind === 'purchaseCash' && !e0.posPrintedAt && e0.date === todayPk() ? 'do' : 'copy';
    let ok = false;
    // 2026-10-20: udhar sale ka dobara print "TRANSFER VOUCHER" likhta tha · 2026-10-21: 🐞 us din ka comment "code / date" ko bhi comment bana gaya
    //   (dobara print par voucher number / barcode / tareekh nahi aati thi) — wapas · 📷 entry ki tasveer bhi (entry-photo.js)
    const rtxt = await epTxt(receipt({ title: type === 'JV' && /^udhar sale/i.test(rem.trim()) ? 'UDHAR SALE VOUCHER' : VTITLE[type] || type + ' VOUCHER', code: rows[0].VoucherCode, date: rows[0].VoucherDate,
      lines, note: rem, copy: true, bank, pay }), e0 && !e0.transferId ? e0 : null);
    for (let i = 0; i < Math.min(3, Math.max(1, Number(copies) || 1)); i++) ok = await printReceipt(rtxt);
    if (fromJob) {
      const ids = [...app.values()].filter(e => e.type === 'entry' && String(e.posCode || '').trim() === String(code).trim()).map(e => e.id);
      if (ok && ids.length) await markApp(ids, { posPrintedAt: Date.now(), posPrintErr: '' });
      await logPrint({ code, name: lines.map(l => l.name).join(' / '), amt: Math.max(0, ...lines.map(l => Number(l.amount) || 0)), ok, again: true, bank: !!bank });
    }
    return ok;
  } finally { await pool.close(); }
}
// 2026-10-12: kya yeh HBL ka len-den hai? (bank account wala khata, ya HBL SMS / email se bani entry) -> { dir: 'in' | 'out' } warna null
function bankSlip(base, isTransfer) { const r = bankSlip0(base, isTransfer); if (!r) return null;   // 2026-11-02: 🏦 kaun sa bank (Alfalah / HBL) + entry kab bani (⏱)
  const P = id => (id && app.get(id)) || null, nm = id => String((P(id) && P(id).name) || ''), isB = id => !!(P(id) && P(id).bank), nt = String(base.note || '');
  // 2026-11-03 (p): BANK wala khata hi faisla kare (transfer: jis taraf bank) — doosri party ka naam nahi. Bank khata na ho (SMS entry) = note.
  const side = isTransfer ? (isB(base.fromPartyId) ? base.fromPartyId : isB(base.toPartyId) ? base.toPartyId : '') : (isB(base.partyId) ? base.partyId : '');
  const alf = side ? (/alf[a]?lah/i.test(nm(side)) || (/^Alfalah\b/i.test(nt) && !/\bhbl\b/i.test(nm(side)))) : /^Alfalah\b/i.test(nt);
  return { ...r, bk: alf ? 'ALFALAH' : 'HBL', at: ms(base.createdAt) || 0 };
}
function bankSlip0(base, isTransfer) {
  const isB = id => !!(id && app.get(id) && app.get(id).bank);
  if (isTransfer) { if (isB(base.fromPartyId)) return { dir: 'out' }; if (isB(base.toPartyId)) return { dir: 'in' }; }
  else if (isB(base.partyId)) return { dir: base.kind === 'collection' || base.kind === 'borrow' ? 'out' : 'in' };
  const nt = String(base.note || '');
  if (base.bankSms || /^(HBL|Alfalah) (aaye|gaye) /i.test(nt)) return { dir: /^(HBL|Alfalah) gaye/i.test(nt) ? 'out' : /^(HBL|Alfalah) aaye/i.test(nt) ? 'in' : (!isTransfer && base.kind === 'payment' && !isB(base.partyId)) ? 'out' : 'in' };   // 2026-11-02: 'Alfalah aaye' = aaye (pehle GAYE chhapta)
  return null;
}
const VTITLE = { CPV: 'CASH PAYMENT VOUCHER', CRV: 'CASH RECEIPT VOUCHER', JV: 'TRANSFER VOUCHER', BPV: 'BANK PAYMENT VOUCHER', BRV: 'BANK RECEIPT VOUCHER' };

// ============================================================
//  1) ACCOUNTS
// ============================================================
async function syncAccounts(pool, acct) {
  // POS ke parties (suppliers + jo link hain)
  const posParties = (await pool.request().query(`
    SELECT p.PartyID, p.PartyTypeID, p.PartyName, p.Phone1, p.AccountID, p.OpenningDate, a.IsActive
    FROM dbo.Party p LEFT JOIN dbo.Account a ON a.AccountID = p.AccountID`)).recordset;
  const byPos = new Map(posParties.map(r => [r.PartyID, r]));

  // app party id -> POS party id
  const appToPos = new Map();
  for (const [k, l] of links) if (k.startsWith('party:') && l.posPartyId) appToPos.set(k.slice(6), l.posPartyId);
  for (const p of app.values()) {
    const mm = String(p.id).match(/^pos-party-(\d+)$/);
    if (mm && !appToPos.has(p.id)) appToPos.set(p.id, Number(mm[1]));
  }

  // --- app -> POS ---
  for (const p of app.values()) {
    if (!isParty(p)) continue;
    const key = 'party:' + p.id;
    const link = links.get(key);
    const posId = appToPos.get(p.id);
    const h = appHashParty(p);

    if (!posId && p.posSync === true && !p.deleted) {
      // pakki tasdeeq: link ab tak bana to nahi (doosre script ne)?
      const fresh = await linksCol.doc(key).get();
      if (fresh.exists && fresh.data().posPartyId) {
        links.set(key, fresh.data()); appToPos.set(p.id, fresh.data().posPartyId);
        log(`Pehle se jura mila: ${p.name}`); continue;
      }
      // POS mein isi naam ka ACTIVE account ho aur kisi aur app account se na jura ho -> usi se jor do
      const taken = new Set([...appToPos.values()]);
      const same = posParties.filter(r => r.IsActive !== false && !taken.has(r.PartyID)
        && String(r.PartyName || '').trim().toLowerCase() === String(p.name || '').trim().toLowerCase().slice(0, 50)
        && r.PartyTypeID === (p.category === 'Supplier' ? 2 : 1));
      if (same.length === 1) {
        log(`POS ke maujooda account se jora: ${p.name}`);
        appToPos.set(p.id, same[0].PartyID);
        await setLink(key, { posPartyId: same[0].PartyID, accountId: same[0].AccountID, appHash: h,
          posHash: posHashOf(same[0].PartyName, same[0].Phone1), since: Date.now() });
        continue;
      }
      log(`Naya POS account: ${p.name} (${p.category || 'Customer'})`);
      if (DRY) continue;
      const tx = new sql.Transaction(pool);
      await tx.begin();
      try {
        const made = await posCreateParty(tx, p);
        await tx.commit();
        appToPos.set(p.id, made.partyId);
        await setLink(key, { posPartyId: made.partyId, accountId: made.accountId, appHash: h, posHash: posHashOf(clip(String(p.name).trim(), 50), clip(p.phone || '0', 15)) });
        byPos.set(made.partyId, { PartyID: made.partyId, AccountID: made.accountId, PartyName: clip(String(p.name).trim(), 50), Phone1: clip(p.phone || '0', 15), IsActive: true });
        log(`  POS mein bana: ${made.accountCode}`);
        if (p.opening) {
          const amt = rupees(Math.abs(p.opening));
          const partyDebit = p.opening > 0;
          const r = await posWriteVoucher(pool, { type: 'JV', date: ymd(Date.now()), marker: 'opening-' + p.id,
            remarks: `Shuru ka baqaya - ${p.name}`,
            lines: [
              { accountId: made.accountId, debit: partyDebit ? amt : 0, credit: partyDebit ? 0 : amt, desc: 'Shuru ka baqaya (app)' },
              { accountId: EQUITY_ACCOUNT_ID, debit: partyDebit ? 0 : amt, credit: partyDebit ? amt : 0, desc: 'Shuru ka baqaya - ' + p.name }
            ] });
          log(`  Shuru ka baqaya POS mein: ${r.code}`);
        }
      } catch (e) { await tx.rollback().catch(() => {}); log('  Account nahi bana: ' + e.message); }
      continue;
    }
    if (!posId || !partySynced(p)) continue;
    // 2026-10-26: 🔒 app mein "Khata band" (active false) = POS Account IsActive 0; chalu = 1. Sirf TABDEELI par (link.act yaad) — pehli dafa sirf yaad,
    //   taake POS mein haath se band kiye accounts khud chalu na ho jayein.
    { const act = p.active === false ? 0 : 1;
      if (link && link.act !== act) {
        if (link.act !== undefined && !p.deleted) { try { const acc = byPos.get(posId)?.AccountID || link.accountId; if (acc && !DRY) { await pool.request().input('a', acc).input('v', sql.Bit, act).query('UPDATE dbo.Account SET IsActive=@v WHERE AccountID=@a'); log(`🔒 ${p.name}: POS account ${act ? 'CHALU (IsActive 1)' : 'BAND (IsActive 0)'}`); } } catch (e) { log(`  ${p.name}: POS IsActive nahi badla: ` + e.message); } }
        await setLink(key, { act }); link.act = act; } }
    if (link && link.appHash === h) continue;
    if (!link) { await setLink(key, { posPartyId: posId, accountId: byPos.get(posId)?.AccountID, appHash: h }); continue; }
    // app mein badla
    if (p.updatedBy === WRITER) { await setLink(key, { appHash: h }); continue; }
    if (p.deleted) {
      log(`Account hataya: ${p.name}`);
      if (!DRY) { const r = await posRemoveParty(pool, posId); log('  POS: ' + r); }
    } else {
      log(`Account badla: ${p.name}`);
      if (!DRY) await posUpdateParty(pool, posId, p);
      const row = byPos.get(posId);
      if (row) { row.PartyName = clip(String(p.name).trim(), 50); row.Phone1 = clip(p.phone || row.Phone1, 15); }
    }
    const row2 = byPos.get(posId);
    await setLink(key, { appHash: h, posHash: row2 ? posHashOf(row2.PartyName, row2.Phone1) : link.posHash });
  }

  // --- POS -> app ---
  const posToApp = new Map([...appToPos].map(([a, b]) => [b, a]));
  for (const r of posParties) {
    let appId = posToApp.get(r.PartyID);
    const want = appId || (IMPORT_NEW_SUPPLIERS && r.PartyTypeID === 2 && r.IsActive !== false
      && new Date(r.OpenningDate || 0).getTime() >= ENABLED_AT);
    if (!want) continue;
    const ph = posHashOf(r.PartyName, r.Phone1);
    if (!appId) {
      // app mein isi naam ka (haath se bana) supplier pehle se ho to usi se jor do — naya na banao
      const nm = String(r.PartyName || '').trim().toLowerCase().replace(/\s+/g, ' ');
      const same = [...app.values()].filter(p => isParty(p) && !p.deleted && !String(p.id).startsWith('pos-party-')
        && !appToPos.has(p.id) && String(p.name || '').trim().toLowerCase().replace(/\s+/g, ' ') === nm);
      if (nm && same.length === 1) {
        log(`Naam se jora: app "${same[0].name}"  <->  POS ${r.PartyID}`);
        appToPos.set(same[0].id, r.PartyID);
        posToApp.set(r.PartyID, same[0].id);
        await setLink('party:' + same[0].id, { posPartyId: r.PartyID, accountId: r.AccountID, posHash: ph,
          appHash: appHashParty(same[0]), since: Date.now() });
        continue;
      }
      appId = 'pos-party-' + r.PartyID;
      if (!app.has(appId)) {
        log(`POS se naya account app mein: ${r.PartyName}`);
        const rec = await appWrite(appId, { type: 'party', name: String(r.PartyName || '').trim() || ('Supplier ' + r.PartyID),
          phone: String(r.Phone1 || '').trim(), category: r.PartyTypeID === 2 ? 'Supplier' : 'Customer', opening: 0 });
        // sabqa baqaya (sync.js wala tareeqa) — START_DATE se pehle ka POS hisaab
        const bal = (await pool.request().input('a', r.AccountID).input('d', sql.Date, new Date(START_DATE)).query(`
          SELECT SUM(ISNULL(vd.Debit,0) - ISNULL(vd.Credit,0)) AS b FROM dbo.VoucherDetail vd
          JOIN dbo.Voucher v ON v.VoucherID = vd.VoucherID WHERE vd.AccountID = @a AND v.VoucherDate < @d`)).recordset[0].b || 0;
        const oid = 'pos-opening-' + r.PartyID;
        if (Math.abs(bal) >= 0.01 && !app.has(oid)) {
          await appWrite(oid, { type: 'entry', kind: bal > 0 ? 'credit' : 'borrow', partyId: appId,
            amount: paisa(Math.abs(bal)), date: START_DATE, note: 'Sabqa baqaya (POS)', dailyIncluded: false });
        }
        await setLink('party:' + appId, { posPartyId: r.PartyID, accountId: r.AccountID, appHash: appHashParty(rec), posHash: ph });
        continue;
      }
    }
    const link = links.get('party:' + appId);
    const cur = app.get(appId);
    if (!cur) continue;
    if (link && link.posHash && link.posHash !== ph) {
      log(`POS mein naam/mobile badla: ${r.PartyName}`);
      const rec = await appWrite(appId, { ...cur, name: String(r.PartyName || '').trim(), phone: String(r.Phone1 || '').trim() }, cur);
      await setLink('party:' + appId, { posHash: ph, appHash: appHashParty(rec) });
    } else if (!link || !link.posHash) {
      await setLink('party:' + appId, { posPartyId: r.PartyID, accountId: r.AccountID, posHash: ph, appHash: link?.appHash || appHashParty(cur) });
    }
  }
  // POS mein party delete ho gayi
  for (const [appId, posId] of appToPos) {
    if (byPos.has(posId)) continue;
    const p = app.get(appId);
    if (!p || p.deleted) continue;
    const used = [...app.values()].some(e => e.type === 'entry' && !e.deleted && e.partyId === appId);
    if (used) { log(`POS mein ${p.name} delete hua, app mein entries hain — app mein rehne diya`); continue; }
    log(`POS mein delete hua, app se bhi: ${p.name}`);
    await appWrite(appId, { ...p, deleted: true }, p);
  }

  // account id map wapas
  for (const [appId, posId] of appToPos) {
    const r = byPos.get(posId);
    // App ka khata sahi hai: POS ke sirf woh vouchers aate hain jo sync chalu hone (ya account jurne) ke BAAD bane
    const since = Math.max(ENABLED_AT, links.get('party:' + appId)?.since || 0);
    if (r) acct.set(appId, { accountId: r.AccountID, name: String(r.PartyName || '').trim(), posPartyId: posId, since });
    const pd = app.get(appId);
    if (r && pd && !pd.posLinked && !pd.deleted) await markApp([appId], { posLinked: true });
  }
}

// ============================================================
//  2) ENTRIES
// ============================================================
function appEntryToVoucher(e, acct) {
  const a = acct.get(e.partyId);
  const amt = rupees(e.amount);
  const note = String(e.note || '').trim();
  if (e.kind === 'payment') return { type: 'CPV', remarks: `${note} - ${a.name}`, lines: [
    { accountId: CASH_ACCOUNT_ID, debit: 0, credit: amt, desc: `${note} - ${a.name}` },
    { accountId: a.accountId, debit: amt, credit: 0, desc: note }] };
  if (e.kind === 'collection') return { type: 'CRV', remarks: `${note} - ${a.name}`, lines: [
    { accountId: CASH_ACCOUNT_ID, debit: amt, credit: 0, desc: `${note} - ${a.name}` },
    { accountId: a.accountId, debit: 0, credit: amt, desc: note }] };
  if (e.kind === 'credit') return { type: 'JV', remarks: `Udhar sale (app) ${note} - ${a.name}`.replace(/\s+/g, ' '), lines: [
    { accountId: a.accountId, debit: amt, credit: 0, desc: note || 'Udhar sale (app)' },
    { accountId: SALE_ACCOUNT_ID, debit: 0, credit: amt, desc: `Udhar sale - ${a.name}` }] };
  return null;
}
// 2026-10-27: ⚖️ "BARABAR KARO" (app Farq ki entries → milanJobs {partyId, dir:'app'|'pos', ids[], status:'new'}) — malik: "jo entries nahi wo daal de barabar".
//   dir 'pos' = app ki chuni hui entries POS mein voucher (Payment → CPV, Wasooli → CRV, Udhaar diya → JV sale, Saman liya → JV purchase account) —
//              ENABLED_AT se purani bhi, 'borrow' bhi (aam sync sirf link ke baad ki, borrow kabhi nahi). Voucher bante hi link + posCode (dobara nahi banta).
//   dir 'app' = POS ke chune hue vouchers (code) app mein — importVoucher(v, force=true) (party ke 'since' se purane bhi).
//   Har job: status new → working → done {done, fail, log[]} (log = text lines, nested list nahi). Sirf malik banata hai (rules 2.77).
let purchaseAcId = 0;
async function purchaseAccount(pool) {
  if (purchaseAcId) return purchaseAcId;
  try {
    const cols = (await pool.request().query(`SELECT COLUMN_NAME AS C FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = 'Defaults'`)).recordset.map(x => String(x.C));
    const c = cols.find(x => /purchase/i.test(x) && /ac/i.test(x)); if (!c) return 0;
    const r = (await pool.request().query(`SELECT TOP 1 [${c}] AS A FROM dbo.Defaults`)).recordset[0];
    purchaseAcId = Number(r?.A) || 0;
  } catch (e) { log('Defaults purchase account: ' + e.message); }
  return purchaseAcId;
}
function borrowToVoucher(e, acct, purAc) {
  const a = acct.get(e.partyId), amt = rupees(e.amount), note = String(e.note || '').trim();
  return { type: 'JV', remarks: `Udhar purchase (app) ${note} - ${a.name}`.replace(/\s+/g, ' '), lines: [
    { accountId: purAc, debit: amt, credit: 0, desc: `Udhar purchase - ${a.name}` },
    { accountId: a.accountId, debit: 0, credit: amt, desc: note || 'Udhar purchase (app)' }] };
}
// ---------- 🤖 AUTO MILAN (2026-10-27 g) — malik: "is tarah ke jitne bhi voucher hain auto update hone chahiye · Asad bhai jaisa: app ka sabqa
//   baqaya ho aur POS ka zero to app wala baqaya utha le aur POS mein bhi voucher daal de · auto kar do, issue nahi" ----------
// Har 15 min, har juda khata (bank nahi) jahan app ≠ POS: PC khud SQL se lines (15-Sep se) + pre, app ki entries se WAHI milan jo app ka pmDiff karta hai
// (posCode → PO bill no → raqam ±3 din; opening / shuru ka baqaya / sabqa wali POS lines = opening ke khane mein). PAKKA ho tab hi khud:
//   • raqam-farq (dono mein, raqam alag) = 0 · app-only sab bhejne layak (Payment/Wasooli/Udhaar/Saman liya/⇄) · POS-only sab saaf voucher
//     (CPV/CRV/JV/BPV/BRV, document no 0, app ka banaya [app:] nahi) · koi 30 min se nayi nahi (aam sync kar raha) · SIRF EK TARAF (app-only
//     aur POS-only dono hon = shayad ek hi len-den do jagah alag likha → malik) · 30 se zyada nahi
//   • opening farq sirf jab POS ka 15-Sep se pehle = 0 → POS mein "Opening balance farq (app)" JV (party vs Equity) — app wala baqaya sahi (malik)
// Kaam: POS-only → app (importVoucher force) · app-only → POS (milanSendOne: marker / posTwin / transfer guard) · opening fix JV. Har khata =
// milanJobs {dir:'auto', by:'auto', status done, log} (Farq screen par dikhta) + blueAccess/autoMilan {d, m:{appId:{at,name,n,txt}}} (aaj ki list).
// Na ho sake to KUCH nahi — malik ke chips (✕ / 📤 / Barabar karo) wahi. Ek hi haalat par ghalti = 6 ghante dobara nahi.
const rsTxt = p => rupees(p).toLocaleString('en-PK', { maximumFractionDigits: 2 });
const AUTO_MILAN_EVERY = 15 * 60000, AUTO_FRESH = 30 * 60000, AUTO_MAX_N = 30, AUTO_MAX_KH = 25;
let autoMilanAt = 0; const autoTried = new Map();
const OPEN_RX = /opening|shuru ka baqaya|sabqa baqaya/i;
const skipsBal = e => e?.purchase === true && e.kind === 'borrow' && !String(e.id).startsWith('pos-') && ((Array.isArray(e.posBillIds) && e.posBillIds.length > 0) || !!e.posBill);
const amtOf = e => (['credit', 'payment'].includes(e.kind) || cashPays(e)) ? Number(e.amount) || 0 : ['borrow', 'collection'].includes(e.kind) ? -(Number(e.amount) || 0) : 0;
const dayGap = (a, b) => { const x = Date.parse(a), y = Date.parse(b); return isNaN(x) || isNaN(y) ? 999 : Math.abs(x - y) / 86400000; };
const sendElig = e => !/^pos-/.test(String(e.id)) && !e.purchase && !String(e.posCode || '').trim() && e.posNo !== true && ['payment', 'collection', 'credit', 'borrow'].includes(e.kind)
  && !(e.transferId && (String(e.transferId).startsWith('posv') || String(e.posVoucher || '').trim()));
const cashElig = e => e.kind === 'purchaseCash' && !e.transferId && cashPays(e) && !String(e.posCode || '').trim() && e.posNo !== true;   // (al) @balance mein shamil ho to baad mein CPV na bane
function milanDiffPc(appId, L, prePos) {
  const p = app.get(appId) || {};
  const pos = L.map(x => ({ ...x, used: false }));
  const E = [...app.values()].filter(e => e.type === 'entry' && !e.deleted && e.partyId === appId && !skipsBal(e) && !e.posX).map(e => ({ e, amt: amtOf(e), used: false }));   // (w5) 🚫 posX = malik ne POS se bahar rakhi — milan / @balance / autoMilan mein nahi
  let preApp = 0; for (const a of E) if (/^pos-opening-/.test(String(a.e.id)) || /sabqa baqaya/i.test(String(a.e.note || '')) || (/^\d{4}-\d{2}-\d{2}$/.test(String(a.e.date || '')) && String(a.e.date) < START_DATE)) { preApp += a.amt; a.used = true; }   // 2026-10-29 (j): 15-Sep se pehle ki SAB app entries bhi (POS pre jaisa) — pehle sirf sabqa (HBL ghalti)
  let openPos = prePos; const openLines = []; for (const x of pos) if (x.open) { openPos += x.amt; x.used = true; openLines.push(x); }
  const diff = [], take = (a, x) => { a.used = true; x.used = true; if (Math.abs(a.amt - x.amt) > 100) diff.push({ a, x }); };
  for (const a of E) { if (a.used) continue; const c = String(a.e.posCode || '').trim().toUpperCase(); if (!c) continue; const x = pos.find(y => !y.used && y.code.toUpperCase() === c); if (x) take(a, x); }
  for (const a of E) { if (a.used) continue; const m = String(a.e.id).match(/^pos-(\d+)$/); if (!m) continue; const x = pos.find(y => !y.used && y.dt === 'PO' && String(Number(y.no)) === String(Number(m[1]))); if (x) take(a, x); }
  for (const a of E) { if (a.used || !a.amt) continue; const c = pos.filter(y => !y.used && Math.abs(y.amt - a.amt) <= 100 && dayGap(y.d, a.e.date) <= 3).sort((u, v) => dayGap(u.d, a.e.date) - dayGap(v.d, a.e.date)); if (c[0]) take(a, c[0]); }
  const appBal = (Number(p.opening) || 0) + E.reduce((n, a) => n + a.amt, 0), posBal = prePos + pos.reduce((n, x) => n + x.amt, 0);
  return { appOnly: E.filter(a => !a.used && a.amt), posOnly: pos.filter(x => !x.used && x.amt), diff, openApp: preApp + (Number(p.opening) || 0), openPos, openLines, prePos, appBal, posBal };
}
// ---------- 🔎 BILL JAANCH (2026-10-28 h) — malik: Waqas Traders "ye entry pehle se farq hai, is ko sahi karna hai" (bill 00002479 app mein 📌, POS ke khate mein nahi) ----------
// autoMilan ke saath (har 15 min + app ka 🔄 Taza): farq wale khate ki "App mein hai — POS mein nahi" wali POS PURCHASE BILL entries (pos-<PurchaseID>) ka POS mein
// asal haal (Purchase + 'PO' voucher + us ki party lines). POS asal hai — saaf haalat KHUD theek (app entry):
//   • bill POS mein hi nahi (PurchaseID na PurchaseNo — delete) / CANCEL → entry 🗑 (sync.js v3 jaisa) + judi cash par posCancelWarn
//   • POS mein bill ki party badal gayi (jura khata app mein hai) → entry us khate mein (+ raqam POS jaisi)
//   • raqam POS se alag → POS jaisi · app ka 📌 posted ghalat (POS mein post nahi) → wapas
// Baqi = sirf WAJAH blueAccess/billJaanch {m:{entryId:{k,t,no,p}}, at} (app: Farq screen + khate ka card, chip): cash (posted voucher mein party line nahi =
// CASH bill → malik ka "💵 Cash ada likho") · other (POS ne doosri party par post kiya) · open (POS mein post baqi → "📌 Post karo") · nov (posted magar voucher nahi /
// cancel) · pre (voucher 15-Sep se pehle) · party (nayi party app mein nahi) · idx. Ek chakkar mein 10 se zyada 🗑 nahi. AI nahi.
const JZ_MAX_DEL = 10; let jzLast = '';
async function billJaanch(pool, acctIds, jq) {
  const m = {}, fixed = [];
  const ids = [...new Set(jq.map(x => Number(String(x.e.id).slice(4))).filter(n => Number.isInteger(n) && n > 0))].slice(0, 300);
  if (ids.length) {
    const inList = ids.join(',');   // sirf integer (upar filter) — SQL mein seedha
    const P = new Map((await pool.request().query(`SELECT p.PurchaseID, p.PurchaseNo, p.PartyID, p.DocStatusID, pt.AccountID AS PAcc, pt.PartyName,
        (SELECT SUM(d.Qty * d.Rate) FROM dbo.PurchaseDetail d WHERE d.PurchaseID = p.PurchaseID) + ISNULL(p.TaxAmount, 0) - ISNULL(p.DiscountAmt, 0) AS Net
      FROM dbo.Purchase p LEFT JOIN dbo.Party pt ON pt.PartyID = p.PartyID WHERE p.PurchaseID IN (${inList})`)).recordset.map(r => [Number(r.PurchaseID), r]));
    const V = new Map();
    for (const r of (await pool.request().query(`SELECT v.VoucherID, v.DocumentNo, v.VoucherStatusID, v.VoucherCode, v.VoucherDate, vd.AccountID, vd.Debit, vd.Credit, pt.PartyID, pt.PartyName
      FROM dbo.Voucher v JOIN dbo.VoucherDetail vd ON vd.VoucherID = v.VoucherID LEFT JOIN dbo.Party pt ON pt.AccountID = vd.AccountID
      WHERE v.DocumentType = 'PO' AND v.DocumentNo IN (${inList})`)).recordset) { const k = Number(r.DocumentNo); if (!V.has(k)) V.set(k, []); V.get(k).push(r); }
    let dels = 0;
    for (const q of jq) {
      const e = app.get(q.e.id) || q.e; if (!e || e.deleted) continue;
      const pid = Number(String(e.id).slice(4)), p = P.get(pid), vs = V.get(pid) || [];
      const no = p ? String(p.PurchaseNo || pid) : (String(e.note || '').match(/POS Purchase\s+(\S+)/i) || [])[1] || String(pid);
      const kh = app.get(q.appId) || {}, name = String(kh.name || '').slice(0, 60);
      const note = (k, t) => { m[e.id] = { k, t: String(t).slice(0, 220), no, p: q.appId }; };
      const fix = async (chg, txt, del) => {
        const cur = app.get(e.id) || e, rec = { ...cur, ...chg, jaanch: String(txt).slice(0, 200), jaanchAt: nowIso(), updatedAt: nowIso(), rev: (cur.rev || 1) + 1 };
        if (!DRY) { await khata.doc(e.id).set(rec); app.set(e.id, rec); }
        if (del) for (const c of [...app.values()]) {
          if (c.type !== 'entry' || c.deleted || c.posCancelWarn || !(c.posBill === e.id || (Array.isArray(c.posBillIds) && c.posBillIds.includes(e.id)))) continue;
          const r2 = { ...c, posCancelWarn: 'Bill ' + no + ' POS mein nahi / CANCEL — payment check karein', updatedAt: nowIso() }; if (!DRY) { await khata.doc(c.id).set(r2); app.set(c.id, r2); }
        }
        fixed.push({ appId: q.appId, name, id: e.id, txt: `bill ${no}: ${txt}`, amt: Number(e.amount) || 0 }); log(`🔎 ${name} · bill ${no}: ${txt}`);
      };
      if (!p) {
        let other = null; try { other = (await pool.request().input('n', sql.VarChar(50), no).query(`SELECT TOP 1 PurchaseID, DocStatusID FROM dbo.Purchase WHERE PurchaseNo = @n`)).recordset[0] || null; } catch {}
        if (other) { note('idx', `POS mein bill ${no} doosre number (ID ${other.PurchaseID}) par hai — 🧾 bill dekh kar theek karein`); continue; }
        if (dels >= JZ_MAX_DEL) { note('gone', 'POS mein yeh bill nahi mila (delete) — agle chakkar mein app se bhi hat jayega'); continue; }
        dels++; await fix({ deleted: true, posStatus: 3, note: ('⛔ POS mein nahi (delete) · ' + (e.note || '')).slice(0, 200) }, 'POS mein yeh bill hi nahi (delete) — app se bhi hataya', true); continue;
      }
      if (Number(p.DocStatusID) === 3) {
        if (dels >= JZ_MAX_DEL) { note('gone', 'POS mein yeh bill CANCEL hai — agle chakkar mein app se bhi hat jayega'); continue; }
        dels++; await fix({ deleted: true, posStatus: 3, note: ('⛔ POS mein CANCEL · ' + (e.note || '')).slice(0, 200), cancelledAt: nowIso() }, 'POS mein CANCEL — app se bhi hataya', true); continue;
      }
      const net = Math.round((Number(p.Net) || 0) * 100), chg = {};
      if (net > 0 && Math.abs(net - (Number(e.amount) || 0)) > 100) chg.amount = net;
      const pAcc = Number(p.PAcc) || 0, pName = String(p.PartyName || '').trim();
      if (pAcc && pAcc !== Number(q.accId)) {
        const to = acctIds.get(pAcc), tp = to && app.get(to);
        if (tp && !tp.deleted) { await fix({ ...chg, partyId: to }, `POS mein bill ki party "${pName}" hai — entry us khate mein le gaye${chg.amount ? ' (raqam POS jaisi Rs ' + rsTxt(net) + ')' : ''}`); continue; }
        note('party', `POS mein yeh bill ab "${pName}" ka hai — woh khata app mein POS se juda nahi`); continue;
      }
      const posted = vs.filter(r => Number(r.VoucherStatusID) === 2), pl = posted.filter(r => r.PartyID != null), st = Number(p.DocStatusID) || 1;
      if (!posted.length && st !== 2 && Number(e.posStatus) === 2) chg.posStatus = st;   // app ka 📌 ghalat
      if (Object.keys(chg).length) await fix(chg, [chg.amount ? `raqam POS jaisi Rs ${rsTxt(net)}` : '', chg.posStatus ? 'POS mein post nahi — app ka 📌 hataya' : ''].filter(Boolean).join(' · '));
      const mine = pl.filter(r => Number(r.AccountID) === Number(q.accId)), oth = pl.filter(r => Number(r.AccountID) !== Number(q.accId)), code = String((posted[0] || vs[0] || {}).VoucherCode || '').trim();
      if (mine.length) { const d = ymd(mine[0].VoucherDate); note(d < START_DATE ? 'pre' : 'chk', d < START_DATE ? `POS mein is ka voucher ${code} ${d} ka hai (15-Sep se pehle) — POS mein bill ki tareekh dekhein` : `POS mein voucher ${code} isi khate mein hai — 🔄 Taza karein`); continue; }
      if (oth.length) { note('other', `POS ne yeh bill "${String(oth[0].PartyName || '').trim()}" ke khate mein post kiya (${code}) — POS mein bill ki party theek kar ke dobara post karein`); continue; }
      if (posted.length) { note('cash', `POS mein yeh CASH bill hai (${code}) — supplier ke khate mein nahi gaya. App mein is ka cash ada likhna baqi`); continue; }
      if (st === 2) { note('nov', `POS mein bill posted hai magar voucher ${vs.length ? 'cancel' : 'nahi bana'} — POS mein Unpost kar ke dobara Post karein`); continue; }
      note('open', 'POS mein yeh bill abhi POST nahi hua — post hote hi khata barabar');
    }
  }
  const j = JSON.stringify(m);
  if (j !== jzLast && !DRY) { await biz.collection('blueAccess').doc('billJaanch').set({ m, at: Date.now(), n: Object.keys(m).length, pc: os.hostname() }); jzLast = j; if (Object.keys(m).length) log(`🔎 bill jaanch: ${Object.keys(m).length} wajah likhi`); }
  return fixed;
}
function lineOfPc(r) {   // POS voucher line → milanDiffPc ki line (autoMilan + 📜 opening job)
  const desc = String(r.Description || r.VoucherRemarks || '').trim(), note = String(r.SystemNote || '');
  return { d: ymd(r.VoucherDate), code: String(r.VoucherCode || ''), dt: String(r.DocumentType || ''), vt: String(r.VoucherType || ''), no: r.DocumentNo == null ? '' : String(r.DocumentNo),
    amt: Math.round((Number(r.Debit) || 0) * 100) - Math.round((Number(r.Credit) || 0) * 100), desc, appMark: /\[app:/.test(note), vid: Number(r.VoucherID),
    created: new Date(r.CreatedOn || r.VoucherDate).getTime(), open: OPEN_RX.test(desc) || OPEN_RX.test(String(r.VoucherRemarks || '')) || /\[app:(opening|openfix)-/.test(note) };
}
// 2026-10-28 (i): 📜 OPENING FARQ — malik ki ijazat (app ka chip) se milanJobs {dir pos|app, ids:['@opening']}: is khate ka sabqa (15-Sep se pehle + opening voucher)
//   dir pos = POS mein JV "Opening balance farq (app)" (party vs Equity — autoMilan wala) · dir app = app mein "Sabqa baqaya farq theek (POS jaisa)" entry
//   (START_DATE se 1 din pehle, posNo + dailyIncluded false — POS mein kabhi nahi jati, Daily nahi). Har dafa SQL se taza hisaab; barabar ho to 'skip'.
const sideRs = v => 'Rs ' + rsTxt(Math.abs(v)) + (v < -100 ? ' dena' : v > 100 ? ' lena' : '');
async function milanOpening(pool, acctIds, j, say) {
  const appId = String(j.partyId || ''), p = app.get(appId);
  if (!p || p.deleted) { say('opening: khata nahi mila'); return 'fail'; }
  if (p.bank || /\bhbl\b/i.test(String(p.name || '')) || appId === await hblIdPc()) { say(`${p.name}: bank / HBL khata — opening yahan se nahi`); return 'fail'; }   // 2026-10-29 (j)
  let accId = 0; for (const [a, id] of acctIds) if (id === appId) { accId = Number(a); break; }
  if (!accId) { say(`${p.name}: POS se juda nahi`); return 'fail'; }
  const rows = (await pool.request().input('from', sql.Date, START_DATE).input('ac', sql.Int, accId).query(`SELECT v.VoucherID, v.VoucherCode, v.VoucherDate, v.VoucherType, v.DocumentType, v.DocumentNo, v.VoucherRemarks, v.SystemNote, v.CreatedOn, vd.Debit, vd.Credit, vd.Description
    FROM dbo.VoucherDetail vd JOIN dbo.Voucher v ON v.VoucherID = vd.VoucherID WHERE vd.AccountID = @ac AND v.VoucherDate >= @from AND ISNULL(v.VoucherStatusID, 1) <> 3`)).recordset;
  const pre = (await pool.request().input('from', sql.Date, START_DATE).input('ac', sql.Int, accId).query(`SELECT SUM(ISNULL(vd.Debit,0) - ISNULL(vd.Credit,0)) AS Bal
    FROM dbo.VoucherDetail vd JOIN dbo.Voucher v ON v.VoucherID = vd.VoucherID WHERE vd.AccountID = @ac AND v.VoucherDate < @from AND ISNULL(v.VoucherStatusID, 1) <> 3`)).recordset[0];
  const D = milanDiffPc(appId, rows.map(lineOfPc), Math.round((Number(pre?.Bal) || 0) * 100)), fix = D.openApp - D.openPos;
  if (Math.abs(fix) <= 100) { say(`${p.name}: opening pehle se barabar (app ${sideRs(D.openApp)} · POS ${sideRs(D.openPos)})`); return 'skip'; }
  if (DRY) { say(`(dry) ${p.name}: opening farq Rs ${rsTxt(fix)}`); return 'skip'; }
  if (j.dir === 'pos') {
    const amt = rupees(Math.abs(fix)), dr = fix > 0, date = D.openLines.length ? D.openLines[D.openLines.length - 1].d : START_DATE;
    const r = await posWriteVoucher(pool, { voucherId: 0, type: 'JV', date, marker: 'openfix-' + appId + '-' + Date.now().toString(36), remarks: `Opening balance farq theek (app) - ${p.name}`,
      lines: [{ accountId: accId, debit: dr ? amt : 0, credit: dr ? 0 : amt, desc: 'Opening balance farq (app)' },
        { accountId: EQUITY_ACCOUNT_ID, debit: dr ? 0 : amt, credit: dr ? amt : 0, desc: 'Opening balance farq (app) - ' + p.name }] });
    j._fix = { code: r.code, amt: dr ? Math.abs(fix) : -Math.abs(fix) };
    say(`${r.code}: POS ka opening app jaisa — Rs ${rsTxt(Math.abs(fix))} ${dr ? 'lena (Dr)' : 'dena (Cr)'} (POS ${sideRs(D.openPos)} → app ${sideRs(D.openApp)})`); return 'done';
  }
  const delta = -fix, d0 = new Date(START_DATE + 'T12:00:00Z'); d0.setUTCDate(d0.getUTCDate() - 1);
  const id = 'openfix-app-' + appId.replace(/[^\w-]/g, '').slice(0, 40) + '-' + Date.now().toString(36);
  await appWrite(id, { type: 'entry', kind: delta > 0 ? 'payment' : 'borrow', partyId: appId, amount: Math.abs(delta), date: d0.toISOString().slice(0, 10), note: 'Sabqa baqaya farq theek (POS jaisa)', posNo: true, dailyIncluded: false, deleted: false }, null);
  j._fix = { id, amt: delta };
  say(`${p.name}: app ka sabqa POS jaisa — Rs ${rsTxt(Math.abs(delta))} ${delta > 0 ? 'kam dena / zyada lena' : 'zyada dena / kam lena'} (app ${sideRs(D.openApp)} → POS ${sideRs(D.openPos)})`); return 'done';
}
// 2026-10-29 (j): ↩ OPENING THEEK WAPAS — malik (HBL khata: "App ko POS jaisa" ne 15-Sep se pehle ki purani app entries nahi gini → ghalat "Sabqa baqaya farq theek"
//   Rs 771,134): "jo bhi ho meri ijazat ke bina na ho". App ka "↩ Opening theek ki jaanch" chip → milanJobs {dir, ids:['@undo-opening', <asal job id>]}: asal '@opening'
//   job ne jo banaya — dir app = app ki 'openfix-app-…' entry 🗑 · dir pos = POS ka JV (SystemNote mein [app:openfix-…] ho tab hi) delete. Asal job par undoneAt.
//   Kuch na mile = skip (pehle hi hata). AI nahi.
let hblC = { at: 0, id: '' };   // app ka chuna HBL khata (bankSms/_alias m['@hbl']) — 10 min yaad
async function hblIdPc() { if (Date.now() - hblC.at < 10 * 60000) return hblC.id; try { const d = await biz.collection('bankSms').doc('_alias').get(); hblC = { at: Date.now(), id: String((d.data() || {}).m?.['@hbl'] || '') }; } catch { hblC.at = Date.now(); } return hblC.id; }
async function milanOpeningUndo(pool, j, origId, say) {
  const ref = biz.collection('milanJobs').doc(String(origId)), sn = await ref.get(), o = sn.exists ? (sn.data() || {}) : null;
  if (!o || !Array.isArray(o.ids) || o.ids[0] !== '@opening' || String(o.partyId) !== String(j.partyId)) { say('asal opening job nahi mila'); return 'fail'; }
  if (o.undoneAt) { say('pehle hi wapas ho chuka'); return 'skip'; }
  const p = app.get(String(o.partyId)) || {}, name = p.name || String(o.partyId);
  let r = 'skip';
  if (o.dir === 'app') {
    const pre = 'openfix-app-' + String(o.partyId).replace(/[^\w-]/g, '').slice(0, 40) + '-', t = Number(o.doneAt) || Number(o.at) || 0;
    let e = o.fix && o.fix.id ? app.get(String(o.fix.id)) : null;
    if (!e) e = [...app.values()].filter(x => x.type === 'entry' && String(x.id).startsWith(pre) && !x.deleted && Math.abs((Number(x.createdAt) || 0) - t) < 30 * 60000)
      .sort((a, b) => Math.abs((Number(a.createdAt) || 0) - t) - Math.abs((Number(b.createdAt) || 0) - t))[0] || null;
    if (!e || e.deleted) say(`${name}: app ki "Sabqa baqaya farq theek" entry pehle hi hati hui`);
    else { if (!DRY) await appWrite(e.id, { ...e, deleted: true, note: String(e.note || '') + ' · ↩ wapas (malik)' }, e); say(`${name}: app ki "Sabqa baqaya farq theek" Rs ${rsTxt(Number(e.amount) || 0)} hata di`); r = 'done'; }
  } else {
    const hit = (o.log || []).map(x => String(x).match(/^(JV-\S+): POS ka opening app jaisa/)).find(Boolean), code = (o.fix && o.fix.code) || (hit ? hit[1] : '');
    if (!code) { say(`${name}: POS JV ka number nahi mila`); return 'fail'; }
    const v = (await pool.request().input('c', sql.VarChar(50), code).query('SELECT TOP 1 VoucherID, SystemNote FROM dbo.Voucher WHERE VoucherCode = @c ORDER BY VoucherID DESC')).recordset[0];
    if (!v) say(`${name}: ${code} POS mein pehle hi nahi`);
    else if (!/\[app:openfix-/.test(String(v.SystemNote || ''))) { say(`${name}: ${code} app ka opening JV nahi lagta — nahi chheda`); return 'fail'; }
    else { if (!DRY) await posDeleteVoucher(pool, Number(v.VoucherID)); say(`${code}: POS se hata diya (${name} ka opening wapas)`); r = 'done'; }
  }
  if (!DRY) await ref.set({ undoneAt: Date.now(), undoJob: String(j.id || '') }, { merge: true });
  return r;
}
async function autoMilan(pool, acct, acctIds, importVoucher) {
  const rows = (await pool.request().input('from', sql.Date, START_DATE).query(`SELECT vd.AccountID, v.VoucherID, v.VoucherCode, v.VoucherDate, v.VoucherType, v.DocumentType, v.DocumentNo, v.VoucherRemarks, v.SystemNote, v.CreatedOn, vd.Debit, vd.Credit, vd.Description
    FROM dbo.VoucherDetail vd JOIN dbo.Voucher v ON v.VoucherID = vd.VoucherID
    WHERE v.VoucherDate >= @from AND ISNULL(v.VoucherStatusID, 1) <> 3`)).recordset;
  const pre = (await pool.request().input('from', sql.Date, START_DATE).query(`SELECT vd.AccountID, SUM(ISNULL(vd.Debit,0) - ISNULL(vd.Credit,0)) AS Bal
    FROM dbo.VoucherDetail vd JOIN dbo.Voucher v ON v.VoucherID = vd.VoucherID WHERE v.VoucherDate < @from AND ISNULL(v.VoucherStatusID, 1) <> 3 GROUP BY vd.AccountID`)).recordset;
  const preBy = new Map(pre.map(r => [Number(r.AccountID), Math.round((Number(r.Bal) || 0) * 100)]));
  const byAcc = new Map();
  for (const r of rows) {
    const k = Number(r.AccountID); if (!acctIds.has(k)) continue;
    if (!byAcc.has(k)) byAcc.set(k, []);
    byAcc.get(k).push(lineOfPc(r));
  }
  const now = Date.now(), plans = [], jq = [];
  for (const [accId, appId] of acctIds) {
    const p = app.get(appId); if (!p || p.deleted || p.bank) continue;
    const D = milanDiffPc(appId, byAcc.get(accId) || [], preBy.get(accId) || 0);
    if (Math.abs(D.appBal - D.posBal) <= 100) continue;
    for (const a of D.appOnly) if (/^pos-\d+$/.test(String(a.e.id))) jq.push({ appId, accId, e: a.e });   // 2026-10-28 (h): 🔎 bill jaanch
    const fix = D.openApp - D.openPos, why = [];
    if (D.diff.length) why.push('raqam farq ' + D.diff.length);
    if (D.appOnly.some(a => !sendElig(a.e))) why.push('app entry jo POS mein nahi jaati');
    if (D.appOnly.some(a => now - ms(a.e.createdAt) < AUTO_FRESH)) why.push('nayi app entry');
    const badPos = x => x.appMark || !/^(CPV|CRV|JV|BPV|BRV)-/i.test(x.code) || x.dt.toUpperCase() !== x.vt.toUpperCase() || !(x.no === '' || x.no === '0') || now - x.created < AUTO_FRESH;
    if (D.posOnly.some(badPos)) why.push('POS line jo app mein khud nahi aati (bill / app ka voucher / nayi)');
    if (D.appOnly.length && D.posOnly.length) why.push('dono taraf alag entries (shayad ek hi len-den do jagah alag likha — dohra ban jata)');   // sirf ek taraf ka kaam khud
    const codes = [...new Set(D.posOnly.map(x => x.code))];
    if (D.appOnly.length + codes.length > AUTO_MAX_N) why.push('bohat zyada entries');
    if (why.length || (!D.appOnly.length && !codes.length)) continue;   // 2026-10-29 (j): opening farq KABHI khud nahi (malik: "jo bhi ho meri ijazat ke bina na ho") — sirf 📜 chip se
    const h = hash({ a: D.appOnly.map(a => a.e.id).sort(), c: codes.sort(), f: 0 });
    const t = autoTried.get(appId); if (t && t.h === h && now - t.at < 6 * 3600000) continue;
    plans.push({ appId, accId, p, D, fix: 0, codes, h, of: fix });
  }
  let jzFixed = []; try { jzFixed = await billJaanch(pool, acctIds, jq); } catch (e) { log('🔎 bill jaanch masla: ' + e.message); }
  if (!plans.length && !jzFixed.length) return;
  const purAc = plans.length ? await purchaseAccount(pool) : 0, today = todayPk(), sumRef = biz.collection('blueAccess').doc('autoMilan');
  let sum = {}; try { sum = (await sumRef.get()).data() || {}; } catch {}
  const m = sum.d === today ? { ...(sum.m || {}) } : {};
  const doneCodes = new Set(); let acted = 0;
  for (const P of plans.slice(0, AUTO_MAX_KH)) {
    const L = [], say = x => { L.push(x); log('🤖 ' + x); };
    let done = 0, fail = 0, skip = 0; const count = r => { if (r === 'done') done++; else if (r === 'skip') skip++; else fail++; };
    say(`${P.p.name}: app Rs ${rsTxt(P.D.appBal)} · POS Rs ${rsTxt(P.D.posBal)} — khud barabar (${P.codes.length} POS → app · ${P.D.appOnly.length} app → POS${P.fix ? ' · opening Rs ' + rsTxt(P.fix) : ''})`);
    try {
      const todo = P.codes.filter(c => !doneCodes.has(c));
      if (todo.length) { const vs = await vouchersByCode(pool, todo); for (const c of todo) { doneCodes.add(c); count(await milanImportOne(acctIds, importVoucher, vs.get(c), c, say)); } }
      for (const a of P.D.appOnly) count(await milanSendOne(pool, acct, a.e.id, say, purAc));
      if (P.fix && !DRY) {
        const amt = rupees(Math.abs(P.fix)), dr = P.fix > 0, date = P.D.openLines.length ? P.D.openLines[P.D.openLines.length - 1].d : START_DATE;
        const r = await posWriteVoucher(pool, { voucherId: 0, type: 'JV', date, marker: 'openfix-' + P.appId + '-' + Date.now().toString(36), remarks: `Opening balance farq theek (app) - ${P.p.name}`,
          lines: [{ accountId: P.accId, debit: dr ? amt : 0, credit: dr ? 0 : amt, desc: 'Opening balance farq (app)' },
            { accountId: EQUITY_ACCOUNT_ID, debit: dr ? 0 : amt, credit: dr ? amt : 0, desc: 'Opening balance farq (app) - ' + P.p.name }] });
        done++; say(`${r.code}: opening POS mein app jaisa — Rs ${rsTxt(Math.abs(P.fix))} ${dr ? 'lena (Dr)' : 'dena (Cr)'} (POS opening Rs ${rsTxt(P.D.openPos)} → app Rs ${rsTxt(P.D.openApp)})`);
      }
    } catch (e) { fail++; say('masla: ' + (e.message || e)); }
    if (fail) autoTried.set(P.appId, { h: P.h, at: Date.now() }); else autoTried.delete(P.appId);
    if (DRY) continue;
    const jid = 'auto' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
    await biz.collection('milanJobs').doc(jid).set({ id: jid, partyId: P.appId, dir: 'auto', ids: [...P.D.appOnly.map(a => a.e.id), ...P.codes].slice(0, 300), n: P.D.appOnly.length + P.codes.length + (P.fix ? 1 : 0),
      amt: P.D.appBal - P.D.posBal, at: Date.now(), by: 'auto', byName: 'Shop PC (auto)', status: 'done', done, fail, skip, log: L.slice(0, 120), doneAt: Date.now() }).catch(e => log('🤖 job likhna: ' + e.message));
    m[P.appId] = { at: Date.now(), name: String(P.p.name || '').slice(0, 60), n: done, fail, txt: L.slice(1, 6).join(' | ').slice(0, 400), farq: P.D.appBal - P.D.posBal };
    if (done) acted++;
  }
  const jzBy = new Map(); for (const f of jzFixed) { if (!jzBy.has(f.appId)) jzBy.set(f.appId, []); jzBy.get(f.appId).push(f); }   // 2026-10-28 (h): 🔎 bill jaanch ke khud theek
  for (const [appId, F] of jzBy) {
    const prev = m[appId] && Date.now() - (m[appId].at || 0) < 60000 ? m[appId] : null, L = F.map(f => f.txt);
    m[appId] = { at: Date.now(), name: F[0].name, n: (prev?.n || 0) + F.length, fail: prev?.fail || 0, txt: [prev?.txt, ...L].filter(Boolean).join(' | ').slice(0, 400), farq: prev?.farq || 0 };
    if (!DRY) { const jid = 'auto' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
      await biz.collection('milanJobs').doc(jid).set({ id: jid, partyId: appId, dir: 'auto', ids: F.map(f => f.id).slice(0, 300), n: F.length, amt: 0, at: Date.now(), by: 'auto', byName: 'Shop PC (bill jaanch)', status: 'done', done: F.length, fail: 0, skip: 0, log: ['🔎 Bill jaanch — POS asal', ...L].slice(0, 120), doneAt: Date.now() }).catch(e => log('🔎 job likhna: ' + e.message)); }
    acted++;
  }
  if (!DRY) await sumRef.set({ d: today, m, at: Date.now(), pc: os.hostname() }).catch(e => log('🤖 autoMilan doc: ' + e.message));
  if (acted) { log(`🤖 auto milan: ${acted} khate khud barabar`); ledgerForce = Date.now(); }
}
// 2026-10-27 (f): EK app entry POS mein (milan job / 🤖 auto milan dono) — 'done' | 'skip' | 'fail'
async function milanSendOne(pool, acct, id, say, purAc) {
  const e = app.get(id);
  if (!e || e.deleted) { say(`${id}: entry nahi mili / delete`); return 'fail'; }
  if (e.transferId) return milanTransfer(pool, acct, e, say);   // 2026-10-27 (e): ⇄ purana transfer bhi
  if (!acct.has(e.partyId)) { say(`${id}: party POS se judi nahi`); return 'fail'; }
  if (String(id).startsWith('pos-') || e.purchase) { say(`${id}: purchase bill — voucher nahi banta (sync.js)`); return 'fail'; }
  const key = 'entry:' + id, link = links.get(key);
  if ((link && link.voucherId && !link.deleted) || e.posCode) { const fx = await fixCode([id], link, '📤').catch(() => false); say(`${id}: pehle se POS mein (${link?.code || e.posCode}) — dohra nahi banaya${fx ? ' · app par voucher number wapas likh diya' : ''}`); return 'skip'; }
  const mk = DRY ? null : (await pool.request().input('m', sql.VarChar(120), '%[[]app:' + id + ']%').query('SELECT TOP 1 VoucherID, VoucherCode FROM dbo.Voucher WHERE SystemNote LIKE @m AND VoucherStatusID <> 3')).recordset[0];
  if (mk) { await setLink(key, { appHash: appHashEntry(e), voucherId: mk.VoucherID, code: mk.VoucherCode, posHash: null }); await markApp([id], { posCode: mk.VoucherCode, posError: null }); say(`${id}: POS mein pehle se ${mk.VoucherCode} — sirf jor diya`); return 'skip'; }
  const twin = DRY ? null : await posTwin(pool, acct.get(e.partyId).accountId, e);   // 2026-10-27 (e): purana POS data = dohra voucher na bane
  if (twin) { say(`${id}: POS mein ${twin.VoucherCode} (${ymd(twin.VoucherDate)}) isi raqam ka pehle se hai, kisi app entry se juda nahi — dohra nahi banaya. POS milan 🔄 Taza karke dekhein`); return 'fail'; }
  let spec = null;
  if (e.kind === 'borrow' && app.get(e.partyId)?.bank) { say(`${id}: bank / loan khata — Saman liya ka purchase JV nahi banta`); return 'fail'; }
  if (e.kind === 'borrow') { if (!purAc) { say(`${id}: POS ka purchase account nahi mila (Defaults) — Saman liya nahi bana`); return 'fail'; } spec = borrowToVoucher(e, acct, purAc); }
  else spec = appEntryToVoucher(e, acct);
  if (!spec) { say(`${id}: ${e.kind} POS mein nahi ban sakti`); return 'fail'; }
  if (DRY) { say(`DRY: ${spec.type} ${acct.get(e.partyId).name} Rs ${rupees(e.amount)} ${e.date}`); return 'skip'; }
  const r = await posWriteVoucher(pool, { voucherId: 0, type: spec.type, date: e.date, remarks: spec.remarks, marker: e.id, lines: spec.lines });
  await setLink(key, { appHash: appHashEntry(e), voucherId: r.voucherId, code: r.code, posHash: null });
  await markApp([id], { posCode: r.code, posError: null });
  say(`${r.code}: ${acct.get(e.partyId).name} · Rs ${rupees(e.amount)} · ${e.date} (${e.kind})`);
  return 'done';
}
async function vouchersByCode(pool, codes) {
  if (!codes.length) return new Map();
  const req = pool.request(); codes.forEach((c, i) => req.input('c' + i, sql.NVarChar(40), c));
  const rows = (await req.query(`SELECT v.VoucherID, v.VoucherCode, v.VoucherType, v.VoucherDate, v.VoucherRemarks, v.SystemNote, v.UpdatedOn, v.CreatedOn,
      vd.VoucherDetailID, vd.AccountID, vd.Description, vd.Debit, vd.Credit
    FROM dbo.Voucher v JOIN dbo.VoucherDetail vd ON vd.VoucherID = v.VoucherID
    WHERE v.VoucherCode IN (${codes.map((_, i) => '@c' + i).join(',')}) AND v.VoucherStatusID <> 3`)).recordset;
  const vs = new Map();
  for (const r of rows) { const k = String(r.VoucherCode); if (!vs.has(k)) vs.set(k, { ...r, lines: [] }); vs.get(k).lines.push(r); }
  return vs;
}
const voucherLinked = vid => { for (const l of links.values()) if (l && Number(l.voucherId) === Number(vid) && !l.deleted) return true; return false; };
// EK POS voucher app mein (milan job dir app / 🤖 auto) — app ka banaya (opening / [app:…]) KABHI dobara nahi
async function milanImportOne(acctIds, importVoucher, v, c, say) {
  if (!v) { say(`${c}: POS mein nahi mila / cancel`); return 'fail'; }
  if (!v.lines.some(l => acctIds.has(l.AccountID))) { say(`${c}: is voucher mein judi party ki line nahi`); return 'fail'; }
  if (/\[app:/.test(String(v.SystemNote || '')) && !voucherLinked(v.VoucherID)) { say(`${c}: yeh voucher app ne hi POS mein banaya tha (opening / app entry) — app mein dobara nahi`); return 'skip'; }
  try { await importVoucher(v, true); say(`${c}: app mein likh diya`); return 'done'; } catch (e) { say(`${c}: ${e.message || e}`); return 'fail'; }
}
// 2026-11-11 (t): ⚖️ EK VOUCHER SE BARABAR (malik: "ek hi voucher daalein aur app jaisa baqaya POS mein aa jaye · koi bhi khata ho" — HBL app Rs 10,306 · POS Rs 933,115).
//   milanJobs {dir:'pos', ids:['@balance'] | ['@balance','dry']}: (1) [w6 se HATA — transfer bhi alag voucher nahi, malik: "sirf ek voucher"]
//   (2) har app-only entry (transfer ki dono taraf bhi) par posNo + balFix (is voucher mein shamil — baad mein alag se POS mein na jayein, warna farq dobara)
//   (3) EK JV: khata vs Equity = app baqaya - POS baqaya (us waqt SQL se taza). 'dry' = sirf raqam batao, kuch na likho. Bank / HBL bhi. ↩ = ['@undo-balance', job]. AI nahi.
async function milanBalance(pool, acct, acctIds, j, say, purAc, jid) {
  const appId = String(j.partyId || ''), p = app.get(appId), dry = DRY || (Array.isArray(j.ids) && j.ids[1] === 'dry');
  if (!p || p.deleted) { say('khata nahi mila'); return 'fail'; }
  let accId = 0; for (const [a, id] of acctIds) if (id === appId) { accId = Number(a); break; }
  if (!accId) { say(`${p.name}: POS se juda nahi`); return 'fail'; }
  const load = async () => {
    const rows = (await pool.request().input('from', sql.Date, START_DATE).input('ac', sql.Int, accId).query(`SELECT v.VoucherID, v.VoucherCode, v.VoucherDate, v.VoucherType, v.DocumentType, v.DocumentNo, v.VoucherRemarks, v.SystemNote, v.CreatedOn, vd.Debit, vd.Credit, vd.Description
      FROM dbo.VoucherDetail vd JOIN dbo.Voucher v ON v.VoucherID = vd.VoucherID WHERE vd.AccountID = @ac AND v.VoucherDate >= @from AND ISNULL(v.VoucherStatusID, 1) <> 3`)).recordset;
    const pre = (await pool.request().input('from', sql.Date, START_DATE).input('ac', sql.Int, accId).query(`SELECT SUM(ISNULL(vd.Debit,0) - ISNULL(vd.Credit,0)) AS Bal
      FROM dbo.VoucherDetail vd JOIN dbo.Voucher v ON v.VoucherID = vd.VoucherID WHERE vd.AccountID = @ac AND v.VoucherDate < @from AND ISNULL(v.VoucherStatusID, 1) <> 3`)).recordset[0];
    return milanDiffPc(appId, rows.map(lineOfPc), Math.round((Number(pre?.Bal) || 0) * 100));
  };
  const D = await load();
  // (w6) 2026-11-17 malik: "pos mein aik hi voucher bana kar pos ko apps jaisa — sab entries nahi": transfer bhi ALAG voucher se NAHI jata (pehle milanSendOne).
  //   Is khate ki har app-only entry (transfer ki dono taraf bhi) par posNo + balFix — baad mein khud POS mein na jaye (warna farq dobara); doosra khata apne ⚖️ se.
  const tOk = e => e.transferId && !String(e.transferId).startsWith('posv') && !String(e.posVoucher || '').trim() && !String(e.posCode || '').trim() && e.posNo !== true;
  const markIds = () => { const s = new Set(); for (const a of D.appOnly) { const e = a.e; if (e.transferId ? !tOk(e) : !sendElig(e) && !cashElig(e)) continue; if (e.transferId) { for (const id of [`transfer-${e.transferId}-out`, `transfer-${e.transferId}-in`]) if (app.get(id)) s.add(id); } else s.add(String(e.id)); } return [...s]; };
  const fix = D.appBal - D.posBal, nT = new Set(D.appOnly.filter(a => a.e.transferId).map(a => String(a.e.transferId))).size;
  if (dry) {
    say(`JAANCH ${p.name}: app ${sideRs(D.appBal)} · POS ${sideRs(D.posBal)} · farq Rs ${rsTxt(Math.abs(fix))} · POS mein sirf EK JV (khata ↔ Equity) · koi entry / transfer alag nahi jayega · app mein kuch nahi banega${D.appOnly.length ? ` · ${D.appOnly.length} app wali entries (${nT} transfer) is JV mein shamil` : ''} (kuch likha nahi)`);
    j._fix = { dry: 1, app: D.appBal, pos: D.posBal, tr: nT, mk: D.appOnly.length }; return 'skip';
  }
  if (Math.abs(fix) <= 100) { say(`${p.name}: pehle se barabar (app ${sideRs(D.appBal)} · POS ${sideRs(D.posBal)})`); return 'skip'; }
  const mk = [];
  for (const id of markIds()) { const e = app.get(id); if (!e || e.deleted) continue; await appWrite(e.id, { ...e, posNo: true, balFix: String(jid || '') }, e); mk.push(String(e.id)); }
  const amt = rupees(Math.abs(fix)), dr = fix > 0, today = new Date(Date.now() + 5 * 3600000).toISOString().slice(0, 10);
  const r = await posWriteVoucher(pool, { voucherId: 0, type: 'JV', date: today, marker: 'balfix-' + appId + '-' + Date.now().toString(36), remarks: `Baqaya app jaisa (ek voucher) - ${p.name}`,
    lines: [{ accountId: accId, debit: dr ? amt : 0, credit: dr ? 0 : amt, desc: 'Baqaya app jaisa (Blue Khata)' },
      { accountId: EQUITY_ACCOUNT_ID, debit: dr ? 0 : amt, credit: dr ? amt : 0, desc: 'Baqaya app jaisa - ' + p.name }] });
  j._fix = { code: r.code, amt: dr ? Math.abs(fix) : -Math.abs(fix), mk: mk.slice(0, 400) };
  say(`${r.code}: POS ka baqaya app jaisa — Rs ${rsTxt(Math.abs(fix))} ${dr ? 'lena (Dr)' : 'dena (Cr)'} (POS ${sideRs(D.posBal)} → app ${sideRs(D.appBal)}) · ${mk.length} purani entries shamil`); return 'done';
}
async function milanBalanceUndo(pool, j, origId, say) {
  const ref = biz.collection('milanJobs').doc(String(origId)), sn = await ref.get(), o = sn.exists ? (sn.data() || {}) : null;
  if (!o || !Array.isArray(o.ids) || o.ids[0] !== '@balance' || o.ids[1] === 'dry' || String(o.partyId) !== String(j.partyId)) { say('asal barabar wala job nahi mila'); return 'fail'; }
  if (o.undoneAt) { say('pehle hi wapas ho chuka'); return 'skip'; }
  const p = app.get(String(o.partyId)) || {}, name = p.name || String(o.partyId), code = (o.fix && o.fix.code) || '';
  if (!code) { say(`${name}: POS JV ka number nahi mila`); return 'fail'; }
  const v = (await pool.request().input('c', sql.VarChar(50), code).query('SELECT TOP 1 VoucherID, SystemNote FROM dbo.Voucher WHERE VoucherCode = @c ORDER BY VoucherID DESC')).recordset[0];
  if (v && !/\[app:balfix-/.test(String(v.SystemNote || ''))) { say(`${name}: ${code} barabar wala JV nahi lagta — nahi chheda`); return 'fail'; }
  if (v && !DRY) await posDeleteVoucher(pool, Number(v.VoucherID));
  let n = 0;
  for (const id of ((o.fix && o.fix.mk) || [])) { const e = app.get(String(id)); if (!e || e.balFix !== String(origId)) continue; if (!DRY) await appWrite(e.id, { ...e, posNo: false, balFix: '' }, e); n++; }
  if (!DRY) await ref.set({ undoneAt: Date.now() }, { merge: true });
  say(`${v ? code + ': POS se hata diya' : code + ' POS mein pehle hi nahi'} · ${n} entries ka nishan hata (${name})`); return 'done';
}
// 2026-11-16 (w): ↩ normal barabar job (dir app / pos) ki bani hui cheezein wapas — POS voucher + app entry DONO (malik ka hukum). Purana job: mk nahi to log ki 'done' lines.
function milanMade(o) {
  if (o && o.fix && Array.isArray(o.fix.mk) && o.fix.mk.length && typeof o.fix.mk[0] === 'string' && o.fix.mkJob) return o.fix.mk.map(String);
  const out = [];
  for (const x of (Array.isArray(o && o.log) ? o.log : [])) {
    const t = String(x), ma = t.match(/^(.+?): app mein likh diya$/);   // (w4) 'auto' (PC ne khud) = dono taraf
    if (o.dir !== 'pos' && ma) { out.push(ma[1].trim()); continue; }
    if (o.dir !== 'app') { const m = t.match(/^([A-Za-z]{2,6}-\d{2,}): /); if (m && !/pehle se|sirf jor|app mein likh diya/.test(t)) out.push(m[1]); }
  }
  return [...new Set(out)];
}
async function milanJobUndo(pool, j, origId, say) {
  const ref = biz.collection('milanJobs').doc(String(origId)), sn = await ref.get(), o = sn.exists ? (sn.data() || {}) : null;
  if (!o || !['app', 'pos', 'auto'].includes(o.dir) || /bill jaanch/i.test(String(o.byName || '')) || (Array.isArray(o.ids) && String(o.ids[0] || '').startsWith('@')) || String(o.partyId) !== String(j.partyId)) { say('asal job nahi mila'); return 'fail'; }
  if (o.undoneAt) { say('yeh kaam pehle hi wapas ho chuka'); return 'skip'; }
  const made = milanMade(o), was = new Set((o.undone || []).map(String)), want = Array.isArray(j.ids) ? j.ids.slice(2).map(String) : [];   // (w3) malik ne jo tick kiye — sirf wohi (aur sirf isi job ke bane)
  const codes = made.filter(c => !was.has(c) && (!want.length || want.includes(c))); if (!codes.length) { say('is job mein hatane ko kuch nahi bacha'); return 'skip'; }
  const okC = [], kindOf = c => (o.dir === 'auto' ? ((o.log || []).some(x => String(x) === c + ': app mein likh diya') ? 'app' : 'pos') : o.dir);
  let ok = 0, bad = 0;
  for (const c of codes.slice(0, 300)) {
    try {
      const keys = []; for (const [k, l] of links) if (l && String(l.code) === c && !l.deleted) keys.push(k);
      const v = (await pool.request().input('c', sql.VarChar(50), c).query('SELECT TOP 1 VoucherID, SystemNote, CreatedOn FROM dbo.Voucher WHERE VoucherCode = @c AND ISNULL(VoucherStatusID, 1) <> 3 ORDER BY VoucherID DESC')).recordset[0];
      if (kindOf(c) === 'pos' && v && !/\[app:/.test(String(v.SystemNote || ''))) { say(`${c}: yeh voucher app ne nahi banaya — nahi chheda`); bad++; continue; }
      if (kindOf(c) === 'app' && !keys.length) { say(`${c}: app mein is ki entry nahi mili — nahi chheda`); bad++; continue; }
      if (v && !DRY) await posDeleteVoucher(pool, Number(v.VoucherID));
      let n = 0;
      for (const k of keys) {
        const ids = k.startsWith('transfer:') ? [`transfer-${k.slice(9)}-out`, `transfer-${k.slice(9)}-in`] : k.startsWith('entry:') ? [k.slice(6)] : [];
        let first = null;
        for (const id of ids) { const d = app.get(id); if (!d || d.deleted) continue; const rec = DRY ? d : await appWrite(id, { ...d, deleted: true }, d); if (!first) first = rec; n++; }
        await setLink(k, { voucherId: 0, deleted: true, ...(first ? { appHash: appHashEntry({ ...first, deleted: true }) } : {}) });
      }
      say(`${c}: ${v ? 'POS se hata' : 'POS mein pehle hi nahi'} · app ki ${n} entry 🗑`); ok++; okC.push(c);
    } catch (e) { say(`${c}: ${e.message || e}`); bad++; }
  }
  const und = [...new Set([...was, ...okC])];
  if (!DRY) await ref.set({ undone: und, undoJob: String(j.id || ''), ...(made.every(c => und.includes(c)) ? { undoneAt: Date.now() } : {}) }, { merge: true });
  say(`↩ wapas: ${ok} hat gaye${bad ? ` · ${bad} nahi` : ''}`);
  return bad && !ok ? 'fail' : 'done';
}
async function runMilanJobs(pool, acct, acctIds, importVoucher) {
  const snap = await biz.collection('milanJobs').where('status', '==', 'new').limit(25).get();   // 2026-10-27: 'sab khate' ek saath
  for (const d of snap.docs) {
    const j = d.data() || {}, ref = d.ref, ids = Array.isArray(j.ids) ? j.ids.map(String).slice(0, 300) : [], L = [];
    const say = m => { L.push(m); log('⚖️ ' + m); };
    await ref.set({ status: 'working', startAt: Date.now() }, { merge: true });
    let done = 0, fail = 0, skip = 0;
    const count = r => { if (r === 'done') done++; else if (r === 'skip') skip++; else fail++; };
    try {
      if (ids.length === 1 && ids[0] === '@opening') count(await milanOpening(pool, acctIds, j, say));   // 2026-10-28 (i): 📜 opening farq (malik ki ijazat)
      else if (ids[0] === '@undo-opening' && ids[1]) count(await milanOpeningUndo(pool, { ...j, id: d.id }, ids[1], say));
      else if (ids[0] === '@balance') count(await milanBalance(pool, acct, acctIds, j, say, await purchaseAccount(pool), d.id));   // 2026-11-11 (t): ⚖️ ek voucher se barabar
      else if (ids[0] === '@undo-balance' && ids[1]) count(await milanBalanceUndo(pool, { ...j, id: d.id }, ids[1], say));   // 2026-10-29 (j): ↩ wapas (malik ki ijazat)
      else if (ids[0] === '@undo-job' && ids[1]) count(await milanJobUndo(pool, { ...j, id: d.id }, ids[1], say));   // 2026-11-16 (w): ↩ barabar wala kaam wapas (malik)
      else if (j.dir === 'pos') {
        const purAc = await purchaseAccount(pool);
        const mk = [];
        for (const id of ids) { const r = await milanSendOne(pool, acct, id, say, purAc); count(r); const pc = r === 'done' && String((app.get(id) || {}).posCode || ''); if (pc) mk.push(pc); }
        j._fix = { mk: mk.slice(0, 300), mkJob: 1 };
      } else if (j.dir === 'app') {
        if (!ids.length) say('koi voucher nahi');
        else { const vs = await vouchersByCode(pool, ids), mk = []; for (const c of ids) { const r = await milanImportOne(acctIds, importVoucher, vs.get(c), c, say); count(r); if (r === 'done') mk.push(c); } j._fix = { mk: mk.slice(0, 300), mkJob: 1 }; }
      } else say('dir ghalat: ' + j.dir);
    } catch (e) { say('masla: ' + (e.message || e)); fail++; }
    await ref.set({ status: 'done', done, fail, skip, log: L.slice(0, 120), doneAt: Date.now(), ...(j._fix ? { fix: j._fix } : {}) }, { merge: true });
    log(`⚖️ milan job ${d.id} (${j.dir}): ${done} bane · ${skip} pehle se · ${fail} nahi`);
    ledgerForce = Date.now();   // isi chakkar ke aakhir mein POS baqaya + lines taza (app ki farq screen foran theek)
  }
}
// 2026-10-27 (e): party ke account par ±3 din mein wahi raqam / wahi taraf (lena Dr, dena Cr) wala voucher jo kisi link mein nahi = shayad haath se bana
async function posTwin(pool, accountId, e) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(e.date || ''))) return null;
  const amt = rupees(e.amount); if (!(amt > 0)) return null;
  const dr = ['credit', 'payment'].includes(e.kind) ? 1 : 0;   // payment / udhar = party Dr · wasooli / Saman liya = party Cr
  const d0 = new Date(e.date + 'T00:00:00Z'), d1 = new Date(d0.getTime() - 3 * 86400000), d2 = new Date(d0.getTime() + 3 * 86400000);
  const rows = (await pool.request().input('d1', sql.Date, d1).input('d2', sql.Date, d2).input('a', sql.Float, amt).input('ac', sql.Int, accountId).query(`
    SELECT v.VoucherID, v.VoucherCode, v.VoucherDate FROM dbo.Voucher v JOIN dbo.VoucherDetail vd ON vd.VoucherID = v.VoucherID
    WHERE v.VoucherStatusID <> 3 AND v.VoucherDate BETWEEN @d1 AND @d2 AND vd.AccountID = @ac AND ABS(ISNULL(vd.${dr ? 'Debit' : 'Credit'}, 0) - @a) < 0.01`)).recordset;
  const used = new Set([...links.values()].filter(l => l && l.voucherId && !l.deleted).map(l => Number(l.voucherId)));
  return rows.find(r => !used.has(Number(r.VoucherID))) || null;
}
// 2026-10-27 (e): ⚖️ milan job ka TRANSFER — wahi transferToVoucher (naye transfer jaisa JV). Pehle POS dekho: [app:t-<tid>] marker ya
// ±3 din mein wahi raqam (to Dr / from Cr) wala voucher = dobara NAHI, sirf link + posCode. Rasid nahi chhapti (purani entry).
async function milanTransfer(pool, acct, e, say) {
  const tid = String(e.transferId), base = app.get(`transfer-${tid}-out`) || e, key = 'transfer:' + tid, link = links.get(key);
  const docIds = [`transfer-${tid}-out`, `transfer-${tid}-in`].filter(x => app.has(x));
  if (tid.startsWith('posv')) { say(`${e.id}: yeh transfer POS se aaya tha — kuch nahi kiya`); return 'skip'; }
  if (base.deleted) { say(`${e.id}: transfer delete hai`); return 'fail'; }
  const miss = [base.fromPartyId, base.toPartyId].filter(x => !acct.has(x));
  if (miss.length) { say(`${e.id}: transfer ka ${miss.map(x => app.get(x)?.name || x).join(' + ')} khata POS se juda nahi — pehle khata POS mein jorein`); return 'fail'; }
  const nm = `${acct.get(base.fromPartyId).name} -> ${acct.get(base.toPartyId).name}`;
  if ((link && link.voucherId && !link.deleted) || base.posCode) { const fx = await fixCode(docIds, link, '📤').catch(() => false); say(`${e.id}: pehle se POS mein (${link?.code || base.posCode}) — ${nm}${fx ? ' · app par voucher number wapas likh diya' : ''}`); return 'skip'; }
  const amt = rupees(base.amount), from = acct.get(base.fromPartyId).accountId, to = acct.get(base.toPartyId).accountId;
  if (!(amt > 0)) { say(`${e.id}: raqam 0 — ${nm}`); return 'fail'; }
  let ex = (await pool.request().input('m', sql.VarChar(120), '%[[]app:t-' + tid + ']%').query('SELECT TOP 1 VoucherID, VoucherCode FROM dbo.Voucher WHERE SystemNote LIKE @m AND VoucherStatusID <> 3')).recordset[0];
  if (!ex && /^\d{4}-\d{2}-\d{2}$/.test(String(base.date || ''))) {
    const d0 = new Date(base.date + 'T00:00:00Z'), d1 = new Date(d0.getTime() - 3 * 86400000), d2 = new Date(d0.getTime() + 3 * 86400000);
    ex = (await pool.request().input('d1', sql.Date, d1).input('d2', sql.Date, d2).input('a', sql.Float, amt).input('f', sql.Int, from).input('t', sql.Int, to).query(`
      SELECT TOP 1 v.VoucherID, v.VoucherCode FROM dbo.Voucher v WHERE v.VoucherStatusID <> 3 AND v.VoucherDate BETWEEN @d1 AND @d2
        AND EXISTS (SELECT 1 FROM dbo.VoucherDetail a WHERE a.VoucherID = v.VoucherID AND a.AccountID = @t AND ABS(ISNULL(a.Debit, 0) - @a) < 0.01)
        AND EXISTS (SELECT 1 FROM dbo.VoucherDetail b WHERE b.VoucherID = v.VoucherID AND b.AccountID = @f AND ABS(ISNULL(b.Credit, 0) - @a) < 0.01)`)).recordset[0];
  }
  if (ex) {
    if (!DRY) { await setLink(key, { appHash: appHashEntry(base), voucherId: ex.VoucherID, code: ex.VoucherCode, posHash: null }); await markApp(docIds, { posCode: ex.VoucherCode, posError: null }); }
    say(`${e.id}: POS mein pehle se ${ex.VoucherCode} (${nm} · Rs ${amt}) — dobara nahi banaya, sirf jor diya`); return 'skip';
  }
  const spec = transferToVoucher(base, acct);
  if (DRY) { say(`DRY: JV ${nm} Rs ${amt} ${base.date}`); return 'skip'; }
  const r = await posWriteVoucher(pool, { voucherId: 0, type: spec.type, date: base.date, remarks: spec.remarks, marker: 't-' + tid, lines: spec.lines });
  await setLink(key, { appHash: appHashEntry(base), voucherId: r.voucherId, code: r.code, posHash: null });
  await markApp(docIds, { posCode: r.code, posError: null });
  say(`${r.code}: ⇄ ${nm} · Rs ${amt} · ${base.date} (transfer)`); return 'done';
}
function transferToVoucher(out, acct) {
  const from = acct.get(out.fromPartyId), to = acct.get(out.toPartyId);
  const amt = rupees(out.amount), note = String(out.note || '').trim();
  return { type: 'JV', remarks: `${note} - ${from.name} se ${to.name}`, lines: [
    { accountId: to.accountId, debit: amt, credit: 0, desc: `${note} (${from.name} se transfer)` },
    { accountId: from.accountId, debit: 0, credit: amt, desc: `${note} (${to.name} ko transfer)` }] };
}

async function syncEntries(pool, acct) {
  const acctIds = new Map([...acct].map(([appId, a]) => [a.accountId, appId]));
  if (!acctIds.size) return;
  const purAc = await purchaseAccount(pool);   // 2026-10-27: 📦 Saman liya → JV (Purchase account Dr / party Cr)

  // ---------- POS vouchers (CPV / CRV / JV) ----------
  const vrows = (await pool.request().input('d', sql.Date, new Date(START_DATE)).query(`
    SELECT v.VoucherID, v.VoucherCode, v.VoucherType, v.VoucherDate, v.VoucherRemarks, v.SystemNote, v.UpdatedOn, v.CreatedOn,
           vd.VoucherDetailID, vd.AccountID, vd.Description, vd.Debit, vd.Credit
    FROM dbo.Voucher v JOIN dbo.VoucherDetail vd ON vd.VoucherID = v.VoucherID
    WHERE v.VoucherType IN ('CPV','CRV','JV','BPV','BRV') AND v.DocumentType = v.VoucherType
      AND ISNULL(v.DocumentNo,0) = 0 AND v.VoucherStatusID <> 3 AND v.VoucherDate >= @d`)).recordset;
  const vouchers = new Map();
  for (const r of vrows) {
    if (!vouchers.has(r.VoucherID)) vouchers.set(r.VoucherID, { ...r, lines: [] });
    vouchers.get(r.VoucherID).lines.push(r);
  }
  // app se bani (marker) — un ka voucherId
  const appMade = new Map();
  for (const v of vouchers.values()) {
    const mk = String(v.SystemNote || '').match(/\[app:([^\]]+)\]/);
    if (mk) appMade.set(mk[1], v);
  }

  // ---------- app -> POS ----------
  const done = new Set();
  for (const e of app.values()) {
    if (e.type !== 'entry') continue;
    const isTransfer = !!e.transferId;
    const key = isTransfer ? 'transfer:' + e.transferId : 'entry:' + e.id;
    if (done.has(key)) continue;
    done.add(key);
    const fromPos = String(e.id).startsWith('posv-') || String(e.transferId || '').startsWith('posv');
    const lkC = links.get(key), cashGone = e.purchase === true && e.kind === 'borrow' && !!lkC && !!lkC.voucherId && !lkC.deleted;   // (al) cash purchase thi (CPV bana), larke ne udhaar kar di -> CPV hatao
    if ((e.purchase && e.kind !== 'purchaseCash' && !cashGone) || String(e.id).startsWith('pos-')) continue;          // sync.js wali purchase / sabqa (cash purchase neeche)
    if (e.posNo === true) continue;   // 2026-10-12: HBL se bill (GEPCO) — bank se kharcha, POS mein voucher nahi (galla / cash ka nahi)
    let base = e;
    if (isTransfer) {
      base = app.get(`transfer-${e.transferId}-out`) || e;
      if (!acct.has(base.fromPartyId) || !acct.has(base.toPartyId)) {
        await noteSkip(e, base, true, notInPos(!acct.has(base.fromPartyId) ? base.fromPartyId : base.toPartyId)); continue;
      }
    } else {
      if (e.kind === 'purchaseCash' || cashGone) {   // 2026-10-02: cash purchase -> POS mein CPV · (al) 25 Dec se bill juri na ho tab bhi
        const lk = links.get(key);
        if (cashPays(e)) base = cashBase(e);
        else if (lk && lk.voucherId && !lk.deleted) base = { ...e, kind: 'payment', deleted: true };   // jor toota -> CPV hatao
        else continue;
      } else if (!['payment', 'collection', 'credit'].includes(e.kind)
        && !(e.kind === 'borrow' && !fromPos && !e.purchase && !app.get(e.partyId)?.bank && !/sabqa baqaya/i.test(String(e.note || '')) && (links.has(key) || ms(e.createdAt) >= BORROW_FROM))) continue;   // 2026-10-27: 📦 Saman liya (app wali) bhi — nayi khud, purani sirf milan job / jurne ke baad edit
      if (!acct.has(e.partyId)) { await noteSkip(e, e, false, notInPos(e.partyId)); continue; }
      // 2026-10-09: "CASH DIYA" (cashpay-: Cash Khata / Daily Sale ke Closing Cash se payment) = dukan ka cash us account ko -> POS mein
      //   CPV (Cash Payment, parchi "Diye"). Pehle 'credit' hone se "Udhar sale" JV banta tha (POS sale mein ghalat). Jo JV ban chuke, wese hi.
      if (String(e.id).startsWith('cashpay-') && e.kind === 'credit') { const lk0 = links.get(key); if (!lk0 || /^CPV/i.test(String(lk0.code || ''))) base = { ...e, kind: 'payment' }; }
    }
    const link = links.get(key);
    const h = appHashEntry(base);
    if (link && link.appHash === h) {   // (z) 🩹 badla kuch nahi — app par mita number wapas
      await fixCode(isTransfer ? [`transfer-${e.transferId}-out`, `transfer-${e.transferId}-in`] : [e.id], link, 'chakkar').catch(er => log('🩹 number wapas: ' + er.message));
      continue;
    }
    if (!link && inFlight.has(key)) continue;                             // ⚡ tez raasta isay abhi bana raha hai
    if (!link) { inFlight.add(key); syncMine.add(key); }
    if (base.updatedBy === WRITER && link) { await setLink(key, { appHash: h }); continue; }
    if (!link && fromPos) continue;                                        // POS wali, abhi link nahi bana
    if (!link && ms(base.createdAt) < ENABLED_AT && e.kind !== 'purchaseCash') continue;                // purani entry — POS mein nahi bhejni (cash purchase ki hadd CASH_LINK_FROM)
    if (!link && base.deleted) continue;

    const recovered = !link && appMade.get(isTransfer ? 't-' + e.transferId : e.id);
    const vid = link?.voucherId || recovered?.VoucherID || 0;
    const name = isTransfer ? `${acct.get(base.fromPartyId).name} -> ${acct.get(base.toPartyId).name}` : acct.get(base.partyId).name;
    try {
      if (base.deleted && fromPos && !link.simple) {
        log(`${link.code}: POS mein kai lines hain — delete POS mein hi karein`); await setLink(key, { appHash: h }); continue;
      }
      if (base.deleted) {
        log(`POS se hataya: ${name} · Rs ${rupees(base.amount)} (${link?.code || vid})`);
        if (!DRY && vid) await posDeleteVoucher(pool, vid);
        vouchers.delete(vid);
        await setLink(key, { appHash: h, voucherId: 0, deleted: true });
        if (!e.deleted && !isTransfer && String(e.posCode || '').trim()) await markApp([e.id], { posCode: '' });   // (al) entry zinda, voucher hata = purana number app par na rahe
        continue;
      }
      if (fromPos) {                                               // POS se aayi entry app mein badli
        if (!link.simple) { log(`${link.code}: POS mein kai lines hain — yeh tabdeeli POS mein hi karein`); await setLink(key, { appHash: h }); continue; }
        const partyAcc = isTransfer ? acct.get(base.toPartyId).accountId : acct.get(base.partyId).accountId;
        const cleanNote = String(base.note || '').replace(/\s*\(POS [^)]*\)\s*$/, '');
        log(`POS mein badla: ${link.code} · ${name} · Rs ${rupees(base.amount)} · ${base.date}`);
        if (!DRY) await posEditSimple(pool, vid, partyAcc, rupees(base.amount), base.date, cleanNote);
        await setLink(key, { appHash: h, posHash: null });
        vouchers.delete(vid);
        continue;
      }
      const spec = isTransfer ? transferToVoucher(base, acct) : base.kind === 'borrow' ? (purAc ? borrowToVoucher(base, acct, purAc) : null) : appEntryToVoucher(base, acct);
      if (!spec) { if (base.kind === 'borrow' && !purAc) log(`📦 Saman liya POS mein nahi gaya (${name}): POS Defaults mein purchase account nahi mila`); continue; }
      log(`${vid ? 'POS mein badla' : 'POS mein bana'}: ${spec.type} · ${name} · Rs ${rupees(base.amount)} · ${base.date}`);
      if (DRY) continue;
      const r = await posWriteVoucher(pool, { voucherId: vid, type: spec.type, date: base.date, remarks: spec.remarks,
        marker: isTransfer ? 't-' + e.transferId : e.id, lines: spec.lines });
      await setLink(key, { appHash: h, voucherId: r.voucherId, code: r.code, posHash: null, ...(link && link.deleted ? { deleted: false } : {}) });
      const docIds = isTransfer ? [`transfer-${e.transferId}-out`, `transfer-${e.transferId}-in`] : [e.id];
      await markApp(docIds, { posCode: r.code, posError: null });
      if (!vid && !(e.kind === 'purchaseCash' && e.purchase === true)) {   // sirf nayi entry par rasid · (al) cash purchase ki parchi = purchaseSlip (ek hi, tasveeron ke saath), CPV ki alag nahi
        const T = { CPV: VTITLE.CPV, CRV: VTITLE.CRV, JV: isTransfer ? VTITLE.JV : base.kind === 'borrow' ? 'UDHAR PURCHASE VOUCHER' : 'UDHAR SALE VOUCHER' }[spec.type] || spec.type;
        const amt = rupees(base.amount);
        const plines = isTransfer
          ? [{ pid: base.fromPartyId, name: acct.get(base.fromPartyId).name, label: 'Se (nikla)', amount: amt, after: rupees(appBalance(base.fromPartyId)), before: rupees(appBalance(base.fromPartyId, new Set(docIds))) },
             { pid: base.toPartyId, name: acct.get(base.toPartyId).name, label: 'Ko (gaya)', amount: amt, after: rupees(appBalance(base.toPartyId)), before: rupees(appBalance(base.toPartyId, new Set(docIds))) }]
          : [{ pid: base.partyId, name: acct.get(base.partyId).name, label: base.kind === 'payment' ? 'Diye' : base.kind === 'collection' ? 'Wasool kiye' : base.kind === 'borrow' ? 'Maal liya (udhar)' : 'Udhar', amount: amt,
               after: rupees(appBalance(base.partyId)), before: rupees(appBalance(base.partyId, new Set(docIds))) }];   // 2026-10-09: sabqa = is voucher ke baghair
        const bank = bankSlip(base, isTransfer);   // 2026-10-12: HBL wali entry = HBL parchi
        const printed = await printReceipt(await epTxt(receipt({ title: T, code: r.code, date: base.date, lines: plines, note: String(base.note || '').trim(), bank, pay: e.kind === 'purchaseCash' ? 'do' : '' }), isTransfer ? null : e), true);   // (q) nayi entry = printer mein aage · 2026-10-21: 📷 entry ki tasveer
        if (printed) await markApp(docIds, { posPrintedAt: Date.now(), posPrintErr: '' });
        else await markApp(docIds, { posPrintErr: (lastPrintErr || 'print nahi hua').slice(0, 160), posPrintTry: Date.now() });
        await logPrint({ code: r.code, name, amt, ok: printed, bank: !!bank });
        if (!isTransfer) await waQueue(base, T, r.code, plines, bank);   // (s) 📲 gahak ko WhatsApp
      }
      for (const [k2, l2] of links) if (k2 !== key && l2.voucherId === r.voucherId) await setLink(k2, { posHash: null });
      appMade.set(isTransfer ? 't-' + e.transferId : e.id, { VoucherID: r.voucherId });
      vouchers.delete(r.voucherId);                                       // is chakkar mein wapas na aaye
    } catch (err) {
      log('  Nahi hua: ' + err.message);
      await markApp(isTransfer ? [`transfer-${e.transferId}-out`, `transfer-${e.transferId}-in`] : [e.id],
        { posError: String(err.message || 'masla').slice(0, 120) });
    }
  }

  // ---------- POS -> app ----------
  const linkedVoucher = new Map();
  for (const [k, l] of links) if (l.voucherId && !linkedVoucher.has(l.voucherId)) linkedVoucher.set(l.voucherId, k);

  // 2026-10-27: ek voucher app mein laana — loop + ⚖️ milanJobs (force = party ke 'since' se purana bhi) dono isi se
  const importVoucher = async (v, force = false) => {
    if (/\[app:/.test(String(v.SystemNote || '')) && !linkedVoucher.has(v.VoucherID)) return; // app ki, link baad mein
    const existingKey0 = linkedVoucher.get(v.VoucherID);
    const created = new Date(v.CreatedOn || v.VoucherDate).getTime();
    const partyLines = v.lines.filter(l => acctIds.has(l.AccountID)
      && (existingKey0 || force || created >= acct.get(acctIds.get(l.AccountID)).since));   // 2026-10-27: force = ⚖️ milanJobs (purana voucher bhi)
    if (!partyLines.length) return;
    const date = ymd(v.VoucherDate);
    const code = v.VoucherCode;
    const posH = hash(v.lines.map(l => [l.AccountID, l.Debit, l.Credit, l.Description]).concat([date, v.VoucherRemarks]));
    const existingKey = linkedVoucher.get(v.VoucherID);
    const link = existingKey && links.get(existingKey);
    if (link && link.posHash === posH) return;
    const appOrigin = existingKey && !/^(entry:posv-|transfer:posv)/.test(existingKey);
    if (link && !link.posHash) {                                   // app ne abhi likha — POS ka naya roop yaad rakho
      for (const [k2, l2] of links) if (l2.voucherId === v.VoucherID) await setLink(k2, { posHash: posH });
      return;
    }
    if (appOrigin) {                                               // app wali entry POS mein badli gayi
      const d0 = partyLines.find(l => l.Debit > 0) || partyLines[0];
      const amount = paisa(d0.Debit || d0.Credit);
      const ids = existingKey.startsWith('transfer:')
        ? [`transfer-${existingKey.slice(9)}-out`, `transfer-${existingKey.slice(9)}-in`] : [existingKey.slice(6)];
      const docs = ids.map(id => app.get(id)).filter(Boolean);
      if (!docs.length) { await setLink(existingKey, { posHash: posH }); return; }
      log(`POS mein badli (app wali): ${code} · Rs ${rupees(amount)}`);
      const rev = Math.max(...docs.map(d => d.rev || 0)) + 1;
      let first = null;
      for (const d of docs) {
        const rec = await appWrite(d.id, { ...d, amount, date }, { ...d, rev: rev - 1 });
        if (!first) first = rec;
      }
      await setLink(existingKey, { posHash: posH, appHash: appHashEntry(first) });
      return;
    }

    const debit = partyLines.filter(l => l.Debit > 0), credit = partyLines.filter(l => l.Credit > 0);
    const noteOf = l => `${String(l.Description || v.VoucherRemarks || '').replace(/^\s*-\s*/, '').trim()} (POS ${code})`.trim();

    // do party accounts ke beech JV = transfer
    if (v.VoucherType === 'JV' && debit.length === 1 && credit.length === 1 && partyLines.length === 2) {
      const tid = 'posv' + v.VoucherID, key = 'transfer:' + tid;
      const from = acctIds.get(credit[0].AccountID), to = acctIds.get(debit[0].AccountID);
      const out = app.get(`transfer-${tid}-out`);
      const amount = paisa(debit[0].Debit), note = noteOf(debit[0]);
      const common = { type: 'entry', transferId: tid, fromPartyId: from, toPartyId: to, amount, date, note, dailyIncluded: false, posCode: code };
      log(`${out ? 'App mein badla' : 'App mein aaya'}: Transfer ${code} · Rs ${rupees(amount)}`);
      const rev = (out?.rev || 0) + 1;
      await appWrite(`transfer-${tid}-out`, { ...common, kind: 'collection', transferRole: 'out', partyId: from, rev }, out ? { ...out, rev: rev - 1 } : null);
      const inc = app.get(`transfer-${tid}-in`);
      await appWrite(`transfer-${tid}-in`, { ...common, kind: 'payment', transferRole: 'in', partyId: to, rev }, inc ? { ...inc, rev: rev - 1 } : null);
      await setLink(key, { voucherId: v.VoucherID, code, simple: v.lines.length === 2, posHash: posH, appHash: appHashEntry({ ...common, kind: 'collection', partyId: from }) });
      return;
    }
    // warna har party account ek entry
    const byAcc = new Map();
    for (const l of partyLines) {
      const x = byAcc.get(l.AccountID) || { ...l, Debit: 0, Credit: 0 };
      x.Debit += Number(l.Debit) || 0; x.Credit += Number(l.Credit) || 0;
      byAcc.set(l.AccountID, x);
    }
    const keep = new Set([...byAcc.keys()].map(a => `posv-${v.VoucherID}-${a}`));
    for (const e of app.values()) {
      if (e.id.startsWith(`posv-${v.VoucherID}-`) && !keep.has(e.id) && !e.deleted) {
        log(`POS voucher ${code} se line hati: ${e.id}`);
        await appWrite(e.id, { ...e, deleted: true }, e);
      }
    }
    for (const l0 of byAcc.values()) {
      const net = Math.round((l0.Debit - l0.Credit) * 100) / 100;
      const l = { ...l0, Debit: net > 0 ? net : 0, Credit: net < 0 ? -net : 0 };
      const id = `posv-${v.VoucherID}-${l.AccountID}`, key = 'entry:' + id;
      const cur = app.get(id);
      const saleJV = v.VoucherType === 'JV' && v.lines.some(z => z.AccountID === SALE_ACCOUNT_ID);
      const kind = saleJV ? (l.Debit > 0 ? 'credit' : 'borrow') : (l.Debit > 0 ? 'payment' : 'collection');
      const data = { type: 'entry', kind, partyId: acctIds.get(l.AccountID), amount: paisa(l.Debit || l.Credit), date,
        note: noteOf(l), dailyIncluded: false, deleted: false, posCode: code };
      if (!data.amount) continue;
      log(`${cur ? 'App mein badla' : 'App mein aaya'}: ${code} · ${acct.get(data.partyId).name} · Rs ${rupees(data.amount)}`);
      const rec = await appWrite(id, data, cur);
      await setLink(key, { voucherId: v.VoucherID, code, simple: v.lines.length === 2 && byAcc.size === 1, posHash: posH, appHash: appHashEntry(rec) });
    }
    };
  for (const v of vouchers.values()) await importVoucher(v, false);

  try { await runMilanJobs(pool, acct, acctIds, importVoucher); } catch (e) { log('⚖️ milanJobs masla: ' + e.message); }
  if ((AUTO || process.argv.includes('--auto-milan')) && (Date.now() - autoMilanAt >= AUTO_MILAN_EVERY || (ledgerForce > 0 && Date.now() - autoMilanAt >= 60000))) { autoMilanAt = Date.now(); try { await autoMilan(pool, acct, acctIds, importVoucher); } catch (e) { log('🤖 auto milan masla: ' + e.message); } }   // 2026-10-27 (g)   // 2026-10-28 (h): app ka 🔄 Taza = auto milan + 🔎 bill jaanch bhi foran (1 min mein ek dafa)

  // ---------- POS mein delete hue ----------
  const alive = new Set((await pool.request().query(`SELECT VoucherID FROM dbo.Voucher
    WHERE VoucherType IN ('CPV','CRV','JV','BPV','BRV') AND VoucherStatusID <> 3`)).recordset.map(r => r.VoucherID));
  for (const [k, l] of [...links]) {
    if (!l.voucherId || alive.has(l.voucherId) || l.deleted) continue;
    const ids = k.startsWith('transfer:') ? [`transfer-${k.slice(9)}-out`, `transfer-${k.slice(9)}-in`] : [k.slice(6)];
    for (const id of ids) {
      const cur = app.get(id);
      if (cur && !cur.deleted) {
        log(`POS mein delete hua, app se bhi: ${cur.note || id}`);
        const rec = await appWrite(id, { ...cur, deleted: true }, cur);
        await setLink(k, { appHash: appHashEntry(rec) });
      }
    }
    await setLink(k, { voucherId: 0, deleted: true });
  }
}

// ---------- 2026-10-12: 🧾 KHARCHA PARCHI — akhrajat (Ghar kharcha, Dukan ka kharcha…) POS mein nahi jate, phir bhi parchi nikle (malik) ----------
// Sirf AAJ ki kharcha entry, jis par posPrintedAt / posPrintErr nahi. Kamyab = posPrintedAt; nakam = posPrintErr. Dobara = printJobs id 'EXP:<entryId>'.
const tsOf = v => typeof v === 'number' ? v : Date.parse(v) || 0;
const todayPk = () => { const d = new Date(Date.now() + 5 * 3600000); return d.toISOString().slice(0, 10); };
// 2026-10-23 (app v2.113.1): 🏦 BANK / KHATE SE KHARCHA — HBL "Kis ko diya?" → kharcha (bk<sms>x), ⇄ transfer → kharcha (kx…x), HBL bill / card / fee.
//   In par galle se paisa NAHI gaya (dailyIncluded false) — pehle "Kharcha diya" chhapta tha = galle wala samjhe paise diye / closing mein parchi ginay.
//   Ab upar bara kala patta "BANK / KHATE SE · GALLE SE NAHI" + Urdu, line "Bank / khate se". Parchi phir bhi nikalti hai (malik ka record).
function expenseSlip(e, copy) {
  const nocash = e.dailyIncluded === false;
  return receipt({ title: 'KHARCHA VOUCHER', code: 'KH-' + String(e.id).replace(/[^A-Za-z0-9]/g, '').slice(-8).toUpperCase(), date: e.date,
    lines: [{ name: e.account || 'Kharcha', label: nocash ? 'Bank / khate se' : 'Kharcha diya', amount: rupees(e.amount) }], note: String(e.note || '').trim(), copy, ...(nocash ? { pay: 'nocash' } : {}) });
}
async function printExpenses() {
  if (DRY || !AUTO_PRINT) return;
  const day = todayPk();
  for (const e of [...app.values()]) {
    if (e.type !== 'entry' || e.kind !== 'expense' || e.deleted || e.date !== day || e.posPrintedAt || e.posPrintErr) continue;
    if (Date.now() - tsOf(e.createdAt) > 20 * 3600000) continue;
    const ok = await printReceipt(await epTxt(expenseSlip(e), e), true);   // 2026-10-21: 📷 kharcha ki tasveer bhi · (q) nayi entry = printer mein aage
    if (ok) await markApp([e.id], { posPrintedAt: Date.now(), posPrintErr: '' });
    else await markApp([e.id], { posPrintErr: (lastPrintErr || 'print nahi hua').slice(0, 160), posPrintTry: Date.now() });
    await logPrint({ code: 'Kharcha', name: e.account || 'Kharcha', amt: rupees(e.amount), ok });
  }
}

// ---------- 2026-10-12: 🛒 APP PURCHASE KI PARCHI + samaan ki chhoti tasveer (malik) ----------
// App ke Purchase screen ki entry (purchase:true, purchaseCash = cash / borrow = udhar), aaj ki, posPrintedAt / posPrintErr nahi.
// Samaan ki tasveer (goodsPhotos[0] — entry par ya entryPhotos/<id>) chhoti (aadha kaghaz) parchi ke neeche. (w7) Bill ki pehli tasveer bhi, us ke neeche.
// Tasveer abhi upload ho rahi ho (pn > 0, 3 min tak) to agle chakkar tak ruko. Dobara = printJobs id 'PUR:<entryId>'.
let PH = null; try { PH = require('./photo-print.js'); } catch (e) { log('photo-print.js nahi mili — purchase parchi tasveer ke baghair'); }
// 2026-10-21: 📷 party entry ki tasveer (app v2.105.8 — entryPhotos/<id>.photos) har voucher parchi ke neeche (entry-photo.js)
let EP = null; try { EP = require('./entry-photo.js')({ biz, PH, log }); } catch (e) { log('entry-photo.js nahi mili — voucher parchi tasveer ke baghair'); }
const epTxt = async (txt, e) => (EP && e && !e.transferId && ((Number(e.pn && e.pn.photos) || 0) > 0 || (Array.isArray(e.photos) && e.photos.length))) ? EP.withPhoto(txt, e) : txt;
async function goodsPhoto(e, key) {
  const K = key || 'goodsPhotos';
  let a = Array.isArray(e[K]) ? e[K] : [];
  if (!a.length) { try { const d = await biz.collection('entryPhotos').doc(String(e.id)).get(); a = (d.exists && Array.isArray(d.data()[K])) ? d.data()[K] : []; } catch {} }
  return a.find(x => /^data:image\/jpe?g;base64,/i.test(String(x))) || '';
}
async function purchaseSlip(e, copy) {
  const p = app.get(e.partyId), cash = e.kind === 'purchaseCash';
  const pay = !cash ? '' : copy && (e.posPrintedAt || e.date !== todayPk()) ? 'copy' : 'do';   // (al) purani cash purchase dobara chhape = COPY (galle se dobara paisa na jaye)
    // 2026-10-17: 💵 pehli = payment de do, dobara = copy
  const txt = receipt({ title: cash ? 'PURCHASE - CASH' : 'PURCHASE - UDHAR', code: (cash && String(e.posCode || '').trim()) || 'PU-' + String(e.id).replace(/[^A-Za-z0-9]/g, '').slice(-8).toUpperCase(), date: e.date,
    lines: [{ pid: e.partyId, name: (p && p.name) || 'Supplier', label: cash ? 'Cash diya (maal liya)' : 'Udhar maal liya', amount: rupees(e.amount),
      before: e.partyId ? rupees(appBalance(e.partyId, new Set([e.id]))) : null, after: e.partyId ? rupees(appBalance(e.partyId)) : null }],
    note: String(e.note || '').trim(), copy, pay });
  let photo = '', bill = '';
  if (PH) { const u = await goodsPhoto(e); if (u) photo = PH.photoRaster(u); }   // 2026-10-27: photo-print v2 (poori chaurai, saaf)
  // (w7) 2026-11-22 malik: "is par bill ki photo bhi aani chahiye" — bill ki PEHLI tasveer, poori (kaat nahi), lambai 480 dots (~6.8 cm) tak
  if (PH) { try { const b = await goodsPhoto(e, 'billPhotos'); if (b) bill = PH.photoRaster(b, 512, 480, { crop: 0 }); } catch (x) { log('bill tasveer nahi bani: ' + (x && x.message)); } }
  if (!photo && !bill) return { text: txt, photo: false, bill: false };
  const add = (photo ? 'Samaan ki tasveer:\r\n' + photo + '\r\n' : '') + (bill ? 'Bill ki tasveer:\r\n' + bill + '\r\n' : '');
  const cut = '\x1dV\x42\x00', k = txt.lastIndexOf(cut);
  return { text: k >= 0 ? txt.slice(0, k) + add + txt.slice(k) : txt + add, photo: !!photo, bill: !!bill };
}
// (am) 2026-12-26: jis purchase ki chhoti parchi ek dafa nikal gayi us ka nishan PC par bhi — khate se nishan mit jaye (bill edit) tab bhi dobara khud KABHI nahi
const PU_FILE = path.join(DIR, 'pu-slip.json'); let puDone = null;
const puLoad = () => { if (!puDone) { try { puDone = JSON.parse(fs.readFileSync(PU_FILE, 'utf8')) || {}; } catch { puDone = {}; } } return puDone; };
function puMark(id) {
  const d = puLoad(), cut = Date.now() - 3 * 864e5; d[id] = Date.now();
  for (const k of Object.keys(d)) if (!(d[k] > cut)) delete d[k];
  try { fs.writeFileSync(PU_FILE, JSON.stringify(d)); } catch (e) { log('pu-slip.json nahi likha: ' + e.message); }
}
let puWait = null;
async function printPurchases() {
  if (DRY || !AUTO_PRINT) return;
  const day = todayPk();
  for (const e of [...app.values()]) {
    if (e.type !== 'entry' || e.purchase !== true || !['purchaseCash', 'borrow'].includes(e.kind) || e.deleted || e.date !== day || e.posPrintedAt || e.posPrintErr) continue;
    if (puLoad()[e.id]) { await markApp([e.id], { posPrintedAt: puDone[e.id], posPrintErr: '' }); log('🧾 purchase parchi pehle nikal chuki (bill edit) — dobara nahi'); continue; }   // (am)
    const age = Date.now() - tsOf(e.createdAt); if (age > 20 * 3600000) continue;
    if (age < 12000 && cashElig(e) && lastAcct && lastAcct.has(e.partyId)) { if (!puWait) puWait = setTimeout(() => { puWait = null; pRun(); }, 3000); continue; }   // (al) CPV ka number chand second mein aata hai — parchi par wohi chhape
    const sl = await purchaseSlip(e);
    if (!sl.photo && (Number(e.pn && e.pn.goodsPhotos) || 0) > 0 && age < 3 * 60000) continue;
    if (!sl.bill && (Number(e.pn && e.pn.billPhotos) || 0) > 0 && age < 3 * 60000) continue;   // (w7) bill ki tasveer abhi aa rahi hai   // tasveer abhi aa rahi hai (2026-10-21: pn object hai — pehle Number(e.pn) = NaN, kabhi nahi rukta tha)
    const ok = await printReceipt(sl.text, true);   // (q) nayi entry = printer mein aage
    if (ok) puMark(e.id);
    if (ok) await markApp([e.id], { posPrintedAt: Date.now(), posPrintErr: '' });
    else await markApp([e.id], { posPrintErr: (lastPrintErr || 'print nahi hua').slice(0, 160), posPrintTry: Date.now() });
    const p = app.get(e.partyId); await logPrint({ code: 'Purchase', name: (p && p.name) || 'Purchase', amt: rupees(e.amount), ok });
  }
}

// ---------- 🖨 "Dobara print" hukum (app -> printJobs kind 'voucher') — tick ke andar, SQL pool ek waqt ek ----------
const vJobs = new Map();
let DOB = null; try { DOB = require('./dobara-ok.js')(biz); } catch (e) { log('dobara-ok.js nahi mili — purchase ki dobara parchi band: ' + e.message); }   // (am)
function listenVoucherJobs() {
  biz.collection('printJobs').where('kind', '==', 'voucher').where('status', '==', 'new').onSnapshot(s => {
    for (const c of s.docChanges()) if (c.type !== 'removed') vJobs.set(c.doc.id, c.doc.data());
    if (vJobs.size && kick) kick();
  }, e => sideBroke('Dobara-print', e));
}
async function runVoucherJobs() {
  for (const [id, j] of [...vJobs]) {
    vJobs.delete(id);
    const ref = biz.collection('printJobs').doc(id);
    try {
      const mine = await db.runTransaction(async tx => { const s = await tx.get(ref); if (!s.exists || s.data().status !== 'new') return false; tx.update(ref, { status: 'printing', startedAt: Date.now() }); return true; });
      if (!mine) continue;
      log(`🖨 Dobara print: ${j.id} (${j.byName || ''})`);
      const isPur = String(j.id).startsWith('PUR:') || [...app.values()].some(e => e.type === 'entry' && e.purchase === true && !!e.posCode && String(e.posCode).trim() === String(j.id).trim());
      if (isPur && !(DOB && await DOB.ok(j.by))) throw new Error(DOB ? DOB.MSG : 'Dobara parchi ki jaanch nahi hui');   // (am) 🔒 purchase ki dobara parchi sirf malik
      let ok;
      if (String(j.id).startsWith('PUR:')) {   // purchase parchi dobara (tasveer ke saath)
        const e = app.get(String(j.id).slice(4)); if (!e) throw new Error('Purchase entry nahi mili');
        ok = false; for (let i = 0; i < Math.min(3, Math.max(1, Number(j.copies) || 1)); i++) ok = await printReceipt((await purchaseSlip(e, true)).text);
        if (ok) puMark(e.id);
        if (ok) await markApp([e.id], { posPrintedAt: Date.now(), posPrintErr: '' });
        const p = app.get(e.partyId); await logPrint({ code: 'Purchase', name: (p && p.name) || 'Purchase', amt: rupees(e.amount), ok, again: true });
      } else if (String(j.id).startsWith('EXP:')) {   // kharcha parchi dobara
        const e = app.get(String(j.id).slice(4)); if (!e) throw new Error('Kharcha entry nahi mili');
        ok = false; for (let i = 0; i < Math.min(3, Math.max(1, Number(j.copies) || 1)); i++) ok = await printReceipt(expenseSlip(e, true));
        if (ok) await markApp([e.id], { posPrintedAt: Date.now(), posPrintErr: '' });
        await logPrint({ code: 'Kharcha', name: e.account || 'Kharcha', amt: rupees(e.amount), ok, again: true });
      } else ok = await reprintVoucher(j.id, j.copies, true);
      await ref.update(ok ? { status: 'done', doneAt: Date.now() } : { status: 'error', doneAt: Date.now(), error: (lastPrintErr || 'print nahi hua').slice(0, 200) });
    } catch (e) { log('Dobara print masla: ' + e.message); try { await ref.update({ status: 'error', error: String(e.message).slice(0, 200), doneAt: Date.now() }); } catch {} }
  }
}

// ---------- 2026-10-15: 💰 GALLA KI ADAIGI PARCHI (sirf Urdu, EK dafa) — galla-parchi.js ----------
// Malik: naqad supplier ki payment (purchase "Galla se abhi cash" -> gallaCalls needCheck) — Mubeen / Sonu / Zeeshan / Malik "✓ check" kare
// (app: checkBy / checkName / checkUr / checkAt) -> yahan TM-T88IV par EK Urdu parchi; prnState 'printing' -> 'done' (phir kabhi nahi) / 'err'.
// 'err' par sirf malik app se prnState '' (phir bhejo). Party ka Urdu naam: urduParties; na ho to pehle AI (urdu-names fillParties force).
const GP = require('./galla-parchi.js');
const gJobs = new Set(); let gRun = false;
function listenGallaChecks() {
  biz.collection('gallaCalls').where('needCheck', '==', true).where('status', '==', 'new').onSnapshot(s => {
    for (const d of s.docs) { const c = d.data(); if (c.checkAt && !c.prnState) gJobs.add(d.id); }
    if (gJobs.size) runGalla();
  }, e => sideBroke('Galla parchi', e));
}
async function runGalla() {
  if (gRun) return; gRun = true;
  try {
    while (gJobs.size) {
      const id = [...gJobs][0]; gJobs.delete(id);
      const ref = biz.collection('gallaCalls').doc(id);
      try {
        const c = await db.runTransaction(async tx => { const s = await tx.get(ref); const d = s.exists ? s.data() : null;
          if (!d || d.status !== 'new' || !d.needCheck || !d.checkAt || d.prnState) return null; tx.update(ref, { prnState: 'printing', prnStart: Date.now() }); return d; });
        if (!c) continue;
        let pu = UR.partyAny(c.partyId);
        if (!pu || GP.hasLatin(pu)) { try { await UR.fillParties({ db, businessId: BUSINESS_ID, parties: [{ id: c.partyId, name: c.partyName }], log, force: true }); } catch {} pu = UR.partyAny(c.partyId); }
        const cu = String(c.checkUr || '').trim();
        if (!pu || GP.hasLatin(pu)) throw new Error('Party ka Urdu naam nahi bana — app mein party ka Urdu naam likh kar malik "phir bhejo" dabaye');
        if (!cu || GP.hasLatin(cu)) throw new Error('Check karne wale ka Urdu naam nahi — galla setting mein likhein');
        const P = getParchi(), job = GP.slipJob(P.Seg, P.ESC, c, pu, cu);
        const e = AUTO_PRINT && !DRY ? await withPrinter(() => P.sendJobs([job], PRINTER_NAME)) : null;
        if (e) throw new Error('Printer: ' + String(e.message || e).slice(0, 140));
        await ref.update({ prnState: 'done', prnAt: Date.now(), prnErr: '' });
        log(`💰 Galla parchi: ${c.partyName} Rs ${Math.round(c.amount / 100)} · check ${c.checkName || ''}`);
      } catch (er) { log('💰 Galla parchi NAHI: ' + er.message); try { await ref.update({ prnState: 'err', prnErr: String(er.message).slice(0, 200) }); } catch {} }
    }
  } finally { gRun = false; }
}

// ---------- 2026-10-12: ⚡ TEZ RAASTA — nayi app entry (payment / wasooli / udhar) seconds mein POS voucher + parchi ----------
// Malik: "printing bohat late hoti hai, seconds mein karo". Poora sync (sab accounts + sab vouchers) 1 min+ leta tha. Ab app mein nayi
// entry aate hi (0.8 s) sirf USI ka voucher + parchi; baqi milan pehle jaisa poore sync mein. Shart: pichhle poore sync ka accounts naqsha
// (lastAcct), link nahi, POS mein [app:id] wala voucher pehle se nahi. Transfer / purchase / cashpay / purani = poora sync hi.
async function quickEntries() {
  if (DRY || !lastAcct || !fresh.size) return;
  const ids = [...fresh]; fresh.clear();
  const quickBorrow = e => e.kind === 'borrow' && !app.get(e.partyId)?.bank && !/sabqa baqaya/i.test(String(e.note || '')) && ms(e.createdAt) >= BORROW_FROM;   // 2026-10-27: 📦 Saman liya bhi tez (malik: "instant voucher")
  const okBase = e => e && e.type === 'entry' && !e.deleted && !e.transferId && (!e.purchase || cashElig(e)) && e.posNo !== true && (['payment', 'collection', 'credit'].includes(e.kind) || (e.purchase === true && cashElig(e)) || quickBorrow(e))   // (al) 💵 cash purchase bhi tez
    && !/^(pos|cashpay-)/.test(String(e.id)) && !links.has('entry:' + e.id) && ms(e.createdAt) >= ENABLED_AT && Date.now() - ms(e.createdAt) < 30 * 60000;
  const all = ids.map(id => app.get(id)).filter(okBase);
  for (const e of all) if (!lastAcct.has(e.partyId)) { const p = app.get(e.partyId); if (p && (p.posSync === true || /^pos-party-/.test(String(p.id)))) waitAcct.set(e.id, Date.now()); }   // (q) naya khata — POS account bante hi (once)
  const todo = all.filter(e => lastAcct.has(e.partyId));
  if (!todo.length) return;
  const t0 = Date.now(), pool = await qPoolGet();
  for (const e of todo) {
    const key = 'entry:' + e.id;
    if (links.has(key) || inFlight.has(key)) continue;
    inFlight.add(key);
    try {
      const isB = e.kind === 'borrow', isC = e.kind === 'purchaseCash', purAc = isB ? await purchaseAccount(pool) : 0, vb = isC ? cashBase(e) : e;
      if (isB && !purAc) continue;   // purchase account na mile = poora sync dekhega
      const spec = isB ? borrowToVoucher(e, lastAcct, purAc) : appEntryToVoucher(vb, lastAcct); if (!spec) continue;
      const ex = (await pool.request().input('m', sql.VarChar(120), '%[[]app:' + e.id + ']%').query('SELECT TOP 1 VoucherID FROM dbo.Voucher WHERE SystemNote LIKE @m')).recordset[0];
      if (ex) continue;   // pehle ban chuka — poora sync jorega
      const name = lastAcct.get(e.partyId).name;
      const r = await posWriteVoucher(pool, { voucherId: 0, type: spec.type, date: e.date, remarks: spec.remarks, marker: e.id, lines: spec.lines });
      await setLink(key, { appHash: appHashEntry(vb), voucherId: r.voucherId, code: r.code, posHash: null });
      await markApp([e.id], { posCode: r.code, posError: null });
      const ct = ctOf.get(e.id) || 0, sec = ct ? (Date.now() - ct) / 1000 : 0;
      log(`⚡ POS mein bana (tez): ${spec.type} · ${name} · Rs ${rupees(e.amount)} · ${r.code} (${((Date.now() - t0) / 1000).toFixed(1)} s${ct ? ' · entry se ' + sec.toFixed(1) + ' s' : ''})`);
      if (isC) { pRun(); continue; }   // (al) parchi = purchaseSlip (printPurchases), CPV ki alag nahi · gahak wala WhatsApp bhi nahi
      const T = isB ? 'UDHAR PURCHASE VOUCHER' : { CPV: VTITLE.CPV, CRV: VTITLE.CRV, JV: 'UDHAR SALE VOUCHER' }[spec.type] || spec.type, amt = rupees(e.amount), docIds = [e.id];
      const plines = [{ pid: e.partyId, name, label: isB ? 'Maal liya (udhar)' : e.kind === 'payment' ? 'Diye' : e.kind === 'collection' ? 'Wasool kiye' : 'Udhar', amount: amt, after: rupees(appBalance(e.partyId)), before: rupees(appBalance(e.partyId, new Set(docIds))) }];
      const bank = bankSlip(e, false);
      // (q) parchi ALAG (await nahi) — agla voucher is print ka intezar nahi karta; printer mein sab se aage (hi)
      (async () => {
        const printed = await printReceipt(await epTxt(receipt({ title: T, code: r.code, date: e.date, lines: plines, note: String(e.note || '').trim(), bank, pay: '' }), e), true);   // 2026-10-21: 📷
        if (printed) await markApp(docIds, { posPrintedAt: Date.now(), posPrintErr: '' });
        else await markApp(docIds, { posPrintErr: (lastPrintErr || 'print nahi hua').slice(0, 160), posPrintTry: Date.now() });
        const ps = ct ? (Date.now() - ct) / 1000 : 0; if (ct) log(`🖨 parchi ${r.code}: entry se ${ps.toFixed(1)} s`);
        await logPrint({ code: r.code, name, amt, ok: printed, bank: !!bank, s: ps });
        await waQueue(e, T, r.code, plines, bank);   // (s) 📲 gahak ko WhatsApp
      })().catch(er => log(`⚡ parchi (${r.code}) masla: ${er.message}`));
    } catch (err) { log(`⚡ tez raasta (${e.id}) masla: ${err.message} — poora sync banayega`); if (/connect|socket|closed|timeout/i.test(err.message)) await qPoolDrop(); }
    finally { inFlight.delete(key); }
  }
}
// 2026-11-02 (m): 🖨 KHATA DUKAN PRINTER (malik: "khata ki pdf print bhi · ek click · ek side wasooli ek side paisa · dukan PC par")
//   app: khataPrints/<id> {j: JSON {n, pid, sub, op, b, lt, rt, L:[[dd-mm, raqam, likhai]], R:[…], tl, tr}, name, byName, status 'new'} (rules 2.82) — raqam PAISA (app jaisi), yahan ÷100
//   yahan: do khane (Font B 27 | 27) — baayein lt, daayein rt, har entry 2 line (tareekh + raqam / note) → status done / failed + err. AI nahi.
function khataSlip(J) {
  const W = PRINT_WIDTH, WB = 56, CW = 27, ESC = '\x1b', GS = '\x1d', C = ESC + 'a\x01', L = ESC + 'a\x00';
  const sm = t => ESC + '!\x01' + t + ESC + '!\x00', smb = t => ESC + '!\x09' + t + ESC + '!\x00', bold = t => ESC + 'E\x01' + t + ESC + 'E\x00', big2 = t => ESC + '!\x38' + t + ESC + '!\x00';
  const n = v => ((Number(v) || 0) / 100).toLocaleString('en-US', { maximumFractionDigits: 2 });   // app ki raqam PAISA mein (op, b, L/R, tl/tr) — 2 Nov ghalti: ×100 chhapa tha
  const fit = (t, w) => { t = String(t ?? '').replace(/[^\x20-\x7e]/g, ''); return t.length > w ? t.slice(0, w) : t + ' '.repeat(w - t.length); };
  const rowW = (w, l, r) => { l = String(l); r = String(r); return (l + ' '.repeat(Math.max(1, w - l.length - r.length))).slice(0, w - r.length) + r; };
  const side = v => v > 0 ? 'LENE' : v < 0 ? 'DENE' : 'BARABAR';
  // (m2) malik: "lafz thora mota — jo raqmain hain wo only" — raqam ESC E (bold) line ke andar, tareekh / note patle
  const B1 = ESC + 'E\x01', B0 = ESC + 'E\x00';
  const segs = (w, ...ps) => { let len = 0, o = ''; for (const [t, b] of ps) { let x = String(t ?? '').replace(/[^\x20-\x7e]/g, ''); if (len + x.length > w) x = x.slice(0, Math.max(0, w - len)); len += x.length; o += b && x ? B1 + x + B0 : x; } return o + ' '.repeat(Math.max(0, w - len)); };
  const Ls = Array.isArray(J.L) ? J.L : [], Rs = Array.isArray(J.R) ? J.R : [], two = (a, b) => fit(a, CW) + '|' + fit(b, CW), hrB = sm('-'.repeat(WB)), mid = sm('-'.repeat(CW) + '+' + '-'.repeat(CW));
  const v2 = Array.isArray(J.A);   // 2026-11-16 (w4b): app v2.300.0 — EK table (DigiKhata jaisi, malik): line 1 tareekh + tafseel, line 2 baayan | daayan | baqaya
  const out = [ESC + '@', C + bold('NOOR TRADERS') + sm('  ' + SHOP_PHONE), C + bold('KHATA')];
  for (const x of (ascii(J.n) ? wrap(ascii(J.n).toUpperCase(), Math.floor(W / 2)).slice(0, 3) : ['(NAAM URDU MEIN)'])) out.push(C + big2(x.trim()));
  { const ur = urPartyOf({ pid: J.pid, name: J.n }); if (ur) out.push(UR.line(ur, 52, 1)); }
  out.push(L + sm(rowW(WB, ascii(J.sub).slice(0, 34), printStamp(new Date()))), hrB);
  { const st = side(Number(J.op) || 0) + ' Rs.', am = n(Math.abs(Number(J.op) || 0)); out.push(sm(segs(WB, [fit('Opening:', Math.max(1, WB - st.length - am.length)), 0], [st, 0], [am, 1]))); }
  out.push(C + bold('AB BAQAYA - ' + side(Number(J.b) || 0)), C + big2('Rs.' + n(Math.abs(Number(J.b) || 0))), L + hrB);
  if (v2) {
    // 2026-12-10 (ac, malik: "Fonts" — table chhoti / dhundli): table ab Font A (42 akshar) + moti, chhoti likhai (Font B) nahi — line ka faasla pehle se 30 dots, kaghaz utna hi.
    //   raqam kabhi nahi katti: khane mein na aaye = baqaya agli line daayein. Khanon ke naam chhote (UDHAR DIYA · WASOOLI · BAQAYA), kata hua "(UDHA" nahi.
    const AW = 42, cl = t => String(t ?? '').replace(/[^\x20-\x7e]/g, '');
    const rj = (t, w) => { t = cl(t); return t.length >= w ? t : ' '.repeat(w - t.length) + t; };
    const lab = t => { t = ascii(t).toUpperCase(); if (/SAMAN DIYA/.test(t)) return 'UDHAR DIYA'; if (/BANK MEIN JAMA/.test(t)) return 'BANK JAMA'; return t.replace(/\s*\(.*?\)\s*/g, ' ').replace(/\s*\/\s*/g, '/').trim().slice(0, 12); };
    const tri = (x, y, z) => { const a = rj(x, 12), b = rj(y, 12), c = rj(z, 16); if (a.length + b.length + c.length + 2 <= AW) return [segs(AW, [a, 1], [' ', 0], [b, 1], [' ', 0], [c, 1])]; return [segs(AW, [a, 1], [' ', 0], [b, 1]), segs(AW, [rj(cl(z), AW), 1])]; };
    const kul = v => { const t = 'Kul ' + n(v); return t.length <= 12 ? t : n(v); };
    out.push(bold('TAREEKH  TAFSEEL'), ...tri(lab(J.lt), lab(J.rt), 'BAQAYA'), hrB);
    J.A.forEach((r, i) => {
      if (!Array.isArray(r)) return;
      for (const t of wrap(`${i + 1}. ${ascii(r[0])}  ${ascii(r[3])}`, AW).slice(0, 2)) out.push(bold(t));
      const bv = r[4] != null && r[4] !== '' ? n(Math.abs(Number(r[4]) || 0)) + ' ' + side(Number(r[4]) || 0) : '';
      out.push(...tri(r[1] === 1 ? n(r[2]) : '', r[1] === 2 ? n(r[2]) : '', bv));
    });
    out.push(hrB, ...tri(kul(J.tl), kul(J.tr), n(Math.abs(Number(J.b) || 0)) + ' ' + side(Number(J.b) || 0)), L + hrB, C + bold('AB BAQAYA - ' + side(Number(J.b) || 0) + '  Rs.' + n(Math.abs(Number(J.b) || 0))), '');
    out.push(GS + 'V\x42\x00');
    return out.join('\r\n');
  }
  out.push(smb(two(J.lt, J.rt)), sm(segs(CW, ['Kul Rs.', 0], [n(J.tl), 1], [` (${Ls.length})`, 0]) + '|' + segs(CW, ['Kul Rs.', 0], [n(J.tr), 1], [` (${Rs.length})`, 0])), mid);
  const amt = r => { const m = n(r[1]).slice(0, CW - 1); return segs(CW, [fit(ascii(r[0]), CW - m.length), 0], [m, 1]); };   // tareekh patli + raqam MOTI (daayein)
  const cell = r => Array.isArray(r) ? [amt(r), ascii(r[2])] : [' '.repeat(CW), ''];
  const bq = r => (Array.isArray(r) && r[3] != null && r[3] !== '') ? 'Baqaya ' + n(Math.abs(Number(r[3]) || 0)) + ' ' + side(Number(r[3]) || 0) : '';   // 2026-11-16 (w2): har entry ke baad ka baqaya (app card wala, malik)
  for (let i = 0; i < Math.max(Ls.length, Rs.length); i++) {
    const a = cell(Ls[i]), b = cell(Rs[i]), qa = bq(Ls[i]), qb = bq(Rs[i]);
    out.push(sm(a[0] + '|' + b[0]));
    if (a[1] || b[1]) out.push(sm(two(a[1], b[1])));
    if (qa || qb) out.push(sm(two(qa, qb)));
  }
  out.push(mid, smb(two('Kul Rs.' + n(J.tl), 'Kul Rs.' + n(J.tr))), L + hrB, C + bold('AB BAQAYA - ' + side(Number(J.b) || 0) + '  Rs.' + n(Math.abs(Number(J.b) || 0))), '');
  out.push(GS + 'V\x42\x00');   // kaghaz kaato
  return out.join('\r\n');
}
// 2026-11-02 (n): 🖨 DAILY KHANE KA PRINT (malik: "Wasooli ka print alehda · Akhrajat ka alehda · koi bhi print kar sakta hai")
//   app: WAHI khataPrints/<id> {j: JSON {k:'day', t:'w'|'x', d, L:[[waqt, raqam PAISA, account, note]], tl, q}} → yahan EK khana: waqt · account · raqam MOTI, note neeche patla, aakhir KUL bara. AI nahi.
// 2026-12-15 (ag): 🧾 DAILY PARCHI = TABLE (malik ki Akhrajat parchi photo: 'Fonts' -> namoona Table 1 ka OK): har entry UR.row qatar (th-drv Row — moti lakeerein, kaali sar-khi '#  KHATA / TAFSEEL | RAQAM',
//   naam + neeche waqt · note, daayein raqam bari), baqi likhai Font A moti (Font B patli nahi), KUL kaale dabbe mein (GS B, poori chaurai). Sale / Wasooli / Akhrajat / Sab print — chaaron isi shakal. RAW printer = rowPlain (saadi likhai).
function daySlip(J) {
  const W = 42, ESC = '\x1b', GS = '\x1d', C = ESC + 'a\x01', L = ESC + 'a\x00';
  const sm = t => ESC + '!\x01' + t + ESC + '!\x00', bold = t => ESC + 'E\x01' + t + ESC + 'E\x00', big2 = t => ESC + '!\x38' + t + ESC + '!\x00';
  const B1 = ESC + 'E\x01', B0 = ESC + 'E\x00', RV1 = GS + 'B\x01', RV0 = GS + 'B\x00';
  const n = v => ((Number(v) || 0) / 100).toLocaleString('en-US', { maximumFractionDigits: 2 });   // app ki raqam PAISA
  const fit = (t, w) => { t = String(t ?? '').replace(/[^\x20-\x7e]/g, ''); return t.length > w ? t.slice(0, w) : t + ' '.repeat(w - t.length); };
  const rowW = (w, l, r) => { l = String(l); r = String(r); return (l + ' '.repeat(Math.max(1, w - l.length - r.length))).slice(0, w - r.length) + r; };
  const amtR = (w, label, v) => { const am = 'Rs.' + n(v); return fit(label, Math.max(1, w - am.length)) + am; };
  const mid = (t, w) => { t = String(t).slice(0, w); const a = Math.floor((w - t.length) / 2); return ' '.repeat(a) + t + ' '.repeat(w - t.length - a); };
  const kulBox = (t, v) => [ESC + '3\x18' + C + RV1 + bold(mid(t, W)) + RV0, C + RV1 + big2(mid('Rs.' + n(v), W / 2)) + RV0 + ESC + '2'];   // kaala dabba, poori chaurai (khali jagah bhi kaali)
  const TB = typeof UR.row === 'function';   // purana urdu-names (row nahi) = purani saadi list
  const table = (head, list, one) => {   // one(r, i) -> [naam, neeche, raqam]
    const a = Array.isArray(list) ? list.filter(Array.isArray) : [];
    if (!a.length) { out.push(L + bold('  (koi entry nahi)')); return a; }
    if (TB) {
      out.push(UR.row({ k: 1, e: head, q: 'RAQAM' }));
      a.forEach((r, i) => { const [nm, sub, am] = one(r, i); out.push(UR.row({ k: 2, e: `${i + 1}. ${nm || '?'}` + (sub ? '\n' + sub : ''), q: am })); });
    } else {
      a.forEach((r, i) => { const [nm, sub, am] = one(r, i); out.push(L + bold(rowW(W, fit(`${i + 1}. ${nm || '?'}`, W - am.length - 1).trimEnd(), am))); if (sub) for (const x of wrap(sub, W - 3).slice(0, 2)) out.push(L + '   ' + x); });
      out.push(L + '-'.repeat(W));
    }
    return a;
  };
  const TT = { w: ['WASOOLI', 'وصولی'], x: ['AKHRAJAT', 'اخراجات'], s: ['SALE', 'سیل'], c: ['CHANGE / CLOSING', 'چینج اور کلوزنگ کیش'], a: ['DAILY HISAAB', 'روزانہ حساب'] };
  const T = TT[J.t] || TT.x, hrB = L + '-'.repeat(W);
  const out = [ESC + '@', C + bold('NOOR TRADERS') + sm('  ' + SHOP_PHONE)];
  if (UR.isOn() && UR.dateLine) { const dl = UR.dateLine(String(J.d || ''), 56); if (dl) out.push(dl); }
  out.push(C + big2(T[0]));
  if (UR.isOn()) out.push(UR.line(T[1], 44, 1));
  out.push(L + bold(rowW(W, ascii(J.d), printStamp(new Date()).replace('Print: ', 'Print '))));
  if (J.q) out.push(L + bold(('search: ' + ascii(J.q)).slice(0, W)));
  if (J.t === 'w' || J.t === 'x' || J.t === 's') {   // ek table: # naam (neeche waqt · note) | raqam
    const rows = table('#  KHATA / TAFSEEL', J.L, r => [ascii(r[2]), [ascii(r[0]), ascii(r[3]).slice(0, 70)].filter(Boolean).join('  '), n(r[1])]);
    out.push('', ...kulBox(`KUL ${T[0]} (${rows.length})`, J.tl), '');
    out.push(GS + 'V\x42\x00');
    return out.join('\r\n');
  }
  out.push(hrB);
  const rowsTxt = a => (Array.isArray(a) && a.length > 1) ? wrap(a.map(n).join(' + '), W - 4).slice(0, 3).map(x => L + '    ' + x) : [];
  const sum3 = () => {
    out.push(L + bold(amtR(W, 'Kal ka change', J.o))); out.push(...rowsTxt(J.or));
    out.push(L + bold(amtR(W, 'Aaj ka change', J.c))); out.push(...rowsTxt(J.cr));
    if (!J.nc) { out.push(L + bold(amtR(W, 'Closing cash', J.ca))); out.push(...rowsTxt(J.kr)); }
  };
  const farq = () => {
    if (J.nc) { const h = (Number(J.s) || 0) + (Number(J.w) || 0) + (Number(J.o) || 0) - (Number(J.x) || 0) - (Number(J.c) || 0); out.push(...kulBox('GALLE MEIN HONA CHAHIYE', h)); if (UR.isOn()) out.push(UR.line('گلے میں ہونا چاہیے', 40, 1)); return; }   // (x) closing hata
    if (!J.cl) { out.push(C + bold('CLOSING GINTI ABHI BAQI')); if (UR.isOn()) out.push(UR.line('کلوزنگ کی گنتی ابھی باقی ہے', 34, 1)); return; }
    const f = Number(J.f) || 0, hona = (Number(J.s) || 0) + (Number(J.w) || 0) + (Number(J.o) || 0) - (Number(J.x) || 0) - (Number(J.c) || 0);
    out.push(L + bold(rowW(W, 'Hona Rs.' + n(hona), 'Gina Rs.' + n(J.ca))));
    if (!f) { out.push(C + big2('BARABAR')); if (UR.isOn()) out.push(UR.line('حساب برابر', 40, 1)); return; }
    out.push(C + big2((f > 0 ? 'KAM ' : 'ZYADA ') + 'Rs.' + n(Math.abs(f))));   // f > 0 = hona zyada, gina kam = paise KAM (screen ka "Farq −")
    if (UR.isOn()) out.push(UR.line(f > 0 ? 'پیسے کم ہیں' : 'پیسے زیادہ ہیں', 40, 1));
  };
  if (J.t === 'c') { sum3(); out.push(hrB); farq(); out.push(''); out.push(GS + 'V\x42\x00'); return out.join('\r\n'); }
  // 'a' — SAB PRINT: Akhrajat ki table, neeche Wasooli ki table, phir hisaab (+ / −) aur galle mein hona
  const part = (title, list, tot) => {
    const a = table(`#  ${title} (${Array.isArray(list) ? list.length : 0})`, list, r => [ascii(r[1]), '', n(r[0])]);
    out.push(L + bold(amtR(W, 'Kul ' + title.toLowerCase(), tot)), hrB);
    return a;
  };
  part('AKHRAJAT', J.X, J.x);
  part('WASOOLI', J.W, J.w);
  out.push(L + bold(amtR(W, '+ Sale', J.s)), L + bold(amtR(W, '+ Wasooli', J.w)), L + bold(amtR(W, '+ Kal ka change', J.o)));
  out.push(L + bold(amtR(W, '- Akhrajat', J.x)), L + bold(amtR(W, '- Aaj ka change', J.c)));
  if (!J.nc) out.push(L + bold(amtR(W, '- Closing cash', J.ca)));
  if (!J.ok) out.push(...wrap(J.nc ? '(kal ka change nahi mila - Sale ke neeche likhein)' : '(kal ka change nahi mila - closing mein likhein)', W).map(x => L + x));
  out.push(hrB, ''); farq(); out.push('');
  out.push(GS + 'V\x42\x00');   // kaghaz kaato
  return out.join('\r\n');
}
// 2026-12-12 (ae): 🖨 IJAZAT NAMA — J {k:'ij', n naam, c code, w wajah, m minute, a se, b tak, by kis ne}. Tareekh sirf upar (Urdu), naam sab se upar, tasveer hzPic/<code> (na ho / jpeg na ho = bina tasveer).
async function ijSlip(J) {
  const W = 42, ESC = '\x1b', GS = '\x1d', C = ESC + 'a\x01', L = ESC + 'a\x00';
  const sm = t => ESC + '!\x01' + t + ESC + '!\x00', bold = t => ESC + 'E\x01' + t + ESC + 'E\x00', big2 = t => ESC + '!\x38' + t + ESC + '!\x00';
  const BAR = GS + 'v0\x00' + String.fromCharCode(64, 0, 11, 0) + '\x00'.repeat(64 * 3) + '\xff'.repeat(64 * 5) + '\x00'.repeat(64 * 3);
  const nm = ascii(J.n || '').trim() || 'Larka', code = Number(J.c) || 0, wj = ascii(J.w || '').trim(), mn = Number(J.m) || 0, urOn = UR.isOn();
  // af (12 Dec, malik: 'photo sab se upar, neeche time naam waghera'): tasveer -> naam -> waqt -> wajah -> ijazat -> aakhir mein dukan + tareekh
  const out = [ESC + '@'];
  let ph = '';
  if (PH && code) { try { const d = await biz.collection('hzPic').doc(String(code)).get(), im = d.exists ? String(d.data().im || '') : ''; if (/^data:image\/jpe?g;base64,/i.test(im)) ph = PH.photoRaster(im, 320, 320, { crop: 0.2 }); } catch (e) { log('ijazat tasveer nahi bani: ' + (e && e.message)); } }
  if (ph) out.push(C + ph);
  out.push(C + big2(nm.toUpperCase().slice(0, 20)));
  if (urOn && UR.roman2ur) { const u = UR.roman2ur(nm); if (u) out.push(UR.line(u, 56, 1)); }
  if (code) out.push(C + bold('code ' + code));
  out.push(BAR + L + bold('Waqt  : ' + ascii(J.a || '') + (J.b ? ' se ' + ascii(J.b) : '')));
  if (mn) out.push(L + '        (' + mn + ' minute)');
  if (wj) { out.push(L + bold('Wajah : ' + wj.slice(0, W - 8))); if (urOn && UR.roman2ur) { const u = UR.roman2ur(wj); if (u) out.push(UR.line('وجہ: ' + u, 52, 1)); } }
  out.push(L + 'Ijazat: ' + (ascii(J.by || '').slice(0, 24) || '-') + ' ne di');
  out.push(BAR + C + sm('NOOR TRADERS  -  IJAZAT NAMA'));
  if (urOn && UR.dateLine) { try { const d = new Date(Date.now() + 5 * 3600000).toISOString().slice(0, 10), dl = UR.dateLine(d, 44); if (dl) out.push(dl); } catch {} }
  out.push('');
  out.push(GS + 'V\x42\x00');
  return out.join('\r\n');
}
// 2026-11-14 (v): 🖨 WhatsApp report jaisi ki waisi thermal par — J {k:'txt', t: sar-khi, x: poora paigham}. Printer Urdu / emoji nahi chhapta -> sirf ASCII; *mota* = mota.
function txtSlip(J) {
  const W = 42, ESC = '\x1b', GS = '\x1d', C = ESC + 'a\x01', L = ESC + 'a\x00';
  const sm = t => ESC + '!\x01' + t + ESC + '!\x00', bold = t => ESC + 'E\x01' + t + ESC + 'E\x00', big2 = t => ESC + '!\x38' + t + ESC + '!\x00';
  const out = [ESC + '@', C + bold('NOOR TRADERS') + sm('  ' + SHOP_PHONE)];
  if (UR.isOn() && UR.dateLine) { try { const d = new Date(Date.now() + 5 * 3600000).toISOString().slice(0, 10), dl = UR.dateLine(d, 56); if (dl) out.push(dl); } catch {} }
  for (const x of wrap(ascii(J.t || 'REPORT').toUpperCase() || 'REPORT', Math.floor(W / 2)).slice(0, 2)) out.push(C + big2(x.trim()));
  out.push(L + sm(printStamp(new Date())), L + '-'.repeat(W));
  const lines = String(J.x || '').split(/\r?\n/).slice(0, 400); let first = true, blank = false;
  for (const raw of lines) {
    if (/[\u0600-\u06FF]/.test(raw) && UR.isOn() && UR.line) {   // (ak) Urdu harf wali line (mandi ki khabar) = Urdu tasveer — pehle sirf hindse chhapte the
      const u = String(raw).replace(/[*_~`]/g, '').replace(/[\u{1F000}-\u{1FAFF}\u2600-\u27BF\u2B00-\u2BFF\uFE0F]/gu, '').replace(/\s+/g, ' ').trim();
      if (u) { out.push(UR.line(u, /^\s*\S*\s*\*/.test(raw) ? 46 : 40)); first = false; blank = false; } continue;
    }
    const mota = /^\s*\*[^*]+\*\s*$/.test(raw) || /^\s*\*[^*]+\*/.test(raw);
    const t = String(raw).replace(/[*_~`]/g, '').replace(/[^\x20-\x7e]/g, ' ').replace(/\s+/g, ' ').trim();
    if (!t) { if (!blank && !first) out.push(L + '-'.repeat(W)); blank = true; continue; }
    if (first) { first = false; if (t.toUpperCase().slice(0, 30) === ascii(J.t || '').toUpperCase().slice(0, 30)) { blank = true; continue; } }   // sar-khi dobara nahi
    blank = false;
    for (const x of wrap(t, W)) out.push(L + (mota ? bold(x) : x));
  }
  out.push(L + '-'.repeat(W), '');
  out.push(GS + 'V\x42\x00');
  return out.join('\r\n');
}
// 2026-11-23 (y): 🖨 KHATON KI LIST (app v2.359.0 khata-list.js) — J {k:'list', t:'c'|'s', R:[[naam, 'DD-MM-YY', aakhri entry ki raqam PAISA, baqaya PAISA (+ lena / − dena)]]}.
//   Har khata 2 line: naam (mota) + baqaya (mota, daayein) · neeche patli line: aakhri entry ki tareekh + raqam. Aakhir mein Kul lene / dene. Kharcha / bank khate app hi nahi bhejti.
// 2026-12-10 (ad): 💼 DASTI PAYMENT LIST (app v2.474.0 dasti-chk.js) — J {k:'list', t:'d', R:[[naam, 'DD-MM-YY' aakhri entry, us ki raqam PAISA,
//   baqaya PAISA (+ lena / − dena), tick 0|1, tick ka waqt, kis ne, likha]]} — app ki list ki tarteeb. Sab Font A (42 akshar; chhoti Font B nahi — khataSlip ka sabaq).
function dastiSlip(J) {
  const W = 42, ESC = '\x1b', GS = '\x1d', C = ESC + 'a\x01', L = ESC + 'a\x00';
  const bold = t => ESC + 'E\x01' + t + ESC + 'E\x00', big2 = t => ESC + '!\x38' + t + ESC + '!\x00';
  const n = v => ((Number(v) || 0) / 100).toLocaleString('en-US', { maximumFractionDigits: 0 });
  const fit = (t, w) => { t = ascii(t); return t.length > w ? t.slice(0, w) : t + ' '.repeat(w - t.length); };
  const rowW = (w, l, r) => { l = String(l); r = String(r); return (l + ' '.repeat(Math.max(1, w - l.length - r.length))).slice(0, w - r.length) + r; };
  const rows = (Array.isArray(J.R) ? J.R : []).filter(r => Array.isArray(r)).slice(0, 1500), hr = '-'.repeat(W);
  const out = [ESC + '@', C + bold('NOOR TRADERS') + '  ' + SHOP_PHONE];
  if (UR.isOn() && UR.dateLine) { try { const d = new Date(Date.now() + 5 * 3600000).toISOString().slice(0, 10), dl = UR.dateLine(d, 56); if (dl) out.push(dl); } catch {} }
  out.push(C + big2('DASTI PAYMENT'));
  if (UR.isOn()) { try { out.push(UR.line('دستی ادائیگی', 44, 1)); } catch {} }
  const tkN = rows.filter(r => Number(r[4]) === 1).length;
  out.push(L + rowW(W, rows.length + ' khate | L = lena', 'Tick ' + tkN), L + printStamp(new Date()), hr);
  let i = 0, len = 0, den = 0;
  for (const r of rows) {
    const b = Number(r[3]) || 0, tk = Number(r[4]) === 1; if (b > 0) len += b; else den += -b;
    const am = 'Rs.' + n(Math.abs(b)) + (b > 0 ? ' L' : b < 0 ? ' D' : '');
    out.push(L + bold(fit((tk ? '[x] ' : '[ ] ') + (++i) + '. ' + (ascii(r[0]) || '?'), Math.max(8, W - am.length - 1)) + ' ' + am));
    out.push(L + '    ' + (r[1] ? 'aakhri ' + ascii(r[1]) + '  Rs.' + n(r[2]) : 'koi entry nahi'));
    if (tk) {
      const raw = String(r[7] || ''), nt = ascii(raw), who = ascii(r[6]);
      const head = 'OK ' + ascii(r[5]) + (who ? ' ' + who : '') + (nt ? ':' : '');
      for (const t of wrap(head + (nt ? ' ' + nt : ''), W - 4).slice(0, 3)) out.push(L + bold('    ' + t));   // wrap shuru ki jagah kha jata hai — baad mein lagao
      if (!nt && raw.trim() && UR.isOn()) { try { out.push(UR.line(raw.trim().slice(0, 60), 30, 0)); } catch {} }   // Urdu mein likha ho
    }
  }
  out.push(hr);
  if (len) out.push(L + bold(rowW(W, 'KUL LENE HAIN', 'Rs.' + n(len))));
  if (den) out.push(L + bold(rowW(W, 'KUL DENE HAIN', 'Rs.' + n(den))));
  out.push(L + bold(rowW(W, 'Tick', tkN + ' / ' + rows.length)), '');
  out.push(GS + 'V\x42\x00');
  return out.join('\r\n');
}
function listSlip(J) {
  if (J && J.t === 'd') return dastiSlip(J);   // (ad) 💼 dasti payment
  const W = 42, WB = 56, ESC = '\x1b', GS = '\x1d', C = ESC + 'a\x01', L = ESC + 'a\x00';
  const sm = t => ESC + '!\x01' + t + ESC + '!\x00', bold = t => ESC + 'E\x01' + t + ESC + 'E\x00', big2 = t => ESC + '!\x38' + t + ESC + '!\x00';
  const B1 = ESC + 'E\x01', B0 = ESC + 'E\x00';
  const n = v => ((Number(v) || 0) / 100).toLocaleString('en-US', { maximumFractionDigits: 0 });   // app ki raqam PAISA
  const fit = (t, w) => { t = String(t ?? '').replace(/[^\x20-\x7e]/g, ''); return t.length > w ? t.slice(0, w) : t + ' '.repeat(w - t.length); };
  const rowW = (w, l, r) => { l = String(l); r = String(r); return (l + ' '.repeat(Math.max(1, w - l.length - r.length))).slice(0, w - r.length) + r; };
  const sup = J.t === 's', T = sup ? ['SUPPLIERS', 'سپلائرز کی فہرست'] : ['CUSTOMERS', 'گاہکوں کی فہرست'];
  const rows = (Array.isArray(J.R) ? J.R : []).filter(r => Array.isArray(r)).slice(0, 1500), hr = sm('-'.repeat(WB));
  const out = [ESC + '@', C + bold('NOOR TRADERS') + sm('  ' + SHOP_PHONE)];
  if (UR.isOn() && UR.dateLine) { try { const d = new Date(Date.now() + 5 * 3600000).toISOString().slice(0, 10), dl = UR.dateLine(d, 56); if (dl) out.push(dl); } catch {} }
  out.push(C + big2(T[0]));
  if (UR.isOn()) { try { out.push(UR.line(T[1], 44, 1)); } catch {} }
  out.push(L + sm(rowW(WB, rows.length + ' khate | L = lena | D = dena', printStamp(new Date()))), hr);
  let i = 0, len = 0, den = 0;
  for (const r of rows) {
    const b = Number(r[3]) || 0; if (b > 0) len += b; else den += -b;
    const am = 'Rs.' + n(Math.abs(b)) + (b > 0 ? ' L' : ' D');
    out.push(L + B1 + fit((++i) + '. ' + (ascii(r[0]) || '?'), Math.max(6, W - am.length - 1)) + ' ' + am + B0);
    out.push(sm('    ' + (r[1] ? 'aakhri entry: ' + ascii(r[1]) + '   Rs.' + n(r[2]) : 'koi entry nahi')));
  }
  out.push(hr);
  if (len) out.push(L + B1 + rowW(W, 'KUL LENE HAIN', 'Rs.' + n(len)) + B0);
  if (den) out.push(L + B1 + rowW(W, 'KUL DENE HAIN', 'Rs.' + n(den)) + B0);
  if (UR.isOn()) { try { out.push(UR.line(sup ? 'کل رقم' : 'کل رقم', 40, 1)); } catch {} }
  out.push('');
  out.push(GS + 'V\x42\x00');
  return out.join('\r\n');
}
// 2026-12-20 (aj): 📋 wholesale bill ke saath QR parchi — sirf is PC (server wala counter) ke bill. Counter PCs par NT-PRINT chhapta hai.
function wsqrSlip(d) {
  const ESC = '\x1b', GS = '\x1d', C = ESC + 'a\x01', NP = require('./nt-parchi.js'), no = ascii(d.no || '').replace(/[^\x20-\x7e]/g, '').slice(0, 20), dt = NP.dmy(d.d);
  const out = [ESC + '@' + C + ESC + 'G\x01' + ESC + '!\x30NOOR TRADERS' + ESC + '!\x00',
    GS + 'B\x01' + ESC + '!\x30 WHOLESALE RATE LIST ' + ESC + '!\x00' + GS + 'B\x00',
    NP.qrRaster(512) + ESC + 'J\x0c' + ESC + 'E\x01' + NP.WSQR.t1 + ESC + 'E\x00',
    NP.WSQR.t2];
  if (UR.isOn() && UR.line) out.push(UR.line(NP.WSQR.ur, 34, 1));
  out.push(C + '-'.repeat(42));
  if (no || dt) out.push(ESC + '!\x01' + (no ? 'Bill #' + no : '') + (no && dt ? '  -  ' : '') + dt + ESC + '!\x00');
  out.push(ESC + 'G\x00', '', GS + 'V\x42\x00');
  return out.join('\r\n');
}
const wqJobs = new Map(), wqSeen = new Set();
function listenWsQr() {
  const HOSTU = os.hostname().toUpperCase();
  biz.collection('wsQr').where('h', '==', HOSTU).onSnapshot(s => {
    for (const c of s.docChanges()) if (c.type !== 'removed') { const d = c.doc.data() || {}; if (d.st === 'new' && !wqSeen.has(c.doc.id)) { wqSeen.add(c.doc.id); wqJobs.set(c.doc.id, d); } }
    if (wqJobs.size && kick) kick();
  }, e => sideBroke('Wholesale QR', e));
  log('📋 Wholesale QR parchi sun raha hai: ' + HOSTU);
}
async function runWsQr() {
  for (const [id, d] of [...wqJobs]) {
    wqJobs.delete(id);
    const ref = biz.collection('wsQr').doc(id);
    try {
      const r = await db.runTransaction(async tx => { const s = await tx.get(ref); if (!s.exists || (s.data() || {}).st !== 'new') return 0;
        const age = s.readTime && s.createTime ? s.readTime.toMillis() - s.createTime.toMillis() : Date.now() - (Number(d.at) || 0);
        if (age > 3 * 60000) { tx.update(ref, { st: 'old', why: 'purana (' + Math.round(age / 60000) + ' min) - chhapa nahi', pk: 'server', pt: Date.now() }); return -1; }
        tx.update(ref, { st: 'wk', pk: 'server' }); return 1; });
      if (r !== 1) { if (r === -1) log(`📋 Wholesale QR #${ascii(d.no)}: purana hukum — chhapa nahi`); continue; }
      const ok = await printReceipt(wsqrSlip(d), true);
      await ref.update(ok ? { st: 'ok', pt: Date.now(), pr: String(PRINTER_NAME || '').slice(0, 40) } : { st: 'err', pt: Date.now(), why: String(lastPrintErr || 'print nahi hua').slice(0, 120) });
      log(ok ? `📋 Wholesale QR parchi #${ascii(d.no)} chhap gayi` : `📋 Wholesale QR #${ascii(d.no)} NAHI chhapi: ${lastPrintErr || ''}`);
    } catch (e) { log('📋 Wholesale QR masla: ' + e.message); try { await ref.update({ st: 'err', pt: Date.now(), why: String(e.message || e).slice(0, 120) }); } catch {} }
  }
}
// 2026-12-27 (an): 🧾 BILL TALLY PARCHI — sirf is PC (server wala counter) ke chhape bill. Counter PCs par NT-PRINT chhapta hai. Likhai nt-parchi tlLines.
const tlJobs = new Map(), tlSeen = new Set();
const printTl = (P, job) => withPrinter(async () => { if (!AUTO_PRINT || DRY) return false; const e = await P.sendJobs([job], PRINTER_NAME); lastPrintErr = e ? String(e.message || e).slice(0, 160) : ''; return !e; }, false).catch(e => { lastPrintErr = String(e?.message || e).slice(0, 160); return false; });   // printer ki ghalti = dobara nahi
function listenTl() {
  const HOSTU = os.hostname().toUpperCase();
  biz.collection('tlSlip').where('h', '==', HOSTU).where('st', '==', 'new').onSnapshot(s => {
    for (const c of s.docChanges()) if (c.type !== 'removed') { const d = c.doc.data() || {}; if (d.st === 'new' && !tlSeen.has(c.doc.id)) { tlSeen.add(c.doc.id); if (tlSeen.size > 3000) tlSeen.clear(); tlJobs.set(c.doc.id, d); } }
    if (tlJobs.size && kick) kick();
  }, e => sideBroke('Tally parchi', e));
  log('🧾 Bill tally parchi sun raha hai: ' + HOSTU);
}
async function runTl() {
  for (const [id, d] of [...tlJobs]) {
    tlJobs.delete(id);
    const ref = biz.collection('tlSlip').doc(id);
    try {
      const r = await db.runTransaction(async tx => { const s = await tx.get(ref); if (!s.exists || (s.data() || {}).st !== 'new') return 0;
        const age = s.readTime && s.createTime ? s.readTime.toMillis() - s.createTime.toMillis() : Date.now() - (Number(d.at) || 0);
        if (age > 3 * 60000) { tx.update(ref, { st: 'old', why: 'purana (' + Math.round(age / 60000) + ' min) - chhapa nahi', pk: 'server', pt: Date.now() }); return -1; }
        tx.update(ref, { st: 'wk', pk: 'server' }); return 1; });
      if (r !== 1) { if (r === -1) log(`🧾 Tally parchi #${ascii(d.no)}: purana hukum — chhapa nahi`); continue; }
      let ok = null;   // (ap) 2026-12-27: bilkul counter wali parchi (nt-parchi tlJob: naam | carton | piece | raqam); Urdu band / job na bane = saadi English
      try { if (UR.isOn()) { const P = getParchi(), job = P.tlJob(d, { item: (i, n) => UR.item(i, n), date: UR.dateUr ? UR.dateUr(new Date(Number(JSON.parse(d.j || '{}').tm) || Date.now())).t : '' }); ok = await printTl(P, job); } } catch (e) { ok = null; log('🧾 Tally Urdu parchi nahi bani (' + e.message + ') — English'); }
      if (ok === null) ok = await printReceipt('\x1b@' + require('./nt-parchi.js').tlLines(d, 42).join('\r\n') + '\r\n\r\n\x1dV\x42\x00', false);
      await ref.update(ok ? { st: 'ok', pt: Date.now(), pr: String(PRINTER_NAME || '').slice(0, 40) } : { st: 'err', pt: Date.now(), why: String(lastPrintErr || 'print nahi hua').slice(0, 120) });
      log(ok ? `🧾 Tally parchi #${ascii(d.no)} chhap gayi` : `🧾 Tally parchi #${ascii(d.no)} NAHI chhapi: ${lastPrintErr || ''}`);
    } catch (e) { log('🧾 Tally parchi masla: ' + e.message); try { await ref.update({ st: 'err', pt: Date.now(), why: String(e.message || e).slice(0, 120) }); } catch {} }
  }
}
const kpJobs = new Map();
function listenKhataPrints() {
  biz.collection('khataPrints').where('status', '==', 'new').onSnapshot(s => {
    for (const c of s.docChanges()) if (c.type !== 'removed') kpJobs.set(c.doc.id, c.doc.data());
    if (kpJobs.size && kick) kick();
  }, e => sideBroke('Khata print', e));
}
async function runKhataPrints() {
  for (const [id, j] of [...kpJobs]) {
    kpJobs.delete(id);
    const ref = biz.collection('khataPrints').doc(id);
    try {
      let age = 0;   // 2026-11-03 (p): hukm kitna purana — SERVER ka waqt (readTime − updateTime), phone ki ghari nahi
      const mine = await db.runTransaction(async tx => { const s = await tx.get(ref); if (!s.exists || s.data().status !== 'new') return false;
        age = s.readTime && s.updateTime ? s.readTime.toMillis() - s.updateTime.toMillis() : Date.now() - (Number(j.at) || 0);
        tx.update(ref, { status: 'printing', startedAt: Date.now() }); return true; });
      if (!mine) continue;
      if (age > 10 * 60000) { await ref.update({ status: 'failed', err: 'Purana hukum (10 min+) — dobara dabayein' }); if (j.wa) { try { await biz.collection('waOut').doc('prd-' + id).create({ st: 'new', at: Date.now(), to: String(j.wa), nm: 'Malik', kind: 'rem', eid: 'prd-' + id, txt: '🖨 ✕ Print ka hukum purana ho gaya (PC band tha?) — report par dobara print likhein.' }); } catch {} } continue; }
      let J; try { J = JSON.parse(String(j.j || '')); } catch { throw new Error('Khata ka data samajh nahi aaya'); }
      const day = J && J.k === 'day';   // (n) Daily khane ka print
      const rep = J && J.k === 'txt';   // (v) WhatsApp report ka print
      const lst = J && J.k === 'list';   // (y) khaton ki list
      const ij = J && J.k === 'ij';   // (ae) ijazat nama
      if (ij) { log(`🖨 Ijazat nama: ${ascii(j.name)} (${j.byName || ''})`); const ok = await printReceipt(await ijSlip(J), true); await ref.update(ok ? { status: 'done', doneAt: Date.now() } : { status: 'failed', err: String(lastPrintErr || 'print nahi hua').slice(0, 120) }); await logPrint({ code: 'Ijazat', name: ascii(j.name).slice(0, 40), amt: 0, ok }); continue; }
      log(lst ? `🖨 Khata list print: ${ascii(j.name)} (${j.byName || ''}) — ${(J.R || []).length}` : rep ? `🖨 Report print: ${ascii(j.name)}` : day ? `🖨 Daily print: ${ascii(j.name)} (${j.byName || ''}) — ${(J.L || []).length}` : `🖨 Khata print: ${ascii(j.name)} (${j.byName || ''}) — ${(J.L || []).length} | ${(J.R || []).length}`);
      const ok = await printReceipt(lst ? listSlip(J) : rep ? txtSlip(J) : day ? daySlip(J) : khataSlip(J));
      await ref.update(ok ? { status: 'done', doneAt: Date.now() } : { status: 'failed', err: String(lastPrintErr || 'print nahi hua').slice(0, 120) });
      if (j.wa) { try { await biz.collection('waOut').doc('prd-' + id).create({ st: 'new', at: Date.now(), to: String(j.wa), nm: 'Malik', kind: 'rem', eid: 'prd-' + id, txt: ok ? '🖨 ✅ Print ho gaya: ' + ascii(j.name).slice(0, 40) : '🖨 ✕ Print nahi hua: ' + String(lastPrintErr || 'printer ne jawab nahi diya').slice(0, 100) }); } catch {} }
      await logPrint({ code: lst ? 'KhataList' : rep ? 'Report' : day ? 'Daily' : 'Khata', name: ascii(j.name).slice(0, 40), amt: 0, ok });
    } catch (e) { log('Khata print masla: ' + e.message); try { await ref.update({ status: 'failed', err: String(e.message || e).slice(0, 120) }); } catch {} }
  }
}
// tez raaste ka apna SQL pool (poora sync apna pool band karta hai — is par asar na ho)
let qPool = null;
async function qPoolGet() {
  if (qPool && qPool.connected) return qPool;
  await qPoolDrop();
  qPool = new sql.ConnectionPool({ ...SQL_CONFIG, pool: { max: 2, min: 0, idleTimeoutMillis: 120000 } });
  await qPool.connect();
  return qPool;
}
async function qPoolDrop() { const p = qPool; qPool = null; if (p) await p.close().catch(() => {}); }
// tez kaam (nayi entry ki parchi + kharcha + purchase parchi) — poore sync ke chalte hue bhi foran; khud aik waqt mein aik
// 2026-11-04 (q): DO ALAG LINE — vRun = nayi entry ka voucher (kabhi print ke peeche nahi) · pRun = kharcha / purchase / khata / Daily print
let vBusy = false, vAgain = false, pBusy = false, pAgain = false;
async function vRun() {
  if (vBusy) { vAgain = true; return; }
  vBusy = true;
  try { do { vAgain = false; try { await quickEntries(); } catch (e) { log('⚡ tez raasta masla: ' + e.message); } } while (vAgain); }
  finally { vBusy = false; }
}
async function pRun() {
  if (pBusy) { pAgain = true; return; }
  pBusy = true;
  try {
    do {
      pAgain = false;
      try { await printExpenses(); await printPurchases(); } catch (e) { log('Print kaam masla: ' + e.message); }
      try { await runKhataPrints(); } catch (e) { log('Khata print masla: ' + e.message); }   // 2026-11-02 (m)
      try { await runWsQr(); } catch (e) { log('📋 Wholesale QR masla: ' + e.message); }   // 2026-12-20 (aj)
      try { await runTl(); } catch (e) { log('🧾 Tally parchi masla: ' + e.message); }   // 2026-12-27 (an)
    } while (pAgain);
  } finally { pBusy = false; }
}
const quickRun = () => { pRun(); return vRun(); };   // voucher ka intezar; print peeche apni line mein

// ============================================================
// 2026-10-26: ⚖️ POS MILAN — har 15 min POS ledger (Debit − Credit = lena +, dena −) jude hue khaton ka blueAccess/posLedger {m:{appId: paisa}, at, n}
//   (sirf badle to). App har khate par "🖥 POS baqaya" + "⚖️ POS milan" screen. AI nahi.
let ledgerAt = 0, ledgerLast = '', ledgerForce = 0, ledgerReqSeen = 0, ledgerReqAck = 0, balQ = Promise.resolve();   // (p): ack = app ko diya jawab (har likhne mein)
// 2026-10-27: 🔄 app ka "Taza karo" (blueAccess/posLedgerReq {at}) ya ⚖️ milan job = foran (15 min ka intezar nahi) — doc 'at' hamesha naya (app ko pata chale taza hai)
function listenLedgerReq() {
  biz.collection('blueAccess').doc('posLedgerReq').onSnapshot(s => { const at = Number(s.data()?.at) || 0; if (at > ledgerReqSeen) { ledgerReqSeen = at; ledgerForce = Date.now(); if (kick) kick(); } }, e => sideBroke('posLedgerReq', e));
}
async function ledgerPush(pool) {
  const forced = ledgerForce > 0;
  if (!forced && Date.now() - ledgerAt < 15 * 60000) return; ledgerAt = Date.now(); ledgerForce = 0;
  if (forced) { ledgerLast = ''; linesHash.clear(); }
  await balPush(pool, forced);
  try { await linesPush(pool); } catch (e) { log('🔍 POS lines masla: ' + e.message); }
}
// 2026-11-02 (l): sirf BAQAYE (har jude khate ka POS balance) — ledgerPush (15 min / Taza) aur ledgerWatch (har second badlaav par) dono yehi
// 2026-11-03 (p): 🐞 "Taza karo" ka jawab khota tha — har second wala (ledgerWatch) beech mein likh deta (req ke bina, poora doc) to forced wala "wahi data" samajh kar chup.
//   Ab: ek waqt ek likhna (balQ) · req (ack) HAR likhne mein · forced HAMESHA likhe.
function balPush(pool, forced = false) { const p = balQ.then(() => balPush0(pool, forced)); balQ = p.catch(() => {}); return p; }
async function balPush0(pool, forced = false) {
  const req0 = ledgerReqSeen;
  const rows = (await pool.request().query(`SELECT p.PartyID, SUM(ISNULL(vd.Debit,0) - ISNULL(vd.Credit,0)) AS Bal
    FROM dbo.Party p LEFT JOIN dbo.VoucherDetail vd ON vd.AccountID = p.AccountID
    LEFT JOIN dbo.Voucher v ON v.VoucherID = vd.VoucherID
    WHERE vd.VoucherDetailID IS NULL OR ISNULL(v.VoucherStatusID, 1) <> 3
    GROUP BY p.PartyID`)).recordset;   // 2026-10-27: cancel (3) voucher nahi — lines jaisa
  const byPos = new Map(rows.map(r => [Number(r.PartyID), Math.round((Number(r.Bal) || 0) * 100)]));
  const m = {}; let n = 0;
  for (const [k, l] of links) { if (!k.startsWith('party:') || !l || !l.posPartyId) continue; const appId = k.slice(6); if (!appId || /[.\/]/.test(appId) || !byPos.has(Number(l.posPartyId))) continue; m[appId] = byPos.get(Number(l.posPartyId)); n++; }
  const j = JSON.stringify(m);
  if (forced) ledgerReqAck = Math.max(ledgerReqAck, req0);
  if (j !== ledgerLast || forced) { ledgerLast = j; if (!DRY) { await biz.collection('blueAccess').doc('posLedger').set({ m, at: Date.now(), n, pc: os.hostname(), ...(ledgerReqAck ? { req: ledgerReqAck } : {}) }); log(`⚖️ POS ledger likha: ${n} khate${forced ? '' : ' (⏱ badlaav)'}`); } }
  ulLastM = m; ulPool = pool; ulCheck(pool, m).catch(() => {});   // 2026-12-16 (ah): 🔒 limit — bill / voucher ka raasta kabhi na ruke (await nahi)
}
// 2026-12-16 (ah): 🔒 UDHAAR LIMIT — party.ul (PAISA, malik ka chip / ek click). POS baqaya limit se upar aur pichhli dafa se Rs 1+ BARHA = malik ko EK paigham (har naya izafa = naya paigham).
//   Pehli dafa / limit lagi ya badli = sirf yaad (chup). Sirf malik (waParchi.prFrom[0]). Aakhri POS voucher ka code saath (sirf SELECT).
const UL_F = path.join(DIR, 'ul-alert.json');
let ulSt = null, ulBusy = false, ulLastM = null, ulPool = null;
setInterval(() => { if (ulLastM && ulPool) ulCheck(ulPool, ulLastM).catch(() => {}); }, 20000);   // nayi / badli limit 20 s mein yaad (agle bill se pehle) — POS ka sawal nahi, sirf pichhla baqaya
async function ulCheck(pool, m) {
  if (ulBusy || DRY) return; ulBusy = true;
  try {
    if (!ulSt) { try { ulSt = JSON.parse(fs.readFileSync(UL_F, 'utf8')) || {}; } catch { ulSt = {}; } }
    const first = !ulSt._init, hits = []; let dirty = false;
    for (const appId of Object.keys(m)) {
      const bal = Number(m[appId]) || 0, p = app.get(appId), ul = p && !p.deleted ? Math.round(Number(p.ul) || 0) : 0, o = ulSt[appId];
      if (!(ul > 0)) { if (o) { delete ulSt[appId]; dirty = true; } continue; }
      if (first || !o || o.ul !== ul) { ulSt[appId] = { ul, b: bal }; dirty = true; continue; }
      if (bal !== o.b) { if (bal > ul + 100 && bal > o.b + 100) hits.push({ appId, p, ul, bal, prev: o.b }); o.b = bal; dirty = true; }
    }
    if (first) { ulSt._init = Date.now(); dirty = true; }
    if (dirty) { try { fs.writeFileSync(UL_F, JSON.stringify(ulSt)); } catch {} }
    if (hits.length) await ulTell(pool, hits.slice(0, 10));
  } catch (e) { log('🔒 limit jaanch: ' + e.message); }
  finally { ulBusy = false; }
}
async function ulTell(pool, hits) {
  const rsF = n => 'Rs ' + Math.round((Number(n) || 0) / 100).toLocaleString('en-PK');
  let to = '';
  try { const w = await biz.collection('blueAccess').doc('waParchi').get(); const f = w.exists && Array.isArray((w.data() || {}).prFrom) ? String(w.data().prFrom[0] || '') : ''; let d = f.replace(/\D/g, ''); if (d.length === 12 && d.startsWith('92')) d = '0' + d.slice(2); if (/^03\d{9}$/.test(d)) to = d; } catch (e) { log('🔒 malik ka number: ' + e.message); }
  if (!to) { log('🔒 limit se zyada (' + hits.map(h => h.p.name).join(', ') + ') — malik ka WhatsApp number nahi mila (waParchi.prFrom)'); return; }
  for (const h of hits) {
    let vc = '';
    try {
      const l = links.get('party:' + h.appId), pid = l && Number(l.posPartyId);
      if (pid) { const r = (await pool.request().input('id', sql.Int, pid).query(`SELECT TOP 1 v.VoucherCode, vd.Debit, vd.Credit FROM dbo.VoucherDetail vd JOIN dbo.Voucher v ON v.VoucherID = vd.VoucherID JOIN dbo.Party p ON p.AccountID = vd.AccountID
        WHERE p.PartyID = @id AND ISNULL(v.VoucherStatusID, 1) <> 3 ORDER BY v.VoucherID DESC`)).recordset[0];
        if (r) vc = String(r.VoucherCode || '').trim() + (Number(r.Debit) > 0 ? ' · Rs ' + Math.round(Number(r.Debit)).toLocaleString('en-PK') : Number(r.Credit) > 0 ? ' · jama Rs ' + Math.round(Number(r.Credit)).toLocaleString('en-PK') : ''); }
    } catch (e) { log('🔒 aakhri voucher: ' + e.message); }
    const t = new Date().toLocaleString('en-PK', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });
    const txt = `🔒 *LIMIT SE ZYADA (POS)*\n${String(h.p.name || '').trim()}\nBaqaya: ${rsF(h.bal)} · limit ${rsF(h.ul)} (${rsF(h.bal - h.ul)} zyada)\nAbhi barha: ${rsF(h.bal - h.prev)}${vc ? '\nAakhri POS voucher: ' + vc : ''}\n${t}`;
    const id = 'ul-' + String(h.appId).replace(/[^A-Za-z0-9_-]/g, '').slice(0, 60) + '-' + h.bal;
    try { await biz.collection('waOut').doc(id).create({ st: 'new', at: Date.now(), to, nm: 'Malik', kind: 'rem', eid: id, txt }); log(`🔒 limit se zyada: ${h.p.name} ${rsF(h.bal)} / ${rsF(h.ul)} → malik ko WhatsApp`); }
    catch (e) { if (!/already exists|ALREADY_EXISTS/i.test(String(e.message))) log('🔒 waOut: ' + e.message); }
  }
}
// 2026-11-02 (l): ⏱ har 1 sec — POS mein voucher bana / badla / cancel hua? (chhota sawal) → baqaye ~3 s mein app mein (bhaari GROUP BY 3 s mein ek dafa se zyada nahi)
let lwSig = '', lwBusy = false, lwAt = 0, lwPend = false, lwErrAt = 0;
async function ledgerWatch() {
  if (lwBusy || DRY || !appReady) return; lwBusy = true;
  try {
    const pool = await qPoolGet();
    const r = (await pool.request().query(`SELECT (SELECT COUNT_BIG(*) FROM dbo.Voucher) AS n, (SELECT MAX(VoucherID) FROM dbo.Voucher) AS mx,
      (SELECT MAX(ISNULL(UpdatedOn, CreatedOn)) FROM dbo.Voucher) AS up, (SELECT SUM(CAST(ISNULL(VoucherStatusID, 1) AS bigint)) FROM dbo.Voucher) AS st,
      (SELECT COUNT_BIG(*) FROM dbo.VoucherDetail) AS dn, (SELECT MAX(VoucherDetailID) FROM dbo.VoucherDetail) AS dmx`)).recordset[0] || {};
    const sig = [r.n, r.mx, r.up ? new Date(r.up).getTime() : 0, r.st, r.dn, r.dmx].join('|');
    if (sig !== lwSig) { lwSig = sig; lwPend = true; }
    if (lwPend && Date.now() - lwAt >= 3000) { lwPend = false; lwAt = Date.now(); await balPush(pool); }
  } catch (e) { if (Date.now() - lwErrAt > 60000) { lwErrAt = Date.now(); log('⏱ POS baqaya jaanch masla: ' + e.message); } if (/connect|socket|closed|timeout/i.test(e.message)) await qPoolDrop(); }
  finally { lwBusy = false; }
}
// 2026-10-26 (b): 🔍 FARQ KI ENTRIES — har jude khate ki POS ledger LINES (LINES_FROM se) posLines/<appId> {j: JSON [[date, code, docType, docNo, dr, cr, desc, st]…], pre: paisa
//   (LINES_FROM se pehle ka jor = app ka "Sabqa baqaya"), n, at} — sirf jo khata badla (hash). App click par 1 read = foran. Cancel (VoucherStatusID 3) shamil nahi.
const LINES_FROM = '2026-09-15';   // sync.js START_DATE jaisa (app mein isi din se POS purchase alag entries hain)
const linesHash = new Map();
async function linesPush(pool) {
  const rows = (await pool.request().input('from', sql.Date, LINES_FROM).query(`SELECT p.PartyID, v.VoucherCode, v.VoucherDate, v.DocumentType, v.DocumentNo, v.VoucherRemarks, v.VoucherStatusID, vd.Debit, vd.Credit, vd.Description
    FROM dbo.VoucherDetail vd JOIN dbo.Voucher v ON v.VoucherID = vd.VoucherID JOIN dbo.Party p ON p.AccountID = vd.AccountID
    WHERE v.VoucherDate >= @from AND ISNULL(v.VoucherStatusID, 1) <> 3 ORDER BY v.VoucherDate, v.VoucherID`)).recordset;
  const pre = (await pool.request().input('from', sql.Date, LINES_FROM).query(`SELECT p.PartyID, SUM(ISNULL(vd.Debit,0) - ISNULL(vd.Credit,0)) AS Bal
    FROM dbo.VoucherDetail vd JOIN dbo.Voucher v ON v.VoucherID = vd.VoucherID JOIN dbo.Party p ON p.AccountID = vd.AccountID
    WHERE v.VoucherDate < @from AND ISNULL(v.VoucherStatusID, 1) <> 3 GROUP BY p.PartyID`)).recordset;
  const preBy = new Map(pre.map(r => [Number(r.PartyID), Math.round((Number(r.Bal) || 0) * 100)]));
  const byPos = new Map();
  for (const r of rows) { const k = Number(r.PartyID); if (!byPos.has(k)) byPos.set(k, []); byPos.get(k).push([ymd(r.VoucherDate), String(r.VoucherCode || ''), String(r.DocumentType || ''), r.DocumentNo == null ? '' : String(r.DocumentNo), Math.round((Number(r.Debit) || 0) * 100), Math.round((Number(r.Credit) || 0) * 100), String(r.Description || r.VoucherRemarks || '').trim().slice(0, 60), Number(r.VoucherStatusID) || 1]); }
  let w = 0;
  for (const [k, l] of links) {
    if (!k.startsWith('party:') || !l || !l.posPartyId) continue; const appId = k.slice(6), pid = Number(l.posPartyId); if (!appId || /[.\/]/.test(appId)) continue;
    const L = (byPos.get(pid) || []).slice(-2000), doc = { j: JSON.stringify(L), pre: preBy.get(pid) || 0, n: L.length };
    const h = hash(doc); if (linesHash.get(appId) === h) continue; linesHash.set(appId, h);
    if (DRY) continue;
    await biz.collection('posLines').doc(appId).set({ ...doc, at: Date.now() }); w++;
  }
  if (w) log(`🔍 POS lines likhi: ${w} khate`);
}
async function once() {
  if (fs.existsSync(path.join(DIR, 'khata-sync.pause'))) { log('Ruka hua (khata-sync.pause file mojood hai)'); return; }
  const pool = await sql.connect(SQL_CONFIG);
  try {
    const acct = new Map();
    await syncAccounts(pool, acct);
    lastAcct = acct;   // ⚡ tez raasta isi naqshe se
    if (waitAcct.size) { const now = Date.now(); for (const [id, t] of waitAcct) { if (acct.has(app.get(id)?.partyId)) { fresh.add(id); waitAcct.delete(id); } else if (now - t > 30 * 60000) waitAcct.delete(id); } if (fresh.size) vRun(); }   // (q) naya khata ka POS account abhi bana — voucher + parchi foran (poore sync ka intezar nahi)
    let syncErr = null;
    try { await syncEntries(pool, acct); }
    catch (e) { syncErr = e; log('Entries sync masla: ' + e.message); }   // 2026-10-27: sync ki ghalti se POS baqaya / lines na rukein (farq screen 2 ghante purana dikh raha tha)
    finally { for (const k of syncMine) inFlight.delete(k); syncMine.clear(); }
    try { await ledgerPush(pool); } catch (e) { log('⚖️ POS ledger masla: ' + e.message); }
    if (syncErr) throw syncErr;
  } finally {
    await pool.close();
  }
}

(async () => {
  if (process.argv.includes('--print-voucher')) {
    const code = process.argv[process.argv.indexOf('--print-voucher') + 1];
    const ok = await reprintVoucher(code);
    process.exit(ok ? 0 : 1);
  }
  console.log(`pos-khata-sync v8${DRY ? ' (DRY — kuch nahi likhega)' : ''}`);
  await listenApp();
  await loadLinks();
  if (AUTO && !DRY) listenVoucherJobs();   // 2026-10-12: 🖨 dobara print
  if (AUTO && !DRY) listenKhataPrints();   // 2026-11-02 (m): 🖨 khata dukan printer
  if (AUTO && !DRY) listenWsQr();   // 2026-12-20 (aj): 📋 wholesale QR parchi (server wala counter)
  if (AUTO && !DRY) listenTl();   // 2026-12-27 (an): 🧾 bill tally parchi (server wala counter)
  if (AUTO && !DRY) listenGallaChecks();   // 2026-10-15: 💰 galla ki Urdu parchi
  if (AUTO && !DRY) listenLedgerReq();   // 2026-10-27: 🔄 POS milan 'Taza karo'
  log(`App records: ${app.size} · links: ${links.size}`);
  if (!AUTO) { await once(); log('Ho gaya.'); process.exit(0); }
  let busy = false, again = false, timer = null;
  const tick = async () => {
    if (busy) { again = true; return; }
    busy = true;
    do {
      again = false;
      await quickRun();   // pehle tez (seconds), phir poora milan
      try { await runVoucherJobs(); } catch (e) { log('Print kaam masla: ' + e.message); }
      try { await once(); } catch (e) { log('Masla: ' + e.message); }
      try { await beatPrinter(); } catch {}
    } while (again);
    busy = false;
  };
  // app mein entry aayi: 3 second ruk kar (taake saath wali entries bhi aa jayein) foran sync
  // 2026-10-12: 3 s -> 0.8 s; aur tez raasta FORAN (poora sync chal raha ho tab bhi) — parchi seconds mein
  kick = () => { vRun(); pRun(); if (timer) return; timer = setTimeout(() => { timer = null; tick(); }, 800); };   // (q) dono line foran
  await tick();
  setInterval(ZINDA.guard(tick, 10 * 60000, 'khata tick'), LOOP_SECONDS * 1000);   // 2026-10-11: chowkidar
  if (!DRY) setInterval(ledgerWatch, 1000);   // 2026-11-02 (l): ⏱ POS baqaya har second
})().catch(e => { console.error('Nahi hua:', e.message); process.exit(1); });
// th-drv v1.5 (2026-12-05): thermal ki aam likhai moti (Bold) — is service ko sirf dobara shuru karne ke liye chhua.
// th-drv v1.6 (2026-12-06): thermal par zero saada gol (8 jaisa na lage) — is service ko sirf dobara shuru karne ke liye chhua.
