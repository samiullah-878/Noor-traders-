// sale-rep.js v1.4 (app v2.552.0: ↩ jo wapsi counter bill ke ANDAR kati (bill ka total pehle hi kam) wo dobara minus NAHI — qaida EK jagah C.inBill; galle ka hisaab posAuto ki jagah asal cash sale se · malik 22 Dec: 'Kar do sahii') · v1.3 (app v2.388.0: 📦 WHOLESALE KE BILL — har bill ke items (posSaleLines/<SaleID>, wohi jo Bills screen leti hai; nayi SQL nahi): naam · tadad × rate = raqam ·
//   bill ka total (POS) · cash mila / udhaar · items ka jor ≠ total = discount / gol (ghalti nahi). Hissa kholne par hi (lazy, cache SaleID|n|t). PDF mein bhi (ek table). Thermal par nahi (kaghaz).
//   malik 26 Nov: 'yahan wholesale wala bill ka data bhi chahiye — tadad aur rates · aur total bill') · v1.2 (app v2.352.0: ➕ / ➖ ITEMS SE HISAAB — posSales/<din>-it, PC pos-sales-dekho v2.12; plus items / bill ke andar minus / wapsi alag, teen nateeje) · v1.1 (app v2.350.0: 🔎 POS report se milao — malik POS ka Total Sale likhe, app bataye kaun sa hisaab milta hai) · v1.0 (app v2.345.0) — 🧾 SALE KI POORI REPORT (Daily Sale ke "➕ Sale+Wasooli+Kal" chip par tap)
// malik (21 Nov 2026): "is ki poori report banao — itna bill, itna cancel, itna return, minus · poori screen · sale wale chip par click ·
//   poora bill with return aur without return — phir pata chale sahi kya hai"
// Data WAHI: posSales/<din> {bills[], sum} (PC pos-sales-dekho — nayi SQL nahi, PC ki koi file nahi badli). SIRF DIKHANA — Daily Sale ka hisaab is se nahi badalta.
// sum ki raqam RUPAY mein (sum.amt PAISA); Daily ki raqam PAISA. AI NAHI.
let C = null, DAY = '', DOC = undefined, stop = null, IT = undefined, stop2 = null, itQ = '', itTab = 'pl', itAsk = 0;
import { smartFind } from './dukan/dhoond.js?v=2.575.0';
const E = s => C.esc(String(s ?? ''));
const R = x => C.money(Math.round((Number(x) || 0) * 100));          // rupay -> 'Rs …'
const J = x => { try { const v = typeof x === 'string' ? JSON.parse(x) : x; return Array.isArray(v) ? v : []; } catch { return []; } };
const isFarq = n => /stock\s*['"]?\s*f[ae]?r?a?q/i.test(String(n || ''));   // PC pos-sales-dekho jaisa
const isWs = n => /whole\s*sale/i.test(String(n || ''));
const tm = t => t ? new Date(Number(t)).toLocaleTimeString('en-PK', { hour: 'numeric', minute: '2-digit' }) : '';
const q3 = x => String(Math.round(Math.abs(Number(x) || 0) * 1000) / 1000);
const dayTxt = d => { try { return new Date(d + 'T12:00:00').toLocaleDateString('en-GB', { weekday: 'short', day: '2-digit', month: 'short', year: 'numeric' }); } catch { return d; } };

// v1.3: 📦 wholesale bills ke items — cache (SaleID → {k: SaleID|n|t, L, at}); sirf hissa khula ho to (toggle) ya PDF se pehle
const WL = new Map(); let wlP = null, wlT = null;
const wlKey = b => b.id + '|' + (Number(b.n) || 0) + '|' + (Number(b.t) || 0);
const wlNeed = (b, now) => { const v = WL.get(b.id); return !v || v.k !== wlKey(b) || (!v.L.length && (Number(b.n) || 0) > 0 && now - v.at > 15000); };
function wlLoad() { if (wlP) return wlP; wlP = wlDo().finally(() => { wlP = null; }); return wlP; }
async function wlDo() {
  const k = DOC ? calc() : null; if (!k || !C.cloud?.getPosSaleLines) return;
  const now = Date.now(), need = k.wsB.filter(b => wlNeed(b, now)).slice(0, 120); if (!need.length) return;
  for (let i = 0; i < need.length; i += 6) await Promise.all(need.slice(i, i + 6).map(async b => { let L = []; try { L = await C.cloud.getPosSaleLines(b.id); } catch {} WL.set(b.id, { k: wlKey(b), L: Array.isArray(L) ? L : [], at: Date.now() }); }));
  if (dlg()?.open) paint();
  if (need.some(b => !(WL.get(b.id)?.L || []).length && (Number(b.n) || 0) > 0)) { clearTimeout(wlT); wlT = setTimeout(() => { if (dlg()?.querySelector('details[data-sr-sec="ws"][open]')) wlLoad(); }, 16000); }   // PC ne abhi lines nahi likhin — 16 s baad dobara
}
export function srSetup(ctx) { C = ctx; if (!srSetup.on) { srSetup.on = true; document.addEventListener('click', onClick); document.addEventListener('toggle', e => { const t = e.target; if (t?.matches?.('details[data-sr-sec="ws"]') && t.open && t.closest('#srDlg')) wlLoad(); }, true); } }
export function srOpen(day) {
  DAY = String(day || C.today());
  let d = dlg(); if (!d) { d = document.createElement('dialog'); d.id = 'srDlg'; d.className = 'sr-dlg'; document.body.appendChild(d); d.addEventListener('close', () => { try { stop?.(); } catch {} stop = null; try { stop2?.(); } catch {} stop2 = null; }); }
  DOC = undefined; try { stop?.(); } catch {}
  stop = C.cloud.listenPosDay(DAY, x => { DOC = x; paint(); });
  IT = undefined; itQ = ''; itAsk = 0; try { stop2?.(); } catch {} stop2 = C.cloud.listenPosItems ? C.cloud.listenPosItems(DAY, x => { IT = x; paint(); }) : null;
  paint(); if (!d.open) d.showModal();
}
const dlg = () => document.getElementById('srDlg');
document.addEventListener('input', e => { const i = e.target?.closest?.('[data-sr-itq]'); if (!i || !C) return; itQ = String(i.value || '').trim(); const k = DOC ? calc() : null, c = k && IT ? itCalc(k) : null, b = dlg()?.querySelector('[data-sr-itlist]'); if (c && b) b.innerHTML = itList(c); });

// ---- hisaab (sab RUPAY) ----
function calc() {
  const s = (DOC && DOC.sum) || null, bills = Array.isArray(DOC?.bills) ? DOC.bills : [];
  if (!s || s.g == null) return null;
  const live = bills.filter(b => !b.x && !isFarq(b.p)), cx = bills.filter(b => b.x), fq = bills.filter(b => !b.x && isFarq(b.p));
  const cashB = live.filter(b => !b.cr), udhB = live.filter(b => b.cr), wsB = live.filter(b => isWs(b.p));
  const rtd = J(s.rtd), mn = J(s.mn);
  const rtCash = rtd.filter(r => !(r.cr && !isWs(r.p))), rtUdh = rtd.filter(r => r.cr && !isWs(r.p));
  const rtUdhRs = rtUdh.reduce((n, r) => n + (Number(r.t) || 0), 0);
  const mnRs = mn.reduce((n, a) => n + Math.abs(Number(a[2]) || 0) * (Number(a[3]) || 0), 0);
  const g = Number(s.g) || 0, un = Number(s.un) || 0, rtAll = Number(s.rtRs) || 0;
  const inB = C.inBill ? C.inBill(s, DAY) : { f: () => false, cash: 0, n: 0 }, rtIn = Math.min(rtAll, inB.cash), rtInN = inB.n;   // v1.4: bill ke andar kati wapsi — g mein pehle hi kam
  const rt = rtAll - rtIn, rtN = Math.max(0, (Number(s.rt) || 0) - rtInN);   // sirf ALAG cash wapsi minus hoti hai
  const noRet = g - un, withRet = g - un - rt;          // galle ki sale: wapsi ke baghair / ke saath
  const D = C.daily(DAY) || {}, p = x => (Number(x) || 0) / 100;   // Daily (paisa -> rupay)
  const dIn = p(D.sale) + p(D.collection) + p(D.opening), dOut = p(D.expense) + p(D.payment) + p(D.change);
  const autoOn = (Number(D.posAuto) || 0) > 0;   // Daily mein auto sale lagi hai
  const honaD = dIn - dOut, hona = honaD + (autoOn ? withRet - p(D.posAuto) : 0);   // v1.4: Daily ki auto sale = POS report ka poora (udhaar bhi, 29 Nov se) — yahan us ki jagah asal cash sale
  return { s, bills, live, cx, fq, cashB, udhB, wsB, rtd, mn, rtCash, rtUdh, rtUdhRs, mnRs, g, un, rt, rtAll, rtIn, rtInN, rtN, inB, noRet, withRet, dIn, dOut, honaD, hona, honaNo: hona + (autoOn ? rt : 0), autoOn,
    capped: bills.length >= 600, has: bills.length > 0 };
}
// wapsi ke badle ka bill — SIRF andaza (PC yeh rishta nahi jaanta)
function badla(r, k) {
  if (r.sid) return `🔗 bill #${E(r.sno || r.sid)} se juri${r.st ? ' (' + R(r.st) + ')' : ''}${r.sday && r.sday !== DAY ? ' · ' + E(r.sday) : ''}`;
  const nm = String(r.p || '').trim().toLowerCase();
  if (!k.has) return 'badle ka bill: pata nahi';
  if (nm && !/counter|cash|walk/i.test(nm)) { const l = k.live.filter(b => String(b.p || '').trim().toLowerCase() === nm); if (l.length) return `≈ andaza: isi gahak ke aaj ${l.length} bill (${R(l.reduce((n, b) => n + (Number(b.t) || 0), 0))})`; return '⚠ isi gahak ka aaj koi bill nahi'; }
  const near = k.live.filter(b => Math.abs((Number(b.t) || 0) - (Number(r.t) || 0)) <= Math.max(50, (Number(r.t) || 0) * 0.15));
  return near.length ? `≈ andaza: lag bhag isi raqam ke ${near.length} bill aaj bane` : 'badle ka bill: pata nahi (counter gahak)';
}

// ---- screen ----
const ln = (a, b, c) => `<div class="sr-ln ${c || ''}"><span>${a}</span><b>${b}</b></div>`;
const IT_ON = false;   // v2.365.0 (malik: 'plus minus nazar hi nahi aana chahiye') — Items se hisaab chhupa; wapas = true
const sec = (key, ic, title, right, body, open) => `<details class="sr-sec" data-sr-sec="${key}"${open ? ' open' : ''}><summary><span>${ic} ${title}</span><b>${right}</b><i>▾</i></summary><div class="sr-body">${body}</div></details>`;
const billRow = b => `<div class="sr-row${b.x ? ' x' : ''}"><span><b>#${E(b.no || b.id)}</b> ${E(b.p || '')}${b.cr ? ' <u>udhaar</u>' : ''}</span><small>${E(tm(b.tm))}${b.pc ? ' · 🖥 ' + E(b.pc) : ''}${b.by ? ' · ' + E(b.by) : ''}${b.n ? ' · ' + b.n + ' item' : ''}</small><em>${R(b.t)}</em></div>`;
const more = (l, n) => l.length > n ? `<small class="sr-more">… aur ${l.length - n} (PDF mein sab)</small>` : '';
// v1.3: wholesale bill + us ke items (tadad × rate = raqam) — lines na hon to ⏳
const n2 = x => (Math.round((Number(x) || 0) * 100) / 100).toLocaleString('en-PK', { maximumFractionDigits: 2 });
const wsLines = b => { const v = WL.get(b.id); return v ? v.L : null; };
const wsSum = L => (L || []).reduce((n, l) => n + (Number(l.q) || 0) * (Number(l.r) || 0), 0);
function wsBillHTML(b) {
  const v = WL.get(b.id), L = v ? v.L : null, t = Number(b.t) || 0, df = L && L.length ? Math.round((t - wsSum(L)) * 100) / 100 : 0;
  const rows = (L || []).map(l => { const q = Number(l.q) || 0, r = Number(l.r) || 0; return `<div class="sr-wl"><span>${E(l.n || '?')}</span><b>${q < 0 ? '− ' : ''}${q3(q)} × ${n2(r)} = <strong>${q < 0 ? '− ' : ''}${n2(Math.abs(q * r))}</strong></b></div>`; }).join('');
  const disc = Math.abs(df) >= 1 ? `<div class="sr-wl sub"><span>${df < 0 ? 'Discount / gol (bill items se kam)' : 'Bill items se zyada (gol)'}</span><b>${df < 0 ? '− ' : '+ '}${n2(Math.abs(df))}</b></div>` : '';
  const c = Number(b.c) || 0, pay = b.cr || c < t - 0.5 ? `<small class="sr-wp">💵 Cash mila ${R(c)} · 📒 Udhaar ${R(Math.max(0, t - c))}</small>` : '';
  const st = !v ? '<small class="sr-more">⏳ items aa rahe hain…</small>' : !L.length && (Number(b.n) || 0) > 0 ? '<small class="sr-more">⏳ items abhi shop PC se nahi aaye — thori der mein khud</small>' : (Number(b.n) || 0) > L.length ? `<small class="sr-more">… aur ${b.n - L.length} item (POS mein)</small>` : (v.k !== wlKey(b) ? '<small class="sr-more">⏳ bill badla — naye items aa rahe hain…</small>' : '');
  return `<div class="sr-ret sr-wsb">${billRow(b)}${rows}${disc}${st}${pay}</div>`;
}
// v1.1: 🔎 POS REPORT SE MILAO — malik POS ki Sale Register ka 'Total Sale' likhta hai; app bataye wo kis hisaab se bana (return kaat kar / baghair). Sirf dikhana.
const mlKey = () => 'sam-sr-pos:' + DAY;
const mlGet = () => { try { const v = Number(localStorage.getItem(mlKey())); return v > 0 ? v : 0; } catch { return 0; } };
const R2 = x => 'Rs ' + (Math.round((Number(x) || 0) * 100) / 100).toLocaleString('en-PK', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
function milan(k) {
  const s = k.s, sm = l => l.reduce((n, b) => n + (Number(b.t) || 0), 0);
  const full = k.has && !k.capped, S = full ? sm(k.live) : k.g, F = full ? sm(k.fq) : (Number(s.fqRs) || 0);
  const rAll = k.rtd.reduce((n, r) => n + (Number(r.t) || 0), 0), neg = k.live.filter(b => (Number(b.t) || 0) < 0);
  const c = [
    { k: 'a', t: 'Sirf sale ke bill (return kaate BAGHAIR)', v: S, ret: 0 },
    { k: 'f', t: 'Bill − ALAG cash wapsi (app ka hisaab)', v: S - k.rt, ret: 1 },
    { k: 'b', t: 'Bill − cash wapsi (bill ke andar wali bhi)', v: S - k.rtAll, ret: 2 },
    { k: 'c', t: 'Bill − SAB wapsi (udhaar wali bhi)', v: S - rAll, ret: 2 },
    { k: 'd', t: 'Bill + stock fraq (return kaate baghair)', v: S + F, ret: 0 },
    { k: 'e', t: 'Bill + stock fraq − sab wapsi', v: S + F - rAll, ret: 2 }
  ].filter((x, i, a) => a.findIndex(y => Math.abs(y.v - x.v) < 0.005) === i);
  const pos = mlGet(); let best = null, hint = '';
  if (pos) {
    for (const x of c) { x.d = pos - x.v; if (!best || Math.abs(x.d) < Math.abs(best.d)) best = x; }
    if (best && Math.abs(best.d) >= 2) {   // bacha hua farq kis ek bill / wapsi ke barabar hai?
      const d = Math.abs(best.d), eq = v => Math.abs(Math.abs(Number(v) || 0) - d) < 1.01, out = [];
      for (const b of k.live) if (eq(b.t)) out.push('bill #' + (b.no || b.id) + ' ' + (b.p || ''));
      for (const b of k.cx) if (eq(b.t)) out.push('⛔ cancel bill #' + (b.no || b.id));
      for (const b of k.fq) if (eq(b.t)) out.push('⚖️ fraq bill #' + (b.no || b.id));
      for (const r of k.rtd) if (eq(r.t)) out.push('↩ wapsi #' + r.no);
      hint = out.slice(0, 4).join(' · ');
    }
  }
  return { c, pos, best, ok: !!best && Math.abs(best.d) < 2, hint, neg, negRs: sm(neg), full };
}
function mlHTML(k) {
  const m = milan(k), E2 = x => E(x);
  const inp = `<div class="sr-ml"><input type="text" inputmode="decimal" data-sr-mlv="1" placeholder="POS ka Total Sale" value="${m.pos ? E2(String(m.pos)) : ''}"><button type="button" data-sr-ml="1">🔎 Milao</button></div>
    <small class="sr-note">POS → Sale Register Summary ke AAKHRI safhe ka "Total Sale" yahan likhein (isi tareekh ka).</small>`;
  let res = '';
  if (m.pos) {
    const b = m.best;
    res = m.ok
      ? `<div class="sr-mlr ok"><b>✓ Mil gaya: ${E2(b.t)}</b><small>${b.ret === 2 && k.rtIn >= 1 ? 'POS ka Total return KAAT KAR bana hai — is mein bill ke andar wali wapsi (' + R(k.rtIn) + ') bhi kati hai, jab ke wo bill pehle hi kam tha. App usay dobara minus nahi karti.' : b.ret ? 'POS ka Total return KAAT KAR bana hai — yani POS ka Total = galle ki sale. App bhi return ek hi dafa kaat-ti hai.' : 'POS ke Total mein return KATA NAHI hai (qatarein sirf dikhane ko). App return alag se EK dafa kaat-ti hai — dobara nahi.'}</small></div>`
      : `<div class="sr-mlr bad"><b>≈ Sab se qareeb: ${E2(b.t)}</b><small>Farq ${R2(Math.abs(b.d))} (POS ${b.d > 0 ? 'zyada' : 'kam'})${m.hint ? ' — itni raqam: ' + E2(m.hint) : ' — kisi ek bill / wapsi ke barabar nahi (bill baad mein badla ho sakta hai)'}.</small></div>`;
    res += m.c.map(x => ln((m.ok && x === b ? '✓ ' : '') + x.t, R2(x.v), x === b ? 'tot' : 'sub')).join('');
  }
  const ng = m.neg.length
    ? `<div class="sr-mlr bad"><b>⚠ Sale ke khate mein ${m.neg.length} MINUS bill (${R2(m.negRs)})</b><small>Yeh aksar bill ke andar ki wapsi hoti hai. ↩ Return mein jis par 'bill mein pehle hi kam' likha ho, app usay dobara minus nahi karti.</small></div>` + m.neg.slice(0, 20).map(billRow).join('')
    : (k.has ? `<small class="sr-note">✓ Sale ke khate mein koi minus total wala bill nahi — wapsi sirf '↩ Return' mein hai (ek hi dafa kat-ti hai).</small>` : '');
  return { right: m.pos ? (m.ok ? '✓ mil gaya' : '≈ farq ' + R2(Math.abs(m.best.d))) : 'Total likhein ›', body: inp + res + ng };
}
// v1.2: ➕ / ➖ ITEMS SE HISAAB — malik (22 Nov): "bill ke total ke bajaye plus wali all items ka data, minus wali alehda, udhaar bill bhi plus mein — phir pata chale kya sahi kya ghalat". SIRF dikhana.
function itCalc(k) {
  const t = IT && IT.tot; if (!t) return null;
  const n = x => Number(x) || 0, P = n(t.P), M = n(t.M), T = n(t.T), Rc = n(t.RTc) || n(t.Rc), Ru = n(t.RTu) || n(t.Ru), un = k.un;
  const v = [
    { k: 'a', t: 'Plus − minus − wapsi (sab kaat kar)', v: P - M - un - Rc },
    { k: 'c', t: 'Plus − sirf bill ke andar minus', v: P - M - un },
    { k: 'b', t: 'Sirf plus (koi minus nahi)', v: P - un }
  ];
  for (const x of v) { x.d = x.v - k.withRet; x.gal = k.hona + (k.autoOn ? x.d : 0); }
  return { t, P, Pc: n(t.Pc), Pu: n(t.Pu), M, T, Rc, Ru, un, disc: T - (P - M), v, pl: J(IT.pl), mn: J(IT.mn), rt: J(IT.rt) };
}
const itRow = (a, kind) => kind === 'pl'
  ? `<div class="sr-row"><span><b>${E(a[0])}</b></span><small>× ${E(q3(a[1]))}${a[4] > 0 ? ' · udhaar ' + R(a[4]) : ''} · ${a[5]} bill${a[6] ? ' · #' + E(String(a[6]).split(',').slice(0, 4).join(' #')) : ''}</small><em>${R(a[2])}</em></div>`
  : `<div class="sr-row"><span><b>${E(a[0])}</b></span><small>× ${E(q3(a[1]))} · ${kind === 'rt' ? 'wapsi' : 'bill'} #${E(String(a[kind === 'rt' ? 5 : 4] || '').split(',').slice(0, 4).join(' #'))}${kind === 'rt' && a[3] > 0 ? ' · udhaar ' + R(a[3]) : ''}</small><em>− ${R(a[2])}</em></div>`;
function itList(c) {
  const L = c[itTab] || [], F = itQ ? (x => [...x.hits, ...x.near])(smartFind(L, itQ, a => String(a[0]), a => String(a[0]) + '|' + a[2])) : L;
  return F.length ? F.slice(0, 150).map(a => itRow(a, itTab)).join('') + (F.length > 150 ? `<small class="sr-more">… aur ${F.length - 150} (search karein / PDF mein sab)</small>` : '') : '<p class="sr-none">Koi item nahi.</p>';
}
function itHTML(k) {
  if (IT === undefined) return { right: '⏳', body: '<p class="sr-none">⏳ Items ka hisaab aa raha hai…</p>' };
  const c = IT ? itCalc(k) : null;
  if (!c) return { right: 'nahi bana', body: `<p class="sr-none">🖥 Is din ka item-war hisaab abhi nahi bana (shop PC ka naya version 3–5 min mein lagta hai; purana din = PC se mangwana parta hai).</p><div class="sr-ml"><button type="button" data-sr-itreq="1">${itAsk ? '⏳ PC se maanga — intezar…' : '📥 PC se mangwao'}</button></div>${itAsk && Date.now() - itAsk > 45000 ? '<small class="sr-note">⚠️ 45 s mein jawab nahi aaya — shop PC chal raha hai?</small>' : ''}` };
  const age = IT.at ? Math.max(0, Math.round((Date.now() - Number(IT.at)) / 60000)) : null;
  const top = ln('➕ Plus items · cash bill', R(c.Pc)) + ln('➕ Plus items · udhaar bill', R(c.Pu)) + ln('➕ Plus KUL (' + (IT.np || c.pl.length) + ' item)', R(c.P), 'tot')
    + ln('➖ Bill ke andar minus (' + (IT.nm || c.mn.length) + ')', '− ' + R(c.M)) + ln('↩ Wapsi · cash (' + R(c.Rc) + ') · udhaar (' + R(c.Ru) + ')', '− ' + R(c.Rc + c.Ru))
    + ln('− Udhaar jo cash nahi aaya', '− ' + R(c.un), 'sub') + ln('± Discount / gol (bill total − lines)', sgn(c.disc), 'sub');
  const res = `<div class="sr-gh">Teen tarah ka nateeja <small>(galle ki sale · farq = app ke maujooda hisaab se)</small></div>` + c.v.map(x =>
    `<div class="sr-mlr ${Math.abs(x.d) < 1 ? 'ok' : 'bad'}"><b>${E(x.t)}: ${R(x.v)}</b><small>${Math.abs(x.d) < 1 ? '✓ app ka maujooda hisaab yehi hai' : 'app se ' + (x.d > 0 ? 'ZYADA ' : 'KAM ') + R(Math.abs(x.d))} · galle mein hona ${sgn(x.gal)}</small></div>`).join('')
    + `<small class="sr-note">App abhi: ${R(k.withRet)} (bill ke total − udhaar − cash wapsi). Jis nateeje par "galle mein hona" asal galle se mile, wohi sahi hai.${Math.abs(c.disc) > 1 ? ' Discount / gol ka farq ' + R(Math.abs(c.disc)) + ' lines aur bill total ke beech hai.' : ''}</small>`;
  const tabs = [['pl', '➕ Plus', c.pl.length], ['mn', '➖ Minus', c.mn.length], ['rt', '↩ Wapsi', c.rt.length]].map(a => `<button type="button" class="sr-tab${itTab === a[0] ? ' is-in' : ''}" data-sr-ittab="${a[0]}">${a[1]} · ${a[2]}</button>`).join('');
  const list = `<div class="sr-ml"><input type="search" data-sr-itq="1" placeholder="🔍 item ka naam" value="${E(itQ)}">${tabs}</div><div data-sr-itlist="1">${itList(c)}</div>`;
  return { right: R(c.P) + ' / − ' + R(c.M), body: top + res + list + `<small class="sr-note">${age == null ? '' : 'PC ka hisaab: ' + (age < 1 ? 'abhi' : age + ' min pehle') + ' · '}cancel aur stock fraq ke bill shamil nahi · raqam = tadad × rate.</small>` };
}
const itSafe = k => { try { return itHTML(k); } catch (e) { return { right: '⚠', body: '<p class="sr-none">⚠ Items ka hisaab nahi dikha: ' + E(e?.message || e) + '</p>' }; } };
function html() {
  const head = `<div class="sr-hd"><div><b>🧾 Sale ki report</b><small>${E(dayTxt(DAY))}${DAY === C.today() ? ' · Aaj' : ''}</small></div><span class="sr-hb"><button type="button" data-sr-pdf="1" title="PDF">📄 PDF</button><button type="button" data-sr-print="1" title="Dukan printer">🖨</button><button type="button" class="cl" data-sr-close="1" aria-label="Band">✕</button></span></div>`;
  if (DOC === undefined) return head + '<p class="sr-none">⏳ POS ka hisaab aa raha hai…</p>';
  if (DOC === null) return head + '<p class="sr-none">❌ POS ka data nahi parh sake (ijazat / internet).</p>';
  const k = calc();
  if (!k) return head + '<p class="sr-none">🖥 Is din ka POS hisaab nahi mila — shop PC us din chal raha tha? (aaj ka ho to 3–5 min intezar)</p>';
  const s = k.s, cnt = (l, n) => k.has ? l.length : n;
  const top = `<div class="sr-two"><div class="sr-card a"><small>↩ Return MINUS kar ke</small><b>${R(k.withRet)}</b><i>galle ki sale (asal cash)</i></div><div class="sr-card b"><small>Return ke BAGHAIR</small><b>${R(k.noRet)}</b><i>${k.rt < 1 ? 'aaj alag wapsi nahi — dono barabar' : 'agar wapsi par paisa nahi gaya'}</i></div></div>
   <div class="sr-gal"><div class="sr-gh">⚖️ Galle mein hona chahiye <small>(Sale + Wasooli + Kal ka change − Kharcha − Aaj ka change)</small></div>
    ${k.autoOn && Math.abs(k.honaD - k.hona) >= 1 ? ln('Daily Sale mein abhi', sgn(k.honaD), 'sub') : ''}${ln('↩ Return minus kar ke', sgn(k.hona), k.hona < -1 ? 'bad' : 'ok')}${k.autoOn ? ln('Return ke baghair', sgn(k.honaNo), k.honaNo < -1 ? 'bad' : 'ok') : ''}
    <small>${k.hona < -1 ? '⚠ Minus = hisaab mein aaya paisa kam likha hai (galle se zyada nikalna mumkin nahi): ya koi wasooli / sale nahi likhi, ya kuch wapsi par asal mein paisa wapas nahi gaya.' : 'Yeh raqam galle mein Aaj ke change ke ILAWA honi chahiye (jo aap ne nikali / ghar le gaye).'}${k.autoOn && Math.abs(k.honaD - k.hona) >= 1 ? ' · Daily Sale mein POS report ki poori raqam lagi hai (udhaar ' + R(k.un) + ' bhi), yahan sirf asal cash sale li gayi hai.' : ''}${k.autoOn ? '' : ' · Auto sale band hai — Daily mein haath ki sale lagi hai, is liye doosri line nahi.'}</small></div>`;
  const kul = ln('💵 Cash bills · ' + cnt(k.cashB, '—'), R(s.gc)) + ln('📒 Udhaar bills · ' + cnt(k.udhB, '—'), R(s.gu)) + (s.ws ? ln('📦 is mein Wholesale · ' + s.ws, R(s.wsRs), 'sub') : '') + ln('Kul (POS Sale report)', R(k.g), 'tot')
    + ln('− Udhaar jo cash nahi mila', '− ' + R(k.un)) + ln('= Wapsi se pehle', R(k.noRet), 'tot') + ln('− Alag cash wapsi · ' + k.rtN, '− ' + R(k.rt)) + (k.rtIn >= 1 ? ln('↩ Bill ke andar kati · ' + k.rtInN + ' (dobara nahi)', R(k.rtIn), 'sub') : '') + ln('= Galle ki sale', R(k.withRet), 'tot')
    + (k.has ? `<details class="sr-in"><summary>Sab bill dekhein (${k.live.length})</summary>${k.live.slice(0, 80).map(billRow).join('')}${more(k.live, 80)}</details>` : '');
  const cxB = k.has ? (k.cx.length ? k.cx.slice(0, 80).map(billRow).join('') + more(k.cx, 80) : '<p class="sr-none">Koi cancel bill nahi.</p>') : '<p class="sr-none">Is din ki bill list nahi mili (sirf ginti).</p>';
  const rlB = C.can?.('sale.retled') ? `<button type="button" class="sr-rlb" data-rld-open="${E(DAY)}">📒 Return ledger — kis PC / login se, waqt ke saath</button>` : '';   // v2.449.0: ↩ Sale return ledger (ret-ledger.js)
  const rtB = rlB + (k.rtd.length ? `<small class="sr-note">Alag cash wapsi ${k.rtN} (${R(k.rt)}) galle se MINUS${k.rtIn >= 1 ? ' · bill ke andar ki ' + k.rtInN + ' (' + R(k.rtIn) + ') bill mein pehle hi kam — dobara minus NAHI' : ''} · udhaar party ki ${k.rtUdh.length} (${R(k.rtUdhRs)}) minus NAHI (cash nahi gaya)${s.rtL != null ? ' · bill se juri ' + (s.rtL || 0) + ' · alag ' + (s.rtA || 0) : ''}</small>` + k.rtd.map(r => `<div class="sr-ret"><div class="sr-row"><span><b>↩ #${E(r.no)}</b> ${E(r.p || '')}${r.cr && !isWs(r.p) ? ' <u>udhaar — minus nahi</u>' : k.inB.f(r) ? ' <u>bill mein pehle hi kam</u>' : ''}</span><small>${E(badla(r, k))}</small><em>${R(r.t)}</em></div>${(r.it || []).map(a => `<div class="sr-it"><span>${E(a[0])}</span><b>${q3(a[1])} × ${R(a[2])}</b></div>`).join('')}${r.itn > (r.it || []).length ? `<small class="sr-more">… aur ${r.itn - r.it.length} item</small>` : ''}</div>`).join('') : `<p class="sr-none">${s.rok === false ? 'Wapsi ka data PC se nahi aaya.' : 'Koi wapsi nahi.'}</p>`);
  const byNo = new Map(); for (const a of k.mn) { const n = String(a[0]); if (!byNo.has(n)) byNo.set(n, []); byNo.get(n).push(a); }
  const mnB = k.mn.length ? `<small class="sr-note">Yeh minus bill ke TOTAL mein pehle se shamil hai (bill utna kam bana) — dobara minus nahi hota.</small>` + [...byNo].map(([no, l]) => `<div class="sr-ret"><div class="sr-row"><span><b>🧾 Bill #${E(no)}</b></span><small>${l.length} minus line</small><em>− ${R(l.reduce((n, a) => n + Math.abs(a[2]) * a[3], 0))}</em></div>${l.map(a => `<div class="sr-it"><span>${E(a[1])}</span><b>− ${q3(a[2])} × ${R(a[3])}</b></div>`).join('')}</div>`).join('') : `<p class="sr-none">${s.mn == null ? 'Minus items ki list PC se nahi aayi.' : 'Kisi bill mein minus item nahi.'}</p>`;
  return head + `<div class="sr-scroll">${top}
   ${sec('kul', '🧾', 'Kul bill · ' + (s.n || 0), R(k.g), kul, true)}
   ${(k.wsB.length || s.ws) ? sec('ws', '📦', 'Wholesale ke bill · ' + (k.has ? k.wsB.length : (s.ws || 0)), R(s.wsRs), '<small class="sr-note">Yeh bill upar ke Kul bill mein pehle se shamil hain (dobara jama nahi hote). Har bill ke neeche items: tadad × rate = raqam (POS ke rate).</small>' + ln('Kul wholesale', R(s.wsRs), 'tot') + ln('is mein cash mila', R(s.wsCash), 'sub') + (k.has ? k.wsB.slice(0, 80).map(wsBillHTML).join('') + more(k.wsB, 80) : '')) : ''}
   ${IT_ON ? (it => sec('it', '➕➖', 'Items se hisaab', it.right, it.body))(itSafe(k)) : ''}
   ${(ml => sec('ml', '🔎', 'POS report se milao', ml.right, ml.body))(mlHTML(k))}
   ${sec('cx', '⛔', 'Cancel · ' + (s.cx || 0), R(s.cxRs), '<small class="sr-note">Cancel bill kisi hisaab mein shamil nahi.</small>' + cxB)}
   ${sec('rt', '↩', 'Return · ' + k.rtd.length, R(k.rtAll + k.rtUdhRs), rtB)}
   ${sec('mn', '➖', 'Bill ke andar minus · ' + k.mn.length, '− ' + R(k.mnRs), mnB)}
   ${s.fq ? sec('fq', '⚖️', 'Stock fraq ke bill · ' + s.fq, R(s.fqRs), '<small class="sr-note">Ginti ke farq wale bill — sale mein shamil nahi.</small>' + (k.has ? k.fq.slice(0, 60).map(billRow).join('') : '')) : ''}
   <p class="sr-ft">Sirf dikhane ke liye — Daily Sale ka hisaab is se nahi badalta. ${k.capped ? 'Bill list aakhri 600 bill tak hai (raqam poori). ' : ''}"≈ andaza" = app ka andaza, pakka nahi.</p></div>`;
}
const sgn = x => (x < -0.5 ? '− ' : '') + R(Math.abs(x));
function paint() { const d = dlg(); if (!d) return;
  if (document.activeElement?.matches?.('[data-sr-itq]')) { const k0 = DOC ? calc() : null, c0 = k0 && IT ? itCalc(k0) : null, b0 = d.querySelector('[data-sr-itlist]'); if (c0 && b0) { b0.innerHTML = itList(c0); return; } }   // v1.2: likhte waqt khirki dobara nahi (focus na toote)
  const open = [...d.querySelectorAll('details[open][data-sr-sec]')].map(x => x.dataset.srSec), had = !!d.querySelector('.sr-scroll'), y = d.querySelector('.sr-scroll')?.scrollTop || 0; d.innerHTML = html(); if (had) { d.querySelectorAll('details[data-sr-sec]').forEach(x => { x.open = open.includes(x.dataset.srSec); }); const sc = d.querySelector('.sr-scroll'); if (sc) sc.scrollTop = y; } }

// ---- PDF (har table content ka SEEDHA bacha) + thermal ----
function pdfHTML(k) {
  const s = k.s, tr = (a, b) => `<tr><td>${a}</td><td style="text-align:right">${b}</td></tr>`, h = t => `<h2>${t}</h2>`;
  const bt = l => `<table><thead><tr><th>Bill</th><th>Gahak</th><th>Waqt</th><th>Counter</th><th style="text-align:right">Raqam</th></tr></thead><tbody>${l.map(b => `<tr><td>#${E(b.no || b.id)}</td><td>${E(b.p || '')}${b.cr ? ' (udhaar)' : ''}</td><td>${E(tm(b.tm))}</td><td>${E(b.pc || '')}</td><td style="text-align:right">${R(b.t)}</td></tr>`).join('')}</tbody></table>`;
  let o = `<h1>Sale ki report — ${E(dayTxt(DAY))}</h1>` + h('Khulasa') + `<table><tbody>${tr('Cash bills (' + (k.has ? k.cashB.length : '-') + ')', R(s.gc))}${tr('Udhaar bills (' + (k.has ? k.udhB.length : '-') + ')', R(s.gu))}${s.ws ? tr('is mein Wholesale bill (' + s.ws + ')', R(s.wsRs)) : ''}${tr('<b>Kul bill ' + (s.n || 0) + ' (POS Sale report)</b>', '<b>' + R(k.g) + '</b>')}${tr('- Udhaar jo cash nahi mila', '- ' + R(k.un))}${tr('<b>Return ke BAGHAIR</b>', '<b>' + R(k.noRet) + '</b>')}${tr('- Alag cash wapsi (' + k.rtN + ')', '- ' + R(k.rt))}${k.rtIn >= 1 ? tr('Bill ke andar kati wapsi (' + k.rtInN + ') - bill mein pehle hi kam, dobara minus nahi', R(k.rtIn)) : ''}${tr('<b>Return MINUS kar ke (galle ki sale)</b>', '<b>' + R(k.withRet) + '</b>')}${tr('Cancel bill (' + (s.cx || 0) + ') - shamil nahi', R(s.cxRs))}${tr('Udhaar party ki wapsi (' + k.rtUdh.length + ') - minus nahi', R(k.rtUdhRs))}${tr('Bill ke andar minus lines (' + k.mn.length + ') - bill mein pehle se', '- ' + R(k.mnRs))}${s.fq ? tr('Stock fraq ke bill (' + s.fq + ') - shamil nahi', R(s.fqRs)) : ''}${k.autoOn && Math.abs(k.honaD - k.hona) >= 1 ? tr('Galle mein hona - Daily Sale mein abhi', sgn(k.honaD)) : ''}${tr('Galle mein hona (return minus kar ke)', sgn(k.hona))}${k.autoOn ? tr('Galle mein hona (return ke baghair)', sgn(k.honaNo)) : ''}</tbody></table>`;
  if (k.rtd.length) o += h('Return (' + k.rtd.length + ')') + `<table><thead><tr><th>Wapsi</th><th>Gahak</th><th>Items</th><th>Badle ka bill</th><th style="text-align:right">Raqam</th></tr></thead><tbody>${k.rtd.map(r => `<tr><td>#${E(r.no)}</td><td>${E(r.p || '')}${r.cr && !isWs(r.p) ? ' (udhaar)' : k.inB.f(r) ? ' (bill mein pehle hi kam)' : ''}</td><td>${(r.it || []).map(a => E(a[0]) + ' ' + q3(a[1])).join(', ')}</td><td>${E(badla(r, k).replace(/[^\x20-\x7e]/g, '').trim())}</td><td style="text-align:right">${R(r.t)}</td></tr>`).join('')}</tbody></table>`;
  if (k.mn.length) o += h('Bill ke andar minus (' + k.mn.length + ')') + `<table><thead><tr><th>Bill</th><th>Item</th><th>Tadad</th><th style="text-align:right">Raqam</th></tr></thead><tbody>${k.mn.map(a => `<tr><td>#${E(a[0])}</td><td>${E(a[1])}</td><td>- ${q3(a[2])}</td><td style="text-align:right">- ${R(Math.abs(a[2]) * a[3])}</td></tr>`).join('')}</tbody></table>`;
  const ic = IT_ON && IT ? itCalc(k) : null;
  if (ic) { const it3 = (L, mnus, bi) => `<table><thead><tr><th>Item</th><th>Tadad</th><th>Bill</th><th style="text-align:right">Raqam</th></tr></thead><tbody>${L.map(a => `<tr><td>${E(a[0])}</td><td>${E(q3(a[1]))}</td><td>${E(String(a[bi] || '').split(',').slice(0, 5).join(', '))}</td><td style="text-align:right">${mnus ? '- ' : ''}${R(a[2])}</td></tr>`).join('')}</tbody></table>`;
    o += h('Items se hisaab') + `<table><tbody>${tr('Plus items - cash bill', R(ic.Pc))}${tr('Plus items - udhaar bill', R(ic.Pu))}${tr('<b>Plus KUL</b>', '<b>' + R(ic.P) + '</b>')}${tr('Bill ke andar minus', '- ' + R(ic.M))}${tr('Wapsi cash', '- ' + R(ic.Rc))}${tr('Wapsi udhaar', '- ' + R(ic.Ru))}${tr('Udhaar jo cash nahi aaya', '- ' + R(ic.un))}${tr('Discount / gol', sgn(ic.disc))}${ic.v.map(x => tr('<b>' + E(x.t) + '</b> (galle mein hona ' + sgn(x.gal) + ')', '<b>' + R(x.v) + '</b>')).join('')}</tbody></table>`;
    if (ic.mn.length) o += h('Minus items (' + ic.mn.length + ')') + it3(ic.mn, 1, 4);
    if (ic.rt.length) o += h('Wapsi ki items (' + ic.rt.length + ')') + it3(ic.rt, 1, 5);
    if (ic.pl.length) o += h('Plus items (' + ic.pl.length + ')') + it3(ic.pl, 0, 6); }
  if (k.wsB.length) o += h('Wholesale ke bill (' + k.wsB.length + ') - kul ' + R(s.wsRs)) + `<table><thead><tr><th>Bill / Item</th><th>Tadad</th><th style="text-align:right">Rate</th><th style="text-align:right">Raqam</th></tr></thead><tbody>${k.wsB.map(b => {   // v1.3: har bill + items
    const L = wsLines(b) || [], t = Number(b.t) || 0, df = L.length ? Math.round((t - wsSum(L)) * 100) / 100 : 0, c = Number(b.c) || 0;
    return `<tr><td><b>#${E(b.no || b.id)} ${E(b.p || '')}${b.cr ? ' (udhaar)' : ''} - ${E(tm(b.tm))}${b.pc ? ' - ' + E(b.pc) : ''}</b></td><td>${Number(b.n) || L.length} item</td><td></td><td style="text-align:right"><b>${R(t)}</b></td></tr>`
      + (L.length ? L.map(l => `<tr><td>${E(l.n || '?')}</td><td>${Number(l.q) < 0 ? '- ' : ''}${q3(l.q)}</td><td style="text-align:right">${n2(l.r)}</td><td style="text-align:right">${Number(l.q) < 0 ? '- ' : ''}${n2(Math.abs((Number(l.q) || 0) * (Number(l.r) || 0)))}</td></tr>`).join('') : `<tr><td>(items shop PC se nahi aaye)</td><td></td><td></td><td></td></tr>`)
      + (Math.abs(df) >= 1 ? `<tr><td>${df < 0 ? 'Discount / gol' : 'Bill items se zyada (gol)'}</td><td></td><td></td><td style="text-align:right">${df < 0 ? '- ' : '+ '}${n2(Math.abs(df))}</td></tr>` : '')
      + (b.cr || c < t - 0.5 ? `<tr><td>Cash mila ${R(c)} - Udhaar ${R(Math.max(0, t - c))}</td><td></td><td></td><td></td></tr>` : '');
  }).join('')}</tbody></table>`;
  if (k.cx.length) o += h('Cancel bill (' + k.cx.length + ')') + bt(k.cx);
  if (k.live.length) o += h('Sab bill (' + k.live.length + ')') + bt(k.live);
  return o;
}
function slipText(k) {
  const s = k.s, n = x => 'Rs ' + Math.round(Number(x) || 0).toLocaleString('en-US'), L = (a, b) => a + ': ' + b;
  return ['*SALE REPORT ' + DAY + '*', '', L('Cash bills', n(s.gc)), L('Udhaar bills', n(s.gu)), ...(s.ws ? [L('  wholesale ' + s.ws, n(s.wsRs))] : []), '*' + L('Kul bill ' + (s.n || 0), n(k.g)) + '*', L('- Udhaar baqi', n(k.un)), '*' + L('Return ke BAGHAIR', n(k.noRet)) + '*', L('- Alag wapsi cash ' + k.rtN, n(k.rt)), ...(k.rtIn >= 1 ? [L('  bill mein kati ' + k.rtInN, n(k.rtIn))] : []), '*' + L('Return MINUS (galla)', n(k.withRet)) + '*', '',
    L('Cancel ' + (s.cx || 0) + ' (shamil nahi)', n(s.cxRs)), L('Udhaar wapsi ' + k.rtUdh.length, n(k.rtUdhRs)), L('Bill mein minus ' + k.mn.length, n(k.mnRs)), '', L('Galle mein hona', (k.hona < 0 ? '- ' : '') + n(Math.abs(k.hona))), ...(k.autoOn ? [L('  return ke baghair', (k.honaNo < 0 ? '- ' : '') + n(Math.abs(k.honaNo)))] : []),
    ...((ic => ic ? ['', '*ITEMS SE*', L('Plus kul', n(ic.P)), L('  cash bill', n(ic.Pc)), L('  udhaar bill', n(ic.Pu)), L('Bill mein minus', n(ic.M)), L('Wapsi cash', n(ic.Rc)), L('Wapsi udhaar', n(ic.Ru)), ...ic.v.map(x => L(x.t.slice(0, 26), n(x.v)))] : [])(IT_ON && IT ? itCalc(k) : null)),
    ...(k.rtd.length ? ['', '*RETURN*', ...k.rtd.map(r => '#' + r.no + ' ' + String(r.p || '').slice(0, 16) + ' ' + n(r.t) + (k.inB.f(r) ? ' (bill mein)' : ''))] : [])].join('\n');
}
async function onClick(e) {
  const t = e.target.closest?.('[data-sr-open],[data-sr-close],[data-sr-pdf],[data-sr-print],[data-sr-ml],[data-sr-ittab],[data-sr-itreq]'); if (!t || !C) return;
  const d = t.dataset;
  if (d.srOpen) { srOpen(C.day()); return; }
  if (d.srClose) { dlg()?.close(); return; }
  if (d.srIttab) { itTab = d.srIttab; paint(); return; }
  if (d.srItreq) { try { await C.cloud.requestPosItems(DAY); itAsk = Date.now(); paint(); setTimeout(() => { if (dlg()?.open && !(IT && IT.tot)) paint(); }, 46000); } catch (er) { C.notice('❌ ' + (er?.message || er)); } return; }
  if (d.srMl) { const v = Number(String(dlg()?.querySelector('[data-sr-mlv]')?.value || '').replace(/[^0-9.]/g, '')); try { if (v > 0) localStorage.setItem(mlKey(), String(v)); else localStorage.removeItem(mlKey()); } catch {} paint(); return; }
  const k = DOC ? calc() : null; if (!k) { C.notice('Report abhi tayyar nahi'); return; }
  if (d.srPdf) {   // v1.3: pehle wholesale ke items (8 s tak), phir PDF
    if (k.wsB.length && k.wsB.some(b => wlNeed(b, Date.now()))) { t.disabled = true; t.textContent = '⏳ items…'; try { await Promise.race([wlLoad(), new Promise(r => setTimeout(r, 8000))]); } catch {} t.disabled = false; t.textContent = '📄 PDF'; }
    const k2 = DOC ? calc() || k : k; dlg()?.close(); C.pdf(pdfHTML(k2), 'Sale report ' + DAY); return; }
  if (d.srPrint) {
    if (!confirm('Dukan ke thermal printer par Sale report chhapein?')) return;
    t.disabled = true; t.textContent = '⏳';
    try {
      const id = await C.cloud.requestKhataPrint({ j: JSON.stringify({ k: 'txt', t: 'SALE REPORT', x: slipText(k) }), name: 'Sale report ' + DAY, byName: C.name() });
      let done = false; const un = C.cloud.watchKhataPrint?.(id, x => { const st = x?.status; if (!st || st === 'new' || done) return; done = true; try { un?.(); } catch {} t.textContent = st === 'done' ? '✅' : '✕'; C.notice(st === 'done' ? '🖨 Report chhap gayi' : '✕ Nahi chhapi: ' + (x.err || st)); setTimeout(() => { t.disabled = false; t.textContent = '🖨'; }, 2500); });
      setTimeout(() => { if (done) return; done = true; try { un?.(); } catch {} t.disabled = false; t.textContent = '⚠️'; C.notice('⚠️ 45 s mein PC ka jawab nahi aaya — shop PC chal raha hai?'); }, 45000);
    } catch (er) { t.disabled = false; t.textContent = '🖨'; C.notice('❌ Print nahi gaya: ' + (er?.message || er)); }
  }
}
