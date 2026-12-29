// larka.js — 👦 LARKA SALE REPORT (sirf malik / jis Full mulazim par "v:larka" ka tick ho)
// v2.609.0: NAYI SCREEN (malik ka namoona): upar EK patti (tareekh + kul raqam), neeche har larka 2 patli line — "58% upar" = aam larke se itna behtar.
//   Dabao = wahin khule (kis cheez mein upar, aakhri din, Bills, sirf us ki PDF). Baqi chips (POS user · wholesale · jori · tarteeb · naam · number) ⋮ mein.
//   Tareekh ka chip sanjha: rp-nx.js. Ranking hamesha chalu (alag chip nahi), lafz "Score" kahin nahi.
// Data: PC larka-stats.js har 5 min: posStats/larka (din-wise jor, shuru se) · bills 10-10 din ke hisson mein posStats/larka-b-<saal-mahina>-<1|2|3>
//   (Bills kholne par hi utarte hain; purana PC = posStats/larka-bills). App POS mein kuch LIKHTI nahi.
//   sum: { gd, larka:{ men:[{id,name}], days:[[din,id,bills,total]], bina:[[din,bills,total]], wdays, wbina }, user:{ men, days, wdays } }
//   bill: [billNo, din, waqt, larkaId, total (-1 = sab maal godam ka), udhaar, gahak, wholesale, SaleID, userId (-1 = stock farq), poora total (alag ho to)]
// Larka (SP Man) = POS Sale screen par chuna larka · POS user = jis login se bill bana. Cancel bill nahi ginte. AI NAHI.
import { nxIc, nxSearch } from './nx-ic.js?v=2.609.0';
import { makePeriod, haal, upTxt, upCls, win, rowToggle, rowShut, onBack, dayOf, toDate, addDays, isDay, short, span, weekStart, daysIn, today, MON, DIN, clk } from './rp-nx.js?v=2.609.0';
const $ = id => document.getElementById(id);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const num = n => new Intl.NumberFormat('en-PK').format(Math.round(Number(n) || 0));
const get = (k, d) => { try { return localStorage.getItem(k) ?? d; } catch { return d; } };
const keep = (k, v) => { try { localStorage.setItem(k, v); } catch {} };

let cloud = null, notice = () => {}, pdfOf = null, isOwner = () => false;
let sum = null, sumAt = 0, cache = 1, err = '', loaded = false, stop = null, tick = null, t0 = 0, late = false, dirty = false;
const st = { by: 'larka', ws: get('lk-ws', '0') === '1', team: get('lk-rkteam', '1') !== '0', sort: get('lk-sort', 'up'), view: '', open: '', days: 40 };
const P = makePeriod({ ls: 'sam-rp-larka', root: 'lkRoot', all: true, onChange: () => { st.open = ''; st.days = 40; st.view = ''; paint(); },
  first: () => (sum?.[st.by]?.days || []).reduce((a, r) => (!a || r[0] < a ? r[0] : a), ''),
  months: () => { const t = today().slice(0, 7), pm = addDays(t + '-01', -1).slice(0, 7); return [...new Set((sum?.[st.by]?.days || []).map(r => r[0].slice(0, 7)))].filter(m => m < pm).sort().reverse().slice(0, 6); }, onShut: () => { if (dirty) { dirty = false; paint(); } } });
onBack(() => { if (!$('lkRoot') || !st.open) return false; st.open = ''; return rowShut('lkRoot'); });

export function larkaSetup(o) { cloud = o.cloud || cloud; notice = o.notice || notice; pdfOf = o.pdf || pdfOf; isOwner = o.owner || isOwner; }
export function larkaStop() { waStopAll(); for (const f of [stop, rkStop]) { try { f && f(); } catch {} } stop = rkStop = null; clearInterval(tick); tick = null; }
function watch() {
  if (!stop) {
    t0 = Date.now(); late = false; err = '';
    stop = cloud?.listenLarkaSum ? cloud.listenLarkaSum(x => { const same = loaded && x.sum && x.at === sumAt && !err; if (x.sum) sum = x.sum; if (x.at) sumAt = x.at; cache = x.c; err = x.err || ''; loaded = !!sum || !x.c || !!err; if (same) paintHaal(); else fresh(); }) : null;
    if (!stop) { loaded = true; err = 'app purani hai'; }
  }
  if (!rkStop && cloud?.listenLarkaRank) rkStop = cloud.listenLarkaRank(x => { if (x && !rkDirty) { const n = { al: x.al || {}, out: x.out || {} }, ch = JSON.stringify(n) !== JSON.stringify(rk); rk = n; if (ch) { fresh(); if ($('lkNaam')) namPaint(); } } });
  if (!tick) tick = setInterval(() => { if (!$('lkRoot')) { larkaStop(); return; } paintHaal(); if (!sum && !late && Date.now() - t0 > 9000) { late = true; paint(); } }, 3000);
}
const fresh = () => { if (P.isOpen()) dirty = true; else paint(); };   // tareekh chunte waqt neeche se screen na badle

// ---------- hisaab ----------
const A = x => Array.isArray(x) ? x : [];
function S() {
  const s = sum?.[st.by] || {};   // wholesale ke baghair = din ki ginti MINUS wholesale ka hissa (PC deta hai)
  const less = (rows, w, k) => { if (st.ws || !w.length) return rows; const m = new Map(w.map(r => [k(r), r]));
    return rows.map(r => { const x = m.get(k(r)); return x ? (r.length === 4 ? [r[0], r[1], r[2] - x[2], r[3] - x[3]] : [r[0], r[1] - x[1], r[2] - x[2]]) : r; }).filter(r => (r.length === 4 ? r[2] : r[1]) > 0); };
  return { hasWs: Array.isArray(s.wdays), men: A(s.men), days: less(A(s.days), A(s.wdays), r => r[0] + '|' + r[1]), bina: less(A(s.bina), A(s.wbina), r => r[0]) };
}
//   Muqabla: har din usi din ke larkon ki average se (100 = aam larka) — 50% sale + 30% gahak + 20% fi bill; jori = FI BANDA. Rash / chhutti ka asar khatam.
//   Jori (naam mein + / & / ,) ikatthi = ek team · alag = sale aadhi-aadhi. Ek larke ke kai naam + "ranking se bahar" = malik ke chune (blueAccess/larkaRank).
let rk = { al: {}, out: {} }, rkStop = null, rkDirty = false, rkSt = '';
const nk = x => String(x || '').toLowerCase().replace(/[^a-z0-9؀-ۿ ]+/g, ' ').replace(/\s+/g, ' ').trim();
const tc = x => String(x || '').replace(/(^|\s)\S/g, c => c.toUpperCase());
const parts = name => String(name || '').split(/\s*(?:\+|&|,|\/|\band\b)\s*/i).map(nk).filter(Boolean);
const canon = k => { let x = k, n = 0; while (rk.al[x] && rk.al[x] !== x && n++ < 6) x = rk.al[x]; return x; };
const autoOut = k => /default|counter\s*sale|walk\s*in/.test(k);
const isOut = k => !!rk.out[k] || autoOut(k);
function collect(s, from, to) {
  const M = new Map(), byDay = new Map(), nameOf = new Map(s.men.map(m => [m.id, m.name]));
  const add = (k, o0, day, id, t, n) => {
    const o = M.get(k) || { k, t: 0, n: 0, by: new Map(), ids: new Set(), jori: false, light: false, ...o0 }; M.set(k, o); o.t += t; o.n += n; o.ids.add(id); if (o0.jori) o.jori = true;
    const b = o.by.get(day) || { t: 0, n: 0 }; b.t += t; b.n += n; o.by.set(day, b);
    if (o.light) return; let m = byDay.get(day); if (!m) byDay.set(day, m = new Map()); m.set(k, b);
  };
  for (const [day, id, n0, t0] of s.days) {
    const n = Number(n0), t = Number(t0); if (day < from || day > to || !(n > 0)) continue; const nm = String(nameOf.get(id) || 'ID ' + id);
    if (st.by === 'user') { add('u' + id, { nm, size: 1 }, day, id, t, n); continue; }
    const ps = parts(nm), inn = ps.filter(p => !isOut(p) && !isOut(canon(p)));
    if (!inn.length) { add('~' + nk(nm), { nm: tc(nm), size: 1, light: true }, day, id, t, n); continue; }   // Default / ranking se bahar — neeche halki line
    if (st.team) { const cs = [...new Set(inn.map(canon))]; add([...cs].sort().join('+'), { nm: cs.map(tc).join(' + '), size: cs.length, jori: cs.length > 1 }, day, id, t, n); continue; }
    for (const p of ps) { const c = canon(p), z = ps.length; if (isOut(p) || isOut(c)) add('~' + p, { nm: tc(p), size: 1, light: true }, day, id, t / z, n / z); else add(c, { nm: tc(c), size: 1, jori: z > 1 }, day, id, t / z, n / z); }
  }
  const sc = new Map();
  for (const m of byDay.values()) {
    const U = [...m.entries()].map(([k, x]) => { const z = M.get(k).size || 1; return { k, t: x.t / z, n: x.n / z, f: x.n ? x.t / x.n : 0 }; });
    const avg = f => { const v = U.map(f).filter(z => z > 0); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : 0; }, aT = avg(u => u.t), aN = avg(u => u.n), aF = avg(u => u.f);
    for (const u of U) { const iS = aT ? u.t / aT * 100 : 100, iN = aN ? u.n / aN * 100 : 100, iF = aF && u.f ? u.f / aF * 100 : 100, o = sc.get(u.k) || { s: 0, iS: 0, iN: 0, iF: 0, c: 0 };
      o.s += 0.5 * iS + 0.3 * iN + 0.2 * iF; o.iS += iS; o.iN += iN; o.iF += iF; o.c++; sc.set(u.k, o); }
  }
  return [...M.values()].map(o => { const z = sc.get(o.k), c = z?.c || 0, din = o.by.size; return { ...o, din, roz: din ? o.t / din : 0, fi: o.n ? o.t / o.n : 0, score: c ? z.s / c : 0, iS: c ? z.iS / c : 0, iN: c ? z.iN / c : 0, iF: c ? z.iF / c : 0 }; });
}
const VAL = { up: x => x.score, roz: x => x.roz, kul: x => x.t, bill: x => x.n };
let last = null;   // aakhri bana hisaab (khulne / PDF / bills ke liye)
function build() {
  const s = S(), [from, to] = P.range(), all = collect(s, from, to), len = daysIn(from, to), sort = st.by === 'user' && st.sort === 'up' ? 'kul' : st.sort, val = VAL[sort] || VAL.up;
  const prev = new Map(P.key() === 'all' ? [] : collect(s, addDays(from, -len), addDays(from, -1)).map(x => [x.k, x.score]));
  for (const x of all) { const p = prev.get(x.k); x.up = p && x.score ? Math.round(x.score - p) : null; }
  const srt = (a, b) => val(b) - val(a) || b.t - a.t, main0 = all.filter(x => !x.light).sort(srt), light = all.filter(x => x.light).sort((a, b) => b.t - a.t);
  const mx = Math.max(0, ...main0.map(x => x.din)), few = x => st.by === 'larka' && mx >= 6 && x.din <= 2;   // 1-2 din wala mahine bhar walon se nahi milta
  const main = main0.filter(x => !few(x)), kam = main0.filter(few);
  const days = new Map(); let T = 0, N = 0; for (const x of all) { T += x.t; N += x.n; for (const [d, b] of x.by) { const o = days.get(d) || { t: 0, n: 0 }; o.t += b.t; o.n += b.n; days.set(d, o); } }
  const bina = { t: 0, n: 0 }; if (st.by === 'larka') for (const r of s.bina) if (r[0] >= from && r[0] <= to) { bina.n += r[1]; bina.t += r[2]; }
  const seen = new Set(all.flatMap(x => [...x.ids])), idle = s.men.filter(m => !seen.has(m.id) && String(m.name || '').trim());
  return last = { s, from, to, len, sort, main, kam, light, all, days, T, N, bina, idle };
}

// ---------- screen ----------
const medal = i => ['🥇', '🥈', '🥉'][i] || String(i + 1);
const up = (v, tag = 'em') => `<${tag} class="${upCls(v)}">${upTxt(v)}</${tag}>`;
const haalTxt = () => { const h = haal(sumAt, cache); return { w: h.w, t: (st.by === 'user' ? `POS login se · wholesale ${st.ws ? 'samet' : 'ke baghair'}` : `${sum?.gd ? 'Sirf dukan ka maal' : 'Godam samet'} · wholesale ${st.ws ? 'samet' : 'ke baghair'}`) + ' · ' + h.t }; };
function paintHaal() { const e = $('lkHaal'); if (!e) return; const h = haalTxt(); if (e.textContent !== h.t) e.textContent = h.t; e.classList.toggle('w', h.w); }
function rowHTML(x, i, r) {
  const one = r.len === 1, v = x.score - 100, big = r.sort === 'up' && !x.light ? up(v) : r.sort === 'bill' ? `<em class="rs">${num(x.n)} bill</em>` : `<em class="rs">${r.sort === 'roz' && !one ? 'roz ' : 'Rs '}${num(r.sort === 'roz' ? x.roz : x.t)}</em>`;
  const L = []; if (!(r.sort === 'kul' || x.light || (r.sort === 'roz' && one))) L.push(`<b>Rs ${num(x.t)}</b>`); if (!one && r.sort !== 'roz') L.push(`<span>roz ${num(x.roz)}</span>`);
  if (r.sort !== 'bill') L.push(`<span>${num(x.n)} bill</span>`); if (!one) L.push(`<span>${x.din} din</span>`); else L.push(`<span>fi bill ${num(x.fi)}</span>`);
  if (r.sort !== 'up' && !x.light && st.by === 'larka') L.push(up(v, 'b'));
  return `<div class="rpn-r${x.light ? ' lt' : ''}${st.open === x.k ? ' is-in' : ''}"><button type="button" class="rpn-h" data-lk-open="${esc(x.k)}" aria-expanded="${st.open === x.k}"><span class="rpn-l1">${i == null ? '' : `<s>${medal(i)}</s>`}<b>${esc(x.nm)}</b>${x.jori ? `<q>${st.team ? 'jori' : 'jori ka aadha'}</q>` : ''}${big}</span><span class="rpn-l2${i == null ? ' p0' : ''}">${L.join('')}</span></button>${st.open === x.k ? `<div class="rpn-ox">${openHTML(x, r)}</div>` : ''}</div>`;
}
function openHTML(x, r) {
  const D = [...x.by.entries()].sort((a, b) => (a[0] < b[0] ? 1 : -1)), t = today();
  const txt = x.light ? (st.by === 'larka' ? `<p>Yeh naam muqable mein nahi ginte${rk.out[nk(x.nm)] ? ' (aap ne bahar rakha hai)' : ''}.</p>` : '') : st.by === 'larka'
    ? `<p>Sale ${up(x.iS - 100, 'b')} · gahak ${up(x.iN - 100, 'b')} · fi bill ${up(x.iF - 100, 'b')}${x.up == null ? '' : `<br>Pichhle ${r.len === 1 ? 'din' : r.len + ' din'} se ${Math.abs(x.up) <= 3 ? '<b>barabar</b>' : x.up > 0 ? `<b class="up">${x.up}% behtar</b>` : `<b class="dn">${-x.up}% kam</b>`}`}${x.size > 1 ? `<br>Fi banda ${r.len === 1 ? '' : 'roz '}<b>Rs ${num(x.roz / x.size)}</b>` : ''}</p>` : '';
  const tb = r.len > 1 ? `<div class="rpn-tb">${D.slice(0, 5).map(([d, b]) => `<div><b>${esc(short(d))}${d === t ? ', aaj' : ', ' + DIN[toDate(d).getDay()]}</b><small>${num(b.n)} bill</small><em>Rs ${num(b.t)}</em></div>`).join('')}</div>` : '';
  return `${txt}${tb}<div class="rpn-bt">${D.length > 5 ? `<button type="button" data-lk-din="${esc(x.k)}">Saare din</button>` : ''}<button type="button" data-lk-bills="${esc(x.k)}">Bills (${num(x.n)})</button><button type="button" data-lk-pdf="${esc(x.k)}">Is ki PDF</button></div>`;
}
const KEY = { din: d => d, hafta: weekStart, mahina: d => d.slice(0, 7) };
const LBL = { din: k => `${short(k)}, ${DIN[toDate(k).getDay()]}`, hafta: (k, r) => { const z = addDays(k, 6), t = today(), e = r && r.to < z ? r.to : z; return span(r && r.from > k ? r.from : k, e > t ? t : e); }, mahina: k => `${MON[+k.slice(5, 7) - 1]} ${k.slice(0, 4)}` };
const viewOf = r => st.view || (r.len > 120 ? 'mahina' : r.len > 45 ? 'hafta' : 'din');
function dinHTML(r) {
  if (r.len === 1 || !r.days.size) return ''; const v = viewOf(r), m = new Map(); for (const [d, b] of r.days) { const k = KEY[v](d), o = m.get(k) || { t: 0, n: 0 }; o.t += b.t; o.n += b.n; m.set(k, o); }
  const K = [...m.keys()].sort().reverse(), show = K.slice(0, st.days);
  return `<div class="rpn-gh"><span>Kab kitni sale</span><span class="rpn-sg">${[['din', 'Din-war'], ['hafta', 'Hafta-war'], ['mahina', 'Mahina-war']].map(([k, n]) => `<button type="button" class="${v === k ? 'is-in' : ''}" data-lk-v="${k}">${n}</button>`).join('')}</span></div>
    <div class="rpn-ls">${show.map(k => { const o = m.get(k), id = '@' + k; return `<div class="rpn-r${st.open === id ? ' is-in' : ''}"><button type="button" class="rpn-h dy" data-lk-open="${id}" aria-expanded="${st.open === id}"><b>${esc(LBL[v](k, r))}</b><small>${num(o.n)} bill</small><em>Rs ${num(o.t)}</em></button>${st.open === id ? `<div class="rpn-ox">${dayHTML(r, k)}</div>` : ''}</div>`; }).join('')}</div>
    ${K.length > show.length ? `<div class="rpn-n"><div class="rpn-bt"><button type="button" data-lk-more="1">Aur ${K.length - show.length} dikhao</button></div></div>` : ''}`;
}
function dayHTML(r, k) {   // us din / hafte / mahine mein kis ne kitni ki
  const f = KEY[viewOf(r)], L = r.all.map(x => { let t = 0, n = 0; for (const [d, b] of x.by) if (f(d) === k) { t += b.t; n += b.n; } return { nm: x.nm, t, n }; }).filter(x => x.n > 0).sort((a, b) => b.t - a.t);
  return `<div class="rpn-tb">${L.map(x => `<div><b>${esc(x.nm)}</b><small>${num(x.n)} bill</small><em>Rs ${num(x.t)}</em></div>`).join('')}</div>`;
}
const seg = (key, t, ic, opts, cur) => `<div data-mn-seg="lk.${key}" data-mn-i="" data-mn-v="${ic}" data-mn-t="${t}" data-mn-g="Larka Sale">${opts.map(([k, n]) => `<button type="button" class="${String(cur) === String(k) ? 'is-in' : ''}" data-lk-${key}="${k}">${n}</button>`).join('')}</div>`;
function menuHTML() {
  const own = isOwner(); return `<div class="rpn-mn">${seg('sort', 'Tarteeb', 'list', st.by === 'user' ? [['kul', 'Kul sale'], ['roz', 'Roz ki sale'], ['bill', 'Bill']] : [['up', 'Behtar pehle'], ['kul', 'Kul sale'], ['roz', 'Roz ki sale'], ['bill', 'Bill']], st.by === 'user' && st.sort === 'up' ? 'kul' : st.sort)}
    ${seg('ws', 'Wholesale', 'box', [[0, 'Ke baghair'], [1, 'Samet']], st.ws ? 1 : 0)}${st.by === 'larka' ? seg('team', 'Jori', 'swap', [[1, 'Ikatthi'], [0, 'Aadha aadha']], st.team ? 1 : 0) : ''}
    ${seg('by', 'Kis ki sale', 'tag', [['larka', 'Larka'], ['user', 'POS login']], st.by)}
    ${own && st.by === 'larka' ? `${cloud?.saveLarkaRank ? '<button type="button" data-lk-naam="1" data-mn="lk.naam" data-mn-i="" data-mn-v="pen" data-mn-t="Naam theek karo" data-mn-s="ek larke ke do naam · bahar" data-mn-g="Larka Sale">Naam</button>' : ''}${cloud?.saveLarkaWaNo ? '<button type="button" data-lk-num="1" data-mn="lk.num" data-mn-i="" data-mn-v="note" data-mn-t="Larkon ke number" data-mn-s="har bill us ke WhatsApp par" data-mn-g="Larka Sale">Number</button>' : ''}` : ''}
    <button type="button" data-lk-pdf="*din" data-mn="lk.pdfd" data-mn-i="" data-mn-v="copy" data-mn-t="Din-wise PDF" data-mn-s="har din kis ne kitni ki" data-mn-g="Larka Sale">Din-wise</button></div>`;
}
const waitHTML = (h, p, b = '') => `<div class="rpn-wt"><b>${h}</b><p>${p}</p>${b}</div>`;
const AGAIN = '<button type="button" data-lk-again="1">Dobara</button>';
function paint() {
  const root = $('lkRoot'); if (!root) return; const y = window.scrollY;
  if (!sum) {
    root.innerHTML = err ? waitHTML('Report nahi khuli', err === 'permission-denied' ? 'Is login ko ijazat nahi. Malik se kahein.' : esc(err), AGAIN)
      : loaded ? waitHTML('PC se abhi report nahi aayi', 'Dukan ka PC chalu ho to 5 minute mein khud aa jati hai.', AGAIN)
      : waitHTML('Larka Sale aa rahi hai', late ? 'Aap ka net dheema hai, is liye der lag rahi hai.' : 'Bas do pal.', late ? AGAIN : ''); return;
  }
  const r = build(), h = haalTxt(), nd = r.days.size, B = r.bina;
  const empty = !r.N ? waitHTML('In dino mein koi bill nahi', P.key() === 'mon' ? 'Is mahine abhi koi bill nahi bana.' : 'Doosri tareekh chunein.', P.key() === 'mon' ? '<button type="button" data-rp-per="pmon">Pichhla mahina</button>' : '<button type="button" data-rp-per="mon">Is mahina</button>') : '';
  const rest = r.light.map(x => rowHTML(x, null, r)).join('') + (B.n ? `<div class="rpn-r lt"><button type="button" class="rpn-h" data-lk-bills="~bina"><span class="rpn-l1"><b>Bina naam ke bill</b><em class="rs">Rs ${num(B.t)}</em></span><span class="rpn-l2 p0"><span>${num(B.n)} bill</span><span>kul mein nahi gine</span></span></button></div>` : '');
  root.innerHTML = `<div class="rpn-top"><div class="rpn-bar">${P.chip()}<div><b>Rs ${num(r.T)}</b><small>${num(r.N)} bill${r.len > 1 && nd ? ` · roz Rs ${num(r.T / nd)}` : r.N ? ` · fi bill Rs ${num(r.T / r.N)}` : ''}</small></div></div>${P.drop()}</div>
    <p class="rpn-st${h.w ? ' w' : ''}" id="lkHaal">${esc(h.t)}</p>${r.s.hasWs ? '' : '<p class="rpn-st w">Wholesale alag karne wala data PC se aana baqi, abhi sab bill shamil hain.</p>'}${menuHTML()}${empty}
    ${r.main.length ? `<div class="rpn-ls">${r.main.map((x, i) => rowHTML(x, i, r)).join('')}</div>` : ''}
    ${r.kam.length ? `<div class="rpn-gh"><span>Kam din aaye</span><small>1-2 din, is liye alag</small></div><div class="rpn-ls">${r.kam.map(x => rowHTML(x, null, r)).join('')}</div>` : ''}
    ${rest ? `<div class="rpn-gh"><span>Muqable se bahar</span></div><div class="rpn-ls">${rest}</div>` : ''}
    ${dinHTML(r)}
    ${r.N && st.by === 'larka' ? `<p class="rpn-n">"58% upar" ka matlab: usi din ke aam larke se itna behtar. Aadha hissa sale ka, baqi gahak aur fi bill ka. Jori ka hisaab fi banda.</p>` : r.N ? '<p class="rpn-n">POS login = jis naam se POS khula tha. App se bane bill Administrator mein aate hain.</p>' : ''}
    ${r.N && r.idle.length ? `<p class="rpn-n">Koi bill nahi: ${esc(r.idle.slice(0, 14).map(m => m.name).join(', '))}${r.idle.length > 14 ? ` aur ${r.idle.length - 14}` : ''}</p>` : ''}`;
  if (st.open && !root.querySelector('.rpn-r.is-in')) st.open = ''; if (Math.abs(window.scrollY - y) > 1) window.scrollTo(0, y);
}

// ---------- 🧾 bills + saare din ----------
const BL = { k: '', q: '', show: 60, rows: [], st: '', from: '', cache: new Map(), run: 0, op: '' };
const blkFrom = d => d.slice(0, 8) + (+d.slice(8, 10) > 20 ? '21' : +d.slice(8, 10) > 10 ? '11' : '01'), blkId = d => `larka-b-${d.slice(0, 7)}-${+d.slice(8, 10) <= 10 ? 1 : +d.slice(8, 10) <= 20 ? 2 : 3}`;
const xOf = k => k === '~bina' ? { k, nm: 'Bina naam ke bill', ids: new Set([0]), n: last.bina.n } : last?.all.find(x => x.k === k);
const mine = (b, x) => st.by === 'user' ? b[9] >= 0 && x.ids.has(b[9]) : b[4] >= 0 && x.ids.has(b[3]) && (b[3] || b[9] !== -1);
const amt = b => st.by === 'user' ? b[10] ?? Math.max(0, b[4]) : b[4];
async function billsOpen(k) {
  const x = xOf(k); if (!x) return; const run = ++BL.run, [from, to] = [last.from, last.to]; Object.assign(BL, { k, q: '', show: 60, rows: [], st: 'load', from: '', op: '' });
  win(x.nm, '', nxSearch({ attr: 'data-lk-bq', ph: 'Bill number' }), 'lkBills'); $('lkBills')?.querySelector('[data-lk-bq]')?.setAttribute('inputmode', 'numeric'); blPaint();
  const need = []; for (let d = to; d >= from; d = addDays(blkFrom(d), -1)) need.push(blkId(d));
  let bad = 0, old = false;
  const load = async id => { const c = BL.cache.get(id); if (c && Date.now() - c.t < 4 * 60000) return c.o; const g = await cloud.getRepBlk(id); if (g?.o) BL.cache.set(id, { t: Date.now(), o: g.o }); return g?.o || null; };
  const seen = new Set(), push = o => { for (const b of A(o?.bills)) { const id = b[8] || b[0] + b[1]; if (seen.has(id) || b[1] < from || b[1] > to || (!st.ws && b[7]) || !mine(b, x)) continue; seen.add(id); BL.rows.push(b); } };
  try { old = !(await load(blkId(today()))) && !(await load(blkId(addDays(blkFrom(today()), -1)))); } catch { bad++; }   // aaj aur pichhla hissa dono nahi = PC par purani script -> purani list
  if (run !== BL.run || !$('lkBills')) return;
  for (let i = 0; i < need.length && !old && !bad; i += 3) {
    const got = await Promise.all(need.slice(i, i + 3).map(id => load(id).catch(() => { bad++; return null; }))); if (run !== BL.run || !$('lkBills')) return;
    got.forEach((o, j) => { push(o); if (o) BL.from = o.from || BL.from; }); blPaint(); if (!got.some(Boolean)) break;
  }
  if (old) { bad = 0; let g = null; try { g = (await cloud.getRepBlk('larka-bills'))?.o; } catch { bad++; } if (run !== BL.run) return;   // purana PC: aakhri 2500 bill wali list
    const z = g?.[st.by]; for (const b of A(z?.bills)) if (b[1] >= from && b[1] <= to && (st.ws || !b[7]) && x.ids.has(b[3])) BL.rows.push(b); BL.from = A(z?.bills).reduce((a, b) => (!a || b[1] < a ? b[1] : a), ''); }
  if (!old && !BL.from) BL.from = blkFrom(addDays(today(), -90));
  BL.rows.sort((a, b) => (a[1] + a[2] < b[1] + b[2] ? 1 : a[1] + a[2] > b[1] + b[2] ? -1 : Number(b[8]) - Number(a[8]) || 0)); BL.st = bad && !BL.rows.length ? 'bad' : 'ok'; BL.bad = bad; blPaint();
}
function blPaint() {
  const box = $('lkBills')?.querySelector('.nx-in'); if (!box) return; const q = BL.q.replace(/\D/g, ''), L = q ? BL.rows.filter(b => String(b[0]).replace(/\D/g, '').replace(/^0+/, '').endsWith(q.replace(/^0+/, ''))) : BL.rows, multi = (xOf(BL.k)?.ids.size || 0) > 1, nm = multi ? new Map(last.s.men.map(m => [m.id, m.name])) : null;
  if (BL.st === 'bad') { box.innerHTML = waitHTML('Bills nahi aaye', 'Aap ka net dheema hai.', `<button type="button" data-lk-bills="${esc(BL.k)}">Dobara</button>`); return; }
  const note = !BL.rows.length && BL.st === 'ok' ? '' : BL.st === 'load' ? 'Bills aa rahe hain…' : BL.bad ? 'Kuch din ke bill nahi aaye, net dheema hai.' : BL.from && BL.from > last.from ? `Bills ki list ${short(BL.from)} se hai, us se pehle ke bill yahan nahi.` : '';
  box.innerHTML = `<p class="rpn-n${BL.bad ? ' neg' : ''}">${q ? `${num(L.length)} bill mile` : `${num(L.length)} bill · ${esc(span(last.from, last.to))}`}${note ? '. ' + esc(note) : ''}</p><div class="rpn-ls">${L.slice(0, BL.show).map(b => { const id = String(b[8] || b[0]), op = BL.op === id;
    return `<div class="rpn-r${op ? ' is-in' : ''}"><button type="button" class="rpn-h" data-lk-bl="${esc(id)}" aria-expanded="${op}"><span class="rpn-l1"><b>#${esc(String(b[0]).replace(/^0+(?=\d)/, ''))}</b>${b[7] ? '<q>wholesale</q>' : b[5] ? '<q>udhaar</q>' : ''}<em class="rs">Rs ${num(amt(b))}</em></span><span class="rpn-l2 p0"><span>${esc(short(b[1]))} ${esc(clk(b[2]))}</span><span>${esc(String(b[6] || '').slice(0, 24))}</span>${nm ? `<span class="rt">${esc(String(nm.get(st.by === 'user' ? b[9] : b[3]) || '').slice(0, 16))}</span>` : ''}</span></button>${op ? `<div class="rpn-ox" data-lk-il="${esc(id)}">${itemsHTML(id)}</div>` : ''}</div>`; }).join('')}</div>
    ${L.length > BL.show ? `<div class="rpn-bt"><button type="button" data-lk-blm="1">Aur dikhao (${num(L.length - BL.show)})</button></div>` : ''}${!L.length && BL.st === 'ok' ? q ? waitHTML('Is number ka bill nahi mila', 'Bill number ke aakhri hindse likhein.') : last.to < addDays(today(), -92) ? waitHTML('Itne purane bills ki list nahi hai', 'Bills ki list pichhle 90 din ki hoti hai.') : waitHTML('In dino ke bills abhi nahi aaye', 'Dukan ka PC chalu ho to thori der mein khud ban jate hain.', `<button type="button" data-lk-bills="${esc(BL.k)}">Dobara</button>`) : ''}`;
}
const LN = new Map();
function itemsHTML(id) { const L = LN.get(id); return !L ? '<p>Items aa rahe hain…</p>' : typeof L === 'string' ? `<p>${esc(L)}</p>` : `<div class="rpn-tb">${L.map(l => `<div><b>${esc(l.n)}</b><small>${num(l.q * 1000) / 1000 === Math.round(l.q) ? num(l.q) : Math.round(l.q * 1000) / 1000} x ${num(l.r)}</small><em class="${l.q < 0 ? 'neg' : ''}">Rs ${num(l.q * l.r)}</em></div>`).join('')}</div>`; }
async function items(id) {
  if (Array.isArray(LN.get(id))) return; if (!/^\d+$/.test(id)) LN.set(id, 'Is bill ki items ki list nahi hai.');
  else try { const L = await cloud.getPosSaleLines(id); LN.set(id, L.length ? L : 'Is bill ki items ki list nahi hai.'); } catch { LN.set(id, 'Items nahi aaye, net dheema hai. Bill dobara dabayein.'); }
  const e = document.querySelector(`[data-lk-il="${id}"]`); if (e) e.innerHTML = itemsHTML(id);
}
function dinOpen(k) { const x = xOf(k); if (!x) return; const D = [...x.by.entries()].sort((a, b) => (a[0] < b[0] ? 1 : -1));
  win(x.nm, `<p class="rpn-n">${esc(span(last.from, last.to))} · ${x.din} din · Rs ${num(x.t)}</p><div class="rpn-r"><div class="rpn-ox"><div class="rpn-tb">${D.map(([d, b]) => `<div><b>${esc(short(d))}, ${DIN[toDate(d).getDay()]}</b><small>${num(b.n)} bill</small><em>Rs ${num(b.t)}</em></div>`).join('')}</div></div></div>`, '', 'lkDin'); }

// ---------- ✏️ naam theek karo (ek larke ke kai naam · muqable se bahar) ----------
const names = () => { const m = new Set(); for (const x of A(sum?.larka?.men)) for (const p of parts(x.name)) m.add(p); return [...m].sort(); };
const lev = (a, b) => { const d = Array.from({ length: b.length + 1 }, (_, i) => i); for (let i = 1; i <= a.length; i++) { let pr = d[0]; d[0] = i; for (let j = 1; j <= b.length; j++) { const t = d[j]; d[j] = Math.min(d[j] + 1, d[j - 1] + 1, pr + (a[i - 1] === b[j - 1] ? 0 : 1)); pr = t; } } return d[b.length]; };
function guesses(all) {
  const out = [], free = all.filter(k => !rk.al[k] && !isOut(k));
  for (let i = 0; i < free.length; i++) for (let j = i + 1; j < free.length; j++) { const a = free[i], b = free[j]; if (a.length >= 4 && b.length >= 4 && a.slice(0, 2) === b.slice(0, 2) && lev(a, b) <= 2 && canon(a) !== canon(b)) out.push([a, b]); }
  return out.slice(0, 8);
}
function namPaint() {
  const box = $('lkNaam')?.querySelector('.nx-in'); if (!box) return; const all = names(), G = guesses(all);
  box.innerHTML = `<p class="rpn-n" id="lkRkSt">${rkSt || 'Ek larke ke do naam hon to neeche jor dein.'}</p>${G.length ? `<div class="rpn-nr"><b>Yeh ek hi larka to nahi?</b><span></span><div class="rpn-ps" style="grid-column:1/-1;padding:0">${G.map(([a, b]) => `<button type="button" class="rpn-pl" data-lk-join="${esc(a)}|${esc(b)}">${esc(tc(a))} = ${esc(tc(b))}</button>`).join('')}</div></div>` : ''}
    ${all.map(k => { const o = isOut(k), al = rk.al[k], co = !o && !!al && isOut(canon(k)); return `<div class="rpn-nr${o || co ? ' off' : ''}"><b>${esc(tc(k))}</b>${autoOut(k) || co ? '<span></span>' : `<button type="button" data-lk-out="${esc(k)}">${rk.out[k] ? 'Shamil karo' : 'Bahar karo'}</button>`}${o ? `<small>${autoOut(k) ? 'Yeh khud muqable se bahar hai' : 'Muqable se bahar'}</small>` : `<select data-lk-al="${esc(k)}" aria-label="${esc(tc(k))} kis ka doosra naam hai"><option value="">Yeh apna alag naam hai</option>${all.filter(x => x !== k && canon(x) !== k && (x === al || !isOut(x))).map(x => `<option value="${esc(x)}"${al === x ? ' selected' : ''}>Yeh ${esc(tc(x))} hi hai</option>`).join('')}</select>${co ? `<small>${esc(tc(canon(k)))} ke saath yeh bhi muqable se bahar</small>` : ''}`}</div>`; }).join('')}`;
}
let rkT = 0;
function rkSave() {
  rkDirty = true; rkSt = 'Save ho raha hai…'; namPaint(); paint(); clearTimeout(rkT);
  rkT = setTimeout(async () => { try { await cloud.saveLarkaRank(rk); rkSt = 'Save ho gaya'; } catch (e) { rkSt = 'Save nahi hua: ' + (e?.message || e); notice('Naam save nahi hue: ' + (e?.message || e)); } rkDirty = false; const x = $('lkRkSt'); if (x) x.textContent = rkSt; }, 400);
}

// ---------- 📲 larkon ke number (blueAccess/larkaWa {on, m:{<SupplyManID>: '03…,03…'}}) — PC sm-wa.js bill post hote hi larke ko bhejta hai ----------
//   v2.609.0: adhoora number likhne se DOOSRE larke ka (ya usi ka purana) number kabhi nahi mitta: server par SIRF badla hua larka jata hai (saveLarkaWaNo).
let waSrv = null, waTxt = {}, waErr = false, waSt = '', waT = 0, waBusy = false, waStop = null, waMenStop = null, waPcStop = null, waMen = [], waPc = {};
const waNorm = p => { let d = String(p || '').replace(/\D/g, ''); if (d.startsWith('0092')) d = d.slice(4); else if (d.startsWith('92') && d.length === 12) d = d.slice(2); if (d.length === 10 && d[0] === '3') d = '0' + d; return d; };
const waNums = v => String(v || '').split(/[,;\/\n]+/).map(x => x.trim()).filter(Boolean).map(waNorm);
const waOk = v => { const a = waNums(v); return a.length > 0 && a.length <= 2 && a.every(p => /^03\d{9}$/.test(p)); };
function waStopAll() { for (const f of [waStop, waMenStop, waPcStop]) { try { f && f(); } catch {} } waStop = waMenStop = waPcStop = null; }
const waTyping = () => !!document.activeElement?.matches?.('[data-lk-wan]');
function waWatch() {
  if (!waStop && cloud?.listenLarkaWa) waStop = cloud.listenLarkaWa(x => { if (!x) return; const first = !waSrv; waSrv = { on: x.on !== false, m: { ...(x.m || {}) } }; if (first || !waTyping()) numPaint(); });
  if (!waMenStop && cloud?.listenSupplyMen) waMenStop = cloud.listenSupplyMen(x => { waMen = A(x?.men).filter(m => m && m.id != null && String(m.n || '').trim()).map(m => ({ id: String(m.id), n: String(m.n).trim() })); if (!waTyping()) numPaint(); });
  if (!waPcStop && cloud?.listenSmWa) waPcStop = cloud.listenSmWa(x => { waPc = x || {}; const el = $('lkWaPc'); if (el) el.textContent = waPcTxt(); });
}
function waPcTxt() {
  if (waPc.err && Number(waPc.errAt) > Number(waPc.at || 0)) return 'PC: ' + waPc.err;
  if (waPc.at) return `Aakhri paigham ${new Date(Number(waPc.at)).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }).toLowerCase()}${waPc.no ? ', bill ' + waPc.no : ''}. Aaj ${num(waPc.n || 0)} paigham gaye.`;
  return waPc.ver ? 'PC tayyar hai, abhi koi paigham nahi gaya.' : 'PC ka jawab abhi nahi aaya.';
}
const waList = () => waMen.length ? waMen : A(sum?.larka?.men).filter(m => m && m.id).map(m => ({ id: String(m.id), n: String(m.name || '').trim() })).filter(m => m.n);
const waVal = id => waTxt[id] ?? waSrv?.m[id] ?? '';
function waNote(id, men = waList()) {   // [likhai, class]
  const v = String(waVal(id)).trim(), srv = waSrv?.m[id] || ''; if (!v) return srv && waErr ? [`Save nahi hua. Pehle wala ${srv} hi chal raha hai.`, 'w'] : ['', ''];
  if (!waOk(v)) return [`Number adhoora hai, save nahi hua.${srv ? ` Pehle wala ${srv} hi chal raha hai.` : ''}`, 'w'];
  const me = men.find(m => m.id === id), mp = parts(me?.n), N = waNums(v), o = men.find(m => m.id !== id && waNums(waVal(m.id)).some(p => N.includes(p)) && !parts(m.n).some(p => mp.includes(p)));
  return o ? [`Yehi number ${o.n} par bhi laga hai.`, 'w'] : N.join() !== waNums(srv).join() ? (waErr ? [`Save nahi hua.${srv ? ` Pehle wala ${srv} hi chal raha hai.` : ''}`, 'w'] : ['Save ho raha hai…', '']) : ['Number laga hua hai', 'k'];
}
function numPaint() {
  const box = $('lkNum')?.querySelector('.nx-in'); if (!box) return; const men = waList();
  if (!waSrv) { box.innerHTML = waitHTML('Number aa rahe hain', 'Bas do pal.'); return; }
  box.innerHTML = `<div class="rpn-nr"><b>Har bill larke ke WhatsApp par</b><button type="button" data-lk-waon="1">${waSrv.on ? 'Chalu hai' : 'Band hai'}</button><small id="lkWaSt">${esc(waSt || 'Bill number, raqam aur aaj ka total. Items aur rate nahi jate.')}</small></div>
    ${men.map(m => { const [t, c] = waNote(m.id, men); return `<div class="rpn-nr"><b>${esc(m.n)}</b><span></span><input type="tel" inputmode="tel" autocomplete="off" maxlength="40" placeholder="03xx xxxxxxx" data-lk-wan="${esc(m.id)}" value="${esc(waVal(m.id))}"><small class="${c}" data-lk-wam="${esc(m.id)}">${esc(t)}</small></div>`; }).join('') || waitHTML('Larkon ke naam nahi aaye', 'PC se POS ki list aani baqi hai.')}
    <p class="rpn-n">Jori ke liye do number, beech mein comma. Larka pehle ek dafa dukan ke Business number ko "Hi" bhej de.</p><p class="rpn-n" id="lkWaPc">${esc(waPcTxt())}</p>`;
}
const waNotes = () => { const men = waList(); document.querySelectorAll('[data-lk-wam]').forEach(e => { const [t, c] = waNote(e.dataset.lkWam, men); e.textContent = t; e.className = c; }); };
function waSay(t) { waSt = t; const e = $('lkWaSt'); if (e) e.textContent = t; }
function waSave(on) {
  clearTimeout(waT); waErr = false; waSay('Save ho raha hai…');
  waT = setTimeout(async () => {
    if (!waSrv || waBusy) { if (waBusy) waSave(on); return; } waBusy = true; const ch = {}, done = [];
    for (const [id, v] of Object.entries(waTxt)) { if (!String(v).trim()) { ch[id] = ''; done.push([id, v]); } else if (waOk(v)) { ch[id] = waNums(v).join(','); done.push([id, v]); } }   // adhoora = haath nahi lagta
    const m = { ...waSrv.m }; for (const [id, v] of Object.entries(ch)) { if (v) m[id] = v; else delete m[id]; }
    try { await cloud.saveLarkaWaNo(ch, on); waSrv = { on: on == null ? waSrv.on : on, m }; for (const [id, v] of done) if (waTxt[id] === v) delete waTxt[id]; const bad = Object.values(waTxt).filter(v => String(v).trim()).length; waSay(bad ? 'Save ho gaya. Adhoora number baqi hai.' : 'Save ho gaya'); if (on != null && !waTyping()) numPaint(); waNotes(); }
    catch (e) { waErr = true; waNotes(); waSay('Save nahi hua: ' + (e?.message || e)); notice('Number save nahi hue: ' + (e?.message || e)); }
    waBusy = false;
  }, 450);
}

// ---------- 📄 PDF ----------
const head = (t, r) => `<h1>NOOR TRADERS</h1><h2>${t}</h2><p>${esc(span(r.from, r.to))} · wholesale ${st.ws ? 'samet' : 'ke baghair'}${st.by === 'larka' && sum?.gd ? ' · sirf dukan ka maal' : ''} · ${esc(new Date().toLocaleString('en-PK'))}</p>`;
const tr = (a, tag = 'td') => `<tr>${a.map((c, i) => `<${tag}${tag === 'td' ? ` class="${i ? 'iv-n' : 'iv-item'}"` : ''}>${c}</${tag}>`).join('')}</tr>`;
function pdfOne(x, r) {   // SIRF is larke ka — doosron ki raqam nahi
  const D = [...x.by.entries()].sort((a, b) => (a[0] < b[0] ? 1 : -1));
  return `${head(esc(x.nm) + ' ki sale', r)}<p>Kul Rs ${num(x.t)} · ${num(x.n)} bill · ${x.din} din${x.din > 1 ? ` · roz Rs ${num(x.roz)}` : ''} · fi bill Rs ${num(x.fi)}</p><table class="iv-tbl"><thead>${tr(['Din', 'Bill', 'Sale'], 'th')}</thead><tbody>${D.map(([d, b]) => tr([esc(`${short(d)} ${d.slice(0, 4)}, ${DIN[toDate(d).getDay()]}`), num(b.n), `<b>${num(b.t)}</b>`])).join('')}${tr(['<b>Kul</b>', `<b>${num(x.n)}</b>`, `<b>${num(x.t)}</b>`])}</tbody></table>`;
}
function pdfAll(r) {
  const L = st.by === 'larka', up1 = x => L ? [x.light ? '' : upTxt(x.score - 100)] : [], row = (x, i) => `<tr><td>${i == null ? '' : i + 1}</td><td class="iv-item"><b>${esc(x.nm)}</b>${x.jori ? ' (jori)' : ''}</td>${[...up1(x), num(x.t), num(x.roz), num(x.n), x.din].map(c => `<td class="iv-n">${c}</td>`).join('')}</tr>`;
  return `${head(L ? 'Larka Sale' : 'POS login ki sale', r)}<table class="iv-tbl"><thead><tr><th>#</th><th>${L ? 'Larka' : 'POS login'}</th>${L ? '<th>Aam larke se</th>' : ''}<th>Kul sale</th><th>Roz ki sale</th><th>Bill</th><th>Din</th></tr></thead><tbody>${r.main.map(row).join('')}${[...r.kam, ...r.light].map(x => row(x, null)).join('')}
    <tr><td></td><td class="iv-item"><b>Kul</b></td>${L ? '<td></td>' : ''}<td class="iv-n"><b>${num(r.T)}</b></td><td></td><td class="iv-n"><b>${num(r.N)}</b></td><td></td></tr></tbody></table>${r.bina.n ? `<p>${num(r.bina.n)} bill (Rs ${num(r.bina.t)}) larke ke naam ke baghair bane, kul mein shamil nahi.</p>` : ''}`;
}
function pdfDin(r) {
  const v = viewOf(r), K = [...new Set([...r.days.keys()].map(KEY[v]))].sort().reverse().slice(0, 120);
  return `${head(`${st.by === 'larka' ? 'Larka' : 'POS login'} Sale, ${v}-wise`, r)}<table class="iv-tbl"><thead>${tr([v === 'din' ? 'Din' : v === 'hafta' ? 'Hafta' : 'Mahina', 'Kis ne', 'Bill', 'Sale'], 'th')}</thead><tbody>${K.map(k => { let T = 0, N = 0; const L = r.all.map(x => { let t = 0, n = 0; for (const [d, b] of x.by) if (KEY[v](d) === k) { t += b.t; n += b.n; } T += t; N += n; return { nm: x.nm, t, n }; }).filter(x => x.n > 0).sort((a, b) => b.t - a.t);
    return L.map((x, i) => `<tr><td class="iv-item">${i ? '' : '<b>' + esc(LBL[v](k, r)) + '</b>'}</td><td>${esc(x.nm)}</td><td class="iv-n">${num(x.n)}</td><td class="iv-n">${num(x.t)}</td></tr>`).join('') + `<tr><td></td><td><b>Kul</b></td><td class="iv-n"><b>${num(N)}</b></td><td class="iv-n"><b>${num(T)}</b></td></tr>`; }).join('')}</tbody></table>`;
}
function pdf(k) {
  if (!sum) { notice('Report abhi nahi aayi'); return; } const r = build(); if (!r.N) { notice('In tareekhon mein koi bill nahi'); return; } if (!pdfOf) return;
  const x = k && k !== '1' && k !== '*din' ? r.all.find(z => z.k === k) : null, d = `${r.from} se ${r.to}`; pdfOf(x ? pdfOne(x, r) : k === '*din' ? pdfDin(r) : pdfAll(r), x ? `${x.nm.replace(/[^A-Za-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim()} sale ${d}` : `Larka sale ${d}`);
}

export function renderLarka() {
  watch(); if ($('lkRoot')) return; st.open = '';   // app har naye khate par render() karti hai: khuli line, likhai, tareekh ki list wahin rahe
  $('summary').innerHTML = '<div class="nx rpn" id="lkRoot" data-sf-top></div>'; if ($('list')) $('list').innerHTML = '';
  $('actions').innerHTML = '<button type="button" class="got" data-lk-pdf="1">📄 PDF · WhatsApp</button>';
  paint();
}

document.addEventListener('click', e => {
  const t = e.target.closest?.('[data-lk-open],[data-lk-pdf],[data-lk-din],[data-lk-bills],[data-lk-bl],[data-lk-blm],[data-lk-v],[data-lk-more],[data-lk-sort],[data-lk-ws],[data-lk-team],[data-lk-by],[data-lk-naam],[data-lk-num],[data-lk-join],[data-lk-out],[data-lk-waon],[data-lk-again]'); if (!t) return;
  const d = t.dataset; if (d.lkPdf) { pdf(d.lkPdf); return; } if (!$('lkRoot')) return;
  if (d.lkOpen) { const k = d.lkOpen; st.open = rowToggle('lkRoot', t, k, st.open, () => k[0] === '@' ? dayHTML(last, k.slice(1)) : openHTML(xOf(k), last)); return; }
  if (d.lkDin) { dinOpen(d.lkDin); return; }
  if (d.lkBills) { billsOpen(d.lkBills); return; }
  if (d.lkBl) { const id = d.lkBl; if (typeof LN.get(id) === 'string') LN.delete(id); BL.op = rowToggle('lkBills', t, id, BL.op, () => `<div data-lk-il="${esc(id)}">${itemsHTML(id)}</div>`); if (BL.op) items(id); return; }
  if (d.lkBlm) { BL.show += 60; blPaint(); return; }
  if (d.lkV) { st.view = d.lkV; st.days = 40; if (st.open[0] === '@') st.open = ''; paint(); return; }
  if (d.lkMore) { st.days += 60; paint(); return; }
  if (d.lkAgain) { try { stop && stop(); } catch {} stop = null; loaded = false; watch(); paint(); return; }
  if (d.lkNaam) { win('Naam theek karo', '', '', 'lkNaam'); rkSt = ''; namPaint(); return; }
  if (d.lkNum) { win('Larkon ke number', '', '', 'lkNum'); waSt = ''; waTxt = {}; numPaint(); waWatch(); return; }
  if (d.lkOut) { const k = d.lkOut; if (rk.out[k]) delete rk.out[k]; else rk.out[k] = 1; rkSave(); return; }
  if (d.lkJoin) { const [a, b] = d.lkJoin.split('|'); if (a && b) { rk.al[a] = b; rkSave(); } return; }
  if (d.lkWaon) { if (waSrv) waSave(!waSrv.on); return; }
  st.open = '';
  if (d.lkSort) { st.sort = d.lkSort; keep('lk-sort', st.sort); } else if (d.lkWs != null) { st.ws = d.lkWs === '1'; keep('lk-ws', st.ws ? '1' : '0'); }
  else if (d.lkTeam != null) { st.team = d.lkTeam === '1'; keep('lk-rkteam', st.team ? '1' : '0'); } else if (d.lkBy) st.by = d.lkBy;
  paint();
});
document.addEventListener('input', e => {
  const t = e.target; if (!t?.matches || !$('lkRoot')) return;
  if (t.matches('[data-lk-bq]')) { BL.q = t.value; BL.show = 60; BL.op = ''; blPaint(); return; }
  if (t.matches('[data-lk-wan]')) { const id = t.dataset.lkWan; waTxt[id] = t.value; const v = t.value.trim(); if (waOk(v)) { waNotes(); waSave(); } }   // poora hote hi save; adhoora ho to khana chhorne par likha aata hai
});
document.addEventListener('change', e => {
  const t = e.target; if (!t?.matches || !$('lkRoot')) return;
  if (t.matches('[data-lk-wan]')) { waTxt[t.dataset.lkWan] = t.value; waNotes(); if (!t.value.trim()) waSave(); return; }
  if (t.matches('[data-lk-al]')) { const k = t.dataset.lkAl; if (t.value) rk.al[k] = t.value; else delete rk.al[k]; rkSave(); }
});
