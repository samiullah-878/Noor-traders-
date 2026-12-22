// awaz.js — v2.183.0: 🎙 MERI BAATEIN (sirf malik). Malik: "har baat record ho, AI sun kar notes likhe · Drive mein · Sheets mein recording bhi ·
//   recording ka naam jagah ke naam ke saath (Bega home) · recording phone ke folder mein pari rahe · Blue Khata mein kaam tagra kare".
// Raasta: MacroDroid (bahar, charging / gaana / call / dukan Wi-Fi nahi) → phone folder "NT Awaz" → FolderSync → Drive → malik ka
//   Google Apps Script (awaz-gas.js: jagah ka naam, file ka naya naam, Gemini notes, Sheet "Meri Baatein") → yahan awazNotes (khufia chaabi).
// App mein AI NAHI — sirf dikhana, ☐ kaam tick, dhoondo, PDF. Apni <dialog> (web-dukan jaisi), chips ⋮ ke andar (keyboard qaida).
// v2.409.0 🎧 (malik 30 Nov: 'jahan awaz na ho wo kaat di jaye · ek awaz ka cut piece aur neeche us ka khulasa'): card par ▶ = recording
//   app ke andar, KHAMOSHI KATI (awaz-cut.js — Apps Script v1.1 doGet se file, phone mein naap kar nayi WAV). Is mein bhi AI nahi.
// v2.410.0 🔄 (malik 30 Nov: 'script ka auto treeqa'): khirki khulte hi script ka version poochho (ping) — app ke GAS_VER se purana ho to
//   ?up=1 = script khud GitHub se naya code + naya Deploy (Apps Script v1.2 nayaVer). Ghalti ho to khamosh nahi — notice + Setup ⑥.
// v2.415.0 ✂️ (malik 30 Nov: 'cutting wala piece auto ho skta hai' -> OK): khirki khulte hi (aur nayi baat aate hi) sab se nayi 6 recordings
//   PEECHE ek ek kar ke pehle se kat jati hain (WAHI awaz-cut.js) — ▶ dabate hi foran. Card par '✂️ pehle se kaat rahe hain…', ghalti = '⚠️' (khamosh nahi).
//   Khamosh (AI ne kaha) / likhe notes nahi; Data Saver ON = nahi; khirki band = ruk. AI NAHI.
// v2.419.0 🔒📝📅 (malik 1 Dec: 'Ghar ki recording ke chips par code — code main khud rakhunga Settings mein · har dafa screen kholein to code ·
//   Ghar wali left side ke ⋮ ke andar, wahan bhi code se · chhota button reminder ka jo MacroDroid wale reminder se jur jaye · poore din ka khulasa'):
//   Ghar (jagah 'Ghar') ki baatein main list / search / ginti / PDF / din ke khulase se BAHAR; header ke BAAYEIN ⋮ (🔒 + ginti) → code → 🏠 Ghar ki
//   baatein (us ka apna khulasa). Code = blueAccess/awazKey gc (PBKDF2, namak gs) — sirf hash. Khirki band / wapas = phir tala. 📝 = phone ke
//   Reminder (MacroDroid webhook nt_rem → rmT) · har ☐ kaam ke saath 🔔. 📅 Khulasa chip = Apps Script v1.7 ?day= (Gemini). Pill mein ⏳ baqi.
// v2.428.0 📝 MERA REMINDER (malik 1 Dec raat: 'MacroDroid mein reminder ke saath check box khatam · Meri baaton mein chip "Mera reminder" — us par se
//   reminder hata sakein · phone ki screen se nahi' + OK): header ka '📝 Reminder' chip (ginti ke saath) = phone ke 📝 Reminder ki POORI list (Firestore
//   remPh/cur — phone ka MacroDroid har badlaav par khud bhejta hai, md pkg v108, rules 2.119). ✕ (do tap: ✕ → 'Hatao?') = webhook nt_rem?rmD=<likhai>
//   (kai ek saath = har line alag) → phone hata kar nayi list bhejta hai → row ⏳ → gayab. 25 s jawab na aaye = ⚠️ (dobara tap). ➕ Jodo = wahi rmA (⏳ jab
//   tak list mein na aaye). 🔄 = phone ko chaabi + 'abhi bhejo' (rmP). Likhte waqt list hi badalti hai, khana nahi (focus na toote). AI NAHI.
import { smartFind } from './dukan/dhoond.js?v=2.561.0';

const esc = x => String(x ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const $ = id => document.getElementById(id);
const LS = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch {} return null; };
// v2.539.0 (malik 20 Dec: 'AI Google Drive mein hi · Sheet mein tarteeb se recordings ke saath · app mein kuch na jaye'): recording / din ka khulasa / Ghar
//   app mein NAHI (rules 2.138 bhi sirf fn 'likha' lete hain). Yahan sirf ✍️ Likho ke jawab + 📝 Reminder. Wapas = REC_ON true + rule — sirf malik ke kehne par.
const REC_ON = false;
const SHEET_URL = 'https://drive.google.com/drive/search?q=' + encodeURIComponent('Meri Baatein');
const okN = n => REC_ON || n.fn === 'likha';
const VIEWS = { aaj: ['Aaj', 1], kal: ['Kal', 2], d7: ['7 din', 7], d30: ['30 din', 30] };
let PRE = { on: false, cur: '', err: {}, t: 0 };   // v2.415.0 ✂️ peeche ki kataai
let cfg = null, P = { id: '' }, au = null, wuMsg = '', upMsg = '';   // v2.409.0 🎧 player · v2.410.0 🔄 upMsg
let gh = false, lk = false, lkMsg = '', lkBad = 0, lkUntil = 0, rem = false, pend = null, dkSt = {}, setMsg = '';   // v2.419.0 🔒 Ghar · 📝 · 📅 · ⏳
let remDoc, remUn = null, remDel = {}, remAdd = {}, remSyncAt = 0, remAsk = '', remAskT = 0, remAuto = false;   // v2.428.0 📝 Mera reminder (remDoc undefined = aa rahi, null = phone se abhi nahi aayi)
let A = null, un = null, notes = null, err = '', view = LS('sam-aw-view') || 'aaj', q = '', onlyKaam = LS('sam-aw-kaam') === '1', showKh = false, mode = 'list', open = '', menu = false, key = null, busyKey = false;
if (!VIEWS[view]) view = 'aaj';

const pk = d => { const z = new Date(d + 5 * 3600e3); return z.toISOString().slice(0, 10); };   // Pakistan din
const today = () => pk(Date.now());
const dayLab = d => d === today() ? 'Aaj' : d === pk(Date.now() - 864e5) ? 'Kal' : new Date(d + 'T12:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
const since = () => { const n = VIEWS[view][1]; const d = new Date(today() + 'T00:00:00+05:00').getTime(); return d - (n - 1) * 864e5 - 1; };
const kaamOf = n => (Array.isArray(n.ks) ? n.ks : []).map((t, i) => ({ t: String(t), i, ok: !!(n.dn && n.dn[i]) }));
const textOf = n => [n.tt, n.sum, n.wd, n.who, n.pl, ...(n.ks || [])].join(' ');
const isGh = n => /^ghar$/i.test(String(n?.pl || '').trim());   // v2.419.0: 'Ghar' folder / jagah = tale wali
const mine = n => isGh(n) === gh;                                   // main list = Ghar ke ilawa · 🏠 khula = sirf Ghar

export function awOpen(ctx) {
  A = ctx; mode = 'list'; open = ''; menu = false; q = ''; gh = false; lk = false; rem = false; lkMsg = ''; remAuto = false;   // v2.419.0: har dafa kholne par tala
  let d = $('awDlg');
  if (!d) {
    d = document.createElement('dialog'); d.id = 'awDlg'; d.className = 'aw';
    d.innerHTML = `<div class="aw-in"><header class="aw-h"><button type="button" class="aw-x" data-aw="back" aria-label="Wapas">‹</button><button type="button" class="aw-x aw-lkb" data-aw="lk" aria-label="Ghar ki baatein (code)">⋮<i id="awGn"></i></button><b id="awT">🎙 Meri baatein</b><button type="button" class="aw-x aw-rmb" data-aw="rem" aria-label="Mera reminder">📝 Reminder<i id="awRn"></i></button><button type="button" class="aw-x" data-aw="menu" aria-label="Aur">⋮</button></header><div class="aw-menu aw-lk" id="awLk" hidden></div><div class="aw-menu aw-rm" id="awRm" hidden></div><div class="aw-menu" id="awMenu" hidden></div><div class="aw-b" id="awB"></div></div>`;
    document.body.appendChild(d);
    d.addEventListener('click', onClick);
    d.addEventListener('input', e => { if (e.target.id === 'awQ') { q = e.target.value; listPaint(); } });
    d.addEventListener('keydown', e => { if (e.key !== 'Enter') return; if (e.target.id === 'awLkQ') { e.preventDefault(); lkTry(); } else if (e.target.id === 'awRmQ') { e.preventDefault(); remGo(); } });
    d.addEventListener('cancel', e => { e.preventDefault(); back(); });
    au = document.createElement('audio'); au.preload = 'auto'; au.hidden = true; d.appendChild(au);
    au.addEventListener('timeupdate', () => plPaint(P.id));
    au.addEventListener('play', () => { if (P.id) { P.st = 'play'; plPaint(P.id); } });
    au.addEventListener('pause', () => { if (P.id && P.st === 'play') { P.st = 'pause'; plPaint(P.id); } });
    au.addEventListener('ended', () => { if (P.id) { P.st = 'pause'; try { au.currentTime = 0; } catch {} plPaint(P.id); } });
  }
  try { d.showModal(); } catch { d.setAttribute('open', ''); }
  window.ntAwClose = () => { back(); return true; };
  watch(); remWatch(); paint(); ntkSend(false); if (REC_ON) gasAuto();
}
function close() { preStop(); plStop(); try { un?.(); } catch {} un = null; try { remUn?.(); } catch {} remUn = null; const d = $('awDlg'); try { d?.close(); } catch {} window.ntAwClose = null; }
function back() {
  if (menu || lk || rem) { menu = false; lk = false; rem = false; paint(); return; }
  if (mode !== 'list') { mode = 'list'; paint(); return; }
  if (gh) { lockGh(); return; }   // v2.419.0: 🏠 se wapas = phir tala
  close();
}
function lockGh() { gh = false; lk = false; open = ''; q = ''; if (P.id && isGh((notes || []).find(x => x.id === P.id))) plStop(); paint(); }
function watch() {
  try { un?.(); } catch {} notes = null; err = '';
  un = A.cloud.listenAwaz(since(), (L, e) => { if (e) { err = String(e?.code || e?.message || e); notes = []; } else notes = (L || []).filter(n => !n.hid && okN(n)); paint(); preKick(); });
}

// ---------- 🖼 screen ----------
function paint() {
  const m = $('awMenu'), b = $('awB'); if (!b) return;
  $('awT').textContent = mode === 'setup' ? '⚙️ Setup — Meri baatein' : gh ? '🏠 Ghar ki baatein' : '🎙 Meri baatein';
  m.hidden = !menu; if (menu) m.innerHTML = menuHTML();
  const L = $('awLk'), R = $('awRm');
  if (L) { L.hidden = !lk; if (lk) { L.innerHTML = lkHTML(); setTimeout(() => $('awLkQ')?.focus(), 30); } }
  if (R) { R.hidden = !rem; if (rem) { if (!R.querySelector('#awRmQ')) R.innerHTML = remHTML(); remPaint(); if (remDoc === null && !remAuto) { remAuto = true; remSync(true); } } else R.innerHTML = ''; }   // v2.428.0: keyboard khud nahi (pehle list) · likhai bachi rahe
  $('awDlg')?.classList.toggle('aw-ghm', gh);
  const lkb = $('awDlg')?.querySelector('.aw-lkb'); if (lkb) lkb.style.display = REC_ON ? '' : 'none';   // v2.539.0: 🏠 Ghar ka ⋮ (recordings) nahi
  if (mode === 'setup') { b.innerHTML = setupHTML(); if (key === null) loadKey(); return; }
  if (!cfg) loadCfg().then(() => { if (lk) paint(); });
  b.innerHTML = `<div class="aw-top"><input id="awQ" type="search" placeholder="${gh ? '🔍 Ghar ki baaton mein dhoondo…' : REC_ON ? '🔍 Naam, jagah, cheeni, paise…' : '🔍 Likhe jawab mein dhoondo…'}" value="${esc(q)}" autocomplete="off" enterkeyhint="search"><span class="aw-pill" id="awPill"></span></div><div id="awL"></div>`;
  listPaint();
}
function rows() {
  let L = (notes || []).filter(n => n.src !== 'day' && mine(n) && (showKh || !n.kh));   // v2.419.0: Ghar sirf 🏠 mein
  if (onlyKaam) L = L.filter(n => kaamOf(n).some(k => !k.ok));
  if (q.trim()) { const hit = new Set(smartFind(L, q, textOf, n => 'aw:' + n.id, 500).hits); L = L.filter(n => hit.has(n)); }
  return L.sort((a, b) => (Number(b.at) || 0) - (Number(a.at) || 0));
}
function listPaint() {
  const box = $('awL'), pill = $('awPill'); if (!box) return;
  if (notes === null) { box.innerHTML = '<p class="aw-empty">⏳ Notes aa rahe hain…</p>'; return; }
  const L = rows(), days = notes.filter(n => n.src === 'day' && mine(n)).sort((a, b) => b.at - a.at), open_ = L.reduce((s, n) => s + kaamOf(n).filter(k => !k.ok).length, 0);
  const gn = $('awGn'); if (gn) { const c = notes.filter(n => n.src !== 'day' && isGh(n) && !n.kh).length; gn.textContent = c ? String(c) : ''; }
  const pd = pend && pend.n > 0 && Date.now() - (pend.at || 0) < 3 * 3600e3 ? ` · ⏳ ${pend.n} recording baqi` : '';   // v2.419.0: script ki ginti (ping)
  if (pill) pill.textContent = `${VIEWS[view][0]} · ${L.length} baatein${open_ ? ' · ☐ ' + open_ : ''}${pd} · ⋮`;
  if (err) { box.innerHTML = `<p class="aw-empty">✕ Notes nahi aaye (${esc(err)}) — rules 2.90 PC laga raha ho to 5 min baad dobara kholein.</p>`; return; }
  if (!notes.length && !REC_ON) { box.innerHTML = `<div class="aw-empty"><b>📝 ${VIEWS[view][0]} koi likha jawab nahi</b><p>🎙 Recordings ki baatein ab app mein nahi aatin — sirf aap ki Google Sheet <b>Meri Baatein</b> mein (tarteeb se, ▶ Suno + 📍 Map ke saath).</p><a class="aw-c" href="${SHEET_URL}" target="_blank" rel="noopener">📊 Google Sheet kholo</a></div>`; return; }
  if (!notes.length) { box.innerHTML = `<div class="aw-empty"><b>Abhi koi baat nahi</b><p>${VIEWS[view][0]} ki koi recording nahi aayi. Pehli dafa? ⋮ → ⚙️ Setup.</p><button type="button" class="aw-c" data-aw="setup">⚙️ Setup kholo</button></div>`; return; }
  const seen = new Set(), out = [];
  for (const n of L) {
    if (!seen.has(n.day)) {
      seen.add(n.day);
      const ds = days.find(x => x.day === n.day);
      out.push(`<h4 class="aw-day">${esc(dayLab(n.day))}${q || !REC_ON ? '' : dkChip(n.day, ds)}</h4>` + (ds && !q ? dayHTML(ds) : ''));
    }
    out.push(cardHTML(n));
  }
  box.innerHTML = out.join('') || `<p class="aw-empty">${q ? 'Is lafz se koi baat nahi mili' : onlyKaam ? '✓ Koi kaam baqi nahi' : gh ? '🏠 Is waqt Ghar ki koi baat nahi (⋮ → 📅 Din badlein)' : 'Sirf khamosh tukde — ⋮ → 🔇 dikhao'}</p>`;
}
function dayHTML(d) {
  return `<div class="aw-sum"><b>${isGh(d) ? '🏠 Ghar ka khulasa' : '🌙 Din ka khulasa'}</b><p>${esc(d.sum).replace(/\n/g, '<br>')}</p>${kaamHTML(d)}</div>`;
}
function kaamHTML(n) {
  const K = kaamOf(n); if (!K.length) return '';
  const S = remSent();
  return `<div class="aw-ks">${K.map(k => `<span class="aw-kw"><button type="button" class="aw-k${k.ok ? ' is-in' : ''}" data-aw-k="${esc(n.id)}|${k.i}">${k.ok ? '✓' : '☐'} ${esc(k.t)}</button>${k.ok ? '' : `<button type="button" class="aw-kr${S[n.id + '|' + k.i] ? ' is-in' : ''}" data-aw-r="${esc(n.id)}|${k.i}" aria-label="Phone par reminder">${S[n.id + '|' + k.i] ? '🔔✓' : '🔔'}</button>`}</span>`).join('')}</div>`;
}
function cardHTML(n) {
  const isOpen = open === n.id, call = n.src === 'call', nt = n.fn === 'likha';   // v2.280.0: 📝 phone ke popup par likha jawab
  const top = `${nt ? '📝' : call ? '📞' : '🎙'} ${esc(n.tm || '')}${nt ? ' · likha' : ''}${n.pl ? ' · 📍 ' + esc(n.pl) : ''}${n.who && !call ? '' : n.who ? ' · ' + esc(n.who) : ''}`;
  const btns = `${n.au ? `<a class="aw-c" href="${esc(n.au)}" target="_blank" rel="noopener">🔗 Drive</a>` : ''}${n.mp ? `<a class="aw-c" href="${esc(n.mp)}" target="_blank" rel="noopener">📍 Map</a>` : ''}<button type="button" class="aw-c" data-aw-hide="${esc(n.id)}">🙈 Chhupao</button>`;
  if (n.kh) return `<div class="aw-card kh" data-aw-o="${esc(n.id)}"><div class="aw-l1">🔇 ${top} · khamosh</div>${isOpen ? plHTML(n) + `<div class="aw-bt">${btns}</div>` : ''}</div>`;
  return `<div class="aw-card${isOpen ? ' is-in' : ''}${nt ? ' nt' : ''}" data-aw-o="${esc(n.id)}"><div class="aw-l1">${top}</div><b class="aw-tt">${nt ? '❓ ' : ''}${esc(n.tt || '(bina unwan)')}</b>`
    + plHTML(n) + `<p class="aw-s">${esc(n.sum || '').replace(/\n/g, '<br>')}</p>`
    + (isOpen && n.wd ? `<p class="aw-wd">${esc(n.wd).replace(/\n/g, '<br>')}</p>` : '')
    + (!call && n.who && isOpen ? `<p class="aw-wd">👥 ${esc(n.who)}</p>` : '')
    + kaamHTML(n) + (isOpen ? `<div class="aw-bt">${btns}</div>` : '') + '</div>';
}
function menuHTML() {
  const B = (on, at, lab) => `<button type="button" class="aw-c${on ? ' is-in' : ''}" ${at}>${lab}</button>`;
  return `<div class="aw-mg"><small>📅 Din</small><div class="aw-row">${Object.entries(VIEWS).map(([k, v]) => B(view === k, `data-aw-v="${k}"`, v[0])).join('')}</div></div>`
    + `<div class="aw-mg"><small>👁 Dikhao</small><div class="aw-row">${B(onlyKaam, 'data-aw="kaam"', '☐ Sirf baqi kaam')}${REC_ON ? B(showKh, 'data-aw="kh"', '🔇 Khamosh bhi') : ''}</div></div>`
    + `<div class="aw-mg"><small>🧾 Aur</small><div class="aw-row">${REC_ON ? '' : `<a class="aw-c" href="${SHEET_URL}" target="_blank" rel="noopener">📊 Recordings: Google Sheet</a>`}${B(false, 'data-aw="pdf"', '📄 PDF (kholo + bhejo)')}${B(false, 'data-aw="ntk"', '📲 Phone ko chaabi bhejo')}${B(false, 'data-aw="setup"', '⚙️ Setup')}</div></div>`;
}

// ---------- ⚙️ setup (ek dafa) ----------
async function loadKey() { await loadCfg(); key = cfg.k || ''; if (mode === 'setup') paint(); }
async function loadCfg() { try { cfg = A.cloud.getAwazCfg ? await A.cloud.getAwazCfg() : { k: (await A.cloud.getAwazKey?.()) || '', wu: '' }; } catch { cfg = { k: '', wu: '' }; } return cfg; }
const restUrl = () => `https://firestore.googleapis.com/v1/projects/${A.projectId}/databases/(default)/documents/businesses/noor-traders/awazNotes?key=${A.apiKey}`;
function setupHTML() {
  if (key === null) return '<p class="aw-empty">⏳ …</p>';
  const k1 = key ? '<p class="aw-ok">✅ Khufia chaabi tayyar</p>' : `<button type="button" class="aw-c pri" data-aw="mkkey"${busyKey ? ' disabled' : ''}>${busyKey ? '⏳' : '🔑'} Chaabi banao</button>`;
  return `<div class="aw-set">
    <p class="aw-note">Recording phone + Drive par rehti hai, kabhi nahi mit-ti. AI (Gemini) sirf aap ke Google account ke script mein sunta hai — app mein AI nahi.</p>
    <h4>① Chaabi</h4>${k1}
    <h4>② MacroDroid (recording)</h4><ol>
      <li>Chat mein bheji 2 files <b>NT_Awaz_Recording</b> + <b>NT_Awaz_Rok</b> → MacroDroid → Export/Import → Import.</li>
      <li>"NT Awaz - recording" kholein → <b>Record microphone</b> action → folder <b>NT Awaz</b> banayein / chunein.</li>
      <li>Shart <b>Wi-Fi</b> → "DUKAN WIFI KA NAAM" hata kar dukan ka Wi-Fi chunein (dono macro mein).</li>
      <li>Location: MacroDroid ko location ki ijazat "Allow all the time".</li></ol>
    <h4>③ FolderSync (phone → Drive)</h4><ol>
      <li>Play Store se <b>FolderSync</b> → Accounts ➕ → Google Drive (apni Gmail).</li>
      <li>Folderpair 1: phone <b>NT Awaz</b> ⇄ Drive <b>NT Awaz</b> (ya pehle se bana <b>Sam</b> — dono chalte hain) · <b>Two-way</b> · har 15 min · sirf Wi-Fi (naam badle to phone par bhi badle).</li>
      <li>Folderpair 2: phone ka <b>call recording</b> folder → Drive <b>NT Calls</b> · To remote.</li></ol>
    <h4>④ Google Apps Script (notes)</h4><ol>
      <li>Browser: <b>script.google.com</b> (wahi Gmail) → New project.</li>
      <li>Sab mita kar <button type="button" class="aw-c" data-aw="gas"${key ? '' : ' disabled'}>📋 Script copy</button> paste → 💾 Save.</li>
      <li>Upar function <b>setup</b> → ▶ Run → Allow. Drive mein Sheet <b>"Meri Baatein"</b> ban jayegi.</li>
      ${A.aiKey?.() ? '' : '<li>Gemini key: Project Settings → Script properties → <b>GEMINI_KEY</b> (app Settings ki AI key wali).</li>'}</ol>
    <h4>⑥ 🎧 App mein suno + 🔄 script khud update (ek dafa)</h4><ol>
      <li><b>script.google.com/home/usersettings</b> → Google Apps Script API: <b>ON</b>.</li>
      <li>Upar ④ wala <b>📋 Script copy</b> dobara (naya v1.2) → script.google.com par purana sab mita kar paste → 💾 Save.</li>
      <li>⚙️ Project Settings → ☑ <b>Show "appsscript.json"</b> → editor mein appsscript.json → sab mita kar <button type="button" class="aw-c" data-aw="mani">📋 Manifest copy</button> paste → 💾 Save.</li>
      <li>Function <b>setup</b> → ▶ Run → Allow.</li>
      <li><b>Deploy</b> → <b>New deployment</b> → ⚙️ <b>Web app</b> → Execute as: <b>Me</b> · Who has access: <b>Anyone</b> → Deploy.</li>
      <li>Jo <b>Web app URL</b> mile (aakhir mein <b>/exec</b>) us ko yahan paste karein:</li></ol>
    <input id="awWu" class="aw-in1" type="url" inputmode="url" autocomplete="off" placeholder="https://script.google.com/macros/s/…/exec" value="${esc(cfg?.wu || '')}">
    <div class="aw-row"><button type="button" class="aw-c pri" data-aw="wusave">💾 Save</button><button type="button" class="aw-c" data-aw="wutest">🔎 Test</button></div>
    ${wuMsg ? `<p class="aw-note">${esc(wuMsg)}</p>` : ''}
    <div class="aw-row"><button type="button" class="aw-c" data-aw="gasup">🔄 Script ka naya version dekho</button></div>
    ${upMsg ? `<p class="aw-note">${esc(upMsg)}</p>` : ''}
    <p class="aw-note">Link sirf sahi chaabi par awaz deta hai, aur sirf NT Awaz / NT Calls ki file. Is ke baad script roz subah 4 baje aur yeh khirki khulne par khud naya version lagata hai (link wahi rehta hai) — aap ko kuch nahi karna.</p>
    <h4>🔒 Ghar ki baaton ka code</h4>${codeSetHTML()}
    <h4>📝 Likhe hue notes</h4><p class="aw-note">Phone ke subah 10:15 / raat ke sawal wale popup par <b>✍️ Likho</b> = jawab yahan (upar sawal, neeche jawab). Na aaye to ⋮ → <b>📲 Phone ko chaabi bhejo</b>.</p>
    <h4>⑤ Jagahein (naam)</h4><p class="aw-note">Sheet ke tab <b>Jagahein</b> mein: naam (Ghar, Dukan, Bega home) + location (Google Maps par ungli rakhein → upar ke number copy). Baqi jagah ka naam Google Maps khud deta hai.</p>
    <button type="button" class="aw-c" data-aw="list">‹ Wapas baatein</button></div>`;
}
async function copyGas() {
  try {
    const m = await import('./awaz-gas.js?v=2.561.0');
    const t = m.gasCode({ key, url: restUrl(), gem: A.aiKey?.() || '' });
    try { await navigator.clipboard.writeText(t); A.notice?.('📋 Script copy ho gaya — script.google.com par paste karein'); } catch { prompt('Copy karein:', t); }
  } catch (e) { A.notice?.('✕ ' + (e?.message || e)); }
}
async function copyMani() {
  try {
    const m = await import('./awaz-gas.js?v=2.561.0'), t = m.gasManifest?.() || '';
    if (!t) { A.notice?.('✕ Manifest nahi mila'); return; }
    try { await navigator.clipboard.writeText(t); A.notice?.('📋 Manifest copy — appsscript.json mein paste karein'); } catch { prompt('Copy karein:', t); }
  } catch (e) { A.notice?.('✕ ' + (e?.message || e)); }
}
// 🔄 v2.410.0: script ka version app ke GAS_VER se purana = script ko kaho khud update ho (nayaVer). force = Setup ka button.
async function gasAuto(force) {
  const say = m => { upMsg = m; if (mode === 'setup') paint(); };
  try {
    if (!cfg) await loadCfg();
    if (!cfg?.wu || !cfg?.k) { if (force) say('✕ Pehle neeche Web app ka link save karein'); return; }
    if (force) say('⏳ Script se poochh rahe hain…');
    const get = async q => { const r = await fetch(cfg.wu + (cfg.wu.includes('?') ? '&' : '?') + q + '&k=' + encodeURIComponent(cfg.k) + '&t=' + Date.now(), { cache: 'no-store' }); return r.json(); };
    const pg = await get('ping=1');
    if (pg?.ok) { pend = pg.pend || null; listPaint(); }   // v2.419.0: har dafa — '⏳ N recording baqi'
    if (!force) { try { if (Date.now() - Number(localStorage.getItem('sam-aw-up') || 0) < 30 * 60000) return; } catch {} }
    try { localStorage.setItem('sam-aw-up', String(Date.now())); } catch {}
    const g = await import('./awaz-gas.js?v=2.561.0'), want = g.GAS_VER || '0';
    if (!pg?.ok) { say('✕ Script: ' + (pg?.e || 'jawab nahi')); if (!force) A.notice?.('⚠️ Meri baatein ka script jawab nahi de raha — ⋮ ⚙️ Setup ⑥'); return; }
    const last = pg.up ? ` · aakhri jaanch: ${pg.up.m || ''}` : '';
    if (pg.err?.m) { if (force) say('⚠️ Notes nahi ban rahe: ' + pg.err.m); else A.notice?.('⚠️ Meri baatein ke notes nahi ban rahe: ' + pg.err.m.slice(0, 120)); }   // v2.412.0: khamosh nahi
    if (!vNewer(want, pg.v) && !force) return;
    if (!vNewer(want, pg.v)) { say(`✅ Script taza hai (v${pg.v})${last}`); return; }
    if (!pg.up && vNewer('1.2', pg.v)) { say(`⚠️ Script purana (v${pg.v}) — khud update wala hissa v1.2 se hai: upar ki qadam ek dafa haath se`); if (!force) A.notice?.('⚠️ Meri baatein ka script purana — ⋮ ⚙️ Setup ⑥ ek dafa'); return; }
    say(`⏳ Script v${pg.v} → v${want} khud lag raha hai…`);
    const u = await get('up=1');
    if (u?.ok && u.v && !vNewer(want, u.v)) { say(`✅ Script khud update: ${u.m || 'v' + u.v}`); A.notice?.(`🔄 Meri baatein ka script khud update hua (v${u.v})`); return; }
    say('✕ Script update nahi hua: ' + (u?.m || u?.e || 'jawab nahi'));
    if (force || !/khud update band/.test(String(u?.m || ''))) A.notice?.('⚠️ Meri baatein ka script update nahi hua — ⋮ ⚙️ Setup ⑥ dekhein');   // v2.413.0: Google ki pabandi par roz ka shor nahi
  } catch (e) { say('✕ Script se rabta nahi: ' + (e?.message || e)); }
}
function vNewer(a, b) { const x = String(a || '0').split('.').map(Number), y = String(b || '0').split('.').map(Number); for (let i = 0; i < Math.max(x.length, y.length); i++) { const d = (x[i] || 0) - (y[i] || 0); if (d) return d > 0; } return false; }
async function mkKey() {
  if (busyKey) return; busyKey = true; paint();
  const a = new Uint8Array(18); crypto.getRandomValues(a); const k = Array.from(a, b => b.toString(36).padStart(2, '0')).join('').slice(0, 32);
  try { await A.cloud.setAwazKey(k); key = k; A.notice?.('🔑 Chaabi ban gayi'); } catch (e) { A.notice?.('✕ ' + (e?.message || e)); }
  busyKey = false; paint();
}

// ---------- 📲 phone ke "✍️ Likho" popup ko chaabi (v2.280.0) ----------
// Malik: "raat ke sawal par notes likh sakoon — is screen mein chale jayein". Phone ka MacroDroid (md/tools/raat.py) awazNotes mein likhta hai; chaabi + link repo mein nahi —
// yeh screen khulte hi (din mein ek dafa) Falcon wale webhook ke device par `nt_notes` ko ntU (Firestore link) + ntK (chaabi) bhejti hai. no-cors: jawab nahi parh sakte.
async function ntkSend(force, silent) {   // v2.428.0: silent = 🔄 reminder ke saath (paigham nahi)
  const say = m => { if (force && !silent) A.notice?.(m); };
  try {
    let k = await A.cloud.getAwazKey?.();
    if (!k && A.cloud.setAwazKey) { const a = new Uint8Array(18); crypto.getRandomValues(a); k = Array.from(a, b => b.toString(36).padStart(2, '0')).join('').slice(0, 32); await A.cloud.setAwazKey(k); key = k; }
    if (!k) { say('✕ Chaabi nahi bani'); return; }
    const C = (await A.cloud.getFxCfg?.()) || {}, m = String(C.wh || '').trim().match(/^(https:\/\/trigger\.macrodroid\.com\/[A-Za-z0-9_-]{6,})\//);
    if (!m) { say('✕ Phone ka webhook link nahi mila — Gaari → ⚙️ Falcon setup mein MacroDroid ka link lagayein, phir yahan dobara'); return; }
    const sig = today() + '|' + k.slice(0, 5) + '|' + m[1].slice(-5);
    if (!force) { try { if (localStorage.getItem('sam-aw-ntk') === sig) return; } catch {} }
    await fetch(m[1] + '/nt_notes?ntU=' + encodeURIComponent(restUrl()) + '&ntK=' + encodeURIComponent(k) + '&t=' + Date.now(), { method: 'GET', mode: 'no-cors', cache: 'no-store' });
    try { localStorage.setItem('sam-aw-ntk', sig); } catch {}
    say('📲 Chaabi phone ko bhej di — ab popup ka ✍️ Likho yahan aayega');
  } catch (e) { say('✕ Chaabi nahi gayi: ' + (e?.message || e)); }
}

// ---------- 🔒 v2.419.0: Ghar ka tala ----------
async function hashOf(code, salt) {
  const e = new TextEncoder(), k = await crypto.subtle.importKey('raw', e.encode(String(code)), 'PBKDF2', false, ['deriveBits']);
  const b = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: e.encode('nt-ghar|' + salt), iterations: 120000 }, k, 256);
  return Array.from(new Uint8Array(b), x => x.toString(16).padStart(2, '0')).join('');
}
function lkHTML() {
  const n = (notes || []).filter(x => x.src !== 'day' && isGh(x) && !x.kh).length;
  if (cfg === null) return '<p class="aw-note">⏳ …</p>';
  if (!cfg.gc) return `<div class="aw-lkin"><b>🏠 Ghar ki baatein${n ? ' · ' + n : ''}</b><p class="aw-note">Code abhi nahi bana. ⚙️ Setup mein apna code rakhein — phir yahan har dafa code se khulengi.</p><button type="button" class="aw-c pri" data-aw="lkset">⚙️ Code banao</button></div>`;
  const wait = lkUntil > Date.now() ? Math.ceil((lkUntil - Date.now()) / 1000) : 0;
  return `<div class="aw-lkin"><b>🔒 Ghar ki baatein${n ? ' · ' + n : ''}</b><div class="aw-row"><input id="awLkQ" class="aw-in1 aw-code" type="password" inputmode="numeric" autocomplete="off" maxlength="12" placeholder="Code"${wait ? ' disabled' : ''}><button type="button" class="aw-c pri" data-aw="lkgo"${wait ? ' disabled' : ''}>✓ Kholo</button></div>${wait ? `<p class="aw-err">⏳ ${wait} s baad dobara</p>` : lkMsg ? `<p class="aw-err">${esc(lkMsg)}</p>` : ''}</div>`;
}
async function lkTry() {
  if (lkUntil > Date.now()) return;
  const v = String($('awLkQ')?.value || '').trim(); if (!v) return;
  if (!cfg?.gc) { await loadCfg(); if (!cfg?.gc) { paint(); return; } }
  let ok = false; try { ok = (await hashOf(v, cfg.gs || '')) === cfg.gc; } catch { ok = false; }
  if (!ok) { lkBad++; lkMsg = '✕ Code ghalat'; if (lkBad >= 5) { lkBad = 0; lkUntil = Date.now() + 60000; setTimeout(() => { if (lk) paint(); }, 61000); } paint(); return; }
  lkBad = 0; lkMsg = ''; lk = false; gh = true; open = ''; q = ''; paint(); preKick();
}
function codeSetHTML() {
  const has = !!cfg?.gc;
  return `<p class="aw-note">Jagah <b>Ghar</b> wali recording (Drive ka Ghar folder) main list mein nahi aati — screen ke <b>baayein ⋮</b> mein, sirf is code se. Yeh app ka tala hai: Drive / Sheet mein recording waise hi aap ke Google account mein hain.</p>
    ${has ? '<input id="awC0" class="aw-in1 aw-code" type="password" inputmode="numeric" autocomplete="off" maxlength="12" placeholder="Purana code">' : ''}
    <input id="awC1" class="aw-in1 aw-code" type="password" inputmode="numeric" autocomplete="off" maxlength="12" placeholder="${has ? 'Naya code' : 'Code (4-12)'}">
    <input id="awC2" class="aw-in1 aw-code" type="password" inputmode="numeric" autocomplete="off" maxlength="12" placeholder="Dobara wahi code">
    <div class="aw-row"><button type="button" class="aw-c pri" data-aw="codesave">🔒 ${has ? 'Code badlo' : 'Code save'}</button>${has ? '<button type="button" class="aw-c" data-aw="codedel">🔓 Code hatao</button>' : ''}</div>
    ${setMsg ? `<p class="aw-note">${esc(setMsg)}</p>` : ''}`;
}
async function codeSave(del) {
  const v0 = String($('awC0')?.value || '').trim(), v1 = String($('awC1')?.value || '').trim(), v2 = String($('awC2')?.value || '').trim();
  const say = m => { setMsg = m; paint(); };
  try {
    if (!cfg) await loadCfg();
    if (cfg.gc && (await hashOf(v0, cfg.gs || '')) !== cfg.gc) return say('✕ Purana code ghalat');
    if (del) { await A.cloud.setAwazLock('', ''); cfg = { ...cfg, gc: '', gs: '' }; return say('🔓 Code hata diya — naya code banayein (bina code Ghar ki baatein nahi khultin)'); }
    if (v1.length < 4) return say('✕ Code kam az kam 4 harf / hindse');
    if (v1 !== v2) return say('✕ Dono code ek jaise nahi');
    const a = new Uint8Array(12); crypto.getRandomValues(a); const gs = Array.from(a, b => b.toString(16).padStart(2, '0')).join(''), gc = await hashOf(v1, gs);
    await A.cloud.setAwazLock(gc, gs); cfg = { ...cfg, gc, gs }; gh = false;
    say('✅ Code save — sab phones par. Ghar ki baatein ab baayein ⋮ se, har dafa is code se');
  } catch (e) { say('✕ ' + (e?.message || e)); }
}

// ---------- 📝 v2.419.0: phone ka Reminder (MacroDroid 📝 — webhook nt_rem → rmT) · v2.428.0: 📝 MERA REMINDER (list + ✕ hatao) ----------
const remSent = () => { try { return JSON.parse(LS('sam-aw-rs') || '{}') || {}; } catch { return {}; } };
let remErr = '', remSyncA0 = 0;
const remList = () => String((remDoc && remDoc.t) || '').split('\n').map(x => x.trim()).filter(Boolean);
const remNorm = t => String(t || '').replace(/\s+/g, ' ').trim().slice(0, 200);
const remAgo = ms => { const s = Math.max(0, Math.round((Date.now() - (Number(ms) || 0)) / 1000)); return s < 60 ? 'abhi' : s < 3600 ? Math.round(s / 60) + ' min pehle' : s < 86400 ? Math.round(s / 3600) + ' ghante pehle' : new Date(Number(ms)).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }); };
function remWatch() {
  try { remUn?.(); } catch {} remUn = null; remDoc = undefined; remErr = '';
  if (!A?.cloud?.listenRemPh) { remDoc = null; return; }
  remUn = A.cloud.listenRemPh((d, e) => { if (e) { remErr = String(e?.code || e?.message || e).slice(0, 80); remDoc = remDoc || null; remPaint(); return; } remErr = ''; remOnSnap(d); });
}
function remOnSnap(d) {
  remDoc = d || null;
  const L = remList();
  for (const t of Object.keys(remDel)) if (!L.includes(t)) delete remDel[t];   // phone ne hata diya ✅
  for (const t of Object.keys(remAdd)) if (L.includes(t)) delete remAdd[t];    // phone mein jud gaya ✅
  if (remSyncAt && d && Number(d.at) !== remSyncA0) remSyncAt = 0;
  remPaint();
}
function remRowHTML(t) {
  const x = remDel[t], ask = !x && remAsk === t && Date.now() - remAskT < 4000;
  const btn = x ? (x.st === 'x' ? `<button type="button" class="aw-rx is-ask" data-aw-rx="${esc(t)}">↻ Dobara</button>` : '<span class="aw-rw">⏳</span>')
    : `<button type="button" class="aw-rx${ask ? ' is-ask' : ''}" data-aw-rx="${esc(t)}" aria-label="Hatao">${ask ? 'Hatao?' : '✕'}</button>`;
  return `<div class="aw-rr${x ? (x.st === 'x' ? ' is-x' : ' is-p') : ''}"><span>${esc(t)}${x && x.st === 'x' ? `<small>⚠️ ${esc(x.why)}</small>` : ''}</span>${btn}</div>`;
}
function remListHTML() {
  const L = remList(), now = Date.now();
  const adds = Object.keys(remAdd).filter(t => !L.includes(t)).map(t => `<div class="aw-rr is-a"><span>⏳ ${esc(t)}${now - remAdd[t] > 25000 ? '<small>⚠️ phone tak nahi pohncha? (net / MacroDroid) — 🔄 dabayein</small>' : ''}</span></div>`).join('');
  if (remDoc === undefined) return '<p class="aw-rme">⏳ Phone ki list aa rahi hai…</p>' + adds;
  if (remDoc === null) return (remErr ? `<p class="aw-rme">✕ List nahi parh saka (${esc(remErr)}) — rules naye hain, 5 min baad dobara kholein.</p>` : '<p class="aw-rme">📱 Phone se list abhi nahi aayi — phone par MacroDroid ka naya update lagne do (3-5 min), phir 🔄.</p>') + adds;
  if (!L.length && !adds) return '<p class="aw-rme">✅ Phone par koi reminder nahi.</p>';
  return L.map(remRowHTML).join('') + adds;
}
function remStatus() {
  if (remSyncAt) return Date.now() - remSyncAt > 25000 ? '⚠️ Phone se jawab nahi aaya — net / MacroDroid on hai?' : '⏳ Phone se list maang li…';
  return remDoc && remDoc.at ? '📱 Phone ne list bheji: ' + remAgo(remDoc.at) : '';
}
function remHTML() {
  return `<div class="aw-lkin aw-rmin"><b>📝 Mera reminder <small id="awRmC"></small></b><div class="aw-rl" id="awRmL"></div><div class="aw-row"><input id="awRmQ" class="aw-in1" type="text" maxlength="200" autocomplete="off" enterkeyhint="send" placeholder="Naya reminder likhein…"><button type="button" class="aw-c pri" data-aw="remgo">➕ Jodo</button></div><div class="aw-rmf"><small class="aw-hint" id="awRmS"></small><button type="button" class="aw-c" data-aw="remsync" aria-label="Phone se taza list">🔄</button></div></div>`;
}
function remPaint() {
  const n = remList().length, b = $('awRn'); if (b) b.textContent = n ? String(n) : '';
  if (!rem) return;
  const L = $('awRmL'), S = $('awRmS'), C = $('awRmC');
  if (L) L.innerHTML = remListHTML();
  if (S) S.textContent = remStatus();
  if (C) C.textContent = remDoc ? '· phone par ' + n : '';
}
async function remBase() {
  const C = (await A.cloud.getFxCfg?.()) || {}, m = String(C.wh || '').trim().match(/^(https:\/\/trigger\.macrodroid\.com\/[A-Za-z0-9_-]{6,})\//);
  if (!m) { A.notice?.('✕ Phone ka webhook link nahi mila — Gaari → ⚙️ Falcon setup mein MacroDroid ka link lagayein'); return ''; }
  return m[1];
}
const remHook = (base, q) => fetch(base + '/nt_rem?' + q + '&t=' + Date.now(), { method: 'GET', mode: 'no-cors', cache: 'no-store' });
async function remX(t) {   // ✕ → 'Hatao?' → phone ko (sab baqi ✕ ek saath — webhook ka variable ek dusre ko na mitaye)
  t = String(t || ''); if (!t) return;
  const x = remDel[t];
  if (x && x.st !== 'x') return;
  if (!x && !(remAsk === t && Date.now() - remAskT < 4000)) { remAsk = t; remAskT = Date.now(); remPaint(); setTimeout(() => { if (remAsk === t) { remAsk = ''; remPaint(); } }, 4100); return; }
  remAsk = '';
  const base = await remBase(); if (!base) return;
  remDel[t] = { st: 'w', at: Date.now(), a0: Number(remDoc?.at) || 0 };
  remPaint();
  const all = Object.keys(remDel).filter(k => remDel[k].st === 'w');
  try { await remHook(base, 'rmD=' + encodeURIComponent(all.join('\n'))); }
  catch (e) { remDel[t] = { st: 'x', why: 'nahi gaya: ' + String(e?.message || e).slice(0, 60), at: Date.now(), a0: 0 }; remPaint(); return; }
  setTimeout(() => {
    const y = remDel[t]; if (!y || y.st !== 'w' || Date.now() - y.at < 24000) return;
    y.st = 'x'; y.why = Number(remDoc?.at) !== y.a0 ? 'phone ne nahi hataya — dobara dabayein' : 'phone se jawab nahi (net / MacroDroid band?) — dobara dabayein';
    remPaint();
  }, 25000);
}
async function remSync(auto) {   // 🔄 = chaabi + link phone ko (nt_notes) + 'abhi bhejo' (rmP)
  const base = await remBase(); if (!base) return;
  remSyncAt = Date.now(); remSyncA0 = Number(remDoc?.at) || 0; remPaint(); setTimeout(remPaint, 25500);
  try { await ntkSend(true, true); await new Promise(r => setTimeout(r, 1500)); await remHook(base, 'rmP=1'); }
  catch (e) { remSyncAt = 0; remPaint(); if (!auto) A.notice?.('✕ Phone ko nahi gaya: ' + (e?.message || e)); }
}
async function remGo() {
  const inp = $('awRmQ'), t = remNorm(inp?.value); if (!t) { inp?.focus(); return; }
  if (remList().includes(t)) { A.notice?.('📝 Yeh reminder pehle se phone par hai'); return; }
  if (await remSend(t, '', true)) { if (inp) inp.value = ''; remPaint(); setTimeout(remPaint, 26000); }
}
async function remSend(text, mark, quiet) {
  try {
    const base = await remBase(); if (!base) return false;
    const t = remNorm(text); if (!t) return false;
    await remHook(base, 'rmA=' + encodeURIComponent(t));
    remAdd[t] = Date.now();
    if (mark) { const S = remSent(); S[mark] = Date.now(); const ks = Object.keys(S); if (ks.length > 300) ks.sort((a, b) => S[a] - S[b]).slice(0, ks.length - 300).forEach(k => delete S[k]); LS('sam-aw-rs', JSON.stringify(S)); listPaint(); }
    if (!quiet) A.notice?.('📲 Phone ke Reminder mein bheja — agle unlock par dikhega (phone ka net band ho to nahi pohnchta)');
    remPaint();
    return true;
  } catch (e) { A.notice?.('✕ Reminder nahi gaya: ' + (e?.message || e)); return false; }
}

// ---------- 📅 v2.419.0: din ka khulasa (Apps Script v1.7 ?day= — Gemini) ----------
function dkChip(day, ds) {
  const k = day + (gh ? '|g' : ''), st = dkSt[k];
  const lab = st === 'run' ? '⏳ Khulasa ban raha…' : st && st.startsWith('x') ? '✕ ' + st.slice(1) : ds ? '🔄 Khulasa' : '📅 Khulasa';
  return ` <button type="button" class="aw-dk${st === 'run' ? ' is-run' : st && st.startsWith('x') ? ' is-x' : ''}" data-aw-dk="${esc(day)}"${st === 'run' ? ' disabled' : ''} title="${ds ? 'Khulasa dobara banao' : 'Is din ka khulasa banao'}">${esc(lab)}</button>`;
}
async function dkGo(day) {
  const k = day + (gh ? '|g' : ''); if (dkSt[k] === 'run') return;
  if (!cfg?.wu) await loadCfg();
  if (!cfg?.wu || !cfg?.k) { A.notice?.('📅 Pehle ⋮ → ⚙️ Setup ⑥ mein script ka link'); return; }
  dkSt[k] = 'run'; listPaint();
  try {
    const ac = new AbortController(), tm = setTimeout(() => ac.abort(), 120000);
    const r = await fetch(cfg.wu + (cfg.wu.includes('?') ? '&' : '?') + 'day=' + encodeURIComponent(day) + '&gh=' + (gh ? '1' : '0') + '&k=' + encodeURIComponent(cfg.k) + '&t=' + Date.now(), { cache: 'no-store', signal: ac.signal });
    clearTimeout(tm);
    const j = await r.json();
    if (j?.ok) { delete dkSt[k]; A.notice?.(`📅 ${j.n || ''} baaton ka khulasa ban gaya`); }
    else dkSt[k] = 'x' + String(j?.e || 'nahi bana').slice(0, 60);
  } catch (e) { dkSt[k] = 'x' + (e?.name === 'AbortError' ? 'script ne der kar di' : String(e?.message || e).slice(0, 60)); }
  listPaint();
}

// ---------- 📄 PDF ----------
function pdf() {
  const L = rows(); if (!L.length) { A.notice?.('Koi baat nahi'); return; }
  const tr = L.map(n => `<tr><td>${esc(dayLab(n.day))} ${esc(n.tm || '')}</td><td>${esc(n.pl || (n.src === 'call' ? 'Call' : ''))}</td><td><b>${esc(n.tt || '')}</b><br>${esc(n.sum || '').replace(/\n/g, '<br>')}${n.wd ? '<br><i>' + esc(n.wd).replace(/\n/g, '<br>') + '</i>' : ''}</td><td>${kaamOf(n).map(k => (k.ok ? '✓ ' : '☐ ') + esc(k.t)).join('<br>')}</td></tr>`).join('');
  A.pdf?.(`<h2>${gh ? '🏠 Ghar ki baatein' : '🎙 Meri baatein'} — ${esc(VIEWS[view][0])}</h2><table><thead><tr><th>Waqt</th><th>Jagah</th><th>Baat</th><th>Kaam</th></tr></thead><tbody>${tr}</tbody></table>`, (gh ? 'Ghar ki baatein ' : 'Meri baatein ') + VIEWS[view][0]);
}

// ---------- 👆 clicks ----------
function onClick(e) {
  const sk = e.target.closest('[data-aw-seek]'); if (sk) { plSeek(e, sk); return; }
  const t = e.target.closest('button,[data-aw-o],a'); if (!t) { if ((menu || lk || rem) && !e.target.closest('#awMenu,#awLk,#awRm')) { menu = false; lk = false; rem = false; paint(); } return; }
  if (t.tagName === 'A') return;   // ▶ Suno / 📍 Map — seedha Drive / Maps
  const d = t.dataset;
  if (d.awK) { const [id, i] = d.awK.split('|'), n = (notes || []).find(x => x.id === id); if (!n) return;
    const dn = { ...(n.dn || {}) }; if (dn[i]) delete dn[i]; else dn[i] = true; n.dn = dn; listPaint();   // pehle UI
    A.cloud.awazPatch(id, { dn }).catch(er => A.notice?.('✕ Tick save nahi hua: ' + (er?.message || er))); return; }
  if (d.awPlay) { plGo(d.awPlay); return; }
  if (d.awR) { const [id, i] = d.awR.split('|'), n = (notes || []).find(x => x.id === id), k = n && kaamOf(n)[+i]; if (k) remSend(k.t, d.awR); return; }
  if (d.awDk) { dkGo(d.awDk); return; }
  if (d.awRx !== undefined) { remX(d.awRx); return; }   // v2.428.0: 📝 reminder ✕ (do tap)
  if (d.awHide) { const id = d.awHide; notes = (notes || []).filter(x => x.id !== id); listPaint(); A.cloud.awazPatch(id, { hid: true }).catch(er => A.notice?.('✕ ' + (er?.message || er))); return; }
  if (d.awV) { view = d.awV; LS('sam-aw-view', view); menu = false; watch(); paint(); return; }
  if (d.awO !== undefined && !e.target.closest('button')) { open = open === d.awO ? '' : d.awO; listPaint(); return; }
  switch (d.aw) {
    case 'back': back(); return;
    case 'menu': menu = !menu; lk = false; rem = false; paint(); return;
    case 'lk': if (gh) { lockGh(); return; } lk = !lk; menu = false; rem = false; lkMsg = ''; paint(); return;
    case 'lkgo': lkTry(); return;
    case 'rem': rem = !rem; menu = false; lk = false; paint(); return;
    case 'remgo': remGo(); return;
    case 'remsync': remSync(false); return;
    case 'codesave': codeSave(); return;
    case 'codedel': codeSave(true); return;
    case 'lkset': lk = false; mode = 'setup'; paint(); return;
    case 'kaam': onlyKaam = !onlyKaam; LS('sam-aw-kaam', onlyKaam ? '1' : '0'); paint(); return;
    case 'kh': showKh = !showKh; paint(); return;
    case 'pdf': menu = false; paint(); pdf(); return;
    case 'setup': menu = false; mode = 'setup'; paint(); return;
    case 'list': mode = 'list'; paint(); return;
    case 'mkkey': mkKey(); return;
    case 'gas': copyGas(); return;
    case 'ntk': menu = false; paint(); ntkSend(true); return;
    case 'wusave': wuSave(); return;
    case 'gasup': gasAuto(true); return;
    case 'mani': copyMani(); return;
    case 'wutest': wuTest(); return;
  }
}

// ---------- 🎧 v2.409.0: app mein suno — khamoshi kati (awaz-cut.js) ----------
const fmt = s => { s = Math.max(0, Math.round(Number(s) || 0)); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60; return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(x).padStart(2, '0'); };
const plMeta = id => { const v = LS('sam-aw-c:' + id); if (!v) return null; const [k, d, w, c] = v.split('|'); return { kept: +k || 0, dur: +d || 0, why: w || '', cut: c === '1' }; };
function plHTML(n) {
  if (!n.au || n.fn === 'likha' || !(n.src === 'mic' || n.src === 'call')) return '';
  return `<div class="aw-pl" data-aw-pl="${esc(n.id)}">${plInner(n.id)}</div>`;
}
function plInner(id) {
  const me = P.id === id, M = plMeta(id), dur = (au && isFinite(au.duration)) ? au.duration : 0;
  const total = dur || (me && P.kept) || 0, cur = me && au ? au.currentTime : 0;
  let chip, sub = '';
  if (me && P.st === 'load') chip = `<button type="button" class="aw-c pri" data-aw-play="${esc(id)}" disabled>⏳</button>`, sub = P.msg || '';
  else if (me && (P.st === 'play' || P.st === 'pause')) {
    chip = `<button type="button" class="aw-c pri" data-aw-play="${esc(id)}">${P.st === 'play' ? '⏸' : '▶'} ${fmt(cur)} / ${fmt(total)}</button>`;
    sub = P.cut === false ? 'poori recording (is file ki khamoshi nahi kat saki)' : M && M.dur ? `sirf baat · ${fmt(M.dur)} mein se${M.why === 'ek-jaisi' ? ' (kuch nahi kata)' : ''}` : '';
  } else if (me && P.st === 'err') chip = `<button type="button" class="aw-c" data-aw-play="${esc(id)}">▶ Dobara</button>`, sub = '✕ ' + (P.msg || '');
  else if (M && M.cut && !M.kept) chip = `<button type="button" class="aw-c" data-aw-play="${esc(id)}">🔇 Koi baat nahi</button>`, sub = `${fmt(M.dur)} sirf khamoshi / shor`;
  else chip = `<button type="button" class="aw-c pri" data-aw-play="${esc(id)}">▶ ${M && M.kept ? fmt(M.kept) + ' baat' : 'Suno'}</button>`, sub = M && M.dur ? `${fmt(M.dur)} mein se — khamoshi kati` : PRE.cur === id ? '✂️ pehle se kaat rahe hain…' : PRE.err[id] ? '⚠️ pehle se nahi kati (' + PRE.err[id] + ') — ▶ dabayein' : 'khamoshi kat kar chalegi';
  const bar = me && (P.st === 'play' || P.st === 'pause') && total ? `<div class="aw-bar" data-aw-seek="${esc(id)}"><i style="width:${Math.min(100, cur / total * 100).toFixed(1)}%"></i></div>` : '';
  return chip + (sub ? `<small>${esc(sub)}</small>` : '') + bar;
}
function plPaint(id) {
  if (!id) return;
  const el = document.querySelector(`#awDlg [data-aw-pl="${CSS.escape(id)}"]`); if (el) el.innerHTML = plInner(id);
}
function plStop() {
  try { au?.pause(); } catch {}
  if (P.url) { try { URL.revokeObjectURL(P.url); } catch {} }
  const old = P.id; P = { id: '' }; if (au) { try { au.removeAttribute('src'); au.load(); } catch {} }
  if (old) plPaint(old);
}
async function plGo(id) {
  if (P.id === id && P.url) { if (au.paused) au.play().catch(e => A.notice?.('✕ ' + (e?.message || e))); else au.pause(); return; }
  if (P.id === id && P.st === 'load') return;
  plStop(); P = { id, st: 'load', msg: '⏳ …' }; plPaint(id);
  if (!cfg || !cfg.wu) await loadCfg();
  if (!cfg.wu) { P.st = 'err'; P.msg = '⋮ → ⚙️ Setup ⑥ mein Apps Script ka link lagayein'; plPaint(id); A.notice?.('🎧 Pehle ⋮ → ⚙️ Setup ⑥ — ek dafa ka kaam'); return; }
  try {
    const m = await import('./awaz-cut.js?v=2.561.0');
    const r = await m.cutAudio({ id, wu: cfg.wu, key: cfg.k, step: msg => { if (P.id === id) { P.msg = msg; plPaint(id); } } });
    if (P.id !== id) return;   // beech mein doosri dabayi
    LS('sam-aw-c:' + id, [Math.round(r.kept || 0), Math.round(r.dur || 0), r.why || '', r.cut ? 1 : 0].join('|'));
    if (!r.blob) { P = { id: '' }; plPaint(id); A.notice?.('🔇 Is recording mein koi baat nahi — sirf khamoshi / shor'); return; }
    P.url = URL.createObjectURL(r.blob); P.kept = r.cut ? r.kept : 0; P.cut = !!r.cut; P.st = 'play';
    au.src = P.url;
    try { const n = (notes || []).find(x => x.id === id); if (navigator.mediaSession && window.MediaMetadata) navigator.mediaSession.metadata = new MediaMetadata({ title: n?.tt || 'Meri baatein', artist: '🎙 ' + [n?.tm, n?.pl].filter(Boolean).join(' · '), album: 'Blue Khata' }); } catch {}
    await au.play().catch(e => { P.st = 'pause'; if (e?.name !== 'AbortError') A.notice?.('▶ dabayein — ' + (e?.message || e)); });
    plPaint(id);
  } catch (e) { if (P.id === id) { P.st = 'err'; P.msg = String(e?.message || e); plPaint(id); } }
}
// ---------- ✂️ v2.415.0: peeche pehle se kaato ----------
const PRE_N = 6;
const preWant = n => n && n.au && !n.kh && n.fn !== 'likha' && (n.src === 'mic' || n.src === 'call');
function preList() { return (notes || []).filter(n => preWant(n) && mine(n)).sort((a, b) => (Number(b.at) || 0) - (Number(a.at) || 0)).slice(0, PRE_N); }
function preKick() {
  if (!REC_ON) return;   // v2.539.0: recordings app mein nahi = kaatna / download nahi
  clearTimeout(PRE.t);
  PRE.t = setTimeout(() => { preRun().catch(e => console.warn('pre-cut', e)); }, 1500);
}
function preStop() { clearTimeout(PRE.t); PRE.on = false; PRE.stop = true; const c = PRE.cur; PRE.cur = ''; if (c) plPaint(c); }
async function preRun() {
  if (PRE.on || !$('awDlg')?.open) return;
  try { if (navigator.connection?.saveData) return; } catch {}
  if (!cfg || !cfg.wu) await loadCfg();
  if (!cfg?.wu) return;
  PRE.on = true; PRE.stop = false;
  try {
    const m = await import('./awaz-cut.js?v=2.561.0');
    for (const n of preList()) {
      if (PRE.stop || !$('awDlg')?.open) break;
      if (P.id === n.id || PRE.err[n.id]) continue;   // ▶ wali khud kat rahi / pehle ghalti
      const M = plMeta(n.id);
      if (M && M.cut && !M.kept) continue;             // khamosh nikli thi
      if (M && (await m.cacheGet(n.id))) continue;      // pehle se kati pari hai
      PRE.cur = n.id; plPaint(n.id);
      try {
        const r = await m.cutAudio({ id: n.id, wu: cfg.wu, key: cfg.k });
        LS('sam-aw-c:' + n.id, [Math.round(r.kept || 0), Math.round(r.dur || 0), r.why || '', r.cut ? 1 : 0].join('|'));
      } catch (e) {
        PRE.err[n.id] = String(e?.message || e).slice(0, 70);
        PRE.cur = ''; plPaint(n.id); break;            // script / net ki ghalti = aaj ke liye ruk (har recording par dobara koshish nahi)
      }
      PRE.cur = ''; plPaint(n.id);
    }
  } finally { PRE.on = false; PRE.cur = ''; }
}
function plSeek(e, el) {
  if (!au || P.id !== el.dataset.awSeek || !isFinite(au.duration)) return;
  const r = el.getBoundingClientRect(), f = Math.min(1, Math.max(0, (e.clientX - r.left) / (r.width || 1)));
  try { au.currentTime = f * au.duration; } catch {} plPaint(P.id);
}
const wuOk = u => /^https:\/\/script\.google\.com\/(a\/macros\/[^/]+|macros)\/s\/[A-Za-z0-9_-]{20,}\/exec\b/.test(u);
async function wuSave() {
  const u = String($('awWu')?.value || '').trim();
  if (u && !wuOk(u)) { wuMsg = '✕ Yeh Web app ka link nahi lagta — aakhir mein /exec hona chahiye (Deploy → Web app ke baad milta hai)'; paint(); return; }
  try { await A.cloud.setAwazWu(u); cfg = { ...(cfg || {}), wu: u }; wuMsg = u ? '✅ Link save — ab 🔎 Test dabayein' : 'Link hata diya'; } catch (er) { wuMsg = '✕ ' + (er?.message || er); }
  paint();
}
async function wuTest() {
  const u = String($('awWu')?.value || cfg?.wu || '').trim();
  if (!wuOk(u)) { wuMsg = '✕ Pehle sahi /exec link paste karein'; paint(); return; }
  wuMsg = '⏳ Script se poochh rahe hain…'; paint();
  try {
    const m = await import('./awaz-cut.js?v=2.561.0'), j = await m.ping(u, cfg?.k || key || '');
    wuMsg = j?.ok ? `✅ Script juda (v${j.v || '?'}) — ab kisi baat ka ▶ dabayein` + (j.err?.m ? ` · ⚠️ Notes nahi ban rahe: ${j.err.m}` : '') : j?.e === 'chaabi ghalat' ? '✕ Script mein chaabi purani — ④ wala 📋 Script copy dobara paste karein, phir Deploy → New version' : '✕ ' + (j?.e || 'jawab nahi');
  } catch (er) { wuMsg = '✕ Rabta nahi — Deploy mein "Who has access: Anyone" chuna tha? (' + (er?.message || er) + ')'; }
  paint();
}
export const _awTest = { state: () => ({ notes, view, q, onlyKaam, showKh, mode, open, key, P, PRE, gh, cfg }), plInner, vNewer, preList, preRun, rows, hashOf, isGh, setNotes: L => { notes = L; }, setA: x => { A = x; }, setCfg: c => { cfg = c; } };
