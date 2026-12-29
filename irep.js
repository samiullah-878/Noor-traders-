// irep.js — v2.609.0: 📊 ITEM SALE NAYI SCREEN (malik ka namoona) — upar EK patti (tareekh + kul raqam), neeche har item 2 patli line: naam … bika / stock … Rs.
//   Dabao = wahin khule (nafa, rate, packet, "Kis bill mein bika"). Baqi reports (nafa · bills ka nafa · commission · kab kitni · pattern · phansa stock ·
//   godam-wise · sab suppliers), tarteeb, wholesale, PDF ⋮ mein. Tareekh ka chip sanjha: rp-nx.js ("Apni tareekh" sirf usi din tak yaad).
// 🔒 ADHOORI RAQAM KABHI NAHI: chune hue dino mein se koi din abhi na aaya ho (net dheema / purani copy) to raqam ki jagah "report aa rahi hai" + Dobara
//   (pehle sirf aaj ka hissa aata tha to poore mahine par Rs 0 / aadhi raqam likhi aati thi aur likhta tha "PC ka script ruka").
// 🛒 SUPPLIER KA ORDER hamesha pichhle 30 din ki bikri (wholesale samet) − abhi ka stock, chahe upar koi bhi tareekh ho (malik ka OK 29 Dec 2026).
// Data: PC item-report.js -> posStats/irep-meta + irep-<k> (har ghante, 3 mahine, har item har din) · irep-today (aaj, har 10 min) · irep-kal · irep-sup (suppliers) ·
//   nafa-<mahina>-<k> (har bill ka asal nafa) · pkReport (packet / godam-war tadad). item: { i, n, c (fi piece khareed, ABHI ka), pk, d: [[dayIdx, q, rs, wq, wrs]] }.
// Setup aur commission ke ilawa app kuch LIKHTI nahi. Nafa / khareed sirf NF() (malik, ya CAP ir.nafa). AI NAHI.
import { nxIc, nxSearch, nxNm } from './nx-ic.js?v=2.609.0';
import { makePeriod, haal, win, rowToggle, rowShut, onBack, dayOf, toDate, addDays, isDay, lastOf, short, span, weekStart, daysIn, today, MON, DIN, clk } from './rp-nx.js?v=2.609.0';
import { smartFind } from './dukan/dhoond.js?v=2.609.0';
const $ = id => document.getElementById(id);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const num = n => new Intl.NumberFormat('en-PK').format(Math.round(Number(n) || 0));
const r3 = n => Math.round((Number(n) || 0) * 1000) / 1000;
const numQ = n => new Intl.NumberFormat('en-PK', { maximumFractionDigits: 3 }).format(r3(n));   // 0.25 kg = 0 na dikhe
const rp = n => { const v = Math.round((Number(n) || 0) * 100) / 100; return 'Rs ' + (Number.isInteger(v) ? num(v) : new Intl.NumberFormat('en-PK', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(v)); };   // fi pc rate: paise samet (8.75 = Rs 9 nahi)
const rs = n => (Number(n) < 0 ? '−Rs ' : 'Rs ') + num(Math.abs(Number(n) || 0));
const pct = (a, b) => b ? Math.round(a / b * 1000) / 10 : 0;
const p2 = n => String(n).padStart(2, '0');
const WD_ORDER = [1, 2, 3, 4, 5, 6, 0];   // Peer se Itwar
const dayList = (a, b) => { const o = []; for (let d = a, g = 0; d <= b && g < 400; d = addDays(d, 1), g++) o.push(d); return o; };
const dinNm = d => DIN[toDate(d).getDay()];

let cloud = null, notice = () => {}, pdfOf = null, stockOf = () => null, canK = () => true, isOwner = () => true;
let full = null, kdoc = null, tdoc = null, data = null, err = '', metaI = null, todI = null, commCfg = {};
let stops = [], cStop = null, tick = null, t0 = 0, late = false, tries = 0;
const LS = 'sam-irep';
const st = (() => { let v = {}; try { v = JSON.parse(localStorage.getItem(LS) || '{}') || {}; } catch {}
  return { ws: v.ws !== false, sort: v.sort || 'rs', rep: 'items', open: '', q: '', lim: 60, force: '', trd: '', pk: '', nf: 'top', bp: false, ph: 'dead', gd: v.gd || '', gsort: v.gsort || 'q', sasort: v.sasort || 'rs', sadm: false }; })();
const keep = () => { try { localStorage.setItem(LS, JSON.stringify({ ws: st.ws, sort: st.sort, gd: st.gd, gsort: st.gsort, sasort: st.sasort })); } catch {} };
const NF = () => canK('ir.nafa');   // v2.142.0: 💰 mulazim ko nafa — EK on/off; band = kahin nafa / khareed rate nahi (phansa stock ka paisa bhi)
const skOn = () => canK('stock.see');   // jis mulazim ko stock nazar nahi, us ko yahan bhi nahi
const gdOn = () => canK('ir.godam') && skOn(), saOn = () => canK('ir.supall'), ordOk = () => canK('ir.order'), pkOn = () => canK('ir.pk');

export function irepSetup(o) { cloud = o.cloud || cloud; notice = o.notice || notice; pdfOf = o.pdf || pdfOf; stockOf = o.stock || stockOf; canK = o.can || canK; isOwner = o.owner || isOwner; }
const unlisten = () => { for (const f of stops) { try { f && f(); } catch {} } stops = []; };
export function irepStop() { unlisten(); if (cStop) { try { cStop(); } catch {} cStop = null; } clearInterval(tick); tick = null; }
const P = makePeriod({ ls: 'sam-rp-item', root: 'irRoot', parts: true, onShut: () => { if (dirty) paint(); }, onChange: () => { st.pk = ''; st.open = ''; st.lim = 60; st.force = ''; paint(); },
  first: () => full?.meta?.days?.[0] || '', months: () => { const t = today().slice(0, 7), pm = addDays(t + '-01', -1).slice(0, 7); return index().mons.filter(m => m < pm).reverse(); } });
onBack(() => { if (!$('irRoot')) return false; if (st.open) { st.open = ''; return rowShut('irRoot'); } if (st.pk) { const k = st.pk; P.set(k); return true; }   // hafta dabaya tha: back = pehle wali tareekh
  if (st.rep !== 'items') { goRep('items'); return true; } return false; });

// ---------- data ka aana ----------
function watch() {
  if (!cStop && cloud?.listenCommission) cStop = cloud.listenCommission(m => { commCfg = m || {}; if (st.rep === 'comm') paint(); if ($('irComm')) commSetPaint(); });
  if (!stops.length && cloud?.listenItemReport) {
    t0 = Date.now(); late = false; err = '';
    stops = [cloud.listenItemReport((d, e) => { if (d) { full = d.meta ? d : null; err = ''; tries = 0; remerge(); } else { err = e?.code || e?.message || 'net'; paint(); } }),
      cloud.listenItemToday?.(t => { tdoc = t; remerge(); }), cloud.listenItemKal?.(t => { kdoc = t; remerge(); }),
      cloud.listenRepAt?.('irep-meta', x => { metaI = x; soon(); }), cloud.listenRepAt?.('irep-today', x => { todI = x; soon(); })];
  }
  if (!tick) tick = setInterval(() => {
    if (!$('irRoot')) { irepStop(); return; }
    if (!late && Date.now() - t0 > 9000) { late = true; if (waiting) paint(); }
    if (waiting && Date.now() - t0 > 25000 && tries < 8) { tries++; again(); }   // net dheema: khud dobara maango, malik ko dabana na pare
    stkTick(); paintHaal();
  }, 700);
}
function again() { unlisten(); watch(); paint(); }
let soonT = 0; const soon = () => { clearTimeout(soonT); soonT = setTimeout(paint, 60); };
function remerge() { data = mergeToday(mergeToday(full, kdoc), tdoc); ix = null; soon(); }
// v2.103.6: ⚡ poori report (har ghante) + aaj / kal ka hissa. Woh doc naya ho to us din ki lines us se badal do.
function mergeToday(F, T) {
  if (!T?.day || !Array.isArray(T.items) || !isDay(T.day)) return F;
  if (F?.meta && Number(F.meta.at) >= Number(T.at) && (F.meta.days || []).includes(T.day)) return F;   // poori report hi nayi hai
  const days = (F?.meta?.days || []).slice();
  if (days.length && T.day < days[0]) return F;
  let k = days.indexOf(T.day);
  if (k < 0) { const last = days[days.length - 1]; if (last) for (let d = addDays(last, 1), n = 0; d < T.day && n < 60; d = addDays(d, 1), n++) days.push(d); days.push(T.day); k = days.length - 1; }
  const M = new Map();
  for (const it of F?.items || []) M.set(String(it.i), { ...it, d: (it.d || []).filter(x => x[0] !== k) });
  for (const t of T.items) { if (!t || t.i == null) continue; const e = M.get(String(t.i)) || { i: t.i, n: t.n, c: t.c, pk: t.pk, d: [] }; if (!M.has(String(t.i))) M.set(String(t.i), e);
    e.d.push(t.wq || t.wrs ? [k, Number(t.q) || 0, Number(t.rs) || 0, Number(t.wq) || 0, Number(t.wrs) || 0] : [k, Number(t.q) || 0, Number(t.rs) || 0]); e.d.sort((a, b) => a[0] - b[0]); }
  const items = [...M.values()].filter(e => e.d.length);
  let comm = F?.comm || null;
  if (T.comm) { const men = new Map((comm?.men || []).map(x => [Number(x[0]), x])); for (const x of T.comm.men || []) if (!men.has(Number(x[0]))) men.set(Number(x[0]), x);
    comm = { ...(comm || {}), ids: comm?.ids || [], men: [...men.values()], rows: [...(comm?.rows || []).filter(r => r[0] !== k), ...(T.comm.rows || []).map(r => [k, r[0], r[1], r[2]])] }; }
  return { ...(F || {}), meta: { ...(F?.meta || { from: T.day, n: items.length }), days, to: days[days.length - 1], at: Number(F?.meta?.at) || 0, tAt: Number(T.at) || 0, tDay: T.day }, items, comm };
}

// ---------- kaun se din ke hindse aa chuke (adhoori raqam na dikhe) ----------
//   Poori report jis din bani us se PEHLE ke din pakke. Us din ka aur baad ka hissa sirf kal / aaj wale doc se, ya jab server khud kahe ke is se naya nahi.
const srvM = () => !!full && !!metaI && !metaI.c && Number(metaI.at) === Number(full.meta.at0 || full.meta.at) && !full.meta.old;
function cover(a, b) {
  const F = full?.meta?.days || [], fd = Number(full?.meta?.at) ? dayOf(new Date(Number(full.meta.at))) : '', t = today(), o = { miss: [], noAaj: false, got: 0, part: '', before: false };
  for (const d of dayList(a, b)) {
    if (F.length && d < F[0]) { o.before = true; continue; }
    if ((F.length && d < fd) || kdoc?.day === d || (tdoc?.day === d && (d === t || (todI && !todI.c)))) { o.got++; continue; }
    if (F.length && d === fd && (d === t || srvM())) { o.got++; if (d < t) o.part = d; continue; }
    if (d === t) o.noAaj = true; else o.miss.push(d);
  }
  return o;
}
const missTxt = L => L.length > 1 ? span(L[0], L[L.length - 1]) : L.length ? short(L[0]) : '';

// ---------- hisaab ----------
let ix = null;   // data se bana index (har data par naya)
function index() {
  if (ix && ix.src === data) return ix;
  const days = data?.meta?.days || [], items = data?.items || [];
  ix = { src: data, days, mons: [...new Set(days.map(d => d.slice(0, 7)))], items, by: new Map(items.map(it => [String(it.i), it])) };
  return ix;
}
const range = () => P.range();
const idx = (a, b) => { const D = index().days; let i = 0, j = D.length - 1; while (i < D.length && D[i] < a) i++; while (j >= 0 && D[j] > b) j--; return [i, j]; };
function sumItem(it, a, b, ws = st.ws) {
  const [i, j] = idx(a, b); let q = 0, s = 0;
  for (const x of it.d) { if (x[0] < i || x[0] > j) continue; q += ws ? x[1] : x[1] - (x[3] || 0); s += ws ? x[2] : x[2] - (x[4] || 0); }
  const cost = (Number(it.c) || 0) * q; return { q, rs: s, cost, pf: s - cost, noCost: !(Number(it.c) > 0) };
}
function agg(a, b) {
  const rows = [], T = { q: 0, rs: 0, pf: 0, n: 0, noCost: 0, rc: 0 };
  for (const it of index().items) { const s = sumItem(it, a, b); if (!s.q && !s.rs) continue; rows.push({ it, ...s }); T.q += s.q; T.rs += s.rs; if (!s.noCost) { T.pf += s.pf; T.rc += s.rs; } else T.noCost++; T.n++; }
  return { rows, T };
}
function perDay(a, b, only) {
  const D = index().days, out = dayList(a, b).map(day => ({ day, rs: 0, pf: 0, q: 0 })), at = new Map(out.map((o, i) => [o.day, i]));
  for (const it of only ? [only] : index().items) for (const x of it.d) { const i = at.get(D[x[0]]); if (i == null) continue; const q = st.ws ? x[1] : x[1] - (x[3] || 0), s = st.ws ? x[2] : x[2] - (x[4] || 0); out[i].rs += s; out[i].q += q; out[i].pf += Number(it.c) > 0 ? s - it.c * q : 0; }
  return out;
}
const perPc = r => !r.noCost && r.q > 0 ? r.rs / r.q - (Number(r.it.c) || 0) : null;
const nf1 = (f, bad) => (x, y) => (y.noCost ? bad : f(y)) - (x.noCost ? bad : f(x));
const SORT = { rs: (x, y) => y.rs - x.rs, low: (x, y) => x.rs - y.rs, q: (x, y) => y.q - x.q, n: (x, y) => String(x.it.n).localeCompare(String(y.it.n)), pf: nf1(r => r.pf, -1e15), pm: nf1(r => pct(r.pf, r.rs), -1e9), pp: nf1(r => perPc(r) ?? -1e14, -1e15), loss: (x, y) => (x.noCost ? 1e15 : x.pf) - (y.noCost ? 1e15 : y.pf) };
const SORTS = [['rs', 'Zyada sale'], ['low', 'Kam sale'], ['q', 'Zyada ginti'], ['n', 'Naam A–Z'], ['pf', 'Zyada nafa'], ['pm', 'Nafa %'], ['pp', 'Fi pc nafa'], ['loss', 'Ghaata pehle']], NFK = ['pf', 'pm', 'pp', 'loss'];
const sortK = () => SORT[st.sort] && (NF() || !NFK.includes(st.sort)) ? st.sort : 'rs';

// ---------- tadad + stock ----------
const uOf = id => pkUnit(stkMap().get(String(id))?.u).toLowerCase();
const fmtQty = (q, pk, u = 'pcs') => { q = r3(q); if (pk > 1 && Math.abs(q) >= pk) { const c = Math.trunc(q / pk), p = r3(q - c * pk); return `${num(c)} ctn${p ? ' + ' + numQ(p) : ''}`; } return numQ(q) + ' ' + u; };
const qs = (q, pk, id) => fmtQty(q, pk, uOf(id)).replace(' + ', '+');   // screen par tang: "2 ctn+3"
// v2.320.0 (malik: 'carton ke ilawa pieces mein bhi order banta hai to likha aaye'): asal zaroorat jab poore carton se alag ho
const exTxt = r => r.ex > 1e-6 && Math.abs(r.ex - r.od) > 1e-6 ? qs(r.ex, r.pk, r.id) : '';
let stkC = new Map(), stkAt = 0, stkOk = false;
function stkMap() { if (Date.now() - stkAt > 5000) { stkAt = Date.now(); try { const m = skOn() ? stockOf() : null; if (m && m.size) { stkC = m; stkOk = true; } } catch {} } return stkC; }
//   stock der se aata hai: aate hi list khud bhar jaye (pehle dobara dabana parta tha), phir har 15 s sirf badla hua ghera
let stkN = 0;
function stkTick() {
  const was = stkOk; if (!stkOk) stkAt = 0; stkMap(); if (stkOk && !was) { saMemo = null; paint(); return; }
  if (++stkN % 22) return; document.querySelectorAll('[data-ir-stk]').forEach(e => { const h = rings(e.dataset.irStk); if (e.__h !== h) { e.__h = h; e.innerHTML = h; } });
}
const gdNo = n => { const m = String(n || '').match(/\d+/); return m ? m[0] : (String(n || '').trim().slice(0, 4) || 'G'); };
const isNT = n => /noor/i.test(String(n)) && !/godam/i.test(String(n));
function rings(id) {   // har jagah ka gol nishan + tadad: godam sunehri number, dukan laal NT (sirf jahan maal hai)
  const e = stkMap().get(String(id)); if (!e) return ''; const pk = Number(e.pack) || 0, L = (e.at || []).filter(x => Math.abs(Number(x[1]) || 0) > 1e-6).sort((x, y) => isNT(x[0]) - isNT(y[0]) || String(x[0]).localeCompare(String(y[0]), 'en', { numeric: true }));
  return L.map(([n, q]) => `<u class="${isNT(n) ? 'nt' : ''}" title="${esc(nxNm(n))}"><i>${isNT(n) ? 'NT' : esc(gdNo(n))}</i>${esc(qs(q, pk, id))}</u>`).join('') || '<u class="z">stock khatam</u>';
}
const ringBox = id => { const h = rings(id); return `<span class="irs" data-ir-stk="${esc(String(id))}">${h}</span>`; };

// ---------- 📦 packet size (PC pk-report, sab branch jama) ----------
let pkR = null, pkStop = null, pkIdx = null; const pkMemo = new Map();
function pkStart() { if (pkStop || !(pkOn() || gdOn()) || !cloud?.listenPkReport) return; try { pkStop = cloud.listenPkReport(d => { if (!d || !d.meta) return; pkR = d; pkIdx = null; pkMemo.clear(); soon(); }); } catch {} }
function pkIndex() { if (pkIdx) return pkIdx; const m = new Map(); for (const L of Object.values(pkR?.by || {})) for (const it of L || []) { const k = String(it.i); if (!m.has(k)) m.set(k, []); m.get(k).push(it); } return (pkIdx = m); }
function pkKeys(a, b) {   // → { keys, part: ['Oct'] (jin mahinon ka poora jor liya — din ka bucket nahi tha) }
  const dayFrom = String(pkR?.meta?.dayFrom || '9999-99-99'), keys = [], part = [], tm = today().slice(0, 7);
  for (let m = a.slice(0, 7), g = 0; m <= b.slice(0, 7) && g < 40; m = addDays(`${m}-${p2(lastOf(m))}`, 1).slice(0, 7), g++) {
    const m0 = `${m}-01`, m1 = `${m}-${p2(lastOf(m))}`, s = a > m0 ? a : m0, e = b < m1 ? b : m1;
    if (s === m0 && (e === m1 || (m === tm && e >= today()))) { keys.push(m); continue; }
    if (s >= dayFrom) { keys.push(...dayList(s, e)); continue; }
    keys.push(m); part.push(MON[+m.slice(5) - 1]);
  }
  return { keys, part };
}
const pkUnit = u => String(u || 'Pcs').replace(/[^A-Za-z]/g, '') || 'Pcs';   // v2.147.2: POS ke 'Pcs``' jaise nishan saaf
const pkSize = (q, u) => /^k\.?g/i.test(pkUnit(u)) ? (q < 1 ? Math.round(q * 1000) + 'g' : numQ(q) + 'kg') : /^(g|gm|gram)/i.test(pkUnit(u)) ? numQ(q) + 'g' : numQ(q) + ' ' + pkUnit(u).toLowerCase();
function pkCalc(it) {
  const L = pkIndex().get(String(it.i)); if (!L) return null;
  const sizes = new Map(); for (const x of L) for (const [bc, q] of Object.entries(x.subs || {})) if (Number(q) > 0) sizes.set(bc, Number(q));
  if (!sizes.size) return null;
  const [a, b] = range(), mk = `${it.i}|${a}|${b}`; if (pkMemo.has(mk)) return pkMemo.get(mk);
  const { keys, part } = pkKeys(a, b), by = new Map(); let khula = 0; for (const q of sizes.values()) if (!by.has(q)) by.set(q, 0);
  for (const x of L) for (const k of keys) { const M = x.m?.[k]; if (!M) continue; khula += (Number(M.main) || 0) + (Number(M.loose) || 0);
    for (const [bc, z] of Object.entries(M.pk || {})) { const q = sizes.get(bc) || (Number(z.n) ? Number(z.q) / Number(z.n) : 0); if (q > 0) by.set(q, (by.get(q) || 0) + (Number(z.n) || 0)); } }
  const r = { u: L[0].u, rows: [...by.entries()].sort((x, y) => x[0] - y[0]), khula: r3(khula), part }; pkMemo.set(mk, r); return r;
}
function pkTxt(it) { if (!pkOn() || !pkR?.by) return ''; const r = pkCalc(it); if (!r) return '';
  return `Packet: ${r.rows.map(([q, n]) => `<b>${esc(pkSize(q, r.u))}</b> × ${num(n)}`).join(' · ')}${r.khula > 0 ? ` · khula <b>${numQ(r.khula)} ${esc(pkUnit(r.u).toLowerCase())}</b>` : ''}${r.part.length ? ` (poore ${r.part.join(' + ')} ka)` : ''}`; }

// ---------- line, patti, khirki ----------
const xBtn = (attr, t) => `<button type="button" ${attr}>${t}</button>`;
const nfTxt = r => r.noCost ? '<b class="rt eq">khareed rate nahi</b>' : `<b class="rt ${r.pf < 0 ? 'dn' : 'up'}">${st.sort === 'pm' ? `${pct(r.pf, r.rs)}% nafa` : st.sort === 'pp' ? `${rp(perPc(r))} fi pc` : `nafa ${rs(r.pf)}`}</b>`;
function itemRow(r, { nf = false, act = 'data-ir-open' } = {}) {
  const id = String(r.it.i), op = act === 'data-ir-open' && st.open === id, v = nf ? nfTxt(r) : `<b class="rt">${rs(r.rs)}</b>`;
  return `<div class="rpn-r${op ? ' is-in' : ''}"><button type="button" class="rpn-h" ${act}="${esc(id)}" aria-expanded="${op}"><span class="rpn-l1"><b>${esc(nxNm(r.it.n))}</b><em class="bk">${nf ? rs(r.rs) : r.q || r.rs ? 'bika ' + esc(qs(r.q, r.it.pk, id)) : 'nahi bika'}</em></span><span class="rpn-l2 p0">${nf ? `<span>${esc(qs(r.q, r.it.pk, id))}</span>` : ringBox(id)}${v}</span></button>${op ? `<div class="rpn-ox">${openHTML(id)}</div>` : ''}</div>`;
}
const kv = L0 => { const L = L0.filter(Boolean); return `<div class="rpn-kv${L.length === 4 || L.length === 2 || L.some(x => String(x[1]).length > 13) ? ' c2' : ''}">${L.map(([k, v, c]) => `<div><small>${k}</small><b${c ? ` class="${c}"` : ''}>${v}</b></div>`).join('')}</div>`; };
function openHTML(id) {
  if (id.slice(0, 2) === 'm:') return manHTML(id.slice(2)); if (id.slice(0, 2) === 's:') { const D = saData(), g = D?.groups?.find(x => 's:' + x.name === id); return g ? saGroup(g, D.O) : ''; }
  const it = index().by.get(String(id)), e = stkMap().get(String(id)); if (!it) return `<p>In dino mein nahi bika.</p>`;
  const [a, b] = range(), s = sumItem(it, a, b), pk = Number(it.pk) || Number(e?.pack) || 0, L = kv([s.q > 0 && ['Bika fi pc', rp(s.rs / s.q)], NF() && Number(it.c) > 0 && ['Khareed fi pc', rp(it.c)], NF() && ['Nafa', s.noCost ? 'khareed rate nahi' : `${rs(s.pf)} · ${pct(s.pf, s.rs)}%`, s.pf < 0 ? 'neg' : ''], pk > 1 && ['1 carton', num(pk) + ' pcs']]);
  const p = pkTxt(it); return `${L}${p ? `<p>${p}</p>` : ''}<div class="rpn-bt">${s.q && canK('sale.ibills') ? xBtn(`data-ir-bill="${esc(String(id))}"`, 'Kis bill mein bika') : ''}${xBtn(`data-ir-item="${esc(String(id))}"`, 'Poori tafseel')}</div>`;
}
// leti patti: naam · bar (sale, neeche patli nafa) · raqam — kharay chart ki chhoti likhai ki jagah
function bars(L, max = Math.max(1, ...L.map(x => x.a))) {
  return `<div class="rpn-brs">${L.map(x => { const w = Math.max(0, x.a) / max * 100, tag = x.act ? 'button' : 'div'; return `<${tag} class="rpn-br"${x.act ? ` type="button" ${x.act}` : ''}><b>${esc(x.n)}${x.s ? `<small>${esc(x.s)}</small>` : ''}</b><i>${x.a > 0 ? `<u style="width:${w.toFixed(1)}%"></u>` : ''}${NF() && x.b != null ? `<s class="${x.b < 0 ? 'neg' : ''}" style="width:${(Math.min(1, Math.abs(x.b) / max) * 100).toFixed(1)}%"></s>` : ''}</i><em>${num(x.a)}${NF() && x.b != null ? `<small class="${x.b < 0 ? 'neg' : 'pos'}">${x.b < 0 ? '−' : ''}${num(Math.abs(x.b))}</small>` : ''}</em></${tag}>`; }).join('')}</div>`;
}
const legend = () => NF() ? '<p class="rpn-lg"><i></i>Sale<i class="p"></i>Nafa</p>' : '';
const gh = (t, s = '') => `<div class="rpn-gh"><span>${t}</span>${s ? `<small>${s}</small>` : ''}</div>`;
const sg = (key, opts, cur) => `<span class="rpn-sg">${opts.map(([k, n]) => `<button type="button" class="${k === cur ? 'is-in' : ''}" data-ir-${key}="${k}">${n}</button>`).join('')}</span>`;
const more = (n, key) => n > 0 ? `<div class="rpn-bt rpn-grow">${xBtn(`data-ir-${key}="1"`, `Aur dikhao (${num(n)})`)}</div>` : '';
const waitHTML = (h, p, b = '') => `<div class="rpn-wt"><b>${h}</b><p>${p}</p>${b}</div>`;
const say = h => `<p class="rpn-n">${h}</p>`;
const AGAIN = '<button type="button" data-ir-again="1">Dobara</button>';
//   khirki ke andar khirki: phone ka back = pichhli khirki, wahin (app `data-dlg-back` khud dabati hai)
let DS = [];
function dlg(title, html, top = '', id = 'irDlg') { win(title, `${DS.length > 1 ? '<button type="button" class="rpn-bk" data-dlg-back="1" data-ir-dback="1">‹ Wapas</button>' : ''}${html}`, top, id); }
function openD(f) { const d = $('dialog'); if (!d?.open) DS = []; else if (DS.length) DS[DS.length - 1].y = document.querySelector('#dialogBody .nx-mid')?.scrollTop || 0; DS.push({ f, y: 0 }); f(); }
function backD() { DS.pop(); const l = DS[DS.length - 1]; if (!l) { $('dialog')?.close(); return; } l.f(); const m = document.querySelector('#dialogBody .nx-mid'); if (m) m.scrollTop = l.y; }

// ---------- 💰 nafa (andaza: item ka ABHI ka khareed rate) ----------
function wsSplit(a, b) {
  const [i, j] = idx(a, b), o = { r: { rs: 0, pf: 0 }, w: { rs: 0, pf: 0 } };
  for (const it of index().items) { const c = Number(it.c) || 0; for (const x of it.d) { if (x[0] < i || x[0] > j) continue; const wq = x[3] || 0, wr = x[4] || 0, rq = x[1] - wq, rr = x[2] - wr;
    o.r.rs += rr; o.w.rs += wr; if (c > 0) { o.r.pf += rr - c * rq; o.w.pf += wr - c * wq; } } }
  return o;
}
const nfLists = rows => { const has = rows.filter(r => !r.noCost); return { top: has.filter(r => r.pf > 0).sort((x, y) => y.pf - x.pf), loss: has.filter(r => r.pf < 0).sort((x, y) => x.pf - y.pf), none: rows.filter(r => r.noCost).sort((x, y) => y.rs - x.rs) }; };
const ANDAZA = 'Nafa = bechne ki raqam minus item ka ABHI ka khareed rate, is liye andaza hai. Bill ke waqt wala asal nafa: teen nuqte, Bills ka nafa.';
function nafaHTML(R, a, b) {
  const L = nfLists(R.rows), W = st.ws ? wsSplit(a, b) : null, k = L[st.nf]?.length ? st.nf : 'top', shown = L[k].slice(0, st.lim);
  const pls = L.top.reduce((s, r) => s + r.pf, 0); let cum = 0, n80 = 0; for (const r of L.top) { cum += r.pf; n80++; if (cum >= pls * 0.8) break; }
  const opts = [['top', `Nafa (${num(L.top.length)})`]]; if (L.loss.length) opts.push(['loss', `Ghaata (${num(L.loss.length)})`]); if (L.none.length) opts.push(['none', `Rate nahi (${num(L.none.length)})`]);
  return `<div class="rpn-box">${kv([['Kul nafa', rs(R.T.pf), R.T.pf < 0 ? 'neg' : ''], ['Nafa %', pct(R.T.pf, R.T.rc) + '%'], W && ['Dukan (retail)', `${rs(W.r.pf)} · ${pct(W.r.pf, W.r.rs)}%`, W.r.pf < 0 ? 'neg' : ''], W && ['Wholesale', `${rs(W.w.pf)} · ${pct(W.w.pf, W.w.rs)}%`, W.w.pf < 0 ? 'neg' : '']])}${L.top.length > 5 ? `<p>Nafe ka 80% sirf <b>${num(n80)} items</b> se aata hai.</p>` : ''}</div>
    <div class="rpn-gh">${sg('nf', opts, k)}</div><div class="rpn-ls">${shown.map(r => itemRow(r, { nf: true, key: 'pf' })).join('')}</div>${more(L[k].length - shown.length, 'more')}
    ${say(k === 'loss' ? 'Bechne ka rate abhi ke khareed rate se kam hai, ya POS mein khareed rate ghalat likha hai.' : k === 'none' ? 'POS mein in ka khareed rate likh dein, agle ghante nafa khud aa jayega.' : ANDAZA)}`;
}

// ---------- 🧾 bills ka ASAL nafa (POS ne bill ke waqt ka khareed rate likha) ----------
//   PC item-report -> posStats/nafa-<mahina>-<k> {p: [party], b: [[din, 'HH:MM', billNo, pIdx, total, cost, ws, est]]} · aaj / kal = irep-today / kal ka nb.
const nfC = new Map(), nfM = () => data?.meta?.nafa || full?.meta?.nafa;   // mahina -> {at, d, busy, err}
function nfNeed(mons) {
  const M = nfM(); if (!M || !cloud?.getNafaMonth) return; const at = Number(full?.meta?.at) || 0;
  for (const mon of mons) { const n = Number(M[mon]) || 0, c = nfC.get(mon); if (!n || (c && (c.busy || c.err || c.at === at))) continue;
    nfC.set(mon, { at, d: c?.d || null, busy: true });
    cloud.getNafaMonth(mon, n).then(d => { nfC.set(mon, { at, d, busy: false }); soon(); }, e => { nfC.set(mon, { at, d: c?.d || null, busy: false, err: e?.message || 'net' }); soon(); }); }
}
const monsIn = (a, b) => { const o = []; for (let m = a.slice(0, 7); m <= b.slice(0, 7) && o.length < 6; m = addDays(`${m}-${p2(lastOf(m))}`, 1).slice(0, 7)) o.push(m); return o; };
function nfBills(a, b) {   // [{day, t, no, party, sale, cost, nafa, ws, est}]
  const out = [], TD = [kdoc, tdoc].filter(x => x?.nb && x.day && Number(x.at) > (Number(full?.meta?.at) || 0)), td = new Set(TD.map(x => x.day));
  for (const mon of monsIn(a, b)) { const c = nfC.get(mon)?.d, rows = [];
    if (c) for (const r of c.b) { const day = `${mon}-${p2(r[0])}`; if (!td.has(day)) rows.push([day, r, c.p]); }
    for (const t of TD) if (t.day.slice(0, 7) === mon) for (const r of t.nb.b || []) rows.push([t.day, r, t.nb.p || []]);
    for (const [day, r, N] of rows) { if (day < a || day > b || (!st.ws && r[6])) continue;
      out.push({ day, t: r[1] || '', no: String(r[2] ?? ''), party: N[r[3]] || '', sale: Number(r[4]) || 0, cost: Number(r[5]) || 0, nafa: (Number(r[4]) || 0) - (Number(r[5]) || 0), ws: !!r[6], est: !!r[7] }); } }
  return out;
}
function nfState(a, b) { const M = nfM(); if (!M) return 'old'; const ms = monsIn(a, b).filter(m => M[m]); nfNeed(ms); return ms.some(m => !nfC.get(m)?.d) ? (ms.some(m => nfC.get(m)?.err) ? 'err' : 'wait') : 'ok'; }
const nfSum = B => { const T = { sale: 0, cost: 0, nafa: 0, n: B.length, loss: 0, est: 0 }; for (const x of B) { T.sale += x.sale; T.cost += x.cost; T.nafa += x.nafa; if (x.nafa < 0 && x.sale > 0) T.loss++; if (x.est) T.est++; } return T; };
const nfGroup = (B, key) => { const m = new Map(); for (const x of B) { const k = key(x), o = m.get(k) || { k, sale: 0, nafa: 0, n: 0 }; o.sale += x.sale; o.nafa += x.nafa; o.n++; m.set(k, o); } return [...m.values()]; };
const nfParty = B => nfGroup(B, x => x.party || 'Cash').sort((x, y) => y.nafa - x.nafa);
function billsHTML(a, b) {
  const S = nfState(a, b); if (S === 'old') return waitHTML('Bills ka nafa abhi nahi bana', 'Dukan ka PC har ghante banata hai.');
  if (S !== 'ok') return waitHTML('Bills ka nafa aa raha hai', S === 'err' ? 'Aap ka net dheema hai.' : 'Bas do pal.', S === 'err' ? '<button type="button" data-ir-nfre="1">Dobara</button>' : '');
  const B = nfBills(a, b), T = nfSum(B); if (!B.length) return waitHTML('In dino mein koi bill nahi', 'Doosri tareekh chunein.');
  const D = nfGroup(B, x => x.day).sort((x, y) => (x.k < y.k ? 1 : -1)), PL = nfParty(B), shown = st.bp ? PL : PL.slice(0, 8);
  return `<div class="rpn-box">${kv([['Sale', rs(T.sale)], ['Khareed', rs(T.cost)]])}<div class="rpn-bt">${T.loss ? xBtn('data-ir-nd="loss" class="r"', `${num(T.loss)} bill ghaate mein`) : ''}${xBtn('data-ir-nd="all"', `Saare ${num(T.n)} bill`)}</div>${T.est ? `<p class="s">${num(T.est)} bill mein POS ne khareed nahi likhi, wahan abhi ke rate se andaza.</p>` : ''}</div>
    ${gh('Din ka asal nafa', 'din dabayein')}${legend()}${bars(D.map(o => ({ n: short(o.k), s: dinNm(o.k), a: o.sale, b: o.nafa, act: `data-ir-nd="${o.k}"` })))}
    ${gh('Kis party se kitna nafa')}<div class="rpn-box"><div class="rpn-tb">${shown.map(o => `<div><b>${esc(o.k)}</b><small>${num(o.n)} bill</small><em class="${o.nafa < 0 ? 'neg' : ''}">${rs(o.nafa)}</em></div>`).join('')}</div></div>${PL.length > shown.length ? more(PL.length - shown.length, 'bp') : ''}`;
}
//   bills ki list: din / ghaate wale / saare — bill dabao = us ki items wahin
let NB = null; const BLK = new Map(), LN = new Map();
const noZ = s => String(s ?? '').replace(/^0+(?=\d)/, '');
function nfOpen(key) {
  if (!NF()) { notice('Nafa ki ijazat nahi'); return; } const [a, b] = range(), day = isDay(key);
  const me = { key, a: day ? key : a, b: day ? key : b, s: key === 'loss' ? 'nafa' : 't', q: '', lim: 80, op: '' };   // har naya tap = nayi list (purani tareekh / talash saath na aaye); andar se wapas = wohi
  openD(() => { NB = me;
    dlg(key === 'loss' ? 'Ghaate wale bill' : day ? `${short(key)}, ${dinNm(key)}` : 'Bills ka nafa', '<div id="irNb"></div>', nxSearch({ attr: 'data-ir-nbq', ph: 'Bill number ya party', val: NB.q })); nbPaint(); });
}
function nbPaint() {
  const el = $('irNb'); if (!el || !NB) return; const q = NB.q.trim().toLowerCase(), all = nfBills(NB.a, NB.b).filter(x => NB.key !== 'loss' || (x.nafa < 0 && x.sale > 0));
  const L = (q ? all.filter(x => noZ(x.no).endsWith(noZ(q)) || x.party.toLowerCase().includes(q)) : all).sort(NB.s === 'nafa' ? (x, y) => (NB.key === 'loss' ? x.nafa - y.nafa : y.nafa - x.nafa) : NB.s === 'sale' ? (x, y) => y.sale - x.sale : (x, y) => (x.day + x.t < y.day + y.t ? 1 : -1));
  const T = nfSum(L); el.innerHTML = `<p class="rpn-n">${num(L.length)} bill · ${esc(span(NB.a, NB.b))} · sale ${rs(T.sale)} · nafa ${rs(T.nafa)}</p><div class="rpn-gh">${sg('nbs', [['t', 'Naya pehle'], ['nafa', NB.key === 'loss' ? 'Zyada ghaata' : 'Zyada nafa'], ['sale', 'Bari sale']], NB.s)}</div>
    <div class="rpn-ls">${L.slice(0, NB.lim).map(x => { const k = x.day + '|' + x.no, op = NB.op === k; return `<div class="rpn-r${op ? ' is-in' : ''}"><button type="button" class="rpn-h" data-ir-nb="${esc(k)}" aria-expanded="${op}"><span class="rpn-l1"><b>#${esc(noZ(x.no))}</b>${x.ws ? '<q>wholesale</q>' : x.sale < 0 ? '<q>wapsi</q>' : ''}<em class="${x.nafa < 0 ? 'dn' : 'up'}">nafa ${rs(x.nafa)}</em></span><span class="rpn-l2 p0"><span>${NB.a === NB.b ? '' : esc(short(x.day)) + ' '}${esc(clk(x.t))}</span><span class="tr">${esc(x.party || 'Cash')}</span><b class="rt">${rs(x.sale)}</b></span></button>${op ? `<div class="rpn-ox" data-ir-nbi="${esc(k)}">${billItems(k)}</div>` : ''}</div>`; }).join('')}</div>${more(L.length - NB.lim, 'nbm')}${L.length ? '' : waitHTML(q ? 'Bill nahi mila' : 'Koi bill nahi', q ? 'Bill number ke aakhri hindse likhein.' : 'Doosri tareekh chunein.')}`;
}
function billItems(k) { const L = LN.get(k); return !L ? '<p>Items aa rahe hain…</p>' : typeof L === 'string' ? `<p>${esc(L)}</p>` : `<div class="rpn-tb">${L.map(l => `<div><b>${esc(nxNm(l.n))}</b><small>${numQ(l.q)} x ${numQ(l.r)}</small><em class="${l.q < 0 ? 'neg' : ''}">${rs(l.q * l.r)}</em></div>`).join('')}</div>`; }
async function billLoad(k) {   // bill number + din -> SaleID (larka-b ka hissa) -> items
  if (Array.isArray(LN.get(k))) return; LN.delete(k); const [day, no] = k.split('|'); let t = 'Is bill ki items ki list nahi mili.';
  try {
    const id = `larka-b-${day.slice(0, 7)}-${+day.slice(8) <= 10 ? 1 : +day.slice(8) <= 20 ? 2 : 3}`, c = BLK.get(id); let o = c && Date.now() - c.t < 3e5 ? c.o : null;
    const find = () => (o?.bills || []).find(x => x[1] === day && noZ(x[0]) === noZ(no)); let hit = o && find();
    if (!hit) { o = (await cloud.getRepBlk(id))?.o || (await cloud.getRepBlk('larka-bills'))?.o?.larka || null; if (o) BLK.set(id, { t: Date.now(), o }); hit = find(); }
    if (hit?.[8]) { const L = await cloud.getPosSaleLines(hit[8]); if (L.length) { LN.set(k, L); t = ''; } }
  } catch { t = 'Items nahi aaye, net dheema hai. Bill dobara dabayein.'; }
  if (t) LN.set(k, t); const e = document.querySelector(`[data-ir-nbi="${CSS.escape(k)}"]`); if (e) e.innerHTML = billItems(k);
}

//   🧾 kis bill mein bika: EK din ek waqt (upar din + ‹ ›), har bill: number · waqt · PC · is item ki tadad aur raqam; dabao = poora bill
let BW = null; const DAYC = new Map(), FRQ = /stock\s*['"]?\s*f[ae]?r?a?q/i;
const posDay = day => new Promise(ok => { let un = null, z = 0; const fin = L => { if (z) return; z = 1; ok(L || []); setTimeout(() => { try { un && un(); } catch {} }, 0); }; try { un = cloud.listenPosSales(day, fin); } catch { fin([]); } setTimeout(() => fin([]), 8000); });
function bwOpen(id) {
  if (!canK('sale.ibills') || !cloud?.listPosSaleLines) { notice('Bills dekhne ki ijazat nahi'); return; } const it = index().by.get(String(id)); if (!it) return;
  const X = index().days, [a, b] = range(), D = it.d.filter(x => Math.abs(x[1]) > 1e-9).map(x => X[x[0]]).sort(), In = D.filter(d => d >= a && d <= b), me = { id: String(id), it, D, day: In[In.length - 1] || D[D.length - 1] || b, run: 0, rows: null, op: '', err: 0 };
  openD(() => { BW = me; dlg('Kis bill mein bika', '<div id="irBw"></div>'); bwPaint(); }); bwLoad(me);
}
async function bwLoad(me) {
  const run = ++me.run, day = me.day; me.rows = null; me.err = 0; bwPaint(); let R = DAYC.get(day);
  if (!R || Date.now() - R.t > (day === today() ? 45000 : 3e6)) { try { const [L, B] = await Promise.all([cloud.listPosSaleLines(day), posDay(day)]); R = { t: Date.now(), L, by: new Map(B.map(x => [String(x.id), x])) }; if (L.length) DAYC.set(day, R); } catch { R = null; } }
  if (run !== me.run) return; if (!R) { me.err = 1; me.rows = []; bwPaint(); return; }
  me.rows = []; for (const d of R.L) { const b = R.by.get(String(d.id)); if (b && (b.x || FRQ.test(String(b.p || '')))) continue; let q = 0, t = 0; for (const l of d.lines || []) if (String(l.i) === me.id) { q += Number(l.q) || 0; t += (Number(l.q) || 0) * (Number(l.r) || 0); }
    if (Math.abs(q) < 1e-9 && Math.abs(t) < 1e-9) continue; LN.set('w' + d.id, d.lines); me.rows.push({ id: String(d.id), no: noZ(d.no ?? b?.no), tm: Number(b?.tm) || 0, tot: b ? Number(b.t) || 0 : null, pc: String(b?.pc || ''), p: String(b?.p || ''), q, t }); }
  me.rows.sort((x, y) => y.tm - x.tm || Number(y.id) - Number(x.id)); bwPaint();
}
function bwPaint() {
  const el = $('irBw'), me = BW; if (!el || !me) return; const pk = Number(me.it.pk) || 0, u = uOf(me.id), i = me.D.indexOf(me.day), pv = me.D[i - 1] || '', nx = me.D[i + 1] || '', L = me.rows, q = L ? r3(L.reduce((n, x) => n + x.q, 0)) : 0, e = me.it.d.find(x => index().days[x[0]] === me.day), gap = e && L ? r3(e[1] - q) : 0;
  el.innerHTML = `<div class="rpn-nv"><button type="button" data-ir-bwd="${pv}"${pv ? '' : ' disabled'} aria-label="Pichhla din">‹</button><div><b>${esc(short(me.day))}, ${dinNm(me.day)}</b><small>${esc(nxNm(me.it.n))}</small></div><button type="button" data-ir-bwd="${nx}"${nx ? '' : ' disabled'} aria-label="Agla din">›</button></div>
    ${!L ? waitHTML('Bill aa rahe hain', 'Bas do pal.') : me.err || !L.length ? waitHTML(me.err ? 'Bill nahi aaye' : 'Is din ke bill ki items nahi mili', me.err ? 'Aap ka net dheema hai.' : 'Purane din ya abhi abhi bane bill par aisa hota hai.', `<button type="button" data-ir-bwd="${me.day}">Dobara</button>`)
      : `<p class="rpn-n">Sirf is din ke: <b>${num(L.length)} bill</b> · ${esc(fmtQty(q, pk, u))} · ${rs(L.reduce((n, x) => n + x.t, 0))}${gap > Math.max(.01, Math.abs(e[1]) * .02) ? `. ${esc(fmtQty(gap, pk, u))} ke bill ki items nahi mili.` : ''}</p>
        <div class="rpn-ls">${L.map(x => { const op = me.op === x.id; return `<div class="rpn-r${op ? ' is-in' : ''}"><button type="button" class="rpn-h" data-ir-bw="${esc(x.id)}" aria-expanded="${op}"><span class="rpn-l1"><b>#${esc(x.no)}</b><em class="bk">${esc(fmtQty(x.q, pk, u))}</em></span><span class="rpn-l2 p0"><span>${x.tm ? esc(new Date(x.tm).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }).toLowerCase()) : ''}</span><span class="tr">${esc([x.pc, /counter\s*sale/i.test(x.p) ? '' : x.p].filter(Boolean).join(' · '))}</span><b class="rt">${rs(x.t)}</b></span></button>${op ? `<div class="rpn-ox">${billItems('w' + x.id)}</div>` : ''}</div>`; }).join('')}</div>`}`;
}

// ---------- commission (Supply Man wise) ----------
let cq = '';
const cRate = id => Number(commCfg[String(id)]?.r) || 0, cName = id => nxNm(commCfg[String(id)]?.n || index().by.get(String(id))?.n || 'Item ' + id);
function commAgg(a, b) {
  const C = data?.comm; if (!C || !Object.keys(commCfg).length) return null; const [i, j] = idx(a, b), names = new Map((C.men || []).map(([id, n]) => [Number(id), n])), per = new Map(); let tq = 0, trs = 0;
  for (const [d, m, it, q] of C.rows || []) { if (d < i || d > j) continue; const r = cRate(it); if (!r) continue;
    const o = per.get(m) || { id: m, name: m ? (names.get(m) || 'SP Man ' + m) : 'Bina naam', q: 0, rs: 0, items: new Map(), days: new Map() };
    o.q += q; o.rs += q * r; o.items.set(it, (o.items.get(it) || 0) + q); o.days.set(d, (o.days.get(d) || 0) + q * r); per.set(m, o); tq += q; trs += q * r; }
  return { men: [...per.values()].sort((x, y) => (y.id ? 1 : 0) - (x.id ? 1 : 0) || y.rs - x.rs), tq, trs, miss: Object.keys(commCfg).filter(id => !(C.ids || []).map(String).includes(id)) };
}
function commHTML(a, b) {
  const n = Object.keys(commCfg).length, set = `<div class="rpn-bt rpn-grow">${xBtn('data-ir-cset="1"', n ? `Commission wali items (${n})` : 'Items chunein')}</div>`, own = isOwner();
  if (!n) return waitHTML('Commission wali item nahi chuni', 'Jin items par fi packet commission hai un ko malik chunta hai. Phir har larke ka packet aur Rs yahan aa jayega.', own ? '<button type="button" data-ir-cset="1">Items chunein</button>' : '');
  const C = commAgg(a, b); if (!C) return `${say('PC ek ghante tak in items ka hisaab bhejega.')}${own ? set : ''}`;
  return `<div class="rpn-box">${kv([['Kul commission', rs(C.trs)], ['Packet', num(C.tq)], ['Larke', num(C.men.filter(m => m.id).length)]])}</div>
    <div class="rpn-ls">${C.men.map((m, i) => { const k = 'm:' + m.id, op = st.open === k; return `<div class="rpn-r${op ? ' is-in' : ''}${m.id ? '' : ' lt'}"><button type="button" class="rpn-h" data-ir-open="${esc(k)}" aria-expanded="${op}"><span class="rpn-l1"><s>${m.id ? i + 1 : ''}</s><b>${esc(nxNm(m.name))}</b><em class="rs">${rs(m.rs)}</em></span><span class="rpn-l2"><span>${num(m.q)} packet</span><span class="tr">${[...m.items].sort((x, y) => y[1] - x[1]).slice(0, 2).map(([it, q]) => esc(cName(it)) + ' ' + num(q)).join(', ')}</span></span></button>${op ? `<div class="rpn-ox">${openHTML(k)}</div>` : ''}</div>`; }).join('')}</div>${C.men.length ? '' : say('In dino mein in items ki sale nahi.')}${C.miss.length ? say(`${C.miss.length} nayi item ka hisaab PC ek ghante tak bhejega.`) : ''}${own ? set : ''}`;
}
function manHTML(id) {
  const [a, b] = range(), m = commAgg(a, b)?.men.find(x => String(x.id) === String(id)); if (!m) return '<p>Is larke ka hisaab nahi mila.</p>'; const D = index().days;
  return `<div class="rpn-tb">${[...m.items].sort((x, y) => y[1] - x[1]).map(([it, q]) => `<div><b>${esc(cName(it))}</b><small>${num(q)} x ${numQ(cRate(it))}</small><em>${rs(q * cRate(it))}</em></div>`).join('')}</div>${m.days.size > 1 ? `<p><b>Din ke hisaab se</b></p><div class="rpn-tb">${[...m.days].sort((x, y) => y[0] - x[0]).map(([d, v]) => `<div><b>${esc(short(D[d]))}, ${dinNm(D[d])}</b><small></small><em>${rs(v)}</em></div>`).join('')}</div>` : ''}`;
}
function commHits() { const q = cq.trim(); if (q.length < 2) return ''; const { hits, near } = smartFind(index().items.filter(x => !commCfg[String(x.i)]), q, x => x.n, x => String(x.i), 20); return (hits.length ? hits : near).slice(0, 20).map(x => `<div class="rpn-nr"><b>${esc(nxNm(x.n))}</b>${xBtn(`data-ir-cadd="${esc(String(x.i))}"`, 'Jodo, Rs 10')}</div>`).join('') || say('Kuch nahi mila. Sirf woh items aati hain jo 3 mahine mein biki hain.'); }
function commSetPaint() {
  const el = $('irComm'); if (!el) return; if (document.activeElement?.matches?.('[data-ir-crate]')) return;
  el.innerHTML = Object.entries(commCfg).map(([id, v]) => `<div class="rpn-nr"><b>${esc(nxNm(v.n || cName(id)))}</b>${xBtn(`data-ir-cdel="${esc(id)}"`, 'Hatao')}<small>Rs fi packet</small><input type="tel" inputmode="decimal" value="${esc(String(v.r))}" data-ir-crate="${esc(id)}" aria-label="${esc(v.n || id)} ka commission"></div>`).join('') || say('Abhi koi item nahi. Upar naam likh kar jodein.');
}
function commSet() { if (!isOwner()) { notice('Commission ki items sirf malik chunta hai'); return; } cq = ''; openD(() => { dlg('Commission wali items', '<div id="irCh"></div><div id="irComm" class="rpn-col"></div>', nxSearch({ attr: 'data-ir-cq', ph: 'Item ka naam', val: cq })); $('irCh').innerHTML = commHits(); commSetPaint(); }); }
async function commSave(next, msg) { if (!cloud?.setCommission) { notice('App update karein'); return; } try { await cloud.setCommission(next); commCfg = next; notice(msg); commSetPaint(); const h = $('irCh'); if (h) h.innerHTML = commHits(); paint(); } catch (e) { notice('Save nahi hua: ' + (e?.message || e)); document.activeElement?.blur?.(); commSetPaint(); } }

// ---------- kab kitni sale (chuni hui tareekhon mein) ----------
const wCut = (a, b) => { const o = []; for (let x = b, g = 0; x >= a && g < 60; g++) { const s = weekStart(x), z = s < a ? a : s; o.push([z, x]); x = addDays(z, -1); } return o; };
function hCut(a, b) { const o = []; for (const m of monsIn(a, b)) for (const [x, y] of [[1, 10], [11, 20], [21, lastOf(m)]]) { const s = `${m}-${p2(x)}`, e = `${m}-${p2(y)}`, p = s < a ? a : s, q = e > b ? b : e; if (p <= q) o.unshift([p, q]); } return o; }
const trdL = n => [n > 7 && ['wk', 'Hafta-war'], n > 10 && ['pt', '10 din'], n >= 7 && ['wd', 'Kis din'], ['day', 'Roz']].filter(Boolean);
function trendHTML(a, b) {
  const n = daysIn(a, b), K = trdL(n), k = K.some(x => x[0] === st.trd) ? st.trd : n > 7 ? 'wk' : 'day'; let B, h, s = '';
  if (k === 'wd') { const c = wdSum(a, b); B = WD_ORDER.filter(g => c[g].n).map(g => ({ n: DIN[g], s: c[g].n + ' din', a: c[g].rs / c[g].n, b: c[g].pf / c[g].n, act: `data-ir-wd="${g}"` })); h = 'Kis din zyada bikta hai'; s = 'ek din ki ausat'; }
  else if (k === 'day') { B = perDay(a, b).reverse().map(x => ({ n: short(x.day), s: dinNm(x.day), a: x.rs, b: x.pf, act: `data-ir-day="${x.day}"` })); h = 'Roz ki sale'; }
  else { B = (k === 'wk' ? wCut(a, b) : hCut(a, b)).map(([x, y]) => { const t = agg(x, y).T; return { n: span(x, y), s: daysIn(x, y) + ' din', a: t.rs, b: t.pf, act: `data-ir-own="${x}|${y}"` }; }); h = k === 'wk' ? 'Hafte ke hisaab se' : 'Mahine ke hisse'; s = 'dabao, sirf wohi din'; }
  return `<div class="rpn-gh">${sg('trd', K, k)}</div>${gh(h, s)}${legend()}${bars(B)}`;
}
function wdSum(a, b, it) { const c = [0, 1, 2, 3, 4, 5, 6].map(() => ({ rs: 0, pf: 0, q: 0, n: 0 })); for (const x of perDay(a, b, it)) { const o = c[toDate(x.day).getDay()]; o.rs += x.rs; o.pf += x.pf; o.q += x.q; o.n++; } return c; }

// ---------- pattern (chuni hui tareekhon mein, 14 din se kam par nahi) ----------
function patterns(a, b) {
  const n = daysIn(a, b), D = dayList(a, b), pOf = d => (+d.slice(8) <= 10 ? 0 : +d.slice(8) <= 20 ? 1 : 2), pn = [0, 0, 0], wn = [0, 0, 0, 0, 0, 0, 0]; for (const d of D) { pn[pOf(d)]++; wn[toDate(d).getDay()]++; }
  const o = { part: [[], [], []], wd: wn.map(() => []), thin: [], loss: [], up: [], down: [] }, pb = addDays(a, -1), pa = addDays(a, -n), prev = !!index().days[0] && pa >= index().days[0];
  for (const r of agg(a, b).rows.sort((x, y) => y.rs - x.rs).slice(0, 120)) {
    if (!(r.rs > 0)) continue; const pd = perDay(a, b, r.it), pr = [0, 0, 0], wr = [0, 0, 0, 0, 0, 0, 0]; for (const x of pd) { pr[pOf(x.day)] += x.rs; wr[toDate(x.day).getDay()] += x.rs; }
    const top = (v, c, min) => { const ok = v.map((_, i) => i).filter(i => c[i] >= min), av = i => v[i] / c[i], i = ok.slice().sort((x, y) => av(y) - av(x))[0], oth = ok.filter(z => z !== i); if (!oth.length || !(av(i) > 0)) return null; const m = oth.reduce((s, z) => s + av(z), 0) / oth.length; return [i, m > 0 ? av(i) / m : 9]; };
    const p = top(pr, pn, 3), w = top(wr, wn, 2); if (p && p[1] >= 1.6) o.part[p[0]].push({ r, x: p[1] }); if (w && w[1] >= 1.8) o.wd[w[0]].push({ r, x: w[1] });
    if (r.rs >= 5000 && !r.noCost && r.pf >= 0 && pct(r.pf, r.rs) < 5) o.thin.push({ r, x: pct(r.pf, r.rs) }); if (!r.noCost && r.pf < 0) o.loss.push({ r, x: r.pf });
    if (prev) { const v = sumItem(r.it, pa, pb).rs; if (v > 0) { const ch = r.rs / v - 1; if (ch >= 0.3 && r.rs >= 3000) o.up.push({ r, x: ch }); else if (ch <= -0.3) o.down.push({ r, x: ch }); } else if (r.rs >= 5000) o.up.push({ r, x: 9 }); }
  }
  o.loss.sort((x, y) => x.x - y.x); return { o, n, pa, pb, prev };
}
const PNM = ['Mahine ke shuru (1–10) mein zyada', 'Mahine ke darmiyan (11–20) mein zyada', 'Mahine ke aakhir (21 ke baad) mein zyada'];
function patL(a, b) {   // [sar-khi, [{r, x}], likhai] — screen aur PDF ek hi
  const G = patterns(a, b), o = G.o, gu = x => x.x >= 9 ? 'sirf tab' : x.x.toFixed(1) + ' guna';
  return [...o.part.map((L, i) => [PNM[i], L, gu]), ...WD_ORDER.map(g => [`${DIN[g]} ko zyada`, o.wd[g], gu]), [`Barh rahi (${span(G.pa, G.pb)} se)`, o.up, x => x.x >= 9 ? 'nayi' : '+' + Math.round(x.x * 100) + '%'], [`Gir rahi (${span(G.pa, G.pb)} se)`, o.down, x => Math.round(x.x * 100) + '%'],
    ...(NF() ? [['Zyada sale, nafa 5% se kam', o.thin, x => x.x + '%'], ['Ghaate mein bik rahi', o.loss, x => rs(x.x)]] : [])].filter(x => x[1].length);
}
function patternHTML(a, b) {
  if (daysIn(a, b) < 14) return waitHTML('Pattern ke liye din kam hain', 'Kam az kam 14 din chunein.', '<button type="button" data-rp-per="d30">30 din</button>');
  const L = patL(a, b); return L.map(([h, l, f]) => `${gh(esc(h))}<div class="rpn-ps">${l.slice(0, 10).map(x => `<button type="button" class="rpn-pl" data-ir-item="${esc(String(x.r.it.i))}">${esc(nxNm(x.r.it.n))} <b>${esc(f(x))}</b></button>`).join('')}</div>`).join('') + (L.length ? say('Guna = us hisse ya din ki sale, baqi dino ki ausat se kitni zyada.') : waitHTML('Koi khaas pattern nahi', 'In dino mein har item taqreeban barabar bikti rahi.'));
}

// ---------- phansa stock (tareekh ka asar nahi: aaj tak ke saare din) ----------
//   60 din se ek bhi nahi bika, ya 90 din ki bikri se zyada para. Paisa = khareed rate se, is liye sirf NF().
function phAgg() {
  const S = stkMap(); if (!stkOk || !full?.meta) return null; const X = index(), td = today(), N = X.days.length || 1, dead = [], over = [];
  for (const [id, e] of S) { const q = Number(e.stock) || 0; if (!(q > 0)) continue; const it = X.by.get(id), c = Number(it?.c) || 0; let li = -1, sold = 0; for (const x of it?.d || []) { if (x[1] > 0 && x[0] > li) li = x[0]; sold += Number(x[1]) || 0; }
    const ago = li >= 0 ? daysIn(X.days[li], td) - 1 : null, row = { id, name: nxNm(it?.n || e.name || 'Item ' + id), pk: Number(it?.pk || e.pack) || 0, q, c, ago, sold };
    if (ago == null ? N >= 60 : ago >= 60) { dead.push({ ...row, rs: q * c }); continue; }
    const per = sold / N; if (per > 0 && q / per > 90) { const extra = q - per * 90; over.push({ ...row, extra, cover: Math.round(q / per), rs: extra * c }); } }
  const s = NF() ? (x, y) => y.rs - x.rs || y.q - x.q : (x, y) => (y.ago ?? 9999) - (x.ago ?? 9999) || (y.cover || 0) - (x.cover || 0), sum = l => l.reduce((t, r) => t + r.rs, 0); dead.sort(s); over.sort(s);
  return { dead, over, D: sum(dead), O: sum(over), noC: [...dead, ...over].filter(r => !r.c).length, N };
}
const phTxt = (r, A) => r.cover ? `${num(r.cover)} din ka maal` : r.ago == null ? `${A.N} din se` : `${num(r.ago)} din se`;
function phHTML() {
  const A = phAgg(); if (!A) return waitHTML(full?.meta ? 'Stock aa raha hai' : 'Report aa rahi hai', 'Bas do pal, khud khul jayega.'); const k = st.ph === 'over' || (st.ph === 'dead' && !A.dead.length && A.over.length && !st.phT) ? 'over' : 'dead', L = A[k], shown = L.slice(0, st.lim);
  return `${NF() ? `<div class="rpn-box">${kv([['Nahi bik raha', rs(A.D)], ['Zaroorat se zyada', rs(A.O)]])}</div>` : ''}<div class="rpn-gh">${sg('ph', [['dead', `Nahi bik raha (${num(A.dead.length)})`], ['over', `Zyada para (${num(A.over.length)})`]], k)}</div>
    <div class="rpn-ls">${shown.map(r => `<div class="rpn-r"><button type="button" class="rpn-h" data-ir-item="${esc(r.id)}"><span class="rpn-l1"><b>${esc(r.name)}</b>${NF() ? `<em class="rs">${r.c ? rs(r.rs) : 'rate nahi'}</em>` : ''}</span><span class="rpn-l2 p0">${ringBox(r.id)}<span class="rt">${phTxt(r, A)}</span></span></button></div>`).join('')}</div>${more(L.length - shown.length, 'more')}${L.length ? '' : waitHTML(k === 'dead' ? 'Sab maal bik raha hai' : 'Koi item zyada nahi pari', '60 din se ruki koi item nahi.')}
    ${say(`${k === 'dead' ? '60 din se ek bhi nahi bika.' : '3 mahine ki zaroorat se zyada para hai, sirf zaid hissa gina.'}${NF() && A.noC ? ` ${num(A.noC)} items ka khareed rate nahi, un ka paisa nahi gina.` : ''}`)}`;
}

// ---------- godam-wise (us godam ka stock + wahan se bikri, sirf tadad) ----------
const gdKey = n => String(n || '').trim().toLowerCase().replace(/\s+/g, ' ');
function gdBranches() {   // [{key, name, id}] — dukan pehle, phir godam naam se
  const m = new Map(), add = (name, id) => { const k = gdKey(name); if (!k) return; const e = m.get(k) || { key: k, name: nxNm(name), id: '' }; if (id != null && id !== '') e.id = String(id); m.set(k, e); };
  for (const b of pkR?.meta?.branches || []) add(b.name, b.id); for (const e of stkMap().values()) for (const [bn] of e.at || []) add(bn);
  return [...m.values()].sort((x, y) => isNT(y.name) - isNT(x.name) || x.name.localeCompare(y.name, 'en', { numeric: true }));
}
const gdCur = BS => BS.find(x => x.key === st.gd) || BS.find(x => isNT(x.name)) || BS[0];
function gdRows(B, a, b) {
  const X = index(), rows = new Map(), { keys, part } = pkR?.by ? pkKeys(a, b) : { keys: [], part: [] };
  const get = (id, name, pk) => { let r = rows.get(id); if (!r) { const it = X.by.get(id); rows.set(id, r = { id, name: nxNm(it?.n || name || 'Item #' + id), pk: Number(it?.pk) || Number(pk) || 0, sk: 0, q: 0, pkRows: new Map(), khula: 0, u: '' }); } return r; };
  for (const e of stkMap().values()) for (const [bn, q] of e.at || []) if (gdKey(bn) === B.key && Number(q)) get(String(e.id), e.name, e.pack).sk += Number(q) || 0;
  for (const x of (B.id !== '' && pkR?.by?.[B.id]) || []) { let q = 0, kh = 0; const S = new Map();
    for (const k of keys) { const M = x.m?.[k]; if (!M) continue; kh += (Number(M.main) || 0) + (Number(M.loose) || 0); for (const [bc, z] of Object.entries(M.pk || {})) { const sz = Number(x.subs?.[bc]) || (Number(z.n) ? Number(z.q) / Number(z.n) : 0); q += Number(z.q) || 0; if (sz > 0) S.set(sz, (S.get(sz) || 0) + (Number(z.n) || 0)); } }
    q += kh; if (!(q > 1e-9)) continue; const r = get(String(x.i), x.n, x.pk); r.q += q; r.khula += kh; r.u = x.u || r.u; for (const [sz, n] of S) r.pkRows.set(sz, (r.pkRows.get(sz) || 0) + n); }
  const ord = !part.length;   // mahine ka poora jor liya ho to order nahi (zyada maal mangwa leta)
  return { part, pkOk: !!pkR?.by && B.id !== '', rows: [...rows.values()].filter(r => r.sk > 1e-9 || r.q > 1e-9).map(r => ({ ...r, q: r3(r.q), ...odOf(ord ? r.q : 0, r.sk, r.pk) })) };
}
function odOf(q, sk, pk) { let od = Math.max(0, q - Math.max(0, sk)); const ex = od; if (od > 1e-6 && irs.oc && pk > 1) od = Math.ceil(od / pk - 1e-9) * pk; return { od: od > 1e-6 ? r3(od) : 0, ex: ex > 1e-6 ? r3(ex) : 0 }; }
const gdPk = r => r.pkRows.size ? [...r.pkRows].sort((x, y) => x[0] - y[0]).map(([sz, n]) => `${pkSize(sz, r.u)} x ${num(n)}`).join(', ') + (r.khula > 1e-9 ? `, khula ${numQ(r.khula)}` : '') : '';
const gdSort = rows => rows.sort({ n: (x, y) => x.name.localeCompare(y.name), sk: (x, y) => y.sk - x.sk || x.name.localeCompare(y.name), od: (x, y) => y.od - x.od || y.q - x.q }[st.gsort] || ((x, y) => y.q - x.q || y.sk - x.sk || x.name.localeCompare(y.name)));
const seek = (L, q) => q.trim() ? smartFind(L, q, r => r.name, r => 'ir' + r.id, 300) : { hits: L, near: [] };
function gdHTML(a, b) {
  const BS = gdBranches(); if (!BS.length) return waitHTML('Godam ka stock aa raha hai', 'Bas do pal, khud khul jayega.'); const B = gdCur(BS), R = gdRows(B, a, b), nO = R.rows.filter(r => r.od > 0).length, F = seek(gdSort(R.rows), st.q), L = F.hits.length ? F.hits : F.near, shown = L.slice(0, st.lim);
  return `<div class="rpn-ps rpn-w100">${BS.map(x => `<button type="button" class="rpn-pl${x.key === B.key ? ' is-in' : ''}" data-ir-gd="${esc(x.key)}">${esc(x.name)}</button>`).join('')}</div>
    ${R.pkOk ? '' : say('Is godam ki bikri PC se abhi nahi aayi, sirf stock dikh raha hai.')}${R.part.length ? say(`Bikri poore ${esc(R.part.join(' + '))} ki hai (in dino ka alag hisaab PC ke paas nahi). Is liye order nahi banaya, "7 din" ya "Is mahina" chunein.`) : ''}
    ${nO ? `<div class="rpn-bt rpn-grow">${xBtn('data-ir-gopdf="1"', `Order PDF (${num(nO)})`)}</div>` : ''}${gh(st.q.trim() && !F.hits.length && L.length ? 'Shayad ye' : `${num(L.length)} items`, `${esc(span(a, b))} ki bikri`)}
    <div class="rpn-ls">${shown.map(r => { const op = st.open === r.id, p = gdPk(r); return `<div class="rpn-r${op ? ' is-in' : ''}"><button type="button" class="rpn-h" data-ir-open="${esc(r.id)}" aria-expanded="${op}"><span class="rpn-l1"><b>${esc(r.name)}</b><em class="bk">${r.q > 0 ? 'bika ' + esc(qs(r.q, r.pk, r.id)) : R.pkOk ? 'nahi bika' : ''}</em></span><span class="rpn-l2 p0"><b>${r.sk > 1e-9 ? 'para ' + esc(qs(r.sk, r.pk, r.id)) : 'khatam'}</b>${p ? `<span class="tr">${esc(p)}</span>` : ''}${r.od > 0 ? `<b class="rt od">order ${esc(qs(r.od, r.pk, r.id))}</b>` : ''}</span></button>${op ? `<div class="rpn-ox">${openHTML(r.id)}</div>` : ''}</div>`; }).join('')}</div>${more(L.length - shown.length, 'more')}${L.length ? '' : waitHTML(st.q.trim() ? 'Kuch nahi mila' : 'Yahan kuch nahi', st.q.trim() ? 'Naam doosri tarah likh kar dekhein.' : 'Is jagah na stock hai na bikri.')}`;
}
const dtNow = () => new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'Asia/Karachi' });
const tbl = (h, rows) => `<table class="iv-tbl"><thead><tr>${h.map(x => `<th>${x}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(x => `<td>${x}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
const pdfGo = (html, name) => { if (pdfOf) pdfOf(html.replace(/\u2212/g, '-'), name); };   // PDF ki likhai mein lamba minus tasveer ban kar phailta hai
const EN = '<p>Noor Traders, Gulyana</p>', perTxt = (a, b) => (P.key() === 'c' || P.key()[0] === 'p' && P.key() !== 'pmon' ? '' : P.name() + ', ') + span(a, b);
const oTb = L => tbl(['#', 'Item', 'Order'], L.map((r, i) => [i + 1, esc(r.name), `<b>${esc(fmtQty(r.od, r.pk, uOf(r.id)))}</b>`]));   // supplier ko jane wali: sirf item + order
function gdPdf(order) {
  if (!gdOn()) return; const BS = gdBranches(), B = gdCur(BS); if (!B) return; const [a, b] = range(), R = gdRows(B, a, b);
  if (order) { const L = R.rows.filter(r => r.od > 0).sort((x, y) => x.name.localeCompare(y.name)); if (!L.length) { notice('Order mein koi item nahi'); return; } pdfGo(`<h1>Noor Traders - Order</h1><h2>${esc(B.name)}</h2><p>Tareekh ${esc(dtNow())} · ${num(L.length)} items</p>${oTb(L)}${EN}`, `Order ${B.name} ${b}`); return; }
  const L = gdSort(R.rows); pdfGo(`<h1>Noor Traders</h1><h2>${esc(B.name)}: items</h2><p>${esc(perTxt(a, b))} · ${num(L.length)} items${R.part.length ? ` · bikri poore ${esc(R.part.join(' + '))} ki` : ''}</p>${tbl(['#', 'Item', 'Stock', 'Bika', 'Packet', 'Order'], L.map((r, i) => [i + 1, esc(r.name), esc(r.sk ? fmtQty(Math.max(0, r.sk), r.pk, uOf(r.id)) : '0'), r.q > 0 ? esc(fmtQty(r.q, r.pk, uOf(r.id))) : '-', esc(gdPk(r)), r.od > 0 ? `<b>${esc(fmtQty(r.od, r.pk, uOf(r.id)))}</b>` : '']))}${EN}`, `Godam ${B.name} ${a} se ${b}`);
}

// ---------- suppliers ka data + khuli demand + ORDER (hamesha pichhle 30 din) ----------
//   irep-sup: s: [[supplier, [[itemId, aakhri khareed rate, tareekh, kitni dafa]]]] (365 din). Phone mein pichhla data foran, phir taza.
let sup = null, supAt = 0, supBusy = false; const irs = { q: '', pick: '', sr: 1, pr: 0, sk: 1, oc: 1 };   // sr / pr / sk = PDF ke khane · oc = order poore ctn
try { const o = JSON.parse(localStorage.getItem('sam-irsup') || '{}'); irs.sr = o.sr === 0 ? 0 : 1; irs.pr = o.pr ? 1 : 0; irs.sk = o.sk === 0 ? 0 : 1; irs.oc = o.oc === 0 ? 0 : 1; } catch {}
const irsKeep = () => { try { localStorage.setItem('sam-irsup', JSON.stringify({ sr: irs.sr, pr: irs.pr, sk: irs.sk, oc: irs.oc })); } catch {} };
const SUP_LS = 'sam-irsup-data', SUP_SKIP = /noor\s*trader|our\s*factory|stock\s*f[ae]?r?a?q|godam\s*stock|opening/i;
try { const c = JSON.parse(localStorage.getItem(SUP_LS) || 'null'); if (c && Array.isArray(c.s) && c.s.length) sup = c; } catch {}
async function supLoad(force) {
  if (supBusy || (sup && !sup.err && (sup.s || []).length && supAt && !force && Date.now() - supAt < 30 * 60000)) return; supBusy = true;
  try { let d = cloud?.getIrepSup ? await cloud.getIrepSup() : null; if (!(d?.s || []).length && cloud?.getSupFromStats) d = await cloud.getSupFromStats();
    if ((d?.s || []).length) { d.s = d.s.filter(x => x && !SUP_SKIP.test(String(x[0]))); sup = d; try { const j = JSON.stringify(d); if (j.length < 1500000) localStorage.setItem(SUP_LS, j); } catch {} } else if (!(sup?.s || []).length) sup = { s: [], none: 1 };
    supAt = Date.now(); } catch (e) { if (!(sup?.s || []).length) sup = { s: [], err: e?.message || String(e) }; }
  finally { supBusy = false; saMemo = null; if (st.rep === 'supall') soon(); if ($('irSup')) supPaint(); }
}
let dmL = [], dmStop = null, dmM = null, saMemo = null;
function dmStart() { if (dmStop || !(saOn() || canK('ir.sup')) || !cloud?.listenDemands) return; try { dmStop = cloud.listenDemands(L => { dmL = Array.isArray(L) ? L : []; dmM = null; saMemo = null; if (st.rep === 'supall') soon(); if ($('irSup')) supPaint(); }); } catch {} }
function dmMap() {   // itemId -> {lvl: 'out'|'low', by, n} — larkon ki khuli demand
  if (dmM) return dmM; const m = new Map(); for (const d of dmL) { if (!d || (d.st && d.st !== 'open')) continue; const k = String(d.i ?? ''); if (!k) continue; const o = m.get(k); if (!o || (d.lvl === 'out' && o.lvl !== 'out')) m.set(k, { lvl: d.lvl === 'out' ? 'out' : 'low', by: String(d.byName || d.by || '').slice(0, 20), n: String(d.n || '') }); } return (dmM = m);
}
const oDays = () => [addDays(today(), -29), today()];
function oSt() {   // order ban sakta hai? 30 din ki bikri poori + stock
  const [a, b] = oDays(), C = cover(a, b), bad = !data?.meta || (C.miss.length && !srvAll()) || C.before;
  return { a, b: C.noAaj ? addDays(b, -1) : b, ok: stkOk && !bad, why: bad ? (C.before ? '30 din ka data nahi hai' : 'pichhle 30 din ki bikri poori nahi aayi') : !skOn() ? 'stock dekhne ki ijazat nahi' : !stkOk ? 'stock abhi nahi aaya' : '' };
}
const oNote = O => `Order: pichhle 30 din (${span(O.a, O.b)}) ki bikri, wholesale samet, minus abhi ka stock.`;
function supRow(id, a, b, O) {   // ek item: chuni tareekh ki bikri + 30 din ka order
  const it = index().by.get(id), sm = stkMap().get(id), s = it ? sumItem(it, a, b) : { q: 0, rs: 0 }, o = it && O.ok ? sumItem(it, O.a, O.b, true) : { q: 0 }, pk = Number(it?.pk) || Number(sm?.pack) || 0, gd = Number(sm?.gd) || 0, nt = Number(sm?.nt) || 0, sk = Math.max(0, gd) + Math.max(0, nt), dm = dmMap().get(id) || null;
  const r = { id, it, dm, name: nxNm(it?.n || sm?.name || dm?.n || 'Item #' + id), q: s.q, rs: s.rs, oq: o.q, pk, gd, nt, sk, hasSk: !!sm, ...odOf(O.ok ? o.q : 0, sk, pk) }; if (dm && !(r.od > 0)) { r.od = pk > 1 ? pk : 1; r.ex = 0; } return r;   // khuli demand = order mein zaroor (kam az kam 1 ctn)
}
const dmTag = D => D ? `<q class="dm">${D.lvl === 'out' ? 'khatam' : 'kam'}${D.by ? ', ' + esc(D.by) : ''}</q>` : '';
const supLine = r => `<div class="rpn-li"><span class="rpn-l1"><b>${esc(r.name)}</b>${dmTag(r.dm)}<em class="${r.od > 0 && ordOk() ? 'od' : 'bk'}">${r.od > 0 && ordOk() ? 'order ' + esc(qs(r.od, r.pk, r.id)) : ''}</em></span><span class="rpn-l2 p0">${ringBox(r.id)}<span class="rt">${r.q > 0 ? 'bika ' + esc(qs(r.q, r.pk, r.id)) : 'nahi bika'}</span></span></div>`;

// ---------- sab suppliers (har item us supplier ke neeche jis se AAKHRI dafa khareeda) ----------
function saData() {
  const [a, b] = range(), O = oSt(), key = [a, b, irs.oc, st.ws, data?.meta?.at, data?.meta?.tAt, kdoc?.at, sup?.at, (sup?.s || []).length, stkAt && stkOk ? Math.floor(stkAt / 15000) : 0, dmL.length, O.ok].join('|'); if (saMemo?.key === key) return saMemo;
  const own = new Map(), G = new Map(), none = [], seen = new Set();
  for (const [name, L] of sup?.s || []) for (const [id, , d, n] of L || []) { const k = String(id), dd = String(d || ''), nn = Number(n) || 0, c = own.get(k); if (!c || dd > c.d || (dd === c.d && nn > c.n)) own.set(k, { sup: name, d: dd, n: nn }); }
  for (const [id, o] of own) { seen.add(id); if (!G.has(o.sup)) G.set(o.sup, []); G.get(o.sup).push(supRow(id, a, b, O)); }
  for (const k of [...index().by.keys(), ...dmMap().keys()]) if (!seen.has(k)) { seen.add(k); const r = supRow(k, a, b, O); if (r.q > 0 || r.od > 0 || r.dm) none.push(r); }
  const groups = [...G].map(([name, rows]) => ({ name, rows })); if (none.length) groups.push({ name: 'Supplier nahi', rows: none, none: true });
  for (const g of groups) { g.rows.sort((x, y) => !!y.dm - !!x.dm || y.rs - x.rs || x.name.localeCompare(y.name)); g.rs = g.rows.reduce((t, r) => t + r.rs, 0); g.nO = g.rows.filter(r => r.od > 0).length; g.nD = g.rows.filter(r => r.dm).length; }
  return (saMemo = { key, a, b, O, groups, nO: groups.reduce((t, g) => t + g.nO, 0), nD: groups.reduce((t, g) => t + g.nD, 0) });
}
const prS = {};   // parchi ka haal: '' = sab suppliers
const prBtn = (attr, k, t) => xBtn(attr + (prS[k] === 'w' ? ' disabled' : ''), prS[k] === 'w' ? 'Bheja, PC ka intezar…' : prS[k] || t);
function saGroup(g, O, all) {
  const S = all || g.show || g.rows; return `${S.map(supLine).join('')}<div class="rpn-bt">${g.nO && !g.none && ordOk() ? xBtn(`data-ir-sapdf="${esc(g.name)}"`, `Order PDF (${num(g.nO)})`) : ''}${xBtn(`data-ir-sask="${esc(g.name)}"`, 'Stock PDF')}${prBtn(`data-ir-saprg="${esc(g.name)}"`, g.name, 'Stock parchi')}</div>`;
}
function saHTML() {
  if (!sup) { supLoad(); return waitHTML('Suppliers aa rahe hain', 'Bas do pal.'); } if (sup.err || !(sup.s || []).length) return waitHTML('Suppliers ka data nahi aaya', sup.err ? 'Aap ka net dheema hai.' : 'Dukan ka PC har ghante banata hai.', '<button type="button" data-ir-supre="1">Dobara</button>');
  const D = saData(), q = st.q.trim(); let G = D.groups.filter(g => g.rs || g.nO || g.nD || q).map(g => ({ ...g, show: st.sadm ? g.rows.filter(r => r.dm) : g.rows })), near = false;
  if (q) { const S = smartFind(G, q, g => g.name, g => 'sup' + g.name, 40).hits, I = smartFind(D.groups.flatMap(g => g.rows), q, r => r.name, r => 'ir' + r.id, 300), H = new Set(S.map(g => g.name)), use = I.hits.length || S.length ? I.hits : I.near, ids = new Set(use.map(r => r.id)); near = !I.hits.length && !S.length;
    G = G.map(g => (H.has(g.name) ? g : { ...g, show: g.show.filter(r => ids.has(r.id)), hit: true })); }
  G = G.filter(g => g.show.length).sort((x, y) => !!x.none - !!y.none || ({ n: () => x.name.localeCompare(y.name), od: () => y.nO - x.nO, dm: () => y.nD - x.nD }[st.sasort]?.() || y.rs - x.rs)); const lim = G.slice(0, st.lim), exp = q || st.sadm;
  return `${say(D.O.ok ? esc(oNote(D.O)) : `Order abhi nahi bana, ${esc(D.O.why)}.`)}${D.nO && D.O.ok && ordOk() && !exp ? `<div class="rpn-bt rpn-grow">${xBtn('data-ir-saall="1"', `Sab ka order PDF (${num(D.nO)})`)}${prBtn('data-ir-saprt="1"', '', 'Order ki parchi')}</div>` : ''}${near && G.length ? gh('Shayad ye') : ''}
    <div class="rpn-ls">${lim.map(g => { const k = 's:' + g.name, op = !exp && st.open === k, meta = `<span>${num(g.rows.length)} item${g.rows.length === 1 ? '' : 's'}</span>${g.nO && D.O.ok && ordOk() ? `<b class="od">order ${num(g.nO)}</b>` : ''}${g.nD ? `<b class="dn">demand ${num(g.nD)}</b>` : ''}`;
    if (exp) return `<div class="rpn-r rpn-w100"><div class="rpn-ox t"><p><b>${esc(nxNm(g.name))}</b></p>${saGroup(g, D.O, g.show.slice(0, 60))}</div></div>`;
    return `<div class="rpn-r${op ? ' is-in' : ''}${g.none ? ' lt' : ''}"><button type="button" class="rpn-h" data-ir-open="${esc(k)}" aria-expanded="${op}"><span class="rpn-l1"><b>${esc(nxNm(g.name))}</b><em class="rs">${rs(g.rs)}</em></span><span class="rpn-l2 p0">${meta}</span></button>${op ? `<div class="rpn-ox">${openHTML(k)}</div>` : ''}</div>`; }).join('')}</div>${more(G.length - lim.length, 'more')}${G.length ? '' : waitHTML(q ? 'Kuch nahi mila' : st.sadm ? 'Kisi larke ki khuli demand nahi' : 'In dino mein kuch nahi bika', q ? 'Supplier ya item ka naam doosri tarah likh kar dekhein.' : st.sadm ? 'Sab items dekhne ke liye three dot mein Sab items chunein.' : 'Doosri tareekh chunein.')}`;
}
const saSk = (r, q) => !r.hasSk ? '-' : Math.abs(q) > 1e-6 ? fmtQty(q, r.pk, uOf(r.id)) : '0', byNm = L => L.slice().sort((x, y) => x.name.localeCompare(y.name)), saO = g => byNm(g.rows.filter(r => r.od > 0));
const oNo = O => { if (O.ok) return false; notice(`Order nahi bana, ${O.why}. Thori der baad dobara.`); return true; };
const skTb = L => tbl(['#', 'Item', 'Godam', 'Noor Traders', 'Order'], L.map((r, i) => [i + 1, esc(r.name), esc(saSk(r, r.gd)), esc(saSk(r, r.nt)), r.od > 0 ? `<b>${esc(fmtQty(r.od, r.pk, uOf(r.id)))}</b>` : '-']));
function saPdf(name, stock) {
  const D = saData(); if (!stock && oNo(D.O)) return; const g = name && D.groups.find(x => x.name === name), sub = `Tareekh ${esc(dtNow())}`;
  if (stock) { if (!g?.rows.length) return; pdfGo(`<h1>Noor Traders - Stock report</h1><h2>${esc(g.name)}</h2><p>${sub} · ${num(g.rows.length)} items${D.O.ok ? ` · ${esc(oNote(D.O))}` : ''}</p>${skTb(byNm(g.rows))}${EN}`, `Stock ${g.name} ${today()}`); return; }
  if (g) { const L = saO(g); if (!L.length) { notice('Order mein koi item nahi'); return; } pdfGo(`<h1>Noor Traders - Order</h1><h2>${esc(g.name)}</h2><p>${sub} · ${num(L.length)} items</p>${oTb(L)}${EN}`, `Order ${g.name} ${today()}`); return; }
  const G = saOrd(D); if (!G.length) { notice('Order mein koi item nahi'); return; }
  pdfGo(`<h1>Noor Traders - Order (sab suppliers)</h1><p>${sub} · ${num(G.length)} suppliers · ${esc(oNote(D.O))}</p>${G.map(x => `<h2>${esc(x.name)}</h2>${skTb(saO(x))}`).join('')}${EN}`, `Order sab suppliers ${today()}`);
}
const saOrd = D => D.groups.filter(g => g.nO).sort((x, y) => !!x.none - !!y.none || x.name.localeCompare(y.name));
//   parchi (dukan ka thermal): khataPrints k 'txt', sirf saada harf. name khali = sab suppliers ka order
async function saThermal(name) {
  if (prS[name] === 'w') return; const D = saData(); if (!name && oNo(D.O)) return; const g = name && D.groups.find(x => x.name === name), a = t => String(t).replace(/[–—]/g, '-'), L = [];
  const add = (r, i, o) => L.push(`${i + 1}. ${r.name}`, `   G ${a(saSk(r, r.gd))} | NT ${a(saSk(r, r.nt))}${o || r.od > 0 ? ` | Order ${fmtQty(r.od, r.pk, uOf(r.id))}` : ''}`);
  if (name) { if (!g?.rows.length) return; L.push(`*STOCK - ${g.name}*`, `${dtNow()} | ${num(g.rows.length)} items`); byNm(g.rows).forEach((r, i) => add(r, i)); }
  else { const G = saOrd(D); if (!G.length) { notice('Order mein koi item nahi'); return; } L.push('*ORDER - SAB SUPPLIERS*', `${dtNow()} | ${num(G.length)} suppliers`); for (const x of G) { L.push('', `*${x.name}*`); saO(x).forEach((r, i) => add(r, i, 1)); } }
  L.splice(2, 0, a(`30 din ki bikri: ${span(D.O.a, D.O.b)}`), 'G = Godam (sab) | NT = Noor Traders'); const txt = L.join('\n');
  if (txt.length > 20000) { notice('Parchi bohat lambi hai. PDF nikalein ya supplier-war chhapein.'); return; }
  if (!confirm(`${name ? g.name + ' ka stock' : 'Sab suppliers ka order'} dukan ke printer par chhapein? ${num(L.length)} line hain${L.length > 60 ? ', kaghaz zyada lagega' : ''}.`)) return;
  if (!cloud?.requestKhataPrint) { notice('Print ka raasta nahi mila, app update karein'); return; }
  const show = t => { if (t) prS[name] = t; else delete prS[name]; paint(); }, end = t => { show(t); setTimeout(() => show(''), 6000); }; show('w');
  try { const id = await cloud.requestKhataPrint({ j: JSON.stringify({ k: 'txt', t: name ? 'STOCK ' + g.name : 'ORDER SAB SUPPLIERS', x: txt }), name: name ? 'Stock ' + g.name : 'Order sab suppliers', byName: 'Item report' }); let done = false;
    const u = cloud.watchKhataPrint?.(id, x => { const s = x?.status; if (!s || s === 'new' || done) return; done = true; try { u?.(); } catch {} if (s !== 'done') notice('Nahi chhapa: ' + (x.err || s)); end(s === 'done' ? 'Chhap gaya' : 'Nahi chhapa'); });
    setTimeout(() => { if (done) return; done = true; try { u?.(); } catch {} notice('45 second mein PC ka jawab nahi aaya. Dukan ka PC chalu hai?'); end('PC ka jawab nahi'); }, 45000);
  } catch (e) { notice('Print nahi gaya: ' + (e?.message || e)); end('Nahi gaya'); }
}

// ---------- ek supplier (365 din mein us se jo bhi khareeda) ----------
function supItems(S) {
  const [a, b] = range(), O = oSt(), rows = (S[1] || []).map(([id, rate, d]) => { const r = supRow(String(id), a, b, O), c = Number(r.it?.c) || 0; let pr = Number(rate) || 0; if (r.pk > 1 && pr > 0 && c > 0 && Math.abs(Math.log(pr / r.pk / c)) < Math.abs(Math.log(pr / c))) pr /= r.pk; return { ...r, sr: r.q > 0 ? r.rs / r.q : 0, pr, d: String(d || '') }; }).sort((x, y) => y.rs - x.rs || x.name.localeCompare(y.name));
  return { rows, a, b, O, T: rows.reduce((t, r) => t + r.rs, 0), sold: rows.filter(r => r.q > 0).length, nO: rows.filter(r => r.od > 0).length };
}
function supOpen() { if (!canK('ir.sup')) { notice('Supplier-wise ki ijazat nahi'); return; } openD(() => { dlg('Supplier-wise sale', '<div id="irSup" class="rpn-col"></div>', nxSearch({ attr: 'data-irs-q', ph: 'Supplier dhoondo', val: irs.q })); supPaint(); }); supLoad(); }
function supPaint() {
  const el = $('irSup'); if (!el) return; const [a, b] = range(), top = document.querySelector('#irDlg .nx-top'); if (top) top.hidden = !!irs.pick;
  if (!(sup?.s || []).length) { el.innerHTML = sup?.err || sup?.none ? waitHTML('Suppliers ka data nahi aaya', 'Thori der baad dobara dekhein.', '<button type="button" data-ir-supre="1">Dobara</button>') : waitHTML('Suppliers aa rahe hain', 'Bas do pal.'); return; }
  const S = irs.pick && sup.s.find(x => x[0] === irs.pick);
  if (!S) { irs.pick = ''; const q = irs.q.trim(), F = q ? smartFind(sup.s, q, x => String(x[0]), x => 'sup' + x[0], 60) : { hits: sup.s, near: [] }, L = (F.hits.length ? F.hits : F.near).map(x => { let t = 0; for (const [id] of x[1] || []) { const it = index().by.get(String(id)); if (it) t += sumItem(it, a, b).rs; } return [x, t]; }); if (!q) L.sort((x, y) => y[1] - x[1]);
    el.innerHTML = `${say(`${esc(span(a, b))} ki bikri`)}<div class="rpn-ls">${L.slice(0, 200).map(([x, t]) => `<div class="rpn-r"><button type="button" class="rpn-h dy" data-irs-pick="${esc(x[0])}"><b>${esc(nxNm(x[0]))}</b><small>${num((x[1] || []).length)} items</small><em>${rs(t)}</em></button></div>`).join('')}</div>${L.length ? '' : waitHTML('Supplier nahi mila', 'Naam doosri tarah likh kar dekhein.')}`; return; }
  const R = supItems(S), sgx = (k, t, on) => `<button type="button" class="${on ? 'is-in' : ''}" data-irs-${k}="1">${t}</button>`;
  el.innerHTML = `<button type="button" class="rpn-bk" data-dlg-back="1" data-irs-back="1">‹ Suppliers</button><div class="rpn-box"><p><b>${esc(nxNm(S[0]))}</b></p>${kv([['Sale', rs(R.T)], ['Items', num(R.rows.length)], ['Biki', num(R.sold)]])}<div class="rpn-bt">${R.nO && ordOk() ? xBtn('data-irs-opdf="1"', `Order PDF (${num(R.nO)})`) : ''}${xBtn('data-irs-pdf="1"', 'Sale PDF')}</div>${ordOk() ? `<p class="s">${R.O.ok ? esc(oNote(R.O)) : `Order nahi bana, ${esc(R.O.why)}.`}</p>` : ''}<p class="s">Sale PDF ke khane</p><span class="rpn-sg">${sgx('sr', 'Sale rate', irs.sr)}${NF() ? sgx('pr', 'Khareed rate', irs.pr) : ''}${sgx('sk', 'Stock', irs.sk)}</span></div>
    <div class="rpn-box">${R.rows.map(supLine).join('')}</div>`;
}
function supPdf(order) {
  const S = (sup?.s || []).find(x => x[0] === irs.pick); if (!S) return; const R = supItems(S), n = esc(S[0]);
  if (order) { if (oNo(R.O)) return; const L = byNm(R.rows.filter(r => r.od > 0)); if (!L.length) { notice('Order mein koi item nahi'); return; } pdfGo(`<h1>Noor Traders - Order</h1><h2>${n}</h2><p>Tareekh ${esc(dtNow())} · ${num(L.length)} items</p>${oTb(L)}${EN}`, `Order ${S[0]} ${today()}`); return; }
  const pr = irs.pr && NF(); pdfGo(`<h1>Noor Traders</h1><h2>${n}</h2><p>Bikri ${esc(perTxt(R.a, R.b))} · ${num(R.rows.length)} items · Sale Rs ${num(R.T)}</p>${tbl(['#', 'Item', 'Bika', 'Sale Rs', ...(irs.sr ? ['Sale rate'] : []), ...(pr ? ['Khareed rate'] : []), ...(irs.sk ? ['Stock'] : [])], R.rows.map((r, i) => [i + 1, esc(r.name), r.q > 0 ? esc(fmtQty(r.q, r.pk, uOf(r.id))) : '-', r.rs ? num(r.rs) : '-', ...(irs.sr ? [r.sr ? rp(r.sr).slice(3) : '-'] : []), ...(pr ? [r.pr ? rp(r.pr).slice(3) : '-'] : []), ...(irs.sk ? [esc(saSk(r, r.sk))] : [])]))}${EN}`, `Supplier ${S[0]} ${R.a} se ${R.b}`);
}

// ---------- khirkiyan: item ki poori tafseel · ek din · hafte ka din ----------
function itemDlg(id) { openD(() => {
  const it = index().by.get(String(id)), e = stkMap().get(String(id)), [a, b] = range(); if (!it) { dlg(nxNm(e?.name || 'Item'), `<div class="rpn-box"><div class="rpn-l2 p0">${ringBox(id)}</div><p>3 mahine mein nahi bika.</p></div>`); return; }
  const s = sumItem(it, a, b), pk = Number(it.pk) || 0, bar = (n, t, x, act) => ({ n, s: t, a: x.rs, b: x.noCost ? null : x.pf, act }), w = wdSum(a, b, it), D = perDay(a, b, it).reverse(), pT = pkTxt(it);
  dlg(nxNm(it.n), `<div class="rpn-box"><p class="s">${esc(perTxt(a, b))}</p>${kv([['Sale', rs(s.rs)], ['Bika', esc(fmtQty(s.q, pk, uOf(id)))], NF() && ['Nafa', s.noCost ? 'khareed rate nahi' : `${rs(s.pf)} · ${pct(s.pf, s.rs)}%`, s.pf < 0 ? 'neg' : ''], s.q > 0 && ['Bika fi pc', rp(s.rs / s.q)], NF() && Number(it.c) > 0 && ['Khareed fi pc', rp(it.c)], pk > 1 && ['1 carton', num(pk) + ' pcs']])}<div class="rpn-l2 p0">${ringBox(id)}</div>${pT ? `<p>${pT}</p>` : ''}</div>
    ${gh('Har mahine')}${legend()}${bars(index().mons.slice().reverse().map(m => { const x = sumItem(it, m + '-01', `${m}-${p2(lastOf(m))}`); return bar(`${MON[+m.slice(5) - 1]} ${m.slice(0, 4)}`, fmtQty(x.q, pk, uOf(id)), x); }))}
    ${daysIn(a, b) >= 7 ? `${gh('Kis din zyada', 'ek din ki ausat')}${bars(WD_ORDER.filter(g => w[g].n).map(g => ({ n: DIN[g], a: w[g].rs / w[g].n })))}` : ''}
    ${gh('Roz ki sale', esc(span(a, b)))}${bars(D.slice(0, 62).map(x => ({ n: short(x.day), s: x.q ? fmtQty(x.q, pk, uOf(id)) : '', a: x.rs })))}`); }); }
const listD = (t, rows, T, note) => openD(() => dlg(t, `<p class="rpn-n">${num(rows.length)} items · ${rs(T.rs)}${NF() ? ` · nafa ${rs(T.pf)}` : ''}${note ? ' · ' + esc(note) : ''}</p><div class="rpn-ls">${rows.slice(0, 120).map(r => itemRow(r, { act: 'data-ir-item' })).join('')}</div>${rows.length ? '' : waitHTML('Is din koi sale nahi', 'Doosra din dekhein.')}`));
function dayDlg(d) { const r = agg(d, d); listD(`${short(d)}, ${dinNm(d)}`, r.rows.sort(SORT.rs), r.T, st.ws ? '' : 'wholesale ke baghair'); }
function wdDlg(g) {
  const [a, b] = range(), ds = dayList(a, b).filter(d => toDate(d).getDay() === g), M = new Map(), T = { rs: 0, pf: 0 };
  for (const d of ds) { const x = agg(d, d); T.rs += x.T.rs; T.pf += x.T.pf; for (const r of x.rows) { const o = M.get(r.it.i) || { it: r.it, q: 0, rs: 0, pf: 0, noCost: r.noCost }; o.q += r.q; o.rs += r.rs; o.pf += r.pf; M.set(r.it.i, o); } }
  listD(`${DIN[g]} ki items`, [...M.values()].sort(SORT.rs), T, `${ds.length} ${DIN[g]} jama`);
}

// ---------- PDF (khuli report ki) ----------
function pdfHTML(rep = st.rep) {
  const [a, b] = range(), { rows, T } = agg(a, b), nf = NF(), S = [], H = (t, x) => S.push(`<h2>${t}</h2>${x}`), r2 = (l, f) => l.map((r, i) => [i + 1, ...f(r)]);
  if (rep === 'items') { const L = rows.sort(SORT[sortK()]); S.push(tbl(['#', 'Item', 'Bika', 'Sale Rs', ...(nf ? ['Nafa Rs', 'Nafa %'] : [])], r2(L, r => [esc(nxNm(r.it.n)), esc(fmtQty(r.q, r.it.pk, uOf(r.it.i))), num(r.rs), ...(nf ? [r.noCost ? '-' : num(r.pf), r.noCost ? '-' : pct(r.pf, r.rs) + '%'] : [])]))); }
  if (rep === 'nafa' && nf) { const L = nfLists(rows), t = l => tbl(['#', 'Item', 'Bika', 'Sale Rs', 'Nafa Rs', '%'], r2(l, r => [esc(nxNm(r.it.n)), esc(fmtQty(r.q, r.it.pk, uOf(r.it.i))), num(r.rs), num(r.pf), pct(r.pf, r.rs) + '%'])); if (L.top.length) H('Nafa wali items', t(L.top)); if (L.loss.length) H('Ghaate wali items', t(L.loss)); if (L.none.length) H('Khareed rate nahi likha', tbl(['#', 'Item', 'Sale Rs'], r2(L.none, r => [esc(nxNm(r.it.n)), num(r.rs)]))); }
  if (rep === 'bills' && nf && nfState(a, b) === 'ok') { const B = nfBills(a, b), t = nfSum(B), ls = B.filter(x => x.nafa < 0 && x.sale > 0).sort((x, y) => x.nafa - y.nafa); S.push(`<p>Asal nafa Rs ${num(t.nafa)} (${pct(t.nafa, t.sale)}%) · sale Rs ${num(t.sale)} · ${num(t.n)} bill</p>`);
    H('Din ke hisaab se', tbl(['Din', 'Bill', 'Sale Rs', 'Nafa Rs', '%'], nfGroup(B, x => x.day).sort((x, y) => (x.k < y.k ? 1 : -1)).map(o => [esc(short(o.k)), num(o.n), num(o.sale), num(o.nafa), pct(o.nafa, o.sale) + '%']))); H('Party ke hisaab se', tbl(['#', 'Party', 'Bill', 'Sale Rs', 'Nafa Rs'], r2(nfParty(B).slice(0, 60), o => [esc(o.k), num(o.n), num(o.sale), num(o.nafa)]))); if (ls.length) H('Ghaate wale bill', tbl(['Bill', 'Din', 'Party', 'Sale Rs', 'Nafa Rs'], ls.slice(0, 60).map(x => ['#' + esc(noZ(x.no)), esc(short(x.day)) + ' ' + esc(clk(x.t)), esc(x.party || 'Cash'), num(x.sale), num(x.nafa)]))); }
  if (rep === 'comm') { const C = commAgg(a, b); if (C?.men.length) H(`Commission, kul Rs ${num(C.trs)}`, tbl(['Larka', 'Items (packet)', 'Packet', 'Rs'], C.men.map(m => [esc(m.name), [...m.items].map(([it, q]) => esc(cName(it)) + ' ' + num(q)).join(', '), num(m.q), num(m.rs)]))); }
  if (rep === 'trend') { const t = (h, L) => H(h, tbl(['Kab', 'Sale Rs', ...(nf ? ['Nafa Rs'] : [])], L.map(([n, x]) => [esc(n), num(x.rs), ...(nf ? [num(x.pf)] : [])]))); if (daysIn(a, b) > 7) t('Hafte ke hisaab se', wCut(a, b).map(([x, y]) => [span(x, y), agg(x, y).T])); t('Roz ki sale', perDay(a, b).reverse().map(x => [`${short(x.day)}, ${dinNm(x.day)}`, x])); }
  if (rep === 'pattern' && daysIn(a, b) >= 14) for (const [h, l, f] of patL(a, b)) H(esc(h), tbl(['#', 'Item', 'Kitna'], r2(l.slice(0, 15), x => [esc(nxNm(x.r.it.n)), esc(f(x))])));
  if (rep === 'stock') { const A = phAgg(); if (A) for (const [h, l] of [['60 din se nahi bika', A.dead], ['Zaroorat se zyada para', A.over]]) if (l.length) H(h, tbl(['#', 'Item', 'Stock', 'Kab se', ...(nf ? ['Paisa Rs'] : [])], r2(l.slice(0, 150), r => [esc(r.name), esc(fmtQty(r.q, r.pk, uOf(r.id))), esc(phTxt(r, A)), ...(nf ? [r.c ? num(r.rs) : '-'] : [])]))); }
  if (!S.length) return '';
  return `<h1>NOOR TRADERS</h1><h2>${esc(rep === 'items' ? 'Item Sale' : REP[rep] || 'Item Sale')}</h2><p>${rep === 'stock' ? 'Aaj tak' : `${esc(perTxt(a, b))} · ${rep === 'comm' ? 'commission' : `${st.ws ? 'wholesale samet' : 'wholesale ke baghair'}${rep === 'bills' ? '' : ` · Kul sale Rs ${num(T.rs)}`}${nf && rep !== 'bills' ? ` · nafa Rs ${num(T.pf)} (${pct(T.pf, T.rc)}%)` : ''}`}`}</p>${S.join('')}<p>${nf && !['bills', 'comm', 'pattern', 'stock'].includes(rep) ? 'Nafa abhi ke khareed rate se andaza hai. ' : ''}${esc(new Date().toLocaleString('en-PK'))}</p>`;
}
function pdf() { if (waiting) { notice('Report abhi poori nahi aayi'); return; } if (st.rep === 'godam' && gdOn()) { gdPdf(); return; } if (st.rep === 'supall' && saOn()) { saPdf(''); return; } const [a, b] = range(), h = pdfHTML(); if (h) pdfGo(h, st.rep === 'items' ? `Item Sale ${a} se ${b}` : st.rep === 'stock' ? `Phansa stock ${today()}` : `${REP[st.rep]} ${a} se ${b}`); else notice('Is report mein kuch nahi'); }

// ---------- screen ----------
const REP = { items: 'Items', nafa: 'Nafa', bills: 'Bills ka nafa', comm: 'Commission', trend: 'Kab kitni sale', pattern: 'Pattern', stock: 'Phansa stock', godam: 'Godam-wise', supall: 'Sab suppliers' };
const repOk = k => (k === 'nafa' || k === 'bills' ? NF() : k === 'stock' ? skOn() : k === 'godam' ? gdOn() : k === 'supall' ? saOn() : !!REP[k]), PHQ = { items: 'item dhoondo', godam: 'item dhoondo', supall: 'supplier ya item dhoondo' };
let waiting = false, dirty = false, hN = 0, sbK = '';
const seg = (key, t, ic, opts, cur) => `<div data-mn-seg="ir.${key}" data-mn-i="" data-mn-v="${ic}" data-mn-t="${t}" data-mn-g="Item Sale">${opts.map(([k, n]) => `<button type="button" class="${String(cur) === String(k) ? 'is-in' : ''}" data-ir-${key}="${esc(k)}">${esc(n)}</button>`).join('')}</div>`;
function menuHTML() {
  const r = st.rep, oc = ordOk() ? `<div data-mn-seg="ir.oc" data-mn-i="" data-mn-v="cart" data-mn-t="Order" data-mn-g="Item Sale"><button type="button" class="${irs.oc ? 'is-in' : ''}" data-irs-oc="1">Poore carton</button><button type="button" class="${irs.oc ? '' : 'is-in'}" data-irs-oc="0">Khule piece bhi</button></div>` : '';
  return `${seg('rep', 'Report', 'note', Object.entries(REP).filter(([k]) => repOk(k)), r)}${r === 'items' ? seg('sort', 'Tarteeb', 'list', SORTS.filter(([k]) => NF() || !NFK.includes(k)), sortK()) : r === 'godam' ? seg('gsort', 'Tarteeb', 'list', [['q', 'Zyada bika'], ['sk', 'Zyada stock'], ['od', 'Zyada order'], ['n', 'Naam A–Z']], st.gsort) + oc : r === 'supall' ? seg('sasort', 'Tarteeb', 'list', [['rs', 'Zyada sale'], ['od', 'Zyada order'], ['dm', 'Zyada demand'], ['n', 'Naam A–Z']], st.sasort) + seg('sadm', 'Kaun si items', 'tag', [['0', 'Sab items'], ['1', 'Sirf demand wali']], st.sadm ? '1' : '0') + oc : ''}
    ${r === 'stock' || r === 'godam' ? '' : seg('ws', 'Wholesale', 'box', [['1', 'Samet'], ['0', 'Ke baghair']], st.ws ? '1' : '0')}${canK('ir.sup') ? '<button type="button" data-ir-supo="1" data-mn="ir.supo" data-mn-i="" data-mn-v="cart" data-mn-t="Ek supplier ki sale" data-mn-s="us ki items, order aur PDF" data-mn-g="Item Sale">Supplier</button>' : ''}${r === 'godam' ? '<button type="button" data-ir-gpdf="1" data-mn="ir.gpdf" data-mn-i="" data-mn-v="copy" data-mn-t="Is godam ki list PDF" data-mn-g="Item Sale">List PDF</button>' : ''}`;
}
function haalTxt() {
  if (st.rep === 'stock') return { t: 'Aaj tak ka hisaab, tareekh ka asar nahi', w: false };
  const [a, b] = range(), C = cover(a, b), L = [], t = today(); let w = false; if (st.rep !== 'godam') L.push(st.ws ? 'Wholesale samet' : 'Wholesale ke baghair');
  if (C.before) { L.push(`data ${short(full.meta.days[0])} se hai`); } if (C.miss.length) { L.push(`${missTxt(C.miss)} ka data ${srvAll() ? 'PC se' : 'abhi'} nahi aaya`); w = true; } if (C.part) L.push(`${short(C.part)} ka din ${new Date(Number(full.meta.at)).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }).toLowerCase()} tak`);
  if (C.noAaj) L.push('aaj ka data abhi nahi aaya'); else if (b === t) { const fa = Number(full?.meta?.at) || 0, h = haal(Math.max(tdoc?.day === t ? Number(tdoc.at) || 0 : 0, fa && dayOf(new Date(fa)) === t ? fa : 0), todI?.c, 40); L.push(h.t); w = w || h.w; }
  return { t: L.join(' · ').replace(/^./, c => c.toUpperCase()), w };
}
function paintHaal() { const e = $('irHaal'); if (!e || waiting || ++hN % 10) return; const h = haalTxt(); if (e.textContent !== h.t) e.textContent = h.t; e.classList.toggle('w', h.w); }
const srvAll = () => srvM() && !!todI && !todI.c;   // server khud keh raha hai ke is se naya kuch nahi
function block(a, b) {   // hindse dikhane layaq hain? '' = haan, warna intezar ka HTML
  const C = cover(a, b), t = today(), aaj = tdoc?.day === t && !(a === t && b === t) ? '<button type="button" class="b2" data-rp-per="aaj">Aaj ki dekho</button>' : '';
  if (err === 'permission-denied') return waitHTML('Report nahi khuli', 'Is login ko ijazat nahi. Malik se kahein.');
  if (a === t && b === t && C.noAaj) return todI && !todI.c ? waitHTML('Aaj ka data abhi nahi aaya', 'Dukan ka PC chalu hone ke 10 minute mein khud aa jata hai.', '<button type="button" data-rp-per="kal">Kal ki dekho</button>') : waitHTML('Aaj ki sale aa rahi hai', late ? 'Aap ka net dheema hai.' : 'Bas do pal.', late ? AGAIN : '');
  if (!full?.meta && metaI && !metaI.c && !metaI.ok && C.miss.length) return waitHTML('PC se abhi report nahi aayi', 'Dukan ka PC chalu ho to ek ghante mein khud ban jati hai.', aaj || AGAIN);
  if (!C.miss.length && (C.got || !C.before)) return ''; if (C.before && !C.got && full?.meta) return waitHTML('In dino ka data nahi hai', `Report ${short(full.meta.days[0])} se shuru hoti hai.`, '<button type="button" data-rp-per="mon">Is mahina</button>');
  if (full?.meta && srvAll()) return '';   // PC us din band raha: baqi din theek, haal ki line laal
  if (st.force === a + b && full?.meta) return '';
  return waitHTML(`${esc(span(a, b))} ki report aa rahi hai`, late ? 'Aap ka net dheema hai, is liye der lag rahi hai. Adhoori raqam nahi dikhate.' : 'Bas do pal.', (late ? AGAIN + aaj + (full?.meta && C.got ? '<button type="button" class="b2" data-ir-force="1">Jo aaya hai dikhao</button>' : '') : ''));
}
let last = null;
let CD = { q: '', ids: new Set() };   // barcode likha / scan kiya: stock wali talash se item (naam mein hindse na milein tab)
async function codeFind(q) { CD = { q, ids: new Set() }; try { const L = await window.ntItemFind?.(q, 4); if (CD.q === q && L?.length) { CD.ids = new Set(L.map(x => String(x.id))); if (st.q.trim() === q) paint(); } } catch {} }
function itemsHTML(R) {
  const q = st.q.trim(), nf = NF() && NFK.includes(sortK()), row = r => itemRow(r, { nf });
  if (!q) { const L = R.rows.slice().sort(SORT[sortK()]), S = L.slice(0, st.lim); return S.length ? `<div class="rpn-ls">${S.map(row).join('')}</div>${more(L.length - S.length, 'more')}` : waitHTML('In dino mein koi sale nahi', 'Doosri tareekh chunein.', '<button type="button" data-rp-per="mon">Is mahina</button>'); }
  const sold = new Map(R.rows.map(r => [String(r.it.i), r])), L = R.rows.slice(), z = (i, n, pk, c) => L.push({ it: { i, n, pk, c, d: [] }, q: 0, rs: 0, pf: 0, noCost: !(c > 0) });
  for (const it of index().items) if (!sold.has(String(it.i))) z(it.i, it.n, it.pk, it.c); for (const [id, e] of stkMap()) if (!index().by.has(id)) z(id, e.name || '', e.pack, 0);
  const F = smartFind(L, q, r => r.it.n, r => 'ir' + r.it.i, 80), bc = CD.q === q ? L.filter(r => CD.ids.has(String(r.it.i))) : [], h = F.hits.length ? F.hits : bc; if (!h.length && /^\d{4,}$/.test(q) && CD.q !== q) codeFind(q); return `${h.length ? `<div class="rpn-ls">${h.map(row).join('')}</div>` : ''}${F.near.length ? `${gh('Shayad ye')}<div class="rpn-ls">${F.near.slice(0, 12).map(row).join('')}</div>` : ''}${h.length || F.near.length ? '' : waitHTML('Kuch nahi mila', 'Naam doosri tarah likh kar dekhein.')}`;
}
function goRep(k) { st.pk = ''; st.rep = repOk(k) ? k : 'items'; st.open = ''; st.q = ''; st.lim = 60; sbK = ''; paint(); window.scrollTo(0, 0); }
function paint() {
  const root = $('irRoot'); if (!root) return; if (P.isOpen()) { dirty = true; return; } dirty = false; const y = window.scrollY, r = st.rep = repOk(st.rep) ? st.rep : 'items', [a, b] = range();
  if (!$('irBody')) { sbK = ''; root.innerHTML = '<div class="rpn-top" id="irTop"></div><p class="rpn-st" id="irHaal"></p><div class="rpn-mn" id="irMn"></div><div id="irBar"></div><div class="rpn-sb" id="irSb" hidden></div><div id="irBody"></div>'; }
  const w = r === 'stock' ? '' : block(a, b), R = w || r === 'stock' ? null : agg(a, b), h = w ? { t: '', w: false } : haalTxt(); waiting = !!w; last = R; const nd = daysIn(a, b);
  const PA = r === 'stock' && NF() ? phAgg() : null, big = PA ? `<div><b>${rs(PA.D + PA.O)}</b><small>phansa paisa</small></div>` : r === 'bills' && !w && nfState(a, b) === 'ok' ? (T => `<div><b class="${T.nafa < 0 ? 'neg' : ''}">${rs(T.nafa)}</b><small>asal nafa · ${pct(T.nafa, T.sale)}%</small></div>`)(nfSum(nfBills(a, b))) : !R ? '<div></div>' : NF() ? `<button type="button" class="rpn-ks" data-ir-nafa="1" aria-label="Nafa dekho"><b>${rs(R.T.rs)}</b><small class="${R.T.pf < 0 ? 'neg' : ''}">nafa ${rs(R.T.pf)} · ${pct(R.T.pf, R.T.rc)}%</small></button>` : `<div><b>${rs(R.T.rs)}</b><small>${num(R.T.n)} items${nd > 1 ? ` · roz ${rs(R.T.rs / nd)}` : ''}</small></div>`;
  $('irTop').innerHTML = `<div class="rpn-bar">${r === 'stock' ? '<div class="l"><b>Aaj tak</b></div>' : P.chip()}${big}</div>${P.drop()}`;
  const H = $('irHaal'); H.textContent = h.t; H.hidden = !h.t; H.classList.toggle('w', h.w); $('irMn').innerHTML = menuHTML();
  $('irBar').innerHTML = r === 'items' ? '' : `<div class="rpn-bb"><button type="button" class="rpn-bk" data-ir-rep="items">‹ Items</button><b>${REP[r]}</b></div>`;
  const sb = $('irSb'), ph = w ? '' : PHQ[r] || ''; if (sbK !== ph + r) { sbK = ph + r; sb.hidden = !ph; sb.innerHTML = ph ? nxSearch({ attr: 'data-ir-q', ph, val: st.q }) : ''; }
  $('irBody').innerHTML = w || (r === 'nafa' ? nafaHTML(R, a, b) : r === 'bills' ? billsHTML(a, b) : r === 'comm' ? commHTML(a, b) : r === 'trend' ? trendHTML(a, b) : r === 'pattern' ? patternHTML(a, b) : r === 'stock' ? phHTML() : r === 'godam' ? gdHTML(a, b) : r === 'supall' ? saHTML() : itemsHTML(R));
  document.querySelectorAll('#irBody [data-ir-stk]').forEach(e => { e.__h = e.innerHTML; }); if (st.open && !root.querySelector('.rpn-r.is-in')) st.open = ''; if (Math.abs(window.scrollY - y) > 1) window.scrollTo(0, y);
}
let onKey = '';
export function renderIrep() {
  const ok = [NF(), saOn(), gdOn(), skOn(), canK('ir.sup')].join(); if ($('irRoot') && ok === onKey) { watch(); return; } onKey = ok;   // app har naye khate / stock par render() karti hai: khuli report, khuli line, likhai, tareekh ki list wahin rahe
  st.rep = 'items'; st.open = ''; st.q = ''; st.lim = 60; st.force = ''; waiting = true; watch();
  $('summary').innerHTML = '<div class="nx rpn ir-root" id="irRoot" data-sf-top></div>'; if ($('list')) $('list').innerHTML = '';
  $('actions').innerHTML = '<button type="button" class="got" data-ir-pdf="1">📄 PDF · WhatsApp</button>';
  paint(); pkStart(); dmStart(); if (canK('ir.sup') || saOn()) setTimeout(() => { supLoad().catch(() => {}); }, 1500);
}

// ---------- clicks ----------
const ACT = 'open nafa rep sort ws more nf bp ph trd wd day own nd nfre nb nbs nbm item bill bwd bw dback again force pdf supo cset cadd cdel gd gsort gopdf gpdf sasort sadm sapdf sask saprg saall saprt supre'.split(' '), SEL = ACT.map(k => `[data-ir-${k}]`).join(',');
document.addEventListener('click', e => {
  const t = e.target.closest?.(SEL); if (!t || !$('irRoot')) return; const g = k => t.getAttribute('data-ir-' + k), k = ACT.find(x => g(x) != null), v = g(k);
  switch (k) {
    case 'open': st.open = rowToggle('irRoot', t, v, st.open, () => openHTML(v)); document.querySelectorAll('.rpn-ox [data-ir-stk]').forEach(x => { x.__h = x.innerHTML; }); return;
    case 'nafa': goRep('nafa'); return; case 'rep': goRep(v); return; case 'pdf': pdf(); return;
    case 'sort': case 'gsort': case 'sasort': st[k] = v; break; case 'ws': st.ws = v === '1'; break; case 'sadm': st.sadm = v === '1'; break; case 'gd': st.gd = v; break;
    case 'more': st.lim += 100; paint(); return; case 'bp': st.bp = true; paint(); return; case 'nf': case 'ph': st[k] = v; st.phT = 1; st.lim = 60; paint(); return; case 'trd': st.trd = v; paint(); return;
    case 'own': { const [x, y] = v.split('|'), k = P.key(); P.own(x, y); st.pk = k === 'c' ? '' : k; return; } case 'day': dayDlg(v); return; case 'wd': wdDlg(Number(v)); return; case 'item': itemDlg(v); return; case 'dback': backD(); return;
    case 'bill': bwOpen(v); return; case 'bwd': if (BW) { BW.day = v; BW.op = ''; bwLoad(BW); } return; case 'bw': if (BW) BW.op = rowToggle('irBw', t, v, BW.op, () => billItems('w' + v)); return;
    case 'nd': nfOpen(v); return; case 'nfre': nfC.clear(); paint(); return; case 'nbs': NB.s = v; nbPaint(); return; case 'nbm': NB.lim += 150; nbPaint(); return;
    case 'nb': NB.op = rowToggle('irNb', t, v, NB.op, () => `<div data-ir-nbi="${esc(v)}">${billItems(v)}</div>`); if (NB.op) billLoad(v); return;
    case 'again': tries = 0; again(); return; case 'force': st.force = range().join(''); paint(); return; case 'supo': irs.pick = ''; irs.q = ''; supOpen(); return; case 'supre': sup = null; paint(); supPaint(); supLoad(true); return;
    case 'cset': commSet(); return; case 'cadd': { const it = index().by.get(v); if (it) { cq = ''; const q = document.querySelector('[data-ir-cq]'); if (q) q.value = ''; commSave({ ...commCfg, [v]: { r: 10, n: it.n } }, `${nxNm(it.n)}: Rs 10 fi packet`); } return; }
    case 'cdel': { if (!confirm(`${cName(v)} commission ki list se hatana hai?`)) return; const nx = { ...commCfg }; delete nx[v]; commSave(nx, 'Hata diya'); return; }
    case 'gopdf': gdPdf(true); return; case 'gpdf': gdPdf(); return; case 'sapdf': saPdf(v); return; case 'saall': saPdf(''); return; case 'sask': saPdf(v, true); return; case 'saprt': saThermal(''); return; case 'saprg': saThermal(v); return;
  }
  keep(); st.open = ''; st.lim = 60; paint();
});
document.addEventListener('click', e => {
  const t = e.target.closest?.('[data-irs-pick],[data-irs-back],[data-irs-sr],[data-irs-pr],[data-irs-sk],[data-irs-oc],[data-irs-pdf],[data-irs-opdf]'); if (!t || !$('irRoot')) return; const d = t.dataset;
  if (d.irsPick) { irs.pick = d.irsPick; supPaint(); const m = document.querySelector('#irDlg .nx-mid'); if (m) m.scrollTop = 0; } else if (d.irsBack) { irs.pick = ''; supPaint(); } else if (d.irsPdf) supPdf(); else if (d.irsOpdf) supPdf(true);
  else { if (d.irsOc != null) irs.oc = d.irsOc === '1' ? 1 : 0; else for (const k of ['Sr', 'Pr', 'Sk']) if (d['irs' + k]) irs[k.toLowerCase()] = irs[k.toLowerCase()] ? 0 : 1; irsKeep(); saMemo = null; supPaint(); paint(); }
});
let qT = 0; const wait = f => { clearTimeout(qT); qT = setTimeout(f, 160); };
document.addEventListener('input', e => {
  const t = e.target; if (!t?.matches || !$('irRoot')) return;
  if (t.matches('[data-ir-q]')) { st.q = t.value || ''; st.lim = 60; st.open = ''; wait(paint); } else if (t.matches('[data-ir-nbq]')) { if (NB) { NB.q = t.value || ''; NB.lim = 80; NB.op = ''; wait(nbPaint); } } else if (t.matches('[data-irs-q]')) { irs.q = t.value || ''; wait(supPaint); } else if (t.matches('[data-ir-cq]')) { cq = t.value || ''; wait(() => { const h = $('irCh'); if (h) h.innerHTML = commHits(); }); }
});
document.addEventListener('change', e => { const t = e.target; if (!t?.matches?.('[data-ir-crate]')) return; const id = t.dataset.irCrate, r = Math.round(Number(String(t.value).replace(/,/g, '')) * 100) / 100; if (!(r > 0)) { notice('Rate 0 se zyada likhein'); t.value = commCfg[id]?.r ?? ''; return; } if (r === cRate(id)) return; commSave({ ...commCfg, [id]: { ...(commCfg[id] || {}), r } }, `Rs ${numQ(r)} fi packet`); });
export const _irTest = { st, irs, range, cover, sumItem, agg, patterns, phAgg, oSt, saData, supItems, nfBills, nfSum, pdfHTML, mergeToday, fmtQty, pkKeys, setData: (f, t, k) => { full = f; tdoc = t || null; kdoc = k || null; remerge(); }, setInfo: (m, t) => { metaI = m; todI = t; }, setStock: f => { stockOf = f; stkAt = 0; }, setSup: s => { sup = s; saMemo = null; } };

// 🤖 agent ke hukum — item report (nafa / sale)
import { agentRegister } from './agent.js?v=2.609.0';
const need = () => { if (!data?.meta) throw Error('Report abhi PC se nahi aayi'); };
agentRegister([
  { name: 'nafa_report', read: true, desc: 'Item report: muddat (from/to YYYY-MM-DD, default aaj) ki sale, nafa (andaza), top items nafa ke hisaab se; wholesale ke saath/baghair.', params: { type: 'OBJECT', properties: { from: { type: 'STRING' }, to: { type: 'STRING' }, top: { type: 'INTEGER' }, wholesale: { type: 'BOOLEAN' } } },
    run({ from, to, top, wholesale }) { need(); if (!NF()) throw Error('Nafa ki ijazat nahi'); const w = st.ws; if (wholesale != null) st.ws = !!wholesale; try { const a = isDay(from) ? from : index().days.slice(-1)[0], b = isDay(to) ? to : a, { rows, T } = agg(a, b), L = rows.filter(r => !r.noCost).sort((x, y) => y.pf - x.pf);
        return { from: a, to: b, wholesale: st.ws ? 'saath' : 'baghair', sale_rs: Math.round(T.rs), nafa_rs: Math.round(T.pf), nafa_pct: pct(T.pf, T.rc), items: T.n, top: L.slice(0, Math.min(40, Number(top) || 10)).map(r => ({ item_id: String(r.it.i), name: r.it.n, bika_rs: Math.round(r.rs), nafa_rs: Math.round(r.pf), pct: pct(r.pf, r.rs), qty: r.q })), minus: L.filter(r => r.pf < 0).slice(0, 10).map(r => ({ name: r.it.n, nafa_rs: Math.round(r.pf) })) }; } finally { st.ws = w; } } },
  { name: 'item_sale', read: true, desc: 'Ek item ki muddat mein bikri (ginti, Rs, nafa).', params: { type: 'OBJECT', properties: { item: { type: 'STRING' }, from: { type: 'STRING' }, to: { type: 'STRING' } }, required: ['item'] },
    run({ item, from, to }) { need(); const L = smartFind(index().items, String(item), x => x.n, x => 'ir' + x.i, 5).hits; if (!L.length) throw Error('Item "' + item + '" report mein nahi'); const D = index().days, a = isDay(from) ? from : D[0], b = isDay(to) ? to : D[D.length - 1];
      return { from: a, to: b, list: L.map(it => { const s = sumItem(it, a, b); return { name: it.n, qty: s.q, bika_rs: Math.round(s.rs), nafa_rs: s.noCost || !NF() ? null : Math.round(s.pf) }; }) }; } },
  { name: 'nafa_pdf', icon: '📄', label: 'Nafa PDF', desc: 'Item-war nafa ki PDF (kholo / WhatsApp).', params: { type: 'OBJECT', properties: {} }, summary() { need(); return 'Nafa PDF'; }, run() { need(); if (!NF()) throw Error('Nafa ki ijazat nahi'); const [a, b] = range(); pdfGo(pdfHTML('nafa'), `Item Nafa ${a} se ${b}`); return 'PDF khul gayi'; } },
  { name: 'sale_report_pdf', icon: '📄', label: 'Item sale PDF', desc: 'Item report (sale) ki PDF.', params: { type: 'OBJECT', properties: {} }, summary() { need(); return 'Item sale ki PDF'; }, run() { need(); const [a, b] = range(); pdfGo(pdfHTML('items'), `Item Sale ${a} se ${b}`); return 'PDF khul gayi'; } },
]);
