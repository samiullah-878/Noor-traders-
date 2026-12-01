// =========================================================
//  ginti-wa.js  v1.2 (2026-12-02, malik: "pdf bi lines ma banana — oper wali item se neechay wali item na parh lein"): shaam / 'reports' 9 ki PDF ab pdf-lines.js ki TABLE (har qatar ke neeche lakeer, khanon ki khari lakeerein, kaali sar-khi) · v1.1 (2026-12-01) — 📋 STOCK GINTI KI REPORT WHATSAPP PAR (auto-backup.js ke andar chalta hai)
//  Malik (1 Dec 2026): "Zeeshan roz godam mein counting karta hai — jaise jaise tick kare, us item ki report mere number par WhatsApp ·
//    shaam ko ek PDF — konsa stock check hua, konsa nahi · yeh report kisi aur number par bhi chahiye to mil jaye" (+ plan par OK: sab larke).
//  Kaam:
//    1) ⚡ har nayi ginti (stockCount/c-<branch>-<item> ki history ki nayi line — Save / ✓ Tick / ⏳ Baqi) -> malik + chune number ko WhatsApp
//       (dukan ka Business number, waOut 'rp-gl-…' — reply 'print' = thermal). Jaldi jaldi ginti = 40 s ke andar wali EK paigham mein (zyada se zyada ~2.5 min).
//    2) 📄 shaam (blueAccess/rozWa.t, default 20:00) EK PDF: har jagah ✅ jo gine (ginti · system · farq · kis ne · kab) + ❌ aaj ki roz list ke jo nahi gine.
//       waOut 'rp-gp-…' {doc, pt} — pt = poori list thermal ke liye (wa-out repPrint pt pehle leta hai).
//  Setting: blueAccess/rozWa {on, live, t, to:[{n, p}], now} — SIRF malik (app: Stock → 📋 Roz ki ginti → ⋮ 📲 WhatsApp report).
//  Haal: blueAccess/rozWaSt {at, day, n, last, pdf, err, ver} -> app usi khirki mein.
//  Hifazat: POS / SQL mein kuch nahi · system stock / farq sirf malik + malik ke chune number ko (larke ki andhi ginti wahi) · khareed rate / Rs farq KABHI nahi ·
//    PC dobara shuru = ginti-wa.json se wahin se (dohra paigham nahi, beech ki ginti phir bhi jati) · pehli dafa = purani ginti ka sailaab nahi. AI NAHI.
//  v1.1 (1 Dec raat, malik ne PDF dekh kar: 'is report ko WhatsApp ke reports mein add karo — Stock report · farq wali cheez ka dukan ka stock bhi (number)'):
//    WhatsApp 'reports' -> 9 (kh-wa v1.18) = blueAccess/rozWa.wr {at, p} -> SIRF maangne wale ko aaj ki PDF (rozWa ON na ho tab bhi; sirf malik + rozWa.to wale).
//    Farq wali item par 🏪 Dukan (NOOR TRADERS — NAAM se, warna branch 1) ka posStock stock: har ginti paigham + PDF khana 'Dukan' + thermal. Dukan list mein na ho = 0.
//    Jo ginti khud dukan ki ho us par Dukan khana khali. AI NAHI.
// =========================================================
const fs = require('fs');
const path = require('path');
const VER = '1.2';
const KW = (() => { try { return require('./kh-wa.js'); } catch { return null; } })();
const pad2 = n => String(n).padStart(2, '0');
const normPh = x => { if (KW && KW.normPh) return KW.normPh(x); let d = String(x || '').replace(/\D/g, ''); if (/^92\d{10}$/.test(d)) d = '0' + d.slice(2); return /^03\d{9}$/.test(d) ? d : ''; };
const num = n => { const r = Math.round((Number(n) || 0) * 1000) / 1000; return r.toLocaleString('en-US', { maximumFractionDigits: 3 }); };
const t12 = at => { const d = new Date(Number(at) || 0), h = d.getHours(); return `${h % 12 || 12}:${pad2(d.getMinutes())} ${h < 12 ? 'am' : 'pm'}`; };
const dayStart = t => { const d = new Date(t); d.setHours(0, 0, 0, 0); return d.getTime(); };
const asc = s => String(s == null ? '' : s).replace(/[^\x20-\x7e]/g, ' ').replace(/\s+/g, ' ').trim();
const cut = (s, n) => { s = String(s || ''); return s.length > n ? s.slice(0, n - 1) + '…' : s; };
const farqOf = h => { const s = Number(h && h.sys); if (h == null || h.sys == null || !Number.isFinite(s)) return null; return Math.round(((Number(h.total) || 0) - s) * 1000) / 1000; };
const isF = f => f != null && f !== 0;
const dkT = dk => dk == null ? '' : ` · 🏪 Dukan ${num(dk)}`;
const farqTxt = f => f == null ? '' : f === 0 ? '✅ barabar' : f < 0 ? `🔴 −${num(-f)}` : `🟢 +${num(f)}`;

// ⚡ ek ginti ki line (WhatsApp)
function lineTxt(h, name, dk) {
  const t = Number(h.total) || 0, f = farqOf(h), ctn = Number(h.ctn) || 0;
  const q = h.tick ? `✓ tick ${num(t)}` : h.add && h.add.total != null ? `+${num(h.add.total)} jama → ${num(t)}` : num(t);
  const cp = !h.tick && ctn > 0 ? ` (${num(ctn)} ctn${Number(h.pcs) ? ' + ' + num(h.pcs) : ''})` : '';
  const sy = f == null ? '' : f === 0 ? ` · ${farqTxt(f)}` : ` · sys ${num(h.sys)} · ${farqTxt(f)}`;
  return `${t12(h.at)} *${cut(name, 40)}* — ${q}${cp}${sy}${isF(f) ? dkT(dk) : ''}${h.note ? ' · ' + cut(h.note, 40) : ''}${h.pk ? ' · 📦' : ''}`;
}
// ⚡ kai lines = ek paigham (jagah + larka ke hisaab se)
function flushText(L, brName, dkOf = () => null) {
  const g = new Map();
  for (const x of [...L].sort((a, b) => a.h.at - b.h.at)) { const k = x.b + '|' + (x.n || ''); if (!g.has(k)) g.set(k, { b: x.b, n: x.n, L: [] }); g.get(k).L.push(x); }
  const out = []; let shown = 0; const MAX = 30;
  for (const v of g.values()) {
    if (shown >= MAX) break;
    out.push(`📋 *Ginti* · ${brName(v.b)} · 👤 ${v.n || '—'}`);
    for (const x of v.L) { if (shown >= MAX) break; out.push(lineTxt(x.h, x.nm, dkOf(x))); shown++; }
    out.push('');
  }
  const rest = L.length - shown; if (rest > 0) out.push(`… aur ${rest} (shaam ki PDF mein)`);
  return out.join('\n').trim();
}

// 📄 shaam ki report — sections: [{b, name, done:[{nm, at, t, sys, f, tick, n, k}], miss:[{nm, sys, n}], list: (aaj ki roz list ki ginti ya null)}]
function capTxt(S, day) {
  const d = new Date(day + 'T12:00:00'), mon = d.toLocaleString('en-US', { month: 'short' });
  const out = [`📋 *Aaj ki ginti* · ${d.getDate()} ${mon}`];
  for (const s of S) { const fq = s.done.filter(x => x.f != null && x.f !== 0).length; out.push(`🏬 ${s.name}: ✅ ${s.done.length} gine${s.miss.length ? ` · ❌ ${s.miss.length} nahi` : ''}${fq ? ` · ⚖️ ${fq} farq` : ''}`); }
  out.push('📄 Poori list PDF mein · is par reply mein *print* = thermal');
  return out.join('\n');
}
function thermTxt(S, day) {
  const out = [`Aaj ki ginti ${day.split('-').reverse().join('-')}`];
  for (const s of S) {
    out.push('', `*${asc(s.name).toUpperCase()}* gine ${s.done.length}${s.miss.length ? ' / nahi ' + s.miss.length : ''}`);
    for (const x of s.done) out.push(`+ ${asc(x.nm)}: ${num(x.t)}${x.tick ? ' tick' : ''}${x.f == null ? '' : ` / sys ${num(x.sys)} / ${x.f === 0 ? 'ok' : (x.f > 0 ? '+' : '') + num(x.f)}`}${isF(x.f) && x.dk != null ? ' / dukan ' + num(x.dk) : ''}${x.n ? ` (${asc(x.n)})` : ''}`);
    for (const x of s.miss) out.push(`- NAHI: ${asc(x.nm)}${x.sys != null ? ' (sys ' + num(x.sys) + ')' : ''}${x.n ? ` ${asc(x.n)}` : ''}`);
  }
  return out.join('\n').slice(0, 5900);
}
function pdfLines(S, day, at) {
  const P = (s, n) => asc(s).slice(0, n).padEnd(n), R = (s, n) => asc(s).slice(0, n).padStart(n), L = [];
  const d = new Date(day + 'T12:00:00');
  L.push({ t: 'NOOR TRADERS - AAJ KI GINTI', b: 1, z: 15 }, { t: `Tareekh: ${day.split('-').reverse().join('-')} (${d.toLocaleString('en-US', { weekday: 'short' })})   -   bani: ${t12(at)}`, z: 10 }, { t: '' });
  let tD = 0, tM = 0, tF = 0;
  for (const s of S) {
    const fq = s.done.filter(x => x.f != null && x.f !== 0).length; tD += s.done.length; tM += s.miss.length; tF += fq;
    L.push({ t: `${asc(s.name).toUpperCase()}   Gine: ${s.done.length}   Nahi gine: ${s.miss.length}   Farq wale: ${fq}${s.list != null ? `   (list: ${s.list})` : ''}`, b: 1, z: 12 });
    if (s.done.length) {
      L.push({ t: 'GINE HUE', b: 1, z: 11 }, { t: `${P('Waqt', 9)}${P('Item', 28)}${R('Gina', 9)}${R('System', 9)}${R('Farq', 8)}${R('Dukan', 9)}  ${P('Kis ne', 12)}`, b: 1, z: 10 }, { t: '-'.repeat(86), z: 10 });
      for (const x of s.done) L.push({ t: `${P(t12(x.at), 9)}${P(x.nm, 28)}${R(num(x.t) + (x.tick ? ' tk' : ''), 9)}${R(x.sys == null ? '' : num(x.sys), 9)}${R(x.f == null ? '' : x.f === 0 ? 'ok' : (x.f > 0 ? '+' : '') + num(x.f), 8)}${R(isF(x.f) && x.dk != null ? num(x.dk) : '', 9)}  ${P(x.n || '', 12)}`, z: 10, b: x.f != null && x.f !== 0 ? 1 : 0 });
    }
    if (s.miss.length) {
      L.push({ t: '' }, { t: 'NAHI GINE (aaj ki list mein the)', b: 1, z: 11 }, { t: `${P('Item', 50)}${R('System', 10)}  ${P('Kis ko mila tha', 20)}`, b: 1, z: 10 }, { t: '-'.repeat(86), z: 10 });
      for (const x of s.miss) L.push({ t: `${P(x.nm, 50)}${R(x.sys == null ? '' : num(x.sys), 10)}  ${P(x.n || '', 20)}`, z: 10 });
    }
    if (!s.done.length && !s.miss.length) L.push({ t: 'Aaj kuch nahi.', z: 10 });
    L.push({ t: '' });
  }
  L.push({ t: `KUL: gine ${tD}   -   nahi gine ${tM}   -   farq wale ${tF}`, b: 1, z: 12 }, { t: 'tk = tick (system jitna)  -  Farq = gina - system  -  farq wali line moti', z: 9 }, { t: 'Dukan = Noor Traders (dukan) ka system stock, sirf farq wali item par', z: 9 });
  return L;
}

// v1.2: 📄 lines wali table (pdf-lines.js) — wohi khane, har qatar alag dabbe mein
function pdfDoc(S, day, at) {
  const PL = require('./pdf-lines.js'), d = new Date(day + 'T12:00:00'), blocks = [];
  let tD = 0, tM = 0, tF = 0;
  for (const s of S) {
    const fq = s.done.filter(x => x.f != null && x.f !== 0).length; tD += s.done.length; tM += s.miss.length; tF += fq;
    blocks.push({ h: `${asc(s.name).toUpperCase()}   Gine: ${s.done.length}   Nahi gine: ${s.miss.length}   Farq wale: ${fq}${s.list != null ? `   (list: ${s.list})` : ''}` });
    if (s.done.length) {
      blocks.push({ t: 'GINE HUE', b: 1 });
      blocks.push({ cols: [{ h: 'Waqt', w: 8 }, { h: 'Item', w: 26 }, { h: 'Gina', w: 9, r: 1 }, { h: 'System', w: 9, r: 1 }, { h: 'Farq', w: 7, r: 1 }, { h: 'Dukan', w: 7, r: 1 }, { h: 'Kis ne', w: 10 }],
        rows: s.done.map(x => [t12(x.at), x.nm, num(x.t) + (x.tick ? ' tk' : ''), x.sys == null ? '' : num(x.sys), x.f == null ? '' : x.f === 0 ? 'ok' : (x.f > 0 ? '+' : '') + num(x.f), isF(x.f) && x.dk != null ? num(x.dk) : '', x.n || '']),
        bold: i => { const x = s.done[i]; return !!x && x.f != null && x.f !== 0; } });
    }
    if (s.miss.length) {
      blocks.push({ t: 'NAHI GINE (aaj ki list mein the)', b: 1 });
      blocks.push({ cols: [{ h: '#', w: 3, r: 1 }, { h: 'Item', w: 40 }, { h: 'System', w: 10, r: 1 }, { h: 'Kis ko mila tha', w: 16 }], rows: s.miss.map((x, i) => [String(i + 1), x.nm, x.sys == null ? '' : num(x.sys), x.n || '']) });
    }
    if (!s.done.length && !s.miss.length) blocks.push({ t: 'Aaj kuch nahi.' });
  }
  return PL.make({ title: 'NOOR TRADERS - AAJ KI GINTI', sub: [`Tareekh: ${day.split('-').reverse().join('-')} (${d.toLocaleString('en-US', { weekday: 'short' })})   -   bani: ${t12(at)}`], blocks,
    foot: [`KUL: gine ${tD}   -   nahi gine ${tM}   -   farq wale ${tF}`, 'tk = tick (system jitna)  -  Farq = gina - system  -  farq wali line moti', 'Dukan = Noor Traders (dukan) ka system stock, sirf farq wali item par'] });
}
function make({ base, log = () => {}, DIR = __dirname, rozState = async () => null, dayOf }) {
  const BA = base.collection('blueAccess'), CC = base.collection('stockCount'), Q = base.collection('waOut');
  const FILE = path.join(DIR, 'ginti-wa.json');
  const today = () => (dayOf ? dayOf(new Date()) : new Date().toISOString().slice(0, 10));
  let S = (() => { try { const j = JSON.parse(fs.readFileSync(FILE, 'utf8')); return j && typeof j === 'object' ? j : {}; } catch { return {}; } })();
  S.seen = S.seen || {}; S.pdf = S.pdf || {};
  const save = () => { try { fs.writeFileSync(FILE, JSON.stringify({ day: S.day, seen: S.seen, pdf: Object.fromEntries(Object.entries(S.pdf).sort(([a], [b]) => a < b ? -1 : 1).slice(-10)), nowDone: S.nowDone || 0, wrDone: S.wrDone || 0 })); } catch {} };
  let cfg = { on: false, live: true, t: '20:00', to: [], now: 0 }, mk = '03450412515', unsub = null, lday = '', first = true, pend = [], tmr = null, t0 = 0;
  const st = { day: today(), n: 0, last: 0, pdf: 0, err: '' };
  let brN = {}, brAt = 0;
  const brName = b => brN[b] || ('Branch ' + b);
  async function loadBr() { if (Date.now() - brAt < 3600e3 && Object.keys(brN).length) return; try { const s = await base.collection('posStock').where('meta', '==', true).get(); const m = {}; for (const d of s.docs) { const x = d.data() || {}; const b = Number(x.branch ?? String(d.id).match(/^b(\d+)-/)?.[1]); if (Number.isFinite(b)) m[b] = String(x.name || '').trim() || ('Branch ' + b); } brN = m; brAt = Date.now(); } catch (e) { log('📋📲 jagah ke naam: ' + e.message); } }
  // 🏪 v1.1: dukan (NOOR TRADERS — NAAM se, warna branch 1) ka posStock stock, 3 min yaad
  let dk = { b: null, m: null, at: 0 };
  async function dkLoad() {
    if (dk.m && Date.now() - dk.at < 180e3) return dk;
    await loadBr();
    let b = null; for (const [k, v] of Object.entries(brN)) if (/noor/i.test(v) && !/godam/i.test(v)) { b = Number(k); break; }
    if (b == null) b = 1;
    try { const m = new Map(), ss = await base.collection('posStock').where('branch', '==', b).get(); for (const d of ss.docs) for (const r of (d.data() || {}).items || []) if (r && r.id != null) m.set(String(r.id), Number(r.stock) || 0); dk = { b, m, at: Date.now() }; }
    catch (e) { log('📋📲 dukan stock: ' + e.message); dk = { b, m: null, at: 0 }; }
    return dk;
  }
  const dkOf = (D, b, id) => (!D || !D.m || Number(b) === D.b || id == null || id === '') ? null : (D.m.has(String(id)) ? D.m.get(String(id)) : 0);
  const watch = (id, fn) => { try { BA.doc(id).onSnapshot(s => { try { fn(s.exists ? s.data() || {} : {}); } catch {} }, e => log('📋📲 ' + id + ': ' + e.message)); } catch (e) { log('📋📲 ' + id + ': ' + e.message); } };
  watch('rozWa', d => { cfg = { on: d.on === true, live: d.live !== false, t: /^\d{2}:\d{2}$/.test(String(d.t || '')) ? String(d.t) : '20:00', to: (Array.isArray(d.to) ? d.to : []).map(x => ({ n: String((x && x.n) || '').slice(0, 30), p: normPh(x && x.p) })).filter(x => x.p).slice(0, 5), now: Number(d.now) || 0, wr: d.wr && Number(d.wr.at) ? { at: Number(d.wr.at), p: normPh(d.wr.p) } : null }; });
  watch('waParchi', d => { const p = Array.isArray(d.prFrom) && d.prFrom.length ? normPh(d.prFrom[0]) : ''; if (p) mk = p; });
  const recips = () => { const out = [{ p: mk, n: 'Malik' }]; for (const x of cfg.to) if (!out.some(y => y.p === x.p)) out.push(x); return out; };
  async function put(id0, d, only) {
    let n = 0;
    for (const [i, r] of (only && only.length ? only : recips()).entries()) {
      const id = i ? `${id0}-x${i}` : id0;
      try { await Q.doc(id).create({ st: 'new', at: Date.now(), to: r.p, nm: r.n || 'Ginti', kind: 'rem', eid: id, ...d }); n++; }
      catch (e) { if (!/already exists|ALREADY_EXISTS/i.test(String(e.message || e))) { st.err = 'waOut: ' + e.message; log('📋📲 waOut: ' + e.message); } }
    }
    return n;
  }
  async function stPut() { try { await BA.doc('rozWaSt').set({ at: Date.now(), day: st.day, n: st.n, last: st.last, pdf: st.pdf, err: st.err || '', ver: VER }); } catch (e) { log('📋📲 rozWaSt: ' + e.message); } }
  async function flush() {
    clearTimeout(tmr); tmr = null; const L = pend; pend = []; t0 = 0; if (!L.length || !cfg.on || !cfg.live) return;
    await loadBr();
    const D = L.some(x => isF(farqOf(x.h))) ? await dkLoad() : null;
    const txt = flushText(L, brName, x => dkOf(D, x.b, x.id)), id = `rp-gl-${today()}-${Date.now().toString(36)}`;
    const n = await put(id, { txt });
    if (n) { if (st.day !== today()) { st.day = today(); st.n = 0; } st.n += L.length; st.last = Date.now(); st.err = ''; }
    log(`📋📲 ${L.length} ginti WhatsApp par (${n} number)`); await stPut();
  }
  function queue(x) {
    if (!cfg.on || !cfg.live) return;
    pend.push(x); const now = Date.now();
    if (!t0) t0 = now;
    if (pend.length >= 40) { flush().catch(e => log('📋📲 bhejna: ' + e.message)); return; }
    if (tmr && now - t0 > 110e3) return;   // 2.5 min se zyada intezar nahi
    clearTimeout(tmr); tmr = setTimeout(() => flush().catch(e => log('📋📲 bhejna: ' + e.message)), 40e3);
  }
  function onSnap(sn) {
    const day = today(), ds = dayStart(Date.now()), seed = first && S.day !== day; first = false;
    if (S.day !== day) { S.day = day; S.seen = {}; }
    let ch = false;
    for (const c of sn.docChanges()) {
      if (c.type === 'removed') continue;
      const id = c.doc.id; if (!/^c-\d+-/.test(id)) continue;
      const d = c.doc.data() || {}; if (d.del) continue;
      const H = (Array.isArray(d.history) ? d.history : []).filter(h => h && Number(h.at) >= ds), seen = Number(S.seen[id]) || 0;
      const nw = H.filter(h => Number(h.at) > seen); if (!nw.length) continue;
      S.seen[id] = Math.max(seen, ...nw.map(h => Number(h.at))); ch = true;
      if (seed) continue;   // pehli dafa: purani ginti ka sailaab nahi
      const b = Number(d.branch ?? id.split('-')[1]);
      const iid = String(d.itemId ?? id.split('-').slice(2).join('-'));
      for (const h of nw) queue({ b, id: iid, nm: String(d.name || 'Item'), n: String(h.n || d.byName || '').slice(0, 30), h });
    }
    if (ch) save();
  }
  function listen() {
    const day = today(); if (unsub && lday === day) return;
    try { unsub && unsub(); } catch {} unsub = null; lday = day; first = true;
    try { unsub = CC.where('at', '>=', dayStart(Date.now())).onSnapshot(onSnap, e => { log('📋📲 ginti sun masla: ' + e.message); st.err = 'sun: ' + e.message; unsub = null; lday = ''; }); log('📋📲 ginti ki report sun rahi (' + day + ')'); }
    catch (e) { log('📋📲 ginti sun: ' + e.message); unsub = null; lday = ''; }
  }
  // 📄 shaam ki report
  async function sections(day) {
    const ds = dayStart(new Date(day + 'T12:00:00').getTime()), de = ds + 864e5;
    await loadBr();
    const snap = await CC.where('at', '>=', ds).get(), done = new Map(), got = new Set();
    for (const doc of snap.docs) {
      const id = doc.id; if (!/^c-\d+-/.test(id)) continue; const d = doc.data() || {}; if (d.del) continue;
      const H = (Array.isArray(d.history) ? d.history : []).filter(h => h && Number(h.at) >= ds && Number(h.at) < de); if (!H.length) continue;
      const h = H[H.length - 1], b = Number(d.branch ?? id.split('-')[1]); got.add(id);
      if (!done.has(b)) done.set(b, []);
      done.get(b).push({ id: String(d.itemId ?? id.split('-').slice(2).join('-')), nm: String(d.name || 'Item'), at: Number(h.at), t: Number(h.total) || 0, sys: h.sys == null ? null : Number(h.sys), f: farqOf(h), tick: !!h.tick, n: String(h.n || d.byName || '') });
    }
    const out = new Map(), mk2 = b => { if (!out.has(b)) out.set(b, { b, name: brName(b), done: [], miss: [], list: null }); return out.get(b); };
    for (const [b, L] of done) mk2(b).done = L.sort((x, y) => x.at - y.at);
    if ([...done.values()].some(L => L.some(x => isF(x.f)))) { const D = await dkLoad(); for (const [b, L] of done) for (const x of L) if (isF(x.f)) x.dk = dkOf(D, b, x.id); }
    let R = null; try { R = await rozState(day); } catch (e) { log('📋📲 roz list: ' + e.message); }
    for (const x of R || []) {
      const taken = (x.d && x.d.taken) || {}, by = (x.d && x.d.by) || {}, ids = Object.keys(taken); if (!ids.length) continue;
      const s = mk2(x.b); if (x.t) s.name = x.t; s.list = ids.length;
      const miss = ids.filter(id => !got.has(`c-${x.b}-${id}`)); if (!miss.length) continue;
      let IT = new Map(); try { const ss = await base.collection('posStock').where('branch', '==', x.b).get(); for (const dd of ss.docs) for (const r of (dd.data() || {}).items || []) IT.set(String(r.id), r); } catch (e) { log('📋📲 items: ' + e.message); }
      s.miss = miss.map(id => { const r = IT.get(String(id)); return { nm: r ? String(r.name || 'Item ' + id) : 'Item ' + id, sys: r && r.stock != null ? Number(r.stock) : null, n: String((by[taken[id]] && by[taken[id]].n) || '') }; }).sort((a, b) => a.nm.localeCompare(b.nm));
    }
    return [...out.values()].sort((a, b) => a.b - b.b);
  }
  async function sendPdf(day, why, only) {
    const S2 = await sections(day), stamp = Date.now().toString(36), at = Date.now();
    if (!S2.length) { await put(`rp-gp-${day}-${stamp}`, { txt: `📋 *Aaj ki ginti* · ${day.split('-').reverse().join('-')}\nAaj koi item nahi gina gaya (aur roz ki list bhi nahi bani).` }, only); log('📋📲 shaam: aaj koi ginti nahi'); }
    else {
      let pdf = null; try { pdf = pdfDoc(S2, day, at); } catch (e) { log('📋📲 lines PDF nahi bani (' + e.message + ') — purani'); pdf = KW && KW.pdfMake ? KW.pdfMake(pdfLines(S2, day, at)) : null; }   // v1.2
      const n = await put(`rp-gp-${day}-${stamp}`, { txt: capTxt(S2, day), pt: thermTxt(S2, day), ...(pdf ? { doc: pdf, fn: `Ginti-${day}.pdf` } : {}) }, only);
      log(`📋📲 shaam ki ginti PDF (${why}): ${S2.map(s => s.name + ' ' + s.done.length + '/' + s.miss.length).join(' · ')} → ${n} number`);
    }
    st.pdf = Date.now(); st.err = ''; await stPut();
  }
  async function tick(now = new Date()) {
    listen();
    const day = today();
    if (st.day !== day) { st.day = day; st.n = 0; st.last = 0; }
    // 📲 v1.1: WhatsApp 'reports' -> 9 = sirf maangne wale ko (ON na ho tab bhi)
    if (cfg.wr && cfg.wr.at > (Number(S.wrDone) || 0) && Date.now() - cfg.wr.at < 15 * 60000) {
      S.wrDone = cfg.wr.at; save();
      const p = cfg.wr.p, who = !p || p === mk ? { p: mk, n: 'Malik' } : (cfg.to.find(x => x.p === p) || null);
      if (who) { try { await flush(); } catch {} await sendPdf(day, 'WhatsApp se', [who]); } else log('📋📲 WhatsApp report: ' + p + ' ki ijazat nahi');
      return;
    }
    if (!cfg.on) return;
    if (cfg.now && cfg.now > (Number(S.nowDone) || 0) && Date.now() - cfg.now < 15 * 60000) { S.nowDone = cfg.now; save(); await flush(); await sendPdf(day, 'abhi'); return; }
    const [hh, mm] = cfg.t.split(':').map(Number), due = new Date(now); due.setHours(hh, mm, 0, 0);
    if (now >= due && !S.pdf[day]) {
      S.pdf[day] = Date.now(); save();
      if (now.getTime() - due.getTime() > 3 * 3600e3) return;   // PC der se khula — purani shaam ki PDF nahi
      await flush(); await sendPdf(day, cfg.t);
    }
  }
  return { tick, flush, _s: () => ({ S, cfg, pend, st }) };
}

module.exports = make;
module.exports._t = { lineTxt, flushText, capTxt, thermTxt, pdfLines, pdfDoc, farqOf, num, t12, isF };
