// nx-ic.js — v2.594.0: naye layout (Transfer notes · Rack bharo) ke saaf icon + chhote hisse. Emoji nahi — ek jaisi lakeer wale SVG.
// Naya layout wali kisi aur screen ko bhi yehi icon / ghera / tadad chahiye to yahin se lo (nx.css mein .nx- classes).
const D = {
  search: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>',
  cam: '<path d="M4 8.5h3.2L9 6h6l1.8 2.5H20a1 1 0 0 1 1 1V18a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9.5a1 1 0 0 1 1-1z"/><circle cx="12" cy="13.5" r="3.3"/>',
  mic: '<rect x="9" y="3.5" width="6" height="10.5" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3"/>',
  prn: '<path d="M7 9V4h10v5M7 17H5a1.5 1.5 0 0 1-1.5-1.5V11A2 2 0 0 1 5.5 9h13a2 2 0 0 1 2 2v4.500A1.5 1.5 0 0 1 19 17h-2"/><rect x="7" y="14" width="10" height="6.5"/>',
  tag: '<path d="M4 6v12M7.5 6v12M11 6v12M14 6v12M17 6v12M20 6v12"/>',
  pen: '<path d="M4 20l1-4.200L16.5 4.300a1.8 1.8 0 0 1 2.6 0l.6.6a1.8 1.8 0 0 1 0 2.600L8.2 19 4 20z"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  swap: '<path d="M7 8h12l-3-3M17 16H5l3 3"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  ok: '<path d="M5 12.500l4.5 4.500L19 7.5"/>',
  dn: '<path d="M6 9.500l6 6 6-6"/>',
  bin: '<path d="M5 7h14M10 7V4.500h4V7M7 7l1 13h8l1-13"/>',
  all: '<path d="M12 4v11M7 11l5 5 5-5M5 20h14"/>',
  clock: '<circle cx="12" cy="12" r="8"/><path d="M12 7.500V12l3 2"/>',
  note: '<path d="M6 4h9l4 4v12H6z"/><path d="M9.5 11h6M9.5 15h6"/>',
  copy: '<rect x="8" y="8" width="11" height="12" rx="2"/><path d="M5 16V6a2 2 0 0 1 2-2h8"/>',
  list: '<path d="M4 7h16M4 12h10M4 17h7"/>',
  zero: '<ellipse cx="12" cy="12" rx="5.5" ry="8"/>',
  gear: '<path d="M5 7h8M17 7h2M5 12h2M11 12h8M5 17h9M18 17h1"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="16" cy="17" r="2"/>',
  lock: '<rect x="5.5" y="11" width="13" height="9" rx="2"/><path d="M8.5 11V8a3.5 3.5 0 0 1 7 0v3"/>',
  ban: '<circle cx="12" cy="12" r="8"/><path d="M6.5 6.500l11 11"/>',
  cart: '<path d="M4 5h2.500l2 10.500h9L20 8H7.5"/><circle cx="10" cy="19" r="1.3"/><circle cx="16.5" cy="19" r="1.3"/>',
  box: '<path d="M4 8l8-4 8 4v8l-8 4-8-4V8z"/><path d="M4 8l8 4 8-4M12 12v8"/>',
  rack: '<path d="M5 4v16M19 4v16M5 9h14M5 15h14"/>',
  warn: '<path d="M12 4.500L21 19.500H3z"/><path d="M12 10.500v4M12 17v.01"/>',
};
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const nxHas = n => !!D[n];
export const nxIc = (n, s = 22, w = 2) => `<svg class="nx-i" aria-hidden="true" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round">${D[n] || ''}</svg>`;
// "NOOR TRADERS" -> "Noor Traders" (jo naam pehle se theek likha ho wo waise hi)
export const nxNm = s => { const t = String(s ?? '').trim(); return /[a-z]/.test(t) ? t : t.toLowerCase().replace(/(^|[\s(.-])([a-z])/g, (m, a, b) => a + b.toUpperCase()); };
// jagah ka gol nishan: Godam 2 = sunehri "2" · dukan = laal "NT" · bina number wala godam = pehle do harf
export function nxRing(name, shop, size = '') {
  const t = String(name ?? '').trim(), d = !shop && t.match(/(\d{1,2})\s*$/), ini = t.split(/\s+/).filter(Boolean).slice(0, 2).map(x => x[0]).join('').toUpperCase();
  return `<span class="nx-ring${shop ? ' nt' : ''}${size ? ' ' + size : ''}${d ? '' : ' tx'}" aria-hidden="true">${esc(d ? d[1] : ini || '?')}</span>`;
}
// tadad: [[10,'ctn'],[4,'pcs'],[16,'packet']] -> bari raqam, chhota lafz ("0 pcs" sirf jab sab 0)
export function nxQty(parts, num) {
  const P = parts.filter(([v]) => Math.abs(Number(v) || 0) > 1e-9), L = P.length ? P : [[0, (parts[parts.length - 1] || [0, 'pcs'])[1]]];
  return L.map(([v, u]) => `${esc(num ? num(v) : v)}<small> ${esc(u)}</small>`).join('<i> + </i>');
}
// bacha hua % ka gol dabba (0 = laal bhara · 30 tak narangi · baqi neela · pata nahi = –)
export function nxDonut(p) {
  if (p == null) return '<span class="nx-don no" aria-hidden="true">–</span>';
  if (p <= 0) return '<span class="nx-don zr">0</span>';
  const C = 111.84, v = Math.min(100, p);
  return `<span class="nx-don${p <= 30 ? ' lo' : ''}"><svg aria-hidden="true" viewBox="0 0 40 40" fill="none"><circle class="a" cx="20" cy="20" r="17.8"/><circle class="b" cx="20" cy="20" r="17.8" stroke-dasharray="${(C * v / 100).toFixed(1)} ${C}" transform="rotate(-90 20 20)"/></svg><b>${Math.min(999, Math.round(p))}%</b></span>`;
}
// search ki patti (icon + khana + mic + scan)
export function nxSearch({ attr, ph, val = '', mic = '', cam = '' }) {
  return `<div class="nx-sb">${nxIc('search', 22)}<input type="search" ${attr} placeholder="${esc(ph)}" aria-label="${esc(ph)}" value="${esc(val)}" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search">${mic ? `<button type="button" class="nx-sbt" ${mic} aria-label="Bol kar dhoondo" title="Bol kar dhoondo">${nxIc('mic', 24)}</button>` : ''}${cam ? `<button type="button" class="nx-sbt cam" ${cam} aria-label="Scan karo" title="Scan karo">${nxIc('cam', 24)}</button>` : ''}</div>`;
}
// 🧹 purane jumlon se emoji hatao (wajah waghera naye layout mein saadi likhai)
export const nxPlain = s => String(s ?? '').replace(/[\p{Extended_Pictographic}\uFE0F\u200D☐☑✓✕]/gu, '').replace(/\s{2,}/g, ' ').trim();
// keyboard khule to khirki us ke upar rahe (--nxkb = keyboard ki oonchai, khirki ke apne px mein)
export function nxKeyboard(el) {
  const v = window.visualViewport; if (!v || !el || el._nxkb) return; el._nxkb = 1;
  const f = () => { if (!el.isConnected) { v.removeEventListener('resize', f); v.removeEventListener('scroll', f); return; }
    const z = el.getBoundingClientRect().width / (el.offsetWidth || 1) || 1, gap = Math.max(0, window.innerHeight - v.height - v.offsetTop); el.style.setProperty('--nxkb', (gap > 80 ? Math.round(gap / z) : 0) + 'px'); };
  v.addEventListener('resize', f); v.addEventListener('scroll', f); f();
}
