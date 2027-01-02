// was-awaz.js v1.1 (app v2.567.0, 24 Dec 2026, malik: '3-6 second jitna bhi time ho band karni ho to band kar sake · save nahi ho rahi') — bara laal GOL = ⏹ Stop button (kisi bhi second par ruk kar save).
//   Khirki ab kabhi nahi atakti: mic beech mein kat jaye (call / doosri app) = jitni awaz aayi khud save · mic 5 s mein na khule = 'Bina awaz save' nazar aata (ijazat baad mein mile to recording phir bhi shuru) ·
//   recorder 'stop' ka jawab na de = 3 s baad jo tukre aa chuke un se save. Pehle teeno mein khirki hamesha ke liye atak jati thi (naqli mic test).
// was-awaz.js v1.0 (app v2.565.0, rules 2.140) — 🎤 WASOOLI PAR AWAZ (10 second)
// Malik 24 Dec 2026: plan (Save dabate hi awaz · 10 s · mulazim ke liye zaroori · malik "Bina awaz save" · list mein 🎤 dabao = suno · purani par baad mein) + 'Awaz only wasooli me laga gi'.
//   SIRF nayi Wasooli (kind 'collection') jo haath se likhi jaye: khate ka "Paisa wasool kiya" form + Daily ka Wasooli khana. Transfer / HBL khud / WhatsApp / POS wali par NAHI.
//   Entry par sirf nishan `vn`: 1-10 = kitne second ki awaz · -1 = mulazim ne bina awaz save ki (mic nahi / band) → laal "awaz nahi". Malik "Bina awaz" = koi nishan nahi.
//   Awaz entryVoice/<entry id> {b Bytes, mt, s, by, at} (~30-40 KB) — sirf sunte waqt utarti hai. Parchi / POS / WhatsApp par asar NAHI. AI NAHI.
//   v2.621.0: ENTRY PEHLE, AWAZ BAAD MEIN — pehle awaz (20-40 KB) entry se aage jati thi aur agli har entry us ke peeche rukti. Ab awaz phone ki line mein (w:1 = kabhi bheji nahi), aur jab koi save na chal raha ho (C.khali) tab ek ek kar ke jati hai. 2 minute purani = form khula ho tab bhi.
//   Net / rules der se lagein to awaz phone ki line (localStorage sam-wz-q) mein — khud dobara jati hai. Entry awaz ki wajah se kabhi nahi rukti.
const MAX = 10, OPEN_MS = 5000, STOP_MS = 3000, MT = ['audio/webm;codecs=opus', 'audio/ogg;codecs=opus', 'audio/mp4'], QK = 'sam-wz-q';
let C = {}, D = null, spent = [], last = null, qBusy = false, qSaid = false;
const $ = id => document.getElementById(id);
const esc = x => String(x ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const own = () => { try { return !!C.owner(); } catch { return false; } };
const say = t => { try { C.notice(t); } catch {} };
const can = () => { try { return own() || !!C.can('kh.awaz'); } catch { return false; } };
const live = () => { try { return !!C.live(); } catch { return false; } };
const secOf = e => { const n = Math.round(Number(e?.vn) || 0); return n > 0 ? Math.min(n, 99) : 0; };
const plain = e => !!e && e.type === 'entry' && e.kind === 'collection' && !e.deleted && !e.transferId && !e.kx && !e.wa && !e.bankSms && !/^(bk|wk|kx|pos|pcs|cashpay|galla)/.test(String(e.id || ''));

// ---------- kab poochna hai ----------
export function wzNeed(kind, existing) { return kind === 'collection' && !existing && live() && can(); }
export function wzSpent(t0) { return spent.filter(x => x.a >= t0).reduce((n, x) => n + x.ms, 0); }   // form ka "N s laga" — bolne ka waqt internet ki susti nahi
export function wzDone(id) { if (last && (!id || last.id === id)) last = null; }

// ---------- khirki ----------
const mtOf = () => MT.find(m => { try { return MediaRecorder.isTypeSupported(m); } catch { return false; } }) || '';
const why = e => { const n = String(e?.name || ''); return n === 'NotAllowedError' || n === 'SecurityError' ? 'perm' : n === 'NotFoundError' || n === 'OverconstrainedError' || n === 'nomic' ? 'none' : 'busy'; };
const TXT = {
  perm: ['Mic ki ijazat band hai', 'Upar 🔒 (ya phone ki Settings → Apps → Chrome → Permissions) se Microphone "Allow" karein, phir 🔄 Dobara.'],
  busy: ['Mic nahi khula', 'Kisi call ya doosri app mein chal raha ho to band karein, phir 🔄 Dobara.'],
  slow: ['Mic abhi tak nahi khula', 'Phone ijazat maange to Allow dabayein — warna 🔄 Dobara.'],
  none: ['Is device mein mic nahi mila', 'Entry bina awaz ke save ho sakti hai.'],
  quiet: ['Awaz sunai nahi di', 'Phone munh ke qareeb rakh kar 🔄 Dobara bolein.'],
};
function shell() {
  const o = D.o, B = own();
  D.el.innerHTML = `<div class="wz-c"><div class="wz-t"><b>🎤 ${o.later ? 'Awaz lagao' : 'Bol kar batayein'}</b><small>${esc(o.name || 'Wasooli')}${o.amount ? ' · ' + esc(o.amount) : ''}</small></div>
<button type="button" class="wz-ring" id="wzRing" data-wz="st" aria-label="Band karo aur save"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="54"/><circle class="p" id="wzP" cx="60" cy="60" r="54" pathLength="100"/></svg><i class="wz-lv" id="wzLv"></i><span class="wz-n" id="wzN">${MAX}</span><i class="wz-sq"></i></button>
<p class="wz-m" id="wzM" role="status"></p><p class="wz-h" id="wzH"></p>
<div class="wz-a"><button type="button" class="wz-ok" data-wz="ok">⏹ Band karo + ${o.later ? 'Lagao' : 'Save'}</button><button type="button" class="wz-re" data-wz="re">🔄 Dobara</button></div>
<div class="wz-b"><button type="button" class="wz-x" data-wz="x">‹ Wapas</button>${!o.later ? `<button type="button" class="wz-no-v" data-wz="no"${B ? '' : ' hidden'}>Bina awaz save</button>` : ''}</div></div>`;
}
function paint() {
  if (!D) return; const st = D.st, el = D.el; el.dataset.st = st;
  const m = $('wzM'), h = $('wzH'), ok = el.querySelector('[data-wz="ok"]'), no = el.querySelector('[data-wz="no"]'), rg = $('wzRing'), t = TXT[st]; if (rg) rg.disabled = st !== 'rec';
  if (m) m.textContent = t ? t[0] : st === 'wait' ? '⏳ Mic khul raha hai…' : st === 'rec' ? 'Bolein — record ho raha hai' : '⏳ Save ho raha hai…';
  if (h) h.textContent = t ? t[1] : D.o.later ? 'Bol kar laal gol dabayein · 10 second par khud ruk jayega' : 'Kis ne diye, kis cheez ke — bol kar laal gol dabayein · 10 second par khud save';
  if (ok) { ok.hidden = !!t && (st !== 'quiet' || !!D.o.later); ok.disabled = st !== 'rec' && st !== 'quiet'; if (st === 'quiet') ok.textContent = 'Bina awaz save'; else ok.textContent = '⏹ Band karo + ' + (D.o.later ? 'Lagao' : 'Save'); }
  if (no) no.hidden = st === 'quiet' || !(own() || t);   // mulazim: sirf jab mic hi na chale
}
function tick() {
  const R = D?.r; if (!R) return; const s = (performance.now() - R.t0) / 1000, left = Math.max(0, MAX - s);
  const n = $('wzN'), p = $('wzP'), lv = $('wzLv'); if (n) n.textContent = String(Math.ceil(left)); if (p) p.style.strokeDashoffset = String(100 - Math.max(0, 100 * left / MAX));
  if (R.an) { try { R.an.getByteTimeDomainData(R.buf); let k = 0; for (const v of R.buf) { const d = Math.abs(v - 128); if (d > k) k = d; } if (k > R.peak) R.peak = k; if (R.ac.state === 'running') R.heard = true; if (lv) lv.style.transform = 'scale(' + (1 + Math.min(1, k / 60) * 0.28).toFixed(3) + ')'; } catch {} }
  if (s >= MAX) stop(true);
}
function free(R) { if (!R) return; clearInterval(R.tm); try { R.st.getTracks().forEach(t => t.stop()); } catch {} try { R.ac && R.ac.state !== 'closed' && R.ac.close(); } catch {} }
async function start() {
  const d = D; if (!d) return; const gen = ++d.gen; drop(); d.st = 'wait'; paint(); { const n = $('wzN'), p = $('wzP'); if (n) n.textContent = String(MAX); if (p) p.style.strokeDashoffset = '0'; }
  const slow = setTimeout(() => { if (D === d && d.gen === gen && d.st === 'wait') { d.st = 'slow'; paint(); } }, OPEN_MS);
  let st = null; try { if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) throw Object.assign(Error('mic'), { name: 'nomic' }); st = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }); } catch (e) { clearTimeout(slow); if (D !== d || d.gen !== gen) return; fail(why(e)); return; }
  clearTimeout(slow);
  const off = () => { try { st.getTracks().forEach(t => t.stop()); } catch {} }; if (D !== d || d.gen !== gen) { off(); return; }
  const mt = mtOf(), R = { st, ch: [], peak: 0, heard: false, t0: 0, tm: 0, keep: false };
  try { R.mr = new MediaRecorder(st, mt ? { mimeType: mt, audioBitsPerSecond: 24000 } : {}); } catch { off(); fail('busy'); return; }
  try { const AC = window.AudioContext || window.webkitAudioContext; if (AC) { R.ac = new AC(); R.an = R.ac.createAnalyser(); R.an.fftSize = 1024; R.buf = new Uint8Array(1024); R.ac.createMediaStreamSource(st).connect(R.an); R.ac.resume?.().catch(() => {}); } } catch { R.an = null; }
  R.mr.ondataavailable = e => { if (e.data && e.data.size) R.ch.push(e.data); };
  R.mr.onerror = () => setTimeout(() => R.end(), 300);
  R.end = async () => {   // recorder ruk gaya (⏹ / 10 s / mic khud kata) ya STOP_MS guzar gaye — ek hi dafa
    if (R.fin) return; R.fin = true; clearTimeout(R.wd); free(R); if (D !== d || d.r !== R) return; d.r = null;
    const cut = !R.keep; if (cut) R.t1 = performance.now();
    if (cut && R.t1 - R.t0 < 900) { fail('busy'); return; }
    if (d.st !== 'end') { d.st = 'end'; paint(); }
    const sec = Math.max(1, Math.min(MAX, Math.round((R.t1 - R.t0) / 1000))); let u8 = null; try { u8 = new Uint8Array(await new Blob(R.ch).arrayBuffer()); } catch {} if (D !== d || d.gen !== gen) return;
    if (!u8 || u8.length < 200) { fail(cut || !R.ch.length ? 'busy' : 'quiet'); return; } const v = { u8, mt: String(R.mr.mimeType || mt || 'audio/webm').slice(0, 60), s: sec };
    if (R.an && R.heard && R.peak <= 3) { fail('quiet'); return; } done(v); if (cut) setTimeout(() => say('🎤 Mic beech mein band hua — ' + sec + ' second ki awaz save hui'), 1500); };
  R.mr.onstop = () => R.end();
  try { R.mr.start(1000); } catch { off(); fail('busy'); return; }
  R.t0 = performance.now(); d.r = R; d.st = 'rec'; paint(); R.tm = setInterval(tick, 90);
}
function fail(k) { if (!D) return; D.st = k; paint(); if (k === 'none' && !D.o.later) { setTimeout(() => say('🎤 Is device mein mic nahi — wasooli bina awaz ke likhi gayi'), 1500); done(null); } }
function stop(keep) { const R = D?.r; if (!R) return; if (keep && performance.now() - R.t0 < 900) { const m = $('wzM'); if (m) m.textContent = 'Pehle bolein — phir ⏹'; return; } R.keep = !!keep; R.t1 = performance.now(); clearInterval(R.tm); if (keep) { D.st = 'end'; paint(); } R.wd = setTimeout(() => R.end(), STOP_MS); try { if (R.mr.state !== 'inactive') R.mr.stop(); else R.end(); } catch { R.end(); } }
function drop() { const R = D?.r; if (!R) return; D.r = null; try { R.mr.state !== 'inactive' && R.mr.stop(); } catch {} free(R); }
function done(res) { const d = D; if (!d) return; drop(); D = null; spent.push({ a: d.t0, ms: Date.now() - d.t0 }); spent = spent.slice(-6); try { d.el.close(); } catch {} d.el.remove(); d.ok(res); }   // {u8,mt,s} | null (bina awaz) | false (wapas)
function ask(o) {
  if (D) return Promise.resolve(false);
  return new Promise(ok => { const el = document.createElement('dialog'); el.id = 'wzDlg'; el.className = 'wz-dlg'; el.setAttribute('aria-label', 'Awaz'); el.tabIndex = -1; document.body.append(el); D = { el, o, ok, st: 'wait', t0: Date.now(), gen: 0, r: null }; shell();
    el.addEventListener('cancel', e => { e.preventDefault(); done(false); });
    el.addEventListener('close', () => { if (D && D.el === el) done(false); });
    el.addEventListener('keydown', e => { if (e.key !== 'Enter' || e.target.closest?.('button')) return; e.preventDefault(); if (e.repeat || !D || Date.now() - D.t0 < 600) return; if (D.st === 'rec') stop(true); });
    el.addEventListener('click', e => { const b = e.target.closest('[data-wz]'); if (!b || !D) return; const k = b.dataset.wz; if (k === 'x') done(false); else if (k === 'no') done(null); else if (k === 're') start(); else if (k === 'st') { if (D.st === 'rec') stop(true); } else if (k === 'ok') { if (D.st === 'quiet') done(null); else if (D.st === 'rec') stop(true); } });
    try { el.showModal(); } catch { el.setAttribute('open', ''); } try { el.focus({ preventScroll: true }); } catch {} start(); });
}

// ---------- Save se pehle (app: khate ka form + Daily) — {id, vn?} · wapas = Error (form ki likhai wahin) ----------
export async function wzTake({ partyId, amount, name }) {
  const key = String(partyId || '') + '|' + Number(amount || 0);
  if (last && last.key === key && Date.now() - last.at < 5 * 60000) return last.out;   // save beech mein ruka (limit / sawal) — dobara bolna na pare
  const v = await ask({ name, amount: C.money ? C.money(amount) : '' });
  if (v === false) throw Error('Wasooli abhi save nahi hui — "Save" dabayein aur bol kar ✓ karein');
  const id = crypto.randomUUID(), out = { id }; if (v) { out.vn = v.s; put(id, v); } else if (!own()) out.vn = -1;
  last = { key, id, out, at: Date.now() }; return out;
}
async function later(id) {
  const e = C.entry?.(id); if (!e || !addable(e)) return; const v = await ask({ later: true, name: C.name?.(e) || '', amount: C.money(e.amount) }); if (!v) return;
  put(id, v, true); try { const ok = await Promise.race([C.cloud().markEntryVoice(id, v.s, Number(e.rev) || 0).then(() => 1), new Promise(r => setTimeout(() => r(0), 8000))]); say(ok ? '🎤 Awaz lag gayi' : '📶 Net aate hi awaz lag jayegi'); try { C.audit?.(e, v.s); } catch {} } catch (er) { say(er?.code === 'permission-denied' ? '⚠️ Awaz abhi nahi lagi — 5 minute baad dobara koshish karein' : '⚠️ Awaz nahi lagi: ' + (er?.message || er)); }
}

// ---------- upload: pehle phone ki line, server ka ✓ = line se hata ----------
const b64 = u => { let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192)); return btoa(s); };
const u8Of = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const qGet = () => { try { const o = JSON.parse(localStorage.getItem(QK) || '{}'); return o && typeof o === 'object' ? o : {}; } catch { return {}; } };
const qSet = o => { try { Object.keys(o).length ? localStorage.setItem(QK, JSON.stringify(o)) : localStorage.removeItem(QK); return true; } catch (e) { console.warn('awaz ki line', e); return false; } };
const qDel = id => { const o = qGet(); if (o[id]) { delete o[id]; qSet(o); } };
const mem = new Map(), keep = (id, v) => { mem.delete(id); mem.set(id, v); while (mem.size > 12) mem.delete(mem.keys().next().value); };
function put(id, v, now) {
  keep(id, v); const o = qGet(), k = Object.keys(o); if (k.length >= 25) delete o[k.sort((a, b) => o[a].a - o[b].a)[0]]; o[id] = { b: b64(v.u8), m: v.mt, s: v.s, a: Date.now(), n: 0, w: 1 };
  if (!qSet(o) || now || k.length > 15) send(id, v); else pump(5000);   // phone mein jagah na ho / line lambi = purane tareeqe se foran
}
let pT = 0; const pump = ms => { clearTimeout(pT); pT = setTimeout(() => drain(true), ms); };
const khali = a => { try { return !C.khali || (C.khali(Date.now() - a > 120000) && (!D || Date.now() - a > 120000)); } catch { return true; } };
function flush() { try { const o = qGet(); for (const id in o) if (o[id].w && live()) send(id, { u8: u8Of(o[id].b), mt: o[id].m, s: o[id].s }); } catch (e) { console.warn('awaz line', e); } }   // app chhupi / band ho rahi: baqi awaz foran rawana
const flying = new Set();
function send(id, v) {
  if (flying.has(id)) return Promise.resolve(); flying.add(id); { const o = qGet(); if (o[id]?.w) { delete o[id].w; qSet(o); } } let p; try { p = Promise.resolve(C.cloud().putEntryVoice(id, v)); } catch (e) { p = Promise.reject(e); }
  return p.then(() => qDel(id)).catch(e => { console.warn('awaz save nahi hui', id, e); const o = qGet(); if (o[id]) { o[id].n = (o[id].n || 0) + 1; if (o[id].n > 60 || Date.now() - o[id].a > 7 * 864e5) delete o[id]; qSet(o); } if (!qSaid) { qSaid = true; say('🎤 Awaz abhi phone mein hai — khud dobara jayegi'); } }).finally(() => flying.delete(id));
}
async function drain(nayi) {   // nayi = sirf woh jo kabhi bheji nahi gayi
  const o = qGet(), ids = Object.keys(o).filter(id => !flying.has(id) && (!nayi || o[id].w)).sort((a, b) => o[a].a - o[b].a); if (!ids.length) return; if (qBusy || !live() || !navigator.onLine) { if (nayi) pump(15000); return; } qBusy = true;
  try { for (const id of ids) { if (!khali(o[id].a)) { pump(4000); break; } let has = false; if (!o[id].w) try { has = !!(await C.cloud().getEntryVoice(id)); } catch {} if (has) { qDel(id); continue; } await Promise.race([send(id, { u8: u8Of(o[id].b), mt: o[id].m, s: o[id].s }), new Promise(r => setTimeout(r, 20000))]); } } catch (e) { console.warn('awaz line', e); } finally { qBusy = false; }
}

// ---------- suno ----------
let P = { id: '', st: '' }, A = null, url = '', timer = 0;
const QUIET = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA=';
const face = (id, sec, m) => P.id === id ? (P.st === 'wait' ? '⏳' : '⏸') + (m ? '' : ' Awaz ' + sec + 's') : m === 'ic' ? '🎤' : m ? '🎤 ' + sec + 's' : '▶ Awaz ' + sec + 's';
function repaint() { document.querySelectorAll('[data-wz-play]').forEach(b => { const id = b.dataset.wzPlay; b.textContent = face(id, b.dataset.wzS || '', b.dataset.wzM || ''); b.classList.toggle('is-in', P.id === id); }); }
function hush() { P = { id: '', st: '' }; clearTimeout(timer); try { A && A.pause(); } catch {} if (url) { URL.revokeObjectURL(url); url = ''; } repaint(); }
async function play(id) {
  if (P.id === id) { hush(); return; } hush(); P = { id, st: 'wait' }; repaint(); if (!A) { A = new Audio(); A.addEventListener('ended', () => { if (P.st === 'play') hush(); }); }
  try { A.src = QUIET; A.play().catch(() => {}); } catch {}   // iPhone: ungli ke waqt hi awaz ka darwaza khule
  let v = mem.get(id) || null; if (!v) { const q = qGet()[id]; if (q) v = { u8: u8Of(q.b), mt: q.m, s: q.s }; }
  if (!v) { try { v = await Promise.race([C.cloud().getEntryVoice(id), new Promise((_, no) => setTimeout(() => no(Error('net')), 25000))]); } catch (e) { if (P.id === id) { hush(); say(e?.code === 'permission-denied' ? '⚠️ Is login ko awaz sunne ki ijazat nahi' : '📶 Awaz nahi aayi — net dekh kar dobara dabayein'); } return; } }
  if (P.id !== id) return; if (!v) { hush(); say('🎤 Awaz abhi server par nahi pohanchi — jis phone se likhi us ka net on ho to khud aa jayegi'); return; } keep(id, v);
  try { url = URL.createObjectURL(new Blob([v.u8], { type: v.mt || 'audio/webm' })); P.st = 'play'; A.src = url; await A.play(); repaint(); timer = setTimeout(() => { if (P.id === id && (A.ended || A.paused)) hush(); }, (Number(v.s) || MAX) * 1000 + 3000); }
  catch (e) { if (P.id === id) { hush(); say('⚠️ Yeh awaz is phone par nahi chali' + (e?.name ? ' (' + e.name + ')' : '')); } }
}

// ---------- nishan / chips ----------
const addable = e => { try { return live() && can() && plain(e) && !secOf(e) && (own() || !!C.canEdit(e)); } catch { return false; } };
export function wzMini(e, ic) {   // ic = khate ki tang line: sirf 🎤
  if (!e || e.kind !== 'collection' || e.deleted) return ''; const s = secOf(e); if (s) return `<button type="button" class="wz-p mini${P.id === e.id ? ' is-in' : ''}" data-wz-play="${esc(e.id)}" data-wz-s="${s}" data-wz-m="${ic ? 'ic' : 'sec'}" aria-label="Awaz suno">${face(e.id, s, ic ? 'ic' : 'sec')}</button>`; return Number(e.vn) === -1 ? `<i class="wz-none"${ic ? ' title="Awaz nahi"' : ''}>${ic ? '🎤✕' : '🎤 awaz nahi'}</i>` : '';
}
export function wzFull(e) { if (!e || e.kind !== 'collection' || e.deleted) return ''; const s = secOf(e); if (s) return `<button type="button" class="wz-p${P.id === e.id ? ' is-in' : ''}" data-wz-play="${esc(e.id)}" data-wz-s="${s}">${face(e.id, s, '')}</button>`; return (Number(e.vn) === -1 ? '<i class="wz-none">🎤 awaz nahi</i>' : '') + (addable(e) ? `<button type="button" class="wz-add" data-wz-add="${esc(e.id)}">🎤 Awaz lagao</button>` : ''); }
export function wzSetup(c) {
  C = c; if (wzSetup.on) return; wzSetup.on = true;
  document.addEventListener('click', e => { const b = e.target.closest?.('[data-wz-play],[data-wz-add]'); if (!b) return; e.preventDefault(); e.stopPropagation(); if (b.dataset.wzPlay) play(b.dataset.wzPlay); else later(b.dataset.wzAdd); }, true);
  window.ntWzClose = () => { if (!D) return false; done(false); return true; };
  setTimeout(() => drain(), 25000); setInterval(() => drain(), 180000); window.addEventListener('online', () => setTimeout(() => drain(), 4000));
  document.addEventListener('visibilitychange', () => { if (document.hidden) flush(); }); window.addEventListener('pagehide', flush);
}
