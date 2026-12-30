/* daily-naya.js — v1.0 (Blue Khata v2.614.0, 27 Dec 2026)
   📒 DAILY SALE KI NAYI SCREEN (malik: "poori daily sale ko naye siray se layout banao, preview do" -> pehla preview -> "is ka samne rakh kar is se bhi acha socho" -> doosra preview -> "Oo")
   · Upar: Galle mein hona chahiye (bari raqam) + do pattiyan jin ka har hissa raqam jitna chaura: AAYA (Sale · Wasooli · kal ka change) aur GAYA (Kharcha · Bank · Purchase · aaj ka change · safed = Galla).
     Hissa dabao = list mein sirf wohi, dobara dabao = sab. Sale = POS ka hisaab + haath ki sale + tasveerein. Change = ginti ka khana.
   · EK list, tarteeb wahi: Wasooli -> Kharcha -> Bank -> Purchase bill -> Sirf khata. Har entry 2 patli line, tap = khule (WAHI .dy-ex wale kaam: awaz, tasveer, POS bill, print, edit, delete).
   · Peeli line = jo dekhne wali hain (awaz nahi · POS nahi · POS bill baqi · kal ka change nahi).
   · Neeche EK khana: "hamza 5000" / "diesel 7200 gujranwala" / 🎤 -> khata, raqam, note aur baqaya khud nazar; Save dabaye baghair kuch nahi lagta. Paisa aaya / gaya khate ki qism se, dabao = badlo.
   · PC: wohi cheez, khana upar aur list 3 khanon mein.
   Hisaab, voucher, print, awaz, limit, ijazat sab app.js ke WAHI functions (api) — yahan koi naya hisaab ya likhne ka raasta nahi. Purani screen: ⋮ → ↩ Purani screen (is phone par, sam-dy-old). AI nahi (🎤 = phone ki Google awaz). */
const $ = id => document.getElementById(id);
const OLD = 'sam-dy-old';
let A = null, X = null;                 // X = aakhri data {d, day, rows, out, date}
const S = { f: '', q: false, t: '', pick: '', way: '', open: false, sure: '', nw: '', hl: '', rec: null, busy: false };

export const dnzOn = () => { try { return localStorage.getItem(OLD) !== '1'; } catch { return true; } };
export function dnzSetup(api) { A = api; }
const pcW = () => window.innerWidth >= 1100;

// ---------------- likhai samajhna (khata · raqam · note) ----------------
const MUL = [[/^(k|h[a]*z+a+r+|hzar|hazr|thousand)$/, 1e3], [/^(la+kh?|lac|lakhs)$/, 1e5], [/^(karo+r|crore|cr)$/, 1e7], [/^(sau|so|hundred)$/, 100]];
const mulOf = t => { const m = MUL.find(([re]) => re.test(t)); return m ? m[1] : 0; };
const WN = { ek: 1, aik: 1, do: 2, teen: 3, tin: 3, char: 4, chaar: 4, paanch: 5, panch: 5, chhe: 6, chay: 6, che: 6, saat: 7, sat: 7, aath: 8, ath: 8, nau: 9, no: 9, das: 10, gyarah: 11, bara: 12, barah: 12, pandrah: 15, bees: 20, bis: 20, pachees: 25, pachis: 25, tees: 30, chalis: 40, pachas: 50, pachaas: 50, saath: 60, sattar: 70, assi: 80, nabbe: 90, dedh: 1.5, dhai: 2.5, dhaai: 2.5 };
const IN = new Set(['se', 'wasool', 'wasooli', 'wasuli', 'wasoli', 'mila', 'mile', 'mili', 'aaya', 'aaye', 'aya', 'aye', 'aayi', 'ayi', 'liya', 'liye', 'li', 'received']);
const OUT = new Set(['ko', 'diya', 'diye', 'dia', 'die', 'di', 'de', 'do', 'gaya', 'gaye', 'gya', 'gye', 'gayi', 'payment', 'bheja', 'bheje', 'bhej']);
const SKIP = new Set(['ka', 'ki', 'ke', 'ne', 'kiya', 'kia', 'kiye', 'kar', 'hai', 'hain', 'ha', 'he', 'rs', 'rupay', 'rupees', 'rupee', 'rupaye', 'rupya', 'wala', 'wale', 'wali', 'account', 'khata', 'khate', 'mein', 'me', 'kharcha', 'harcha', 'wapas', 'aur', 'or']);
const digits = s => String(s || '').replace(/[۰-۹]/g, x => String(x.charCodeAt(0) - 1776)).replace(/[٠-٩]/g, x => String(x.charCodeAt(0) - 1632));
const numTok = t => { const m = /^(?:rs\.?)?(\d[\d,]*(?:\.\d+)?|\.\d+)([a-z]*)(?:\/-?)?$/.exec(t); if (!m) return null; const n = Number(m[1].replace(/,/g, '')); if (!Number.isFinite(n)) return null; if (!m[2] || m[2] === 'rs' || m[2] === 'rupay') return { n, mul: 1 }; const k = mulOf(m[2]); return k ? { n, mul: k } : null; };

/* text -> tokens; raqam = {v, a, b} (a..b = us ke tokens). Kai hindse hon to: 'bill 152' jaisa number raqam nahi, aur khate ke naam wala hindsa (HBL 7999) bhi nahi */
export function readAmount(tk, skip = () => false) {
  const C = [];
  for (let i = 0; i < tk.length; i++) {
    let x = numTok(tk[i]), j = i, half = 0;
    if (!x && /^sarhe$/.test(tk[i]) && tk[i + 1] && (numTok(tk[i + 1]) || WN[tk[i + 1]]) && mulOf(tk[i + 2] || '')) { half = .5; j = i + 1; x = numTok(tk[j]) || { n: WN[tk[j]], mul: 1 }; }
    if (!x && WN[tk[i]] && mulOf(tk[i + 1] || '')) x = { n: WN[tk[i]], mul: 1, w: 1 };
    if (!x) continue;
    let v = (x.n + half) * x.mul, last = x.mul;
    if (x.mul === 1 && mulOf(tk[j + 1] || '')) { last = mulOf(tk[j + 1]); v = (x.n + half) * last; j++; }
    while (last > 100) {   // 2 lakh 50 hazar 500
      const n2 = numTok(tk[j + 1] || '') || (WN[tk[j + 1]] && mulOf(tk[j + 2] || '') ? { n: WN[tk[j + 1]], mul: 1 } : null); if (!n2) break;
      const m2 = n2.mul > 1 ? n2.mul : mulOf(tk[j + 2] || ''), add = m2 ? n2.n * m2 : n2.n;
      if (add >= last || (!m2 && (n2.n < 100 || last > 1e3))) break;
      v += add; j += n2.mul > 1 || !m2 ? 1 : 2; last = m2 || 1;
    }
    C.push({ v: Math.round(v * 100) / 100, a: i, b: j, lab: /^(bill|no|number|num|invoice|inv|#)$/.test(tk[i - 1] || ''), nm: skip(tk[i]) }); i = j;
  }
  return C.find(c => !c.lab && !c.nm) || (C.length > 1 ? null : C[0]) || C.find(c => !c.nm) || null;
}
/* v2.604.0 (D1): likhe naam ka jo lafz khate ke naam mein hai hi nahi ("usman sugar 7000" ka usman) — aise khate mein khud kabhi nahi lagana. od = woh lafz (raqam se PEHLE wale).
   Kharcha khate par shak nahi (larkon ki roti 500, diesel gujranwala 7200 = note); raqam ke BAAD likha = hamesha note. */
const IZZAT = new Set(['bhai', 'bhaiya', 'bhaiyya', 'bhayya', 'bhaijan', 'sahib', 'sahab', 'saab', 'sab', 'saib', 'sahb', 'ji', 'jee', 'janab', 'ustad', 'chacha', 'account', 'acc', 'ac', 'cus', 'party']);
const nmHas = (W, t) => W.some(w => w === t || (t.length > 2 && w.length > 2 && (w.startsWith(t) || t.startsWith(w))));
/* find(q) = us naam ke khate, behtar pehle [{p, s, u}] · api.pick = haath se chuna khata */
export function readLine(text, find, pick) {
  const raw = digits(text).replace(/\s+/g, ' ').trim(), low = raw.toLowerCase(); let rest = low, P = null;
  if (pick && low.startsWith(String(pick.name).toLowerCase().trim())) { P = pick; rest = low.slice(String(pick.name).trim().length); }
  const tk = rest.split(/[\s،]+/).map(t => t.replace(/^[,;:]+|[,;:]+$/g, '')).filter(Boolean);
  const words = L => L.filter(t => !numTok(t) && !SKIP.has(t) && !IN.has(t) && !OUT.has(t));
  let am = readAmount(tk), hits = [], used = []; const od = [];
  const parts = () => am ? [tk.slice(0, am.a), tk.slice(am.b + 1)] : [tk, []];
  const rank = (q, all) => find(q).map(h => { const w = String(h.p.name).toLowerCase().split(/[^a-z0-9؀-ۿ]+/); return { ...h, s: h.s + 8 * all.filter(t => w.includes(t)).length }; }).sort((a, b) => b.s - a.s || b.u - a.u || String(a.p.name).length - String(b.p.name).length);
  const seek = L => {   // sab se lamba tukda jo kisi khate se mile (shuru se, phir aage se)
    const W = words(L).length ? words(L) : L.filter(t => !numTok(t));
    for (let n = Math.min(W.length, 6); n; n--) for (let s = 0; s + n <= W.length; s++) { const q = W.slice(s, s + n), h = rank(q.join(' '), L); if (h.length) return [h, q]; }
    return [[], []];
  };
  if (!P) {
    const [l, r] = parts(); [hits, used] = seek(l); if (!hits.length) [hits, used] = seek(r);
    if (!hits.length && l.length && r.length) [hits, used] = seek([...l, ...r]);
    // khate ke naam mein hindsa (HBL 7999): wohi hindsa raqam nahi
    if (hits.length && am) { const T = tk.filter(t => /^\d+$/.test(t)), inNm = h => T.filter(t => new RegExp('(^|\\D)' + t + '(\\D|$)').test(String(h.p.name))); const best = hits.slice(0, 12).map(h => [h, inNm(h)]).filter(x => x[1].length)[0];
      if (best) { const a2 = readAmount(tk, t => best[1].includes(t)), only = T.length === best[1].length; hits = [best[0], ...hits.filter(h => h !== best[0])]; used = [...used, ...best[1]]; am = only ? null : a2; } }
  }
  if (!P && hits.length) {
    const NM = String(hits[0].p.name).toLowerCase().split(/[^a-z0-9؀-ۿ]+/).filter(Boolean), miss = t => !used.includes(t) && !IZZAT.has(t) && !nmHas(NM, t), [a, b] = parts(), wa = words(a), wb = words(b), k = wa.findIndex(t => used.includes(t));
    const j = wb.findIndex(t => used.includes(t)); od.push(...(k >= 0 ? wa : [...wa, ...(j > 0 ? wb.slice(0, j) : [])]).filter(miss));
  }
  const nm = (() => { const [a, b] = parts(), w = words(a); return (w.length ? w : words(b)).join(' '); })();
  const [l, r] = parts(), left = [...l, ...r], hint = left.reduce((n, t) => n + (IN.has(t) ? 1 : OUT.has(t) ? -1 : 0), 0);
  const nmW = P || !hits.length ? [] : String(hits[0].p.name).toLowerCase().split(/[^a-z0-9؀-ۿ]+/);
  const nt = (P ? left : !hits.length ? [] : left.filter(t => !used.includes(t) && !nmW.includes(t))).filter(t => !IN.has(t) && !OUT.has(t)); while (nt.length && SKIP.has(nt[0])) nt.shift(); while (nt.length && SKIP.has(nt[nt.length - 1])) nt.pop();
  const note = nt.join(' ').trim();
  return { amt: am ? am.v : 0, hits: P ? [{ p: P, s: 99, u: 0 }] : hits, note: note ? note[0].toUpperCase() + note.slice(1) : '', hint: hint > 0 ? 'in' : hint < 0 ? 'out' : '', said: used.join(' ') || words(left).join(' '), od, nm };
}

// ---------------- hisse ----------------
const IC = {
  eye: '<circle cx="12" cy="12" r="9"/><path d="M12 7.5v5.5M12 16.3v.01"/>', mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3"/>',
  ok: '<path d="M5 12.5l4.5 4.5L19 7.5"/>', x: '<path d="M7 7l10 10M17 7L7 17"/>', cam: '<path d="M4 8h3l1.6-2.5h6.8L17 8h3v11H4z"/><circle cx="12" cy="13" r="3.4"/>', dn: '<path d="M7 10l5 5 5-5"/>',
};
const ic = (k, s = 18, w = 2.2) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[k]}</svg>`;
const f0 = c => Math.round((Number(c) || 0) / 100).toLocaleString('en-US');
const f2 = c => ((Number(c) || 0) / 100).toLocaleString('en-US', { maximumFractionDigits: 2 });
const sum = L => L.reduce((n, e) => n + (Number(e.amount) || 0), 0);
const esc = s => A.esc(s);
const G = [['was', 'Wasooli', 'collection'], ['g0', 'Kharcha', 'x0'], ['g1', 'Bank', 'x1'], ['g2', 'Purchase bill', 'x2'], ['out', 'Sirf khata', '']];
const split = rows => { const g = { was: [], g0: [], g1: [], g2: [], sale: [] }; for (const e of rows) if (e.kind === 'collection') g.was.push(e); else if (e.kind === 'sale') g.sale.push(e); else if (['expense', 'payment', 'purchaseCash'].includes(e.kind)) g['g' + A.rank(e)].push(e); return g; };
const addD = (s, n) => { const d = new Date(s + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const dayName = d => { const t = A.today(); return d === t ? 'Aaj' : d === addD(t, -1) ? 'Kal' : new Date(d + 'T12:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }); };

function strips() {
  const { d, day } = X, g = split(day), aaya = d.sale + d.collection + d.opening, gaya = d.expense + d.payment + d.change, gal = aaya - gaya;
  const seg = (k, n, c) => ({ k, n, c }), up = [seg('sale', 'Sale', d.sale), seg('was', 'Wasooli', d.collection), seg('chg', '', d.opening)], dn = [seg('g0', 'Kharcha', sum(g.g0)), seg('g1', 'Bank', sum(g.g1)), seg('g2', 'Purchase', sum(g.g2)), seg('chg', '', d.change)];
  if (gal < 0) up.push(seg('kam', 'Kam', -gal)); else dn.push(seg('gal', 'Galla', gal));
  const vis = L => L.filter(s => s.c > 0 || s.k === 'sale' || (s.k === 'g0' && !L.some(x => x.c > 0 && x.k !== 'gal')));
  const bar = L => { const V = vis(L), need = V.reduce((n, s) => n + (s.n ? Math.max(s.n.length * 7.2, f0(s.c).length * 8.4) + 12 : 5), 0), sm = !pcW() && need > 392;
    return `<div class="dnz-bs${sm ? ' tg' : ''}">${V.map(s => { const w = s.n ? Math.ceil(Math.max(s.n.length * (sm ? 6.2 : 7.2), f0(s.c).length * (sm ? 7 : 8.4)) + (sm ? 6 : 12)) : 5, st = `style="flex:${Math.max(1, Math.round(s.c / 100))} 1 0px;min-width:${w}px"`;
      return s.k === 'gal' || s.k === 'kam' ? `<span class="dnz-sg s-${s.k}" ${st}><i>${s.n}</i><b>${f0(s.c)}</b></span>` : `<button type="button" class="dnz-sg s-${s.k}${S.f && S.f !== 'chk' && S.f !== s.k ? ' dim' : ''}" data-dnz-f="${s.k}" aria-pressed="${S.f === s.k}" aria-label="${s.n || 'Change'} ${f0(s.c)}" ${st}>${s.n ? `<i>${s.n}</i><b>${f0(s.c)}</b>` : ''}</button>`; }).join('')}</div>`; };
  const thin = L => `<div>${vis(L).map(s => `<span class="s-${s.k}" style="flex:${Math.max(1, Math.round(s.c / 100))} 1 0px"></span>`).join('')}</div>`;
  const date = `<label class="dnz-dt"><span>${esc(dayName(X.date))}</span>${ic('dn', 15, 2.6)}<input type="date" data-dnz-date value="${X.date}" max="${addD(A.today(), 366)}" aria-label="Tareekh"></label>`;
  return { gal, thin: thin(up) + thin(dn), html: `<div class="dnz-st"><div class="dnz-ln"><div class="dnz-bl"><span>Aaya <b>${f0(aaya)}</b></span>${date}<button type="button" data-dnz-f="chg">Kal ka change <b>${f0(d.opening)}</b></button></div>${bar(up)}</div>
<div class="dnz-ln"><div class="dnz-bl"><span>Gaya <b>${f0(gaya)}</b></span><button type="button" class="u" data-dnz-f="chg">Aaj ka change <b>${f0(d.change)}</b></button></div>${bar(dn)}</div></div>` };
}
function rowHTML(e, kind, tag) {
  const c = Number(e.createdAt) || 0, tm = c > 1e12 ? new Date(c).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }).toLowerCase() : '', bad = A.bad(e), cl = String(A.cls(e) || '').trim().replace(/^dy-/, 'dnz-'), prn = A.prn(e), note = String(e.note || '').trim();
  return `<div class="dy-e dnz-r${cl ? ' ' + cl : ''}${A.open() === e.id ? ' is-in' : ''}${S.hl === e.id ? ' dnz-new' : ''}" data-dy-e="${esc(e.id)}"><div class="dnz-l"><b class="dnz-n">${esc(A.name(e) || tag || (kind === 'sale' ? 'Cash sale' : '—'))}</b><div class="dnz-m">${tag ? `<span class="k">${esc(tag)}</span>` : ''}${tm ? `<span>${tm}</span>` : ''}${bad ? `<span class="bad">${esc(bad)}</span>` : ''}${bad === 'awaz nahi' ? '' : A.mini(e)}${/ ok"|dy-pm">/.test(prn) || /^POS nahi/.test(bad) ? '' : prn}${A.ph(e) ? `<span class="cam">${ic('cam', 14)}</span>` : ''}${note ? `<span class="nt">${esc(note)}</span>` : ''}</div></div><strong class="dnz-a">${f2(e.amount)}</strong><div class="dy-ex">${/ ok"|dy-pm">/.test(prn) ? prn : ''}${A.ex(e, kind)}</div></div>`;
}
const head = (k, name, n, tot, tp) => `<div class="dnz-gh s-${k}"><b>${name}</b><span>${n} ${n === 1 ? 'entry' : 'entries'}</span>${tp && A.can('d.tprint') ? A.chip(tp) : ''}<strong>${f2(tot)}</strong></div>`;
function group(k, name, tp, L) {
  const M = S.f === 'chk' ? L.filter(e => A.bad(e)) : L; if (!M.length) return '';
  return `<section class="dnz-g">${head(k, name, M.length, sum(M), S.f === 'chk' ? '' : tp)}${M.map(e => rowHTML(e, k === 'was' ? 'collection' : k === 'out' ? e.kind : 'expense', k === 'out' ? A.type(e) : '')).join('')}</section>`;
}
function listHTML() {
  const { rows, out, d } = X, g = split(rows); g.out = out;
  if (S.f === 'sale') return `<section class="dnz-g dnz-sale">${head('sale', 'Sale', g.sale.length, d.sale, 'sale')}<div class="dnz-pad">${A.saleTop(d.sale)}</div>${g.sale.map(e => rowHTML(e, 'sale', '')).join('')}<div class="dnz-pad">${A.saleForm()}</div></section>`;
  if (S.f === 'chg') return `<section class="dnz-g">${`<div class="dnz-gh s-chg"><b>Change</b>${A.can('d.tprint') ? A.chip('cash') : ''}<strong></strong></div>`}<div class="dnz-pad">${A.chg(d, rows)}</div></section>`;
  const nBad = [...rows, ...out].filter(e => A.bad(e)).length, al = [];
  if (nBad || S.f === 'chk') al.push(`<button type="button" class="dnz-al" data-dnz-f="chk">${ic('eye', 19)}<span>${nBad ? `${nBad} ${nBad === 1 ? 'entry' : 'entries'} dekhne wali ${nBad === 1 ? 'hai' : 'hain'}` : 'Sab theek ho gaya'}</span><u>${S.f === 'chk' ? 'Sab dikhao' : 'Dekho'}</u></button>`);
  if (!d.openingKnown && !S.f && A.can('d.closing')) al.push(`<button type="button" class="dnz-al" data-dnz-f="chg">${ic('eye', 19)}<span>Kal ka change nahi likha</span><u>Likhein</u></button>`);
  const one = S.f && S.f !== 'chk', H = G.map(([k, n, tp]) => one && S.f !== k ? '' : group(k, n, tp, g[k])), any = H.some(Boolean);
  return `${S.f && one ? '' : al.join('')}${any ? `<div class="dnz-cols${one ? ' one' : ''}"><div>${H[0]}</div><div>${H[1]}${H[2]}</div><div>${H[3]}${H[4]}</div></div>` : `<p class="dnz-no">${A.q() ? 'Is naam ki koi entry nahi mili.' : one ? 'Is hisse mein abhi entry nahi.' : `${esc(dayName(X.date))} ki koi entry nahi. ${canW() ? 'Naam aur raqam likh kar shuru karein.' : ''}`}</p>`}`;
}
const menu = () => `<div class="dnz-mn"><button type="button" data-dnz-q="1" data-mn="d.find" data-mn-i="🔍" data-mn-t="Is din ki entries mein dhoondo" data-mn-s="naam · raqam · note" data-mn-g="🧾 Daily Sale"></button>${A.srCan() ? '<button type="button" data-sr-open="1" data-mn="d.srep" data-mn-i="🧾" data-mn-t="Sale ki poori report" data-mn-s="return · cancel · wholesale" data-mn-g="🧾 Daily Sale"></button>' : ''}<button type="button" data-day-camera data-mn="d.cam" data-mn-i="📷" data-mn-t="Din ki pictures" data-mn-g="🧾 Daily Sale"></button><button type="button" data-dnz-old="1" data-mn="d.old" data-mn-i="↩" data-mn-t="Purani screen" data-mn-s="Daily Sale ka pehle wala layout" data-mn-g="🧾 Daily Sale"></button></div>`;

// ---------------- screen ----------------
export function dnzRender(x) {
  const newDay = X && X.date !== x.date; X = x; if (newDay) { S.f = ''; S.hl = ''; }
  if (S.f === 'chk' && ![...x.rows, ...x.out].some(e => A.bad(e))) S.f = '';
  document.documentElement.classList.add('dnz-on'); draw(); bar(); mini();
}
function draw() {
  const st = strips(), box = document.querySelector('main>header .top>div'); let g = $('dnzGal');
  if (!g && box) { g = document.createElement('div'); g.id = 'dnzGal'; box.appendChild(g); }
  if (g) { g.innerHTML = `<span>Galle mein hona chahiye</span><b class="${st.gal < 0 ? 'neg' : ''}">${st.gal < 0 ? '−' : ''}Rs ${f0(Math.abs(st.gal))}</b>`; g.classList.toggle('lg', f0(Math.abs(st.gal)).length > 9); }
  document.documentElement.classList.toggle('dnz-q', S.q || !!A.q());
  $('summary').innerHTML = st.html; $('list').innerHTML = `<div class="dnz">${listHTML()}</div>${menu()}`;
  let m = $('dnzMini'); if (!m) { m = document.createElement('button'); m.type = 'button'; m.id = 'dnzMini'; m.setAttribute('aria-label', 'Upar jao'); document.querySelector('main').appendChild(m); }
  m.innerHTML = `<span>Galla <b>${st.gal < 0 ? '−' : ''}Rs ${f0(Math.abs(st.gal))}</b><i>${esc(dayName(X.date))}</i></span>${st.thin}`;
  A.bind();
}
export function dnzLeave() {
  const h = document.documentElement; if (!h.classList.contains('dnz-on')) return;
  h.classList.remove('dnz-on', 'dnz-q', 'dnz-mini'); $('dnzGal')?.remove(); $('dnzMini')?.remove(); hush(); S.open = false; S.f = ''; S.q = false; S.hl = ''; const b = $('dnzBar'); if (b) { b.hidden = true; b.style.bottom = ''; } $('dnzNo')?.remove(); X = null;
}
let mT = 0;
function mini() { cancelAnimationFrame(mT); mT = requestAnimationFrame(() => { if (!X) return; const s = $('summary'); document.documentElement.classList.toggle('dnz-mini', !!s && s.getBoundingClientRect().bottom < 40); }); }
window.addEventListener('scroll', () => { if (X) mini(); }, { passive: true });

// ---------------- neeche wala khana ----------------
const canIn = () => A.can('d.wasooli'), canOut = () => A.can('d.akhrajat'), canW = () => (canIn() || canOut()) && !A.locked() && (A.owner() || X?.date === A.today());
const SR = () => window.SpeechRecognition || window.webkitSpeechRecognition;
function bar() {
  let b = $('dnzBar'); if (!b) {
    b = document.createElement('form'); b.id = 'dnzBar'; b.autocomplete = 'off'; b.noValidate = true;
    b.innerHTML = `<div class="dnz-cd"></div><div class="dnz-wr"><label><input id="dnzIn" type="text" inputmode="text" enterkeyhint="done" autocapitalize="off" autocorrect="off" spellcheck="false" maxlength="240" aria-label="Naam aur raqam likhein" placeholder="Naam aur raqam likhein"><button type="button" data-dnz-x aria-label="Saaf karo">${ic('x', 20)}</button></label><button type="button" class="dnz-mic" data-dnz-mic aria-label="Bol kar likhein">${ic('mic', 24)}</button></div>`;
    $('list').parentElement.insertBefore(b, $('list')); const i = $('dnzIn');
    i.addEventListener('input', () => { S.t = i.value; S.sure = ''; if (!S.t.trim()) { S.pick = ''; S.way = ''; } S.open = true; clearTimeout(cT); cT = setTimeout(card, 45); });
    i.addEventListener('focus', () => { S.open = true; card(); kb(); }); i.addEventListener('blur', () => setTimeout(() => { if (!S.t.trim() && !S.rec && document.activeElement !== i) { S.open = false; card(); } }, 180));
    i.addEventListener('keydown', ev => { if (ev.key !== 'Enter' || ev.isComposing) return; ev.preventDefault(); if (!ev.repeat) void go(false); });
    b.addEventListener('submit', ev => { ev.preventDefault(); void go(true); });
    b.addEventListener('pointerdown', ev => { if (ev.target.closest('button') && !ev.target.closest('.dnz-mic')) ev.preventDefault(); });
  }
  // v2.604.0 (D6): din band / purana din = khana chup-chaap gayab nahi, wajah likhi
  const why = canW() || !(canIn() || canOut()) || S.f === 'sale' || S.f === 'chg' ? '' : A.locked() ? 'Aaj ka din band hai. Dekh sakte hain, likhne ke liye malik din kholein.' : `Yeh ${dayName(X.date)} ka din hai. Nayi entry aaj mein likhein.`; let nb = $('dnzNo');
  if (why) { if (!nb) { nb = document.createElement('div'); nb.id = 'dnzNo'; $('list').parentElement.insertBefore(nb, $('list')); } nb.innerHTML = `<span>${esc(why)}</span>${A.locked() ? '' : '<button type="button" data-dnz-aaj>Aaj kholein</button>'}`; } else nb?.remove();
  b.hidden = !canW() || S.f === 'sale' || S.f === 'chg'; b.querySelector('.dnz-mic').hidden = !SR(); const i = $('dnzIn'); if (i.value !== S.t && document.activeElement !== i) i.value = S.t; card();
}
let memo = null, cT = 0;
const accts = () => { const src = A.src(); if (memo && memo.src === src && memo.n === src.length) return memo.L; const P = A.parties().map(p => ({ p, k: p.kharcha ? 'k' : A.isBank(p.id) ? 'b' : p.card || p.ccd ? 'd' : p.hzc ? 'm' : p.category === 'Supplier' ? 's' : 'c' })), K = canOut() ? A.kharcha().map(a => ({ p: a, k: 'x' })) : []; memo = { src, n: src.length, L: [...P, ...K, ...(S.nw ? [{ p: { id: 'new:' + S.nw, name: S.nw }, k: 'x' }] : [])] }; return memo.L; };
const kOf = p => p ? (accts().find(a => a.p.id === p.id)?.k || 'c') : '';
const find = q => accts().map(a => ({ p: a.p, s: A.score(a.p, q), u: A.use(a.p.id) })).filter(h => h.s > 0);
function look() {
  const pk = S.pick ? accts().find(a => a.p.id === S.pick)?.p : null, r = readLine(S.t, find, pk);
  let way = S.way; const p0 = r.hits[0]?.p, k0 = kOf(p0);
  if (!way) way = 'kx'.includes(k0 || '-') ? 'out' : r.hint || (!p0 || k0 === 'c' ? 'in' : 'out');
  if (way === 'in' && !canIn()) way = 'out'; if (way === 'out' && !canOut()) way = 'in';
  const hits = way === 'in' ? r.hits.filter(h => kOf(h.p) !== 'x') : r.hits, p = hits[0]?.p || null;
  // naam ek se zyada khaton se milta ho aur koi saaf aage na ho = shak (Enter par dobara poochho)
  const near = hits.length > 1 && !S.pick && hits[0].s - hits[1].s < 4 && String(hits[0].p.name).toLowerCase() !== r.said;
  // v2.604.0 (D1): likhe naam ka ek lafz is khate mein hai hi nahi = khata khud NAHI chunte; neeche naam par ek tap (likhai note mein rehti hai)
  const k1 = kOf(p), odd = S.pick || !p ? '' : 'kx'.includes(k1 || '-') ? '' : r.od.join(' ');
  return { ...r, hits, way, p: odd ? null : p, k: odd ? '' : k1, near, odd };
}
function balLine(L) {
  if (!L.p) return ''; if (L.k === 'k' || L.k === 'x') return L.k === 'x' ? 'Naya kharcha khata banega' : 'Kharcha khata'; if (L.k === 'b') return 'Bank khata'; if (!A.balOk()) return '';
  const b = A.balance(L.p), c = Math.round(L.amt * 100), n = L.way === 'in' ? b - c : b + c, w = v => v > 0 ? 'lene ' + f0(v) : v < 0 ? 'dene ' + f0(-v) : 'barabar', W = w(b);
  return W[0].toUpperCase() + W.slice(1) + (L.amt ? `, baad mein ${b * n > 0 ? f0(Math.abs(n)) : w(n)}` : '');
}
function card() {
  const b = $('dnzBar'); if (!b || !X) return; const c = b.querySelector('.dnz-cd'), show = pcW() || S.open || !!S.t.trim(); b.classList.toggle('is-in', show); b.classList.toggle('has', !!S.t.trim()); c.hidden = !show; if (!show) return;
  const L = look(), txt = S.t.trim(), oth = txt ? L.hits.filter(h => h.p !== L.p).slice(0, L.odd ? 2 : pcW() ? 3 : 4) : A.top(L.way).slice(0, pcW() ? 5 : 6).map(p => ({ p })), day = X.date === A.today() ? '' : ` (${dayName(X.date)})`;
  const nwN = L.odd ? L.nm : L.said, nwOk = !!txt && !L.p && !!nwN && !/^\d+$/.test(nwN), nw = nwOk && canOut() && S.way !== 'in', nk = nwOk && A.newAcc(), ok = !!(L.p && L.amt), ways = [canIn() && ['in', 'Paisa aaya'], canOut() && ['out', 'Paisa gaya']].filter(Boolean);
  c.innerHTML = `<div class="dnz-ag${ways.length < 2 ? ' one' : ''}">${ways.map(([k, t]) => `<button type="button" class="${k}${L.way === k ? ' is-in' : ''}" data-dnz-w="${k}" aria-pressed="${L.way === k}">${t}</button>`).join('')}</div>
<div class="dnz-who${L.p ? '' : ' no'}"><div><b>${L.p ? esc(L.p.name) : L.odd ? `"${esc(L.nm)}" ka khata nahi` : txt && L.said ? 'Khata nahi mila' : 'Kis ka?'}</b><span>${esc(L.odd ? 'Neeche se sahi khata chunein' : [balLine(L), L.note && (L.p || L.amt) ? 'Note: ' + L.note : ''].filter(Boolean).join(' · ') || (txt ? (L.said ? `"${L.said}" naam ka khata nahi` : 'Khate ka naam bhi likhein') : 'Misaal: hamza 5000'))}</span></div><strong class="${L.amt ? '' : 'no'}">${L.amt ? f2(L.amt * 100) : 'Rs ?'}</strong></div>
${oth.length || nw || nk ? `<div class="dnz-ot">${oth.map(h => `<button type="button" data-dnz-p="${esc(h.p.id)}">${esc(h.p.name)}</button>`).join('')}${nk ? `<button type="button" class="nw" data-dnz-nk="${esc(nwN)}">+ Naya khata</button>` : ''}${nw ? `<button type="button" class="nw" data-dnz-new="${esc(nwN)}">+ "${esc(nwN)}" kharcha khata</button>` : ''}</div>` : ''}
<button type="submit" class="dnz-sv${ok ? '' : ' off'}"${S.busy ? ' disabled' : ''}>${ok ? ic('ok', 21, 2.8) : ''}<span>${S.busy ? 'Save ho raha hai…' : ok ? `Save ${f2(L.amt * 100)}${day}` : !L.p && !L.amt ? 'Naam aur raqam likhein' : !L.p ? 'Khata chunein' : 'Raqam likhein'}</span></button>`;
}
const setText = (t, keep) => { S.t = t; const i = $('dnzIn'); if (i) { i.value = t; if (keep) { try { i.focus({ preventScroll: true }); i.setSelectionRange(t.length, t.length); } catch {} } } };
async function go(btn) {
  if (S.busy) return; if (S.rec) hush(); const L = look();
  if (!L.p || !L.amt) { A.notice(!S.t.trim() ? 'Naam aur raqam likhein, jaise: hamza 5000' : L.odd ? `"${L.nm}" naam ka khata nahi. Neeche se sahi khata chunein` : !L.p ? 'Khate ka naam likhein ya neeche se chunein' : 'Raqam likhein'); $('dnzIn')?.focus({ preventScroll: true }); return; }
  if (!btn && L.near && S.sure !== S.t) { S.sure = S.t; A.notice(`${L.p.name}? Sahi hai to dobara Enter, warna doosra khata chunein`); return; }
  S.busy = true; card();
  try {
    const id = await A.save({ way: L.way, id: L.way === 'in' ? L.p.id : String(L.p.id).startsWith('mk:') || String(L.p.id).startsWith('new:') ? L.p.id : 'party:' + L.p.id, amount: L.amt, note: L.note });
    S.pick = ''; S.way = ''; S.sure = ''; S.nw = ''; memo = null; S.f = ''; S.hl = id || ''; setText('', pcW()); if (!pcW()) { S.open = false; $('dnzIn')?.blur(); }
    S.busy = false; A.rerender(); const r = id && document.querySelector(`.dnz [data-dy-e="${CSS.escape(id)}"]`); if (r) r.scrollIntoView({ block: 'center', behavior: 'smooth' }); if (id) setTimeout(() => { if (S.hl === id) { S.hl = ''; document.querySelector('.dnz-new')?.classList.remove('dnz-new'); } }, 4000);
  } catch (e) { A.error(e); } finally { S.busy = false; card(); }
}
// 🎤 bol kar — phone ki apni (Google) awaz pehchan, Roman harf (en-IN); sirf khana bharta hai, save nahi
function hush() { const r = S.rec; S.rec = null; $('dnzBar')?.classList.remove('hear'); if (r) { try { r.onend = null; r.onresult = null; r.abort(); } catch {} } }
function listen() {
  const C = SR(); if (!C) return; if (S.rec) { try { S.rec.stop(); } catch {} return; }
  const r = new C(), was = S.t.trim(); r.lang = 'en-IN'; r.interimResults = true; r.maxAlternatives = 1; r.continuous = false; S.rec = r; S.open = true; $('dnzIn')?.blur(); $('dnzBar').classList.add('hear'); $('dnzIn').placeholder = 'Bolein: naam aur raqam'; card();
  r.onresult = ev => { let t = ''; for (let i = 0; i < ev.results.length; i++) t += ' ' + String(ev.results[i][0]?.transcript || ''); t = t.replace(/\s+/g, ' ').trim(); if (t) { S.sure = ''; setText((was ? was + ' ' : '') + t); card(); } };
  const end = () => { if (S.rec === r) S.rec = null; $('dnzBar')?.classList.remove('hear'); const i = $('dnzIn'); if (i) i.placeholder = 'Naam aur raqam likhein'; card(); };
  r.onerror = ev => { const k = ev.error; end(); if (k === 'not-allowed' || k === 'service-not-allowed') A.notice('Mic ki ijazat dein (Chrome → Microphone → Allow)'); else if (k === 'network') A.notice('Net nahi — likh kar bharein'); else if (k !== 'aborted') A.notice('Kuch suna nahi — dobara mic dabayein'); };
  r.onend = end; try { r.start(); try { navigator.vibrate?.(30); } catch {} } catch (e) { end(); A.notice('Mic shuru nahi hua: ' + (e?.message || e)); }
}
// keyboard khule to khana us ke UPAR (Android mein fixed cheez keyboard ke peeche reh jati hai)
function kb() { const b = $('dnzBar'), v = window.visualViewport; if (!b || !v || b.hidden || pcW()) { if (b) b.style.bottom = ''; return; } const z = parseFloat(getComputedStyle(document.documentElement).zoom) || 1, g = window.innerHeight - v.height - v.offsetTop; b.style.bottom = g > 60 && (v.scale || 1) < 1.05 ? Math.round(g / z) + 'px' : ''; }
try { window.visualViewport?.addEventListener('resize', kb); window.visualViewport?.addEventListener('scroll', kb); } catch {}

/* v2.604.0 (D7): phone ka back = pehle Daily ke andar ek qadam (likhne wala khana · khuli entry · chuna hissa), phir screen badle (app.js popstate) */
export function dnzBack() {
  if (!X) return false; if (S.rec) { hush(); card(); return true; }
  if (!pcW() && (S.open || S.t.trim())) { S.pick = ''; S.way = ''; S.sure = ''; setText(''); S.open = false; $('dnzIn')?.blur(); card(); return true; }
  if (A.open()) { A.shut(); return true; }
  if (S.f) { dnzFilter(S.f); return true; } return false;
}
// ---------------- dabana ----------------
export function dnzFilter(k) { if (!X) return; S.f = S.f === k ? '' : k; if (S.f === 'chg') A.chgOpen(); draw(); bar(); mini(); try { const y = $('summary').getBoundingClientRect(); if (y.bottom < 0) window.scrollTo({ top: 0 }); } catch {} }
document.addEventListener('click', ev => {
  const t = ev.target.closest?.('[data-dnz-f],[data-dnz-w],[data-dnz-p],[data-dnz-new],[data-dnz-nk],[data-dnz-x],[data-dnz-mic],[data-dnz-q],[data-dnz-old],[data-dnz-naya],[data-dnz-aaj],#dnzMini');
  if (!t) { if (X && S.open && !pcW() && !S.rec && !(ev.composedPath?.() || []).some(n => n?.id === 'dnzBar' || n?.matches?.('dialog,[popover]')) && !S.t.trim()) { S.open = false; card(); } return; }
  const d = t.dataset;
  if (d.dnzOld != null || d.dnzNaya != null) { try { d.dnzOld != null ? localStorage.setItem(OLD, '1') : localStorage.removeItem(OLD); } catch {} dnzLeave(); A.rerender(); window.scrollTo({ top: 0 }); return; }
  if (!X) return;
  if (d.dnzAaj != null) { A.setDate(A.today()); return; }
  if (t.id === 'dnzMini') { window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
  if (d.dnzF != null) { dnzFilter(d.dnzF); return; }
  if (d.dnzQ != null) { S.q = !S.q; document.documentElement.classList.toggle('dnz-q', S.q || !!A.q()); if (S.q) setTimeout(() => $('search')?.focus(), 60); return; }
  if (d.dnzW != null) { S.way = d.dnzW; S.sure = ''; card(); return; }
  if (d.dnzMic != null) { listen(); return; }
  if (d.dnzX != null) { S.pick = ''; S.way = ''; S.sure = ''; setText('', true); card(); return; }
  if (d.dnzP != null) { const a = accts().find(x => x.p.id === d.dnzP); if (!a) return; const L = look(); S.pick = a.p.id; S.sure = ''; setText([a.p.name, L.amt ? L.amt : '', L.note].filter(Boolean).join(' ') + (L.amt ? '' : ' '), true); card(); return; }
  if (d.dnzNew != null) { const n = d.dnzNew.replace(/\b[a-z]/g, x => x.toUpperCase()); const L = look(), W = d.dnzNew.toLowerCase().split(' '), nt = L.amt ? String(L.note || '').split(' ').filter(w => w && !W.includes(w.toLowerCase())).join(' ') : ''; S.nw = n; memo = null; S.way = 'out'; S.pick = 'new:' + n; setText([n, L.amt || '', nt].filter(Boolean).join(' ') + (L.amt ? '' : ' '), true); card(); return; }
  if (d.dnzNk != null) A.newAccOpen(d.dnzNk);
});
document.addEventListener('change', ev => { const i = ev.target; if (!X || !i?.matches?.('[data-dnz-date]')) return; const v = i.value; if (!v) return; if (!/^20[2-9]\d-/.test(v)) return; A.setDate(v); });
document.addEventListener('click', ev => { const i = ev.target.closest?.('.dnz-dt')?.querySelector('input'); if (i && pcW()) { try { i.showPicker(); } catch {} } });
let wW = window.innerWidth; window.addEventListener('resize', () => { if (X && wW !== window.innerWidth) { wW = window.innerWidth; draw(); card(); } if (X) kb(); });
