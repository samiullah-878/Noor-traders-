// stock-ledger.js — v1.1 (app v2.441.0: 🧮 larkon ki GINTI ki peeli line ledger ke andar (PC stock-ledger v1.1, row[5] 'c' — Bacha nahi badalta) + Tafseel POORI (tareekh us ke neeche chhoti, khana chaura)) · v1.0 (app v2.440.0, 5 Dec 2026): 📒 STOCK LEDGER
// malik: "mujhe stock ledger chahiye — Noor Traders aur Godam 1 ka bhi · ek item ka dono ka same time par · thermal + A4 · wahan se WhatsApp par one click par PDF"
// Data: PC stock-ledger.js (rate-change ke andar, SIRF POS parhta hai) — hukum stockLedReq/<id> {i, f, t, b, wa} -> jawab usi doc mein {st ok, j}.
//   Bacha = POS ka stock (hamesha milta hai); har line: Tareekh · Tafseel · Aaya · Gaya · Bacha. Khareed rate / nafa NAHI.
// Screen: apni <dialog id=sldDlg> (phone back = ek qadam, window.ntSldClose). Item: search (ntItemFind) + pichhle items. Saamne sirf ledger —
//   tareekh / godam / taza ⋮ mein; neeche 4 chhote chips: 📄 PDF (kholo + bhejo) · 🖨 Thermal (khataPrints k 'txt') · 🖨 A4 (cloud.a4Queue k 'sled') ·
//   📲 WhatsApp (PC PDF bana kar dukan ke Business number se malik ke number par; ⏳ -> ✅ / ✕). CAP stock.ledger (default ON) + stock dekhne ki ijazat. AI nahi.
let C = null, un = null, tmr = [], reqN = 0;
const S = { item: null, rng: '7', f: '', t: '', b: '', q: '', hits: null, D: null, load: false, slow: false, err: '', menu: false, wa: '', waWhy: '', pr: '', a4: [], busyA4: false };
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const p2 = n => String(n).padStart(2, '0'), dk = d => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
const num = n => { n = Math.round((Number(n) || 0) * 1000) / 1000; return Math.abs(n - Math.round(n)) < 0.0005 ? new Intl.NumberFormat('en-PK').format(Math.round(n)) : String(n); };
const dmy = s => String(s || '').split('-').reverse().join('-');
const MN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const tm = at => { const d = new Date(at); let h = d.getHours(); const a = h >= 12 ? 'pm' : 'am'; h = h % 12 || 12; return `${d.getDate()} ${MN[d.getMonth()]} · ${h}:${p2(d.getMinutes())} ${a}`; };
const tmA = at => { const d = new Date(at); let h = d.getHours(); const a = h >= 12 ? 'pm' : 'am'; h = h % 12 || 12; return `${p2(d.getDate())}-${p2(d.getMonth() + 1)} ${h}:${p2(d.getMinutes())}${a}`; };
const dlg = () => document.getElementById('sldDlg');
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
const rngLab = () => { const [f, t] = span(); return S.rng === 'c' ? `${dmy(f)} se ${dmy(t)}` : (RNG.find(x => x[0] === S.rng) || RNG[2])[1]; };
const recGet = () => { try { const a = JSON.parse(localStorage.getItem('sam-sld-rec') || '[]'); return Array.isArray(a) ? a.filter(x => x && x.id && x.name).slice(0, 8) : []; } catch { return []; } };
const recAdd = it => { try { localStorage.setItem('sam-sld-rec', JSON.stringify([{ id: it.id, name: it.name }, ...recGet().filter(x => String(x.id) !== String(it.id))].slice(0, 8))); } catch {} };
const ctn = (x, it) => { const pk = Number(it?.pk) || 0; if (!(pk > 1)) return ''; const s = x < 0 ? '−' : '', v = Math.abs(x), c = Math.floor(v / pk + 1e-9), r = Math.round((v - c * pk) * 1000) / 1000; return c ? ` (${s}${num(c)} ${esc(it.cu || 'ctn')}${r ? ' + ' + num(r) : ''})` : ''; };

export function sldSetup(ctx) {
  C = ctx; if (sldSetup.on) return; sldSetup.on = true;
  document.addEventListener('click', onClick);
  document.addEventListener('input', e => { const i = e.target?.closest?.('[data-sld-q]'); if (!i || !C) return; S.q = String(i.value || ''); clearTimeout(sldSetup.t); sldSetup.t = setTimeout(findNow, 220); });
  window.ntSldClose = () => { const d = dlg(); if (!d || !d.open) return false; if (S.menu) { S.menu = false; paint(); return true; } if (S.item && S.pick) { S.pick = false; paint(); return true; } d.close(); return true; };
}
export function sldOpen(item) {
  if (!C) return;
  if (!C.see()) { C.notice('📒 Stock ledger: stock dekhne ki ijazat nahi (ya roz ki ginti chal rahi hai)'); return; }
  let d = dlg();
  if (!d) { d = document.createElement('dialog'); d.id = 'sldDlg'; d.className = 'sld-dlg'; document.body.appendChild(d);
    d.addEventListener('cancel', e => { if (S.menu || (S.item && S.pick)) { e.preventDefault(); window.ntSldClose(); } });
    d.addEventListener('close', () => { if (d.open) return; stopReq(); }); }
  S.menu = false; S.pick = false; S.err = ''; S.wa = ''; S.pr = '';
  if (item && item.id) { S.item = { id: String(item.id), name: String(item.name || '') }; S.D = null; recAdd(S.item); ask(0); }
  else if (!S.item) { S.hits = null; S.q = ''; }
  paint(); if (!d.open) d.showModal();
  if (!S.item) setTimeout(() => d.querySelector('[data-sld-q]')?.focus(), 60);
}
function stopReq() { try { un && un(); } catch {} un = null; tmr.forEach(clearTimeout); tmr = []; }
async function findNow() {
  const q = S.q.trim(); if (q.length < 2) { S.hits = null; paintList(); return; }
  try { const L = await C.find(q, 14); if (q !== S.q.trim()) return; S.hits = Array.isArray(L) ? L : []; } catch { S.hits = []; }
  paintList();
}
async function ask(wa) {
  if (!S.item) return;
  const my = ++reqN, [f, t] = span();
  stopReq();
  if (wa) { S.wa = 'w'; S.waWhy = ''; } else { S.load = true; S.slow = false; S.err = ''; }
  paint();
  try {
    const id = await C.cloud.stockLedAsk({ i: S.item.id, f, t, b: S.b, wa: wa ? 1 : 0, nm: C.name() });
    let got = false;
    un = C.cloud.stockLedWatch(id, (x, e) => {
      if (my !== reqN) return;
      if (e && !got) { S.load = false; if (wa) { S.wa = 'x'; S.waWhy = 'Ijazat / internet: ' + (e.message || e); } else S.err = 'Jawab nahi parh sake: ' + (e.message || e); paint(); return; }
      if (!x || x.st === 'new') return;
      if (x.st === 'err') { got = true; S.load = false; if (wa) { S.wa = 'x'; S.waWhy = x.err || ''; } else S.err = x.err || 'PC ne ghalti di'; paint(); return; }
      if (x.st === 'ok') {
        if (!got) { got = true; try { S.D = JSON.parse(x.j); } catch { S.err = 'Jawab kharab'; } S.load = false; S.slow = false; if (S.D?.item?.n) { S.item.name = S.D.item.n; recAdd(S.item); } }
        if (wa) { const w = String(x.ws || ''); S.wa = w === 'sent' ? 'ok' : w === 'err' ? 'x' : 'w'; S.waWhy = x.we || '';
          if (S.wa === 'ok') C.notice('📲 ✅ PDF malik ke WhatsApp par chali gayi'); if (S.wa === 'x') C.notice('📲 ✕ WhatsApp nahi gaya: ' + (S.waWhy || '')); }
        paint();
      }
    });
    tmr.push(setTimeout(() => { if (my === reqN && !got) { S.slow = true; paint(); } }, 12000));
    tmr.push(setTimeout(() => { if (my === reqN && !got) { S.load = false; const m = '🖥 Shop PC ne 45 s mein jawab nahi diya — PC on hai? (Settings → 🖥️ PC scripts)'; if (wa) { S.wa = 'x'; S.waWhy = m; } else S.err = m; paint(); } }, 45000));
    if (wa) tmr.push(setTimeout(() => { if (my === reqN && S.wa === 'w') { S.wa = 'x'; S.waWhy = 'WhatsApp ki line se 4 min mein jawab nahi aaya — Business number jura hai?'; paint(); } }, 240000));
  } catch (e) { S.load = false; if (wa) { S.wa = 'x'; S.waWhy = e?.message || String(e); } else S.err = e?.message || String(e); paint(); }
}

// ---- screen ----
function listHTML() {
  const row = (x, sub) => `<button type="button" class="sld-it" data-sld-pick="${esc(x.id)}" data-sld-nm="${esc(x.name)}"><b>${esc(x.name)}</b>${sub ? `<small>${esc(sub)}</small>` : ''}</button>`;
  if (S.hits) return S.hits.length ? S.hits.map(x => row(x, x.sub)).join('') : '<p class="sld-none">Koi item nahi mila</p>';
  const R = recGet();
  return R.length ? `<small class="sld-lab">🕘 Pichhle items</small>` + R.map(x => row(x, '')).join('') : '<p class="sld-none">Item ka naam ya barcode likhein</p>';
}
function paintList() { const b = dlg()?.querySelector('[data-sld-list]'); if (b) b.innerHTML = listHTML(); }
function brHTML(b, it) {
  const rows = b.rows.slice().reverse();
  const R = r => r[5] === 'c' ? `<div class="sld-r ct"><span class="x">🧮 ${esc(r[4])}<small class="d">${esc(tm(r[0]))} · system ${num(r[3])}</small></span></div>`
    : `<div class="sld-r${r[1] && !r[2] ? ' in' : ''}"><span class="x">${esc(r[4])}<small class="d">${esc(tm(r[0]))}</small></span><i class="a">${r[1] ? '+' + num(r[1]) : ''}</i><i class="g">${r[2] ? '−' + num(r[2]) : ''}</i><b>${num(r[3])}</b></div>`;
  return `<section class="sld-b"><div class="sld-bh"><b>${/godam/i.test(b.name) ? '🏬' : '🏪'} ${esc(b.name)}</b><em>Bacha ${num(b.close)} ${esc(it.u)}${ctn(b.close, it)}</em></div>
    <div class="sld-st"><span>Pehle<b>${num(b.open)}</b></span><span class="in">Aaya<b>+${num(b.in)}</b></span><span class="out">Gaya<b>−${num(b.out)}</b></span><span class="cl">Bacha<b>${num(b.close)}</b></span></div>
    <div class="sld-th"><span>Tafseel · tareekh</span><i>Aaya</i><i>Gaya</i><b>Bacha</b></div>
    ${rows.length ? rows.slice(0, 600).map(R).join('') + (rows.length > 600 ? `<p class="sld-none">… ${rows.length - 600} purani lines PDF mein</p>` : '') : '<p class="sld-none">Is arsay mein koi harkat nahi</p>'}
    <div class="sld-r op"><span class="x">Opening (pehle ka bacha)<small class="d">${esc(dmy(S.D.f))}</small></span><i></i><i></i><b>${num(b.open)}</b></div>
    ${b.cap ? '<p class="sld-none">⚠️ Lines bohat zyada — sirf pehli 2500 (tareekh kam karein)</p>' : ''}${Math.abs(b.chk) > 0.001 ? `<p class="sld-note">ℹ️ POS ke ledger ka jor aur POS ke stock mein ${num(b.chk)} ka farq hai (purana opening / POS ka apna) — Bacha POS ke stock se liya gaya hai.</p>` : ''}</section>`;
}
function menuHTML() {
  const [f, t] = span(), all = S.D?.all || [], on = new Set((S.D?.br || []).map(b => String(b.id)));
  return `<div class="sld-menu"><small class="sld-lab">📅 Tareekh</small><div class="sld-chips">${RNG.map(([k, l]) => `<button type="button" class="${S.rng === k ? 'is-in' : ''}" data-sld-rng="${k}">${l}</button>`).join('')}</div>
    ${S.rng === 'c' ? `<div class="sld-dates"><input type="date" data-sld-f value="${esc(S.f || f)}"><span>se</span><input type="date" data-sld-t value="${esc(S.t || t)}"><button type="button" class="is-in" data-sld-go="1">✓ Dikhao</button></div>` : ''}
    ${all.length ? `<small class="sld-lab">🏬 Godam (4 tak)</small><div class="sld-chips">${all.map(b => `<button type="button" class="${on.has(String(b.id)) ? 'is-in' : ''}" data-sld-br="${esc(b.id)}">${on.has(String(b.id)) ? '✓ ' : ''}${esc(b.name)}</button>`).join('')}</div>` : ''}
    <div class="sld-chips"><button type="button" data-sld-ref="1">🔄 Taza karo</button><button type="button" data-sld-chg="1">🔍 Doosra item</button></div></div>`;
}
function html() {
  const hd = (t, s) => `<div class="sld-hd"><button type="button" class="cl" data-sld-back="1" aria-label="Wapas">‹</button><div class="sld-ti"${S.item && !S.pick ? ' data-sld-chg="1"' : ''}><b>${t}</b><small>${s}</small></div>${S.item && !S.pick ? `<button type="button" class="cl${S.menu ? ' is-in' : ''}" data-sld-menu="1" aria-label="Menu">⋮</button>` : ''}</div>`;
  if (!S.item || S.pick) return hd('📒 Stock ledger', 'Item chunein') + `<div class="sld-find"><input type="search" data-sld-q="1" placeholder="🔍 Item ka naam / barcode" value="${esc(S.q)}" autocomplete="off"></div><div class="sld-scroll" data-sld-list="1">${listHTML()}</div>`;
  const D = S.D, it = D?.item || { u: '', pk: 0 };
  const pill = `<div class="sld-pill" data-sld-menu="1">📅 ${esc(rngLab())}${D ? ' · ' + D.br.map(b => esc(b.name)).join(' + ') : ''} <u>⋮ se badlein</u></div>`;
  let body = '';
  if (S.load) body = `<p class="sld-wait">⏳ Shop PC se ledger aa raha hai…${S.slow ? '<br><small>PC dheera hai — thora intezar</small>' : ''}</p>` + (D ? `<div class="sld-grid old">${D.br.map(b => brHTML(b, it)).join('')}</div>` : '');
  else if (S.err && !D) body = `<div class="sld-err">✕ ${esc(S.err)}<br><button type="button" data-sld-ref="1">🔄 Dobara</button></div>`;
  else if (D) { const noRef = D.br.some(b => b.rows.some(r => r[5] !== 'c')) && D.br.every(b => b.rows.every(r => r[5] === 'c' || /^(Aaya|Gaya|Harkat)$/.test(r[4])));
    body = (S.err ? `<div class="sld-err">✕ ${esc(S.err)}</div>` : '') + `<div class="sld-grid${D.br.length > 1 ? ' two' : ''}">${D.br.map(b => brHTML(b, it)).join('')}</div>
      <p class="sld-ft">Bacha = POS ka stock · tadad ${esc(it.u)} mein · bana ${esc(tm(D.at))}${noRef ? `<br>🩺 POS ne bill ka hawala nahi diya — khane: ${esc((D.cols || []).join(', '))}` : ''}</p>`; }
  const waT = S.wa === 'w' ? '⏳ WhatsApp…' : S.wa === 'ok' ? '✅ Chali gayi' : S.wa === 'x' ? '✕ Nahi gayi' : '📲 WhatsApp';
  const foot = D ? `<div class="sld-ftb">${S.a4.length ? `<div class="sld-pj">${S.a4.slice(0, 4).map(j => `<span class="${j.st === 'done' ? 'ok' : /failed|old/.test(j.st) ? 'al' : ''}" title="${esc(j.err || '')}">${esc(j.lbl)} · ${j.st === 'done' ? '✅' : /failed|old/.test(j.st) ? '✕ ' + esc(String(j.err || '').slice(0, 50)) : j.st === 'printing' ? '🖨' : j.st === 'hold' ? '⚠️ hadd' : '⏳'}</span>`).join('')}</div>` : ''}${S.wa === 'x' && S.waWhy ? `<div class="sld-pj"><span class="al">📲 ${esc(S.waWhy)}</span></div>` : ''}
    <div class="sld-acts"><button type="button" data-sld-pdf="1">📄 PDF</button><button type="button" data-sld-th="1">${S.pr || '🖨 Thermal'}</button><button type="button" data-sld-a4="1"${S.busyA4 ? ' disabled' : ''}>${S.busyA4 ? '⏳ A4…' : '🖨 A4'}</button><button type="button" class="wa" data-sld-wa="1"${S.wa === 'w' ? ' disabled' : ''}>${waT}</button></div></div>` : '';
  return hd(esc(S.item.name || 'Item'), '📒 Stock ledger · naam par tap = doosra item') + pill + (S.menu ? menuHTML() : '') + `<div class="sld-scroll">${body}</div>` + foot;
}
function paint() { const d = dlg(); if (!d) return; const y = d.querySelector('.sld-scroll')?.scrollTop || 0; d.innerHTML = html(); const sc = d.querySelector('.sld-scroll'); if (sc && y) sc.scrollTop = y; }

// ---- PDF / thermal / A4 ----
function pdfHTML(D) {
  let o = `<h1>Stock ledger — ${esc(D.item.n)}</h1><p>${esc(dmy(D.f))} se ${esc(dmy(D.t))} · tadad ${esc(D.item.u)} mein · Bacha = POS ka stock</p>`;
  for (const b of D.br) o += `<h2>${esc(b.name)} — Pehle ${num(b.open)} · Aaya ${num(b.in)} · Gaya ${num(b.out)} · Bacha ${num(b.close)}</h2><table><thead><tr><th>Tareekh</th><th>Tafseel</th><th style="text-align:right">Aaya</th><th style="text-align:right">Gaya</th><th style="text-align:right">Bacha</th></tr></thead><tbody><tr><td></td><td><b>Opening (pehle ka bacha)</b></td><td></td><td></td><td style="text-align:right"><b>${num(b.open)}</b></td></tr>${b.rows.map(r => r[5] === 'c' ? `<tr><td>${esc(tmA(r[0]))}</td><td><b>${esc(r[4])}</b> (system ${num(r[3])})</td><td></td><td></td><td></td></tr>` : `<tr><td>${esc(tmA(r[0]))}</td><td>${esc(r[4])}</td><td style="text-align:right">${r[1] ? num(r[1]) : ''}</td><td style="text-align:right">${r[2] ? num(r[2]) : ''}</td><td style="text-align:right">${num(r[3])}</td></tr>`).join('')}<tr><td></td><td><b>Kul / Bacha</b></td><td style="text-align:right"><b>${num(b.in)}</b></td><td style="text-align:right"><b>${num(b.out)}</b></td><td style="text-align:right"><b>${num(b.close)}</b></td></tr></tbody></table>`;
  return o;
}
function slipText(D) {
  const L = ['*STOCK LEDGER*', D.item.n, `${dmy(D.f)} se ${dmy(D.t)}`];
  for (const b of D.br) { L.push('', `*${b.name}*`, `Opening: ${num(b.open)}`);
    for (const r of b.rows.slice(-150)) { if (r[5] === 'c') { L.push(`${tmA(r[0])} ${String(r[4]).slice(0, 44)}`); continue; } L.push(`${tmA(r[0])} ${String(r[4]).slice(0, 22)}`, `   ${r[1] ? '+' + num(r[1]) : '-' + num(r[2])}  = ${num(r[3])}`); }
    L.push(`Aaya ${num(b.in)} · Gaya ${num(b.out)}`, `*Bacha: ${num(b.close)} ${D.item.u}*`); }
  return L.join('\n');
}
function a4Pages(D) {   // A4 khara 150 dpi: 1240 x 1754 — saada table (kaali lakeerein)
  const W = 1240, H = 1754, M = 60, RH = 34, X = [M, M + 210, M + 730, M + 860, M + 990, W - M], lines = [];
  for (const b of D.br) { lines.push({ k: 'h', t: `${b.name}   ·   Pehle ${num(b.open)}   Aaya ${num(b.in)}   Gaya ${num(b.out)}   Bacha ${num(b.close)} ${D.item.u}` }, { k: 'th' }, { k: 'r', c: ['', 'Opening (pehle ka bacha)', '', '', num(b.open)], b: 1 });
    for (const r of b.rows) lines.push(r[5] === 'c' ? { k: 'r', c: [tmA(r[0]), r[4] + ' (system ' + num(r[3]) + ')', '', '', ''], b: 1 } : { k: 'r', c: [tmA(r[0]), r[4], r[1] ? num(r[1]) : '', r[2] ? num(r[2]) : '', num(r[3])] });
    lines.push({ k: 'r', c: ['', 'Kul / Bacha', num(b.in), num(b.out), num(b.close)], b: 1 }, { k: 'gap' }); }
  const out = []; let g = null, y = 0, cv = null;
  const page = () => { cv = document.createElement('canvas'); cv.width = W; cv.height = H; g = cv.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); g.fillStyle = '#000'; g.textBaseline = 'middle';
    g.font = 'bold 34px Arial'; g.fillText('NOOR TRADERS — STOCK LEDGER', M, 70); g.font = 'bold 28px Arial'; g.fillText(String(D.item.n).slice(0, 60), M, 116);
    g.font = '22px Arial'; g.fillText(`${dmy(D.f)} se ${dmy(D.t)}   ·   tadad ${D.item.u} mein   ·   safha ${out.length + 1}`, M, 154); y = 190; out.push(cv); };
  const fit = (s, w) => { s = String(s); while (s.length > 1 && g.measureText(s).width > w) s = s.slice(0, -2) + '…'; return s; };
  const cells = (c, bold, head) => { if (head) { g.fillStyle = '#000'; g.fillRect(M, y, W - 2 * M, RH); g.fillStyle = '#fff'; } else g.fillStyle = '#000';
    g.font = (bold || head ? 'bold ' : '') + '22px Arial';
    c.forEach((s, i) => { const w = X[i + 1] - X[i] - 14; s = fit(s, w); if (i >= 2) { g.textAlign = 'right'; g.fillText(s, X[i + 1] - 8, y + RH / 2); } else { g.textAlign = 'left'; g.fillText(s, X[i] + 8, y + RH / 2); } });
    g.textAlign = 'left'; g.strokeStyle = '#000'; g.lineWidth = head ? 2 : 1; g.strokeRect(M, y, W - 2 * M, RH); if (!head) { g.beginPath(); for (let i = 1; i < 5; i++) { g.moveTo(X[i], y); g.lineTo(X[i], y + RH); } g.stroke(); } y += RH; };
  page();
  for (const L of lines) {
    if (L.k === 'gap') { y += 26; continue; }
    if (y + RH * (L.k === 'h' ? 4 : 1) > H - 60) page();
    if (L.k === 'h') { g.fillStyle = '#000'; g.font = 'bold 24px Arial'; g.fillText(fit(L.t, W - 2 * M), M, y + 20); y += 46; }
    else if (L.k === 'th') cells(['Tareekh', 'Tafseel', 'Aaya', 'Gaya', 'Bacha'], 1, 1);
    else cells(L.c, L.b, 0);
  }
  return out;
}
function jpgOf(cv, limit = 860000) { let q = 0.9, s = cv.toDataURL('image/jpeg', q); while (s.length > limit && q > 0.5) { q -= 0.1; s = cv.toDataURL('image/jpeg', q); } return s.length <= limit ? s : ''; }
function thOf(cv) { const k = 150 / Math.max(cv.width, cv.height), t = document.createElement('canvas'); t.width = Math.round(cv.width * k); t.height = Math.round(cv.height * k); t.getContext('2d').drawImage(cv, 0, 0, t.width, t.height); const s = t.toDataURL('image/jpeg', 0.6); return s.length < 38000 ? s : ''; }
const tms = v => typeof v === 'number' ? v : v?.toMillis ? v.toMillis() : v?.seconds ? v.seconds * 1000 : 0;
function a4Pc() { return new Promise(res => { let done = false, u = null, last; const fin = v => { if (done) return; done = true; try { u && u(); } catch {} res(v); };
  try { u = C.cloud.listenA4Pc(d => { last = d; if (d === undefined || (d && Date.now() - tms(d.at) < 20 * 60000)) fin(d); }); if (done) { try { u(); } catch {} } } catch { fin(undefined); } setTimeout(() => fin(last), 5000); }); }
async function a4Go(D) {
  if (S.busyA4) return; S.busyA4 = true; paint();
  try {
    const pc = await a4Pc();
    if (pc === null) throw Error('A4 Print abhi set nahi — ☰ 🖨 A4 Print mein printer chunein');
    if (pc && Date.now() - tms(pc.at) > 20 * 60000) throw Error('🖥 Dukan ka PC jawab nahi de raha (PC on karein)');
    if (pc && !pc.use) throw Error('🖨 A4 printer nahi mila — ☰ 🖨 A4 Print → ⋮ Printer chunein');
    const pages = a4Pages(D), n = pages.length;
    if (n > 6 && !confirm(`${n} safhe chhapenge — chhapein?`)) return;
    for (let i = 0; i < n; i++) {
      const img = jpgOf(pages[i]); if (!img) throw Error('safha bohat bara bana');
      const id = await C.cloud.a4Queue({ img, th: thOf(pages[i]), k: 'sled', to: 'a4', ph: '', t: `Stock ledger · ${D.item.n} ${i + 1}/${n}`.slice(0, 100), byName: String(C.name() || '').slice(0, 60), copies: 1 });
      const j = { id, lbl: `🖨 A4 ${i + 1}/${n}`, st: 'new', err: '', un: null }; S.a4.unshift(j); while (S.a4.length > 8) { const o = S.a4.pop(); try { o.un && o.un(); } catch {} }
      j.un = C.cloud.watchA4Job(id, d => { if (!d) return; const was = j.st; j.st = String(d.status || 'new'); j.err = String(d.err || '');
        if (was !== j.st && j.st === 'done') C.notice(`✅ ${j.lbl} chhap gaya`); if (was !== j.st && /failed|old/.test(j.st)) C.notice(`✕ ${j.lbl} nahi chhapa: ${j.err.slice(0, 80)}`);
        if (/done|failed|old/.test(j.st)) { try { j.un && j.un(); } catch {} j.un = null; } if (dlg()?.open) paint(); });
    }
    C.notice(`🖨 ⏳ ${n} safha A4 printer ko bheja`);
  } catch (e) { C.notice('✕ A4: ' + (e?.message || e)); }
  finally { S.busyA4 = false; if (dlg()?.open) paint(); }
}
async function thGo(D) {
  const n = D.br.reduce((s, b) => s + b.rows.length, 0);
  if (!confirm(n > 60 ? `Thermal par ${n} lines chhapengi (kaghaz zyada lagega) — chhapein?` : 'Dukan ke thermal printer par ledger chhapein?')) return;
  S.pr = '⏳'; paint();
  const end = t => { S.pr = t; paint(); setTimeout(() => { S.pr = ''; if (dlg()?.open) paint(); }, 3000); };
  try {
    const id = await C.cloud.requestKhataPrint({ j: JSON.stringify({ k: 'txt', t: 'STOCK LEDGER', x: slipText(D) }), name: ('Stock ledger ' + D.item.n).slice(0, 80), byName: C.name() });
    let done = false; const u = C.cloud.watchKhataPrint?.(id, x => { const s = x?.status; if (!s || s === 'new' || done) return; done = true; try { u?.(); } catch {} C.notice(s === 'done' ? '🖨 Ledger chhap gaya' : '✕ Nahi chhapa: ' + (x.err || s)); end(s === 'done' ? '✅' : '✕'); });
    setTimeout(() => { if (done) return; done = true; try { u?.(); } catch {} C.notice('⚠️ 45 s mein PC ka jawab nahi aaya — shop PC chal raha hai?'); end('⚠️'); }, 45000);
  } catch (e) { C.notice('❌ Print nahi gaya: ' + (e?.message || e)); end('✕'); }
}
function onClick(e) {
  const t = e.target.closest?.('#sldDlg [data-sld-back],#sldDlg [data-sld-menu],#sldDlg [data-sld-pick],#sldDlg [data-sld-rng],#sldDlg [data-sld-go],#sldDlg [data-sld-br],#sldDlg [data-sld-ref],#sldDlg [data-sld-chg],#sldDlg [data-sld-pdf],#sldDlg [data-sld-th],#sldDlg [data-sld-a4],#sldDlg [data-sld-wa]'); if (!t || !C) return;
  const d = t.dataset, D = S.D;
  if (d.sldBack) { window.ntSldClose(); return; }
  if (d.sldMenu) { S.menu = !S.menu; paint(); return; }
  if (d.sldPick) { S.item = { id: d.sldPick, name: d.sldNm || '' }; recAdd(S.item); S.pick = false; S.D = null; S.b = S.b || ''; S.wa = ''; ask(0); return; }
  if (d.sldChg) { S.pick = true; S.menu = false; S.q = ''; S.hits = null; paint(); setTimeout(() => dlg()?.querySelector('[data-sld-q]')?.focus(), 60); return; }
  if (d.sldRng) { S.rng = d.sldRng; if (S.rng === 'c') { const [f, t2] = span(); S.f = S.f || f; S.t = S.t || t2; paint(); return; } S.menu = false; S.wa = ''; ask(0); return; }
  if (d.sldGo) { const f = dlg()?.querySelector('[data-sld-f]')?.value, t2 = dlg()?.querySelector('[data-sld-t]')?.value; if (!/^2\d{3}-\d\d-\d\d$/.test(f || '') || !/^2\d{3}-\d\d-\d\d$/.test(t2 || '')) { C.notice('Dono tareekh poori likhein'); return; } S.f = f; S.t = t2; S.menu = false; S.wa = ''; ask(0); return; }
  if (d.sldBr) { const on = new Set((D?.br || []).map(b => String(b.id))); if (on.has(d.sldBr)) { if (on.size <= 1) { C.notice('Kam az kam ek godam'); return; } on.delete(d.sldBr); } else { if (on.size >= 4) { C.notice('Zyada se zyada 4 godam'); return; } on.add(d.sldBr); }
    const ord = (D?.all || []).map(b => String(b.id)).filter(x => on.has(x)); S.b = ord.join(','); S.wa = ''; ask(0); return; }
  if (d.sldRef) { S.menu = false; S.wa = ''; ask(0); return; }
  if (!D) { C.notice('Ledger abhi tayyar nahi'); return; }
  if (d.sldPdf) { dlg()?.close(); C.pdf(pdfHTML(D), 'Stock ledger ' + D.item.n); return; }
  if (d.sldTh) { if (!S.pr) thGo(D); return; }
  if (d.sldA4) { a4Go(D); return; }
  if (d.sldWa) { if (S.wa !== 'w') ask(1); return; }
}
export const _t = { span, pdfHTML, slipText, S };
