// =========================================================
//  pc-remote.js  v1.0 (2026-12-23, app v2.563.0) — 🖥 PC CHALAO: malik ke phone se is PC ki poori screen (AnyDesk jaisa), Blue Khata ke andar
//  Malik (23 Dec): "Any desk ke ilawa hum PC ko apps ke andar se control bhi kar sakein" -> "Any desk jaisa banwana chahiye" -> plan -> "Ok".
//
//  RAASTA:  phone (noVNC, pc-view)  <-- WebRTC DataChannel (DTLS band, seedha ya 🔁 relay) -->  yeh script  <-- 127.0.0.1 -->  TightVNC Server (Windows service)
//    TightVNC = muft program (GPL, tightvnc.com), SYSTEM service — is liye POS (admin), Windows ke Yes / No aur lock screen par bhi click lagta hai.
//    Woh SIRF 127.0.0.1 par sunta hai (LoopbackOnly) — dukan ke doosre PC / WiFi / internet se koi us tak nahi pohanch sakta.
//
//  KAUN KHOL SAKTA HAI:
//    (1) Firestore ki darkhwast blueAccess/pcr-<id> {pcr 'new', h: PC, offer} SIRF malik likh sakta hai (blueAccess rules — naya rule nahi).
//    (2) phir malik ka PAKKA CODE (Settings → 🔑 Malik ka pakka code) — phone se band DataChannel par aata hai (Firestore / log mein KABHI nahi) aur YAHAN
//        PBKDF2 hash (blueAccess/ownerCode) se milta hai. 5 ghalat = 1 ghanta band (ginti ISI PC ki file mein — app se saaf nahi ho sakti).
//        Pehli kamyab dafa ke baad code BADLA to 6 ghante yeh screen band (khoye phone se koi code badal kar PC na khol le).
//    (3) har dafa code se khulne par malik ko WhatsApp (waOut rp-pcr-*). Net toote to usi phone se 10 min tak bina code dobara (khabar nahi).
//    10 min kuch na dabao = khud band. Ek waqt mein ek hi phone (naya aaye to purana band).
//
//  LAGANA (malik ki app ka button '① Program lagao' = blueAccess/pcRemoteCmd {a 'install', h, id}):
//    msi tightvnc.com se (sirf neeche likhe SHA-256 wali file — winget ki public list se, farq ho to KABHI nahi lagti) -> PC ki screen par paigham
//    'Haan, lagao' (pc-remote-setup.ps1) -> Windows ka Yes / No (UAC) -> service + sirf-andar wali setting. Malik ko koi command nahi chalani parti.
//    VNC ka password (8 harf, khud bana) pc-remote.json mein sirf isi PC par — Firestore / app / phone / log mein KABHI nahi.
//
//  Haal blueAccess/pcRemote {m: {<PC>: {nm, at, ver, vnc no|dl|ask|go|ok|err, err, rt, on}}}. POS / SQL mein KUCH NAHI. AI NAHI. Lock 47851. Log pc-remote-log.txt.
// =========================================================
const path = require('path');
const fs = require('fs');
const net = require('net');
const os = require('os');
const crypto = require('crypto');
const https = require('https');
const { spawn, exec } = require('child_process');

const DIR = __dirname, VER = '1.0', LOCK_PORT = 47851, VNC_PORT = 47861;
const WORK = path.join(DIR, 'pcr'), MODS = path.join(DIR, 'live-mods'), CONF = path.join(DIR, 'pc-remote.json'), GUARD = path.join(DIR, 'pc-remote-guard.json');
const WERIFT = 'werift@0.24.4';
const STUN = [{ urls: 'stun:stun.l.google.com:19302' }, { urls: 'stun:stun1.l.google.com:19302' }];
const TV = { v: '2.8.91', 64: ['https://www.tightvnc.com/download/2.8.91/tightvnc-2.8.91-gpl-setup-64bit.msi', '1e62d0c6a61ea0cbe8427c1ed4a926e84c53b0da85bf97056bd2261a88ac8bf8'],
  32: ['https://www.tightvnc.com/download/2.8.91/tightvnc-2.8.91-gpl-setup-32bit.msi', 'c01ddb25c8551fad3181b82e87079d3864914b5854bf4eaad3bc40d7186f4ca0'] };
const MAX_FAIL = 5, LOCK_MS = 60 * 60000, IDLE_MS = 10 * 60000, PING_MS = 90000, CODE_WAIT = 3 * 60000, REJOIN_MS = 10 * 60000, NEWCODE_MS = 6 * 3600000;
const log = (...a) => console.log(`[${new Date().toLocaleTimeString()}]`, ...a);
const sleep = ms => new Promise(r => setTimeout(r, ms));
const readJ = f => { try { return JSON.parse(fs.readFileSync(f, 'utf8')) || {}; } catch { return {}; } };
const writeJ = (f, o) => { try { fs.writeFileSync(f + '.tmp', JSON.stringify(o)); fs.renameSync(f + '.tmp', f); return true; } catch (e) { log('⚠️ ' + path.basename(f) + ': ' + e.message); return false; } };

// ---------- VNC ka password (DES, har byte ke bit ulte — VNC ka apna tareeqa) ----------
const rev = b => { let r = 0; for (let i = 0; i < 8; i++) if (b & (1 << i)) r |= 1 << (7 - i); return r; };
function vdes(buf, key8) { const k = Buffer.from([...key8].map(rev)), c = crypto.createCipheriv('des-ede3-ecb', Buffer.concat([k, k, k]), null); c.setAutoPadding(false); return Buffer.concat([c.update(buf), c.final()]); }
const pad8 = s => { const b = Buffer.alloc(8); Buffer.from(String(s), 'latin1').copy(b, 0, 0, 8); return b; };
const vncAns = (challenge, pw) => vdes(challenge, pad8(pw));
const vncHex = pw => vdes(pad8(pw), [23, 82, 107, 6, 35, 78, 88, 7]).toString('hex');   // registry wali shakal (pakki VNC key)
function conf() {
  let c = readJ(CONF);
  if (!/^[A-Za-z0-9]{8}$/.test(String(c.pw || ''))) {
    const A = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789'; let pw = ''; while (pw.length < 8) { const b = crypto.randomBytes(1)[0]; if (b < 256 - 256 % A.length) pw += A[b % A.length]; }
    c = { ...c, pw };
  }
  const want = { ...c, hex: vncHex(c.pw), port: VNC_PORT };
  if (JSON.stringify(want) !== JSON.stringify(readJ(CONF))) writeJ(CONF, want);
  return want;
}

// ---------- phone <-> TightVNC ----------
// Phone ko 'bina password' wala VNC dikhta hai; asal password ki tasdeeq YAHAN hoti hai (password phone tak kabhi nahi jata).
function vncPipe(dc, { port = VNC_PORT, pw, onUp = () => {}, onEnd = () => {} }) {
  const s = net.connect(port, '127.0.0.1'); s.setNoDelay(true);
  let st = 0, sb = Buffer.alloc(0), pst = 0, pb = Buffer.alloc(0), ready = false, q = [], ended = false, tm = null, sent = 0;
  const end = why => { if (ended) return; ended = true; clearInterval(tm); clearTimeout(hello); try { s.destroy(); } catch {} onEnd(why); };
  const hello = setTimeout(() => { if (st !== 9) end('TightVNC ne 10 s mein jawab nahi diya'); }, 10000);
  const send = b => { for (let i = 0; i < b.length; i += 16384) { const p = b.subarray(i, i + 16384); sent += p.length; dc.send(Buffer.from(p)); } };
  const hold = () => { if (tm || ended || dc.bufferedAmount < 1500000) return; s.pause(); tm = setInterval(() => { if (dc.bufferedAmount < 400000) { clearInterval(tm); tm = null; s.resume(); } }, 15); };
  s.on('data', d => {
    try {
      if (st === 9) { send(d); hold(); return; }
      sb = Buffer.concat([sb, d]);
      if (st === 0 && sb.length >= 12) { if (!/^RFB 00/.test(sb.toString('latin1', 0, 6))) return end('is port par TightVNC nahi'); sb = sb.subarray(12); s.write('RFB 003.008\n'); st = 1; }
      if (st === 1 && sb.length >= 1) {
        if (sb[0] === 0) { if (sb.length < 5) return; const n = sb.readUInt32BE(1); if (sb.length < 5 + n) return; return end('TightVNC: ' + sb.toString('latin1', 5, 5 + n).slice(0, 90)); }
        if (sb.length < 1 + sb[0]) return;
        const types = [...sb.subarray(1, 1 + sb[0])]; sb = sb.subarray(1 + sb[0]);
        if (!types.includes(2)) return end('TightVNC password nahi maang raha — dobara lagana hoga');
        s.write(Buffer.from([2])); st = 2;
      }
      if (st === 2 && sb.length >= 16) { const c = Buffer.from(sb.subarray(0, 16)); sb = sb.subarray(16); s.write(vncAns(c, pw)); st = 3; }
      if (st === 3 && sb.length >= 4) {
        const ok = sb.readUInt32BE(0) === 0; sb = sb.subarray(4);
        if (!ok) return end('PASS');
        st = 9; ready = true; clearTimeout(hello); onUp(); for (const x of q) s.write(x); q = []; if (sb.length) { send(sb); sb = Buffer.alloc(0); }
      }
    } catch (e) { end('andar ki ghalti: ' + e.message); }
  });
  s.on('error', e => end(/ECONNREFUSED/.test(e.message) ? 'OFF' : e.message)); s.on('close', () => end('TightVNC ne rabta band kiya'));
  try { send(Buffer.from('RFB 003.008\n')); } catch (e) { setImmediate(() => end(e.message)); }
  const input = m => {
    if (ended) return; const b = Buffer.isBuffer(m) ? m : Buffer.from(m);
    const out = x => { if (!x.length) return; ready ? s.write(x) : q.push(Buffer.from(x)); };
    if (pst === 9) return out(b);
    pb = Buffer.concat([pb, b]);
    if (pst === 0 && pb.length >= 12) { pb = pb.subarray(12); send(Buffer.from([1, 1])); pst = 1; }
    if (pst === 1 && pb.length >= 1) { const t = pb[0]; pb = pb.subarray(1); if (t !== 1) return end('phone ne ghalat tareeqa maanga'); send(Buffer.from([0, 0, 0, 0])); pst = 9; out(pb); pb = Buffer.alloc(0); }
  };
  return { input, end, sent: () => sent };
}
// TightVNC zinda hai? (sirf pehli line parhta hai — login ki koshish nahi)
function vncPing(port = VNC_PORT) {
  return new Promise(res => {
    let done = false; const fin = v => { if (done) return; done = true; clearTimeout(t); try { s.destroy(); } catch {} res(v); };
    const s = net.connect(port, '127.0.0.1'), t = setTimeout(() => fin(false), 4000);
    s.on('data', d => fin(/^RFB 00/.test(d.toString('latin1', 0, 6)))); s.on('error', () => fin(false)); s.on('close', () => fin(false));
  });
}

// ---------- malik ka code (5 ghalat = 1 ghanta; ginti isi PC ki file mein) ----------
const hashOf = (code, salt, it) => new Promise((res, rej) => crypto.pbkdf2(String(code), Buffer.from(String(salt), 'base64'), Number(it) || 120000, 32, 'sha256', (e, k) => e ? rej(e) : res(k.toString('base64'))));
const same = (a, b) => { const x = Buffer.from(String(a)), y = Buffer.from(String(b)); return x.length === y.length && crypto.timingSafeEqual(x, y); };
const fpOf = h => crypto.createHash('sha256').update('pcr|' + h).digest('hex').slice(0, 24);
// G = {fails:[ms], until, fp, fpAt, used}; owner = {hash, salt, it}. Nateeja {k: ok|bad|lock|nocode|fresh, left, until}
async function codeCheck(G, owner, code, now = Date.now()) {
  if (Number(G.until) > now) return { k: 'lock', until: Number(G.until) };
  if (!owner || !owner.hash || !owner.salt) return { k: 'nocode' };
  const fp = fpOf(owner.hash);
  if (G.fp !== fp) { G.fpAt = G.fp && G.used ? now : 0; G.fp = fp; }
  if (Number(G.fpAt) && now - Number(G.fpAt) < NEWCODE_MS) return { k: 'fresh', until: Number(G.fpAt) + NEWCODE_MS };
  const ok = /^\d{6}$/.test(String(code || '')) && same(await hashOf(code, owner.salt, owner.it), owner.hash);
  if (ok) { G.fails = []; G.until = 0; G.used = now; return { k: 'ok' }; }
  G.fails = (Array.isArray(G.fails) ? G.fails : []).filter(t => now - Number(t) < LOCK_MS).concat(now);
  if (G.fails.length >= MAX_FAIL) { G.until = now + LOCK_MS; G.fails = []; return { k: 'lock', until: G.until, just: 1 }; }
  return { k: 'bad', left: MAX_FAIL - G.fails.length };
}

if (require.main !== module) { module.exports = { vncPipe, vncPing, vncHex, vncAns, codeCheck, TV, NEWCODE_MS, LOCK_MS }; return; }   // sirf test

// ================= asal kaam =================
const { initializeApp, cert, getApps } = require('firebase-admin/app');
const { getFirestore } = require('firebase-admin/firestore');
const ZINDA = (() => { try { return require('./zinda.js')(__filename, { fsExit: true, snapExit: true }); } catch (e) { const f = path.join(DIR, path.basename(__filename, '.js') + '.alive'); setInterval(() => { try { fs.writeFileSync(f, String(Date.now())); } catch {} }, 30000); return { guard: fn => fn }; } })();
if (!getApps().length) initializeApp({ credential: cert(require(path.join(DIR, 'firebase-key.json'))) });
const db = getFirestore(), biz = db.collection('businesses').doc('noor-traders'), BA = biz.collection('blueAccess');
const HOST = String(os.hostname() || 'PC').replace(/[^A-Za-z0-9_-]/g, '-').slice(0, 30);
const PN = (() => { try { const p = require('./pc-names.js'); p.start(biz); return p; } catch { return null; } })();
const nameOf = () => { let n = ''; try { n = PN ? PN.names()[HOST.toUpperCase()] : ''; } catch {} return String(n || HOST.replace(/^(DESKTOP|LAPTOP)-/i, '')).slice(0, 30); };
let ST = { vnc: 'no', err: '' }, S = null, installing = false, stSig = '', stAt = 0;
const REJ = new Map();   // dobara jurne ka token (sirf yaad mein) → kab tak

// ---------- werift (live-cam wala hi folder) ----------
let W = null, npmAt = 0, npmBusy = false;
function werift() {
  if (W) return W;
  try { W = require(require.resolve('werift', { paths: [MODS] })); return W; } catch {}
  if (!npmBusy && Date.now() - npmAt > 30 * 60000 && Date.now() - bootAt > 4 * 60000) {   // pehle 4 min live-cam ko mauqa (dono ek saath npm na chalayein)
    npmBusy = true; npmAt = Date.now();
    try { fs.mkdirSync(MODS, { recursive: true }); const pj = path.join(MODS, 'package.json'); if (!fs.existsSync(pj)) fs.writeFileSync(pj, JSON.stringify({ name: 'live-mods', private: true }, null, 1)); } catch {}
    log('📦 werift (WebRTC) install ho raha hai…');
    exec(`npm install ${WERIFT} --no-audit --no-fund --loglevel=error`, { cwd: MODS, windowsHide: true, timeout: 10 * 60000, maxBuffer: 8 << 20 }, er => { npmBusy = false; if (er) log('✕ npm werift: ' + String(er.message).split(/\r?\n/)[0].slice(0, 160)); else log('📦 werift aa gaya'); push(); });
  }
  return null;
}
const bootAt = Date.now();

// ---------- haal ----------
async function push(force) {
  const row = { nm: nameOf(), sv: 1, ver: VER, vnc: ST.vnc, err: String(ST.err || '').slice(0, 160), rt: werift() ? 1 : 0, on: S && S.auth ? S.t0 : 0 }, sig = JSON.stringify(row);
  if (!force && sig === stSig && Date.now() - stAt < 5 * 60000) return;
  stSig = sig; stAt = Date.now();
  try { await BA.doc('pcRemote').set({ m: { [HOST]: { ...row, at: Date.now() } }, at: Date.now() }, { merge: true }); } catch (e) { stSig = ''; log('⚠️ haal: ' + e.message); }
}
const setSt = (vnc, err = '') => { ST = { vnc, err }; return push(true); };

// ---------- WhatsApp khabar (sirf malik) ----------
async function malikNo() { try { const w = await BA.doc('waParchi').get(), f = w.exists ? w.data().prFrom : null; return String((Array.isArray(f) ? f[0] : f) || '').replace(/\D/g, ''); } catch { return ''; } }
async function tell(txt) {
  const to = await malikNo(); if (!to) return;
  const eid = 'rp-pcr-' + Date.now().toString(36);
  try { await biz.collection('waOut').doc(eid).create({ st: 'new', at: Date.now(), to, nm: 'Malik', kind: 'rem', eid, txt }); } catch (e) { log('⚠️ WhatsApp khabar: ' + e.message); }
}
const clock = t => new Date(t).toLocaleTimeString('en-PK', { hour: 'numeric', minute: '2-digit', hour12: true });

// ---------- ek waqt ek phone ----------
function finish(s, why, tellPhone = true) {
  if (!s || s.done) return; s.done = true; clearInterval(s.tick);
  if (s.auth) { REJ.set(s.key, Date.now() + REJOIN_MS); }
  if (tellPhone) say(s, { t: 'bye', why });
  try { s.vp && s.vp.end('band'); } catch {}
  setTimeout(() => { try { s.pc.close(); } catch {} }, tellPhone ? 400 : 0);
  BA.doc(s.id).delete().catch(() => {});
  if (S === s) { S = null; push(true); }
  log(`👋 PC chalao band — ${why}${s.auth ? ` · ${Math.max(1, Math.round((Date.now() - s.t0) / 60000))} min · ${Math.round((s.vp ? s.vp.sent() : 0) / 1048576)} MB` : ''}`);
}
const say = (s, o) => { try { if (s.ctl && s.ctl.readyState === 'open') s.ctl.send(JSON.stringify(o)); } catch {} };
function authOk(s, how) {
  s.auth = true; s.t0 = s.act = Date.now(); s.key = crypto.randomBytes(24).toString('hex'); REJ.clear();
  log(`✅ malik jura (${how})`); push(true);
  say(s, { t: 'ok', k: s.key, nm: nameOf() });
  if (how === 'code') tell(`🖥 *PC chalao* — ${nameOf()} PC abhi phone se khola gaya (${clock(Date.now())}).\nAap ne nahi khola? Foran Blue Khata → Settings → 🔑 Malik ka pakka code badal dein.`);
}
async function onCtl(s, raw) {
  if (s.done) return; let m = null; try { m = JSON.parse(String(raw)); } catch { return; } if (!m || typeof m !== 'object') return;
  s.ping = Date.now();
  if (m.t === 'p') return say(s, { t: 'p' });
  if (m.t === 'bye') return finish(s, 'malik ne band kiya', false);
  if (m.t === 'act') { if (s.auth) s.act = Date.now(); return; }
  if (m.t === 're' && !s.auth) { const t = REJ.get(String(m.k || '')); if (t && t > Date.now()) return authOk(s, 'dobara'); return say(s, { t: 'need' }); }
  if (m.t === 'code' && !s.auth) {
    if (s.chk) return; s.chk = true;
    try {
      const d = await BA.doc('ownerCode').get(), G = readJ(GUARD), r = await codeCheck(G, d.exists ? d.data() : null, m.c);
      if (!writeJ(GUARD, G) && r.k !== 'ok') { say(s, { t: 'err', m: 'PC ginti nahi likh saka — thori der baad' }); return; }
      if (r.k === 'ok') return authOk(s, 'code');
      if (r.k === 'lock' && r.just) { log('🔒 5 ghalat code — 1 ghanta band'); tell(`🔒 *PC chalao* — ${nameOf()}: 5 dafa ghalat code, 1 ghanta band (${clock(r.until)} tak). Aap ne nahi likhe to Blue Khata ka login dekhein.`); }
      else log('❌ code: ' + r.k + (r.left ? ' (' + r.left + ' baqi)' : ''));
      say(s, { t: r.k, left: r.left || 0, until: r.until || 0 });
    } catch (e) { log('⚠️ code ki jaanch: ' + e.message); say(s, { t: 'err', m: 'PC code ki jaanch nahi kar saka (internet?) — dobara' }); }
    finally { s.chk = false; }
    return;
  }
  if (m.t === 'go' && s.auth && !s.vp) {
    if (!s.rfb) return say(s, { t: 'err', m: 'screen ka raasta nahi khula — 🔄 dobara' });
    const vp = s.vp = vncPipe(s.rfb, { pw: conf().pw, onUp: () => { if (ST.vnc !== 'ok') setSt('ok'); }, onEnd: why => {
      if (s.done || s.vp !== vp) return;
      if (why === 'PASS') { setSt('err', 'TightVNC ka password alag hai — dobara "Program lagao" dabayein'); finish(s, 'TightVNC ka password nahi mila — "Program lagao" dobara'); }
      else if (why === 'OFF') { setSt('no', 'TightVNC band hai'); finish(s, 'PC par TightVNC nahi chal raha — "Program lagao"'); }
      else finish(s, why);
    } });
  }
}
async function answer(ref, r) {
  const fail = why => ref.set({ pcr: 'err', err: why, at: Date.now() }, { merge: true }).catch(() => {});
  const w = werift(); if (!w) return fail('PC par WebRTC abhi lag raha hai — 2-5 min baad dobara');
  const offer = String(r.offer || ''); if (!/^v=0/.test(offer) || !/webrtc-datachannel/.test(offer)) return fail('ghalat darkhwast — app update karein');
  if (S) finish(S, 'doosra phone jur gaya');
  const pc = new w.RTCPeerConnection({ iceServers: STUN });
  const s = S = { id: ref.id, pc, ctl: null, rfb: null, auth: false, vp: null, t0: Date.now(), act: Date.now(), ping: Date.now(), key: '' };
  pc.onDataChannel.subscribe(dc => {
    if (s.done) return;
    if (dc.label === 'ctl') { s.ctl = dc; dc.onMessage.subscribe(m => onCtl(s, m)); const hi = () => say(s, { t: 'hi', nm: nameOf(), vnc: ST.vnc }); if (dc.readyState === 'open') hi(); dc.stateChanged.subscribe(x => { if (x === 'open') hi(); if (x === 'closed') finish(s, 'phone gaya', false); }); }
    else if (dc.label === 'rfb') { s.rfb = dc; dc.onMessage.subscribe(m => { if (s.auth && s.vp) s.vp.input(m); }); dc.stateChanged.subscribe(x => { if (x === 'closed') finish(s, 'phone gaya', false); }); }
  });
  pc.connectionStateChange.subscribe(x => { if (x === 'failed' || x === 'closed') finish(s, x === 'failed' ? 'rabta toota' : 'band', false); });
  await pc.setRemoteDescription({ type: 'offer', sdp: offer });
  await pc.setLocalDescription(await pc.createAnswer());
  if (pc.iceGatheringState !== 'complete') await new Promise(res => { const t = setTimeout(res, 1200); pc.iceGatheringStateChange.subscribe(x => { if (x === 'complete') { clearTimeout(t); res(); } }); });
  if (s.done) return;
  await ref.set({ pcr: 'ok', ans: pc.localDescription.sdp, offer: '', at: Date.now() }, { merge: true });
  log('🖥 phone jur raha hai…');
  s.tick = setInterval(() => {
    const now = Date.now();
    if (now - s.ping > PING_MS) return finish(s, 'phone ka rabta gum (90 s)');
    if (!s.auth && now - s.t0 > CODE_WAIT) return finish(s, '3 min tak code nahi likha');
    if (s.auth && now - s.act > IDLE_MS) return finish(s, 'IDLE');
  }, 5000);
}
const seen = new Set();
function onReqs(docs) {
  for (const d of docs) {
    const r = d.data() || {}, t = d.updateTime && d.updateTime.toMillis ? d.updateTime.toMillis() : Number(r.at) || 0;
    if (r.pcr !== 'new' || String(r.h || '') !== HOST || seen.has(d.id)) continue; seen.add(d.id);
    if (Date.now() - t > 60000) { d.ref.delete().catch(() => {}); continue; }
    answer(d.ref, r).catch(e => { log('✕ jorna: ' + e.message); if (S && S.id === d.id) finish(S, 'ghalti', false); d.ref.set({ pcr: 'err', err: 'PC: ' + String(e.message).slice(0, 100), at: Date.now() }, { merge: true }).catch(() => {}); });
  }
  if (seen.size > 500) seen.clear();
}

// ---------- TightVNC lagana ----------
const bits = () => /64/.test(String(process.env.PROCESSOR_ARCHITEW6432 || process.env.PROCESSOR_ARCHITECTURE || '')) ? 64 : 32;
const shaF = f => crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
function fetchTo(url, file, hop = 0) {
  return new Promise((res, rej) => {
    const rq = https.get(url, { timeout: 30000, headers: { 'User-Agent': 'Mozilla/5.0 (Blue Khata pc-remote)' } }, r => {
      const c = r.statusCode || 0;
      if (c >= 300 && c < 400 && r.headers.location && hop < 4) { r.resume(); const u = new URL(r.headers.location, url); if (u.protocol !== 'https:') return rej(new Error('ghair-mehfooz link')); return fetchTo(u.href, file, hop + 1).then(res, rej); }
      if (c !== 200) { r.resume(); return rej(new Error('tightvnc.com ka jawab ' + c)); }
      const o = fs.createWriteStream(file); let n = 0; r.on('data', b => { n += b.length; if (n > 40e6) { rq.destroy(new Error('file bohat bari')); } }); r.pipe(o); o.on('finish', () => o.close(() => res(n))); o.on('error', rej); r.on('error', rej);
    });
    rq.on('timeout', () => rq.destroy(new Error('tightvnc.com 30 s chup'))); rq.on('error', rej);
  });
}
async function install() {
  if (installing) return; installing = true;
  try {
    conf(); fs.mkdirSync(WORK, { recursive: true });
    const [url, sha] = TV[bits()], msi = path.join(WORK, path.basename(url)), resF = path.join(WORK, 'result.txt');
    if (!(fs.existsSync(msi) && shaF(msi) === sha)) {
      await setSt('dl'); log('⬇️ TightVNC ' + TV.v + ' aa raha hai…');
      try { await fetchTo(url, msi + '.part'); } catch (e) { log('✕ download: ' + e.message); return setSt('err', 'Program download nahi hua (' + e.message.slice(0, 70) + ') — dobara dabayein'); }
      if (shaF(msi + '.part') !== sha) { try { fs.unlinkSync(msi + '.part'); } catch {} log('⛔ TightVNC ki file asal se alag — nahi lagayi'); return setSt('err', 'File asal TightVNC jaisi nahi — nahi lagayi'); }
      try { fs.unlinkSync(msi); } catch {} fs.renameSync(msi + '.part', msi);
    }
    try { fs.unlinkSync(resF); } catch {}
    await setSt('ask'); log('🙋 PC ki screen par ijazat maangi');
    await new Promise(res => {
      const p = spawn('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-STA', '-File', path.join(DIR, 'pc-remote-setup.ps1'), '-Step', 'ask', '-Msi', msi, '-Sha', sha], { cwd: DIR, windowsHide: false, stdio: 'ignore' });
      const t = setTimeout(() => { try { p.kill(); } catch {} }, 14 * 60000); p.on('error', e => { clearTimeout(t); log('✕ powershell: ' + e.message); res(); }); p.on('exit', () => { clearTimeout(t); res(); });
    });
    let out = ''; try { out = fs.readFileSync(resF, 'utf8').replace(/^\uFEFF/, '').trim(); } catch {}
    log('📋 lagane ka nateeja: ' + (out || 'kuch nahi').slice(0, 200));
    for (let i = 0; i < 6; i++) { if (await vncPing()) return setSt('ok'); await sleep(2500); }
    if (/^ERR NAHI/.test(out)) return setSt('no', 'PC par "Abhi nahi" dabaya gaya');
    if (/^ERR WAQT/.test(out)) return setSt('no', '10 min tak PC par kisi ne nahi dabaya — dobara');
    if (/^ERR YES/.test(out)) return setSt('no', 'PC par Windows ka "Yes" nahi dabaya gaya — dobara');
    return setSt('err', out ? out.replace(/^ERR\s*/, '').slice(0, 140) : 'PC par lagane wala paigham nahi khula — dobara dabayein');
  } catch (e) { log('✕ lagana: ' + (e.stack || e.message)); await setSt('err', 'Lagana ruk gaya: ' + String(e.message).slice(0, 100)); }
  finally { installing = false; }
}
let cmdSeen = '';
function onCmd(sn) {
  const d = sn.exists ? sn.data() || {} : {}, t = sn.updateTime && sn.updateTime.toMillis ? sn.updateTime.toMillis() : 0;
  if (d.a !== 'install' || String(d.h || '') !== HOST || !d.id || d.id === cmdSeen) return; cmdSeen = d.id;
  if (Date.now() - t > 2 * 60000) return;   // purana hukum (PC band tha) = nahi
  install();
}

async function tick() {
  werift();
  if (!installing && !(S && S.vp)) { const up = await vncPing(); if (up && ST.vnc !== 'ok' && !/password alag/.test(ST.err)) ST = { vnc: 'ok', err: '' }; else if (!up && ST.vnc === 'ok') ST = { vnc: 'no', err: 'TightVNC band hai' }; }
  for (const [k, t] of REJ) if (t < Date.now()) REJ.delete(k);
  await push();
}
function main() {
  log(`🖥 pc-remote v${VER} shuru — ${HOST} · lock ${LOCK_PORT}`);
  try { ZINDA.setIdle && ZINDA.setIdle(() => !S && !installing); } catch {}
  try { conf(); } catch (e) { log('⚠️ conf: ' + e.message); }
  const Q = BA.where('pcr', '==', 'new');
  Q.onSnapshot(s => onReqs(s.docs), e => log('⚠️ darkhwast: ' + e.message));
  setInterval(() => { Q.get().then(s => onReqs(s.docs)).catch(() => {}); }, 60000);   // qaida: onSnapshot ke saath poll bhi
  BA.doc('pcRemoteCmd').onSnapshot(onCmd, e => log('⚠️ hukum: ' + e.message));
  setInterval(async () => { try { const s = await BA.where('pcr', 'in', ['ok', 'err']).get(); for (const d of s.docs) if (Date.now() - (Number(d.data().at) || 0) > 15 * 60000 && !(S && S.id === d.id)) await d.ref.delete(); } catch {} }, 30 * 60000);
  const g = ZINDA.guard ? ZINDA.guard(tick, 5 * 60000, 'tick') : tick;
  setInterval(() => { Promise.resolve(g()).catch(e => log('⚠️ tick: ' + e.message)); }, 60000);
  Promise.resolve(g()).then(() => push(true)).catch(() => {});
}
const lock = net.createServer();
lock.once('error', () => { console.log(`[${new Date().toLocaleTimeString()}] pc-remote pehle se chal raha hai (lock ${LOCK_PORT})`); process.exit(3); });
lock.listen(LOCK_PORT, '127.0.0.1', () => { try { main(); } catch (e) { log('❌ ' + (e.stack || e.message || e)); setTimeout(() => process.exit(1), 5000); } });
