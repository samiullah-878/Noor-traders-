// bill-quick.js — v1.3 (2026-12-29, app v2.610.0: Baqi mein sirf waqai khule bill; v1.2 = v2.606.0; v1.1 = v2.603.0 patli line; v1.0 = v2.602.0) ⚡ BILL CHECK JALDI (malik 28 Dec: "bill checking ka kaam mere liye asaan ho aur main jaldi se kar sakoon"
//   -> do tasveerein -> "dono bana do, one for mobile or 2 for pc, or three dot ke andar change ka option ho" · "tasveer 2 mein percentage ke chips nahi, aur new purchase yahan se bhi lagayi ja sake").
//   POS Purchase screen (purchase.js) ke upar ek patli parat. Bill ki table, rate, khata, save(), post ka raasta WAHI — yahan sirf:
//   (1) shak(): kaun si line laal aur KYUN (pichhla rate = PC bill-prev.js posStats/billPrev) — khaali hisaab, AI NAHI. "Shak nahi mila" ka matlab "bill sahi hai" NAHI.
//   (2) "Theek hai · Post": agla bill foran, post peeche — 5 s 'Rok do', phir PC. v2.606.0: badlaav (rate / tadad / hataya item) bhi usi 5 s ke BAAD jata hai — Rok do = wohi bill, wohi badlaav wapas screen par (j.send / j.back, j.un = abhi nahi gaya). Post se pehle bill dobara parha jata hai (beech mein badla = post NAHI). Khud kuch post nahi hota.
//   (3) baqi bills ki list + bill ki tasveer (PC par daayein-baayein, tang khirki / phone par chip ke neeche).
//   Nazara: sam-bq-view  '1' sirf bill (phone ka default) · '2' list + bill + tasveer (PC ka default) · '0' purani. Is phone / PC par.
//   Naya kaam jorna ho: naya shak = shak() mein ek sharat (wajah saada lafzon mein), bill ka naya nishan = billShak().
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const r2 = n => Math.round((Number(n) || 0) * 100) / 100;
const num = n => (Number(n) || 0).toLocaleString('en-US', { maximumFractionDigits: 2 });
const ls = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch {} return null; };
const HOLD = 5000, nap = ms => new Promise(r => setTimeout(r, ms)), OK_KEY = 'sam-bq-ok', Q_KEY = 'sam-bq-q';
let C = null;      // purchase.js ka rishta (bqSetup)

// ---------- nazara ----------
export const bqWideW = () => { try { return window.innerWidth >= 1100; } catch { return false; } };
export const bqView = () => { const v = ls('sam-bq-view'); return v === '0' || v === '1' || v === '2' ? v : bqWideW() ? '2' : '1'; };
export const bqCheckOnly = () => ls('sam-bq-chk') === '1';
const may = () => { try { return !!C && (C.owner() || (typeof window.ntCan === 'function' && !!window.ntCan('pur.check'))); } catch { return false; } };
export const bqOn = () => bqView() !== '0' && may();
export const bqPanels = () => bqOn() && bqView() === '2' && bqWideW();
export const bqPane = () => { try { return bqPanels() && window.innerWidth >= 1560; } catch { return false; } };   // daayein tasveer ka apna khana
// v2.603.0 (malik: "qaida parhi hoti to pata chalta screen par ek time mein kitne chips aate hain, kam az kam 6-7"): phone / tang khirki par khule bill ki har item 2 PATLI LINE, dabao = wahin poori khule (ek waqt ek)
export const bqSlim = () => bqOn() && !bqWideW() && !!C?.cur();
const emW = t => { let n = 0; for (const c of String(t)) n += /\d/.test(c) ? 0.64 : /[,.]/.test(c) ? 0.28 : /[-−]/.test(c) ? 0.42 : c === '%' ? 0.92 : 0.8; return n; };   // likhai ki chaurai (em) — bari raqam par likhai khud chhoti, kabhi kati nahi
export const bqPrev = id => { const p = prevOf(C?.cur()?.pid)?.get(String(id)); return p ? Number(p[0]) || 0 : 0; };   // is item ki pichhli khareed (PC billPrev)
export const bqPvText = id => { const m = prevOf(C?.cur()?.pid); if (!m) return ''; const v = bqPrev(id); return v > 0 ? 'pichhli khareed ' + num(v) : 'pehli dafa, pichhla rate nahi'; };   // khuli line mein (PC ka data der se aaye to bqPaint khud bharta hai)
const FMIN = 13;   // v2.606.0: likhai is se chhoti kabhi nahi — jagah na bane to R (parchoon) apni agli line par
export function bqLine(i) {   // band line: number · naam · tadad (2 ctn ×48) · raqam / Kh · W · R (carton · piece). W ka % HAR rate ke saath apna (carton ka alag, piece ka alag; barabar ho to ek); R ka % khuli line mein, sirf nuqsan ho to yahan bhi
  const x = C.line(i); if (!x) return '';
  const pr = bqPrev(x.id), up = pr > 0 && x.c > 0 ? Math.round((x.c / pr - 1) * 1000) / 10 : 0, g1 = n => String(Math.abs(n) >= 10 ? Math.round(n) : n).replace('-', '−') + '%', v = n => n > 0 ? num(n) : '—';
  const nf = (a, b) => a == null || b == null || Math.abs(a - b) < 0.35 ? ['', b ?? a ?? ''] : [a, b], loss = (a, b) => a < 0 || b < 0;
  const mk = (k, lab, a, b, pa, pb) => ({ k, lab, a: x.pk ? v(a) : '', b: v(b), pa, pb });
  const K = mk('k', 'Kh', x.cc, x.c, '', x.eff ? '→' + num(x.eff) : Math.abs(up) >= 0.5 && !S.get(i)?.hot.includes('c') ? (up > 0 ? '▲' : '▼') + g1(Math.abs(up)) : ''), W = mk('w', 'W', x.wc, x.w, ...nf(x.nwc, x.nw)), R = mk('r', 'R', x.rc, x.r, ...(loss(x.nrc, x.nr) ? nf(x.nrc, x.nr) : ['', ''])), L = [K, W, R];
  const pt = p => p === '' ? '' : typeof p === 'number' ? g1(p) : p, room = Math.max(240, ($('list')?.clientWidth || 380) - 50), need = A => A.reduce((n, y) => n + 0.88 * emW(y.lab) + 0.3 + emW(y.b) + (y.a ? 0.9 + emW(y.a) : 0) + [y.pa, y.pb].reduce((m, p) => m + (p === '' ? 0 : 0.3 + 0.92 * emW(pt(p))), 0), 0), tang = () => room / need(L) < FMIN;
  const all0 = [K.pb, W.pa, W.pb]; let own = '';
  if (tang() && !x.eff && K.pb) K.pb = K.pb[0];   // jagah kam: pehle khareed ka farq sirf teer, phir W ka % (khuli line mein hai); nuqsan kabhi nahi hatta
  if (tang() && !loss(W.pa || 0, W.pb || 0)) W.pa = W.pb = '';
  if (tang()) { [K.pb, W.pa, W.pb] = all0; own = ' own'; }   // phir bhi na bane: sab poora, R apni line par
  const fs = Math.max(own ? 11.6 : FMIN, Math.min(14, room / need(own ? [K, W] : L))), no = t => t === '—' ? ' class="bad"' : '', em = (p, y) => p === '' ? '' : `<em class="${p < 0 || (y === K && up > 0 && !x.eff) ? 'neg' : ''}">${pt(p)}</em>`;
  return `<span class="t"><i>${i + 1}</i><b>${esc(x.name)}${x.g ? `<small class="${x.g === '?' ? 'bad' : ''}">🏬 ${esc(x.g === '?' ? 'Godam?' : x.g)}</small>` : ''}</b><u>${esc(x.q).replace(/×\d+/, '<small>$&</small>')}</u><strong>${num(x.amt)}</strong></span><span class="z${own}" style="font-size:${Math.floor(fs * 10) / 10}px">${L.map(y => `<span class="${y.k}"><i>${y.lab}</i>${y.a ? `<b${no(y.a)}>${y.a}</b>${em(y.pa, y)}<u${no(y.b)}>${y.b}</u>` : `<b${no(y.b)}>${y.b}</b>`}${em(y.pb, y)}</span>`).join('')}</span>`;
}
const midW = () => bqPanels() && !bqPane();   // 1100-1560: tasveer 📄 dabane par baayein list ki jagah (table chhoti nahi hoti)
const small = () => { try { return window.innerWidth < 700; } catch { return false; } };
const canPost = () => !!(C?.owner() && typeof window.ntPostWait === 'function') && !bqCheckOnly();

// ---------- (1) shak ----------
// rows [{id, name, qty, c khareed fi piece, w, wc (fi carton), r, rc, pk}] · prev Map itemId -> [rate, W3, WS, din]
const same = (a, b) => Math.abs((Number(a) || 0) - (Number(b) || 0)) < 0.011;
const okMap = () => { try { return JSON.parse(ls(OK_KEY) || '{}') || {}; } catch { return {}; } };
const okId = x => [x.id, r2(x.c), r2(x.w), r2(x.r)].join('|');
export function shak(rows, prev, ok = {}) {
  const out = new Map(), seen = new Map();
  rows.forEach((x, i) => {
    const why = [], hot = new Set(), c = Number(x.c) || 0, w = Number(x.w) || 0, r = Number(x.r) || 0, pk = Number(x.pk) > 1 ? Number(x.pk) : 0;
    const p = prev && prev.get(String(x.id)), pr = p ? Number(p[0]) || 0 : 0, pw = p ? Number(p[2]) || Number(p[1]) || 0 : 0;
    const say = (t, ...h) => { why.push(t); h.forEach(k => hot.add(k)); };
    if (!(Number(x.qty) > 0)) say('Tadad khali hai.', 'q');
    if (!(c > 0)) say('Khareed ka rate khali hai.', 'c');
    else {
      const up = pr > 0 ? c / pr - 1 : 0, sameW = pw > 0 && w > 0 && same(w, pw);
      if (w > 0 && w < c - 0.005) {
        if (up > 0.004 && w >= pr) say(`Khareed pichhli dafa <b>${num(pr)}</b> thi, ab <b>${num(c)}</b>. Wholesale ${sameW ? 'wahi ' : ''}<b>${num(w)}</b>, yani ghaata.`, 'c', 'w');
        else say(`Wholesale <b>${num(w)}</b>, khareed <b>${num(c)}</b> se kam.`, 'w');
      } else if (pk && Number(x.wc) > 0 && Number(x.wc) < c * pk - 1) say(`Wholesale carton <b>${num(x.wc)}</b>, khareed <b>${num(r2(c * pk))}</b> se kam.`, 'wc');
      if (r > 0 && r < c - 0.005) say(`Parchoon <b>${num(r)}</b>, khareed <b>${num(c)}</b> se kam.`, 'r');
      else if (pk && Number(x.rc) > 0 && Number(x.rc) < c * pk - 1) say(`Parchoon carton <b>${num(x.rc)}</b>, khareed <b>${num(r2(c * pk))}</b> se kam.`, 'rc');
      if (pr > 0 && pk && c >= pr * 1.25 && Math.abs(c / (pr * pk) - 1) < 0.12) say(`Khareed <b>${num(c)}</b>, pichhli dafa <b>${num(pr)}</b> thi. Carton ka rate piece mein to nahi?`, 'c');
      else if (pr > 0 && pk && c <= pr * 0.9 && Math.abs(c * pk / pr - 1) < 0.12) say(`Khareed <b>${num(c)}</b>, pichhli dafa <b>${num(pr)}</b> thi. Piece ka rate carton mein to nahi?`, 'c');
      else if (pr > 0 && c >= pr * 1.25) say(`Khareed <b>${num(pr)}</b> se <b>${num(c)}</b> hui, ${Math.round(up * 100)}% zyada.`, 'c');
      else if (pr > 0 && c <= pr * 0.9) say(`Khareed <b>${num(pr)}</b> se <b>${num(c)}</b> hui, ${Math.round(-up * 100)}% kam.`, 'c');
      else if (pr > 0 && !why.length && w >= c && up >= 0.01 && w / c - 1 < 0.009) say(`Khareed <b>${num(pr)}</b> se <b>${num(c)}</b> hui, wholesale <b>${num(w)}</b> par nafa sirf <b>${Math.round((w / c - 1) * 1000) / 10}%</b>.`, 'c', 'w');   // POS purchase bill mein wholesale likha nahi hota (PC ne dekha) — is liye 'wahi hai ya badla' nahi, bacha hua nafa dekhte hain
      else if (pr > 0 && up >= 0.03 && sameW && !why.length) say(`Khareed <b>${num(pr)}</b> se <b>${num(c)}</b> hui, wholesale wahi <b>${num(w)}</b>.`, 'c', 'w');
      const k = x.id + '|' + r2(c) + '|' + (x.g || 0); if (seen.has(k)) say(`Yehi item line ${seen.get(k) + 1} par bhi hai, isi rate par.`, 'q'); else seen.set(k, i);
    }
    const o = x.o, far = (a, b) => a > 0 && b > 0 && (a >= b * 5 || a <= b / 5), T = n => pk && Number.isInteger(r2(n / pk)) && Number.isInteger(r2((o?.q || 0) / pk)) ? num(r2(n / pk)) + ' carton' : num(n) + ' pcs';   // v2.606.0: haath se 5 guna / panchwan hissa = hindsa zyada ya kam lag gaya (132 -> 1320), khareed se upar ho tab bhi
    const F = o ? [['q', 'Tadad', Number(x.qty) || 0, o.q], ['c', 'Khareed', c, o.c], ['w', 'Wholesale', w, o.w], ['wc', 'Wholesale carton', Number(x.wc) || 0, o.wc], ['r', 'Parchoon', r, o.r], ['rc', 'Parchoon carton', Number(x.rc) || 0, o.rc]].filter(y => far(y[2], y[3]) && !hot.has(y[0])) : [];
    for (const y of F) say(y[0] === 'q' ? `Tadad <b>${T(y[2])}</b> likhi, bill mein <b>${T(y[3])}</b> thi.` : `${y[1]} <b>${num(y[2])}</b> likha, pehle <b>${num(r2(y[3]))}</b> tha.`, y[0]);
    const key = okId(x) + (F.length ? '|h' + [x.qty, x.wc, x.rc].map(r2).join(',') : '');
    if (why.length && !ok[key]) out.set(i, { why: why.slice(0, 2).join(' '), hot: [...hot], key, name: x.name });
  });
  return out;
}
// poore bill ka nishan: larke ki likhi raqam, wohi supplier + wohi raqam 3 din mein. x = window.ntBillX wali line
export function billShak(id, rs, x, all, list) {
  const o = [], me = all.find(r => r.id === id);
  if (x && x.amt > 0) { const d = r2(rs - x.amt), ch = x.cash && d >= 0 && d <= rs * 0.025; if (Math.abs(d) >= 10 && !ch) o.push({ k: 'larka', t: `Larke ne <b>${num(x.amt)}</b> likha`, s: `farq ${num(Math.abs(d))}` }); }
  if (me) { const t0 = Date.parse(me.date), D = (list || all).find(r => r.id !== id && r.partyId === me.partyId && Math.abs((Number(r.rs) || 0) - rs) < 1 && Math.abs(Date.parse(r.date) - t0) <= 3 * 864e5 && Number(r.posStatus) !== 3); if (D) o.push({ k: 'dohra', t: `Itni hi raqam ka <b>Bill ${Number(D.billNo) || D.billNo}</b> bhi`, s: '' }); }
  return o;
}

// ---------- data ----------
let prevs = null, prevAt = 0, prevStop = null;
const PM = new Map();
function prevOf(pid) {   // {purchaseId: [[id, rate, W3, WS, din]]} -> Map
  const L = prevs && prevs[String(pid)]; if (!L) return null;
  let m = PM.get(L); if (!m) { m = new Map(L.map(a => [String(a[0]), a.slice(1)])); if (PM.size > 60) PM.clear(); PM.set(L, m); }
  return m;
}
function watchPrev() {
  if (prevStop || !C?.cloud?.listenBillPrev) return;
  prevStop = C.cloud.listenBillPrev(d => { prevs = d && d.m ? d.m : prevs; prevAt = d ? d.at : prevAt; cnt.clear(); soon(); void clean(); }) || (() => {});
}
const cache = new Map();   // id -> {b, t}  (posBills, sirf memory)
export function bqBill(id) { const x = cache.get(id); return x && Date.now() - x.t < 10 * 60000 ? x.b : null; }
export function bqKeep(id, b) { if (!b) return; ckAt.set(id, Date.now()); if (billDone(b) && !bqReop(id)) hid.add(id); else hid.delete(id); cache.set(id, { b, t: Date.now() }); cnt.delete(id); if (cache.size > 80) cache.delete(cache.keys().next().value); }
export function bqDrop(id) { cache.delete(id); cnt.delete(id); }
// v2.610.0 (malik: 'jo bill post hai wo un-post dikha raha hai'): khate ka nishan der se / ghalat ho to bhi POS mein post (2) / cancel (3) ho chuka bill Baqi mein nahi.
//   PC ki khuli list (billPrev = sirf un-posted) mein jo bill NAHI, un ka asal haal posBills se — sab saath, phir EK dafa hatao (lines ek ek kar ke khiskein to ungli ghalat bill par).
//   Sirf billPrev dekh kar kabhi nahi hatate (PC ruka ho to naya bill gum ho jata). Shak ho to bill nazar aata rahe.
const hid = new Set(), ckAt = new Map(), reop = new Map();   // hid = POS mein ho chuke · ckAt = kab dekha · reop = abhi unpost hua (3 min: POS ka purana haal na mano)
const billDone = b => [2, 3].includes(Number(b?.docStatus ?? b?.status));
export const bqReop = id => Date.now() - (reop.get(id) || 0) < 180000;
let clBusy = false, movedAt = 0;
async function clean() {
  if (clBusy || !C || !prevs || !bqOn() || !onScreen()) return;
  const IN = new Set(khule().map(r => r.id)), gap = id => hid.has(id) ? (IN.has(id) ? 90000 : 600000) : IN.has(id) ? 300000 : 1800000;   // chune hue dinon ke bill jaldi, purane kam (reads)
  const L = khule('0').filter(r => ckAt.get(r.id) !== -1 && Date.now() - (ckAt.get(r.id) || 0) > gap(r.id) && (hid.has(r.id) || !inPrev(r.id))).sort((a, b) => String(b.date).localeCompare(String(a.date))).slice(0, 40); if (!L.length) return;   // chhupaya hua bill bhi 90 s baad dobara dekha jata hai: POS mein phir khul gaya ho to wapas list mein
  clBusy = true; const n0 = hid.size, was = baqi().length;
  const late = id => b => { if (b && ckAt.get(id) === -1) { bqKeep(id, b); soon(); } };
  try { const P = L.map(r => C.cloud.purchaseBill(r.id).catch(() => null)), R = await Promise.all(P.map(p => Promise.race([p, nap(8000)]))); L.forEach((r, i) => { if (R[i]) bqKeep(r.id, R[i]); else { ckAt.set(r.id, -1); void P[i].then(late(r.id)); setTimeout(() => { if (ckAt.get(r.id) === -1) ckAt.set(r.id, Date.now() - 240000); }, 30000); } }); } finally { clBusy = false; }
  if (hid.size !== n0 || baqi().length !== was) { xAt = 0; soon(); }
}
let pfBusy = false;
async function prefetch() {   // pehle agle 3, phir list ke baqi (tang khirki / phone: sirf 3, list khule to sab)
  if (pfBusy || !C) return; pfBusy = true;
  try {
    await clean();
    for (let g = 0; g < 45; g++) {
      if (!onScreen()) break;
      const L = baqi(), cur = C.cur(), i = L.findIndex(r => r.id === cur?.id), ord = [...L.slice(i + 1), ...L.slice(0, Math.max(0, i + 1))], lim = bqPanels() || dropOpen ? 40 : 3;
      const nx = ord.slice(0, lim).find(r => !bqBill(r.id) && !miss.has(r.id)); if (!nx) break;
      const b = await C.cloud.purchaseBill(nx.id).catch(() => null);
      if (b) bqKeep(nx.id, b); else miss.set(nx.id, 'tafseel nahi');
      paintSide(); await new Promise(r => setTimeout(r, 60));
    }
  } finally { pfBusy = false; }
}
const miss = new Map(), cnt = new Map();
const noPrev = (rows, pid) => { const m = prevOf(pid); return m ? rows.filter(x => !(Number(m.get(String(x.id))?.[0]) > 0)).length : -1; };   // v2.606.0: -1 = is bill ka pichhla rate PC se aaya hi nahi · N = itni items pehli dafa
export function bqMiss(id, why) { miss.set(id, String(why || 'khul nahi saka').slice(0, 60)); paintSide(); }
let xAt = 0, xM = new Map();
function xOf(id) { if (Date.now() - xAt > 4000 || !xM.has(id)) { xAt = Date.now(); try { xM = window.ntBillX ? window.ntBillX(baqi().map(r => r.id).concat(C.cur()?.id || [])) : new Map(); } catch { xM = new Map(); } } return xM.get(id) || null; }
function countOf(r) {   // list ki ginti {n shak, np pichhla rate nahi}: null = abhi pata nahi
  const b = bqBill(r.id); if (!b) return null;
  if (cnt.has(r.id)) return cnt.get(r.id);
  let n = null; try { const L = C.rowsOf(b); if (L) n = { n: shak(L, prevOf(b.purchaseId), okMap()).size + billShak(r.id, Number(r.rs) || 0, xOf(r.id), all()).length, np: noPrev(L, b.purchaseId) }; } catch (e) { console.warn('bq ginti', e); }
  if (n != null) cnt.set(r.id, n); return n;
}

// ---------- baqi bills ----------
let aAt = 0, aL = [];
const wasP = new Map();   // bill -> posted tha? Posted se khula hua (kisi ne bhi Unpost kiya) = yaad saaf, bill foran list mein wapas
const all = () => { if (Date.now() - aAt > 700) { aAt = Date.now(); aL = C.bills(); for (const r of aL) { const p = !!r.posted; if (wasP.get(r.id) === true && !p) { reop.set(r.id, Date.now()); hid.delete(r.id); bqDrop(r.id); } if (wasP.get(r.id) !== p) wasP.set(r.id, p); } postSeen(); } return aL; };
function postSeen() {   // 'Theek hai' se post hua bill khate mein bhi posted nazar aa gaya (j.p2), us ke baad kahin se bhi Unpost hua = hamari 'ho gaya' wali yaad bhi khatam, warna bill list se gum rehta
  let ch = false; for (const j of Q) if (j.st === 'ok' && j.post) { const r = aL.find(x => x.id === j.id); if (r?.posted) { if (!j.p2) { j.p2 = 1; ch = true; } } else if (r && j.p2) { j.st = 'un'; ch = true; } }
  if (ch) save();
}
const nOf = v => { const n = Number(String(v || '').replace(/\D/g, '')); return n > 0 ? n : 0; };
const dayS = d => { const x = new Date(d), p = n => String(n).padStart(2, '0'); return `${x.getFullYear()}-${p(x.getMonth() + 1)}-${p(x.getDate())}`; };
const RNG = [['1', 'Aaj'], ['7', '7 din'], ['15', '15 din'], ['31', 'Mahina'], ['0', 'Sab']];
const rng = () => { const v = ls('sam-bq-d'); return RNG.some(x => x[0] === v) ? v : '15'; };
export const bqSkip = id => { const j = Q.find(x => x.id === id && x.st !== 'un' && x.st !== 'bad' && x.st !== 'stop' && !(x.st === 'ok' && !x.post && canPost())); return !!j; };   // post ho chuka / ho raha = ‹ › aur list mein nahi
const chkOnly = () => !canPost();
function khule(k) {   // khate ke hisaab se khule (hid nahi dekha) · k '0' = sab din
  if (!C) return []; const own = C.owner(), t = dayS(Date.now()), d = Number(k ?? rng()), from = d ? dayS(Date.now() - (d - 1) * 864e5) : '';
  return all().filter(r => !r.posted && Number(r.posStatus) !== 3 && nOf(r.billNo) && !bqSkip(r.id) && (own ? !from || r.date >= from : r.date === t) && !(chkOnly() && r.chk)).sort((a, b) => nOf(a.billNo) - nOf(b.billNo));
}
const baqi = () => khule().filter(r => !hid.has(r.id));
const inPrev = id => !!(prevs && prevs[String(id).replace(/^pos-/, '')]);
export function bqOld() { if (!C || !C.owner() || !Number(rng())) return 0; const S = new Set(khule().map(r => r.id)); return khule('0').filter(r => !S.has(r.id) && !hid.has(r.id) && (inPrev(r.id) || ckAt.get(r.id) > 0)).length; }   // chune hue dinon se PURANE khule bill (chup-chaap gum na hon)
export const bqFirst = () => { const c = C.cur()?.id; return baqi().find(r => r.id !== c && !miss.has(r.id)) || null; };
export const bqIn = r => !(chkOnly() && r.chk) && !bqSkip(r.id) && !hid.has(r.id) && !miss.has(r.id) && (!C.owner() || !Number(rng()) || r.date >= dayS(Date.now() - (Number(rng()) - 1) * 864e5));   // ‹ › aur 'agla' = wohi bill jo list mein hain
const dayT = d => { const t = Date.now(); return d === dayS(t) ? 'Aaj' : d === dayS(t - 864e5) ? 'Kal' : new Date(d + 'T12:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }); };

// ---------- (2) post peeche ----------
let Q = [];
const save = () => { try { sessionStorage.setItem(Q_KEY, JSON.stringify(Q.slice(-60).map(({ tm, rn, ...j }) => j))); } catch {} };
const live = j => ['hold', 'upd', 'post'].includes(j.st);
try { Q = (JSON.parse(sessionStorage.getItem(Q_KEY) || '[]') || []).filter(j => j && j.id && Date.now() - (j.at || 0) < 20 * 3600e3); for (const j of Q) if (j.un) { j.st = 'bad'; j.un = 0; j.app = ''; j.lost = 1; j.why = 'app band / refresh hui, aap ka badlaav POS mein nahi gaya. Kholo, dobara likhein'; } else if (live(j)) { const s = j.st; j.st = 'bad'; j.why = s === 'post' ? 'app band / refresh hui, PC ka jawab nahi mila' : 'app band / refresh hui, post nahi bheja'; } } catch { Q = []; }
let chain = Promise.resolve();
const mark = (j, st, why = '') => { j.st = st; j.why = why; save(); soon(); if (st === 'bad' && !onScreen()) C.notice(`✕ Bill ${j.no} post nahi hua: ${why}`); };
export function bqPush(j) {   // {id, pid, no, party, partyId, rs, stamp, app (save ki id) , post}
  const o = Q.find(x => x.id === j.id && x.st === 'hold'); if (o) stops.get(o.id)?.();   // wohi bill dobara = pehla ruka hua kaam khatam (do update + do post nahi)
  Q = Q.filter(x => x.id !== j.id); const J = { ...j, at: Date.now(), post: j.post ?? canPost() }; Q.push(J); void runJob(J); return J;
}
async function runJob(j) {
  if (j.post || j.un) { mark(j, 'hold'); await new Promise(res => { j.go = 1; j.tm = setTimeout(res, HOLD); j.sf = () => { clearTimeout(j.tm); res('stop'); }; stops.set(j.id, j.sf); }).then(v => { if (v === 'stop') j.stop = 1; }); if (stops.get(j.id) === j.sf) stops.delete(j.id); if (j.stop) return; }
  if (j.app && !j.updOk) {
    if (j.un) { const er = await sendJob(j); if (er) { mark(j, 'bad', 'badlaav PC tak nahi gaya: ' + er); return; } }
    mark(j, 'upd'); const u = await C.waitApp(j.app, 180000);
    if (!u.ok) { mark(j, 'bad', u.late ? 'PC ne 3 minute mein update nahi kiya' : String(u.why || 'update nahi hua')); return; }
    j.updOk = u.doneAt || Date.now(); bqDrop(j.id); if (u.rateError) j.warn = 'rate nahi lage: ' + u.rateError;
  } else if (!j.app) {   // kuch badla nahi — bhejne se pehle dekho bill wahi hai jo malik ne dekha
    mark(j, 'upd'); const b = await C.cloud.purchaseBill(j.id).catch(() => null), s = Number(b?.docStatus ?? b?.status);
    if (s === 2) { if (await chk(j)) mark(j, 'ok'); return; }
    if (s === 3) { mark(j, 'bad', 'POS mein cancel ho chuka'); return; }
    if (!b || String(b.stamp) !== String(j.stamp)) { bqDrop(j.id); mark(j, 'bad', b ? 'bill beech mein badal gaya, dobara dekhein' : 'bill dobara nahi parha ja saka'); return; }
  }
  if (!j.post) { if (await chk(j)) mark(j, 'ok'); else mark(j, 'bad', 'check save nahi hua'); return; }
  mark(j, 'post');
  const g = await (chain = chain.catch(() => {}).then(() => window.ntPostWait('post', [j.pid])));
  if (!(g && g.ok > 0)) { mark(j, 'bad', String((g?.errors || [])[0] || 'PC se jawab nahi aaya')); return; }
  await chk(j); mark(j, 'ok');
}
async function sendJob(j) {   // v2.606.0: 5 s guzre = ab bheja. Net na ho to Firestore ki line mein (4 s se zyada intezar nahi)
  j.un = 0; save(); try { await Promise.race([Promise.resolve(j.send()), nap(4000)]); return ''; } catch (e) { j.un = 1; save(); return String(e?.message || e).slice(0, 80); }
}
document.addEventListener('visibilitychange', () => { if (document.hidden) for (const j of Q) if (j.st === 'hold' && j.un && j.send) void sendJob(j); });   // phone lock / app peeche gayi = badlaav abhi bhej do, gum na ho
const chk = async j => { for (let i = 0; i < 20 && typeof window.ntBcSet !== 'function'; i++) await new Promise(r => setTimeout(r, 500)); return ck1(j); };   // bill-check.js app khulne ke 2-3 s baad aati hai
const ck1 = j => Promise.resolve(window.ntBcSet(j.id, true)).then(v => v !== false).catch(() => false);
const stops = new Map();
export function bqHeld(id, peek) {   // v2.606.0: list / khate se wohi bill 5 s ke andar khola. 'back' = badlaav wapas screen par · 'stop' = sirf post ruka, bill POS se khulega
  const j = Q.find(x => x.id === id && x.st === 'hold' && stops.has(id)); if (!j) return '';
  const k = j.un && j.back ? 'back' : 'stop'; if (peek) return k;
  stops.get(id)(); const t = `✋ Bill ${j.no} ka post rok diya${k === 'back' ? '. Aap ka badlaav wahin hai' : ''}`; setTimeout(() => C.notice(t), 400);
  if (k === 'back') backTo(j, ''); else { Q = Q.filter(x => x !== j); save(); soon(); }
  return k;
}
function reconcile() {   // PC ka jawab der se aaya magar bill POSTED ho chuka = laal line khud hare mein
  let ch = false; for (const j of Q) if (j.st === 'bad' && j.post && all().some(r => r.id === j.id && r.posted)) { j.st = 'ok'; j.why = ''; ch = true; void chk(j); }
  if (ch) save();
}
addEventListener('beforeunload', e => { if (Q.some(j => live(j) || (j.un && j.back))) { e.preventDefault(); e.returnValue = ''; } });
async function jobAct(a, id) {
  const j = Q.find(x => x.id === id); if (!j) return;
  if (a === 'stop') {
    const f = stops.get(id); if (!f) return; f();
    if (j.un && j.back) {   // v2.606.0: kuch gaya hi nahi — wohi bill, wohi badlaav wapas (hataya item '↩ Wapas' se)
      for (let i = 0; i < 60 && C.busy(); i++) await nap(100);
      if (C.busy() || C.dirty()) mark(j, 'bad', 'aap ne roka, badlaav abhi POS mein nahi gaya'); else backTo(j, `✋ Bill ${j.no} roka. Kuch nahi gaya, aap ka badlaav wahin hai`);
      return;
    }
    Q = Q.filter(x => x !== j); save(); C.notice(`✋ Bill ${j.no} roka, post nahi hua${j.app ? ' (rate ki update ja chuki)' : ''}`); soon(); if (!j.app && !C.dirty()) void C.open(id, j.partyId); else if (!C.cur() && !C.dirty()) C.rerender();   // koi bill khula nahi = 'Baqi N bill' chip nazar aaye
  }
  else if (a === 'open') { if (C.busy()) { C.notice('⏳ Ek bill khul raha hai, phir dabayein'); return; } if (C.dirty() && !confirm('Is bill mein tabdeeli SAVE nahi hui. Chhor kar Bill ' + j.no + ' kholein?')) return; if (j.un && j.back) { backTo(j, ''); return; } const u = j.updOk || 0, gum = j.app && !j.updOk; Q = Q.filter(x => x !== j); save(); bqDrop(id); void Promise.resolve(C.open(id, j.partyId, u)).then(ok => { if (ok && gum) C.notice(`Bill ${j.no}: aap ka pichhla badlaav is mein NAHI hai, dobara likhein`); }); }
  else if (a === 'again') { if (j.rn || live(j)) return; j.rn = 1; j.stop = 0; void runJobNow(j).finally(() => { j.rn = 0; }); }   // do tap = ek hi dafa
  else if (a === 'x') { if (j.un && j.back && !confirm(`Bill ${j.no} mein aap ka badlaav POS mein nahi gaya. Chhor dein?`)) return; Q = Q.filter(x => x !== j); save(); soon(); }
  else if (a === 'unpost') {
    if (!C.owner() || !confirm(`↩ UNPOST karein?\nBill ${j.no} · ${j.party}\n\nPhir yeh bill dobara baqi list mein aa jayega.`)) return;
    mark(j, 'post', 'unpost'); const g = await window.ntPostWait('unpost', [j.pid]);
    if (g && g.ok > 0) { Promise.resolve(window.ntBcSet?.(id, false)).catch(() => {}); reop.set(id, Date.now()); hid.delete(id); bqDrop(id); mark(j, 'un'); C.notice(`↩ Bill ${j.no} unpost ho gaya`); } else { j.why = ''; mark(j, 'ok'); C.notice('✕ Unpost nahi hua: ' + ((g?.errors || [])[0] || '')); }
  }
}
function backTo(j, t) { Q = Q.filter(x => x !== j); save(); dropOpen = false; j.back(); if (t) C.notice(t); soon(); try { window.scrollTo(0, 0); } catch {} }
async function runJobNow(j) { const p = j.post; j.at = Date.now(); if (p && !j.app) { const b = await C.cloud.purchaseBill(j.id).catch(() => null); if (b && Number(b.docStatus ?? b.status) === 2) { await chk(j); mark(j, 'ok'); return; } } return runJob(j); }

// ---------- patti (post ka haal) ----------
export const bqStripBox = () => `<div id="bqkStrip" class="bqk-strip">${stripHTML()}</div>`;
function stripHTML() {
  reconcile();
  const ok = Q.filter(j => j.st === 'ok' && j.post), okC = Q.filter(j => j.st === 'ok' && !j.post), L = Q.filter(live), bad = Q.filter(j => j.st === 'bad'), wr = Q.filter(j => j.st === 'ok' && j.warn && !j.wx);
  if (!Q.some(j => j.st !== 'un')) return '';
  const last = L[L.length - 1], lo = ok[ok.length - 1], b = (a, id, t, c = '') => `<button type="button" class="bqk-sb${c}" data-bqk-j="${a}" data-bqk-id="${esc(id)}">${t}</button>`;
  const T = [ok.length ? `✅ ${ok.length} post` : '', okC.length ? `✅ ${okC.length} check` : ''].filter(Boolean).join(' · ');
  const now = last ? `⏳ Bill ${esc(last.no)} ${last.why === 'unpost' ? 'unpost ho raha hai' : last.st === 'upd' && last.app ? 'update ho raha hai' : last.post ? 'post ho raha hai' : 'check ho raha hai'}${L.length > 1 ? ` · ${L.length} line mein` : ''}` : lo ? `Aakhri: Bill ${esc(lo.no)}` : '';
  const act = last && last.st === 'hold' ? b('stop', last.id, 'Rok do', ' st') : !last && lo && C.owner() ? b('unpost', lo.id, '↩ Unpost') : '';
  return bad.map(j => `<p class="bqk-l bad"><span><b>✕ Bill ${esc(j.no)}</b> ${j.post ? 'post' : 'check'} nahi hua: ${esc(j.why)}</span>${b('open', j.id, 'Kholo')}${j.lost ? '' : b('again', j.id, j.un ? 'Bhej do' : 'Dobara')}${b('x', j.id, '✕', ' x')}</p>`).join('')
    + wr.map(j => `<p class="bqk-l bad"><span><b>⚠️ Bill ${esc(j.no)}</b> ${esc(j.warn)}</span>${b('wx', j.id, '✕', ' x')}</p>`).join('')
    + (T || now ? `<p class="bqk-l"><span><b>${T}</b>${T && now ? '<i>' : '<i class="f">'}${now}</i></span>${act}</p>` : '');
}

// ---------- upar ki line: chips + hara button ----------
export function bqBar() {   // sirf jab POS ka bill khula ho
  const cur = C.cur(); if (!cur) return '';
  const W = bqPanels(), n = baqi().length;
  return `<div class="bqk-bar" data-mn-keep="1">${W ? '' : dropBtn(`Baqi ${n}`)}<span id="bqkShak" class="bqk-sh"></span><span id="bqkShakB" class="bqk-sh bqk-shb"></span>${bqPane() ? '' : '<span id="bqkPicC"></span>'}<span class="bqk-sp"></span>${W ? '' : `<span class="bqk-tot"><small>Bill ${esc(cur.no)}</small><b id="ppTotal">Rs ${num(cur.rs)}</b></span>`}${small() ? '' : goBtn()}</div>${!W && dropOpen ? `<div class="bqk-drop" id="bqkDrop">${sideHTML()}</div>` : ''}${bqPane() ? '' : '<div id="bqkPicN"></div>'}`;
}
const dropBtn = t => `<button type="button" class="bqk-c" data-bqk="drop" aria-expanded="${dropOpen}"><span>${t}</span> ${dropOpen ? '▴' : '▾'}</button>`;
export const bqGoText = () => C.cur()?.gone ? `POS mein ${C.cur().gone === 3 ? 'cancel' : 'posted'} · Agla` : canPost() ? 'Theek hai · Post' : 'Theek hai · Check';
const goBtn = () => `<button type="button" class="bqk-go" data-bqk="go"${C.busy() ? ' disabled' : ''}>${C.busy() ? '⏳' : bqGoText() + ' ›'}${bqWideW() ? '<kbd>F9</kbd>' : ''}</button>`;
export const bqFootGo = () => small() ? goBtn() : '';
export function bqEmptyBar() {   // koi bill nahi khula (naya purchase) — tang khirki / phone par list ka raasta
  if (bqPanels()) return ''; const n = baqi().length; if (!n && !bqOld()) return '';
  return `<div class="bqk-bar" data-mn-keep="1">${dropBtn(`Baqi ${n} bill`)}</div>${dropOpen ? `<div class="bqk-drop" id="bqkDrop">${sideHTML()}</div>` : ''}`;
}
export function bqMenu() {   // ⋮ ke andar
  if (!may()) return '';
  const v = bqView(), g = 'data-mn-g="🧾 Bill check ki screen"', b = (k, i, t, s) => `<button type="button" class="${v === k ? 'is-in' : ''}" data-bqk="v${k}" data-mn="pp.bq${k}" data-mn-i="${v === k ? '✅' : i}" data-mn-t="${t}" data-mn-s="${s}" ${g}>${t}</button>`;
  return b('1', '1️⃣', 'Sirf bill', 'laal line + baqi ki chhoti list') + b('2', '2️⃣', 'List + bill + tasveer', bqWideW() ? 'sab ek khirki mein' : 'tasveer bill ke upar · poori khirki par teen hisse') + b('0', '↩', 'Purani screen', 'pehle jaisi')
    + (v !== '0' && C.owner() ? `<button type="button" data-bqk="chk" data-mn="pp.bqc" data-mn-i="${bqCheckOnly() ? '✅' : '⬜'}" data-mn-t="Sirf check (post nahi)" data-mn-s="${bqCheckOnly() ? 'ON: Theek hai = sirf check' : 'Theek hai = check + post'}" ${g}>Sirf check</button>` : '');
}

// ---------- baqi list ----------
let dropOpen = false, rngOpen = false, opng = '', lastIds = '';   // opng = dabaya hua bill abhi khul raha hai
export function bqDropClose() { if (!C || !dropOpen || !onScreen()) return false; dropOpen = rngOpen = false; C.rerender(); return true; }   // phone ka back: pehle sirf list band
function sideHTML() {
  const L = baqi(), cur = C.cur()?.id, bad = Q.filter(j => j.st === 'bad'), rows = [];
  const row = (r, cls, st) => `<button type="button" class="bqk-r${cls}" data-bqk-open="${esc(r.id)}" data-pid="${esc(r.partyId)}"><span><b>${esc(r.partyName || 'Supplier')}</b><b>${num(Math.round(Number(r.rs) || 0))}</b></span><span><small>${nOf(r.billNo)} · ${dayT(r.date)}</small>${st}</span></button>`;
  for (const r of L) {
    const j = bad.find(x => x.id === r.id), n = countOf(r), m = miss.get(r.id);
    rows.push([j ? 0 : 1, row(r, (r.id === cur ? ' cur' : '') + (j ? ' err' : ''), r.id === opng ? '<small class="o">khul raha hai…</small>' : j ? '<small class="r">✕ post nahi hua</small>' : m ? `<small class="r">✕ ${esc(m)}</small>` : n == null ? '<small>…</small>' : n.n ? `<small class="r">${n.n} shak</small>` : n.np ? `<small>${n.np < 0 ? 'jaanch baqi' : n.np + ' pehli dafa'}</small>` : '<small class="g">shak nahi mila</small>'), r.id]);
  }
  rows.sort((a, b) => a[0] - b[0]);
  const ids = rows.map(x => x[2]).join(' '); if (lastIds && ids !== lastIds && !(ids + ' ').startsWith(lastIds + ' ') && !(lastIds + ' ').startsWith(ids + ' ')) movedAt = performance.now(); lastIds = ids;   // koi line hati / upar aayi = 450 ms tap nahi ginta (neeche jurna ya aakhri ka hatna kisi ko nahi khiskata)
  const R = RNG.find(x => x[0] === rng()), old = bqOld(), oldB = old > 0 ? `<button type="button" class="bqk-od" data-bqk-rng="0"><b>${old} purane khule bill aur hain</b><span>Sab dekhein ›</span></button>` : '';
  return `<div class="bqk-h"><b>Baqi bill ${L.length}</b>${C.owner() ? `<button type="button" class="bqk-hb" data-bqk="rng" aria-expanded="${rngOpen}">${R[1]} ${rngOpen ? '▴' : '▾'}</button>` : ''}<button type="button" class="bqk-hb n" data-bqk="new">＋ Naya<span> purchase</span></button></div>${rngOpen ? `<div class="bqk-rg">${RNG.map(([k, t]) => `<button type="button" class="${k === R[0] ? 'is-in' : ''}" data-bqk-rng="${k}">${t}</button>`).join('')}</div>` : ''}<div class="bqk-ls">${rows.map(x => x[1]).join('') || `<p class="bqk-e">${all().length ? 'Is arse mein koi baqi bill nahi' : 'Bill aa rahe hain…'}</p>`}${oldB}</div>`;
}
const setH = (el, h) => { if (el && el.__h !== h) { const s = el.querySelector('.bqk-ls')?.scrollTop || 0; el.innerHTML = h; el.__h = h; const n = el.querySelector('.bqk-ls'); if (n) n.scrollTop = s; } };
function paintSide() {
  if (!C || !onScreen()) return;
  if (bqPanels()) { const el = $('bqkSide'), c0 = el?.__cur; setH(el, sideHTML()); const c = C.cur()?.id || ''; if (el && c && c !== c0) { el.__cur = c; el.querySelector('.bqk-r.cur')?.scrollIntoView({ block: 'nearest' }); } }
  else if (dropOpen) setH($('bqkDrop'), sideHTML());
}

// ---------- tasveer ----------
let pics = [], picFor = '', pix = 0, pz = 1, pOpen = false, picWait = false;
function picLoad() {
  const cur = C.cur(), own = C.pics(); if (own && own.length) { if (pics !== own) { pics = own; picFor = 'own'; pix = 0; pz = 1; picWait = false; pOpen = bqView() === '2' && !midW(); } return; }   // is bill ki apni lagi tasveer (naya purchase / phone ki yaad)
  const id = cur?.id || ''; if (picFor === id) return;
  picFor = id; pics = []; pix = 0; pz = 1; if (!midW()) pOpen = bqView() === '2'; picWait = false;
  const x = id ? xOf(id) : null; if (!x || !x.n || !window.ntBillXPics) return;
  picWait = true; Promise.resolve(window.ntBillXPics(id)).then(L => { if (picFor !== id) return; picWait = false; pics = L || []; paintPic(); }).catch(() => { if (picFor === id) { picWait = false; paintPic(); } });
}
const picHTML = () => `<div class="bqk-ph"><b>📄 Bill ki tasveer${pics.length > 1 ? ` ${pix + 1}/${pics.length}` : ''}</b>${pics.length ? `<button type="button" data-bqk="z-" aria-label="Chhoti">−</button><button type="button" data-bqk="z+" aria-label="Bari">+</button>${pics.length > 1 ? '<button type="button" data-bqk="pn" aria-label="Agli tasveer">›</button>' : ''}<button type="button" data-bqk="full" aria-label="Poori screen">⤢</button>` : ''}</div><div class="bqk-pw">${pics.length ? `<img src="${esc(pics[pix])}" alt="bill" draggable="false">` : `<p class="bqk-e">${picWait ? '⏳ Tasveer aa rahi hai…' : C.cur() ? 'Is bill ki tasveer nahi lagi' : 'Naye purchase ke bill ki tasveer yahan lagti hai'}</p>${!C.cur() && !picWait && C.canAi() ? '<button type="button" class="bqk-add" data-pp-ai="1">📷 Bill ki tasveer lagao</button>' : ''}`}</div>`;
function picFit(box) {   // pehle poori tasveer, + se bari (andar khiskao)
  const w = box?.querySelector('.bqk-pw'), i = w?.querySelector('img'); if (!i) return;
  const f = () => { const W = w.clientWidth - 12, H = w.clientHeight - 12, a = (i.naturalWidth || 3) / (i.naturalHeight || 4); i.style.width = Math.max(60, Math.round(Math.min(W, H * a) * pz)) + 'px'; };
  if (i.complete && i.naturalWidth) f(); else i.onload = f;
}
export function paintPic() {
  if (!C || !onScreen()) return; picLoad();
  if (bqPane()) { const el = $('bqkPic'); if (el) { setH(el, picHTML()); picFit(el); } return; }
  const c = $('bqkPicC'), n = $('bqkPicN'), lp = midW() && pOpen && !!C.cur() && (pics.length > 0 || picWait), el = $('bqkPic'), H = document.documentElement;
  if (H.classList.contains('bqk-lp') !== lp) { H.classList.toggle('bqk-lp', lp); C.fit(); }
  if (lp && el) { setH(el, picHTML()); picFit(el); }
  if (!c) return;
  setH(c, pics.length || picWait ? `<button type="button" class="bqk-c${pOpen ? ' is-in' : ''}" data-bqk="pic" aria-expanded="${pOpen}">📄${bqWideW() ? ' Tasveer' : ''}${pics.length > 1 ? ' ' + pics.length : ''}</button>` : '');
  setH(n, pOpen && pics.length && !midW() ? `<div class="bqk-pn">${picHTML()}</div>` : ''); picFit(n);
}

// ---------- laal line ----------
const COL = { q: ['pcs', 'ctn'], c: ['costp'], w: ['wpcs'], wc: ['wctn'], r: ['rpcs'], rc: ['rctn'] };
let S = new Map(), B = [], seen = new Set(), seenFor = '', newAt = 0, known = new Set(), hand = new Set();   // hand = is bill mein haath se badalne ke BAAD laal hui: ek dafa zaroor dikhao
export function bqPaint() {   // render ke baad + har tabdeeli par (khane ka focus nahi tootta)
  if (!C || !onScreen()) return;
  const cur = C.cur(), on = bqOn() && !!cur;
  for (const e of document.querySelectorAll('#list .bqk-why')) e.remove();
  for (const e of document.querySelectorAll('#list .bqk-bad')) e.classList.remove('bqk-bad');
  for (const e of document.querySelectorAll('#list .bqk-hot')) e.classList.remove('bqk-hot');
  S = new Map(); B = [];
  if (on) {
    if (seenFor !== cur.id) { seenFor = cur.id; seen = new Set(); known = new Set(); hand = new Set(); newAt = Date.now(); nmSeen = 0; }
    S = shak(C.rows(), prevOf(cur.pid), okMap()); B = billShak(cur.id, cur.rs, xOf(cur.id), all());
    const ch = C.dirty(); for (const x of S.values()) if (!known.has(x.key)) { known.add(x.key); if (ch) hand.add(x.key); }
    for (const [i, x] of S) {
      const ln = document.querySelector(`#list .pp-line[data-pp-line="${i}"]`); if (!ln) continue;
      ln.classList.add('bqk-bad');
      for (const h of x.hot) { const q = COL[h].map(k => ln.querySelector(`[data-pp-${k}]`)).find(Boolean); if (q) q.classList.add('bqk-hot'); }
      const btn = `<button type="button" data-bqk-ok="${esc(x.key)}">Aise hi rakho</button>`;
      if (ln.tagName === 'TR') ln.insertAdjacentHTML('afterend', `<tr class="bqk-why"><td colspan="${ln.children.length}"><div><span>${x.why}</span>${btn}</div></td></tr>`);
      else ln.insertAdjacentHTML('beforeend', `<div class="bqk-why"><span>${x.why}</span>${btn}</div>`);
    }
  }
  if (on && bqSlim()) for (const e of document.querySelectorAll('#list .bqk-s')) { const i = Number(e.dataset.bqkLn), h = bqLine(i); if (e.__h !== h) { e.__h = h; e.innerHTML = h; } }
  if (on) for (const e of document.querySelectorAll('#list [data-bqk-pv]')) { const t = bqPvText(e.dataset.bqkPv), h = t ? (e.dataset.sep || '') + t : ''; if (e.textContent !== h) e.textContent = h; }
  const c = $('bqkShak'); if (c) {   // v2.606.0: 'Shak nahi mila' sirf tab jab HAR item ka pichhla rate mila ho aur bill ki tasveer ki koi line reh na gayi ho
    const n = S.size, np = on ? noPrev(C.rows(), cur.pid) : 0, nm = on ? C.naMila() : 0;
    setH(c, `${n ? `<button type="button" class="bqk-c r" data-bqk="nx">${n} line dekhein</button>` : ''}${nm ? `<button type="button" class="bqk-c r" data-bqk="nm">${nm} item bill mein nahi</button>` : ''}${n || nm || !cur || B.length ? '' : np < 0 ? '<button type="button" class="bqk-c" data-bqk="np">Pichhla rate nahi aaya</button>' : np ? `<button type="button" class="bqk-c" data-bqk="np">${np} item pehli dafa</button>` : '<span class="bqk-c g">Shak nahi mila</span>'}`);
    setH($('bqkShakB'), B.map(b => `<span class="bqk-c r"><span>${b.t}${b.s ? `, ${b.s}` : ''}</span></span>`).join(''));
  }
  document.documentElement.classList.toggle('bqk-dt', on && C.dirty());   // phone: 💾 sirf jab kuch badla ho
  C.fit(); seenSoon();
}
let sT = 0; export const bqLater = () => { clearTimeout(sT); sT = setTimeout(bqPaint, 260); };
const vis = e => { if (!e) return false; const r = e.getBoundingClientRect(), w = e.closest('.pp-postw')?.getBoundingClientRect(), f = $('actions')?.getBoundingClientRect(); const top = Math.max(0, w ? w.top + 18 : 0), bot = Math.min(innerHeight, w ? w.bottom : innerHeight, f && f.height > 4 ? f.top : innerHeight); return r.height > 0 && r.top >= top - 4 && r.bottom <= bot + 6; };
const lnOf = i => document.querySelector(`#list .pp-line[data-pp-line="${i}"]`);
function markSeen() { for (const [i, x] of S) if (!hand.has(x.key) && vis(lnOf(i))) seen.add(x.key); }
let seenT = 0; const seenSoon = () => { clearTimeout(seenT); if (S.size) seenT = setTimeout(markSeen, Math.max(350, newAt + 800 - Date.now())); };   // v2.603.0: 'dekhi hui' = ruk kar nazar aayi; naya bill khulte waqt pichhle bill ki scroll jagah par nahi
addEventListener('scroll', seenSoon, { passive: true, capture: true });
let nxI = -1, npI = -1, nmSeen = 0;
function jump(i) { const e = lnOf(i), x = S.get(i); if (!e) return; nxI = i; if (x) seen.add(x.key); C.openLine(i, true); e.scrollIntoView({ block: 'center', behavior: 'smooth' }); e.classList.remove('bqk-fl'); void e.offsetWidth; e.classList.add('bqk-fl'); const inp = e.querySelector('.bqk-hot'); if (inp && bqWideW()) { try { inp.focus({ preventScroll: true }); inp.select?.(); } catch {} } }
const nextNew = () => { const m = prevOf(C.cur()?.pid); if (!m) { C.notice('PC se is bill ke pichhle rate nahi aaye. Khareed ke rate khud dekh lein.'); return; } const L = C.rows().map((x, i) => Number(m.get(String(x.id))?.[0]) > 0 ? -1 : i).filter(i => i >= 0); if (L.length) { npI = L.find(i => i > npI) ?? L[0]; jump(npI); } };
const showNm = () => { nmSeen = 1; const e = document.querySelector('#list [data-pp-jn]'); if (!e) return; e.scrollIntoView({ block: 'center', behavior: 'smooth' }); };
const nextBad = () => { const L = [...S.keys()].sort((a, b) => a - b); if (!L.length) return; jump(L.find(i => i > nxI) ?? L[0]); };

// ---------- "Theek hai" ----------
let openAt = 0; export const bqOpened = () => { openAt = Date.now(); nxI = npI = -1; opng = ''; dropOpen = false; };
async function go() {
  const cur = C.cur(); if (!cur || C.busy()) return;
  if (Date.now() - openAt < 1000) return;   // do dafa tap = agla bin dekha bill post na ho
  if (cur.gone) { if (C.dirty() && !confirm(`Bill ${cur.no} POS mein ${cur.gone === 3 ? 'cancel' : 'post'} ho chuka hai, aap ka badlaav nahi lag sakta. Chhor kar agla kholein?`)) return; dropOpen = false; await C.next(); return; }   // beech mein kisi aur ne post kar diya: dobara post / update nahi
  clearTimeout(sT); bqPaint();   // v2.606.0: laal hona 260 ms baad hota tha — likhte hi dabaya to ghalat rate bina laal hue chala jata tha
  markSeen(); const L = [...S.entries()].sort((a, b) => a[0] - b[0]).filter(([, x]) => !seen.has(x.key));
  const H = L.filter(([, x]) => hand.has(x.key)); hand.clear();
  if (L.length) { jump((H[0] || L[0])[0]); C.notice(H.length ? 'Aap ke badalne ke baad yeh line laal hui. Dekh lein, phir dobara Theek hai.' : `Neeche ${L.length} laal line baqi, pehle woh dekh lein`); return; }
  if (!nmSeen && C.naMila() > 0) { showNm(); C.notice('Bill ki tasveer ki kuch lines ka item nahi mila. Dekh lein, phir dobara Theek hai.'); return; }
  if (Q.some(x => x.id === cur.id && ['upd', 'post'].includes(x.st))) { C.notice(`⏳ Bill ${cur.no} ka pehla kaam abhi PC par chal raha hai, thora ruk kar dabayein`); return; }
  const post = canPost(), J = { id: cur.id, pid: cur.pid, no: cur.no, party: cur.party, partyId: cur.partyId, rs: cur.rs, stamp: cur.stamp, post };
  if (C.dirty()) { const r = await C.save(); if (!r || !r.ok) { if (r?.why?.length) C.notice('✕ ' + r.why[0]); return; } J.app = r.id; J.rs = r.pay || J.rs; if (r.send) { J.send = r.send; J.back = r.back; J.un = 1; } }
  bqPush(J); dropOpen = false; await C.next(); try { window.scrollTo(0, 0); } catch {}
}

// ---------- PC ke do khane (list · tasveer) — body mein ek dafa, POS Purchase se nikalte hi gayab ----------
const onScreen = () => !!document.querySelector('#summary [data-pp-root]');
let obs = null;
export function bqPlace() {
  if (!C) return; const on = bqPanels() && onScreen(), H = document.documentElement;
  H.classList.toggle('bqk-w', on); H.classList.toggle('bqk-m', bqOn() && onScreen() && !on);   // bqk-m: tang khirki — poori chaurai
  if (!on) { $('bqkSide')?.remove(); $('bqkPic')?.remove(); H.classList.remove('bqk-np', 'bqk-lp'); return; }
  watchPrev();
  if (!$('bqkSide')) { document.body.insertAdjacentHTML('beforeend', '<aside id="bqkSide" class="bqk-side" aria-label="Baqi bill"></aside><aside id="bqkPic" class="bqk-pic" aria-label="Bill ki tasveer"></aside>'); }
  H.classList.toggle('bqk-np', !bqPane());   // chhoti PC screen: tasveer ka khana nahi, 📄 chip se
  paintSide(); paintPic(); fitPanels();
  if (!obs) { obs = new MutationObserver(() => { if (!onScreen()) bqPlace(); }); obs.observe($('summary'), { childList: true }); }
}
function fitPanels() {
  const s = $('bqkSide'), p = $('bqkPic'); if (!s) return;
  const z = s.offsetWidth ? s.getBoundingClientRect().width / s.offsetWidth : 1, tb = document.querySelector('label.search') || $('list'), sm = $('summary'), a = $('actions');
  const top = Math.max(sm.getBoundingClientRect().bottom + 6, 0), t2 = Math.min(top, tb.getBoundingClientRect().top), ar = a.getBoundingClientRect(), bot = ar.height > 4 && ar.top > 200 ? ar.top : innerHeight;
  for (const e of [s, p]) { e.style.top = Math.max(0, t2) / z + 'px'; e.style.height = Math.max(160, (bot - 8 - Math.max(0, t2)) / z) + 'px'; }
  picFit(p);
}
addEventListener('resize', () => { if (C && onScreen()) { bqPlace(); if (bqSlim()) bqLater(); } });
let soonT = 0; function soon() { clearTimeout(soonT); soonT = setTimeout(() => { if (!C || !onScreen()) return; const s = $('bqkStrip'); if (s) { const h = stripHTML(); if (s.__h !== h) { s.innerHTML = h; s.__h = h; C.fit(); } } paintSide(); bqPaint(); const b = document.querySelector('.bqk-bar [data-bqk="drop"] span'); if (b) b.textContent = b.textContent.replace(/\d+/, String(baqi().length)); }, 40); }
export function bqAfter() {   // har render ke baad
  if (!C) return; if (!bqOn()) { bqPlace(); return; }
  aAt = 0; watchPrev(); bqPlace(); if (!bqPane()) paintPic(); bqPaint(); void prefetch();
}

// ---------- dabana ----------
document.addEventListener('click', e => {
  if (!C) return;
  const t = e.target.closest?.('[data-bqk],[data-bqk-j],[data-bqk-open],[data-bqk-ok],[data-bqk-rng]');
  if (!t) { if ((dropOpen || rngOpen) && !(e.composedPath?.() || []).some(x => x.classList?.contains?.('bqk-drop') || x.id === 'bqkSide')) { rngOpen = false; if (dropOpen) { dropOpen = false; if (onScreen()) C.rerender(); } else paintSide(); } return; }
  const d = t.dataset;
  if (d.bqkJ === 'wx') { const j = Q.find(x => x.id === d.bqkId); if (j) { j.wx = 1; save(); soon(); } return; }
  if (d.bqkJ) { void jobAct(d.bqkJ, d.bqkId); return; }
  if (d.bqkOk) { const m = okMap(); m[d.bqkOk] = Date.now(); const L = Object.entries(m).sort((a, b) => b[1] - a[1]).slice(0, 400); ls(OK_KEY, JSON.stringify(Object.fromEntries(L))); cnt.clear(); bqPaint(); paintSide(); const k = d.bqkOk; if (bqSlim()) C.undo('Laal nishan hata diya', () => { const m = okMap(); delete m[k]; ls(OK_KEY, JSON.stringify(m)); cnt.clear(); bqPaint(); paintSide(); }); return; }
  if (d.bqkRng) { ls('sam-bq-d', d.bqkRng); rngOpen = false; lastIds = ''; if (dropOpen) setH($('bqkDrop'), sideHTML()); else paintSide(); C.rerender(); return; }
  if (d.bqkOpen && performance.now() - movedAt < 450) return;   // list abhi khiski hai: ungli jis bill par thi wahan ab doosra hai
  if (d.bqkOpen) { const id = d.bqkOpen; { const j = Q.find(x => x.id === id && x.st === 'bad' && x.un && x.back); if (j) { dropOpen = false; void jobAct('open', id); return; } } if (id === C.cur()?.id) { dropOpen = false; C.rerender(); return; } if (C.busy()) return; if (C.dirty() && !confirm(C.cur() ? 'Is bill mein tabdeeli SAVE nahi hui. Chhor kar doosra kholein?' : 'Naya purchase adhoora hai. Chhor kar yeh bill kholein?')) return; miss.delete(id); opng = id; paintSide(); void Promise.resolve(C.open(id, d.pid || '', 0)).finally(() => { if (opng === id) { opng = ''; paintSide(); } }); return; }   // khulne tak list khuli, line par 'khul raha hai' (sust net par chup nahi)
  const k = d.bqk;
  if (k === 'go') void go();
  else if (k === 'nx') nextBad();
  else if (k === 'np') nextNew();
  else if (k === 'nm') showNm();
  else if (k === 'drop') { dropOpen = !dropOpen; lastIds = ''; C.rerender(); void prefetch(); }
  else if (k === 'rng') { rngOpen = !rngOpen; if (dropOpen) setH($('bqkDrop'), sideHTML()); else paintSide(); }
  else if (k === 'new') { dropOpen = false; C.fresh(); }
  else if (k === 'pic') { pOpen = !pOpen; paintPic(); }
  else if (k === 'pn') { pix = (pix + 1) % Math.max(1, pics.length); paintPic(); }
  else if (k === 'z+' || k === 'z-') { pz = Math.min(4, Math.max(1, r2(pz + (k === 'z+' ? 0.5 : -0.5)))); picFit(bqPanels() ? $('bqkPic') : $('bqkPicN')); }
  else if (k === 'full') C.viewPics(pics.slice(), pix);
  else if (k === 'chk') { ls('sam-bq-chk', bqCheckOnly() ? null : '1'); C.rerender(); C.notice(bqCheckOnly() ? 'Theek hai = ab sirf check, post nahi' : 'Theek hai = check + post'); }
  else if (/^v[012]$/.test(k || '')) { ls('sam-bq-view', k[1]); dropOpen = false; C.rerender(); C.notice(k === 'v0' ? '↩ Purani screen · ⋮ se wapas' : k === 'v1' ? 'Sirf bill · ⋮ se badlein' : 'List + bill + tasveer · ⋮ se badlein'); }
});
document.addEventListener('keydown', e => {   // PC: F9 theek hai · F4 agli laal line · PageDown / PageUp agla / pichhla bill. Enter / Space se post KABHI nahi
  if (!C || !bqWideW() || e.ctrlKey || e.altKey || e.metaKey || e.shiftKey || !['F9', 'F4', 'PageDown', 'PageUp'].includes(e.key) || !bqOn() || !onScreen() || !C.cur() || document.querySelector('dialog[open]')) return;
  e.preventDefault(); if (e.repeat) return;
  if (e.key === 'F9') { try { document.activeElement?.blur?.(); } catch {} void go(); } else if (e.key === 'F4') nextBad(); else void C.step(e.key === 'PageDown' ? 1 : -1);
});
export function bqSetup(o) { C = o; }
export const _t = { shak: (...a) => shak(...a), billShak: (...a) => billShak(...a) };
