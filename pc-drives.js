// =========================================================
//  pc-drives.js v1.0 (2026-11-20, app v2.334.0) — 💽 RECORDING KAHAN — Settings → 🖥️ PC scripts ka dabba (sirf malik)
//  Malik: "PC scripts mein poora drive show karwa do — C ya D dono · phir selection ka option · kis mein rakhna hai ·
//          us mein 10 din ki video bhi pari rahe".
//  PC bill-clip v2.16 → blueAccess/billClipPc.drv (har drive: khali / kul / recording) + dk (asal jagah, roz kitne GB, kitne din aa sakte).
//  Chunao → blueAccess/billClip {rdrv, rkd} (setBillClipPart — bina `at`, PC Rabta test / recording dobara nahi chalata).
//  Purani jagah ki recording move NAHI hoti — wahin parhi jati hai aur din pure kar ke khud mitti hai. AI nahi.
//  v1.1 (app v2.347.0, 22 Nov, malik: 'AI ko filhal band kar do aur script mein on karne ka option'): upar 🤖 Camera AI ki patli line (#pcAi) —
//    switch → blueAccess/gintiCam.ai 1 / 0 (saveGintiCam) · PC ginti-cam v2.1 jawab gintiPc.ai → ⏳ / ✅ / ⚫ chip. Default BAND.
//  v1.2 (app v2.378.0, 25 Nov, malik: 'WiFi pr shi chlta ha' — 4G par live '✕ Rabta nahi bana' · relay plan OK): sab se upar 🔁 Relay ka dabba (#pcRly) —
//    malik Cloudflare ka Turn Token ID + API Token paste kare → blueAccess/turnKey (SIRF malik; chaabi screen par dobara nahi dikhti, sirf aakhri 4 harf) →
//    PC live-cam v2.9 24 ghante ka chhota pass liveIce/cur → phone relay se jurta hai. Haal liveCamPc.tu (✅ pass N ghante / ✕ Cloudflare ki wajah / ⏳). AI nahi.
//  v1.4 (app v2.423.0, 1 Dec 2026 raat, malik: 'camera sirf WiFi par hi chalein · dukan ka hotspot par nahi'): sab se upar 📶 Internet ki patli line (#pcNet) —
//    PC doctor v3.17 (net-mode.js) blueAccess/pcNet: dukan WiFi / taar / 📱 hotspot + kaise pehchana; hotspot par camera ka kaam ruka. Ghalat ho to malik ek tap:
//    '📱 Yeh hotspot hai' / '📶 Yeh dukan ka WiFi hai' / '↺ PC khud' → blueAccess/netMode {hs, wifi} (naam ki list, PC yaad rakhta). AI nahi.
//  v1.5 (app v2.451.0, 7 Dec 2026, malik: 'meri admin ki id se kuch bhi kaam ho — delete, changes, voucher — mujhe WhatsApp' · 'POS ka login'): 🔐 Admin ID ki
//    khabar (#pcAdm) — PC rate-change v1.8 + admin-wa.js. Setting blueAccess/adminWa {on, u:[login]} (sirf malik) · haal blueAccess/adminWaSt (PC): POS ke users
//    (sirf naam) ☐ / ✅ Admin, kaun se table dekh raha, aakhri paigham + namoona. u khali = jin ka naam 'admin' se shuru. AI nahi.
//  v1.6 (app v2.459.0, 9 Dec 2026, malik: 'es ko PC ke saath connect karwa lo, wo report bhejta rahe' + 'PC script mein bhi daal do'): 📱 Phone report (#pcPhr)
//    — phoneRep/cur (phone MacroDroid '📡 Phone report', md pkg v126): kab aayi · pkg · accessibility · battery · macros ON / off + '📡 Abhi maango' (webhook nt_rep). AI nahi.
//  v1.7 (app v2.523.0, 17 Dec 2026, malik: 'Firestore ka bill script mein jor do — khatam hone se pehle bhara ja sake' + OK): 💳 Firestore ka bill (#pcFsb, 📱 ke
//    neeche) — PC doctor v3.19 fs-bill.js → blueAccess/fsBill (andaza + billing chalu / band) · setting fsBillCfg {lim, r, wa, req} (sirf malik). AI nahi.
// =========================================================
let A = {}, wired = false, stop = null, pc = null, cfg = null, want = '', wantD = 0, busy = '';
let gc = null, gp = null, aiStop = null, aiWant = null, aiBusy = false;   // v1.1: 🤖 Camera AI (gintiCam / gintiPc)
const aiBox = () => document.getElementById('pcAi');
const box = () => document.getElementById('pcDrv');
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ago = t => { const m = Math.max(0, Math.round((Date.now() - t) / 60000)); return m < 1 ? 'abhi' : m < 60 ? m + ' min pehle' : Math.floor(m / 60) + ' ghante pehle'; };
const DAYS = [0.125, 2, 5, 10, 15, 30, 60];   // v2.367.0: 0.125 = 3 ghante (har camera ki alag recording sirf bill video ke liye — lambi recording = 📼 Sab cameras)
const dl = n => n < 1 ? Math.round(n * 24) + ' ghante' : n + ' din';
const gb = x => x == null ? '?' : (x >= 100 ? Math.round(x) : (Math.round(x * 10) / 10)) + ' GB';

export function setup(deps) {
  A = deps || {};
  if (wired) return; wired = true;
  document.addEventListener('click', e => {
    const t = e.target.closest?.('[data-pdv]'); if (!t || !box()?.contains(t)) return;
    const k = t.dataset.pdv;
    if (k === 'd') pickDrive(t.dataset.d); else if (k === 'k') pickDays(Number(t.dataset.n)); else if (k === 'ref') open(true);
  });
  document.addEventListener('click', e => { const t = e.target.closest?.('[data-pai]'); if (t && aiBox()?.contains(t)) aiToggle(); });
  document.addEventListener('click', e => {   // v1.2: 🔁 relay
    const t = e.target.closest?.('[data-prl]'); if (!t || !rlBox()?.contains(t)) return;
    const k = t.dataset.prl;
    if (k === 'save') rlSave(); else if (k === 'rm') rlRemove();
    else if (k === 'ed') { rlEdit = true; rlErr = ''; rlPaint(true); setTimeout(() => document.getElementById('prlId')?.focus(), 50); }
    else if (k === 'cx') { rlEdit = false; rlErr = ''; rlPaint(true); }
  });
  document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target?.id === 'prlTok' && rlBox()?.contains(e.target)) { e.preventDefault(); rlSave(); } });
  document.addEventListener('click', e => {   // v1.3: 🧾 posting nigrani
    const t = e.target.closest?.('[data-ppn]'); if (!t || !ppBox()?.contains(t)) return;
    const k = t.dataset.ppn;
    if (k === 'sw') ppToggle(); else if (k === 'ok') ppMine(t.dataset.h); else if (k === 'more') { ppMore = !ppMore; ppPaint(); } else if (k === 'auto') ppAuto();
  });
  document.addEventListener('click', e => { const t = e.target.closest?.('[data-pnm]'); if (t && nmBox()?.contains(t)) nmSet(t.dataset.pnm); });   // v1.4: 📶
  document.addEventListener('click', e => {   // v1.5: 🔐 admin ID
    const t = e.target.closest?.('[data-adm]'); if (!t || !adBox()?.contains(t)) return;
    const k = t.dataset.adm;
    if (k === 'sw') adToggle(); else if (k === 'u') adUser(t.dataset.n); else if (k === 'more') { adMore = !adMore; adPaint(); } else if (k === 'auto') adAuto();
  });
}

export async function open(force) {
  if (!box()) return;
  nmOpen(); phOpen(); fsbOpen(); aiOpen(); rlOpen(); ppOpen(); adOpen();   // v1.4: 📶 sab se upar · v1.5: 🔐 · v1.6: 📱 phone report (📶 ke neeche) · v1.7: 💳 Firestore ka bill (📱 ke neeche)
  paint();
  try { cfg = await A.cloud.getBillClipCfg(); } catch { cfg = cfg || {}; }
  paint();
  if (!stop && A.cloud?.listenBillClipPc) stop = A.cloud.listenBillClipPc(d => { if (!box()) { try { stop && stop(); } catch {} stop = null; return; } pc = d; paint(); });
}

function curDays() { return Number(cfg?.rkd) > 0 ? Number(cfg.rkd) : (Number(pc?.rkd) > 0 ? Number(pc.rkd) : 10); }

function stChip() {
  if (!pc || !pc.at) return '<span class="pdv-st w">⏳ PC se list nahi aayi</span>';
  if (Date.now() - pc.at > 6 * 60000) return `<span class="pdv-st r">🔴 PC chup (${esc(ago(pc.at))})</span>`;
  if (!Array.isArray(pc.drv) || !pc.dk) return '<span class="pdv-st w">⏳ PC update ke 3-5 min baad</span>';
  const dk = pc.dk;
  if (want && dk.d !== want) return dk.err ? `<span class="pdv-st r">✕ ${esc(dk.err)}</span>` : `<span class="pdv-st w">⏳ ${esc(want)}: par le ja raha…</span>`;
  if (dk.err) return `<span class="pdv-st r">✕ ${esc(dk.err)}</span>`;
  if (wantD && Number(pc.rkd) !== wantD) return `<span class="pdv-st w">⏳ ${dl(wantD)} lag rahe…</span>`;
  return `<span class="pdv-st g">✅ Recording ${esc(dk.d)}: par</span>`;
}

function html() {
  const hd = `<div class="pdv-hd"><b>💽 Recording kahan</b>${stChip()}<button type="button" class="pdv-c sm" data-pdv="ref" title="Taza karo">🔄</button></div>`;
  if (!pc || !Array.isArray(pc.drv) || !pc.drv.length) {
    return `<div class="pdv-box">${hd}<p class="pdv-note">⏳ PC se drives ki list abhi nahi aayi. PC on ho to update ke 3-5 min baad yahan C, D… sab nazar aayengi (har 10 min taza).</p></div>`;
  }
  const dk = pc.dk || {}, act = dk.d || '', chosen = want || String(cfg?.rdrv || '');
  const rows = pc.drv.map(x => {
    const ok = x.t === 3 || x.t === 0, used = x.tot > 0 ? Math.max(2, Math.min(100, Math.round((x.tot - x.free) / x.tot * 100))) : 0;
    const kind = x.t === 2 ? '🔌 USB' : x.t === 4 ? '🌐 Network' : '';
    const sub = [gb(x.tot), x.lbl, x.sys ? 'Windows' : '', kind, x.use > 0 ? '📼 ' + gb(x.use) : ''].filter(Boolean).map(esc).join(' · ');
    const tag = x.d === act ? '<em class="pdv-tag g">✓ yahan</em>' : (x.d === chosen ? '<em class="pdv-tag w">⏳</em>' : (ok ? '' : '<em class="pdv-tag">✕</em>'));
    return `<button type="button" class="pdv-r${x.d === act ? ' is-in' : ''}" data-pdv="d" data-d="${esc(x.d)}"${ok && !busy ? '' : ' disabled'}>
      <span class="pdv-ic">💽</span><span class="pdv-nm"><b>${esc(x.d)}:</b><small>${sub || '&nbsp;'}</small></span>
      <span class="pdv-sz"><i class="pdv-bar"><i style="width:${used}%"></i></i><small>${gb(x.free)} khali</small></span>${tag}</button>`;
  }).join('');
  const days = curDays();
  const chips = DAYS.map(n => `<button type="button" class="pdv-c${n === days ? ' is-in' : ''}" data-pdv="k" data-n="${n}"${busy ? ' disabled' : ''}>${dl(n)}</button>`).join('');
  let info = '';
  if (dk.day > 0) {
    info = `<p class="pdv-ln">📼 Abhi recording ${gb(dk.used)} · roz ${dk.est ? '≈' : ''}${gb(dk.day)} · ${esc(act)}: par ≈ <b>${Number(dk.can) || 0} din</b> ki jagah</p>`;
    const need = dk.day * days;
    if (dk.can && days > dk.can) info += `<p class="pdv-ln r">⚠️ ${dl(days)} ≈ ${gb(need)} — ${esc(act)}: par sirf ≈ ${dk.can} din ki jagah. Jagah 25 GB se kam hui to sab se purani recording pehle mitegi.</p>`;
    else info += `<p class="pdv-ln g">✓ ${dl(days)} ≈ ${gb(need)} — aaram se aa jayegi</p>`;
    if (dk.est) info += '<p class="pdv-note">≈ = abhi 1 din se kam recording hai, kal tak pakka hisaab.</p>';
  } else info = '<p class="pdv-note">⏳ Roz kitne GB lagte hain — recording ke 10-20 min baad yahan.</p>';
  // v2.513.0: 🗑 C: ki purani recording ek dafa (malik 15 Dec) — PC billClipPc.wp {n, gb, left, at, done}
  const wp = pc.wp, cUse = (pc.drv.find(x => x.d === 'C') || {}).use || 0;
  if (wp && wp.at) info += `<p class="pdv-ln ${wp.left ? 'w' : 'g'}">🗑 C: ki purani recording mitai: ${Number(wp.n) || 0} tukre · ${Number(wp.gb) || 0} GB${wp.left ? ` · ${wp.left} abhi baqi (khud dobara)` : ''} · ${esc(ago(wp.at))}</p>`;
  else if (act && act !== 'C' && cUse > 0) info += `<p class="pdv-ln w">⏳ C: ki purani recording, ${esc(act)}: par recording chalne ke 2 min baad khud mitegi</p>`;
  return `<div class="pdv-box">${hd}<p class="pdv-note">Camera ki recording kis hard par rahe — drive par tap karein. Koi na chuna ho to D: khud.</p>
    <div class="pdv-list">${rows}</div>
    <div class="pdv-days"><span>📅 Kitne din rakhein</span>${chips}</div>${info}
    <p class="pdv-note">Purani recording ${dl(days)} pure kar ke khud mitegi (move nahi hoti). C: wali purani recording ek dafa mit jati hai. Bill video / WhatsApp waqt ki video / ginti chalti rehti hai. AI nahi.</p></div>`;
}
function paint() { const b = box(); if (b) b.innerHTML = html(); }

async function pickDrive(d) {
  if (!d || busy) return;
  const x = (pc?.drv || []).find(y => y.d === d); if (!x) return;
  if (pc?.dk?.d === d && !want) { A.notice?.(`✓ Recording pehle se ${d}: par hai`); return; }
  const days = curDays();
  if (!confirm(`💽 Camera ki recording ab ${d}: drive par hogi (sab cameras).\n\n${d}: par ${gb(x.free)} khali hai.\nPurani recording jahan hai wahin se ${dl(days)} pure kar ke khud mitegi.\n\nOK?`)) return;
  busy = 'd'; want = d; paint();
  try { await A.cloud.setBillClipPart({ rdrv: d }); cfg = { ...(cfg || {}), rdrv: d }; A.notice?.(`⏳ ${d}: par recording shuru ho rahi hai — PC 1-2 min mein bata dega`); }
  catch (e) { want = ''; A.notice?.('✕ ' + (e?.message || e)); }
  busy = ''; paint();
}

async function pickDays(n) {
  if (!(n > 0) || busy || n === curDays()) return;
  if (n < curDays() && !confirm(`📅 Har camera ki alag recording ab sirf ${dl(n)} rakhi jayegi.\n\nIs se purani recording MIT jayegi — wapas nahi aati.\n\nOK?`)) return;
  busy = 'k'; wantD = n; paint();
  try { await A.cloud.setBillClipPart({ rkd: n }); cfg = { ...(cfg || {}), rkd: n }; A.notice?.(`✓ Recording ${dl(n)} rakhi jayegi`); }
  catch (e) { wantD = 0; A.notice?.('✕ ' + (e?.message || e)); }
  busy = ''; paint();
}

// ---------- 🤖 v1.1: Camera AI (godam) — band / chalu (sirf malik) ----------
function aiOpen() {
  if (!aiBox()) { const b = box(); if (!b) return; const d = document.createElement('div'); d.id = 'pcAi'; b.before(d); }
  aiPaint();
  if (aiStop || !A.cloud?.listenGintiCam) return;
  const u1 = A.cloud.listenGintiCam(d => { if (!aiBox()) return aiOff(); gc = d || {}; if (aiWant != null && (Number(gc.ai) === 1) === aiWant) aiWant = null; aiPaint(); });
  const u2 = A.cloud.listenGintiPc ? A.cloud.listenGintiPc(d => { if (!aiBox()) return aiOff(); gp = d; aiPaint(); }) : () => {};
  aiStop = () => { try { u1(); } catch {} try { u2(); } catch {} };
}
function aiOff() { try { aiStop && aiStop(); } catch {} aiStop = null; }
function aiOn() { return aiWant != null ? aiWant : !!(gc && Number(gc.ai) === 1); }
function aiChip() {
  if (!gc) return '<span class="pai-st w">⏳</span>';
  const on = aiOn();
  if (aiBusy || aiWant != null) return `<span class="pai-st w">⏳ ${on ? 'chalu' : 'band'} ho rahi…</span>`;
  if (!gp || !gp.at) return `<span class="pai-st w">${on ? '⏳ PC ka jawab nahi' : '⚫ Band'}</span>`;
  if (Date.now() - Number(gp.at) > 12 * 60000) return `<span class="pai-st r">🔴 PC chup (${esc(ago(Number(gp.at)))})</span>`;
  if (gp.ai == null) return '<span class="pai-st w">⏳ PC update (3-5 min)</span>';
  if ((Number(gp.ai) === 1) !== on) return `<span class="pai-st w">⏳ PC ${on ? 'chalu' : 'band'} kar raha…</span>`;
  if (on && !gc.on) return '<span class="pai-st r">⚠️ Loading ginti ⚙️ mein camera BAND</span>';
  return on ? '<span class="pai-st g">✅ Chalu</span>' : '<span class="pai-st">⚫ Band</span>';
}
function aiPaint() {
  const b = aiBox(); if (!b) return; const on = aiOn();
  b.innerHTML = `<div class="pai-box"><div class="pai-r"><span class="pai-ic">🤖</span><span class="pai-nm"><b>Camera AI (godam)</b><small>carton ginti · 🧍 pose · 🙂 chehra · 🚨 bina note · HD</small></span>${aiChip()}
    <button type="button" class="pai-sw${on ? ' is-in' : ''}" data-pai="t" aria-label="Camera AI ${on ? 'band karo' : 'chalu karo'}"${aiBusy || !gc ? ' disabled' : ''}><i></i></button></div>
    <p class="pai-note">${on ? 'PC ka apna model chalta hai (internet nahi). Band karo to CPU / hard halki — recording, bill video, live waise hi.' : 'Abhi band hai — recording, bill video, gate pass video, live sab chal rahe hain. Switch dabayein to AI chalu (PC 1 min mein).'}</p></div>`;
}
async function aiToggle() {
  if (aiBusy || !gc) return; const nx = !aiOn();
  if (nx && !confirm('🤖 Godam camera ki AI chalu karein?\n\nCarton ginti, 🧍 pose, 🙂 chehra, 🚨 bina note alarm aur godam camera ki HD recording shuru ho jayegi (PC ka CPU aur hard zyada lagegi).')) return;
  aiBusy = true; aiWant = nx; aiPaint();
  try { await A.cloud.saveGintiCam({ ai: nx ? 1 : 0 }); A.notice?.(nx ? '🤖 Camera AI chalu — PC 1 min mein' : '⚫ Camera AI band — PC 1 min mein'); }
  catch (e) { aiWant = null; A.notice?.('✕ ' + (e?.message || e)); }
  aiBusy = false; aiPaint();
}

// ---------- 🔁 v1.2: RELAY — 4G par live (Cloudflare TURN chaabi · sirf malik) ----------
let rl = null, rlPc = null, rlStop = null, rlBusy = false, rlEdit = false, rlErr = '';
const rlBox = () => document.getElementById('pcRly');
const CF_URL = 'https://dash.cloudflare.com/?to=/:account/calls';
const RL_ID = /^[A-Za-z0-9_-]{16,80}$/, RL_TOK = /^[A-Za-z0-9_.-]{20,300}$/;
function rlOpen() {
  if (!rlBox()) { const ref = aiBox() || box(); if (!ref) return; const d = document.createElement('div'); d.id = 'pcRly'; ref.before(d); }
  rlPaint(true);
  if (A.cloud?.getTurnKey) A.cloud.getTurnKey().then(d => { rl = d || {}; rlPaint(true); })
    .catch(e => { rl = { _err: /permission|insufficient/i.test(String(e?.code || '') + ' ' + String(e?.message || '')) ? 'sirf malik' : 'parh nahi saka — 🔄' }; rlPaint(true); });
  if (!rlStop && A.cloud?.listenLiveCamPc) rlStop = A.cloud.listenLiveCamPc(d => { if (!rlBox()) { try { rlStop && rlStop(); } catch {} rlStop = null; return; } rlPc = d; rlPaint(false); });
}
const rlHas = () => !!(rl && RL_ID.test(String(rl.id || '')) && RL_TOK.test(String(rl.tok || '')));
const rlMine = t => !!(t && rl && t.k4 === String(rl.id || '').slice(-4));   // PC ka haal ISI chaabi ka hai (aakhri 4 harf)
function rlChip() {
  const c = (k, s) => `<span id="prlSt" class="pai-st${k ? ' ' + k : ''}">${s}</span>`;
  if (!rl) return c('w', '⏳');
  if (rl._err) return c('r', '✕ ' + esc(rl._err));
  if (rlBusy) return c('w', '⏳ lag rahi…');
  if (!rlHas()) return c('', '⚫ Band');
  const t = rlPc && rlPc.tu, at = Number(rlPc?.at) || 0;
  if (!at) return c('w', '⏳ PC ka jawab nahi');
  if (Date.now() - at > 6 * 60000) return c('r', `🔴 PC chup (${esc(ago(at))})`);
  if (!t) return c('w', '⏳ PC update (3-5 min)');
  if (!rlMine(t)) return c('w', '⏳ PC pass bana raha…');
  if (t.ok && Number(t.exp) > Date.now()) return c('g', '✅ Chalu');
  if (t.err) return c('r', '✕ Nahi laga');
  return c('w', '⏳ PC pass bana raha…');
}
function rlMsg() {
  if (rlErr) return `<p class="pdv-ln r">✕ ${esc(rlErr)}</p>`;
  const t = rlPc && rlPc.tu;
  if (rlHas() && rlMine(t) && t.err) return `<p class="pdv-ln r">✕ ${esc(t.err)}</p>`;
  if (rlHas() && rlMine(t) && t.ok && Number(t.exp) > Date.now()) return `<p class="pai-note">4G par live ab relay se judegi (pass ${Math.max(1, Math.round((Number(t.exp) - Date.now()) / 3600000))} ghante · PC khud naya banata hai) · Wi-Fi par seedha hi.</p>`;
  return '';
}
function rlForm() {
  return `<div class="prl-f"><input id="prlId" class="prl-in" placeholder="Turn Token ID" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false">
    <input id="prlTok" class="prl-in" type="password" placeholder="API Token" autocomplete="new-password" autocapitalize="off" autocorrect="off" spellcheck="false">
    <button type="button" class="pdv-c is-in" data-prl="save"${rlBusy ? ' disabled' : ''}>💾 Lagao</button>${rlHas() ? '<button type="button" class="pdv-c" data-prl="cx" aria-label="Rehne do">✕</button>' : ''}</div>
    <details class="prl-how"${rlHas() ? '' : ' open'}><summary>Chaabi kaise milegi? (ek dafa, muft)</summary><ol>
      <li><a href="${CF_URL}" target="_blank" rel="noopener">Cloudflare kholein</a> — muft account banayein (email + password · card nahi chahiye).</li>
      <li>Baayein menu: <b>Realtime</b> → <b>TURN Server</b> → <b>Create</b>.</li>
      <li>Naam <b>noor</b> likh kar <b>Create</b>.</li>
      <li><b>Turn Token ID</b> aur <b>API Token</b> copy kar ke upar paste → 💾 Lagao.</li></ol>
      <p class="pdv-note">Har mahine 1,000 GB muft — live dekhne mein is ka thora sa hissa lagta hai. Yeh chaabi chat / WhatsApp mein kabhi na bhejein.</p></details>`;
}
function rlPaint(full) {
  const b = rlBox(); if (!b) return;
  const st = b.querySelector('#prlSt'), ms = b.querySelector('#prlMsg');
  if (!full && st && ms) { st.outerHTML = rlChip(); ms.innerHTML = rlMsg(); return; }   // haal badla = sirf chip / line (likhte waqt form dobara nahi — focus na toote)
  const has = rlHas();
  const body = !rl || rl._err ? '' : (!has || rlEdit) ? rlForm()
    : `<div class="prl-r2"><span>🔑 Chaabi lagi (…${esc(String(rl.id).slice(-4))})</span><button type="button" class="pdv-c sm" data-prl="ed">✏️ Badlo</button><button type="button" class="pdv-c sm" data-prl="rm">✕ Hatao</button></div>`;
  const vi = document.getElementById('prlId')?.value || '', vt = document.getElementById('prlTok')?.value || '';
  b.innerHTML = `<div class="pai-box prl-box"><div class="pai-r"><span class="pai-ic">🔁</span><span class="pai-nm"><b>Relay — 4G par live</b><small>Wi-Fi par live seedha · 4G / dukan ke bahar is relay se</small></span>${rlChip()}</div><div id="prlMsg">${rlMsg()}</div>${body}</div>`;
  if (vi) { const e = document.getElementById('prlId'); if (e) e.value = vi; }
  if (vt) { const e = document.getElementById('prlTok'); if (e) e.value = vt; }
}
async function rlSave() {
  if (rlBusy) return;
  const id = (document.getElementById('prlId')?.value || '').replace(/\s+/g, ''), tok = (document.getElementById('prlTok')?.value || '').replace(/\s+/g, '');
  if (!RL_ID.test(id)) { rlErr = 'Turn Token ID theek nahi lag raha — Cloudflare se poora copy karein'; rlPaint(true); return; }
  if (!RL_TOK.test(tok)) { rlErr = 'API Token theek nahi lag raha — Cloudflare se poora copy karein'; rlPaint(true); return; }
  rlErr = ''; rlBusy = true; rlPaint(true);
  try { await A.cloud.saveTurnKey({ id, tok }); rl = { id, tok, at: Date.now() }; rlEdit = false; A.notice?.('⏳ Relay lag raha — PC 1 min mein pass bana kar yahan ✅ dikhayega'); }
  catch (e) { rlErr = 'Save nahi hua: ' + String(e?.message || e); }
  rlBusy = false; rlPaint(true);
}
async function rlRemove() {
  if (rlBusy || !confirm('🔁 Relay hatayein?\n\n4G par live phir nahi judegi (Wi-Fi par chalti rahegi).')) return;
  rlBusy = true; rlPaint(true);
  try { await A.cloud.saveTurnKey({ id: '', tok: '' }); rl = { id: '', tok: '', at: Date.now() }; rlEdit = false; A.notice?.('⚫ Relay hata diya'); }
  catch (e) { rlErr = 'Nahi hua: ' + String(e?.message || e); }
  rlBusy = false; rlPaint(true);
}

// ---------- 🧾 v1.3 (app v2.393.0, 27 Nov, malik: 'es system ka ilawa koi aur system voucher posting mein involved ho to mujhe WhatsApp par text — time, naam' ·
//   'chip PC script mein hi'): POSTING NIGRANI — PC pos-sales-dekho v2.20 + post-pc.js: posted bill ki POS likhai ('… Post… By: On: at PC:') se PC + login +
//   waqt; 'apna' PC na ho = malik ko WhatsApp. Setting blueAccess/postPc {on, ok:[host]} (sirf malik) · haal blueAccess/postPcSt (PC). ok khali = PC khud
//   chunta hai (3 din mein sab se zyada posting). Patli line + PC ki list (✅ Apna). AI nahi. ----------
let pp = null, ppSt = null, ppStop = null, ppBusy = false, ppMore = false;
const ppBox = () => document.getElementById('pcPst');
const ppTm = t => { if (!t) return ''; const d = new Date(Number(t)); let h = d.getHours(); const ap = h < 12 ? 'am' : 'pm'; h = h % 12 || 12; return h + ':' + String(d.getMinutes()).padStart(2, '0') + ' ' + ap; };
const ppSame = (k, h) => { k = String(k || '').toUpperCase(); h = String(h || '').toUpperCase(); return k === h || 'DESKTOP-' + k === h || k === 'DESKTOP-' + h; };
function ppOpen() {
  if (!ppBox()) { const b = box(); if (!b) return; const d = document.createElement('div'); d.id = 'pcPst'; b.before(d); }
  ppPaint();
  if (ppStop || !A.cloud?.listenPostPc) return;
  const u1 = A.cloud.listenPostPc(d => { if (!ppBox()) return ppOff(); if (!ppBusy) pp = d || {}; ppPaint(); });
  const u2 = A.cloud.listenPostPcSt ? A.cloud.listenPostPcSt(d => { if (!ppBox()) return ppOff(); ppSt = d; ppPaint(); }) : () => {};
  ppStop = () => { try { u1(); } catch {} try { u2(); } catch {} };
}
function ppOff() { try { ppStop && ppStop(); } catch {} ppStop = null; }
const ppOn = () => !pp || pp.on !== false;
const ppMineList = () => Array.isArray(pp?.ok) ? pp.ok.map(x => String(x || '').toUpperCase()).filter(Boolean) : [];
const ppOk = () => { const m = ppMineList(); return m.length ? m : (Array.isArray(ppSt?.ok) ? ppSt.ok.map(x => String(x || '').toUpperCase()) : []); };
const ppHs = () => { try { const a = JSON.parse(ppSt?.hs || '[]'); return Array.isArray(a) ? a.filter(x => Array.isArray(x) && x[0]) : []; } catch { return []; } };
function ppChip() {
  const c = (k, s) => `<span class="pai-st${k ? ' ' + k : ''}">${s}</span>`;
  if (!pp) return c('w', '⏳');
  if (ppBusy) return c('w', '⏳ save…');
  const s = ppSt;
  if (!s || !s.at) return c('w', ppOn() ? '⏳ PC update (3-5 min)' : '⚫ Band');
  if (Date.now() - Number(s.at) > 25 * 60000) return c('r', `🔴 PC chup (${esc(ago(Number(s.at)))})`);
  if (!ppOn()) return c('', '⚫ Band');
  if (s.err) return c('r', '⚠️ ' + esc(String(s.err).slice(0, 40)));
  if (!ppHs().length && Number(s.nh) > 0) return c('r', '⚠️ POS likhai mein PC nahi mila');
  return c('g', '✅ Chalu');
}
function ppPaint() {
  const b = ppBox(); if (!b) return;
  const on = ppOn(), s = ppSt || {}, hs = ppHs(), mine = ppMineList().length > 0, ok = ppOk();
  const nm = h => { const r = hs.find(x => ppSame(x[0], h)); return r ? r[1] : String(h || '').replace(/^DESKTOP-/i, ''); };
  const list = (ppMore ? hs : hs.slice(0, 6)).map(([h, n1, n, at, by, n3]) => {
    const isOk = ok.some(k => ppSame(k, h)), host = String(h).toUpperCase().endsWith(String(n1).toUpperCase()) ? '' : h;
    const sub = [host, 'aaj ' + (Number(n) || 0), Number(n3) ? '3 din ' + Number(n3) : '', at ? 'aakhri ' + ppTm(at) : '', by ? '👤 ' + by : ''].filter(Boolean).map(esc).join(' · ');
    return `<div class="pps-r${isOk ? ' ok' : ''}"><span class="pps-nm"><b>🖥 ${esc(n1)}</b><small>${sub}</small></span>
      <button type="button" class="pps-ok${isOk ? ' is-in' : ''}" data-ppn="ok" data-h="${esc(h)}"${ppBusy || !pp ? ' disabled' : ''}>${isOk ? '✅ Apna' : '☐ Apna'}</button></div>`;
  }).join('');
  const more = hs.length > 6 ? `<button type="button" class="pps-more" data-ppn="more">${ppMore ? '▲ Kam' : '＋ ' + (hs.length - 6) + ' aur PC'}</button>` : '';
  const la = s.la && s.la.at ? `<p class="pai-note">📲 Aakhri paigham: ${esc(ppTm(s.la.at))} · ${esc(nm(s.la.host))} · ${Number(s.la.n) || 0} bill${Number(s.al) ? ' · aaj ' + Number(s.al) + ' paigham' : ''}</p>` : '';
  const smp = !hs.length && Number(s.nh) > 0 && s.smp ? `<p class="pai-note pps-warn">POS ki likhai (namoona): ${esc(String(s.smp).slice(0, 160))}</p>` : '';
  const note = !on ? 'Band hai — posting gini jati hai, paigham nahi jata. Switch dabayein to chalu.'
    : mine ? 'Sirf ✅ Apna wale PC — baqi kisi PC se bill post ho to aap ke WhatsApp par (waqt · PC · login · bill · raqam).'
    : `Apna PC khud chuna: ${esc(ok.map(nm).join(', ') || '…')} (sab se zyada posting). ☐ / ✅ se badlein — baqi PC se posting = aap ke WhatsApp par.`;
  b.innerHTML = `<div class="pai-box"><div class="pai-r"><span class="pai-ic">🧾</span><span class="pai-nm"><b>Posting nigrani</b><small>doosre PC se bill post ho = WhatsApp</small></span>${ppChip()}
    <button type="button" class="pai-sw${on ? ' is-in' : ''}" data-ppn="sw" aria-label="Posting nigrani ${on ? 'band karo' : 'chalu karo'}"${ppBusy || !pp ? ' disabled' : ''}><i></i></button></div>
    <p class="pai-note">${note}${mine ? ' <button type="button" class="pps-more" data-ppn="auto">↺ Khud chuno</button>' : ''}</p>
    ${hs.length ? `<div class="pps-l">${list}${more}</div>` : (ppSt && ppSt.at ? '<p class="pai-note">Abhi kisi PC ki posting nazar nahi aayi.</p>' : '')}${la}${smp}</div>`;
}
async function ppSave(o, msg) {
  const was = pp; ppBusy = true; pp = { ...(pp || {}), ...o }; ppPaint();
  try { await A.cloud.savePostPc(o); A.notice?.(msg); }
  catch (e) { pp = was; A.notice?.('✕ ' + (e?.message || e)); }
  ppBusy = false; ppPaint();
}
function ppToggle() { if (ppBusy || !pp) return; const nx = !ppOn(); ppSave({ on: nx }, nx ? '🧾 Posting nigrani chalu' : '⚫ Posting nigrani band'); }
function ppMine(h) {
  if (ppBusy || !pp || !h) return;
  const cur = ppOk(), has = cur.some(k => ppSame(k, h)), nx = has ? cur.filter(k => !ppSame(k, h)) : [...cur, String(h).toUpperCase()];
  if (!nx.length) { A.notice?.('Kam az kam ek PC apna rahe'); return; }
  ppSave({ ok: nx.slice(0, 10) }, has ? '☐ Ab is PC ki posting par paigham aayega' : '✅ Yeh PC apna — is ki posting par paigham nahi');
}
function ppAuto() { if (ppBusy || !pp) return; ppSave({ ok: [] }, '↺ Apna PC ab PC khud chunega'); }

// ---------- 🔐 v1.5: ADMIN ID KI KHABAR — POS ke admin login se koi bhi kaam = malik ko WhatsApp (sirf malik) ----------
let ad = null, adSt = null, adStop = null, adBusy = false, adMore = false;
const adBox = () => document.getElementById('pcAdm');
function adOpen() {
  if (!adBox()) { const b = ppBox() || box(); if (!b) return; const d = document.createElement('div'); d.id = 'pcAdm'; (ppBox() ? b.after(d) : b.before(d)); }
  adPaint();
  if (adStop || !A.cloud?.listenAdminWa) return;
  const u1 = A.cloud.listenAdminWa(d => { if (!adBox()) return adOff(); if (!adBusy) ad = d || {}; adPaint(); });
  const u2 = A.cloud.listenAdminWaSt ? A.cloud.listenAdminWaSt(d => { if (!adBox()) return adOff(); adSt = d; adPaint(); }) : () => {};
  adStop = () => { try { u1(); } catch {} try { u2(); } catch {} };
}
function adOff() { try { adStop && adStop(); } catch {} adStop = null; }
const adOn = () => !ad || ad.on !== false;
const adMine = () => Array.isArray(ad?.u) ? ad.u.map(x => String(x || '').trim().toLowerCase()).filter(Boolean) : [];
const adJ = (k) => { try { const a = JSON.parse(adSt?.[k] || '[]'); return Array.isArray(a) ? a : []; } catch { return []; } };
function adChip() {
  const c = (k, x) => `<span class="pai-st${k ? ' ' + k : ''}">${x}</span>`;
  if (!ad) return c('w', '⏳');
  if (adBusy) return c('w', '⏳ save…');
  const s = adSt;
  if (!s || !s.at) return c('w', adOn() ? '⏳ PC update (3-5 min)' : '⚫ Band');
  if (Date.now() - Number(s.at) > 25 * 60000) return c('r', `🔴 PC chup (${esc(ago(Number(s.at)))})`);
  if (!adOn()) return c('', '⚫ Band');
  if (s.err) return c('r', '⚠️ ' + esc(String(s.err).slice(0, 40)));
  if (!adJ('us').some(u => Number(u[3]) === 1)) return c('r', '⚠️ Admin user nahi mila');
  return c('g', '✅ Chalu');
}
function adPaint() {
  const b = adBox(); if (!b) return;
  const on = adOn(), s = adSt || {}, us = adJ('us'), mine = adMine().length > 0, tb = adJ('tb'), smp = adJ('smp');
  const act = us.filter(u => Number(u[4]) === 1 || Number(u[3]) === 1);
  const list = (adMore ? act : act.slice(0, 8)).map(([id, n1, n2, isA]) => {
    const yes = Number(isA) === 1;
    return `<div class="pps-r${yes ? ' ok' : ''}"><span class="pps-nm"><b>👤 ${esc(n1)}</b><small>${esc([n2 && n2 !== n1 ? n2 : '', 'POS user ' + id].filter(Boolean).join(' · '))}</small></span>
      <button type="button" class="pps-ok${yes ? ' is-in' : ''}" data-adm="u" data-n="${esc(n1)}"${adBusy || !ad ? ' disabled' : ''}>${yes ? '✅ Admin' : '☐ Admin'}</button></div>`;
  }).join('');
  const more = act.length > 8 ? `<button type="button" class="pps-more" data-adm="more">${adMore ? '▲ Kam' : '＋ ' + (act.length - 8) + ' aur user'}</button>` : '';
  const okT = tb.filter(x => Number(x[1]) === 1).map(x => x[0]), noT = tb.filter(x => Number(x[1]) !== 1);
  const tbl = tb.length ? `<p class="pai-note">👀 Dekh raha: ${esc(okT.join(' · ') || '—')}${noT.length ? ` · <span class="pps-warn">nahi: ${esc(noT.map(x => x[0] + (x[2] ? ' (' + String(x[2]).slice(0, 40) + ')' : '')).join(' · '))}</span>` : ''}</p>` : '';
  const la = s.la && s.la.at ? `<p class="pai-note">📲 Aakhri paigham: ${esc(ppTm(s.la.at))} · ${Number(s.la.n) || 0} kaam${Number(s.n) ? ' · aaj ' + Number(s.n) + ' paigham' : ''}</p>` : '';
  const sm = smp.length ? `<p class="pai-note">${smp.slice(-3).map(x => esc(String(x).slice(0, 120))).join('<br>')}</p>` : '';
  const note = !on ? 'Band hai — paigham nahi jata. Switch dabayein to chalu.'
    : (mine ? 'Sirf ✅ Admin wale login' : "Khud chuna: jin ka naam 'admin' se shuru") + ' — in se POS mein naya / edit / post / cancel / mitana = aap ke WhatsApp par (waqt · kya · number · raqam · PC). Blue Khata ki apni likhai par paigham nahi.';
  b.innerHTML = `<div class="pai-box"><div class="pai-r"><span class="pai-ic">🔐</span><span class="pai-nm"><b>Admin ID ki khabar</b><small>POS mein admin login se koi bhi kaam = WhatsApp</small></span>${adChip()}
    <button type="button" class="pai-sw${on ? ' is-in' : ''}" data-adm="sw" aria-label="Admin ID ki khabar ${on ? 'band karo' : 'chalu karo'}"${adBusy || !ad ? ' disabled' : ''}><i></i></button></div>
    <p class="pai-note">${note}${mine ? ' <button type="button" class="pps-more" data-adm="auto">↺ Khud chuno</button>' : ''}</p>
    ${act.length ? `<div class="pps-l">${list}${more}</div>` : (adSt && adSt.at ? '<p class="pai-note">POS ke users ki list abhi nahi aayi.</p>' : '')}${tbl}${la}${sm}</div>`;
}
async function adSave(o, msg) {
  const was = ad; adBusy = true; ad = { ...(ad || {}), ...o }; adPaint();
  try { await A.cloud.saveAdminWa(o); A.notice?.(msg); }
  catch (e) { ad = was; A.notice?.('✕ ' + (e?.message || e)); }
  adBusy = false; adPaint();
}
function adToggle() { if (adBusy || !ad) return; const nx = !adOn(); adSave({ on: nx }, nx ? '🔐 Admin ID ki khabar chalu' : '⚫ Admin ID ki khabar band'); }
function adUser(n) {
  if (adBusy || !ad || !n) return;
  const k = String(n).trim().toLowerCase();
  const cur = adMine().length ? adMine() : adJ('us').filter(u => Number(u[3]) === 1).map(u => String(u[1] || '').trim().toLowerCase()).filter(Boolean);
  const has = cur.includes(k), nx = has ? cur.filter(x => x !== k) : [...cur, k];
  if (!nx.length) { A.notice?.('Kam az kam ek admin login rahe'); return; }
  adSave({ u: nx.slice(0, 10) }, has ? '☐ Is login ka kaam ab paigham nahi' : '✅ Is login ka har kaam ab WhatsApp par');
}
function adAuto() { if (adBusy || !ad) return; adSave({ u: [] }, "↺ Ab 'admin' naam wale login khud"); }

// ---------- 📶 v1.4: PC KA INTERNET — dukan WiFi ya hotspot (hotspot par camera ka kaam ruka) · sirf malik ----------
let nm = null, nmOv = null, nmStop = null, nmBusy = false, nmAt = 0;
const nmBox = () => document.getElementById('pcNet');
const nmLow = x => String(x || '').trim().toLowerCase();
function nmOpen() {
  if (!nmBox()) { const b = box(); if (!b) return; const d = document.createElement('div'); d.id = 'pcNet'; b.before(d); }
  nmPaint();
  if (nmStop || !A.cloud?.listenPcNet) return;
  const u1 = A.cloud.listenPcNet(d => { if (!nmBox()) return nmOff(); nm = d; nmPaint(); });
  const u2 = A.cloud.listenNetMode ? A.cloud.listenNetMode(d => { if (!nmBox()) return nmOff(); if (!nmBusy) nmOv = d || {}; nmPaint(); }) : () => {};
  nmStop = () => { try { u1(); } catch {} try { u2(); } catch {} };
}
function nmOff() { try { nmStop && nmStop(); } catch {} nmStop = null; }
function nmChip() {
  const c = (k, x) => `<span class="pai-st${k ? ' ' + k : ''}">${x}</span>`;
  if (!nm || !nm.at) return c('w', '⏳ PC update (3-5 min)');
  if (Date.now() - Number(nm.at) > 15 * 60000) return c('r', `🔴 PC chup (${esc(ago(Number(nm.at)))})`);
  if (nmBusy || (nmAt && Date.now() - nmAt < 180000 && Number(nm.at) < nmAt)) return c('w', '⏳ PC 1 min mein');
  if (Number(nm.hs) === 1) return c('r', '📱 Camera ruka');
  if (nm.mode === 'none') return c('w', '⚫ Internet nahi');
  return c('g', '✅ Camera chalu');
}
function nmPaint() {
  const b = nmBox(); if (!b) return;
  const d = nm || {}, hs = Number(d.hs) === 1, name = String(d.name || ''), ty = d.ty === 'usb' ? '🔌 phone ki USB' : d.mode === 'lan' ? '🔌 taar' : '📶 WiFi';
  const ic = !d.at ? '📶' : hs ? '📱' : d.mode === 'none' ? '⚫' : d.mode === 'lan' ? '🔌' : '📶';
  const head = !d.at ? 'Internet: PC se haal nahi aaya' : hs ? `Hotspot${name ? ': ' + name : ''}` : d.mode === 'none' ? 'Internet nahi' : `Dukan ${d.mode === 'lan' ? 'network' : 'WiFi'}${name ? ': ' + name : ''}`;
  const why = [d.why, d.at && !hs && d.mode !== 'none' ? ty : ''].filter(Boolean).join(' · ');
  const ovHs = (nmOv?.hs || []).map(nmLow), ovWf = (nmOv?.wifi || []).map(nmLow), mine = name && (ovHs.includes(nmLow(name)) || ovWf.includes(nmLow(name)));
  const note = !d.at ? 'PC doctor v3.17 lagte hi yahan nazar aayega ke PC ka internet dukan ke WiFi se hai ya hotspot se.'
    : hs ? `🔴 Live, 📼 / 👥 / 🚪 videos aur bill video ki upload ruki hain — dukan ka WiFi aate hi khud chal parengi (2 din tak ki). Bills, voucher, parchi, WhatsApp likhai, hazri chalte rahenge.${d.mt ? ' · ' + esc(d.mt) : ''}`
    : 'Hotspot par PC khud camera ka kaam (live, videos, upload) rok dega — data bachega, baqi kaam tez.';
  const btn = (k, t) => `<button type="button" class="pps-more" data-pnm="${k}"${nmBusy || !name ? ' disabled' : ''}>${t}</button>`;
  const fix = name ? `<p class="pai-note">Ghalat pehchana? ${hs ? btn('wifi', '📶 Yeh dukan ka WiFi hai') : btn('hs', '📱 Yeh hotspot hai')}${mine ? ' ' + btn('auto', '↺ PC khud pehchane') : ''}</p>` : '';
  b.innerHTML = `<div class="pai-box"><div class="pai-r"><span class="pai-ic">${ic}</span><span class="pai-nm"><b>${esc(head)}</b><small>${esc(why || '—')}</small></span>${nmChip()}</div>
    <p class="pai-note">${note}</p>${fix}</div>`;
}
async function nmSet(k) {
  const name = String(nm?.name || '').trim(); if (nmBusy || !name) return;
  const o = nmOv || {}, low = nmLow(name);
  const hs = (Array.isArray(o.hs) ? o.hs : []).filter(x => nmLow(x) !== low), wifi = (Array.isArray(o.wifi) ? o.wifi : []).filter(x => nmLow(x) !== low);
  if (k === 'hs') hs.push(name); else if (k === 'wifi') wifi.push(name);
  if (k === 'hs' && !confirm(`📱 "${name}" ko hotspot maan lein?\n\nIs par PC camera ka kaam (live, videos, upload) rok dega aur Windows mein ise 'metered' bana dega (update data na khaye).`)) return;
  const was = nmOv; nmBusy = true; nmOv = { hs, wifi }; nmAt = Date.now(); nmPaint();
  try { await A.cloud.saveNetMode({ hs, wifi }); A.notice?.(k === 'hs' ? '📱 Hotspot maan liya — PC 1 min mein camera ka kaam rokega' : k === 'wifi' ? '📶 Dukan ka WiFi maan liya — camera ka kaam chalu' : '↺ Ab PC khud pehchanega'); }
  catch (e) { nmOv = was; nmAt = 0; A.notice?.('✕ ' + (e?.message || e)); }
  nmBusy = false; nmPaint();
}

// ---------- 📱 v1.6: PHONE REPORT — malik ke phone ki MacroDroid report (md pkg v126 · rules 2.128 · PC doctor v3.18 phone-rep.js) ----------
// Malik: 'es ko PC ke saath connect karwa lo, wo report bhejta rahe' + 'PC script mein bhi daal do'. phoneRep/cur (sirf malik parhe) — 📡 Abhi maango =
//   Falcon wala device link webhook nt_rep?prW=app (no-cors, jawab nahi parh sakte) → phone 1-2 min mein naya doc. AI nahi.
let ph = null, phStop = null, phAsk = 0, phAsk0 = 0, phMore = false, phErr = '';
const phBox = () => document.getElementById('pcPhr');
// 🔋 v2.537.0: phoneRep/loc {ll 'lat,long', bt, at} — phone ka macro '🔋 Battery se pehle jagah' (md/tools/bat.py) battery 5..1 % par bhejta hai. AI nahi.
let phLoc = null, phLocStop = null;
export function locOf(d) {
  const m = /^(-?\d{1,2}\.\d+),(-?\d{1,3}\.\d+)$/.exec(String(d?.ll || '')), at = Number(d?.at) || 0, bt = Number(d?.bt);
  return m && at > 0 ? { q: m[1] + ',' + m[2], bt: Number.isFinite(bt) && bt >= 0 && bt <= 100 ? bt : -1, at } : null;
}
function phOpen() {
  if (!phBox()) { const n = nmBox(), b = box(); if (!b) return; const d = document.createElement('div'); d.id = 'pcPhr'; (n ? n.after(d) : b.before(d)); }
  phPaint();
  if (!phLocStop && A.cloud?.listenPhoneLoc) phLocStop = A.cloud.listenPhoneLoc(d => {
    if (!phBox()) { try { phLocStop && phLocStop(); } catch {} phLocStop = null; return; }
    phLoc = d; phPaint();
  });
  if (phStop || !A.cloud?.listenPhoneRep) return;
  phStop = A.cloud.listenPhoneRep((d, err) => {
    if (!phBox()) { try { phStop && phStop(); } catch {} phStop = null; return; }
    if (err) { phErr = String(err?.code || err?.message || err).slice(0, 60); phPaint(); return; }
    ph = d; phErr = '';
    if (phAsk && d && Number(d.at) > phAsk0) { phAsk = 0; A.notice?.('📱 Phone ki report aa gayi'); }
    phPaint();
  });
}
function phChip() {
  if (phAsk) return Date.now() - phAsk > 120000 ? '<span class="pai-st r">⚠️ phone chup</span>' : '<span class="pai-st w">⏳ maang rahe…</span>';
  if (phErr) return '<span class="pai-st r">✕ parh nahi saka</span>';
  if (!ph) return '<span class="pai-st w">⏳ abhi nahi aayi</span>';
  const age = Date.now() - Number(ph.at || 0);
  if (age < 45 * 60000) return `<span class="pai-st g">✅ ${esc(ago(Number(ph.at)))}</span>`;
  if (age < 3 * 3600000) return `<span class="pai-st w">🟡 ${esc(ago(Number(ph.at)))}</span>`;
  return `<span class="pai-st r">🔴 ${esc(ago(Number(ph.at)))}</span>`;
}
function phPaint() {
  const b = phBox(); if (!b) return;
  const lines = String(ph?.t || '').split('\n').filter(Boolean), offs = lines.filter(x => !x.startsWith('ON'));
  const age = ph ? Date.now() - Number(ph.at || 0) : 0;
  let body = '';
  if (ph) {
    body = `<p class="pai-note">Pkg v${esc(ph.rv || '?')} · Accessibility ${Number(ph.ac) === 1 ? 'ON ✅' : '<span class="pps-warn">BAND ⚠️</span>'} · 🔋 ${Number(ph.bt) >= 0 ? Number(ph.bt) + '%' : '?'} · Macros ${lines.length} (ON ${lines.length - offs.length} · off ${offs.length}) · kyun: ${esc(ph.w || '?')}</p>`
      + (age > 3 * 3600000 ? '<p class="pai-note pps-warn">3 ghante se report nahi aayi — phone par MacroDroid band / net nahi ho sakta.</p>' : '')
      + (phMore ? `<p class="pai-note">${lines.map(x => esc(x)).join('<br>')}</p>` : '');
  } else if (phErr) body = `<p class="pai-note pps-warn">✕ ${esc(phErr)}</p>`;
  else body = '<p class="pai-note">Phone par MacroDroid chalu ho to har 30 min khud aati hai. Pehli dafa 📡 Abhi maango dabayein.</p>';
  const lc = locOf(phLoc);
  const loc = lc ? `<p class="pai-note">📍 Aakhri jagah · ${esc(ago(lc.at))}${lc.bt >= 0 ? ' · 🔋 ' + lc.bt + '%' : ''} · <a href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(lc.q)}" target="_blank" rel="noopener">🗺 Map</a></p>` : '';
  const ask = phAsk && Date.now() - phAsk > 120000 ? '<p class="pai-note pps-warn">Phone ne 2 min mein jawab nahi diya — MacroDroid band hai ya phone ka net nahi.</p>' : '';
  b.innerHTML = `<div class="pai-box"><div class="pai-r"><span class="pai-ic">📱</span><span class="pai-nm"><b>Phone report (MacroDroid)</b><small>malik ka phone · har 30 min + update ke baad · PC file</small></span>${phChip()}</div>
    ${body}${loc}${ask}<p class="pai-note"><button type="button" class="pps-more" data-phr="ask"${phAsk && Date.now() - phAsk < 120000 ? ' disabled' : ''}>📡 Abhi maango</button> <button type="button" class="pps-more" data-phr="find">🔔 Phone dhoondo</button>${ph && lines.length ? ` <button type="button" class="pps-more" data-phr="more">${phMore ? '▴ Macros chhupao' : '▾ Macros'}</button>` : ''}</p></div>`;
}
async function phBase() {
  let base = '';
  try { const C = (await A.cloud.getFxCfg?.()) || {}; const m = String(C.wh || '').trim().match(/^(https:\/\/trigger\.macrodroid\.com\/[A-Za-z0-9_-]{6,})\//); base = m ? m[1] : ''; } catch {}
  if (!base) A.notice?.('✕ Phone ka webhook link nahi mila — Gaari → ⚙️ Falcon setup mein MacroDroid ka link lagayein');
  return base;
}
// 🔔 v2.534.0: phone ka macro '🔔 Phone dhoondo' (md/tools/find.py, webhook nt_find) — 2 minute poori ghanti. Jawab nahi parh sakte (no-cors). AI nahi.
async function phFind() {
  const base = await phBase(); if (!base) return;
  try { await fetch(base + '/nt_find?t=' + Date.now(), { method: 'GET', mode: 'no-cors', cache: 'no-store' }); A.notice?.('🔔 Phone ko kaha — net ho to 2 minute ghanti bajegi'); }
  catch { A.notice?.('✕ Internet? Phone tak hukum nahi gaya'); }
}
async function phAskNow() {
  if (phAsk && Date.now() - phAsk < 120000) return;
  const base = await phBase(); if (!base) return;
  phAsk = Date.now(); phAsk0 = Number(ph?.at || 0); phPaint();
  try { await fetch(base + '/nt_rep?prW=app&t=' + Date.now(), { method: 'GET', mode: 'no-cors', cache: 'no-store' }); A.notice?.('📡 Phone ko kaha — 1-2 min mein report'); }
  catch { A.notice?.('✕ Internet? Phone tak hukum nahi gaya'); phAsk = 0; }
  phPaint();
  setTimeout(() => { if (phAsk) phPaint(); }, 121000);
}
document.addEventListener('click', e => {
  const t = e.target.closest?.('[data-phr]'); if (!t || !phBox()?.contains(t)) return;
  if (t.dataset.phr === 'ask') phAskNow(); else if (t.dataset.phr === 'find') phFind(); else if (t.dataset.phr === 'more') { phMore = !phMore; phPaint(); }
});

// ---------- 💳 v1.7 (app v2.523.0, 17 Dec 2026, malik: 'Firestore ka bill script mein jor do — khatam hone se pehle bhara ja sake' + OK) ----------
//   FIRESTORE KA BILL (andaza) + billing ka haal — PC doctor v3.19 (fs-bill.js) har ghante blueAccess/fsBill likhta hai (Google Monitoring ki ginti +
//   Cloud Billing ka haal). Setting blueAccess/fsBillCfg {lim Rs, r dollar rate, wa, req} — sirf malik (setHzBA). Asal bill / baqi balance Google sirf apne
//   page par deta hai — yahan andaza. Ijazat / API band = saaf qadam + Google ka link (khamosh nahi). Paisa app se nahi bharta. AI nahi.
let fsbD = null, fsbC = null, fsbStop = null, fsbBusy = false, fsbMore = false, fsbAsk = 0;
const fsbBox = () => document.getElementById('pcFsb');
const FSB_DEF = { lim: 2000, r: 285 };
const fsbR = () => Number(fsbC?.r) > 0 ? Number(fsbC.r) : FSB_DEF.r;
const fsbLim = () => Number(fsbC?.lim) > 0 ? Number(fsbC.lim) : FSB_DEF.lim;
const fsbRs = x => 'Rs ' + Math.round(Number(x) || 0).toLocaleString('en-US');
const fsbN = n => { n = Number(n) || 0; return n >= 100000 ? (Math.round(n / 10000) / 10) + ' lakh' : Math.round(n).toLocaleString('en-US'); };
const FSB_MO = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const fsbMo = mo => { const m = String(mo || '').match(/^(\d{4})-(\d{2})$/); return m ? FSB_MO[Number(m[2]) - 1] + ' ' + m[1] : 'Is mahine'; };
const fsbDay = d => { const m = String(d || '').match(/^\d{4}-(\d{2})-(\d{2})$/); return m ? Number(m[2]) + ' ' + FSB_MO[Number(m[1]) - 1] : d; };
function fsbOpen() {
  if (!fsbBox()) { const p = phBox(), b = box(); if (!b) return; const d = document.createElement('div'); d.id = 'pcFsb'; (p ? p.after(d) : b.before(d)); }
  fsbPaint();
  if (fsbStop || !A.cloud?.listenHzBA) return;
  const u1 = A.cloud.listenHzBA('fsBill', d => { if (!fsbBox()) return fsbOff(); fsbD = d; if (fsbAsk && d && Number(d.at) > fsbAsk) { fsbAsk = 0; A.notice?.('💳 Firestore ka bill taza ho gaya'); } fsbPaint(); });
  const u2 = A.cloud.listenHzBA('fsBillCfg', d => { if (!fsbBox()) return fsbOff(); if (!fsbBusy) fsbC = d || {}; fsbPaint(); });
  fsbStop = () => { try { u1(); } catch {} try { u2(); } catch {} };
}
function fsbOff() { try { fsbStop && fsbStop(); } catch {} fsbStop = null; }
function fsbChip() {
  const c = (k, x) => `<span class="pai-st${k ? ' ' + k : ''}">${x}</span>`;
  if (fsbAsk) return Date.now() - fsbAsk > 90000 ? c('r', '⚠️ PC chup') : c('w', '⏳ PC se poochh rahe…');
  const d = fsbD;
  if (!d || !d.at) return c('w', '⏳ PC update (3-5 min)');
  if (Date.now() - Number(d.at) > 3 * 3600000) return c('r', '🔴 PC chup (' + esc(ago(Number(d.at))) + ')');
  if (d.be === false || d.bo === false) return c('r', '🔴 Billing BAND');
  if (d.err || !d.ok) return c('r', '⚠️ ' + (d.mErr?.k === 'perm' ? 'ijazat chahiye' : d.mErr?.k === 'api' ? 'Google API band' : 'ginti nahi aayi'));
  const pj = Number(d.proj) * fsbR();
  return pj > fsbLim() ? c('w', '⚠️ ' + esc(fsbRs(pj))) : c('g', '✅ ' + esc(fsbRs(pj)) + ' / mahina');
}
function fsbErrHTML(e, what) {
  if (!e) return '';
  const pid = esc(fsbD?.pid || ''), sa = esc(fsbD?.sa || '');
  const iam = `<a class="fsb-a" href="https://console.cloud.google.com/iam-admin/iam?project=${pid}" target="_blank" rel="noopener">🔗 Google IAM kholo</a>`;
  if (e.k === 'perm') return `<p class="pai-note pps-warn">${what}: Google ne PC ki chaabi ko ijazat nahi di. Ek dafa: ${iam} → <b>${sa}</b> ke saath ✏️ → 'Add another role' → <b>Viewer</b> → Save. Phir 🔄 Abhi taza.</p>`
    + (sa ? `<p class="pai-note"><button type="button" class="pps-more" data-fsb="cp">📋 Chaabi ka naam copy</button></p>` : '');
  if (e.k === 'api') return `<p class="pai-note pps-warn">${what}: Google mein yeh raasta (API) band hai — ek dafa chalu karna hai: ${e.u ? `<a class="fsb-a" href="${esc(e.u)}" target="_blank" rel="noopener">🔗 Chalu karo (Enable)</a>` : ''} phir 🔄 Abhi taza.</p>`;
  return `<p class="pai-note pps-warn">${what}: ${esc(String(e.m || e.k || '?').slice(0, 140))}</p>`;
}
function fsbPaint() {
  const b = fsbBox(); if (!b) return;
  const d = fsbD || {}, r = fsbR(), lim = fsbLim(), wa = fsbC?.wa !== false;
  let body = '';
  if (d.be === false || d.bo === false) body += `<p class="pai-note pps-warn"><b>🔴 Firebase ki billing BAND hai</b> — muft hadd ke baad app / PC scripts ruk jayengi (25 Oct jaisa). Card / payment theek karein:
    <a class="fsb-a" href="https://console.cloud.google.com/billing?project=${esc(d.pid || '')}" target="_blank" rel="noopener">💳 Google billing kholo</a></p>`;
  if (d.err) body += `<p class="pai-note pps-warn">✕ ${esc(String(d.err).slice(0, 140))}</p>`;
  if (d.ok) {
    const mtd = Number(d.mtd) * r, pj = Number(d.proj) * r, over = pj > lim;
    let days = []; try { days = JSON.parse(d.d || '[]'); } catch {}
    const t = days[0] || [];
    body += `<p class="pai-note">📅 ${esc(fsbMo(d.mo))}: ab tak <b>${esc(fsbRs(mtd))}</b> · poore mahine ka andaza <b${over ? ' class="pps-warn"' : ''}>${esc(fsbRs(pj))}</b> · hadd ${esc(fsbRs(lim))}</p>`
      + `<p class="pai-note">${t[0] ? esc(fsbDay(t[0])) + ': ' : ''}parhe ${esc(fsbN(t[1]))} · likhe ${esc(fsbN(t[2]))} · mitaye ${esc(fsbN(t[3]))}${d.gb != null ? ' · data ' + esc(String(d.gb)) + ' GB' : ''} · billing ${d.be === true ? '🟢 chalu' : d.be === false ? '🔴 BAND' : '❔'}</p>`
      + (fsbMore ? `<p class="pai-note">${days.map(x => esc(fsbDay(x[0])) + ' · parhe ' + esc(fsbN(x[1])) + ' · likhe ' + esc(fsbN(x[2])) + ' · mitaye ' + esc(fsbN(x[3]))).join('<br>')}</p>` : '');
  }
  body += fsbErrHTML(d.mErr, 'Ginti') + (d.ok || !d.mErr ? fsbErrHTML(d.bErr, 'Billing ka haal') : '');
  if (!fsbD) body += '<p class="pai-note">PC scripts update hone ke 3-5 min baad pehli ginti aayegi, phir har ghante khud.</p>';
  const dis = fsbBusy || !fsbC ? ' disabled' : '';
  b.innerHTML = `<div class="pai-box"><div class="pai-r"><span class="pai-ic">💳</span><span class="pai-nm"><b>Firestore ka bill (andaza)</b><small>Blue Khata · har ghante PC Google se poochhta hai${d.at ? ' · ' + esc(ago(Number(d.at))) : ''}</small></span>${fsbChip()}</div>
    ${body}
    <p class="pai-note fsb-r"><button type="button" class="pps-more" data-fsb="ask"${fsbAsk && Date.now() - fsbAsk < 90000 ? ' disabled' : dis}>🔄 Abhi taza</button><button type="button" class="pps-more" data-fsb="lim"${dis}>Hadd ${esc(fsbRs(lim))} ✏️</button><button type="button" class="pps-more" data-fsb="r"${dis}>Dollar ${esc(String(r))} ✏️</button><button type="button" class="pps-more${wa ? ' fsb-on' : ''}" data-fsb="wa"${dis}>📲 WhatsApp ${wa ? 'ON' : 'BAND'}</button>${d.ok ? `<button type="button" class="pps-more" data-fsb="more">${fsbMore ? '▴ Kam' : '▾ 8 din'}</button>` : ''}<a class="fsb-a" href="https://console.cloud.google.com/billing?project=${esc(d.pid || '')}" target="_blank" rel="noopener">💳 Asal bill (Google)</a></p>
    <p class="pai-note">Google ki aam qeemat se andaza (muft roz: 50k parhe · 20k likhe · 1 GB) — asal bill / baqi balance sirf Google ke page par. WhatsApp sirf aap ko: billing band ho ya andaza hadd se upar jaye. Hazri app ka Firebase is mein nahi.</p></div>`;
}
async function fsbSave(o, msg) {
  const was = fsbC; fsbBusy = true; fsbC = { ...(fsbC || {}), ...o }; fsbPaint();
  try { await A.cloud.setHzBA('fsBillCfg', o, true); if (msg) A.notice?.(msg); }
  catch (e) { fsbC = was; A.notice?.('✕ ' + (e?.message || e)); }
  fsbBusy = false; fsbPaint();
}
function fsbNum(cur, label, lo, hi) {
  const v = prompt(label, String(cur)); if (v == null) return null;
  const n = Math.round(Number(String(v).replace(/[^\d.]/g, '')));
  if (!(n >= lo && n <= hi)) { A.notice?.(`✕ ${lo} se ${hi} ke darmiyan likhein`); return null; }
  return n;
}
document.addEventListener('click', e => {
  const t = e.target.closest?.('[data-fsb]'); if (!t || !fsbBox()?.contains(t)) return;
  const k = t.dataset.fsb;
  if (k === 'more') { fsbMore = !fsbMore; fsbPaint(); return; }
  if (k === 'cp') { const s = String(fsbD?.sa || ''); try { navigator.clipboard.writeText(s); A.notice?.('📋 Copy: ' + s); } catch { A.notice?.(s); } return; }
  if (fsbBusy || !fsbC) return;
  if (k === 'ask') { fsbAsk = Date.now(); fsbSave({ req: fsbAsk }, '🔄 PC se poochh rahe — 1-2 min'); setTimeout(() => { if (fsbAsk) fsbPaint(); }, 91000); }
  else if (k === 'lim') { const n = fsbNum(fsbLim(), 'Mahine ki hadd (Rs) — andaza is se upar jaye to WhatsApp:', 100, 1000000); if (n != null) fsbSave({ lim: n }, '✅ Hadd ' + fsbRs(n)); }
  else if (k === 'r') { const n = fsbNum(fsbR(), 'Dollar ka rate (Rs):', 100, 1000); if (n != null) fsbSave({ r: n }, '✅ Dollar ' + n); }
  else if (k === 'wa') { const nx = fsbC.wa === false; fsbSave({ wa: nx }, nx ? '📲 Bill ki khabar WhatsApp par ON' : '⚫ Bill ki khabar WhatsApp par band'); }
});
