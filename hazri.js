// hazri.js — 👥 HAZRI (v2.416.0, 2026-11-30)
// v2.468.0 (9 Dec, malik: 'upar Hazri par click karein to scan se hazri lag jaye · Checkout ka button · ek dafa dabaya to chalta rahe jitne card scan karein'):
//   📷 Card scan ke upar 3 chips 🔄 Auto (purana) · ✅ Hazri · 🏠 Checkout = K.mode (phone yaad 'sam-hz-km') -> hzScan.m ('in' | 'co') -> PC hz-card v1.7. AI nahi.
// v2.464.0 (9 Dec, malik: 'sab mulazimo ke number par un ke card ki photo bhejne ka chip — PC · default mulazim on'): 🪪 Cards mein '📲 WhatsApp (N)' (tick wale —
//   default sab ☑) + har line ka 📲 (sirf woh ek). Card ki tasveer WAHI drawCard (print jaisi) -> blueAccess/hzcw-<phone> {id, p, c, n, im} (malik likhe) ->
//   blueAccess/hzSend {a 'cards', ps} -> PC hz-wa v1.8 har larke ke APNE number par (bina mobile = route) waOut {im, txt} -> hzcw mita deta hai. AI nahi.
// Malik (30 Nov): "larkon ka card banao — naam, kaam, code, phone + QR · PC ke camera par scan = hazri, ek ke baad ek jaldi · bahar jaye to bhi scan ·
//   chhutti ka waqt fix (7 bje) — us ke baad scan = chhutti, pehle jana ho to request WhatsApp par, main OK karoon · link par selfie = hazri pakki ·
//   hazri na lagi to larke ko WhatsApp, na bataye to 3 warning · kaam ka reminder + link, tasveer AI jaanche · hazri app bari hai, do apps kholna mushkil".
// Yahan: aaj ki list (hzDay — PC pc/hz-card.js likhta hai, sirf code / naam / kaam / waqt, number nahi) · 📷 Scan kiosk (PC / phone camera ya USB scanner,
//   har scan = hzScan/<id> naya doc, PC jawab usi doc mein — wajah ki chips = st 'go' + w) · ⋮ 🪪 Cards (PDF, QR = NT1|code|raaz, raaz blueAccess/hzCard)
//   · ⏰ Waqt (blueAccess/hzSet) · 📋 Kaam (hzKaam + hzKaamLog — AI ka nateeja PC banata hai) · ⚠️ Warnings (blueAccess/hzWarn).
// Likhna hazri app mein SIRF PC karta hai (hazri ka bluein). App mein AI NAHI — kaam ki tasveer ki jaanch PC ka Gemini.
// v2.417.0 (1 Dec, malik: 'duty ka time + Friday alag + har larke ka apna · bina mobile wale ka link doosre larke ke phone par · larkon ke khate (jamni) ·
//   khate ke upar mahine ka calendar · report sab larkon ki · roti WhatsApp se'): ⏰ duty = hzCmd 'sched' (PC -> hazri bluein) · data hzMon/<ym> (PC) ·
//   📲 hzSet.to ['2:3'] (code 2 ke paigham code 3 ke phone par) · 📒 Khate = party.hzc (app.js hzKhataNew / hzKhataLink) · 📊 report + PDF. Calendar khud hz-cal.js.

// v2.473.0 (9 Dec, malik: 'larkon ko paigham — 9 baje tak dukan pohancho warna shaam ko late · kal late / nahi aaye + time par walon ko shukriya · subah 8 baje'):
//   ⏰ Duty + qaide mein '🌅 Subah ka paigham' (hzSet.sb / sbt) + aakhri haal blueAccess/hzSb (PC hz-card v1.8 subahTick). AI nahi.
// v2.421.0 (1 Dec, malik: 'auto print card sab ka bhi aur akela akela ka bhi'): Cards par 🖨 Print (tick wale) + har line ka 🖨 (ek card) = A4 safha JPEG
//   (8 card, PDF jaisa naap, 200 dpi) -> WAHI cloud.a4Queue (k 'card') -> PC a4-print dukan ka A4 printer · haal watchA4Job (#hzPrs). AI nahi.

// v2.426.0 (1 Dec raat, malik: 'kaam wale reminder ki tasveer mein multiple pics · sab larkon ki selfie bhi saath mein aaye · card print par bhi' +
//   'Larkon ke khate mein naam sahi se nahi aa raha'): 🙂 hzPic/<code> (hazri app ki profile tasveer, PC hz-card v1.3) -> list / scan / cards / khate mein gol
//   tasveer + card (PDF / print) par baayein tasveer · 📋 kaam: 5 tak tasveerein (hzKaamLog.pn + /p, kholne par) · khate: mashware neeche apni line mein. AI nahi.
import { counts, parse, ymNow, ymAdd, ymLabel, MARK, HEX, rotiOf, ROTI_MAX } from './hz-cal.js?v=2.618.0';

const $ = id => document.getElementById(id);
const esc = x => String(x ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pad2 = n => String(n).padStart(2, '0');
const dayOf = t => { const d = new Date(t); return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`; };
const minOf = v => { const m = String(v ?? '').match(/^(\d{1,2}):(\d{2})/); return m ? Number(m[1]) * 60 + Number(m[2]) : null; };
const t12 = v => { const n = typeof v === 'number' ? v : minOf(v); return n == null ? String(v || '') : `${((Math.floor(n / 60) + 11) % 12) + 1}:${pad2(n % 60)} ${n < 720 ? 'am' : 'pm'}`; };
const ago = t => { const s = Math.max(0, Math.round((Date.now() - Number(t || 0)) / 1000)); return s < 90 ? s + ' s' : s < 5400 ? Math.round(s / 60) + ' min' : Math.round(s / 3600) + ' ghante'; };
const dur = m => m >= 60 ? `${Math.floor(m / 60)} gh ${m % 60} min` : `${m} min`;
const isPc = () => !!window.ntPcm || (window.innerWidth >= 900 && !('ontouchstart' in window));
const DEV = (() => { try { let d = localStorage.getItem('sam-hz-dev'); if (!d) { d = 'k' + Math.random().toString(36).slice(2, 8); localStorage.setItem('sam-hz-dev', d); } return d; } catch { return 'k' + Date.now().toString(36).slice(-6); } })();

let apOpen = false, tsOpen = false, stNames = null, sendSt = null, sendId = '', sendUn = null;
let cloud = null, notice = () => {}, own = false, canKaam = false, whoF = () => '', pdfF = null;
let view = 'list', menu = false, help = false, day = null, dayErr = '', unsubs = [], q = '';
let kaams = [], klog = [], kForm = null, kOpen = '', set = null, setErr = '', warn = null, codes = null, cardSel = new Set(), cardBusy = '';
let partiesF = () => [], khNewF = null, khLinkF = null, khOpenF = null, khRenF = null, khDelF = null, cardEd = '', cardOp = {}, cardMsg = null, prJobs = [], prBusy = '', waBusy = '', waSt = null;
let mon = { ym: ymNow(), M: null, err: '', unsub: null, asked: {} }, du = null, duEdit = 0, duOwn = null, cmdSt = null, cmdUn = null, khBusy = {}, khPick = 0, khQ = '', khOld = null, khOldMsg = '', repOpen = 0;
// v2.426.0: 🙂 larkon ki tasveer (hazri app ki profile photo -> PC -> hzPic/<code>) · kaam ki baqi tasveerein (hzKaamLog/<id>/p, kholne par)
let pics = {}, kPics = {};
// v2.531.0 (19 Dec 2026, malik: 'hazri check box — tick kar ke Hazri par click, time aaye aur hazri lag jaye · Mubeen bhi laga sakta hai'): ☑ haath ki hazri
//   list mein jis ki hazri nahi lagi us ke haal wale chip mein ☐ (ek ya kai) -> neeche '✅ Hazri lagao (N)' -> hzCmd 'hin' {cs, mk} -> PC hz-card v1.13 (waqt PC ka abhi ka,
//   hazri app mein 'Blue Khata se' — larke ko WhatsApp / selfie link NAHI) -> ⏳ / ✅ / ✕. Kaun: malik ya bharose wala (hzDay.hb = ⋮ Duty + qaide ka ✅ Scanner, na ho = Mubeen).
const HIN = { sel: new Set(), busy: new Set(), msg: null, id: '', un: null, t: 0 };
const hinCan = () => { if (own) return true; if (!canKaam) return false; const b = String(whoF() || '').toLowerCase().trim(); return !!b && (Array.isArray(day?.hb) ? day.hb.includes(b) : /mubeen/.test(b)); };
const hinOpen = r => !r.i && !r.o;
function hinBarHTML() {
  const n = [...HIN.sel].filter(c => (day?.rows || []).some(r => Number(r.c) === c && hinOpen(r))).length;
  const m = HIN.msg ? `<div class="hz-cmsg ${HIN.msg.st === 'ok' ? 'ok' : HIN.msg.st === 'x' ? 'al' : ''}">${HIN.msg.st === 'new' ? '⏳ ' : ''}${esc(HIN.msg.r)}</div>` : '';
  return `<div class="hz-hbar" id="hzHbar">${m}${n ? `<div class="hz-hrow"><button type="button" class="gn-save is-in" data-hz-hgo="1">✅ Hazri lagao (${n})</button><button type="button" class="gn-chip hz-sm" data-hz-hx="1">✕ Tick hatao</button><span class="gn-mut">waqt = abhi ka</span></div>` : ''}</div>`;
}
function hinEnd(st, r) { clearTimeout(HIN.t); try { HIN.un && HIN.un(); } catch {} HIN.un = null; HIN.busy.clear(); HIN.msg = { st, r }; if (view === 'list') paintBody(); }
async function hinOld(cs) {   // naye rules / naya PC abhi na aaya ho: malik ke liye purana raasta (calendar wala hzCmd 'att', waqt phone ka) — ek ek larka
  const d = new Date(), i = `${pad2(d.getHours())}:${pad2(d.getMinutes())}`, dd = dayOf(d), by = String(whoF() || 'Malik').slice(0, 40), run = HIN.id = 'o' + Date.now();
  let ok = 0; const bad = [];
  clearTimeout(HIN.t); HIN.t = setTimeout(() => { if (HIN.id === run && HIN.busy.size) hinEnd('x', '⚠️ PC ne jawab nahi diya — server PC on hai? Hazri lagi ho to list mein khud aa jayegi.'); }, 30000 + cs.length * 8000);
  for (const c of cs) {
    if (HIN.id !== run) return;
    try {
      const id = await cloud.hzCmdAdd('att', { c, d: dd, st: 'in', i, o: '' }, by);
      const x = await new Promise(res => { let un = null; const t = setTimeout(() => { try { un && un(); } catch {} res(null); }, 25000); un = cloud.listenHzCmd(id, y => { if (!y || y.st === 'new') return; clearTimeout(t); try { un && un(); } catch {} res(y); }); });
      if (x && x.st === 'ok') ok++; else bad.push(`code ${c}: ${x ? String(x.r || 'nahi hua') : 'PC chup'}`);
    } catch (e) { bad.push(`code ${c}: ${String(e?.message || e)}`); }
    HIN.busy.delete(c); if (view === 'list' && HIN.id === run) paintBody();
  }
  if (HIN.id === run) hinEnd(ok && !bad.length ? 'ok' : ok ? 'ok' : 'x', [ok ? `✅ ${ok} ki hazri lagi — ${t12(i)}` : '', bad.length ? '✕ ' + bad.join(' · ') : ''].filter(Boolean).join('  ').slice(0, 400));
}
async function hinGo() {
  const cs = [...HIN.sel].filter(c => (day?.rows || []).some(r => Number(r.c) === c && hinOpen(r))).sort((a, b) => a - b).slice(0, 40);
  if (!cs.length || HIN.busy.size) return;
  HIN.sel.clear(); cs.forEach(c => HIN.busy.add(c)); HIN.msg = { st: 'new', r: `${cs.length} ki hazri PC ko bhej di…` }; paintBody();
  let id = '';
  try { id = await cloud.hzCmdAdd('hin', own ? { cs, mk: 1 } : { cs }, String(whoF() || '').slice(0, 40)); }
  catch (e) { const pm = /permission/i.test(String(e?.message || e)); if (pm && own) { hinOld(cs); return; }
    hinEnd('x', pm ? '⚠️ Naye rules abhi nahi lage (ya ijazat nahi) — 5 min baad dobara azmayein' : '✕ Nahi gaya: ' + String(e?.message || e)); return; }
  HIN.id = id;
  HIN.t = setTimeout(() => { if (HIN.id === id && HIN.busy.size) hinEnd('x', '⚠️ PC ne 1 minute mein jawab nahi diya — server PC on hai? Hazri lagi ho to list mein khud aa jayegi.'); }, 60000);
  HIN.un = cloud.listenHzCmd(id, x => { if (!x || HIN.id !== id || x.st === 'new') return; if (own && x.st === 'x' && /Anjaan hukum/i.test(String(x.r || ''))) { clearTimeout(HIN.t); try { HIN.un && HIN.un(); } catch {} HIN.un = null; hinOld(cs); return; } hinEnd(x.st === 'ok' ? 'ok' : 'x', String(x.r || (x.st === 'ok' ? '✅ Ho gaya' : '✕ Nahi hua'))); });
}
const av = (c, n) => { const s = pics[String(c)]; return s ? `<img class="hz-av" src="${esc(s)}" alt="" loading="lazy" decoding="async">` : `<span class="hz-av hz-avn">${esc(String(n || '?').trim().slice(0, 1).toUpperCase() || '?')}</span>`; };

function dlg() {
  let d = $('hzDlg');
  if (!d) {
    d = document.createElement('dialog'); d.id = 'hzDlg'; d.className = 'gn-dlg hz-dlg'; document.body.append(d);
    d.addEventListener('close', () => { stopAll(); });
    d.addEventListener('cancel', e => { if (view !== 'list' || menu) { e.preventDefault(); window.ntHzClose(); } });
    d.addEventListener('click', onClick); d.addEventListener('input', onInput); d.addEventListener('change', onChange); d.addEventListener('keydown', onKey);
  }
  return d;
}
function stopAll() { kioskStop(); unsubs.forEach(u => { try { u(); } catch {} }); unsubs = []; monStop(); try { cmdUn && cmdUn(); } catch {} cmdUn = null; clearTimeout(HIN.t); try { HIN.un && HIN.un(); } catch {} HIN.un = null; HIN.id = ''; HIN.busy.clear(); HIN.sel.clear(); HIN.msg = null; }
window.ntHzClose = () => {   // phone back = ek qadam
  const d = $('hzDlg'); if (!d?.open) return false;
  if (menu) { menu = false; paint(); return true; }
  if (kForm) { kForm = null; paint(); return true; }
  if (duEdit) { duEdit = 0; paintBody(); return true; }
  if (khPick) { khPick = 0; paintBody(); return true; }
  if (view !== 'list') { if (view === 'kiosk') kioskStop(); view = 'list'; paint(); return true; }
  d.close(); return true;
};

export function openHazri(o) {
  cloud = o.cloud; notice = o.notice || notice; own = !!o.owner; canKaam = own || !!o.kaam; whoF = o.who || whoF; pdfF = o.pdf || null;
  partiesF = o.parties || partiesF; khNewF = o.khataNew || null; khLinkF = o.khataLink || null; khOpenF = o.khataOpen || null; khRenF = o.khataRen || null; khDelF = o.khataDel || null;
  view = o.tab === 'kiosk' ? 'kiosk' : 'list'; menu = false; help = false; kForm = null;
  const d = dlg(); if (!d.open) d.showModal();
  watch(); paint();
  if (view === 'kiosk') kioskStart();
}
function watch() {
  stopAll();
  const dd = dayOf(Date.now());
  unsubs.push(cloud.listenHzDay(dd, (x, e) => { if (e) { dayErr = /permission/i.test(String(e.message || e)) ? 'Hazri screen ki ijazat nahi (malik se 👥 Hazri ON karwayein)' : String(e.message || e); } else { day = x; dayErr = ''; } if (view === 'list') paintBody(); else if (view === 'kiosk') paintKioskPat(); }));
  if (cloud.listenHzPics) unsubs.push(cloud.listenHzPics((m, e) => { if (e || !m) return; const sig = Object.keys(m).map(k => k + ':' + m[k].length).sort().join(','); if (sig === pics.__s) return; pics = m; pics.__s = sig;
    if (view === 'list' || view === 'cards' || view === 'khate') paintBody(); else if (view === 'kiosk') paintRes(); }));
  if (canKaam) {
    unsubs.push(cloud.listenHzKaam((rows, e) => { if (!e) { kaams = rows || []; if (view === 'kaam') paintBody(); } }));
    unsubs.push(cloud.listenHzKaamLog(dd, (rows, e) => { if (!e) { klog = rows || []; for (const x of klog) { const kp = kPics[x.id]; if (kp && kp.g !== x.got) delete kPics[x.id]; } if (view === 'kaam') { paintBody(); if (kOpen) kPicsLoad(kOpen); } } }));
  }
}

// ---------- haal + ⋮ ----------
const TITLES = { list: '👥 Hazri', kiosk: '📷 Card scan', cards: '🪪 Cards', set: '⏰ Duty + qaide', bahar: '🖥 Bahar jane ki screen', kaam: '📋 Kaam', warn: '⚠️ Warnings', khate: '📒 Larkon ke khate', rep: '📊 Mahine ki report' };
function head() {
  const back = `<button type="button" class="gn-chip gn-bk" data-hz-back="1">‹</button>`;
  const mi = (k, t, on) => `<button type="button" class="gn-mi${on ? ' is-in' : ''}" data-hz-v="${k}">${t}</button>`;
  return `<div class="gn-head">${back}<b class="gn-t">${TITLES[view] || '👥 Hazri'}</b><span class="gn-hx">
    ${view === 'list' ? `<button type="button" class="gn-save is-in hz-scanb" data-hz-v="kiosk">📷 Scan</button>` : ''}
    <button type="button" class="gn-x" data-hz-menu="1" aria-label="Aur">⋮</button></span>
    ${menu ? `<div class="gn-menu">${mi('list', '👥 Aaj ki list', view === 'list')}${mi('kiosk', '📷 Card scan (kiosk)', view === 'kiosk')}
      ${own ? mi('cards', '🪪 Larkon ke cards (PDF)', view === 'cards') : ''}${canKaam ? mi('kaam', '📋 Kaam + reminder', view === 'kaam') : ''}
      ${canKaam ? mi('rep', '📊 Mahine ki report (sab larke)', view === 'rep') : ''}${own ? mi('khate', '📒 Larkon ke khate', view === 'khate') : ''}
      ${own ? mi('warn', '⚠️ Warnings', view === 'warn') + mi('set', '⏰ Duty ka waqt (Juma alag) / qaide', view === 'set') + mi('bahar', '🖥 Bahar jane ki screen (link)', view === 'bahar') : ''}
      <button type="button" class="gn-mi" data-hz-help="1">❓ Kaise kaam karta hai</button></div>` : ''}</div>`;
}
function helpHTML() {
  return `<div class="gn-help" data-hz-help="1">🪪 Har larke ka card (⋮ → Cards). Card PC ke camera ke saamne = <b>pehli dafa hazri</b>, phir <b>bahar</b> (wajah chunein) · bahar se aa kar = <b>wapsi</b> ·
  har larke ki <b>duty khatam</b> ke baad (Juma ko Juma wali) = <b>chhutti</b>. Pehle ghar jana ho = 🏠 chunein → malik / Mubeen ko WhatsApp, reply 1 = ijazat.<br>
  ☑ Card na ho to: list mein <b>nahi aaya</b> wale ka ☐ tick karein (ek ya kai) → <b>✅ Hazri lagao</b> = abhi ke waqt par hazri (malik / bharose wala; larke ko paigham nahi jata).<br>
  📲 Har hazri / chhutti par larke ko WhatsApp + selfie ka link (bina login, sirf live camera) — selfie = 🤳 hazri pakki.<br>
  ⚠️ Duty ke ${esc(String(set?.lm || 60))} min baad hazri na ho = larke ko WhatsApp; malik / Mubeen <b>bataya 3 7</b> likhein to us din warning nahi. 3 warning = malik ko khabar (app kisi ko nahi nikalti).<br>
  📋 Kaam: waqt par larke ko link — tasveer lagaye, 🤖 PC ka AI dekh kar malik ko tasveer ke saath report.<span class="gn-mut"> · tap = band</span></div>`;
}

// ---------- aaj ki list ----------
function stOf(r) {
  if (r.o) return ['🏠 ' + t12(r.o), 'done'];
  if (r.out) return ['🚶 ' + r.out, 'kam'];
  if (r.i) return ['✅ ' + t12(r.i) + (r.sf ? ' 🤳' : ''), 'ok'];
  if (r.lv === 'f') return ['🌴 chutti', 'wait'];
  if (r.off) return ['😴 off', 'wait'];
  return ['⬜ nahi aaya', 'bina'];
}
function patHTML() {
  const R = day?.rows || [], came = R.filter(r => r.i).length, out = R.filter(r => r.out && !r.o).length, gone = R.filter(r => r.o).length, lv = R.filter(r => !r.i && (r.lv === 'f' || r.off)).length;
  const live = day && Date.now() - Number(day.at || 0) < 12 * 60000;
  return `<div class="gn-pat" id="hzPat"><span class="gn-k">✅ ${came}/${Math.max(0, R.length - lv)}</span>${out ? `<span class="gn-k">🚶 ${out}</span>` : ''}${gone ? `<span class="gn-k">🏠 ${gone}</span>` : ''}${lv ? `<span class="gn-k">🌴 ${lv}</span>` : ''}
    <span class="gn-k">⏰ chhutti = duty khatam</span>${day && !live ? `<span class="gn-pc off">🔴 PC chup (${ago(day.at)})</span>` : ''}${day?.closed ? '<span class="gn-k al">🔒 aaj dukan band (hazri app)</span>' : ''}</div>`;
}
function rowHTML(r) {
  const [st, cl] = stOf(r);
  const l2 = [r.r ? esc(r.r) : '', r.e ? `🏠 ${esc(t12(r.e))}` : '', r.l ? `⏰ ${dur(Number(r.l))} late` : '', r.i && !r.sf && day?.sf ? '🤳 selfie baqi' : '', r.o && r.of ? '🤳 chhutti selfie' : '', r.v === 'card' ? '🪪 card' : r.v === 'wa' ? '📲 WhatsApp' : r.v === 'blue' ? '✋ haath se' : '',
    !r.i && r.w1 ? '⚠️ WhatsApp gaya' : '', r.tb ? `👍 bata diya (${esc(r.tb)})` : '', r.wn ? `⚠️ ${r.wn} warning` : '', r.q ? '⏳ request' : ''].filter(Boolean).join(' · ');
  return `<div class="gn-r hz-r st-${cl === 'bina' ? 'bina' : cl === 'ok' ? 'ok' : cl === 'kam' ? 'kam' : 'wait'}"><div class="gn-l1">${av(r.c, r.n)}<span class="hz-c">${esc(r.c)}</span><b>${esc(r.n)}</b><span class="gn-p"></span>${hinCan() && hinOpen(r) ? (HIN.busy.has(Number(r.c)) ? `<span class="gn-st wait">⏳ lag rahi…</span>` : `<label class="gn-st ${cl} hz-hin${HIN.sel.has(Number(r.c)) ? ' is-in' : ''}"><input type="checkbox" data-hz-hin="${esc(r.c)}" ${HIN.sel.has(Number(r.c)) ? 'checked' : ''}>${esc(st.replace(/^⬜\s*/, ''))}</label>`) : `<span class="gn-st ${cl === 'done' ? 'wait' : cl}">${esc(st)}</span>`}</div>${l2 ? `<div class="gn-l2">${l2}</div>` : ''}</div>`;
}
function listHTML() {
  if (dayErr) return `<p class="gn-warn">${esc(dayErr)}</p>`;
  if (!day) return `<div class="gn-empty">Aaj ki list abhi nahi aayi.<br><span class="gn-mut">Server PC (WhatsApp wali script) chal raha ho aur hazri app juri ho (Reports → 🔗 Hazri app jorein) — 1-2 min mein khud aa jayegi.</span></div>`;
  let R = day.rows || [];
  const s = q.trim().toLowerCase(); if (s) R = R.filter(r => String(r.n).toLowerCase().includes(s) || String(r.c) === s);
  return `${(day.rows || []).length > 10 ? `<label class="gn-search hz-s"><input type="search" data-hz-q="1" placeholder="🔍 naam ya code" value="${esc(q)}"></label>` : ''}<div class="gn-list">${R.map(rowHTML).join('') || '<div class="gn-empty">Kuch nahi mila.</div>'}</div>${hinCan() ? hinBarHTML() : ''}`;
}

// ---------- 📷 kiosk ----------
const K = { mode: (() => { try { const v = localStorage.getItem('sam-hz-km') || ''; return v === 'in' || v === 'co' ? v : ''; } catch { return ''; } })(), on: false, stream: null, det: null, timer: 0, res: [], last: new Map(), facing: 'environment', cams: [], camI: -1, err: '', audio: null };
function kioskHTML() {
  return `<div class="hz-kio" data-km="${K.mode}">${patKiosk()}${modeHTML()}
    <div class="hz-cam${K.err ? ' none' : ''}"><video id="hzVid" playsinline muted autoplay></video><div class="hz-aim"></div>${K.err ? `<div class="hz-camerr">${esc(K.err)}</div>` : ''}
      <button type="button" class="gn-chip hz-flip" data-hz-flip="1" title="Doosra camera">🔄</button></div>
    <label class="hz-usb"><span>⌨️</span><input id="hzUsb" data-hz-usb="1" placeholder="USB scanner — yahan click kar ke scan" autocomplete="off" spellcheck="false"></label>
    <div class="hz-res" id="hzRes">${resHTML()}</div></div>`;
}
function patKiosk() { const R = day?.rows || []; return `<div class="gn-pat" id="hzKPat"><span class="gn-k">✅ ${R.filter(r => r.i).length} aaye</span><span class="gn-k">🚶 ${R.filter(r => r.out && !r.o).length} bahar</span><span class="gn-k">⏰ chhutti = duty khatam</span><span class="gn-mut">card camera ke saamne · ek ke baad ek</span></div>`; }
const KM = [['', '🔄 Auto', 'm-a'], ['in', '✅ Hazri', 'm-in'], ['co', '🏠 Checkout', 'm-co']];
function modeHTML() { return `<div class="hz-mode" id="hzMode">${KM.map(([k, n, c]) => `<button type="button" class="${c}${K.mode === k ? ' is-in' : ''}" data-hz-km="${k}" aria-pressed="${K.mode === k}">${n}</button>`).join('')}</div>`; }
function kmSet(v) {   // v2.468.0: ek dafa chuna = har scan isi tareeqe se (jab tak badla na jaye) — camera / list dobara nahi banti
  K.mode = v === 'in' || v === 'co' ? v : ''; try { localStorage.setItem('sam-hz-km', K.mode); } catch {}
  const m = $('hzMode'); if (m) m.outerHTML = modeHTML();
  const k = document.querySelector('#hzDlg .hz-kio'); if (k) k.dataset.km = K.mode;
  if (isPc()) $('hzUsb')?.focus();
}
function paintKioskPat() { const p = $('hzKPat'); if (p) p.outerHTML = patKiosk(); }
function resHTML() {
  if (!K.res.length) return '<div class="hz-hint">🪪 Card ka QR camera ke saamne karein — awaaz aayegi, naam yahan aayega.</div>';
  return K.res.map(R => {
    let o = []; try { o = R.o ? JSON.parse(R.o) : []; } catch {}
    const cl = R.st === 'ok' ? 'ok' : R.st === 'x' ? 'x' : R.st === 'ask' ? 'ask' : 'wt';
    return `<div class="hz-card st-${cl}"><div class="hz-cl1">${R.c != null && R.c !== '' ? av(R.c, R.n).replace('class="hz-av', 'class="hz-av hz-avl') : ''}<span class="hz-c">${esc(R.c ?? '')}</span><b>${esc(R.n || '…')}</b><span class="hz-t">${esc(new Date(R.at).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }))}</span></div>
      <div class="hz-cr">${esc(R.r || '')}</div>${R.s ? `<div class="hz-cs">${esc(R.s)}</div>` : ''}
      ${R.st === 'ask' ? `<div class="hz-opts">${o.map(([k, n]) => `<button type="button" class="gn-chip${k === 'home' ? ' hz-home' : ''}" data-hz-w="${esc(R.id)}|${esc(k)}">${esc(n)}</button>`).join('')}</div>` : ''}</div>`;
  }).join('');
}
function paintRes() { const b = $('hzRes'); if (b) b.innerHTML = resHTML(); }
function beep(ok) {
  try { K.audio = K.audio || new (window.AudioContext || window.webkitAudioContext)(); const a = K.audio; if (a.state === 'suspended') a.resume();
    const o = a.createOscillator(), g = a.createGain(); o.frequency.value = ok === false ? 220 : ok === 'ask' ? 520 : 880; g.gain.value = 0.12; o.connect(g); g.connect(a.destination); o.start(); o.stop(a.currentTime + (ok === false ? 0.35 : 0.12)); } catch {}
}
async function detector() {
  if ('BarcodeDetector' in window) { try { return new window.BarcodeDetector({ formats: ['qr_code'] }); } catch {} }
  if (!window.ZXing) await new Promise((ok, no) => { const s = document.createElement('script'); s.src = new URL('./vendor/zxing.min.js?v=0.21.3', import.meta.url).href; s.onload = ok; s.onerror = () => no(Error('scanner library nahi aayi (internet?)')); document.head.appendChild(s); });
  const Z = window.ZXing, hints = new Map(); hints.set(Z.DecodeHintType.POSSIBLE_FORMATS, [Z.BarcodeFormat.QR_CODE]); hints.set(Z.DecodeHintType.TRY_HARDER, true);
  const reader = new Z.MultiFormatReader(); reader.setHints(hints);
  const cv = document.createElement('canvas'), cx = cv.getContext('2d', { willReadFrequently: true });
  return { detect: async v => { const vw = v.videoWidth, vh = v.videoHeight; if (!vw) return []; const k = Math.min(1, 900 / vw); cv.width = Math.round(vw * k); cv.height = Math.round(vh * k); cx.drawImage(v, 0, 0, cv.width, cv.height);
    try { const r = reader.decodeWithState(new Z.BinaryBitmap(new Z.HybridBinarizer(new Z.HTMLCanvasElementLuminanceSource(cv)))); return [{ rawValue: r.getText() }]; } catch { return []; } finally { try { reader.reset(); } catch {} } } };
}
async function kioskStart() {
  K.on = true; K.err = '';
  try {
    if (!navigator.mediaDevices?.getUserMedia) throw Error('Is device par camera nahi khulta — USB scanner istemal karein');
    K.det = K.det || await detector();
    const devs = (await navigator.mediaDevices.enumerateDevices().catch(() => [])).filter(d => d.kind === 'videoinput'); K.cams = devs;
    if (!devs.length && navigator.mediaDevices.enumerateDevices) throw Error('Camera nahi mila — PC mein camera lagayein ya USB scanner');
    const want = K.camI >= 0 && devs[K.camI] && devs[K.camI].deviceId ? { deviceId: { exact: devs[K.camI].deviceId } } : { facingMode: K.facing };
    K.stream = await navigator.mediaDevices.getUserMedia({ video: { ...want, width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false });
    if (!K.on) { kioskStop(); return; }
    const v = $('hzVid'); if (v) { v.srcObject = K.stream; await v.play().catch(() => {}); }
    loop();
  } catch (e) { K.err = /Permission|NotAllowed/i.test(String(e.name || e.message)) ? 'Camera ki ijazat nahi di — browser mein 🔒 → Camera Allow' : String(e.message || e); const c = document.querySelector('#hzDlg .hz-cam'); if (c) { c.classList.add('none'); c.insertAdjacentHTML('beforeend', `<div class="hz-camerr">${esc(K.err)}</div>`); } }
  if (isPc()) setTimeout(() => $('hzUsb')?.focus(), 150);
}
function loop() {
  clearTimeout(K.timer); if (!K.on) return;
  K.timer = setTimeout(async () => {
    const v = $('hzVid');
    if (v && v.readyState >= 2 && K.det) { try { const r = await Promise.race([K.det.detect(v), new Promise(ok => setTimeout(() => ok(null), 2000))]); if (!r) K.det = await detector(); if (r && r[0] && r[0].rawValue) onCode(String(r[0].rawValue)); } catch {} }
    loop();
  }, 160);
}
function kioskStop() { K.on = false; clearTimeout(K.timer); try { K.stream?.getTracks().forEach(t => t.stop()); } catch {} K.stream = null; for (const R of K.res) { try { R.un?.(); } catch {} R.un = null; } }
async function onCode(text) {
  text = String(text || '').trim(); if (!text) return;
  const prev = K.last.get(text) || 0; if (Date.now() - prev < 5000) return; K.last.set(text, Date.now());
  if (!/^NT1\|\d{1,3}\|[A-Za-z0-9]{6,20}$/.test(text)) { beep(false); K.res.unshift({ id: 'bad' + Date.now(), at: Date.now(), st: 'x', n: 'Yeh card nahi', r: '✕ Yeh Noor Traders ka hazri card nahi' }); trim(); paintRes(); return; }
  const c = Number(text.split('|')[1]), row = (day?.rows || []).find(r => Number(r.c) === c);
  const id = DEV + '-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 4);
  const m = K.mode, mt = m === 'in' ? ' (✅ Hazri)' : m === 'co' ? ' (🏠 Checkout)' : '';
  const R = { id, c, n: row ? row.n : 'Code ' + c, at: Date.now(), st: 'wt', r: '⏳ bhej rahe…' + mt };
  beep(true); K.res.unshift(R); trim(); paintRes();
  const sd = { q: text, by: String(whoF() || '').slice(0, 30), dev: DEV };
  try {
    try { await cloud.hzScanAdd(id, { ...sd, m }); }
    catch (e1) { if (!m || !/permission/i.test(String(e1.message || e1))) throw e1; await cloud.hzScanAdd(id, sd); R.s = R.sw = '⚠️ Naye rules abhi nahi lage — yeh scan 🔄 Auto se gaya (5 min baad dobara azmayein)'; }   // rules der se lagti hain
    R.r = '⏳ PC jaanch raha…' + mt; paintRes();
  }
  catch (e) { R.st = 'x'; R.r = '✕ ' + (/permission/i.test(String(e.message || e)) ? 'Ijazat nahi (malik se 👥 Hazri ON karwayein)' : String(e.message || e)); paintRes(); return; }
  R.un = cloud.listenHzScan(id, d => {
    if (!d || d.st === 'new' || (d.st === 'go' && R.st === 'go')) return;
    const was = R.st; Object.assign(R, { st: d.st, r: d.r || R.r, s: [d.s, R.sw].filter(Boolean).join(' · '), o: d.o || '', n: d.n || R.n, c: d.c ?? R.c, k: d.k || '' });
    if (was !== d.st) beep(d.st === 'x' ? false : d.st === 'ask' ? 'ask' : true);
    paintRes();
    if (d.st === 'ok' || d.st === 'x') setTimeout(() => { try { R.un?.(); } catch {} R.un = null; }, 1500);
  });
  setTimeout(() => { if (R.st === 'wt') { R.r = '⚠️ PC ne 20 s mein jawab nahi diya — server PC on hai? (scan mehfooz hai, PC aate hi chalega)'; paintRes(); } }, 20000);
}
function trim() { while (K.res.length > 8) { const x = K.res.pop(); try { x.un?.(); } catch {} } }
async function pick(id, w) {
  const R = K.res.find(x => x.id === id); if (!R || R.st !== 'ask') return;
  R.st = 'go'; R.r = w === 'home' ? '⏳ Malik / Mubeen ko poochh rahe…' : '⏳ bhej rahe…'; paintRes();
  try { await cloud.hzScanPick(id, w); } catch (e) { R.st = 'x'; R.r = '✕ ' + String(e.message || e); paintRes(); }
  if (isPc()) $('hzUsb')?.focus();
}

// ---------- 🪪 cards (sirf malik) ----------
async function cardsLoad() {
  cardBusy = 'load'; paintBody();
  try { const [c, s] = await Promise.all([cloud.getHzCodes(), cloud.getHzBA('hzCard')]); codes = { m: c.m || {}, nm: c.nm || {}, x: c.x || {}, sec: (s && s.m) || {} }; if (!cardSel.size) cardList().forEach(x => cardSel.add(x.p)); }
  catch (e) { codes = null; notice('Cards ka data nahi aaya: ' + (e?.message || e)); }
  cardBusy = ''; paintBody();
}
function cardList() { if (!codes) return []; const R = day?.rows || []; return Object.keys(codes.m).filter(p => !(codes.x && codes.x[p])).map(p => { const c = Number(codes.m[p]), r = R.find(x => Number(x.c) === c) || {}; return { p, c, n: String(codes.nm[p] || r.n || p), r: String(r.r || ''), has: !!codes.sec[p] }; }).sort((a, b) => a.c - b.c); }
function cardsHTML() {
  if (cardBusy === 'load' || !codes) return `<div class="gn-empty">${cardBusy === 'load' ? '⏳ larkon ki list aa rahi hai…' : 'Abhi koi code nahi — hazri app juri ho to PC khud har larke ko code deta hai.'}</div>`;
  const L = cardList();
  return `<p class="gn-mut">Har card par: naam · kaam · code · phone · QR. A4 par 8 card — kaat kar plastic cover mein dein. <b>🖨 Print</b> = tick wale seedha dukan ke A4 printer par · card ki line ka <b>🖨</b> = sirf woh ek. <b>🔄 Naya</b> = purana card band (gum ho jaye to). <b>✏️</b> naam / kaam · <b>🗑</b> larka hatao.</p>${cardMsgHTML()}
    <div class="gn-row"><button type="button" class="gn-save is-in" data-hz-pdf="1" ${cardBusy ? 'disabled' : ''}>${cardBusy === 'pdf' ? '⏳ PDF ban rahi…' : `📄 ${cardSel.size} card ka PDF`}</button>
      <button type="button" class="gn-chip hz-prb" data-hz-print="1" ${cardBusy || prBusy ? 'disabled' : ''}>${prBusy === 'all' ? '⏳ bhej rahe…' : `🖨 Print (${cardSel.size})`}</button>
      <button type="button" class="gn-chip hz-prb hz-wab" data-hz-wa="1" ${cardBusy || waBusy ? 'disabled' : ''}>${waBusy === 'all' ? '⏳ bhej rahe…' : `📲 WhatsApp (${cardSel.size})`}</button>
      <button type="button" class="gn-chip" data-hz-all="1">${cardSel.size === L.length ? '☐ Sab hatao' : '☑ Sab'}</button></div><div id="hzPrs" class="hz-prs">${prHTML()}</div>${waHTML()}
    <div class="gn-list">${L.map(x => `<div class="gn-r hz-r"><div class="gn-l1"><label class="hz-ck"><input type="checkbox" data-hz-ck="${esc(x.p)}" ${cardSel.has(x.p) ? 'checked' : ''}></label>${av(x.c, x.n)}<span class="hz-c">${x.c}</span><b>${esc(x.n)}</b><span class="gn-p">${esc(x.r)}</span>
      <span class="gn-st ${x.has ? 'ok' : 'wait'}">${x.has ? '✓ card' : 'naya banega'}</span>${x.has ? `<button type="button" class="gn-chip hz-sm" data-hz-renew="${esc(x.p)}">🔄 Naya</button>` : ''}</div>${cardL2(x)}</div>`).join('')}</div>`;
}
// ---------- v2.420.0: ✏️ / 🗑 larka (sirf malik) — hzCmd 'staff' -> PC hz-card -> hazri app (WAHI saveStaff / deleteStaff) · khata app mein (baqaya 0 = delete, warna band) ----------
const cardKh = c => (partiesF() || []).find(k => Number(k.hzc) === Number(c)) || null;
function cardL2(x) {
  const op = cardOp[x.p], busy = op && op.st === 'new';
  if (own && cardEd === x.p) return `<div class="gn-l2 hz-ed"><input id="hzEdN" maxlength="60" placeholder="Naam" value="${esc(x.n)}" autocomplete="off"><input id="hzEdR" maxlength="40" placeholder="Kaam (Worker…)" value="${esc(x.r)}" autocomplete="off"><button type="button" class="gn-chip hz-sm hz-ok" data-hz-edsave="${esc(x.p)}">💾</button><button type="button" class="gn-chip hz-sm" data-hz-edx="1">✕</button></div>`;
  return `<div class="gn-l2">📞 ${esc(x.p)}${own ? `<span class="hz-ops">${busy ? `<span class="gn-st wait">⏳ ${esc(op.op === 'del' ? 'hata rahe…' : 'badal rahe…')}</span>` : `<button type="button" class="gn-chip hz-sm hz-ic" data-hz-w1="${esc(x.p)}" title="Sirf is ko WhatsApp par card" ${waBusy ? 'disabled' : ''}>${waBusy === x.p ? '⏳' : '📲'}</button><button type="button" class="gn-chip hz-sm hz-ic" data-hz-p1="${esc(x.p)}" title="Sirf yeh card print" ${prBusy ? 'disabled' : ''}>${prBusy === x.p ? '⏳' : '🖨'}</button><button type="button" class="gn-chip hz-sm hz-ic" data-hz-ed="${esc(x.p)}" title="Naam / kaam badlo">✏️</button><button type="button" class="gn-chip hz-sm hz-ic hz-del" data-hz-cdel="${esc(x.p)}" title="Larka hatao">🗑</button>`}</span>` : ''}</div>`;
}
const cardMsgHTML = () => cardMsg ? `<div class="hz-cmsg ${cardMsg.st === 'ok' ? 'ok' : cardMsg.st === 'x' ? 'al' : ''}">${cardMsg.st === 'new' ? '⏳' : cardMsg.st === 'ok' ? '✅' : '✕'} ${esc(String(cardMsg.r || '').replace(/^[⏳✅✕⚠️\s]+/u, ''))}</div>` : '';
async function cardCmd(x, d, after) {
  let id; cardOp[x.p] = { st: 'new', op: d.op }; cardMsg = { st: 'new', r: `${x.n} — PC ko bheja…` }; paintBody();
  try { id = await cloud.hzCmdAdd('staff', d, String(whoF() || '').slice(0, 40)); }
  catch (e) { delete cardOp[x.p]; cardMsg = { st: 'x', r: 'Nahi bheja: ' + String(e?.message || e) }; paintBody(); return; }
  let done = false, un = null;
  un = cloud.listenHzCmd(id, async o => {   // khirki band ho jaye tab bhi suno — khata ka qadam PC ke jawab ke baad hi
    if (!o || o.st === 'new' || done) return; done = true; try { un && un(); } catch {}
    delete cardOp[x.p]; let r = String(o.r || '');
    if (o.st === 'ok') { try { const ex = await after(o); if (ex) r += ' · ' + ex; } catch (e) { r += ' · ⚠️ khata: ' + String(e?.message || e); } }
    cardMsg = { st: o.st, r }; notice((o.st === 'ok' ? '✅ ' : '✕ ') + r.replace(/^[⏳✅✕⚠️\s]+/u, '')); if (view === 'cards') paintBody();
  });
  setTimeout(() => { if (!done && cardMsg && cardMsg.st === 'new') { cardMsg = { st: 'new', r: `${x.n} — 1 min mein PC ka jawab nahi. Server PC on hai? (hukum save hai, PC aate hi lagega)` }; if (view === 'cards') paintBody(); } }, 60000);
}
function cardEdSave(p) {
  const x = cardList().find(y => y.p === p); if (!x) return;
  const n = String($('hzEdN')?.value || '').trim().slice(0, 60), r = String($('hzEdR')?.value || '').trim().slice(0, 40);
  if (!n) { notice('Naam likhein'); $('hzEdN')?.focus(); return; }
  cardEd = '';
  if (n === x.n && r === x.r) { paintBody(); return; }
  cardCmd(x, { c: x.c, op: 'ed', n, r }, async () => {
    codes.nm[p] = n; const row = (day?.rows || []).find(q => Number(q.c) === x.c); if (row) { row.n = n; row.r = r; }
    const k = cardKh(x.c); if (!k || !khRenF || k.name === n) return '';
    const rr = await khRenF(k.id, n); return rr === 'ok' ? '📒 khata ka naam bhi' : rr === 'dup' ? `📒 "${n}" naam ka doosra khata pehle se — khata ka naam wahi` : '';
  });
}
function cardDel(p) {
  const x = cardList().find(y => y.p === p); if (!x) return;
  const k = cardKh(x.c), bal = k ? Number(k.bal) || 0 : 0;
  const kt = !k ? 'Koi khata juda nahi.' : bal === 0 ? `Khata "${k.name}": baqaya 0 — khata bhi DELETE hoga (POS se bhi).` : `Khata "${k.name}": ${balTxt(bal)} — khata delete NAHI hoga, sirf BAND (pehle hisaab barabar karein).`;
  if (!confirm(`${x.n} (code ${x.c}) ko hazri app se HATA dein?\n\n• Card foran band\n• Code ${x.c} kisi aur ko nahi milega\n• ${kt}\n\nPurani hazri ka record hazri app mein rahega.`)) return;
  cardEd = '';
  cardCmd(x, { c: x.c, op: 'del' }, async () => {
    codes.x = { ...(codes.x || {}), [p]: 1 }; codes.sec[p] = ''; cardSel.delete(p);
    if (!k || !khDelF) return '';
    const r = await khDelF(k.id); return r === 'del' ? '📒 khata bhi delete' : r === 'band' ? '📒 khata BAND (baqaya baqi)' : '';
  });
}
const raaz = () => { const a = new Uint8Array(10); crypto.getRandomValues(a); const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; return [...a].map(b => A[b % A.length]).join(''); };
async function renew(p) {
  if (!confirm(`${codes.nm[p] || p} ka NAYA card banayein?\nPurana card foran band ho jayega (scan par 'card purana').`)) return;
  const k = raaz(); try { await cloud.setHzBA('hzCard', { m: { [p]: k } }); codes.sec[p] = k; cardSel.clear(); cardSel.add(p); notice('🔄 Naya card bana — ab PDF nikalein'); } catch (e) { notice('Nahi hua: ' + (e?.message || e)); }
  paintBody();
}
let qrLib = null, jsLib = null;
const scr = (src, test) => new Promise((ok, no) => { if (test()) return ok(); const s = document.createElement('script'); s.src = new URL(src, import.meta.url).href; s.onload = () => test() ? ok() : no(Error('library')); s.onerror = () => no(Error('library nahi aayi (internet?)')); document.head.appendChild(s); });
async function ensureSec(L) {   // card ka raaz na bana ho to pehle bana do (PDF / print dono)
  const miss = {}; for (const x of L) if (!codes.sec[x.p]) miss[x.p] = raaz();
  if (Object.keys(miss).length) { await cloud.setHzBA('hzCard', { m: miss }); Object.assign(codes.sec, miss); }
  qrLib = qrLib || scr('./vendor/qrcode.js?v=1.4.4', () => !!window.qrcode); await qrLib;
  // v2.426.0: 🙂 larke ki tasveer card par (hzPic) — pehle load, drawCard sync hai
  await Promise.all(L.map(x => new Promise(r => { const s = pics[String(x.c)]; x.img = null; if (!s) return r(); const im = new Image(); im.onload = () => { x.img = im; r(); }; im.onerror = () => r(); im.src = s; })));
}
async function cardsPdf() {
  const L = cardList().filter(x => cardSel.has(x.p)); if (!L.length) { notice('Pehle larke chunein'); return; }
  cardBusy = 'pdf'; paintBody();
  try {
    await ensureSec(L);
    jsLib = jsLib || scr('./vendor/jspdf.js', () => !!window.jspdf); await jsLib;
    const imgs = L.map(x => cardImg(x));
    const prepare = async () => {
      const { jsPDF } = window.jspdf, doc = new jsPDF({ unit: 'mm', format: 'a4' });
      const W = 85.6, H = 54, gx = 6, gy = 6, x0 = (210 - 2 * W - gx) / 2, y0 = (297 - 4 * H - 3 * gy) / 2;
      imgs.forEach((im, i) => { const k = i % 8; if (i && !k) doc.addPage(); const cx = x0 + (k % 2) * (W + gx), cy = y0 + Math.floor(k / 2) * (H + gy);
        doc.addImage(im, 'JPEG', cx, cy, W, H); doc.setDrawColor(200); doc.setLineDashPattern([1, 1], 0); doc.rect(cx - 0.6, cy - 0.6, W + 1.2, H + 1.2); });
      return doc.output('blob');
    };
    const html = `<h2>🪪 Larkon ke hazri cards (${L.length})</h2><div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(min(300px,100%),1fr));gap:10px">${imgs.map(s => `<img src="${s}" style="width:100%;border-radius:10px;border:1px solid #ccd">`).join('')}</div>`;
    if (pdfF) pdfF(html, 'Hazri cards', { prepare, filename: 'Noor-Traders-hazri-cards.pdf' });
  } catch (e) { notice('Cards nahi bane: ' + (e?.message || e)); }
  cardBusy = ''; if (view === 'cards') paintBody();
}
function cardImg(x) { const cv = document.createElement('canvas'); cv.width = 1011; cv.height = 638; drawCard(cv.getContext('2d'), x); return cv.toDataURL('image/jpeg', 0.92); }
function drawCard(g, x) {   // 1011 × 638 (85.6 × 54 mm, 300 dpi) — print mein g.scale se seedha safhe par (QR saaf)
  const W = 1011, H = 638;
  const rr = (x0, y0, w, h, r) => { g.beginPath(); g.moveTo(x0 + r, y0); g.arcTo(x0 + w, y0, x0 + w, y0 + h, r); g.arcTo(x0 + w, y0 + h, x0, y0 + h, r); g.arcTo(x0, y0 + h, x0, y0, r); g.arcTo(x0, y0, x0 + w, y0, r); g.closePath(); };
  g.fillStyle = '#fff'; g.fillRect(0, 0, W, H);
  const gr = g.createLinearGradient(0, 0, W, 0); gr.addColorStop(0, '#13285a'); gr.addColorStop(1, '#2350b8'); g.fillStyle = gr; g.fillRect(0, 0, W, 130);
  g.fillStyle = '#f2c94c'; g.fillRect(0, 130, W, 8);
  g.fillStyle = '#fff'; g.font = '800 56px system-ui, sans-serif'; g.textBaseline = 'middle'; g.fillText('NOOR TRADERS', 40, 66);
  g.font = '600 28px system-ui, sans-serif'; g.globalAlpha = 0.85; g.textAlign = 'right'; g.fillText('Staff hazri card', W - 40, 66); g.globalAlpha = 1; g.textAlign = 'left';
  const qr = window.qrcode(0, 'M'); qr.addData(`NT1|${x.c}|${codes.sec[x.p]}`); qr.make();
  const n = qr.getModuleCount(), box = 360, cell = Math.floor(box / (n + 4)), qs = cell * (n + 4), qx = W - qs - 36, qy = 176;
  rr(qx - 6, qy - 6, qs + 12, qs + 12, 18); g.fillStyle = '#eef2fb'; g.fill(); g.fillStyle = '#fff'; g.fillRect(qx, qy, qs, qs); g.fillStyle = '#0b1530';
  g.beginPath(); for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (qr.isDark(r, c)) g.rect(qx + (c + 2) * cell, qy + (r + 2) * cell, cell, cell); g.fill();   // ek path = chhota karne par khanon ke beech lakeer nahi
  const fit = (t, px, wmax, wt) => { let s = px; g.font = `${wt} ${s}px system-ui, sans-serif`; while (g.measureText(t).width > wmax && s > 22) { s -= 2; g.font = `${wt} ${s}px system-ui, sans-serif`; } return s; };
  const ph = '📞 ' + x.p.replace(/^(\d{4})(\d+)$/, '$1-$2');
  if (x.img && x.img.naturalWidth) {   // v2.426.0: tasveer baayein (210 × 260), naam / kaam / code us ke daayein, phone neeche
    const px = 40, py = 162, pw = 210, phH = 262, iw = x.img.naturalWidth, ih = x.img.naturalHeight, k = Math.max(pw / iw, phH / ih), sw = pw / k, sh = phH / k;
    g.save(); rr(px, py, pw, phH, 22); g.clip(); g.fillStyle = '#eef2fb'; g.fillRect(px, py, pw, phH); g.drawImage(x.img, (iw - sw) / 2, Math.max(0, (ih - sh) * 0.35), sw, sh, px, py, pw, phH); g.restore();
    rr(px, py, pw, phH, 22); g.strokeStyle = '#13285a'; g.lineWidth = 5; g.stroke();
    const tx = px + pw + 26, tw = qx - 30 - tx;
    g.fillStyle = '#0b1530'; fit(x.n, 60, tw, 800); g.fillText(x.n, tx, 205);
    g.fillStyle = '#3b4a6b'; fit(x.r || 'Mulazim', 36, tw, 600); g.fillText(x.r || 'Mulazim', tx, 262);
    rr(tx, 300, Math.min(tw, 210), 72, 36); g.fillStyle = '#13285a'; g.fill(); g.fillStyle = '#fff'; fit(`Code ${x.c}`, 38, Math.min(tw, 210) - 40, 800); g.fillText(`Code ${x.c}`, tx + 22, 337);
    g.fillStyle = '#0b1530'; fit(ph, 38, qx - 70, 700); g.fillText(ph, 40, 478);
  } else {
    const tw = qx - 70;
    g.fillStyle = '#0b1530'; fit(x.n, 64, tw, 800); g.fillText(x.n, 40, 220);
    g.fillStyle = '#3b4a6b'; fit(x.r || 'Mulazim', 38, tw, 600); g.fillText(x.r || 'Mulazim', 40, 290);
    rr(40, 340, 210, 76, 38); g.fillStyle = '#13285a'; g.fill(); g.fillStyle = '#fff'; g.font = '800 40px system-ui, sans-serif'; g.fillText(`Code ${x.c}`, 64, 380);
    g.fillStyle = '#0b1530'; g.font = '700 38px system-ui, sans-serif'; g.fillText(ph, 40, 470);
  }
  g.fillStyle = '#6b7896'; g.font = '600 26px system-ui, sans-serif'; g.fillText('Hazri / bahar / chhutti: card PC camera ke saamne', 40, 560);
  g.fillText('Gum ho jaye to foran malik ko batayein', 40, 598);
}

// ---------- v2.421.0: 🖨 cards ka SEEDHA print (malik 1 Dec: 'auto print card sab ka bhi aur akela akela ka bhi') ----------
// Tick wale (ya line ka 🖨 = ek) → har A4 safha (8 card, PDF jaisa naap) ek JPEG → WAHI cloud.a4Queue (a4Img + a4Jobs, k 'card') → PC a4-print
// dukan ke A4 printer par (k 'card' = 2-up mein kabhi nahi jorta). Safha poore A4 ki shakal ka — printer apne kinare chhore to card thore chhote, bare kabhi nahi.
// Haal: watchA4Job → ⏳ / 🖨 / ✅ / ✕ (sirf #hzPrs dobara, list nahi). AI nahi.
const PX = 200 / 25.4;   // 200 dpi
function cardPages(L) {
  const W = Math.round(210 * PX), H = Math.round(297 * PX), cw = 85.6 * PX, ch = 54 * PX, gx = 6 * PX, gy = 6 * PX, x0 = (W - 2 * cw - gx) / 2, y0 = (H - 4 * ch - 3 * gy) / 2, out = [];
  for (let i = 0; i < L.length; i += 8) {
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, W, H);
    L.slice(i, i + 8).forEach((x, k) => {
      const cx = x0 + (k % 2) * (cw + gx), cy = y0 + Math.floor(k / 2) * (ch + gy);
      g.save(); g.translate(cx, cy); g.scale(cw / 1011, ch / 638); drawCard(g, x); g.restore();
      g.save(); g.strokeStyle = '#bbb'; g.lineWidth = 2; g.setLineDash([9, 9]); g.strokeRect(cx - 5, cy - 5, cw + 10, ch + 10); g.restore();
    });
    out.push(cv);
  }
  return out;
}
function jpgOf(cv, limit = 860000) {
  let q = 0.9, s = cv.toDataURL('image/jpeg', q);
  while (s.length > limit && q > 0.6) { q -= 0.08; s = cv.toDataURL('image/jpeg', q); }
  let c = cv; while (s.length > limit && c.width > 900) { const d = document.createElement('canvas'); d.width = Math.round(c.width * 0.8); d.height = Math.round(c.height * 0.8); d.getContext('2d').drawImage(c, 0, 0, d.width, d.height); c = d; s = c.toDataURL('image/jpeg', 0.8); }
  return s.length <= limit ? s : '';
}
function thOf(cv) { const k = 150 / Math.max(cv.width, cv.height), t = document.createElement('canvas'); t.width = Math.round(cv.width * k); t.height = Math.round(cv.height * k); t.getContext('2d').drawImage(cv, 0, 0, t.width, t.height); const s = t.toDataURL('image/jpeg', 0.6); return s.length < 38000 ? s : ''; }
const tmsOf = v => typeof v === 'number' ? v : v?.toMillis ? v.toMillis() : v?.seconds ? v.seconds * 1000 : 0;
function a4Pc() {   // blueAccess/a4Pc — pehli copy phone ki yaad se purani ho sakti hai: taza mile to foran, warna 5 s baad jo aakhri mila (undefined = parh nahi sake)
  return new Promise(res => { let done = false, un = null, last; const fin = v => { if (done) return; done = true; try { un && un(); } catch {} res(v); };
    try { un = cloud.listenA4Pc(d => { last = d; if (d === undefined || (d && Date.now() - tmsOf(d.at) < 20 * 60000)) fin(d); }); if (done) { try { un(); } catch {} } } catch { fin(undefined); }
    setTimeout(() => fin(last), 5000); });
}
const PR_TXT = { new: '⏳ line mein', printing: '🖨 chhap raha', done: '✅ chhap gaya', failed: '✕ nahi chhapa', old: '✕ purana — A4 Print se 🖨 Dobara', hold: '⚠️ ghante ki hadd — A4 Print screen se ✓' };
function prHTML() {
  return prJobs.slice(0, 8).map(j => { const k = j.st === 'done' ? 'ok' : /failed|old/.test(j.st) ? 'al' : j.st === 'hold' ? 'wn' : 'wt';
    const t = j.st === 'printing' && j.rw ? '⏳ printer jaagne ka intezar' : j.st === 'new' && j.slow ? '⏳ PC ka intezar…' : (PR_TXT[j.st] || '⏳');
    return `<span class="hz-pj ${k}" title="${esc(j.err || '')}">${esc(j.lbl)} · ${esc(t)}${j.err && k === 'al' ? ' — ' + esc(String(j.err).slice(0, 60)) : ''}</span>`; }).join('');
}
function prPaint() { const b = $('hzPrs'); if (b) b.innerHTML = prHTML(); }
async function cardsPrint(L, one) {
  if (prBusy) return; if (!L.length) { notice('Pehle larke chunein'); return; }
  prBusy = one ? L[0].p : 'all'; paintBody();
  try {
    const pc = await a4Pc();
    if (pc === null) throw Error('A4 Print abhi set nahi — ☰ 🖨 A4 Print mein printer chunein');
    if (pc && Date.now() - tmsOf(pc.at) > 20 * 60000) throw Error('🖥 Dukan ka PC jawab nahi de raha — print nahi hoga (PC on karein)');
    if (pc && !pc.use) throw Error('🖨 A4 printer nahi mila — ☰ 🖨 A4 Print → ⋮ Printer chunein');
    await ensureSec(L);
    const pages = cardPages(L), n = pages.length, by = String(whoF() || '').slice(0, 60);
    for (let i = 0; i < n; i++) {
      const img = jpgOf(pages[i]); if (!img) throw Error('safha bohat bara bana');
      const lbl = one ? `🪪 ${L[0].n}` : `🪪 Safha ${i + 1}/${n}`;
      const id = await cloud.a4Queue({ img, th: thOf(pages[i]), k: 'card', to: 'a4', ph: '', t: (one ? `Hazri card · ${L[0].n}` : `Hazri cards ${i + 1}/${n} (${Math.min(8, L.length - i * 8)})`).slice(0, 100), byName: by, copies: 1 });
      const j = { id, lbl, st: 'new', err: '', rw: 0, slow: 0, un: null };
      prJobs.unshift(j); while (prJobs.length > 12) { const o = prJobs.pop(); try { o.un && o.un(); } catch {} }
      j.un = cloud.watchA4Job(id, d => { if (!d) return; const was = j.st; j.st = String(d.status || 'new'); j.err = String(d.err || ''); j.rw = Number(d.rw) || 0;
        if (was !== j.st && j.st === 'done') notice(`✅ ${j.lbl} chhap gaya`);
        if (was !== j.st && /failed|old/.test(j.st)) notice(`✕ ${j.lbl} nahi chhapa: ${j.err.slice(0, 80)}`);
        if (/done|failed|old/.test(j.st)) { try { j.un && j.un(); } catch {} j.un = null; }
        prPaint(); });
      setTimeout(() => { if (j.st === 'new') { j.slow = 1; prPaint(); } }, 60000);
    }
    notice(`🖨 ⏳ ${one ? L[0].n + ' ka card' : L.length + ' card (' + n + ' safha)'} A4 printer ko bheje`);
  } catch (e) { notice('✕ ' + String(e?.message || e)); }
  prBusy = ''; if (view === 'cards') paintBody();
}

// ---------- v2.464.0: 📲 card ki tasveer larke ke APNE WhatsApp par (PC hz-wa v1.8 — dukan ka Business number) ----------
const waHTML = () => waSt ? `<div class="hz-cmsg ${waSt.st === 'ok' ? 'ok' : waSt.st === 'x' ? 'al' : ''}" id="hzWaSt">${waSt.st === 'new' ? '⏳' : waSt.st === 'ok' ? '✅' : '✕'} ${esc(String(waSt.r || '').replace(/^[⏳✅✕⚠️\s]+/u, ''))}</div>` : '<div id="hzWaSt"></div>';
function waPaint() { const n = $('hzWaSt'); if (n) n.outerHTML = waHTML(); }
async function cardsWa(L, one) {
  if (waBusy) return; if (!L.length) { notice('Pehle larke chunein'); return; }
  if (!one && !confirm(`${L.length} larkon ko un ke apne WhatsApp number par un ka hazri card (tasveer) bhejein?\n\nDukan ka PC Business number se bhejega.`)) return;
  const id = 'cw' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  waBusy = one ? L[0].p : 'all'; waSt = { st: 'new', r: `${L.length} card ki tasveer ban rahi…` }; paintBody();
  let un = null, done = false;
  try {
    await ensureSec(L);
    let i = 0;
    for (const x of L) {
      const cv = document.createElement('canvas'); cv.width = 1011; cv.height = 638; drawCard(cv.getContext('2d'), x);
      const im = jpgOf(cv, 600000); if (!im) throw Error(x.n + ' ka card bohat bara bana');
      await cloud.setHzBA('hzcw-' + x.p, { id, p: x.p, c: x.c, n: x.n, im }, false);
      i++; waSt = { st: 'new', r: `${i}/${L.length} card PC ko diye…` }; waPaint();
    }
    un = cloud.listenHzBA('hzSend', d => {
      if (done || !d || d.id !== id || d.st === 'new') return; done = true; try { un && un(); } catch {}
      waSt = { st: d.st === 'ok' ? 'ok' : 'x', r: String(d.r || '') }; notice((d.st === 'ok' ? '📲 ✅ ' : '✕ ') + String(d.r || '').slice(0, 90)); waPaint();
    });
    await cloud.setHzBA('hzSend', { id, a: 'cards', ps: L.map(x => String(x.p)), st: 'new', r: '' }, false);
    if (!done) { waSt = { st: 'new', r: `PC WhatsApp par bhej raha hai (${L.length})…` }; waPaint(); }
    setTimeout(() => { if (!done) { waSt = { st: 'x', r: '⚠️ 1 min mein PC ka jawab nahi — server PC on hai? (PC 10 min ke andar aaye to khud bhej dega)' }; waPaint(); } }, 60000);
    setTimeout(() => { if (!done) { done = true; try { un && un(); } catch {} } }, 11 * 60000);
  } catch (e) { done = true; try { un && un(); } catch {} waSt = { st: 'x', r: 'Nahi gaya: ' + String(e?.message || e) }; }
  waBusy = ''; if (view === 'cards') paintBody();
}

// ---------- 📅 mahine ka data (hzMon — PC likhe) ----------
function monStop() { try { mon.unsub && mon.unsub(); } catch {} mon.unsub = null; }
function monWatch(ym) {
  monStop(); mon.ym = ym; mon.M = null; mon.err = '';
  mon.unsub = cloud.listenHzMon(ym, (d, e) => {
    if (e) mon.err = /permission/i.test(String(e.message || e)) ? 'Is data ki ijazat nahi (malik / Full mulazim)' : String(e.message || e);
    else { mon.err = ''; mon.M = d ? parse(d) : null; if (!d) monAsk(ym); }
    if (['set', 'rep'].includes(view)) paintBody();
  });
}
async function monAsk(ym, force) {
  if (!canKaam || (!force && mon.asked[ym])) return; mon.asked[ym] = Date.now();
  try { await cmdGo('mon', { ym }, true); } catch { mon.asked[ym] = 0; }
}
// hzCmd (PC ko hukum) — chip ⏳ / ✅ / ✕
async function cmdGo(a, d, quiet) {
  const id = await cloud.hzCmdAdd(a, d, String(whoF() || '').slice(0, 40));
  if (quiet) return id;
  try { cmdUn && cmdUn(); } catch {}
  cmdSt = { id, st: 'new', r: '⏳ PC ko bheja…', at: Date.now() };
  cmdUn = cloud.listenHzCmd(id, x => { if (!x || !cmdSt || cmdSt.id !== id) return; if (x.st !== 'new') { cmdSt = { ...cmdSt, st: x.st, r: x.r || '' }; try { cmdUn && cmdUn(); } catch {} cmdUn = null; } paintCmd(); });
  setTimeout(() => { if (cmdSt && cmdSt.id === id && cmdSt.st === 'new') { cmdSt.r = '⚠️ 1 min mein PC ka jawab nahi — server PC on hai? (data save hai, PC aate hi lagega)'; paintCmd(); } }, 60000);
  paintCmd(); return id;
}
const cmdHTML = () => cmdSt ? `<span class="gn-k hz-cmd ${cmdSt.st === 'ok' ? 'ok' : cmdSt.st === 'x' ? 'al' : ''}" id="hzCmd">${cmdSt.st === 'new' ? '⏳' : cmdSt.st === 'ok' ? '✅' : '✕'} ${esc(String(cmdSt.r || '').replace(/^[⏳✅✕⚠️\s]+/u, ''))}</span>` : '<span id="hzCmd"></span>';
function paintCmd() { const n = $('hzCmd'); if (n) n.outerHTML = cmdHTML(); }
const hhmm = v => { const m = minOf(v); return m == null ? '' : `${pad2(Math.floor(m / 60))}:${pad2(m % 60)}`; };
const dutyTxt = o => o ? `${t12(o.s)}–${t12(o.e)}${o.fs || o.fe ? ` · Juma ${t12(o.fs || o.s)}–${t12(o.fe || o.e)}` : ''}` : '';

// ---------- ⏰ duty + qaide (sirf malik) ----------
async function setLoad() {
  setErr = '';
  try { const d = await cloud.getHzBA('hzSet'); set = { co: '19:00', lm: 60, wh: 3, sm: 30, sf: true, wa: true, wn: true, kh: true, sb: true, sbt: '08:00', ...d };
    try { sbSt = await cloud.getHzBA('hzSb'); } catch { sbSt = null; } set.toL = Array.isArray(d.to) ? d.to.filter(x => /^\d{1,3}:\d{1,3}$/.test(String(x))) : [];
    set.apL = Array.isArray(d.ap) ? d.ap.map(String).filter(x => /^(mk|mb|\d{1,3})$/.test(x)) : (Number(d.mg) > 0 ? [String(Number(d.mg))] : []);
    set.tsL = Array.isArray(d.ts) ? d.ts.map(x => String(x).toLowerCase().slice(0, 40)).filter(Boolean) : null; }
  catch (e) { setErr = String(e.message || e); set = null; }
  if (own && !stNames) { try { cloud.listenStaffList && unsubs.push(cloud.listenStaffList(L => { if (!L) return; stNames = [...new Set(L.filter(x => x && x.name && x.active !== false).map(x => String(x.name).trim().slice(0, 40)).filter(Boolean))].sort((a, b) => a.localeCompare(b)); if (view === 'set' && tsOpen) paintBody(); })); } catch {} }
  if (own && !sendUn) { try { sendUn = cloud.listenHzBA('hzSend', d => { sendSt = d; const n = $('hzSend'); if (n) n.outerHTML = sendHTML(); }); unsubs.push(() => { try { sendUn && sendUn(); } catch {} sendUn = null; }); } catch {} }
  if (own && (!codes || !codes.m)) { try { const c = await cloud.getHzCodes(); codes = { ...(codes || {}), m: c.m || {}, nm: c.nm || {}, x: c.x || {}, sec: codes?.sec || {} }; } catch {} }
  paintBody();
}
function larkeList() {
  const R = mon.M?.r || {}, out = new Map();
  for (const [c, x] of Object.entries(R)) out.set(Number(c), { c: Number(c), n: x.n, own: x.own || null, a: x.a });
  for (const r of (day?.rows || [])) if (!out.has(Number(r.c))) out.set(Number(r.c), { c: Number(r.c), n: r.n, own: null, a: 1 });
  if (codes?.m) for (const p of Object.keys(codes.m)) { const c = Number(codes.m[p]); if (!out.has(c)) out.set(c, { c, n: String(codes.nm?.[p] || p), own: null, a: 1 }); }
  return [...out.values()].sort((a, b) => a.c - b.c);
}
function setHTML() {
  if (setErr) return `<p class="gn-warn">${esc(setErr)}</p>`; if (!set) return '<div class="gn-empty">⏳</div>';
  const cf = mon.M?.cfg || null;
  if (!du && cf) du = { s: hhmm(cf.s), e: hhmm(cf.e), fs: hhmm(cf.fs), fe: hhmm(cf.fe) };
  const D = du || { s: '', e: '', fs: '', fe: '' };
  const ti = (k, v, attr) => `<input type="time" class="gn-in hz-t" ${attr}="${k}" value="${esc(v || '')}">`;
  const chips = (k, L, f) => L.map(v => `<button type="button" class="gn-tg${Number(set[k]) === v ? ' is-in' : ''}" data-hz-set="${k}|${v}">${f(v)}</button>`).join('');
  const tg = (k, t) => `<button type="button" class="gn-tg${set[k] !== false ? ' is-in' : ''}" data-hz-tg="${k}">${set[k] !== false ? '✓' : '○'} ${t}</button>`;
  const L = larkeList(), toM = new Map(set.toL.map(x => x.split(':').map(Number)));
  const ownRows = L.map(x => {
    const ed = duEdit === x.c;
    const line = `<div class="gn-l1"><span class="hz-c">${x.c}</span><b>${esc(x.n)}</b><span class="gn-p">${x.own ? '⏰ ' + esc(dutyTxt(x.own)) : 'sab wali'}</span><button type="button" class="gn-chip hz-sm" data-hz-duo="${x.c}">${ed ? '✕' : '✏️'}</button></div>`;
    if (!ed) return `<div class="gn-r hz-r${x.own ? ' st-kam' : ' st-wait'}">${line}</div>`;
    const O = duOwn || {};
    return `<div class="gn-r hz-r st-ok">${line}<div class="hz-duf"><span class="gn-lb">Rozana</span>${ti('s', O.s, 'data-hz-dof')}<span>se</span>${ti('e', O.e, 'data-hz-dof')}</div>
      <div class="hz-duf"><span class="gn-lb">🕌 Juma</span>${ti('fs', O.fs, 'data-hz-dof')}<span>se</span>${ti('fe', O.fe, 'data-hz-dof')}<span class="gn-mut">khali = dukan wala Juma</span></div>
      <div class="hz-duf"><button type="button" class="gn-save is-in" data-hz-dosave="${x.c}">💾 Apni duty</button>${x.own ? `<button type="button" class="gn-chip" data-hz-doreset="${x.c}">↺ Sab wali</button>` : ''}</div></div>`;
  }).join('');
  const toRows = L.map(x => `<div class="gn-r hz-r"><div class="gn-l1"><span class="hz-c">${x.c}</span><b>${esc(x.n)}</b><span class="gn-p"></span>
    <select class="gn-in hz-sel" data-hz-to="${x.c}"><option value="">📱 apna phone</option>${L.filter(y => y.c !== x.c).map(y => `<option value="${y.c}"${toM.get(x.c) === y.c ? ' selected' : ''}>📲 ${y.c} ${esc(String(y.n).split(' ')[0])} ka phone</option>`).join('')}</select></div></div>`).join('');
  return `<h4 class="hz-h">🕘 Duty ka waqt (sab ki)</h4>
    ${!cf ? `<p class="gn-mut">${mon.err ? '⚠️ ' + esc(mon.err) : '⏳ abhi ki duty PC se aa rahi hai (server PC on ho)…'}</p>` : ''}
    <div class="gn-row"><span class="gn-lb">Rozana</span>${ti('s', D.s, 'data-hz-du')}<span>se</span>${ti('e', D.e, 'data-hz-du')}</div>
    <div class="gn-row"><span class="gn-lb">🕌 Juma</span>${ti('fs', D.fs, 'data-hz-du')}<span>se</span>${ti('fe', D.fe, 'data-hz-du')}<span class="gn-mut">khali = rozana wala</span></div>
    <div class="gn-row"><button type="button" class="gn-save is-in" data-hz-dsave="1">💾 Duty save</button>${cmdHTML()}</div>
    <p class="gn-mut">🏠 Card scan = chhutti sirf <b>duty khatam</b> ke baad (har larke ki apni; Juma ko Juma wali). Late bhi isi duty se — hazri app mein bhi.</p>
    <h4 class="hz-h">👤 Har larke ki apni duty</h4><div class="gn-list">${ownRows || '<div class="gn-empty">Larkon ki list abhi nahi aayi.</div>'}</div>
    <h4 class="hz-h">📲 Jis larke ke paas mobile nahi</h4><p class="gn-mut">Us ke saare paigham (selfie / kaam / warning / roti) chune hue larke ke phone par jayenge — upar "👤 Naam ke liye" likha hoga. Ek phone par do larke bhi theek.</p>
    <div class="gn-list">${toRows}</div>
    <h4 class="hz-h">👔 Bahar jane ki ijazat kaun de</h4>
    <div class="gn-row"><button type="button" class="gn-chip" data-hz-apo="1">👔 Ijazat dene wale (<b id="hzApN">${set.apL.length || 'Malik + Mubeen'}</b>) ${apOpen ? '▴' : '▾'}</button>
      <button type="button" class="gn-chip" data-hz-send="codes">📲 Codes bhejo</button><button type="button" class="gn-chip" data-hz-send="scan">🔗 Scan link Mubeen ko</button><button type="button" class="gn-chip" data-hz-v="bahar">🖥 Bahar screen</button>${sendHTML()}</div>
    ${apOpen ? `<div class="hz-pick"><input type="search" class="gn-in" placeholder="🔍 naam / code" data-hz-apq="1"><div class="hz-pl" id="hzApL">${apOpts(L).map(x => `<button type="button" class="gn-tg${set.apL.includes(x[0]) ? ' is-in' : ''}" data-hz-ap="${x[0]}" data-q="${esc((x[0] + ' ' + x[1]).toLowerCase())}">${esc(x[1])}</button>`).join('')}</div></div>`
      : `<p class="gn-mut hz-pat">${set.apL.length ? '👔 ' + esc(apOpts(L).filter(x => set.apL.includes(x[0])).map(x => x[1]).join(' · ')) : '👑 Koi nahi chuna = Malik + Mubeen'}</p>`}
    <p class="gn-mut">Larka Business number par <b>code-wajah</b> likhe (jaise <b>1-100</b> = bathroom 5 min) → request <b>sab chune hue</b> logon ke WhatsApp par → jo pehle reply kare: <b>1</b> = ijazat di (larke ko 📝 Ijazat nama) · <b>2</b> = nahi di. Wapsi ki khabar sirf ijazat dene wale ko.</p>
    <h4 class="hz-h">✅ Bharose wala scanner</h4>
    <div class="gn-row"><button type="button" class="gn-chip" data-hz-tso="1">✅ Scanner (<b id="hzTsN">${set.tsL ? set.tsL.length : 'Mubeen'}</b>) ${tsOpen ? '▴' : '▾'}</button></div>
    ${tsOpen ? `<div class="hz-pick"><div class="hz-pl">${tsOpts().map(n => `<button type="button" class="gn-tg${tsHas(n) ? ' is-in' : ''}" data-hz-ts="${esc(n)}">${esc(n)}</button>`).join('') || '<span class="gn-mut">⏳ mulazim ki list aa rahi hai…</span>'}</div></div>` : ''}
    <p class="gn-mut">In ke app login se card scan ho to hazri / chhutti <b>seedhi pakki</b> — larke ko selfie ka link nahi jata. Baqi phone / PC se scan = pehle jaisa (selfie link).</p>
    <h4 class="hz-h">⚙️ Qaide</h4>
    <div class="gn-row"><span class="gn-lb">⚠️ Duty ke baad WhatsApp</span>${chips('lm', [30, 45, 60, 90, 120], v => v + ' min')}</div>
    <div class="gn-row"><span class="gn-lb">⚠️ Phir warning (na bataya)</span>${chips('wh', [2, 3, 4, 6], v => v + ' ghante')}</div>
    <div class="gn-row"><span class="gn-lb">🤳 Selfie ka waqt</span>${chips('sm', [15, 30, 60], v => v + ' min')}</div>
    <div class="gn-row">${tg('sf', '🤳 Selfie link')}${tg('wa', '📲 Larke ko WhatsApp')}${tg('wn', '⚠️ Warning')}${tg('kh', '📒 Link par khata')}${tg('ip', '🖨 Ijazat ka print')}</div>
    <h4 class="hz-h">🌅 Subah ka paigham</h4>
    <div class="gn-row">${tg('sb', '🌅 Subah paigham larkon ko')}<span class="gn-lb">Waqt</span><input type="time" class="gn-in" data-hz-sbt="1" value="${esc(set.sbt || '08:00')}"></div>
    <p class="gn-mut">Pichhle kaam ke din jo <b>late</b> aaye ya <b>nahi aaye</b> — un ko "aaj duty ke waqt tak pohanch jayein, warna shaam ko der tak rukna parega" · jo <b>waqt par</b> aaye un ko shukriya. Aaj chhutti / off wale ko nahi. Din mein ek dafa (📲 Larke ko WhatsApp ON ho).</p>
    ${sbLine()}
    <div class="gn-row"><span class="gn-lb">🏠 Duty khatam na likhi ho to chhutti</span><input type="time" class="gn-in" data-hz-co="1" value="${esc(set.co || '19:00')}"></div>
    <div class="gn-row"><button type="button" class="gn-save is-in" data-hz-save="1">💾 Qaide save</button><span class="gn-mut">🍽 Roti: Mubeen / aap Business number par <b>roti 30</b> likhein (band: <b>roti band</b>).</span></div>`;
}
async function setSave() {
  const co = document.querySelector('#hzDlg [data-hz-co]')?.value || set.co, sbt = document.querySelector('#hzDlg [data-hz-sbt]')?.value || set.sbt || '08:00';
  try { await cloud.setHzBA('hzSet', { co, sb: set.sb !== false, sbt, lm: Number(set.lm) || 60, wh: Number(set.wh) || 3, sm: Number(set.sm) || 30, sf: set.sf !== false, wa: set.wa !== false, wn: set.wn !== false, kh: set.kh !== false, ip: set.ip !== false }); set.co = co; set.sbt = sbt; notice('✅ Save ho gaya'); }
  catch (e) { notice('Save nahi hua: ' + (e?.message || e)); }
}
let sbSt = null;   // v2.473.0: 🌅 subah paigham ka aakhri haal (PC hz-card v1.8 -> blueAccess/hzSb)
function sbLine() {
  const x = sbSt; if (!x || !x.d) return '<p class="gn-mut">🌅 Abhi tak koi subah paigham nahi gaya.</p>';
  const L = a => Array.isArray(a) && a.length ? a.join(', ') : '—', when = x.at ? new Date(Number(x.at)).toLocaleTimeString('en-GB', { hour: 'numeric', minute: '2-digit', hour12: true }) : '';
  return `<p class="gn-mut hz-pat">🌅 ${esc(x.d)} ${esc(when)} · ${x.ref ? 'din ' + esc(x.ref) : 'koi din nahi'} · ⏰ late: <b>${esc(L(x.l))}</b> · 🔴 nahi aaye: <b>${esc(L(x.a))}</b> · ✅ shukriya: <b>${Array.isArray(x.p) ? x.p.length : 0}</b>${Array.isArray(x.sk) && x.sk.length ? ' · chhoda: ' + esc(x.sk.slice(0, 6).join(' · ')) : ''}</p>`;
}
const apOpts = L => [['mk', '👑 Malik'], ['mb', '👤 Mubeen']].concat(L.map(y => [String(y.c), `${y.c} ${y.n}`]));
const tsOpts = () => [...new Set(['Malik'].concat(stNames || []).concat((set?.tsL || []).map(x => (stNames || []).find(n => n.toLowerCase() === x) || x)))];
const tsHas = n => set.tsL ? set.tsL.includes(String(n).toLowerCase()) : /mubeen/i.test(String(n));
async function apTap(k, btn) {   // tick = foran save (list dobara nahi banti — search wahi rahe)
  const L = set.apL.includes(k) ? set.apL.filter(x => x !== k) : set.apL.concat(k).slice(0, 12);
  const old = set.apL; set.apL = L; btn.classList.toggle('is-in', L.includes(k)); const n = $('hzApN'); if (n) n.textContent = L.length || 'Malik + Mubeen';
  try { await cloud.setHzBA('hzSet', { ap: L, mg: 0 }); set.mg = 0; }
  catch (e) { set.apL = old; btn.classList.toggle('is-in', old.includes(k)); if (n) n.textContent = old.length || 'Malik + Mubeen'; notice('Save nahi hua: ' + (e?.message || e)); }
}
async function tsTap(nm, btn) {
  const k = String(nm).toLowerCase(), cur = set.tsL || tsOpts().filter(x => /mubeen/i.test(x)).map(x => x.toLowerCase());
  const L = cur.includes(k) ? cur.filter(x => x !== k) : cur.concat(k).slice(0, 12), old = set.tsL;
  set.tsL = L; btn.classList.toggle('is-in', L.includes(k)); const n = $('hzTsN'); if (n) n.textContent = L.length;
  try { await cloud.setHzBA('hzSet', { ts: L }); }
  catch (e) { set.tsL = old; paintBody(); notice('Save nahi hua: ' + (e?.message || e)); }
}
// ---------- 🖥 bahar jane ki screen (v2.505.0, malik 14 Dec: 'ek PC ki desktop screen par larkon ke naam — click = request WhatsApp se · link mujhe · default bina password') ----------
//   bahar.html#<khufia chaabi> — chaabi blueAccess/hzBahar {k} (sirf malik); PC pc/hz-bahar.js hzBahar/<k> par aaj ke hazir larkon ke naam likhta hai (number nahi).
//   🔄 Naya link = purana foran band (PC purana doc + requests mita deta hai). Link chat / GitHub mein nahi — sirf yahan se copy / malik ke WhatsApp par.
let bh = { k: '', ld: false, pc: null, err: '' };
const bhUrl = k => new URL('bahar.html', location.href.split('#')[0].replace(/[^/]*$/, '')).href + '#' + k;
async function bhPc() { if (!bh.k || !cloud.getHzBahar) { bh.pc = null; return; } try { bh.pc = await cloud.getHzBahar(bh.k); } catch { bh.pc = null; } }
async function baharLoad() {
  bh.err = '';
  if (own && !sendUn) { try { sendUn = cloud.listenHzBA('hzSend', d => { sendSt = d; const n = $('hzSend'); if (n) n.outerHTML = sendHTML(); }); unsubs.push(() => { try { sendUn && sendUn(); } catch {} sendUn = null; }); } catch {} }
  try { const d = await cloud.getHzBA('hzBahar'); bh.k = /^[A-Za-z0-9]{32,64}$/.test(String(d.k || '')) ? String(d.k) : ''; await bhPc(); }
  catch (e) { bh.err = String(e?.message || e); }
  bh.ld = true; if (view === 'bahar') paintBody();
}
function baharHTML() {
  if (!bh.ld) return '<div class="gn-empty">⏳</div>';
  if (bh.err) return `<p class="gn-warn">${esc(bh.err)}</p>`;
  const how = '<p class="gn-mut">Dukan ke kisi PC par yeh link kholein, phir <b>F11</b> (poori screen). Larka apna <b>naam dabaye → wajah</b> → request ijazat dene walon ke WhatsApp par (jawab 1 / 2 pehle jaisa, ijazat nama larke ke WhatsApp par). Wapas aa kar wohi naam → "Main wapas aa gaya". Login / password nahi.</p>';
  if (!bh.k) return `<h4 class="hz-h">🖥 Bahar jane ki screen (bina login)</h4>${how}<div class="gn-row"><button type="button" class="gn-save is-in" data-hz-bh="new">🔗 Link banao</button></div>`;
  const P = bh.pc, age = P && P.at ? Math.round((Date.now() - Number(P.at)) / 60000) : null; let n = 0; try { n = P && P.j ? JSON.parse(P.j).length : 0; } catch {}
  const pcl = !P ? '<p class="gn-warn">⏳ PC ne abhi screen tayyar nahi ki — dukan ka server PC on ho to 1-2 minute mein (PC 3-5 min mein naya version bhi khud leta hai).</p>'
    : `<p class="gn-mut hz-pat">${age != null && age <= 10 ? '🟢' : '⚠️'} PC: ${n} larke screen par · ${age == null ? '' : age < 2 ? 'abhi' : age + ' min pehle'}${age != null && age > 10 ? ' — PC chup? (server PC dekhein)' : ''}${P.nd ? ' · aaj ki hazri abhi nahi aayi (sab larke)' : ''}</p>`;
  return `<h4 class="hz-h">🖥 Bahar jane ki screen (bina login)</h4>${how}
    <p class="gn-mut hz-pat">🔗 …/bahar.html#${esc(bh.k.slice(0, 4))}•••••${esc(bh.k.slice(-4))}</p>
    <div class="gn-row"><button type="button" class="gn-save is-in" data-hz-bh="copy">📋 Copy</button><button type="button" class="gn-chip" data-hz-bh="open">🖥 Kholo</button><button type="button" class="gn-chip" data-hz-bh="wa">📲 Mere WhatsApp par</button><button type="button" class="gn-chip" data-hz-bh="renew">🔄 Naya link</button><button type="button" class="gn-chip" data-hz-bh="re">↻</button>${sendHTML()}</div>
    ${pcl}
    <p class="gn-mut">⚠️ Yeh link sirf dukan ke PC par rakhein — jis ke paas link ho wo larkon ke naam se request bhej sakta hai (faisla phir bhi aap / Mubeen ka). Bahar chala jaye to <b>🔄 Naya link</b> — purana foran band.</p>`;
}
async function bhAct(a) {
  if (a === 're') { await bhPc(); paintBody(); return; }
  if (a === 'new' || a === 'renew') {
    if (a === 'renew' && !confirm('Purana link foran band ho jayega (dukan ke PC par naya link kholna parega). Naya link banayein?')) return;
    const A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789', k = [...crypto.getRandomValues(new Uint8Array(40))].map(x => A[x % 62]).join('');
    try { await cloud.setHzBA('hzBahar', { k }, false); bh.k = k; bh.pc = null; notice('✅ Link ban gaya — PC 1-2 minute mein screen tayyar karega'); }
    catch (e) { notice('Link nahi bana: ' + (e?.message || e)); return; }
    paintBody(); [8000, 25000, 70000].forEach(ms => setTimeout(async () => { if (view === 'bahar' && bh.k === k) { await bhPc(); paintBody(); } }, ms)); return;
  }
  if (!bh.k) return;
  const url = bhUrl(bh.k);
  if (a === 'copy') { try { await navigator.clipboard.writeText(url); notice('📋 Link copy ho gaya — PC par paste kar ke kholein'); } catch { prompt('Link copy karein:', url); } return; }
  if (a === 'open') { window.open(url, '_blank', 'noopener'); return; }
  if (a === 'wa') { sendGo('bahar'); return; }
}
// 📲 Codes bhejo / 🔗 Scan link — blueAccess/hzSend {id, a, at, st new} -> PC hz-wa jawab usi doc mein {st ok|x, r}
const sendHTML = () => { const d = sendSt, mine = d && sendId && d.id === sendId; if (!mine) return '<span id="hzSend"></span>';
  const late = d.st === 'new' && Date.now() - Number(d.at || 0) > 60000;
  return `<span class="gn-k hz-cmd ${d.st === 'ok' ? 'ok' : d.st === 'x' || late ? 'al' : ''}" id="hzSend">${d.st === 'ok' ? '✅' : d.st === 'x' ? '✕' : late ? '⚠️' : '⏳'} ${esc(d.st === 'new' ? (late ? 'PC ne jawab nahi diya — PC on hai?' : 'PC ko bheja…') : String(d.r || ''))}</span>`; };
async function sendGo(a) {
  if (a === 'codes' && !confirm('Har larke ke WhatsApp par us ka code + bahar jane ke code bhej dein?')) return;
  sendId = 's' + Date.now().toString(36); sendSt = { id: sendId, a, at: Date.now(), st: 'new' };
  const n = $('hzSend'); if (n) n.outerHTML = sendHTML();
  try { await cloud.setHzBA('hzSend', { id: sendId, a, st: 'new', r: '' }, false); setTimeout(() => { const x = $('hzSend'); if (x && sendSt && sendSt.id === sendId && sendSt.st === 'new') x.outerHTML = sendHTML(); }, 62000); }
  catch (e) { sendSt = { id: sendId, st: 'x', r: 'Nahi gaya: ' + (e?.message || e) }; const x = $('hzSend'); if (x) x.outerHTML = sendHTML(); }
}
async function toSave(c, to) {
  const L = set.toL.filter(x => Number(x.split(':')[0]) !== c); if (to) L.push(`${c}:${to}`);
  try { await cloud.setHzBA('hzSet', { to: L }); set.toL = L; notice(to ? `📲 Code ${c} ke paigham ab code ${to} ke phone par` : `📱 Code ${c} — apna phone`); }
  catch (e) { notice('Save nahi hua: ' + (e?.message || e)); }
  paintBody();
}
async function dutySave() {
  const D = du || {};
  if (minOf(D.s) == null || minOf(D.e) == null) { notice('Rozana ka shuru aur khatam dono likhein'); return; }
  if (D.s === D.e) { notice('Shuru aur khatam ek jaisa nahi ho sakta'); return; }
  if ((D.fs && !D.fe) || (!D.fs && D.fe)) { if (!confirm('Juma ka sirf ek waqt likha hai — doosra rozana wala lagega. Theek?')) return; }
  try { await cmdGo('sched', { all: { s: D.s, e: D.e, fs: D.fs || '', fe: D.fe || '' } }); } catch (e) { notice('Nahi gaya: ' + (/permission/i.test(String(e.message || e)) ? 'ijazat nahi' : (e?.message || e))); }
}
async function ownSave(c, reset) {
  const O = duOwn || {};
  if (!reset) { if (minOf(O.s) == null || minOf(O.e) == null) { notice('Shuru aur khatam dono likhein'); return; } if (O.s === O.e) { notice('Shuru aur khatam ek jaisa nahi'); return; } }
  try { await cmdGo('sched', reset ? { c, reset: 1 } : { c, own: { s: O.s, e: O.e, fs: O.fs || '', fe: O.fe || '' } }); duEdit = 0; paintBody(); } catch (e) { notice('Nahi gaya: ' + (e?.message || e)); }
}

// ---------- 📒 larkon ke khate (sirf malik) ----------
const nk = v => String(v || '').toLowerCase().replace(/[^a-z0-9]+/g, '');
function khRows() {
  const P = (() => { try { return partiesF() || []; } catch { return []; } })(), L = larkeList();
  return L.map(x => {
    const linked = P.find(p => p.hzc === x.c);
    const w = String(x.n || '').trim().split(/\s+/)[0], key = nk(x.n), kw = nk(w);
    const sug = linked ? null : P.filter(p => !p.hzc && !p.kh && !p.bank && p.act).map(p => ({ p, s: nk(p.name) === key ? 3 : kw.length >= 3 && nk(p.name).startsWith(kw) ? 2 : kw.length >= 3 && nk(p.name).includes(kw) ? 1 : 0 })).filter(z => z.s).sort((a, b) => b.s - a.s).slice(0, 2).map(z => z.p);
    return { ...x, linked, sug, phone: codes?.m ? Object.keys(codes.m).find(p => Number(codes.m[p]) === x.c) || '' : '' };
  });
}
const balTxt = b => `Rs ${Math.round(Math.abs(Number(b) || 0) / 100).toLocaleString('en-PK')} ${b > 0 ? 'lene' : b < 0 ? 'dene' : '· barabar'}`;
// v2.549.0 (malik: 'jo naya code wohi sahi, purana nahi · purana code hi khatam kar do' + plan + 'Laga do'): 🧹 purane code wale jor.
//   Khate ka jor = party.hzc (code ka NUMBER). 9 Dec (PC hz-wa v1.9) se pehle code badal sakte the -> purane jor ghalat / ghayab code par reh gaye.
//   k 'gone' = code ab hazri mein nahi (ya larka hataya) -> pehle se chuna · k 'nm' = khate ka naam us code ke abhi wale larke se nahi milta -> malik khud chune.
//   Hatana = WAHI khLinkF(id, 0) (sirf jor; khata / entries / baqaya wahi). hzCodes na aaye ho to list khali (ghalat 'gone' na ho).
function khStale() { return staleOf((() => { try { return partiesF() || []; } catch { return []; } })(), larkeList(), codes); }
function staleOf(P, LL, codes) {
  if (!codes?.m || !Object.keys(codes.m).length) return [];
  const by = new Map(LL.map(x => [x.c, x]));
  const gone = new Set(Object.keys(codes.x || {}).filter(p => Number(codes.x[p])).map(p => Number(codes.m[p]) || 0));
  const w1 = v => nk(String(v || '').trim().split(/\s+/)[0]);
  const out = [];
  for (const p of P) {
    const c = Number(p.hzc) || 0; if (!c) continue;
    const x = by.get(c);
    if (!x || gone.has(c)) { out.push({ p, c, n: x ? String(x.n || '') : '', k: 'gone' }); continue; }
    const a = nk(p.name), b = nk(x.n), wa = w1(p.name), wb = w1(x.n);
    const same = !!a && !!b && (a === b || (wb.length >= 3 && a.includes(wb)) || (wa.length >= 3 && b.includes(wa)));
    if (!same) out.push({ p, c, n: String(x.n || ''), k: 'nm' });
  }
  return out.sort((u, v) => (u.k === 'gone' ? 0 : 1) - (v.k === 'gone' ? 0 : 1) || u.c - v.c);
}
function khOldHTML() {
  const L = khStale(), n = L.filter(z => khOld.has(z.p.id)).length;
  return `<div class="gn-row"><b>🧹 Purane code wale jor</b><button type="button" class="gn-chip" data-hz-kox="1">✕</button></div>
    <p class="gn-mut">Jo jor hatane hain un par tap kar ke ☑ karein. Sirf jor hatega — khata, entries aur baqaya wahi rahenge. Phir 🔗 Jodo se sahi larke se jorein.</p>
    ${khOldMsg ? `<p class="gn-mut">${esc(khOldMsg)}</p>` : ''}
    <div class="gn-list">${L.map(z => `<button type="button" class="gn-r hz-r hz-khp${khOld.has(z.p.id) ? ' is-in' : ''}" data-hz-kot="${esc(z.p.id)}"><div class="gn-l1"><b>${khOld.has(z.p.id) ? '☑' : '☐'} ${esc(z.p.name)}</b><span class="gn-p">code ${z.c}${z.n ? ' · ' + esc(z.n) : ''}</span><span class="gn-st wait">${z.k === 'gone' ? 'code hazri mein nahi' : 'naam nahi milta'}</span></div></button>`).join('') || '<div class="gn-empty">✅ Koi purana jor nahi mila.</div>'}</div>
    ${L.length ? `<div class="gn-row"><button type="button" class="gn-save is-in" data-hz-kogo="1" ${n ? '' : 'disabled'}>✕ Chune hue jor hatao (${n})</button></div>` : ''}`;
}
async function khOldGo() {
  const L = khStale().filter(z => khOld && khOld.has(z.p.id)); if (!L.length || !khLinkF) return;
  if (!confirm(`${L.length} khaton se mulazim ka jor hatayein?\n\n${L.slice(0, 8).map(z => `• ${z.p.name} (code ${z.c})`).join('\n')}${L.length > 8 ? `\n… aur ${L.length - 8}` : ''}\n\nKhata, entries aur baqaya wahi rahenge — sirf jor hatega.`)) return;
  let ok = 0, bad = 0; khOldMsg = '⏳ jor hata rahe hain…'; paintBody();
  for (const z of L) { try { await khLinkF(z.p.id, 0); ok++; if (khOld) khOld.delete(z.p.id); } catch { bad++; } }
  khOldMsg = `✅ ${ok} jor hat gaye${bad ? ` · ✕ ${bad} nahi hate (dobara dabayein)` : ''}`;
  if (!bad && !khStale().length) { khOld = null; notice(khOldMsg); khOldMsg = ''; }
  paintBody();
}
function khateHTML() {
  const R = khRows(), un = R.filter(x => !x.linked);
  if (!R.length) return '<div class="gn-empty">Larkon ki list abhi nahi aayi (hazri app juri ho).</div>';
  if (khOld) return khOldHTML();
  const old = khStale();
  const pick = khPick ? R.find(x => x.c === khPick) : null;
  if (pick) {
    const P = (() => { try { return partiesF() || []; } catch { return []; } })().filter(p => !p.bank);   // v2.525.0 (malik: 'koi bhi khata kisi bhi mulazim se') — kharcha / doosre larke wala bhi; juda ho to jorte waqt popup
    const q = nk(khQ), L = (q ? P.filter(p => nk(p.name).includes(q)) : P).sort((a, b) => (pick.sug || []).includes(b) - (pick.sug || []).includes(a) || String(a.name).localeCompare(String(b.name))).slice(0, 60);
    return `<div class="gn-row"><b>🔗 ${esc(pick.c)} ${esc(pick.n)}</b> — kaun sa khata?<button type="button" class="gn-chip" data-hz-khx="1">✕</button></div>
      <label class="gn-search hz-s"><input type="search" data-hz-khq="1" placeholder="🔍 khate ka naam" value="${esc(khQ)}"></label>
      <div class="gn-list">${L.map(p => `<button type="button" class="gn-r hz-r hz-khp${(pick.sug || []).includes(p) ? ' sug' : ''}" data-hz-khl="${esc(p.id)}"><div class="gn-l1"><b>${esc(p.name)}</b><span class="gn-p">${esc(balTxt(p.bal))}</span>${(pick.sug || []).includes(p) ? '<span class="gn-st ok">mashwara</span>' : ''}${p.hzc && p.hzc !== pick.c ? `<span class="gn-st wait">Code ${esc(p.hzc)}${(R.find(y => y.c === p.hzc) || {}).n ? ' · ' + esc((R.find(y => y.c === p.hzc) || {}).n) : ''} se juda</span>` : ''}${p.act ? '' : '<span class="gn-st wait">band</span>'}</div></button>`).join('') || '<div class="gn-empty">Koi khata nahi mila.</div>'}</div>`;
  }
  return `<p class="gn-mut">Larke ka khata baqi khaton jaisa (search, baqaya, PDF) — rang <b>jamni</b>, upar mahine ka calendar. Naya khata POS mein bhi banta hai.</p>
    ${un.length ? `<div class="gn-row"><button type="button" class="gn-save is-in" data-hz-khall="1">➕ Sab ke naye khate (${un.length})</button><span class="gn-mut">jin ka pehle se khata hai un ko pehle 🔗 Jodo se jorein</span></div>` : ''}
    ${old.length ? `<div class="gn-row"><button type="button" class="gn-chip gn-no" data-hz-koopen="1">🧹 Purane code wale jor hatao (${old.length})</button><span class="gn-mut">purane / ghalat code par jure khate</span></div>` : ''}
    <div class="gn-list">${R.map(x => {
      const b = khBusy[x.c] || '';
      if (x.linked) return `<div class="gn-r hz-r hz-kh st-ok"><div class="gn-l1">${av(x.c, x.n)}<span class="hz-c">${x.c}</span><b>${esc(x.n)}</b><span class="gn-p">📒 ${esc(x.linked.name)} · ${esc(balTxt(x.linked.bal))}</span>
        <button type="button" class="gn-chip hz-sm" data-hz-kho="${esc(x.linked.id)}">Kholo ›</button><button type="button" class="gn-chip hz-sm gn-no" data-hz-khu="${x.c}" title="Khata alag karo">✕</button></div>${b ? `<div class="gn-l2">${esc(b)}</div>` : ''}</div>`;
      // v2.426.0 (malik ki screenshot: 'yahan par naam bhi sahi se nahi aa raha'): mashware ke lambe chips naam ko daba dete the — ab neeche apni patli line mein
      return `<div class="gn-r hz-r st-wait"><div class="gn-l1">${av(x.c, x.n)}<span class="hz-c">${x.c}</span><b class="hz-nm">${esc(x.n)}</b><span class="gn-p"></span>
        <button type="button" class="gn-chip hz-sm" data-hz-khp="${x.c}">🔗 Jodo</button><button type="button" class="gn-chip hz-sm" data-hz-khn="${x.c}">➕ Naya</button></div>
        ${(x.sug || []).length ? `<div class="gn-l2 hz-sug"><span class="gn-mut">Mashwara:</span>${x.sug.map(p => `<button type="button" class="gn-chip hz-sm" data-hz-khs="${x.c}|${esc(p.id)}" title="${esc(p.name)}">🔗 ${esc(p.name)}</button>`).join('')}</div>` : ''}${b ? `<div class="gn-l2">${esc(b)}</div>` : ''}</div>`;
    }).join('')}</div>`;
}
async function khLink(c, id) {
  khBusy[c] = '⏳ jor rahe hain…'; khPick = 0; paintBody();
  try { await khLinkF(id, c); khBusy[c] = '✅ jur gaya'; } catch (e) { khBusy[c] = '✕ ' + (e?.message || e); }
  paintBody();
}
async function khUnlink(c) {
  const x = khRows().find(r => r.c === c); if (!x?.linked || !confirm(`${x.n} se khata "${x.linked.name}" alag karein?\nKhata aur entries wahi rahengi — sirf jor hatega.`)) return;
  khBusy[c] = '⏳'; paintBody();
  try { await khLinkF(x.linked.id, 0); khBusy[c] = ''; } catch (e) { khBusy[c] = '✕ ' + (e?.message || e); }
  paintBody();
}
async function khNew(c, quiet) {
  const x = khRows().find(r => r.c === c); if (!x || x.linked) return true;
  if (!quiet && !confirm(`"${x.n}" ka naya khata banayein? (POS mein bhi banega)`)) return false;
  khBusy[c] = '⏳ ban raha…'; paintBody();
  try { await khNewF({ name: x.n, code: c, phone: x.phone }); khBusy[c] = '✅ khata ban gaya (POS mein 1–2 min)'; } catch (e) { khBusy[c] = '✕ ' + (e?.message || e); paintBody(); return false; }
  paintBody(); return true;
}
async function khAll() {
  const un = khRows().filter(x => !x.linked); if (!un.length) return;
  if (!confirm(`${un.length} larkon ke naye khate banayein (POS mein bhi)?\n\n` + un.map(x => `${x.c} ${x.n}`).join('\n'))) return;
  for (const x of un) await khNew(x.c, true);
}

// ---------- 📊 mahine ki report (sab larke) ----------
function repData() {
  const M = mon.M; if (!M) return [];
  return Object.entries(M.r).map(([c, x]) => ({ c: Number(c), n: x.n, x, k: counts(x), roti: rotiOf(M, c) })).filter(r => r.x.a || r.k.aaya).sort((a, b) => a.c - b.c);
}
const gh = m => { m = Math.round(Number(m) || 0); return `${Math.floor(m / 60)}:${pad2(m % 60)}`; };
function repHTML() {
  const head = `<div class="gn-row hz-mrow"><button type="button" class="gn-chip" data-hz-ym="-1">‹</button><b>${esc(ymLabel(mon.ym))}</b><button type="button" class="gn-chip" data-hz-ym="1" ${mon.ym >= ymNow() ? 'disabled' : ''}>›</button>
    <button type="button" class="gn-chip" data-hz-mref="1">🔄 Taza</button><button type="button" class="gn-chip" data-hz-rpdf="1" ${mon.M ? '' : 'disabled'}>📄 PDF</button>${cmdHTML()}</div>`;
  if (mon.err) return head + `<p class="gn-warn">${esc(mon.err)}</p>`;
  if (!mon.M) return head + '<div class="gn-empty">⏳ Is mahine ka data PC se aa raha hai (server PC on ho to 1-2 min)…</div>';
  const R = repData();
  const legend = `<div class="hz-leg">${[['P', 'aaya'], ['L', 'late'], ['H', 'aadha'], ['C', 'chutti'], ['A', 'nahi aaya'], ['O', 'off']].map(([k, t]) => `<span><i class="hzr-dot c-${MARK[k][1]}${k === 'L' ? ' late' : ''}"></i>${t}</span>`).join('')}<span class="gn-mut">🔄 ${esc(new Date(mon.M.at).toLocaleString('en-PK', { hour: 'numeric', minute: '2-digit', day: 'numeric', month: 'short' }))}</span></div>`;
  return head + legend + `<div class="gn-list">${R.map(r => {
    const dots = String(r.x.d || '').split('').map(ch => `<i class="hzr-dot c-${(MARK[ch] || MARK['-'])[1]}${ch === 'L' ? ' late' : ''}"></i>`).join('');
    return `<button type="button" class="gn-r hz-r hz-rep${r.roti > ROTI_MAX ? ' st-bina' : ''}" data-hz-ro="${r.c}"><div class="gn-l1"><span class="hz-c">${r.c}</span><b>${esc(r.n)}</b><span class="gn-p"></span>
      <span class="hzr-k k-g">🟢 ${r.k.aaya}</span>${r.k.L ? `<span class="hzr-k k-g">⏰ ${r.k.L}</span>` : ''}${r.k.H ? `<span class="hzr-k k-b">🔵 ${r.k.H}</span>` : ''}${r.k.C ? `<span class="hzr-k k-y">🟡 ${r.k.C}</span>` : ''}${r.k.A ? `<span class="hzr-k k-r">🔴 ${r.k.A}</span>` : ''}<span class="hzr-k">⏱ ${gh(r.k.mins)}</span>${r.roti ? `<span class="hzr-k ${r.roti > ROTI_MAX ? 'k-r' : 'k-y'}">🍽 ${r.roti}</span>` : ''}</div>
      <div class="hzr-dots">${dots}</div>${repOpen === r.c ? `<div class="gn-l2">${(r.x.t || []).map(t => `${t[0]}: ${t12(t[1])}${t[2] ? '–' + t12(t[2]) : ''}${Number(t[4]) ? ' (' + t[4] + 'm late)' : ''}`).join(' · ') || 'koi aamad nahi'}${r.x.own ? ' · ⏰ apni duty ' + esc(dutyTxt(r.x.own)) : ''}${r.roti > ROTI_MAX ? ' · ⚠️ GHAIR ZIMMEDAR (roti)' : ''}</div>` : ''}</button>`;
  }).join('') || '<div class="gn-empty">Koi larka nahi.</div>'}</div>`;
}
function repPdf() {
  const R = repData(); if (!R.length) { notice('Data nahi'); return; }
  const M = mon.M, days = M.days, td = (t, st) => `<td${st ? ` style="${st}"` : ''}>${esc(t)}</td>`, colOf = ch => ({ g: '#147548', y: '#9a6b00', r: '#b42332', b: '#223b6d' })[(MARK[ch] || MARK['-'])[1]] || '#888';
  const sum = `<h2>Hazri — ${esc(ymLabel(mon.ym))} (${R.length} larke)</h2><table><thead><tr><th>Code</th><th>Naam</th><th>Aaya</th><th>Late</th><th>Aadha din</th><th>Chutti</th><th>Nahi aaya</th><th>Off / band</th><th>Kaam (gh:min)</th><th>Late kul</th><th>Roti late</th></tr></thead><tbody>${R.map(r => `<tr>${td(r.c)}${td(r.n)}${td(r.k.aaya, 'color:#147548;font-weight:600;text-align:right')}${td(r.k.L, 'text-align:right')}${td(r.k.H, 'color:#223b6d;text-align:right')}${td(r.k.C, 'color:#9a6b00;text-align:right')}${td(r.k.A, 'color:#b42332;font-weight:600;text-align:right')}${td(r.k.O + r.k.B, 'text-align:right')}${td(gh(r.k.mins), 'text-align:right')}${td(gh(r.k.late), 'text-align:right')}${td(r.roti ? r.roti + (r.roti > ROTI_MAX ? ' GHAIR ZIMMEDAR' : '') : '', r.roti > ROTI_MAX ? 'color:#b42332;font-weight:600' : '')}</tr>`).join('')}</tbody></table>`;
  const dayT = `<h2>Har din (P aaya · L late · H aadha · C chutti · A nahi aaya · O off · B band)</h2><table><thead><tr><th>Naam</th>${Array.from({ length: days }, (_, i) => `<th>${i + 1}</th>`).join('')}</tr></thead><tbody>${R.map(r => `<tr>${td(String(r.n).split(' ')[0])}${Array.from({ length: days }, (_, i) => { const ch = (r.x.d || '')[i] || ''; return td(ch === '-' || ch === 'W' ? '' : ch, `color:${colOf(ch)};font-weight:600;text-align:center`); }).join('')}</tr>`).join('')}</tbody></table>`;
  if (pdfF) pdfF(sum + dayT, 'Hazri report ' + ymLabel(mon.ym), { filename: `Noor-Traders-hazri-${mon.ym}.pdf` });
}

// ---------- ⚠️ warnings (sirf malik) ----------
async function warnLoad() { try { const [w, c] = await Promise.all([cloud.getHzBA('hzWarn'), cloud.getHzCodes()]); warn = (w && w.m) || {}; codes = { ...(codes || {}), m: c.m || {}, nm: c.nm || {}, sec: codes?.sec || {} }; } catch (e) { warn = null; notice('Warnings nahi aayin: ' + (e?.message || e)); } paintBody(); }
function warnHTML() {
  if (!warn) return '<div class="gn-empty">⏳</div>';
  const L = Object.entries(warn).filter(([, d]) => Array.isArray(d) && d.length).map(([p, d]) => ({ p, d, c: Number(codes?.m?.[p]) || 0, n: String(codes?.nm?.[p] || p) })).sort((a, b) => b.d.length - a.d.length);
  if (!L.length) return '<div class="gn-empty">✅ Kisi ki warning nahi.</div>';
  return `<p class="gn-mut">Warning = duty par na aaya aur malik / Mubeen ko bataya bhi nahi. 3 = faisla aap ka (app khud kisi ko nahi nikalti).</p><div class="gn-list">${L.map(x => `<div class="gn-r hz-r ${x.d.length >= 3 ? 'st-bina' : 'st-kam'}"><div class="gn-l1"><span class="hz-c">${x.c || ''}</span><b>${esc(x.n)}</b><span class="gn-p"></span><span class="gn-st ${x.d.length >= 3 ? 'bina' : 'kam'}">⚠️ ${x.d.length}/3</span><button type="button" class="gn-chip hz-sm" data-hz-wclr="${esc(x.p)}">↺ Saaf</button></div><div class="gn-l2">${x.d.map(esc).join(' · ')}</div></div>`).join('')}</div>`;
}
async function warnClear(p) {
  if (!confirm(`${codes?.nm?.[p] || p} ki saari warnings saaf karein?`)) return;
  const m = { ...warn }; delete m[p];
  try { await cloud.setHzBA('hzWarn', { m }, false); warn = m; notice('↺ Saaf ho gayi'); } catch (e) { notice('Nahi hua: ' + (e?.message || e)); }
  paintBody();
}

// ---------- 📋 kaam ----------
function kaamHTML() {
  if (kForm) return kFormHTML();
  const td = dayOf(Date.now()), names = new Map((day?.rows || []).map(r => [Number(r.c), r.n]));
  const L = kaams.slice().sort((a, b) => String(a.at || '').localeCompare(String(b.at || '')));
  return `<div class="gn-row"><button type="button" class="gn-save is-in" data-hz-knew="1">＋ Naya kaam</button><span class="gn-mut">waqt par larke ko WhatsApp + link → tasveer → 🤖 AI → aap ko report</span></div>
    ${L.length ? `<div class="gn-list">${L.map(k => {
      const today = k.r === 'roz' || k.d === td, lg = klog.filter(x => x.kid === k.id);
      const chips = (k.cs || []).map(c => { const x = lg.find(y => Number(y.c) === Number(c)), nm = esc(String(names.get(Number(c)) || 'Code ' + c).split(' ')[0]);
        const s = !x ? (today ? '⏳' : '') : x.st === 'got' ? (x.ok === true ? '✅' : x.ok === false ? '❓' : '📷') : x.st === 'late' ? '⏰' : '📲';
        return `<button type="button" class="gn-k hz-kc${x && x.st === 'got' ? ' got' : ''}" data-hz-klog="${esc(x ? x.id : '')}">${s} ${nm}</button>`; }).join('');
      const open = kOpen && lg.find(x => x.id === kOpen);
      return `<div class="gn-r hz-r${k.on === false ? ' st-x' : ' st-wait'}"><div class="gn-l1"><b>${esc(k.t || '')}</b>
        <button type="button" class="gn-chip hz-sm" data-hz-kon="${esc(k.id)}">${k.on === false ? '○ band' : '✓ chalu'}</button><button type="button" class="gn-chip hz-sm" data-hz-ked="${esc(k.id)}" title="Badlein">✏️</button><button type="button" class="gn-chip hz-sm gn-no" data-hz-kdel="${esc(k.id)}">🗑</button></div>
        <div class="hz-kcs"><span class="gn-k hz-kt">⏰ ${esc(t12(k.at))} · ${k.r === 'roz' ? 'roz' : esc(k.d || '')}</span>${chips}</div>${open ? `<div class="gn-x2">${kPicsHTML(open)}<div class="gn-xr">${open.ok === true ? '🤖 ✅ kaam hua lagta hai' : open.ok === false ? '🤖 ❓ shak' : '🤖'} — ${esc(open.why || '')}</div></div>` : ''}</div>`; }).join('')}</div>` : '<div class="gn-empty">Abhi koi kaam nahi.</div>'}`;
}
// v2.426.0: kaam ki kai tasveerein — pehli hzKaamLog.im, baqi hzKaamLog/<id>/p (sirf kholne par, ek dafa) · tap = bari
function kPicsHTML(x) {
  const L = [x.im, ...(kPics[x.id] || [])].filter(Boolean), n = Number(x.pn) || (x.im ? 1 : 0);
  if (!L.length) return '';
  const wait = n > L.length && !Array.isArray(kPics[x.id]);
  return `<div class="hz-kps">${L.map((s, i) => `<img class="hz-kp" data-hz-kpic="${i}" src="${esc(s)}" alt="">`).join('')}${wait ? `<span class="hz-kpw">⏳ ${n - L.length} aur…</span>` : ''}</div>${n > 1 ? `<div class="gn-mut">📷 ${n} tasveerein · tap = bari</div>` : ''}`;
}
async function kPicsLoad(id) {
  const x = klog.find(y => y.id === id); if (!x || !(Number(x.pn) > 1) || kPics[id] !== undefined || !cloud.getHzKaamPics) return;
  kPics[id] = null;   // aa rahi hain (dohra mangwana nahi)
  let a = []; try { a = await cloud.getHzKaamPics(id); } catch (e) { notice('Baqi tasveerein nahi aayin: ' + (e?.message || e)); }
  a.g = x.got; kPics[id] = a;
  if (view === 'kaam' && kOpen === id) paintBody();
}
function kFormHTML() {
  const f = kForm, R = (day?.rows || []).filter(r => !kForm.q || String(r.n).toLowerCase().includes(kForm.q.toLowerCase()) || String(r.c) === kForm.q);
  return `${f.id ? '<div class="gn-mut">✏️ Kaam badal rahe hain — Save par yehi kaam badlega (naya nahi banega). Aaj link ja chuka ho to naya waqt kal se.</div>' : ''}<div class="gn-row"><span class="gn-lb">📋 Kaam</span><input class="gn-in hz-w" data-hz-kf="t" value="${esc(f.t)}" placeholder="jaise: Rack 3 saaf karo"></div>
    <div class="gn-row"><span class="gn-lb">🤖 Tasveer mein kya ho</span><input class="gn-in hz-w" data-hz-kf="ai" value="${esc(f.ai)}" placeholder="(khali chhor sakte) jaise: rack saaf, maal tarteeb se"></div>
    <div class="gn-row"><span class="gn-lb">⏰ Waqt</span><input type="time" class="gn-in" data-hz-kf="at" value="${esc(f.at)}"><b class="hz-kat" id="hzKat">${minOf(f.at) == null ? '' : esc(t12(f.at))}</b>
      <button type="button" class="gn-tg${f.r === 'roz' ? ' is-in' : ''}" data-hz-kr="roz">🔁 Roz</button><button type="button" class="gn-tg${f.r !== 'roz' ? ' is-in' : ''}" data-hz-kr="ek">1️⃣ Sirf aaj</button></div>
    <div class="gn-row"><span class="gn-lb">👥 Kis ko (${f.cs.size})</span><input type="search" class="gn-in" data-hz-kf="q" value="${esc(f.q || '')}" placeholder="🔍 naam"></div>
    <div class="hz-pick">${R.map(r => `<label class="hz-pk${f.cs.has(Number(r.c)) ? ' is-in' : ''}"><input type="checkbox" data-hz-kc="${r.c}" ${f.cs.has(Number(r.c)) ? 'checked' : ''}> ${esc(r.c)} ${esc(r.n)}</label>`).join('') || '<span class="gn-mut">Aaj ki list abhi nahi aayi.</span>'}</div>
    <div class="gn-row"><button type="button" class="gn-save is-in" data-hz-ksave="1">💾 ${f.cs.size} larke · Save</button><button type="button" class="gn-chip" data-hz-kx="1">✕ Chhoro</button></div>`;
}
async function kSave() {
  const f = kForm, t = String(f.t || '').trim();
  if (!t) { notice('Kaam likhein'); return; } if (minOf(f.at) == null) { notice('Waqt chunein'); return; } if (!f.cs.size) { notice('Kam az kam ek larka chunein'); return; }
  // v2.443.0: ✏️ wohi kaam badlo (id wahi) · wohi naam + wohi waqt pehle se ho = rok (dohra kaam = dohre paigham)
  const dup = kaams.find(k => k.id !== f.id && String(k.t || '').trim().toLowerCase() === t.toLowerCase() && minOf(k.at) === minOf(f.at));
  if (dup) { notice(`Yeh kaam pehle se hai (${t12(dup.at)}) — usi ko ✏️ se badlein`); return; }
  const id = f.id || 'k' + Date.now().toString(36), td = dayOf(Date.now());
  try { await cloud.saveHzKaam(id, { t: t.slice(0, 120), ai: String(f.ai || '').trim().slice(0, 200), at: f.at, r: f.r === 'roz' ? 'roz' : 'ek', d: f.r === 'roz' ? (f.d || td) : td, cs: [...f.cs].slice(0, 40), on: f.on !== false, by: String(whoF() || '').slice(0, 30), mk: f.mk || Date.now() }); kForm = null; notice(f.id ? '✅ Kaam badal gaya' : '✅ Kaam lag gaya'); }
  catch (e) { notice('Save nahi hua: ' + (/permission/i.test(String(e.message || e)) ? 'ijazat nahi' : (e?.message || e))); }
  paintBody();
}

// ---------- paint + events ----------
function bodyHTML() {
  if (view === 'kiosk') return kioskHTML();
  const top = help ? helpHTML() : '';
  if (view === 'cards') return top + cardsHTML();
  if (view === 'set') return top + setHTML();
  if (view === 'bahar') return top + baharHTML();
  if (view === 'warn') return top + warnHTML();
  if (view === 'kaam') return top + kaamHTML();
  if (view === 'khate') return top + khateHTML();
  if (view === 'rep') return top + repHTML();
  return top + patHTML() + listHTML();
}
function paint() {
  const d = $('hzDlg'); if (!d) return; d.innerHTML = head() + `<div class="gn-body${view === 'kiosk' ? ' hz-kb' : ''}" id="hzBody">${bodyHTML()}</div>`;
  if (view === 'kiosk' && K.stream) { const v = $('hzVid'); if (v) { v.srcObject = K.stream; v.play().catch(() => {}); } }   // ⋮ / chip se poori khirki dobara bani — camera wahi
}
function paintBody() {
  if (view === 'kiosk') { paintKioskPat(); return; }
  const b = $('hzBody'); if (!b) return;
  const a = document.activeElement, k = a && b.contains(a) ? (a.dataset.hzQ ? '[data-hz-q]' : a.dataset.hzKhq ? '[data-hz-khq]' : a.dataset.hzKf ? `[data-hz-kf="${a.dataset.hzKf}"]` : '') : '', pos = k && a.selectionStart;
  b.innerHTML = bodyHTML();
  if (k) { const n = b.querySelector(k); if (n) { n.focus(); try { n.setSelectionRange(pos, pos); } catch {} } }
}
function go(v) {
  if (v === view) { menu = false; paint(); return; }
  if (view === 'kiosk') kioskStop();
  view = v; menu = false; kForm = null; kOpen = ''; duEdit = 0; khPick = 0; khQ = ''; khOld = null; khOldMsg = ''; repOpen = 0; cmdSt = null;
  if (v === 'set') du = null;
  paint();
  if (v === 'set' || v === 'rep' || v === 'khate') { if (!mon.unsub || (v !== 'rep' && mon.ym !== ymNow())) monWatch(ymNow()); }
  if (v === 'kiosk') kioskStart(); else if (v === 'cards') cardsLoad(); else if (v === 'set' || v === 'khate') setLoad(); else if (v === 'bahar') baharLoad(); else if (v === 'warn') warnLoad(); else if ((v === 'list' || v === 'kaam') && own) setLoad();
}
function onClick(e) {
  const t = e.target, g = s => t.closest(s);
  if (g('[data-hz-back]')) { window.ntHzClose(); return; }
  if (g('[data-hz-menu]')) { menu = !menu; paint(); return; }
  if (menu && !g('.gn-menu')) { menu = false; paint(); return; }
  let b;
  if ((b = g('[data-hz-v]'))) { go(b.dataset.hzV); return; }
  if (g('[data-hz-help]')) { help = !help; menu = false; if (view === 'list') paint(); else paintBody(); return; }
  if ((b = g('[data-hz-km]'))) { kmSet(b.dataset.hzKm); return; }
  if ((b = g('[data-hz-w]'))) { const [id, w] = b.dataset.hzW.split('|'); pick(id, w); return; }
  if (g('[data-hz-flip]')) { kioskStop(); K.camI = K.cams.length > 1 ? (K.camI + 1) % K.cams.length : -1; K.facing = K.facing === 'user' ? 'environment' : 'user'; paint(); kioskStart(); return; }
  if (g('[data-hz-hgo]')) { hinGo(); return; }
  if (g('[data-hz-hx]')) { HIN.sel.clear(); HIN.msg = null; paintBody(); return; }
  if (g('[data-hz-pdf]')) { cardsPdf(); return; }
  if (g('[data-hz-print]')) { cardsPrint(cardList().filter(x => cardSel.has(x.p)), false); return; }
  if (g('[data-hz-wa]')) { cardsWa(cardList().filter(x => cardSel.has(x.p)), false); return; }   // v2.464.0
  if ((b = g('[data-hz-w1]'))) { const x = cardList().find(y => y.p === b.dataset.hzW1); if (x) cardsWa([x], true); return; }
  if ((b = g('[data-hz-p1]'))) { const x = cardList().find(y => y.p === b.dataset.hzP1); if (x) cardsPrint([x], true); return; }
  if (g('[data-hz-all]')) { const L = cardList(); if (cardSel.size === L.length) cardSel.clear(); else L.forEach(x => cardSel.add(x.p)); paintBody(); return; }
  if ((b = g('[data-hz-renew]'))) { renew(b.dataset.hzRenew); return; }
  if ((b = g('[data-hz-ed]'))) { cardEd = b.dataset.hzEd; paintBody(); setTimeout(() => $('hzEdN')?.focus(), 30); return; }
  if ((b = g('[data-hz-edsave]'))) { cardEdSave(b.dataset.hzEdsave); return; }
  if (g('[data-hz-edx]')) { cardEd = ''; paintBody(); return; }
  if ((b = g('[data-hz-cdel]'))) { cardDel(b.dataset.hzCdel); return; }
  if (g('[data-hz-apo]')) { apOpen = !apOpen; paintBody(); return; }
  if (g('[data-hz-tso]')) { tsOpen = !tsOpen; paintBody(); return; }
  if ((b = g('[data-hz-ap]'))) { apTap(b.dataset.hzAp, b); return; }
  if ((b = g('[data-hz-ts]'))) { tsTap(b.dataset.hzTs, b); return; }
  if ((b = g('[data-hz-send]'))) { sendGo(b.dataset.hzSend); return; }
  if ((b = g('[data-hz-bh]'))) { bhAct(b.dataset.hzBh); return; }
  if ((b = g('[data-hz-set]'))) { const [k, v] = b.dataset.hzSet.split('|'); set[k] = Number(v); paintBody(); return; }
  if ((b = g('[data-hz-tg]'))) { const k = b.dataset.hzTg; set[k] = set[k] === false; paintBody(); return; }
  if (g('[data-hz-save]')) { setSave(); return; }
  if (g('[data-hz-dsave]')) { dutySave(); return; }
  if ((b = g('[data-hz-duo]'))) { const c = Number(b.dataset.hzDuo); if (duEdit === c) duEdit = 0; else { duEdit = c; const x = larkeList().find(y => y.c === c), o = x?.own || mon.M?.cfg || {}; duOwn = { s: hhmm(o.s), e: hhmm(o.e), fs: hhmm(o.fs), fe: hhmm(o.fe) }; } paintBody(); return; }
  if ((b = g('[data-hz-dosave]'))) { ownSave(Number(b.dataset.hzDosave)); return; }
  if ((b = g('[data-hz-doreset]'))) { ownSave(Number(b.dataset.hzDoreset), true); return; }
  if ((b = g('[data-hz-kho]'))) { if (khOpenF) khOpenF(b.dataset.hzKho); return; }
  if ((b = g('[data-hz-khu]'))) { khUnlink(Number(b.dataset.hzKhu)); return; }
  if ((b = g('[data-hz-khs]'))) { const [c, id] = b.dataset.hzKhs.split('|'); khLink(Number(c), id); return; }
  if ((b = g('[data-hz-khp]'))) { khPick = Number(b.dataset.hzKhp); khQ = ''; paintBody(); return; }
  if ((b = g('[data-hz-khl]'))) { const id = b.dataset.hzKhl, k = (partiesF() || []).find(p => p.id === id), L = larkeList(), nmOf = c => (L.find(x => x.c === Number(c)) || {}).n || ''; if (k && k.hzc && k.hzc !== khPick && !confirm(`"${k.name}" khata pehle ${k.hzc} · ${nmOf(k.hzc)} se juda hai.\n\nUs se hata kar ${khPick} · ${nmOf(khPick)} se jorein?\n\n(entries aur baqaya wahi rahenge)`)) return; khLink(khPick, id); return; }
  if (g('[data-hz-khx]')) { khPick = 0; paintBody(); return; }
  if (g('[data-hz-koopen]')) { khOld = new Set(khStale().filter(z => z.k === 'gone').map(z => z.p.id)); khOldMsg = ''; paintBody(); return; }
  if (g('[data-hz-kox]')) { khOld = null; khOldMsg = ''; paintBody(); return; }
  if ((b = g('[data-hz-kot]'))) { if (khOld) { const id = b.dataset.hzKot; khOld.has(id) ? khOld.delete(id) : khOld.add(id); paintBody(); } return; }
  if (g('[data-hz-kogo]')) { khOldGo(); return; }
  if ((b = g('[data-hz-khn]'))) { khNew(Number(b.dataset.hzKhn)); return; }
  if (g('[data-hz-khall]')) { khAll(); return; }
  if ((b = g('[data-hz-ym]'))) { const n = ymAdd(mon.ym, Number(b.dataset.hzYm)); if (n <= ymNow()) { monWatch(n); paintBody(); } return; }
  if (g('[data-hz-mref]')) { cmdGo('mon', { ym: mon.ym }).catch(er => notice('Nahi gaya: ' + (er?.message || er))); return; }
  if (g('[data-hz-rpdf]')) { repPdf(); return; }
  if ((b = g('[data-hz-ro]'))) { const c = Number(b.dataset.hzRo); repOpen = repOpen === c ? 0 : c; paintBody(); return; }
  if ((b = g('[data-hz-wclr]'))) { warnClear(b.dataset.hzWclr); return; }
  if ((b = g('[data-hz-ked]'))) { const k = kaams.find(x => x.id === b.dataset.hzKed); if (k) { kForm = { id: k.id, t: String(k.t || ''), ai: String(k.ai || ''), at: String(k.at || ''), r: k.r === 'roz' ? 'roz' : 'ek', cs: new Set((k.cs || []).map(Number)), q: '', d: k.d || '', mk: k.mk || 0, on: k.on }; paintBody(); } return; }
  if (g('[data-hz-knew]')) { kForm = { t: '', ai: '', at: '', r: 'roz', cs: new Set(), q: '' }; paintBody(); return; }
  if ((b = g('[data-hz-kr]'))) { kForm.r = b.dataset.hzKr; paintBody(); return; }
  if (g('[data-hz-ksave]')) { kSave(); return; }
  if (g('[data-hz-kx]')) { kForm = null; paintBody(); return; }
  if ((b = g('[data-hz-kon]'))) { const k = kaams.find(x => x.id === b.dataset.hzKon); if (k) { const { id, ...rest } = k; cloud.saveHzKaam(id, { ...rest, on: k.on === false }).catch(er => notice('Nahi hua: ' + (er?.message || er))); } return; }
  if ((b = g('[data-hz-kdel]'))) { const k = kaams.find(x => x.id === b.dataset.hzKdel); if (k && confirm(`"${k.t}" hata dein?`)) cloud.delHzKaam(k.id).catch(er => notice('Nahi hua: ' + (er?.message || er))); return; }
  if ((b = g('[data-hz-klog]'))) { const id = b.dataset.hzKlog; if (!id) return; kOpen = kOpen === id ? '' : id; paintBody(); if (kOpen) kPicsLoad(id); return; }
  if ((b = g('[data-hz-kpic]'))) { b.classList.toggle('big'); return; }
  if (view === 'kiosk' && isPc() && !g('input,select,textarea')) setTimeout(() => $('hzUsb')?.focus(), 60);   // PC: USB scanner ka khana hamesha tayyar
}
function onInput(e) {
  const t = e.target;
  if (t.dataset.hzApq) { const v = t.value.trim().toLowerCase(); document.querySelectorAll('#hzApL [data-hz-ap]').forEach(x => { x.style.display = !v || x.dataset.q.includes(v) ? '' : 'none'; }); return; }
  if (t.dataset.hzQ) { q = t.value; paintBody(); return; }
  if (t.dataset.hzKhq) { khQ = t.value; paintBody(); return; }
  if (t.dataset.hzDu) { du = { ...(du || {}), [t.dataset.hzDu]: t.value }; return; }
  if (t.dataset.hzSbt && set) { set.sbt = t.value; return; }
  if (t.dataset.hzCo && set) { set.co = t.value; return; }
  if (t.dataset.hzDof) { duOwn = { ...(duOwn || {}), [t.dataset.hzDof]: t.value }; return; }
  if (t.dataset.hzKf && kForm) { kForm[t.dataset.hzKf] = t.value; if (t.dataset.hzKf === 'q') paintBody(); }
}
function onChange(e) {
  const t = e.target;
  if (t.dataset.hzHin) { const c = Number(t.dataset.hzHin); if (t.checked) HIN.sel.add(c); else HIN.sel.delete(c); if (HIN.msg && HIN.msg.st !== 'new') HIN.msg = null; paintBody(); return; }
  if (t.dataset.hzCk) { if (t.checked) cardSel.add(t.dataset.hzCk); else cardSel.delete(t.dataset.hzCk); paintBody(); return; }
  if (t.dataset.hzKc && kForm) { const c = Number(t.dataset.hzKc); if (t.checked) kForm.cs.add(c); else kForm.cs.delete(c); paintBody(); return; }
  if (t.dataset.hzKf && kForm) { kForm[t.dataset.hzKf] = t.value; if (t.dataset.hzKf === 'at') { const n = $('hzKat'); if (n) n.textContent = minOf(t.value) == null ? '' : t12(t.value); } }
  if (t.dataset.hzDu) du = { ...(du || {}), [t.dataset.hzDu]: t.value };
  if (t.dataset.hzDof) duOwn = { ...(duOwn || {}), [t.dataset.hzDof]: t.value };
  if (t.dataset.hzTo) toSave(Number(t.dataset.hzTo), Number(t.value) || 0);
}
function onKey(e) {
  const t = e.target;
  if (t.dataset && t.dataset.hzUsb && e.key === 'Enter') { e.preventDefault(); const v = t.value; t.value = ''; onCode(v); }
}
export const _t = { stOf, minOf, t12, khRows, repData, larkeList, dutyTxt, staleOf };
