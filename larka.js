// larka.js — v2.99.74: 👦 LARKA SALE REPORT (sirf malik) — PC ki larka-report (larka-report.html) ab app mein
// Data: PC ki larka-stats.js har 5 minute POS se nikaal kar posStats/larka (din-wise total, shuru se) aur posStats/larka-bills
//       (bills ki list: larka 90 din, POS user 3 din) likhti hai — dono mein j = JSON ki string. Screen khuli ho to khud taza hoti hai.
//   sum:   { larka: { men:[{id,name}], days:[[din,id,bills,total]], bina:[[din,bills,total]] }, user: { men, days } }
//   bills: { larka: { from, days, bills:[[billNo,din,waqt,id,total,udhaar,customer]] }, user: {...} }
// v2.99.74: 📦 WHOLESALE — chip "Wholesale ke baghair" (default) / "Wholesale ke saath" (malik). PC larka-stats v2: wdays / wbina
//   (sirf wholesale ka hissa, yahan minus) + bill ka 8th khana ws. Purana PC data (v1) = wdays nahi -> chip par note.
// Larka (SP Man) = POS Sale screen par chuna hua larka · POS user = jis login se bill bana. Cancel bills nahi ginay jate.
// Screen: Larka / POS user · naam · tareekh (se / tak) + Aaj / Kal / hafta / mahina chips · kul · Din / Hafta / Mahina-wise · bills.
// PDF: app ka openReportPreview (poori screen + WhatsApp / share). App kuch LIKHTI nahi — sirf parhti hai.
const $ = id => document.getElementById(id);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const num = n => new Intl.NumberFormat('en-PK').format(Math.round(Number(n) || 0));
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const DAYS = ['Itwaar', 'Peer', 'Mangal', 'Budh', 'Jumerat', 'Juma', 'Hafta'];
const p2 = n => String(n).padStart(2, '0');
const dayOf = d => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
const toDate = s => new Date(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10));
const addDays = (s, n) => { const d = toDate(s); d.setDate(d.getDate() + n); return dayOf(d); };
const weekStart = s => addDays(s, -((toDate(s).getDay() + 6) % 7));   // hafta Peer se Itwaar
const monthStart = s => s.slice(0, 8) + '01';
const short = s => `${+s.slice(8, 10)} ${MONTHS[+s.slice(5, 7) - 1]}`;
const nice = s => `${short(s)} ${s.slice(0, 4)}`;
const span = (a, b) => a === b ? nice(a) : `${a.slice(0, 4) === b.slice(0, 4) ? short(a) : nice(a)} – ${nice(b)}`;
const isDay = s => /^\d{4}-\d{2}-\d{2}$/.test(String(s || ''));

const MODES = {
  larka: { label: '👦 Larka (SP Man)', word: 'Larka', all: 'Sab larke' },
  user: { label: '🖥 POS user', word: 'POS user', all: 'Sab users',
    note: 'POS user = jis login se bill bana. Administrator mein Blue Khata app se bane bills bhi shamil hain. "stock fraq" ke bills is ginti mein nahi.' } };
const VIEWS = [['din', 'Din-wise'], ['hafta', 'Hafta-wise'], ['mahina', 'Mahina-wise']];
const KEY = { din: d => d, hafta: weekStart, mahina: d => d.slice(0, 7) };
const LABEL = {
  din: k => `${nice(k)} · ${DAYS[toDate(k).getDay()]}`,
  hafta: k => span(k, addDays(k, 6)),
  mahina: k => `${MONTHS[+k.slice(5, 7) - 1]} ${k.slice(0, 4)}` };
const MAX_ROWS = 120, MAX_BILLS = 300, STALE = 20 * 60000;

let cloud = null, notice = () => {}, pdfOf = null, isOwner = () => false;
let data = { sum: null, bills: null, at: 0 }, stop = null, tick = null, loaded = false, err = '';
const st = { by: 'larka', man: 'all', from: '', to: '', view: 'din', bills: false, ws: (() => { try { return localStorage.getItem('lk-ws') === '1'; } catch { return false; } })() };

export function larkaSetup(o) { cloud = o.cloud || cloud; notice = o.notice || notice; pdfOf = o.pdf || pdfOf; isOwner = o.owner || isOwner; }
export function larkaStop() { waStopAll(); if (stop) { try { stop(); } catch {} stop = null; } if (rkStop) { try { rkStop(); } catch {} rkStop = null; } clearInterval(tick); tick = null; }
function watch() {
  if (!stop) {
    loaded = false; err = '';
    stop = cloud?.listenLarka ? cloud.listenLarka(x => { data = x || data; err = x?.err || ''; loaded = true; paint(); }) : null;
    if (!stop) { loaded = true; err = 'app purani hai'; }
  }
  if (!rkStop && cloud?.listenLarkaRank) rkStop = cloud.listenLarkaRank(x => { if (x && !rkDirty) { rk = { al: x.al || {}, out: x.out || {} }; if (st.rank) paint(); } });
  if (!tick) tick = setInterval(() => { if ($('lkRoot')) paintAge(); else larkaStop(); }, 30000);
}

const today = () => dayOf(new Date());
const S = () => {
  const s = data.sum?.[st.by] || {}, b = data.bills?.[st.by] || {};
  const A = x => Array.isArray(x) ? x : [], hasWs = Array.isArray(s.wdays);
  // v2.99.74: wholesale ke baghair = din ki ginti MINUS wholesale ka hissa (PC v2 deta hai)
  const less = (rows, w, k) => { if (st.ws || !w.length) return rows; const m = new Map(w.map(r => [k(r), r]));
    return rows.map(r => { const x = m.get(k(r)); return x ? (r.length === 4 ? [r[0], r[1], r[2] - x[2], r[3] - x[3]] : [r[0], r[1] - x[1], r[2] - x[2]]) : r; }).filter(r => (r.length === 4 ? r[2] : r[1]) > 0); };
  return { ...MODES[st.by], hasWs, wsCount: A(s.wdays).length, men: A(s.men), days: less(A(s.days), A(s.wdays), r => r[0] + '|' + r[1]), bina: less(A(s.bina), A(s.wbina), r => r[0]),
    bills: (Array.isArray(b.bills) ? b.bills : []).filter(x => st.ws || !x[7]), billsFrom: isDay(b.from) ? b.from : '', billDays: Number(b.days) || 0 };
};
const bounds = s => { const t = today(); return [s.days.reduce((a, r) => (r[0] < a ? r[0] : a), t), s.days.reduce((a, r) => (r[0] > a ? r[0] : a), t)]; };
const quick = s => { const t = today(), [first, last] = bounds(s); return [
  ['Aaj', t, t], ['Kal', addDays(t, -1), addDays(t, -1)],
  ['Is hafte', weekStart(t), t], ['Pichhla hafta', addDays(weekStart(t), -7), addDays(weekStart(t), -1)],
  ['Is mahine', monthStart(t), t], ['Pichhla mahina', monthStart(addDays(monthStart(t), -1)), addDays(monthStart(t), -1)],
  ['Shuru se', first, last]]; };
function firstRange(s) {   // is mahine sale ho to yeh mahina, warna shuru se
  const t = today(), [first, last] = bounds(s), now = s.days.some(r => r[0] >= monthStart(t));
  st.from = now ? monthStart(t) : first; st.to = now ? t : last;
}

const put = (map, id, n, t) => { const o = map.get(id) || { n: 0, t: 0 }; o.n += n; o.t += t; map.set(id, o); };
const sum = map => { const o = { n: 0, t: 0 }; for (const v of map.values()) { o.n += v.n; o.t += v.t; } return o; };
function build() {
  const s = S();
  if (!isDay(st.from) || !isDay(st.to)) firstRange(s);
  if (st.from > st.to) [st.from, st.to] = [st.to, st.from];
  if (st.man !== 'all' && !s.men.some(m => String(m.id) === st.man)) st.man = 'all';
  const men = st.man === 'all' ? s.men : s.men.filter(m => String(m.id) === st.man);
  const ids = new Set(men.map(m => m.id)), nameOf = new Map(s.men.map(m => [m.id, m.name]));
  const rows = s.days.filter(r => r[0] >= st.from && r[0] <= st.to && ids.has(r[1]));
  const per = new Map(); for (const r of rows) put(per, r[1], r[2], r[3]);
  const all = sum(per);
  const sold = men.filter(m => per.get(m.id)?.n).sort((a, b) => per.get(b.id).t - per.get(a.id).t), idle = men.filter(m => !per.get(m.id)?.n);
  const by = new Map();
  for (const r of rows) { const k = KEY[st.view](r[0]); if (!by.has(k)) by.set(k, new Map()); put(by.get(k), r[1], r[2], r[3]); }
  const keys = [...by.keys()].sort().reverse();
  const bina = { n: 0, t: 0 };
  if (st.man === 'all') for (const r of s.bina) if (r[0] >= st.from && r[0] <= st.to) { bina.n += r[1]; bina.t += r[2]; }
  const bills = s.bills.filter(b => b[1] >= st.from && b[1] <= st.to && ids.has(b[3]));
  return { s, men, sold, idle, nameOf, per, all, by, keys, bina, bills, who: st.man === 'all' ? s.all : (nameOf.get(men[0]?.id) || '') };
}

// ---------- v2.152.0: 🏆 RANKING — malik: "is mein kaise faisla karein kaun upar hai aur kaun neeche" ----------
//   Jori (naam mein + / & / ,) ki sale aur bill aadhi-aadhi · ek larke ke kai naam = malik ek dafa jode (blueAccess/larkaRank {al:{naam: asal}, out:{naam:1}})
//   · "default" / "counter sale" + malik ke 🚫 bahar · din = jin din us ne bill banaye (jori = dono ka din) · tarteeb: roz ki sale (kul ÷ din) / kul / bill.
//   🥇🥈🥉 upar · sab se neeche laal. Sirf parhna (POS / khata kuch nahi). AI nahi.
let rk = { al: {}, out: {} }, rkStop = null, rkDirty = false, rkOpen = false, rkSt = '';
st.rank = (() => { try { return localStorage.getItem('lk-rank') === '1'; } catch { return false; } })(); st.rkBy = 'score';
st.rkTeam = (() => { try { return localStorage.getItem('lk-rkteam') !== '0'; } catch { return true; } })();   // v2.153.0: malik — "jo naam ikatthe hain un ko ikattha rank karo" (default jori ikatthi)
const nk = x => String(x || '').toLowerCase().replace(/[^a-z0-9؀-ۿ ]+/g, ' ').replace(/\s+/g, ' ').trim();
const tc = x => String(x || '').replace(/(^|\s)\S/g, c => c.toUpperCase());
const parts = name => String(name || '').split(/\s*(?:\+|&|,|\/|\band\b)\s*/i).map(nk).filter(Boolean);
const canon = k => { let x = k, n = 0; while (rk.al[x] && rk.al[x] !== x && n++ < 6) x = rk.al[x]; return x; };
const autoOut = k => /default|counter\s*sale|walk\s*in/.test(k);
const isOut = k => !!rk.out[k] || autoOut(k);
// v2.154.0: ⭐ SCORE (malik: "koi is se bhi smart tareeqa") — har din usi din ke larkon ki average se (100 = average; rash / chhutti ka asar khatam)
//   din ka score = 50% sale + 30% gahak (bill) + 20% fi bill · jori ikatthi = FI BANDA se (team do larkon ki sale se upar na jaye) · 📈 pichhle utne hi dinon se · 🏅🧾💎📈 inaam.
function rkCollect(r, from, to) {
  const s = r.s, P = new Map(), byDay = new Map();
  const add = (k, ks, jori, day, t, n) => {
    const o = P.get(k) || { k, ks, t: 0, n: 0, d: new Set(), jori: false }; P.set(k, o); o.t += t; o.n += n; o.d.add(day); if (jori) o.jori = true;
    let m = byDay.get(day); if (!m) byDay.set(day, m = new Map()); const x = m.get(k) || { t: 0, n: 0 }; x.t += t; x.n += n; m.set(k, x);
  };
  for (const row of s.days) {
    if (row[0] < from || row[0] > to || !(Number(row[2]) > 0)) continue;
    const ps = parts(r.nameOf.get(row[1])); if (!ps.length) continue;
    if (st.rkTeam) {   // 👥 jori ikatthi: "wishal+hafiz" ek team — poori sale / bill / din (bahar wala hissa nikal kar, naam POS ki tarteeb mein)
      const cs = [...new Set(ps.filter(p => !isOut(p)).map(canon).filter(c => !isOut(c)))]; if (!cs.length) continue;
      add([...cs].sort().join('+'), cs, cs.length > 1, row[0], Number(row[3]), Number(row[2])); continue;
    }
    for (const p of ps) { const c = canon(p); if (isOut(p) || isOut(c)) continue; add(c, [c], ps.length > 1, row[0], Number(row[3]) / ps.length, Number(row[2]) / ps.length); }
  }
  const sc = new Map();
  for (const m of byDay.values()) {
    const U = [...m.entries()].map(([k, x]) => { const z = st.rkTeam ? (P.get(k)?.ks.length || 1) : 1; return { k, t: x.t / z, n: x.n / z, f: x.n ? x.t / x.n : 0 }; });
    const avg = f => { const v = U.map(f).filter(z => z > 0); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : 0; };
    const aT = avg(u => u.t), aN = avg(u => u.n), aF = avg(u => u.f);
    for (const u of U) {
      const iS = aT ? u.t / aT * 100 : 100, iN = aN ? u.n / aN * 100 : 100, iF = aF && u.f ? u.f / aF * 100 : 100;
      const o = sc.get(u.k) || { s: 0, iS: 0, iN: 0, iF: 0, c: 0 }; o.s += 0.5 * iS + 0.3 * iN + 0.2 * iF; o.iS += iS; o.iN += iN; o.iF += iF; o.c++; sc.set(u.k, o);
    }
  }
  return [...P.values()].map(o => { const z = sc.get(o.k), c = z?.c || 0;
    return { ...o, nm: o.ks.map(tc).join(' + '), size: st.rkTeam ? o.ks.length : 1, din: o.d.size, roz: o.d.size ? o.t / o.d.size : 0, fi: o.n ? o.t / o.n : 0,
      score: c ? z.s / c : 0, iS: c ? z.iS / c : 0, iN: c ? z.iN / c : 0, iF: c ? z.iF / c : 0 }; });
}
function ranking(r) {
  const L = rkCollect(r, st.from, st.to);
  const len = Math.max(1, Math.round((toDate(st.to) - toDate(st.from)) / 864e5) + 1);
  const prev = new Map(rkCollect(r, addDays(st.from, -len), addDays(st.from, -1)).map(x => [x.k, x.score]));
  for (const x of L) { const p = prev.get(x.k); x.up = p && x.score ? Math.round(x.score - p) : null; x.bd = []; }
  const best = (f, ok = () => true) => { let b = null; for (const x of L) if (ok(x) && f(x) > 0 && (!b || f(x) > f(b))) b = x; return b; };
  const maxN = Math.max(0, ...L.map(x => x.n));
  [[best(x => x.t), '🏅', 'sab se zyada sale'], [best(x => x.n), '🧾', 'sab se zyada gahak'], [best(x => x.fi, x => x.n >= maxN * 0.3), '💎', 'sab se bara fi bill'], [best(x => x.up || 0), '📈', 'sab se zyada behtri']]
    .forEach(([x, e, t]) => { if (x && L.length > 1) x.bd.push([e, t]); });
  const key = { score: x => x.score, roz: x => x.roz, kul: x => x.t, bill: x => x.n }[st.rkBy] || (x => x.score);
  return L.sort((a, b) => key(b) - key(a) || b.t - a.t);
}
function names(s) { const m = new Set(); for (const x of s.men) for (const p of parts(x.name)) m.add(p); return [...m].sort(); }
const lev = (a, b) => { const d = Array.from({ length: b.length + 1 }, (_, i) => i); for (let i = 1; i <= a.length; i++) { let pr = d[0]; d[0] = i; for (let j = 1; j <= b.length; j++) { const t = d[j]; d[j] = Math.min(d[j] + 1, d[j - 1] + 1, pr + (a[i - 1] === b[j - 1] ? 0 : 1)); pr = t; } } return d[b.length]; };
function guesses(all) {   // 🤔 milte julte naam (hamiyu / hamyun) — malik ✓ kare to jur jayein
  const out = []; const free = all.filter(k => !rk.al[k] && !isOut(k));
  for (let i = 0; i < free.length; i++) for (let j = i + 1; j < free.length; j++) { const a = free[i], b = free[j]; if (a.length >= 4 && b.length >= 4 && a.slice(0, 2) === b.slice(0, 2) && lev(a, b) <= 2 && canon(a) !== canon(b)) out.push([a, b]); }
  return out.slice(0, 8);
}
const medal = i => ['🥇', '🥈', '🥉'][i] || String(i + 1);
function rankHTML(r) {
  if (st.by !== 'larka') return '<div class="nt-empty">🏆<b>Ranking sirf "👦 Larka (SP Man)" par</b><small>Upar se Larka chunein</small></div>';
  const L = ranking(r), val = x => ({ score: x.score, roz: x.roz, kul: x.t, bill: x.n }[st.rkBy] ?? x.score), top = L[0] ? (val(L[0]) || 1) : 1, own = isOwner() && !!cloud?.saveLarkaRank;
  const rows = L.map((x, i) => { const v = val(x), pc = top > 0 ? Math.max(3, Math.round(v / top * 100)) : 0, last = L.length > 3 && i === L.length - 1;
    return `<div class="bc-item lk-man lk-rk${i < 3 ? ' top' : ''}${last ? ' last' : ''}"><div class="lk-rkrow"><span class="lk-md">${medal(i)}</span><b>${esc(x.nm)}${x.jori ? ` <small class="lk-jo">${st.rkTeam ? '👥 jori' : 'jori ½'}</small>` : ''}</b><b class="bc-cnt">${st.rkBy === 'score' ? '⭐ ' + Math.round(x.score) : st.rkBy === 'bill' ? num(x.n) + ' bill' : 'Rs ' + num(st.rkBy === 'kul' ? x.t : x.roz)}${st.rkBy === 'roz' ? '<small>/ din</small>' : ''}</b></div>
      ${x.bd.length || x.up != null ? `<span class="lk-bd">${x.bd.map(([e, t]) => `<em title="${esc(t)}">${e} ${esc(t)}</em>`).join('')}${x.up != null && x.up !== 0 ? `<em class="${x.up > 0 ? 'up' : 'dn'}">${x.up > 0 ? '📈 +' + x.up : '📉 ' + x.up} pichhle se</em>` : ''}</span>` : ''}
      ${st.rkBy === 'score' ? `<small class="lk-rks">Sale ${Math.round(x.iS)} · Gahak ${Math.round(x.iN)} · Fi bill ${Math.round(x.iF)}${x.size > 1 ? ' · fi banda' : ''}</small>` : ''}
      <small class="lk-rks">Kul Rs ${num(x.t)} · ${num(x.n)} bill · ${x.din} din · fi bill Rs ${num(x.fi)}${x.size > 1 ? ` · <u class="lk-fb">fi banda Rs ${num((st.rkBy === 'kul' ? x.t : x.roz) / x.size)}${st.rkBy === 'kul' ? '' : '/din'}</u>` : ''}${last ? ' · ⬇ sab se neeche' : ''}</small><i class="lk-bar"><u style="width:${Math.min(100, pc)}%"></u></i></div>`; }).join('');
  const chip = (k, t) => `<button type="button" class="rc${st.rkBy === k ? ' on' : ''}" data-lk-rkby="${k}">${t}</button>`;
  return `<div class="bc-day"><div class="bc-dayhead"><b>🏆 Ranking</b><span>${esc(span(st.from, st.to))}</span></div>
    <div class="mchips lk-rkby"><button type="button" class="rc${st.rkTeam ? ' on' : ''}" data-lk-team="1">👥 Jori ikatthi</button><button type="button" class="rc${st.rkTeam ? '' : ' on'}" data-lk-team="0">👤 Har larka alag</button></div>
    <div class="mchips lk-rkby">${chip('score', '⭐ Score')}${chip('roz', 'Roz ki sale')}${chip('kul', 'Kul sale')}${chip('bill', 'Bill')}${own ? `<button type="button" class="rc${rkOpen ? ' on' : ''}" data-lk-rkset="1">⚙️ Naam theek karo${rkSt ? ' ' + rkSt : ''}</button>` : ''}${own && cloud?.saveLarkaWa ? `<button type="button" class="rc${waOpen ? ' on' : ''}" data-lk-waset="1">📲 Larkon ke number</button>` : ''}</div>
    ${rkOpen && own ? rkSetHTML(r) : ''}
    ${waOpen && own ? waHTML(r) : ''}
    ${rows || '<div class="nt-empty">🧾<b>In tareekhon mein koi larka nahi</b></div>'}
    ${st.rkBy === 'score' ? '<p class="lk-note">⭐ Score: har din usi din ke larkon se muqabla (100 = average, 130 = 30% behtar) · 50% sale + 30% gahak + 20% fi bill · jori = fi banda · 📈 / 📉 = pichhle utne hi dinon se.</p>' : ''}
    <p class="lk-note">${st.rkTeam ? 'Jori ek team ki tarah (poori sale) · fi banda = team ÷ larke' : 'Jori ki sale / bill aadhi-aadhi'} · din = jin din bill banaye · "default" aur 🚫 bahar wale shamil nahi · roz ki sale = kul ÷ din.</p></div>`;
}
function rkSetHTML(r) {
  const all = names(r.s), G = guesses(all);
  return `<div class="lk-rkset">${G.length ? `<p class="lk-idle">🤔 Ye ek hi larka to nahi?</p><div class="mchips">${G.map(([a, b]) => `<button type="button" class="rc" data-lk-join="${esc(a)}|${esc(b)}">${esc(a)} = ${esc(b)} ✓</button>`).join('')}</div>` : ''}
    ${all.map(k => `<div class="lk-rkset-r${isOut(k) ? ' off' : ''}"><b>${esc(k)}</b><select data-lk-al="${esc(k)}"><option value="">apna naam</option>${all.filter(x => x !== k && canon(x) !== k).map(x => `<option value="${esc(x)}"${rk.al[k] === x ? ' selected' : ''}>= ${esc(x)}</option>`).join('')}</select>${autoOut(k) ? '<small>khud bahar</small>' : `<button type="button" class="rc" data-lk-out="${esc(k)}">${rk.out[k] ? '↩ Shamil karo' : '🚫 Bahar'}</button>`}</div>`).join('')}</div>`;
}
// ---- v2.406.0: 📲 LARKON KE NUMBER (malik: 'larkon ka number lagayein to har bill jo un ke naam ka bane — total raqam + bill number chala jaye · naam PC se · total saath saath') ----
//   blueAccess/larkaWa {on, m:{<POS SupplyManID>: '03…' (2 tak, comma)}} — sirf malik. PC sm-wa.js: bill POST hote hi larke ko "Bill no · Rs" + aaj ka chalta total. Naam = POS ki list (blueAccess/supplyMen).
let wa = { on: true, m: {} }, waOpen = false, waDirty = false, waSt = '', waT = 0, waStop = null, waMenStop = null, waPcStop = null, waMen = [], waPc = {};
const waNorm = p => { let d = String(p || '').replace(/\D/g, ''); if (d.startsWith('0092')) d = d.slice(4); else if (d.startsWith('92') && d.length === 12) d = d.slice(2); if (d.length === 10 && d[0] === '3') d = '0' + d; return d; };
const waNums = v => String(v || '').split(/[,;\/\n]+/).map(x => x.trim()).filter(Boolean).map(waNorm);
const waOk = v => { const a = waNums(v); return a.length > 0 && a.length <= 2 && a.every(p => /^03\d{9}$/.test(p)); };
const waMark = v => !String(v || '').trim() ? '' : waOk(v) ? '✅' : '✕ number ghalat';
function waStopAll() { for (const f of [waStop, waMenStop, waPcStop]) { try { f && f(); } catch {} } waStop = waMenStop = waPcStop = null; }
function waWatch() {
  const typing = () => !!document.activeElement?.matches?.('[data-lk-wan]');
  if (!waStop && cloud?.listenLarkaWa) waStop = cloud.listenLarkaWa(x => { if (x && !waDirty && !typing()) { wa = { on: x.on !== false, m: { ...(x.m || {}) } }; if (waOpen) paint(); } });
  if (!waMenStop && cloud?.listenSupplyMen) waMenStop = cloud.listenSupplyMen(x => { waMen = (Array.isArray(x?.men) ? x.men : []).filter(m => m && m.id != null && String(m.n || '').trim()).map(m => ({ id: String(m.id), n: String(m.n).trim() })); if (waOpen && !typing()) paint(); });
  if (!waPcStop && cloud?.listenSmWa) waPcStop = cloud.listenSmWa(x => { waPc = x || {}; const el = $('lkWaPc'); if (el) el.textContent = waPcTxt(); });
}
function waPcTxt() {
  if (waPc.err && Number(waPc.errAt) > Number(waPc.at || 0)) return '⚠️ PC: ' + waPc.err;
  if (waPc.at) return `🖥 PC: aakhri paigham ${new Date(Number(waPc.at)).toLocaleTimeString('en-PK', { hour: 'numeric', minute: '2-digit' })}${waPc.no ? ' · bill ' + waPc.no : ''} · aaj ${num(waPc.n || 0)} paigham`;
  return waPc.ver ? '🖥 PC tayyar — abhi koi paigham nahi gaya' : '⏳ PC ka jawab abhi nahi aaya (naya version 3-5 min mein lagta hai)';
}
function waHTML(r) {
  const men = waMen.length ? waMen : (r?.s?.men || []).filter(m => m && m.id).map(m => ({ id: String(m.id), n: String(m.name || '').trim() })).filter(m => m.n);
  const n = men.filter(m => waOk(wa.m[m.id])).length;
  return `<div class="lk-rkset lk-wa"><div class="mchips"><button type="button" class="rc${wa.on ? ' on' : ''}" data-lk-waon="1">${wa.on ? '🟢 Paigham ON' : '⚪ Paigham BAND'}</button><span class="lk-wast" id="lkWaSt">${waSt || n + ' number lage'}</span></div>
    ${men.map(m => `<div class="lk-rkset-r lk-wa-r"><b>${esc(m.n)}</b><input type="tel" inputmode="tel" autocomplete="off" maxlength="40" placeholder="03xx-xxxxxxx" data-lk-wan="${esc(m.id)}" value="${esc(wa.m[m.id] || '')}"><small data-lk-wam="${esc(m.id)}">${waMark(wa.m[m.id])}</small></div>`).join('') || '<p class="lk-idle">⏳ Larkon ke naam PC se abhi nahi aaye (POS ki SP Man list).</p>'}
    <p class="lk-note">Bill POST hote hi us larke ke WhatsApp par: bill number + raqam + aaj ka total (items / rate nahi). Jori = 2 number, beech mein comma. Larka pehle ek dafa dukan ke Business number ko "Hi" bhej de.</p>
    <p class="lk-note" id="lkWaPc">${esc(waPcTxt())}</p></div>`;
}
function waSave() {
  waDirty = true; waSt = '⏳'; const el = $('lkWaSt'); if (el) el.textContent = waSt; clearTimeout(waT);
  waT = setTimeout(async () => {
    const m = {}; for (const [k, v] of Object.entries(wa.m)) if (waOk(v)) m[k] = waNums(v).join(',');
    try { await cloud.saveLarkaWa({ on: wa.on, m }); waSt = '✅ Save'; } catch (e) { waSt = '✕'; notice('Number save nahi hue: ' + (e?.message || e)); }
    waDirty = false; const x = $('lkWaSt'); if (x) x.textContent = waSt; setTimeout(() => { if (waSt === '✅ Save') { waSt = ''; const y = $('lkWaSt'); if (y) y.textContent = Object.values(wa.m).filter(waOk).length + ' number lage'; } }, 2500);
  }, 500);
}
let rkT = 0;
function rkSave() {
  rkDirty = true; rkSt = '⏳'; paint(); clearTimeout(rkT);
  rkT = setTimeout(async () => { try { await cloud.saveLarkaRank(rk); rkSt = '✅'; } catch (e) { rkSt = '✕'; notice('Naam save nahi hue: ' + (e?.message || e)); } rkDirty = false; paint(); setTimeout(() => { if (rkSt === '✅') { rkSt = ''; paint(); } }, 2500); }, 400);
}

const ageText = () => {
  if (!data.at) return ['', false];
  const m = Math.max(0, Math.round((Date.now() - data.at) / 60000)), old = Date.now() - data.at > STALE;
  const when = new Date(data.at).toLocaleTimeString('en-PK', { hour: 'numeric', minute: '2-digit' }) + (dayOf(new Date(data.at)) === today() ? '' : ' · ' + nice(dayOf(new Date(data.at))));
  return [old ? `⚠ PC se ${m >= 120 ? Math.round(m / 60) + ' ghante' : m + ' min'} se naya data nahi aaya (aakhri: ${when}) — PC / internet check karein`
    : `🔄 PC se update: ${when}${m ? ' · ' + m + ' min pehle' : ' · abhi'} — har 5 minute khud taza`, old];
};
function paintAge() { const el = $('lkAge'); if (!el) return; const [t, old] = ageText(); el.textContent = t; el.classList.toggle('warn', old); }

const chips = (list, attr, on) => `<div class="mchips">${list.map(([k, l]) => `<button type="button" class="rc${on(k) ? ' on' : ''}" ${attr}="${esc(k)}">${esc(l)}</button>`).join('')}</div>`;
function paint() {
  const root = $('lkRoot'); if (!root) return;
  if (!loaded) { root.innerHTML = '<div class="nt-empty">⏳<b>Report aa rahi hai…</b></div>'; return; }
  if (!data.sum) {
    root.innerHTML = `<div class="nt-empty">👦<b>${err ? 'Report nahi khuli' : 'PC se abhi data nahi aaya'}</b><small>${err ? esc(err === 'permission-denied' ? 'Is login ko ijazat nahi (sirf malik)' : err)
      : 'Dukan ke PC par larka-stats (KHATA-DOCTOR) chalni chahiye — 5 minute mein khud aa jayega'}</small></div>`;
    return;
  }
  const r = build(), s = r.s, [age, old] = ageText(), q = quick(s);
  const line = (m, o) => `<div class="lk-line"><span>${esc(m.name)}</span><small>${num(o.n)} bill</small><b>Rs ${num(o.t)}</b></div>`;
  const shown = r.keys.slice(0, MAX_ROWS), list = r.bills.slice(0, MAX_BILLS);
  root.innerHTML = `<div class="bc-head">
    ${chips(Object.entries(MODES).map(([k, m]) => [k, m.label]), 'data-lk-by', k => k === st.by)}
    ${st.by === 'larka' && data.sum?.gd ? '<small class="lk-gd">🏬 Godam 1 / 2 / 3 se bika maal is mein shamil nahi — sirf dukan ka</small>' : ''}
    <div class="lk-filter">
      <label>${esc(s.word)}<select data-lk-man><option value="all">${esc(s.all)}</option>${s.men.map(m => `<option value="${esc(m.id)}"${String(m.id) === st.man ? ' selected' : ''}>${esc(m.name)}</option>`).join('')}</select></label>
      <label>Tareekh se<input type="date" data-lk-from value="${esc(st.from)}"></label>
      <label>Tareekh tak<input type="date" data-lk-to value="${esc(st.to)}"></label>
    </div>
    ${chips(q.map((x, i) => [i, x[0]]), 'data-lk-q', i => q[i][1] === st.from && q[i][2] === st.to)}
    <div class="mchips lk-ws"><button type="button" class="rc${st.ws ? '' : ' on'}" data-lk-ws="0">${st.ws ? '☐' : '☑'} Wholesale ke baghair</button><button type="button" class="rc${st.ws ? ' on' : ''}" data-lk-ws="1">${st.ws ? '☑' : '☐'} 📦 Wholesale ke saath</button></div>
    ${s.hasWs ? '' : '<p class="lk-idle">⏳ Wholesale alag karne ke liye PC ka naya data (larka-stats v2) 5-10 minute mein aayega — abhi sab bill shamil hain.</p>'}
    <div class="bc-kpis lk-kpis"><div><b>Rs ${num(r.all.t)}</b><small>total sale</small></div><div><b>${num(r.all.n)}</b><small>bills</small></div><div><b>${r.all.n ? num(r.all.t / r.all.n) : '–'}</b><small>fi bill</small></div></div>
    <p class="lk-age${old ? ' warn' : ''}" id="lkAge">${esc(age)}</p>
    <div class="mchips"><button type="button" class="rc${st.rank ? ' on' : ''}" data-lk-rank="1" data-mn="lk.rank" data-mn-i="🏆" data-mn-t="Ranking" data-mn-s="kaun upar, kaun neeche" data-mn-g="👦 Larka report" data-mn-keep="1">${st.rank ? '☑' : '☐'} 🏆 Ranking</button></div></div>
  ${st.rank ? rankHTML(r) : ''}
  <div class="bc-day"${st.rank ? ' hidden' : ''}><div class="bc-dayhead"><b>${esc(r.who)}</b><span>${esc(span(st.from, st.to))}</span></div>
    ${r.sold.map(m => { const o = r.per.get(m.id), pc = r.all.t > 0 ? Math.max(0, Math.round(o.t / r.all.t * 100)) : 0;
      return `<div class="bc-item lk-man"><div class="lk-row"><b>${esc(m.name)}</b><small>${num(o.n)} bill${r.men.length > 1 ? ' · hissa ' + pc + '%' : ''}</small><b class="bc-cnt">Rs ${num(o.t)}</b></div>${r.men.length > 1 ? `<i class="lk-bar"><u style="width:${Math.min(100, pc)}%"></u></i>` : ''}</div>`; }).join('')
      || '<div class="nt-empty">🧾<b>In tareekhon mein koi bill nahi</b><small>Upar se tareekh ya naam badal kar dekhein</small></div>'}
    ${r.sold.length && r.idle.length ? `<p class="lk-idle">Koi bill nahi: ${esc(r.idle.map(m => m.name).join(', '))}</p>` : ''}
    ${r.bina.n ? `<p class="lk-note">${num(r.bina.n)} bills (Rs ${num(r.bina.t)}) larke ke naam ke baghair bane hain — yeh upar ki ginti mein shamil nahi.</p>` : ''}
    ${s.note ? `<p class="lk-note">${esc(s.note)}</p>` : ''}</div>
  ${r.keys.length ? `<div class="lk-sec"><b>Tafseel</b>${chips(VIEWS, 'data-lk-v', k => k === st.view)}</div>
    ${shown.map(k => { const m = r.by.get(k), t = sum(m);
      return `<div class="bc-day"><div class="bc-dayhead"><b>${esc(LABEL[st.view](k))}</b><span>${num(t.n)} bill · Rs ${num(t.t)}</span></div>${r.men.length > 1 ? `<div class="bc-item lk-lines">${r.men.filter(x => m.get(x.id)?.n).sort((a, b) => m.get(b.id).t - m.get(a.id).t).map(x => line(x, m.get(x.id))).join('')}</div>` : ''}</div>`; }).join('')}
    ${r.keys.length > shown.length ? `<p class="lk-idle">Pehle ${MAX_ROWS} dikhaye gaye hain — tareekh chhoti karein ya Hafta / Mahina-wise dekhein.</p>` : ''}` : ''}
  <div class="lk-sec"><b>Bills (${num(r.bills.length)})</b><button type="button" class="rc${st.bills ? ' on' : ''}" data-lk-bills="1">${st.bills ? 'Chhupayein' : '🧾 Dikhayein'}</button></div>
  ${s.billsFrom && st.from < s.billsFrom ? `<p class="lk-idle">Bills ki list sirf ${esc(nice(s.billsFrom))} se hai (pichhle ${num(s.billDays)} din). Upar ke total poore hain.</p>` : ''}
  ${!st.bills ? '' : !data.bills ? '<p class="lk-idle">Bills ki list aa rahi hai…</p>' : !list.length ? '<p class="lk-idle">In tareekhon mein list mein koi bill nahi.</p>'
    : `${r.bills.length > list.length ? `<p class="lk-idle">Pehle ${MAX_BILLS} bills dikhaye gaye hain — tareekh ya ${esc(s.word.toLowerCase())} chun kar chhota karein.</p>` : ''}
      <div class="bc-item lk-lines">${list.map(b => `<div class="lk-bill"><b>${esc(b[0])}</b><span>${esc(r.nameOf.get(b[3]) || '')}</span><b>Rs ${num(b[4])}</b><small>${esc(short(b[1]))} ${esc(b[2])} · ${esc(b[6])}${b[7] ? ' · <em>📦 wholesale</em>' : b[5] ? ' · <em>udhaar</em>' : ''}</small></div>`).join('')}</div>`}`;
}

function pdfHTML() {
  const r = build(), s = r.s, multi = r.men.length > 1;
  return `<h1>NOOR TRADERS</h1><h2>👦 Larka sale report — ${esc(s.label.replace(/^\S+\s/, ''))} · ${esc(r.who)}</h2>
    <p>${esc(span(st.from, st.to))} · ${num(r.all.n)} bills · Rs ${num(r.all.t)} · ${st.ws ? '📦 wholesale ke SAATH' : 'wholesale ke BAGHAIR'} · ${esc(new Date().toLocaleString('en-PK'))}</p>
    <table class="iv-tbl"><thead><tr><th>${esc(s.word)}</th><th>Bills</th><th>Total sale</th><th>Hissa</th></tr></thead><tbody>
      ${r.sold.map(m => { const o = r.per.get(m.id); return `<tr><td class="iv-item"><b>${esc(m.name)}</b></td><td class="iv-n">${num(o.n)}</td><td class="iv-n"><b>${num(o.t)}</b></td><td class="iv-n">${r.all.t > 0 ? Math.round(o.t / r.all.t * 100) + '%' : ''}</td></tr>`; }).join('')}
      ${multi ? `<tr><td class="iv-item"><b>Kul</b></td><td class="iv-n"><b>${num(r.all.n)}</b></td><td class="iv-n"><b>${num(r.all.t)}</b></td><td></td></tr>` : ''}</tbody></table>
    ${r.bina.n ? `<p>${num(r.bina.n)} bills (Rs ${num(r.bina.t)}) larke ke naam ke baghair bane — upar shamil nahi.</p>` : ''}
    ${st.rank && st.by === 'larka' ? `<h3>🏆 Ranking (${st.rkBy === 'score' ? '⭐ score' : st.rkBy === 'kul' ? 'kul sale' : st.rkBy === 'bill' ? 'bill' : 'roz ki sale'} se) — ${st.rkTeam ? 'jori ikatthi (team)' : 'jori aadhi-aadhi'}, din = jin din bill banaye</h3><table class="iv-tbl"><thead><tr><th>#</th><th>Larka</th><th>⭐ Score</th><th>Roz ki sale</th><th>Kul sale</th><th>Bill</th><th>Din</th>${st.rkTeam ? '<th>Fi banda (roz)</th>' : ''}</tr></thead><tbody>${ranking(r).map((x, i) => `<tr><td>${medal(i)}</td><td class="iv-item"><b>${esc(x.nm)}</b>${x.jori ? (st.rkTeam ? ' (jori)' : ' (jori ½)') : ''}${x.bd.length ? ' ' + x.bd.map(b => b[0]).join('') : ''}</td><td class="iv-n"><b>${Math.round(x.score)}</b>${x.up ? ` <small>(${x.up > 0 ? '+' : ''}${x.up})</small>` : ''}</td><td class="iv-n"><b>${num(x.roz)}</b></td><td class="iv-n">${num(x.t)}</td><td class="iv-n">${num(x.n)}</td><td class="iv-n">${x.din}</td>${st.rkTeam ? `<td class="iv-n">${x.size > 1 ? num(x.roz / x.size) : ''}</td>` : ''}</tr>`).join('')}</tbody></table>` : ''}
    <h3>${esc(VIEWS.find(v => v[0] === st.view)[1])}</h3>
    <table class="iv-tbl"><thead><tr><th></th>${multi ? `<th>${esc(s.word)}</th>` : ''}<th>Bills</th><th>Total sale</th></tr></thead><tbody>
      ${r.keys.slice(0, MAX_ROWS).map(k => { const m = r.by.get(k), t = sum(m), lab = esc(LABEL[st.view](k));
        return !multi ? `<tr><td class="iv-item">${lab}</td><td class="iv-n">${num(t.n)}</td><td class="iv-n"><b>${num(t.t)}</b></td></tr>`
          : r.men.filter(x => m.get(x.id)?.n).map((x, i) => `<tr><td class="iv-item">${i ? '' : '<b>' + lab + '</b>'}</td><td>${esc(x.name)}</td><td class="iv-n">${num(m.get(x.id).n)}</td><td class="iv-n">${num(m.get(x.id).t)}</td></tr>`).join('')
            + `<tr><td></td><td class="iv-n"><small>kul</small></td><td class="iv-n"><b>${num(t.n)}</b></td><td class="iv-n"><b>${num(t.t)}</b></td></tr>`; }).join('')}</tbody></table>`;
}

export function renderLarka() {
  watch();
  $('summary').innerHTML = '<div class="bc-root" id="lkRoot"></div>';
  if ($('list')) $('list').innerHTML = '';
  $('actions').innerHTML = '<button class="got" data-lk-pdf="1">📄 PDF · WhatsApp</button>';
  paint();
}

document.addEventListener('click', e => {
  if (e.target.closest?.('[data-lk-pdf]')) { if (!data.sum) { notice('Report abhi nahi aayi'); return; } const r = build(); if (!r.all.n) { notice('In tareekhon mein koi bill nahi'); return; } if (pdfOf) pdfOf(pdfHTML(), `Larka sale ${st.from} se ${st.to}`); return; }
  if (!$('lkRoot')) return;
  const t = e.target.closest?.('[data-lk-by],[data-lk-q],[data-lk-v],[data-lk-bills],[data-lk-ws],[data-lk-rank],[data-lk-rkby],[data-lk-team],[data-lk-rkset],[data-lk-out],[data-lk-join],[data-lk-waset],[data-lk-waon]'); if (!t) return;
  const d = t.dataset;
  if (d.lkRank) { st.rank = !st.rank; try { localStorage.setItem('lk-rank', st.rank ? '1' : '0'); } catch {} if (st.rank && st.by !== 'larka') { st.by = 'larka'; st.man = 'all'; } paint(); return; }
  if (d.lkRkby) { st.rkBy = d.lkRkby; paint(); return; }
  if (d.lkTeam != null) { st.rkTeam = d.lkTeam === '1'; try { localStorage.setItem('lk-rkteam', st.rkTeam ? '1' : '0'); } catch {} paint(); return; }
  if (d.lkRkset) { rkOpen = !rkOpen; paint(); return; }
  if (d.lkWaset) { waOpen = !waOpen; if (waOpen) waWatch(); paint(); return; }
  if (d.lkWaon) { wa.on = !wa.on; waSave(); paint(); return; }
  if (d.lkOut) { const k = d.lkOut; if (rk.out[k]) delete rk.out[k]; else rk.out[k] = 1; rkSave(); return; }
  if (d.lkJoin) { const [a, b] = d.lkJoin.split('|'); if (a && b) { rk.al[a] = b; rkSave(); } return; }
  if (d.lkWs != null) { st.ws = d.lkWs === '1'; try { localStorage.setItem('lk-ws', st.ws ? '1' : '0'); } catch {} paint(); return; }
  if (d.lkBy && MODES[d.lkBy]) { if (st.by !== d.lkBy) { st.by = d.lkBy; st.man = 'all'; } }
  else if (d.lkQ != null) { const q = quick(S())[+d.lkQ]; if (q) { st.from = q[1]; st.to = q[2]; } }
  else if (d.lkV && KEY[d.lkV]) st.view = d.lkV;
  else if (d.lkBills) st.bills = !st.bills;
  paint();
});
document.addEventListener('change', e => {
  const t = e.target; if (!t?.matches || !$('lkRoot')) return;
  if (t.matches('[data-lk-wan]')) { const k = t.dataset.lkWan, v = String(t.value || '').trim(); if (v) wa.m[k] = v; else delete wa.m[k]; const mk = document.querySelector(`[data-lk-wam="${k}"]`); if (mk) mk.textContent = waMark(v); if (!v || waOk(v)) waSave(); return; }   // v2.406.0: likhte waqt screen dobara nahi banti
  if (t.matches('[data-lk-al]')) { const k = t.dataset.lkAl; if (t.value) rk.al[k] = t.value; else delete rk.al[k]; rkSave(); return; }
  if (t.matches('[data-lk-man]')) st.man = t.value || 'all';
  else if (t.matches('[data-lk-from]')) { if (isDay(t.value)) st.from = t.value; }
  else if (t.matches('[data-lk-to]')) { if (isDay(t.value)) st.to = t.value; }
  else return;
  paint();
});
