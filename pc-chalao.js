// pc-chalao.js v1.1 (app v2.568.0, 24 Dec 2026) — 🖥 PC CHALAO (malik: "any desk ke ilawa hum PC ko apps ke andar se control bhi kar sakein" -> "Any desk jaisa")
//   ☰ → 🖥 PC chalao (sirf malik): PC chunein → malik ka pakka code → PC ki poori screen, tap = click. 4G par bhi (🔁 relay — live camera wala pass).
//   RAASTA: yeh khirki <-- WebRTC DataChannel --> PC ka pc-remote.js <-- PC ke andar --> TightVNC service. Screen dikhana / likhna = noVNC (vendor/novnc-1.7.0.js, MPL-2.0).
//   Do channel: 'ctl' (JSON: code, dhadkan, khabar) · 'rfb' (screen). Code sirf 'ctl' se PC ko jata hai — Firestore mein KABHI nahi. VNC ka password app ko milta hi nahi.
//   Firestore sirf jorne ke liye: blueAccess/pcr-<id> {pcr, h, offer} -> {ans} (PC baad mein mitata hai) · haal blueAccess/pcRemote · lagana blueAccess/pcRemoteCmd.
//   Sab kuch SHADOW DOM mein — app ki themes / !important CSS yahan nahi pohanchti. Ungli ka hisaab hamesha dabbe ki nisbat (%) se — html{zoom:.92} se farq nahi parta.
//   UNGLI: tap = click · 2 dafa tap = double click · daba kar rakho = right click · 2 ungli tap = right click · 2 ungli khiskao = scroll · chutki = zoom ·
//     1 ungli khiskao = zoom ho to screen, warna scroll · tap phir pakar kar khiskao = drag. 🖱 (mouse) mode: ungli se teer chalta hai, tap = teer ki jagah click.
//   AI NAHI.
const VEND = './vendor/novnc-1.7.0.js';
const STUN = [{ urls: 'stun:stun.l.google.com:19302' }, { urls: 'stun:stun1.l.google.com:19302' }];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
let A = {}, RFB = null, R = null, D = null, U = null;   // R = shadow root · U = khirki ka haal
const RE = {};                                          // PC → {k, till}: 10 min ke andar bina code dobara (sirf yaad mein)
const $ = id => R && R.getElementById(id);

const CSS = `
:host{all:initial;position:absolute;inset:0;display:block;font-family:Inter,"Segoe UI",Roboto,Arial,sans-serif;color:#e9f0ff}
*{box-sizing:border-box;-webkit-tap-highlight-color:transparent}
button{font:inherit;color:inherit;cursor:pointer;touch-action:manipulation}
.full{position:absolute;inset:0;background:#0b1322;overflow:hidden}
.wrap{position:absolute;left:0;top:0;width:100%;height:100%;display:flex;flex-direction:column;min-width:0;min-height:0}
.hd{flex:none;display:flex;align-items:center;gap:10px;padding:10px 14px;background:linear-gradient(135deg,#213c72,#152747);border-bottom:1px solid #ffffff1c}
.hd h2{flex:1;min-width:0;margin:0;font-size:18px;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.gol{flex:none;width:36px;height:36px;border-radius:999px;border:1px solid #ffffff40;background:#ffffff18;font-size:19px;font-weight:800;line-height:1;display:grid;place-items:center;padding:0}
.bd{flex:1;min-height:0;overflow:auto;padding:14px;display:flex;flex-direction:column;gap:12px;align-items:center}
.card{width:100%;max-width:560px;border-radius:18px;background:linear-gradient(180deg,#1b2c4d,#16233f);border:1px solid #ffffff20;padding:14px 16px;box-shadow:0 10px 30px #00000045}
.pc{display:flex;align-items:center;gap:12px}
.pc .ic{flex:none;width:46px;height:46px;border-radius:14px;background:#2a4680;display:grid;place-items:center;font-size:23px}
.pc .tx{flex:1;min-width:0}
.pc b{display:block;font-size:17px}
.pc small,.st{display:block;font-size:14px;line-height:1.4;color:#b9c8e8;margin-top:2px}
.ok{color:#7ee2a8!important}.wr{color:#ffd37a!important}.er{color:#ff9d9d!important}
.go{border:0;border-radius:999px;min-height:42px;padding:0 20px;font-size:16px;font-weight:800;color:#06210f;background:linear-gradient(180deg,#86efac,#4ade80);white-space:nowrap}
.go.b{color:#fff;background:linear-gradient(180deg,#4f7fe6,#2f5cc0)}
.go[disabled]{opacity:.45}
.row{display:flex;gap:10px;flex-wrap:wrap;margin-top:12px}
.code{width:100%;height:58px;border-radius:14px;border:1.5px solid #5b7fc6;background:#0d1830;color:#fff;font:800 30px/1 Inter,"Segoe UI",Arial;letter-spacing:14px;text-align:center;-webkit-text-security:disc;outline:none;margin-top:12px}
.code:focus{border-color:#8fb2ff;box-shadow:0 0 0 3px #8fb2ff33}
details{width:100%;max-width:560px;font-size:14.5px;line-height:1.65;color:#c8d5f2}
summary{cursor:pointer;font-weight:700;padding:6px 2px}
.live{flex:1;min-height:0;min-width:0;display:flex;flex-direction:column}
.live.ls{flex-direction:row}
.mid{flex:1;min-width:0;min-height:0;display:flex;flex-direction:column}
.stage{position:relative;flex:1;min-width:0;min-height:0;overflow:hidden;background:#05080f}
.scr{position:absolute;left:0;top:0;transform-origin:0 0;will-change:transform}
.ov{position:absolute;inset:0;touch-action:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}
.cur{position:absolute;left:0;top:0;width:22px;height:30px;pointer-events:none;filter:drop-shadow(0 1px 1px #0009);display:none}
.cur svg{display:block;width:22px;height:30px}
.tapr{position:absolute;left:0;top:0;width:34px;height:34px;margin:-17px 0 0 -17px;border-radius:50%;border:3px solid #ffd54a;opacity:0;pointer-events:none}
.tapr.is-go{animation:pcrTap .32s ease-out}
@keyframes pcrTap{from{opacity:1;scale:.4}to{opacity:0;scale:1.25}}
.bar{flex:none;display:flex;gap:6px;padding:5px 8px;background:#13203a;border-top:1px solid #ffffff1c;justify-content:space-around;align-items:center}
.ls>.bar{flex-direction:column;border-top:0;border-left:1px solid #ffffff1c;padding:6px 5px;overflow-y:auto;scrollbar-width:none}
.bar button{flex:none;width:46px;height:38px;border-radius:12px;border:1px solid #ffffff26;background:#ffffff12;font-size:19px;line-height:1;padding:0;display:grid;place-items:center}
.bar button svg{width:17px;height:23px}
.bar button.is-in{background:#ffd54a;color:#1b2440;border-color:#ffd54a}
.bar button.x{background:#8f2d3a;border-color:#c04a59}
.keys{flex:none;display:none;gap:6px;overflow-x:auto;padding:5px 8px;background:#13203a;border-top:1px solid #ffffff1c;scrollbar-width:none;touch-action:pan-x}
.keys::-webkit-scrollbar{display:none}
.keys.is-in{display:flex}
.keys button{flex:none;min-width:42px;height:36px;padding:0 10px;border-radius:10px;border:1px solid #ffffff30;background:#ffffff14;font-size:14.5px;font-weight:700;white-space:nowrap}
.keys button.is-in{background:#ffd54a;color:#1b2440}
#kb{position:absolute;left:0;bottom:0;width:1px;height:1px;opacity:0;border:0;padding:0;font-size:16px;resize:none;background:transparent;color:transparent}
.say{position:absolute;left:50%;top:10px;transform:translateX(-50%);max-width:92%;padding:8px 16px;border-radius:999px;background:#0f1b33ee;border:1px solid #ffffff33;font-size:15px;font-weight:700;text-align:center;pointer-events:none;display:none;z-index:5}
.pan{position:absolute;inset:0;z-index:4;display:none;background:#0008;align-items:center;justify-content:center;padding:12px}
.pan.is-in{display:flex}
.pan>div{width:100%;max-width:460px;max-height:100%;overflow:auto;border-radius:18px;background:#17263f;border:1px solid #ffffff2b;padding:14px}
.pan h3{margin:0 0 8px;font-size:16px}
.chips{display:flex;flex-wrap:wrap;gap:8px;margin:8px 0}
.chips button{min-height:38px;padding:0 14px;border-radius:999px;border:1px solid #ffffff35;background:#ffffff14;font-size:15px;font-weight:700;white-space:nowrap}
.chips button.is-in{background:#ffd54a;color:#1b2440;border-color:#ffd54a}
.pan p{margin:6px 0;font-size:14.5px;line-height:1.6;color:#c8d5f2}
.pan .cp{max-height:90px;overflow:auto;white-space:pre-wrap;word-break:break-word;border-radius:10px;background:#0d1830;padding:8px 10px;font-size:14px}
`;
const ARROW = '<svg viewBox="0 0 22 30"><path d="M2 1.5v21.8l5.4-4.9 3.6 8.8 4.2-1.8-3.6-8.6h7.3z" fill="#fff" stroke="#000" stroke-width="1.8" stroke-linejoin="round"/></svg>';

// ---------- keysym (X11) ----------
const KS = { bs: 0xff08, tab: 0xff09, ent: 0xff0d, esc: 0xff1b, home: 0xff50, left: 0xff51, up: 0xff52, right: 0xff53, down: 0xff54, pgu: 0xff55, pgd: 0xff56, end: 0xff57, del: 0xffff, shift: 0xffe1, ctrl: 0xffe3, alt: 0xffe9, win: 0xffeb };
for (let i = 1; i <= 12; i++) KS['f' + i] = 0xffbd + i;
export const symOf = ch => { const c = ch.codePointAt(0); if (c === 10 || c === 13) return KS.ent; if (c === 9) return KS.tab; return (c >= 0x20 && c <= 0x7e) || (c >= 0xa0 && c <= 0xff) ? c : 0x01000000 | c; };
// phone ka keyboard: pehle kya likha tha, ab kya hai → kitne mitao, kya likho
export function kbDiff(a, b) { let n = 0; const m = Math.min(a.length, b.length); while (n < m && a[n] === b[n]) n++; return { del: a.length - n, add: b.slice(n) }; }
const PAD = '_'.repeat(80);
const MODS = ['ctrl', 'alt', 'shift', 'win'];

const say = (t, ms = 2600) => { const e = $('say'); if (!e) return; clearTimeout(say.t); if (!t) { e.style.display = 'none'; return; } e.textContent = t; e.style.display = 'block'; if (ms) say.t = setTimeout(() => { e.style.display = 'none'; }, ms); };
const ago = t => { const m = Math.round((Date.now() - (Number(t) || 0)) / 60000); return m < 1 ? 'abhi' : m < 60 ? m + ' min pehle' : m < 2880 ? Math.round(m / 60) + ' ghante pehle' : Math.round(m / 1440) + ' din pehle'; };
const clock = t => new Date(t).toLocaleTimeString('en-PK', { hour: 'numeric', minute: '2-digit', hour12: true });

// ================= ghar (PC ki list) =================
function rowState(h, x) {   // PC ka haal ek line mein
  const chup = Date.now() - (Number(x.at) || 0) > 7 * 60000;
  if (chup) return { c: 'er', t: '⚪ PC band ya chup — aakhri dafa ' + ago(x.at), go: 0 };
  if (x.vnc === 'ok') return x.rt ? { c: 'ok', t: '🟢 Tayyar', go: 1 } : { c: 'wr', t: '⏳ PC par ek hissa abhi lag raha hai — 5 min mein dobara dekhein', go: 0 };
  if (x.vnc === 'dl') return { c: 'wr', t: '⏳ Program download ho raha hai…', go: 0, wait: 1 };
  if (x.vnc === 'ask') return { c: 'wr', t: '🙋 PC ki screen par paigham khula hai — wahan "Haan, lagao" aur phir Windows ka "Yes" dabwayein', go: 0, wait: 1 };
  const q = U.ask[h]; if (q && Date.now() - q < 40000) return { c: 'wr', t: '⏳ PC ko hukum bheja…', go: 0, wait: 1 };
  return { c: x.vnc === 'err' ? 'er' : 'wr', t: x.err ? '⚠️ ' + x.err : 'Ek dafa program lagana baqi hai (muft TightVNC). PC par sirf "Yes" dabana hoga.', go: 0, inst: 1 };
}
const HELP = '<details><summary>Kaise chalate hain?</summary>Tap = click · 2 dafa tap = double click<br>Daba kar rakhein, ya 2 ungli se tap = right click<br>2 ungli khiskayein = scroll · chutki = zoom<br>1 ungli khiskayein = zoom ho to screen hilti hai<br>Tap kar ke foran pakar kar khiskayein = drag<br>🖱 = teer wala mode (barik jagah ke liye)</details>';
function paintHome() {
  if (!U || U.v !== 'home') return;
  const m = U.pcs && U.pcs.m ? U.pcs.m : null, L = m ? Object.entries(m).sort((a, b) => (b[1].sv || 0) - (a[1].sv || 0)) : [];
  const H = `<div class="hd"><button class="gol" data-p="back" aria-label="Wapas">‹</button><h2>🖥 PC chalao</h2></div><div class="bd">${
    !U.got ? '<div class="card"><small class="st">⏳ PC dekh raha…</small></div>' :
    !L.length ? '<div class="card"><b>PC ka naya hissa abhi nahi laga</b><small class="st">Dukan ka PC on ho to 3-5 minute mein khud lag jata hai. Phir yahan PC nazar aayega.</small></div>' :
    L.map(([h, x]) => { const s = rowState(h, x); return `<div class="card"><div class="pc"><div class="ic">🖥</div><div class="tx"><b>${esc(x.sv ? 'Server PC · ' : '')}${esc(x.nm || h)}</b><small class="${s.c}">${esc(s.t)}</small></div>${s.go ? `<button class="go" data-p="open" data-h="${esc(h)}">Kholo</button>` : ''}</div>${s.inst ? `<div class="row"><button class="go b" data-p="inst" data-h="${esc(h)}">① Program lagao</button></div>` : ''}</div>`; }).join('')
  }${HELP}</div>`;
  if (H !== U.html || !$('w').firstChild) { U.html = H; $('w').innerHTML = H; }   // kuch na badle to screen wahi (khula hissa band na ho)
}
async function askInstall(h) {
  U.ask[h] = Date.now(); paintHome(); setTimeout(() => paintHome(), 41000);
  try { await A.cloud.setHzBA('pcRemoteCmd', { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7), a: 'install', h }, false); }
  catch (e) { delete U.ask[h]; paintHome(); say('✕ Hukum nahi gaya: ' + (e?.message || e), 5000); }
}

// ================= jorna =================
let ICE = null, iceT = 0;
async function turnGet() {   // live camera wala 🔁 relay pass (na ho = sirf seedha rasta)
  if (ICE && Date.now() - iceT < 600000) return ICE;
  try { const d = A.cloud.getLiveIce ? await A.cloud.getLiveIce() : null, L = d && d.j ? JSON.parse(d.j) : null; ICE = Array.isArray(L) && Number(d.exp) - Date.now() > 20 * 60000 ? L.filter(s => s && s.urls && s.username && s.credential) : []; } catch { ICE = []; }
  iceT = Date.now(); return ICE;
}
async function viaOf(pc) {
  try { const st = await pc.getStats(); let p = null; st.forEach(x => { if (!p && x.type === 'transport' && x.selectedCandidatePairId) p = st.get(x.selectedCandidatePairId); }); if (!p) st.forEach(x => { if (!p && x.type === 'candidate-pair' && x.nominated && x.state === 'succeeded') p = x; });
    if (!p) return ''; const a = st.get(p.localCandidateId), b = st.get(p.remoteCandidateId); return (a && a.candidateType === 'relay') || (b && b.candidateType === 'relay') ? 'relay' : 'seedha'; } catch { return ''; }
}
function openPc(h) {
  drop(true); const x = U.pcs?.m?.[h] || {};
  const s = U.s = { h, nm: x.nm || h, id: 'pcr-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8), msg: '⏳ PC se jur raha hai…', cls: 'wr', code: '', hi: false, on: false, act: 0, last: Date.now(), clip: '', rtt: 0, via: '' };
  U.v = 'code'; paintCode(); full(true, false).then(() => { const c = $('cd'); if (U?.s !== s || U.v !== 'code' || !c) return; try { c.focus(); navigator.virtualKeyboard?.show?.(); } catch {} });
  link(s).catch(e => stat(s, '✕ Shuru nahi hua: ' + (e?.message || e), 'er', true));
}
const reOk = h => RE[h] && RE[h].till > Date.now();
function paintCode() {
  const s = U.s; if (!s) return;
  $('w').innerHTML = `<div class="hd"><button class="gol" data-p="back" aria-label="Wapas">‹</button><h2>🖥 ${esc(s.nm)}</h2></div><div class="bd"><div class="card">${
    s.end ? '<b>Rabta band</b>' : reOk(s.h) ? '<b>Dobara jur raha hai…</b>' : '<b>Malik ka pakka code</b><input class="code" id="cd" type="text" inputmode="numeric" maxlength="6" autocomplete="off" autocorrect="off" spellcheck="false" aria-label="6 hindse ka code">'
  }<small class="st" id="cs"></small><div class="row" id="cr"></div></div></div>`;
  stat(s, s.msg, s.cls, s.end); const c = $('cd');
  if (c) { c.value = s.code; c.addEventListener('input', () => { const v = c.value.replace(/\D/g, '').slice(0, 6); if (v !== c.value) c.value = v; s.code = v; if (v.length === 6) sendCode(s); }); if (!s.end) try { c.focus(); } catch {} }
}
function stat(s, t, cls = '', end = false) {
  if (!U || U.s !== s) return; s.msg = t; s.cls = cls; s.end = end; const e = $('cs'); if (!e) return;
  e.textContent = t; e.className = 'st ' + cls; const r = $('cr'); if (r) r.innerHTML = end ? `<button class="go b" data-p="open" data-h="${esc(s.h)}">🔄 Dobara</button>` : '';
}
const ctl = (s, o) => { try { if (s.ctl && s.ctl.readyState === 'open') { s.ctl.send(JSON.stringify(o)); return true; } } catch {} return false; };
function sendCode(s) { if (s.wait || s.code.length !== 6) return; if (!s.hi) { stat(s, '⏳ PC se jurte hi code chala jayega…', 'wr'); return; } if (ctl(s, { t: 'code', c: s.code })) { s.wait = true; stat(s, '⏳ Code dekh raha…', 'wr'); } }
async function link(s) {
  if (!RFB) RFB = (await import(VEND)).default;
  const turn = await Promise.race([turnGet(), new Promise(r => setTimeout(() => r([]), 2000))]);
  if (U?.s !== s) return;
  let pc = null; try { pc = new RTCPeerConnection({ iceServers: [...STUN, ...turn] }); } catch { pc = new RTCPeerConnection({ iceServers: STUN }); }
  s.pc = pc; s.ctl = pc.createDataChannel('ctl', { ordered: true }); s.rfbc = pc.createDataChannel('rfb', { ordered: true }); s.rfbc.binaryType = 'arraybuffer';
  s.ctl.onmessage = e => { let m = null; try { m = JSON.parse(e.data); } catch {} if (m && U?.s === s) onMsg(s, m); };
  s.ctl.onclose = () => gone(s, 'Rabta toot gaya');
  pc.onconnectionstatechange = () => { if (U?.s !== s) return; const c = pc.connectionState; if (c === 'connected') viaOf(pc).then(v => { s.via = v; }); else if (c === 'failed') { iceT = 0; gone(s, turn.length ? 'Rabta nahi bana' : 'Is internet par seedha rabta nahi bana — Wi-Fi par azmayein, ya Settings → 🖥️ PC scripts → 🔁 Relay lagayein'); } else if (c === 'disconnected' && s.on) say('⏳ Internet kamzor — wapas jor raha…', 6000); };
  await pc.setLocalDescription(await pc.createOffer());
  await new Promise(r => { if (pc.iceGatheringState === 'complete') return r(); const t = setTimeout(r, turn.length ? 3000 : 1500);
    pc.addEventListener('icecandidate', e => { const c = (e.candidate && e.candidate.candidate) || ''; if (turn.length ? / typ relay/.test(c) : / typ srflx/.test(c)) setTimeout(r, turn.length ? 250 : 120); });
    pc.addEventListener('icegatheringstatechange', () => { if (pc.iceGatheringState === 'complete') { clearTimeout(t); r(); } }); });
  if (U?.s !== s) return;
  await A.cloud.setHzBA(s.id, { pcr: 'new', h: s.h, offer: pc.localDescription.sdp }, false);
  s.un = A.cloud.listenHzBA(s.id, async d => {
    if (!d || U?.s !== s) return;
    if (d.pcr === 'err') { stat(s, '✕ ' + (d.err || 'PC ne mana kiya'), 'er', true); return; }
    if (d.pcr === 'ok' && d.ans && !s.ans) { s.ans = 1; clearTimeout(s.to); try { await pc.setRemoteDescription({ type: 'answer', sdp: d.ans }); } catch (e) { stat(s, '✕ ' + (e?.message || e), 'er', true); } }
  });
  s.to = setTimeout(() => { if (U?.s === s && !s.ans) stat(s, '✕ PC ne 20 second mein jawab nahi diya — PC band hai ya us ka internet nahi', 'er', true); }, 20000);
  s.pi = setInterval(() => { if (U?.s !== s) { clearInterval(s.pi); return; } s.pt = performance.now(); ctl(s, { t: 'p' }); if (s.act) { s.act = 0; ctl(s, { t: 'act' }); } if (s.on) { const q = Date.now() - s.last; if (q > 540000 && q < 600000) say('😴 Kuch dabayein — warna 1 minute mein khud band ho jayega', 9000); } }, 10000);
}
function onMsg(s, m) {
  if (m.t === 'p') { if (s.pt) s.rtt = Math.round(performance.now() - s.pt); return; }
  if (m.t === 'hi') {
    if (s.hi) return; s.hi = true;
    if (reOk(s.h)) { ctl(s, { t: 're', k: RE[s.h].k }); return; }
    if (s.code.length === 6) { sendCode(s); return; }
    stat(s, '✅ PC jur gaya — code likhein', 'ok'); return;
  }
  if (m.t === 'need') { delete RE[s.h]; paintCode(); stat(s, 'Code dobara likhein', 'wr'); return; }
  if (m.t === 'ok') { RE[s.h] = { k: m.k, till: Date.now() + 9 * 60000 }; if (m.nm) s.nm = m.nm; goLive(s); return; }
  if (m.t === 'bye') { gone(s, m.why === 'IDLE' ? '10 minute kuch nahi dabaya, is liye khud band ho gaya' : m.why || 'PC ne band kiya'); return; }
  s.wait = false; s.code = ''; const c = $('cd'); if (c) { c.value = ''; try { c.focus(); } catch {} }
  if (m.t === 'bad') stat(s, `✕ Code ghalat — ${m.left} koshish baqi`, 'er');
  else if (m.t === 'lock') stat(s, `🔒 5 ghalat code — ${clock(m.until)} tak band`, 'er');
  else if (m.t === 'nocode') stat(s, 'Pehle code banayein: Settings → 🔑 Malik ka pakka code', 'er');
  else if (m.t === 'fresh') stat(s, `🔒 Code abhi badla gaya hai — hifazat ke liye PC ${clock(m.until)} ke baad khulega`, 'er');
  else if (m.t === 'err') stat(s, '✕ ' + (m.m || 'PC par masla'), 'er');
}
function gone(s, why) {   // rabta khatam (PC ne / net ne)
  if (!U || U.s !== s || s.over) return; s.over = true; const live = s.on; if (s.on && reOk(s.h)) RE[s.h].till = Date.now() + 9 * 60000;
  kill(s, true); U.v = 'code'; s.end = true; paintCode(); stat(s, (live ? '⏹ ' : '✕ ') + why, live ? 'wr' : 'er', true);
}
function kill(s, keep) {   // keep = full screen rehne do (dobara jorna hai)
  if (!s) return; clearTimeout(s.to); clearInterval(s.pi); clearInterval(s.fw); try { s.un && s.un(); } catch {}
  ctl(s, { t: 'bye' }); const r = s.rfb, p = s.pc; s.rfb = null; s.on = false;
  try { if (r) { s.quiet = true; r.disconnect(); } } catch {} setTimeout(() => { try { p && p.close(); } catch {} }, 250);
  try { s.wl && s.wl.release(); } catch {} s.wl = null; try { s.vv && s.vv(); } catch {}
  try { if (document.fullscreenElement) { if (keep) screen.orientation?.unlock?.(); else document.exitFullscreen().catch(() => {}); } } catch {}
}
function drop(keep) { const s = U && U.s; if (!s) return; U.s = null; s.over = true; kill(s, keep); }

// ================= PC ki screen =================
const T = { s: 1, x: 0, y: 0, fit: 1 }, P = { x: 0, y: 0 };   // T = dikhane ka zoom / jagah · P = PC par teer
const Q = { tez: [2, 6], aam: [5, 4], saaf: [8, 2] };
const qGet = () => { try { const q = localStorage.getItem('sam-pcr-q'); return Q[q] ? q : 'aam'; } catch { return 'aam'; } };
const mGet = () => { try { return localStorage.getItem('sam-pcr-m') === 'mouse'; } catch { return false; } };
const KEYS = [['esc', 'Esc'], ['tab', 'Tab'], ['ctrl', 'Ctrl'], ['alt', 'Alt'], ['shift', 'Shift'], ['left', '←'], ['up', '↑'], ['down', '↓'], ['right', '→'], ['ent', 'Enter'], ['bs', '⌫'], ['del', 'Del'], ['home', 'Home'], ['end', 'End'], ['pgu', 'PgUp'], ['pgd', 'PgDn'], ['win', '⊞ Win'], ...Array.from({ length: 12 }, (_, i) => ['f' + (i + 1), 'F' + (i + 1)])];
function goLive(s) {
  if (s.on) return; s.on = true; s.wait = false; s.last = Date.now(); U.v = 'live'; s.mouse = mGet(); s.mod = {}; s.kbOn = false;
  try { R.activeElement && R.activeElement.blur(); } catch {}
  $('w').innerHTML = `<div class="live" id="lv"><div class="mid"><div class="stage" id="sg"><div class="scr" id="sc"></div><div class="cur" id="cu">${ARROW}</div><div class="tapr" id="tp"></div><div class="ov" id="ov"></div></div>
    <div class="keys" id="ks">${KEYS.map(([k, t]) => `<button data-k="${k}">${t}</button>`).join('')}</div></div>
    <div class="bar"><button data-p="kb" id="bk" aria-label="Keyboard">⌨️</button><button data-p="ms" id="bm" aria-label="Mouse mode">${ARROW}</button><button data-p="cp" aria-label="Copy paste">📋</button><button data-p="mn" aria-label="Aur">⋮</button><button class="x" data-p="x" aria-label="Band">✕</button></div></div>
    <textarea id="kb" autocapitalize="off" autocomplete="off" autocorrect="off" spellcheck="false" tabindex="-1" aria-hidden="true"></textarea><div class="pan" id="pn"></div>`;
  $('bm').classList.toggle('is-in', s.mouse); say('⏳ Screen aa rahi…', 0);
  const r = s.rfb = new RFB($('sc'), s.rfbc, { shared: true }); r.scaleViewport = false; r.clipViewport = false; r.resizeSession = false; r.background = '#05080f'; qSet(qGet());
  r.addEventListener('connect', () => { if (U?.s !== s) return; say(`🟢 ${s.nm}${s.via === 'relay' ? ' · 🔁 relay' : ''}`, 2200); size(s, true); try { r.focus({ preventScroll: true }); } catch {} });
  r.addEventListener('disconnect', () => { if (!s.quiet) setTimeout(() => gone(s, 'Rabta toot gaya'), 400); });   // PC ki wajah (bye) pehle aa jaye
  r.addEventListener('clipboard', e => { s.clip = String(e.detail?.text || ''); if (U?.s === s && s.clip) say('📋 PC par copy hua — phone par lane ke liye 📋 dabayein', 2600); });
  s.fw = setInterval(() => { if (s.rfb && (s.rfb._fbWidth !== s.fw0 || s.rfb._fbHeight !== s.fh0)) size(s, true); }, 700);   // PC ki screen ka naap badla
  bindTouch(s); bindKb(s); lay(s); const vv = window.visualViewport, f = () => lay(s);
  window.addEventListener('resize', f); vv && (vv.addEventListener('resize', f), vv.addEventListener('scroll', f)); s.vv = () => { window.removeEventListener('resize', f); vv && (vv.removeEventListener('resize', f), vv.removeEventListener('scroll', f)); const w = $('w'); if (w) { w.style.height = ''; w.style.top = ''; } };
  ctl(s, { t: 'go' }); full(true);
  try { navigator.wakeLock?.request('screen').then(w => { if (U?.s === s && s.on) s.wl = w; else w.release(); }).catch(() => {}); } catch {}
}
function qSet(q) { const r = U?.s?.rfb; if (!r) return; r.qualityLevel = Q[q][0]; r.compressionLevel = Q[q][1]; try { localStorage.setItem('sam-pcr-q', q); } catch {} }
// POORI SCREEN (Android). Chrome apna paigham 'to exit full screen…' full screen hote hi dikhata hai — app usay mita nahi sakti. Is liye full screen 'Kholo' par hi
//   (code wali screen, phone khara), aur PC khulne par sirf phone leta hota hai: PC ki screen ke upar paigham nahi. Leti screen sirf full screen mein milti hai
//   (manifest portrait) — is liye full screen hatana mat. iPhone / na ho sake = waise hi.
let fsP = null;
async function full(on, side = true) {
  const f = $('fl'); if (!f) return;
  try {
    if (!on) { if (document.fullscreenElement) await document.exitFullscreen(); return; }
    if (!matchMedia('(pointer:coarse)').matches) return;
    if (fsP) await fsP;
    if (!document.fullscreenElement && f.requestFullscreen) { fsP = f.requestFullscreen({ navigationUI: 'hide' }).catch(() => {}); await fsP; fsP = null; }
    if (side && document.fullscreenElement && U?.v === 'live') await screen.orientation?.lock?.('landscape');
  } catch {}
}
function size(s, fresh) { const r = s.rfb, w = r && r._fbWidth, h = r && r._fbHeight; if (!w || !h) return; s.fw0 = w; s.fh0 = h; const c = $('sc'); c.style.width = w + 'px'; c.style.height = h + 'px'; if (fresh) { T.s = 0; if (!P.x && !P.y) { P.x = w / 2; P.y = h / 2; } } lay(s); }
function lay(s) {   // keyboard khule to sirf upar ka hissa; chaura phone = patti daayein
  const w = $('w'), lv = $('lv'), sg = $('sg'); if (!w || !lv || !sg || U?.s !== s) return;
  const vv = window.visualViewport, H = window.innerHeight || 1, fr = vv ? clamp(vv.height / H, .2, 1) : 1, kb = s.kbOn && fr < .85;
  w.style.height = (kb ? fr * 100 : 100) + '%'; w.style.top = (kb ? clamp((vv.offsetTop || 0) / H, 0, 1) * 100 : 0) + '%';
  lv.classList.toggle('ls', window.innerWidth > window.innerHeight * 1.15);
  const W = sg.clientWidth, h = sg.clientHeight; if (!W || !h || !s.fw0) return;
  const at = T.s && Math.abs(T.s - T.fit) < .001; if (!kb) T.fit = Math.min(W / s.fw0, h / s.fh0); if (!T.s || (at && !kb)) T.s = T.fit;
  if (kb) keep(W, h); put(s);
}
function keep(W, h, m = 40) { const px = T.x + P.x * T.s, py = T.y + P.y * T.s; if (px < m) T.x += m - px; else if (px > W - m) T.x -= px - (W - m); if (py < m) T.y += m - py; else if (py > h - m) T.y -= py - (h - m); }   // teer nazar mein rahe
function put(s) {
  const sg = $('sg'), sc = $('sc'); if (!sg || !sc || !s.fw0) return; const W = sg.clientWidth, h = sg.clientHeight, cw = s.fw0 * T.s, ch = s.fh0 * T.s;
  T.x = cw <= W ? (W - cw) / 2 : clamp(T.x, W - cw, 0); T.y = ch <= h ? (h - ch) / 2 : clamp(T.y, h - ch, 0);
  sc.style.transform = `translate(${T.x}px,${T.y}px) scale(${T.s})`; const cu = $('cu'); cu.style.display = s.mouse ? 'block' : 'none'; if (s.mouse) cu.style.transform = `translate(${T.x + P.x * T.s}px,${T.y + P.y * T.s}px)`;
}
function zoomAt(s, lx, ly, ns) { ns = clamp(ns, T.fit, Math.max(T.fit * 6, 2.5)); const k = ns / T.s; T.x = lx - (lx - T.x) * k; T.y = ly - (ly - T.y) * k; T.s = ns; put(s); }
const busy = s => { s.act = 1; s.last = Date.now(); };
function ptr(s, mask) { const r = s.rfb; if (!r || !s.fw0 || r._rfbConnectionState !== 'connected') return; busy(s); RFB.messages.pointerEvent(r._sock, clamp(Math.round(P.x), 0, s.fw0 - 1), clamp(Math.round(P.y), 0, s.fh0 - 1), mask); }
function mods(s, fn) { const L = MODS.filter(m => s.mod[m]); for (const m of L) s.rfb?.sendKey(KS[m], null, true); fn(); for (const m of L.reverse()) s.rfb?.sendKey(KS[m], null, false); if (L.length) { s.mod = {}; R.querySelectorAll('#ks [data-k].is-in').forEach(b => b.classList.remove('is-in')); } }
function click(s, mask, n = 1) { mods(s, () => { for (let i = 0; i < n; i++) { ptr(s, 0); ptr(s, mask); ptr(s, 0); } }); ring(); }
function wheel(s, up, n = 1) { for (let i = 0; i < n; i++) { ptr(s, up ? 8 : 16); ptr(s, 0); } }
function ring() { const e = $('tp'); if (!e) return; e.style.left = T.x + P.x * T.s + 'px'; e.style.top = T.y + P.y * T.s + 'px'; e.classList.remove('is-go'); void e.offsetWidth; e.classList.add('is-go'); }

function bindTouch(s) {
  const ov = $('ov'), pts = new Map(); let g = null, lastTap = null, raf = 0;
  const loc = e => { const r = ov.getBoundingClientRect(); return { x: (e.clientX - r.left) / (r.width || 1) * ov.clientWidth, y: (e.clientY - r.top) / (r.height || 1) * ov.clientHeight }; };   // zoom:.92 se azaad
  const rem = p => { P.x = clamp((p.x - T.x) / T.s, 0, s.fw0 - 1); P.y = clamp((p.y - T.y) / T.s, 0, s.fh0 - 1); };
  const mid = () => { const [a, b] = [...pts.values()]; return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, d: Math.hypot(a.x - b.x, a.y - b.y) }; };
  const move = m => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; ptr(s, m()); }); };
  const zoomed = () => T.s > T.fit * 1.02;
  ov.addEventListener('contextmenu', e => e.preventDefault());
  ov.addEventListener('pointerdown', e => {
    if (!s.fw0) return; e.preventDefault(); const p = loc(e);
    if (e.pointerType === 'mouse') { try { ov.setPointerCapture(e.pointerId); } catch {} rem(p); s.mb = (e.buttons & 1) | (e.buttons & 4 ? 2 : 0) | (e.buttons & 2 ? 4 : 0); ptr(s, s.mb); if (!s.kbOn) try { s.rfb.focus({ preventScroll: true }); } catch {} return; }
    try { ov.setPointerCapture(e.pointerId); } catch {} pts.set(e.pointerId, { ...p, x0: p.x, y0: p.y });
    if (pts.size === 1) {
      const now = performance.now(), again = lastTap && now - lastTap.t < 330 && Math.hypot(p.x - lastTap.x, p.y - lastTap.y) < 42;
      g = { k: 'one', t: now, again, p0: p, px: { x: P.x, y: P.y }, moved: false };
      g.lp = setTimeout(() => { if (!g || g.k !== 'one' || g.moved) return; if (!s.mouse) rem(g.p0); g.k = 'done'; click(s, 4); try { navigator.vibrate?.(18); } catch {} }, 560);
    } else if (pts.size === 2 && g) { clearTimeout(g.lp); if (g.k === 'drag') ptr(s, 0); const m = mid(); g = { k: 'two', t: performance.now(), m0: m, m, acc: 0, moved: false, one: g.p0 || m, had: g.moved }; }
    else if (pts.size > 2 && g) { clearTimeout(g.lp); g = { k: 'done' }; }
  });
  ov.addEventListener('pointermove', e => {
    if (!s.fw0) return; const p = loc(e);
    if (e.pointerType === 'mouse') { rem(p); if (s.mouse) put(s); move(() => s.mb || 0); return; }
    const q = pts.get(e.pointerId); if (!q || !g) return; const dx = p.x - q.x, dy = p.y - q.y; q.x = p.x; q.y = p.y;
    if (g.k === 'one' && !g.moved) { if (Math.hypot(p.x - g.p0.x, p.y - g.p0.y) < 9) return; g.moved = true; clearTimeout(g.lp); if (g.again) { g.k = 'drag'; if (!s.mouse) rem(g.p0); ptr(s, 0); ptr(s, 1); } else if (!s.mouse && !zoomed()) { g.k = 'scroll'; rem(g.p0); g.acc = 0; } else if (!s.mouse) g.k = 'pan'; else g.k = 'teer'; }
    if (g.k === 'drag') { if (s.mouse) teer(dx, dy); else rem(p); put(s); move(() => 1); }
    else if (g.k === 'teer') { teer(dx, dy); put(s); move(() => 0); }
    else if (g.k === 'pan') { T.x += dx; T.y += dy; put(s); }
    else if (g.k === 'scroll') scroll(dy);
    else if (g.k === 'two') {
      const m = mid(); if (!g.moved && Math.abs(m.d - g.m0.d) < 22 && Math.hypot(m.x - g.m0.x, m.y - g.m0.y) < 14) return;
      if (!g.moved) { g.moved = true; g.pinch = Math.abs(m.d - g.m0.d) >= 22; g.s0 = T.s; g.d0 = m.d; g.m = m; if (!g.pinch && !s.mouse) rem(m); return; }
      if (g.pinch) { T.x += m.x - g.m.x; T.y += m.y - g.m.y; zoomAt(s, m.x, m.y, g.s0 * m.d / (g.d0 || 1)); } else scroll(m.y - g.m.y); g.m = m;
    }
  });
  const teer = (dx, dy) => { const k = 1.25 / T.s; P.x = clamp(P.x + dx * k, 0, s.fw0 - 1); P.y = clamp(P.y + dy * k, 0, s.fh0 - 1); keep(ov.clientWidth, ov.clientHeight, 26); };
  const scroll = dy => { g.acc = (g.acc || 0) + dy; while (Math.abs(g.acc) >= 26) { wheel(s, g.acc > 0); g.acc += g.acc > 0 ? -26 : 26; } };
  const up = e => {
    const p = loc(e);
    if (e.pointerType === 'mouse') { rem(p); s.mb = (e.buttons & 1) | (e.buttons & 4 ? 2 : 0) | (e.buttons & 2 ? 4 : 0); ptr(s, s.mb); return; }
    if (!pts.delete(e.pointerId) || !g) return; const now = performance.now();
    if (g.k === 'one' && !pts.size) { clearTimeout(g.lp); if (e.type !== 'pointercancel' && now - g.t < 560) { if (!s.mouse && !g.again) rem(g.p0); click(s, 1); lastTap = g.again ? null : { t: now, x: g.p0.x, y: g.p0.y }; } }
    else if (g.k === 'drag') { ptr(s, 0); lastTap = null; }
    else if (g.k === 'two') { if (!g.moved && !g.had && now - g.t < 420) { if (!s.mouse) rem(g.one); click(s, 4); } g = { k: 'done' }; }
    if (!pts.size) g = null;
  };
  ov.addEventListener('pointerup', up); ov.addEventListener('pointercancel', up);
  ov.addEventListener('wheel', e => { e.preventDefault(); if (!s.fw0) return; const p = loc(e); if (e.ctrlKey) { zoomAt(s, p.x, p.y, T.s * (e.deltaY < 0 ? 1.12 : 1 / 1.12)); return; } rem(p); s.wa = (s.wa || 0) + (e.deltaMode ? e.deltaY * 33 : e.deltaY); while (Math.abs(s.wa) >= 50) { wheel(s, s.wa < 0); s.wa += s.wa > 0 ? -50 : 50; if (Math.abs(s.wa) > 600) s.wa = 0; } }, { passive: false });
}
// PC ke shortcut: insaan ki ungli jaisa — ek key daba kar thora rukna, phir doosri, phir ulti tarteeb mein chhorna (sab ek hi pal mein bhejo to Windows chhor sakta hai).
//   ⊞ Start = Ctrl + Esc (har Windows / har VNC par Start kholta hai; Win key kuch VNC par nahi pohanchti).
const COMBO = { win: ['ctrl', 'esc'], atab: ['alt', 'tab'], tm: ['ctrl', 'shift', 'esc'], cad: ['ctrl', 'alt', 'del'] };
function combo(s, k) {
  const L = COMBO[k]; if (!L || !s) return; busy(s); const wait = ms => new Promise(z => setTimeout(z, ms));
  s.cq = (s.cq || Promise.resolve()).then(async () => {
    const dn = []; try { for (const m of L) { if (!s.rfb) break; s.rfb.sendKey(KS[m], null, true); dn.push(m); await wait(50); } await wait(40); } catch {}
    for (const m of dn.reverse()) { try { s.rfb?.sendKey(KS[m], null, false); } catch {} await wait(30); }
  });
}
function key(s, k) { busy(s); mods(s, () => s.rfb?.sendKey(k, null)); }
function bindKb(s) {
  const kb = $('kb'); let last = PAD; kb.value = PAD;
  const reset = () => { kb.value = last = PAD; try { kb.setSelectionRange(PAD.length, PAD.length); } catch {} };
  kb.addEventListener('input', () => { const d = kbDiff(last, kb.value); last = kb.value; for (let i = 0; i < d.del; i++) key(s, KS.bs); for (const c of d.add) key(s, symOf(c)); if (last.length < 20 || last.length > 400) reset(); });
  kb.addEventListener('focus', () => { s.kbOn = true; reset(); $('bk')?.classList.add('is-in'); $('ks')?.classList.add('is-in'); lay(s); });
  kb.addEventListener('blur', () => { s.kbOn = false; $('bk')?.classList.remove('is-in'); $('ks')?.classList.remove('is-in'); lay(s); });
  kb.addEventListener('keydown', e => { const m = { ArrowLeft: KS.left, ArrowRight: KS.right, ArrowUp: KS.up, ArrowDown: KS.down, Escape: KS.esc, Tab: KS.tab, Delete: KS.del, Home: KS.home, End: KS.end }[e.key]; if (m) { e.preventDefault(); key(s, m); } });
}
const pan = html => { const p = $('pn'); if (!p) return; if (!html) { p.classList.remove('is-in'); p.innerHTML = ''; return; } p.innerHTML = '<div>' + html + '</div>'; p.classList.add('is-in'); };
function menu(s) {
  const q = qGet(), zm = T.s > T.fit * 1.02, fl = !!document.fullscreenElement || !$('fl')?.requestFullscreen || !matchMedia('(pointer:coarse)').matches;   // jo button abhi kuch na kare wo dikhao hi nahi
  pan(`<h3>🖥 ${esc(s.nm)} <span style="font-weight:500;color:#b9c8e8;font-size:13.5px">${s.rtt ? '· ' + s.rtt + ' ms' : ''}${s.via ? ' · ' + (s.via === 'relay' ? '🔁 relay' : 'seedha') : ''}</span></h3>
    <div class="chips"><button data-p="cad">Ctrl + Alt + Del</button><button data-p="win">⊞ Start</button><button data-p="atab">Alt + Tab</button><button data-p="tm">Task Manager</button></div>
    ${zm || !fl ? `<div class="chips">${zm ? '<button data-p="fit">🔍 Zoom wapas</button>' : ''}${!fl ? '<button data-p="fs">⛶ Full screen</button>' : ''}</div>` : ''}
    <p>Tasveer</p><div class="chips">${[['tez', '⚡ Tez (kam net)'], ['aam', 'Aam'], ['saaf', '✨ Saaf']].map(([k, t]) => `<button data-p="q" data-q="${k}" class="${k === q ? 'is-in' : ''}">${t}</button>`).join('')}</div>
    <p>Tap = click · daba kar rakhein ya 2 ungli = right click · 2 ungli khiskayein = scroll · chutki = zoom · tap kar ke pakar kar khiskayein = drag</p><div class="chips"><button data-p="pc0">Theek hai</button></div>`);
}
function clipBox(s) {
  pan(`<h3>📋 Copy / Paste</h3><p>Phone se PC par</p><textarea id="ct" rows="3" style="width:100%;border-radius:10px;background:#0d1830;color:#fff;border:1px solid #5b7fc6;padding:8px 10px;font-size:16px" placeholder="Yahan likhein ya paste karein"></textarea>
    <div class="chips"><button data-p="cpr">📥 Phone ka clipboard</button><button data-p="cps" class="is-in">PC par paste karo</button></div>
    ${s.clip ? `<p>PC par jo copy hua</p><div class="cp">${esc(s.clip.slice(0, 2000))}</div><div class="chips"><button data-p="cpg">Phone par copy karo</button></div>` : '<p>PC par kuch copy karein to yahan aa jayega.</p>'}<div class="chips"><button data-p="pc0">Band</button></div>`);
}
function pasteTo(s, t) {
  t = String(t || ''); if (!t) return say('Pehle kuch likhein ya paste karein');
  pan('');
  if (/^[\x09\x0a\x0d\x20-\x7e\xa0-\xff]*$/.test(t)) { s.rfb.clipboardPasteFrom(t); setTimeout(() => { if (U?.s === s && s.rfb) { s.rfb.sendKey(KS.ctrl, null, true); s.rfb.sendKey(0x76, null); s.rfb.sendKey(KS.ctrl, null, false); busy(s); } }, 220); }   // Ctrl + V
  else { for (const c of t.slice(0, 2000)) key(s, symOf(c)); }   // Urdu waghera: ek ek harf likho (PC ka clipboard sirf English leta hai)
}

// ================= button =================
async function onClick(e) {
  const b = e.composedPath().find(x => x.dataset && (x.dataset.p || x.dataset.k)), s = U?.s;
  if (!b) { if (e.composedPath()[0]?.id === 'pn') pan(''); return; }
  const k = b.dataset.p;
  if (b.dataset.k && s?.rfb) { const m = b.dataset.k; if (MODS.includes(m) && m !== 'win') { s.mod[m] = !s.mod[m]; b.classList.toggle('is-in', !!s.mod[m]); } else if (m === 'win') combo(s, 'win'); else key(s, KS[m]); return; }
  if (k === 'back') { stepBack() || close(); return; }
  if (k === 'open') { openPc(b.dataset.h); return; }
  if (k === 'inst') { askInstall(b.dataset.h); return; }
  if (!s || !s.rfb) return;
  if (k === 'x') { home(); return; }
  if (k === 'kb') { const f = $('kb'); if (s.kbOn) f.blur(); else f.focus({ preventScroll: true }); return; }
  if (k === 'ms') { s.mouse = !s.mouse; b.classList.toggle('is-in', s.mouse); try { localStorage.setItem('sam-pcr-m', s.mouse ? 'mouse' : ''); } catch {} keep($('ov').clientWidth, $('ov').clientHeight); put(s); return; }
  if (k === 'mn') { menu(s); return; } if (k === 'cp') { clipBox(s); return; } if (k === 'pc0') { pan(''); return; }
  if (COMBO[k]) { pan(''); combo(s, k); return; }
  if (k === 'fit') { pan(''); T.s = T.fit; put(s); return; } if (k === 'fs') { pan(''); full(true); return; }
  if (k === 'q') { qSet(b.dataset.q); menu(s); return; }
  if (k === 'cpr') { try { $('ct').value = await navigator.clipboard.readText(); } catch { say('Phone ne clipboard nahi diya — khane mein daba kar "Paste" karein', 4000); } return; }
  if (k === 'cps') { pasteTo(s, $('ct').value); return; }
  if (k === 'cpg') { try { await navigator.clipboard.writeText(s.clip); say('✅ Phone par copy ho gaya'); pan(''); } catch { say('✕ Copy nahi hua'); } }
}
function home() { drop(); U.v = 'home'; U.html = ''; const w = $('w'); w.style.height = ''; w.style.top = ''; paintHome(); }
function stepBack() { if (!U) return false; U.bk = Date.now(); if ($('pn')?.classList.contains('is-in')) { pan(''); return true; } if (U.v !== 'home') { home(); return true; } return false; }
function close() { if (!U) return; drop(); try { U.un && U.un(); } catch {} clearInterval(U.t); U = null; const d = D; D = R = null; try { d.close(); } catch {} d?.remove(); window.ntPcrClose = null; }

export function open(ctx) {
  A = ctx || {}; if (U) close();
  const d = D = document.createElement('dialog'); d.id = 'pcrDlg'; d.setAttribute('aria-label', 'PC chalao');
  d.style.cssText = 'position:fixed;inset:0;width:auto;height:auto;max-width:none;max-height:none;margin:0;padding:0;border:0;background:#0b1322;overflow:hidden';
  const h = document.createElement('div'); d.appendChild(h); document.body.appendChild(d);
  R = h.attachShadow({ mode: 'open' }); R.innerHTML = `<style>${CSS}</style><div class="full" id="fl"><div class="wrap" id="w"></div><div class="say" id="say" role="status"></div></div>`;
  U = { v: 'home', s: null, pcs: null, got: false, ask: {} };
  R.addEventListener('click', onClick); R.addEventListener('pointerdown', e => { if (e.composedPath().some(x => x.dataset && (x.dataset.k || x.id === 'bk'))) e.preventDefault(); });   // keys dabane se keyboard band na ho
  R.addEventListener('mousedown', e => { if (e.composedPath().some(x => x.dataset && (x.dataset.k || x.id === 'bk'))) e.preventDefault(); });
  d.addEventListener('cancel', e => { if (!U) return; e.preventDefault(); if (Date.now() - (U.fb || 0) < 500) return; if (!stepBack()) close(); });
  const fc = () => { if (D !== d || !U) { document.removeEventListener('fullscreenchange', fc); return; } if (document.fullscreenElement) { U.fs = 1; return; } const was = U.fs; U.fs = 0; if (was && U.v === 'code' && Date.now() - (U.bk || 0) > 500) { stepBack(); U.fb = Date.now(); } };
  document.addEventListener('fullscreenchange', fc);
  d.addEventListener('close', () => { if (!U || D !== d || d.open) return; if (stepBack()) { try { d.showModal(); } catch {} } else close(); });
  window.ntPcrClose = () => { if (!U) return false; if (!stepBack()) close(); return true; };
  paintHome(); try { d.showModal(); } catch { d.setAttribute('open', ''); }
  U.un = A.cloud.listenHzBA('pcRemote', x => { if (!U) return; U.pcs = x; U.got = true; paintHome(); });
  U.t = setInterval(() => { if (U && U.v === 'home') paintHome(); }, 30000);
}
export const _t = () => ({ T, P, U, R });
