// vpost.js — v1.0 (app v2.453.0, 8 Dec 2026): 📌 VOUCHER POSTING
// v1.1 (app v2.460.0, 9 Dec 2026, malik: 'full size · lafz bare · ~20 bill screen par · amount bari, number chhota · un-posted RED, posted BLUE'):
//   khirki PC par bhi poori screen (inset 0) · chip = upar chhota #number, beech mein BARI raqam (Rs chhota), neeche waqt · PC (>=1000px) 5 khane
//   (1366x768 par 20+ bill), phone par ek qatar mein 2 · rang ULTA sirf is screen par: scan hue / un-posted LAAL, posted NEELA (Bills screen wahi).
// v1.2 (app v2.461.0, malik: 'ya photo bi laga do aik right side pr' -> OK): 🖼 tasveer — PC par daayein khana (bill 4 khane, 1700px+ par 5), phone par
//   header mein chhoti gol. Malik ⋮ → '🖼 Tasveer lagao / badlo / hatao' → blueAccess/vPostPic {im JPEG <= 900px, at} (rules 2.129: asal mulazim get).
// malik: "voucher posting ki screen — bill ka number likhein / scan karein to bina pooche bohat speed se post · koi bill post na ho to us ka
//   number upar likha rahe, net aate hi post · 8 hindse se lamba number khud screen se saaf (agla scan na ruke) · rang aaj ke bill jaise
//   (neela un-posted, laal posted) · ⋮ ke andar un-posted bills · neeche posted · ek bill do dafa likha jaye to bhi error nahi, kaam chalta rahe".
// Raasta: Sale screen ⋮ / Bills ⋮ → "📌 Voucher posting" (CAP sale.vpost, OPT_IN). Apni <dialog id=vpDlg> (phone back = ek qadam, window.ntVpClose).
//   Number (scanner / likha / 📷 camera) → foran list mein + hukum vPost/<vp + din + 'x' + bill no> (cloud.vpSend) — sawal / confirm NAHI.
//   Enter / scanner = foran · haath se likha = 1.2 s ruk kar khud. Ek bill = ek doc (do dafa = wohi chip chamakta hai, error nahi).
//   Net na ho = Firestore khud line mein rakhta hai, net aate hi chala jata hai (chip 📵). PC chup = 🖥 (PC on hote hi khud).
//   Ghalti = khud dobara (30 s, 20 dafa) · nahi mila = 20 s baad ek dafa. Haal PC se (vPost doc) + POS ke bills (posSales) — posted = laal, neeche.
// v2.457.0 (malik 8 Dec raat: 'wholesale udhaar bhi post · speed BHT zyada'): PC (transfer-sync vpost.js v2.0) ab POS ka APNA 'Cash Received'
//   procedure chalata hai — cash + udhaar. ⏸ = ruka (wajah tap par). Malik ⋮ → '👤 Cash kis ke naam' (blueAccess/vPostSet.sp, PC ki list vPostPc.sp).
// v2.458.0 (malik 9 Dec: '15-20 second lagte hain — milliseconds mein' · plan OK): ⏱ har bill ka waqt — phone ki ghari se kul (scan → ✓) +
//   PC ke hisse (vPost doc: rxl / rx · qw · ms · pms, PC vpost v2.1) → '⏱ 18.2 s = bheja 0.4 · PC tak 15 · POS 1.2 · wapas 1.6' (sab se bara hissa mota);
//   posted chip par '⚡1.8s', patti par '⚡ aam N s' (aaj ke aakhri 10). ⚙️ PC ne pakra = doc ka pk == at (PC kaam shuru). Sirf isi phone ke bheje bill (sentAt).
// v1.3 (app v2.463.0, malik 9 Dec 2026 ki photo: 'click karne se bill post nahi hona chahiye — bill likhne par hi post ho' + OK): ⋮ ke laal
//   (un-posted) bill par click = sirf khulta hai (number · raqam · PC + 'likh kar / scan kar ke post karein'), post KABHI nahi; chip se 'tap = post'
//   hata; atke bill ka '↻ Dobara' button hata (atka bill khud 30 s mein dobara jata hai; dobara likhna / scan bhi chalta hai). Post SIRF number likh
//   kar (Enter / 1.2 s) ya scanner / 📷 camera se. Is screen par click se post wala koi naya button mat banao.
// AI nahi.
let C = null, offs = [], tm = [], cam = null;
const S = { day: '', Q: [], J: new Map(), B: [], pc: null, jz: null, menu: false, jzOpen: false, open: '', upOpen: '', flash: '', flashCls: '', flashT: 0, idle: 0, lastCode: new Map(), pulse: '', pT: 0 };
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const p2 = n => String(n).padStart(2, '0'), dk = d => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
const rs = n => new Intl.NumberFormat('en-PK', { maximumFractionDigits: 0 }).format(Math.round(Number(n) || 0));
const dig = s => String(s ?? '').replace(/\D/g, ''), strip = s => dig(s).replace(/^0+(?=\d)/, '');
const hm = at => { if (!at) return ''; const d = new Date(at); let h = d.getHours(); const a = h >= 12 ? 'pm' : 'am'; h = h % 12 || 12; return `${h}:${p2(d.getMinutes())} ${a}`; };
const $ = id => document.getElementById(id);
const dlg = () => $('vpDlg');
const MAXD = 8, IDLE_MS = 1200, KEYQ = 'sam-vp-q';
const LAB = { sn: '⏳ Bhej diya', nt: '📵 Net ka intezar', pc: '🖥 PC ka intezar', wk: '⚙️ PC ne pakra', hd: '⏸ Ruka (wajah dekhein)', nf: '⚠ Nahi mila', er: '⚠ Ghalti', cx: '⊘ Cancel', po: '✓ Posted', dp: '⏳ Doosre phone se' };

const save = () => { try { localStorage.setItem(KEYQ, JSON.stringify({ d: S.day, q: S.Q.slice(0, 200).map(x => ({ k: x.k, no: x.no, sid: x.sid || 0, at: x.at, id: x.id || '', re: x.re || 0, pre: x.pre ? 1 : 0, dup: x.dup ? 1 : 0, sentAt: x.sentAt || 0, ack: x.ack || 0, pkAt: x.pkAt || 0, endAt: x.endAt || 0 })) })); } catch {} };
const load = () => { try { const o = JSON.parse(localStorage.getItem(KEYQ) || 'null'); if (o && o.d === S.day && Array.isArray(o.q)) return o.q.filter(x => x && x.k); } catch {} return []; };
function billOf(it) {
  if (it.sid) { const b = S.B.find(x => Number(x.id) === Number(it.sid)); if (b) return b; }
  return S.B.find(x => strip(x.no) === it.k) || null;
}
function stOf(it) {
  const b = billOf(it);
  if (b && Number(b.ps) === 2) return 'po';
  if (b && b.x) return 'cx';
  if (it.pre) return 'po';
  const j = it.id ? S.J.get(it.id) : null;
  if (j) {
    if (j.st === 'ok') return 'po';
    if (j.st === 'hold') return 'hd';
    if (j.st === 'nf') return 'nf';
    if (j.st === 'err') return j.fx && /cancel/i.test(j.why || '') ? 'cx' : 'er';
    if (j.st === 'wk') return 'wk';
    if (j.pk && Number(j.pk) === Number(j.at) && !j._pw) return 'wk';   // v2.458.0: ⚙️ PC ne pakra (PC vpost v2.1)
    if (j._pw || !navigator.onLine) return 'nt';
    return Date.now() - (Number(j.at) || it.at) > 15000 ? 'pc' : 'sn';
  }
  if (it.le) return 'er';
  if (it.dup) return 'dp';
  if (!navigator.onLine) return 'nt';
  return Date.now() - it.at > 15000 ? 'pc' : 'sn';
}

export function vpSetup(ctx) {
  C = ctx; if (vpSetup.on) return; vpSetup.on = true;
  window.ntVpClose = () => {
    const d = dlg(); if (!d || !d.open) return false;
    if (S.jzOpen) { S.jzOpen = false; paint(); return true; }
    if (S.menu) { S.menu = false; paint(); return true; }
    if (S.open) { S.open = ''; paint(); return true; }
    if (cam) { camStop(); paint(); return true; }
    d.close(); return true;
  };
  window.addEventListener('online', () => paint()); window.addEventListener('offline', () => paint());
}

export function vpOpen() {
  if (!C) return;
  injectCss();
  let d = dlg();
  if (!d) {
    d = document.createElement('dialog'); d.id = 'vpDlg'; d.className = 'vp-dlg'; document.body.appendChild(d);
    d.innerHTML = shellHTML();
    d.addEventListener('cancel', e => { if (S.jzOpen || S.menu || S.open || cam) { e.preventDefault(); window.ntVpClose(); } });
    d.addEventListener('close', () => { if (d.open) return; stopAll(); });
    d.addEventListener('click', onClick);
    d.addEventListener('keydown', onKey, true);
    const inp = $('vpIn');
    inp.addEventListener('input', onInput);
    inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); const v = dig(inp.value); inp.value = ''; clearTimeout(S.idle); if (S.junk) { S.junk = false; clearTimeout(S.junkT); return; } if (v) submit(v, 'k'); } });
  }
  S.day = dk(new Date()); S.Q = load(); S.J = new Map(); S.menu = false; S.jzOpen = false; S.open = ''; S.upOpen = ''; S.flash = '';
  startListen();
  paint();
  if (!d.open) d.showModal();
  if (matchMedia('(pointer:fine)').matches) setTimeout(() => $('vpIn')?.focus(), 80);
}

function startListen() {
  stopListen();
  const day = S.day;
  try { if (C.cloud.listenPosSales) offs.push(C.cloud.listenPosSales(day, b => { if (!Array.isArray(b)) return; S.B = b; paint(); })); } catch {}
  try { offs.push(C.cloud.vpListen(day, !!C.owner(), (L, e) => { if (!Array.isArray(L)) { if (e) flash('Haal parh nahi sake: ' + (e.message || e), 'bad'); return; } S.J = new Map(L.map(x => [x.id, x])); if (C.owner()) adoptOthers(L); stamp(); paint(); })); } catch (e) { flash('Haal ka rabta nahi: ' + (e.message || e), 'bad'); }
  try { offs.push(C.cloud.vpPc(x => { S.pc = x; paint(); })); } catch {}
  try { if (C.cloud.vpPic) offs.push(C.cloud.vpPic(x => { S.pic = x; paintPic(); })); } catch {}   // v2.461.0: 🖼 screen ki tasveer
  tm.push(setInterval(tick, 5000));
}
// malik ko doosre phone se bheje hue bill bhi upar dikhein (sirf aaj ke)
function adoptOthers(L) {
  let ch = 0;
  for (const j of L) { if (!j.id || S.Q.some(x => x.id === j.id)) continue; const k = strip(j.no); if (!k || S.Q.some(x => x.k === k)) continue; S.Q.push({ k, no: dig(j.no), sid: Number(j.sid) || 0, at: Number(j.at) || Date.now(), id: j.id, other: 1 }); ch++; }
  if (ch) { S.Q.sort((a, b) => b.at - a.at); save(); }
}
// ⏱ v2.458.0: phone ki ghari se — PC ne pakra (pkAt) / jawab aaya (endAt). Sirf isi koshish ka (doc ka at == bhejne ka waqt ±3 s).
function stamp() {
  const now = Date.now(); let ch = 0;
  for (const it of S.Q) {
    if (!it.id || !it.sentAt) continue;
    const j = S.J.get(it.id); if (!j || j._pw || Math.abs((Number(j.at) || 0) - it.sentAt) > 3000) continue;
    if (!it.pkAt && j.pk && Number(j.pk) === Number(j.at)) { it.pkAt = now; ch = 1; }
    if (!it.endAt && /^(ok|nf|err|hold)$/.test(String(j.st))) { it.endAt = now; ch = 1; }
  }
  if (ch) save();
}
const sec = ms => { ms = Math.max(0, Number(ms) || 0); return (ms / 1000).toFixed(ms < 10000 ? 1 : 0); };
function tmOf(it) {
  if (!it || !it.sentAt || !it.endAt) return null;
  const j = it.id ? S.J.get(it.id) : null, tot = it.endAt - it.sentAt; if (!(tot > 0) || tot > 600000) return null;
  if (!j || j.ms == null || j.rx == null) return { tot };   // PC purana (v2.0) — sirf kul
  const up = it.ack && it.ack >= it.sentAt ? it.ack - it.sentAt : 0, rxl = Number(j.rxl);
  const pc = Number.isFinite(rxl) && rxl >= 0 && rxl < 600000 ? rxl : Number(j.rx) || 0, qw = Number(j.qw) || 0, ms = Number(j.ms) || 0;
  return { tot, up, pc, qw, ms, back: Math.max(0, tot - up - pc - qw - ms), via: j.via || '' };
}
function tmLine(it) {
  const t = tmOf(it); if (!t) return '';
  if (t.up == null) return `<p class="vp-tm">⏱ ${sec(t.tot)} s <small>(PC purana — tafseel PC update ke baad)</small></p>`;
  const parts = [['bheja', t.up], ['PC tak' + (t.via === 'p' ? ' (poll)' : ''), t.pc], ...(t.qw > 50 ? [['line', t.qw]] : []), ['POS', t.ms], ['wapas', t.back]];
  const big = parts.reduce((a, b) => (b[1] > a[1] ? b : a));
  return `<p class="vp-tm">⏱ <b>${sec(t.tot)} s</b> = ${parts.map(x => x === big && t.tot > 1500 ? `<b class="vp-big">${x[0]} ${sec(x[1])}</b>` : `${x[0]} ${sec(x[1])}`).join(' · ')}</p>`;
}
function avgTm() {
  const L = S.Q.map(tmOf).filter(Boolean).slice(0, 10); if (!L.length) return 0;
  return L.reduce((a, b) => a + b.tot, 0) / L.length;
}
function stopListen() { offs.forEach(f => { try { f && f(); } catch {} }); offs = []; tm.forEach(t => { clearInterval(t); clearTimeout(t); }); tm = []; }
function stopAll() { stopListen(); camStop(); clearTimeout(S.idle); }

// ---------- number aaya ----------
function onInput(e) {
  const inp = e.target, v = dig(inp.value);
  if (inp.value !== v) inp.value = v;
  clearTimeout(S.idle);
  // lamba barcode (13 hindse) ka baqi hissa naya number na ban jaye: saaf karne ke baad 0.5 s ki khamoshi / Enter tak sab hindse chhor do
  if (S.junk) { inp.value = ''; clearTimeout(S.junkT); S.junkT = setTimeout(() => { S.junk = false; }, 500); return; }
  if (v.length > MAXD) { inp.value = ''; S.junk = true; clearTimeout(S.junkT); S.junkT = setTimeout(() => { S.junk = false; }, 500); flash(`✕ ${v.length}+ hindse — bill number nahi, saaf kar diya`, 'bad'); beep(false); return; }
  if (v.length >= 4) S.idle = setTimeout(() => { if (dig(inp.value) === v) { inp.value = ''; submit(v, 'i'); } }, IDLE_MS);
}
function onKey(e) {   // scanner gun: focus kahin aur ho tab bhi hindse khane mein
  const inp = $('vpIn'); if (!inp || document.activeElement === inp) return;
  if (/^\d$/.test(e.key) && !e.ctrlKey && !e.metaKey && !e.altKey && !(document.activeElement && /INPUT|TEXTAREA/.test(document.activeElement.tagName))) { inp.focus(); }
}
function resolve(dg) {
  const k = strip(dg), today = S.B;
  const ex = today.filter(b => strip(b.no) === k);
  if (ex.length) return { b: ex.find(b => !b.x) || ex[0] };
  if (dg.length >= 2) { const sx = today.filter(b => dig(b.no).endsWith(dg) && !b.x); if (sx.length === 1) return { b: sx[0] }; if (sx.length > 1) return { amb: sx.slice(0, 4) }; }
  return {};
}
function submit(dg, src) {
  dg = dig(dg); if (!dg || dg.length > MAXD) return;
  const k0 = strip(dg); if (!k0 || k0 === '0') return;
  const r = resolve(dg);
  if (r.amb) { flash(`⚠ Kai bill: ${r.amb.map(b => '#' + strip(b.no)).join(' ')} — poora number`, 'bad'); beep(false); return; }
  const b = r.b, k = b ? strip(b.no) : k0, no = b ? dig(b.no) : dg;
  const old = S.Q.find(x => x.k === k);
  if (old) {   // malik: do dafa likha jaye to bhi error nahi — wohi chip chamke
    const st = stOf(old);
    if ((st === 'er' || st === 'nf' || st === 'hd') && old.id) retry(old, true);
    else if (st === 'er' && !old.id) send(old);
    pulse(k); flash(st === 'po' ? `✓ #${k} pehle se posted` : `#${k} pehle se line mein ✓`, st === 'po' ? 'ok' : ''); beep(true); return;
  }
  const it = { k, no, sid: b ? Number(b.id) || 0 : 0, at: Date.now() };
  S.Q.unshift(it);
  if (b && Number(b.ps) === 2) { it.pre = 1; flash(`✓ #${k} pehle se posted`, 'ok'); }
  else if (b && b.x) flash(`⊘ #${k} POS mein cancel hai`, 'bad');
  else send(it);
  if (S.Q.length > 250) S.Q.length = 250;
  save(); pulse(k); beep(true); paint();
}
function send(it) {
  try {
    const r = C.cloud.vpSend({ d: S.day, no: it.no, sid: it.sid, nm: C.name() });
    it.id = r.id; it.le = ''; it.sentAt = Date.now(); it.ack = 0; it.pkAt = 0; it.endAt = 0; save();
    const s0 = it.sentAt;
    r.p.then(() => { if (it.sentAt === s0 && !it.ack) { it.ack = Date.now(); save(); } }, e => { const m = String(e?.code || e?.message || e); if (/permission/i.test(m)) it.dup = 1; else it.le = m.slice(0, 120); save(); paint(); });
  } catch (e) { it.le = String(e.message || e).slice(0, 120); }
}
function retry(it, now) {
  it.re = (it.re || 0) + 1; it.reAt = Date.now(); it.sentAt = it.reAt; it.ack = 0; it.pkAt = 0; it.endAt = 0; save();
  const s0 = it.sentAt;
  C.cloud.vpRetry(it.id, it.re).then(() => { if (it.sentAt === s0 && !it.ack) { it.ack = Date.now(); save(); } }).catch(e => { const m = String(e?.code || e?.message || e); if (!/permission/i.test(m) && now) flash('Dobara nahi bhej sake: ' + m.slice(0, 80), 'bad'); });
}
function tick() {   // khud dobara: ghalti 30 s baad (20 dafa tak), nahi mila 20 s baad ek dafa, local ghalti 30 s baad
  if (dk(new Date()) !== S.day) { S.day = dk(new Date()); S.Q = []; save(); startListen(); }
  const now = Date.now();
  for (const it of S.Q) {
    if (!it.id) { if (it.le && !it.pre && now - (it.sentAt || it.at) > 30000) send(it); continue; }
    const j = S.J.get(it.id); if (!j || j.fx) continue;
    const done = Number(j.doneAt) || 0, re = it.re || 0;
    if (j.st === 'err' && re < 20 && now - Math.max(done, it.reAt || 0) > 30000) retry(it);
    else if (j.st === 'nf' && re < 1 && now - done > 20000) retry(it);
  }
  paint();
}

// ---------- 📷 camera (dialog ke andar — body ka scanner khuli khirki ke peeche chhup jata hai) ----------
async function detector() {
  const want = ['code_128', 'code_39', 'code_93', 'ean_13', 'ean_8', 'itf', 'codabar', 'upc_a', 'qr_code'];
  if ('BarcodeDetector' in window) { try { let f = want; try { const sup = await window.BarcodeDetector.getSupportedFormats(); f = want.filter(x => sup.includes(x)); } catch {} return new window.BarcodeDetector(f.length ? { formats: f } : undefined); } catch {} }
  if (!window.ZXing) await new Promise((ok, no) => { const s = document.createElement('script'); s.src = new URL('./vendor/zxing.min.js?v=0.21.3', import.meta.url).href; s.onload = ok; s.onerror = () => no(Error('scanner library nahi aayi (internet?)')); document.head.appendChild(s); });
  const Z = window.ZXing, hints = new Map(); hints.set(Z.DecodeHintType.TRY_HARDER, true);
  const reader = new Z.MultiFormatReader(); reader.setHints(hints);
  const cv = document.createElement('canvas'), cx = cv.getContext('2d', { willReadFrequently: true });
  return { detect: async v => { const vw = v.videoWidth, vh = v.videoHeight; if (!vw) return []; const k = Math.min(1, 900 / vw); cv.width = Math.round(vw * k); cv.height = Math.round(vh * k); cx.drawImage(v, 0, 0, cv.width, cv.height);
    try { const r = reader.decodeWithState(new Z.BinaryBitmap(new Z.HybridBinarizer(new Z.HTMLCanvasElementLuminanceSource(cv)))); return [{ rawValue: r.getText() }]; } catch { return []; } finally { try { reader.reset(); } catch {} } } };
}
async function camStart() {
  cam = { on: true, t: 0, s: null, det: null };
  paint();
  try {
    if (!navigator.mediaDevices?.getUserMedia) throw Error('Is device par camera nahi khulta — scanner / likh kar');
    cam.det = await detector();
    const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false });
    if (!cam || !cam.on) { s.getTracks().forEach(t => t.stop()); return; }
    cam.s = s; const v = $('vpVid'); if (v) { v.srcObject = s; await v.play().catch(() => {}); }
    loop();
  } catch (e) { const m = /Permission|NotAllowed/i.test(String(e.name || e.message)) ? 'Camera ki ijazat nahi — browser mein 🔒 → Camera Allow' : String(e.message || e); camStop(); flash('📷 ' + m, 'bad'); paint(); }
}
function loop() {
  if (!cam || !cam.on) return;
  cam.t = setTimeout(async () => {
    const v = $('vpVid');
    if (cam && v && v.readyState >= 2 && cam.det) { try { const r = await Promise.race([cam.det.detect(v), new Promise(ok => setTimeout(() => ok(null), 2000))]); if (!r && cam) cam.det = await detector(); if (r && r[0] && r[0].rawValue) onCode(String(r[0].rawValue)); } catch {} }
    loop();
  }, 160);
}
function camStop() { if (!cam) return; cam.on = false; clearTimeout(cam.t); try { cam.s?.getTracks().forEach(t => t.stop()); } catch {} cam = null; }
function onCode(raw) {
  const v = dig(raw), key = v || raw, prev = S.lastCode.get(key) || 0; if (Date.now() - prev < 4000) return; S.lastCode.set(key, Date.now());
  if (!v || v.length > MAXD) { flash('✕ Yeh bill ka barcode nahi (' + (v ? v.length + ' hindse' : 'likhai') + ') — chhor diya', 'bad'); beep(false); return; }
  submit(v, 'c');
}

// ---------- click ----------
function onClick(e) {
  const t = e.target.closest('[data-vp]'); if (!t) return;
  const a = t.dataset.vp;
  if (a === 'x') { dlg().close(); return; }
  if (a === 'back') { window.ntVpClose(); return; }
  if (a === 'menu') { S.menu = !S.menu; S.jzOpen = false; paint(); return; }
  if (a === 'cam') { if (cam) camStop(); else camStart(); paint(); return; }
  if (a === 'chip') { S.open = S.open === t.dataset.k ? '' : t.dataset.k; paint(); return; }
  if (a === 'up') { const id = String(t.dataset.id || ''); S.upOpen = S.upOpen === id ? '' : id; paint(); return; }   // v1.3: click = sirf khule, post KABHI nahi
  if (a === 'del') { S.Q = S.Q.filter(x => x.k !== t.dataset.k); S.open = ''; save(); paint(); return; }
  if (a === 'clean') { const n0 = S.Q.length; S.Q = S.Q.filter(x => { const s = stOf(x); return s !== 'po' && s !== 'cx'; }); save(); flash(`🧹 ${n0 - S.Q.length} posted / cancel list se hataye`); paint(); return; }
  if (a === 'jz') { S.jzOpen = !S.jzOpen; if (S.jzOpen && !S.jzOff) { try { S.jzOff = C.cloud.vpJaanch(x => { S.jz = x; paint(); }); offs.push(() => { try { S.jzOff && S.jzOff(); } catch {} S.jzOff = null; }); } catch {} } paint(); return; }
  if (a === 'sp') { S.spOpen = !S.spOpen; paint(); return; }
  if (a === 'pic') { if (C.owner()) picPick(); return; }
  if (a === 'picx') { if (!C.owner() || !confirm('Screen se tasveer hata dein?')) return; S.pic = null; paintPic(); paint(); C.cloud.vpPicSet('').then(() => flash('🖼 Tasveer hata di')).catch(er => flash('Nahi hua: ' + (er?.message || er), 'bad')); return; }
  if (a === 'spset') { if (!C.owner()) return; const v = Math.max(0, Math.floor(Number(t.dataset.id) || 0)); S.spWant = v; paint(); C.cloud.vpSetSp(v).then(() => flash(v ? '👤 Cash ab is naam se — PC 1-2 s mein' : '🤖 Khud — PC aam cashier chunega', 'ok')).catch(er => { S.spWant = null; flash('Save nahi hua: ' + (er?.message || er), 'bad'); paint(); }); return; }
  if (a === 'jzask') { C.cloud.vpJaanchAsk().then(() => { flash('🩺 PC ko jaanch ka hukum gaya — 1-2 min'); }).catch(er => flash('Hukum nahi gaya: ' + (er?.message || er), 'bad')); return; }
  if (a === 'jzcopy') { const tx = (S.jz && (S.jz.sum + '\n\n' + (S.jz.txt || ''))) || ''; if (!tx.trim()) { flash('Abhi jaanch nahi aayi', 'bad'); return; } (navigator.clipboard?.writeText(tx) || Promise.reject()).then(() => flash('📋 Poori jaanch copy — Claude chat mein paste karein', 'ok')).catch(() => flash('Copy nahi hui', 'bad')); return; }
}

// ---------- 🖼 tasveer (v2.461.0) — Firestore blueAccess/vPostPic {im: chhoti JPEG, at}; malik lagaye, mulazim dekhe. GitHub par KABHI nahi (repo public). ----------
function picOk() { const im = S.pic && S.pic.im; return typeof im === 'string' && im.startsWith('data:image/') ? im : ''; }
function paintPic() {
  const d = dlg(); if (!d) return; const im = picOk();
  d.classList.toggle('has-pic', !!im);
  for (const id of ['vpAv', 'vpSideImg']) { const el = $(id); if (!el || el.dataset.src === im) continue; el.dataset.src = im; if (im) el.src = im; else el.removeAttribute('src'); }
}
async function shrinkPic(f) {
  let bmp, url = '';
  try { bmp = await createImageBitmap(f, { imageOrientation: 'from-image' }); }
  catch { url = URL.createObjectURL(f); bmp = await new Promise((ok, no) => { const im = new Image(); im.onload = () => ok(im); im.onerror = () => no(Error('Tasveer khul nahi saki')); im.src = url; }); }
  const w0 = bmp.width, h0 = bmp.height, sc = Math.min(1, 900 / Math.max(w0, h0, 1));
  const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w0 * sc)); c.height = Math.max(1, Math.round(h0 * sc));
  c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height); if (url) URL.revokeObjectURL(url);
  for (const q of [0.82, 0.7, 0.55, 0.42]) { const u = c.toDataURL('image/jpeg', q); if (u.length < 700000) return u; }
  throw Error('Tasveer bohat bari hai');
}
function picPick() {
  const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*';
  inp.addEventListener('change', async () => {
    const f = inp.files && inp.files[0]; if (!f) return;
    flash('⏳ Tasveer laga rahe…');
    try { const u = await shrinkPic(f); S.pic = { im: u, at: Date.now() }; paintPic(); paint(); await C.cloud.vpPicSet(u); flash('✅ Tasveer lag gayi — har device par', 'ok'); }
    catch (er) { flash('Tasveer nahi lagi: ' + (er?.message || er), 'bad'); }
  });
  inp.click();
}

// ---------- dikhana ----------
function flash(m, cls) { S.flash = m; S.flashCls = cls || ''; clearTimeout(S.flashT); S.flashT = setTimeout(() => { S.flash = ''; paintFlash(); }, 4500); paintFlash(); }
function paintFlash() { const f = $('vpFl'); if (!f) return; f.textContent = S.flash; f.className = 'vp-fl' + (S.flash ? ' is-in' : '') + (S.flashCls ? ' ' + S.flashCls : ''); }
function pulse(k) { S.pulse = k; clearTimeout(S.pT); S.pT = setTimeout(() => { S.pulse = ''; }, 1600); }
let audio = null;
function beep(ok) { try { audio = audio || new (window.AudioContext || window.webkitAudioContext)(); if (audio.state === 'suspended') audio.resume(); const o = audio.createOscillator(), g = audio.createGain(); o.frequency.value = ok ? 1046 : 220; g.gain.value = 0.1; o.connect(g); g.connect(audio.destination); o.start(); o.stop(audio.currentTime + (ok ? 0.08 : 0.3)); } catch {} }

function shellHTML() {
  return `<div class="vp-hd"><button type="button" class="vp-ib" data-vp="back" aria-label="Wapas">‹</button><b class="vp-tt">📌<span> Voucher posting</span></b><img id="vpAv" class="vp-av" alt="">
      <label class="vp-q"><span>🔢</span><input id="vpIn" type="text" inputmode="numeric" autocomplete="off" enterkeyhint="go" placeholder="Bill no scan / likho"></label>
      <button type="button" class="vp-ib vp-camb" data-vp="cam" aria-label="Camera">📷</button>
      <button type="button" class="vp-ib vp-mb" data-vp="menu" aria-label="Un-posted bills">⋮<em id="vpMb" hidden></em></button></div>
    <div id="vpFl" class="vp-fl"></div>
    <div id="vpPat" class="vp-pat"></div>
    <div id="vpCam" class="vp-cam" hidden><video id="vpVid" playsinline muted></video><i class="vp-aim"></i></div>
    <div id="vpMenu" class="vp-menu" hidden></div>
    <div class="vp-wrap"><div class="vp-body"><div class="vp-sec"><h4 id="vpTopH" class="vp-hr"></h4><div id="vpTop" class="vp-grid"></div></div>
      <div class="vp-sec"><h4 id="vpPoH" class="vp-hb"></h4><div id="vpPo" class="vp-grid vp-pg"></div></div></div>
      <aside class="vp-side"><img id="vpSideImg" alt=""></aside></div>`;
}
function chipHTML(it) {
  const st = stOf(it), b = billOf(it), j = it.id ? S.J.get(it.id) : null, t = b ? b.t : j ? j.t : null;
  const cls = st === 'er' || st === 'nf' ? 'fl' : st === 'cx' ? 'cx' : st === 'nt' || st === 'pc' || st === 'hd' ? 'wt' : 'un';
  return `<button type="button" class="vp-c ${cls}${S.pulse === it.k ? ' vp-new' : ''}${S.open === it.k ? ' open' : ''}" data-vp="chip" data-k="${esc(it.k)}"><span class="vp-no">#${esc(it.k)}</span>${t != null ? `<b class="vp-rs"><i>Rs</i>${rs(t)}</b>` : ''}<small class="vp-st">${LAB[st] || st}</small></button>`;
}
function detHTML(it) {
  const st = stOf(it), b = billOf(it), j = it.id ? S.J.get(it.id) : null;
  const why = j && j.why ? j.why : it.le ? it.le : st === 'nt' ? 'Net nahi — net aate hi khud chala jayega' : st === 'pc' ? 'PC ne abhi jawab nahi diya — PC on hote hi khud' : st === 'dp' ? 'Yeh bill doosre phone se bheja ja chuka hai' : '';
  return `<div class="vp-det"><p><b>#${esc(it.k)}</b>${b ? ` · Rs ${rs(b.t)}${b.cr ? ' · udhaar' : ''}${b.p && !/counter/i.test(b.p) ? ' · ' + esc(b.p) : ''}${b.pc ? ' · 💻 ' + esc(b.pc) : ''}` : ''}</p>
    <p class="vp-dw">${LAB[st] || st}${why ? ' — ' + esc(why) : ''}</p><p class="vp-dm">Scan ${hm(it.at)}${it.re ? ` · ${it.re} dafa dobara` : ''}${it.other ? ' · doosre phone se' : ''}</p>${tmLine(it)}
    <div class="vp-acts"><button type="button" data-vp="del" data-k="${esc(it.k)}">✕ List se hatao</button></div></div>`;
}
function poChipHTML(b, mine) {
  const k = strip(b.no), t = mine ? tmOf(S.Q.find(x => x.k === k)) : null;
  return `<button type="button" class="vp-c po${mine ? ' vp-mine' : ''}${S.pulse === k ? ' vp-new' : ''}${S.open === 'p' + k ? ' open' : ''}" data-vp="chip" data-k="p${esc(k)}"><span class="vp-no">#${esc(k)}</span><b class="vp-rs"><i>Rs</i>${rs(b.t)}</b><small class="vp-st">✓ ${b.pt ? hm(b.pt) : 'Posted'}${t ? ` · <i class="vp-fast${t.tot > 5000 ? ' slow' : ''}">⚡${sec(t.tot)}s</i>` : mine ? ' · 📌' : ''}</small></button>`;
}
function poDetHTML(b) { const k = strip(b.no), it = S.Q.find(x => x.k === k); return `<div class="vp-det"><p><b>#${esc(k)}</b> · Rs ${rs(b.t)}${b.cr ? ' · udhaar' : ''}${b.p && !/counter/i.test(b.p) ? ' · ' + esc(b.p) : ''}</p><p class="vp-dm">${b.pt ? 'Post ' + hm(b.pt) : 'Posted'}${b.pc ? ' · 💻 ' + esc(b.pc) : ''}${b.by ? ' · 👤 ' + esc(b.by) : ''}</p>${it ? tmLine(it) : ''}</div>`; }
function patHTML() {
  const pc = S.pc, top = S.Q.filter(x => { const s = stOf(x); return s !== 'po'; }).length, po = S.B.filter(b => Number(b.ps) === 2 && !b.x).length;
  let pcl;
  if (!navigator.onLine) pcl = '<span class="vp-p bad">📵 Net nahi — bill line mein rahenge, net aate hi khud</span>';
  else if (!pc || Date.now() - (Number(pc.at) || 0) > 25 * 60000) pcl = '<span class="vp-p bad">🖥 PC chup — PC on hai? (hukum line mein rahenge)</span>';
  else if (!pc.on) pcl = '<span class="vp-p wt">⏸ POS mein posting abhi BAND</span>';
  else pcl = '<span class="vp-p ok">🟢 Scan = POS mein foran post</span>';
  const av = avgTm();
  return `${pcl}<span class="vp-p red">⏳ ${top} baqi</span>${av ? `<span class="vp-p ${av > 5000 ? 'wt' : 'ok'}">⚡ aam ${sec(av)} s</span>` : ''}<span class="vp-p blu">✓ ${po} posted aaj</span>`;
}
function menuHTML() {
  const un = S.B.filter(b => Number(b.ps) === 1 && !b.x).sort((a, b) => (b.tm || 0) - (a.tm || 0));
  const jz = S.jzOpen ? jzHTML() : '';
  return `${C.owner() ? spHTML() : ''}<div class="vp-mh"><b>🔴 Aaj ke un-posted <em>${un.length}</em></b>${C.owner() ? '<button type="button" data-vp="jz">🩺 POS jaanch</button>' : ''}<button type="button" data-vp="clean">🧹 Posted list se hatao</button>${C.owner() ? `<button type="button" data-vp="pic">🖼 Tasveer ${picOk() ? 'badlo' : 'lagao'}</button>${picOk() ? '<button type="button" data-vp="picx">✕ Tasveer hatao</button>' : ''}` : ''}</div>${jz}
    <div class="vp-grid">${un.length ? un.map(upChipHTML).join('') : '<p class="vp-none">Koi un-posted bill nahi ✓</p>'}</div>`;
}
// v1.3: ⋮ ka laal (un-posted) bill — click par sirf tafseel; post sirf number likh kar / scan kar ke.
function upChipHTML(b) {
  const id = String(b.id), on = S.upOpen === id, no = strip(b.no);
  const chip = `<button type="button" class="vp-c un sm${on ? ' open' : ''}" data-vp="up" data-id="${esc(id)}"><span class="vp-no">#${esc(no)}</span><b class="vp-rs"><i>Rs</i>${rs(b.t)}</b><small class="vp-st">${b.pc ? '💻 ' + esc(b.pc) : b.ct ? hm(b.ct) : 'un-posted'}</small></button>`;
  if (!on) return chip;
  return chip + `<div class="vp-det"><p><b>#${esc(no)}</b> · Rs ${rs(b.t)}${b.cr ? ' · udhaar' : ''}${b.p && !/counter/i.test(b.p) ? ' · ' + esc(b.p) : ''}${b.pc ? ' · 💻 ' + esc(b.pc) : ''}${b.ct ? ' · ' + hm(b.ct) : ''}</p><p class="vp-dw">✍️ Post karne ke liye upar bill number likhein ya scan karein — click se post nahi hota</p></div>`;
}
// 👤 Cash kis ke naam (sirf malik): POS ki SalePerson list (PC vPostPc.sp — sirf naam). Udhaar / commission bill par PC bill ka apna SPID rakhta hai.
function spList() { try { return (S.pc && Array.isArray(S.pc.sp) ? S.pc.sp : []).map(x => { try { return JSON.parse(x); } catch { return null; } }).filter(x => Array.isArray(x) && x[0] > 0); } catch { return []; } }
function spHTML() {
  const pc = S.pc || {}, L = spList(), cur = Number(pc.spu) || 0, w = S.spWant;
  const nm = pc.spn ? esc(pc.spn) : (cur ? 'SPID ' + cur : '—');
  const done = w == null || (w === 0 ? !!pc.spa : (!pc.spa && cur === w)); if (done) S.spWant = null; const st = done ? '' : ' ⏳';
  const chips = S.spOpen ? `<div class="vp-spg"><button type="button" class="vp-sp${!pc.spa ? '' : ' is-in'}" data-vp="spset" data-id="0">🤖 Khud (aam cashier)</button>${L.map(x => `<button type="button" class="vp-sp${!pc.spa && Number(x[0]) === cur ? ' is-in' : ''}" data-vp="spset" data-id="${esc(x[0])}">${esc(x[1] || 'SPID ' + x[0])}</button>`).join('')}${L.length ? '' : '<span class="vp-dm">PC se list abhi nahi aayi</span>'}</div><p class="vp-dm">Sirf CASH bill par. Udhaar / commission wale bill ka apna sale person wahi rehta hai.</p>` : '';
  return `<div class="vp-mh"><button type="button" class="vp-spb" data-vp="sp">👤 Cash kis ke naam: <b>${nm}</b>${pc.spa ? ' <small>(khud)</small>' : ''}${st} ▾</button></div>${chips}`;
}
function jzHTML() {
  const z = S.jz;
  const body = !z ? '<p class="vp-none">⏳ Jaanch parh rahe…</p>' : z.err ? `<p class="vp-none bad">✕ ${esc(z.err)}</p>` : z.sum ? `<pre class="vp-jz">${esc(z.sum)}</pre><p class="vp-dm">PC v${esc(z.v || '?')} · ${z.at ? new Date(z.at).toLocaleString('en-PK') : ''} · poori jaanch ${rs(String(z.txt || '').length)} harf</p>` : '<p class="vp-none">Abhi jaanch nahi aayi — PC script naye version ke baad khud karti hai (ya 🔄)</p>';
  return `<div class="vp-jzb">${body}<div class="vp-acts"><button type="button" data-vp="jzask">🔄 Dobara jaanch</button><button type="button" data-vp="jzcopy">📋 Poori jaanch copy</button></div></div>`;
}
function paint() {
  const d = dlg(); if (!d || !d.open && !d.isConnected) return;
  const top = S.Q.filter(x => stOf(x) !== 'po');
  const mineK = new Set(S.Q.map(x => x.k));
  const pos = S.B.filter(b => Number(b.ps) === 2 && !b.x).sort((a, b) => (b.pt || b.tm || 0) - (a.pt || a.tm || 0));
  const extra = S.Q.filter(x => stOf(x) === 'po' && !pos.some(b => strip(b.no) === x.k)).map(x => { const j = x.id ? S.J.get(x.id) : null; return { id: 'q' + x.k, no: x.k, t: (billOf(x) || {}).t ?? (j ? j.t : 0), pt: j ? j.doneAt : x.at, ps: 2 }; });
  const P = [...extra, ...pos].slice(0, 40);
  const th = $('vpTopH'); if (th) th.innerHTML = `⏳ Scan hue · abhi post nahi <em>${top.length}</em>`;
  const tg = $('vpTop'); if (tg) tg.innerHTML = top.length ? top.map(it => chipHTML(it) + (S.open === it.k ? detHTML(it) : '')).join('') : '<p class="vp-none">Bill ka number scan karein / likhein — khud post ho jayega</p>';
  const ph = $('vpPoH'); if (ph) ph.innerHTML = `📌 Posted <em>${pos.length}</em>`;
  const pg = $('vpPo'); if (pg) pg.innerHTML = P.length ? P.map(b => { const k = strip(b.no); return poChipHTML(b, mineK.has(k)) + (S.open === 'p' + k ? poDetHTML(b) : ''); }).join('') : '<p class="vp-none">Aaj abhi koi posted bill nahi</p>';
  const pat = $('vpPat'); if (pat) pat.innerHTML = patHTML();
  const m = $('vpMenu'); if (m) { m.hidden = !S.menu; if (S.menu) m.innerHTML = menuHTML(); }
  const mb = $('vpMb'); if (mb) { const n = S.B.filter(b => Number(b.ps) === 1 && !b.x).length; mb.textContent = n; mb.hidden = !n; }
  const cv = $('vpCam'); if (cv) cv.hidden = !cam;
  const cb = d.querySelector('.vp-camb'); if (cb) cb.classList.toggle('is-in', !!cam);
  const mbb = d.querySelector('.vp-mb'); if (mbb) mbb.classList.toggle('is-in', S.menu);
  paintPic();
  paintFlash();
}

function injectCss() {
  if ($('vpCss')) return;
  const s = document.createElement('style'); s.id = 'vpCss';
  s.textContent = `
dialog.vp-dlg{position:fixed;inset:0;width:auto!important;height:auto!important;max-width:none!important;max-height:none!important;margin:0;border:0;padding:0;background:#f4f7fc;color:#1b2b4b;overflow:hidden}
dialog.vp-dlg[open]{display:flex;flex-direction:column}
dialog.vp-dlg::backdrop{background:rgba(8,16,40,.5)}
html body dialog#vpDlg .vp-hd{display:flex;align-items:center;gap:7px;padding:9px 10px;background:linear-gradient(135deg,#0f2a63,#1e44b0);color:#fff;flex:none}
html body dialog#vpDlg .vp-tt{font-size:14px;font-weight:800;white-space:nowrap}
@media (max-width:560px){html body dialog#vpDlg .vp-tt span{display:none}}
html body dialog#vpDlg .vp-ib{flex:none;width:36px;height:36px;min-height:36px!important;padding:0!important;border-radius:999px!important;border:1px solid #ffffff55!important;background:#ffffff1f!important;color:#fff!important;font-size:17px;font-weight:900;position:relative;box-shadow:none!important}
html body dialog#vpDlg .vp-ib.is-in{background:#ffd54a!important;color:#1b2b4b!important;border-color:#ffd54a!important}
html body dialog#vpDlg .vp-ib em{position:absolute;top:-4px;right:-4px;min-width:18px;height:18px;padding:0 4px;border-radius:999px;background:#d32f2f;color:#fff;font:800 10.5px/18px system-ui;font-style:normal;border:1.5px solid #fff}
html body dialog#vpDlg .vp-q{flex:1 1 auto;min-width:0;display:flex;align-items:center;gap:5px;height:38px;padding:0 10px;border-radius:999px;background:#fff;border:1.5px solid #c9d8f3}
html body dialog#vpDlg .vp-q span{font-size:14px}
html body dialog#vpDlg .vp-q input{flex:1;min-width:0;height:34px!important;min-height:34px!important;border:0!important;outline:0!important;background:transparent!important;color:#0f2a63!important;font-size:18px!important;font-weight:800;letter-spacing:1px;padding:0!important;box-shadow:none!important}
html body dialog#vpDlg .vp-fl{flex:none;max-height:0;overflow:hidden;transition:max-height .2s;font-size:13px;font-weight:700;padding:0 12px;background:#e9f1ff;color:#1e44b0}
html body dialog#vpDlg .vp-fl.is-in{max-height:60px;padding:7px 12px}
html body dialog#vpDlg .vp-fl.bad{background:#fdecec;color:#c62828}
html body dialog#vpDlg .vp-fl.ok{background:#e8f6ec;color:#1b7a3d}
html body dialog#vpDlg .vp-pat{flex:none;display:flex;gap:6px;overflow-x:auto;padding:6px 10px;scrollbar-width:none;background:#fff;border-bottom:1px solid #e3e9f4}
html body dialog#vpDlg .vp-p{flex:none;white-space:nowrap;font-size:11.5px;font-weight:800;padding:3px 10px;border-radius:999px;background:linear-gradient(180deg,#f3f7ff,#e6eefc);border:1px solid #c9d8f3;color:#1e44b0}
html body dialog#vpDlg .vp-p.bad{background:#fdecec;border-color:#f3b4b4;color:#c62828}
html body dialog#vpDlg .vp-p.wt{background:#fff7e6;border-color:#f0d9a8;color:#9a6200}
html body dialog#vpDlg .vp-p.ok{background:#e8f6ec;border-color:#b5dfc2;color:#1b7a3d}
html body dialog#vpDlg .vp-p.red{background:#fdecec;border-color:#ef9a9a;color:#c62828}
html body dialog#vpDlg .vp-p.blu{background:#e9f1ff;border-color:#90b4f0;color:#1e4fb0}
html body dialog#vpDlg .vp-cam{flex:none;position:relative;height:150px;background:#000;overflow:hidden}
html body dialog#vpDlg .vp-cam video{width:100%;height:100%;object-fit:cover}
html body dialog#vpDlg .vp-aim{position:absolute;left:12%;right:12%;top:50%;height:2px;background:#ff3b3b;box-shadow:0 0 8px #ff3b3b}
html body dialog#vpDlg button.vp-spb{flex:1;min-width:0;height:34px;min-height:34px!important;padding:0 12px!important;border-radius:999px!important;border:1px solid #9fbbe8!important;background:linear-gradient(#fff,#eaf1ff)!important;color:#1b3a7a!important;font-size:13px;font-weight:700;text-align:left;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
html body dialog#vpDlg .vp-spg{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0 2px}
html body dialog#vpDlg button.vp-sp{height:32px;min-height:32px!important;padding:0 12px!important;border-radius:999px!important;border:1px solid #b9cbe9!important;background:linear-gradient(#fff,#f1f5fd)!important;color:#23406f!important;font-size:12.5px;font-weight:700;white-space:nowrap}
html body dialog#vpDlg button.vp-sp.is-in{border-color:#2f6be0!important;background:linear-gradient(#3d7bf0,#2a5fd0)!important;color:#fff!important}
html body dialog#vpDlg .vp-menu{flex:none;max-height:46vh;overflow:auto;padding:8px 10px;background:#eef3fc;border-bottom:1px solid #c9d8f3}
html body dialog#vpDlg .vp-mh{display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:7px}
html body dialog#vpDlg .vp-mh b{flex:1 1 auto;font-size:13px;color:#c62828}
html body dialog#vpDlg .vp-mh em,html body dialog#vpDlg h4 em{font-style:normal;padding:0 7px;border-radius:999px;background:#fff;border:1px solid currentColor;font-size:11px;margin-left:4px}
html body dialog#vpDlg .vp-mh button,html body dialog#vpDlg .vp-acts button{height:32px;min-height:32px!important;padding:0 12px!important;border-radius:999px!important;font-size:12px;font-weight:800;white-space:nowrap;border:1px solid #c9d8f3!important;background:linear-gradient(180deg,#fff,#eef3fc)!important;color:#1e44b0!important;box-shadow:none!important}
html body dialog#vpDlg .vp-body{flex:1 1 auto;overflow:auto;padding:8px 10px 18px;display:flex;flex-direction:column;gap:12px}
html body dialog#vpDlg .vp-wrap{flex:1 1 auto;display:flex;min-height:0}
html body dialog#vpDlg .vp-wrap>.vp-body{min-width:0}
html body dialog#vpDlg .vp-side{flex:none;width:clamp(240px,24vw,400px);padding:12px 16px 12px 0;display:flex;align-items:flex-start;justify-content:center;overflow:hidden}
html body dialog#vpDlg .vp-side img{display:block;width:100%;height:auto;max-height:100%;object-fit:cover;border-radius:18px;border:3px solid #fff;box-shadow:0 6px 22px rgba(15,42,99,.25)}
html body dialog#vpDlg .vp-av{flex:none;width:36px;height:36px;border-radius:999px;object-fit:cover;border:2px solid #ffffffcc}
html body dialog#vpDlg:not(.has-pic) .vp-side,html body dialog#vpDlg:not(.has-pic) .vp-av{display:none!important}
@media (max-width:999px){html body dialog#vpDlg .vp-side{display:none!important}}
@media (min-width:1000px){html body dialog#vpDlg .vp-av{display:none!important}html body dialog#vpDlg.has-pic .vp-grid{grid-template-columns:repeat(4,minmax(0,1fr))}}
@media (min-width:1700px){html body dialog#vpDlg.has-pic .vp-grid{grid-template-columns:repeat(5,minmax(0,1fr))}}
html body dialog#vpDlg h4{margin:0 0 6px;font-size:13.5px;font-weight:800;color:#3b4a66}
html body dialog#vpDlg h4.vp-hr{color:#c62828}
html body dialog#vpDlg h4.vp-hb{color:#1e4fb0}
html body dialog#vpDlg .vp-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(150px,100%),1fr));gap:8px;align-items:start}
@media (min-width:1000px){html body dialog#vpDlg .vp-grid{grid-template-columns:repeat(5,minmax(0,1fr));gap:10px}html body dialog#vpDlg .vp-body{padding:12px 16px 22px}html body dialog#vpDlg .vp-tt{font-size:17px}html body dialog#vpDlg .vp-p{font-size:13px;padding:4px 12px}html body dialog#vpDlg .vp-q{height:44px}html body dialog#vpDlg .vp-q input{font-size:22px!important}html body dialog#vpDlg h4{font-size:15px}}
html body dialog#vpDlg button.vp-c{display:flex;flex-direction:column;align-items:flex-start;gap:1px;min-width:0;width:100%;height:auto;min-height:62px!important;padding:7px 11px!important;border-radius:14px!important;text-align:left;border:1.5px solid #ef9a9a!important;background:linear-gradient(180deg,#fff,#fdecec)!important;color:#c62828!important;box-shadow:0 1px 3px rgba(20,40,80,.08)!important;cursor:pointer;position:relative}
html body dialog#vpDlg button.vp-c .vp-no{font-size:12.5px;font-weight:800;letter-spacing:.3px;line-height:1.2;opacity:.85}
html body dialog#vpDlg button.vp-c .vp-rs{font-size:23px;font-weight:900;line-height:1.15;white-space:nowrap;max-width:100%;overflow:hidden;text-overflow:ellipsis}
html body dialog#vpDlg button.vp-c .vp-rs i{font-style:normal;font-size:.5em;font-weight:800;margin-right:3px;opacity:.75}
@media (min-width:1000px){html body dialog#vpDlg button.vp-c{min-height:76px!important;padding:8px 14px!important}html body dialog#vpDlg button.vp-c .vp-no{font-size:14px}html body dialog#vpDlg button.vp-c .vp-rs{font-size:29px}html body dialog#vpDlg button.vp-c .vp-st{font-size:12px!important}}
html body dialog#vpDlg button.vp-c .vp-st{font-size:10.5px;font-weight:800;opacity:.9;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
html body dialog#vpDlg button.vp-c.wt .vp-st{color:#9a6200}
html body dialog#vpDlg button.vp-c.fl{border-color:#c62828!important;border-style:dashed!important}
html body dialog#vpDlg button.vp-c.fl .vp-st{color:#c62828}
html body dialog#vpDlg button.vp-c.cx{opacity:.6}
html body dialog#vpDlg button.vp-c.cx .vp-rs{text-decoration:line-through}
html body dialog#vpDlg button.vp-c.po{border-color:#90b4f0!important;background:linear-gradient(180deg,#fff,#e6efff)!important;color:#1e4fb0!important}
html body dialog#vpDlg button.vp-c.po.vp-mine{border-width:2px!important}
html body dialog#vpDlg button.vp-c.sm{min-height:54px!important}
html body dialog#vpDlg button.vp-c.open{box-shadow:0 0 0 3px rgba(198,40,40,.25)!important}
html body dialog#vpDlg button.vp-c.po.open{box-shadow:0 0 0 3px rgba(30,79,176,.28)!important}
html body dialog#vpDlg button.vp-c.vp-new{animation:vpPop .45s cubic-bezier(.2,1.4,.4,1) both}
html body dialog#vpDlg button.vp-c.vp-new::after{content:"";position:absolute;inset:-1.5px;border-radius:inherit;pointer-events:none;border:3px solid #f5b400;box-shadow:0 0 14px rgba(245,180,0,.55);animation:vpGlow 1.6s ease-out both}
@keyframes vpPop{0%{transform:scale(.88)}60%{transform:scale(1.05)}100%{transform:none}}
@keyframes vpGlow{0%,40%{opacity:1}100%{opacity:0}}
@media (prefers-reduced-motion:reduce){html body dialog#vpDlg button.vp-c.vp-new{animation:none}}
html body dialog#vpDlg .vp-det{grid-column:1/-1;border:1px solid #d7dde8;border-radius:14px;padding:9px 12px;background:#fff;font-size:13px}
html body dialog#vpDlg .vp-det p{margin:0 0 4px}
html body dialog#vpDlg .vp-dw{font-weight:700;color:#3b4a66}
html body dialog#vpDlg .vp-dm{font-size:11.5px;color:#6b7385}
html body dialog#vpDlg .vp-tm{font-size:12px;color:#3b4a66;margin:2px 0 4px!important;line-height:1.45}
html body dialog#vpDlg .vp-tm .vp-big{color:#c62828}
html body dialog#vpDlg .vp-fast{font-style:normal;color:#1b7a3d}
html body dialog#vpDlg .vp-fast.slow{color:#b26a00}
html.dk body dialog#vpDlg .vp-tm{color:#c8d3ea}
html body dialog#vpDlg .vp-acts{display:flex;gap:6px;flex-wrap:wrap;margin-top:6px}
html body dialog#vpDlg .vp-none{grid-column:1/-1;margin:4px 0;font-size:12.5px;color:#6b7385}
html body dialog#vpDlg .vp-none.bad{color:#c62828}
html body dialog#vpDlg .vp-jzb{border:1px solid #c9d8f3;border-radius:12px;background:#fff;padding:8px 10px;margin-bottom:8px}
html body dialog#vpDlg .vp-jz{white-space:pre-wrap;font-size:11.5px;line-height:1.45;margin:0 0 6px;color:#1b2b4b;max-height:30vh;overflow:auto}
html.dk body dialog#vpDlg,html.dk body dialog#vpDlg .vp-pat{background:#101826;color:#e6ecf7}
html.dk body dialog#vpDlg .vp-det,html.dk body dialog#vpDlg .vp-jzb{background:#182235;color:#e6ecf7;border-color:#2c3a55}
html.dk body dialog#vpDlg h4{color:#c8d3ea}`;
  document.head.appendChild(s);
}
export const _t = { dig, strip, stOf, resolve, S, tmOf, sec, stamp };
