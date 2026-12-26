// =========================================================
//  kh-wa.js  v1.0 (2026-11-12) — 🔢 KHARCHA WHATSAPP SE (wa-parchi.js + wa-out.js dono isay istemal karte hain)
//  Malik (12 Nov 2026): "har kharcha account ko number do 001 002 … · WhatsApp se connect · main ya Mubeen apni chat mein likhein
//    '001 Imran ne paisa liya -4900' to Daily Sale mein lag jaye aur kharcha account mein bhi · sirf akhrajat (wasooli nahi) ·
//    mazeed number bhi add kar sakein (Sonu, Bilal Ali) · meri / Mubeen ki chat mein ya business WhatsApp par — sab chale · hadd nahi".
//  Kaam: paigham "<3 hindse> <likhai> <raqam>" → blueKhata entry {kind payment, partyId = us number ka KHARCHA khata, dailyIncluded true}
//    (aage pos-khata-sync khud POS voucher + parchi banata hai — jaisa app ki entry par) → jawab waOut se (dukan ka Business number).
//  Hifazat: sirf ijazat wale number (blueAccess/khWa.allow + malik / Mubeen = waParchi prFrom / prTo) · sirf jo paigham 3 hindson se shuru ho
//    (baqi paigham na parhe, na log) · ek paigham = ek pakki entry id (dobara nahi lagta) · 10 min se purana nahi lagta · "cancel" reply = wapas.
//  v1.2 (12 Nov, malik: 'payment li / di / transfer bhi WhatsApp se, sab parties · naam likhein, system app ke naam 1-2-3 bheje, hum number chunein ·
//    1 li · 2 di · 3 transfer (pehli se doosri) · li / di default Daily Sale mein, "no" = nahi · sirf parties (bank nahi) · jo numbers jure hain sab'):
//    '1 Imran chokar 5000' -> blueAccess/khPend[number] (10 min) + naam ki list -> jawab '1' (transfer '1 2') -> entry wk<msgid> / transfer-wk<msgid>-out|in.
//    Bina number ke jawab kuch nahi lagta. Naam ki talaash dhoond.mjs smartFind (AI nahi).
//  v1.3 (12 Nov shaam, malik: 'pehle customer ka naam likhein to naam ki suggestion aaye · 1-2-3 (kaam) select karne ke baad · PDF report + print + baqaya ·
//    cancel SIRF malik · "Reports" likhein to kal wali reports 1-2-3'): Business number ki chat mein sirf NAAM -> list (stg n) -> number -> baqaya + kaam ka menu (stg m)
//    -> '1 5000' li · '2 5000' di · '3 5000 Aslam' transfer (stg t: doosre naam ki list) · '4' PDF (waOut doc) · '5' thermal print (khataPrints -> pos-khata-sync).
//    'reports' (sirf malik) -> menu (stg r) -> reportConfig {reportNow, waOnly} -> raat-report v1.6. PDF / print = aakhri 30 din. Baqaya ka formula = app runningOf (skipsBal + cashPays).
//  Number: blueAccess/khNum {m: {partyId: n}} — malik ki app deti hai. AI NAHI. SQL nahi (POS ko yeh file kabhi nahi chhooti).
// =========================================================
const VER = '1.26';   // v1.26 (26 Dec): 'reports' -> 10 mein 🧮 ghee / tel aage ka tajziya (tel-tajziya.js) · v1.25 (25 Dec): 💵 cash purchase 25 Dec se khate mein foran payment (bill juri na ho tab bhi) · v1.24 (25 Dec): ag.skipsBal (dimagh ka 'kis se kitna lena' app jaisa) · v1.23 (24 Dec): madadgar (wa-agent v1.3) se kharcha ki entry — mkKhar / sameToday / undoKh / codes   // v1.22 (22 Dec): 'reports' 10 ke upar 🛢 tel ki local list + andaza (oil-rate.js, Urdu)   // v1.21 (22 Dec, malik: 'mandi ki khabar bhi reports wale mein add kar do'): 'reports' menu 10 = 📈 Mandi ki khabar — SIRF malik; mandi-wa latest() (isi PC ka C:\khata-sync\mandi folder) se foran, id rp-mk-q… = reply 'print' thermal bhi ·   // v1.20 (21 Dec): ⇄ ag.mkTransfer + ag.undoTr — wa-agent (madadgar) ka transfer, malik ke ": ok" ke baad ·   // v1.19 (21 Dec): 🤖 ag = khate / baqaye ka hisaab wa-agent.js (":" madadgar) ko — kh-wa ka apna kaam wahi ·   // v1.18 (1 Dec raat, malik: 'ginti ki PDF ko WhatsApp ke reports mein add karo — Stock report'): 'reports' menu 9 = 📋 Stock report (aaj ki ginti PDF) — SIRF malik + blueAccess/rozWa.to wale (larke system stock na dekhein) -> rozWa.wr {at, p} -> ginti-wa v1.1 (auto-backup) sirf usi ko.   // v1.17 (1 Dec raat): 📶 PC hotspot par = 'video' / waqt ki video ke ⏳ jawab mein saaf likha 'WiFi aate hi aayegi' (wa-out videos rokta hai).   // v1.16 (23 Nov): billClip.rkd 1 se kam = ghante (0.125 = 3 ghante) — waqt ki video sirf utni purani. // v1.15 (20 Nov): recording ke din billClip.rkd (default 10) — setting ab Settings → 🖥️ PC scripts → 💽 Recording kahan.
const NM = (() => { try { return require('./net-mode.js'); } catch (e) { return { hs: () => false }; } })();
const hsNote = () => { try { return NM.hs() ? '\n📱 PC abhi hotspot par hai — video dukan ka WiFi aate hi aayegi.' : ''; } catch { return ''; } };   // v1.17
// v1.14 (pehle):   // v1.14 (20 Nov, malik ne '11:06 SE 7 minute ki' likha — jawab hi nahi aaya): waqt ab tParse — '11:06 se 7 minute (ki / tak)' · 'kal 3:45' · 'X se Y'; camera chunne ke baad waqt jaisa kuch bhi likha samajh na aaye = madad ka jawab (khamosh nahi); recording 2 din (billClip.rkh).
// v1.13 (pehle):   // v1.13 (20 Nov, malik: 'WhatsApp par time ka clip — live ke andar · hum time likhein, us waqt ki video'): 🕒 live → camera → 8 Waqt ki video (ya seedha 3:45 · 3:45 5 · 3:40-3:50 · live 3 3:45) → billClipWa {kind live, f0, f1} → bill-clip v2.14 recording se. ⏺ recording ab 9.
// v1.12 (pehle):   // v1.12 (19 Nov, malik: 'live likhein to aage camera ke naam khud aa jayein · phir number · 30 sec … 30 min · tarteeb se · mazeed cameras · recording chalu'): 📹 'live' (sirf malik / Mubeen) -> camera list (billClipPc.cams) -> number -> 📸 / 30 sec … 30 min / ⏺ recording (sirf malik) -> billClipWa lv<w> {kind 'live'} (bill-clip v2.10) · 'live 3 4' = seedha
// v1.11 (pehle):   // v1.11 (18 Nov, malik: 'bill number likhein to us ki video hamare aur Mubeen ke WhatsApp par full speed se'): 🎥 'video 138841' (sirf malik / Mubeen) -> billClipWa wv-<paigham> {src wa} -> bill-clip v2.8 video bana kar dono ko (wa-out v1.27)     // v1.10 (15 Nov): reports menu 8 = 📦 Maal khatam hone wala (sirf maangne par, raat-report v2.2 khSend)   // v1.9 (15 Nov, malik: 'jitne bhi code hain reports mein shamil karein — number dabane par sab code aayein · reports mein nafa ke ilawa sab (jure number bhi) · nafa sirf mujhe'): 'reports' / 'hazri' ab har jure number ko (report usi ko — reportConfig.waFor, raat-report v2.1), 3 Profit / 4 Teeno SIRF malik; 6 Udhaar · 7 Sab codes (codesTxt)   // v1.8 (14 Nov, malik: 'tafseel ke baghair entry nahi banni chahiye — WhatsApp wali par tafseel nahi aa rahi'): kharcha / payment li / di mein tafseel na ho to entry se PEHLE sawal (khPend stg 'f', 10 min) — jawab = tafseel, phir entry. Transfer par nahi.
// v1.7:   // v1.7 (14 Nov): 👥 'hazri' (sirf malik) -> reportConfig {reportNow, waOnly 'h'} -> raat-report v1.7; 'reports' menu mein 5 Hazri   // v1.6 (13 Nov, malik: 'reminder din mein 1 baje, 3 baje, sham 5 baje aana chahiye'): REM_HOURS 13 · 15 · 17 (11 baje wala hata)
// v1.5:   // v1.5 (13 Nov): 🔔 WhatsApp reminder — 'reminder <likhai> / kal se' · 'all reminder show' · '3 off' · 'reminder off'; roz 11 baje, jab tak off na ho; har number ka apna (malik, Mubeen)
// v1.4:   // v1.4 (13 Nov, malik: 'WhatsApp wali entry ke print par narration mein party ka naam nahi aata'): note = '<khata naam> - <likhai> - WhatsApp <kis ne>' (parchi Tafseel, POS voucher, khata / Daily ki line — sab jagah naam)   // v1.1: who() bahar (Business inbox ki ijazat isi list se)
const pad3 = n => String(n).padStart(3, '0');
const rsT = v => 'Rs ' + Math.round(Number(v) || 0).toLocaleString('en-PK');
function normPh(x) {
  let d = String(x || '').split('@')[0].split(':')[0].replace(/\D/g, '');
  if (d.startsWith('00')) d = d.slice(2);
  if (d.length === 12 && d.startsWith('92')) d = '0' + d.slice(2); else if (d.length === 10 && d.startsWith('3')) d = '0' + d;
  return d;
}
const CANCEL_RE = /^\s*(cancel|wapas|hatao|hata do)\s*[.!]*\s*$/i;
const PICK_RE = /^\s*(\d{1,2})(?:[\s,\-]+(\d{1,2}))?\s*$/, P2_RE = /^\s*([123])(?!\d)[\s:.\-]+(\S.*)$/;
const HZ_RE = /^\s*ha[zj]i?r[iy]\s*(report)?\s*$/i;
const VID_RE = /^\s*(?:video|vedio|vidio|vidyo|vdo|vid)\s*(?:bill)?\s*#?\s*(\d{3,12})\s*$/i;   // v1.11: 🎥 bill ki video
const LIVE_RE = /^\s*(?:live|lyv|laiv|liv)\s*(?:(\d{1,2})(?:[\s,.\-]+(\d{1,2}))?)?\s*[.!]*\s*$/i;
// v1.13: 🕒 waqt — '3:45' · '3.45 pm' · '15:45' · '3:45 5' (5 min) · '3:40-3:50' · 'live 3 3:45'
// v1.14: waqt ka parser (regex ki jagah) — '3:45' · '3.45 pm' · '15:45' · '3:45 5' · '3:45 se 5 minute (ki / tak)' · '3:40-3:50' · '3:40 se 3:50' · 'kal 3:45'
const T_ = '(\\d{1,2})[:.](\\d{2})\\s*(am|pm)?', SE_ = '(?:-|–|se|sy|sai|say|to|from)';
const TR2 = new RegExp('^' + T_ + '\\s*' + SE_ + '\\s*' + T_ + '$'), TRN = new RegExp('^' + T_ + '\\s*(?:' + SE_ + '\\s*)?(\\d{1,2})\\s*(?:m|mn|min|mins|mint|mnt|minat|minit|minute|minutes)?$'), TR1 = new RegExp('^' + T_ + '$');
function tParse(text) {
  let t = String(text || '').toLowerCase().replace(/[.!?،,]+\s*$/, '').replace(/\s+/g, ' ').trim(); if (!t || t.length > 50) return null;
  let kal = false; if (/(^|\s)(kal|kl|kall|yesterday)(\s|$)/.test(t)) { kal = true; t = t.replace(/(^|\s)(kal|kl|kall|yesterday)(?=\s|$)/g, ' '); }
  let dp = ''; if (/(^|\s)(subah|subha|sobah|sbh|morning)(\s|$)/.test(t)) dp = 'am'; else if (/(^|\s)(dopahar|dopehar|dupehar|shaam|sham|evening|raat|rat)(\s|$)/.test(t)) dp = 'pm';   // 'subah 11:06' / 'shaam 5:10'
  t = t.replace(/(^|\s)(ki|ka|ke|tak|tk|video|clip|bje|baje|bajay|wali|wala|subah|subha|sobah|sbh|morning|dopahar|dopehar|dupehar|shaam|sham|evening|raat|rat)(?=\s|$)/g, ' ').replace(/\s+/g, ' ').trim();
  let m = TR2.exec(t); if (m) return { h: m[1], m: m[2], ap: m[3] || dp, h2: m[4], m2: m[5], ap2: m[6] || (m[3] ? '' : dp), kal };
  m = TRN.exec(t); if (m) return { h: m[1], m: m[2], ap: m[3] || dp, mn: m[4], kal };
  m = TR1.exec(t); if (m) return { h: m[1], m: m[2], ap: m[3] || dp, kal };
  return null;
}
const isT = t => !!tParse(t), looksT = t => { t = String(t || ''); return t.length <= 50 && /\d{1,2}[:.]\d{2}/.test(t); };
const LIVE_T_RE = /^\s*(?:live|lyv|laiv|liv)\s+(\d{1,2})\s+(.*\d[:.]\d.*)$/i;   // v1.12: 📹 live camera
const REP_RE = /^\s*reports?\s*$/i, STG_RE = /^\s*([1-5])(?!\d)(?:[\s:.\-]+(.*))?$/;
const STOP = new Set('start,started,shuru,print,printauto,autoprint,auto,cancel,wapas,hatao,ok,okay,okey,yes,no,nahi,ji,jee,han,haan,hello,hi,hey,salam,slam,aoa,theek,thek,thik,thanks,thank,shukria,shukriya,done,test,acha,achha,bill,parchi,report,reports,kal,aaj,abhi,bhej,bhejo,kya,kia,hai,ha,g'.split(','));
// sirf naam jaisa chhota paigham (Business number ki chat): 1-4 lafz, hindsa nahi, aam lafz nahi
const looksName = t => { t = String(t || '').trim(); if (t.length < 3 || t.length > 40 || /[0-9?!@#:\/\\\n]/.test(t)) return false; const w = t.toLowerCase().split(/\s+/); return w.length <= 4 && !w.some(x => STOP.has(x.replace(/[^a-z]/g, ''))) && /[a-z\u0600-\u06ff]{3}/i.test(t); };
const REM_RE = /^\s*(all\s+)?(reminders?|remainders?)(?![a-z])/i, OFF_RE = /^\s*(\d{1,3})\s+off\s*[.!]*\s*$/i;
const looks = t => { t = String(t || ''); return /^\s*\d{3}(?!\d)/.test(t) || VID_RE.test(t) || LIVE_RE.test(t) || (LIVE_T_RE.test(t) && isT(LIVE_T_RE.exec(t)[2])) || REM_RE.test(t) || OFF_RE.test(t) || CANCEL_RE.test(t) || PICK_RE.test(t) || REP_RE.test(t) || (P2_RE.test(t) && !/print/i.test(t)); };
// '1 Imran chokar 5000 [no]' · '3 Imran 5000 Aslam' -> { k, a, b, amt, daily, note }
function parse2(text) {
  let t = String(text || '').replace(/\s+/g, ' ').trim(); const m = P2_RE.exec(t); if (!m || /print/i.test(t)) return null;
  const k = Number(m[1]); let rest = m[2].trim(), daily = true;
  if (/(^|\s)(no|nahi|nhi)(\s|$)/i.test(rest)) { daily = false; rest = rest.replace(/(^|\s)(no|nahi|nhi)(?=\s|$)/ig, ' ').replace(/\s+/g, ' ').trim(); }
  const all = [...rest.matchAll(/(?:^|\s)(\d[\d,]*(?:\.\d+)?)(?=\s|$)/g)]; if (!all.length) return { k, a: rest, b: '', amt: 0, daily, note: '' };
  const hit = k === 3 ? all[0] : all[all.length - 1], amt = Number(hit[1].replace(/,/g, '')), i0 = hit.index, i1 = hit.index + hit[0].length;
  const cl = x => x.replace(/(^|\s)(rs\.?|rupay|rupees|rupaye)(?=\s|$)/ig, ' ').replace(/[>→\-]+/g, ' ').replace(/\s+/g, ' ').trim();
  const a = cl(rest.slice(0, i0)), tail = cl(rest.slice(i1));
  return { k, a, b: k === 3 ? tail : '', amt: Number.isFinite(amt) && amt > 0 ? amt : 0, daily: k === 3 ? false : daily, note: k === 3 ? '' : tail };
}
function parse(text) {
  const t = String(text || '').replace(/\s+/g, ' ').trim(), m = /^(\d{3})(?!\d)[\s:.\-]*(.*)$/.exec(t); if (!m) return null;
  const rest = m[2], all = [...rest.matchAll(/\d[\d,]*(?:\.\d+)?/g)]; if (!all.length) return { code: m[1], amt: 0, note: rest.trim() };
  const last = all[all.length - 1], amt = Number(last[0].replace(/,/g, ''));
  let note = rest.slice(0, last.index) + ' ' + rest.slice(last.index + last[0].length);
  note = note.replace(/\s+/g, ' ').trim().replace(/(^|\s)(rs\.?|rupay|rupees|rupaye)\s*$/i, '').replace(/\s*[-−–+=:\/]+\s*$/, '').replace(/(^|\s)(rs\.?|rupay|rupees|rupaye)\s*$/i, '').trim();
  return { code: m[1], amt: Number.isFinite(amt) && amt > 0 ? amt : 0, note };
}
// saada text PDF (Courier, A4) — bahar ki library nahi. lines: [{t, b (mota), z (size)}]
function pdfMake(lines) {
  const esc = x => String(x == null ? '' : x).replace(/[^\x20-\x7e]/g, '').replace(/([\\()])/g, '\\$1');
  const pages = []; let cur = [], y = 806;
  for (const L of lines) { const z = L.z || 9, lead = z + 3; if (y - lead < 36) { pages.push(cur); cur = []; y = 806; } y -= lead; cur.push(`BT /${L.b ? 'F2' : 'F1'} ${z} Tf 28 ${y} Td (${esc(L.t)}) Tj ET`); }
  pages.push(cur);
  const objs = [], add = x => { objs.push(x); return objs.length; };
  add('<< /Type /Catalog /Pages 2 0 R >>'); add('');
  const f1 = add('<< /Type /Font /Subtype /Type1 /BaseFont /Courier /Encoding /WinAnsiEncoding >>'), f2 = add('<< /Type /Font /Subtype /Type1 /BaseFont /Courier-Bold /Encoding /WinAnsiEncoding >>'), kids = [];
  for (const p of pages) { const st = p.join('\n'), c = add(`<< /Length ${Buffer.byteLength(st)} >>\nstream\n${st}\nendstream`); kids.push(add(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 ${f1} 0 R /F2 ${f2} 0 R >> >> /Contents ${c} 0 R >>`)); }
  objs[1] = `<< /Type /Pages /Kids [${kids.map(k => k + ' 0 R').join(' ')}] /Count ${kids.length} >>`;
  let out = '%PDF-1.4\n'; const off = [];
  objs.forEach((x, i) => { off.push(Buffer.byteLength(out)); out += `${i + 1} 0 obj\n${x}\nendobj\n`; });
  const xr = Buffer.byteLength(out);
  out += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n` + off.map(n => String(n).padStart(10, '0') + ' 00000 n \n').join('') + `trailer\n<< /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${xr}\n%%EOF\n`;
  return Buffer.from(out, 'latin1');
}
function make({ biz, log = () => {} }) {
  const BA = biz.collection('blueAccess'), KH = biz.collection('blueKhata'), Q = biz.collection('waOut');
  let cfg = { on: true, allow: [] }, num = {}, base = { prFrom: ['03450412515'], prTo: ['03462901193'] };
  const watch = (id, fn) => { try { BA.doc(id).onSnapshot(s => { try { fn(s.exists ? s.data() || {} : {}); } catch {} }, e => log('kh-wa ' + id + ': ' + e.message)); } catch (e) { log('kh-wa ' + id + ': ' + e.message); } };
  watch('khWa', d => { cfg = { on: d.on !== false, allow: Array.isArray(d.allow) ? d.allow.map(a => ({ n: String((a && a.n) || '').slice(0, 30), p: normPh(a && a.p) })).filter(a => a.p) : [] }; });
  watch('khNum', d => { num = (d && d.m) || {}; });
  watch('waParchi', d => { base = { prFrom: Array.isArray(d.prFrom) && d.prFrom.length ? d.prFrom.map(normPh) : base.prFrom, prTo: Array.isArray(d.prTo) && d.prTo.length ? d.prTo.map(normPh) : base.prTo }; });
  const who = ph => { const a = cfg.allow.find(x => x.p === ph); if (a) return a.n || ph; if (base.prFrom.includes(ph)) return 'Malik'; if (base.prTo.includes(ph)) return 'Mubeen'; return ''; };
  const isMalik = ph => base.prFrom.includes(ph);
  const gintiOk = async ph => { if (isMalik(ph)) return true; try { const d = (await BA.doc('rozWa').get()).data() || {}; return (Array.isArray(d.to) ? d.to : []).some(x => normPh(x && x.p) === ph); } catch { return false; } };   // v1.18: 9 Stock report
  const today = () => new Date(Date.now() + 5 * 3600000).toISOString().slice(0, 10);
  async function say(to, id, txt, ke, extra) { try { await Q.doc(id).create({ st: 'new', at: Date.now(), to, nm: who(to) || 'Kharcha', kind: 'rem', eid: id, txt, ...(ke ? { ke } : {}), ...(extra || {}) }); } catch (e) { if (!/already exists/i.test(String(e.message || e))) log('kh-wa jawab: ' + e.message); } }
  const clean = w => String(w || '').replace(/[^A-Za-z0-9]/g, '').slice(0, 40);
  // v1.2: parties (sirf pehle 1/2/3 hukum par sunna shuru) + smart naam talaash
  let PT = null, ptReady = null, DH = null;
  const parties = () => ptReady || (ptReady = new Promise(res => { PT = new Map(); let first = true; const done = () => { if (first) { first = false; res(); } };
    try { KH.where('type', '==', 'party').onSnapshot(sn => { sn.docChanges().forEach(ch => { if (ch.type === 'removed') PT.delete(ch.doc.id); else PT.set(ch.doc.id, { ...(ch.doc.data() || {}), id: ch.doc.id }); }); done(); }, e => { log('kh-wa parties: ' + e.message); ptReady = null; done(); }); } catch (e) { log('kh-wa parties: ' + e.message); ptReady = null; done(); }
    setTimeout(done, 20000); }));
  const okParty = p => p && !p.deleted && p.type === 'party' && !p.bank && p.active !== false && String(p.name || '').trim();
  async function find(q, not, strict) {
    await parties(); if (!DH) DH = await import(require('url').pathToFileURL(require('path').join(__dirname, 'dhoond.mjs')).href);
    const L = [...PT.values()].filter(p => okParty(p) && p.id !== not), r = DH.smartFind(L, q, p => String(p.name || ''), p => p.id, 40), out = [];
    for (const p of [...r.hits, ...(strict ? [] : r.near)]) { if (!out.includes(p)) out.push(p); if (out.length >= 5) break; }
    return out;
  }
  // v1.9: 📖 sab codes — ek paigham mein har hukum + larkon ke code + kharcha khaton ke number (nafa / cancel wali line sirf malik ko)
  async function codesTxt(mk) {
    const L = ['📖 *Sab codes* (Business number par likhein)', '',
      '👥 *Hazri lagana* (malik / Mubeen): hazri 1 3 5  ·  hazri nahi 3  ·  hazri list',
      '🚶 *Bahar jana*: larka sirf apna code likhe (jaise 4) -> wajah ka number',
      '🧾 *Kharcha*: khate ka number + tafseel + raqam, jaise  001 Imran ne paisa liya 4900',
      '💵 *Payment / transfer*: khate ka naam likhein -> list se number -> 1 li · 2 di · 3 transfer · 4 PDF · 5 print',
      '🔔 *Reminder*: reminder <baat>  ·  all reminder  ·  3 off',
      '📊 *Reports*: reports  ·  hazri',
      '🎥 *Bill ki video* (malik / Mubeen): video 138841  — counter ki video dono ke WhatsApp par',
      '📹 *Live camera* (malik / Mubeen): live -> camera ka number -> 1 📸 abhi ki tasveer · 2-7 pichhle 30 sec … 30 min ki video  (seedha: live 3 4)',
      '🖨 *Print*: kisi report par reply mein  print'];
    if (mk) L.push('🛢 *Tel ka rate* (sirf malik): rate  ·  list ki tasveer + rate  ·  rate 16600 16700 508');
    if (mk) L.push('🤖 *Madadgar* (aap ke APNE number se, kisi bhi chat mein ":" laga kar)  : factory kharcha diesel 14850  ·  : Hamza ka baqaya  ·  : ghee ka stock');
    if (mk) L.push('↩ *Cancel* (sirf malik): entry ke jawab wale paigham par reply  cancel');
    try { const sn = await BA.doc('hzCodes').get(), d = sn.exists ? sn.data() || {} : {}, m = d.m || {}, nm = d.nm || {};
      const A = Object.keys(m).map(p => [Number(m[p]), String(nm[p] || p)]).sort((a, b) => a[0] - b[0]); if (A.length) L.push('', '👦 *Larkon ke code*', A.map(x => x[0] + ' ' + x[1]).join('  ·  ')); } catch {}
    try { await parties(); const K = Object.keys(num).map(id => [Number(num[id]), PT.get(id)]).filter(x => x[0] && okParty(x[1])).sort((a, b) => a[0] - b[0]);
      if (K.length) L.push('', '🧾 *Kharcha khaton ke number*', K.slice(0, 80).map(x => String(x[0]).padStart(3, '0') + ' ' + String(x[1].name).trim()).join('\n')); } catch {}
    return L.join('\n');
  }
  const PEND = BA.doc('khPend'), KN = { 1: 'Payment LI (wasooli)', 2: 'Payment DI', 3: 'Transfer' };
  const listTxt = L => L.map((p, i) => `${i + 1}. ${p.name}`).join('\n');
  // ---- v1.3: baqaya / khata (app jaisa hisaab) ----
  const CASH_FROM = '2026-09-20', hasBill = e => (Array.isArray(e.posBillIds) && e.posBillIds.length > 0) || !!e.posBill;
  const CASH_ALWAYS = '2026-12-25';   // v1.25: is din se har cash purchase = payment, bill juri ho ya na ho (app model.js CASH_ALWAYS_FROM jaisa)
  const cashPays = e => e.kind === 'purchaseCash' && (String(e.date || '') >= CASH_ALWAYS || (String(e.date || '') >= CASH_FROM && hasBill(e)));
  const skipsBal = e => e.purchase === true && e.kind === 'borrow' && !String(e.id || '').startsWith('pos-') && hasBill(e);
  const sgn = e => (['credit', 'payment'].includes(e.kind) || cashPays(e)) ? 1 : ['borrow', 'collection'].includes(e.kind) ? -1 : 0;
  async function entriesOf(pid) { const sn = await KH.where('partyId', '==', pid).get(); return sn.docs.map(x => ({ ...(x.data() || {}), id: x.id })).filter(e => e.type === 'entry' && !e.deleted && !skipsBal(e)); }
  const balOf = (p, E) => (Number(p.opening) || 0) + E.reduce((n, e) => n + sgn(e) * (Number(e.amount) || 0), 0);
  const balTxt = b => `${rsT(Math.abs(b) / 100)} ${b > 0 ? 'lene hain' : b < 0 ? 'dene hain' : '· barabar'}`;
  async function balLine(pid) { try { await parties(); const p = PT.get(pid); if (!p) return ''; return `\n${p.name} ka baqaya: ${balTxt(balOf(p, await entriesOf(pid)))}`; } catch (e) { log('kh-wa baqaya: ' + e.message); return ''; } }
  const TY = { purchaseCash: 'Cash purchase', sale: 'Daily sale', collection: 'Wasooli', payment: 'Party ko payment', expense: 'Akhrajat', credit: 'Udhar diya', borrow: 'Hum ne dena hai' };
  const asc = x => String(x == null ? '' : x).replace(/[^\x20-\x7e]/g, '').replace(/\s+/g, ' ').trim();
  const lbl = e => e.transferId ? (e.transferRole === 'out' ? 'Transfer -> ' + asc(e.toName) : 'Transfer <- ' + asc(e.fromName)) : (TY[e.kind] || '');
  const titles = p => p.category === 'Customer' ? ['Saman diya (Udhar)', 'Wasooli'] : p.category === 'Supplier' ? ['Payment di', 'Saman liya'] : ['Payment / Diye', 'Wasooli / Liye'];
  const DAYS = 30;
  // { n, pid, sub, op, b, lt, rt, L, R, tl, tr } — WAHI shakal jo app khataPrints ko deti hai (raqam PAISA)
  async function khataData(p) {
    const E = await entriesOf(p.id), from = new Date(Date.now() + 5 * 3600000 - DAYS * 86400000).toISOString().slice(0, 10), to = today();
    const W = E.filter(e => String(e.date || '') >= from).sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')) || (Number(b.createdAt) || 0) - (Number(a.createdAt) || 0));
    const row = e => [String(e.date || '').slice(8, 10) + '-' + String(e.date || '').slice(5, 7), Number(e.amount) || 0, e.transferId ? asc(lbl(e)) : asc(e.note) || asc(lbl(e))];
    const L = W.filter(e => ['payment', 'credit', 'expense', 'purchaseCash'].includes(e.kind)).map(row), R = W.filter(e => ['collection', 'borrow', 'sale'].includes(e.kind)).map(row), sum = a => a.reduce((n, r) => n + r[1], 0), [lt, rt] = titles(p);
    return { n: p.name, pid: p.id, sub: `Tareekh: ${from} se ${to}`, op: Number(p.opening) || 0, b: balOf(p, E), lt: lt.toUpperCase(), rt: rt.toUpperCase(), L, R, tl: sum(L), tr: sum(R) };
  }
  function khataPdf(J) {
    const n = v => ((Number(v) || 0) / 100).toLocaleString('en-US', { maximumFractionDigits: 2 }), fit = (t, w) => { t = asc(t); return t.length > w ? t.slice(0, w) : t + ' '.repeat(w - t.length); }, CW = 48;
    const cell = r => Array.isArray(r) ? fit(r[0], 5) + ' ' + n(r[1]).padStart(12).slice(-12) + '  ' + fit(r[2], 28) : ' '.repeat(CW), side = v => v > 0 ? 'LENE HAIN' : v < 0 ? 'DENE HAIN' : 'BARABAR';
    const out = [{ t: 'NOOR TRADERS - KHATA', b: 1, z: 14 }, { t: asc(J.n) || '(naam Urdu mein)', b: 1, z: 13 }, { t: J.sub + '   (bana: ' + new Date(Date.now() + 5 * 3600000).toISOString().slice(0, 16).replace('T', ' ') + ')' }, { t: '' },
      { t: `AB BAQAYA: Rs ${n(Math.abs(J.b))}  ${side(J.b)}`, b: 1, z: 12 }, { t: `Opening: Rs ${n(Math.abs(J.op))} ${side(J.op)}` }, { t: '' },
      { t: fit(J.lt, CW) + ' | ' + fit(J.rt, CW), b: 1 }, { t: '-'.repeat(CW) + '-+-' + '-'.repeat(CW) }];
    for (let i = 0; i < Math.max(J.L.length, J.R.length); i++) out.push({ t: cell(J.L[i]) + ' | ' + cell(J.R[i]) });
    out.push({ t: '-'.repeat(CW) + '-+-' + '-'.repeat(CW) }, { t: fit(`Kul Rs ${n(J.tl)} (${J.L.length})`, CW) + ' | ' + fit(`Kul Rs ${n(J.tr)} (${J.R.length})`, CW), b: 1 });
    return pdfMake(out);
  }
  async function mkPay(k, A, amt, daily, note0, ow, ph, name) {
    const t = Date.now(), id = 'wk' + ow, note = (A.name + ' - ' + (note0 ? note0 + ' - ' : '') + '📲 WhatsApp ' + name).slice(0, 300);
    await KH.doc(id).create({ id, type: 'entry', kind: k === 1 ? 'collection' : 'payment', partyId: A.id, amount: Math.round(Number(amt) * 100), date: today(), note, dailyIncluded: daily !== false, posPending: false, wa: ow, waFrom: ph, by: 'pc-wa', byName: name, updatedBy: 'pc-wa', createdAt: t, updatedAt: t, rev: 1 });
    log(`🔢 ${k === 1 ? 'payment li' : 'payment di'} WhatsApp: ${A.name} ${rsT(amt)} — ${name}`);
    return { id, txt: `✅ ${k === 1 ? 'Payment LI' : 'Payment DI'} · ${A.name} · ${rsT(amt)}\nDaily Sale: ${daily !== false ? 'HAAN' : 'NAHI'}${note0 ? '\n' + note0 : ''}${await balLine(A.id)}\n↩ Ghalat ho to malik is paigham par reply mein "cancel" likhe.` };
  }
  async function mkTransfer(A, B, amt, ow, ph, name) {
    const t = Date.now(), tid = 'wk' + ow, ids = ['transfer-' + tid + '-out', 'transfer-' + tid + '-in'], b = KH.firestore.batch();
    ids.forEach((id, i) => b.create(KH.doc(id), { id, type: 'entry', transferId: tid, transferRole: i ? 'in' : 'out', fromPartyId: A.id, toPartyId: B.id, fromName: A.name, toName: B.name, partyId: i ? B.id : A.id, kind: i ? 'payment' : 'collection', dailyIncluded: false, amount: Math.round(Number(amt) * 100), date: today(), note: (A.name + ' se ' + B.name + ' ko - 📲 WhatsApp ' + name).slice(0, 300), posPending: false, posVoucher: '', wa: ow, waFrom: ph, by: 'pc-wa', byName: name, updatedBy: 'pc-wa', createdAt: t, updatedAt: t, rev: 1 }));
    await b.commit(); log(`⇄ transfer WhatsApp: ${A.name} -> ${B.name} ${rsT(amt)} — ${name}`);
    return { id: ids[0], txt: `✅ Transfer ${rsT(amt)}\n${A.name} → ${B.name}${await balLine(A.id)}${await balLine(B.id)}\n↩ Ghalat ho to malik is paigham par reply mein "cancel" likhe.` };
  }
  const FVd = () => require('firebase-admin/firestore').FieldValue.delete();
  const pendSet = async (ph, d) => { const v = { ...d, at: Date.now() }; try { await PEND.update({ [ph]: v }); } catch (e) { await PEND.set({ [ph]: v }, { merge: true }); } }, pendDrop = ph => PEND.update({ [ph]: FVd() }).catch(() => {});
  async function pendGet(ph) { try { const sn = await PEND.get(), d = (sn.exists && (sn.data() || {})[ph]) || null; return d && Date.now() - Number(d.at) <= 10 * 60000 ? d : null; } catch (e) { log('kh-wa pend: ' + e.message); return null; } }
  const menuTxt = async p => `${p.name}${(await balLine(p.id)).replace(/^\n.* ka baqaya/, '\nBaqaya')}\n\n1 Payment li\n2 Payment di\n3 Transfer\n4 PDF (30 din)\n5 Print (30 din)\n\nAise bhejein:\n1 5000  ·  2 5000  ·  3 5000 Aslam  ·  4  ·  5\n(aakhir mein "no" = Daily Sale mein nahi · 0 = chhoro)`;
  // naam -> list (sirf Business number ki chat; naam na mile = chup)
  async function nameAsk(ph, name, w, text) {
    const L = await find(text, '', text.trim().split(/\s+/).length < 2); if (!L.length) return false;
    await pendSet(ph, { stg: 'n', a: L.map(x => x.id), w, by: name });
    await say(ph, 'kq-' + w, `${listTxt(L)}\n\nNaam ka number bhejein (0 = chhoro)`); return true;
  }
  // ---- v1.5: 🔔 REMINDER (malik 13 Nov: 'reminder bhi WhatsApp par · "Reminder Samiullah ne payment deni hai 7800 / kal se jab tak off na karo" · "all reminder show" · "3 off" · sirf mujhe · Mubeen ka apna reminder system apne number se')
  //   blueAccess/waRem-<number> {L:[{n, t, from, on, at}], next} — har number ki apni list; roz REM_HOUR baje EK paigham (waOut rm-<number>-<din>, create = dohra nahi). AI nahi.
  const REM_HOURS = [13, 15, 17], REM_TXT = '1, 3 aur 5 baje', canRem = ph => base.prFrom.includes(ph) || base.prTo.includes(ph), RM = ph => BA.doc('waRem-' + ph);
  async function remGet(ph) { const sn = await RM(ph).get(), d = sn.exists ? sn.data() || {} : {}; return { L: Array.isArray(d.L) ? d.L : [], next: Number(d.next) || 1 }; }
  const remSave = (ph, R) => RM(ph).set({ L: R.L.slice(-200), next: R.next, at: Date.now() });
  const dayPlus = n => new Date(Date.now() + 5 * 3600000 + n * 86400000).toISOString().slice(0, 10), dShow = d => String(d).slice(8, 10) + '-' + String(d).slice(5, 7);
  const remList = L => L.map(r => `${r.n}. ${r.t}${r.from > today() ? ' (' + dShow(r.from) + ' se)' : ''}`).join('\n');
  async function remCmd(ph, name, w, text, ts) {
    if (!canRem(ph)) { await say(ph, 'kx-' + w, '✕ Reminder abhi sirf malik aur Mubeen ke liye hai.'); return true; }
    if (ts && Date.now() - ts > 10 * 60000) return true;
    const R = await remGet(ph), act = R.L.filter(r => r.on !== false), off = OFF_RE.exec(text);
    if (off) { const n = Number(off[1]), r = act.find(x => Number(x.n) === n); if (!r) { await say(ph, 'kx-' + w, `✕ Reminder ${n} nahi mila. List dekhein: all reminder show`); return true; }
      r.on = false; r.offAt = Date.now(); await remSave(ph, R); await say(ph, 'kw-' + w, `✅ Reminder ${n} band: ${r.t}`); return true; }
    const body = text.replace(/^\s*(all\s+)?(reminders?|remainders?)[\s:.\-]*/i, '').trim(), low = body.toLowerCase().replace(/[.\s]+/g, ' ').trim();
    if (!low || /^(show|list|dikhao|dikha do|sab|all|sab dikhao)$/.test(low)) { await say(ph, 'kw-' + w, act.length ? `🔔 Aap ke reminder (${act.length}):\n${remList(act)}\n\nBand: "${act[0].n} off" · sab band: "reminder off"` : '🔔 Koi reminder nahi laga.\nLagane ke liye: reminder Imran se paisa lena hai\nkal se'); return true; }
    if (/^(off|sab off|all off|band|sab band)$/.test(low)) { if (!act.length) { await say(ph, 'kx-' + w, '🔔 Koi reminder chalu nahi.'); return true; }
      await pendSet(ph, { stg: 'x', w, by: name }); await say(ph, 'kq-' + w, `Sab ${act.length} reminder band karun?\n${remList(act)}\n\n1 = haan · 0 = nahi`); return true; }
    let add = 0, lines = body.split(/\n+/).map(x => x.trim()).filter(Boolean);
    lines = lines.map(x => { if (/(^|\s)parson(\s+se)?(\s|$)/i.test(x) && /se|^parson$/i.test(x)) add = Math.max(add, 2); else if (/(^|\s)kal\s+se(\s|$)|^kal$/i.test(x)) add = Math.max(add, 1);
      return x.replace(/(^|\s)(kal|aaj|parson)\s+se(?=\s|$)/ig, ' ').replace(/^(kal|aaj|parson)$/i, '').replace(/jab\s*tak\b.*$/i, '').replace(/\.{2,}/g, ' ').split(/\s+/).filter(tk => normPh(tk) !== ph || !/\d{10}/.test(tk)).join(' ').trim(); }).filter(Boolean);
    const t = lines.join(' · ').replace(/\s+/g, ' ').trim().slice(0, 200);
    if (!t) { await say(ph, 'kx-' + w, '✕ Reminder ki likhai nahi mili. Aise likhein:\nreminder Imran se paisa lena hai 7800\nkal se'); return true; }
    if (act.length >= 50) { await say(ph, 'kx-' + w, '✕ 50 reminder chalu hain — pehle kuch band karein ("3 off").'); return true; }
    const n = R.next, from = dayPlus(add); R.L.push({ n, t, from, on: true, at: Date.now() }); R.next = n + 1; await remSave(ph, R);
    log(`🔔 reminder ${n} (${name}): ${t}`);
    await say(ph, 'kw-' + w, `✅ Reminder ${n} lag gaya\n${t}\n${add ? dShow(from) + ' se' : 'Aaj se'} roz din mein ${REM_TXT} — jab tak off na karein.\nBand: "${n} off" · List: "all reminder show"`); return true;
  }
  const remSent = {};
  async function remTick() {
    try { const h = new Date(Date.now() + 5 * 3600000).getUTCHours(), slot = REM_HOURS.filter(x => x <= h).pop(); if (!slot || h >= 21 || cfg.on === false) return; const day = today(), key = day + '-' + slot;
      for (const ph of [...new Set([...base.prFrom, ...base.prTo])]) { if (!ph || remSent[ph] === key) continue;
        const R = await remGet(ph), due = R.L.filter(r => r.on !== false && String(r.from || '') <= day); remSent[ph] = key; if (!due.length) continue;
        await say(ph, 'rm-' + ph + '-' + key, `🔔 Reminder (${slot - 12} baje):\n${remList(due)}\n\nBand karne ke liye: "${due[0].n} off"`); log(`🔔 ${who(ph)}: ${due.length} reminder bheje`); }
    } catch (e) { log('🔔 reminder tick: ' + e.message); }
  }
  let remTimer = null; const startRem = () => { if (remTimer) return; remTimer = setInterval(remTick, 60000); if (remTimer.unref) remTimer.unref(); setTimeout(remTick, 20000); };
  // ---- v1.8: 📝 TAFSEEL LAZMI — tafseel ke baghair kharcha / payment ki entry nahi banti ----
  const okNote = n => /[a-z\u0600-\u06ff]{2}/i.test(String(n || ''));
  async function mkKh(code, pid, party, amt, note0, ow, w, ph, name) {
    const id = 'wk' + ow, t = Date.now(), amount = Math.round(amt * 100), note = (String(party.name || '') + ' - ' + (note0 ? note0 + ' - ' : '') + '📲 WhatsApp ' + name).slice(0, 300);
    try { await KH.doc(id).create({ id, type: 'entry', kind: 'payment', partyId: pid, amount, date: today(), note, dailyIncluded: true, posPending: false, wa: ow, waFrom: ph, by: 'pc-wa', byName: name, updatedBy: 'pc-wa', createdAt: t, updatedAt: t, rev: 1 }); }
    catch (e) { if (/already exists/i.test(String(e.message || e))) return true; throw e; }
    log(`🔢 kharcha WhatsApp: ${code} ${party.name} ${rsT(amt)} — ${name}`);
    await say(ph, 'kw-' + w, `✅ ${code} ${party.name} · ${rsT(amt)} Akhrajat mein lag gaya${note0 ? '\n' + note0 : ''}\n↩ Ghalat ho to is paigham par reply mein "cancel" likhein.`, id);
    return true;
  }
  async function askTf(ph, name, w, d, head) {
    await pendSet(ph, { stg: 'f', ...d, w, by: name });
    await say(ph, 'kq-' + w, `📝 ${head}\n\nTAFSEEL likhein (kis cheez ka paisa) — tafseel ke baghair entry nahi banti.\n0 = chhoro`);
    const tm = setTimeout(async () => { try { const x = await PEND.get(), c = (x.exists && (x.data() || {})[ph]) || null; if (c && c.stg === 'f' && c.w === w) { await pendDrop(ph); await say(ph, 'kx-' + w + 'z', `⌛ ${head}\nTafseel nahi aayi — entry NAHI bani. Dobara likhein (raqam ke saath tafseel bhi).`); } } catch (e) { log('kh-wa tafseel waqt: ' + e.message); } }, 10 * 60000 + 5000);
    if (tm.unref) tm.unref(); return true;
  }
  // true = sambhal liya · null = yeh tafseel nahi (aage aam raasta)
  async function tafseel(ph, name, w, text, d) {
    const t = String(text || '').replace(/\s+/g, ' ').trim();
    if (/^0$/.test(t)) { await pendDrop(ph); await say(ph, 'kx-' + w, '↩ Theek hai — entry nahi bani.'); return true; }
    if (/print|^start\b|^a\.?i\.?$|^codes?$/i.test(t)) return null;
    if (/^\d/.test(t)) { const a = parse(t), b = parse2(t); if ((a && a.amt) || (b && b.amt)) { await pendDrop(ph); await say(ph, 'kx-' + w + 'p', `⚠️ Pichhli entry (${rsT(d.amt)}) NAHI bani — us ki tafseel nahi aayi thi.`); return null; } }
    if (!okNote(t) || /^[\d\s.,]+$/.test(t)) { await say(ph, 'kx-' + w, '✕ Tafseel LAFZON mein likhein, jaise: larkon ka khana\n0 = chhoro'); return true; }
    const note = t.slice(0, 200), ow = clean(d.ow || d.w); await pendDrop(ph);
    if (d.kd === 'c') {
      const ps = await KH.doc(String(d.pid)).get(), party = ps.exists ? ps.data() || {} : null;
      if (!party || party.deleted || party.type !== 'party' || !party.kharcha || party.active === false) { await say(ph, 'kx-' + w, `✕ ${d.code}: yeh kharcha khata ab nahi mila / band hai — entry nahi bani.`); return true; }
      return await mkKh(d.code, String(d.pid), party, Number(d.amt), note, ow, w, ph, name);
    }
    await parties(); const A = PT.get(d.pid); if (!okParty(A)) { await say(ph, 'kx-' + w, '✕ Yeh khata ab nahi mila — entry nahi bani.'); return true; }
    try { const r = await mkPay(Number(d.k), A, Number(d.amt), d.daily !== false, note, ow, ph, name); await say(ph, 'kw-' + w, r.txt, r.id); }
    catch (e) { if (/already exists/i.test(String(e.message || e))) return true; throw e; }
    return true;
  }
  const waits = async (ph, t) => { const d = await pendGet(normPh(ph)); return !!(d && (d.stg === 'f' || (d.stg === 'lt' && looksT(t)) || (d.stg === 'lw' && isT(t)))); };   // v1.13: camera chuna ho to waqt (3:45) bhi
  async function stage(ph, name, w, text, d) {
    const pk = PICK_RE.exec(text), sm = STG_RE.exec(text);
    if (pk && Number(pk[1]) === 0 && pk[2] == null) { await pendDrop(ph); await say(ph, 'kx-' + w, '↩ Theek hai — chhor diya.'); return true; }
    if (d.stg === 'lv' || d.stg === 'lw' || d.stg === 'lt') return await lvStage(ph, name, w, pk, d);
    await parties();
    if (d.stg === 'n') {
      if (!pk || pk[2] != null) return false;
      const p = PT.get((d.a || [])[Number(pk[1]) - 1]); if (!okParty(p)) { await say(ph, 'kx-' + w, '✕ Yeh number list mein nahi.'); return true; }
      await pendSet(ph, { stg: 'm', pid: p.id, w, by: name }); await say(ph, 'kq-' + w, await menuTxt(p)); return true;
    }
    if (d.stg === 't') {
      if (!pk || pk[2] != null) return false;
      const A = PT.get(d.pid), B = PT.get((d.b || [])[Number(pk[1]) - 1]); if (!okParty(A) || !okParty(B) || A.id === B.id) { await say(ph, 'kx-' + w, '✕ Yeh number list mein nahi.'); return true; }
      await pendDrop(ph); const r = await mkTransfer(A, B, d.amt, clean(d.w), ph, name); await say(ph, 'kw-' + w, r.txt, r.id); return true;
    }
    if (d.stg === 'x') {
      if (!pk || pk[2] != null) return false; if (Number(pk[1]) !== 1) { await say(ph, 'kx-' + w, '1 = haan (sab band) · 0 = nahi'); return true; }
      const R = await remGet(ph); let n = 0; for (const r of R.L) if (r.on !== false) { r.on = false; r.offAt = Date.now(); n++; }
      await remSave(ph, R); await pendDrop(ph); await say(ph, 'kw-' + w, `✅ ${n} reminder band ho gaye.`); return true;
    }
    if (d.stg === 'r') {
      if (!pk || pk[2] != null) return false; const n = Number(pk[1]), k = { 1: 'd', 2: 'l', 3: 'p', 4: 'all', 5: 'h', 6: 'u', 7: 'c', 8: 'k', 9: 'g', 10: 'm' }[n], mk = isMalik(ph), gk = k === 'g' ? await gintiOk(ph) : false;
      if (!k || (!mk && (k === 'p' || k === 'all' || k === 'm')) || (k === 'g' && !gk)) { await say(ph, 'kx-' + w, mk ? '✕ 1 se 10 tak number bhejein.' : '✕ 1, 2, 5, 6, 7 ya 8 bhejein.'); return true; }
      await pendDrop(ph);
      if (k === 'g') { await BA.doc('rozWa').set({ wr: { at: Date.now(), p: ph } }, { merge: true }); await say(ph, 'kw-' + w, '⏳ 📋 Stock report (aaj ki ginti) ban rahi hai — 1-2 minute mein PDF aap ke WhatsApp par aayegi.'); return true; }
      if (k === 'c') { await say(ph, 'kw-' + w, await codesTxt(mk)); return true; }
      if (k === 'm') { let r = null; try { r = require('./mandi-wa.js').latest(__dirname); } catch (e) { log('kh-wa mandi: ' + e.message); }
        try { const o = await require('./oil-rate.js').make({ DIR: __dirname, biz, log }).ur(); let tj = ''; try { if (!(r && /پرانا ریکارڈ: ایسے وقت/.test(r.txt))) tj = require('./tel-tajziya.js').make({ DIR: __dirname, log }).urdu(); } catch (e) { log('kh-wa tel tajziya: ' + e.message); }
        if (o) r = { txt: o + (tj ? '\n\n' + tj : '') + (r ? '\n\n━━━━━━━━━━\n\n' + r.txt : '') }; } catch (e) { log('kh-wa tel rate: ' + e.message); }
        await say(ph, r ? 'rp-mk-q' + w : 'kx-' + w, r ? r.txt : '✕ Mandi ki khabar abhi PC par nahi hai. Nayi tab banti hai jab dukan ke PC par Claude app khuli ho (subah 9:36 aur shaam 4:36).'); return true; }
      await BA.doc('reportConfig').set({ reportNow: Date.now(), waOnly: k, waFor: mk ? '' : ph }, { merge: true });
      await say(ph, 'kw-' + w, '⏳ Report ban rahi hai — 1-2 minute mein ' + (mk ? 'aap' : 'aap hi') + ' ke WhatsApp par aayegi.'); return true;
    }
    if (d.stg === 'm') {
      if (!sm) return false; const p = PT.get(d.pid); if (!okParty(p)) { await pendDrop(ph); await say(ph, 'kx-' + w, '✕ Yeh khata ab nahi mila.'); return true; }
      const k = Number(sm[1]); let rest = String(sm[2] || '').trim(), daily = true;
      if (k === 4 || k === 5) {
        const J = await khataData(p);
        if (k === 5) { const id = 'kpw' + w.slice(-20); await biz.collection('khataPrints').doc(id).set({ j: JSON.stringify(J), name: String(p.name).slice(0, 80), byName: ('WhatsApp ' + name).slice(0, 60), status: 'new', by: 'pc-wa', at: Date.now() }); await say(ph, 'kw-' + w, `🖨 ${p.name} ka khata (30 din · ${J.L.length + J.R.length} entries) dukan ke printer par bhej diya.`); return true; }
        const buf = khataPdf(J); if (buf.length > 900000) { await say(ph, 'kx-' + w, '✕ Khata bohat bara hai — PDF app se nikalein.'); return true; }
        await say(ph, 'kw-' + w, `📄 ${p.name} · 30 din · baqaya ${balTxt(J.b)}`, '', { doc: buf, fn: (asc(p.name).replace(/[^A-Za-z0-9 ]/g, '').trim() || 'Khata').slice(0, 40) + '.pdf' }); return true;
      }
      if (/(^|\s)(no|nahi|nhi)(\s|$)/i.test(rest)) { daily = false; rest = rest.replace(/(^|\s)(no|nahi|nhi)(?=\s|$)/ig, ' ').replace(/\s+/g, ' ').trim(); }
      const nm = /(?:^|\s)(\d[\d,]*(?:\.\d+)?)(?=\s|$)/.exec(rest), amt = nm ? Number(nm[1].replace(/,/g, '')) : 0;
      if (!(amt > 0)) { await say(ph, 'kx-' + w, `✕ Raqam bhi likhein, jaise: ${k} 5000${k === 3 ? ' Aslam' : ''}`); return true; }
      const tail = (rest.slice(0, nm.index) + ' ' + rest.slice(nm.index + nm[0].length)).replace(/(^|\s)(rs\.?|rupay|rupees|rupaye)(?=\s|$)/ig, ' ').replace(/\s+/g, ' ').trim();
      if (k === 3) {
        if (!tail) { await say(ph, 'kx-' + w, '✕ Kis ko transfer? Aise: 3 5000 Aslam'); return true; }
        const B = await find(tail, p.id); if (!B.length) { await say(ph, 'kx-' + w, `✕ "${tail}" naam ka koi khata nahi mila. Dobara: 3 ${amt} <naam>`); return true; }
        await pendSet(ph, { stg: 't', pid: p.id, amt, b: B.map(x => x.id), w, by: name });
        await say(ph, 'kq-' + w, `Transfer ${rsT(amt)} · ${p.name} →\n\n${listTxt(B)}\n\nKis ko? Number bhejein (0 = chhoro)`); return true;
      }
      if (!okNote(tail)) return await askTf(ph, name, w, { kd: 'p', k, pid: p.id, amt, daily, ow: w }, `${KN[k]} · ${p.name} · ${rsT(amt)}`);
      await pendDrop(ph); const r = await mkPay(k, p, amt, daily, tail.slice(0, 200), w, ph, name); await say(ph, 'kw-' + w, r.txt, r.id); return true;
    }
    return false;
  }

  // ---- v1.12: 📹 LIVE camera (malik / Mubeen) — list -> camera -> 📸 / video / ⏺ ----
  const LV_SEC = [0, 30, 60, 180, 300, 600, 1800], LV_LBL = ['📸 Abhi ki tasveer', '🎥 Pichhle 30 sec', '🎥 Pichhle 1 min', '🎥 Pichhle 3 min', '🎥 Pichhle 5 min', '🎥 Pichhle 10 min', '🎥 Pichhle 30 min (6 hisse, tarteeb se)'];
  const LV_ETA = { 0: '3-10 sec', 30: '20-40 sec', 60: '30-50 sec', 180: 'takreeban 1 min', 300: '1-2 min', 600: '2-3 min (2 hisse)', 1800: '5-8 min (6 hisse, ek ke baad ek)' };
  const APP_URL = 'https://samiullah-878.github.io/Noor-traders-/';
  const canLive = ph => isMalik(ph) || base.prTo.includes(ph);
  async function camsOf() { try { const sn = await BA.doc('billClipPc').get(), d = sn.exists ? sn.data() || {} : {}; return (Array.isArray(d.cams) ? d.cams : []).filter(c => c && c.n).slice(0, 20); } catch (e) { log('kh-wa cams: ' + e.message); return []; } }
  const lvMenu = (c, mk) => `📹 *${c.n}*${c.c ? ' (counter)' : ''} · ${c.on ? '⏺ recording chalu' : '⏹ recording band — video nahi, sirf 📸'}\n\n` + LV_LBL.map((t, i) => `${i + 1} ${t}`).join('\n') +
    '\n8 🕒 Waqt ki video (aap waqt likhein)' + (c.c ? '' : mk ? `\n9 ${c.r ? '⏹ Recording band karo' : '⏺ Recording chalu karo'}` : '') + `\n\n🕒 Seedha waqt bhi likh sakte hain: 3:45 · 3:45 5 · 3:40-3:50\n🔴 Seedha live (app): ${APP_URL}#live=${encodeURIComponent(c.n)}\nNumber bhejein (0 = chhoro)`;
  // v1.13: 🕒 waqt ki video — waqt Pakistan ka (am / pm na ho = aaj ka sab se qareebi GUZRA waqt; 12 ghante peeche tak)
  const PKO = 5 * 3600000;
  function tAt(h, m, ap, ref, kal) {
    h = Number(h); m = Number(m); if (!(h >= 0 && h <= 23 && m >= 0 && m <= 59)) return 0;
    const n = new Date(ref + PKO), mk = (H, off) => Date.UTC(n.getUTCFullYear(), n.getUTCMonth(), n.getUTCDate() + off, H, m) - PKO;
    let H = [];
    if (ap) { if (h < 1 || h > 12) return 0; H = [h % 12 + (/p/i.test(ap) ? 12 : 0)]; }
    else if (h >= 13 || h === 0) H = [h];
    else if (kal) H = [h === 12 ? 12 : h >= 8 ? h : h + 12];   // v1.14: 'kal 11:06' = dukan ke waqt (8–11 subah, 12–7 dopahar / shaam)
    else H = h === 12 ? [12, 0] : [h, h + 12];
    const c = []; for (const x of H) for (const off of (kal ? [-1] : [0, -1])) c.push(mk(x, off));
    const past = c.filter(t => t <= ref + 60000 && ref - t <= (kal ? 50 : 26) * 3600000).sort((a, b) => b - a);
    return past[0] || 0;
  }
  function tWin(text, ref = Date.now()) {   // → {f0, f1} | {err}
    const p = tParse(text); if (!p) return { err: 'waqt samajh nahi aaya' };
    const a = tAt(p.h, p.m, p.ap, ref, p.kal); if (!a) return { err: 'waqt ghalat' };
    let f0, f1;
    if (p.h2 != null) { let b = tAt(p.h2, p.m2, p.ap2 || p.ap, ref, p.kal); if (b && b <= a) { for (const k of [12, 24]) { const b2 = b + k * 3600000; if (b2 > a && b2 - a <= 30 * 60000) { b = b2; break; } } }
      if (!b || b <= a) return { err: 'doosra waqt pehle se baad ka likhein (jaise 3:40-3:50)' }; f0 = a; f1 = b; }
    else if (p.mn != null) { const mn = Number(p.mn); if (!(mn >= 1 && mn <= 30)) return { err: '1 se 30 min tak' }; f0 = a; f1 = a + mn * 60000; }
    else { f0 = a - 60000; f1 = a + 60000; }
    if (f1 - f0 > 30 * 60000) return { err: 'zyada se zyada 30 min ek dafa' };
    if (f0 >= ref - 5000) return { err: 'yeh waqt abhi aaya nahi' };
    return { f0, f1: Math.min(f1, ref - 2000) };
  }
  const hmT = t => { const d = new Date(Number(t) + PKO); let h = d.getUTCHours(); const ap = h >= 12 ? 'pm' : 'am'; h = h % 12 || 12; return `${h}:${String(d.getUTCMinutes()).padStart(2, '0')} ${ap}`; };
  const TM_HELP = '🕒 Waqt aise likhein:\n3:45 = 3:44 se 3:46 tak (2 min)\n3:45 se 7 minute = 3:45 se 3:52 tak\n3:40-3:50 = poora hissa (30 min tak)\nkal 3:45 = kal ka waqt\nam / pm na likhein to sab se qareebi guzra hua waqt.';
  async function rkMin() { try { const sn = await BA.doc('billClip').get(), d = sn.exists ? sn.data() || {} : {}; const k = Number(d.rkd); return k > 0 && k < 1 ? Math.max(180, Math.round(k * 1440)) : (k > 0 ? Math.max(1, Math.min(90, Math.round(k))) : 10) * 1440; } catch { return 14400; } }   // sirf recording rakhne ke minute — password wagera yahan kabhi nahi chhuta
  const rkTxt = n => n % 1440 === 0 ? `${n / 1440} din` : n % 60 ? `${n} min` : `${n / 60} ghante`;
  async function lvTime(ph, name, w, cam, text) {
    if (!canLive(ph)) { await say(ph, 'kv-' + w, '✕ Live camera sirf malik / Mubeen dekh sakte hain.'); return true; }
    const c = cam || {}; if (!c.n) { await pendDrop(ph); await say(ph, 'kx-' + w, '✕ Camera nahi chuna — "live" likh kar dobara.'); return true; }
    const r = tWin(text); if (r.err) { await say(ph, 'kx-' + w, `✕ ${r.err}.\n\n${TM_HELP}\n\n0 = chhoro`); return true; }
    const rk = await rkMin();
    if (Date.now() - r.f0 > rk * 60000) { await pendDrop(ph); await say(ph, 'kx-' + w, `✕ ${hmT(r.f0)} ki recording nahi — PC sirf pichhle ${rkTxt(rk)} ki recording rakhta hai (PC band raha ho to us waqt ki recording hi nahi bani).\nZyada din chahiye: app → Settings → 🖥️ PC scripts → 💽 Recording kahan.`); return true; }
    await pendDrop(ph);
    const sec = Math.max(5, Math.round((r.f1 - r.f0) / 1000)), eta = sec <= 120 ? '30-60 sec' : sec <= 300 ? '1-2 min' : `${Math.ceil(sec / 300)} hisse, ek ke baad ek (3-8 min)`;
    try { await biz.collection('billClipWa').doc('lt' + w.slice(0, 30)).create({ st: 'new', at: Date.now(), by: 'wa', kind: 'live', cam: String(c.n).slice(0, 40), sec, f0: r.f0, f1: r.f1, src: 'wa', from: ph, byN: name, day: today(), no: '' }); }
    catch (e) { if (/already exists/i.test(String(e.message || e))) return true; throw e; }
    await say(ph, 'kv-' + w, `⏳ ${c.n} · ${hmT(r.f0)} – ${hmT(r.f1)} (${sec >= 60 ? Math.round(sec / 6) / 10 + ' min' : sec + ' sec'}) ki video ban rahi hai · andaza ${eta}.${hsNote()}`);
    return true;
  }
  async function lvReq(ph, name, w, cam, sec) {
    try { await biz.collection('billClipWa').doc('lv' + w.slice(0, 30)).create({ st: 'new', at: Date.now(), by: 'wa', kind: 'live', cam: String(cam).slice(0, 40), sec, src: 'wa', from: ph, byN: name, day: today(), no: '' }); }
    catch (e) { if (/already exists/i.test(String(e.message || e))) return true; throw e; }
    await say(ph, 'kv-' + w, sec ? `⏳ ${cam} — ${LV_LBL[LV_SEC.indexOf(sec)].replace(/^🎥 /, '').replace(/ \(.*\)$/, '')} ki video ban rahi hai · andaza ${LV_ETA[sec]}.${hsNote()}` : cam === '*' ? '⏳ Sab cameras ki abhi ki tasveer aa rahi hai (5-20 sec).' : `⏳ ${cam} ki abhi ki tasveer aa rahi hai (${LV_ETA[0]}).`);
    return true;
  }
  async function lvRec(ph, w, cam) {   // ⏺ sirf mazeed camera, sirf malik — billClip.xc[].r (bill-clip / live-cam 30 s mein)
    if (!isMalik(ph)) { await say(ph, 'kx-' + w, '✕ Recording chalu / band sirf malik kar sakta hai.'); return true; }
    const ref = BA.doc('billClip'), sn = await ref.get(), d = sn.exists ? sn.data() || {} : {}, X = Array.isArray(d.xc) ? d.xc.map(x => ({ ...x })) : [];
    const x = X.find(v => String(v.n || '').toLowerCase() === String(cam).toLowerCase());
    if (!x) { await say(ph, 'kx-' + w, `✕ ${cam}: counter camera ki recording hamesha chalu rehti hai.`); return true; }
    x.r = x.r ? 0 : 1; await ref.set({ xc: X }, { merge: true });
    await say(ph, 'kw-' + w, x.r ? `⏺ ${cam} ki recording CHALU — PC 30 sec mein shuru karega. Pichhle waqt ki video ab se aage ki milegi.` : `⏹ ${cam} ki recording BAND.`); return true;
  }
  async function lvStage(ph, name, w, pk, d) {
    if (!pk || pk[2] != null) return false; const n = Number(pk[1]);
    if (d.stg === 'lv') {
      const C = Array.isArray(d.c) ? d.c : [];
      if (n === C.length + 1) { await pendDrop(ph); return await lvReq(ph, name, w, '*', 0); }
      const c = C[n - 1]; if (!c) { await say(ph, 'kx-' + w, '✕ Yeh number list mein nahi.'); return true; }
      await pendSet(ph, { stg: 'lw', cam: c, w, by: name }); await say(ph, 'kq-' + w, lvMenu(c, isMalik(ph))); return true;
    }
    const c = d.cam || {};
    if (d.stg === 'lt') { await say(ph, 'kx-' + w, `${TM_HELP}\n\n0 = chhoro`); return true; }   // v1.13: waqt ka intezar — number nahi
    if (n === 8) { await pendSet(ph, { stg: 'lt', cam: c, w, by: name }); await say(ph, 'kq-' + w, `🕒 *${c.n}* — kis waqt ki video?\n\n${TM_HELP}\nRecording sirf pichhle ${rkTxt(await rkMin())} ki hoti hai.\n\n0 = chhoro`); return true; }
    if (n === 9 && !c.c) { await pendDrop(ph); return await lvRec(ph, w, c.n); }
    if (!(n >= 1 && n <= 7)) { await say(ph, 'kx-' + w, `✕ 1 se ${c.c ? 8 : 9} tak number bhejein (0 = chhoro).`); return true; }
    await pendDrop(ph); return await lvReq(ph, name, w, c.n, LV_SEC[n - 1]);
  }
  async function lvStart(ph, name, w, m) {
    if (!canLive(ph)) { await say(ph, 'kv-' + w, '✕ Live camera sirf malik / Mubeen dekh sakte hain.'); return true; }
    const C = await camsOf();
    if (!C.length) { await say(ph, 'kx-' + w, '✕ Camera ki list abhi PC se nahi aayi — app → Bill tally ⋮ ⚙️ Camera setup / PC on hai?'); return true; }
    if (m[1]) {   // 'live 3' / 'live 3 4'
      const c = C[Number(m[1]) - 1];
      if (Number(m[1]) === C.length + 1 && !m[2]) return await lvReq(ph, name, w, '*', 0);
      if (!c) { await say(ph, 'kx-' + w, `✕ ${m[1]} number ka camera nahi — sirf "live" likhein, list aa jayegi.`); return true; }
      if (m[2]) return await lvStage(ph, name, w, ['', m[2]], { stg: 'lw', cam: c });
      await pendSet(ph, { stg: 'lw', cam: c, w, by: name }); await say(ph, 'kq-' + w, lvMenu(c, isMalik(ph))); return true;
    }
    await pendSet(ph, { stg: 'lv', c: C, w, by: name });
    await say(ph, 'kq-' + w, '📹 *Kaun sa camera?*\n\n' + C.map((c, i) => `${i + 1} ${c.c ? '🖥' : '📹'} ${c.n}${c.on ? ' ⏺' : ''}`).join('\n') + `\n${C.length + 1} 📸 Sab cameras ki abhi ki tasveer\n\nNumber bhejein (0 = chhoro) · ⏺ = recording chalu`);
    return true;
  }
  async function ask(ph, name, w, p) {
    if (!p.amt) { await say(ph, 'kx-' + w, `✕ Raqam samajh nahi aayi. Aise likhein:\n1 Imran 5000 (payment li)\n2 Imran 5000 (payment di)\n3 Imran 5000 Aslam (transfer)`); return true; }
    if (!p.a || (p.k === 3 && !p.b)) { await say(ph, 'kx-' + w, p.k === 3 ? '✕ Transfer: dono naam likhein — 3 Imran 5000 Aslam' : '✕ Naam likhein — ' + p.k + ' Imran 5000'); return true; }
    const A = await find(p.a), B = p.k === 3 ? await find(p.b) : [];
    if (!A.length || (p.k === 3 && !B.length)) { await say(ph, 'kx-' + w, `✕ "${!A.length ? p.a : p.b}" naam ka koi khata nahi mila. Naam ka koi aur hissa likh kar dobara bhejein.`); return true; }
    await pendSet(ph, { k: p.k, amt: p.amt, daily: !!p.daily, note: String(p.note || '').slice(0, 200), a: A.map(x => x.id), b: B.map(x => x.id), w, by: name });
    const head = `${KN[p.k]} · ${rsT(p.amt)}` + (p.k === 3 ? '' : ` · Daily Sale: ${p.daily ? 'HAAN' : 'NAHI'}`);
    await say(ph, 'kq-' + w, p.k === 3 ? `${head}\n\nKIS SE (pehla):\n${listTxt(A)}\n\nKIS KO (doosra):\n${listTxt(B)}\n\nDo number bhejein, jaise: 1 1\n(10 min mein · ghalat ho to 0)` : `${head}\n\n${listTxt(A)}\n\nNumber bhejein (10 min mein · ghalat ho to 0)`);
    return true;
  }
  async function pick(ph, name, w, text, d) {
    const m = PICK_RE.exec(text); if (!m) return false;
    if (!d || d.stg) return false;
    const FV = require('firebase-admin/firestore').FieldValue, drop = () => PEND.update({ [ph]: FV.delete() }).catch(() => {});
    const n1 = Number(m[1]), n2 = m[2] == null ? 0 : Number(m[2]);
    if (n1 === 0) { await drop(); await say(ph, 'kx-' + w, '↩ Theek hai — kuch nahi lagaya.'); return true; }
    await parties();
    const A = PT.get((d.a || [])[n1 - 1]), B = d.k === 3 ? PT.get((d.b || [])[n2 - 1]) : null;
    if (d.k === 3 && !n2) { await say(ph, 'kx-' + w, '✕ Transfer ke liye DO number bhejein, jaise: 1 2'); return true; }
    if (!okParty(A) || (d.k === 3 && !okParty(B))) { await say(ph, 'kx-' + w, '✕ Yeh number list mein nahi. List wala number bhejein.'); return true; }
    if (d.k === 3 && A.id === B.id) { await say(ph, 'kx-' + w, '✕ Dono khate ek hi hain — do alag number bhejein.'); return true; }
    const ow = clean(d.w);
    if (d.k !== 3 && !okNote(d.note)) return await askTf(ph, name, w, { kd: 'p', k: d.k, pid: A.id, amt: d.amt, daily: d.daily !== false, ow }, `${KN[d.k]} · ${A.name} · ${rsT(d.amt)}`);
    await drop();
    try { const r = d.k === 3 ? await mkTransfer(A, B, d.amt, ow, ph, name) : await mkPay(d.k, A, d.amt, d.daily, String(d.note || ''), ow, ph, name); await say(ph, 'kw-' + w, r.txt, r.id); }
    catch (e) { if (/already exists/i.test(String(e.message || e))) return true; throw e; }
    return true;
  }
  // { text, from (number), wid, ts (ms), quoted (jis paigham ka reply), quiet (true = anjaan number par chup) } → true = yeh kharcha ka hukum tha (aage koi aur na chhere)
  async function apply({ text, from, wid, ts, quoted, quiet, biz: inBiz }) {
    const ph = normPh(from), name = who(ph); if (!ph || !name || cfg.on === false) return false;
    const w = clean(wid); if (!w) return false;
    if (REM_RE.test(text) || OFF_RE.test(text)) return await remCmd(ph, name, w, text, ts);
    if (CANCEL_RE.test(text)) {
      const q = clean(quoted); if (!q) return false;
      if (!isMalik(ph)) { await say(ph, 'kc-' + w, '✕ Cancel sirf malik kar sakta hai.'); return true; }
      let ref = KH.doc('wk' + q), sn = await ref.get();
      if (!sn.exists) { try { const o = await Q.where('wid', '==', String(quoted)).limit(1).get(); const ke = o.empty ? '' : String((o.docs[0].data() || {}).ke || ''); if (ke) { ref = KH.doc(ke); sn = await ref.get(); } } catch (e) { log('kh-wa cancel dhoond: ' + e.message); } }
      if (!sn.exists) return false;
      const e = sn.data() || {}; if (!e.wa) return false;
      if (e.deleted) { await say(ph, 'kc-' + w, '↩ Yeh entry pehle hi wapas ho chuki hai.'); return true; }
      if (e.waFrom !== ph && !isMalik(ph)) { await say(ph, 'kc-' + w, '✕ Yeh entry ' + (e.byName || 'kisi aur') + ' ne lagayi thi — wohi ya malik wapas kar sakta hai.'); return true; }
      const t = Date.now(), del = { deleted: true, updatedAt: t, updatedBy: 'pc-wa', rev: (Number(e.rev) || 1) + 1 };
      if (e.transferId) { const b = KH.firestore.batch(); ['out', 'in'].forEach(r => b.set(KH.doc('transfer-' + e.transferId + '-' + r), del, { merge: true })); await b.commit(); } else await ref.set(del, { merge: true });
      log(`↩ WhatsApp entry wapas: ${e.id} ${rsT(e.amount / 100)} (${name})`);
      await say(ph, 'kc-' + w, `↩ Wapas ho gaya: ${rsT(e.amount / 100)}${e.note ? ' — ' + String(e.note).slice(0, 80) : ''}`); return true;
    }
    const fresh = !ts || Date.now() - ts <= 10 * 60000;
    const vm = VID_RE.exec(text);
    if (vm) { if (!fresh) return true;   // v1.11: 🎥 sirf malik / Mubeen (video dono ko jati hai)
      if (!isMalik(ph) && !base.prTo.includes(ph)) { await say(ph, 'kv-' + w, '✕ Bill ki video sirf malik / Mubeen mangwa sakte hain.'); return true; }
      try { await biz.collection('billClipWa').doc('wv' + w.slice(0, 30)).create({ st: 'new', at: Date.now(), by: 'wa', no: vm[1], sid: '', pc: '', day: today(), src: 'wa', from: ph, byN: name }); }
      catch (e) { if (/already exists/i.test(String(e.message || e))) return true; throw e; }
      await say(ph, 'kv-' + w, `⏳ Bill #${vm[1]} ki video ban rahi hai — aap aur Mubeen dono ko aa jayegi (10-30 s).${hsNote()}`); return true; }
    const lm = LIVE_RE.exec(text);
    if (lm) { if (!fresh) return true; return await lvStart(ph, name, w, lm); }   // v1.12: 📹
    const ltm = LIVE_T_RE.exec(text);
    if (ltm && isT(ltm[2])) { if (!fresh) return true;   // v1.13: 'live 3 3:45'
      if (!canLive(ph)) { await say(ph, 'kv-' + w, '✕ Live camera sirf malik / Mubeen dekh sakte hain.'); return true; }
      const C = await camsOf(), c = C[Number(ltm[1]) - 1]; if (!c) { await say(ph, 'kx-' + w, `✕ ${ltm[1]} number ka camera nahi — sirf "live" likhein, list aa jayegi.`); return true; }
      return await lvTime(ph, name, w, c, ltm[2]); }
    if (looksT(text)) { const tp = fresh ? await pendGet(ph) : null;   // v1.13 / v1.14: camera chunne ke baad waqt ('lt' = samajh na aaye to madad, khamosh nahi)
      if (tp && (tp.stg === 'lt' || (tp.stg === 'lw' && isT(text)))) return await lvTime(ph, name, w, tp.cam, text); }
    if (HZ_RE.test(text)) { if (!fresh) return true;
      await BA.doc('reportConfig').set({ reportNow: Date.now(), waOnly: 'h', waFor: isMalik(ph) ? '' : ph }, { merge: true }); await say(ph, 'kw-' + w, '⏳ Hazri ki report aa rahi hai (1 minute).'); return true; }
    if (REP_RE.test(text)) { if (!fresh) return true;
      await pendSet(ph, { stg: 'r', w, by: name }); await say(ph, 'kq-' + w, '📊 Kaun si report?\n\n1 Daily Sale ka hisaab\n2 Larka-wise' + (isMalik(ph) ? '\n3 Dukan ka profit\n4 Teeno' : '') + '\n5 Hazri (larke)\n6 Udhaar (wasooli nahi aayi)\n7 Sab codes (kya kya likh sakte hain)\n8 Maal khatam hone wala (bikri + stock)' + (await gintiOk(ph) ? '\n9 Stock report (aaj ki ginti — PDF)' : '') + (isMalik(ph) ? '\n10 Mandi ki khabar (lo / rakho / becho)' : '') + '\n\nNumber bhejein (0 = chhoro)'); return true; }
    let pd = fresh ? await pendGet(ph) : null;
    if (pd && pd.stg === 'f') { const r = await tafseel(ph, name, w, text, pd); if (r !== null) return r; pd = await pendGet(ph); }
    if (fresh && (PICK_RE.test(text) || STG_RE.test(text))) { if (pd && pd.stg && pd.stg !== 'f' && await stage(ph, name, w, text, pd)) return true; }
    if (PICK_RE.test(text)) return await pick(ph, name, w, text, pd);
    if (inBiz && looksName(text)) return fresh ? await nameAsk(ph, name, w, text) : false;
    const p2 = parse2(text);
    if (p2) {
      const age2 = ts ? Date.now() - ts : 0; if (age2 > 60 * 60000) return true;
      if (age2 > 10 * 60000) { await say(ph, 'kx-' + w, `✕ Yeh paigham ${Math.round(age2 / 60000)} min purana hai (PC band tha?) — nahi lagaya. Dobara bhej dein.`); return true; }
      return await ask(ph, name, w, p2);
    }
    const p = parse(text); if (!p) return false;
    const pid = Object.keys(num).find(k => pad3(num[k]) === p.code);
    if (!pid) { if (!quiet) await say(ph, 'kx-' + w, `✕ ${p.code} number ka koi kharcha khata nahi. (App: WhatsApp Parchi ⋮ → 🔢 Kharcha WhatsApp se — list dekhein)`); return !quiet; }
    const age = ts ? Date.now() - ts : 0;
    if (age > 60 * 60000) return true;   // bohat purana (history) — chup
    if (age > 10 * 60000) { await say(ph, 'kx-' + w, `✕ ${p.code}: yeh paigham ${Math.round(age / 60000)} min purana hai (PC band tha?) — nahi lagaya. Dobara bhej dein.`); return true; }
    if (!p.amt) { await say(ph, 'kx-' + w, `✕ ${p.code}: raqam samajh nahi aayi. Aise likhein: ${p.code} Imran ne paisa liya 4900`); return true; }
    const ps = await KH.doc(pid).get(), party = ps.exists ? ps.data() || {} : null;
    if (!party || party.deleted || party.type !== 'party' || !party.kharcha) { await say(ph, 'kx-' + w, `✕ ${p.code}: yeh kharcha khata nahi mila (hata diya gaya?).`); return true; }
    if (party.active === false) { await say(ph, 'kx-' + w, `✕ ${p.code} ${party.name}: yeh khata BAND hai.`); return true; }
    if (!okNote(p.note)) return await askTf(ph, name, w, { kd: 'c', code: p.code, pid, amt: p.amt, ow: w }, `${p.code} ${party.name} · ${rsT(p.amt)}`);
    return await mkKh(p.code, pid, party, p.amt, p.note, w, w, ph, name);
  }
  // v1.19 (21 Dec): 🤖 wa-agent (":" wala madadgar) ko WAHI khate / baqaye ka hisaab — sirf parhna
  // v1.20 (21 Dec): ⇄ madadgar ka TRANSFER (malik ke ": ok" ke BAAD hi) — WAHI mkTransfer (Business number wala raasta) + 10 min wapas (wahi cancel qaida)
  async function undoTr(tid) {
    const out = KH.doc('transfer-' + tid + '-out'), sn = await out.get(); if (!sn.exists) return '↩ Yeh transfer nahi mila.';
    const e = sn.data() || {}; if (!e.wa) return '↩ Yeh WhatsApp wala transfer nahi — app se hatayein.';
    if (e.deleted) return '↩ Yeh transfer pehle hi wapas ho chuka hai.';
    const t = Date.now(), del = { deleted: true, updatedAt: t, updatedBy: 'pc-wa', rev: (Number(e.rev) || 1) + 1 }, b = KH.firestore.batch();
    ['out', 'in'].forEach(r => b.set(KH.doc('transfer-' + tid + '-' + r), del, { merge: true })); await b.commit();
    log(`↩ WhatsApp transfer wapas (madadgar): ${e.fromName} -> ${e.toName} ${rsT(e.amount / 100)}`);
    return `↩ Wapas ho gaya: ${rsT(e.amount / 100)} · ${e.fromName} → ${e.toName}${await balLine(e.fromPartyId)}${await balLine(e.toPartyId)}`;
  }
  // v1.23 (24 Dec): 🧾 madadgar se KHARCHA (malik ke "ok" ke BAAD hi) — WAHI entry jo "001 … 4900" banata hai (payment · Daily mein · PC voucher khud) + 10 min wapas
  async function mkKhar(party, amt, note0, ow, ph, name) {
    const id = 'wk' + clean(ow), t = Date.now(), note = (String(party.name || '') + ' - ' + (note0 ? note0 + ' - ' : '') + '📲 WhatsApp ' + name).slice(0, 300);
    await KH.doc(id).create({ id, type: 'entry', kind: 'payment', partyId: party.id, amount: Math.round(Number(amt) * 100), date: today(), note, dailyIncluded: true, posPending: false, wa: clean(ow), waFrom: ph, by: 'pc-wa', byName: name, updatedBy: 'pc-wa', createdAt: t, updatedAt: t, rev: 1 });
    log(`🔢 kharcha WhatsApp (madadgar): ${party.name} ${rsT(amt)}`); return id;
  }
  async function sameToday(pid, paisa) { const sn = await KH.where('partyId', '==', pid).where('date', '==', today()).get(); return sn.docs.some(x => { const e = x.data() || {}; return e.type === 'entry' && !e.deleted && Number(e.amount) === paisa; }); }
  async function undoKh(id) {
    const ref = KH.doc(String(id)), sn = await ref.get(); if (!sn.exists) return '↩ Yeh entry nahi mili.';
    const e = sn.data() || {}; if (!e.wa) return '↩ Yeh WhatsApp wali entry nahi — app se hatayein.';
    if (e.deleted) return '↩ Yeh entry pehle hi wapas ho chuki hai.';
    await ref.set({ deleted: true, updatedAt: Date.now(), updatedBy: 'pc-wa', rev: (Number(e.rev) || 1) + 1 }, { merge: true });
    log(`↩ WhatsApp kharcha wapas (madadgar): ${e.id} ${rsT(e.amount / 100)}`); return `↩ Wapas ho gaya: ${rsT(e.amount / 100)} — entry hata di.`;
  }
  const ag = { parties: async () => { await parties(); return PT || new Map(); }, okParty, entriesOf, balOf, sgn, mkTransfer, undoTr, codes: () => num, mkKhar, sameToday, undoKh, skipsBal };
  return { apply, looks, looksName, waits, startRem, remTick, who: ph => who(normPh(ph)), ver: VER, ag };
}
module.exports = make; module.exports.parse = parse; module.exports.parse2 = parse2; module.exports.looksName = looksName; module.exports.pdfMake = pdfMake; module.exports.looks = looks; module.exports.normPh = normPh;
