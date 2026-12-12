// pack-report.js — v1.0 (app v2.487.0, 12 Dec 2026): 📦 PACKING REPORT
// malik: 'mujhe ek report chahiye — jo transfer note bante hain, godam-wise · Godam 2 ke packets ki report, daily kitne packet pack ho rahe hain ·
//   har transfer note ke neeche packet likhe hote hain' + plan OK.
// Data: WAHI transfer notes (pos-stock stockPackNotes = tcAll + line.pk; 14 din se purane app note ka pk = cloud.getTransferJobs ek dafa) — naya data / PC kaam nahi.
//   Packet us din mein jis din note BANA (mil gaya tick ke din nahi); cancel + 'sirf hisaab' note nahi; sirf packet wali lines (line.pk).
// Screen: apni <dialog id=pkrDlg class=sld-dlg> (stock ledger wala dhancha / CSS; phone back = ek qadam, window.ntPkrClose). Upar godam ka EK chip (neeche list) + din ⋮;
//   saamne din-war patli lines (tap = us din ke note + packet), neeche kul + item-war jor; 📄 PDF (kholo + bhejo) · 🖨 Thermal (khataPrints k 'txt'). CAP stock.packrep (OPT_IN). AI nahi.
let C = null;
const S = { g: 0, rng: '7', f: '', t: '', open: new Set(), menu: '', old: [], oldKey: '', load: false, pr: '', it: false };
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const p2 = n => String(n).padStart(2, '0'), dk = d => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
const num = n => { n = Math.round((Number(n) || 0) * 1000) / 1000; return Math.abs(n - Math.round(n)) < 0.0005 ? new Intl.NumberFormat('en-PK').format(Math.round(n)) : String(n); };
const dmy = s => String(s || '').split('-').reverse().join('-');
const MN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], DN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const clock = at => { const d = new Date(at); let h = d.getHours(); const a = h >= 12 ? 'pm' : 'am'; h = h % 12 || 12; return `${h}:${p2(d.getMinutes())} ${a}`; };
const dayLab = k => { const d = new Date(k + 'T12:00:00'), n = new Date(), y = new Date(); y.setDate(y.getDate() - 1); return (k === dk(n) ? 'Aaj · ' : k === dk(y) ? 'Kal · ' : '') + `${DN[d.getDay()]} ${d.getDate()} ${MN[d.getMonth()]}`; };
const zLab = (z, nm) => String(nm || '').trim() || (z < 1 ? num(Math.round(z * 1000)) + ' gm' : num(z) + ' kg');
const dlg = () => document.getElementById('pkrDlg');
const RNG = [['0', 'Aaj'], ['1', 'Kal'], ['7', '7 din'], ['30', '30 din'], ['m', 'Is mahine'], ['c', '🗓 Apni tareekh']];
function span() {
  const n = new Date(), a = new Date(n), b = new Date(n);
  if (S.rng === 'c' && S.f && S.t) return S.f <= S.t ? [S.f, S.t] : [S.t, S.f];
  if (S.rng === '1') { a.setDate(a.getDate() - 1); b.setDate(b.getDate() - 1); }
  else if (S.rng === '7') a.setDate(a.getDate() - 6);
  else if (S.rng === '30') a.setDate(a.getDate() - 29);
  else if (S.rng === 'm') a.setDate(1);
  return [dk(a), dk(b)];
}
const ms = () => { const [f, t] = span(); const hi = new Date(t + 'T00:00:00'); hi.setDate(hi.getDate() + 1); return [new Date(f + 'T00:00:00').getTime(), hi.getTime()]; };
const rngLab = () => { const [f, t] = span(); return S.rng === 'c' ? `${dmy(f)} se ${dmy(t)}` : (RNG.find(x => x[0] === S.rng) || RNG[2])[1]; };
const godams = () => { try { return (C.godams() || []).filter(g => g && g.id > 0); } catch { return []; } };
const gName = id => (godams().find(g => Number(g.id) === Number(id)) || {}).name || 'Godam';
function gDefault() { const G = godams(); let s = 0; try { s = Number(localStorage.getItem('sam-pkr-g')) || 0; } catch {} if (s && G.some(g => g.id === s)) return s;
  return (G.find(g => /godam\s*2/i.test(g.name)) || G.find(g => /godam/i.test(g.name)) || G[0] || { id: 0 }).id; }

// ---- hisaab (sirf notes se) ----
export function build(notes, g) {
  const days = new Map(), items = new Map(), sizes = new Map(); let pk = 0, nn = 0;
  const add = (M, z, nm, n) => { const k = String(z); const o = M.get(k) || { z, nm: zLab(z, nm), n: 0 }; o.n += n; M.set(k, o); };
  for (const t of notes || []) {
    if (Number(t.from) !== Number(g) || !(t.lines || []).length) continue;
    const k = dk(new Date(t.at)), D = days.get(k) || { k, pk: 0, notes: [], sz: new Map() }; let tp = 0;
    for (const l of t.lines) { tp += l.n; add(D.sz, l.z, l.nm, l.n); add(sizes, l.z, l.nm, l.n);
      const ik = String(l.itemId), I = items.get(ik) || { name: l.name, pk: 0, sz: new Map() }; I.pk += l.n; add(I.sz, l.z, l.nm, l.n); items.set(ik, I); }
    D.pk += tp; D.notes.push({ ...t, pk: tp }); days.set(k, D); pk += tp; nn++;
  }
  const szL = M => [...M.values()].sort((a, b) => a.z - b.z);
  return { pk, nn, sizes: szL(sizes), days: [...days.values()].sort((a, b) => b.k.localeCompare(a.k)).map(D => ({ ...D, sz: szL(D.sz), notes: D.notes.sort((a, b) => b.at - a.at) })),
    items: [...items.values()].map(I => ({ ...I, sz: szL(I.sz) })).sort((a, b) => b.pk - a.pk || String(a.name).localeCompare(String(b.name))) };
}
const szTxt = L => L.map(s => `${s.nm} ×${num(s.n)}`).join(' · ');
function data() { const [lo, hi] = ms(); let N = []; try { N = C.notes(lo, hi, S.old) || []; } catch (e) { console.warn('pack', e); } return build(N, S.g); }
async function oldLoad() {   // 13 din se purane app note ke packet (transferJobs) — ek dafa fi arsa
  const [lo, hi] = ms(), key = lo + '|' + hi; if (S.oldKey === key || !(lo < Date.now() - 13 * 864e5) || !C.cloud?.getTransferJobs) return;
  S.oldKey = key; S.load = true; paint();
  try { const L = await C.cloud.getTransferJobs(lo, hi); if (S.oldKey === key) S.old = Array.isArray(L) ? L : []; } catch (e) { console.warn('pack old', e); }
  S.load = false; if (dlg()?.open) paint();
}

// ---- screen ----
const CSS = `.pkr-top{flex:none;display:flex;gap:6px;align-items:center;padding:6px 10px;background:#e8eefb;border-bottom:1px solid #d5def0}
html body dialog.sld-dlg .pkr-top button{min-height:32px!important;height:32px;padding:0 12px!important;border-radius:999px!important;border:1px solid #c9d5ee!important;background:linear-gradient(180deg,#fff,#eef3fc)!important;color:#243f77!important;font-weight:800;font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:60%}
html body dialog.sld-dlg .pkr-top button.is-in{background:linear-gradient(135deg,#2c57b8,#1d3f8f)!important;color:#fff!important}
.pkr-glist{display:grid;grid-template-columns:minmax(0,1fr);gap:4px}
html body dialog.sld-dlg .pkr-glist button{min-height:36px!important;padding:4px 12px!important;border-radius:11px!important;border:1px solid #d5def0!important;background:#fff!important;color:#1b2b4b!important;font-weight:800;font-size:14px;text-align:left}
html body dialog.sld-dlg .pkr-glist button.is-in{background:#e8eefb!important;border-color:#2c57b8!important;color:#1d3f8f!important}
.pkr-tot{margin:8px 10px 4px;padding:8px 12px;border-radius:14px;background:linear-gradient(135deg,#243f77,#1d3160);color:#fff}
.pkr-tot b{font-size:22px;font-weight:900}.pkr-tot span{font-size:13px;opacity:.9;margin-left:6px}.pkr-tot small{display:block;font-size:13px;opacity:.92;margin-top:2px;line-height:1.35}
.pkr-day{margin:5px 10px;border:1px solid #d5def0;border-radius:12px;background:#fff;overflow:hidden}
html body dialog.sld-dlg button.pkr-dh{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:2px 8px;width:100%;min-height:0!important;padding:7px 11px!important;border:0!important;border-radius:0!important;background:#fff!important;color:#1b2b4b!important;text-align:left}
.pkr-dh b{font-size:15px;font-weight:900}.pkr-dh em{font-style:normal;font-weight:900;font-size:15px;color:#1d3f8f;white-space:nowrap}.pkr-dh small{grid-column:1/-1;font-size:12.5px;color:#4a5b7d;font-weight:600;line-height:1.3}
.pkr-day.is-in button.pkr-dh{background:#eef3fc!important}
.pkr-n{padding:6px 11px;border-top:1px dashed #d5def0}.pkr-nh{display:flex;justify-content:space-between;gap:8px;font-size:13.5px;font-weight:800;color:#243f77}.pkr-nh i{font-style:normal;white-space:nowrap}
.pkr-n small{display:block;font-size:12px;color:#5a6a8a}.pkr-l{display:flex;justify-content:space-between;gap:8px;font-size:13.5px;padding:2px 0 2px 8px}.pkr-l b{white-space:nowrap;font-weight:800}
.pkr-sec{margin:10px 10px 4px;font-size:13px;font-weight:900;color:#243f77}
html body dialog.sld-dlg button.pkr-secb{margin:10px 10px 4px;min-height:32px!important;padding:2px 12px!important;border-radius:999px!important;border:1px solid #c9d5ee!important;background:#fff!important;color:#243f77!important;font-weight:800;font-size:13px}
.pkr-it{margin:3px 10px;padding:5px 11px;border:1px solid #e1e8f5;border-radius:10px;background:#fff;display:grid;grid-template-columns:minmax(0,1fr) auto;gap:0 8px}.pkr-it b{font-size:13.5px;font-weight:800}.pkr-it em{font-style:normal;font-weight:900;color:#1d3f8f}.pkr-it small{grid-column:1/-1;font-size:12px;color:#5a6a8a}
.pkr-none{margin:22px 14px;text-align:center;color:#5a6a8a;font-size:14px;font-weight:700}.pkr-ft{margin:10px 12px 16px;font-size:12px;color:#6a7896;line-height:1.4}`;
function dayHTML(D) {
  const on = S.open.has(D.k);
  return `<section class="pkr-day${on ? ' is-in' : ''}"><button type="button" class="pkr-dh" data-pkr-day="${D.k}"><b>${esc(dayLab(D.k))}</b><em>📦 ${num(D.pk)} ${on ? '▴' : '▾'}</em><small>${D.notes.length} note · ${esc(szTxt(D.sz))}</small></button>
    ${on ? D.notes.map(t => `<div class="pkr-n"><div class="pkr-nh"><span>TN ${esc(t.no || '—')} · ${esc(clock(t.at))}</span><i>📦 ${num(t.pk)}</i></div><small>👤 ${esc(t.by || '—')} · ➜ ${esc(gName(t.to))}</small>${t.lines.map(l => `<div class="pkr-l"><span>${esc(l.name)}</span><b>${esc(zLab(l.z, l.nm))} × ${num(l.n)}</b></div>`).join('')}</div>`).join('') : ''}</section>`;
}
function html() {
  const R = data(), G = godams();
  const hd = `<div class="sld-hd"><button type="button" class="cl" data-pkr-back="1" aria-label="Wapas">‹</button><div class="sld-ti"><b>📦 Packing report</b><small>Transfer notes ke packet · din-war</small></div></div>`;
  const top = `<div class="pkr-top"><button type="button" class="${S.menu === 'g' ? 'is-in' : ''}" data-pkr-menu="g">🏬 ${esc(gName(S.g))} ▾</button><button type="button" class="${S.menu === 'd' ? 'is-in' : ''}" data-pkr-menu="d">📅 ${esc(rngLab())} ▾</button></div>`;
  const [f, t] = span();
  const menu = S.menu === 'g' ? `<div class="sld-menu"><div class="pkr-glist">${G.map(g => `<button type="button" class="${g.id === S.g ? 'is-in' : ''}" data-pkr-g="${g.id}">${g.id === S.g ? '✓ ' : ''}🏬 ${esc(g.name)}</button>`).join('')}</div></div>`
    : S.menu === 'd' ? `<div class="sld-menu"><div class="sld-chips">${RNG.map(([k, l]) => `<button type="button" class="${S.rng === k ? 'is-in' : ''}" data-pkr-rng="${k}">${l}</button>`).join('')}</div>${S.rng === 'c' ? `<div class="sld-dates"><input type="date" data-pkr-f value="${esc(S.f || f)}"><span>se</span><input type="date" data-pkr-t value="${esc(S.t || t)}"><button type="button" class="is-in" data-pkr-go="1">✓ Dikhao</button></div>` : ''}</div>` : '';
  let body;
  if (!R.nn) body = `<p class="pkr-none">${S.load ? '⏳ Purane note aa rahe hain…' : `📦 ${esc(gName(S.g))} se is arse mein packet wala koi transfer note nahi bana`}</p>`;
  else body = `<div class="pkr-tot"><b>📦 ${num(R.pk)}</b><span>packet · ${R.nn} note · ${R.days.length} din</span><small>${esc(szTxt(R.sizes))}</small></div>
    ${S.load ? '<p class="pkr-ft">⏳ Purane note ke packet aa rahe hain…</p>' : ''}${R.days.map(dayHTML).join('')}
    <button type="button" class="pkr-secb" data-pkr-it="1">🧾 Item-war jor (${R.items.length}) ${S.it ? '▴' : '▾'}</button>
    ${S.it ? R.items.map(I => `<div class="pkr-it"><b>${esc(I.name)}</b><em>📦 ${num(I.pk)}</em><small>${esc(szTxt(I.sz))}</small></div>`).join('') : ''}`;
  const foot = R.nn ? `<div class="sld-ftb"><div class="sld-acts"><button type="button" data-pkr-pdf="1">📄 PDF</button><button type="button" data-pkr-th="1">${S.pr || '🖨 Thermal'}</button></div></div>` : '';
  return hd + top + menu + `<div class="sld-scroll">${body}<p class="pkr-ft">Packet us din ginay gaye jis din note bana · cancel aur "sirf hisaab" note nahi · sirf packet wali lines.</p></div>` + foot;
}
function paint() { const d = dlg(); if (!d) return; const y = d.querySelector('.sld-scroll')?.scrollTop || 0; d.innerHTML = html(); const sc = d.querySelector('.sld-scroll'); if (sc && y) sc.scrollTop = y; }

// ---- PDF / thermal ----
export function pdfHTML(R, g, lab) {
  const r = 'style="text-align:right"';
  return `<h1>Packing report — ${esc(g)}</h1><p>${esc(lab)} · kul ${num(R.pk)} packet · ${R.nn} note · ${esc(szTxt(R.sizes))}</p>
<h2>Din-war</h2><table><thead><tr><th>Din</th><th ${r}>Note</th><th ${r}>Packet</th><th>Size-war</th></tr></thead><tbody>${R.days.map(D => `<tr><td>${esc(dayLab(D.k))}</td><td ${r}>${D.notes.length}</td><td ${r}><b>${num(D.pk)}</b></td><td>${esc(szTxt(D.sz))}</td></tr>`).join('')}<tr><td><b>Kul</b></td><td ${r}><b>${R.nn}</b></td><td ${r}><b>${num(R.pk)}</b></td><td>${esc(szTxt(R.sizes))}</td></tr></tbody></table>
<h2>Note-war</h2><table><thead><tr><th>Din</th><th>TN</th><th>Kis ne</th><th>Item</th><th>Packet</th><th ${r}>Tadad</th></tr></thead><tbody>${R.days.map(D => D.notes.map(t => t.lines.map((l, i) => `<tr><td>${i ? '' : esc(dmy(D.k).slice(0, 5) + ' ' + clock(t.at))}</td><td>${i ? '' : esc(t.no || '')}</td><td>${i ? '' : esc(t.by || '')}</td><td>${esc(l.name)}</td><td>${esc(zLab(l.z, l.nm))}</td><td ${r}>${num(l.n)}</td></tr>`).join('')).join('')).join('')}</tbody></table>
<h2>Item-war jor</h2><table><thead><tr><th>Item</th><th ${r}>Packet</th><th>Size-war</th></tr></thead><tbody>${R.items.map(I => `<tr><td>${esc(I.name)}</td><td ${r}><b>${num(I.pk)}</b></td><td>${esc(szTxt(I.sz))}</td></tr>`).join('')}</tbody></table>`;
}
export function slipText(R, g, lab) {
  const L = ['*PACKING REPORT*', g, lab, '', `*Kul: ${num(R.pk)} packet (${R.nn} note)*`, ...R.sizes.map(s => `  ${s.nm} x ${num(s.n)}`)];
  const full = R.days.length <= 2;
  for (const D of R.days) { L.push('', `*${dayLab(D.k)}: ${num(D.pk)} pkt (${D.notes.length} note)*`);
    if (full) for (const t of D.notes) { L.push(`TN ${t.no || '-'} ${clock(t.at)} ${String(t.by || '').slice(0, 14)}`); for (const l of t.lines) L.push(`  ${String(l.name).slice(0, 24)}`, `     ${zLab(l.z, l.nm)} x ${num(l.n)}`); }
    else for (const s of D.sz) L.push(`  ${s.nm} x ${num(s.n)}`); }
  if (!full) { L.push('', '*Item-war*'); for (const I of R.items.slice(0, 60)) L.push(`${String(I.name).slice(0, 30)}`, `     ${num(I.pk)} pkt`); }
  return L.join('\n');
}
async function thGo(R) {
  const txt = slipText(R, gName(S.g), rngLab()), n = txt.split('\n').length;
  if (!confirm(n > 60 ? `Thermal par ${n} lines chhapengi (kaghaz zyada lagega) — chhapein?` : 'Dukan ke thermal printer par report chhapein?')) return;
  S.pr = '⏳'; paint();
  const end = t => { S.pr = t; paint(); setTimeout(() => { S.pr = ''; if (dlg()?.open) paint(); }, 3000); };
  try {
    const id = await C.cloud.requestKhataPrint({ j: JSON.stringify({ k: 'txt', t: 'PACKING REPORT', x: txt }), name: ('Packing report ' + gName(S.g)).slice(0, 80), byName: C.name() });
    let done = false; const u = C.cloud.watchKhataPrint?.(id, x => { const s = x?.status; if (!s || s === 'new' || done) return; done = true; try { u?.(); } catch {} C.notice(s === 'done' ? '🖨 Report chhap gayi' : '✕ Nahi chhapi: ' + (x.err || s)); end(s === 'done' ? '✅' : '✕'); });
    setTimeout(() => { if (done) return; done = true; try { u?.(); } catch {} C.notice('⚠️ 45 s mein PC ka jawab nahi aaya — shop PC chal raha hai?'); end('⚠️'); }, 45000);
  } catch (e) { C.notice('❌ Print nahi gaya: ' + (e?.message || e)); end('✕'); }
}
function onClick(e) {
  const t = e.target.closest?.('#pkrDlg [data-pkr-back],#pkrDlg [data-pkr-menu],#pkrDlg [data-pkr-g],#pkrDlg [data-pkr-rng],#pkrDlg [data-pkr-go],#pkrDlg [data-pkr-day],#pkrDlg [data-pkr-it],#pkrDlg [data-pkr-pdf],#pkrDlg [data-pkr-th]'); if (!t || !C) return;
  const d = t.dataset;
  if (d.pkrBack) { window.ntPkrClose(); return; }
  if (d.pkrMenu) { S.menu = S.menu === d.pkrMenu ? '' : d.pkrMenu; paint(); return; }
  if (d.pkrG) { S.g = Number(d.pkrG) || 0; try { localStorage.setItem('sam-pkr-g', String(S.g)); } catch {} S.menu = ''; S.open.clear(); paint(); return; }
  if (d.pkrRng) { S.rng = d.pkrRng; if (S.rng === 'c') { const [f, t2] = span(); S.f = S.f || f; S.t = S.t || t2; paint(); return; } S.menu = ''; S.open.clear(); paint(); oldLoad(); return; }
  if (d.pkrGo) { const f = dlg()?.querySelector('[data-pkr-f]')?.value, t2 = dlg()?.querySelector('[data-pkr-t]')?.value; if (!/^2\d{3}-\d\d-\d\d$/.test(f || '') || !/^2\d{3}-\d\d-\d\d$/.test(t2 || '')) { C.notice('Dono tareekh poori likhein'); return; } S.f = f; S.t = t2; S.menu = ''; S.open.clear(); paint(); oldLoad(); return; }
  if (d.pkrDay) { S.open.has(d.pkrDay) ? S.open.delete(d.pkrDay) : S.open.add(d.pkrDay); paint(); return; }
  if (d.pkrIt) { S.it = !S.it; paint(); return; }
  const R = data(); if (!R.nn) return;
  if (d.pkrPdf) { if (!C.pdf) { C.notice('PDF abhi tayyar nahi'); return; } dlg()?.close(); C.pdf(pdfHTML(R, gName(S.g), rngLab()), 'Packing-report-' + gName(S.g).replace(/\s+/g, '-')); return; }
  if (d.pkrTh) { if (!S.pr) thGo(R); return; }
}
export function pkrOpen(ctx) {
  C = ctx;
  if (!C.owner() && !C.can('stock.packrep')) { C.notice('📦 Packing report ki ijazat nahi — malik se kahein'); return; }
  if (!pkrOpen.on) { pkrOpen.on = true; document.addEventListener('click', onClick);
    const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
    window.ntPkrClose = () => { const d = dlg(); if (!d || !d.open) return false; if (S.menu) { S.menu = ''; paint(); return true; } d.close(); return true; }; }
  let d = dlg();
  if (!d) { d = document.createElement('dialog'); d.id = 'pkrDlg'; d.className = 'sld-dlg'; document.body.appendChild(d);
    d.addEventListener('cancel', e => { if (S.menu) { e.preventDefault(); window.ntPkrClose(); } }); }
  if (!S.g || !godams().some(g => g.id === S.g)) S.g = gDefault();
  S.menu = ''; S.pr = ''; S.open = new Set([dk(new Date())]);
  paint(); if (!d.open) d.showModal(); oldLoad();
}
export const _t = { S, span, build, zLab };
