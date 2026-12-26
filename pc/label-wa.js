// =========================================================
//  label-wa.js  v1.0 (2026-12-26) — 🏷 BARCODE KI TASVEER -> URDU MEIN "KITNE LABEL?" -> LABEL PRINT (wa-out.js ka hissa — alag service nahi)
//  Malik (26 Dec): 'larka business number par barcode ki tasveer bheje, agent us ka Urdu naam se poochhe kitni tadad — larka tadad likhe aur utne barcode print,
//                   kuch aur likhne ki zaroorat na pare, paigham aaye print ho raha hai' + 'number to AI bhi nikal sakta hai' + 'multiple tasveero ka plan' -> 'Ok'.
//  KAUN: hazri ke larke (hzCodes, hataye hue nahi) + malik + Mubeen; app mein har ek ka ✓ (blueAccess/lblWa {on, off:[number]}), na likha ho = SAB ON.
//  PARHNA: pehle PC khud (bc-read.js, internet / AI nahi) -> na parha jaye to Gemini se tasveer par chhapa number. Dono mein code POS mein BILKUL milna zaroori.
//  POOCHHNA: har tasveer par reply mein EK EK ("1 / 3", Urdu naam + English) -> number = usi waqt labelJobs (WAHI label-print.js, extra label nahi) -> aakhir mein ek list.
//    ikathe bhi: "12 5 20" (tasveeron ki tarteeb) · 0 = chhoro · 200 tak · tasveer ke foran baad / saath likha number bhi chalta hai (sirf jab PC ne khud parha ho).
//  TAKRAO NAHI: sawal khula ho to us number ka akela hindsa = tadad (hazri ka code nahi); "23-100" jaisa (bahar jana) aur kisi AUR paigham par reply = yahan nahi.
//  Malik / Mubeen / jure number ki tasveer (parchi, bill) ka purana raasta WAHI: code POS mein mile tabhi yahan, warna inbox.
//  10 min jawab na aaye = baqi khatam (jo chhap gaya wo chhap gaya). Label printer ruke = larke ko ek paigham. Dobara print khud KABHI nahi (label-print ka qaida).
//  Haal: blueAccess/lblWaSt {at, v, rd, err, j}. Number / naam log mein nahi — sirf code. AI: haan, sirf jab PC barcode na parh sake.
// =========================================================
const fs = require('fs'), path = require('path');
const VERS = '1.0';
const { forms } = require('./bc-read.js');
const PKG = '@undecaf/zbar-wasm@0.11.0 jpeg-js@0.4.4';
const T = {
  ask: 'کتنے لیبل؟', ask1: 'کتنے لیبل چاہئیں؟', ho: 'پرنٹ ہو رہا ہے', one: (n, k) => `${n} کے ${k} لیبل پرنٹ ہو رہے ہیں`,
  bad: 'بارکوڈ صاف نظر نہیں آیا، قریب سے دوبارہ تصویر بھیجیں', no: 'یہ بارکوڈ دکان کے سسٹم میں نہیں ملا', prn: 'لیبل پرنٹر رکا ہوا ہے، کاغذ دیکھیں',
  off: 'لیبل پرنٹر نہیں چل رہا، مالک کو بتائیں', big: 'ایک وقت میں 200 تک۔ گنتی دوبارہ لکھیں', many: r => `${r} چیزیں باقی ہیں۔ گنتی دوبارہ لکھیں`, hint: 'صرف گنتی لکھیں، جیسے 12',
  late: 'وقت ختم ہو گیا۔ باقی لیبل کے لیے تصویر دوبارہ بھیجیں', none: 'ٹھیک ہے، کوئی لیبل پرنٹ نہیں ہوا', max: 'ایک وقت میں 20 تصویریں تک', again: 'یہ تصویر دوبارہ بھیجیں', fail: 'نہیں ہو سکا، گنتی دوبارہ لکھیں', did: k => `اس کے ${k} لیبل پہلے ہی پرنٹ ہو رہے ہیں`
};
const LIVE = 10 * 60000, MAXP = 20, MAXN = 200, AI_DAY = 300, AI_ONE = 40;
const cln = (x, n = 80) => String(x == null ? '' : x).replace(/[\u0000-\u001f]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n);
const digits = t => String(t || '').replace(/[۰-۹]/g, c => String(c.charCodeAt(0) - 0x06F0)).replace(/[٠-٩]/g, c => String(c.charCodeAt(0) - 0x0660)).replace(/[\u200e\u200f\u202a-\u202e\u2066-\u2069]/g, '');
const eanOk = c => { if (!/^(\d{8}|\d{12}|\d{13})$/.test(c)) return true; const d = c.split('').map(Number), k = d.pop(); let s = 0; d.reverse().forEach((x, i) => { s += x * (i % 2 ? 1 : 3); }); return (10 - s % 10) % 10 === k; };
// larke ki likhai -> {n:[…]} | {code} | {stop} | null (hamari baat nahi)
function parse(tx, words = true) {
  const t = digits(tx).toLowerCase().trim(); if (!t || t.length > 120) return null;
  if (/^\d{5,14}$/.test(t)) return { code: t };
  const m = /^(\d{1,4})\s*(?:labels?|lable|lebal|barcodes?|pcs?|pieces?|adad|add?ad|print|لیبل|عدد|پیس)?\s*[.!۔]?$/i.exec(t); if (m) return { n: [Number(m[1])] };
  if (/^\d{1,4}(?:[\s,،+&]+\d{1,4}){1,29}$/.test(t)) return { n: t.split(/[\s,،+&]+/).map(Number) };
  if (words && /^(?:na(?:hi|h|i)|nhi|no|skip|chhoro|choro|chor\s*do|نہیں|نہی|چھوڑو|چھوڑ دو)$/.test(t)) return { n: [0] };
  if (words && /^(?:cancel|stop|bas|bs|khatam|khtm|rehne\s*do|rehny\s*do|بس|ختم|کینسل|رہنے دو)$/.test(t)) return { stop: 1 };
  return null;
}
const qUr = (q, u) => { q = Number(q) || 1; if (q === 1) return ''; if (/^\s*(?:kg|kilo|kgs)/i.test(String(u || ''))) { const W = { 0.125: 'آدھا پاؤ', 0.25: 'ایک پاؤ', 0.5: 'آدھا کلو', 0.75: 'تین پاؤ' }; return W[q] || (q < 1 ? Math.round(q * 1000) + ' گرام' : q + ' کلو'); } return q + ' پیس'; };

module.exports = function makeLW({ biz, log, dir, UR, B, logger, staff, mk, sock, sent, within, busyKh, num: numOf, fetchFn = globalThis.fetch, reader = null, now = () => Date.now(), tick = true }) {
  const BA = biz.collection('blueAccess'), JOBS = biz.collection('labelJobs'), FILE = path.join(dir, 'label-wa.json'), MODS = path.join(dir, 'bc-mods');
  // ---------- setting ----------
  let cfg = { on: true, off: new Set() }, cfgStop = null;
  const cfgSub = () => { try { cfgStop && cfgStop(); } catch {} cfgStop = BA.doc('lblWa').onSnapshot(sn => { const d = sn.exists ? sn.data() || {} : {}; cfg = { on: d.on !== false && d.on !== 0, off: new Set((Array.isArray(d.off) ? d.off : []).map(String)) }; }, e => { log('⚠️ lblWa: ' + e.message); setTimeout(cfgSub, 60000); }); };
  cfgSub();
  // kaun: {n naam, c code, boss} | null
  const who = ph => { const p = String(ph || ''); if (!p || !cfg.on || cfg.off.has(p)) return null; const w = mk(); if (p === w.mk) return { n: 'Malik', c: 'malik', boss: 1 }; if (p === w.mb) return { n: 'Mubeen', c: 'mubeen', boss: 1 }; const s = staff(p); return s ? { n: s.n || 'Larka', c: String(s.c) } : null; };
  // ---------- parhne wala (apna thread) ----------
  let W = null, wId = 0, wSeen = 0, npmAt = 0, npmBusy = false, rd = 'ok', rdErr = '';
  const wait = new Map();
  const haveMods = () => { try { require.resolve('@undecaf/zbar-wasm', { paths: [MODS] }); require.resolve('jpeg-js', { paths: [MODS] }); return true; } catch { return false; } };
  function install() {
    if (npmBusy || now() - npmAt < 30 * 60000) return; npmBusy = true; npmAt = now(); rd = 'install';
    try { fs.mkdirSync(MODS, { recursive: true }); const pj = path.join(MODS, 'package.json'); if (!fs.existsSync(pj)) fs.writeFileSync(pj, JSON.stringify({ name: 'bc-mods', private: true, description: 'label-wa.js ka barcode parhne wala — alag folder' }, null, 1)); } catch {}
    log('📦 barcode parhne wala install ho raha hai (pehli dafa)…'); push();
    require('child_process').exec(`npm install ${PKG} --no-audit --no-fund --loglevel=error`, { cwd: MODS, windowsHide: true, timeout: 10 * 60000, maxBuffer: 8 << 20 }, er => {
      npmBusy = false; rd = er ? 'err' : 'ok'; rdErr = er ? 'install nahi hua — 30 min baad dobara (tab tak AI parhta hai)' : ''; log(er ? '✕ npm barcode: ' + String(er.message).split(/\r?\n/)[0].slice(0, 160) : '📦 barcode parhne wala aa gaya'); push();
    });
  }
  function worker() {
    if (W) return W; const { Worker } = require('worker_threads');
    W = new Worker(path.join(__dirname, 'bc-read.js'), { workerData: { bcRead: 1, mods: MODS }, resourceLimits: { maxOldGenerationSizeMb: 512 } }); wSeen = 0; W.unref && W.unref(); const me = W;
    const dead = e => { if (W !== me && W) return; W = null; for (const [, w] of wait) w.no(Error(String((e && e.message) || e || 'band').slice(0, 120))); wait.clear(); };
    W.on('message', r => { const w = wait.get(r.id); if (!w) return; wait.delete(r.id); r.err ? w.no(Error(r.err)) : w.ok(r.r); }); W.on('error', dead); W.on('exit', c => dead('exit ' + c));
    return W;
  }
  async function scan(buf, deep) {   // -> {codes:[{c,t,ok}]}; thread / library na ho = khali
    const X = await stock();
    if (reader) return reader(buf, { deep, isKnown: c => forms(c).some(f => X.by.has(f)) });
    if (!haveMods()) { install(); return { codes: [], none: 1 }; }
    const w = worker(), id = ++wId; if (wSeen !== X.at) { w.postMessage({ known: [...X.by.keys()] }); wSeen = X.at; }
    return new Promise((ok, no) => { const tm = setTimeout(() => { wait.delete(id); no(Error('30 s')); try { const o = W; W = null; o && o.terminate(); } catch {} }, 30000); wait.set(id, { ok: v => { clearTimeout(tm); ok(v); }, no: e => { clearTimeout(tm); no(e); } }); w.postMessage({ id, buf, deep }); });
  }
  let idle = 0; const idleKick = () => { idle = now(); };
  // ---------- POS ke barcode (posStock) ----------
  let STK = null, stkP = null;
  async function stock(fresh) {
    if (STK && now() - STK.at < (fresh ? 20000 : 3 * 60000)) return STK; if (stkP) return stkP;
    stkP = (async () => {
      const sn = await biz.collection('posStock').get(), it = new Map();
      for (const d of sn.docs) { const x = d.data() || {}; if (x.meta || !Array.isArray(x.items)) continue; const nm = String(x.name || ''), shop = nm ? /noor/i.test(nm) && !/godam/i.test(nm) : Number(x.branch) === 1; for (const r of x.items) { if (!r || !r.id) continue; const k = String(r.id); if (!it.has(k) || shop) it.set(k, r); } }
      const by = new Map(), put = (c, o) => { c = String(c || '').trim(); if (c.length >= 3 && (!by.has(c) || (o.main && !by.get(c).main))) by.set(c, o); };
      for (const r of it.values()) {   // = app ka labelRows (asal code · sub-barcode, un ka rate)
        const pr = Number(r.rate2) || Number(r.rate) || 0, base = { id: String(r.id), name: cln(r.name), u: String(r.uName || '') }, main = String(r.code || '').trim(), q = new Map((Array.isArray(r.bq) ? r.bq : []).map(x => [String(x.b || '').trim(), Number(x.q) || 1]));
        const add = (c, qty, rate, m) => { c = String(c || '').trim(); if (!c) return; put(c, { ...base, code: c, qty, main: m, rate: rate > 0 ? rate : Math.round(qty * pr * 100) / 100 }); };
        add(main, 1, 0, true);
        for (const x of Array.isArray(r.sb) ? r.sb : []) if (String(x.b || '').trim() !== main) add(x.b, Number(x.q) || 1, Number(x.r) || 0, false);
        for (const c of [...(Array.isArray(r.bs) ? r.bs : []), ...(Array.isArray(r.bc) ? r.bc : []), ...q.keys()]) { const s = String(c || '').trim(); if (s && s !== main && !by.has(s)) add(s, q.get(s) || 1, 0, false); }
      }
      if (by.size) STK = { by, at: now() }; return STK || { by, at: 0 };
    })().finally(() => { stkP = null; });
    return stkP;
  }
  const find = (X, c) => { for (const f of forms(c)) { const o = X.by.get(f); if (o) return o; } return null; };
  // ---------- 🤖 AI — sirf jab PC na parh sake ----------
  let AI = null, aiAt = 0, good = '', aiDay = '', aiN = 0; const aiBy = new Map();
  const dayOf = () => new Date(now() + 5 * 3600000).toISOString().slice(0, 10);
  async function ask1(mdl, buf, mt) {
    const ac = new AbortController(), tm = setTimeout(() => ac.abort(), 25000);
    try {
      const r = await fetchFn('https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(mdl) + ':generateContent', { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': AI.key }, signal: ac.signal,
        body: JSON.stringify({ contents: [{ role: 'user', parts: [{ inline_data: { mime_type: mt, data: buf.toString('base64') } }, { text: 'The photo shows one or more product barcodes (a sticker or a packet). For EVERY barcode, read the digits printed next to its bars, exactly as printed, digit by digit. If a digit is not clearly readable, leave that barcode out. Never guess and never invent. Return ONLY JSON {"codes":["<digits>"]} — an empty list if none is readable.' }] }], generationConfig: { temperature: 0, responseMimeType: 'application/json' } }) });
      const txt = await r.text(); if (!r.ok) { const e = Error('AI ' + r.status); e.code = r.status; throw e; }
      const j = JSON.parse(txt), raw = ((((j.candidates || [])[0] || {}).content || {}).parts || []).filter(p => !p.thought).map(p => p.text || '').join('').replace(/^```json|```$/g, '').trim(), o = JSON.parse(raw || '{}');
      return (Array.isArray(o.codes) ? o.codes : []).map(c => String(c || '').replace(/[^0-9A-Za-z-]/g, '')).filter(c => c.length >= 4 && c.length <= 20 && eanOk(c)).slice(0, 10);
    } finally { clearTimeout(tm); }
  }
  async function aiRead(buf, mt, ph) {
    if (aiDay !== dayOf()) { aiDay = dayOf(); aiN = 0; aiBy.clear(); } if (aiN >= AI_DAY || (aiBy.get(ph) || 0) >= AI_ONE || buf.length > 6 * 1048576) return [];
    if (!AI || now() - aiAt > 5 * 60000) { try { const sn = await BA.doc('aiConfig').get(), d = sn.exists ? sn.data() || {} : {}; AI = { key: String(d.key || ''), model: String(d.model || '').replace(/^models\//, '').trim() }; aiAt = now(); } catch { AI = AI || { key: '', model: '' }; } }
    if (!AI.key) return [];
    aiN++; aiBy.set(ph, (aiBy.get(ph) || 0) + 1); let last = null;
    for (const mdl of [...new Set([good, AI.model, 'gemini-flash-latest', 'gemini-flash-lite-latest'].filter(Boolean))].slice(0, 3)) { try { const c = await ask1(mdl, buf, mt); good = mdl; return c; } catch (e) { last = e; if (good === mdl) good = ''; if ([400, 401, 402, 403].includes(Number(e.code))) break; } }
    log('🤖 barcode AI: ' + ((last && last.message) || last)); return [];
  }
  // ---------- larke ka silsila ----------
  const S = new Map(), Q = new Map(), WATCH = new Map(), doneMsg = new Set(), ALB = new Map(), LB = new Map(), FIN = new Map(), hist = []; let saveT = null;
  const lite = i => ({ key: i.key, id: i.id, code: i.code, name: i.name, ur: i.ur, qty: i.qty, rate: i.rate, u: i.u || '', ord: i.ord, pid: i.pid, st: i.st === 'busy' ? 'ask' : i.st, n: i.n, qid: i.qid || '', by: i.by });
  function save() { if (saveT) return; saveT = setTimeout(() => { saveT = null; try {
    fs.writeFileSync(FILE, JSON.stringify({ at: now(), S: [...S.values()].map(o => ({ ph: o.ph, jid: o.jid, at: o.at, askAt: o.askAt, I: o.I.map(lite), lost: o.P.filter(p => p.st === 'wait').length + (o.lost || 0) })), W: [...WATCH.values()], h: hist.slice(-40) })); } catch (e) { log('⚠️ label-wa yaad: ' + e.message); } }, 300); }
  (function load() { try { const d = JSON.parse(fs.readFileSync(FILE, 'utf8')); for (const x of d.h || []) hist.push(x);
    for (const w of d.W || []) if (now() - w.at < 15 * 60000) WATCH.set(w.id, w);
    for (const o of d.S || []) { if (now() - Number(o.askAt || o.at) > LIVE) continue; const s = { ph: o.ph, jid: o.jid, at: o.at, askAt: o.askAt, P: [], I: (o.I || []).map(i => ({ ...i })), alb: new Set(), lost: Number(o.lost) || 0 }; S.set(o.ph, s); for (const i of s.I) if (i.qid) Q.set(i.qid, { ph: o.ph, i }); } } catch {} })();
  async function say(jid, text, q) { const s = sock(); if (!s) return ''; try { const r = await within(s.sendMessage(jid, { text: String(text) }, q ? { quoted: q } : undefined), 30000, 'label jawab'); const id = String((r && r.key && r.key.id) || ''); if (id) sent(id); return id; } catch (e) { log('⚠️ label jawab: ' + ((e && e.message) || e)); return ''; } }
  const nmUr = i => cln(i.ur + (i.qty !== 1 ? ' · ' + qUr(i.qty, i.u) : ''), 110);
  const open = o => o.I.filter(i => i.st === 'new' || i.st === 'ask').sort((a, b) => a.ord - b.ord);
  const missing = o => { let n = 0; for (const a of o.alb) { const x = ALB.get(a); if (x && x.n > x.got && now() - x.at < 8000) n += x.n - x.got; } return n; };
  // 📚 album ki ginti (parent paigham) — "1 / 3" sahi aaye
  function album(m, c) { const id = String((m.key && m.key.id) || ''), n = Number((c.albumMessage || {}).expectedImageCount) || 0; if (!id || !n) return; const a = ALB.get(id) || { got: 0 }; a.n = n; a.at = now(); ALB.set(id, a); if (ALB.size > 100) ALB.delete(ALB.keys().next().value); }
  const parentOf = m => { const mc = (m.message && m.message.messageContextInfo) || {}, as = mc.messageAssociation; return as && as.parentMessageKey ? { id: String(as.parentMessageKey.id || ''), i: Number(as.messageIndex) || 0 } : null; };
  const tsOf = m => { const t = m.messageTimestamp, n = Number(t && typeof t === 'object' ? (t.toNumber ? t.toNumber() : t.low) : t); return n > 0 ? n * 1000 : now(); };
  function sess(ph, jid) { let o = S.get(ph); if (!o) { o = { ph, jid, at: now(), askAt: 0, P: [], I: [], alb: new Set(), lost: 0 }; S.set(ph, o); } o.jid = jid || o.jid; return o; }
  // ek code ki list -> silsile mein items (dohra nahi)
  function addItems(o, L, ord, pid, by, album0) {
    let n = 0; L.forEach((x, k) => { const key = x.id + '|' + x.code; if (o.I.some(i => i.key === key && (i.st === 'new' || i.st === 'ask' || (album0 && i.alb === album0) || i.pid === pid))) return;
      o.I.push({ key, id: x.id, code: x.code, name: x.name, u: x.u, ur: cln((UR && UR.item && UR.item(x.id, x.name)) || x.name, 80), qty: x.qty, rate: x.rate, ord: ord + k / 10000, pid, st: 'new', n: 0, by, alb: album0 || '' }); n++; });
    return n;
  }
  async function resolve(buf, mt, ph, { deep = true, ai = true } = {}) {
    let r = { codes: [] }, X = await stock();
    try { r = await scan(buf, deep); } catch (e) { log('⚠️ barcode parhna: ' + e.message); }
    const got = (codes, by) => { const L = [], no = []; for (const c of codes) { const f = find(X, c); if (f) { if (!L.some(y => y.id === f.id && y.code === f.code)) L.push(f); } else no.push(c); } return { L, no, by }; };
    let g = got(r.codes.map(x => x.c), 'pc'); if (!g.L.length && g.no.length) { X = await stock(true); g = got(r.codes.map(x => x.c), 'pc'); }
    if (g.L.length || !ai) return g;
    const strong = r.codes.filter(x => /EAN13|EAN8|UPCA|ISBN13|CODE128/.test(x.t)).map(x => x.c);
    const a = await aiRead(buf, mt, ph); if (a.length) { const h = got(a, 'ai'); if (h.L.length) return h; if (!strong.length) return h; }
    return { L: [], no: strong, by: 'pc' };
  }
  const dl = (m, s) => within(B.downloadMediaMessage(m, 'buffer', {}, { logger, reuploadRequest: s && s.updateMediaMessage }), 60000, 'tasveer download');
  // 📷 tasveer (larka: hamesha · malik / Mubeen: caption 'barcode' / 'label')
  async function take(m, c, img, ph, s, pre) {
    const id = String((m.key && m.key.id) || ''), jid = String((m.key && m.key.remoteJid) || ''); if (!id || !jid || doneMsg.has(id)) return; doneMsg.add(id); if (doneMsg.size > 600) doneMsg.delete(doneMsg.values().next().value);
    if (now() - tsOf(m) > LIVE) return; idleKick();
    const o = sess(ph, jid), al = parentOf(m); if (al && al.id) { o.alb.add(al.id); const a = ALB.get(al.id) || { n: 0, got: 0 }; a.got++; a.at = now(); ALB.set(al.id, a); }
    if (o.P.filter(p => p.st === 'wait').length + open(o).length >= MAXP) { if (!o.full) { o.full = 1; await say(jid, T.max, m); } return; }
    const p = { id, m, st: 'wait', at: now(), ord: al ? (o.alb0 = o.alb0 || {}, o.alb0[al.id] = o.alb0[al.id] || (o.seq = (o.seq || 0) + 1000)) + al.i * 10 + (o.P.length % 100) / 100 : (o.seq = (o.seq || 0) + 1000) };
    o.P.push(p); o.last = now(); save();
    const cap = parse(String((img && img.caption) || ''), false); if (cap && cap.n && cap.n.length === 1 && !al) p.pre = { n: cap.n[0], mid: id };
    try {
      if (Number(img.fileLength) > 12 * 1048576) throw Error('12 MB se bari');
      const buf = pre || await dl(m, s), g = await resolve(buf, String(img.mimetype || 'image/jpeg').split(';')[0], ph);
      if (p.st === 'chhora') return; p.st = g.L.length ? 'ok' : 'bad';
      if (g.L.length) { const n = addItems(o, g.L, p.ord, id, g.by, al && al.id); if (!n) p.st = 'dup'; if (p.pre && n === 1 && g.by === 'pc') { const i = o.I.find(x => x.pid === id && x.st === 'new'); if (i) i.pre = p.pre; } }
      else { log(`🏷 ${who(ph) ? who(ph).c : ''}: barcode ${g.no.length ? 'POS mein nahi (' + g.no.join(', ').slice(0, 60) + ')' : 'saaf nahi'}`); o.pre = null; LB.set(ph, now()); await say(jid, g.no.length ? T.no + '\n' + g.no.slice(0, 5).join('\n') : T.bad, m); }
    } catch (e) { if (p.st !== 'chhora') p.st = 'bad'; log('⚠️ barcode tasveer: ' + ((e && e.message) || e)); await say(jid, T.again, m); }
    save(); await pump(o);
  }
  // malik / Mubeen / jure number: bina caption tasveer — PC ko barcode mile aur POS mein ho tabhi yahan (true), warna parchi / bill ka purana raasta
  async function peek(m, c, img, ph, s) {
    try {
      if (!who(ph) || Number(img.fileLength) > 12 * 1048576 || now() - tsOf(m) > LIVE) return null;
      const buf = await dl(m, s); let g = { L: [] }; try { g = await within(resolve(buf, '', ph, { deep: false, ai: false }), 6000, 'barcode'); } catch {}
      if (g.L.length) { take(m, c, img, ph, s, buf).catch(e => log('⚠️ barcode: ' + e.message)); return { ours: true, buf }; }
      return { ours: false, buf, later: () => resolve(buf, '', ph, { deep: true, ai: false }).then(h => h.L.length ? take(m, c, img, ph, s, buf) : null).catch(() => {}) };
    } catch { return null; }
  }
  async function pump(o) { if (o.busy) { o.again = 1; return; } o.busy = 1; try { do { o.again = 0; await step(o); } while (o.again); } catch (e) { log('⚠️ label silsila: ' + ((e && e.message) || e)); } finally { o.busy = 0; } }
  const later = (o, ms) => { if (o.t) return; o.t = setTimeout(() => { o.t = null; pump(o); }, ms); };
  async function step(o) {
    if (S.get(o.ph) !== o || o.I.some(i => i.st === 'ask' || i.st === 'busy')) return;
    const L = open(o), Wt = o.P.filter(p => p.st === 'wait'), mis = missing(o);
    if (!L.length) { if (Wt.length || mis) return later(o, 500); return finish(o); }
    const f = L[0]; if ((mis || Wt.some(p => p.ord < f.ord)) && now() - (o.last || 0) < 8000) return later(o, 400);
    const tot = o.I.length + Wt.length + mis, no = o.I.filter(i => i.st === 'done' || i.st === 'skip').length + 1;
    if (f.pre) { const p = f.pre; f.pre = null; if (p.n <= MAXN) { await apply(o, f, p.n, p.mid, 0); o.again = 1; return; } }
    if (o.pre) { const p = o.pre; if (p.n.length > 1 && (Wt.length || mis)) return later(o, 500); o.pre = null; if (p.n.length === tot && L.length === tot && L.every(i => i.by === 'pc') && p.n.every(n => n <= MAXN)) { for (let k = 0; k < L.length; k++) await apply(o, L[k], p.n[k], p.mid, k); o.again = 1; return; } }
    f.st = 'ask'; o.askAt = now(); save();
    const pic = o.P.find(p => p.id === f.pid), qid = await say(o.jid, (tot > 1 ? `*${no} / ${tot}*\n` : '') + `*${nmUr(f)}*\n${f.name}${f.qty !== 1 ? ' · ' + f.qty : ''}\n${tot > 1 ? T.ask : T.ask1}`, pic && pic.m);
    if (!qid) { f.st = 'new'; o.tries = (o.tries || 0) + 1; if (o.tries < 8) later(o, 6000); return; } o.tries = 0;   // WhatsApp ruka hua tha — dobara
    if (qid) { f.qid = qid; Q.set(qid, { ph: o.ph, i: f }); if (Q.size > 500) Q.delete(Q.keys().next().value); } save();
  }
  async function apply(o, i, n, mid, k) {
    n = Math.max(0, Math.floor(Number(n) || 0)); if (i.st === 'done' || i.st === 'busy') return; const w = who(o.ph) || { c: '?', n: 'Larka' };
    if (!n) { i.st = 'skip'; i.n = 0; return; }
    i.st = 'busy'; const id = 'wa' + (String(mid || '').replace(/[^A-Za-z0-9]/g, '').slice(-24) || now().toString(36)) + '-' + k + '-' + i.id.replace(/[^A-Za-z0-9]/g, '').slice(0, 12);
    try { await JOBS.doc(id).create({ itemId: i.id, code: i.code, name: i.name, qty: i.qty, rate: i.rate, copies: n, status: 'new', by: 'wa-' + w.c, bn: cln(w.n, 40), via: 'wa', at: now() }); }
    catch (e) { if (!/already exists/i.test(String(e && e.message))) { i.st = i.qid ? 'ask' : 'new'; await say(o.jid, T.fail); log('⚠️ label hukum: ' + ((e && e.message) || e)); return; } }
    i.st = 'done'; i.n = n; WATCH.set(id, { id, jid: o.jid, nm: nmUr(i), n, at: now() }); hist.push([now(), w.n, i.name + (i.qty !== 1 ? ' - ' + i.qty : ''), n, i.by]); if (hist.length > 60) hist.splice(0, hist.length - 60);
    log(`🏷 ${w.c}: ${i.name} ${i.code} x ${n} label (${i.by === 'ai' ? 'AI ne parha' : 'PC ne parha'})`); push();
  }
  async function finish(o) {
    const D = o.I.filter(i => i.st === 'done').sort((a, b) => a.ord - b.ord), all = o.I.length; S.delete(o.ph); FIN.set(o.ph, now()); save(); clearTimeout(o.t);
    if (D.length === 1) await say(o.jid, T.one(nmUr(D[0]), D[0].n)); else if (D.length) await say(o.jid, `*${T.ho}*\n` + D.map(i => `${nmUr(i)}: ${i.n}`).join('\n')); else if (all) await say(o.jid, T.none);
  }
  // ✍️ jawab — true = hamara tha
  async function answer(m, c, tx, s) {
    if (!S.size && !Q.size && !LB.size && !FIN.size) return false; const P = parse(tx, true), k = c.extendedTextMessage && c.extendedTextMessage.contextInfo, qd = String((k && k.stanzaId) || ''), mid = String((m.key && m.key.id) || '');
    let qh = null; if (qd) { qh = Q.get(qd) || null; if (!qh) for (const o of S.values()) { const i = open(o).find(x => x.pid === qd) || o.I.find(x => x.pid === qd); if (i) { qh = { ph: o.ph, i }; break; } } if (!qh) return false; }
    const ph = await numOf(m, s), w = who(ph); if (!w || (qh && qh.ph !== ph)) return false; if (doneMsg.has(mid)) return true;
    const jid = String((m.key && m.key.remoteJid) || ''); let o = S.get(ph);
    if (!qh && !o) {
      if (P && P.code && now() - (LB.get(ph) || 0) < LIVE) o = sess(ph, jid);   // tasveer saaf nahi thi — barcode ke hindse likh diye
      else return !!(P && P.n && !w.boss && now() - (FIN.get(ph) || 0) < 8000);   // abhi abhi khatam hua — do dafa likha number hazri ka code na bane
    }
    if (w.boss && !qh && (!P || P.stop || (P.n && !/\d/.test(digits(tx))))) return false;   // malik / Mubeen ka 'cancel' / 'nahi' kisi aur kaam ka hai
    if (!qh && await busyKh(ph, o.askAt || o.at)) return false;   // un se kharcha / payment ka sawal is ke BAAD poocha gaya
    if (!P) { if (w.boss || !o || o.hint || /\d\s*[-–_./]\s*\d/.test(digits(tx)) || String(tx).length > 40 || !o.I.some(i => i.st === 'ask')) return false; o.hint = 1; await say(jid, T.hint); return true; }
    if (!qh && P.n && P.n.length === 2 && P.n[1] >= 100 && P.n[1] <= 105 && open(o).length < 2) return false;   // "23 100" = bahar jane ka code
    doneMsg.add(mid); idleKick(); const run = async () => qh && !P.stop ? one(qh.i, P, mid, jid, ph) : many(o || S.get(ph), P, mid, jid);
    if (!o) return run(); const r = (o.ch || Promise.resolve()).then(run); o.ch = r.catch(() => {}); return r;   // ek ke baad ek — "12" phir foran "5"
  }
  async function one(i, P, mid, jid, ph) {   // kisi khaas tasveer / sawal par reply = sirf wahi item
    if (!P.n || P.n.length !== 1) return false; const n = P.n[0], o = S.get(ph);
    if (i.st === 'done') { await say(jid, T.did(i.n)); return true; } if (n > MAXN) { await say(jid, T.big); return true; }
    if (o && o.I.includes(i)) { await apply(o, i, n, mid, 0); save(); await pump(o); return true; }
    i.st = 'new'; await apply({ ph, jid }, i, n, mid, 0); if (i.st === 'done') await say(jid, T.one(nmUr(i), n)); save(); return true;   // waqt guzra hua sawal, reply se pakka
  }
  async function many(o, P, mid, jid) {
    if (!o || S.get(o.ph) !== o) return true; const L = open(o), Wt = o.P.filter(p => p.st === 'wait').length + missing(o);
    if (P.stop) { for (const i of L) i.st = 'skip'; for (const p of o.P) if (p.st === 'wait') p.st = 'chhora'; o.alb.clear(); await finish(o); return true; }
    if (P.code) { const f = find(await stock(), P.code) || find(await stock(true), P.code); if (!f) { await say(jid, T.no + '\n' + P.code); return true; } LB.delete(o.ph); addItems(o, [f], (o.seq = (o.seq || 0) + 1000), mid, 'pc'); save(); await pump(o); return true; }
    const N = P.n; if (N.some(n => n > MAXN)) { await say(jid, T.big); return true; }
    if (!L.some(i => i.st === 'ask')) { if (L.length || Wt || o.busy) { o.pre = { n: N, mid }; later(o, 300); } return true; }   // sawal se pehle hi number likh diya
    if (N.length === 1) { await apply(o, L.find(x => x.st === 'ask'), N[0], mid, 0); save(); await pump(o); return true; }
    for (let t = 0; t < 20 && (o.P.some(p => p.st === 'wait') || missing(o)); t++) await new Promise(r => setTimeout(r, 500));
    const L2 = open(o), slot = [...L2, ...o.P.filter(p => p.st === 'bad').map(p => ({ ord: p.ord, bad: 1 }))].sort((a, b) => a.ord - b.ord);
    const use = N.length <= L2.length ? L2.slice(0, N.length) : N.length === slot.length ? slot : null; if (!use) { await say(jid, T.many(L2.length)); return true; }
    for (let q = 0; q < use.length; q++) if (!use[q].bad) await apply(o, use[q], N[q], mid, q); save(); await pump(o); return true;
  }
  // ---------- 🖨 printer ka haal + waqt khatam ----------
  let tBusy = false; const warned = new Map();
  async function warn(w, t) { const k = w.jid; if (now() - (warned.get(k) || 0) < 5 * 60000) return; warned.set(k, now()); await say(w.jid, t); }
  async function watchTick() {
    const A = [...WATCH.values()]; if (!A.length) return; const sn = await biz.firestore.getAll(...A.map(w => JOBS.doc(w.id))); let ch = 0, run = null;
    for (let i = 0; i < A.length; i++) { const w = A[i], d = sn[i].exists ? sn[i].data() || {} : null, st = d && d.status, drop = () => { WATCH.delete(w.id); ch = 1; };
      if (!d || st === 'done' || st === 'cancelled') { drop(); continue; }
      if (st === 'failed' || st === 'skipped') { drop(); log(`🏷 label nahi nikla: ${String(d.error || '').slice(0, 90)}`); warned.delete(w.jid); await warn(w, `${T.prn}\n${w.nm}: ${Number(d.sent) || 0} / ${w.n}`); continue; }
      if (d.stuck) { await warn(w, T.prn); if (now() - w.at > 20 * 60000) drop(); continue; }
      if (st === 'new' && now() - w.at > 90000) { if (run === null) { const q = await JOBS.where('status', '==', 'printing').limit(1).get().catch(() => null); run = !!(q && !q.empty); } if (!run) { await warn(w, T.off); drop(); } }
      if (now() - w.at > 30 * 60000) drop(); }
    if (ch) save();
  }
  async function tickAll() {
    if (tBusy) return; tBusy = true; try {
      if (W && !wait.size && now() - idle > 10 * 60000) { const x = W; W = null; try { await x.terminate(); } catch {} }
      for (const o of [...S.values()]) {
        if (o.lost && sock()) { o.lost = 0; await say(o.jid, T.again); if (!open(o).length) { S.delete(o.ph); save(); continue; } }
        if (!o.busy && !o.t && sock() && open(o).length && !o.I.some(i => i.st === 'ask' || i.st === 'busy')) pump(o);
        if (!o.busy && !o.P.some(p => p.st === 'wait' && now() - p.at < 3 * 60000) && now() - (o.askAt || o.last || o.at) > LIVE) { const D = o.I.filter(i => i.st === 'done'); S.delete(o.ph); save(); await say(o.jid, (D.length ? `*${T.ho}*\n` + D.map(i => `${nmUr(i)}: ${i.n}`).join('\n') + '\n\n' : '') + T.late); }
      }
      for (const M of [LB, FIN]) for (const [k, t] of M) if (now() - t > LIVE) M.delete(k);
      await watchTick();
    } catch (e) { log('⚠️ label tick: ' + ((e && e.message) || e)); } finally { tBusy = false; } }
  let stAt = 0, stT = null; function push(f) { const go = () => { stT = null; stAt = now(); BA.doc('lblWaSt').set({ at: now(), v: VERS, rd: npmBusy ? 'install' : haveMods() || reader ? 'ok' : rd, err: rdErr, ai: aiDay === dayOf() ? aiN : 0, j: JSON.stringify(hist.slice(-40)) }).catch(() => {}); }; if (f || now() - stAt > 15000) return go(); if (!stT) stT = setTimeout(go, 15000); }
  if (tick) { setInterval(tickAll, 10000); setInterval(() => push(true), 10 * 60000); setTimeout(() => { if (!reader && !haveMods()) install(); push(true); }, 20000); }
  return { ver: VERS, who, take, peek, album, answer, tick: tickAll, isCap: t => /\b(?:bar\s*-?\s*codes?|labels?|lables?)\b|بارکوڈ|لیبل/i.test(String(t || '')), _: { S, Q, WATCH, stock, parse, resolve, push, cfg: () => cfg } };
};
module.exports.parse = parse; module.exports.eanOk = eanOk; module.exports.T = T; module.exports.qUr = qUr; module.exports.digits = digits;
