// hz-link.js v1.0 (v2.525.0, 17 Dec 2026) — 👥 khate ki screen se mulazim (hazri code) jodo / badlo / hatao.
// Malik: 'mulazim ka hazri khata yahan se bhi jora ja sake · koi bhi khata kisi bhi mulazim se · jo pehle kisi aur se link ho
//   popup aaye, wo unlink ho kar naye khate se jur jaye'.
// Larkon ki list = blueAccess/hzCodes (sirf malik parhta hai — number kabhi screen par nahi, sirf code + naam).
// Jorna WAHI app.js hzKhataLink (ek larka = ek khata; doosre khate ka jor khud hat-ta hai, entries / baqaya wahi). AI nahi.

const S = { ctx: null, L: null, at: 0, err: '', load: null, open: '', q: '', busy: '', mo: null };
const e = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const nk = v => String(v || '').toLowerCase().replace(/[^a-z0-9]+/g, '');

// hzCodes {m: phone->code, nm: phone->naam, x: phone->1 hataya} -> Map(code -> {c, n, gone})
export function codesOf(d) {
  const m = (d && d.m) || {}, nm = (d && d.nm) || {}, x = (d && d.x) || {}, out = new Map();
  for (const ph of Object.keys(m)) {
    const c = Number(m[ph]) || 0; if (!c) continue;
    const gone = !!Number(x[ph]), n = String(nm[ph] || '').trim().slice(0, 40);
    const old = out.get(c); if (old && !old.gone) continue;   // ek code = ek larka (chalu pehle)
    out.set(c, { c, n, gone });
  }
  return out;
}
// hz-cal ki mahine wali list se naam (agar hzCodes mein naam na ho)
function calName(c) {
  try { const C = window.ntHzCal?._t?.S?.cache || {}; for (const k of Object.keys(C)) { const r = C[k]?.r?.[String(c)]; if (r && r.n) return String(r.n).slice(0, 40); } } catch {}
  return '';
}
function nameOf(c) { const x = S.L && S.L.get(Number(c)); return (x && x.n) || calName(c) || ''; }

async function load(force) {
  if (!S.ctx?.cloud?.getHzCodes) return;
  if (!force && S.L && Date.now() - S.at < 10 * 60e3) return;
  if (S.load) return S.load;
  S.load = (async () => {
    try { S.L = codesOf(await S.ctx.cloud.getHzCodes()); S.at = Date.now(); S.err = ''; }
    catch (er) { S.err = /permission/i.test(String(er?.message || er)) ? 'ijazat nahi' : String(er?.message || er).slice(0, 80); }
    finally { S.load = null; }
  })();
  return S.load;
}

// chip ki likhai (app.js chip pehle sirf code dikhata hai — naam yahan se)
export function chipText(c, own) {
  c = Number(c) || 0; const x = S.L && S.L.get(c), n = nameOf(c);
  if (S.L && (!x || x.gone)) return `⚠️ ${c}${n ? ' · ' + n : ''} · hazri mein nahi${own ? ' ▾' : ''}`;
  return `👥 ${c}${n ? ' · ' + n : ''}${own ? ' ▾' : ''}`;
}
function paintChips() {
  for (const b of document.querySelectorAll('#summary [data-hzk-c]')) {
    const c = Number(b.dataset.hzkC) || 0, own = b.tagName === 'BUTTON', t = chipText(c, own);
    if (b.textContent !== t) b.textContent = t;
    const bad = !!(S.L && (!S.L.get(c) || S.L.get(c).gone)); b.classList.toggle('bad', bad);
  }
}

// har render ke baad (app.js hzkKick)
export function kick(ctx) {
  S.ctx = ctx || S.ctx;
  paintChips();
  if (S.open && S.ctx?.sel && S.ctx.sel() !== S.open) close();
  if (S.ctx?.own && (document.querySelector('#summary [data-hzk-c]') || S.open)) load().then(() => { paintChips(); if (S.open) paintList(); });
}

function box() {
  let b = document.getElementById('hzkDrop');
  const sm = document.getElementById('summary');
  if (!b) {
    b = document.createElement('div'); b.id = 'hzkDrop'; b.className = 'hzk-drop';
    b.addEventListener('click', onClick); b.addEventListener('input', onInput);
  }
  if (sm && b.previousElementSibling !== sm) sm.insertAdjacentElement('afterend', b);
  return b;
}
export async function open(pid, ctx) {
  S.ctx = ctx || S.ctx; if (!S.ctx?.own) return;
  if (S.open === pid) { close(); return; }
  S.open = pid; S.q = ''; S.busy = '';
  const b = box(); const p = S.ctx.party(pid);
  b.innerHTML = `<div class="hzk-h"><b>👥 Kis mulazim se jorein?</b><small>${e(p ? p.name : '')}</small><button type="button" class="hzk-x" data-hzk-x="1" aria-label="Band">✕</button></div>
    <label class="hzk-s"><input type="search" data-hzk-q="1" placeholder="🔍 naam ya code" autocomplete="off"></label>
    <div class="hzk-l" data-hzk-l="1"><div class="hzk-e">⏳ larkon ki list aa rahi hai…</div></div><div class="hzk-st" data-hzk-st="1"></div>`;
  b.hidden = false;
  document.addEventListener('pointerdown', outside, true);
  // khata badla / doosri screen = list khud band (render #summary dobara likhta hai)
  try { S.mo && S.mo.disconnect(); const sm = document.getElementById('summary'); if (sm) { S.mo = new MutationObserver(() => { if (!S.open) return; if (!document.querySelector('#summary .kz-l') || (S.ctx?.sel && S.ctx.sel() !== S.open)) close(); }); S.mo.observe(sm, { childList: true }); } } catch {}
  await load(); paintChips(); paintList();
}
export function close() {
  S.open = ''; S.q = ''; S.busy = '';
  try { S.mo && S.mo.disconnect(); } catch {} S.mo = null;
  document.removeEventListener('pointerdown', outside, true);
  const b = document.getElementById('hzkDrop'); if (b) { b.hidden = true; b.innerHTML = ''; }
}
function outside(ev) {
  const b = document.getElementById('hzkDrop'); if (!b || !S.open) return;
  const path = ev.composedPath ? ev.composedPath() : [];
  if (path.includes(b)) return;
  if (path.some(n => n && n.dataset && n.dataset.hzk)) return;   // apna chip / ⋮ ka button khud band / khole
  close();
}
function rows() {
  const P = S.ctx.parties() || [], pid = S.open, me = P.find(p => p.id === pid);
  const byC = new Map(); for (const p of P) if (Number(p.hzc)) byC.set(Number(p.hzc), p);
  const cur = me ? Number(me.hzc) || 0 : 0;
  let L = S.L ? [...S.L.values()].filter(x => !x.gone || x.c === cur) : [];
  if (cur && !L.some(x => x.c === cur)) L.unshift({ c: cur, n: nameOf(cur), gone: true });
  const q = nk(S.q);
  if (q) L = L.filter(x => nk(x.n).includes(q) || String(x.c) === S.q.trim());
  L.sort((a, b) => (b.c === cur) - (a.c === cur) || a.c - b.c);
  return { L, byC, cur, me };
}
function paintList() {
  const b = document.getElementById('hzkDrop'); if (!b || !S.open) return;
  const l = b.querySelector('[data-hzk-l]'), st = b.querySelector('[data-hzk-st]'); if (!l) return;
  if (S.err && !S.L) { l.innerHTML = `<div class="hzk-e">⚠️ Larkon ki list nahi aayi (${e(S.err)}) <button type="button" class="hzk-mini" data-hzk-re="1">🔄 Dobara</button></div>`; return; }
  if (!S.L) { l.innerHTML = '<div class="hzk-e">⏳ larkon ki list aa rahi hai…</div>'; return; }
  const { L, byC, cur } = rows();
  l.innerHTML = L.map(x => {
    const k = byC.get(x.c), mine = x.c === cur;
    const sub = mine ? '✓ yehi khata' : k ? '📒 ' + k.name : x.gone ? 'hazri se hata' : 'koi khata nahi';
    return `<button type="button" class="hzk-r${mine ? ' is-in' : ''}${x.gone ? ' gone' : ''}" data-hzk-pick="${x.c}" ${S.busy ? 'disabled' : ''}><span class="hzk-c">${x.c}</span><b>${e(x.n || 'Code ' + x.c)}</b><small>${e(sub)}</small></button>`;
  }).join('') || `<div class="hzk-e">${S.q ? 'Is naam ka koi larka nahi mila.' : 'Hazri mein abhi koi larka nahi (hazri app juri ho).'}</div>`;
  if (st) st.innerHTML = (S.busy ? `<span class="hzk-b">${e(S.busy)}</span>` : '') + (cur && !S.busy ? `<button type="button" class="hzk-mini hzk-un" data-hzk-un="1">✕ Jor hatao (khata aam ho jayega)</button>` : '');
}
function onInput(ev) { if (ev.target?.dataset?.hzkQ) { S.q = String(ev.target.value || '').slice(0, 40); paintList(); } }
async function onClick(ev) {
  const t = ev.target.closest('button'); if (!t || S.busy) return;
  if (t.dataset.hzkX) { close(); return; }
  if (t.dataset.hzkRe) { S.err = ''; S.L = null; paintList(); await load(true); paintChips(); paintList(); return; }
  if (t.dataset.hzkUn) { await unlink(); return; }
  if (t.dataset.hzkPick) { await pick(Number(t.dataset.hzkPick)); }
}
async function pick(c) {
  const { byC, cur, me } = rows(); if (!me) { close(); return; }
  if (c === cur) { close(); return; }
  const nm = nameOf(c) || 'Code ' + c, other = byC.get(c);
  if (other && other.id !== me.id) {
    const msg = `👥 ${c} · ${nm} pehle "${other.name}" khate se juda hai.\n\nUs khate se hata kar "${me.name}" se jorein?` +
      (cur ? `\n\nIs khate se ${cur} · ${nameOf(cur) || 'Code ' + cur} ka jor bhi hatega.` : '') + `\n\n(dono khaton ki entries aur baqaya wahi rahenge)`;
    if (!confirm(msg)) return;
  } else if (cur && !confirm(`Is khate se ${cur} · ${nameOf(cur) || 'Code ' + cur} hata kar ${c} · ${nm} jorein?`)) return;
  await go(me.id, c, `✅ "${me.name}" ab ${c} · ${nm} ka khata hai`);
}
async function unlink() {
  const { cur, me } = rows(); if (!me || !cur) return;
  if (!confirm(`"${me.name}" se ${cur} · ${nameOf(cur) || 'Code ' + cur} ka jor hatayein?\n\nKhata aur entries wahi rahengi — sirf mulazim ka jor (calendar) hatega.`)) return;
  await go(me.id, 0, `✅ "${me.name}" ab aam khata hai`);
}
async function go(pid, c, ok) {
  S.busy = '⏳ jor rahe hain…'; paintList();
  try { await S.ctx.link(pid, c); close(); S.ctx.notice?.(ok); }
  catch (er) { S.busy = ''; paintList(); const st = document.querySelector('#hzkDrop [data-hzk-st]'); if (st) st.insertAdjacentHTML('afterbegin', `<span class="hzk-b bad">✕ ${e(er?.message || er)}</span>`); }
}

export const _t = { codesOf, chipText, S, rows };
