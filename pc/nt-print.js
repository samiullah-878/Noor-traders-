// ============================================================
//  nt-print.js  v1.41 (2026-12-20, app v2.541.0: 📋 WHOLESALE QR PARCHI — malik: 'har wholesale bill banane par sab PC par ek QR print, scan = wholesale rate list, larka staple kar de'.
//                    Server ka ws-qr.js (pos-sales-dekho) POS ke chhape 'whole sale' bill par wsQr/<SaleID> {h: 'at PC:' wala host} likhta hai; yahan wsQr where h == is PC ka naam ->
//                    claim (TRANSACTION, st new -> wk) -> 3 min se purana = 'old' (chhapa nahi) -> nt-parchi wsQrJob -> counter printer -> st ok / err + why. Server PC (IS_SRV) par nahi
//                    (wahan pos-khata-sync chhapta hai). Listener toota = 30 s mein dobara shuru. AI nahi.)
//  nt-print.js  v1.39 (2026-11-26: 🔤 Live = POS screen ka OCR — malik: 'NT print par jo item aaye wo camera par naam ke saath'. Scanner ki keys POS ke andar NT-PRINT tak nahi pohanchti (Live 🩺 'pakre 0'), is liye nt-posui v1.16 ki POS screen wali tasveer par Windows ka APNA OCR (internet / AI nahi) -> posLive/<naam>__ocr {on, r: JSON qataren, n, ms, hb} — sirf jab Live dekha ja raha ho, sirf badle to; Live band / POS screen band / ghalti = {on: 0, why}. local-config posOcr: false = band) · v1.38 (2026-11-24: 🩺 Live scan doc mein scan system ka haal — rd (READY) · al (chal raha) · rw (kitni pakri) · sp (Chrome mein) · w (ghalat window) · er · fg — malik: 'Live NT print ka data nahi aa raha', sab counter par sahi scan 0) · v1.37 (2026-11-24: 🩺 Live scan doc mein scan ki kul ginti (ok / bad / sc = scan system chalu) + dekhte waqt har 60 s taza — malik ki photo: bill chips aaye, items nahi; ab app wajah dikhaye) · v1.36 (2026-11-24: 🧾 LIVE SCAN — malik: 'bill bante waqt items ke naam camera par'. POS item SQL mein sirf Print par likhta hai, is liye Live mein YEH counter dekha ja raha ho (posLive/_want) to har sahi scan ka barcode posLive/<naam>__scan {a: JSON [[waqt, code]] aakhri 40 (30 min), at, host, ver} — app barcode se item ka naam nikaalti hai. Koi na dekhe = ek bhi likhai nahi. local-config posScanLive: false = band) · v1.35 (2026-11-18: 🆔 har PC ka ALAG number — pehle naam ke pehle 8 harf = 'DESKTOP-Q1SLV77' / 'DESKTOP-RN6QU6D' dono 'desktop-' (ek hi printPCs doc, ek doosre ka haal mitate, server red; counter ka bill dono utha sakte) -> ab 'DESKTOP-' / 'LAPTOP-' hata kar naam ka asal hissa (10 harf tak: q1slv77, rn6qu6d) · purane number wale bill sirf counter (server nahi) aur sirf jab chuna printer usi PC mein ho · purana saanjha doc jis ne aakhri likha wohi mitata hai · 🛑 SERVER PC (doctor.js + KHATA-DOCTOR.bat) par NT-PRINT parchi KABHI nahi chhapta (malik 18 Nov: 'printer ko na chherna behtar') — scan awaz / POS screen / Live / pehli item wahi) · v1.34 (2026-11-18: 🧱 jis PC par SQL ki setting nahi (counter / purana server) wahan godam ke naam ke liye sql-config KABHI nahi (us ka process.exit poora NT-PRINT gira deta tha + purane server ki sync.js se local-config likh deti thi) · log mein apna folder (C:\nt-print bhi ho sakta hai) · nt-scan v1.5 dheema scanner) · v1.33 (2026-11-17: 🖥 app ki PC scripts khirki khuli (blueAccess/ntWatch.at 3 min ke andar) = zinda report har 20 s, warna pehle jaisa 60 s — malik: 'NT-PRINT zinda ka data kuch second baad update ho') · v1.28 (2026-11-10: 🖥 Live camera ke saath POS ki Sale list ki tasveer posLive/<naam>__shot — sirf jab koi dekh raha ho) · v1.27 (2026-11-09: 🚚 sale rasid ke upar delivery patti — 2 English + 2 bari Urdu lines, app Settings 🖨 Print setting se ON / charges) · v1.25 (2026-11-06: 🔤 gate pass par item ka Urdu naam na ho to bina AI Urdu (urdu-names v1.7 item) — line kabhi gayab nahi) · v1.24 (2026-11-04: 🚪 app ka gate pass switch ON (d.gate) = NOOR TRADERS / bill ki branch wali lines ki bhi alag gate pass parchi — 'Yehi device' jaisi) · v1.23 (2026-10-27: 🧻 nt-parchi v1.2 — har parchi chhoti (Urdu 20% chhoti, kaatne se pehle 1 khali line); yeh file badli taake doctor dobara shuru kare) · v1.22 (2026-10-22: 🚑 DOCTOR JAGAO — sirf doctor wale (server) PC par: KHATA-DOCTOR 15 min chup = taza doctor.js + atka doctor (port 47830, netstat) band + KHATA-DOCTOR.bat chupke; 30 min mein ek dafa · counter PCs par kuch nahi) · v1.21 (2026-10-20: 📅 rasid + gate pass par Urdu tareekh; urdu-names.js bhi khud-update) · v1.20 (2026-10-14: 🔤 GATE PASS par har item ke neeche URDU naam — urdu-names.js) · v1.19 (2026-10-14: 🚪 GATE PASS sirf item + quantity, bara gehra font) · v1.18 (2026-10-08: 🔎 SEARCH KHIRKI KI LIKHAI — nt-posui v1.9 'SBOX': khirki ke search khane mein BARCODE jaisi likhai
//                   (6+ harf, beech mein space nahi, 5+ hindse) aur grid mein wohi code nahi = bzzz — scan pakra gaya ho ya NAHI (server par scan
//                   pakra hi nahi ja raha tha: log mein koi 'GHALAT scan' / '🔎' nahi tha). Naam se talaash = awaz nahi. Log mein 'scan pakra / NAHI')
//                   · v1.17 (2026-10-08: 🔑 CHAABI KHUD UTHAO — awaz-only PC par firebase-key.json Desktop / Downloads / Documents (AnyDesk se)
//                   kahin bhi rakh dein: har 20 s dekhta hai, asli chaabi (service_account, note-traders-khata-7ccc1) ho to C:\khata-sync mein
//                   rakh kar wahan se mita deta hai; firebase-admin na ho to npm se khud install; phir poora NT-PRINT (barcode list = ghalat scan
//                   par foran bzzz) · nt-posui v1.8 (andar wali Search khirki)) · v1.16 (2026-10-08: 🔎 scan ke baad POS ki Search khirki = barcode NAHI -> bzzz (barcode 2 items par = awaz nahi) · list na ho
//                   to tik 0.75 s ruk kar (Search / error aaye to sirf bzzz) · 🔕 Windows ki apni awazein (ding / chime) band (local-config
//                   "winSounds": true = wapas) · khud-update har 3 min (pehle 5)) · v1.15 (2026-10-07: AWAZ-ONLY — firebase-key.json na ho (naya counter PC) to bhi scan / POS awaz chalti (tik, POS error bzzz,
//                   tu-tu-tu); print / app status band; chaabi aate hi khud poora NT-PRINT) · v1.14 (2026-10-07: 🔔 AANKH BAND SCAN — ⚠️ tu-tu-tu: scan ghalat window mein / POS awaz system band / Sale screen khuli magar
//                   patti nahi (andha); PC on hote hi tik-bzzz-tu-tu-tu test; printPCs.snd = aaj ki ginti + ghalat barcode + POS errors (app: Counter Nazar)) · v1.13 (2026-10-06: POS ERROR box par bzzz (nt-posui v1.4) — ghalat scan ki bzzz abhi baji ho to dobara nahi) · v1.10 (2026-10-06: 🔔 nt-posui.js — POS ki screen par item judte hi tik, code likh kar bhi) · v1.9 (2026-10-06: 🔔 POS BEEP — posBeep/<is PC ka host> badle = POS mein item jura -> beep; tab scan ki 'tik' band, ghalat scan ki bzzz chalu) · v1.8 (2026-10-06: 🔔 SCAN AWAZ — nt-scan.js: POS mein har scan par tik, ghalat scan par bzzz) · v1.7 (2026-10-06: 🔄 KHUD-UPDATE — har 5 min GitHub manifest, nt-print.js / nt-parchi.js naye hon to sha jaanch kar
//                   badal kar band; nt-print-auto.bat dobara chalata hai. local-config "autoUpdate": false = band) · v1.6 (2026-10-06: ⚡ TEZ PRINT — nt-parchi worker: PowerShell shuru se khula, bill aate hi seedha printer) · v1.4 (2026-10-05: 🔔 scan par beep — liveCarts, local-config beep/beepCounters) · v1.1 (2026-10-04) — 💻 NT-PRINT: app ka bill IS PC ke printer par, bina kisi window ke
//
//  App (Nayi Sale) mein counter "💻 <PC ka naam>" chuna ho to sale ka doc counter = 'pc:<id>' hota hai.
//  sale-post (main PC) POS mein bill banata hai (status done + saleNo) magar 'pc:' par PRINT NAHI karta.
//  Ye script (har us PC par jahan printer laga hai) wahi bill apne printer par chhapti hai:
//    bill x copies  ->  har gate pass (doosra godam)  ->  har crate ka TOKEN — har parchi ALAG job + cut.
//  Har 1 minute printPCs/<id> mein zinda report: naam, printer, printers list (app isi se chips dikhati hai).
//  App ka "Dobara print" (printReq) bhi yahi chhapti hai (sirf bill).
//
//  Setting (C:\khata-sync\local-config.json, sab ikhtiyari):
//    "pcName": "Counter PC"   (app mein yehi naam)      "ntPrinter": "TM-T88IV"  (warna Windows default printer)
//    "printWidth": 32  (harf fi line)   "dots": 512 (printer ki chaurai dots — 58mm = 384)
//    "godamNames": {"2": "Bara Godam"}  (SQL na ho to)
//    "beep": true  (v1.4: app mein scan par IS PC se beep)   "beepCounters": ["bilal","mithu"] ya "all"  (default: sirf is PC ka counter 'pc:<id>')
//  Chalana: nt-print-auto.bat (loop).   Test: node nt-print.js --test [--gate]   (naqli bill + 2 token; --gate = gate pass bhi)
//  v1.3 (2026-10-04): parchi/token/print ka code nt-parchi.js (saanjha, sale-post bhi istemal karta)
//  v1.2 (2026-10-04): app PC ke saath PRINTER bhi chun sakti hai (network wale Mithu/Abdurehman/Bilal bhi, jo is Windows mein lage hon):
//        counter 'pc:<id8>:<printer-hash6>'; printPCs.printers = [{n, h}]. Listener: aaj ke sab appSales, counter khud chhanta.
//  v1.1 (2026-10-04): rasid bilkul POS wali (sale-post receiptFor): phone, barcode, Items PCS CTN Rate, Total, Cash, Balance, shop lines
// ============================================================
const fs = require('fs');
const os = require('os');
const net = require('net');
const path = require('path');
const { execFile, execFileSync } = require('child_process');
let FA = null, FF = null; try { FA = require('firebase-admin/app'); FF = require('firebase-admin/firestore'); } catch {}   // v1.15: na ho to AWAZ-ONLY
const { initializeApp, cert, getApps } = FA || {};
const { getFirestore, FieldValue } = FF || {};

const VER = '1.47';   // v1.47 (2026-12-29): 🧾 tally parchi chhoti (nt-parchi v2.0) ·   // v1.46 (2026-12-29): ✍️ POS ki Search khirki kab khuli -> posAdds.s (server naam-se.js: jo items naam likh kar lagti hain) ·   // v1.45 (2026-12-27): 🧾 tally parchi mein carton + piece alag (nt-parchi v1.9) ·   // v1.44 (2026-12-27): 🧾 tally parchi URDU (har item ek qatar) + TEZ (transaction nahi, pehle print) ·   // v1.43 (2026-12-27): 🖨 malik app se parchi ka printer chune + 🧪 test parchi (blueAccess/ntPr) ·   // v1.42 (2026-12-27): 🧾 bill tally parchi (tlSlip/<SaleID>, h = is PC) ·   // v1.41 (2026-12-20): 📋 wholesale bill ke saath QR parchi (wsQr/<SaleID>, h = is PC) ·   // v1.40 (2026-11-30): 🔤 OCR hamesha (sirf naam + waqt) -> posAdds.o — bill video pehli item se, safha item dekh kar ·   // v1.39 (2026-11-26): 🔤 POS screen ka OCR -> posLive/<naam>__ocr ·   // v1.37 (2026-11-24): 🩺 scan doc mein ok / bad / sc + har 60 s · v1.36: 🧾 Live dekhte waqt har scan ka barcode posLive/<naam>__scan
// pehle: const VER 1.35 · v1.28 (2026-11-10): 🖥 Live camera ke saath POS screen ki tasveer (nt-posui v1.13 shot) — sirf jab koi dekh raha ho
// pehle: const VER 1.27   // v1.27 (2026-11-09): 🚚 sale rasid ke upar delivery patti — DELIVERY AVAILABLE HAR GAON + charges, Urdu bari (urdu-names v1.8 dlv)
//   // v1.26 (2026-11-07): 🧾 rasid table 5 khane (Rate + Amt ek qatar, Font B)   // v1.23 (2026-10-26): 🧾 rasid ki items table dabbe (side lines) mein — boxTable
const BUSINESS_ID = 'noor-traders';
const LOCK_PORT = 47831;
const DIR = __dirname;
const ZINDA = (() => { try { return require('./zinda.js')(__filename, { sql: false }); } catch (e) { const f = require('path').join(__dirname, require('path').basename(__filename, '.js') + '.alive'), w = () => { try { require('fs').writeFileSync(f, String(Date.now())); } catch {} }; w(); setInterval(w, 30000).unref(); return { beat: w, guard: fn => fn }; } })();   // 2026-10-11: 💓 sachi dhadkan (zinda.js) — purani 30-sec khud-likhne wali hatayi
const log = (...a) => console.log(`[${new Date().toLocaleString('en-GB')}]`, ...a);
const cfg = () => { try { return JSON.parse(fs.readFileSync(path.join(DIR, 'local-config.json'), 'utf8')) || {}; } catch { return {}; } };
const slug = (s, n = 8) => String(s || 'pc').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, n).replace(/-+$/, '') || 'pc';   // v1.2: 8 harf (counter 'pc:<id>:<printer6>' <= 20)
const h6 = s => require('crypto').createHash('sha1').update(String(s || '')).digest('hex').slice(0, 6);
const C0 = cfg();
const LEG = String(C0.pcId || os.hostname()).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 8) || 'pc';   // v1.34 tak ka number (DESKTOP-* sab ka 'desktop-')
const PC_ID = C0.pcId ? LEG : slug(String(os.hostname()).replace(/^(desktop|laptop)-/i, ''), 10);   // v1.35: naam ka asal hissa (app ki hadd: 'pc:<id>:<printer6>' <= 20 = id 10 harf); pcId likha ho to wahi purana
const IS_SRV = fs.existsSync(path.join(DIR, 'doctor.js')) && fs.existsSync(path.join(DIR, 'KHATA-DOCTOR.bat'));   // v1.35: server PC = parchi nahi
const PC_NAME = String(C0.pcName || os.hostname()).trim().slice(0, 40);
const COUNTER = 'pc:' + PC_ID;
const W = Math.max(24, Math.min(64, Number(C0.printWidth) || 32));
const DOTS = Math.max(256, Math.min(640, Number(C0.dots) || 512));
const FONT_UR = 'Jameel Noori Nastaleeq,Urdu Typesetting,Segoe UI,Tahoma,Arial';
const pad2 = n => String(n).padStart(2, '0');
const today = () => { const d = new Date(); return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`; };
const unauth = e => e?.code === 16 || /UNAUTHENTICATED|invalid authentication credentials/i.test(String(e?.message));

// ---------------- printers ----------------
const ps = cmd => execFileSync('powershell.exe', ['-NoProfile', '-Command', cmd], { encoding: 'utf8', windowsHide: true, timeout: 20000 });
let PR_LIST = [], PR_DEF = '', prAt = 0;
function scanPrinters() {
  try { PR_LIST = ps('Get-Printer | Select-Object -ExpandProperty Name').split(/\r?\n/).map(x => x.trim()).filter(Boolean).slice(0, 30); } catch { PR_LIST = []; }
  try { PR_DEF = ps("(Get-CimInstance Win32_Printer -Filter 'Default=TRUE').Name").trim(); } catch { PR_DEF = ''; }
  prAt = Date.now();
}
let ntPick = '';
const printerName = (hash) => { if (hash) { const p = PR_LIST.find(x => h6(x) === hash); if (p) return p; } if (ntPick) { const q = PR_LIST.find(x => h6(x) === ntPick); if (q) return q; } return String(cfg().ntPrinter || PR_DEF || '').trim(); };   // v1.2: app ne printer chuna ho (hash) to wahi, warna default
const isId = (c, id) => c === 'pc:' + id || String(c || '').startsWith('pc:' + id + ':');
const mine = c => isId(c, PC_ID) || (!IS_SRV && LEG !== PC_ID && isId(c, LEG) && (() => { const h = hashOf(c); return !h || PR_LIST.some(x => h6(x) === h); })());   // v1.35: purana number sirf counter par, sirf apna printer
const hashOf = c => (String(c || '').split(':')[2] || '');

// ---------------- ESC/POS parchi ----------------
const UR = require('./urdu-names.js');   // v1.20: 🔤 gate pass par Urdu
const P = require('./nt-parchi.js').make({ dir: DIR, width: W, dots: DOTS, fontUr: FONT_UR });
const { ESC, GS, Seg, line, hr, when, dstr, tstr, num, tokenJobs, sendJobs } = P;
const ascii = t => !/[^\x00-\x7f]/.test(String(t));
// qtxt (pehle) ab bill mein nahi — ctnPcs hai
const qtxt = l => l.unit === 'ctn' && Number(l.pack) > 1 ? `${num(Number(l.qty) / Number(l.pack))} ${l.cName || 'Ctn'}` : `${num(l.qty)} ${l.uName || 'Pcs'}`;

// ---- Rasid bilkul POS / sale-post wali: naam, phone, barcode, jadwal (Items PCS CTN Rate), total, cash, balance, neeche shop ki lines ----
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
const n3 = v => Number(v || 0).toLocaleString('en-PK', { maximumFractionDigits: 3 });
const r3 = v => Math.round((Number(v) || 0) * 1000) / 1000;
const pad = (t, w, right) => { t = String(t ?? ''); if (t.length > w) t = t.slice(0, w); return right ? t.padStart(w) : t.padEnd(w); };
const big = t => ESC + '!' + '\x30' + t + ESC + '!' + '\x00';
const bold = t => ESC + 'E' + '\x01' + t + ESC + 'E' + '\x00';
const barcode = code => { const c = String(code || '').trim(); if (!c) return ''; return GS + 'h' + '\x50' + GS + 'w' + '\x02' + GS + 'H' + '\x02' + GS + 'k' + '\x49' + String.fromCharCode(c.length + 2) + '{B' + c + '\n'; };
const whenStr = t => t.toLocaleString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: true });
const custName = d => d.mode === 'wholesale' ? 'whole sale' : 'COUNTER SALE';
// app ki line: qty = pieces, pack = carton mein pieces (POS PackQty) -> CTN / PCS
const ctnPcs = l => { const pack = Number(l.pack) || 0, qty = Number(l.qty) || 0; const ctn = pack > 1 ? Math.floor(qty / pack + 1e-9) : 0; return { ctn, pcs: pack > 1 ? r3(qty - ctn * pack) : qty }; };

// v1.23 (nt-print): 🧾 DABBE WALI TABLE (malik: "POS wali rasid jaisi side wali lines rasid ke andar") — har item dabbe mein,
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
function billJob(d) {
  const s = Seg(), t = when(d), tok = Number(d.token) || 0, total = Number(d.total) || 0;
  const cash = d.mode === 'wholesale' ? (Number(d.cash) || 0) : total;
  s.raw(ESC + '@' + ESC + 'a\x01');
  s.ln(big(SHOP.name)); s.ln(SHOP.phone);
  try { if (UR.dateUr && UR.isOn()) s.img(UR.dateUr(t).t, 50, true, 1); } catch {}   // v1.21 (2026-10-20): 📅 Urdu tareekh bari
  try { const D = UR.dlv && UR.dlv(); if (D) { s.ln(bold(D.en1)); if (D.ur) s.img(D.ur1, 62, true, 1); s.ln(bold(D.en2)); if (D.ur) s.img(D.ur2, 56, true, 1); } } catch {}   // v1.27 (2026-11-09): 🚚 delivery patti (printConfig.dlv / dlvChg)
  s.raw(ESC + 'a\x00'); s.ln(hr());
  { const sn = 'Sale No: ' + String(d.saleNo || '').trim(), ws = whenStr(t); if (sn.length + ws.length + 1 <= W) s.ln(line(sn, ws)); else { s.ln(bold(sn)); s.ln(line('', ws)); } }
  if (tok) s.ln(bold(line('Token: ' + tok, '')));
  s.raw(ESC + 'a\x01'); s.ln(barcode(String(d.saleNo || '').trim())); s.raw(ESC + 'a\x00');
  s.ln('Customer: ' + custName(d));
  s.ln(hr());
  let pcsSum = 0, ctnSum = 0; const items = [];
  for (const l of Array.isArray(d.lines) ? d.lines : []) {
    const { ctn, pcs } = ctnPcs(l); pcsSum = r3(pcsSum + pcs); ctnSum += ctn;
    const amt = Math.round(Number(l.qty) * Number(l.rate) * 100) / 100;
    items.push({ name: String(l.name || '').trim().slice(0, 60), pcs: n3(pcs), ctn: num(ctn), rate: num(l.rate), amt: num(amt) });
  }
  s.raw(ESC + '!\x01'); for (const x of boxTable(W, items, n3(pcsSum), num(ctnSum))) s.ln(x); s.raw(ESC + '!\x00');   // v1.26: 5 khane, Font B
  s.raw(ESC + 'a\x02'); s.ln(big('Rs.' + num(total))); s.raw(ESC + 'a\x00');
  s.ln(line('Cash Received:', 'Rs.' + num(cash)));
  s.ln(line(d.mode === 'wholesale' ? 'Balance (Udhaar):' : 'Balance:', 'Rs.' + num(Math.round((total - cash) * 100) / 100)));
  s.ln(hr());
  for (const x of SHOP.lines) s.ln(x);
  return s.end();
}
// v1.19 (2026-10-14): GATE PASS — malik: "sab kuch khatam, sirf item ki quantity" + bara, gehra font. Heading / godam / Sale No /
//   waqt / barcode / customer / total / dastakhat hata diye. Har item: naam (mota + do guna ooncha; Urdu naam bari mota tasveer),
//   neeche daayein quantity (mota + do guna bara). Godam-wise alag parchi pehle jaisi (names ab chhapte nahi).
const wrapW = (t, w) => { const o = []; let cur = ''; for (const x of String(t || '').trim().split(/\s+/).filter(Boolean)) { for (let y = x; y; y = y.slice(w)) { const c = y.slice(0, w); if (!cur) cur = c; else if ((cur + ' ' + c).length <= w) cur += ' ' + c; else { o.push(cur); cur = c; } } } if (cur) o.push(cur); return o.length ? o : ['']; };
const gateQty = l => { const { ctn, pcs } = ctnPcs(l); return ctn && pcs ? num(ctn) + ' CTN + ' + n3(pcs) + ' PCS' : ctn ? num(ctn) + ' CTN' : n3(pcs) + ' PCS'; };
function gateJobs(d, names) {
  const gp = {}; for (const l of Array.isArray(d.lines) ? d.lines : []) { const g = Number(l.godam) || 1; if (Number(d.gate) > 0 || g !== Number(d.branch || 1)) (gp[g] = gp[g] || []).push(l); }   // v1.24: 🚪 switch ON = NOOR TRADERS ki bhi
  return Object.values(gp).map(ls => {
    const s = Seg();
    s.raw(ESC + '@' + ESC + 'G\x01');   // ESC G 1 = double-strike (gehra)
    try { if (UR.dateUr && UR.isOn()) s.img(UR.dateUr(when(d)).t, 44, true, 1); } catch {}   // v1.21: 📅 upar Urdu tareekh
    ls.forEach((l, i) => {
      if (i) s.ln(ESC + '!\x00' + hr());
      const nm = String(l.name || '').trim(), q = gateQty(l);
      if (ascii(nm)) for (const t of wrapW(nm, W)) s.ln(ESC + '!\x18' + t); else s.img(nm, 44, true, 2);
      { const ur = UR.item ? UR.item(l.id ?? l.itemId, nm) : UR.get(l.id ?? l.itemId); if (ur && ur !== nm) s.img(ur, 48, true, 2); }   // v1.20: 🔤 Urdu naam · v1.25: na ho to bina AI Urdu
      s.raw(ESC + 'a\x02'); s.ln(ESC + '!' + (q.length * 2 <= W ? '\x38' : '\x18') + q + ESC + '!\x00'); s.raw(ESC + 'a\x00');
    });
    s.raw(ESC + 'G\x00');
    return s.end();
  });
}
// ---------------- godam ke naam ----------------
let GNAMES = null;
async function godamNames() {
  if (GNAMES) return GNAMES;
  GNAMES = {};
  try { const g = cfg().godamNames; if (g && typeof g === 'object') Object.assign(GNAMES, g); } catch {}
  if (!cfg().sql) return GNAMES;   // v1.34: SQL setting nahi = sql-config mat chhuo (process.exit + purani sync.js se local-config likhna)
  try {
    const sql = require('mssql');
    const pool = await new sql.ConnectionPool(require('./sql-config.js')).connect();
    (await pool.request().query('SELECT BranchID, BranchName FROM dbo.Branch')).recordset.forEach(x => { GNAMES[x.BranchID] = String(x.BranchName || '').trim(); });
    await pool.close();
  } catch {}   // doosre PC par SQL nahi — "Godam N" ya local-config godamNames
  return GNAMES;
}

// ---------------- test ----------------
if (process.argv.includes('--test')) {
  scanPrinters();
  const pr = printerName();
  const d = { saleNo: 'TEST-1', token: 7, crates: 2, mode: 'counter', branch: 1, total: 513.75, cash: 0, doneAt: Date.now(),
    lines: [{ name: 'kala chana', qty: 0.05, rate: 275, unit: 'pcs' }, { name: 'ghee 1kg', qty: 14, rate: 500, unit: 'ctn', pack: 12, cName: 'Ctn', uName: 'Pcs', godam: process.argv.includes('--gate') ? 2 : 1 }] };
  console.log('Printer:', pr || '(nahi mila)', '| PC:', PC_NAME, '| id:', COUNTER);
  if (!pr) { console.log('Windows mein default printer set karein, ya local-config.json mein "ntPrinter"'); process.exit(1); }
  sendJobs([billJob(d), ...gateJobs(d, { 2: 'Godam 2' }), ...tokenJobs(d)], pr).then(e => { console.log(e ? 'NAHI HUA: ' + e.message : 'Theek — bill + 2 token (aur --gate ho to gate pass bhi), har ek alag cut'); process.exit(e ? 1 : 0); });
  return;
}

// ---------------- Firestore ----------------
// v1.15: 🔔 AWAZ-ONLY — chaabi (firebase-key.json) ya firebase-admin na ho to sirf awaz (scan + POS screen), baqi band
const KEY = path.join(DIR, 'firebase-key.json');
// v1.17: 🔑 chaabi AnyDesk se Desktop / Downloads / Documents mein aa gayi ho to khud utha kar C:\khata-sync mein (asli ho tab hi), wahan se mita do
const KEY_PROJECT = 'note-traders-khata-7ccc1';
function keyDirs() {
  const h = os.homedir(), pub = process.env.PUBLIC || 'C:\\Users\\Public', od = process.env.OneDrive || path.join(h, 'OneDrive');
  return [path.join(h, 'Desktop'), path.join(h, 'Downloads'), path.join(h, 'Downloads', 'AnyDesk'), path.join(h, 'Documents'), path.join(h, 'Documents', 'AnyDesk'),
    path.join(od, 'Desktop'), path.join(od, 'Documents'), path.join(pub, 'Desktop'), path.join(pub, 'Downloads'), DIR];
}
function pickKey() {
  for (const d of keyDirs()) {
    let names = []; try { names = fs.readdirSync(d); } catch { continue; }
    for (const n of names) {
      if (!/\.json$/i.test(n) || (d === DIR && n.toLowerCase() === 'firebase-key.json')) continue;
      const f = path.join(d, n);
      try {
        const st = fs.statSync(f); if (!st.isFile() || st.size < 500 || st.size > 20000) continue;
        const txt = fs.readFileSync(f, 'utf8'), j = JSON.parse(txt.replace(/^\uFEFF/, ''));
        if (j.type !== 'service_account' || j.project_id !== KEY_PROJECT || !/PRIVATE KEY/.test(String(j.private_key || '')) || !j.client_email) continue;
        fs.writeFileSync(KEY, JSON.stringify(j, null, 2));
        try { fs.unlinkSync(f); } catch (e) { log('🔑 ' + f + ' mita nahi saka: ' + e.message + ' — haath se mita dein'); }
        log(`🔑 firebase-key mili (${d}) — ${DIR} mein rakh di, wahan se hata di`);
        return true;
      } catch {}
    }
  }
  return false;
}
const AWAZ_ONLY = !fs.existsSync(KEY) || !FA || !FF;
if (!AWAZ_ONLY && !getApps().length) initializeApp({ credential: cert(require(KEY)) });
const db = AWAZ_ONLY ? null : getFirestore();
UR.watch(db, BUSINESS_ID, m => log(m));   // v1.20
const base = db ? db.collection('businesses').doc(BUSINESS_ID) : null;
const saleCol = base ? base.collection('appSales') : null;
const pcDoc = base ? base.collection('printPCs').doc(PC_ID) : null;

// v1.14: 🔔 COUNTER AWAZ — aaj ki ginti aur halat (app ka Counter Nazar printPCs.snd parhta hai)
const SND = { ok: 0, add: 0, bad: 0, err: 0, warn: 0, wrong: 0, lastScan: 0, miss: [], errs: [], warns: [] };
let scanRef = null, posuiRef = null, posProcs = new Set(), sndT = null;
const fnv = (o, k) => !!(o && typeof o[k] === 'function' && o[k]());
function sndState() {
  return { ...SND, day: today(), scanOn: fnv(scanRef, 'alive'), posAlive: fnv(posuiRef, 'alive'), posWin: fnv(posuiRef, 'win'), posOn: fnv(posuiRef, 'active'),
    posUi: cfg().posUi !== false, posProc: [...posProcs].slice(0, 3).join(', '), at: Date.now() };
}
const sndBump = () => { if (sndT) return; sndT = setTimeout(() => { sndT = null; beat(); }, 5000); };   // 5 sec mein ek dafa — Firestore par bojh nahi
const keep = (arr, x, n) => { arr.unshift(x); if (arr.length > n) arr.length = n; };
let beatAt = 0, ntWatchAt = 0;   // v1.33: app ka 🖥 PC scripts dabba khula = har 20 s
async function beat() {
  if (!pcDoc) return;   // v1.15: awaz-only
  beatAt = Date.now();
  if (!prAt || Date.now() - prAt > 10 * 60000) scanPrinters();
  try { await pcDoc.set({ name: PC_NAME, host: os.hostname(), printer: printerName(), printers: PR_LIST.map(n => ({ n, h: h6(n) })), at: Date.now(), ver: VER, width: W, snd: sndState(), ...(djLast ? { docJaga: djLast } : {}), ...(ntPick ? { pick: ntPick } : {}), ...(ntTst ? { tst: ntTst } : {}) }); }
  catch (e) { log('⚠ report: ' + e.message); if (unauth(e)) { log('Firebase rabta toota (UNAUTHENTICATED) — dobara shuru'); setTimeout(() => process.exit(1), 500); } }
}

let ntTst = null, ntT0 = null;
// v1.43 (2026-12-27): malik app se is PC ka parchi printer chunta hai (blueAccess/ntPr.m[PC_ID] = printer ka hash) + test parchi (ntPr.t[PC_ID] = waqt). Windows ki setting nahi badalti.
function prListen() {
  if (!base) return;
  base.collection('blueAccess').doc('ntPr').onSnapshot(s => {
    const d = (s.exists && s.data()) || {}, h = String((d.m || {})[PC_ID] || ''), t = Number((d.t || {})[PC_ID]) || 0, first = ntT0 === null;
    if (h !== ntPick) { ntPick = h; if (!first) { scanPrinters(); log('🖨 Malik ne parchi ka printer chuna: ' + (printerName() || 'NAHI MILA')); } beat(); }
    const was = ntT0; ntT0 = t;
    if (!first && t && t !== was && !IS_SRV) later(() => prTest());
  }, e => log('🖨 printer setting listener: ' + e.message));
}
async function prTest() {
  let pr = '';
  try {
    scanPrinters(); pr = printerName(); if (!pr) throw new Error('printer nahi mila');
    const s = P.Seg(), now = new Date();
    s.raw(ESC + '@' + ESC + 'a\x01');
    s.ln(ESC + '!\x30TEST PARCHI' + ESC + '!\x00');
    s.ln('NT-PRINT v' + VER + ' - ' + PC_NAME);
    s.ln('Printer: ' + String(pr).replace(/[^\x20-\x7e]/g, '').slice(0, 30));
    s.ln(P.dstr(now) + '  ' + P.tstr(now));
    s.ln('Yeh parchi aaye = printer sahi hai');
    const err = await sendJobs([s.end()], pr); if (err) throw err;
    ntTst = { at: Date.now(), ok: 1, pr: String(pr).slice(0, 40) };
    log('🧪 Test parchi -> ' + pr);
  } catch (e) {
    ntTst = { at: Date.now(), ok: 0, pr: String(pr).slice(0, 40), err: String(e.message || e).slice(0, 120) };
    log('🧪 Test parchi NAHI chhapi: ' + e.message);
  }
  beat();
}

let djLast = null;   // v1.22: 🚑 aakhri "doctor jagao" (printPCs mein)
const busy = new Set();
let queue = Promise.resolve();
const later = fn => { queue = queue.then(fn).catch(e => { log('Masla: ' + e.message); if (unauth(e)) setTimeout(() => process.exit(1), 500); }); };

async function onDoc(doc) {
  const d = doc.data() || {}, id = doc.id;
  if (!mine(d.counter) || d.status !== 'done' || !d.saleNo || busy.has(id)) return;
  const printed = Number(d.pcPrintedAt) || 0;
  const fresh = !printed && Date.now() - (Number(d.doneAt) || Number(d.createdAt) || 0) < 30 * 60000;   // purane din ki history dobara na chhape
  const again = Number(d.printReq) > printed;
  if (!fresh && !again) return;
  busy.add(id);
  try {
    if (IS_SRV) {   // v1.35: server PC ka printer mehfooz (16 Nov Spooler) — parchi nahi, app ko wajah
      await doc.ref.update({ pcError: 'Server PC par NT-PRINT parchi nahi chhapta (printer mehfooz) - counter ka printer chunein', pcPrintedAt: Date.now(), printReq: FieldValue.delete() }).catch(() => {});
      log(`🛑 ${d.saleNo}: server PC par parchi nahi chhapi (printer mehfooz)`); return;
    }
    const pr = printerName(hashOf(d.counter));
    if (!pr) throw new Error('printer nahi mila — Windows mein default printer set karein');
    const cp = Math.min(3, Math.max(1, Number(d.copies) || 1));
    const jobs = Array.from({ length: cp }, () => billJob(d));
    if (fresh) { jobs.push(...gateJobs(d, await godamNames())); jobs.push(...tokenJobs(d)); }
    const err = await sendJobs(jobs, pr);
    if (err) throw err;
    await doc.ref.update({ pcPrintedAt: Date.now(), pcPrintedBy: PC_ID, printReq: FieldValue.delete(), pcError: FieldValue.delete() });
    log(`🖨 ${fresh ? 'Bill' : 'Dobara'} ${d.saleNo} · token ${d.token || '-'} · ${jobs.length} parchi -> ${pr}`);
  } catch (e) {
    log(`Print NAHI hua (${d.saleNo}): ${e.message}`);
    if (unauth(e)) throw e;
    await doc.ref.update({ pcError: String(e.message).slice(0, 200), pcPrintedAt: Date.now(), printReq: FieldValue.delete() }).catch(() => {});
  } finally { busy.delete(id); }
}

// v1.4: 🔔 SCAN KI AWAZ — liveCarts (app ka live bill) dekh kar lines/total badle to PowerShell beep (jaise app karti hai)
const beepSeen = new Map();
function beep(kind) {
  try {
    const f = kind === 'saved' ? '[console]::beep(900,90);[console]::beep(1300,160)' : kind === 'stop' ? '[console]::beep(400,500)' : '[console]::beep(1500,110)';
    require('child_process').spawn('powershell.exe', ['-NoProfile', '-Command', f], { windowsHide: true, stdio: 'ignore', detached: true }).unref();
  } catch {}
}
function beepFor(counter) {
  const c = cfg(); if (c.beep === false) return false;
  const list = c.beepCounters; if (list === 'all') return true;
  if (Array.isArray(list) && list.map(x => String(x).toLowerCase()).includes(String(counter).toLowerCase())) return true;
  return String(counter).startsWith(COUNTER) || (!IS_SRV && LEG !== PC_ID && String(counter).startsWith('pc:' + LEG));   // v1.35: purana number
}
// v1.42: 🧾 BILL TALLY PARCHI — server (tl-slip.js) har POS ke chhape sale bill par tlSlip/<SaleID> {h, no, d, pc, j, st 'new'}; sirf apne host wale.
const tlSeen = new Set();
function tlListen() {
  if (IS_SRV || !base || typeof P.tlJob !== 'function') return;
  const HOSTU = os.hostname().toUpperCase();
  base.collection('tlSlip').where('h', '==', HOSTU).where('st', '==', 'new').onSnapshot(s => {
    s.docChanges().forEach(c => { if (c.type === 'removed') return; const d = c.doc.data() || {}; if (d.st !== 'new' || tlSeen.has(c.doc.id)) return; tlSeen.add(c.doc.id); if (tlSeen.size > 3000) tlSeen.clear(); let age = 0; try { age = c.doc.readTime.toMillis() - c.doc.createTime.toMillis(); } catch { age = Date.now() - (Number(d.at) || Date.now()); } later(() => tlOne(c.doc.ref, d, age)); });
  }, e => { log('🧾 Tally parchi listener toota: ' + e.message + ' — 30 sec mein dobara'); if (!/PERMISSION_DENIED|permission|index/i.test(String(e.message))) setTimeout(() => process.exit(1), 30000); });
  log('🧾 Bill tally parchi sun raha hai: ' + HOSTU);
}
async function tlOne(ref, d, age) {   // v1.44: transaction nahi (2 chakkar bachte) — umar snapshot ke server waqt se, 'wk' ka nishan peeche se
  if (age > 3 * 60000) { log(`🧾 Tally parchi #${d.no || ''}: purana hukum — chhapa nahi`); await ref.update({ st: 'old', why: 'purana (' + Math.round(age / 60000) + ' min) - chhapa nahi', pk: PC_ID, pt: Date.now() }).catch(() => {}); return; }
  ref.update({ st: 'wk', pk: PC_ID }).catch(() => {});
  try {
    const pr = printerName(); if (!pr) throw new Error('printer nahi mila');
    let U = null; try { if (UR.isOn()) U = { item: (id, nm) => UR.item(id, nm), date: UR.dateUr ? UR.dateUr(new Date(Number(JSON.parse(d.j || '{}').tm) || Date.now())).t : '' }; } catch { U = null; }
    const err = await sendJobs([P.tlJob(d, U)], pr); if (err) throw err;
    await ref.update({ st: 'ok', pt: Date.now(), pr: String(pr).slice(0, 40), why: FieldValue.delete() });
    log(`🧾 Tally parchi #${d.no || ''} -> ${pr}`);
  } catch (e) {
    log(`🧾 Tally parchi #${d.no || ''} NAHI chhapi: ${e.message}`);
    await ref.update({ st: 'err', pt: Date.now(), why: String(e.message || e).slice(0, 120) }).catch(() => {});
    if (unauth(e)) throw e;
  }
}
// v1.41: 📋 WHOLESALE QR PARCHI — server (ws-qr.js) har POS ke chhape wholesale bill par wsQr/<SaleID> {h, no, d, st 'new'}; sirf apne host wale
const wqSeen = new Set();
function wsQrListen() {
  if (IS_SRV || !base || typeof P.wsQrJob !== 'function') return;
  const HOSTU = os.hostname().toUpperCase();
  base.collection('wsQr').where('h', '==', HOSTU).onSnapshot(s => {
    s.docChanges().forEach(c => { if (c.type === 'removed') return; const d = c.doc.data() || {}; if (d.st !== 'new' || wqSeen.has(c.doc.id)) return; wqSeen.add(c.doc.id); later(() => wsQrOne(c.doc.ref, d)); });
  }, e => { log('📋 Wholesale QR listener toota: ' + e.message + ' — 30 sec mein dobara'); if (!/PERMISSION_DENIED|permission/i.test(String(e.message))) setTimeout(() => process.exit(1), 30000); });
  log('📋 Wholesale QR parchi sun raha hai: ' + HOSTU);
}
async function wsQrOne(ref, d) {
  const r = await db.runTransaction(async tx => { const s = await tx.get(ref); if (!s.exists || (s.data() || {}).st !== 'new') return 0;
    const age = s.readTime && s.createTime ? s.readTime.toMillis() - s.createTime.toMillis() : Date.now() - (Number(d.at) || 0);
    if (age > 3 * 60000) { tx.update(ref, { st: 'old', why: 'purana (' + Math.round(age / 60000) + ' min) - chhapa nahi', pk: PC_ID, pt: Date.now() }); return -1; }
    tx.update(ref, { st: 'wk', pk: PC_ID }); return 1; });
  if (r === -1) log(`📋 Wholesale QR #${d.no || ''}: purana hukum — chhapa nahi`);
  if (r !== 1) return;
  try {
    const pr = printerName(); if (!pr) throw new Error('printer nahi mila');
    const err = await sendJobs([P.wsQrJob({ no: d.no, d: d.d })], pr); if (err) throw err;
    await ref.update({ st: 'ok', pt: Date.now(), pr: String(pr).slice(0, 40), why: FieldValue.delete() });
    log(`📋 Wholesale QR parchi #${d.no || ''} -> ${pr}`);
  } catch (e) {
    log(`📋 Wholesale QR #${d.no || ''} NAHI chhapi: ${e.message}`);
    await ref.update({ st: 'err', pt: Date.now(), why: String(e.message || e).slice(0, 120) }).catch(() => {});
    if (unauth(e)) throw e;
  }
}
function listenBeep() {
  base.collection('liveCarts').onSnapshot(s => {
    s.docChanges().forEach(ch => {
      if (ch.type === 'removed') { beepSeen.delete(ch.doc.id); return; }
      const d = ch.doc.data() || {}, id = ch.doc.id;
      if (!beepFor(id)) return;
      const prev = beepSeen.get(id); const cur = { n: Number(d.n) || 0, total: Number(d.total) || 0, status: d.status, at: Number(d.at) || 0, stop: d.stop ? 1 : 0 };
      beepSeen.set(id, cur);
      if (!prev) return;   // pehli dafa = sirf yaad
      if (cur.stop && !prev.stop) beep('stop');
      else if (cur.status === 'saved' && prev.status !== 'saved') beep('saved');
      else if (cur.status === 'open' && (cur.n > prev.n || cur.total !== prev.total)) beep('scan');
    });
  }, e => log('liveCarts beep: ' + e.message));
}
// v1.16: 🔕 Windows ki apni awazein (ding / error chime / notification) band — counter par sirf NT ki tik / bzzz / tu-tu-tu.
//   Har NT-PRINT start par (Windows theme badle to wapas aa jati hain). local-config "winSounds": true = Windows ki awazein wapas.
function winSounds() {
  if (process.platform !== 'win32' || cfg().scanAwaz === false) return;
  const on = cfg().winSounds === true;
  const ps = on
    ? "$ErrorActionPreference='SilentlyContinue'; Get-ChildItem 'HKCU:\\AppEvents\\Schemes\\Apps' -Recurse | Where-Object { $_.PSChildName -eq '.Current' } | ForEach-Object { $d = Join-Path (Split-Path $_.PSPath) '.Default'; $v = (Get-ItemProperty -LiteralPath $d).'(default)'; if ($v) { Set-ItemProperty -LiteralPath $_.PSPath -Name '(default)' -Value $v } }; Set-ItemProperty 'HKCU:\\AppEvents\\Schemes' -Name '(default)' -Value '.Default'; 'ok'"
    : "$ErrorActionPreference='SilentlyContinue'; Set-ItemProperty 'HKCU:\\AppEvents\\Schemes' -Name '(default)' -Value '.None'; $n = 0; Get-ChildItem 'HKCU:\\AppEvents\\Schemes\\Apps' -Recurse | Where-Object { $_.PSChildName -eq '.Current' } | ForEach-Object { if ((Get-ItemProperty -LiteralPath $_.PSPath).'(default)') { Set-ItemProperty -LiteralPath $_.PSPath -Name '(default)' -Value ''; $n++ } }; $n";
  try {
    const k = require('child_process').spawn('powershell.exe', ['-NoProfile', '-EncodedCommand', Buffer.from(ps, 'utf16le').toString('base64')], { windowsHide: true, stdio: ['ignore', 'pipe', 'ignore'] });
    let out = ''; k.stdout.on('data', d => { out += d; });
    const t = setTimeout(() => { try { k.kill(); } catch {} }, 30000);
    k.on('exit', () => { clearTimeout(t); const n = parseInt(out, 10); if (on) log('🔔 Windows ki apni awazein WAPAS (winSounds: true)'); else if (n > 0) log(`🔕 Windows ki apni awazein band (${n}) — ding / chime nahi, sirf NT ki tik / bzzz / tu-tu-tu`); });
  } catch {}
}
function listen() {
  winSounds();   // v1.16
  if (base) listenBeep();
  let scan = null;
  const posBeepOn = () => cfg().posBeep === true;   // v1.9.1: sirf jab local-config posBeep:true (POS live likhta hai ya nahi — pakka nahi)
  let posui = null;
  // v1.32: 🎯 POS screen par item judne ka WAQT (har ADD) -> posAdds/<HOST> {a: aakhri 300 waqt, now} — server bill-clip is se bill ki PEHLI item ka asal waqt nikalta hai
  //   (POS SQL mein sirf Print par likhta hai). 12 s mein ek dafa se zyada nahi, sirf jab naya ADD ho.
  const ADDS = []; let addT = null;
  // v1.40: 🔤 OCR ka har NAYA naam + waqt (POS ki Sale list par item aate hi) -> wahi posAdds doc `o` (JSON [[waqt, naam]] aakhri 260 / 40 min) — server bill-clip
  //   bill ki items ke naam se mila kar: video pehli item se, patti ka safha agle safhe ki pehli item aate hi. Sirf naam (hindse / rate nahi), tasveer nahi.
  const OL = [], olSeen = new Map(); let olPrev = new Set(), olN = 0;
  const addsPut = ms => { if (!base || addT) return; addT = setTimeout(() => { addT = null; const now = Date.now(); while (OL.length && now - OL[0][0] > 40 * 60000) OL.shift();
    while (SB.length && now - SB[0] > 40 * 60000) SB.shift();
    base.collection('posAdds').doc(os.hostname().toUpperCase()).set({ a: ADDS.slice(), o: JSON.stringify(OL), on: olN, s: SB.slice(), sv: 1, sn: sbD === sbDay(now) ? sbN : 0, sd: sbDay(now), now, host: os.hostname().toUpperCase(), ver: VER }).catch(e => log('🎯 posAdds: ' + e.message)); }, ms); };
  // v1.46: ✍️ POS ki 'Search Items' khirki khulne ka WAQT (likhai nahi) — server naam-se.js is se jaanta hai ke agli item naam likh kar lagi. sn = aaj kitni dafa.
  const SB = []; let sbD = '', sbN = 0; const sbDay = t => new Date(t + 5 * 3600000).toISOString().slice(0, 10);
  const sbNote = () => { if (!base) return; const now = Date.now(), d = sbDay(now); if (d !== sbD) { sbD = d; sbN = 0; } sbN++; SB.push(now); if (SB.length > 150) SB.splice(0, SB.length - 150); addsPut(6000); };
  const addNote = () => { if (!base) return; ADDS.push(Date.now()); if (ADDS.length > 300) ADDS.splice(0, ADDS.length - 300); addsPut(OL.length ? 6000 : 12000); };
  const olFeed = rows => { const now = Date.now(), cur = new Set(); let fresh = 0;
    for (const r of Array.isArray(rows) ? rows : []) {
      const nm = (Array.isArray(r && r[2]) ? r[2] : []).map(w => String((w && w[2]) || '')).filter(t => /[A-Za-z]/.test(t)).join(' ').replace(/\s+/g, ' ').trim().slice(0, 48), k = nm.toLowerCase().replace(/[^a-z0-9]/g, '');
      if (k.length < 4 || cur.has(k)) continue; cur.add(k);
      const last = olSeen.get(k) || 0; olSeen.set(k, now);
      if (!olPrev.has(k) && now - last > 2500) { OL.push([now, nm]); fresh++; }   // pichhli shakal mein nahi tha = abhi aaya (OCR ki pal bhar ki chook = naya nahi)
    }
    olPrev = cur; if (OL.length > 260) OL.splice(0, OL.length - 260);
    if (olSeen.size > 800) for (const [k, t] of olSeen) if (now - t > 120000) olSeen.delete(k);
    if (fresh) { olN += fresh; addsPut(6000); } };
  let lastScanOk = 0, lastScanBad = 0;   // v1.11: scan ki tik baj chuki ho (1.5 s) to POS patti badalne par dobara nahi
  let lastScanCode = '', lastScanAt = 0;   // v1.16: Search khirki kis scan ki
  let scanLive = () => {};   // v1.36: Live dekha ja raha ho to scan ka barcode posLive/<naam>__scan (neeche)
  const missAdd = (code, at) => { const c = String(code || '').slice(0, 40), m = SND.miss.find(x => x.c === c); if (m) { m.n++; m.at = at; SND.miss.splice(SND.miss.indexOf(m), 1); SND.miss.unshift(m); } else keep(SND.miss, { c, n: 1, at }, 30); };
  const vetoTik = why => { const c = scan && scan.veto ? scan.veto() : false; if (!c) return false; lastScanBad = Date.now(); SND.ok = Math.max(0, SND.ok - 1); SND.bad++; SND.lastScan = lastScanBad; missAdd(typeof c === 'string' ? c : lastScanCode, lastScanBad); sndBump(); log('🔔 tik ki jagah bzzz: ' + why); return true; };
  // v1.14: POS ka program (nt-posui batata hai) yaad — scan kisi AUR window mein jaye to tu-tu-tu
  const PF = path.join(DIR, 'pos-proc.json');
  try { (JSON.parse(fs.readFileSync(PF, 'utf8')) || []).forEach(x => posProcs.add(String(x).toLowerCase())); } catch {}
  const scanWhere = fg => {
    fg = String(fg || '').toLowerCase(); const c = cfg();
    if (!fg || c.scanWrongWarn === false || !posProcs.size) return 'pos';   // POS ka naam abhi maloom nahi = purana tareeqa
    const extra = Array.isArray(c.scanApps) ? c.scanApps.map(x => String(x).toLowerCase()) : [];
    return posProcs.has(fg) || extra.includes(fg) ? 'pos' : 'other';
  };
  let lastWarnAt = 0, testDone = false;
  const play = (k, fb) => { if (!(scan && scan.beep && scan.beep(k))) beep(fb); };
  const warn = why => {   // ⚠️ tu-tu-tu — 10 sec mein ek dafa se zyada nahi
    const now = Date.now(); if (now - lastWarnAt < 10000) return; lastWarnAt = now;
    SND.warn++; keep(SND.warns, { k: String(why).slice(0, 80), at: now }, 6); play('WARN', 'stop'); log('🔔 ⚠️ tu-tu-tu: ' + why); sndBump();
  };
  const blindCheck = () => setTimeout(() => {   // scan sahi tha — kya POS dekhne wala system jaag raha hai?
    if (!posui || cfg().posUi === false || typeof posui.alive !== 'function') return;
    if (!posui.alive()) warn('POS awaz system band hai — aankh se dekhein');
    else if (posui.win() && !posui.active()) warn('POS Sale screen ki patti nahi mili — aankh se dekhein');
  }, 1600);
  try { scan = require('./nt-scan.js').start({ dir: DIR, base, log, scanWhere,
    onScanOk: code => { lastScanOk = Date.now(); lastScanCode = String(code || ''); lastScanAt = lastScanOk; SND.ok++; SND.lastScan = lastScanOk; sndBump(); blindCheck(); try { posui && posui.check && posui.check(code); } catch {} try { scanLive(code); } catch {} },
    onScanBad: code => { lastScanBad = Date.now(); lastScanCode = String(code || ''); lastScanAt = lastScanBad; SND.bad++; SND.lastScan = lastScanBad; missAdd(code, lastScanBad); sndBump(); },
    onScanWrong: (code, fg) => { SND.wrong++; SND.lastScan = Date.now(); keep(SND.warns, { k: 'Ghalat jagah scan: ' + String(fg || '?').slice(0, 30), at: Date.now() }, 6); sndBump(); },
    onDown: () => { warn('Scan awaz system band ho gaya'); },
    onReady: () => {   // PC on hote hi (20 min ke andar, har boot par ek dafa) teeno awazein — larke pehchan lein, system chalu hai
      if (testDone || cfg().startTest === false) return; testDone = true;
      const up = os.uptime(); if (up > 20 * 60) return;
      const boot = Math.round((Date.now() / 1000 - up) / 60), f = path.join(DIR, 'sound-test.txt');
      let prev = NaN; try { prev = Number(fs.readFileSync(f, 'utf8').trim()); } catch {}
      if (Math.abs(prev - boot) <= 3) return;
      try { fs.writeFileSync(f, String(boot)); } catch {}
      setTimeout(() => play('OK', 'scan'), 1500); setTimeout(() => play('BAD', 'stop'), 2600); setTimeout(() => play('WARN', 'stop'), 4200);
      log('🔔 PC on — awazon ka test: tik, bzzz, tu-tu-tu');
    },
    cfg: () => ({ ...cfg(), ...(posBeepOn() ? { scanGood: false } : {}) }) }); } catch (e) { log('🔔 scan awaz shuru nahi hui: ' + e.message); }   // v1.8
  scanRef = scan;
  // v1.10: 🔔 POS SCREEN — item-list ki ginti barhe (scan YA code likh kar) -> "tik"; tab scan ki apni tik band (do dafa na baje)
  try { posui = require('./nt-posui.js').start({ dir: DIR, log, cfg,
    onAdd: () => { SND.add++; try { addNote(); } catch {} if (Date.now() - lastScanOk < 1500) return; play('OK', 'scan'); },
    onErr: t => { SND.err++; keep(SND.errs, { t: String(t || '').slice(0, 120), at: Date.now() }, 6); sndBump(); if (vetoTik('POS error box')) return; if (Date.now() - lastScanBad < 2000) return; play('BAD', 'stop'); },
    // v1.16: 🔎 scan ke foran baad POS ki Search khirki — MISS = barcode POS mein nahi -> bzzz; MULTI = barcode kai items par -> awaz nahi (chunna hai)
    onSrch: r => { if (Date.now() - lastScanAt > 3000 || cfg().posSearchBeep === false) return;
      if (r.kind === 'MULTI') { log(`🔎 "${lastScanCode}" ${r.same} items par — larka chune, awaz nahi`); return; }
      if (vetoTik('Search khirki — "' + lastScanCode + '" POS mein nahi')) return;
      if (Date.now() - lastScanBad < 2500) return;   // list wale PC par bzzz pehle hi baj chuki
      lastScanBad = Date.now(); SND.bad++; SND.lastScan = lastScanBad; missAdd(lastScanCode, lastScanBad); sndBump(); play('BAD', 'stop'); log(`🔔 bzzz — "${lastScanCode}" POS mein nahi (Search khirki)`); },
    // v1.18: 🔎 Search khirki khuli (Win32) — search khane ki likhai barcode jaisi aur grid mein wohi code nahi = bzzz (scan pakra ho ya nahi)
    onSbox: r => { const t = String(r.text || '').trim(), now = Date.now();
      const bc = /^[0-9A-Za-z.\-\/]{6,40}$/.test(t) && (t.match(/\d/g) || []).length >= 5;
      if (!(bc && r.same > 0)) try { sbNote(); } catch {}   // v1.46: scan wala barcode 2+ items par = likha nahi
      const sc = now - lastScanAt < 4000 ? `scan pakra "${lastScanCode}"` : 'scan NAHI pakra (scanner ki raftar?)';
      if (!bc) { log(`🔎 Search khirki: "${t.slice(0, 30)}" — naam se talaash, awaz nahi`); return; }
      if (r.same > 0) { log(`🔎 Search khirki: "${t}" ${r.same} items par — larka chune, awaz nahi`); return; }
      if (cfg().posSearchBeep === false) { log(`🔎 Search khirki: "${t}" POS mein nahi (posSearchBeep band)`); return; }
      if (vetoTik(`Search khirki — "${t}" POS mein nahi (${sc})`)) return;
      if (now - lastScanBad < 2500) { log(`🔎 Search khirki: "${t}" — bzzz pehle hi baj chuki`); return; }
      lastScanBad = now; SND.bad++; SND.lastScan = now; missAdd(t, now); sndBump(); play('BAD', 'stop');
      log(`🔔 bzzz — "${t}" POS mein nahi (Search khirki · ${sc})`); },
    onProc: n => { n = String(n || '').toLowerCase(); if (!n || posProcs.has(n)) return; posProcs.add(n); try { fs.writeFileSync(PF, JSON.stringify([...posProcs])); } catch {} log('🔔 POS ka program: ' + n + ' (is ke ilawa kahin scan = tu-tu-tu)'); },
    onDown: () => { if (cfg().posUi !== false) warn('POS awaz system band ho gaya — aankh se dekhein'); } }); } catch (e) { log('🔔 POS screen shuru nahi hua: ' + e.message); }
  posuiRef = posui;
  // v1.28: 🖥 POS screen ki tasveer — SIRF jab koi Live camera mein YEH counter dekh raha ho (server pos-sales-dekho v2.9 posLive/_want {hosts:{HOST: naam}} likhta hai).
  //   Sale list ka hissa (nt-posui shot) sirf badle to posLive/<naam>__shot {on, im, w, h, dg}. Koi na dekhe = PowerShell band, ek bhi likhai nahi.
  try { if (base && cfg().posShot !== false) {
    const HOSTU = os.hostname().toUpperCase(), col = base.collection('posLive'); let nm = '', seen = 0, lastK = '', lastAt = 0, startAt = 0, got = 0;
    const ref = () => col.doc((nm.replace(/\//g, '_').slice(0, 100) || HOSTU) + '__shot');
    const put = (d, merge) => { if (!nm) return; ref().set({ ...d, at: Date.now(), host: HOSTU, ver: VER }, merge ? { merge: true } : {}).catch(e => log('🖥 POS tasveer likhai: ' + e.message)); };
    // v1.39: 🔤 POS screen ka OCR (nt-posui v1.16 — Windows ka apna OCR, internet / AI nahi): Sale list ki qataren posLive/<naam>__ocr
    //   {on, r: JSON [[y, h, [[x, w, 'lafz'], ...]], ...], n, ms, w, h, mode, lg, hb} — sirf badle to (0.4 s mein ek), chalte waqt har 20 s hb.
    //   Live band / POS screen band / ghalti = {on: 0, why} (purani qataren kabhi 'chalu' na lagein). local-config posOcr: false = band.
    const PU = require('./nt-posui.js'), OCR_ON = cfg().posOcr !== false && typeof PU.ocrRows === 'function';
    const LOG_ON = OCR_ON && cfg().posOcrLog !== false; let live = false;   // v1.40: Live na ho tab bhi OCR (sirf naam + waqt, tasveer nahi) — local-config posOcrLog: false = band
    let oLast = '', oAt = 0, oPend = null, oT = null, oLg = '', oErr = '', oErrAt = 0;
    const oRef = () => col.doc((nm.replace(/\//g, '_').slice(0, 100) || HOSTU) + '__ocr');
    const oSet = (d, merge) => { if (!nm || !OCR_ON) return; oRef().set({ ...d, at: Date.now(), host: HOSTU, ver: VER }, merge ? { merge: true } : {}).catch(e => log('🔤 POS OCR likhai: ' + e.message)); };
    const oOff = why => { if (oT) { clearTimeout(oT); oT = null; } oPend = null; if (!oLast && why === oErr) return; oLast = ''; oErr = why; oSet({ on: 0, why }); };
    const oFlush = () => { oT = null; const p = oPend; oPend = null; if (!p || !live) return; oAt = Date.now(); oSet({ on: 1, r: p.r, n: p.n, ms: p.ms, w: p.w, h: p.h, mode: p.mode, lg: oLg, hb: oAt }); };
    const ocrMsg = m => {
      if (m.k === 'ocron') { oLg = String(m.lg || '').slice(0, 20); log('🔤 POS OCR chalu (' + (oLg || '?') + ', ' + (m.mx || '?') + ' px)'); return; }
      if (m.k === 'ocrerr') { const w = String(m.why || '').slice(0, 200); if (!(w === oErr && Date.now() - oErrAt < 60000)) { oErrAt = Date.now(); log('🔤 POS OCR: ' + w); } oOff(w); return; }
      let rows; try { rows = PU.ocrRows(JSON.parse(m.j || '[]')); } catch (e) { return; }
      const r = JSON.stringify(rows); if (r === oLast) return; oLast = r; oErr = '';
      oPend = { r, n: rows.length, ms: m.ms, w: m.w, h: m.h, mode: String(m.mode || '').slice(0, 2) };
      if (!oT) oT = setTimeout(oFlush, Math.max(0, 400 - (Date.now() - oAt)));
    };
    const sh = PU.shot({ dir: DIR, log, cfg, ocr: OCR_ON, onMsg: m => {
      if (m.k === 'ocr' && LOG_ON) { try { olFeed(PU.ocrRows(JSON.parse(m.j || '[]'))); } catch {} }   // v1.40
      if (!live) return;
      got++;
      if (m.k === 'ocr' || m.k === 'ocron' || m.k === 'ocrerr') { ocrMsg(m); return; }   // v1.39
      if (m.k === 'img') { const im = Buffer.from(m.b64, 'base64'); if (im.length > 700000) return; lastK = 'img'; lastAt = Date.now(); put({ on: 1, im, w: m.w, h: m.h, mode: m.mode, dg: String(m.dg || '').slice(0, 120), n: lastAt }); }
      else { if (m.k === 'off' || m.k === 'err') oOff('POS screen: ' + String(m.why || '').slice(0, 150)); const k = m.k + ':' + m.why; if (k === lastK && Date.now() - lastAt < 20000) return; lastK = k; lastAt = Date.now(); put({ on: 0, why: String(m.why || '').slice(0, 200), err: m.k === 'err' ? 1 : 0 }); } } });
    col.doc('_want').onSnapshot(d => { const h = ((d.exists && d.data()) || {}).hosts || {}, bare = x => String(x || '').toUpperCase().replace(/^[A-Z]+-/, ''), hk = h[HOSTU] ? HOSTU : Object.keys(h).find(k => bare(k) === bare(HOSTU)), n = String((hk && h[hk]) || '').slice(0, 40); seen = Date.now();
      if (n && !live) { live = true; nm = n; lastK = ''; startAt = Date.now(); got = 0; log('🖥 Live dekha ja raha hai (' + n + ') — POS screen ki tasveer chalu'); put({ on: 0, why: 'counter PC ne hukum sun liya — POS screen dhoond raha…' }); oLast = ''; oErr = ''; oSet({ on: 0, why: 'OCR shuru ho raha…' }); sh.set(true, true); }
      else if (!n && live) { live = false; sh.set(LOG_ON, false); oOff('Live band'); log('🖥 Live band — POS screen ki tasveer band'); } }, e => log('🖥 posLive/_want: ' + e.message));
    setInterval(() => { if (!live) return; if (Date.now() - seen > 75000) { live = false; sh.set(LOG_ON, false); oOff('Live band (server chup)'); log('🖥 server se 75 s khabar nahi — POS tasveer band'); return; }
      if (!got && startAt && Date.now() - startAt > 25000) { startAt = Date.now(); put({ on: 0, err: 1, why: 'tasveer wala program 25 s se chup — POS ki screen dhoondne mein atka (' + (sh.alive() ? 'chal raha' : 'band') + ')' }); }
      if (lastK === 'img' && Date.now() - lastAt > 14000) { lastAt = Date.now(); put({ hb: lastAt }, true); }
      if (oLast && !oT && sh.alive() && Date.now() - oAt > 20000) { oAt = Date.now(); oSet({ hb: oAt }, true); } }, 5000);
    if (LOG_ON) { sh.set(true, false); log('🔤 POS OCR (sirf naam + waqt) hamesha chalu — bill ki video pehli item se, safha item dekh kar'); }   // v1.40
  } } catch (e) { log('🖥 POS tasveer shuru nahi hui: ' + e.message); }
  // v1.36: 🧾 LIVE SCAN — Live camera mein YEH counter dekha ja raha ho (posLive/_want) to har sahi scan ka barcode posLive/<naam>__scan
  //   {a: JSON [[waqt, code]] aakhri 40 (30 min ke andar), at, host, ver} — app barcode se item ka naam nikaal kar camera ke khane par dikhati hai.
  //   POS item SQL mein sirf Print par likhta hai, is liye bante bill ke naam ka yehi raasta. Koi na dekhe = ek bhi likhai nahi. Firestore mein list ke andar list nahi (JSON text).
  try { if (base && cfg().posScanLive !== false) {
    const HOSTU = os.hostname().toUpperCase(), col = base.collection('posLive'), A = []; let nm = '', seen = 0, t = null, pAt = 0;
    const push = () => { t = null; if (!nm || Date.now() - seen > 75000) return; const now = Date.now(); while (A.length && now - A[0][0] > 30 * 60000) A.shift(); pAt = now;
      let st = {}; try { st = (scan && scan.stat && scan.stat()) || {}; } catch {}   // v1.38: 🩺 scan system ka haal (nt-scan v1.6)
      col.doc(nm.replace(/\//g, '_').slice(0, 100) + '__scan').set({ a: JSON.stringify(A.slice(-40)), at: now, host: HOSTU, ver: VER, ok: SND.ok, bad: SND.bad, w: SND.wrong, sc: scan ? 1 : 0, rd: st.rd != null ? st.rd : null, al: st.al != null ? st.al : null, rw: st.rw != null ? st.rw : null, sp: st.sp || 0, er: String(st.er || '').slice(0, 60), fg: String(st.fg || '').slice(0, 24) }).catch(e => log('🧾 scan likhai: ' + e.message)); };
    setInterval(() => { if (nm && !t && Date.now() - seen <= 75000 && Date.now() - pAt > 60000) push(); }, 15000);   // v1.37: dekhte waqt har 60 s (ginti / zinda) — app 🩺
    col.doc('_want').onSnapshot(d => { const h = ((d.exists && d.data()) || {}).hosts || {}, bare = x => String(x || '').toUpperCase().replace(/^[A-Z]+-/, ''), hk = h[HOSTU] ? HOSTU : Object.keys(h).find(k => bare(k) === bare(HOSTU)), n = String((hk && h[hk]) || '').slice(0, 40); seen = Date.now();
      if (n !== nm) { nm = n; if (nm) { log('🧾 Live dekha ja raha (' + nm + ') — scan ke barcode app ko'); push(); } } }, e => log('🧾 posLive/_want (scan): ' + e.message));
    scanLive = code => { const c = String(code || '').trim().slice(0, 40); if (!c) return; A.push([Date.now(), c]); if (A.length > 80) A.splice(0, A.length - 80); if (!nm || t) return; t = setTimeout(push, 250); };
  } } catch (e) { log('🧾 live scan shuru nahi hua: ' + e.message); }
  // v1.9: 🔔 POS BEEP — server (pos-sales-dekho v1.4) har nayi POS line par posBeep/<HOST> likhta hai
  if (posBeepOn() && base) { let first = true, lastAt = 0;
    base.collection('posBeep').doc(os.hostname().toUpperCase()).onSnapshot(d => {
      const at = Number((d.data() || {}).at) || 0;
      if (first) { first = false; lastAt = at; return; }
      if (at <= lastAt || !posBeepOn()) return; lastAt = at;
      if (Date.now() - at > 15000) return;   // purani khabar
      if (!(scan && scan.beep && scan.beep('OK'))) beep('scan');
    }, e => log('🔔 POS beep listener: ' + e.message));
    log('🔔 POS beep sun raha hai: ' + os.hostname().toUpperCase()); }
  if (!saleCol) {   // v1.15: AWAZ-ONLY — chaabi aate hi poora NT-PRINT (bat 30 sec mein dobara chalata hai) · v1.17: Desktop/Downloads se khud uthao
    let npmBusy = false;
    const tick = () => {
      if (!fs.existsSync(KEY) && !pickKey()) return;
      if (!FA || !FF) {   // chaabi hai magar firebase-admin nahi — khud install, phir dobara shuru
        if (npmBusy) return; npmBusy = true; log('🔑 chaabi hai — firebase-admin install ho raha hai (1-3 minute)…');
        execFile('npm.cmd', ['install', 'firebase-admin', '--no-audit', '--no-fund', '--loglevel=error'], { cwd: DIR, windowsHide: true, timeout: 10 * 60000 }, e => {
          if (e) { npmBusy = false; log('🔑 firebase-admin install nahi hua: ' + String(e.message).slice(0, 160) + ' — 20 sec mein phir'); return; }
          log('🔑 firebase-admin aa gaya — poora NT-PRINT shuru'); process.exit(0); });
        return;
      }
      log('🔑 firebase-key mil gayi — poora NT-PRINT shuru'); process.exit(0);
    };
    tick(); setInterval(ZINDA.guard(tick, 5 * 60000, 'print tick'), 20000);   // 2026-10-11: chowkidar
    return;
  }
  const day = today();
  saleCol.where('date', '==', day).onSnapshot(s => {   // v1.2: aaj ke sab, phir counter 'pc:<id>[:printer]' khud chhanta (range + date ko index chahiye hota)
    s.docChanges().forEach(c => { if (c.type !== 'removed') later(() => onDoc(c.doc)); });
  }, e => { log('Listener toota: ' + e.message + ' — 30 sec mein dobara'); process.exit(1); });
  try { wsQrListen(); } catch (e) { log('📋 Wholesale QR: ' + e.message); }   // v1.41
  try { tlListen(); } catch (e) { log('🧾 Tally parchi: ' + e.message); }   // v1.42
  setInterval(() => { if (today() !== day) { log('Naya din — dobara shuru'); process.exit(0); } }, 60000);
}

// v1.7: 🔄 KHUD-UPDATE — counter PCs par haath se command nahi. GitHub (pc/manifest.json) ke sha256 se milata hai.
const UPD_BASE = 'https://raw.githubusercontent.com/samiullah-878/Noor-traders-/main/pc/';
const UPD_FILES = ['zinda.js', 'urdu-names.js', 'nt-print.js', 'nt-parchi.js', 'nt-scan.js', 'nt-posui.js'];   // 2026-10-11: zinda.js pehle (nt-print us ko chahta hai)
const sha256 = b => require('crypto').createHash('sha256').update(b).digest('hex');
function getBuf(url, n = 0) {
  return new Promise((res, rej) => {
    const req = require('https').get(url, { headers: { 'Cache-Control': 'no-cache', 'User-Agent': 'nt-print' }, timeout: 20000 }, r => {
      if ([301, 302, 307, 308].includes(r.statusCode) && r.headers.location && n < 3) { r.resume(); getBuf(new URL(r.headers.location, url).href, n + 1).then(res, rej); return; }
      if (r.statusCode !== 200) { r.resume(); rej(new Error('HTTP ' + r.statusCode)); return; }
      const a = []; r.on('data', c => a.push(c)); r.on('end', () => res(Buffer.concat(a))); r.on('error', rej);
    });
    req.on('timeout', () => req.destroy(new Error('timeout'))); req.on('error', rej);
  });
}
let updBusy = false;
async function selfUpdate() {
  if (updBusy || cfg().autoUpdate === false) return;
  updBusy = true;
  try {
    const m = JSON.parse((await getBuf(UPD_BASE + 'manifest.json?t=' + Date.now())).toString('utf8'));
    // v1.12: sirf NAYA manifest (GitHub CDN kabhi purana deta hai -> pehle wapas purani file aa jati thi)
    const vn = v => { const m2 = String(v || '').match(/^(\d{4}-\d{2}-\d{2})\.(\d+)$/); return m2 ? m2[1] + '.' + m2[2].padStart(4, '0') : ''; };
    let localV = ''; try { localV = JSON.parse(fs.readFileSync(path.join(DIR, 'manifest.json'), 'utf8')).version || ''; } catch {}
    if (localV && vn(m.version) <= vn(localV)) return;
    const want = UPD_FILES.filter(f => m.files && m.files[f] && (() => { try { return sha256(fs.readFileSync(path.join(DIR, f))) !== m.files[f]; } catch { return true; } })());
    if (!want.length) return;
    const got = [];
    for (const f of want) {
      const b = await getBuf(UPD_BASE + f + '?t=' + Date.now());
      if (sha256(b) !== m.files[f]) { log(`🔄 Update: ${f} ka sha nahi mila (GitHub abhi purana de raha) — baad mein`); return; }
      got.push([f, b]);
    }
    for (const [f, b] of got) { const tmp = path.join(DIR, f + '.new'); fs.writeFileSync(tmp, b); fs.renameSync(tmp, path.join(DIR, f)); }
    try { fs.writeFileSync(path.join(DIR, 'manifest.json'), JSON.stringify(m, null, 2)); } catch {}   // v1.12
    log(`🔄 KHUD-UPDATE: ${got.map(x => x[0]).join(', ')} naye (manifest ${m.version || '?'}) — print khatam hote hi dobara shuru`);
    const bye = () => { if (busy.size) { setTimeout(bye, 2000); return; } queue.then(() => process.exit(0)); };
    bye();
  } catch (e) { log('🔄 Update check nahi hua: ' + e.message); }
  finally { updBusy = false; }
}

// v1.22 (2026-10-22): 🚑 DOCTOR JAGAO — 21-Oct shaam 6:50 KHATA-DOCTOR chup ho gaya (stock script bhi band) aur subah tak kisi ne dobara nahi chalaya (doctor hi to chalata hai).
//   SIRF doctor wale PC par (is folder mein doctor.js + KHATA-DOCTOR.bat, aur blueAccess/pcStatus.host = is PC ka naam): har 3 min pcStatus dekho —
//   doctor 15 min se chup = (1) GitHub se taza doctor.js (sha manifest se) (2) port 47830 rakhne wala atka doctor band (netstat — WMI nahi; sirf wahi PID, /T NAHI)
//   (3) KHATA-DOCTOR.bat chupke (chupa.vbs). 30 min mein ek dafa · PC on hue 8 min se kam = intezar (Startup khud chalata hai). Counter PCs par kuch nahi.
//   Nishan: doctor-jaga.txt (doctor apne log mein "🚑 …" dikhata — app ki 🖥️ PC scripts) + printPCs/<id>.docJaga. Print se alag — print nahi rukta.
/*DJ-START*/
function docJagaMake(d) {
  const STALE = 15 * 60e3, GAP = 30 * 60e3, BOOT = 8 * 60e3, SKIP = 60 * 60e3;
  let lastTry = 0, notMine = 0, running = false;
  async function check() {
    if (running) return 'busy';
    const now = d.now();
    if (notMine && now - notMine < SKIP) return 'not-mine';
    if (!d.exists('doctor.js') || !d.exists('KHATA-DOCTOR.bat')) { notMine = now; return 'no-doctor'; }
    if (d.uptime() * 1000 < BOOT) return 'boot';
    if (lastTry && now - lastTry < GAP) return 'gap';
    running = true;
    try {
      const st = await d.status();
      if (!st || !st.host) return 'no-status';
      if (String(st.host).toLowerCase() !== String(d.host()).toLowerCase()) { notMine = now; return 'not-mine'; }
      const age = now - (Number(st.at) || 0);
      if (age < STALE) return 'ok';
      lastTry = now;
      const mins = Math.round(age / 60000);
      d.log(`🚑 DOCTOR JAGAO: KHATA-DOCTOR ${mins} min se chup — dobara chala raha hoon`);
      let fresh = 'wahi'; try { fresh = (await d.freshDoctor()) || 'wahi'; } catch (e) { fresh = 'GitHub nahi (' + String(e.message || e).slice(0, 40) + ')'; }
      let killed = 0; try { killed = d.killDoctor(); } catch (e) { d.log('🚑 atka doctor band nahi hua: ' + String(e.message || e).slice(0, 80)); }
      d.note(`NT-PRINT ne jagaya (${d.host()}): doctor ${mins} min se chup tha · atka band: ${killed} · doctor.js ${fresh}`);
      let started = false; try { started = !!d.startDoctor(); } catch (e) { d.log('🚑 KHATA-DOCTOR nahi chala: ' + String(e.message || e).slice(0, 80)); }
      try { await d.mark({ at: now, mins, killed, fresh, started }); } catch {}
      return started ? 'rescued' : 'fail';
    } finally { running = false; }
  }
  return { check };
}
// GitHub ka taza doctor.js (manifest ke sha se) — wahi ho to '' · purana backup\<din>\ mein
async function djFresh({ get, sha, fs, path, dir, base, day }) {
  const m = JSON.parse((await get(base + 'manifest.json?t=' + Date.now())).toString('utf8')), want = m.files && m.files['doctor.js'];
  if (!want) return '';
  const p = path.join(dir, 'doctor.js'); let cur = ''; try { cur = sha(fs.readFileSync(p)); } catch {}
  if (cur === want) return '';
  const b = await get(base + 'doctor.js?t=' + Date.now());
  if (sha(b) !== want) return 'GitHub abhi purana (sha nahi mila)';
  try { if (fs.existsSync(p)) { const bd = path.join(dir, 'backup', day); fs.mkdirSync(bd, { recursive: true }); fs.copyFileSync(p, path.join(bd, 'doctor.js')); } } catch {}
  fs.writeFileSync(p + '.new', b); fs.renameSync(p + '.new', p);
  const v = (String(b.slice(0, 600)).match(/\bv(\d+(?:\.\d+)*)\b/) || [])[1];
  return 'nayi' + (v ? ' v' + v : '');
}
// netstat -ano: port par LISTENING wale PID (apna nahi)
function djPids(out, port, self) {
  const re = new RegExp('[:.]' + port + '\\s');
  return [...new Set(String(out || '').split(/\r?\n/).filter(l => /LISTENING/i.test(l) && re.test(l)).map(l => Number(l.trim().split(/\s+/).pop())).filter(n => n > 4 && n !== self))];
}
/*DJ-END*/
const DJ_PORT = 47830;   // KHATA-DOCTOR ka lock port (doctor.js LOCK_PORT)
const docJaga = docJagaMake({
  now: () => Date.now(), uptime: () => os.uptime(), host: () => os.hostname(), log,
  exists: f => fs.existsSync(path.join(DIR, f)),
  status: async () => { if (!base) return null; let t; try { const s = await Promise.race([base.collection('blueAccess').doc('pcStatus').get(), new Promise((_, no) => { t = setTimeout(() => no(Error('pcStatus 20 sec mein nahi aaya')), 20000); })]); return s.exists ? s.data() : null; } finally { clearTimeout(t); } },
  freshDoctor: () => djFresh({ get: getBuf, sha: sha256, fs, path, dir: DIR, base: UPD_BASE, day: today() }),
  killDoctor: () => {   // port 47830 par LISTENING = doctor (atka hua) — sirf wahi PID band (WMI / tree nahi)
    const pids = djPids(execFileSync('netstat', ['-ano', '-p', 'TCP'], { encoding: 'utf8', windowsHide: true, timeout: 15000 }), DJ_PORT, process.pid);
    let n = 0; for (const pid of pids) { try { execFileSync('taskkill', ['/F', '/PID', String(pid)], { stdio: 'ignore', windowsHide: true, timeout: 15000 }); n++; } catch {} }
    return n;
  },
  startDoctor: () => {
    const cp = require('child_process'), bat = path.join(DIR, 'KHATA-DOCTOR.bat'), vbs = path.join(DIR, 'chupa.vbs');
    if (fs.existsSync(vbs)) cp.spawn('wscript.exe', ['//B', '//Nologo', vbs, bat], { cwd: DIR, detached: true, stdio: 'ignore', windowsHide: true }).unref();
    else cp.spawn('cmd.exe', ['/c', bat], { cwd: DIR, detached: true, stdio: 'ignore', windowsHide: true }).unref();
    return true;
  },
  note: t => { try { fs.writeFileSync(path.join(DIR, 'doctor-jaga.txt'), t); } catch {} },
  mark: async info => { djLast = info; await beat(); },
});

const lock = net.createServer();
lock.once('error', () => { console.log('nt-print pehle se chal raha hai.'); process.exit(3); });
lock.listen(LOCK_PORT, '127.0.0.1', async () => {
  scanPrinters();
  log(`💻 NT-PRINT v${VER} — PC "${PC_NAME}" (${COUNTER}) · printer: ${printerName() || 'NAHI MILA'} · ${W} harf / ${DOTS} dots · ${DIR}${IS_SRV ? ' · 🛑 server PC: parchi band' : ''}`);
  try { P.warm(); } catch {}   // v1.6: print worker pehle se garam
  if (AWAZ_ONLY) log('🔔 AWAZ-ONLY: ' + (FA ? 'firebase-key.json nahi' : 'firebase-admin nahi') + ' — sirf scan / POS awaz (tik, POS error bzzz, tu-tu-tu). Print aur app status band.');
  else {
    await beat();
    if (LEG !== PC_ID && !C0.pcId) base.collection('printPCs').doc(LEG).get().then(g => { if (g.exists && String((g.data() || {}).host || '').toLowerCase() === os.hostname().toLowerCase()) return g.ref.delete().then(() => log(`🆔 purana saanjha number '${LEG}' hata diya — ab apna '${PC_ID}'`)); }).catch(() => {});   // v1.35
    try { prListen(); } catch {}
    try { base.collection('blueAccess').doc('ntWatch').onSnapshot(d => { ntWatchAt = Number(((d.exists && d.data()) || {}).at) || 0; }, () => {}); } catch {}   // v1.33
    setInterval(() => { const now = Date.now(); if (now - ntWatchAt < 3 * 60000 || now - beatAt >= 58000) beat(); }, 20000);
  }
  if (AWAZ_ONLY && FA && FF) setInterval(() => { try { if (fs.existsSync(KEY) && fs.statSync(KEY).size > 500) { log('🔑 firebase-key.json aa gayi — dobara shuru (app se jurne ke liye)'); process.exit(0); } } catch {} }, 30000);   // v1.31
  listen();
  setTimeout(selfUpdate, 60000); setInterval(selfUpdate, 3 * 60000);   // v1.7 · v1.16: har 3 min (pehle 5)
  if (!AWAZ_ONLY) { const dj = () => docJaga.check().then(r => { if (r === 'rescued' || r === 'fail') log('🚑 doctor jagao: ' + r); }).catch(e => log('🚑 doctor ki jaanch nahi hui: ' + String(e.message || e).slice(0, 80))); setTimeout(dj, 90000); setInterval(dj, 3 * 60000); }   // v1.22: 🚑
});
