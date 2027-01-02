// label-scr.js — v2.614.0: 🏷 LABEL SCREEN (☰ Label · Stock ⋮ Label). Malik 30 Dec 2026: "WhatsApp wala label ka kaam tez kar lo aur scan wala bhi saath bana do".
//   Phone ka camera (ya haath wala scanner / naam) khud barcode parhta hai — tasveer kahin nahi jati, WhatsApp nahi, AI nahi.
//   Scan -> item khula -> apna number pad -> "12 label Print" = labelJobs (WAHI hukum jo Stock ka 🏷 deta hai) -> server PC label-print. Phir camera agle item ke liye taiyar.
//   Label SIRF Print button (ya PC ka Enter) se nikalta hai: agla scan pichhle ko khud kabhi nahi chhapta, khali tadad = Print band. Khud dobara chhapna kahin nahi.
//   List = aaj ke MERE label, har line par haal (line mein · chhap raha · printer ruka + wajah · PC chup · net nahi) + Rok do / Baqi N. Line dabao = wohi item dobara khula.
//   Transfer note: jin par ✓ laga hai un ka ASAL transfer note form (pos-stock lbToNote) — naya form nahi. Ban chuka = line par "Note 123".
import { nxIc } from './nx-ic.js?v=2.624.0';
import { smartFind } from './dukan/dhoond.js?v=2.624.0';

const $ = id => document.getElementById(id);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const num = n => (Math.round((Number(n) || 0) * 1000) / 1000).toLocaleString('en-PK', { maximumFractionDigits: 3 });
const ls = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch {} }, js(k) { try { return JSON.parse(localStorage.getItem(k) || '{}') || {}; } catch { return {}; } } };
const svg = (d, s = 22, w = 2) => `<svg aria-hidden="true" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const I = { back: '<path d="M15 5l-7 7 7 7"/>', torch: '<path d="M13 3L6 13h5l-1 8 8-11h-6z"/>', bk: '<path d="M21 5H9l-6 7 6 7h12zM17 9l-6 6M11 9l6 6"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>' };
const HOLD = 450, MAX = 200, BIG = 100, CHUP = 15000, OLD = 2 * 3600e3;   // PC 2 ghante purana hukum nahi chhapta (label-print)
let A = null, dlg = null, cam = null, audio = null, stopJ = null, tick = 0, msgT = 0;
const mono = () => performance.now();
const S = { it: null, q: '', camOn: null, seen: { code: '', at: -9e9 }, unk: { code: '', n: 0 }, hold: 0, msg: null, jobs: [], jOk: false, me: { g: 0, x: 0 }, pend: new Map(), kb: { s: '', at: 0, t0: 0, t: 0, g: 0 }, html: new Map(), bye: false, torch: false, day: 0, sel: 0, kbd: false };
const owner = () => A.isOwner();
const ur = t => `<span class="lb-ur" dir="rtl">${esc(t)}</span>`;
const T = (u, r) => owner() ? `<span class="lb-ro">${esc(r)}</span>` : `${ur(u)}<small>${esc(r)}</small>`;   // larka Urdu parhta hai, malik Roman
const nmHTML = (id, name) => { const u = owner() ? '' : A.urdu(id); return u ? `${ur(u)}<small>${esc(name)}</small>` : `<b class="lb-en">${esc(name)}</b>`; };
const hm = t => new Date(Number(t) || 0).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }).toLowerCase();
const day0 = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d.getTime(); };
const upar = () => !!$('dialog')?.open;   // transfer note ka form upar khula hai

/* ---------- kholna / band ---------- */
export function labelOpen(api) {
  A = api; css();
  if (!dlg) {
    dlg = document.createElement('dialog'); dlg.id = 'lbDlg'; dlg.className = 'lb-dlg'; dlg.tabIndex = -1; dlg.setAttribute('aria-label', 'Label');
    dlg.innerHTML = `<div class="lb-hd"><div class="lb-in"><div class="lb-t"><button type="button" class="lb-hb" data-lb="back" aria-label="Wapas">${svg(I.back)}</button><h1>Label</h1><span id="lbN" class="lb-n"></span></div><div id="lbSb" class="lb-sb"><input id="lbQ" type="search" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search" aria-label="Item ka naam"><span id="lbPh" class="lb-ph"></span><button type="button" class="lb-sbt" data-lb="mic" id="lbMic" aria-label="Bol kar dhoondo"></button><button type="button" class="lb-sbt cam" data-lb="cam" id="lbCamB" aria-label="Camera"></button></div></div></div>
      <div class="lb-in lb-cw"><div id="lbCam" class="lb-cam" hidden><video id="lbVid" playsinline muted></video><i class="lb-ln"></i><button type="button" class="lb-tq" data-lb="torch" aria-label="Light">${svg(I.torch, 22)}</button><span id="lbCl" class="lb-cl"></span></div></div>
      <div id="lbM" class="lb-m"></div><div class="lb-mw"><div id="lbMsg" class="lb-msg" role="status" hidden></div></div><div id="lbF" class="lb-f"></div>`;
    document.body.appendChild(dlg);
    dlg.addEventListener('click', onClick);
    dlg.addEventListener('cancel', e => { e.preventDefault(); step(); });
    dlg.addEventListener('close', () => { if (dlg.open) return; if (S.bye) { S.bye = false; stopAll(); return; } dlg.showModal(); dlg.focus(); step(); });   // Android ka tez back khirki khud band kar deta hai = wapas + ek qadam
    $('lbQ').addEventListener('input', e => { S.q = e.target.value; S.sel = 0; phSync(); paintMain(); paintFoot(); camSync(); });
    document.addEventListener('visibilitychange', () => { if (dlg.open) camSync(); });
    document.addEventListener('nt-lb-note', () => { if (dlg.open) paint(); });
  }
  Object.assign(S, { it: null, q: '', msg: null, hold: 0, bye: false, jobs: [], jOk: false }); S.html.clear(); $('lbQ').value = '';
  if (S.camOn == null) S.camOn = ls.get('sam-lb-cam') != null ? ls.get('sam-lb-cam') === '1' : innerWidth < 1000;
  if (!dlg.open) dlg.showModal(); dlg.focus(); window.addEventListener('keydown', onKey, true);
  A.start(); A.cloud.labelMe().then(m => { S.me = m || S.me; paint(); }).catch(() => {});
  suno(); let sv = null; clearInterval(tick); tick = setInterval(() => { if (document.hidden) return; const v = [A.ver()?.length, A.loaded(), A.err()].join(); if (day0() !== S.day) suno(); if (v !== sv) { sv = v; paint(); } else { if (!upar()) { paintMain(true); if (!S.it && !S.q) paintFoot(); } camSync(); } }, 700);
  paint();
}
function suno() { S.day = day0(); try { stopJ?.(); } catch {} stopJ = A.cloud.listenLabelJobs(S.day - 864e5, list => { S.jobs = list || []; S.jOk = true; if (dlg.open) paint(); }); }
window.ntLbClose = () => { if (!dlg || !dlg.open || upar()) return false; step(); return true; };
function stopAll() { window.removeEventListener('keydown', onKey, true); camStop(); clearInterval(tick); tick = 0; try { stopJ?.(); } catch {} stopJ = null; }
function shut() { if (dlg.open) { S.bye = true; dlg.close(); } }
// ek waqt ek qadam: tadad -> likha naam -> bahar
function step() { if (S.it) { chhoro(); return; } if (S.q) { setQ(''); paint(); return; } shut(); }
function setQ(v) { S.q = v; S.sel = 0; const q = $('lbQ'); if (q && q.value !== v) q.value = v; if (!v) q?.blur(); phSync(); }

/* ---------- transfer note ka ☑ ----------
   Khud ☑ sirf wo label jo ISI screen se, isi phone se nikle ('sam-lb-ck' {id: {v, n, s, y, t}}). Transfer note / Rack bharo / Purchase / Stock 🏷 se nikle label list mein hain magar ☐ (un ka maal pehle hi note mein ho sakta hai).
   n = note mein kitna maal (Baqi wale label mein pehla hissa bhi) · kal ke ☐ baqi label neeche 'Kal' mein, khud ☑ nahi (y = aaj ka din jab chune). */
const CK = () => ls.js('sam-lb-ck');
function ckSet(f) { const c = CK(); f(c); for (const k of Object.keys(c)) if (Date.now() - (Number(c[k]?.t) || 0) > 3 * 864e5) delete c[k]; ls.set('sam-lb-ck', JSON.stringify(c)); }
const ckOn = (c, j) => { const e = c[j.id]; return !!e && e.v === 1 && (!isKal(j) || e.y === S.day); };
const ckN = (c, j) => Number(c[j.id]?.n) || Number(j.copies) || 0;
const kalWale = (c, tn) => S.jobs.filter(j => j.by === A.uid() && isKal(j) && c[j.id]?.v === 1 && !tn[j.id] && gina(j) && j.status !== 'new');

/* ---------- item khula ---------- */
const jaaMere = () => S.jobs.filter(j => j.by === A.uid() && Number(j.at) >= S.day), isKal = j => Number(j.at) < S.day;
const nikle = j => j.status === 'cancelled' || j.status === 'failed' ? Math.max(0, Number(j.sent) || 0) : Number(j.copies) || 0;
const aaj = (id, code) => jaaMere().filter(j => String(j.itemId) === String(id) && String(j.code) === String(code) && !j.cancelReq && j.status !== 'skipped').reduce((t, j) => t + nikle(j), 0);
function openItem(r, code, o = {}) {
  const L = A.rows(r); if (!L.length) { say('اس آئٹم کا بارکوڈ نہیں', `${r.name}: POS mein barcode nahi hai`, 'bad'); beep(false); return false; }
  const x = L.find(y => y.code === code); S.it = { id: String(r.id), name: r.name, code: x ? x.code : L.length === 1 && !o.scan ? L[0].code : '', v: '', yes: false, bq: o.bq || '' }; if (o.n) S.it.v = String(o.n);
  S.msg = null; setQ(''); shape(); paint(); $('lbM').scrollTop = 0; dlg.focus(); return true;
}
const cur = () => { const r = S.it && A.row(S.it.id), L = r ? A.rows(r) : []; return { r, L, x: L.find(y => y.code === S.it?.code) || null }; };   // rate har dafa taza
function chhoro() {   // ✕ / back: likhi tadad ho to 5 second Wapas
  const p = S.it; S.it = null; S.seen.at = mono(); shape(); if (p?.v) say('چھوڑ دیا', `${kata(p.name)}: ${p.v} label nahi bheje`, '', () => { S.it = p; }, 5000); paint();
}
const kata = t => { t = String(t || ''); return t.length > 26 ? t.slice(0, 25) + '…' : t; };
function key(k) {
  const x = S.it; if (!x) return; if (k === 'bk') x.v = x.v.slice(0, -1); else if (/^\d$/.test(k)) { const v = (x.v + k).replace(/^0+/, ''); if (v.length > 3) return; x.v = v; } x.yes = false; paintMain(); paintFoot();
}
function chhapo() {
  const p = S.it; if (!p || p.busy) return; const { r, x } = cur(), n = Number(p.v) || 0;
  if (!r || !x) { say('پہلے پیکٹ چنیں', 'Pehle chuno kaun sa label', 'bad'); return; } if (!(n > 0)) { say('کتنے لیبل؟', 'Tadad likho', 'bad'); return; }
  if (n > MAX) { say('ایک دفعہ میں 200 تک', `Ek dafa mein ${MAX} tak. ${MAX} nikaal kar baqi dobara`, 'bad'); beep(false); return; }
  if (n >= BIG && !p.yes) { p.yes = true; shape(); paint(); return; }
  p.busy = true; const pj = p.bq ? S.jobs.find(j => j.id === p.bq) : null; let o = null; const ex = p.bq ? 0 : S.me.x;
  try { o = A.cloud.labelSend({ itemId: p.id, code: x.code, name: r.name, qty: x.qty, rate: x.price, copies: n, x: ex }, A.geo); } catch (e) { p.busy = false; say('نہیں گیا', 'Nahi gaya: ' + (e?.message || e), 'bad'); return; }
  S.pend.set(o.id, { at: Date.now(), ok: false }); o.p.then(() => { const q = S.pend.get(o.id); if (q) q.ok = true; if (dlg.open) paintMain(); }, e => { S.pend.delete(o.id); say('لیبل نہیں گیا', `${kata(r.name)}: label nahi gaya. ${/permission/i.test(String(e?.code || e?.message)) ? 'Ijazat nahi' : e?.message || e}`, 'bad', null, 9000); beep(false); });
  ckSet(c => { const b = pj && c[pj.id], s0 = pj ? (Number(b?.s) || 0) + (Number(pj.sent) || 0) : 0; c[o.id] = pj ? { v: b ? b.v : 0, n: Math.min(ckN(c, pj), s0 + n), s: s0, t: Date.now() } : { v: 1, t: Date.now() }; });
  if (p.bq) { const m = ls.js('sam-lb-bq'); m[p.bq] = Date.now(); for (const k of Object.keys(m)) if (Date.now() - m[k] > 3 * 864e5) delete m[k]; ls.set('sam-lb-bq', JSON.stringify(m)); }
  S.it = null; S.msg = null; S.seen.at = mono(); shape(); beep(true); buzz(); paint(); $('lbM').scrollTop = 0; try { window.ntLikhiDone?.(p.id, 'l'); } catch {}
}
function rokDo(id) { const j = S.jobs.find(x => x.id === id); if (!j || !['new', 'printing'].includes(j.status) || j.cancelReq) return; A.cloud.cancelLabel(id).then(() => say('روک رہے ہیں', `${kata(j.name)}: rok rahe hain`, ''), () => say('نہیں رکا', 'Nahi ruka, label nikal chuke', 'bad')); }

/* ---------- scan ---------- */
function onCode(raw, how) {
  const c = String(raw || '').trim(); if (!c || !A.loaded()) return; const f = A.find(c);
  if (!f) {   // camera ek jhalak mein ghalat bhi parh leta hai: 3 dafa wohi aaye tab bolo
    if (how === 'c') { S.unk = S.unk.code === c ? { code: c, n: S.unk.n + 1 } : { code: c, n: 1 }; if (S.unk.n < 3) { S.seen.at = -9e9; return; } }
    S.unk = { code: '', n: 0 }; beep(false); say('یہ کوڈ سسٹم میں نہیں', `${c} system mein nahi. Naam likh kar dhoondo`, 'bad'); return;
  }
  S.unk = { code: '', n: 0 };
  if (!f.r) { beep(false); say('یہ آئٹم دکان کی لسٹ میں نہیں', `${kata(f.name)}: dukan ki list mein nahi`, 'bad'); return; }
  if (S.it) {   // tadad likhi ho to agla scan kuch nahi badalta (na chhapta hai, na mitata)
    if (S.it.id === String(f.r.id) && S.it.code === f.code) return;
    if (S.it.v) { beep(false); say('پہلے پرنٹ یا ✕ دبائیں', 'Pehle Print dabao ya ✕', 'bad'); return; }
  }
  if (openItem(f.r, f.code, { scan: !f.code })) { beep(!!f.code); buzz(); if (!f.code) say('اس پیکٹ کا لیبل بند ہے، نیچے سے چنیں', 'Is packet ka label band hai, neeche se chuno', 'bad'); }
}

/* ---------- shakal ---------- */
function say(u, r, k = '', undo = null, ms = 0) { S.msg = { u, r, k, undo }; clearTimeout(msgT); msgT = setTimeout(() => { S.msg = null; paintMsg(); }, ms || (undo ? 5000 : k === 'bad' ? 4500 : 2500)); paintMsg(); }
function paintMsg() { const e = $('lbMsg'); if (!e) return; const m = S.msg; e.hidden = !m; if (m) { e.className = 'lb-msg ' + m.k; e.innerHTML = `<div>${T(m.u, m.r)}</div>${m.undo ? `<button type="button" data-lb="undo">${owner() ? 'Wapas' : ur('واپس')}</button>` : ''}`; } }
function set(id, html) { const e = $(id); if (!e || S.html.get(id) === html) return; S.html.set(id, html); e.innerHTML = html; }
function paint() { if (!dlg?.open) return; paintHead(); paintMain(); paintFoot(); paintMsg(); camSync(); }
function paintHead() {
  const n = jaaMere().filter(j => j.status === 'done').reduce((t, j) => t + (Number(j.total) || Number(j.copies) || 0), 0); set('lbN', n ? `Aaj ${num(n)} label` : '');
  $('lbSb').hidden = !!S.it; const m = $('lbMic'); set('lbMic', nxIc('mic', 21)); m.hidden = !(window.SpeechRecognition || window.webkitSpeechRecognition); set('lbCamB', nxIc('cam', 23)); $('lbCamB').classList.toggle('is-in', !!S.camOn); phSync();
}
function phSync() { const h = $('lbPh'); if (!h) return; h.hidden = !!S.q; const t = owner() ? 'Naam likho ya scan karo' : `${ur('نام لکھیں یا اسکین کریں')}`; if (h.innerHTML !== t) h.innerHTML = t; }
const pkNm = (x, r) => Number(r?.pack) > 1 && Math.abs(x.qty - Number(r.pack)) < 1e-9 ? (r.cName || 'Carton') : x.qty === 1 ? '1 ' + (r?.uName || 'Pcs') : A.pkName(x.qty, r);
// PC / printer ki wajah larke ke liye Urdu mein (jo na pehchani jaye wo neeche Roman mein likhi aati hai)
const WJ = [[/shayad nahi nikle/i, 'سب نہیں نکلے، گن کر باقی دبائیں'], [/nahi hat raha/i, 'پرنٹر بند کریں، 10 سیکنڈ بعد چلائیں'], [/aur program/i, 'پرنٹر پر کوئی اور پرنٹ پھنسا ہے، مالک کو بتائیں'], [/shayad nikal|taqreeban/i, 'شاید نکل چکے، پہلے پرنٹر دیکھیں'], [/paper|kaghaz|khatam/i, 'کاغذ ختم، نیا رول لگائیں'], [/pause|ruka hua/i, 'پرنٹر رکا ہے، اس کا بٹن دبائیں'], [/offline|nahi mila|jawab nahi|usb/i, 'پرنٹر بند ہے، بٹن اور تار دیکھیں'], [/error|aage nahi/i, 'پرنٹر کی لال بتی؟ اس کا بٹن دبائیں'], [/atki/i, 'لائن اٹکی ہے، 2 منٹ میں خود چلے گی'], [/purana hukum/i, 'پرانا ہو گیا، دوبارہ نکالیں'], [/naya hukum/i, 'اس کا نیا لیبل نکل چکا']];
const sf = t => String(t || '').replace(/▶ ?/g, '').replace(/ — /g, ', ');
const wj = t => WJ.find(([r]) => r.test(String(t || '')))?.[1] || '';
// line ka haal: [Urdu, Roman, rang, kam, Roman wajah larke ke liye]
function haal(j) {
  const p = S.pend.get(j.id), now = Date.now(), tot = Number(j.total) || (Number(j.copies) || 0) + (Number(j.x) || 0), sent = Math.min(tot, Number(j.sent) || 0), age = now - (Number(j.at) || now);
  if (j.cancelReq && ['new', 'printing'].includes(j.status)) return ['روک رہے ہیں', 'rok rahe hain', 'am'];
  if (j.status === 'new') {
    if (p && !p.ok) return now - p.at > 3500 || navigator.onLine === false ? ['نیٹ نہیں — نیٹ آتے ہی جائے گا', 'net nahi, net aate hi jayega', 'am', 'rok'] : ['جا رہا ہے', 'ja raha hai', '', 'rok'];
    if (age > OLD) return ['پرانا ہو گیا، دوبارہ نکالیں', 'purana ho gaya, dobara nikalo', 'rd'];
    const age2 = S.jobs.filter(k => k.id !== j.id && (k.status === 'printing' || (k.status === 'new' && Number(k.at) < Number(j.at))) && !k.cancelReq && now - (Number(k.at) || 0) < OLD).length;
    if (age2) return [`لائن میں · ${age2} آگے`, `line mein, ${age2} aage`, '', 'rok']; return age > CHUP ? ['پی سی چپ ہے — پی سی آن ہے؟', 'PC chup hai. PC on hai?', 'rd', 'rok'] : ['پرنٹر کو جا رہا ہے', 'printer ko ja raha hai', '', 'rok'];
  }
  if (j.status === 'printing') return j.stuck?.why ? [`${wj(j.stuck.why) || 'پرنٹر رکا ہے، دیکھیں'} · ${sent}/${tot}`, `printer ruka: ${sf(j.stuck.why).slice(0, 70)} · ${sent}/${tot}`, 'rd', 'rok', wj(j.stuck.why) ? '' : sf(j.stuck.why).slice(0, 50)] : [`نکل رہے ہیں ${sent}/${tot}`, `nikal rahe hain ${sent}/${tot}`, 'bl', 'rok'];
  const bq = tot > sent && ['failed', 'cancelled'].includes(j.status) && !ls.js('sam-lb-bq')[j.id] && !j.baqiSent ? Math.min(MAX, tot - sent) : 0;
  if (j.status === 'done') return ['نکل گئے', 'nikal gaye', 'gn']; if (j.status === 'cancelled') return [`روک دیا${sent ? ` · ${sent} نکلے` : ''}`, `rok diya${sent ? `, ${sent} nikle` : ''}`, 'am', sent && bq ? 'bq' + bq : ''];
  const w = wj(j.error); return [w || 'نہیں نکلے', sf(j.error || 'nahi nikle').slice(0, 110), 'rd', bq ? 'bq' + bq : '', w ? '' : sf(j.error).slice(0, 60)];
}
const gina = j => !['cancelled', 'failed', 'skipped'].includes(j.status) && !j.cancelReq;
const noteLos = () => { const tn = A.marks(), c = CK(); return [...jaaMere(), ...kalWale(c, tn)].filter(j => gina(j) && !tn[j.id] && ckOn(c, j) && !(j.status === 'new' && Date.now() - Number(j.at) > OLD)); };
function rowHTML(j, tn, c, cn) {
  const h = haal(j), r = A.row(j.itemId), z = Number(j.qty) || 1, many = r && (A.rows(r).length > 1 || z !== 1), nt = tn[j.id], u = owner() ? '' : A.urdu(j.itemId), on = ckOn(c, j), O = owner();
  const ck = !cn ? '' : !nt && gina(j) ? `<button type="button" class="lb-ck${on ? ' is-in' : ''}" data-lb="ck|${esc(j.id)}" aria-pressed="${on}" aria-label="Transfer note mein">${on ? nxIc('ok', 15, 3.4) : ''}</button>` : '<span class="lb-ck"></span>';
  const note = !nt ? '' : nt.no ? ` · Note ${esc(nt.no)}` : O ? ' · note ban raha hai' : ` · ${ur('نوٹ بن رہا ہے')}`;
  return `<div class="lb-r">${ck}<button type="button" class="lb-mm" data-lb="dob|${esc(j.id)}"><span class="lb-nm">${u ? ur(u) : `<b class="lb-en">${esc(j.name || 'Item')}</b>`}</span><small class="${h[2]}">${many ? `<i class="lb-z">${esc(r ? pkNm({ qty: z }, r) : num(z))}</i>` : ''}<span>${O ? esc(h[1]) : ur(h[0])}</span>${!O && h[4] ? `<em class="lb-wj">${esc(h[4])}</em>` : ''}<em>${hm(j.at)}${note}</em></small></button><b class="lb-c">${num(j.copies)}${Number(j.x) ? `<i>+${num(j.x)}</i>` : ''}</b>${h[3] === 'rok' ? `<button type="button" class="lb-bx" data-lb="rok|${esc(j.id)}">${O ? 'Rok do' : ur('روکو')}</button>` : /^bq/.test(h[3] || '') ? `<button type="button" class="lb-bx w" data-lb="bq|${esc(j.id)}|${h[3].slice(2)}">${O ? 'Baqi' : ur('باقی')} ${h[3].slice(2)}</button>` : ''}</div>`;
}
const kbOn = () => S.kbd || innerWidth >= 1000;   // PC / keyboard: chuni line par roshni, Enter = wohi item
const chup = t => `<div class="lb-e">${t}</div>`;
let FQ = { q: '', v: null, L: [] };
function find(q) { if (FQ.q !== q || FQ.v !== A.ver()) { const r = smartFind(A.items(), q, x => x.name + ' ' + (A.urdu(x.id) || '') + ' ' + (x.code || ''), x => x.id, 40); FQ = { q, v: A.ver(), L: [...r.hits, ...(r.near || [])].slice(0, 40) }; } return FQ.L; }
function paintMain(soft) {
  if (!dlg?.open) return; if (soft && (S.it || S.q)) return;
  if (A.err()) { set('lbM', chup(`<b>Items nahi aaye</b><span>${esc(A.err())}</span><button type="button" class="lb-cb" data-lb="retry">Dobara</button>`)); return; }
  if (!A.loaded()) { set('lbM', chup(`<i class="lb-sp"></i>${T('آئٹم آ رہے ہیں', 'Items aa rahe hain')}`)); return; }
  if (S.it) { set('lbM', `<div class="lb-in">${itemHTML()}</div>`); return; }
  if (S.q) { const L = find(S.q); set('lbM', `<div class="lb-in">${L.length ? `<div class="lb-card">${L.map((r, i) => `<button type="button" class="lb-r l${kbOn() && i === S.sel ? ' kb' : ''}" data-lb="open|${esc(r.id)}"><span class="lb-fn">${nmHTML(r.id, r.name)}</span></button>`).join('')}</div>` : chup(`<b>${T('نہیں ملا', 'Nahi mila, naam ka thora hissa likho')}</b>`)}</div>`); return; }
  const cn = A.canNote(), tn = cn ? A.marks() : {}, c = CK(), byAt = (a, b) => (Number(b.at) || 0) - (Number(a.at) || 0), K = cn ? kalWale(c, tn).sort(byAt).slice(0, 60) : [];
  const L = jaaMere().sort(byAt); if (!L.length && !K.length) { set('lbM', !S.jOk ? chup('<i class="lb-sp"></i>') : chup(`<b>${T('آئٹم اسکین کریں', 'Item scan karo')}</b><span>${T('پھر تعداد لکھیں، لیبل نکل آئیں گے', 'Phir tadad likho, label nikal aayenge')}</span>`)); return; }
  const all = K.length && K.every(j => ckOn(c, j));
  set('lbM', `<div class="lb-in">${L.length ? `<div class="lb-card">${L.slice(0, 120).map(j => rowHTML(j, tn, c, cn)).join('')}</div>` : ''}${K.length ? `<div class="lb-kh"><span>${T('کل کے، نوٹ باقی', 'Kal ke, note baqi')}</span><button type="button" data-lb="kal">${owner() ? (all ? 'Koi nahi' : 'Sab chuno') : ur(all ? 'کوئی نہیں' : 'سب چنیں')}</button></div><div class="lb-card">${K.map(j => rowHTML(j, tn, c, cn)).join('')}</div>` : ''}</div>`);
}
function itemHTML() {
  const p = S.it, { r, L, x } = cur(); if (!r) return chup('<b>Item nahi mila</b>'); const ja = x ? aaj(p.id, x.code) : 0;
  return `<div class="lb-op"><div class="lb-oh"><span class="lb-onm">${nmHTML(p.id, r.name)}</span><button type="button" class="lb-del" data-lb="chhoro" aria-label="Chhoro">${svg(I.x, 22, 2.6)}</button></div>
    <div class="lb-tq2"><span class="lb-rt">${!x ? T('کون سا؟', 'Kaun sa label?') : x.price > 0 ? `Rs ${num(x.price)}` : `<i class="lb-am">${T('ریٹ نہیں ہے', 'Rate nahi hai')}</i>`}</span><span class="lb-v${p.v ? '' : ' no'}">${p.v || '<i class="lb-cr"></i>'}</span><span class="lb-lb">${T('لیبل', 'label')}</span></div>
    ${L.length > 1 || !x ? `<div class="lb-zs">${L.map(y => `<button type="button" class="${y.code === p.code ? 'is-in' : ''}" data-lb="z|${esc(y.code)}" aria-pressed="${y.code === p.code}"><b>${esc(pkNm(y, r))}</b><small>${y.price > 0 ? 'Rs ' + num(y.price) : 'rate nahi'}</small></button>`).join('')}</div>` : ''}
    ${ja || (S.me.x && !p.bq) ? `<div class="lb-inf">${ja ? `<span>${T(`آج ${ja} جا چکے`, `aaj ${num(ja)} ja chuke`)}</span>` : ''}${S.me.x && !p.bq ? `<span>${T(`${S.me.x} زیادہ خود نکلیں گے`, `+${S.me.x} khud zyada niklenge`)}</span>` : ''}</div>` : ''}</div>`;
}
function paintFoot() {
  if (!dlg?.open) return; const f = $('lbF');
  if (S.it) {
    const p = S.it, { x } = cur(), n = Number(p.v) || 0, ok = !!x && n > 0, k = d => `<button type="button" data-lb="k|${d}">${d}</button>`; f.className = 'lb-f pad'; f.hidden = false;
    set('lbF', `<div class="lb-in">${[1, 2, 3].map(k).join('')}<button type="button" class="p2" data-lb="k|bk" aria-label="Mitao">${svg(I.bk, 27)}</button>${[4, 5, 6].map(k).join('')}<button type="button" class="pk${p.yes ? ' yes' : ''}" data-lb="chhapo"${ok ? '' : ' disabled'}><b>${n || ''}</b><span>${p.yes ? (owner() ? 'label? Haan' : ur('لیبل؟ ہاں')) : 'Print'}</span></button>${[7, 8, 9].map(k).join('')}${`<button type="button" class="p0" data-lb="k|0">0</button>`}</div>`); return;
  }
  const L = !S.q && A.canNote() ? noteLos() : []; f.className = 'lb-f'; f.hidden = !L.length; const n = new Set(L.map(j => String(j.itemId))).size, c = CK();
  set('lbF', L.length ? `<div class="lb-in"><button type="button" class="lb-go" data-lb="note">${T('ٹرانسفر نوٹ', 'Transfer note')}<i>${n} item · ${num(L.reduce((t, j) => t + ckN(c, j), 0))}</i></button></div>` : '');
}

/* ---------- ungli ---------- */
const hold = () => { S.hold = mono() + HOLD; }; const shape = hold;   // screen badli = agla tap 0.45 s nahi gina jata (do dafa ka tap ghalat button par na gire)
async function onClick(e) {
  const b = e.target.closest?.('[data-lb]'); if (!b || b.disabled) return; const [a, x, y] = b.dataset.lb.split('|'); if (a !== 'k' && mono() < S.hold) return; if (a === 'k' && mono() < S.hold - HOLD + 180) return; b.blur();
  if (a === 'k') { key(x); buzz(); return; }
  if (a === 'back') { step(); return; } if (a === 'chhoro') { chhoro(); return; } if (a === 'chhapo') { chhapo(); return; } if (a === 'undo') { const f = S.msg?.undo; S.msg = null; if (f) { f(); shape(); paint(); } return; }
  if (a === 'z') { S.it.code = x; S.it.yes = false; paintMain(); paintFoot(); return; }
  if (a === 'cam') { S.camOn = !S.camOn; ls.set('sam-lb-cam', S.camOn ? '1' : '0'); if (S.camOn && S.q) setQ(''); paint(); return; }
  if (a === 'torch') { const t = cam?.s?.getVideoTracks()[0]; if (t) { S.torch = !S.torch; t.applyConstraints({ advanced: [{ torch: S.torch }] }).catch(() => { S.torch = false; say('لائٹ نہیں', 'Light nahi chalti', 'bad'); }); } return; }
  if (a === 'mic') { mic(); return; } if (a === 'retry') { A.retry(); return; }
  if (a === 'open') { const r = A.row(x); if (r) openItem(r, ''); else say('یہ آئٹم دکان کی لسٹ میں نہیں', 'Yeh item dukan ki list mein nahi', 'bad'); return; }
  if (a === 'dob' || a === 'bq') { const j = S.jobs.find(k => k.id === x), r = j && A.row(j.itemId); if (r) openItem(r, j.code, a === 'bq' ? { n: y, bq: j.id } : {}); else say('یہ آئٹم نہیں ملا', 'Yeh item ab list mein nahi', 'bad'); return; }
  if (a === 'rok') { rokDo(x); return; }
  if (a === 'ck') { const j = S.jobs.find(k => k.id === x); if (!j) return; ckSet(c => { const on = ckOn(c, j), v = { ...(c[x] || {}), t: Date.now() }; if (isKal(j)) { v.v = 1; v.y = on ? 0 : S.day; } else v.v = on ? 0 : 1; c[x] = v; }); paintMain(); paintFoot(); return; }
  if (a === 'kal') { const c0 = CK(), K = kalWale(c0, A.marks()), all = K.every(j => ckOn(c0, j)); ckSet(c => { for (const j of K) c[j.id] = { ...c[j.id], y: all ? 0 : S.day }; }); paintMain(); paintFoot(); return; }
  if (a === 'note') { const L = noteLos(); if (!L.length) return; shape(); camStop(); const c = CK(), o = A.toNote(L.map(j => ({ id: j.id, itemId: j.itemId, z: Number(j.qty) || 1, n: ckN(c, j) })), { g: S.me.g }); if (!o?.n) say('نوٹ نہیں بنا', 'Yeh items stock ki list mein nahi', 'bad'); else if (o.lost) A.notice(`${o.lost} label ke item stock ki list mein nahi, note mein nahi aaye`); }
}

/* ---------- haath wala scanner / keyboard (stock-audit jaisa): jaldi jaldi aane wale harf = scan, ek ek = haath se likha ---------- */
function isScan(s, K, now) {
  const n = s.length, avg = n > 1 ? (K.at - K.t0) / (n - 1) : 0, end = now - K.at; if (!/\d/.test(s)) return n > 5 && avg < 40;
  if (n >= 6) { if (end < 260) { K.g = avg; return true; } return false; }
  if (n > 1 && avg < 40 && end < 90) return true; if (n === 1 && end < 45) return true;
  if (K.g >= 40 && n > 1 && avg <= K.g * 1.3 && end <= K.g * 1.6 + 20 && A.find(s)) return true;
  return !S.it && !!A.find(s);
}
function onKey(e) {
  if (!dlg?.open || upar()) return; e.stopImmediatePropagation(); if (e.isComposing || e.ctrlKey || e.altKey || e.metaKey) return; const inQ = e.target?.id === 'lbQ', K = S.kb, now = mono();
  if (e.key === 'Escape') { e.preventDefault(); step(); return; }
  if (e.key === 'Enter') {
    clearTimeout(K.t); const s = K.s; K.s = ''; if (e.target?.closest?.('button') && !s) return; e.preventDefault(); if (e.repeat) return;
    if (s && !(inQ && !/\d/.test(s)) && isScan(s, K, now)) { offCam(); if (inQ) setQ(''); onCode(s, 'k'); return; }
    flush(s, inQ); if (inQ) { if (/\d/.test(S.q) && !/\s/.test(S.q.trim()) && A.find(S.q)) { const c = S.q; setQ(''); onCode(c, 'k'); return; } const L = S.q ? find(S.q) : [], h = L.length === 1 ? L[0] : kbOn() ? L[S.sel] : null, r = h && A.row(h.id); if (r) openItem(r, ''); else if (h) say('یہ آئٹم دکان کی لسٹ میں نہیں', 'Yeh item dukan ki list mein nahi', 'bad'); return; }
    if (S.it && mono() >= S.hold) chhapo(); return;
  }
  if (e.key === 'Backspace' && S.it && !inQ) { e.preventDefault(); key('bk'); return; }
  if (/^Arrow/.test(e.key)) {   // PC: ↑ ↓ = search ki line · ← → = packet
    const d = /Down|Right/.test(e.key) ? 1 : -1, ud = /Up|Down/.test(e.key);
    if (S.it && !ud) { const { L } = cur(), i = L.findIndex(y => y.code === S.it.code); if (L.length > 1) { e.preventDefault(); S.it.code = L[(i < 0 ? 0 : i + d + L.length) % L.length].code; S.it.yes = false; paintMain(); paintFoot(); dlg.querySelector('.lb-zs .is-in')?.scrollIntoView({ block: 'nearest' }); } }
    else if (S.q && ud) { const n = find(S.q).length; if (n) { e.preventDefault(); S.kbd = true; S.sel = Math.max(0, Math.min(n - 1, S.sel + d)); paintMain(); dlg.querySelector('.lb-r.kb')?.scrollIntoView({ block: 'nearest' }); } }
    return; }
  if (e.key.length !== 1) return;
  if (K.s && now - K.at > 115) { flush(K.s, inQ); K.s = ''; }
  if (!K.s) K.t0 = now; K.s += e.key; K.at = now; clearTimeout(K.t); if (!inQ) e.preventDefault();
  K.t = setTimeout(() => { const s = K.s; K.s = ''; if (s.length >= 6 && /\d/.test(s)) { K.g = (K.at - K.t0) / (s.length - 1); offCam(); if (inQ) setQ(''); onCode(s, 'k'); } else flush(s, inQ); }, 160);
}
function flush(s, inQ) { if (!s || inQ) return; if (S.it) { for (const ch of s) if (/\d/.test(ch)) key(ch); return; } $('lbQ').focus(); setQ(S.q + s); $('lbQ').focus(); paintMain(); paintFoot(); camSync(); }
function offCam() { if (!S.camOn) return; S.camOn = false; ls.set('sam-lb-cam', '0'); }   // PC par haath wala scanner chala = camera ki zaroorat nahi
function mic() {
  const R = window.SpeechRecognition || window.webkitSpeechRecognition; if (!R) return; const r = new R(); r.lang = owner() ? 'en-IN' : 'ur-PK'; r.interimResults = true; const b = $('lbMic'); b.classList.add('is-in');
  r.onresult = e => { const t = [...e.results].map(x => x[0].transcript).join(' ').trim(); if (t) { setQ(t); paintMain(); paintFoot(); camSync(); } }; r.onend = () => b.classList.remove('is-in'); r.onerror = () => { b.classList.remove('is-in'); say('آواز نہیں آئی', 'Awaz nahi aayi', 'bad'); }; try { r.start(); } catch {}
}
function buzz() { try { navigator.vibrate?.(8); } catch {} }
function beep(ok) { try { audio = audio || new (window.AudioContext || window.webkitAudioContext)(); if (audio.state === 'suspended') audio.resume(); const o = audio.createOscillator(), g = audio.createGain(); o.frequency.value = ok ? 1046 : 220; g.gain.value = 0.1; o.connect(g); g.connect(audio.destination); o.start(); o.stop(audio.currentTime + (ok ? 0.08 : 0.3)); } catch {} }

/* ---------- camera ---------- */
const camWant = () => dlg?.open && !document.hidden && S.camOn && A.loaded() && !upar();
function camSync() {
  const w = camWant(), show = w && !S.it && !S.q; $('lbCam').hidden = !show; if (show) { const t = cam?.er ? esc(cam.er) : owner() ? 'Item scan karo' : ur('آئٹم اسکین کریں'); if ($('lbCl').innerHTML !== t) $('lbCl').innerHTML = t; }
  if (w && !cam) camStart(); else if (!w && cam) camStop(); if (cam) cam.pause = !show;
}
async function detector() {
  const want = ['code_128', 'code_39', 'code_93', 'ean_13', 'ean_8', 'itf', 'codabar', 'upc_a', 'upc_e'];
  if ('BarcodeDetector' in window) { try { let f = want; try { const sup = await window.BarcodeDetector.getSupportedFormats(); f = want.filter(x => sup.includes(x)); } catch {} return new window.BarcodeDetector(f.length ? { formats: f } : undefined); } catch {} }
  if (!window.ZXing) await new Promise((ok, no) => { const s = document.createElement('script'); s.src = new URL('./vendor/zxing.min.js?v=0.21.3', import.meta.url).href; s.onload = ok; s.onerror = () => no(Error('Scanner nahi aaya, internet dekhein')); document.head.appendChild(s); });
  const Z = window.ZXing, hints = new Map(); hints.set(Z.DecodeHintType.TRY_HARDER, true); const reader = new Z.MultiFormatReader(); reader.setHints(hints); const cv = document.createElement('canvas'), cx = cv.getContext('2d', { willReadFrequently: true });
  return { detect: async v => { const vw = v.videoWidth, vh = v.videoHeight; if (!vw) return []; const k = Math.min(1, 900 / vw); cv.width = Math.round(vw * k); cv.height = Math.round(vh * k); cx.drawImage(v, 0, 0, cv.width, cv.height); try { const r = reader.decodeWithState(new Z.BinaryBitmap(new Z.HybridBinarizer(new Z.HTMLCanvasElementLuminanceSource(cv)))); return [{ rawValue: r.getText() }]; } catch { return []; } finally { try { reader.reset(); } catch {} } } };
}
async function camStart() {
  const c = cam = { on: true, t: 0, s: null, det: null, er: '' };
  try {
    if (!navigator.mediaDevices?.getUserMedia) throw Error('Camera nahi, naam likh kar dhoondo');
    c.det = await detector(); const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false });
    if (!c.on) { s.getTracks().forEach(t => t.stop()); return; } c.s = s; const v = $('lbVid'); v.srcObject = s; await v.play().catch(() => {}); S.torch = false; loop(c);
  } catch (e) { if (!c.on) return; c.er = /Permission|NotAllowed/i.test(String(e.name || e.message)) ? 'Camera ki ijazat nahi: 🔒 dabayein, Camera Allow' : String(e.message || e); camSync(); }
}
function camStop() { if (!cam) return; cam.on = false; clearTimeout(cam.t); try { cam.s?.getTracks().forEach(t => t.stop()); } catch {} cam = null; }
function loop(c) {
  if (!c.on) return;
  c.t = setTimeout(async () => {
    const v = $('lbVid');
    if (!c.pause && v && v.readyState >= 2) { try { const r = await Promise.race([c.det.detect(v), new Promise(ok => setTimeout(() => ok(null), 2000))]); if (!r) c.det = await detector(); const code = r && r[0] && String(r[0].rawValue || '').trim();
      if (code && c.on && !c.pause) { const same = code === S.seen.code && mono() - S.seen.at < 1100; S.seen = { code, at: mono() }; if (!same) onCode(code, 'c'); } } catch {} }   // wohi code tab hi dobara jab ~1 second saamne se hat chuka ho
    loop(c);
  }, 120);
}

/* ---------- rang nx.css ke --nx-* se (halki + andheri dono) ---------- */
function css() {
  if ($('lbCss')) return; const s = document.createElement('style'); s.id = 'lbCss'; const D = 'html body dialog#lbDlg';
  s.textContent = `
dialog.lb-dlg{position:fixed;inset:0;width:auto!important;height:auto!important;max-width:none!important;max-height:none!important;margin:0;overflow:hidden;font-family:Poppins,"Segoe UI",system-ui,sans-serif;font-size:15px;line-height:1.3;-webkit-tap-highlight-color:transparent;outline:0}
dialog.lb-dlg[open]{display:flex;flex-direction:column}.lb-dlg [hidden]{display:none!important}
${D}{border:0!important;border-radius:0!important;margin:0!important;padding:0!important;background:var(--nx-bg)!important;color:var(--nx-ink)!important;box-shadow:none!important}
${D} *{box-sizing:border-box}
${D} button{appearance:none;font-family:inherit;margin:0;min-height:0!important;min-width:0;box-shadow:none!important;text-shadow:none!important;transform:none;letter-spacing:0;cursor:pointer;color:inherit!important;background:transparent!important;border:0!important;padding:0;text-align:left;font-size:15px;font-weight:600;line-height:1.3}
${D} button:focus-visible{outline:2px solid var(--nx-blue)!important;outline-offset:1px}${D} button:disabled{opacity:.42;cursor:default}
${D} small{font-size:13.5px;font-weight:500;color:var(--nx-ink2)}
${D} .lb-ur{font-family:"Noto Naskh Arabic","Noto Sans Arabic","Geeza Pro","Segoe UI",Tahoma,sans-serif;font-weight:700;font-size:19px;line-height:1.35;unicode-bidi:isolate}
${D} .lb-in{width:100%;max-width:760px;margin:0 auto}
${D} .lb-hd{flex:none;background:var(--nx-hd);border-radius:0 0 21px 21px;padding:10px 13px 12px;padding-top:max(10px,env(safe-area-inset-top));color:#fff}
${D} .lb-t{display:flex;align-items:center;gap:10px}${D} .lb-t h1{flex:1;min-width:0;margin:0;font-size:21px;font-weight:700;line-height:1.25;color:#fff}
${D} .lb-n{font-size:15px;font-weight:700;color:#fff;white-space:nowrap}
${D} button.lb-hb{width:42px;height:42px;border-radius:14px!important;border:1px solid rgba(255,255,255,.28)!important;background:rgba(255,255,255,.12)!important;color:#fff!important;display:flex;align-items:center;justify-content:center;flex:none}
${D} .lb-sb{position:relative;height:46px;margin-top:9px;border-radius:15px;background:var(--nx-card);display:flex;align-items:center;gap:4px;padding:0 4px 0 13px}
${D} .lb-sb input{flex:1;min-width:0;height:44px!important;min-height:0!important;margin:0!important;border:0!important;outline:0!important;box-shadow:none!important;background:transparent!important;color:var(--nx-ink)!important;font:600 17px Poppins,system-ui,sans-serif!important;padding:0!important;appearance:none;-webkit-appearance:none;position:relative;z-index:1}
${D} .lb-sb input::-webkit-search-cancel-button{display:none}
${D} .lb-ph{position:absolute;left:14px;top:0;bottom:0;display:flex;align-items:center;color:var(--nx-ink2);font-size:16px;pointer-events:none}
${D} button.lb-sbt{width:42px;height:38px;border-radius:12px!important;color:var(--nx-navy)!important;display:flex;align-items:center;justify-content:center;flex:none;position:relative;z-index:2}${D} button.lb-sbt.cam{width:48px;background:var(--nx-soft)!important}${D} button.lb-sbt.is-in{background:var(--nx-blue)!important;color:#fff!important}
${D} .lb-cw{flex:none;padding:0 12px}
${D} .lb-cam{height:132px;margin-top:9px;border-radius:17px;background:linear-gradient(160deg,#3a4354,#1c2230);position:relative;overflow:hidden;color:#fff}${D} .lb-cam video{width:100%;height:100%;object-fit:cover;display:block}
${D} .lb-ln{position:absolute;left:12%;right:12%;top:50%;height:2px;background:#ff3b30;border-radius:2px;box-shadow:0 0 8px rgba(255,59,48,.8)}
${D} .lb-cl{position:absolute;left:50%;bottom:8px;transform:translateX(-50%);max-width:86%;background:rgba(10,14,24,.72);color:#fff;border-radius:999px;padding:3px 14px;font-size:14px;font-weight:600;text-align:center}${D} .lb-cl .lb-ur{font-size:16px;color:#fff}
${D} button.lb-tq{position:absolute;right:9px;top:9px;width:42px;height:42px;border-radius:50%!important;background:rgba(10,14,24,.6)!important;color:#fff!important;display:flex;align-items:center;justify-content:center;z-index:2}
${D} .lb-m{flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;padding:10px 12px 14px;display:flex;flex-direction:column}
${D} .lb-card{background:var(--nx-card);border:1px solid var(--nx-line);border-radius:17px;overflow:hidden}${D} .lb-card>*{border-radius:0!important}${D} .lb-card>*+*{border-top:1px solid var(--nx-line)!important}
${D} .lb-r{display:flex;align-items:center;gap:9px;min-height:54px;padding:5px 10px 5px 8px;width:100%}${D} button.lb-r.l{padding:7px 14px;width:100%;border-top:0!important}${D} .lb-card>button.lb-r.l+button.lb-r.l{border-top:1px solid var(--nx-line)!important}
${D} .lb-ck{width:26px;height:26px;flex:none}${D} button.lb-ck{border:2px solid var(--nx-bd2)!important;border-radius:8px!important;display:flex;align-items:center;justify-content:center;position:relative;background:var(--nx-card)!important}${D} button.lb-ck::after{content:"";position:absolute;inset:-12px -8px}${D} button.lb-ck.is-in{background:var(--nx-grn)!important;border-color:var(--nx-grn)!important;color:#fff!important}
${D} button.lb-mm{flex:1;min-width:0;display:flex;flex-direction:column;gap:0}
${D} .lb-nm{display:flex;align-items:center;gap:7px;min-width:0}${D} .lb-nm .lb-en{font-size:15.5px;font-weight:600;line-height:1.25;color:var(--nx-ink);overflow-wrap:anywhere}${D} .lb-nm .lb-ur{color:var(--nx-ink);line-height:1.5}
${D} .lb-z{font-style:normal;flex:none;font-size:13px;font-weight:700;color:var(--nx-navy);background:var(--nx-soft);border-radius:999px;padding:1px 9px;white-space:nowrap}
${D} .lb-mm small{display:flex;align-items:center;gap:7px;font-size:14px;font-weight:600;line-height:1.3;flex-wrap:wrap}${D} .lb-mm small .lb-ur{font-size:15.5px;line-height:1.45;color:inherit}${D} .lb-mm small em{font-style:normal;color:var(--nx-ink2);font-weight:500}${D} .lb-mm small em .lb-ur{font-size:15px;color:inherit}${D} .lb-mm small em.lb-wj{color:inherit;font-weight:600;overflow-wrap:anywhere}
${D} .lb-r.kb{background:var(--nx-soft)!important;box-shadow:inset 3px 0 0 var(--nx-blue)!important}${D} .lb-kh{display:flex;align-items:center;gap:10px;margin:14px 2px 7px;font-size:15px;font-weight:700;color:var(--nx-ink2)}${D} .lb-kh>span{flex:1;min-width:0;display:flex;align-items:center;gap:8px}${D} .lb-kh button{height:36px;border-radius:999px!important;padding:0 15px;background:var(--nx-card)!important;border:1px solid var(--nx-bd)!important;color:var(--nx-navy)!important;font-size:14.5px;font-weight:700}
${D} small.gn{color:var(--nx-ok)}${D} small.rd{color:var(--nx-red)}${D} small.am,${D} .lb-am{color:var(--nx-amb)}${D} small.bl{color:var(--nx-blue)}${D} .lb-am{font-style:normal;font-weight:700}${D} .lb-am small{color:inherit}
${D} .lb-c{flex:none;font-size:20px;font-weight:700;color:var(--nx-ink);white-space:nowrap}${D} .lb-c i{font-style:normal;font-size:14px;font-weight:700;color:var(--nx-ink2);margin-left:2px}
${D} button.lb-bx{height:44px;border-radius:13px!important;background:var(--nx-redb)!important;border:1px solid var(--nx-redl)!important;color:var(--nx-red)!important;padding:0 12px;font-size:14.5px;font-weight:700;flex:none;white-space:nowrap}${D} button.lb-bx.w{background:var(--nx-soft2)!important;border-color:var(--nx-bd)!important;color:var(--nx-navy)!important}${D} .lb-bx .lb-ur{font-size:17px;line-height:1.3;color:inherit}
${D} .lb-fn{display:flex;flex-direction:column;min-width:0}${D} .lb-fn .lb-en{font-size:16px;font-weight:600;color:var(--nx-ink)}
${D} .lb-e{margin:auto;padding:26px 16px;text-align:center;font-size:15.5px;font-weight:600;color:var(--nx-ink2);line-height:1.5;display:flex;flex-direction:column;align-items:center;gap:8px}${D} .lb-e b{font-size:18px;color:var(--nx-ink);display:flex;flex-direction:column}${D} .lb-e span{display:flex;flex-direction:column}${D} button.lb-cb{height:42px;border-radius:999px!important;padding:0 20px;background:var(--nx-grn)!important;color:#fff!important}
${D} .lb-sp{width:26px;height:26px;border-radius:50%;border:3px solid var(--nx-track);border-top-color:var(--nx-blue);animation:lbsp .8s linear infinite}@keyframes lbsp{to{transform:rotate(360deg)}}
${D} .lb-op{border:2px solid var(--nx-blue);border-radius:18px;background:var(--nx-card);padding:11px 13px 12px}
${D} .lb-oh{display:flex;align-items:flex-start;gap:10px}${D} .lb-onm{flex:1;min-width:0;display:flex;flex-direction:column}${D} .lb-onm .lb-en{font-size:20px;font-weight:700;line-height:1.3;color:var(--nx-ink)}${D} .lb-onm .lb-ur{font-size:25px;color:var(--nx-ink)}${D} .lb-onm small{font-size:15px;font-weight:600}
${D} button.lb-del{width:44px;height:44px;border-radius:13px!important;background:var(--nx-soft2)!important;border:1px solid var(--nx-bd)!important;color:var(--nx-navy)!important;display:flex;align-items:center;justify-content:center;flex:none}
${D} .lb-zs{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}${D} .lb-zs button{min-height:46px!important;padding:3px 14px;border-radius:13px!important;background:var(--nx-soft2)!important;border:1.5px solid var(--nx-bd)!important;color:var(--nx-ink)!important;display:flex;flex-direction:column;align-items:center;justify-content:center}${D} .lb-zs button b{font-size:15.5px;font-weight:700}${D} .lb-zs button.is-in{background:#2f5fb8!important;border-color:#2f5fb8!important;color:#fff!important}${D} .lb-zs .is-in small{color:#fff}
${D} .lb-tq2{display:flex;align-items:center;gap:10px;margin-top:11px}${D} .lb-rt{flex:1;min-width:0;font-size:18px;font-weight:700;color:var(--nx-navy);display:flex;flex-direction:column}
${D} .lb-v{min-width:112px;height:60px;border-radius:15px;border:2.5px solid var(--nx-blue);background:var(--nx-card);display:flex;align-items:center;justify-content:center;font-size:36px;font-weight:700;color:var(--nx-ink)}${D} .lb-cr{width:2px;height:32px;background:var(--nx-blue);animation:lbcr 1.1s steps(2) infinite}@keyframes lbcr{50%{opacity:0}}
${D} .lb-lb{display:flex;flex-direction:column;font-weight:700;color:var(--nx-ink)}
${D} .lb-inf{display:flex;flex-wrap:wrap;gap:4px 16px;margin-top:9px;font-weight:600;color:var(--nx-ink2)}${D} .lb-inf span{display:flex;align-items:center;gap:7px}${D} .lb-inf .lb-ur{font-size:16px}
${D} .lb-mw{position:relative;height:0;flex:none;z-index:4}
${D} .lb-msg{position:absolute;left:12px;right:12px;bottom:8px;margin:0 auto;max-width:736px;box-shadow:0 6px 20px rgba(8,16,40,.28)!important;border:1px solid var(--nx-bd);border-radius:14px;padding:9px 13px;display:flex;align-items:center;gap:10px;background:var(--nx-soft);color:var(--nx-navy);font-weight:600}${D} .lb-msg>div{flex:1;min-width:0;display:flex;flex-direction:column;align-items:flex-start}${D} .lb-msg small{color:inherit;font-weight:600}
${D} .lb-msg.bad{background:var(--nx-redb);color:var(--nx-red)}${D} .lb-msg button{height:40px;padding:0 16px;border-radius:999px!important;background:var(--nx-card)!important;color:var(--nx-navy)!important;font-weight:700;border:1px solid var(--nx-bd)!important}
${D} .lb-f{flex:none;background:var(--nx-foot);border-top:1px solid var(--nx-line);padding:9px 12px 11px;padding-bottom:max(11px,env(safe-area-inset-bottom))}
${D} .lb-f.pad{background:var(--nx-soft);border-top:1px solid var(--nx-bd);padding:8px;padding-bottom:max(8px,env(safe-area-inset-bottom))}${D} .lb-f.pad .lb-in{display:grid;grid-template-columns:repeat(4,1fr);grid-auto-rows:clamp(48px,7.6vh,62px);gap:7px}
${D} .lb-f.pad button{background:var(--nx-card)!important;color:var(--nx-ink)!important;border-radius:13px!important;display:flex;align-items:center;justify-content:center;font-size:27px;font-weight:700;border-bottom:1px solid var(--nx-bd)!important;touch-action:manipulation;user-select:none}${D} .lb-f.pad button:active{background:var(--nx-bd)!important}
${D} .lb-f.pad button.p2{background:var(--nx-bd)!important;color:var(--nx-navy)!important}${D} .lb-f.pad .p0{grid-column:span 3}
${D} .lb-f.pad button.pk{grid-row:span 3;background:var(--nx-grn)!important;color:#fff!important;flex-direction:column;gap:2px}${D} .lb-f.pad button.pk b{font-size:30px;line-height:1.1}${D} .lb-f.pad button.pk span{font-size:19px;color:#fff}${D} .lb-f.pad button.pk.yes{background:#b45309!important}${D} .lb-f.pad .pk .lb-ur{font-size:19px;color:#fff}
${D} button.lb-go{width:100%;height:54px;border-radius:16px!important;background:#2f5fb8!important;color:#fff!important;font-size:17.5px;font-weight:700;padding:0 17px;display:flex;align-items:center;justify-content:center;gap:10px;white-space:nowrap}${D} .lb-go small{color:#fff;font-size:14.5px;font-weight:600}${D} .lb-go i{font-style:normal;font-size:15px;font-weight:700;background:rgba(255,255,255,.2);border-radius:999px;padding:3px 12px}${D} .lb-go .lb-ur{color:#fff;font-size:20px;line-height:1.4}
`; document.head.appendChild(s);
}
