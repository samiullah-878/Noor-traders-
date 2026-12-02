// malik-qr.js v1.0 (app v2.431.0, 2 Dec 2026) — 📲 QR SE MALIK LOGIN + 🔗 SITE KA QR
// malik: "apni site ka QR bana do — scan karun kisi bhi mobile par to auto MERI ID ke saath khul jaye" → plan OK: "Dono".
//   🔑 Naya phone jodo = har dafa NAYA QR (sirf 2 min, sirf 1 dafa). Raaz (43 harf) sirf QR mein — Firestore mein sirf us ka sha256 (blueAccess/ownerQr).
//      Naya phone scan → site khulti hai (#mq=raaz, app foran URL se hata deti hai) → ownerLogin/<uid> {qr} → shop PC (owner-login v2.2) token → malik login.
//      Khirki band / waqt khatam = QR band (st 'x' / 'old'). Istemal = st 'used' → yahan ✅ + naya phone 👑 Mere devices mein.
//   🔗 Site ka QR = sirf app ka link (login nahi) — dukan par chhapne ke liye PDF (kholo + bhejo). AI NAHI.
export const SITE = 'https://samiullah-878.github.io/Noor-traders-/';
const AGE = 120000;
let C = null, T = 'k', tok = '', h = '', made = 0, st = '', usedDev = '', err = '', iv = null, un = null, qrLib = null, jsLib = null, pcWarn = '';

export function mqSetup(ctx) { C = ctx; css(); }
const E = s => C.esc(String(s ?? ''));
const b64u = a => btoa(String.fromCharCode(...a)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
async function sha(s) { const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)); return [...new Uint8Array(d)].map(x => x.toString(16).padStart(2, '0')).join(''); }
const withT = (p, ms) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(Error('Internet dheema — dobara koshish karein')), ms))]);
function lib(src, test) { return new Promise((ok, no) => { if (test()) return ok(); const s = document.createElement('script'); s.src = new URL(src, import.meta.url).href; s.onload = () => test() ? ok() : no(Error('library')); s.onerror = () => no(Error('Library load nahi hui (internet?)')); document.head.appendChild(s); }); }
const qrReady = () => (qrLib = qrLib || lib('./vendor/qrcode.js?v=1.4.4', () => !!window.qrcode).catch(e => { qrLib = null; throw e; }));
function qrSvg(text) { const x = window.qrcode(0, 'M'); x.addData(text); x.make(); return x.createSvgTag({ cellSize: 6, margin: 4, scalable: true }); }

const dlg = () => document.getElementById('mqDlg');
export function mqOpen(t) {
  if (!C) return;
  T = t === 's' ? 's' : 'k';
  let d = dlg();
  if (!d) {
    d = document.createElement('dialog'); d.id = 'mqDlg'; d.className = 'mq-dlg'; document.body.appendChild(d);
    d.addEventListener('click', e => { if (e.target === d) { d.close(); return; } onClick(e); });
    d.addEventListener('close', shut);
  }
  paint(); if (!d.open) d.showModal();
  if (!un) un = C.cloud.listenOwnerQr(onQr);
  if (!iv) iv = setInterval(tick, 1000);
  pcCheck();
  if (T === 'k' && st !== 'new' && st !== 'mk') make(); else drawQr();
}
function shut() {   // khirki band = QR band (koi photo le le to bhi bekaar)
  clearInterval(iv); iv = null; try { un && un(); } catch {} un = null;
  if (st === 'new' && h) C.cloud.ownerQrCancel(h).catch(() => {});
  tok = ''; st = ''; h = ''; usedDev = ''; err = '';
}
async function pcCheck() {
  pcWarn = '';
  try {
    const p = await withT(C.cloud.getPcStatusOnce(), 8000);
    const at = Number(p?.at) || 0, row = (p?.services || []).find(x => /owner-login/.test(String(x.script || '')));
    if (!at || Date.now() - at > 10 * 60000) pcWarn = '⚠️ Shop PC chup lag raha hai' + (at ? ' (aakhri khabar ' + C.ago(at) + ')' : '') + ' — QR PC jaanchta hai, PC band ho to nahi chalega. Wahan code / password se login karein.';
    else if (row && row.ok === false) pcWarn = '⚠️ Shop PC par login wali script (owner-login) band hai — 3-5 min mein khud chalegi.';
  } catch {}
  const w = dlg()?.querySelector('[data-mq-pc]'); if (w) { w.textContent = pcWarn; w.hidden = !pcWarn; }
}
async function make() {
  if (h && st === 'new') C.cloud.ownerQrCancel(h).catch(() => {});
  const a = new Uint8Array(32); crypto.getRandomValues(a);
  const t = b64u(a), hh = await sha(t);
  tok = ''; h = hh; st = 'mk'; err = ''; usedDev = ''; paint();
  try { await Promise.all([withT(C.cloud.ownerQrMake(hh, C.dev, navigator.userAgent), 12000), qrReady()]); if (h !== hh) return; tok = t; made = Date.now(); st = 'new'; }
  catch (e) { if (h !== hh) return; st = 'err'; err = e?.message || String(e); h = ''; }
  paint(); drawQr();
}
function onQr(d) {
  if (!d || !h || d.h !== h) return;
  if (d.st === 'used' && st !== 'used') {
    st = 'used'; tok = ''; usedDev = String(d.usedDev || ''); paint();
    C.notice('✅ Naya phone malik login ho gaya' + (usedDev ? ' — ' + usedDev : ''));
    try { C.audit?.({ area: 'login', act: 'owner-qr-made', what: '📲 QR se naya phone jora' + (usedDev ? ' · ' + usedDev : '') }); } catch {}
  } else if (d.st === 'old' && st === 'new') { st = 'old'; tok = ''; paint(); }
}
function tick() {
  if (st !== 'new') return;
  const left = AGE - (Date.now() - made);
  if (left <= 0) { st = 'old'; tok = ''; C.cloud.ownerQrCancel(h, 'old').catch(() => {}); paint(); return; }
  const el = dlg()?.querySelector('[data-mq-left]'); if (el) el.textContent = Math.floor(left / 60000) + ':' + String(Math.floor(left / 1000) % 60).padStart(2, '0');
}

function keyHTML() {
  const pill = st === 'mk' ? ['w', '⏳ QR ban raha hai…']
    : st === 'new' ? ['ok', '🟢 Naye phone ke camera se scan karein · ⏱ <b data-mq-left>2:00</b>']
    : st === 'used' ? ['ok', '✅ Phone jur gaya' + (usedDev ? ' — ' + E(usedDev) : '') + ' · 👑 Mere devices mein aa jayega']
    : st === 'old' ? ['bad', '⌛ Waqt khatam — 🔄 Naya QR dabayein']
    : st === 'err' ? ['bad', '✕ QR nahi bana: ' + E(err)] : ['w', '⏳ …'];
  const box = st === 'new' && tok ? '<div class="mq-qr" data-mq-qr="k">⏳</div>'
    : `<div class="mq-qr off">${st === 'used' ? '✅' : st === 'mk' ? '⏳' : '⌛'}</div>`;
  return `<div class="mq-pill ${pill[0]}">${pill[1]}</div>${box}
    <div class="mq-row"><button type="button" class="mq-b pri" data-mq-new="1">🔄 Naya QR</button></div>
    <p class="mq-pc" data-mq-pc ${pcWarn ? '' : 'hidden'}>${E(pcWarn)}</p>
    <p class="mq-note">Naye phone ka camera kholein → QR scan → site Chrome mein khulegi aur aap ki ID se login ho jayega (shop PC 1–2 second mein tasdeeq karta hai). Sirf <b>2 minute</b> aur sirf <b>ek dafa</b> chalta hai.</p>
    <p class="mq-warn">⚠️ Yeh QR kisi ko mat bhejein, photo na lene dein — scan karne wala malik ban jata hai. Khirki band karte hi QR band.</p>`;
}
function siteHTML() {
  return `<div class="mq-qr" data-mq-qr="s">⏳</div>
    <div class="mq-link"><span>${E(SITE)}</span></div>
    <div class="mq-row"><button type="button" class="mq-b" data-mq-copy="1">📋 Link copy</button><button type="button" class="mq-b pri" data-mq-pdf="1">📄 PDF (chhapne ke liye)</button></div>
    <p class="mq-note">Is QR se sirf app khulti hai — login nahi hota. Malik code / password se, mulazim 📱 Device jorne se. Dukan par chhap kar laga sakte hain.</p>`;
}
function paint() {
  const d = dlg(); if (!d) return;
  d.innerHTML = `<div class="mq-hd"><b>📲 QR</b><button type="button" class="mq-x" data-mq-close="1" aria-label="Band">✕</button></div>
    <div class="mq-tabs"><button type="button" class="${T === 'k' ? 'is-in' : ''}" data-mq-tab="k">🔑 Naya phone jodo</button><button type="button" class="${T === 's' ? 'is-in' : ''}" data-mq-tab="s">🔗 Site ka QR</button></div>
    <div class="mq-body">${T === 'k' ? keyHTML() : siteHTML()}</div>`;
  if (T === 'k') tick();
  drawQr();
}
async function drawQr() {
  const el = dlg()?.querySelector('[data-mq-qr]'); if (!el) return;
  const text = el.dataset.mqQr === 's' ? SITE : tok ? SITE + '#mq=' + tok : ''; if (!text) return;
  try { await qrReady(); const now = dlg()?.querySelector('[data-mq-qr]'); if (now && now.dataset.mqQr === el.dataset.mqQr) now.innerHTML = qrSvg(text); }
  catch (e) { el.textContent = '✕ ' + (e?.message || e); }
}
async function onClick(e) {
  const t = e.target.closest?.('[data-mq-close],[data-mq-tab],[data-mq-new],[data-mq-copy],[data-mq-pdf]'); if (!t) return;
  const v = t.dataset;
  if (v.mqClose) { dlg()?.close(); return; }
  if (v.mqTab) { if (T === v.mqTab) return; T = v.mqTab; paint(); if (T === 'k' && st !== 'new' && st !== 'mk') make(); return; }
  if (v.mqNew) { make(); return; }
  if (v.mqCopy) { try { await navigator.clipboard.writeText(SITE); C.notice('✓ Link copy ho gaya'); } catch { prompt('Link copy karein:', SITE); } return; }
  if (v.mqPdf) { t.disabled = true; t.textContent = '⏳ PDF…'; try { await sitePdf(); } catch (er) { C.notice('PDF nahi bani: ' + (er?.message || er)); } t.disabled = false; t.textContent = '📄 PDF (chhapne ke liye)'; }
}
function poster() {   // A4 (1240 × 1754 = 150 dpi) — QR ek path (chhota / bara karne par khanon ke beech lakeer nahi)
  const W = 1240, H = 1754, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d');
  g.fillStyle = '#fff'; g.fillRect(0, 0, W, H);
  const gr = g.createLinearGradient(0, 0, W, 0); gr.addColorStop(0, '#13285a'); gr.addColorStop(1, '#2350b8'); g.fillStyle = gr; g.fillRect(0, 0, W, 250);
  g.fillStyle = '#f2c94c'; g.fillRect(0, 250, W, 12);
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff';
  g.font = '800 104px system-ui, sans-serif'; g.fillText('NOOR TRADERS', W / 2, 110);
  g.font = '600 46px system-ui, sans-serif'; g.globalAlpha = 0.88; g.fillText('Blue Khata app', W / 2, 196); g.globalAlpha = 1;
  const x = window.qrcode(0, 'M'); x.addData(SITE); x.make();
  const n = x.getModuleCount(), cell = Math.floor(860 / (n + 8)), qs = cell * (n + 8), qx = (W - qs) / 2, qy = 340;
  g.fillStyle = '#eef2fb'; g.fillRect(qx - 14, qy - 14, qs + 28, qs + 28); g.fillStyle = '#fff'; g.fillRect(qx, qy, qs, qs);
  g.fillStyle = '#0b1530'; g.beginPath(); for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (x.isDark(r, c)) g.rect(qx + (c + 4) * cell, qy + (r + 4) * cell, cell, cell); g.fill();
  let y = qy + qs + 110;
  g.fillStyle = '#0b1530'; g.font = '800 64px system-ui, sans-serif'; g.fillText('Camera se scan karein', W / 2, y);
  y += 100; g.font = '700 70px "Noto Nastaliq Urdu", "Jameel Noori Nastaleeq", "Noto Naskh Arabic", serif'; g.direction = 'rtl'; g.fillText('کیمرے سے اسکین کریں', W / 2, y); g.direction = 'ltr';
  y += 110; g.fillStyle = '#2350b8'; g.font = '600 38px system-ui, sans-serif'; g.fillText(SITE.replace(/^https:\/\//, ''), W / 2, y);
  g.fillStyle = '#51607f'; g.font = '500 30px system-ui, sans-serif'; g.fillText('Login: malik ka code / password  ·  mulazim: Device jorna', W / 2, H - 70);
  return cv.toDataURL('image/jpeg', 0.92);
}
async function sitePdf() {
  await qrReady(); jsLib = jsLib || lib('./vendor/jspdf.js', () => !!window.jspdf).catch(e => { jsLib = null; throw e; }); await jsLib;
  const img = poster();
  const prepare = async () => { const { jsPDF } = window.jspdf, doc = new jsPDF({ unit: 'mm', format: 'a4' }); doc.addImage(img, 'JPEG', 0, 0, 210, 297); return doc.output('blob'); };
  const html = `<h2>🔗 Blue Khata — site ka QR</h2><img src="${img}" alt="Site ka QR" style="width:100%;max-width:520px;border:1px solid #ccd;border-radius:10px">`;
  C.pdfFile(html, 'Site ka QR', prepare, 'Noor-Traders-site-QR.pdf');
}
function css() {
  if (document.getElementById('mqCss')) return;
  const s = document.createElement('style'); s.id = 'mqCss';
  s.textContent = `dialog.mq-dlg{border:0;padding:0;border-radius:20px;width:min(440px,95%);max-width:95%;max-height:92%;background:#fff;color:#1b2b4b;box-shadow:0 24px 60px rgba(10,20,50,.35);overflow:auto}
dialog.mq-dlg::backdrop{background:rgba(8,16,40,.55)}
.mq-hd{display:flex;align-items:center;justify-content:space-between;padding:12px 14px 4px;font-size:16px}
.mq-tabs{display:flex;gap:6px;padding:4px 14px 8px;flex-wrap:wrap}
.mq-body{display:flex;flex-direction:column;gap:10px;padding:0 14px 16px}
html body dialog.mq-dlg button{font:inherit;cursor:pointer;white-space:nowrap}
html body dialog.mq-dlg .mq-x{min-height:32px!important;width:32px;padding:0!important;border-radius:999px!important;border:0!important;background:#eef2f9!important;color:#1b3058!important;font-weight:900}
html body dialog.mq-dlg .mq-tabs button{min-height:34px!important;padding:4px 12px!important;border-radius:999px!important;border:1.5px solid #d6deeb!important;background:#fff!important;color:#1b3058!important;font-weight:800;font-size:13px}
html body dialog.mq-dlg .mq-tabs button.is-in{background:linear-gradient(135deg,#2c5bb0,#1d3a75)!important;border-color:transparent!important;color:#fff!important}
.mq-pill{padding:8px 12px;border-radius:12px;font-size:13.5px;font-weight:700;line-height:1.35;background:#f3f5fa;color:#33405e}
.mq-pill.ok{background:#e9f8ef;color:#156b39}.mq-pill.bad{background:#fdecec;color:#a42020}.mq-pill.w{background:#fff6e0;color:#7a5600}
.mq-qr{align-self:center;width:min(270px,78vw);aspect-ratio:1;max-width:100%;background:#fff;border:1px solid #dfe5f0;border-radius:16px;padding:8px;display:flex;align-items:center;justify-content:center;font-size:44px;box-sizing:border-box}
.mq-qr svg{width:100%;height:100%;display:block}
.mq-qr.off{background:#f3f5fa;color:#8a96b0}
.mq-row{display:flex;gap:8px;justify-content:center;flex-wrap:wrap}
html body dialog.mq-dlg .mq-b{min-height:36px!important;padding:4px 14px!important;border-radius:999px!important;border:1.5px solid #d6deeb!important;background:linear-gradient(180deg,#fff,#f2f5fb)!important;color:#1b3058!important;font-weight:800;font-size:13px}
html body dialog.mq-dlg .mq-b.pri{background:linear-gradient(135deg,#2c5bb0,#1d3a75)!important;border-color:transparent!important;color:#fff!important}
html body dialog.mq-dlg .mq-b:disabled{opacity:.6}
.mq-link{text-align:center;font-size:13px;font-weight:700;color:#2350b8;word-break:break-all;user-select:all}
.mq-note{margin:0;font-size:13px;line-height:1.45;color:#51607f}
.mq-warn{margin:0;font-size:12.5px;line-height:1.4;color:#a42020;font-weight:700}
.mq-pc{margin:0;font-size:12.5px;line-height:1.4;color:#7a5600;font-weight:700;background:#fff6e0;border-radius:10px;padding:6px 10px}`;
  document.head.appendChild(s);
}
