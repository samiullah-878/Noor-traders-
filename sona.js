// =========================================================
//  sona.js v1.2 (2026-12-12, app v2.491.0: chaabi hex mein) · v1.1 (app v2.490.0: + 🔤 tjSend) · v1.0 (2026-12-07, app v2.452.0) — 😴 SONA HAI / ☀️ JAAG GAYA card (sirf malik)
//  Malik: "Sona hai wala button apps se control kar loon · apps khulte hi wo pop aa jaye · mobile unlock par na bhi aaye to issue nahi".
//  Phone ke unlock popup se yeh sawal HATA (md pkg v121, qaide.py FL_ON — ab sirf left par reminder + qoul ki tairti likhai).
//  App khulte hi (aur 5 min se zyada peeche reh kar wapas aane par) upar chhota card: 😴 Sona hai (recording band) · ☀️ Jaag gaya (chalu).
//  10 s baad khud gayab, ✕ = band. Tap = Falcon wale device link par webhook nt_rem?rmR=1|0 → phone ka '📝 Reminder · app se' (remind.py) recOff.
//  no-cors: phone ka jawab app nahi parh sakti — phone khud toast dikhata hai. Aakhri chuna haal sirf isi phone par yaad (sam-sn-last). AI nahi.
// =========================================================
const SHOW = 10000, BACK = 5 * 60e3;
const LS = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, String(v)); } catch {} return null; };
let O = null, el = null, hideT = 0, hidAt = 0, started = false, busy = false;

export function sonaStart(o) {
  O = o || {}; if (started) return; started = true;
  css();
  setTimeout(() => show(), 1500);
  setTimeout(() => tjSend(), 7000);   // v2.490.0: 🔤 phone ke 'English · likhte hi' droid ko Gemini chaabi (din mein ek dafa)
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { hidAt = Date.now(); return; }
    if (hidAt && Date.now() - hidAt > BACK) show();
    hidAt = 0;
  });
}
export function sonaShow() { show(true); }

// 🔤 v2.490.0 (md pkg v131): malik ke phone ka droid WhatsApp mein Roman Urdu ko English banata hai ('..' par) — us ko Gemini ki chaabi + model
// yahan se (Falcon wala device link, webhook nt_tj -> globals tjK / tjM). Chaabi repo / md mein KABHI nahi. Din mein ek dafa, khamosh; chaabi / model badle = dobara.
// v2.493.0: 🔑 AI key ka ek popup — key save hote hi phone ko FORAN (force). Jawab: 'ok' | 'nokey' | 'nolink' | 'err'
export async function tjPush(cloud) { return tjSend(cloud, true); }
async function tjSend(cl, force) {
  try {
    const CL = cl || O?.cloud;
    const A = (await CL?.getAiConfig?.()) || {}, k = String(A.key || '').trim(), md = String(A.model || '').trim();
    if (k.length < 20) return 'nokey';
    const C = (await CL?.getFxCfg?.()) || {}, m = String(C.wh || '').trim().match(/^(https:\/\/trigger\.macrodroid\.com\/[A-Za-z0-9_-]{6,})\//);
    if (!m) return 'nolink';
    const sig = 'x2|' + new Date().toDateString() + '|' + k.length + k.slice(-4) + '|' + md + '|' + m[1].slice(-5);
    const hx = 'h' + Array.from(new TextEncoder().encode(k)).map(b => b.toString(16).padStart(2, '0')).join('');   // v2.491.0: chaabi phone par adhoori (6 harf) pohanchi — ab sirf hex harf
    if (!force && LS('sam-tj-sig') === sig) return 'ok';
    await fetch(m[1] + '/nt_tj?tjK=' + hx + '&tjM=' + encodeURIComponent(md) + '&t=' + Date.now(), { method: 'GET', mode: 'no-cors', cache: 'no-store' });
    LS('sam-tj-sig', sig);
    return 'ok';
  } catch { return 'err'; }
}

function lastTxt() {
  const v = LS('sam-sn-last') || '', at = Number(LS('sam-sn-at') || 0);
  if (!v || !at) return '';
  const t = new Date(at).toLocaleTimeString('en-GB', { hour: 'numeric', minute: '2-digit', hour12: true });
  return (v === '1' ? '😴 Recording band ki thi' : '☀️ Recording chalu ki thi') + ' · ' + t;
}
function show(manual) {
  if (!O || document.hidden || !O.owner?.()) return;
  if (!el) {
    el = document.createElement('div'); el.id = 'snCard'; el.setAttribute('popover', 'manual');
    el.addEventListener('click', onClick);
    el.addEventListener('pointerdown', () => clearTimeout(hideT));
    el.addEventListener('pointerup', () => { if (!busy) arm(6000); });
  }
  busy = false;
  const lt = lastTxt();
  el.innerHTML = `<div class="sn-t"><b>Sona hai?</b><button type="button" class="sn-x" data-sn="x" aria-label="Band">✕</button></div>`
    + `<div class="sn-r"><button type="button" class="sn-b sn-s" data-sn="1">😴 Sona hai</button><button type="button" class="sn-b sn-j" data-sn="0">☀️ Jaag gaya</button></div>`
    + `<div class="sn-m" id="snM">${lt}</div>`;
  // khuli modal khirki baqi sab ko 'inert' kar deti hai — card usi khirki ke andar rakho taake ungli chale (qaide.js jaisa)
  const host = [...document.querySelectorAll('dialog')].filter(d => { try { return d.matches(':modal'); } catch { return false; } }).pop() || document.body;
  if (el.parentNode !== host) { try { el.hidePopover(); } catch {} host.appendChild(el); }
  el.classList.remove('is-out');
  try { el.showPopover(); } catch { el.hidden = false; }
  arm(manual ? SHOW * 2 : SHOW);
}
function arm(ms) { clearTimeout(hideT); hideT = setTimeout(hide, ms); }
function hide() {
  clearTimeout(hideT); if (!el) return;
  el.classList.add('is-out');
  setTimeout(() => { try { el.hidePopover(); } catch { el.hidden = true; } }, 260);
}
function msg(t) { const m = el?.querySelector('#snM'); if (m) m.textContent = t; }
async function onClick(e) {
  const b = e.target.closest('[data-sn]'); if (!b) return;
  const k = b.dataset.sn;
  if (k === 'x') { hide(); return; }
  if (busy) return;
  busy = true; clearTimeout(hideT);
  el.querySelectorAll('.sn-b').forEach(x => x.classList.toggle('is-in', x === b));
  msg('⏳ Phone ko bhej rahe hain…');
  try {
    const C = (await O.cloud?.getFxCfg?.()) || {}, m = String(C.wh || '').trim().match(/^(https:\/\/trigger\.macrodroid\.com\/[A-Za-z0-9_-]{6,})\//);
    if (!m) { msg('✕ Phone ka webhook link nahi mila — Gaari → ⚙️ Falcon setup'); busy = false; arm(8000); return; }
    await fetch(m[1] + '/nt_rem?rmR=' + k + '&t=' + Date.now(), { method: 'GET', mode: 'no-cors', cache: 'no-store' });
    LS('sam-sn-last', k); LS('sam-sn-at', Date.now());
    msg(k === '1' ? '✅ Bheja — phone par recording band ho jayegi' : '✅ Bheja — phone par recording chalu ho jayegi');
    setTimeout(hide, 2500);
  } catch (er) {
    msg('✕ Nahi gaya (' + String(er?.message || er).slice(0, 40) + ') — net dekhein, dobara dabayein');
    busy = false; arm(8000);
  }
}
function css() {
  if (document.getElementById('snCss')) return;
  const s = document.createElement('style'); s.id = 'snCss';
  s.textContent = `
#snCard{position:fixed;inset:auto;top:calc(env(safe-area-inset-top,0px) + 10px);left:50%;transform:translateX(-50%);margin:0;width:min(340px,calc(100% - 24px));box-sizing:border-box;
 padding:10px 12px 9px;border:1px solid rgba(99,102,241,.35);border-radius:16px;background:linear-gradient(160deg,#ffffff,#eef2ff);color:#1e1b4b;
 box-shadow:0 10px 30px rgba(30,27,75,.22);font:14px/1.35 system-ui,sans-serif;z-index:2147483000;transition:opacity .25s,transform .25s}
#snCard.is-out{opacity:0;transform:translate(-50%,-8px)}
#snCard .sn-t{display:flex;align-items:center;justify-content:space-between;margin-bottom:7px}
#snCard .sn-t b{font-size:15px;color:#312e81}
html body #snCard .sn-x{min-height:28px!important;height:28px!important;width:28px!important;padding:0!important;border-radius:999px!important;border:1px solid #c7d2fe!important;background:#fff!important;color:#475569!important;font-size:13px!important;line-height:1!important}
#snCard .sn-r{display:flex;gap:8px}
html body #snCard .sn-b{flex:1;min-height:36px!important;height:36px!important;padding:0 10px!important;border-radius:999px!important;font-size:14px!important;font-weight:600!important;white-space:nowrap;
 border:1px solid #c7d2fe!important;background:linear-gradient(180deg,#ffffff,#eef2ff)!important;color:#312e81!important}
html body #snCard .sn-s{border-color:#a5b4fc!important;background:linear-gradient(180deg,#eef2ff,#e0e7ff)!important}
html body #snCard .sn-j{border-color:#fcd34d!important;background:linear-gradient(180deg,#fffbeb,#fef3c7)!important;color:#78350f!important}
html body #snCard .sn-b.is-in{outline:2px solid #6366f1!important;outline-offset:1px}
#snCard .sn-m{margin-top:6px;font-size:12px;color:#475569;min-height:15px}
html.dk #snCard{background:linear-gradient(160deg,#1e1b4b,#111827);color:#e0e7ff;border-color:rgba(165,180,252,.35)}
html.dk #snCard .sn-t b{color:#c7d2fe} html.dk #snCard .sn-m{color:#cbd5e1}`;
  document.head.appendChild(s);
}
