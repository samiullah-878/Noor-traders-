// ret-ledger.js — v1.0 (app v2.449.0, 7 Dec 2026): ↩ SALE RETURN LEDGER
// malik: "sale return ka ledger — kis system se sale return dala gaya, with time, amount · jaise stock ka ledger bana hai same waise"
// Data: PC ret-ledger.js (rate-change ke andar, SIRF POS parhta hai) — hukum retLedReq/<id> {f, t, wa} -> jawab usi doc mein {st ok, j}.
//   Har wapsi: waqt · return # · party · raqam · 🖥 kis PC se (POS ki 'at PC:' likhai -> NT-PRINT naam) · 👤 login · asal bill # · cash / udhaar.
//   Tap = items + POS ki har likhai (bana / badla / post). Cancel = kata hua (jor mein nahi). Stock fraq ki wapsi bahar (sirf ginti).
// Screen: apni <dialog id=rldDlg> (phone back = ek qadam, window.ntRldClose) — Stock ledger jaisi. Saamne sirf list + chhoti patti;
//   tareekh / PC ka chunao / taza ⋮ mein; neeche 4 chhote chips: 📄 PDF (kholo + bhejo) · 🖨 Thermal (khataPrints k 'txt') · 🖨 A4 (a4Queue k 'rled') ·
//   📲 WhatsApp (PC PDF bana kar dukan ke Business number se malik ke number par). CAP sale.retled (OPT_IN — malik tick kare). Khareed rate / nafa NAHI. AI nahi.
let C = null, un = null, tmr = [], reqN = 0;
const S = { rng: '0', f: '', t: '', pc: '', D: null, load: false, slow: false, err: '', menu: false, open: '', wa: '', waWhy: '', pr: '', a4: [], busyA4: false };
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const p2 = n => String(n).padStart(2, '0'), dk = d => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
const rs = n => new Intl.NumberFormat('en-PK', { maximumFractionDigits: 0 }).format(Math.round(Number(n) || 0));
const num = n => { n = Math.round((Number(n) || 0) * 1000) / 1000; return Math.abs(n - Math.round(n)) < 0.0005 ? String(Math.round(n)) : String(n); };
const dmy = s => String(s || '').split('-').reverse().join('-');
const MN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], DN = ['Itwar', 'Peer', 'Mangal', 'Budh', 'Jumeraat', 'Juma', 'Hafta'];
const hm = at => { if (!at) return ''; const d = new Date(at); let h = d.getHours(); const a = h >= 12 ? 'pm' : 'am'; h = h % 12 || 12; return `${h}:${p2(d.getMinutes())} ${a}`; };
const tmA = at => { if (!at) return ''; const d = new Date(at); let h = d.getHours(); const a = h >= 12 ? 'pm' : 'am'; h = h % 12 || 12; return `${p2(d.getDate())}-${p2(d.getMonth() + 1)} ${h}:${p2(d.getMinutes())}${a}`; };
const dayLab = s => { const [y, m, d] = String(s).split('-').map(Number); if (!y) return s; const D = new Date(y, m - 1, d); return `${DN[D.getDay()]} ${d} ${MN[m - 1]}`; };
const dlg = () => document.getElementById('rldDlg');
const RNG = [['0', 'Aaj'], ['1', 'Kal'], ['7', '7 din'], ['30', '30 din'], ['m', 'Is mahine'], ['c', '🗓 Apni tareekh']];
const pcLab = p => (!p || p === '—') ? 'PC naam nahi' : p;
try { const v = localStorage.getItem('sam-rld-rng'); if (v && RNG.some(x => x[0] === v) && v !== 'c') S.rng = v; } catch {}
function span() {
  const n = new Date(), a = new Date(n), b = new Date(n);
  if (S.rng === 'c' && S.f && S.t) return S.f <= S.t ? [S.f, S.t] : [S.t, S.f];
  if (S.rng === '1') { a.setDate(a.getDate() - 1); b.setDate(b.getDate() - 1); }
  else if (S.rng === '7') a.setDate(a.getDate() - 6);
  else if (S.rng === '30') a.setDate(a.getDate() - 29);
  else if (S.rng === 'm') a.setDate(1);
  return [dk(a), dk(b)];
}
const rngLab = () => { const [f, t] = span(); return S.rng === 'c' ? (f === t ? dmy(f) : `${dmy(f)} se ${dmy(t)}`) : (RNG.find(x => x[0] === S.rng) || RNG[0])[1]; };
const rowsOf = D => (D?.rows || []).filter(r => !S.pc || (r.pc || '—') === S.pc);
function totOf(rows) {   // chuni PC ka jor (sab = PC ka diya hua tot)
  const t = { n: 0, rs: 0, c: 0, cRs: 0, u: 0, uRs: 0, x: 0, xRs: 0 };
  for (const r of rows) { if (r.x) { t.x++; t.xRs += r.t; continue; } t.n++; t.rs += r.t; if (r.k === 'u') { t.u++; t.uRs += r.t; } else { t.c++; t.cRs += r.t; } }
  return t;
}

export function rldSetup(ctx) {
  C = ctx; if (rldSetup.on) return; rldSetup.on = true;
  document.addEventListener('click', onClick);
  window.ntRldClose = () => { const d = dlg(); if (!d || !d.open) return false; if (S.menu) { S.menu = false; paint(); return true; } if (S.open) { S.open = ''; paint(); return true; } d.close(); return true; };
}
export function rldOpen(day) {
  if (!C) return;
  let d = dlg();
  if (!d) { d = document.createElement('dialog'); d.id = 'rldDlg'; d.className = 'sld-dlg rld-dlg'; document.body.appendChild(d);
    d.addEventListener('cancel', e => { if (S.menu || S.open) { e.preventDefault(); window.ntRldClose(); } });
    d.addEventListener('close', () => { if (d.open) return; stopReq(); }); }
  S.menu = false; S.open = ''; S.err = ''; S.wa = ''; S.pr = '';
  if (/^\d{4}-\d{2}-\d{2}$/.test(String(day || ''))) { S.rng = 'c'; S.f = S.t = String(day); }
  else if (S.rng === 'c') { try { const v = localStorage.getItem('sam-rld-rng'); S.rng = v && v !== 'c' && RNG.some(x => x[0] === v) ? v : '0'; } catch { S.rng = '0'; } }
  S.D = null; ask(0);
  paint(); if (!d.open) d.showModal();
}
function stopReq() { try { un && un(); } catch {} un = null; tmr.forEach(clearTimeout); tmr = []; }
async function ask(wa) {
  const my = ++reqN, [f, t] = span();
  stopReq();
  if (wa) { S.wa = 'w'; S.waWhy = ''; } else { S.load = true; S.slow = false; S.err = ''; }
  paint();
  try {
    const id = await C.cloud.retLedAsk({ f, t, wa: wa ? 1 : 0, nm: C.name() });
    let got = false;
    un = C.cloud.retLedWatch(id, (x, e) => {
      if (my !== reqN) return;
      if (e && !got) { S.load = false; if (wa) { S.wa = 'x'; S.waWhy = 'Ijazat / internet: ' + (e.message || e); } else S.err = 'Jawab nahi parh sake: ' + (e.message || e); paint(); return; }
      if (!x || x.st === 'new') return;
      if (x.st === 'err') { got = true; S.load = false; if (wa) { S.wa = 'x'; S.waWhy = x.err || ''; } else S.err = x.err || 'PC ne ghalti di'; paint(); return; }
      if (x.st === 'ok') {
        if (!got) { got = true; try { S.D = JSON.parse(x.j); } catch { S.err = 'Jawab kharab'; } S.load = false; S.slow = false;
          if (S.pc && !(S.D?.rows || []).some(r => (r.pc || '—') === S.pc)) S.pc = ''; }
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
function rowHTML(r, D) {
  const open = S.open === r.id, other = r.d && r.at && dk(new Date(r.at)) !== r.d;
  const meta = [`🕒 ${esc(hm(r.at))}${other ? ` <small>(tareekh ${esc(dmy(r.d))})</small>` : ''}`, `<span class="pc${r.pc ? '' : ' no'}">🖥 ${esc(r.pc || '?')}</span>`, r.u ? `👤 ${esc(r.u)}` : '', r.sno ? `🧾 #${esc(r.sno)}` : ''].filter(Boolean).join(' · ');
  let x = '';
  if (open) {
    const its = (r.it || []).map(i => `<div class="rld-it"><span>${esc(i[0])}</span><i>${num(i[1])} × ${rs(i[2])}</i><b>${rs(i[1] * i[2])}</b></div>`).join('') + (r.itn > (r.it || []).length ? `<p class="sld-none">… ${r.itn - r.it.length} aur items</p>` : '');
    const acts = (r.a || []).map(a => `<li><b>${esc(a[0] || 'POS')}</b> · 👤 ${esc(a[1] || '?')} · 🖥 ${esc(a[2] || '?')}<small>${esc(a[3] || '')}</small></li>`).join('');
    x = `<div class="rld-x">${its || (D.cut ? '<p class="sld-none">Items PDF / PC mein (lambi list)</p>' : r.itn ? '' : '<p class="sld-none">Items ki tafseel nahi mili</p>')}
      <div class="rld-kv">${r.b ? `<span>🏬 ${esc(r.b)}</span>` : ''}<span>${r.k === 'u' ? '📒 Udhaar — party ke khate mein, galle se minus nahi' : '💵 Cash — galle se minus'}</span>${r.sno ? `<span>🧾 Asal bill #${esc(r.sno)}</span>` : '<span>🧾 Kisi bill se juri nahi</span>'}${r.up ? `<span>✏️ Badla: ${esc(r.up[0] || '?')} · ${esc(tmA(r.up[1]))}</span>` : ''}${r.ds ? `<span>📝 ${esc(r.ds)}</span>` : ''}</div>
      ${acts ? `<small class="sld-lab">🖥 POS ki likhai</small><ul class="rld-acts">${acts}</ul>` : '<p class="sld-note">POS ne is wapsi par PC ka naam nahi likha</p>'}</div>`;
  }
  return `<div class="rld-r${r.x ? ' cx' : ''}${r.k === 'u' ? ' ud' : ''}${open ? ' is-in' : ''}" data-rld-row="${esc(r.id)}"><div class="l1"><b class="no">↩ #${esc(r.no)}</b><span class="p">${esc(r.p || '—')}</span>${r.x ? '<em class="tg x">⛔ Cancel</em>' : `<em class="tg ${r.k === 'u' ? 'u' : 'c'}">${r.k === 'u' ? 'Udhaar' : 'Cash'}</em>`}<b class="am">Rs ${rs(r.t)}</b></div><div class="l2">${meta}</div>${x}</div>`;
}
function bodyHTML(D) {
  const rows = rowsOf(D).slice().reverse(), T = S.pc ? totOf(rowsOf(D)) : D.tot, multi = D.f !== D.t;
  const pcs = (D.pcs || []).map(p => `<button type="button" class="${S.pc === p[0] ? 'is-in' : ''}" data-rld-pcf="${esc(p[0])}">🖥 ${esc(pcLab(p[0]))} <b>${p[1]}</b> · Rs ${rs(p[2])}</button>`).join('');
  let o = `<div class="rld-sum"><div class="k"><span>Kul wapsi<b>${T.n}</b></span><span class="t">Raqam<b>Rs ${rs(T.rs)}</b></span><span class="c">💵 Cash<b>Rs ${rs(T.cRs)}</b></span><span class="u">📒 Udhaar<b>Rs ${rs(T.uRs)}</b></span></div>
    ${pcs ? `<div class="rld-pcs">${pcs}</div>` : ''}${T.x ? `<small class="sld-note">⛔ Cancel ${T.x} (Rs ${rs(T.xRs)}) — jor mein nahi</small>` : ''}</div>`;
  if (!rows.length) return o + '<p class="sld-none">Is arsay mein koi sale return nahi</p>';
  let last = '';
  for (const r of rows.slice(0, 800)) {
    if (multi && r.d !== last) { last = r.d; const dr = rows.filter(z => z.d === r.d && !z.x); o += `<div class="rld-day"><b>${esc(dayLab(r.d))}</b><span>${dr.length} wapsi · Rs ${rs(dr.reduce((s, z) => s + z.t, 0))}</span></div>`; }
    o += rowHTML(r, D);
  }
  if (rows.length > 800) o += `<p class="sld-none">… ${rows.length - 800} purani wapsi PDF mein</p>`;
  return o;
}
function menuHTML() {
  const [f, t] = span(), pcs = S.D?.pcs || [];
  return `<div class="sld-menu"><small class="sld-lab">📅 Tareekh</small><div class="sld-chips">${RNG.map(([k, l]) => `<button type="button" class="${S.rng === k ? 'is-in' : ''}" data-rld-rng="${k}">${l}</button>`).join('')}</div>
    ${S.rng === 'c' ? `<div class="sld-dates"><input type="date" data-rld-f value="${esc(S.f || f)}"><span>se</span><input type="date" data-rld-t value="${esc(S.t || t)}"><button type="button" class="is-in" data-rld-go="1">✓ Dikhao</button></div>` : ''}
    ${pcs.length ? `<small class="sld-lab">🖥 Kis PC ki wapsi</small><div class="sld-chips"><button type="button" class="${!S.pc ? 'is-in' : ''}" data-rld-pcf="">Sab PC</button>${pcs.map(p => `<button type="button" class="${S.pc === p[0] ? 'is-in' : ''}" data-rld-pcf="${esc(p[0])}">${esc(pcLab(p[0]))} · ${p[1]}</button>`).join('')}</div>` : ''}
    <div class="sld-chips"><button type="button" data-rld-ref="1">🔄 Taza karo</button></div></div>`;
}
function html() {
  const D = S.D, T = D ? (S.pc ? totOf(rowsOf(D)) : D.tot) : null;
  const hd = `<div class="sld-hd"><button type="button" class="cl" data-rld-back="1" aria-label="Wapas">‹</button><div class="sld-ti"><b>↩ Sale return ledger</b><small>${T ? `${T.n} wapsi · Rs ${rs(T.rs)}` : 'kis PC / login se wapsi · waqt · raqam'}</small></div><button type="button" class="cl${S.menu ? ' is-in' : ''}" data-rld-menu="1" aria-label="Menu">⋮</button></div>`;
  const pill = `<div class="sld-pill" data-rld-menu="1">📅 ${esc(rngLab())} · 🖥 ${esc(S.pc ? pcLab(S.pc) : 'Sab PC')} <u>⋮ se badlein</u></div>`;
  let body = '';
  if (S.load) body = `<p class="sld-wait">⏳ Shop PC se wapsi ki list aa rahi hai…${S.slow ? '<br><small>PC dheera hai — thora intezar</small>' : ''}</p>` + (D ? `<div class="sld-grid old">${bodyHTML(D)}</div>` : '');
  else if (S.err && !D) body = `<div class="sld-err">✕ ${esc(S.err)}<br><button type="button" data-rld-ref="1">🔄 Dobara</button></div>`;
  else if (D) {
    const nPc = D.tot.np || 0, noPc = D.tot.n - nPc;
    body = (S.err ? `<div class="sld-err">✕ ${esc(S.err)}</div>` : '') + bodyHTML(D) + `<p class="sld-ft">🖥 PC = jis computer se wapsi dali (POS ki likhai se, naam NT-PRINT wala) · bana ${esc(tmA(D.at))}${D.cap ? '<br>⚠️ Sirf pehli 2500 wapsi — tareekh kam karein' : ''}${D.tot.fq ? `<br>Stock fraq ki ${D.tot.fq} wapsi (Rs ${rs(D.tot.fqRs)}) list se bahar — yeh app ke apne ginti wale bill hain` : ''}${noPc > 0 ? `<br>🩺 ${noPc} wapsi par POS ne 'at PC' nahi likha — PC ka naam nahi aa sakta (login phir bhi)${D.smp ? ` · namoona: ${esc(D.smp)}` : ''}` : ''}${D.itErr ? `<br>🩺 Items nahi parhi: ${esc(D.itErr)}` : ''}</p>`;
  }
  const waT = S.wa === 'w' ? '⏳ WhatsApp…' : S.wa === 'ok' ? '✅ Chali gayi' : S.wa === 'x' ? '✕ Nahi gayi' : '📲 WhatsApp';
  const foot = D ? `<div class="sld-ftb">${S.a4.length ? `<div class="sld-pj">${S.a4.slice(0, 4).map(j => `<span class="${j.st === 'done' ? 'ok' : /failed|old/.test(j.st) ? 'al' : ''}" title="${esc(j.err || '')}">${esc(j.lbl)} · ${j.st === 'done' ? '✅' : /failed|old/.test(j.st) ? '✕ ' + esc(String(j.err || '').slice(0, 50)) : j.st === 'printing' ? '🖨' : j.st === 'hold' ? '⚠️ hadd' : '⏳'}</span>`).join('')}</div>` : ''}${S.wa === 'x' && S.waWhy ? `<div class="sld-pj"><span class="al">📲 ${esc(S.waWhy)}</span></div>` : ''}
    <div class="sld-acts"><button type="button" data-rld-pdf="1">📄 PDF</button><button type="button" data-rld-th="1">${S.pr || '🖨 Thermal'}</button><button type="button" data-rld-a4="1"${S.busyA4 ? ' disabled' : ''}>${S.busyA4 ? '⏳ A4…' : '🖨 A4'}</button><button type="button" class="wa" data-rld-wa="1"${S.wa === 'w' ? ' disabled' : ''}>${waT}</button></div></div>` : '';
  return hd + pill + (S.menu ? menuHTML() : '') + `<div class="sld-scroll">${body}</div>` + foot;
}
function paint() { const d = dlg(); if (!d) return; const y = d.querySelector('.sld-scroll')?.scrollTop || 0; d.innerHTML = html(); const sc = d.querySelector('.sld-scroll'); if (sc && y) sc.scrollTop = y; }

// ---- PDF / thermal / A4 ----
const viewOf = D => { const rows = rowsOf(D); return { ...D, rows, tot: S.pc ? { ...D.tot, ...totOf(rows) } : D.tot, pcs: S.pc ? (D.pcs || []).filter(p => p[0] === S.pc) : (D.pcs || []) }; };
const rngTxt = D => D.f === D.t ? dmy(D.f) : `${dmy(D.f)} se ${dmy(D.t)}`;
function pdfHTML(V) {
  const T = V.tot, R = 'style="text-align:right"';
  let o = `<h1>Sale return ledger — ${esc(rngTxt(V))}</h1><p>Kul wapsi ${T.n} · Rs ${rs(T.rs)} · Cash Rs ${rs(T.cRs)} · Udhaar Rs ${rs(T.uRs)}${S.pc ? ' · sirf PC: ' + esc(pcLab(S.pc)) : ''}</p>`;
  if (V.pcs.length) o += `<h2>Kis PC se</h2><table><thead><tr><th>PC</th><th ${R}>Wapsi</th><th ${R}>Raqam</th></tr></thead><tbody>${V.pcs.map(p => `<tr><td>${esc(pcLab(p[0]))}</td><td ${R}>${p[1]}</td><td ${R}>${rs(p[2])}</td></tr>`).join('')}</tbody></table>`;
  o += `<h2>Har wapsi</h2><table><thead><tr><th>Waqt</th><th>Return</th><th>Party</th><th>PC</th><th>Login</th><th>Bill</th><th>Qism</th><th ${R}>Raqam</th></tr></thead><tbody>${V.rows.map(r => `<tr><td>${esc(tmA(r.at))}</td><td>#${esc(r.no)}${r.x ? ' <b>CANCEL</b>' : ''}</td><td>${esc(r.p || '-')}</td><td>${esc(r.pc || '?')}</td><td>${esc(r.u || '-')}</td><td>${r.sno ? '#' + esc(r.sno) : '-'}</td><td>${r.k === 'u' ? 'Udhaar' : 'Cash'}</td><td ${R}>${r.x ? '<s>' + rs(r.t) + '</s>' : rs(r.t)}</td></tr>`).join('')}<tr><td></td><td><b>Kul</b></td><td></td><td></td><td></td><td></td><td></td><td ${R}><b>${rs(T.rs)}</b></td></tr></tbody></table>`;
  return o;
}
function slipText(V) {
  const T = V.tot, L = ['*SALE RETURN LEDGER*', rngTxt(V), `Kul ${T.n} · Rs ${rs(T.rs)}`, `Cash ${rs(T.cRs)} · Udhaar ${rs(T.uRs)}`];
  if (V.pcs.length) { L.push('', '*Kis PC se*'); for (const p of V.pcs) L.push(`${pcLab(p[0]).slice(0, 20)}: ${p[1]} · Rs ${rs(p[2])}`); }
  L.push('');
  for (const r of V.rows.slice(-150)) L.push(`${tmA(r.at)} #${r.no}${r.x ? ' CANCEL' : ''}`, `   ${String(r.p || '-').slice(0, 20)} · ${r.pc || '?'} · ${r.u || '-'}`, `   ${r.k === 'u' ? 'Udhaar' : 'Cash'}  Rs ${rs(r.t)}`);
  return L.join('\n');
}
function a4Pages(V) {   // A4 khara 150 dpi: 1240 x 1754 — saada table (kaali lakeerein)
  const W = 1240, H = 1754, M = 50, RH = 34, X = [M, M + 150, M + 285, M + 545, M + 680, M + 800, M + 915, M + 1030, W - M], T = V.tot, lines = [];
  if (V.pcs.length) { lines.push({ k: 'h', t: 'Kis PC se' }); for (const p of V.pcs) lines.push({ k: 'h2', t: `${pcLab(p[0])}  —  ${p[1]} wapsi  ·  Rs ${rs(p[2])}` }); lines.push({ k: 'gap' }); }
  lines.push({ k: 'th' });
  for (const r of V.rows) lines.push({ k: 'r', c: [tmA(r.at), '#' + r.no, r.p || '-', r.pc || '?', r.u || '-', r.sno ? '#' + r.sno : '-', r.x ? 'Cancel' : r.k === 'u' ? 'Udhaar' : 'Cash', rs(r.t)], b: r.x ? 1 : 0 });
  lines.push({ k: 'r', c: ['', 'Kul', '', '', '', '', '', rs(T.rs)], b: 1 });
  const out = []; let g = null, y = 0, cv = null;
  const page = () => { cv = document.createElement('canvas'); cv.width = W; cv.height = H; g = cv.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); g.fillStyle = '#000'; g.textBaseline = 'middle';
    g.font = 'bold 34px Arial'; g.fillText('NOOR TRADERS — SALE RETURN LEDGER', M, 70); g.font = '22px Arial';
    g.fillText(`${rngTxt(V)}   ·   Kul ${T.n} · Rs ${rs(T.rs)}   ·   Cash ${rs(T.cRs)} · Udhaar ${rs(T.uRs)}   ·   safha ${out.length + 1}`, M, 112); y = 150; out.push(cv); };
  const fit = (s, w) => { s = String(s); while (s.length > 1 && g.measureText(s).width > w) s = s.slice(0, -2) + '…'; return s; };
  const cells = (c, bold, head) => { if (head) { g.fillStyle = '#000'; g.fillRect(M, y, W - 2 * M, RH); g.fillStyle = '#fff'; } else g.fillStyle = '#000';
    g.font = (bold || head ? 'bold ' : '') + '20px Arial';
    c.forEach((s, i) => { const w = X[i + 1] - X[i] - 12; s = fit(s, w); if (i === 7) { g.textAlign = 'right'; g.fillText(s, X[i + 1] - 7, y + RH / 2); } else { g.textAlign = 'left'; g.fillText(s, X[i] + 7, y + RH / 2); } });
    g.textAlign = 'left'; g.strokeStyle = '#000'; g.lineWidth = head ? 2 : 1; g.strokeRect(M, y, W - 2 * M, RH); if (!head) { g.beginPath(); for (let i = 1; i < 8; i++) { g.moveTo(X[i], y); g.lineTo(X[i], y + RH); } g.stroke(); } y += RH; };
  const HEAD = ['Waqt', 'Return', 'Party', 'PC', 'Login', 'Bill', 'Qism', 'Raqam'];
  page();
  for (const L of lines) {
    if (L.k === 'gap') { y += 18; continue; }
    if (y + RH * 2 > H - 50) { page(); if (L.k === 'r') cells(HEAD, 1, 1); }
    if (L.k === 'h') { g.fillStyle = '#000'; g.font = 'bold 24px Arial'; g.fillText(L.t, M, y + 18); y += 40; }
    else if (L.k === 'h2') { g.fillStyle = '#000'; g.font = '21px Arial'; g.fillText(fit(L.t, W - 2 * M), M + 10, y + 14); y += 30; }
    else if (L.k === 'th') cells(HEAD, 1, 1);
    else cells(L.c, L.b, 0);
  }
  return out;
}
function jpgOf(cv, limit = 860000) { let q = 0.9, s = cv.toDataURL('image/jpeg', q); while (s.length > limit && q > 0.5) { q -= 0.1; s = cv.toDataURL('image/jpeg', q); } return s.length <= limit ? s : ''; }
function thOf(cv) { const k = 150 / Math.max(cv.width, cv.height), t = document.createElement('canvas'); t.width = Math.round(cv.width * k); t.height = Math.round(cv.height * k); t.getContext('2d').drawImage(cv, 0, 0, t.width, t.height); const s = t.toDataURL('image/jpeg', 0.6); return s.length < 38000 ? s : ''; }
const tms = v => typeof v === 'number' ? v : v?.toMillis ? v.toMillis() : v?.seconds ? v.seconds * 1000 : 0;
function a4Pc() { return new Promise(res => { let done = false, u = null, last; const fin = v => { if (done) return; done = true; try { u && u(); } catch {} res(v); };
  try { u = C.cloud.listenA4Pc(d => { last = d; if (d === undefined || (d && Date.now() - tms(d.at) < 20 * 60000)) fin(d); }); if (done) { try { u(); } catch {} } } catch { fin(undefined); } setTimeout(() => fin(last), 5000); }); }
async function a4Go(V) {
  if (S.busyA4) return; S.busyA4 = true; paint();
  try {
    const pc = await a4Pc();
    if (pc === null) throw Error('A4 Print abhi set nahi — ☰ 🖨 A4 Print mein printer chunein');
    if (pc && Date.now() - tms(pc.at) > 20 * 60000) throw Error('🖥 Dukan ka PC jawab nahi de raha (PC on karein)');
    if (pc && !pc.use) throw Error('🖨 A4 printer nahi mila — ☰ 🖨 A4 Print → ⋮ Printer chunein');
    const pages = a4Pages(V), n = pages.length;
    if (n > 6 && !confirm(`${n} safhe chhapenge — chhapein?`)) return;
    for (let i = 0; i < n; i++) {
      const img = jpgOf(pages[i]); if (!img) throw Error('safha bohat bara bana');
      const id = await C.cloud.a4Queue({ img, th: thOf(pages[i]), k: 'rled', to: 'a4', ph: '', t: `Sale return ledger ${rngTxt(V)} ${i + 1}/${n}`.slice(0, 100), byName: String(C.name() || '').slice(0, 60), copies: 1 });
      const j = { id, lbl: `🖨 A4 ${i + 1}/${n}`, st: 'new', err: '', un: null }; S.a4.unshift(j); while (S.a4.length > 8) { const o = S.a4.pop(); try { o.un && o.un(); } catch {} }
      j.un = C.cloud.watchA4Job(id, d => { if (!d) return; const was = j.st; j.st = String(d.status || 'new'); j.err = String(d.err || '');
        if (was !== j.st && j.st === 'done') C.notice(`✅ ${j.lbl} chhap gaya`); if (was !== j.st && /failed|old/.test(j.st)) C.notice(`✕ ${j.lbl} nahi chhapa: ${j.err.slice(0, 80)}`);
        if (/done|failed|old/.test(j.st)) { try { j.un && j.un(); } catch {} j.un = null; } if (dlg()?.open) paint(); });
    }
    C.notice(`🖨 ⏳ ${n} safha A4 printer ko bheja`);
  } catch (e) { C.notice('✕ A4: ' + (e?.message || e)); }
  finally { S.busyA4 = false; if (dlg()?.open) paint(); }
}
async function thGo(V) {
  const n = V.rows.length;
  if (!confirm(n > 40 ? `Thermal par ${n} wapsi chhapengi (kaghaz zyada lagega) — chhapein?` : 'Dukan ke thermal printer par return ledger chhapein?')) return;
  S.pr = '⏳'; paint();
  const end = t => { S.pr = t; paint(); setTimeout(() => { S.pr = ''; if (dlg()?.open) paint(); }, 3000); };
  try {
    const id = await C.cloud.requestKhataPrint({ j: JSON.stringify({ k: 'txt', t: 'SALE RETURN LEDGER', x: slipText(V) }), name: ('Sale return ' + rngTxt(V)).slice(0, 80), byName: C.name() });
    let done = false; const u = C.cloud.watchKhataPrint?.(id, x => { const s = x?.status; if (!s || s === 'new' || done) return; done = true; try { u?.(); } catch {} C.notice(s === 'done' ? '🖨 Return ledger chhap gaya' : '✕ Nahi chhapa: ' + (x.err || s)); end(s === 'done' ? '✅' : '✕'); });
    setTimeout(() => { if (done) return; done = true; try { u?.(); } catch {} C.notice('⚠️ 45 s mein PC ka jawab nahi aaya — shop PC chal raha hai?'); end('⚠️'); }, 45000);
  } catch (e) { C.notice('❌ Print nahi gaya: ' + (e?.message || e)); end('✕'); }
}
function onClick(e) {
  const t = e.target.closest?.('#rldDlg [data-rld-back],#rldDlg [data-rld-menu],#rldDlg [data-rld-rng],#rldDlg [data-rld-go],#rldDlg [data-rld-pcf],#rldDlg [data-rld-ref],#rldDlg [data-rld-pdf],#rldDlg [data-rld-th],#rldDlg [data-rld-a4],#rldDlg [data-rld-wa],#rldDlg [data-rld-row]'); if (!t || !C) return;
  const d = t.dataset, D = S.D;
  if (d.rldBack) { window.ntRldClose(); return; }
  if (d.rldMenu) { S.menu = !S.menu; paint(); return; }
  if (d.rldRng) { S.rng = d.rldRng; if (S.rng === 'c') { const [f, t2] = span(); S.f = S.f || f; S.t = S.t || t2; paint(); return; } try { localStorage.setItem('sam-rld-rng', S.rng); } catch {} S.menu = false; S.wa = ''; ask(0); return; }
  if (d.rldGo) { const f = dlg()?.querySelector('[data-rld-f]')?.value, t2 = dlg()?.querySelector('[data-rld-t]')?.value; if (!/^2\d{3}-\d\d-\d\d$/.test(f || '') || !/^2\d{3}-\d\d-\d\d$/.test(t2 || '')) { C.notice('Dono tareekh poori likhein'); return; } S.f = f; S.t = t2; S.menu = false; S.wa = ''; ask(0); return; }
  if (d.rldPcf != null && t.matches('[data-rld-pcf]')) { S.pc = S.pc === d.rldPcf ? '' : d.rldPcf; S.open = ''; paint(); return; }
  if (d.rldRef) { S.menu = false; S.wa = ''; ask(0); return; }
  if (d.rldRow) { S.open = S.open === d.rldRow ? '' : d.rldRow; paint(); return; }
  if (!D) { C.notice('Ledger abhi tayyar nahi'); return; }
  const V = viewOf(D);
  if (d.rldPdf) { dlg()?.close(); C.pdf(pdfHTML(V), 'Sale return ledger ' + rngTxt(V)); return; }
  if (d.rldTh) { if (!S.pr) thGo(V); return; }
  if (d.rldA4) { a4Go(V); return; }
  if (d.rldWa) { if (S.wa !== 'w') ask(1); return; }
}
export const _t = { span, pdfHTML, slipText, totOf, viewOf, a4Pages, html, S };
