// rp-nx.js — v2.609.0: 📊 REPORT KI SANJHI PATTI (Larka Sale + Item Sale) — malik ka namoona: "upar ek hi patti: tareekh aur kul raqam,
//   baqi chips three dot mein". Yahan: tareekh ka chip + us ke neeche list · haal ki ek line (kitni der pehle ka data) · line dabane par wahin khulna.
//   Yaad SIRF chalta hua chip (Is mahina / 30 din …) — pakki tareekh wala chunao (Apni tareekh, 21–31 Dec, Oct) sirf usi din tak (14 Dec wali tareekh agle din tak reh kar order
//   kharab kar deti thi). Rang / naap nx.css (.rpn-*). AI nahi.
import { nxIc } from './nx-ic.js?v=2.623.0';

const p2 = n => String(n).padStart(2, '0');
export const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const DIN = ['Itwar', 'Peer', 'Mangal', 'Budh', 'Jumerat', 'Juma', 'Hafta'];
export const dayOf = d => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
export const toDate = s => new Date(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10));
export const addDays = (s, n) => { const d = toDate(s); d.setDate(d.getDate() + n); return dayOf(d); };
export const today = () => dayOf(new Date());
export const isDay = s => /^\d{4}-\d{2}-\d{2}$/.test(String(s || '')) && +String(s).slice(0, 4) > 2019;
export const lastOf = m => new Date(+m.slice(0, 4), +m.slice(5, 7), 0).getDate();
export const short = s => `${+s.slice(8, 10)} ${MON[+s.slice(5, 7) - 1]}`;
export const weekStart = s => addDays(s, -((toDate(s).getDay() + 6) % 7));   // hafta Peer se
export const daysIn = (a, b) => Math.max(1, Math.round((toDate(b) - toDate(a)) / 864e5) + 1);
const monPrev = m => m.slice(5) === '01' ? `${+m.slice(0, 4) - 1}-12` : `${m.slice(0, 4)}-${p2(+m.slice(5) - 1)}`;
const yr = s => s.slice(0, 4) === today().slice(0, 4) ? '' : ' ' + s.slice(0, 4);
export const span = (a, b) => a === b ? short(a) + yr(a) : a.slice(0, 7) === b.slice(0, 7) ? `${+a.slice(8)} – ${short(b)}${yr(b)}` : `${short(a)} – ${short(b)}${yr(b)}`;
export const clk = t => { const m = /^(\d{1,2}):(\d{2})/.exec(String(t || '')); return m ? `${(+m[1] % 12) || 12}:${m[2]} ${+m[1] < 12 ? 'am' : 'pm'}` : String(t || ''); };   // 16:42 -> 4:42 pm
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// "58% upar" · "12% neeche" · "barabar" (3 tak ka farq barabar)
export const upTxt = v => { const n = Math.round(v); return Math.abs(n) <= 3 ? 'barabar' : n > 0 ? n + '% upar' : -n + '% neeche'; };
export const upCls = v => { const n = Math.round(v); return Math.abs(n) <= 3 ? 'eq' : n > 0 ? 'up' : 'dn'; };

// kitni der pehle — cache (c) ho to PC ka naam nahi: phone ki yaad hai, taza server se aa raha hai
export function haal(at, c, lim = 20) {
  if (!at) return { t: c ? 'Data aa raha hai' : 'PC se abhi data nahi aaya', w: !c };
  const m = Math.max(0, Math.round((Date.now() - at) / 60000)), d = new Date(at), wq = d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }).toLowerCase();
  if (m <= lim) return { t: m < 1 ? 'abhi ka data' : m + ' min pehle', w: false };
  const kab = dayOf(d) === today() ? wq : `${short(dayOf(d))} ${wq}`;
  return c ? { t: `${kab} ka data, taza aa raha hai`, w: false } : { t: `${kab} ka data, PC se naya nahi aaya`, w: true };
}

// ---------- tap ka waqfa: line khulte / list band hote hi ungli ke neeche doosri cheez aa jati hai — 0.45 s koi tap nahi ----------
let hush = 0; export const hold = (ms = 450) => { hush = performance.now() + ms; };
document.addEventListener('click', e => { if (performance.now() < hush && e.target.closest?.('.rpn')) { e.preventDefault(); e.stopImmediatePropagation(); } }, true);

// ---------- phone ka back: pehle tareekh ki list / khuli line band (app ka popstate `ntRpClose` bulata hai) ----------
const backs = []; export const onBack = f => { backs.push(f); };
window.ntRpClose = () => { for (const f of backs) { try { if (f()) { hold(300); return true; } } catch {} } return false; };

// ---------- tareekh ----------
const BASIC = [['aaj', 'Aaj'], ['kal', 'Kal'], ['d7', '7 din'], ['d30', '30 din'], ['mon', 'Is mahina'], ['pmon', 'Pichhla mahina']];
// ls = yaad ki chaabi · root = screen ka id · first() = pehla din jis ka data hai · months() = purane mahine (is + pichhle ke ilawa) · parts = 1–10 / hafte · all = "Shuru se"
export function makePeriod({ ls, root, onChange, first = () => '', months = () => [], parts = false, all = false, onShut = () => {} }) {
  const s = { k: 'mon', mon: '', from: '', to: '', day: '', lf: '', lt: '' }; let open = false, own = false;
  try { const o = JSON.parse(localStorage.getItem(ls) || '{}'); for (const k in s) if (typeof o[k] === 'string') s[k] = o[k]; } catch {}
  const save = () => { try { localStorage.setItem(ls, JSON.stringify(s)); } catch {} };
  const base = () => /^\d{4}-\d{2}$/.test(s.mon) ? s.mon : today().slice(0, 7);
  const fixed = k => k === 'c' || /^(m:|[pw]\d)/.test(k);   // pakki tareekh wala chunao: agle din khud "Is mahina" (warna Jan mein "21–31 Dec" ek din ki sale dikhata)
  const roz = () => { const t = today(); if (s.day === t) return; if (fixed(s.k)) s.k = 'mon'; s.mon = s.k === 'pmon' ? monPrev(t.slice(0, 7)) : ''; s.day = t; save(); };
  function rangeOf(k) {
    const t = today(), m = t.slice(0, 7), M = x => [`${x}-01`, `${x}-${p2(lastOf(x))}`];
    if (k === 'aaj') return [t, t]; if (k === 'kal') return [addDays(t, -1), addDays(t, -1)];
    if (k === 'd7') return [addDays(t, -6), t]; if (k === 'd30') return [addDays(t, -29), t];
    if (k === 'pmon') return M(monPrev(m)); if (k === 'hw') return [weekStart(t), t];
    if (k === 'phw') return [addDays(weekStart(t), -7), addDays(weekStart(t), -1)];
    if (k === 'all') return [isDay(first()) ? first() : `${m}-01`, t];
    if (/^m:\d{4}-\d{2}$/.test(k)) return M(k.slice(2));
    if (/^[pw]\d$/.test(k)) { const B = base(), L = lastOf(B), d = n => `${B}-${p2(Math.min(L, n))}`, z = +k[1];
      const [x, y] = k[0] === 'p' ? [[1, 10], [11, 20], [21, L]][z - 1] || [1, L] : [(z - 1) * 7 + 1, z === 5 ? L : z * 7]; return [d(x), d(y)]; }
    if (k === 'c' && isDay(s.from) && isDay(s.to)) return [s.from, s.to];
    return [`${m}-01`, t];
  }
  // aane wale din nahi — "1 – 31 Dec" ki jagah aaj tak
  function range() { roz(); const [a, b] = rangeOf(s.k), t = today(); return [a > t ? t : a, b > t ? t : b]; }
  function name() { const [a, b] = range(), k = s.k, B = BASIC.find(x => x[0] === k); if (B) return B[1];
    if (k === 'hw') return 'Is hafta'; if (k === 'phw') return 'Pichhla hafta'; if (k === 'all') return 'Shuru se';
    if (k[0] === 'm') return `${MON[+k.slice(7) - 1]} ${k.slice(2, 6)}`; if (k[0] === 'w') return 'Hafta ' + k[1]; return span(a, b); }
  function sub() { const [a, b] = range(); return s.k === 'c' ? 'Apni tareekh' : /^p\d$/.test(s.k) ? 'mahine ka hissa' : span(a, b); }
  const chip = () => `<button type="button" class="rpn-dt${open ? ' is-in' : ''}" data-rp-dt="1" aria-expanded="${open}"><span><b>${esc(name())}</b><small>${esc(sub())}</small></span>${nxIc('dn', 17, 2.6)}</button>`;
  function listHTML() {
    const t = today(), row = ([k, n]) => { const [a, b] = rangeOf(k); return `<button type="button" class="rpn-dr${s.k === k ? ' is-in' : ''}" data-rp-per="${k}"><b>${n}</b><small>${esc(span(a, b > t ? t : b))}</small></button>`; };
    const pil = (k, n) => `<button type="button" class="rpn-pl${s.k === k ? ' is-in' : ''}" data-rp-per="${esc(k)}">${esc(n)}</button>`, B = MON[+base().slice(5) - 1];
    const P = [pil('hw', 'Is hafta'), pil('phw', 'Pichhla hafta')];
    if (parts) { P.push(pil('p1', `1–10 ${B}`)); if (rangeOf('p2')[0] <= t) P.push(pil('p2', `11–20 ${B}`)); if (rangeOf('p3')[0] <= t) P.push(pil('p3', `21–${lastOf(base())} ${B}`)); }
    for (const m of months()) P.push(pil('m:' + m, `${MON[+m.slice(5) - 1]} ${m.slice(0, 4)}`)); if (all) P.push(pil('all', 'Shuru se'));
    const f = own ? s.lf || t : '', g = own ? s.lt || t : '', mn = first();
    return `${BASIC.map(row).join('')}
      <button type="button" class="rpn-dr${s.k === 'c' ? ' is-in' : ''}" data-rp-own="1"><b>Apni tareekh</b><small>${s.k === 'c' ? esc(span(s.from, s.to)) : s.lf ? 'Pichhli dafa: ' + esc(span(s.lf, s.lt)) : 'khud chunein'}</small></button>
      ${own ? `<div class="rpn-ow"><label>Kis din se<input type="date" data-rp-f value="${f}"${mn ? ` min="${mn}"` : ''} max="${t}"></label><label>Kis din tak<input type="date" data-rp-t value="${g}"${mn ? ` min="${mn}"` : ''} max="${t}"></label><button type="button" class="rpn-go" data-rp-go="1">Dikhao</button></div>` : ''}
      <div class="rpn-ps">${P.join('')}</div>`;
  }
  const R = () => document.getElementById(root), box = () => R()?.querySelector('.rpn-dd');
  function draw() { const b = box(), c = R()?.querySelector('[data-rp-dt]'); if (b) { b.hidden = !open; b.innerHTML = open ? listHTML() : ''; } if (c) { c.classList.toggle('is-in', open); c.setAttribute('aria-expanded', open); } }
  function shut() { if (!open) return false; open = false; own = false; draw(); onShut(); return true; }
  const drop = () => `<div class="rpn-dd"${open ? '' : ' hidden'}>${open ? listHTML() : ''}</div>`;
  function set(k) { roz(); s.k = k; if (k === 'mon') s.mon = ''; else if (k === 'pmon') s.mon = monPrev(today().slice(0, 7)); else if (k[0] === 'm' && k[1] === ':') s.mon = k.slice(2); else if (!/^[pw]\d$/.test(k)) s.mon = ''; save(); open = false; own = false; draw(); hold(); onChange(); }
  // list khuli ho aur bahar tap ho = sirf list band (neeche wali line us tap se na khule)
  document.addEventListener('click', e => { if (!open || !R()) return; const P = e.composedPath(); if (P.includes(box()) || e.target.closest?.('[data-rp-dt]')) return; shut(); if (P.includes(R())) { hold(); e.preventDefault(); e.stopImmediatePropagation(); } }, true);
  document.addEventListener('click', e => {
    if (!R()) return; const t = e.target.closest?.('[data-rp-dt],[data-rp-per],[data-rp-own],[data-rp-go]'); if (!t || !R().contains(t)) return;
    const d = t.dataset;
    if (d.rpDt) { if (open) shut(); else { open = true; own = false; draw(); } return; }
    if (d.rpPer) { set(d.rpPer); return; }
    if (d.rpOwn) { own = !own; draw(); if (own) box()?.querySelector('.rpn-ow')?.scrollIntoView?.({ block: 'nearest' }); return; }
    const f = box()?.querySelector('[data-rp-f]')?.value, g = box()?.querySelector('[data-rp-t]')?.value, n = today();
    let a = isDay(f) ? f : isDay(g) ? g : n, b = isDay(g) ? g : a; if (a > b) [a, b] = [b, a]; if (a > n) a = n; if (b > n) b = n;   // ulti likhi ho (20 se 5) = 5 se 20
    s.from = s.lf = a; s.to = s.lt = b; s.day = n; set('c');
  });
  onBack(() => !!R() && shut());
  return { range, name, sub, chip, drop, set, base, isOpen: () => open, key: () => s.k, shut, own: (a, b) => { s.from = s.lf = a; s.to = s.lt = b; s.day = today(); set('c'); } };
}

// ---------- line wahin khule (ek waqt ek; screen dobara nahi banti; dabai hui line apni jagah rahe) ----------
export function rowToggle(root, btn, key, openKey, html) {
  const R = document.getElementById(root), row = btn.closest('.rpn-r'); if (!R || !row) return '';
  const y0 = btn.getBoundingClientRect().top, was = R.querySelector('.rpn-r.is-in');
  if (was) { was.classList.remove('is-in'); was.querySelector('.rpn-ox')?.remove(); was.querySelector('.rpn-h')?.setAttribute('aria-expanded', 'false'); }
  const now = openKey === key ? '' : key;
  if (now) { row.classList.add('is-in'); btn.setAttribute('aria-expanded', 'true'); const x = document.createElement('div'); x.className = 'rpn-ox'; x.innerHTML = html(); row.appendChild(x); }
  const dy = btn.getBoundingClientRect().top - y0; if (Math.abs(dy) > 1) window.scrollBy(0, dy);
  hold(); return now;
}
export function rowShut(root) { const R = document.getElementById(root), was = R?.querySelector('.rpn-r.is-in'); if (!was) return false; was.classList.remove('is-in'); was.querySelector('.rpn-ox')?.remove(); was.querySelector('.rpn-h')?.setAttribute('aria-expanded', 'false'); return true; }

// ---------- naye layout ki poori khirki (nx.css .nxd) ----------
export function win(title, mid, top = '', id = 'rpWin') {
  const d = document.getElementById('dialog'), b = document.getElementById('dialogBody'); if (!d || !b) return;
  d.classList.remove('search-dialog'); d.classList.add('full-dialog'); document.getElementById('dialogTitle').textContent = title;
  b.innerHTML = `<div class="nx nxd rpn rpn-w" id="${id}">${top ? `<div class="nx-top">${top}</div>` : ''}<div class="nx-mid"><div class="nx-in">${mid}</div></div></div>`;
  if (!d.open) d.showModal(); hold();   // do tap: doosra tap nayi khirki ki pehli line na khole
}
