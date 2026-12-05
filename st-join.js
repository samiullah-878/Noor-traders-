// st-join.js v1.0 (app v2.438.0, 5 Dec 2026) — 📱 MULAZIM KA DEVICE JORNA: pehle device, phir ijazat + QR
// malik: "sab se pehle device add ho · us ke baad us ki permission · QR bhi ban jaye · QR scan karne par direct khul jaye · PC ke saath attach ho · back = ek qadam · user friendly"
//   Naya mulazim: ① naam → ② device (📷 QR ya ⌨️ Device ID) → ③ ijazat (purana form). Purana mulazim: card ka "📱 Device jorein" = seedha ②.
//   QR = site?join=<8 harf> (deviceJoins/tk-…, qr 1) — larka camera se scan kare, app us ke naam se khulti hai. Tasdeeq SHOP PC (owner-login v2.3):
//   sirf 1 dafa + 5 minute; khirki band / waqt khatam = app ticket mita deti hai. PC band = QR nahi chalta → ⌨️ Device ID (PC ke baghair). AI NAHI.
const AGE = 300000;
let C = null, S = null, iv = null, lookT = 0, qrLib = null;
export function sjSetup(ctx) { C = ctx; css(); }
const E = s => C.esc(String(s ?? ''));
const dlg = () => document.getElementById('sjDlg');
const lib = () => (qrLib = qrLib || new Promise((ok, no) => { if (window.qrcode) return ok(); const s = document.createElement('script'); s.src = new URL('./vendor/qrcode.js?v=1.4.4', import.meta.url).href; s.onload = () => window.qrcode ? ok() : no(Error('QR library')); s.onerror = () => no(Error('QR library load nahi hui (internet?)')); document.head.appendChild(s); }).catch(e => { qrLib = null; throw e; }));
const site = () => location.origin + location.pathname.replace(/[^/]*$/, '');
const withT = (p, ms) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(Error('Internet dheema — dobara koshish karein')), ms))]);

export function sjOpen(st) {
  if (!C) return;
  let d = dlg();
  if (!d) {
    d = document.createElement('dialog'); d.id = 'sjDlg'; d.className = 'sj-dlg'; document.body.appendChild(d);
    d.addEventListener('click', onClick);
    d.addEventListener('input', onInput);
    d.addEventListener('cancel', e => { if (e.cancelable && S && stepBack(true)) e.preventDefault(); });   // phone back / Esc = ek qadam
    d.addEventListener('close', shut);
  }
  S = { neu: !st, st: st || null, step: st ? 'd' : 'n', tab: 'q', q: '', tk: '', made: 0, err: '', pc: '', done: '', devs0: st ? C.devCount(st.id) : 0, busy: false, nm: '', ph: '', idv: '', idSt: ['', ''], dn: '' };
  paint(); if (!d.open) { try { d.showModal(); } catch { d.setAttribute('open', ''); } }
  clearInterval(iv); iv = setInterval(tick, 1000);
  if (S.step === 'd') startQr(); else setTimeout(() => d.querySelector('#sjNm')?.focus(), 60);
}
function killTk() { if (S && S.tk) { const t = S.tk; S.tk = ''; C.cloud.deleteJoin('tk-' + t).catch(() => {}); } }
function shut() { if (dlg()?.open) return;   // band hote hi dobara khuli (close event der se aata hai) = naya safar mat todo
  clearInterval(iv); iv = null; clearTimeout(lookT); killTk(); S = null; }
// ek qadam peeche: sach = qadam liya (khirki khuli rahe) · jhoot = khirki band ho
function stepBack() {
  if (!S) return false;
  if (S.step === 'd' && S.neu && !S.st) { S.step = 'n'; paint(); return true; }
  return false;
}
window.ntSjBack = () => { const d = dlg(); if (!d || !d.open) return false; if (!stepBack()) d.close(); return true; };

async function pcCheck() {
  try {
    const p = await withT(C.cloud.getPcStatusOnce(), 8000), at = Number(p?.at) || 0;
    const row = (p?.services || []).find(x => /owner-login/.test(String(x.script || '')));
    S && (S.pc = !at || Date.now() - at > 10 * 60000 ? '⚠️ Shop PC chup lag raha hai — QR PC jaanchta hai. PC band ho to ⌨️ Device ID wala tareeqa istemal karein.' : row && row.ok === false ? '⚠️ Shop PC par login wali script band hai — 3-5 min mein khud chalegi. Tab tak ⌨️ Device ID.' : '');
  } catch { }
  const w = dlg()?.querySelector('[data-sj-pc]'); if (w && S) { w.textContent = S.pc; w.hidden = !S.pc; }
}
async function startQr() {
  if (!S || !S.st) return;
  killTk(); S.q = 'mk'; S.err = ''; paintQr(); pcCheck();
  const me = S;
  try {
    const [t] = await Promise.all([withT(C.cloud.makeJoinTicket(S.st, { qr: true }), 12000), lib()]);
    if (S !== me) { C.cloud.deleteJoin('tk-' + t).catch(() => {}); return; }
    S.tk = t; S.made = Date.now(); S.q = 'new';
  } catch (e) { if (S !== me) return; S.q = 'err'; S.err = e?.message || String(e); }
  paintQr();
}
let pollAt = 0;
async function tick() {
  if (!S || S.step !== 'd' || S.done) return;
  if (C.devCount(S.st?.id) > S.devs0) { joined('q'); return; }   // naya device list mein aa gaya
  if (S.q !== 'new') return;
  const left = AGE - (Date.now() - S.made);
  if (left <= 0) { killTk(); S.q = 'old'; paintQr(); return; }
  const el = dlg()?.querySelector('[data-sj-left]'); if (el) el.textContent = Math.floor(left / 60000) + ':' + String(Math.floor(left / 1000) % 60).padStart(2, '0');
  if (Date.now() - pollAt > 2500) {   // PC ne ticket istemal kar ke mita diya = phone jur gaya
    pollAt = Date.now(); const t = S.tk, me = S;
    try { const alive = await C.cloud.joinAlive(t); if (S === me && S.tk === t && !alive && !S.done) { S.tk = ''; joined('q'); } } catch { }
  }
}
function joined(how, extra) {
  if (!S || S.done) return;
  S.done = how === 'q' ? '✅ Phone jur gaya (QR se) — larke ke phone par app khul rahi hai' : '✅ Phone ' + E(extra || '') + ' jur gaya — wo khud khul raha hai';
  killTk(); S.q = 'used';
  try { C.audit({ area: 'staff', act: how === 'q' ? 'device-qr' : 'device-join', what: (S.st?.name || '') + (extra ? ' · ' + extra : '') + (how === 'q' ? ' · QR' : '') }); } catch { }
  C.notice('✅ ' + (S.st?.name || 'Mulazim') + ' ka phone jur gaya');
  paint();
}

function stepsHTML() {
  if (!S.neu) return '';
  const on = S.step === 'n' ? 1 : S.done ? 3 : 2, b = (n, t) => `<span class="sj-stp${on === n ? ' is-in' : on > n ? ' ok' : ''}">${on > n ? '✓' : n} ${t}</span>`;
  return `<div class="sj-steps">${b(1, 'Naam')}<i>›</i>${b(2, 'Device')}<i>›</i>${b(3, 'Ijazat')}</div>`;
}
function nameHTML() {
  return `<label class="sj-l">Larke ka naam<input id="sjNm" maxlength="40" placeholder="jaise Mithu" autocomplete="off" value="${E(S.nm)}"></label>
    <label class="sj-l">WhatsApp number <small>(ikhtiyari)</small><input id="sjPh" inputmode="tel" placeholder="03001234567" autocomplete="off" value="${E(S.ph)}"></label>
    <p class="sj-msg bad" data-sj-err ${S.err ? '' : 'hidden'}>${E(S.err)}</p>
    <button type="button" class="sj-go" data-sj="next"${S.busy ? ' disabled' : ''}>${S.busy ? '⏳ …' : 'Aage — device jorein ›'}</button>`;
}
function qrHTML() {
  const pill = S.q === 'mk' ? ['w', '⏳ QR ban raha hai…'] : S.q === 'new' ? ['ok', '📷 Larke ke phone ke camera se scan karein · ⏱ <b data-sj-left>5:00</b>'] : S.q === 'old' ? ['bad', '⌛ Waqt khatam — 🔄 Naya QR dabayein'] : S.q === 'err' ? ['bad', '✕ QR nahi bana: ' + E(S.err)] : ['w', '⏳ …'];
  return `<div class="sj-msg ${pill[0]}">${pill[1]}</div>
    <div class="sj-qr${S.q === 'new' ? '' : ' off'}" data-sj-qrbox>${S.q === 'new' ? '⏳' : S.q === 'mk' ? '⏳' : '⌛'}</div>
    <div class="sj-row"><button type="button" class="sj-b" data-sj="newqr">🔄 Naya QR</button></div>
    <p class="sj-msg w" data-sj-pc ${S.pc ? '' : 'hidden'}>${E(S.pc)}</p>
    <p class="sj-note">Scan karte hi app <b>${E(S.st?.name || '')}</b> ke naam se khul jayegi (shop PC 1–2 second mein tasdeeq karta hai). QR sirf <b>ek dafa</b> aur <b>5 minute</b> chalta hai.</p>`;
}
function idHTML() {
  return `<label class="sj-l">Device ID<input id="sjId" placeholder="TBN-RR7" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="8" value="${E(S.idv)}"></label>
    <p class="sj-msg ${S.idSt[0]}" data-sj-idst>${S.idSt[1] || 'Larke ke phone par app kholein — login screen par bari <b>Device ID</b> likhi hogi, wo yahan likhein.'}</p>
    <label class="sj-l">Device ka naam <small>(ikhtiyari)</small><input id="sjDn" maxlength="40" placeholder="jaise ${E((S.st?.name || 'Larke').split(' ')[0])} ka phone" value="${E(S.dn)}"></label>
    <button type="button" class="sj-go" data-sj="join"${S.busy ? ' disabled' : ''}>${S.busy ? '⏳ …' : '📱 Jor do'}</button>
    <p class="sj-note">Yeh tareeqa shop PC ke baghair bhi chalta hai.</p>`;
}
function devHTML() {
  if (S.done) return `<div class="sj-done">${S.done}</div>
    <button type="button" class="sj-go" data-sj="${S.neu ? 'perm' : 'close'}">${S.neu ? '🎚 Ab ijazat dein ›' : '✓ Theek hai'}</button>
    ${S.neu ? '<p class="sj-note">Abhi sirf <b>Sale</b> screen khuli hai — agle qadam mein jo screens deni hain tick karein.</p>' : ''}`;
  return `<div class="sj-tabs"><button type="button" class="${S.tab === 'q' ? 'is-in' : ''}" data-sj="tabq">📷 QR scan</button><button type="button" class="${S.tab === 'i' ? 'is-in' : ''}" data-sj="tabi">⌨️ Device ID</button></div>
    ${S.tab === 'q' ? qrHTML() : idHTML()}
    ${S.neu ? '<button type="button" class="sj-skip" data-sj="perm">⏭ Device baad mein — pehle ijazat</button>' : ''}`;
}
function paint() {
  const d = dlg(); if (!d || !S) return;
  const back = S.step === 'd' && S.neu && !S.st;
  d.innerHTML = `<div class="sj-box"><div class="sj-h">${back ? '<button type="button" class="sj-x" data-sj="back" aria-label="Wapas">‹</button>' : ''}<b>${S.neu ? '➕ Naya mulazim' : '📱 Device jorein'}${S.st ? ' — ' + E(S.st.name || '') : ''}</b><button type="button" class="sj-x" data-sj="close" aria-label="Band">✕</button></div>
    ${stepsHTML()}${S.step === 'n' ? nameHTML() : devHTML()}</div>`;
  if (S.step === 'd' && !S.done && S.tab === 'q') drawQr();
}
function paintQr() { if (S && S.step === 'd' && S.tab === 'q' && !S.done) paint(); }
async function drawQr() {
  if (!S || S.q !== 'new' || !S.tk) return; const t = S.tk;
  try { await lib(); const el = dlg()?.querySelector('[data-sj-qrbox]'); if (!el || !S || S.tk !== t) return; const x = window.qrcode(0, 'M'); x.addData(site() + '?join=' + t); x.make(); el.innerHTML = x.createSvgTag({ cellSize: 6, margin: 4, scalable: true }); tick(); }
  catch (e) { const el = dlg()?.querySelector('[data-sj-qrbox]'); if (el) el.textContent = '✕'; }
}
function idMsg(c, h) { if (!S) return; S.idSt = [c, h]; const el = dlg()?.querySelector('[data-sj-idst]'); if (el) { el.className = 'sj-msg ' + c; el.innerHTML = h || 'Larke ke phone par app kholein — login screen par bari <b>Device ID</b> likhi hogi, wo yahan likhein.'; } }
function look() {
  clearTimeout(lookT); if (!S) return; const id = C.devNorm(S.idv);
  if (id.length !== 6) { idMsg('', ''); return; }
  idMsg('', '⏳ Phone dhoond rahe hain…'); const me = S;
  lookT = setTimeout(async () => {
    try {
      const l = await C.cloud.devFind(id); if (S !== me || C.devNorm(S.idv) !== id || S.tab !== 'i') return;
      if (!l.length) { idMsg('w', '⏳ Is ID ka phone abhi login screen par nahi mila — us phone par app khol kar rakhein (internet on). Khud dobara dekh raha hoon…'); lookT = setTimeout(look, 4000); }
      else if (l.length > 1) idMsg('bad', '⚠️ Is ID ke ' + l.length + ' phone intezar mein hain — nahi jurega. Larke ke phone par app band kar ke dobara kholein.');
      else idMsg('ok', '✅ Phone mil gaya · ' + E(C.stUa(l[0].ua)) + ' · ' + E(C.ago(l[0].ts)));
    } catch (e) { if (S === me) idMsg('bad', 'Nahi dekh sake: ' + E(e?.message || e)); }
  }, 350);
}
function onInput(e) {
  if (!S) return; const t = e.target;
  if (t.id === 'sjNm') S.nm = t.value; else if (t.id === 'sjPh') S.ph = t.value; else if (t.id === 'sjDn') S.dn = t.value;
  else if (t.id === 'sjId') { S.idv = t.value; look(); }
}
async function onClick(e) {
  const d = dlg(); if (e.target === d) { d.close(); return; }
  const t = e.target.closest?.('[data-sj]'); if (!t || !S) return; const k = t.dataset.sj;
  if (k === 'close') { d.close(); return; }
  if (k === 'back') { stepBack(); return; }
  if (k === 'tabq') { if (S.tab !== 'q') { S.tab = 'q'; clearTimeout(lookT); paint(); if (S.q !== 'new' && S.q !== 'mk') startQr(); } return; }
  if (k === 'tabi') { if (S.tab !== 'i') { S.tab = 'i'; paint(); setTimeout(() => dlg()?.querySelector('#sjId')?.focus(), 60); if (S.idv) look(); } return; }
  if (k === 'newqr') { startQr(); return; }
  if (k === 'perm') { const st = S.st; d.close(); if (st) C.openForm(st.id); return; }
  if (k === 'next') {
    const name = S.nm.trim(); if (!name) { S.err = 'Naam likhein'; paint(); dlg()?.querySelector('#sjNm')?.focus(); return; }
    if (S.busy) return; S.busy = true; S.err = ''; paint(); const me = S;
    try { const st = await withT(C.create({ name, phone: S.ph.trim(), perms: ['sale'] }), 20000); if (S !== me) return; S.st = st; S.devs0 = C.devCount(st.id); S.step = 'd'; S.busy = false; paint(); startQr(); }
    catch (er) { if (S !== me) return; S.busy = false; S.err = 'Save nahi hua: ' + (er?.message || er); paint(); }
    return;
  }
  if (k === 'join') {
    const id = C.devNorm(S.idv); if (id.length !== 6) { idMsg('bad', 'Device ID 6 harf ki hoti hai (jaise TBN-RR7)'); return; }
    if (S.busy) return; S.busy = true; t.disabled = true; t.textContent = '⏳ …'; const me = S;
    try { await C.cloud.devJoin(S.st, id, { name: S.dn.trim(), dp: S.st.perms || [] }); if (S !== me) return; S.busy = false; S.devs0 = 99; joined('i', C.devShow(id)); }
    catch (er) { if (S !== me) return; S.busy = false; t.disabled = false; t.textContent = '📱 Jor do'; idMsg('bad', E(er?.code === 'permission-denied' ? 'Ijazat nahi — rules abhi nahi lagi (shop PC 5 min mein khud laga dega), phir dobara' : (er?.message || er))); }
  }
}
function css() {
  if (document.getElementById('sjCss')) return;
  const s = document.createElement('style'); s.id = 'sjCss';
  s.textContent = `dialog.sj-dlg{border:0;padding:0;border-radius:20px;width:min(440px,95%);max-width:95%;max-height:92%;background:#fff;color:#1b2b4b;box-shadow:0 24px 60px rgba(10,20,50,.35);overflow:auto}
dialog.sj-dlg::backdrop{background:rgba(8,16,40,.55)}
.sj-box{display:grid;gap:10px;padding:14px;grid-template-columns:minmax(0,1fr)}
.sj-h{display:flex;align-items:center;gap:8px;font-size:16px}.sj-h b{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
html body dialog.sj-dlg button{font:inherit;cursor:pointer;white-space:nowrap}
html body dialog.sj-dlg .sj-x{min-height:34px!important;width:34px;padding:0!important;border-radius:999px!important;border:0!important;background:#eef2f9!important;color:#1b3058!important;font-weight:900;font-size:16px}
.sj-steps{display:flex;align-items:center;gap:6px;flex-wrap:wrap}.sj-steps i{color:#9aa7c0;font-style:normal}
.sj-stp{padding:4px 11px;border-radius:999px;border:1.5px solid #d6deeb;background:#fff;color:#6b7c93;font-size:13px;font-weight:800}
.sj-stp.is-in{background:linear-gradient(135deg,#2c5bb0,#1d3a75);border-color:transparent;color:#fff}.sj-stp.ok{background:#e9f8ef;border-color:#b7e4c7;color:#156b39}
.sj-l{display:grid;gap:4px;font-size:13.5px;font-weight:800;color:#33405e}.sj-l small{font-weight:600;color:#7b88a3}
html body dialog.sj-dlg .sj-l input{min-height:44px;border-radius:12px;border:1.5px solid #cfd8e8;padding:0 12px;font-size:16px;font-weight:700;background:#fff;color:#14233f;width:100%;box-sizing:border-box}
html body dialog.sj-dlg #sjId{text-transform:uppercase;letter-spacing:2px;font-size:20px;text-align:center}
.sj-tabs{display:flex;gap:6px}
html body dialog.sj-dlg .sj-tabs button{flex:1;min-height:38px!important;padding:4px 10px!important;border-radius:999px!important;border:1.5px solid #d6deeb!important;background:#fff!important;color:#1b3058!important;font-weight:800;font-size:14px}
html body dialog.sj-dlg .sj-tabs button.is-in{background:linear-gradient(135deg,#2c5bb0,#1d3a75)!important;border-color:transparent!important;color:#fff!important}
.sj-msg{margin:0;padding:8px 12px;border-radius:12px;font-size:13.5px;font-weight:700;line-height:1.4;background:#f3f5fa;color:#33405e}
.sj-msg.ok{background:#e9f8ef;color:#156b39}.sj-msg.bad{background:#fdecec;color:#a42020}.sj-msg.w{background:#fff6e0;color:#7a5600}
.sj-qr{justify-self:center;width:min(270px,78vw);aspect-ratio:1;max-width:100%;background:#fff;border:1px solid #dfe5f0;border-radius:16px;padding:8px;display:flex;align-items:center;justify-content:center;font-size:44px;box-sizing:border-box}
.sj-qr svg{width:100%;height:100%;display:block}.sj-qr.off{background:#f3f5fa;color:#8a96b0}
.sj-row{display:flex;gap:8px;justify-content:center;flex-wrap:wrap}
html body dialog.sj-dlg .sj-b{min-height:36px!important;padding:4px 14px!important;border-radius:999px!important;border:1.5px solid #d6deeb!important;background:linear-gradient(180deg,#fff,#f2f5fb)!important;color:#1b3058!important;font-weight:800;font-size:13.5px}
html body dialog.sj-dlg .sj-go{min-height:44px!important;border-radius:14px!important;border:0!important;background:linear-gradient(180deg,#2a5fc4,#1c448f)!important;color:#fff!important;font-size:15.5px;font-weight:800}
html body dialog.sj-dlg .sj-go:disabled{opacity:.6}
html body dialog.sj-dlg .sj-skip{min-height:34px!important;border:0!important;background:transparent!important;color:#2350b8!important;font-weight:800;font-size:13.5px;text-decoration:underline}
.sj-note{margin:0;font-size:13px;line-height:1.45;color:#51607f}
.sj-done{padding:16px 12px;border-radius:14px;background:#e9f8ef;color:#156b39;font-size:16px;font-weight:800;text-align:center;line-height:1.4}
html body #dialogBody .st-root .st-new{min-height:40px;font-size:14.5px;border-radius:999px}
html.dk dialog.sj-dlg{background:#16213a;color:#e6ecf8}html.dk .sj-l{color:#cdd7ea}html.dk .sj-note{color:#aab6cf}`;
  document.head.appendChild(s);
}
