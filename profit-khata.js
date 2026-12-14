// profit-khata.js — v1.0 (app v2.510.0, 14 Dec 2026): 💰 PROFIT KHATA (sirf malik)
// malik: "harcha account ka paisa profit se minus · aik alehda account profit ka — auto profit aaye aur harcha minus · daily 7 bje tak ka profit,
//   us din ka harcha minus · sab auto · pura account jaise · monthly daily weekly apni tareekh" + "Only malik — mulazim ko kahin bhi nahi".
// Nafa: blueAccess/profitBook {d: {<din>: {p, s, n, a}}, h} — PC raat-report v3.1 roz 7 bje (din = kal 7 bje se aaj 7 bje tak ke POS bill;
//   nafa = andaza, WAHI jo raat ki report: bill − POS COGS, warna line × khareed rate) · paisa. Pichhle 2 mahine PC khud bharta hai.
// Kharcha: app ki entries — app.js kharchaRows (kharcha khate ki entries ka asar + purani 'expense' / transfer se kharcha) — ek jagah.
// Sirf HISAAB — POS / kisi khate mein koi entry / voucher nahi banta. blueAccess = rules mein sirf malik. AI nahi.
let C = null;
const S = { rng: 'm', f: '', t: '', q: '', dd: false, menu: false, pr: '' };
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const p2 = n => String(n).padStart(2, '0'), dk = d => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
const MN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const n0 = v => Math.round((Number(v) || 0) / 100).toLocaleString('en-PK');   // paisa -> '12,345'
const dmy = s => String(s || '').split('-').reverse().join('-');
const dayLab = s => { const d = new Date(s + 'T12:00:00'); return `${d.getDate()} ${MN[d.getMonth()]} · ${WD[d.getDay()]}`; };
const hmOf = at => { const d = new Date(at); let h = d.getHours(); const a = h >= 12 ? 'pm' : 'am'; h = h % 12 || 12; return `${h}:${p2(d.getMinutes())} ${a}`; };
const dlg = () => document.getElementById('pfkDlg');
const RNG = [['0', 'Aaj'], ['1', 'Kal'], ['w', 'Is hafta'], ['m', 'Is mahina'], ['pm', 'Pichhla mahina'], ['c', '🗓 Apni tareekh']];
const H0 = () => Number(C?.book()?.h) || 19;   // nafa kitne bje (PC likhta hai — default 7 bje)

function span() {
  const n = new Date(), a = new Date(n), b = new Date(n);
  if (S.rng === 'c' && S.f && S.t) return S.f <= S.t ? [S.f, S.t] : [S.t, S.f];
  if (S.rng === '1') { a.setDate(a.getDate() - 1); b.setDate(b.getDate() - 1); }
  else if (S.rng === 'w') a.setDate(a.getDate() - (a.getDay() + 6) % 7);   // hafta Peer (Mon) se
  else if (S.rng === 'm') a.setDate(1);
  else if (S.rng === 'pm') { a.setDate(1); a.setMonth(a.getMonth() - 1); b.setDate(0); }
  return [dk(a), dk(b)];
}
const rngLab = () => { const [f, t] = span(); return S.rng === 'c' ? `${dmy(f)} se ${dmy(t)}` : (RNG.find(x => x[0] === S.rng) || RNG[3])[1]; };

// ---- hisaab ----
function build() {
  const [f, t] = span(), book = C.book() || {}, B = book.d || {}, K = C.kharcha(f, t) || [], now = new Date(), td = dk(now), h0 = H0();
  const days = new Map(), get = d => { if (!days.has(d)) days.set(d, { d, rows: [] }); return days.get(d); };
  for (const k of Object.keys(B)) if (k >= f && k <= t) { const x = B[k] || {}; const at = new Date(k + 'T00:00:00'); at.setHours(h0, 0, 0, 0);
    get(k).rows.push({ k: 'p', d: k, v: Number(x.p) || 0, s: Number(x.s) || 0, n: Number(x.n) || 0, t: at.getTime() }); }
  for (const r of K) { const noon = new Date(r.d + 'T12:00:00').getTime(), at = Number(r.at) || 0;
    get(r.d).rows.push({ k: 'x', d: r.d, v: Number(r.v) || 0, nm: r.nm, note: r.note, t: at && dk(new Date(at)) === r.d ? at : noon }); }
  let wait = '';
  if (td >= f && td <= t && !B[td]) { wait = now.getHours() < h0 ? `⏳ Aaj ka nafa — ${h0 > 12 ? h0 - 12 : h0} bje khud aayega` : '⏳ Aaj ka nafa shop PC se abhi nahi aaya (PC on hai?)'; get(td); }
  const keys = Object.keys(B).sort(), first = keys[0] || '', lastDone = now.getHours() >= h0 ? td : dk(new Date(now.getTime() - 864e5));
  let miss = 0; for (let d = new Date(f + 'T12:00:00'); dk(d) <= t && dk(d) <= lastDone && dk(d) < td; d.setDate(d.getDate() + 1)) { const k = dk(d); if (first && k < first) continue; if (!B[k]) miss++; }
  const old = !!first && f < first, none = !keys.length;
  const L = [...days.values()].sort((a, b) => a.d.localeCompare(b.d));
  let bal = 0, P = 0, X = 0, nD = 0;
  for (const g of L) { g.rows.sort((a, b) => a.t - b.t); let dn = 0;
    for (const r of g.rows) { if (r.k === 'p') { bal += r.v; P += r.v; dn += r.v; nD++; } else { bal -= r.v; X += r.v; dn -= r.v; } r.b = bal; }
    g.net = dn; g.b = bal; }
  return { f, t, L, P, X, net: P - X, nD, wait, td, miss, old, first, none, at: Number(book.at) || 0 };
}

// ---- screen ----
function rowHTML(r) {
  if (r.k === 'p') return `<div class="pfk-r pf"><span class="x">📈 Din ka nafa<small>Sale Rs ${n0(r.s)} · ${r.n} bill</small></span><i class="k"></i><i class="n">${r.v < 0 ? '−' : '+'}${n0(Math.abs(r.v))}</i><b class="${r.b < 0 ? 'neg' : ''}">${r.b < 0 ? '−' : ''}${n0(Math.abs(r.b))}</b></div>`;
  return `<div class="pfk-r kx"><span class="x">🧾 ${esc(r.nm)}<small>${esc([hmOf(r.t), r.note].filter(Boolean).join(' · ')).slice(0, 140)}</small></span><i class="k">${r.v < 0 ? '+' : '−'}${n0(Math.abs(r.v))}</i><i class="n"></i><b class="${r.b < 0 ? 'neg' : ''}">${r.b < 0 ? '−' : ''}${n0(Math.abs(r.b))}</b></div>`;
}
function bodyHTML(R) {
  const q = S.q.trim().toLowerCase(), hit = r => !q || (r.k === 'p' ? /nafa|profit|sale/.test(q) : `${r.nm} ${r.note}`.toLowerCase().includes(q));
  const notes = [];
  if (R.none) notes.push('⏳ Nafa abhi shop PC se nahi aaya — PC raat-report pehli dafa pichhle 2 mahine bhar raha hai (har din ~30 sec). Kharcha neeche hai.');
  else { if (R.miss) notes.push(`⏳ ${R.miss} din ka nafa PC se abhi aana baqi — PC on ho to khud aa jayega.`); if (R.old) notes.push(`ℹ️ ${dmy(R.first)} se pehle ka nafa PC ke paas nahi (sirf kharcha).`); }
  let out = notes.map(x => `<p class="pfk-note">${esc(x)}</p>`).join('');
  const G = R.L.slice().reverse(); let any = false;
  for (const g of G) {
    const rows = g.rows.filter(hit).reverse(), w = g.d === R.td && R.wait && !q;
    if (!rows.length && !w) continue; any = true;
    out += `<div class="pfk-dh"><span>📅 ${esc(dayLab(g.d))}</span><b class="${g.net < 0 ? 'neg' : 'pos'}">${g.net < 0 ? '−' : '+'}Rs ${n0(Math.abs(g.net))}</b></div>`;
    if (w) out += `<div class="pfk-wait">${esc(R.wait)}</div>`;
    out += rows.map(rowHTML).join('');
  }
  if (!any) out += `<p class="pfk-none">${q ? 'Is talaash mein kuch nahi mila' : 'Is arsay mein na nafa aaya na kharcha'}</p>`;
  return out;
}
function html() {
  const R = build();
  const ddl = S.dd ? `<div class="pfk-ddl">${RNG.map(([k, l]) => `<button type="button" class="${S.rng === k ? 'is-in' : ''}" data-pfk-rng="${k}">${l}${S.rng === k ? ' ✓' : ''}</button>`).join('')}
    ${S.rng === 'c' ? `<div class="pfk-dates"><input type="date" data-pfk-f value="${esc(S.f || R.f)}"><span>se</span><input type="date" data-pfk-t value="${esc(S.t || R.t)}"><button type="button" class="is-in" data-pfk-go="1">✓ Dikhao</button></div>` : ''}</div>` : '';
  const menu = S.menu ? `<div class="pfk-menu"><button type="button" data-pfk-pdf="1">📄 PDF <small>kholo + bhejo</small></button><button type="button" data-pfk-th="1">${S.pr || '🖨 Thermal print'} <small>dukan ka printer</small></button>
    <p class="pfk-how">💡 Nafa = POS ki sale − khareed rate (andaza, raat ki report jaisa) · roz ${H0() > 12 ? H0() - 12 : H0()} bje shop PC khud likhta hai (kal ${H0() > 12 ? H0() - 12 : H0()} bje se aaj ${H0() > 12 ? H0() - 12 : H0()} bje tak ke bill). Kharcha = kharcha khaton ki entries. Sirf hisaab — POS / khate mein kuch nahi banta. AI nahi.</p></div>` : '';
  return `<div class="sld-hd"><button type="button" class="cl" data-pfk-back="1" aria-label="Wapas">‹</button><div class="sld-ti"><b>💰 Profit khata <i class="pfk-auto">AUTO</i></b><small>Roz ${H0() > 12 ? H0() - 12 : H0()} bje nafa · us din ka kharcha minus</small></div><button type="button" class="cl${S.menu ? ' is-in' : ''}" data-pfk-menu="1" aria-label="Aur">⋮</button></div>${menu}
    <div class="pfk-hero"><div class="pfk-h1"><small>Asal nafa (bacha) · ${esc(rngLab())}</small><b class="${R.net < 0 ? 'neg' : ''}">${R.net < 0 ? '− ' : ''}Rs ${n0(Math.abs(R.net))}</b></div>
      <div class="pfk-h2">📈 Nafa <b class="pos">Rs ${n0(R.P)}</b> − 🧾 Kharcha <b class="neg">Rs ${n0(R.X)}</b> · ${R.nD} din</div></div>
    <div class="pfk-find"><label class="pfk-q"><span>🔍</span><input type="search" data-pfk-q="1" placeholder="Kharcha dhoondo" value="${esc(S.q)}" autocomplete="off"><button type="button" class="pfk-dt${S.dd ? ' is-in' : ''}" data-pfk-dd="1">📅 ${esc(rngLab())} ▾</button></label>${ddl}</div>
    <div class="pfk-th"><span>Tafseel</span><i class="k">Kharcha</i><i class="n">Nafa</i><b>Baqaya</b></div>
    <div class="pfk-scroll" data-pfk-body="1">${bodyHTML(R)}</div>`;
}
function paint() { const d = dlg(); if (!d) return; const sc = d.querySelector('.pfk-scroll'), y = sc ? sc.scrollTop : 0, foc = document.activeElement?.matches?.('[data-pfk-q]');
  d.innerHTML = html(); const s2 = d.querySelector('.pfk-scroll'); if (s2 && y) s2.scrollTop = y; if (foc) { const i = d.querySelector('[data-pfk-q]'); if (i) { i.focus(); try { i.setSelectionRange(i.value.length, i.value.length); } catch {} } } }
function paintBody() { const b = dlg()?.querySelector('[data-pfk-body]'); if (b) b.innerHTML = bodyHTML(build()); }

export function pfkSetup(ctx) {
  C = ctx; if (pfkSetup.on) return; pfkSetup.on = true;
  document.addEventListener('click', onClick);
  document.addEventListener('input', e => { const i = e.target?.closest?.('#pfkDlg [data-pfk-q]'); if (!i || !C) return; S.q = String(i.value || ''); clearTimeout(pfkSetup.t); pfkSetup.t = setTimeout(paintBody, 150); });
  window.addEventListener('sam-pf', () => { if (dlg()?.open && !document.activeElement?.matches?.('#pfkDlg input')) paint(); });
  window.ntPfkClose = () => { const d = dlg(); if (!d || !d.open) return false; if (S.dd || S.menu) { S.dd = false; S.menu = false; paint(); return true; } d.close(); return true; };
}
export function pfkOpen() {
  if (!C) return;
  let d = dlg();
  if (!d) { d = document.createElement('dialog'); d.id = 'pfkDlg'; d.className = 'sld-dlg pfk-dlg'; document.body.appendChild(d);
    d.addEventListener('cancel', e => { if (S.dd || S.menu) { e.preventDefault(); window.ntPfkClose(); } }); }
  S.dd = false; S.menu = false; S.pr = '';
  paint(); if (!d.open) d.showModal();
}

// ---- PDF / thermal ----
function pdfHTML(R) {
  let o = `<h1>Profit khata — Noor Traders</h1><p>${esc(dmy(R.f))} se ${esc(dmy(R.t))} · Nafa Rs ${n0(R.P)} − Kharcha Rs ${n0(R.X)} = Bacha Rs ${R.net < 0 ? '−' : ''}${n0(Math.abs(R.net))} · nafa andaza (POS sale − khareed rate), roz ${H0() > 12 ? H0() - 12 : H0()} bje</p>`;
  o += `<table><thead><tr><th>Tareekh</th><th>Tafseel</th><th style="text-align:right">Kharcha</th><th style="text-align:right">Nafa</th><th style="text-align:right">Baqaya</th></tr></thead><tbody>`;
  for (const g of R.L.slice().reverse()) for (const r of g.rows.slice().reverse())
    o += `<tr><td>${esc(dmy(r.d))}</td><td>${r.k === 'p' ? `Din ka nafa (sale Rs ${n0(r.s)} · ${r.n} bill)` : esc(r.nm + (r.note ? ' — ' + r.note : '')).slice(0, 160)}</td><td style="text-align:right">${r.k === 'x' ? n0(r.v) : ''}</td><td style="text-align:right">${r.k === 'p' ? n0(r.v) : ''}</td><td style="text-align:right">${r.b < 0 ? '−' : ''}${n0(Math.abs(r.b))}</td></tr>`;
  o += `<tr><td></td><td><b>Kul</b></td><td style="text-align:right"><b>${n0(R.X)}</b></td><td style="text-align:right"><b>${n0(R.P)}</b></td><td style="text-align:right"><b>${R.net < 0 ? '−' : ''}${n0(Math.abs(R.net))}</b></td></tr></tbody></table>`;
  return o;
}
function slipText(R) {
  const L = ['*PROFIT KHATA*', `${dmy(R.f)} se ${dmy(R.t)}`, `Nafa:    Rs ${n0(R.P)}`, `Kharcha: Rs ${n0(R.X)}`, `*Bacha:  Rs ${R.net < 0 ? '-' : ''}${n0(Math.abs(R.net))}*`, ''];
  for (const g of R.L.slice().reverse()) { if (!g.rows.length) continue; L.push(`*${dmy(g.d)}*  ${g.net < 0 ? '-' : '+'}${n0(Math.abs(g.net))}`);
    for (const r of g.rows.slice().reverse()) L.push(r.k === 'p' ? `  Nafa (${r.n} bill)  +${n0(r.v)}` : `  ${String(r.nm).slice(0, 24)}  ${r.v < 0 ? '+' : '-'}${n0(Math.abs(r.v))}`); }
  return L.join('\n');
}
async function thGo(R) {
  if (!confirm('Profit khata dukan ke thermal printer par chhapein?')) return;
  S.pr = '⏳'; paint();
  const end = t => { S.pr = t; if (dlg()?.open) paint(); setTimeout(() => { S.pr = ''; if (dlg()?.open) paint(); }, 3000); };
  try {
    const id = await C.cloud.requestKhataPrint({ j: JSON.stringify({ k: 'txt', t: 'PROFIT KHATA', x: slipText(R) }), name: 'Profit khata', byName: 'Malik' });
    let done = false; const u = C.cloud.watchKhataPrint?.(id, x => { const s = x?.status; if (!s || s === 'new' || done) return; done = true; try { u?.(); } catch {} C.notice(s === 'done' ? '🖨 Profit khata chhap gaya' : '✕ Nahi chhapa: ' + (x.err || s)); end(s === 'done' ? '✅' : '✕'); });
    setTimeout(() => { if (done) return; done = true; try { u?.(); } catch {} C.notice('⚠️ 45 s mein PC ka jawab nahi aaya — shop PC chal raha hai?'); end('⚠️'); }, 45000);
  } catch (e) { C.notice('❌ Print nahi gaya: ' + (e?.message || e)); end('✕'); }
}
function onClick(e) {
  const t = e.target.closest?.('#pfkDlg [data-pfk-back],#pfkDlg [data-pfk-menu],#pfkDlg [data-pfk-dd],#pfkDlg [data-pfk-rng],#pfkDlg [data-pfk-go],#pfkDlg [data-pfk-pdf],#pfkDlg [data-pfk-th]'); if (!t || !C) return;
  e.preventDefault(); const d = t.dataset;
  if (d.pfkBack) { window.ntPfkClose(); return; }
  if (d.pfkMenu) { S.menu = !S.menu; S.dd = false; paint(); return; }
  if (d.pfkDd) { S.dd = !S.dd; S.menu = false; paint(); return; }
  if (d.pfkRng) { S.rng = d.pfkRng; if (S.rng === 'c') { const [f, t2] = span(); S.f = S.f || f; S.t = S.t || t2; paint(); return; } S.dd = false; paint(); return; }
  if (d.pfkGo) { const f = dlg()?.querySelector('[data-pfk-f]')?.value, t2 = dlg()?.querySelector('[data-pfk-t]')?.value; if (!/^2\d{3}-\d\d-\d\d$/.test(f || '') || !/^2\d{3}-\d\d-\d\d$/.test(t2 || '')) { C.notice('Dono tareekh poori likhein'); return; } S.f = f; S.t = t2; S.dd = false; paint(); return; }
  const R = build();
  if (d.pfkPdf) { S.menu = false; dlg()?.close(); C.pdf(pdfHTML(R), 'Profit khata ' + rngLab()); return; }
  if (d.pfkTh) { if (!S.pr) thGo(R); return; }
}
export const _t = { span, build, pdfHTML, slipText, S, setC: c => { C = c; } };
