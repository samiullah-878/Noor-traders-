// =========================================================
//  v1.7 (2027-01-02) — 🧾 '+p' = sab notes ki EK parchi (ek-parchi.js; yahan sirf jor) · 'tt' = SIRF TRANSFER NOTE, LABEL NAHI (malik: 'agar hum tt ke saath likhein to only transfer note bane'):
//    '20 tt' · '20 tt1' · '12 5 20 tt' · '20 sirf note'. i.nl = is item ka label nahi chhapta (durusti par bhi nahi, 'dobara' par bhi nahi). Tadad ki hadd 2000 (label ki 200 wahi). Akela 'tt' (sawal khula na ho) = 't'.
//  v1.6 (2026-12-30) — ⚡ TEZ (malik: 'WhatsApp wala tasveer wala kaam bohat late reply karta hai, phir printer foran print bhi nahi nikalta' -> plan -> 'Pehla label wala kaam taz kar lo'):
//    (1) item list + rate ISI PC ki file se (label-items.json, sync-stock v7 har 5 s dekhta hai) — pehle har 3 min baad pehli tasveer poore stock ke Firestore se aane ka intezar karti thi.
//    (2) number likhte hi rate TAZA (tasveer ke waqt wala nahi) aur hukum seedha label-print ko (127.0.0.1:47816), Urdu tasveer sawal poochte hi ban jati hai.
//    (3) barcode 2 tez chakkar mein na mile to PC ke baqi chakkar aur AI SAATH saath; PC ka jawab hamesha pehle maana jata hai. (4) rabta toot kar jure to beech ki tasveerein bhi (wa-out).
//    (5) waqt log mein + app ke 🏷 Barcode label safhe par (lblWaSt.tz).
//  v1.5 (2026-12-29) — ✏️ GHALAT HO TO USI PAIGHAM PAR REPLY MEIN SAHI NUMBER (malik: 'us ka ek dafa jaanch to karwao' -> insaan agent ki kamiyan -> plan 1-7 -> 'Ok'):
//    (1) sawal / tasveer / 'print ho rahe hain' par reply mein number = us item ki KUL tadad ('itne aur' nahi, is liye do dafa likhne se dohra print nahi): kam ho to baqi label ruk jate
//        hain (labelJobs cancelReq, label-print ka apna raasta), zyada ho to sirf farq nikalta hai. 0 / cancel / galat = ruk jao. List ke 3 min ke andar akela number bhi (ek hi item ho).
//    (2) note 20 s baad (la.due) — is beech number badla = note usi se. Kai lists + akela 't' = 10 min ki sab ka EK note (pehle naamon ki list; us par 0 = nahi). ✅ mein har item ka naam + tadad.
//    (3) ❌ maal kam: '60 t' = note 60 ka, label dobara nahi · 0 = yeh item chhoro, baqi ka note. (4) '1 ctn' = 'is mein 16 piece, 16 likhein'. (5) 'dobara' = sirf wo label jo nahi nikle.
//    (6) '12 kr do', '12+t', 'sab 10' samajh aate hain; hint 3 dafa tak. Label ka number hazri ko nahi jata (us ka apna code ho to jata hai).
//    (7) NOTE BAN CHUKA HO: larka khud nahi badal sakta — malik + Mubeen ko paigham, jo pehle 1 likhe = transfer-sync 'edit' / 'delete' (2 = rehne do). Malik / Mubeen ka apna note = seedha.
//  v1.4 (2026-12-28) — 🔢 CHHOTE CODE + TAREEKH CODE NAHI + 'saaf nahi' par code likhna (malik ki photo: garam masala 0.25 ka label, code 49, neeche tareekh 25-D -> plan -> 'Oo'):
//    (1) POS ke 1-3 hindson wale code bhi (pehle 3 se chhota code list mein hi nahi tha). (2) AI ab har label ka naam + wazan + code ALAG deta hai; '25-D' jaisi tareekh kabhi code nahi;
//    8 se chhota code tabhi maana jata hai jab label ka naam aur wazan bhi POS ki USI item se mile (48 / 49 / 50 = ek hi masala ke alag wazan). (3) 'saaf nahi' / 'system mein nahi' par larka
//    code likh de (reply mein 49, ya 10 min mein akela 49 jo us ka apna hazri code na ho) = seedha 'kitne label?'. Us paigham par koi aur jawab = hint, chup kabhi nahi.
//  v1.3 (2026-12-27) — ↻ RUKA HUA NOTE DOBARA (malik ki photo: ❌ 'godam 2 mein 21.3 hai, 30 chahiye' -> stock add kiya -> purane sawal par '2' likha -> PC chup; plan -> 'Ok'):
//    ❌ ke baad note dobara: 't' · 't2' · akela '2' (10 min, us ka apna hazri ka code na ho) · ❌ / purane 'kis godam?' sawal / label ki list / tasveer par reply. Ruki list 3 GHANTE yaad (pehle 10 min).
//    Der ho jaye ya note ban chuka ho = saaf jawab, chup KABHI nahi. Do list saath baqi hon = 'usi paigham par reply mein t' (ghalat list ka note na bane). Label dobara nahi chhapte.
//    Har list ka apna id (LS) + har bheje paigham ki yaad (MS, 24 ghante, label-wa.json) — transfer-sync ka jawab ab hamesha apni hi list par lagta hai.
//  v1.2 (2026-12-27) — 🏬 DEFAULT GODAM 2 (malik ki WhatsApp photo: 'Godam 2 par default rahe, ye option na aaye' -> plan -> 'Ok'): '50 t' = seedha Godam 2 se, 'kis godam se?' ka sawal NAHI.
//    't1' / 't3' = doosra godam · app mein larke ka chuna godam ho to wohi. Sawal sirf jab POS mein 'Godam 2' naam ki jagah hi na mile. Ghalat number (t9) = saaf paigham, note nahi.
//  v1.1 (2026-12-27) — 🧾 TRANSFER NOTE bhi: malik 'label ke saath transfer note bhi ban jaye jis ke saath hum code likhein' -> plan -> 'Ok'.
//    '12 t' = 12 label + transfer note · '12 t2' = Godam 2 se · sirf 't' = abhi abhi chhape labels ka note. Kai tasveerein = aakhir mein EK note (sab items). To = dukan (naam se).
//    Godam: likha hua number (NAAM 'Godam N' se, POS ka branch number nahi) -> malik ki setting blueAccess/lblWa.g {number: branch | 'x' = is ko note mana} -> warna Godam 2 (DEF_G).
//    Note WAHI transferJobs (transfer-sync.js: POS procedure, parchi, group tasveer, mazdoori). Godam mein maal kam / item band = note nahi, saaf wajah; label phir bhi chhapte hain.
//    'bas' / 10 min guzre (adhoori list) = note khud NAHI, larka 't' likhe. Dohra nahi: ek list = ek note. AI nahi.
//  label-wa.js  v1.0 (2026-12-26) — 🏷 BARCODE KI TASVEER -> URDU MEIN "KITNE LABEL?" -> LABEL PRINT (wa-out.js ka hissa — alag service nahi)
//  Malik (26 Dec): 'larka business number par barcode ki tasveer bheje, agent us ka Urdu naam se poochhe kitni tadad — larka tadad likhe aur utne barcode print,
//                   kuch aur likhne ki zaroorat na pare, paigham aaye print ho raha hai' + 'number to AI bhi nikal sakta hai' + 'multiple tasveero ka plan' -> 'Ok'.
//  KAUN: hazri ke larke (hzCodes, hataye hue nahi) + malik + Mubeen; app mein har ek ka ✓ (blueAccess/lblWa {on, off:[number]}), na likha ho = SAB ON.
//  PARHNA: pehle PC khud (bc-read.js, internet / AI nahi) -> na parha jaye to Gemini se tasveer par chhapa number. Dono mein code POS mein BILKUL milna zaroori.
//  POOCHHNA: har tasveer par reply mein EK EK ("1 / 3", Urdu naam + English) -> number = usi waqt labelJobs (WAHI label-print.js, extra label nahi) -> aakhir mein ek list.
//    ikathe bhi: "12 5 20" (tasveeron ki tarteeb) · 0 = chhoro · 200 tak · tasveer ke foran baad / saath likha number bhi chalta hai (sirf jab PC ne khud parha ho).
//  TAKRAO NAHI: sawal khula ho to us number ka akela hindsa = tadad (hazri ka code nahi); "23-100" jaisa (bahar jana) aur kisi AUR paigham par reply = yahan nahi.
//  Malik / Mubeen / jure number ki tasveer (parchi, bill) ka purana raasta WAHI: code POS mein mile tabhi yahan, warna inbox.
//  10 min jawab na aaye = baqi khatam (jo chhap gaya wo chhap gaya). Label printer ruke = larke ko ek paigham. Dobara print khud KABHI nahi (label-print ka qaida).
//  Haal: blueAccess/lblWaSt {at, v, rd, err, j}. Number / naam log mein nahi — sirf code. AI: haan, sirf jab PC barcode na parh sake.
// =========================================================
const fs = require('fs'), path = require('path');
const VERS = '1.7', DEF_G = 2;   // DEF_G = 'Godam N' (NAAM se), jab larka number na likhe aur malik ne us ka alag na chuna ho
const { forms } = require('./bc-read.js');
const PKG = '@undecaf/zbar-wasm@0.11.0 jpeg-js@0.4.4';
const T = {
  ask: 'کتنے لیبل؟', ask1: 'کتنے لیبل چاہئیں؟', ho: 'پرنٹ ہو رہا ہے', one: (n, k) => `${n} کے ${k} لیبل پرنٹ ہو رہے ہیں`,
  fx1: 'غلط ہو تو اسی پر ریپلائی میں صحیح گنتی لکھیں، 0 = روک دیں', fxM: 'کسی کی گنتی غلط ہو تو اس کے سوال پر ریپلائی میں صحیح گنتی لکھیں', which: 'کئی چیزیں ہیں۔ جس کی گنتی بدلنی ہے اس کے سوال پر ریپلائی میں لکھیں',
  fRok: nm => `${nm}: روکنے کا کہہ دیا ہے، باقی لیبل رک جائیں گے`, fOff: nm => `${nm}: روک دیا، کوئی لیبل نہیں نکلا`, fZero: (nm, k) => `${nm}: روک دیا۔ تقریباً ${k} نکل چکے، وہ پھاڑ دیں`, fKuch: nm => `${nm}: روک دیا۔ جو نکل چکے وہ پھاڑ دیں`,
  fBohat: (nm, k, n) => `${nm}: ${k} لیبل نکل چکے۔ ${n} رکھیں، باقی پھاڑ دیں`, fKam: (nm, k, n) => `${nm}: اب ${n}۔ باقی لیبل روک دیے۔ نکلے ہوئے گن لیں، ${n} سے کم ہوں تو اسی پر ریپلائی میں لکھیں: دوبارہ`,
  fNaya: (nm, a, n) => `${nm}: ${a} روک دیے، اب ${n} لیبل نکل رہے ہیں`, fAur: (nm, n, k) => `${nm}: کل ${n}۔ ${k} لیبل اور نکل رہے ہیں`, aur: 'اور لیبل چاہئیں تو تصویر دوبارہ بھیجیں', old: 'یہ پرانا ہے۔ تصویر دوبارہ بھیجیں',
  khud: 'ٹھیک ہوتے ہی باقی لیبل خود نکل آئیں گے', dob: 'ٹھیک کر کے اسی پر ریپلائی میں لکھیں: دوبارہ', baqi: (nm, k) => `${nm}: باقی ${k} لیبل نکل رہے ہیں`, sabN: 'سب لیبل نکل چکے۔ اور چاہئیں تو تصویر دوبارہ بھیجیں', abhi: 'لیبل ابھی نکل رہے ہیں، تھوڑا انتظار کریں',
  ctn1: k => `1 کارٹن = ${k} پیس`, ctn: (k, p, t) => `${k} کارٹن = ${k * p} پیس۔ ${k * p}${t ? ' t' : ''} لکھیں`, ctnNo: 'اس کا کارٹن نہیں ہے، گنتی لکھیں', gal: 'اب صحیح گنتی لکھیں', galS: 'جس کی گنتی غلط ہے اس کے سوال پر ریپلائی میں صحیح گنتی لکھیں',
  tNaya: 'ٹرانسفر نوٹ نئی گنتی سے بنے گا', tPhir: 'ٹرانسفر نوٹ بن رہا ہے، وہ بھی ٹھیک ہو گا', tBoss: no => `ٹرانسفر نوٹ ${no} بن چکا تھا۔ مالک کو پیغام چلا گیا، ان کے کہنے پر ٹھیک ہو گا`, tNahi: no => `مالک نے ٹرانسفر نوٹ ${no} ویسا ہی رکھا`, tKat: no => `✅ ٹرانسفر نوٹ ${no} کینسل ہو گیا`,
  tErr: no => `❌ ٹرانسفر نوٹ ${no} ٹھیک نہیں ہو سکا، مالک کو بتائیں`, tWahi: no => `ٹرانسفر نوٹ ${no} میں پہلے ہی یہی ہے`, tKar: no => `ٹرانسفر نوٹ ${no} ٹھیک ہو رہا ہے`, tSahi: 'صحیح گنتی لکھیں، 0 = نوٹ کینسل', tFx: 'غلط ہو تو اسی پر ریپلائی میں صحیح گنتی لکھیں، 0 = کینسل', tFxM: 'کسی کی گنتی غلط ہو تو اس کے سوال پر ریپلائی کریں، 0 = نوٹ کینسل',
  tChhor: nm => `${nm} چھوڑ دیا، باقی کا ٹرانسفر نوٹ بن رہا ہے`, tKamN: k => `مال آ گیا ہو تو t لکھیں` + (k > 0 ? `\nکم کا نوٹ: ${k} t` : ''), tKam0: '0 = یہ چیز چھوڑ دیں، باقی کا نوٹ', tList: '20 سیکنڈ میں بن جائے گا۔ نہیں چاہیے تو اسی پر ریپلائی میں 0', tKami: 't لکھیں، یا کم گنتی جیسے 5 t',
  bad: 'بارکوڈ صاف نظر نہیں آیا۔ قریب سے دوبارہ تصویر بھیجیں، یا لیبل پر لکھا کوڈ لکھ دیں', no: 'یہ بارکوڈ دکان کے سسٹم میں نہیں ملا', cHint: 'لیبل پر بارکوڈ کے نیچے لکھا کوڈ لکھیں، جیسے 49', prn: 'لیبل پرنٹر رکا ہوا ہے، کاغذ دیکھیں',
  off: 'لیبل پرنٹر نہیں چل رہا، مالک کو بتائیں', big: 'ایک وقت میں 200 تک۔ گنتی دوبارہ لکھیں', many: r => `${r} چیزیں باقی ہیں۔ گنتی دوبارہ لکھیں`, hint: 'صرف گنتی لکھیں، جیسے 12',
  late: 'وقت ختم ہو گیا۔ باقی لیبل کے لیے تصویر دوبارہ بھیجیں', none: 'ٹھیک ہے، کوئی لیبل پرنٹ نہیں ہوا', max: 'ایک وقت میں 20 تصویریں تک', again: 'یہ تصویر دوبارہ بھیجیں', fail: 'نہیں ہو سکا، گنتی دوبارہ لکھیں', did: (nm, k) => `${nm}: پہلے ہی ${k} ہیں۔ اور چاہئیں تو تصویر دوبارہ بھیجیں`,
  tGo: 'ٹرانسفر نوٹ 20 سیکنڈ میں بن جائے گا', tOk: 'ٹھیک ہے، ٹرانسفر نوٹ بھی بنے گا۔ اب گنتی لکھیں', tAsk: 'ٹرانسفر نوٹ کس گودام سے؟', tn: 'ٹرانسفر نوٹ', tNo: 'ٹھیک ہے، ٹرانسفر نوٹ نہیں بنا', tHint: 'ٹرانسفر نوٹ بنانا ہو تو t لکھیں',
  nai: 'لیبل کے لیے تصویر بھیجیں', sab0: 'وہ سب روک دیا تھا۔ لیبل کے لیے تصویر دوبارہ بھیجیں', chhor: 'باقی چیزیں چھوڑ دیں', galI: nm => `${nm} کی صحیح گنتی لکھیں`, abKit: nm => `اب ${nm}: کتنے لیبل؟`, apna: n => `${n} آپ کا حاضری نمبر ہے۔ لیبل کی گنتی بدلنی ہے تو سوال پر ریپلائی میں لکھیں`,
  tBas: 'ٹرانسفر نوٹ بن جائے گا۔ نہیں چاہیے تو 0 لکھیں', tNoA: 'ٹھیک ہے، ٹرانسفر نوٹ نہیں بنے گا۔ اب گنتی لکھیں', tBaki: k => `پہلے والی ${k} ${k === 1 ? 'چیز' : 'چیزیں'} اس نوٹ میں نہیں۔ سب کا ایک نوٹ چاہیے تو t لکھیں`, tKis: 'دو فہرستیں باقی ہیں۔ جس کے لیے ہے اسی پیغام پر ریپلائی میں لکھیں',
  tDone: (no, g, L, old) => `✅ *ٹرانسفر نوٹ بن گیا*\nنمبر ${no}${old ? ` (${old} کی جگہ)` : ''} · ${g} سے نور ٹریڈرز\n${L}`, tHad: 'اس کا ٹرانسفر نوٹ پہلے ہی بن چکا ہے', tFail: '❌ *ٹرانسفر نوٹ نہیں بنا*', tAgain: 'لیبل پرنٹ ہو گئے۔ ٹھیک کر کے 3 گھنٹے کے اندر دوبارہ t لکھیں',
  tOld: 'اس کا وقت گزر گیا۔ ٹرانسفر نوٹ ایپ سے بنا لیں یا مالک کو بتائیں', tTwo: 'دو فہرستیں باقی ہیں۔ جس کا نوٹ بنانا ہے اسی پیغام پر ریپلائی میں t لکھیں', tOnly: 'صرف t لکھیں، گنتی نہیں', tPl: 'ریپلائی کے بغیر نیا پیغام لکھیں: t', tIng: 'ٹرانسفر نوٹ بن رہا ہے، تھوڑا انتظار کریں',
  tShort: (g, a, b) => `${g} میں ${a} ہے، ${b} چاہیے`, tBand: 'یہ چیز بند ہے', tMana: 'آپ کو ٹرانسفر نوٹ کی اجازت نہیں، مالک کو بتائیں', tSlow: 'ٹرانسفر نوٹ ابھی نہیں بنا، پی سی کا انتظار ہے۔ مالک کو بتائیں', tNoG: 'یہ گودام نہیں ملا',
  nl1: (n, k) => `${n}: ${k}\nصرف ٹرانسفر نوٹ، لیبل نہیں`, nlH: '*صرف ٹرانسفر نوٹ، لیبل نہیں*', nlM: ' (صرف نوٹ)', nlF: (nm, n) => n ? `${nm}: اب ${n}` : `${nm}: چھوڑ دیا`, nlE: (nm, n) => `${nm}: ${n}، صرف نوٹ۔ لیبل چاہئیں تو تصویر دوبارہ بھیجیں`, nlOk: 'ٹھیک ہے، صرف ٹرانسفر نوٹ بنے گا، لیبل نہیں۔ اب گنتی لکھیں', nlD: 'یہ صرف ٹرانسفر نوٹ تھا، لیبل نہیں تھے۔ لیبل چاہئیں تو تصویر دوبارہ بھیجیں',
  nlX: 'غلط ہو تو اسی پر ریپلائی میں صحیح گنتی لکھیں، 0 = نوٹ نہیں', nlA: 'ٹھیک کر کے 3 گھنٹے کے اندر دوبارہ t لکھیں', bigT: 'ایک وقت میں 2000 تک۔ گنتی دوبارہ لکھیں'
};
const MAXT = 2000, LIVE = 10 * 60000, RUK = 3 * 3600000, DAY = 24 * 3600000, MAXP = 20, MAXN = 200, AI_DAY = 300, AI_ONE = 40;
const cln = (x, n = 80) => String(x == null ? '' : x).replace(/[\u0000-\u001f]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n);
const digits = t => String(t || '').replace(/[۰-۹]/g, c => String(c.charCodeAt(0) - 0x06F0)).replace(/[٠-٩]/g, c => String(c.charCodeAt(0) - 0x0660)).replace(/[\u200e\u200f\u202a-\u202e\u2066-\u2069]/g, '');
const eanOk = c => { if (!/^(\d{8}|\d{12}|\d{13})$/.test(c)) return true; const d = c.split('').map(Number), k = d.pop(); let s = 0; d.reverse().forEach((x, i) => { s += x * (i % 2 ? 1 : 3); }); return (10 - s % 10) % 10 === k; };
// v1.4: chhapne ki tareekh ('25-D') code nahi · label ka naam POS ke naam jaisa? (harfon ki jori) · wazan
const isTag = c => /^\d{1,2}\s*-\s*[A-Z]$/i.test(String(c || '').trim());
const sq = t => String(t || '').toLowerCase().replace(/\s*-\s*[\d.]+\s*$/, '').replace(/[^a-z0-9]+/g, '');
function nmLike(a, b) { a = sq(a); b = sq(b); if (!a || !b) return 0; if (a === b) return 1; const g = s => { const m = new Map(); for (let i = 0; i < s.length - 1; i++) { const k = s.substr(i, 2); m.set(k, (m.get(k) || 0) + 1); } return m; }, A = g(a), B = g(b); let h = 0; for (const [k, n] of A) h += Math.min(n, B.get(k) || 0); return 2 * h / Math.max(1, a.length + b.length - 2); }
const wtOf = (w, n) => { const m = /(\d*\.?\d+)/.exec(digits(String(w == null ? '' : w))) || /-\s*(\d*\.?\d+)\s*$/.exec(digits(String(n || ''))); return m ? Number(m[1]) : 0; };
// AI ka ek label {name, weight, code} POS ki item se mila? lamba code (8+) = khud kaafi; chhota = naam + wazan bhi usi ka
function aiFits(x, f) { const c = String(x.code || ''); if (c.length >= 8) return true; if (nmLike(x.name, f.name) < 0.6) return false; const w = wtOf(x.weight, x.name), q = Number(f.qty) || 1; return q === 1 ? !w || w === 1 || String(f.name).includes(String(w)) : Math.abs(w - q) < 0.0005; }
// larke ki likhai -> {n:[…]} | {code} | {stop} | null (hamari baat nahi)
function parse(tx, words = true) {   // v1.1: aakhir mein 't' / 't2' / 'ٹ' = transfer note bhi -> {…, t: 1, g: 2}
  const t = digits(tx).toLowerCase().trim(); if (!t || t.length > 120) return null;
  const d = /^(|.*[\s\d])(?:t\s*t+n?|ٹ\s*ٹ|ت\s*ت)\s*([1-9])?\s*[.!۔]?$/.exec(t);   // v1.7: 'tt' = sirf note, label nahi
  const m = d || /^(|.*[\s\d])(?:tn|t|ٹ|ت)\s*([1-9])?\s*[.!۔]?$/.exec(t); if (!m) return parse0(t, words) || loose(t);
  const T0 = { t: 1, ...(d ? { tt: 1 } : {}), ...(m[2] ? { g: Number(m[2]) } : {}) }, r = m[1].trim(); if (!r) return T0;
  const p = parse0(r, false); return p && (p.n || p.code) ? { ...p, ...T0 } : loose(t);
}
function parse0(t, words) {
  if (/^\d{5,14}$/.test(t)) return { code: t };
  const m = /^(\d{1,4})\s*(?:labels?|lable|lebal|barcodes?|pcs?|pieces?|adad|add?ad|print|لیبل|عدد|پیس)?\s*[.!۔]?$/i.exec(t); if (m) return { n: [Number(m[1])] };
  if (/^\d{1,4}(?:[\s,،+&]+\d{1,4}){1,29}$/.test(t)) return { n: t.split(/[\s,،+&]+/).map(Number) };
  if (words && /^(?:na(?:hi|h|i)|nhi|no|skip|chhoro|choro|chor\s*do|نہیں|نہی|چھوڑو|چھوڑ دو)$/.test(t)) return { n: [0] };
  if (words && /^(?:cancel|cancle|cansel|kensel|stop|ruko|ruk\s*ja(?:o|ye|iye)?|rok\s*(?:do|dein|den|lo)|roko|کینسل|روکو|روک\s*(?:دو|دیں)|رک\s*جاؤ)$/.test(t)) return { stop: 1, hard: 1 };
  if (words && /^(?:bas|bs|khatam|khtm|rehne\s*do|rehny\s*do|بس|ختم|رہنے دو)$/.test(t)) return { stop: 1 };
  return null;
}
// v1.5: aam bol chaal — EK hi number + sirf jaane pehchane lafz: '12 kr do' · '12+t' · 't 12' · 'sab 10' · '1 ctn' · 'galat 12'. Koi aur lafz = null (andaza nahi).
//   {n:[12], t?, g?, all?, ctn?, fx?} · {t} · {gal} (sirf 'galat') · {more} ('8 aur')
const LAFZ = new Set(('label labels lable lables lebal barcode barcodes print prints prnt pcs pc piece pieces adad add aded packet packets pkt pack dana dane dany danay sticker stickers stiker parchi '
  + 'kr kar kro karo krdo kardo krden kardein karna krna banana bnana nikalna zaroorat zarurat zroorat koi do de dedo dein den dy dydo chahiye chahye chahie chaiye chaye chahiyen chahiay chaheye nikal nikalo nikaal nikaldo bhej bhejo bana bna banao bnao banado bnado bhai bahi sirf only hi ha hai hain he h please plz pls ji jee g sahi sahih ka ke ki se tha thay the thi '
  + 'لیبل پرنٹ عدد پیس پیکٹ دانہ دانے سٹیکر اسٹیکر کر کرو کرو۔ دو دیں دے دیدو چاہیے چاہئے چاہیئے چاہئیں چاہییں نکال نکالو نکل بنا بناؤ بنائیں بھیج بھیجو بھائی صرف ہی ہے ہیں جی صحیح کا کے کی سے تھا تھے کرنا بنانا نکالنا ضرورت کوئی').split(' '));
// '<nahi / mat> + in mein se koi' = saaf inkaar ('nahi chahiye' · 'mat karo'); 'nahi hai' = inkaar nahi
const KRNA = /^(?:cha+[hyi]\w*|kar\w*|kr\w*|ban[ao]\w*|bna\w*|bnao|nikal\w*|nikaal|bhej\w*|z[a]?r[ou]+rat|چاہ\S*|کر\S*|بنا\S*|نکال\S*|بھیج\S*)$/;
const CTN = '(?:ctns?|cartons?|cartoons?|cottons?|cttn|kartons?|peti|petti|کارٹن|کاٹن|پیٹی)', GNW = { ek: 1, aik: 1, do: 2, teen: 3, tin: 3, char: 4, chaar: 4, panch: 5, paanch: 5, 'ایک': 1, 'دو': 2, 'تین': 3, 'چار': 4, 'پانچ': 5 }, GNR = new RegExp('(^|\\s)(' + Object.keys(GNW).join('|') + ')\\s+(?=' + CTN + '(?:\\s|$))', 'g'), CTNR = new RegExp('^' + CTN + '$');   // 'aik carton' = 1 ctn
function loose(t) {
  if (/\d\s*[-–_./]\s*\d/.test(t)) return null; let g = 0, tn = 0, ct = 0, all = 0, bad = 0, more = 0, neg = 0, ng = 0, tt = 0, sf = 0, nw = 0; const N = []; t = t.replace(GNR, (_, a, w) => a + GNW[w] + ' ');
  t = t.replace(/(?:godam|godaam|gudam|گودام)\s*(?:no\.?\s*)?([1-9])(?!\d)/, (_, d) => { g = Number(d); return ' t '; }); if (/^\s*\+\s*\d/.test(t)) more = 1;
  const W = t.replace(/[+&,،.!۔?؟:*()"'\-]+/g, ' ').replace(/(\d)([a-z\u0600-\u06ff])/g, '$1 $2').split(/\s+/).filter(Boolean); if (!W.length || W.length > 8) return null;
  for (const [k, w] of W.entries()) { let m;
    if (/^(?:sirf|only|srf|صرف)$/.test(w)) { sf = 1; if (/^(?:t|tn|ٹ|ت)$/.test(W[k + 1] || '')) tt = 1; }
    if (/^(?:nahi|nahin|nhi|nhin|nai|na|no|mat|nah|نہیں|نہی|نہ|مت)$/.test(w) && /^(?:labels?|lables?|lebal|لیبل)$/.test(W[k - 1] || '') && W.some(z => /^(?:t|tn|tt|note|notes|transfer|ٹ|ت|نوٹ|ٹرانسفر)$/.test(z))) { tt = 1; continue; }
    if (/^(?:note|notes|transfer|transfar|tarnsfer|نوٹ|ٹرانسفر)$/.test(w)) nw = 1;
    if (/^\d{1,4}$/.test(w)) N.push(Number(w)); else if (/^(?:t|tn|note|notes|transfer|transfar|tarnsfer|ٹ|ت|نوٹ|ٹرانسفر)$/.test(w)) tn = 1; else if ((m = /^(?:tt|ttn|ٹٹ|تت)(\d{0,4})$/.exec(w))) { tn = tt = 1; if (m[1].length === 1) g = Number(m[1]); else if (m[1]) N.push(Number(m[1])); }
    else if ((m = /^t([1-9])$/.exec(w))) { tn = 1; g = Number(m[1]); } else if ((m = /^t(\d{2,4})$/.exec(w))) { tn = 1; N.push(Number(m[1])); }
    else if (CTNR.test(w)) ct = 1; else if (/^(?:sab|sb|sabka|sabke|har|hr|all|tamam|sare|saare|سب|ہر|تمام|سارے)$/.test(w)) all = 1; else if (/^(?:ek|aik|ایک)$/.test(w) && all) continue;
    else if (/^(?:g[ah]*lat|ghalt|glt|galti|ghalti|غلط|غلطی)$/.test(w)) bad = 1; else if (/^(?:aur|or|mazeed|mazid|extra|اور|مزید)$/.test(w)) more = 1; else if (/^(?:bhi|bi|b|saath|sath|بھی|ساتھ)$/.test(w)) continue;
    else if (/^(?:nahi|nahin|nhi|nai|nae|no|na|mat|نہیں|نہی|نہ|مت)$/.test(w) && W.length > 1) { ng = 1; if (!k) neg = 1; } else if (/^(?:cancel|cancle|cansel|kensel|stop|roko|rok|rokdo|rehne|rehny|rehno|chhoro|choro|chor|کینسل|روکو|روک|رہنے|چھوڑ|چھوڑو)$/.test(w) && W.length > 1) ng = 2;
    else if (!LAFZ.has(w)) return null; }
  if (ng && tn && N.length < 2 && !bad) return { nt: 1, ...(N.length ? { n: N } : {}) };   // 'note nahi' · 't nahi' · 'note mat banao' · 'note cancel'
  if (ng && !N.length && !bad) return ng === 2 || W.some(w => KRNA.test(w)) ? (all ? { stop: 1, hard: 1 } : { n: [0] }) : null; if (ng === 2) return null;
  if (sf && nw) tt = 1;   // '20 sirf note'
  if (!N.length) return bad && !tn && !ct ? { gal: 1 } : tn && !neg && !ct && !all ? { t: 1, ...(tt ? { tt: 1 } : {}), ...(g ? { g } : {}) } : null; if (N.length > 1) return null; if (more && !tn && !ct) return { more: N[0] };
  return { n: N, ...(tn ? { t: 1, ...(tt ? { tt: 1 } : {}), ...(g ? { g } : {}) } : {}), ...(ct ? { ctn: 1 } : {}), ...(all ? { all: 1 } : {}), ...(bad || neg ? { fx: 1 } : {}) };
}
const qUr = (q, u) => { q = Number(q) || 1; if (q === 1) return ''; if (/^\s*(?:kg|kilo|kgs)/i.test(String(u || ''))) { const W = { 0.125: 'آدھا پاؤ', 0.25: 'ایک پاؤ', 0.5: 'آدھا کلو', 0.75: 'تین پاؤ' }; return W[q] || (q < 1 ? Math.round(q * 1000) + ' گرام' : q + ' کلو'); } return q + ' پیس'; };

module.exports = function makeLW({ biz, log, dir, UR, B, logger, staff, mk, sock, sent, within, busyKh, num: numOf, fetchFn = globalThis.fetch, reader = null, now = () => Date.now(), tick = true, tnOf = null }) {
  const BA = biz.collection('blueAccess'), JOBS = biz.collection('labelJobs'), FILE = path.join(dir, 'label-wa.json'), MODS = path.join(dir, 'bc-mods');
  // ---------- setting ----------
  let cfg = { on: true, off: new Set(), g: {} }, cfgStop = null;
  const cfgSub = () => { try { cfgStop && cfgStop(); } catch {} cfgStop = BA.doc('lblWa').onSnapshot(sn => { const d = sn.exists ? sn.data() || {} : {}; cfg = { on: d.on !== false && d.on !== 0, off: new Set((Array.isArray(d.off) ? d.off : []).map(String)), g: d.g && typeof d.g === 'object' ? d.g : {} }; }, e => { log('⚠️ lblWa: ' + e.message); setTimeout(cfgSub, 60000); }); };
  cfgSub();
  // kaun: {n naam, c code, boss} | null
  const who = ph => { const p = String(ph || ''); if (!p || !cfg.on || cfg.off.has(p)) return null; const w = mk(); if (p === w.mk) return { n: 'Malik', c: 'malik', boss: 1 }; if (p === w.mb) return { n: 'Mubeen', c: 'mubeen', boss: 1 }; const s = staff(p); return s ? { n: s.n || 'Larka', c: String(s.c) } : null; };
  // ---------- parhne wala (apna thread) ----------
  let W = null, wId = 0, wSeen = 0, npmAt = 0, npmBusy = false, rd = 'ok', rdErr = '';
  const wait = new Map();
  const haveMods = () => { try { require.resolve('@undecaf/zbar-wasm', { paths: [MODS] }); require.resolve('jpeg-js', { paths: [MODS] }); return true; } catch { return false; } };
  function install() {
    if (npmBusy || now() - npmAt < 30 * 60000) return; npmBusy = true; npmAt = now(); rd = 'install';
    try { fs.mkdirSync(MODS, { recursive: true }); const pj = path.join(MODS, 'package.json'); if (!fs.existsSync(pj)) fs.writeFileSync(pj, JSON.stringify({ name: 'bc-mods', private: true, description: 'label-wa.js ka barcode parhne wala — alag folder' }, null, 1)); } catch {}
    log('📦 barcode parhne wala install ho raha hai (pehli dafa)…'); push();
    require('child_process').exec(`npm install ${PKG} --no-audit --no-fund --loglevel=error`, { cwd: MODS, windowsHide: true, timeout: 10 * 60000, maxBuffer: 8 << 20 }, er => {
      npmBusy = false; rd = er ? 'err' : 'ok'; rdErr = er ? 'install nahi hua — 30 min baad dobara (tab tak AI parhta hai)' : ''; log(er ? '✕ npm barcode: ' + String(er.message).split(/\r?\n/)[0].slice(0, 160) : '📦 barcode parhne wala aa gaya'); push();
    });
  }
  function worker() {
    if (W) return W; const { Worker } = require('worker_threads');
    W = new Worker(path.join(__dirname, 'bc-read.js'), { workerData: { bcRead: 1, mods: MODS }, resourceLimits: { maxOldGenerationSizeMb: 512 } }); wSeen = 0; W.unref && W.unref(); const me = W;
    const dead = e => { if (W !== me && W) return; W = null; for (const [, w] of wait) w.no(Error(String((e && e.message) || e || 'band').slice(0, 120))); wait.clear(); };
    W.on('message', r => { const w = wait.get(r.id); if (!w) return; wait.delete(r.id); r.err ? w.no(Error(r.err)) : w.ok(r.r); }); W.on('error', dead); W.on('exit', c => dead('exit ' + c));
    return W;
  }
  // pr = {key, a, b}: tasveer ka number aur kaun se chakkar (0-1 tez, 2-7 ghuma kar). Ek ek chakkar alag hukum — beech mein doosri tasveer bhi dekhi jati hai
  async function scan(buf, deep, pr) {   // -> {codes:[{c,t,ok}]}; thread / library na ho = khali
    const X = await stock();
    if (reader) return reader(buf, { deep, ...(pr || {}), isKnown: c => forms(c).some(f => X.by.has(f)) });
    if (!haveMods()) { install(); return { codes: [], none: 1 }; }
    const w = worker(), id = ++wId; if (wSeen !== X.at) { w.postMessage({ known: [...X.by.keys()] }); wSeen = X.at; }
    return new Promise((ok, no) => { const tm = setTimeout(() => { wait.delete(id); no(Error('30 s')); try { const o = W; W = null; o && o.terminate(); } catch {} }, 30000); wait.set(id, { ok: v => { clearTimeout(tm); ok(v); }, no: e => { clearTimeout(tm); no(e); } }); w.postMessage({ id, buf, deep, ...(pr || {}) }); });
  }
  let idle = 0; const idleKick = () => { idle = now(); };
  const garam = () => { try { if (!reader && haveMods()) worker(); } catch {} stock().catch(() => {}); };   // tasveer utarne ke SAATH hi parhne wala aur list tayyar
  // ⚡ label-print (isi PC) ko seedhi khabar: 'L' = hukum likh diya · 'U' = Urdu tasveer bana kar rakho. Na pohanche to koi nuqsan nahi (label-print Firestore se bhi dekhta hai)
  const LP = Number(process.env.LABEL_PORT) || 47816;
  function kaho(k, o) { if (!tick) return; try { const c = require('net').connect(LP, '127.0.0.1', () => { c.end(k + ' ' + JSON.stringify(o) + '\n'); }); c.setTimeout(3000, () => c.destroy()); c.on('error', () => {}); c.on('data', () => {}); } catch {} }
  const TZ = { q: [], p: [] }, tzPut = (k, ms) => { if (ms >= 0 && ms < 30 * 60000) { TZ[k].push(Math.round(ms / 100) / 10); if (TZ[k].length > 20) TZ[k].shift(); } }; let rk = 0;
  // ---------- POS ke barcode (posStock) ----------
  let STK = null, stkP = null;
  // v1.6: ⚡ ISI PC ki file (sync-stock.js har 5 s POS dekh kar) — 3 min se purani / na ho = Firestore wala purana raasta
  const LI = path.join(dir, 'label-items.json'), LOK = path.join(dir, 'label-items.ok');
  function apni() {
    try { const [a, ok] = fs.readFileSync(LOK, 'utf8').split('|').map(Number); if (!(a > 0) || Math.abs(now() - ok) > 3 * 60000) return null; if (STK && STK.f === a) return STK;
      const x = banao(JSON.parse(fs.readFileSync(LI, 'utf8'))); if (!x.by.size) return null; x.f = a; return (STK = x); } catch { return null; }
  }
  async function stock(fresh) {
    const ap = apni(); if (ap) return ap;
    if (STK && now() - STK.at < (fresh ? 20000 : 3 * 60000)) return STK; if (stkP) return stkP;
    stkP = (async () => {
      const sn = await biz.collection('posStock').get(), n = banao(sn.docs.map(d => d.data() || {})); if (n.by.size) STK = n; return STK || { ...n, at: 0 };
    })().finally(() => { stkP = null; });
    return stkP;
  }
  function banao(docs) {
      const it = new Map(), BR = new Map();
      for (const x of docs) { if (Number(x.branch) > 0 && x.name) BR.set(Number(x.branch), cln(x.name, 40)); if (x.meta || !Array.isArray(x.items)) continue; const nm = String(x.name || ''), shop = nm ? /noor/i.test(nm) && !/godam/i.test(nm) : Number(x.branch) === 1; for (const r of x.items) { if (!r || !r.id) continue; const k = String(r.id); if (!it.has(k) || shop) it.set(k, r); } }
      const by = new Map(), put = (c, o) => { c = String(c || '').trim(); if (/[1-9A-Za-z]/.test(c) && (!by.has(c) || (o.main && !by.get(c).main))) by.set(c, o); };
      for (const r of it.values()) {   // = app ka labelRows (asal code · sub-barcode, un ka rate)
        const pr = Number(r.rate2) || Number(r.rate) || 0, base = { id: String(r.id), name: cln(r.name), u: String(r.uName || ''), pack: Number(r.pack) || 0, cn: String(r.cName || 'Ctn') }, main = String(r.code || '').trim(), q = new Map((Array.isArray(r.bq) ? r.bq : []).map(x => [String(x.b || '').trim(), Number(x.q) || 1]));
        const add = (c, qty, rate, m) => { c = String(c || '').trim(); if (!c) return; put(c, { ...base, code: c, qty, main: m, rate: rate > 0 ? rate : Math.round(qty * pr * 100) / 100 }); };
        add(main, 1, 0, true);
        for (const x of Array.isArray(r.sb) ? r.sb : []) if (String(x.b || '').trim() !== main) add(x.b, Number(x.q) || 1, Number(x.r) || 0, false);
        for (const c of [...(Array.isArray(r.bs) ? r.bs : []), ...(Array.isArray(r.bc) ? r.bc : []), ...q.keys()]) { const s = String(c || '').trim(); if (s && s !== main && !by.has(s)) add(s, q.get(s) || 1, 0, false); }
      }
      return { by, at: now(), G: godams(BR) };
  }
  // v1.1: 🏬 jagah NAAM se — {shop, L: [{b branch, n naam, k likhne wala number, u Urdu}]}
  function godams(BR) {
    const all = [...BR].map(([b, n]) => ({ b, n })), shop = (all.find(x => /noor/i.test(x.n) && !/godam/i.test(x.n)) || {}).b || 0, L = all.filter(x => x.b !== shop).map(x => { const m = /godam\D{0,3}(\d)\b/i.exec(x.n); return { ...x, k: m ? Number(m[1]) : 0 }; });
    for (const x of L) if (!x.k || L.some(y => y !== x && y.k === x.k && y.b < x.b)) { let k = 1; while (L.some(y => y.k === k)) k++; x.k = k; }
    for (const x of L) x.u = /godam\D{0,3}\d\b/i.test(x.n) ? 'گودام ' + x.k : x.n; return { shop, L: L.sort((a, b) => a.k - b.k) };
  }
  const find = (X, c) => { for (const f of forms(c)) { const o = X.by.get(f); if (o) return o; } return null; };
  // ---------- 🤖 AI — sirf jab PC na parh sake ----------
  let AI = null, aiAt = 0, good = '', aiDay = '', aiN = 0; const aiBy = new Map();
  const dayOf = () => new Date(now() + 5 * 3600000).toISOString().slice(0, 10);
  let think0 = true;   // jawab se pehle 'sochna' band (tez); model na maane (400) = pehle jaisa
  async function ask1(mdl, buf, mt, sig) {
    const ac = new AbortController(), tm = setTimeout(() => ac.abort(), 15000), kat = () => ac.abort(); if (sig) sig.addEventListener('abort', kat);
    try {
      const r = await fetchFn('https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(mdl) + ':generateContent', { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': AI.key }, signal: ac.signal,
        body: JSON.stringify({ contents: [{ role: 'user', parts: [{ inline_data: { mime_type: mt, data: buf.toString('base64') } }, { text: 'The photo shows one or more product barcodes: a shop sticker or a printed packet. For EVERY barcode return what is printed with it. "code" = the characters printed for that barcode itself: on a packet the digits under the bars; on our small white shop sticker the code stands at the BOTTOM LEFT and may be very short (for example 7, 49 or 121). At the bottom right of our sticker there is a print date such as 25-D or 3-J (day, dash, one letter): it is NOT a code, never return it. A price or a weight is not a code either. "name" = the product name in Latin letters exactly as printed on the sticker, "" if there is none. "weight" = the number after the dash at the end of the name (for example 0.25), "" if there is none. Read digit by digit. If the code is not clearly readable, leave that barcode out. Never guess and never invent. Return ONLY JSON {"labels":[{"name":"","weight":"","code":""}]} — an empty list if none is readable.' }] }], generationConfig: { temperature: 0, responseMimeType: 'application/json', ...(think0 ? { thinkingConfig: { thinkingBudget: 0 } } : {}) } }) });
      const txt = await r.text(); if (!r.ok) { const e = Error('AI ' + r.status); e.code = r.status; e.th = r.status === 400 && think0; throw e; }
      const j = JSON.parse(txt), raw = ((((j.candidates || [])[0] || {}).content || {}).parts || []).filter(p => !p.thought).map(p => p.text || '').join('').replace(/^```json|```$/g, '').trim(), o = JSON.parse(raw || '{}');
      return (Array.isArray(o.labels) ? o.labels : []).map(x => ({ name: cln(x && x.name, 80), weight: cln(x && x.weight, 12), code: digits(cln(x && x.code, 30)).replace(/[^0-9A-Za-z-]/g, '') })).filter(x => x.code && x.code.length <= 20 && !isTag(x.code) && eanOk(x.code)).slice(0, 10);
    } finally { clearTimeout(tm); if (sig) sig.removeEventListener('abort', kat); }
  }
  async function aiRead(buf, mt, ph, sig) {
    if (aiDay !== dayOf()) { aiDay = dayOf(); aiN = 0; aiBy.clear(); } if (aiN >= AI_DAY || (aiBy.get(ph) || 0) >= AI_ONE || buf.length > 6 * 1048576) return [];
    if (!AI || now() - aiAt > 5 * 60000) { try { const sn = await BA.doc('aiConfig').get(), d = sn.exists ? sn.data() || {} : {}; AI = { key: String(d.key || ''), model: String(d.model || '').replace(/^models\//, '').trim() }; aiAt = now(); } catch { AI = AI || { key: '', model: '' }; } }
    if (!AI.key) return [];
    aiN++; aiBy.set(ph, (aiBy.get(ph) || 0) + 1); let last = null;
    for (const mdl of [...new Set([good, AI.model, 'gemini-flash-latest', 'gemini-flash-lite-latest'].filter(Boolean))].slice(0, 3)) { if (sig && sig.aborted) return []; try { let c; try { c = await ask1(mdl, buf, mt, sig); } catch (e) { if (!e.th) throw e; think0 = false; c = await ask1(mdl, buf, mt, sig); } good = mdl; return c; } catch (e) { if (sig && sig.aborted) return []; last = e; if (good === mdl) good = ''; if ([400, 401, 402, 403].includes(Number(e.code))) break; } }
    log('🤖 barcode AI: ' + ((last && last.message) || last)); return [];
  }
  // ---------- larke ka silsila ----------
  const S = new Map(), Q = new Map(), WATCH = new Map(), doneMsg = new Set(), ALB = new Map(), LB = new Map(), FIN = new Map(), LS = new Map(), MS = new Map(), TA = new Map(), TW = new Map(), BQ = new Map(), OT = new Map(), FX = new Map(), PK = new Map(), LATE = new Map(), CH = new Map(), HN = new Map(), PF = new Map(), LNUM = new Map(), hist = [], PIC = [];   // v1.5: FX = bane note ki durusti (malik ke 1 / 2 ka intezar) · PK = malik ki tasveer abhi parhi ja rahi · LATE = waqt guzra sawal · CH = ek ke baad ek
  // PF = is number ka printer kab ruka · LNUM = aakhri ginti jo lagi (do dafa likhi wohi ginti chhorne ke liye)
  // BQ (v1.4) = 'saaf nahi' / 'nahi mila' paigham aur us ki tasveer ka id -> {ph, at}
  let saveT = null, EK = null, ekD = null;   // v1.7: EK = '+p' wala hissa (ek-parchi.js)
  const lite = i => ({ key: i.key, id: i.id, code: i.code, name: i.name, ur: i.ur, qty: i.qty, rate: i.rate, u: i.u || '', ord: i.ord, pid: i.pid, st: i.st === 'busy' ? 'ask' : i.st, n: i.n, qid: i.qid || '', by: i.by, ...(i.nl ? { nl: 1 } : {}), ...(i.am ? { am: i.am } : {}), ...(i.j && i.j.length ? { j: i.j.slice(-8) } : {}) });
  function save() { if (saveT) return; saveT = setTimeout(() => { saveT = null; try {
    fs.writeFileSync(FILE, JSON.stringify({ at: now(), S: [...S.values()].map(o => ({ ph: o.ph, jid: o.jid, at: o.at, askAt: o.askAt, tn: o.tn || 0, tg: o.tg || 0, nl: o.nl || 0, sid: o.sid || 0, I: o.I.map(lite), lost: o.P.filter(p => p.st === 'wait').length + (o.lost || 0) })), W: [...WATCH.values()], T: [...TW.values()], L: [...LS.values()], M: [...MS], A: [...TA], B: [...BQ].slice(-120), F: [...FX.values()], Q: [...Q].filter(([, v]) => v.i && v.i.st !== 'done').slice(-40).map(([k, v]) => [k, { ph: v.ph, i: lite(v.i), at: v.at || 0 }]), h: hist.slice(-40), D: PIC.slice(-120), E: EK ? EK.dump() : ekD })); } catch (e) { log('⚠️ label-wa yaad: ' + e.message); } }, 300); }
  (function load() { try { const d = JSON.parse(fs.readFileSync(FILE, 'utf8')); ekD = d.E || null; for (const x of d.h || []) hist.push(x); for (const x of d.D || []) { PIC.push(x); doneMsg.add(x); }
    for (const w of d.T || []) if (now() - w.at < 30 * 60000) TW.set(w.id, w);
    for (const v of d.L || []) { if (Array.isArray(v)) { const o = v[1] || {}; if (now() - o.at < RUK && o.I) { const id = 'p' + String(v[0]).slice(-6) + (o.at || 0).toString(36); LS.set(id, { ...o, id, ph: v[0], c: o.at, rk: o.k && !o.tn ? o.at : 0 }); } } else if (v && v.id && now() - Math.max(v.c || 0, v.at || 0) < DAY) LS.set(v.id, v); }   // pehli shakal = v1.2 ki yaad
    for (const [k, v] of d.M || []) if (now() - v.at < DAY) MS.set(k, v);
    for (const [k, v] of d.B || []) if (now() - v.at < RUK) { BQ.set(k, v); if (now() - v.at < LIVE) LB.set(v.ph, Math.max(LB.get(v.ph) || 0, v.at)); }
    for (const f of d.F || []) if (now() - f.at < 7 * DAY) FX.set(f.id, f);
    for (const [k, v] of d.A || []) if (now() - v.at < LIVE) TA.set(k, v);
    for (const w of d.W || []) if (now() - w.at < 15 * 60000) WATCH.set(w.id, w);
    for (const o of d.S || []) { if (now() - Number(o.askAt || o.at) > LIVE) continue; const s = { ph: o.ph, jid: o.jid, at: o.at, askAt: o.askAt, tn: Number(o.tn) || 0, tg: Number(o.tg) || 0, nl: Number(o.nl) || 0, sid: o.sid || 0, P: [], I: (o.I || []).map(i => ({ ...i })), alb: new Set(), lost: Number(o.lost) || 0 }; S.set(o.ph, s); for (const i of s.I) if (i.qid) Q.set(i.qid, { ph: o.ph, i }); } for (const [k, v] of d.Q || []) if (v && v.i && !Q.has(k) && now() - Number(v.at) < DAY) Q.set(k, { ph: v.ph, i: { ...v.i }, at: v.at }); } catch {} })();
  async function say(jid, text, q) { const s = sock(); if (!s) return ''; try { const r = await within(s.sendMessage(jid, { text: String(text) }, q ? { quoted: q } : undefined), 30000, 'label jawab'); const id = String((r && r.key && r.key.id) || ''); if (id) { sent(id); MS.set(id, { ph: '', j: jid, l: '', at: now(), g: 0 }); if (MS.size > 900) MS.delete(MS.keys().next().value); } return id; } catch (e) { log('⚠️ label jawab: ' + ((e && e.message) || e)); return ''; } }
  const nmUr = i => cln(i.ur + (i.qty !== 1 ? ' · ' + qUr(i.qty, i.u) : ''), 110);
  const open = o => o.I.filter(i => i.st === 'new' || i.st === 'ask').sort((a, b) => a.ord - b.ord);
  const missing = o => { let n = 0; for (const a of o.alb) { const x = ALB.get(a); if (x && x.n > x.got && now() - x.at < 8000) n += x.n - x.got; } return n; };
  // 📚 album ki ginti (parent paigham) — "1 / 3" sahi aaye
  function album(m, c) { const id = String((m.key && m.key.id) || ''), n = Number((c.albumMessage || {}).expectedImageCount) || 0; if (!id || !n) return; const a = ALB.get(id) || { got: 0 }; a.n = n; a.at = now(); ALB.set(id, a); if (ALB.size > 100) ALB.delete(ALB.keys().next().value); }
  const parentOf = m => { const mc = (m.message && m.message.messageContextInfo) || {}, as = mc.messageAssociation; return as && as.parentMessageKey ? { id: String(as.parentMessageKey.id || ''), i: Number(as.messageIndex) || 0 } : null; };
  const tsOf = m => { const t = m.messageTimestamp, n = Number(t && typeof t === 'object' ? (t.toNumber ? t.toNumber() : t.low) : t); return n > 0 ? n * 1000 : now(); };
  function sess(ph, jid) { let o = S.get(ph); if (!o) { o = { ph, jid, at: now(), askAt: 0, P: [], I: [], alb: new Set(), lost: 0 }; S.set(ph, o); } o.jid = jid || o.jid; return o; }
  // ek code ki list -> silsile mein items (dohra nahi)
  function addItems(o, L, ord, pid, by, album0) {
    let n = 0; L.forEach((x, k) => { const key = x.id + '|' + x.code; if (o.I.some(i => i.key === key && (i.st === 'new' || i.st === 'ask' || (album0 && i.alb === album0) || i.pid === pid))) return;
      o.I.push({ key, id: x.id, code: x.code, name: x.name, u: x.u, ur: cln((UR && UR.item && UR.item(x.id, x.name)) || x.name, 80), qty: x.qty, rate: x.rate, ord: ord + k / 10000, pid, st: 'new', n: 0, by, alb: album0 || '' }); n++; });
    return n;
  }
  const CHK = 8;   // bc-read ke kul chakkar: 0-1 tez, 2-7 ghuma kar
  async function resolve(buf, mt, ph, { deep = true, ai = true } = {}) {
    let X = await stock(); const key = ++rk, C = [], nap0 = ms => new Promise(r => setTimeout(r, ms));
    const pass = async (a, b) => { let r = { codes: [] }; try { r = await scan(buf, a > 0, { key, a, b }); } catch (e) { log('⚠️ barcode parhna: ' + e.message); r.none = 1; } for (const x of r.codes) if (!C.some(y => y.c === x.c)) C.push(x); return r; };
    const got = (codes, by) => { const L = [], no = []; for (const c of codes) { const f = find(X, c); if (f) { if (!L.some(y => y.id === f.id && y.code === f.code)) L.push(f); } else no.push(c); } return { L, no, by }; };
    await pass(0, 2);
    let g = got(C.map(x => x.c), 'pc'); if (!g.L.length && g.no.length) { X = await stock(true); g = got(C.map(x => x.c), 'pc'); }
    if (g.L.length || !deep) return g;
    // 2 tez chakkar mein nahi mila: PC ke baqi chakkar aur AI SAATH saath. PC ka jawab pakka hai — AI pehle aa jaye to bhi PC ko 1.5 s aur
    let bas = false; const ac = new AbortController();
    const pc = (async () => { for (let k = 2; k < CHK && !bas; k++) { if ((await pass(k, k + 1)).none) break; const h = got(C.map(x => x.c), 'pc'); if (h.L.length) return h; } return null; })();
    const aiJ = a => { const h = { L: [], no: [], by: 'ai', sus: [] }; for (const x of a) { const f = find(X, x.code); if (!f) h.no.push(x.code); else if (!aiFits(x, f)) h.sus.push(x.code); else if (!h.L.some(y => y.id === f.id && y.code === f.code)) h.L.push(f); } return h; };
    const aip = (ai ? aiRead(buf, mt, ph, ac.signal).catch(() => []) : Promise.resolve([])).then(aiJ), kabhi = new Promise(() => {});
    let h = await Promise.race([pc.then(x => x || kabhi), aip.then(x => x.L.length ? x : kabhi), Promise.all([pc, aip]).then(() => null)]);
    if (h && h.by === 'ai') h = (await Promise.race([pc, nap0(1500)])) || h; bas = true; if (h) { if (h.by === 'pc') ac.abort(); return h; }
    const a = await aip; if (a.sus.length) log(`🏷 AI ka code ${a.sus.join(', ').slice(0, 60)} label ke naam / wazan se nahi mila — chhora`);
    const strong = C.filter(x => /EAN13|EAN8|UPCA|ISBN13|CODE128/.test(x.t)).map(x => x.c); if (!ai) return got(C.map(x => x.c), 'pc');
    if ((a.no.length || a.sus.length) && !strong.length) return a.sus.length ? { L: [], no: [], by: 'ai' } : a;
    return { L: [], no: strong, by: 'pc' };
  }
  const dl = (m, s) => within(B.downloadMediaMessage(m, 'buffer', {}, { logger, reuploadRequest: s && s.updateMediaMessage }), 60000, 'tasveer download');
  // v1.4: 'saaf nahi' / 'nahi mila' — is paigham ya us ki tasveer par likha code = wohi item
  async function badSay(ph, jid, text, q, pid) { LB.set(ph, now()); const v = { ph, at: now() }; if (pid) BQ.set(pid, v); const id = await say(jid, text, q); if (id) BQ.set(id, v); while (BQ.size > 300) BQ.delete(BQ.keys().next().value); save(); return true; }
  // 📷 tasveer (larka: hamesha · malik / Mubeen: caption 'barcode' / 'label')
  async function take(m, c, img, ph, s, pre) {
    const id = String((m.key && m.key.id) || ''), jid = String((m.key && m.key.remoteJid) || ''); if (!id || !jid || doneMsg.has(id)) return; doneMsg.add(id); PIC.push(id); if (PIC.length > 150) PIC.splice(0, 50); if (doneMsg.size > 600) doneMsg.delete(doneMsg.values().next().value);
    if (now() - tsOf(m) > LIVE) return; idleKick(); garam();
    const o = sess(ph, jid), al = parentOf(m); if (al && al.id) { o.alb.add(al.id); const a = ALB.get(al.id) || { n: 0, got: 0 }; a.got++; a.at = now(); ALB.set(al.id, a); }
    if (o.P.filter(p => p.st === 'wait').length + open(o).length >= MAXP) { if (!o.full) { o.full = 1; await say(jid, T.max, m); } return; }
    const p = (EK && EK.pic(id), { id, m, st: 'wait', at: now(), alb: al ? 1 : 0, ord: al ? (o.alb0 = o.alb0 || {}, o.alb0[al.id] = o.alb0[al.id] || (o.seq = (o.seq || 0) + 1000)) + al.i * 10 + (o.P.length % 100) / 100 : (o.seq = (o.seq || 0) + 1000) });
    o.P.push(p); o.last = now(); save();
    const cap0 = String((img && img.caption) || ''), ekp = EK && EK.pull(cap0), cap = parse(ekp ? ekp.rest || '' : cap0, false); if (cap && cap.n && cap.n.length === 1 && !al) { p.pre = { n: cap.n[0], mid: id, nl: cap.tt ? 1 : 0 }; if (cap.t) tFlag(o, cap); }
    if (ekp && !ekp.plus) { const w = who(ph) || {}; EK.phir({ ph, jid, boss: w.boss, by: w.c, nm: w.n, mid: id, suf: 1, cap: 1 }).catch(e => log('⚠️ ek parchi: ' + e.message)); }   // v1.7: tasveer ke saath '20 t +p'
    try {
      if (Number(img.fileLength) > 12 * 1048576) throw Error('12 MB se bari');
      const buf = pre || await dl(m, s), g = await resolve(buf, String(img.mimetype || 'image/jpeg').split(';')[0], ph);
      if (p.st === 'chhora') return; p.st = g.L.length ? 'ok' : 'bad';
      if (g.L.length) { const n = addItems(o, g.L, p.ord, id, g.by, al && al.id); if (!n) p.st = 'dup'; if (p.pre && n === 1 && g.by === 'pc') { const i = o.I.find(x => x.pid === id && x.st === 'new'); if (i) i.pre = p.pre; } }
      else { log(`🏷 ${who(ph) ? who(ph).c : ''}: barcode ${g.no.length ? 'POS mein nahi (' + g.no.join(', ').slice(0, 60) + ')' : 'saaf nahi'}`); o.pre = null; await badSay(ph, jid, g.no.length ? T.no + '\n' + g.no.slice(0, 5).join('\n') + '\n\n' + T.cHint : T.bad, m, id); }
    } catch (e) { if (p.st !== 'chhora') p.st = 'bad'; log('⚠️ barcode tasveer: ' + ((e && e.message) || e)); await say(jid, T.again, m); }
    save(); await pump(o);
  }
  // malik / Mubeen / jure number: bina caption tasveer — PC ko barcode mile aur POS mein ho tabhi yahan (true), warna parchi / bill ka purana raasta
  function peek(m, c, img, ph, s) { const r = peek0(m, c, img, ph, s), x = r.then(() => {}, () => {}); PK.set(ph, x); x.then(() => { if (PK.get(ph) === x) PK.delete(ph); }); return r; }   // v1.5: is dauran aaya number ('12') hazri ko nahi jata
  async function peek0(m, c, img, ph, s) {
    try {
      if (!who(ph) || Number(img.fileLength) > 12 * 1048576 || now() - tsOf(m) > LIVE) return null; garam();
      const buf = await dl(m, s); let g = { L: [] }; try { g = await within(resolve(buf, '', ph, { deep: false, ai: false }), 6000, 'barcode'); } catch {}
      if (g.L.length) { take(m, c, img, ph, s, buf).catch(e => log('⚠️ barcode: ' + e.message)); return { ours: true, buf }; }
      return { ours: false, buf, later: () => resolve(buf, '', ph, { deep: true, ai: false }).then(h => h.L.length ? take(m, c, img, ph, s, buf) : null).catch(() => {}) };
    } catch { return null; }
  }
  async function pump(o) { if (o.busy) { o.again = 1; return; } o.busy = 1; try { do { o.again = 0; await step(o); } while (o.again); } catch (e) { log('⚠️ label silsila: ' + ((e && e.message) || e)); } finally { o.busy = 0; } }
  const later = (o, ms) => { if (o.t) return; o.t = setTimeout(() => { o.t = null; pump(o); }, ms); };
  async function step(o) {
    if (S.get(o.ph) !== o || o.I.some(i => i.st === 'ask' || i.st === 'busy')) return;
    const L = open(o), Wt = o.P.filter(p => p.st === 'wait'), mis = missing(o);
    if (!L.length) { if (Wt.length || mis) return later(o, 500); return finish(o); }
    const f = L[0]; if ((mis || Wt.some(p => p.ord < f.ord)) && now() - (o.last || 0) < 8000) return later(o, 400);
    const tot = o.I.length + Wt.length + mis, no = o.I.filter(i => i.st === 'done' || i.st === 'skip').length + 1;
    if (f.pre) { const p = f.pre; f.pre = null; if (p.n <= hadd(p)) { await apply(o, f, p.n, p.mid, 0, p.nl); o.again = 1; return; } }
    if (o.pre && o.pre.all) { const p = o.pre; if (Wt.length || mis) return later(o, 500); o.pre = null; for (let k = 0; k < L.length; k++) await apply(o, L[k], p.n[0], p.mid, k, p.nl); o.again = 1; return; }
    if (o.pre) { const p = o.pre; if (p.n.length > 1 && (Wt.length || mis)) return later(o, 500); o.pre = null; if (p.n.length === tot && L.length === tot && L.every(i => i.by === 'pc') && p.n.every(n => n <= hadd(p))) { for (let k = 0; k < L.length; k++) await apply(o, L[k], p.n[k], p.mid, k, p.nl); o.again = 1; return; } }
    kaho('U', { itemId: f.id, name: f.name }); f.st = 'ask'; o.askAt = now(); o.hint = 0; save(); const pk = f.qty === 1 ? packOf(f) : 0;
    const pic = o.P.find(p => p.id === f.pid), qid = await say(o.jid, (tot > 1 ? `*${no} / ${tot}*\n` : '') + `*${nmUr(f)}*\n${f.name}${f.qty !== 1 ? ' · ' + f.qty : ''}${pk > 1 ? '\n' + T.ctn1(pk) : ''}\n${tot > 1 ? T.ask : T.ask1}`, pic && pic.m);
    if (!qid) { f.st = 'new'; o.tries = (o.tries || 0) + 1; if (o.tries < 8) later(o, 6000); return; } o.tries = 0;   // WhatsApp ruka hua tha — dobara
    if (qid) { if (pic && !pic.tz) { pic.tz = 1; const t1 = tsOf(pic.m), ms = now() - t1; if (now() - (pic.at || 0) < 5 * 60000 && no === 1) { tzPut('q', ms); log(`⏱ tasveer -> sawal ${(ms / 1000).toFixed(1)} s (PC tak ${((pic.at - t1) / 1000).toFixed(1)}, ${f.by === 'ai' ? 'AI' : 'PC'} ne parha)`); } } f.qid = qid; Q.set(qid, { ph: o.ph, i: f, at: now() }); if (Q.size > 500) Q.delete(Q.keys().next().value); } save();
  }
  const hadd = p => p && (p.nl || p.tt) ? MAXT : MAXN;   // label 200 tak, sirf note 2000 tak
  const packOf = i => { const f = STK && STK.by.get(i.code); return Number(f && f.pack) || 0; };
  // ek label ka hukum (WAHI labelJobs). false = nahi gaya. Id = larke ke paigham se, is liye ek paigham do dafa kabhi nahi chhapta
  async function mkJob(ph, jid, i, n, mid, k) {
    const w = who(ph) || { c: '?', n: 'Larka' }, id = 'wa' + (String(mid || '').replace(/[^A-Za-z0-9]/g, '').slice(-24) || now().toString(36)) + '-' + k + '-' + i.id.replace(/[^A-Za-z0-9]/g, '').slice(0, 12);
    const X = apni() || STK, tz = X && X.by.get(i.code); if (tz && tz.id === i.id && tz.qty === i.qty && tz.rate > 0) i.rate = tz.rate;   // v1.6: rate ABHI ka, tasveer ke waqt ka nahi
    try { await JOBS.doc(id).create({ itemId: i.id, code: i.code, name: i.name, qty: i.qty, rate: i.rate, copies: n, status: 'new', by: 'wa-' + w.c, bn: cln(w.n, 40), via: 'wa', at: now() }); }
    catch (e) { if (!/already exists/i.test(String(e && e.message))) { log('⚠️ label hukum: ' + ((e && e.message) || e)); return false; } }
    kaho('L', { id, itemId: i.id, name: i.name }); if (!(i.j = i.j || []).includes(id)) i.j.push(id); WATCH.set(id, { id, ph, jid, nm: nmUr(i), n, at: now() }); hist.push([now(), w.n, i.name + (i.qty !== 1 ? ' - ' + i.qty : ''), n, i.by]); if (hist.length > 60) hist.splice(0, hist.length - 60);
    log(`🏷 ${w.c}: ${i.name} ${i.code} x ${n} label (${i.by === 'ai' ? 'AI ne parha' : 'PC ne parha'})`); push(); return true;
  }
  async function apply(o, i, n, mid, k, nl) {   // nl (v1.7) = 'tt': sirf note, label nahi
    n = Math.max(0, Math.floor(Number(n) || 0)); if (i.st === 'done' || i.st === 'busy') return;
    if (!n) { i.st = 'skip'; i.n = 0; return; }
    if (nl || o.nl) { i.nl = 1; i.st = 'done'; i.n = n; i.am = mid; i.dn = ++lsq; LNUM.set(o.ph, String(n)); return; } i.nl = 0;
    i.st = 'busy'; if (!await mkJob(o.ph, o.jid, i, n, mid, k)) { i.st = i.qid ? 'ask' : 'new'; await say(o.jid, T.fail); return; } i.st = 'done'; i.n = n; i.am = mid; i.dn = ++lsq; LNUM.set(o.ph, String(n));
  }
  // ---------- ✏️ v1.5: durusti — reply mein KUL tadad ----------
  const itm = (l, i) => l.I.find(x => x.pid === i.pid && x.key === i.key);
  const nap = ms => new Promise(r => setTimeout(r, ms));
  async function jobsOf(i) { const A = i.j || []; if (!A.length) return []; const sn = await biz.firestore.getAll(...A.map(id => JOBS.doc(id))); return A.map((id, k) => { const d = sn[k] && sn[k].exists ? sn[k].data() || {} : null, live = !!d && (d.status === 'new' || d.status === 'printing'); return d && { id, st: d.status, n: Number(d.copies) || 0, sent: Number(d.sent) || 0, pk: !!d.pickedAt, stuck: !!d.stuck, cr: !!d.cancelReq, live }; }).filter(Boolean); }
  const nikle = J => J.reduce((t, x) => t + (x.st === 'done' ? x.n : x.live && !x.cr ? x.n : Math.min(x.sent, x.n)), 0);   // chhape + line mein (ruke hue = jitne chhape, andaza label-print ka)
  // line wala hukum foran khatam (printer ne chhua nahi) · chhap raha = cancelReq (label-print agla hissa nahi bhejta)
  const roko = J => Promise.all(J.filter(x => x.live && !x.cr).map(x => { const ref = JOBS.doc(x.id); return biz.firestore.runTransaction(async t => { const d = (await t.get(ref)).data(); if (!d || !['new', 'printing'].includes(d.status)) return; t.update(ref, { cancelReq: true, cancelBy: 'wa', cancelAt: now(), ...(d.status === 'new' ? { status: 'cancelled', sent: 0, doneAt: now() } : {}) }); }).catch(e => log('⚠️ label rokna: ' + ((e && e.message) || e))); }));
  // ek item -> larke ko batane wali line ('' = label waise hi, sirf note ki ginti). t = '5 t' likha tha
  async function fixOne(ph, jid, i, n, mid, k, t) {
    const old = i.n, nm = nmUr(i); if (i.nl) { i.n = n; i.st = n ? 'done' : 'skip'; save(); return n === old ? T.nlE(nm, n) : T.nlF(nm, n); }   // v1.7: sirf note wali cheez ka label kabhi nahi
    let J = await jobsOf(i); const kul = () => J.length ? nikle(J) : old;   // purani yaad (job ka pata nahi) = jitne likhe the
    if (n < old || !n) {
      if (t && n && !J.some(x => x.live)) { i.n = n; i.st = 'done'; return ''; }   // label nikal chuke, '5 t' = note 5 ka
      i.n = n; i.st = n ? 'done' : 'skip'; save(); if (!J.length) return old && n ? T.fBohat(nm, old, n) : T.fOff(nm);
      if (J.some(x => x.live)) { await roko(J); for (let q = 0; q < 10; q++) { J = await jobsOf(i); if (!J.some(x => x.live)) break; await nap(800); } }
      const out = nikle(J), chhua = J.some(x => x.pk && x.st === 'cancelled'); if (J.some(x => x.live)) return T.fRok(nm);
      if (!n) return out ? T.fZero(nm, out) : chhua ? T.fKuch(nm) : T.fOff(nm); if (out >= n) return T.fBohat(nm, out, n); if (chhua || J.some(x => x.st === 'failed')) return T.fKam(nm, out, n);
      return await mkJob(ph, jid, i, n - out, mid, k) ? T.fNaya(nm, old, n) : T.fail;
    }
    const out = kul(); if (n === old && !(out < n && J.some(x => x.st === 'failed' || x.st === 'skipped') && !J.some(x => x.live))) return t ? '' : T.did(nm, n);
    i.n = n; i.st = 'done'; save(); if (out >= n) return out === n ? T.did(nm, n) : T.fBohat(nm, out, n);
    return await mkJob(ph, jid, i, n - out, mid, k) ? (out ? T.fAur(nm, n, n - out) : T.one(nm, n)) : T.fail;
  }
  // la = khatam list (null = abhi sawal chal rahe hain, o = silsila). only = sirf note (✅ par reply)
  async function fix(la, ph, jid, L, N, mid, { only = 0, t = 0, g = 0, o = null, nt = 0 } = {}) {
    const sN = only === 1 || L.every(i => i.nl); if (N.some(n => n > (sN ? MAXT : MAXN))) return void await bata(jid, sN ? T.bigT : T.big, la, only === 3 ? 3 : only ? 2 : 0, L.length === 1 ? L[0] : null, ph);
    if (!la) { const l = mine(ph).find(x => L.every(i => itm(x, i))); if (l) { L = L.map(i => itm(l, i)); la = l; o = null; } }   // is beech silsila khatam ho kar list ban gayi
    const taza = !la || now() - Math.max(la.c, la.fxd || 0) < LIVE, lab = !only && taza, R = []; let foran = 0;
    if (!lab && !(la && (la.due || la.tn || la.rk || (t && fresh(la, 1))))) return void await bata(jid, T.old, null, 0, null, ph);
    if (la && !t && !nt && !only && !la.due && !la.tn && !la.rk && L.every(i => i.nl)) t = 1;   // sirf note wali list: nayi ginti = naya note
    if (la && la.due) la.due = now() + 60000; if (lab && N.length > 1 && N.every(n => !n)) for (const i of L) await roko(await jobsOf(i));
    if (lab) for (let k = 0; k < L.length; k++) R.push(await fixOne(ph, jid, L[k], N[k], mid, k, t)); else for (let k = 0; k < L.length; k++) { const i = L[k]; if (only === 3 && taza && N[k] > 0 && N[k] < i.n) R.push(await fixOne(ph, jid, i, N[k], mid, k, 1)); else { i.n = N[k]; i.st = N[k] ? 'done' : 'skip'; } }   // only 1 = ❌ note (label ko haath nahi) · 3 = ✅ note (chhap rahe hon to ruk bhi jayen)
    if (la) { la.fxd = now(); const act = la.I.some(i => i.n > 0);
      if (la.due && nt) { la.due = 0; la.nn = 1; R.push(T.tNo); } else if (la.due) { la.due = act ? now() + 10000 : 0; if (g) la.g = g; R.push(act ? T.tNaya : T.tNo); }
      else if (la.tn === 1) { la.nx = 1; R.push(T.tPhir); } else if (la.tn === 2) R.push(await fxAsk(la, { g })); else if (la.rk) { if (act) foran = 1; else { la.rk = la.at = 0; la.dg = 0; R.push(T.tNo); } } else if (t && act) R.push(planTx(la, g)); }
    else if (o && t) tFlag(o, { g });
    save(); dueSoon(); const tx = R.filter(Boolean).join('\n\n'); if (tx) { const a = [la, la && la.tn === 2 ? 3 : 0, L.length === 1 ? L[0] : null, ph]; reg(await say(jid, tx), ...a); reg(mid, ...a); } if (foran) { la.ta = now(); await tnGo(la, g || 0); }
  }
  // 'dobara' — sirf wo label jo nahi nikle (larke ke kehne par; khud kabhi nahi)
  async function redo(la, ph, jid, L, mid) {
    if (la && !fresh(la, 1)) return void await say(jid, T.old); if (L.length && L.every(i => i.nl)) return void await bata(jid, T.nlD, la, 0, null, ph); const R = []; let live = 0, stuck = 0;
    for (const [k, i] of L.entries()) { if (!(i.n > 0)) continue; const J = await jobsOf(i), need = i.n - nikle(J); if (J.some(x => x.live)) { live = 1; if (J.some(x => x.live && x.stuck)) stuck = 1; } else if (need > 0 && J.length) R.push(await mkJob(ph, jid, i, need, mid, k) ? T.baqi(nmUr(i), need) : T.fail); }
    save(); reg(await say(jid, R.length ? R.join('\n') : stuck ? T.prn + '\n' + T.khud : live ? T.abhi : T.sabN), la, 0, null, ph);
  }
  const hoL = D => { const k = D.every(i => i.nl); return `${k ? T.nlH : `*${T.ho}*`}\n` + D.map(i => `${nmUr(i)}: ${i.n}${i.nl && !k ? T.nlM : ''}`).join('\n'); };
  async function finish(o, half) {   // half = 'bas' (adhoori list): note khud nahi banta
    const D = o.I.filter(i => i.st === 'done').sort((a, b) => a.ord - b.ord), all = o.I.length; S.delete(o.ph); if (all) FIN.set(o.ph, now()); const la = D.length ? newL(o.ph, o.jid, D) : null; save(); clearTimeout(o.t);
    const tl0 = !o.tn || !la ? '' : half ? T.tHint : planTx(la, o.tg), hd = half && D.length ? `*${T.chhor}*\n` : '', tl = tl0 ? '\n\n' + tl0 : '';
    if (D.length === 1) reg(await say(o.jid, `${hd}${D[0].nl ? T.nl1(nmUr(D[0]), D[0].n) : T.one(nmUr(D[0]), D[0].n)}${tl}\n\n${D[0].nl ? T.nlX : T.fx1}`), la, 0); else if (D.length) reg(await say(o.jid, `${hd ? hd + '\n' : ''}${hoL(D)}${tl}\n\n${T.fxM}`), la, 0); else if (all) await say(o.jid, T.none);
  }
  // ---------- 🧾 transfer note (v1.1) ----------
  // v1.3: har khatam list = LS {id, ph, jid, c bani, at, I, tn 0 | 1 ban raha | 2 ban gaya, rk ruka hua (kab), dg akela '2' chalega, g likha godam, w job} · MS = bheje paigham ka id -> {ph, l list, g 1 = hindsa godam ka number}
  let lsq = 0; function newL(ph, jid, I) { const la = { id: now().toString(36) + 'n' + (++lsq), ph, jid, c: now(), at: now(), I: I.map(i => Object.assign(lite(i), i.j ? { j: i.j } : {})), tn: 0, rk: 0 }; LS.set(la.id, la); if (LS.size > 150) { for (const [k, l] of LS) if (l !== la && !(l.tn || l.due || l.mg || (l.rk && now() - l.rk < DAY)) && !fresh(l, 1)) { LS.delete(k); break; } if (LS.size > 900) LS.delete(LS.keys().next().value); } return la; }   // v1.7: note wali list din bhar yaad ('+p' ke liye), sirf label wali 3 ghante baad hat sakti hai
  // v1.5: la.due = note kab banega (20 s) · la.mg = kisi badi list mein mil gayi · la.nt = bana hua note {id, no, f, t, gu, gn} · la.sn = note ki ginti (item ki tarteeb) · la.fk = kam maal wala item
  const rootL = id => { let l = LS.get(id); for (let k = 0; l && l.mg && k < 5; k++) l = LS.get(l.mg) || null; return l || null; };
  const mine = ph => [...LS.values()].filter(l => l.ph === ph && !l.mg).reverse(), fresh = (l, q) => l.rk ? now() - l.rk < RUK : q ? now() - Math.max(l.c || 0, l.at || 0, l.fxd || 0) < RUK : now() - Math.max(l.at, l.fxd || 0) < LIVE;   // q = usi paigham par reply (3 ghante)
  const same = (l, P) => P.n.length === l.I.length && P.n.every((n, k) => n === l.I[k].n);
  // g: 0 label ki list · 1 ❌ / 'kis godam?' · 2 note banne wali list · 3 ✅ note. i = paigham sirf is item ka
  const reg = (id, la, g, i, ph) => { if (!id || (!la && !i)) return; MS.set(id, { ph: ph || la.ph, l: la ? la.id : '', at: now(), g, ...(i ? { p: i.pid, k: i.key } : {}) }); if (MS.size > 900) MS.delete(MS.keys().next().value); save(); };
  const bata = async (jid, text, la, g, i, ph) => reg(await say(jid, text), la, g, i, ph);   // paigham + yaad kis ke baare mein tha (us par reply bhi chale)
  const YES = /^(?:ok(?:ay)?|ha+n?|yes|ji|ho\s*ga?ya|kar\s*di?ya|theek|thik|do?bara|phir|again|ہاں|جی|ٹھیک|ہو گیا|کر دیا|دوبارہ|اوکے)(?:\s*(?:ha+i?|hai|ہے))?\s*[.!۔]?$/i;
  // 'ho gaya' · 'kaghaz daal diya' · 'theek kar diya' · 'maal aa gaya' ('kharab ho gaya' / 'khatam ho gaya' nahi)
  const HOG = /^(?:(?:ok|ji|ha+n|ab|acha|achha|bhai|kag+h?a+z|kaaghaz|paper|pepar|roll|role|printer|labels?|ribbon|theek|thik|tik|sahi|set|wo|us|ko|bhi|naya|maal|mal|stock|اب|جی|کاغذ|رول|پرنٹر|ٹھیک|نیا|مال)\s+)*(?:(?:ho|kar|kr|daal|dal|laga|lga|badal|chala|chal|aa|a)\s*(?:ga?ya|gya|gia|di?ya|dia|dya|li?ya|lia|di|de\s*di)|(?:ہو|آ|چل)\s*گیا|(?:کر|ڈال|لگا|بدل)\s*(?:دیا|لیا))(?:\s+(?:ha+i?|hai|bhai|ji|he|ہے))?\s*[.!۔]?$/i;
  const AGN = /^(?:do?bara|dub?ara|phir(?:\s*se)?|again|دوبارہ|پھر(?:\s*سے)?)(?:\s+(?:print|nikal(?:o|en|ein)?|kar(?:o|do|en|ein)?|kr(?:o|do)?|do|bhejo?|likho|پرنٹ|نکالو|کرو|کر|دو|بھیجو))*\s*[.!۔]?$/i;
  const seG = la => { const g = STK && STK.G && pickG(STK.G, la.ph, la.g || 0); return g ? `${g.u} سے ` : ''; };
  async function again(la, k, jid, q, foran) {   // kisi bhi raaste se 't' / 'dobara' — hamesha jawab, chup kabhi nahi
    if (la && la.tn === 2) return void await bata(jid, T.tHad, la, 3); if (la && la.due) { if (k) la.g = k; return void await bata(jid, seG(la) + T.tIng, la, la.mrg ? 2 : 0); } if (la && la.tn) { if (la.w && !TW.has(la.w.id)) { TW.set(la.w.id, { ...la.w, at: now(), sl: 0 }); tnSoon(); } return void await bata(jid, T.tIng, la, 0); }
    if (!la || !fresh(la, q)) return void await say(jid, T.tOld); la.jid = jid || la.jid; if (la.rk || foran) { la.ta = now(); return tnGo(la, k); } await planSay(la, k, jid);
  }
  // note 20 s baad — larke ko batane wali line
  function planNote(la, g, ms = 20000) { if (cfg.g[la.ph] === 'x') return T.tMana; la.ta = now(); if (g) la.g = g; const t = tGoOf(la.ph, la.g || 0); la.rk = 0; la.nn = 0; la.due = now() + (t ? ms : 0); save(); dueSoon(); return t; }
  // is note ke ilawa pichhle 10 min ki kitni cheezein bina note hain
  const taazaL = l => now() - Math.max(l.c || 0, l.at || 0, l.fxd || 0, l.rk || 0) < LIVE, actL = l => l.I.some(i => i.n > 0);
  function planTx(la, g) { const t = planNote(la, g); if (!la.due) return t; const k = mine(la.ph).filter(l => l !== la && !l.tn && !l.due && !l.nn && !l.rk && taazaL(l)).reduce((n, l) => n + l.I.filter(i => i.n > 0).length, 0); return t && k ? t + '\n' + T.tBaki(k) : t; }
  // 't' alag se likha: pehle poori list naam ke saath, 20 s, phir note
  async function planSay(la, k, jid) { const t = planNote(la, k); if (!la.due) return void await say(jid, t); if (t) await bata(jid, noteList(la), la, 2); }
  const noteList = la => { const g = pickG((STK && STK.G) || { L: [] }, la.ph, la.g || 0); return `*${T.tn}* ${g ? `(${g.u})` : ''}\n${ginti(la.I)}\n\n${T.tList}`; };
  // sirf note nahi — label wahi
  async function noNote(la, jid) { la.due = 0; la.nn = 1; la.nx = 0; la.fxd = now(); la.rk = 0; la.dg = 0; la.fk = -1; save(); await bata(jid, T.tNo, la, la.mrg ? 2 : 0); }
  let duT = null, duB = false; const dueSoon = () => { if (duT || !tick) return; const L = [...LS.values()].filter(l => l.due); if (!L.length) return; duT = setTimeout(() => { duT = null; dueTick().catch(e => log('⚠️ note ka waqt: ' + e.message)).finally(dueSoon); }, Math.max(250, Math.min(1500, Math.min(...L.map(l => l.due)) - now()))); };
  async function dueTick() { if (duB || !sock()) return; duB = true; try { for (const l of [...LS.values()]) if (l.due && l.due <= now()) { const late = now() - l.due > RUK; l.due = 0; if (l.tn) continue; if (late) { save(); await say(l.jid, `${T.tFail}\n${T.tOld}`); } else await tnGo(l, l.g || 0); } } finally { duB = false; } }
  const uUr = u => { u = String(u || '').trim(); return /^(?:kg|kgs|kilo)$/i.test(u) ? 'کلو' : /^(?:pcs?|pieces?|nos?|)$/i.test(u) ? 'پیس' : u; };
  function ginti(I) { const M = new Map(); for (const i of I) if (i.n > 0) { const a = M.get(i.key) || []; a.push(i); M.set(i.key, a); } return [...M.values()].map(a => { const t = a.reduce((x, i) => x + i.n, 0); return `${nmUr(a[0])}: ${a.length > 1 ? a.map(i => i.n).join(' + ') + ' = ' : ''}${t} ${a[0].qty !== 1 ? 'پیکٹ' : uUr(a[0].u)}`; }).join('\n'); }
  // kai lists ka EK note: pehle naamon ki list, 20 s, phir note
  async function mergeL(F, g, jid) {
    const ph = F[0].ph, A = [...F].reverse(), M = newL(ph, jid, A.flatMap(l => l.I.filter(i => i.n > 0))), gl = F.find(l => l.g); M.mrg = 1; const t = planNote(M, g || (gl && gl.g) || 0); if (!M.due) { LS.delete(M.id); return void await say(jid, t); } for (const l of A) { l.mg = M.id; l.due = 0; } save();
    await bata(jid, noteList(M), M, 2);
  }
  const pickG = (G, ph, k) => k ? G.L.find(x => x.k === k) : G.L.find(x => x.b === Number(cfg.g[ph])) || G.L.find(x => x.k === DEF_G && new RegExp('godam\\D{0,3}' + DEF_G + '\\b', 'i').test(x.n)) || (G.L.length === 1 ? G.L[0] : null);
  const tGoOf = (ph, k) => { if (cfg.g[ph] === 'x') return ''; const g = STK && STK.G && pickG(STK.G, ph, k); return g ? `${g.u} سے ${T.tGo}` : k ? '' : T.tGo; };   // kis godam se = usi waqt nazar aaye
  function tFlag(o, P) { o.tn = 1; if (P.g) o.tg = P.g; if (P.tt && !P.n) o.nl = 1; save(); }   // akela 'tt' = is silsile mein kisi ka label nahi
  const r3 = x => Math.round((Number(x) || 0) * 1000) / 1000, pkNm = (z, u) => { const l = String(u || '').toLowerCase(), kg = /kg|kilo/.test(l) || !l || l === 'pcs'; return kg && z < 1 ? `${Math.round(z * 1000)} gm` : `${r3(z)} ${u || (kg ? 'kg' : '')}`.trim(); };   // = app ka pkName
  function tnLines(X, I) {   // ek item = ek line; packet (sub-barcode) ho to pk [{z, n, nm}] — app ke transfer jaisi shakal
    const M = new Map(); for (const i of I) { const a = M.get(i.id) || []; a.push(i); M.set(i.id, a); }
    return [...M.values()].map(a => { const f = a[0], s = X.by.get(f.code) || {}, u = f.u || s.u || 'Pcs', qty = r3(a.reduce((t, i) => t + i.n * i.qty, 0)), pk = a.some(i => i.qty !== 1) ? a.reduce((L, i) => { const p = L.find(y => y.z === i.qty); if (p) p.n += i.n; else L.push({ z: i.qty, n: i.n, nm: pkNm(i.qty, u).slice(0, 24) }); return L; }, []) : null;
      return { itemId: f.id, name: f.name, qty, ctn: 0, pcs: qty, pack: s.pack || 0, cName: s.cn || 'Ctn', uName: u, ...(pk ? { pk: pk.slice(0, 8) } : {}) }; });
  }
  // list ka note. k = likha hua godam number (0 = is list ka pehle likha, warna larke ki setting, warna Godam 2)
  const agnT = la => la && la.I.every(i => i.nl || !(i.n > 0)) ? T.nlA : T.tAgain;
  const ruka = la => { la.tn = 0; la.at = la.rk = now(); la.dg = 1; for (const l of mine(la.ph)) if (l !== la) l.dg = 0; save(); };
  async function tnGo(la, k) {
    const ph = la && la.ph, w = who(ph); if (!la || !w || la.tn) return; la.due = 0; const act = la.I.filter(i => i.n > 0); if (!act.length) { save(); return void await say(la.jid, T.tNo); } la.tn = 1; la.nx = 0; const fail = async t => { ruka(la); la.fk = -1; reg(await say(la.jid, `${T.tFail}\n${t}\n\n${agnT(la)}`), la, 1); };
    try {
      if (cfg.g[ph] === 'x') { la.tn = 0; la.at = now(); la.rk = 0; save(); await say(la.jid, T.tMana); return; }
      const X = await stock(), G = X.G || { shop: 0, L: [] }; if (!G.shop || !G.L.length) return await fail(T.fail);
      k = k || la.g || 0; const g = pickG(G, ph, k); if (!g && k) { la.g = 0; return await fail(T.tNoG); } la.g = k;   // 't1' ruk gaya tha to agla 't' bhi Godam 1 ka
      if (!g) { la.tn = 0; la.at = now(); const t = { at: now(), qid: '', l: la.id }; TA.set(ph, t); t.qid = await say(la.jid, `*${T.tAsk}*\n` + G.L.map(x => `${x.k} = ${x.u}`).join('\n') + '\n0 = نہیں'); reg(t.qid, la, 1); save(); return; }
      let hid = {}; try { const h = await biz.collection('stockCount').doc('_hidden').get(); hid = (h.exists && (h.data() || {}).items) || {}; } catch {}
      const B0 = act.filter(i => hid[i.id]); if (B0.length) return await fail(B0.map(i => `${nmUr(i)}: ${T.tBand}`).join('\n'));
      la.k = (la.k || 0) + 1; la.sn = la.I.map(i => i.n); const lines = tnLines(X, act), id = 'wat' + String(la.id).replace(/[^A-Za-z0-9]/g, '') + 'i' + String((act[0] || {}).code || '').replace(/[^A-Za-z0-9]/g, '').slice(-8) + 'x' + la.k;
      try { await biz.collection('transferJobs').doc(id).create({ op: 'create', from: g.b, to: G.shop, lines, note: '', transferId: 0, byName: cln(w.n, 40), status: 'new', by: 'wa-' + w.c, via: 'wa', at: now(), copies: 1 }); }
      catch (e) { if (!/already exists/i.test(String(e && e.message))) { log('⚠️ transfer hukum: ' + ((e && e.message) || e)); return await fail(T.fail); } }
      la.w = { id, ph, l: la.id, jid: la.jid, at: now(), n: lines.length, gu: g.u, gn: g.n, w: w.n }; TW.set(id, { ...la.w }); la.at = now(); save(); log(`🧾 ${w.c}: transfer note ${g.n} -> dukan · ${lines.length} item (WhatsApp label se)`); tnSoon();
    } catch (e) { log('⚠️ transfer note: ' + ((e && e.message) || e)); await fail(T.fail); }
  }
  let tnT = null; const tnSoon = () => { if (tnT || !tick || !TW.size) return; tnT = setTimeout(() => { tnT = null; tnTick().catch(e => log('⚠️ transfer haal: ' + e.message)).finally(tnSoon); }, 2500); };
  let tnB = false;
  async function tnTick() {   // PC transfer-sync ka jawab -> larke ko
    if (tnB || !TW.size || !sock()) return; tnB = true; try {
      const A = [...TW.values()], sn = await biz.firestore.getAll(...A.map(w => biz.collection('transferJobs').doc(w.id)));
      for (let i = 0; i < A.length; i++) { const w = A[i], d = sn[i].exists ? sn[i].data() || {} : null, la = LS.get(w.l) || (w.l ? null : mine(w.ph)[0]) || null, f = w.fx ? FX.get(w.fx) : null;
        if (w.fx) { if (!f || !d) TW.delete(w.id); else if (d.status === 'done' || d.status === 'failed') { TW.delete(w.id); await fxDone(f, la, d); } else if (now() - w.at > 90000 && !w.sl) { w.sl = 1; await bossSay(f, `⏳ Transfer note #${f.no}: PC ka transfer wala hissa jawab nahi de raha — PC dekhein. Chalte hi khud ho jayega.`); } else if (now() - w.at > 30 * 60000) TW.delete(w.id); continue; }
        if (!d) { TW.delete(w.id); if (la && la.tn === 1) ruka(la); continue; }
        if (d.status === 'done') { TW.delete(w.id); const no = String(d.transferNo || '').replace(/^0+/, '') || '?'; if (la) { la.tn = 2; la.rk = 0; la.tnAt = now(); la.jb = w.id; la.jp = 0; la.nt = { id: Number(d.transferId) || 0, no, f: Number(d.from) || 0, t: Number(d.to) || 0, gu: w.gu, gn: w.gn }; }
          hist.push([now(), w.w, `Transfer note ${no} · ${w.gn} se dukan`, w.n, 'tn']); push(); const one = la && la.I.filter((x, k) => (la.sn || [])[k] > 0).length === 1; reg(await say(w.jid, T.tDone(no, w.gu, la ? ginti(la.I.map((x, k) => ({ ...x, n: (la.sn || [])[k] == null ? x.n : la.sn[k] }))) : `${w.n} چیزیں`) + (la ? `\n\n${one ? T.tFx : T.tFxM}` : '')), la, 3);
          if (la && la.nx) { la.nx = 0; if (la.I.some((x, k) => x.n !== la.sn[k])) reg(await say(w.jid, await fxAsk(la)), la, 3); } }
        else if (d.status === 'failed') { TW.delete(w.id); if (la) { ruka(la); la.nx = 0; } const er = cln(d.error, 200), m = /^(.*): (.+) mein stock (\S+), chahiye (\S+)$/.exec(er), it = m && la && la.I.find(x => x.n > 0 && x.name === cln(m[1])); log('🧾 transfer note nahi bana: ' + er);
          if (la) la.fk = it ? la.I.indexOf(it) : -1; const act = la ? la.I.filter(x => x.n > 0) : [], ek = it && act.filter(x => x.id === it.id).length === 1, mx = ek ? Math.max(0, Math.floor((Number(m[3].replace(/,/g, '')) || 0) / (it.qty || 1) + 1e-6)) : 0;
          const mxN = Math.min(mx, it && it.nl ? MAXT : MAXN); if (la) la.mx = mxN; reg(await say(w.jid, `${T.tFail}\n${m ? `${it ? nmUr(it) : m[1]}\n${T.tShort(w.gu, m[3], m[4])}` : er}\n\n${it ? T.tKamN(mxN) + (act.length > 1 ? '\n' + T.tKam0 : '') : agnT(la)}`), la, 1); }
        else if (now() - w.at > 90000 && !w.sl) { w.sl = 1; reg(await say(w.jid, T.tSlow), la, 0); }
        else if (now() - w.at > 30 * 60000) TW.delete(w.id); }
      save();
    } finally { tnB = false; }
  }
  // ---------- 🧾✏️ v1.5: BANA HUA note ghalat — malik / Mubeen ka 1 = theek (transfer-sync edit / delete), 2 = rehne do ----------
  const jidP = p => (/^03\d{9}$/.test(String(p)) ? '92' + String(p).slice(1) : String(p)) + '@s.whatsapp.net', boss = () => { const w = mk() || {}; return [...new Set([w.mk, w.mb].filter(Boolean).map(String))]; };
  const bossSay = async (f, t, not) => { for (const p of boss()) if (p !== not) await say(jidP(p), t); };
  async function fxAsk(la, { del = 0, g = 0 } = {}) {   // -> larke ko batane wali line
    const w = who(la.ph) || { n: 'Larka' }, nt = la.nt, X = await stock(); if (!nt || !nt.id) return T.tErr(nt ? nt.no : ''); const G = g ? X.G.L.find(x => x.k === g) : null; if (g && !G) return T.tNoG;
    const ns = la.I.map(i => i.n), ch = la.I.map((i, k) => [i, (la.sn || [])[k] == null ? i.n : la.sn[k], i.n]).filter(x => x[1] !== x[2]), gone = del || !ns.some(n => n > 0), gb = G && G.b !== nt.f; if ([...FX.values()].some(f => f.l === la.id && f.st === 'go')) { la.nx = 1; save(); return T.tPhir; }
    const pr = [...FX.values()].filter(f => f.l === la.id && f.st === 'new'); for (const f of pr) f.st = 'x';
    if (!gone && !ch.length && !gb) { if (pr.length) await bossSay(pr[0], `ℹ️ Transfer note #${nt.no}: ${w.n} ne apni baat wapas le li, note theek hai. Kuch na karein.`); return T.tWahi(nt.no); }
    const f = { id: 'fx' + now().toString(36) + (++lsq), l: la.id, ph: la.ph, jid: la.jid, nm: w.n, c: w.c, no: nt.no, tid: nt.id, f: G ? G.b : nt.f, t: nt.t, gn: G ? G.n : nt.gn, gu: G ? G.u : nt.gu, del: gone ? 1 : 0, lines: gone ? [] : tnLines(X, la.I.filter(i => i.n > 0)), ns, at: now(), st: 'new', w: [] }; FX.set(f.id, f); if (FX.size > 80) FX.delete(FX.keys().next().value);
    if (w.boss) { await fxGo(f, w.n); return T.tKar(nt.no); }
    const en = i => i.name + (i.qty !== 1 ? ' - ' + i.qty : ''), L = gone ? la.I.map((i, k) => [i, (la.sn || [])[k]]).filter(x => x[1] > 0).map(([i, n]) => `${en(i)}: ${n}`) : ch.map(([i, a, b]) => b ? `${en(i)}: ${a} ki jagah *${b}*` : `${en(i)}: ${a} — *yeh item nikal do*`); if (gb && !gone) L.push(`Godam: ${nt.gn} ki jagah *${G.n}*`);
    const tx = `🧾 *${w.n}: transfer note #${nt.no} ${gone ? 'cancel karna hai' : 'ghalat ban gaya'}*\n${nt.gn} se dukan\n\n${L.slice(0, 20).join('\n')}${L.length > 20 ? `\n… aur ${L.length - 20}` : ''}\n\nIsi paigham par reply karein:\n*1* = ${gone ? 'cancel kar do' : 'theek kar do'}\n*2* = rehne do`;
    for (const p of boss()) { const id = await say(jidP(p), tx); if (id) f.w.push(id); } save(); if (!f.w.length) { f.st = 'x'; return T.tErr(nt.no); } log(`🧾 note ${nt.no} ki durusti: malik / Mubeen se poocha`); return T.tBoss(nt.no);
  }
  async function fxGo(f, by) {
    f.st = 'go'; f.by = by; const id = 'wa' + f.id, la = LS.get(f.l);
    try { await biz.collection('transferJobs').doc(id).create({ op: f.del ? 'delete' : 'edit', transferId: f.tid, from: f.f, to: f.t, lines: f.lines, note: '', reason: `WhatsApp: ${f.nm}, OK ${by}`.slice(0, 80), byName: cln(f.nm, 40), status: 'new', by: 'wa-' + f.c, via: 'wa', at: now(), copies: 1 }); }
    catch (e) { if (!/already exists/i.test(String(e && e.message))) { log('⚠️ note durusti ka hukum: ' + ((e && e.message) || e)); f.st = 'new'; return false; } }
    TW.set(id, { id, ph: f.ph, l: f.l, jid: f.jid, at: now(), n: f.lines.length, gu: f.gu, gn: f.gn, w: f.nm, fx: f.id }); if (la) la.at = now(); save(); tnSoon(); return true;
  }
  const wapas = (f, la) => { if (la && la.sn) la.I.forEach((i, k) => { if (la.sn[k] != null) { i.n = la.sn[k]; i.st = i.n ? 'done' : 'skip'; } }); };
  // larke ko Urdu, malik / Mubeen ko Roman (un ka apna note ho to sirf Roman)
  const tell = async (f, ur, ro, la) => { const bs = !!(who(f.ph) || {}).boss; reg(await say(f.jid, bs ? ro : ur), la, 3); await bossSay(f, ro, bs ? f.ph : ''); };
  async function fxDone(f, la, d) {
    const phir = la && la.nx ? la.I.map(i => i.n) : null; if (la) la.nx = 0;
    if (d.status === 'failed') { f.st = 'err'; wapas(f, la); const gum = !!d.oldGone; if (la && gum) { la.tn = 0; la.nt = null; ruka(la); } save(); const er = cln(d.error, 220); log('🧾 note durusti nahi hui: ' + er); return void await tell(f, gum ? `${T.tFail}\n${T.tErr(f.no)}\n${T.tAgain}` : T.tErr(f.no), `❌ Transfer note #${f.no} theek NAHI hua: ${er}${gum ? '\nPurana note bhi hat chuka hai, naya banana hoga.' : `\nPurana note #${f.no} waisa hi hai.`}`, la); }
    f.st = 'ok'; const bs = !!(who(f.ph) || {}).boss, pj = EK && la && la.jp ? '\n\n' + EK.badla(la, bs) : ''; if (la && f.tid) la.oi = [...(la.oi || []), f.tid].slice(-5); if (f.del) { if (la) { la.tn = 0; la.nt = null; la.rk = 0; la.due = 0; la.at = now(); } save(); hist.push([now(), f.nm, `Transfer note ${f.no} cancel (${f.by})`, 0, 'tn']); push(); return void await tell(f, T.tKat(f.no) + pj, `✅ Transfer note #${f.no} cancel ho gaya (${f.by}).${bs ? pj : ''}`, null); }
    const no = String(d.transferNo || '').replace(/^0+/, '') || '?'; if (la) { la.tn = 2; la.tnAt = now(); la.jb = 'wa' + f.id; la.nt = { id: Number(d.transferId) || 0, no, f: f.f, t: f.t, gu: f.gu, gn: f.gn }; la.sn = f.ns.slice(); la.I.forEach((i, k) => { i.n = f.ns[k]; }); } save(); hist.push([now(), f.nm, `Transfer note ${no} (${f.no} ki jagah, ${f.by})`, f.lines.length, 'tn']); push();
    await tell(f, T.tDone(no, f.gu, la ? ginti(la.I) : '', f.no) + pj, `✅ Transfer note #${f.no} ki jagah *#${no}* ban gaya (${f.by}).${bs ? pj : ''}`, la);
    if (phir && phir.some((n, k) => n !== la.sn[k])) { la.I.forEach((i, k) => { i.n = phir[k]; }); save(); reg(await say(f.jid, await fxAsk(la)), la, 3); }   // is dauran larke ne phir badla
  }
  const fxOf = qd => [...FX.values()].find(f => f.w.includes(qd)) || null;
  async function fxAns(f, ph, tx, jid, mid) {   // malik / Mubeen ka reply: 1 / 2
    const t = digits(tx).trim(), yes = /^(?:1|ok(?:ay)?|ha+n?|yes|ji|theek|thik|kar\s*do|ہاں|ٹھیک)\s*[.!۔]?$/i.test(t), no = /^(?:2|na(?:hi|i)?|nhi|no|rehne\s*do|نہیں)\s*[.!۔]?$/i.test(t), K = mk() || {}, me = ph === K.mk ? 'Malik' : ph === K.mb ? 'Mubeen' : ''; if (!me) return false; if (doneMsg.has(mid)) return true; doneMsg.add(mid); if (!yes && !no) { await say(jid, f.del ? 'Isi paigham par sirf 1 (cancel kar do) ya 2 (rehne do) likhein.' : 'Isi paigham par sirf 1 (theek kar do) ya 2 (rehne do) likhein.'); return true; }
    if (f.st === 'new' && now() - f.at > DAY) { await say(jid, `ℹ️ Transfer note #${f.no} ki yeh baat 1 din se purani hai. Ab app se theek karein.`); return true; }
    if (f.st !== 'new') return void await say(jid, f.st === 'x' ? `ℹ️ ${f.nm} ne is ke baad phir badla hai. Is ke neeche wala naya paigham dekhein.` : `ℹ️ Transfer note #${f.no}: is ka jawab pehle ho chuka${f.by ? ' (' + f.by + ')' : ''}.`) || true;
    if (yes) { if (!await fxGo(f, me)) await say(jid, `✕ Transfer note #${f.no}: hukum nahi gaya, dobara 1 likhein.`); return true; }
    f.st = 'no'; f.by = me; const la = LS.get(f.l); wapas(f, la); save(); reg(await say(f.jid, T.tNahi(f.no)), la, 3); await bossSay(f, `👍 Transfer note #${f.no} waisa hi rahega (${me}).`); return true;
  }
  // malik Business phone se hi (fromMe) us paigham par 1 / 2 likhe
  async function own(m, c, tx) { const k = c.extendedTextMessage && c.extendedTextMessage.contextInfo, f = k && k.stanzaId ? fxOf(String(k.stanzaId)) : null; return f ? fxAns(f, String((mk() || {}).mk || ''), tx, String((m.key && m.key.remoteJid) || ''), String((m.key && m.key.id) || '')) : false; }
  // ✍️ jawab — true = hamara tha
  // v1.5: ek number ka kaam tarteeb se (rokna / dobara ginna 8 s tak lagta hai), baqi paigham nahi rukte
  const chain = (ph, fn) => { const r = (CH.get(ph) || Promise.resolve()).then(fn).catch(e => log('⚠️ label jawab: ' + ((e && e.message) || e))); CH.set(ph, r); r.then(() => { if (CH.get(ph) === r) CH.delete(ph); }); return r; };
  const BAHAR = /^\d{1,3}\s*[-–_./]\s*\d{3}$/;   // '23-100' = bahar jana — hamesha hazri ka
  const ofJob = id => { for (const l of [...LS.values()].reverse()) if (!l.mg) { const i = l.I.find(x => (x.j || []).includes(id)); if (i) return { la: l, i }; } for (const o of S.values()) { const i = o.I.find(x => (x.j || []).includes(id)); if (i) return { la: null, i }; } return { la: null, i: null }; };
  // jis paigham par reply hai: {ph, la khatam list | null, o silsila | null, L items, g 0-3, i khula sawal} | null
  function ctxOf(qd) {
    const mq = MS.get(qd); if (mq && mq.ph) {
      if (mq.l === '*') return { ph: mq.ph, two: 1 }; const src = LS.get(mq.l) || null, la = src ? rootL(mq.l) : null; let L = !la ? [] : src === la ? la.I : src.I.map(i => itm(la, i)).filter(Boolean), o = null;
      if (mq.k) { const x = { pid: mq.p, key: mq.k }; if (la) L = [itm(la, x)].filter(Boolean); else { const l = mine(mq.ph).find(y => itm(y, x)); if (l) return { ph: mq.ph, la: l, o: null, L: [itm(l, x)], g: mq.g }; o = S.get(mq.ph) || null; L = o ? [itm(o, x)].filter(Boolean) : []; if (!L.length) { const q = [...Q.values()].find(q => q.ph === mq.ph && q.i.pid === x.pid && q.i.key === x.key); if (q) { o = null; L = [q.i]; } } const i0 = L[0]; if (i0 && i0.st !== 'done' && i0.st !== 'skip') return { ph: mq.ph, la: null, o, L, g: 0, i: i0 }; } }
      return { ph: mq.ph, la, o, L, g: mq.g };
    }
    let i = null, ph = ''; const q = Q.get(qd); if (q) { i = q.i; ph = q.ph; } else for (const o of S.values()) { i = open(o).find(x => x.pid === qd) || null; if (i) { ph = o.ph; break; } }
    const eq = x => i ? x.pid === i.pid && x.key === i.key : x.qid === qd || x.pid === qd || x.am === qd, l = [...LS.values()].reverse().find(y => y.I.some(eq)); if (l && !(i && S.get(l.ph) && S.get(l.ph).I.includes(i))) { const la = rootL(l.id); return { ph: l.ph, la, o: null, L: l.I.filter(eq).map(x => itm(la, x)).filter(Boolean), g: 0 }; }
    if (!i) for (const o of S.values()) { const L = o.I.filter(x => x.pid === qd || x.am === qd); if (L.length) return { ph: o.ph, la: null, o, L, g: 0 }; }
    if (!i) return mq ? { ph: '', gen: 1, j: mq.j || '' } : null; const o = S.get(ph); return { ph, la: null, o: o && o.I.includes(i) ? o : null, L: [i], g: 0, i: i.st === 'done' ? null : i };
  }
  const hint = async (key, jid, t, la, g, i, ph) => { const n = HN.get(key) || 0; if (n >= 3) return; HN.set(key, n + 1); if (HN.size > 300) HN.delete(HN.keys().next().value); await bata(jid, t, la, g, i, ph); };
  const ctnTx = (i, P) => { const p = i && i.qty === 1 ? packOf(i) : 0; return p > 1 && P.n[0] > 0 ? T.ctn(P.n[0], p, P.t) : T.ctnNo; };
  // hamare kisi paigham / sawal / tasveer par REPLY — larke ko hamesha jawab, chup kabhi nahi
  async function onReply(X, P, tx, qd, mid, jid, ph) {
    const { la, o, L, g } = X, t = digits(tx).trim(), agn = AGN.test(t), n1 = P && P.n && P.n.length === 1 ? P.n[0] : -1, one1 = L.length === 1, nt = la && la.tn === 2, k0 = (P && P.g) || 0, i1 = one1 ? L[0] : null;
    if (X.two) return chain(ph, () => bata(jid, T.tKis, { ph, id: '*' }, 0));
    const go = (N, op = {}) => chain(ph, () => fix(la, ph, jid, op.L || L, N, mid, { t: P && P.t ? 1 : 0, g: k0, nt: P && P.nt ? 1 : 0, o, ...op })), ph1 = (x, q = g) => chain(ph, () => bata(jid, x, la, q, i1, ph)), is = (x, q = g) => chain(ph, () => hint(qd, jid, x, la, q, i1, ph));   // is = isi baat par ishara (3 dafa tak)
    if (P && P.nt && !P.n) {   // 'note nahi' — label wahi
      if (la && la.due) return chain(ph, () => noNote(la, jid)); if (nt) return go(la.I.map(() => 0), { L: la.I, only: 1 }); if (la && la.tn === 1) return ph1(T.tIng); if (la) return chain(ph, () => noNote(la, jid)); if (o) { o.tn = 0; save(); return ph1(T.tNoA); } return ph1(T.old);
    }
    if (g === 4 && !P) return chain(ph, () => agn || HOG.test(t) ? redo(la, ph, jid, L, mid) : hint(qd, jid, T.dob, la, 4, i1, ph));   // 🖨 'printer ruka' par: ho gaya / dobara
    if (g === 1) {   // ❌ nahi bana / purana 'kis godam?'
      const fk = la && la.fk >= 0 ? la.I[la.fk] : null, act = la ? la.I.filter(i => i.n > 0) : [];
      if (!P ? YES.test(t) || HOG.test(t) || agn : P.t && !P.n && !P.code) return chain(ph, () => again(la, k0, jid, 1, 1));
      if (P && !P.hard && !P.t && n1 === 0 && fk && act.length > 1 && !(la.tn || la.due)) return chain(ph, async () => { fk.n = 0; fk.st = 'skip'; la.fk = -1; save(); await bata(jid, T.tChhor(nmUr(fk)), la, 1); await tnGo(la, la.g || 0); });
      if (P && (P.stop || n1 === 0)) return la && !nt ? chain(ph, async () => { if (la.tn === 1) { la.I.forEach(i => { i.n = 0; }); la.nx = 1; save(); return void await bata(jid, T.tPhir, la, 0); } await noNote(la, jid); }) : la ? go(la.I.map(() => 0), { L: la.I, only: 1 }) : chain(ph, () => say(jid, T.tNo));
      if (P && P.n && !P.ctn && !P.all) { const G = ((await stock().catch(() => null)) || {}).G || { L: [] }; if (!P.t && n1 >= 1 && n1 <= 9 && G.L.some(x => x.k === n1)) return chain(ph, () => again(la, n1, jid, 1, 1)); if (!la) return chain(ph, () => say(jid, T.tOld)); if (P.n.length === L.length) return go(P.n, { only: 1 }); if (n1 > 0 && fk) return go([n1], { L: [fk], only: 1 }); if (n1 > 0 && act.length === 1) return go([n1], { L: act, only: 1 }); return ph1(T.which, 1); }
      return is(P && P.ctn ? ctnTx(fk || L[0], P) : T.tKami, 1);
    }
    if (!P) return chain(ph, () => agn ? redo(la, ph, jid, L, mid) : hint(qd, jid, g === 3 ? (one1 ? T.tFx : T.tFxM) : g === 2 ? T.tList : one1 ? T.hint : T.which, la, g, i1, ph));
    if (P.t && !P.n && !P.code) return chain(ph, async () => { if (nt && P.g) return void await bata(jid, await fxAsk(la, { g: P.g }), la, 3); if (la) return again(la, P.g || 0, jid, 1); if (o) { tFlag(o, P); return void await bata(jid, P.tt ? T.nlOk : T.tOk, null, 0, i1, ph); } await say(jid, T.old); });
    if (P.gal) return is(g === 3 ? (one1 ? T.tSahi : T.tFxM) : one1 ? T.gal : T.galS); if (P.more) return ph1(T.aur); if (P.code) return is(T.hint);
    if (!L.length) return chain(ph, () => say(jid, T.old)); if (P.ctn) return ph1(one1 ? ctnTx(L[0], P) : T.which); const only = P.tt ? 1 : g === 3 ? 3 : g === 2 ? 1 : 0;   // v1.7: 'tt' = label ko haath nahi
    if (P.stop || (n1 === 0 && !one1)) return g === 2 && la && la.due ? chain(ph, () => noNote(la, jid)) : go(L.map(() => 0), { only });
    if (P.all) return go(L.map(() => n1), { only }); if (P.n.length === L.length) return go(P.n, { only }); return ph1(P.n.length === 1 ? (g === 3 ? T.tFxM : T.which) : T.many(L.length));
  }
  // yeh likhai kisi AUR kaam ki thi? (hazri ka code / bahar jana / kharcha / report) — phir us ke baad ka akela number us kaam ka. 'ok', 'shukria', 'kaghaz daal diya' jaisi baat nahi
  const AUR = /^(?:\d{1,3}|\d{1,3}\s*[-–_./ ]\s*\d{3}|codes?\b.*|larko.*|ha[zj]i?r[iy].*|bata(?:ya|ia|ea)\b.*|btaya\b.*|told\b.*|ro+t[iy]\b.*|reports?|live\b.*|video\b.*|rate\b.*)$/i;
  const aurKaam = (t, w) => t.length <= 160 && (AUR.test(t) || (w.boss && /\d/.test(t)));
  // v1.7: '+p' (ek-parchi.js) pehle; '20 t +p' = pehle '20 t' apne raaste se, phir ek parchi
  async function answer(m, c, tx, s) {
    const r = EK ? await EK.msg(m, c, tx, s).catch(e => (log('⚠️ ek parchi: ' + e.message), null)) : null; if (r === true) return true; if (!r) return answer0(m, c, tx, s);
    await answer0(m, c, r.tx, s); for (let k = 0; k < 5 && CH.has(r.ph); k++) await CH.get(r.ph); doneMsg.add(r.mid); await EK.phir(r); return true;
  }
  async function answer0(m, c, tx, s) {
    if (!S.size && !Q.size && !LB.size && !FIN.size && !LS.size && !TA.size && !BQ.size && !FX.size && !PK.size && !MS.size) return false; const P = parse(tx, true), k = c.extendedTextMessage && c.extendedTextMessage.contextInfo, qd = String((k && k.stanzaId) || ''), mid = String((m.key && m.key.id) || ''), jid = String((m.key && m.key.remoteJid) || ''), t0 = digits(tx).trim();
    const fx = qd ? fxOf(qd) : null; if (fx) return fxAns(fx, await numOf(m, s), tx, jid, mid);   // v1.5: malik / Mubeen ka 1 / 2
    if (qd && BQ.has(qd)) return badReply(m, tx, s, qd, mid);   // v1.4: 'saaf nahi' par reply
    const tq = qd ? [...TA.values()].find(t => t.qid === qd) : null; let X = qd && !tq ? ctxOf(qd) : null; if (qd && !tq && !X && !(P && P.t && !P.n && !P.code)) return false;
    const ph = await numOf(m, s), w = who(ph); if (!w || (X && (X.gen ? X.j !== jid : X.ph !== ph))) return false; if (doneMsg.has(mid)) return true;
    const gen = X && X.gen; if (gen) { X = null; if (w.boss || BAHAR.test(t0)) return false; }   // hamare kisi aam paigham par reply ('note nahi bana' waghera) = jaise bina reply likha
    let r = await answer1({ P, tx, t0, qd: gen ? '' : qd, tq, X, ph, w, mid, jid }); if (!r && gen && P) { doneMsg.add(mid); await say(jid, T.nai); r = true; }
    if (!r && !qd && aurKaam(t0, w)) OT.set(ph, now()); return r;   // OT = beech mein kisi aur kaam ki baat — phir akela number us kaam ka
  }
  // malik / Mubeen ne 'note ghalat ban gaya' ke foran baad bina reply 1 / 2 likha. Shak ho (do sawal khule) = poochho, andaza nahi
  async function fxLone(ph, t0, jid, mid, o) {
    const F = [...FX.values()].filter(f => f.st === 'new' && now() - f.at < 15 * 60000).sort((a, b) => b.at - a.at), f = F[0]; if (!f || (OT.get(ph) || 0) > f.at || await busyKh(ph, f.at)) return false;
    const as = o && o.I.some(i => i.st === 'ask') ? o.askAt || 0 : 0, nl = mine(ph)[0]; if (as > f.at || (nl && Math.max(nl.c, nl.fxd || 0) > f.at)) return false;
    let hz = 0; try { hz = Object.values(JSON.parse(fs.readFileSync(path.join(dir, 'hz-pend.json'), 'utf8'))).filter(x => x && Date.now() - Number(x.at) < 10 * 60000).length; } catch {}
    if (F.length > 1 || as || hz) { doneMsg.add(mid); await say(jid, 'Yeh kis baat ka jawab hai? Usi paigham par reply mein 1 ya 2 likhein.'); return true; } return fxAns(f, ph, t0, jid, mid);
  }
  // wo list jis ke kuch label printer rukne se reh gaye
  async function adhoora(Ls) { for (const l of Ls.slice(0, 8)) if (fresh(l, 1)) for (const i of l.I) { if (!(i.n > 0) || !(i.j || []).length) continue; const J = await jobsOf(i); if (J.some(x => x.st === 'failed' || x.st === 'skipped') && !J.some(x => x.live) && nikle(J) < i.n) return l; } return null; }
  const liveL = async l => { for (const i of l ? l.I : []) if ((await jobsOf(i)).some(x => x.live && !x.cr)) return true; return false; };
  async function answer1({ P, tx, t0, qd, tq, X, ph, w, mid, jid }) {
    if (X && BAHAR.test(t0)) return false; let o = S.get(ph);
    if (X && !X.i) { doneMsg.add(mid); idleKick(); onReply(X, P, tx, qd, mid, jid, ph); return true; }   // khatam sawal / list / note par reply
    if (w.boss && !X && !qd && /^[12]$/.test(t0) && await fxLone(ph, t0, jid, mid, o)) return true;
    const ta = TA.get(ph); if (tq && tq !== ta) return false;
    if (ta && P && !X && now() - ta.at < LIVE && (tq || !(o && (o.askAt || 0) > ta.at && o.I.some(i => i.st === 'ask'))) && !P.code && !P.gal && !P.more && !P.ctn && !(P.n && P.n.length > 1)) {   // 'kis godam se?' ka jawab
      if (!tq && await busyKh(ph, ta.at)) return false; const k = P.g || (P.n && !P.nt ? P.n[0] : 0), stop = P.stop || P.nt || (P.n && P.n[0] === 0);
      if (stop && w.boss && !tq && !(P.n && /\d/.test(t0))) return false;
      if (!stop && k > 9) return false; doneMsg.add(mid); TA.delete(ph); save(); const la = LS.get(ta.l) || mine(ph)[0];
      if (stop) { if (la) await noNote(la, jid); else await say(jid, T.tNo); return true; } chain(ph, () => again(la, k, jid, 1, 1)); return true;
    }
    const Ls = mine(ph), nw = Ls[0] || null;   // nayi pehle
    if (qd && !tq && !X) { if (!Ls.length) return false; doneMsg.add(mid); await say(jid, T.tPl); return true; }   // kisi purane / anjaan paigham par reply 't' — andaze se kisi list ka note nahi
    if (!o && w.boss && !X && P && (P.n || P.t) && /\d|t/i.test(t0) && PK.has(ph)) { await within(PK.get(ph), 7000, 'tasveer').catch(() => {}); o = S.get(ph) || null; }   // malik ne tasveer ke foran baad number likha — PC abhi tasveer dekh raha hai
    if (!X && !o) return khali({ P, t0, ph, w, mid, jid, Ls, nw, qd });
    if (w.boss && !X && !(P && P.nt) && (!P || P.stop || P.gal || (P.n && !/\d/.test(t0)))) return false;   // malik / Mubeen ka 'cancel' / 'nahi' kisi aur kaam ka hai
    if (!X && await busyKh(ph, o.askAt || o.at)) return false;   // un se kharcha / payment ka sawal is ke BAAD poocha gaya
    const f = X ? X.i : o.I.find(i => i.st === 'ask') || null, tarteeb = fn => { const oo = o || S.get(ph); if (!oo) return fn(); const r = (oo.ch || Promise.resolve()).then(fn); oo.ch = r.catch(() => {}); return r; };   // ek ke baad ek — "12" phir foran "5"
    const phirPoocho = async () => { const q = o && S.get(ph) === o && o.I.find(i => i.st === 'ask'); if (q) await bata(jid, T.abKit(nmUr(q)), null, 0, q, ph); };
    if (!X && AGN.test(t0)) { const l = await adhoora(Ls); if (l) { doneMsg.add(mid); idleKick(); chain(ph, () => redo(l, ph, jid, l.I, mid)); return true; } }
    if (P && P.nt && !P.n) { doneMsg.add(mid); idleKick(); const d = !X && !(o && o.tn) && Ls.find(l => l.due); if (d) { chain(ph, () => noNote(d, jid)); return true; } if (o) { o.tn = 0; save(); } await bata(jid, f ? T.tNoA : T.tNo, null, 0, f, ph); return true; }
    if (P && P.nt && o) o.tn = 0;
    // album ke beech 'galat' = abhi likhi ginti (aakhri), agla sawal wahi rehta hai
    const akh = !X && o ? o.I.filter(i => i.st === 'done').sort((x, y) => (x.dn || 0) - (y.dn || 0)).pop() || null : null;
    if (akh && P && (P.gal || (P.fx && P.n))) { doneMsg.add(mid); idleKick(); if (P.gal) { o.gl = { i: akh, at: now() }; await bata(jid, T.galI(nmUr(akh)), null, 0, akh, ph); } else await tarteeb(async () => { if (P.t) tFlag(o, P); await fix(null, ph, jid, [akh], P.n, mid, { o }); await phirPoocho(); }); return true; }
    if (!X && o && o.gl && P && P.n && P.n.length === 1 && !P.all && !P.ctn && now() - o.gl.at < 2 * 60000) { const g = o.gl.i; o.gl = null; if (g.st === 'done') { doneMsg.add(mid); idleKick(); await tarteeb(async () => { if (P.t) tFlag(o, P); await fix(null, ph, jid, [g], P.n, mid, { o }); await phirPoocho(); }); return true; } }
    if (!P || P.gal || P.more || P.ctn || (P.fx && !X) || (P.code && X)) {   // samajh nahi aaya / ishara
      if (!X && (BAHAR.test(t0) || String(tx).length > 40 || (!P && (w.boss || !f)))) return false; doneMsg.add(mid); idleKick(); const h = 'q' + ((f && f.qid) || mid);
      if (P && P.ctn) { await bata(jid, f ? ctnTx(f, P) : T.hint, null, 0, f, ph); return true; } await hint(h, jid, T.hint, null, 0, f, ph); return true;
    }
    if (!X && !P.t && P.n && P.n.length === 2 && P.n[1] >= 100 && P.n[1] <= 105 && open(o).length < 2) return false;   // "23 100" = bahar jane ka code
    doneMsg.add(mid); idleKick(); return tarteeb(async () => X && P.n && P.n.length === 1 ? one(X.i, P, mid, jid, ph) : X && P.t && !P.n && X.o ? (tFlag(X.o, P), await bata(jid, P.tt ? T.nlOk : T.tOk, null, 0, X.i, ph), true) : X && !X.o ? (await bata(jid, P.stop ? T.none : T.hint, null, 0, P.stop ? null : X.i, ph), true) : many(o || S.get(ph), P, mid, jid));
  }
  // koi sawal khula nahi aur reply bhi nahi: akela 't' · '60 t' · 'note nahi' · akela number (3 min) · 'dobara' · code
  const BAS = /^(?:bas|bs|khatam|khtm|بس|ختم)$/;
  async function khali({ P, t0, ph, w, mid, jid, Ls, nw, qd }) {
    const zara = nw && !w.boss, ot = OT.get(ph) || 0, akhri = nw ? Math.max(nw.c || 0, nw.fxd || 0, nw.rk || 0) : 0, naya = nw && now() - akhri < 3 * 60000 && !(ot > akhri), abhi = now() - (FIN.get(ph) || 0) < 8000, hum = fn => { doneMsg.add(mid); idleKick(); chain(ph, fn); return true; };
    const kh = Ls.find(l => l.rk && l.dg && !l.tn && !l.due) || null, dl = Ls.find(l => l.due) || null;   // kh = ❌ jis ka jawab baqi · dl = note 20 s mein banne wala
    const lt = LATE.get(ph), n0 = P && P.n && P.n.length === 1 && !P.ctn && !P.all ? P.n[0] : -1; if (lt && n0 > 0 && (P.t || Number(w.c) !== n0) && now() - lt.at < 5 * 60000 && !(ot > lt.at) && lt.at >= akhri - 2000 && !await busyKh(ph, lt.at)) { doneMsg.add(mid); idleKick(); LATE.delete(ph); if (lt.n === 1) return one(lt.i, P, mid, jid, ph); await say(jid, T.late); return true; }   // waqt abhi guzra hai
    if (P && P.nt && !P.n) {   // 'note nahi chahiye'
      if (dl) return hum(() => noNote(dl, jid)); if (w.boss) return false; if (kh) return hum(() => noNote(kh, jid)); if (!naya) return false;
      return hum(() => nw.tn === 2 ? bata(jid, T.tFx, nw, 3) : nw.tn ? bata(jid, T.tIng, nw, 0) : noNote(nw, jid));
    }
    if (dl && dl === nw && P && !P.t && !(ot > akhri) && (P.stop || n0 === 0) && (!w.boss || P.hard || /\d/.test(t0))) {   // 20 s ke andar inkaar
      if (BAS.test(t0)) return hum(() => bata(jid, T.tBas, dl, dl.mrg ? 2 : 0)); if ((P.stop && !P.hard) || dl.mrg || (n0 === 0 && dl.I.length > 1)) return hum(() => noNote(dl, jid));
    }
    if (!w.boss && !P && !qd && (AGN.test(t0) || (HOG.test(t0) && now() - (PF.get(ph) || 0) < 30 * 60000))) {   // printer ruka tha / 'dobara'
      const l = await adhoora(Ls), agn = AGN.test(t0); if (l && !(kh && kh.rk > (PF.get(ph) || 0))) return hum(() => redo(l, ph, jid, l.I, mid)); if (agn && kh) return hum(() => again(kh, 0, jid)); if (agn && nw && fresh(nw)) return hum(() => redo(nw, ph, jid, nw.I, mid));
    }
    if (P && P.t && !P.code && Ls.length) {
      if (P.ctn) return hum(() => bata(jid, nw.I.length === 1 ? ctnTx(nw.I[0], P) : T.which, nw, 0, nw.I.length === 1 ? nw.I[0] : null, ph));
      if (!P.n) {
        const A = Ls.filter(l => !l.tn && actL(l)), D = A.filter(l => taazaL(l) && !l.nn), N = D.filter(l => !l.due), R = A.filter(l => l.rk && !l.due && fresh(l)), nn = A.find(l => l.nn && !l.due && fresh(l));
        if (N.length && D.length > 1) return hum(() => mergeL(D, P.g || 0, jid)); if (N.length) return hum(() => again(N[0], P.g || 0, jid)); if (D.length) return hum(() => again(D[0], P.g || 0, jid));
        if (R.length > 1) return hum(() => bata(jid, T.tTwo, { ph, id: '*' }, 0)); if (R.length) return hum(() => again(R[0], P.g || 0, jid)); if (nn) return hum(() => again(nn, P.g || 0, jid)); if (!nw.tn && !actL(nw) && fresh(nw)) return hum(() => say(jid, T.sab0));
        return hum(() => again(nw.tn || nw.due ? nw : null, P.g || 0, jid));
      }
      // '60 t': ❌ wali list agar wahi ginti PC ne batayi thi / us se pehle wali likhi, ya nayi list ka note pehle hi hai; warna sab se nayi list
      let l = nw; if (kh && kh !== nw && now() - kh.rk < LIVE) { const b = P.n.length === 1 ? P.n[0] : -1, hai = nw.tn || nw.due, th = b > 0 && b <= (kh.mx || 0), wohi = same(kh, P) && !same(nw, P); if ((b > 0 && b === kh.mx) || wohi || (th && hai)) l = kh; else if (th) return hum(() => bata(jid, T.tKis, { ph, id: '*' }, 0)); }
      if (!P.stop && now() - Math.max(l.at, l.fxd || 0, l.rk || 0) < (l.rk ? RUK : LIVE)) {
        const fk = l.rk && l.fk >= 0 ? l.I[l.fk] : null, only = l.rk || P.tt ? 1 : 0, op = { t: 1, g: P.g || 0, only }; if (same(l, P) && !l.tn && !l.due) return hum(() => again(l, P.g || 0, jid));
        if (P.all) return hum(() => fix(l, ph, jid, l.I, l.I.map(() => P.n[0]), mid, op)); if (P.n.length === l.I.length) return hum(() => fix(l, ph, jid, l.I, P.n, mid, op)); if (P.n.length === 1 && fk) return hum(() => fix(l, ph, jid, [fk], P.n, mid, op)); return hum(() => bata(jid, P.n.length === 1 ? T.which : T.many(l.I.length), l, 0));
      }
      if (!P.stop) return hum(() => hint('p' + nw.id, jid, T.tOld));
    }
    const n1 = P && P.n && P.n.length === 1 && !P.t && !P.ctn ? P.n[0] : -1, apna = n1 >= 0 && Number(w.c) === n1, dup = P && P.n && !P.nt && abhi && (P.n.join(' ') === LNUM.get(ph) || (nw && same(nw, P)));
    if (P && P.code && now() - (LB.get(ph) || 0) < LIVE) { doneMsg.add(mid); idleKick(); return many(sess(ph, jid), P, mid, jid); }   // tasveer saaf nahi thi — barcode ke hindse likh diye
    if (kh && kh === nw && now() - nw.rk < LIVE && !(ot > nw.rk) && n1 >= 0 && !apna && (n1 > 9 || !abhi) && !await busyKh(ph, nw.rk)) {   // ❌ ke baad akela number: godam ka number = us godam se, warna kam ginti ka note
      const G = ((await stock().catch(() => null)) || {}).G || { L: [] }, X = { la: nw, o: null, L: nw.I, g: 1 }; if (G.L.some(x => x.k === n1) || n1 === 0 || (nw.fk >= 0) || nw.I.filter(i => i.n > 0).length === 1) { doneMsg.add(mid); idleKick(); onReply(X, P, String(n1), mid, mid, jid, ph); return true; }
    }
    if (kh && kh !== nw && naya && n1 > 0 && n1 === kh.mx && !apna && !dup && now() - kh.rk < LIVE && !await busyKh(ph, akhri)) return hum(() => bata(jid, T.tKis, { ph, id: '*' }, 0));   // ❌ ka jawab ya nayi list ki durusti — andaza nahi
    if (n1 >= 0 && !qd && await shortCode(ph, w, n1, t0)) { doneMsg.add(mid); idleKick(); return many(sess(ph, jid), { code: t0 }, mid, jid); }   // v1.4: akela '49'
    if (n1 > 0 && !apna && (LB.get(ph) || 0) > akhri && now() - LB.get(ph) < 3 * 60000 && !(ot > LB.get(ph)) && !await busyKh(ph, LB.get(ph))) return hum(() => say(jid, T.no + '\n' + t0 + '\n\n' + T.cHint));   // 'saaf nahi' ke foran baad number, POS mein nahi
    if (dup && !(ot > akhri)) { doneMsg.add(mid); return true; }   // wohi ginti do dafa likh di — hazri ka code na bane
    if (!naya || !P) return !nw && abhi && P && P.n && !apna && !w.boss ? hum(() => say(jid, T.nai)) : false;
    if (P.stop && !(P.hard ? zara || dl === nw || await liveL(nw) : zara && !BAS.test(t0) && await liveL(nw))) return false; if (P.gal ? !zara : P.n ? !/\d/.test(t0) && w.boss : false) return false; if (await busyKh(ph, akhri)) return false;
    const n1i = nw.I.length === 1 ? nw.I[0] : null; if (P.gal) return hum(() => hint('g' + nw.id, jid, n1i ? T.gal : T.galS, nw, 0, n1i, ph)); if (P.more) return hum(() => bata(jid, T.aur, nw, 0, n1i, ph)); if (P.ctn) return hum(() => bata(jid, n1i ? ctnTx(n1i, P) : T.which, nw, 0, n1i, ph));
    if (P.stop) return hum(() => fix(nw, ph, jid, nw.I, nw.I.map(() => 0), mid)); if (!P.n || P.code) return false;
    if (n1 >= 0) { if (apna) return dl || abhi ? hum(() => bata(jid, T.apna(n1), nw, 0, n1i, ph)) : false; if (P.all || n1i) return hum(() => fix(nw, ph, jid, nw.I, nw.I.map(() => n1), mid, { nt: P.nt ? 1 : 0 })); return hum(() => bata(jid, T.which, nw, 0)); }
    if (P.n.length === nw.I.length && !(P.n.length === 2 && P.n[1] >= 100 && P.n[1] <= 105)) return hum(() => fix(nw, ph, jid, nw.I, P.n, mid)); return abhi ? hum(() => bata(jid, T.many(nw.I.length), nw, 0)) : false;
  }
  // v1.4: 'saaf nahi' ke 10 min ke andar bina reply likha chhota code — sirf jab POS mein ho, us ka apna hazri code na ho aur beech mein kisi aur ne sawal na poocha ho
  async function shortCode(ph, w, n, tx) { const at = LB.get(ph) || 0, f = FIN.get(ph) || 0, c = digits(tx).trim(); if (!at || now() - at > LIVE || !/^\d{1,4}$/.test(c) || Number(w.c) === n || (f > at && now() - f < 8000) || await busyKh(ph, at)) return false; const X = await stock().catch(() => null); return !!(X && find(X, c)); }
  async function badReply(m, tx, s, qd, mid) {
    const v = BQ.get(qd), ph = await numOf(m, s), w = who(ph); if (!w || v.ph !== ph) return false; if (doneMsg.has(mid)) return true;
    const jid = String((m.key && m.key.remoteJid) || ''), t = digits(tx).trim(), P = parse(tx, true), tn = P && P.t && (P.code || (P.n && P.n.length === 1)) ? { t: 1, ...(P.tt ? { tt: 1 } : {}), ...(P.g ? { g: P.g } : {}) } : {};
    const code = tn.t ? (/^\d+/.exec(t) || [''])[0] : t.replace(/^(?:code|kod|کوڈ)\s*[:#-]?\s*/i, '');
    if (/^\d{1,3}\s*[-–_./]\s*\d{3}$/.test(t)) return false;   // '23-100' = bahar jana (hazri)
    if (P && (P.stop || (P.n && P.n.length === 1 && P.n[0] === 0)) && !(P.n && /\d/.test(t))) { doneMsg.add(mid); await say(jid, T.none); return true; }
    doneMsg.add(mid); idleKick();
    if (!/^[0-9A-Za-z][0-9A-Za-z-]{0,19}$/.test(code) || !/\d/.test(code) || isTag(code)) { BQ.set(await say(jid, T.cHint) || mid, v); save(); return true; }
    const o = sess(ph, jid), run = () => many(o, { code, ...tn }, mid, jid); const r = (o.ch || Promise.resolve()).then(run); o.ch = r.catch(() => {}); return r;
  }
  async function one(i, P, mid, jid, ph) {   // khule / waqt guzre sawal par number = sirf wahi item
    const o = S.get(ph), n = P.n[0], hai = o && o.I.includes(i), nl = P.tt ? 1 : 0; if (P.t && hai) tFlag(o, P); if (n > hadd(P)) { await bata(jid, nl ? T.bigT : T.big, null, 0, i, ph); return true; }
    if (hai) { if (i.st === 'skip') i.st = 'ask'; await apply(o, i, n, mid, 0, nl); save(); await pump(o); return true; }
    i.st = 'new'; i.j = i.j || []; await apply({ ph, jid }, i, n, mid, 0, nl); if (i.st === 'done') { const la = newL(ph, jid, [i]), t = P.t ? planTx(la, P.g || 0) : ''; FIN.set(ph, now()); reg(await say(jid, `${nl ? T.nl1(nmUr(i), n) : T.one(nmUr(i), n)}${t ? '\n\n' + t : ''}\n\n${nl ? T.nlX : T.fx1}`), la, 0); } else if (!n) await say(jid, T.none); save(); return true;   // waqt guzra hua sawal
  }
  async function many(o, P, mid, jid) {
    if (!o || S.get(o.ph) !== o) return true; const L = open(o), Wt = o.P.filter(p => p.st === 'wait').length + missing(o);
    if (P.stop) { for (const i of L) i.st = 'skip'; for (const p of o.P) if (p.st === 'wait') p.st = 'chhora'; o.alb.clear(); await finish(o, 1); return true; }
    const q0 = L.find(i => i.st === 'ask') || null; if (P.t) { tFlag(o, P); if (!P.n && !P.code) { await bata(jid, P.tt ? T.nlOk : T.tOk, null, 0, q0, o.ph); return true; } } const nl = P.tt ? 1 : 0;
    if (P.code) { const f = find(await stock(), P.code) || find(await stock(true), P.code); if (!f) { await badSay(o.ph, jid, T.no + '\n' + P.code + '\n\n' + T.cHint); if (!o.I.length && !o.P.length) S.delete(o.ph); return true; } LB.delete(o.ph); addItems(o, [f], (o.seq = (o.seq || 0) + 1000), mid, 'pc'); save(); await pump(o); return true; }
    const N = P.n; if (N.some(n => n > hadd(P))) { await bata(jid, nl ? T.bigT : T.big, null, 0, q0, o.ph); return true; }
    if (!q0 && N.length === 1 && !P.all) {   // sawal se pehle hi number: us tasveer ka jis ka number abhi nahi aaya (ek hi ho)
      const nayi = p => o.I.filter(i => i.pid === p.id && i.st === 'new' && !i.pre), B1 = o.P.filter(p => !p.alb && !p.pre && (p.st === 'wait' || nayi(p).length)), p = B1.length === 1 ? B1[0] : null, y = p && p.st !== 'wait' ? nayi(p) : [];
      if (p && (p.st === 'wait' || (y.length === 1 && y[0].by === 'pc'))) { p.pre = { n: N[0], mid, nl }; if (y.length) y[0].pre = p.pre; later(o, 300); return true; }
    }
    if (!q0) { if (L.length || Wt || o.busy) { o.pre = { n: N, mid, nl, ...(P.all ? { all: 1 } : {}) }; later(o, 300); } return true; }   // sawal se pehle hi number likh diya
    if (N.length === 1 && !P.all) { await apply(o, L.find(x => x.st === 'ask'), N[0], mid, 0, nl); save(); await pump(o); return true; }
    for (let t = 0; t < 20 && (o.P.some(p => p.st === 'wait') || missing(o)); t++) await new Promise(r => setTimeout(r, 500));
    if (P.all) { const A = open(o); for (let q = 0; q < A.length; q++) await apply(o, A[q], N[0], mid, q, nl); save(); await pump(o); return true; }
    const L2 = open(o), slot = [...L2, ...o.P.filter(p => p.st === 'bad').map(p => ({ ord: p.ord, bad: 1 }))].sort((a, b) => a.ord - b.ord);
    const use = N.length <= L2.length ? L2.slice(0, N.length) : N.length === slot.length ? slot : null; if (!use) { await bata(jid, T.many(L2.length), null, 0, L2.find(i => i.st === 'ask') || null, o.ph); return true; }
    for (let q = 0; q < use.length; q++) if (!use[q].bad) await apply(o, use[q], N[q], mid, q, nl); save(); await pump(o); return true;
  }
  try { EK = require('./ek-parchi.js')({ biz, log, say, num: numOf, who, parse, AGN, LS, S, Q, BQ, MS, TA, doneMsg, rootL, nmUr, save, dueSoon, sock, now, tick, tnOf, init: ekD, haan: t => YES.test(t) || HOG.test(t), ruk: ph => PF.get(ph) || 0 }); } catch (e) { log('⚠️ ek-parchi.js nahi chala: ' + e.message); }
  // ---------- 🖨 printer ka haal + waqt khatam ----------
  let tBusy = false; const warned = new Map();
  async function warn(w, t, g = 0) { const k = w.jid; if (now() - (warned.get(k) || 0) < 5 * 60000) return; warned.set(k, now()); const x = ofJob(w.id); if (g) PF.set(w.ph, now()); await bata(w.jid, t, x.la, g, x.i, w.ph); }
  async function watchTick() {
    const A = [...WATCH.values()].filter(w => !w.nx || now() >= w.nx); if (!A.length) return; const sn = await biz.firestore.getAll(...A.map(w => JOBS.doc(w.id))); let ch = 0, run = null;
    for (let i = 0; i < A.length; i++) { const w = A[i], d = sn[i].exists ? sn[i].data() || {} : null, st = d && d.status, drop = () => { WATCH.delete(w.id); ch = 1; };
      if (st === 'done') { if (!w.k && d.tm && d.tm.k >= 0) { tzPut('p', d.tm.k); push(); } w.k = (w.k || 0) + 1; if (w.k > 2) drop(); else { w.nx = now() + (w.k === 1 ? 165 : 480) * 1000; ch = 1; } continue; }   // v1.6: 'chhap gaye' ke baad bhi label printer ki line mein phans sakta hai (label-line 2 / 10 min mein hata kar 'failed' likhta hai) = do dafa aur dekho, larke ko batao
      if (!d || st === 'cancelled') { drop(); continue; }
      if (st === 'failed' || st === 'skipped') { drop(); log(`🏷 label nahi nikla: ${String(d.error || '').slice(0, 90)}`); warned.delete(w.jid); await warn(w, `${T.prn}\n${w.nm}: ${Number(d.sent) || 0} / ${w.n}\n\n${T.dob}`, 4); continue; }
      if (d.stuck) { await warn(w, T.prn + '\n' + T.khud); if (now() - w.at > 20 * 60000) drop(); continue; }
      if (st === 'new' && now() - w.at > 90000) { if (run === null) { const q = await JOBS.where('status', '==', 'printing').limit(1).get().catch(() => null); run = !!(q && !q.empty); } if (!run) { await warn(w, T.off + '\n' + T.khud); drop(); } }
      if (now() - w.at > 30 * 60000) drop(); }
    if (ch) save();
  }
  async function tickAll() {
    if (tBusy) return; tBusy = true; try {
      if (W && !wait.size && now() - idle > 10 * 60000) { const x = W; W = null; try { await x.terminate(); } catch {} }
      for (const o of [...S.values()]) {
        if (o.lost && sock()) { o.lost = 0; await say(o.jid, T.again); if (!open(o).length) { S.delete(o.ph); save(); continue; } }
        if (!o.busy && !o.t && sock() && open(o).length && !o.I.some(i => i.st === 'ask' || i.st === 'busy')) pump(o);
        if (!o.busy && !o.P.some(p => p.st === 'wait' && now() - p.at < 3 * 60000) && now() - (o.askAt || o.last || o.at) > LIVE) { const D = o.I.filter(i => i.st === 'done'), U = open(o); if (U.length) LATE.set(o.ph, { at: now(), n: U.length, i: U[0] }); S.delete(o.ph); const la = D.length ? newL(o.ph, o.jid, D) : null; save(); reg(await say(o.jid, (D.length ? hoL(D) + '\n\n' : '') + T.late + (o.tn && D.length ? '\n\n' + T.tHint : '')), U.length ? null : la, 0, !la && U.length === 1 ? U[0] : null, o.ph); }
      }
      for (const [k, v] of LATE) if (now() - v.at > LIVE) LATE.delete(k); for (const [k, v] of FX) if (now() - v.at > 7 * DAY) FX.delete(k);
      for (const M of [LB, FIN, OT, PF]) for (const [k, t] of M) if (now() - t > LIVE) M.delete(k);
      for (const [k, v] of BQ) if (now() - v.at > RUK) BQ.delete(k);
      for (const [k, v] of TA) if (now() - v.at > LIVE) TA.delete(k); for (const [k, v] of MS) if (now() - v.at > DAY) MS.delete(k); for (const [k, v] of LS) if (now() - Math.max(v.c || 0, v.at || 0) > DAY) LS.delete(k);
      await watchTick(); tnSoon(); dueSoon();
    } catch (e) { log('⚠️ label tick: ' + ((e && e.message) || e)); } finally { tBusy = false; } }
  let stAt = 0, stT = null; function push(f) { const go = () => { stT = null; stAt = now(); BA.doc('lblWaSt').set({ at: now(), v: VERS, rd: npmBusy ? 'install' : haveMods() || reader ? 'ok' : rd, err: rdErr, gd: JSON.stringify(((STK && STK.G) || { L: [] }).L.map(x => ({ b: x.b, n: x.n }))), ai: aiDay === dayOf() ? aiN : 0, tz: JSON.stringify(TZ), j: JSON.stringify(hist.slice(-40)) }).catch(() => {}); }; if (f || now() - stAt > 15000) return go(); if (!stT) stT = setTimeout(go, 15000); }
  if (tick) { setInterval(tickAll, 10000); setInterval(() => push(true), 10 * 60000); setTimeout(() => { if (!reader && !haveMods()) install(); tnSoon(); stock().catch(() => {}).then(() => push(true)); }, 20000); }
  if (tick) dueSoon();
  const ekS = t => { const r = EK && EK.pull(t); return r && !r.plus ? r : null; };
  return { ver: VERS, ek: EK, offP: p => cfg.off.has(String(p || '')), who, take, peek, late: LIVE, tsOf, album, answer, own, isNum: t => { const e = ekS(t); if (e && !e.rest) return true; const p = parse(e ? e.rest : String(t || ''), false); if (e) t = e.rest; return !!(p && !p.code && ((p.n && p.n.length === 1 && /\d/.test(digits(t))) || p.t)); }, tick: tickAll, isCap: t => /\b(?:bar\s*-?\s*codes?|labels?|lables?)\b|بارکوڈ|لیبل/i.test(String(t || '')), _: { S, Q, WATCH, LS, MS, TA, TW, BQ, LB, FX, OT, LATE, PK, PF, dueTick, busy: () => CH.size > 0 || TW.size > 0, idle: async () => { for (let k = 0; k < 50 && CH.size; k++) await Promise.all([...CH.values()]); }, tnTick, tnLines, stock, parse, resolve, push, cfg: () => cfg } };
};
module.exports.parse = parse; module.exports.isTag = isTag; module.exports.nmLike = nmLike; module.exports.aiFits = aiFits; module.exports.eanOk = eanOk; module.exports.T = T; module.exports.qUr = qUr; module.exports.digits = digits;
