// hz-cal.js — 📅 LARKE KE KHATE KA MAHINE KA CALENDAR (v2.417.0, 1 Dec 2026)
// Malik (30 Nov): "hazri wale larkon ki hazri un ke khaton ke andar hi show ho · kitna kaam kiya · kitni chhuttiyan · month-wise poora calendar khate ke upar ·
//   chhuttiyan peeli, na aane wala din laal, aadha din neela · khate ki PDF ke andar bhi calendar · neeche calendar ke days count · malik + Full mulazim dekh sakein".
// Data: hzMon/<ym> (PC pc/hz-card.js hazri app ke bluein 'month' se likhta hai — code + naam + har din ka harf, phone number NAHI) · rt = roti se late ke din.
// Khata: party.hzc = larke ka code. Purana mahina nahi aaya = hzCmd 'mon' (PC laata hai). AI nahi.

const esc = x => String(x ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pad2 = n => String(n).padStart(2, '0');
const MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const WD = ['Peer', 'Mng', 'Budh', 'Jum', 'Juma', 'Haf', 'Itw'];   // hafta Peer se
export const ROTI_MAX = 6;   // malik: '6 dafa se zyada roti se late = ghair zimmedar'
// harf -> [naam, rang]
export const MARK = { P: ['aaya', 'g'], L: ['late aaya', 'g'], H: ['aadha din', 'b'], C: ['chutti', 'y'], A: ['nahi aaya', 'r'], O: ['off', 'w'], B: ['dukan band', 'w'], W: ['abhi intezar', 'w'], '-': ['', 'n'] };
export const HEX = { g: '#1f9d55', y: '#e2a400', r: '#d64545', b: '#2f6fdb', w: '#c3c9d4', n: '#ffffff' };
const t12 = v => { const m = String(v || '').match(/^(\d{1,2}):(\d{2})/); if (!m) return ''; const h = Number(m[1]); return `${((h + 11) % 12) + 1}:${m[2]}`; };
const ghante = m => { m = Math.round(Number(m) || 0); return m >= 60 ? `${Math.floor(m / 60)} gh${m % 60 ? ' ' + (m % 60) + ' min' : ''}` : `${m} min`; };
export const ymNow = () => { const d = new Date(); return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}`; };
export const ymAdd = (ym, k) => { let [y, m] = String(ym).split('-').map(Number); m += k; while (m < 1) { m += 12; y -= 1; } while (m > 12) { m -= 12; y += 1; } return `${y}-${pad2(m)}`; };
export const ymLabel = ym => { const [y, m] = String(ym).split('-').map(Number); return `${MON[m - 1] || ''} ${y}`; };
const firstWd = ym => { const [y, m] = ym.split('-').map(Number); return (new Date(Date.UTC(y, m - 1, 1)).getUTCDay() + 6) % 7; };   // 0 = Peer

export function counts(row) {
  const d = String(row?.d || ''), t = Array.isArray(row?.t) ? row.t : [], n = { P: 0, L: 0, H: 0, C: 0, A: 0, O: 0, B: 0, W: 0 };
  for (const ch of d) if (n[ch] !== undefined) n[ch]++;
  return { ...n, aaya: n.P + n.L + n.H, mins: t.reduce((s, x) => s + (Number(x[3]) || 0), 0), late: t.reduce((s, x) => s + (Number(x[4]) || 0), 0) };
}
export function parse(doc) {
  if (!doc || !doc.j) return null;
  let J = null; try { J = JSON.parse(doc.j); } catch { return null; }
  return { days: Number(J.days) || 30, cfg: J.cfg || {}, r: J.r || {}, rt: doc.rt && typeof doc.rt === 'object' ? doc.rt : {}, at: Number(doc.at) || 0 };
}
export const rotiOf = (M, code) => (M && Array.isArray(M.rt[String(code)]) ? M.rt[String(code)].length : 0);
const cntChips = (c, roti) => [['🟢', 'aaya', c.aaya, 'g'], ['⏰', 'late', c.L, 'g'], ['🔵', 'aadha din', c.H, 'b'], ['🟡', 'chutti', c.C, 'y'], ['🔴', 'nahi aaya', c.A, 'r'], ['⚪', 'off / band', c.O + c.B, 'w']]
  .concat(roti ? [['🍽', 'roti late', roti, roti > ROTI_MAX ? 'r' : 'y']] : []);

// ---------- khate ke andar (screen) ----------
const S = { ym: ymNow(), code: 0, cache: {}, subs: {}, asked: {}, sel: 0, ctx: null, min: (() => { try { return localStorage.getItem('sam-hzcal-min') === '1'; } catch { return false; } })() };
function sub(ym) {
  if (S.subs[ym] || !S.ctx?.cloud?.listenHzMon) return;
  S.subs[ym] = S.ctx.cloud.listenHzMon(ym, (d, e) => {
    S.cache[ym] = e ? { err: /permission/i.test(String(e.message || e)) ? 'Calendar ki ijazat nahi' : String(e.message || e) } : d ? parse(d) || { err: 'data kharab' } : { none: 1 };
    if (!e && !d) ask(ym);
    repaint();
  });
  const keys = Object.keys(S.subs); if (keys.length > 4) { const k = keys.find(x => x !== ym && x !== ymNow()); if (k) { try { S.subs[k](); } catch {} delete S.subs[k]; delete S.cache[k]; } }
}
async function ask(ym, force) {
  if (!S.ctx?.ask || !S.ctx.cloud?.hzCmdAdd || (!force && S.asked[ym])) return;
  S.asked[ym] = Date.now();
  try { await S.ctx.cloud.hzCmdAdd('mon', { ym }, S.ctx.by || ''); } catch { S.asked[ym] = 0; }
}
function repaint() { const el = document.querySelector('[data-hz-cal]'); if (el) paint(el); }
export function mount(el, ctx) {
  if (!el) return; S.ctx = ctx || S.ctx;
  const code = Number(el.dataset.hzCal) || 0; if (code !== S.code) { S.code = code; S.sel = 0; }
  sub(S.ym); paint(el);
}
export function paint(el) {
  const code = S.code || Number(el.dataset.hzCal) || 0, M = S.cache[S.ym], row = M && M.r ? M.r[String(code)] : null;
  const head = `<div class="hzc-h"><button type="button" class="hzc-b" data-hzc-nav="-1" aria-label="Pichhla mahina">‹</button><b>📅 ${esc(ymLabel(S.ym))}</b><button type="button" class="hzc-b" data-hzc-nav="1" ${S.ym >= ymNow() ? 'disabled' : ''} aria-label="Agla mahina">›</button>
    <span class="hzc-at">${M && M.at ? '🔄 ' + agoT(M.at) : ''}</span><button type="button" class="hzc-b" data-hzc-ref="1" title="PC se taza">🔄</button><button type="button" class="hzc-b" data-hzc-min="1">${S.min ? '▾' : '▴'}</button></div>`;
  let body;
  if (!M) body = '<div class="hzc-e">⏳ calendar aa raha hai…</div>';
  else if (M.err) body = `<div class="hzc-e">⚠️ ${esc(M.err)}</div>`;
  else if (M.none || !row) body = `<div class="hzc-e">${M.none ? '⏳ Is mahine ka data PC se aa raha hai (server PC on ho to 1-2 min)…' : 'Is mahine is larke ki hazri nahi mili (code ' + esc(code) + ').'}</div>`;
  else {
    const c = counts(row), roti = rotiOf(M, code), T = new Map((row.t || []).map(x => [Number(x[0]), x]));
    const warn = roti > ROTI_MAX ? `<div class="hzc-w">⚠️ GHAIR ZIMMEDAR — roti se ${roti} dafa late (is mahine)</div>` : '';
    const own = row.own ? `<span class="hzc-own">⏰ apni duty ${esc(t12(row.own.s))}–${esc(t12(row.own.e))}</span>` : '';
    let g = WD.map((w, i) => `<span class="hzc-wd${i === 4 ? ' fri' : ''}">${w}</span>`).join('') + '<span class="hzc-x"></span>'.repeat(firstWd(S.ym));
    for (let i = 1; i <= M.days; i++) {
      const ch = row.d[i - 1] || '-', [nm, col] = MARK[ch] || MARK['-'], x = T.get(i);
      g += `<button type="button" class="hzc-d c-${col}${ch === 'L' ? ' late' : ''}${ch === 'W' ? ' wait' : ''}${S.sel === i ? ' is-in' : ''}" data-hzc-d="${i}" title="${i} — ${esc(nm)}"><i>${i}</i>${x && x[1] ? `<small>${esc(t12(x[1]))}</small>` : ''}</button>`;
    }
    let det = '';
    if (S.sel) {
      const ch = row.d[S.sel - 1] || '-', x = T.get(S.sel), [y, m] = S.ym.split('-').map(Number), wd = WD[(new Date(Date.UTC(y, m - 1, S.sel)).getUTCDay() + 6) % 7];
      det = `<div class="hzc-det"><b>${S.sel} ${esc(MON[m - 1].slice(0, 3))} (${wd})</b> · ${esc((MARK[ch] || MARK['-'])[0] || '—')}${x ? ` · aaya ${esc(t12(x[1]))}${x[2] ? ' · gaya ' + esc(t12(x[2])) : ' · gaya nahi likha'}${Number(x[3]) ? ' · ' + ghante(x[3]) + ' kaam' : ''}${Number(x[4]) ? ' · ' + x[4] + ' min late' : ''}` : ''}${M.rt[String(code)]?.includes(pad2(S.sel)) ? ' · 🍽 roti se late' : ''}</div>`;
    }
    body = `${warn}${S.min ? '' : `<div class="hzc-g">${g}</div>${det}`}<div class="hzc-n">${cntChips(c, roti).map(([i, t, n, col]) => `<span class="hzc-k k-${col}">${i} ${t} <b>${n}</b></span>`).join('')}<span class="hzc-k">⏱ <b>${esc(ghante(c.mins))}</b> kaam</span>${c.late ? `<span class="hzc-k">⏰ ${esc(ghante(c.late))} late kul</span>` : ''}${own}</div>`;
  }
  el.innerHTML = `<div class="hzc">${head}${body}</div>`;
  el.onclick = onClick;
}
const agoT = t => { const s = Math.max(0, Math.round((Date.now() - Number(t)) / 1000)); return s < 90 ? 'abhi' : s < 5400 ? Math.round(s / 60) + ' min' : s < 172800 ? Math.round(s / 3600) + ' gh' : Math.round(s / 86400) + ' din'; };
function onClick(e) {
  const b = e.target.closest('button'); if (!b) return; e.stopPropagation();
  const el = e.currentTarget;
  if (b.dataset.hzcNav) { const n = ymAdd(S.ym, Number(b.dataset.hzcNav)); if (n > ymNow()) return; S.ym = n; S.sel = 0; sub(n); paint(el); return; }
  if (b.dataset.hzcRef) { ask(S.ym, true); b.textContent = '⏳'; return; }
  if (b.dataset.hzcMin) { S.min = !S.min; try { localStorage.setItem('sam-hzcal-min', S.min ? '1' : '0'); } catch {} paint(el); return; }
  if (b.dataset.hzcD) { const i = Number(b.dataset.hzcD); S.sel = S.sel === i ? 0 : i; paint(el); }
}

// ---------- khate ki PDF ke liye (jo mahina screen par khula hai) ----------
// .pdf-cal: pdf-export textPdf data-cal se rangeen khane banata hai; HTML (inline style) preview / canvas raaste ke liye. Table / img NAHI (khata PDF ka tez raasta).
export function pdfHTML(code) {
  code = Number(code) || S.code; const M = S.cache[S.ym], row = M && M.r ? M.r[String(code)] : null; if (!row) return '';
  const c = counts(row), roti = rotiOf(M, code), title = `Hazri — ${ymLabel(S.ym)}`;
  const cnt = cntChips(c, roti).map(([, t, n, col]) => [t, n, HEX[col] === '#ffffff' ? '#888888' : HEX[col]]).concat([['kaam', ghante(c.mins), '#13285a']]);
  const data = { t: title, w0: firstWd(S.ym), days: M.days, d: row.d, cnt, warn: roti > ROTI_MAX ? `GHAIR ZIMMEDAR — roti se ${roti} dafa late` : '' };
  let g = WD.map(w => `<div style="font-size:10px;font-weight:700;color:#556;text-align:center">${w}</div>`).join('') + '<div></div>'.repeat(data.w0);
  for (let i = 1; i <= M.days; i++) { const col = HEX[(MARK[row.d[i - 1]] || MARK['-'])[1]]; g += `<div style="background:${col};color:${col === '#ffffff' || col === '#c3c9d4' ? '#223' : '#fff'};border:1px solid #dde;border-radius:4px;text-align:center;font-size:11px;font-weight:700;padding:3px 0">${i}</div>`; }
  return `<div class="pdf-cal" data-cal="${esc(JSON.stringify(data))}" style="margin:6px 0 10px"><div style="font-weight:800;margin-bottom:4px">📅 ${esc(title)}</div>${data.warn ? `<div style="color:#b42332;font-weight:800">⚠️ ${esc(data.warn)}</div>` : ''}<div style="display:grid;grid-template-columns:repeat(7,1fr);gap:3px;max-width:420px">${g}</div><div style="font-size:11px;margin-top:4px">${cnt.map(([t, n, h]) => `<span style="color:${h};font-weight:700;margin-right:10px">${esc(t)}: ${esc(n)}</span>`).join('')}</div></div>`;
}
export const _t = { counts, parse, ymAdd, firstWd, rotiOf, S };
