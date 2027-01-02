/* daily-naya.js — v1.0 (Blue Khata v2.624.0, 27 Dec 2026)
   📒 DAILY SALE KI NAYI SCREEN (malik: "poori daily sale ko naye siray se layout banao, preview do" -> pehla preview -> "is ka samne rakh kar is se bhi acha socho" -> doosra preview -> "Oo")
   · Upar: Galle mein hona chahiye (bari raqam) + do pattiyan jin ka har hissa raqam jitna chaura: AAYA (Sale · Wasooli · kal ka change) aur GAYA (Kharcha · Bank · Purchase · aaj ka change · safed = Galla).
     Hissa dabao = list mein sirf wohi, dobara dabao = sab. Sale = POS ka hisaab + haath ki sale + tasveerein. Change = ginti ka khana.
   · EK list, tarteeb wahi: Wasooli -> Kharcha -> Bank -> Purchase bill -> Sirf khata. Har entry 2 patli line, tap = khule (WAHI .dy-ex wale kaam: awaz, tasveer, POS bill, print, edit, delete).
   · Peeli line = jo dekhne wali hain (awaz nahi · POS nahi · POS bill baqi · kal ka change nahi).
   · Neeche EK khana: "hamza 5000" / "diesel 7200 gujranwala" / 🎤 -> khata, raqam, note aur baqaya khud nazar; Save dabaye baghair kuch nahi lagta. Paisa aaya / gaya khate ki qism se, dabao = badlo.
   · PC: wohi cheez, khana upar aur list 3 khanon mein.
   · 🔍 Search (v2.615.0): tareekh ke neeche chip -> poori khirki: khula din upar, baqi sab din neeche (naam · raqam · note · voucher). Entry wahin khulti hai, "Us din ko kholo" = woh din, back = wapas nateejon par.
   Hisaab, voucher, print, awaz, limit, ijazat sab app.js ke WAHI functions (api) — yahan koi naya hisaab ya likhne ka raasta nahi. Purani screen: ⋮ → ↩ Purani screen (is phone par, sam-dy-old). AI nahi (🎤 = phone ki Google awaz). */
import { fold, smartParts, smartTok, hlName } from './smart-search.js?v=2.624.0';
const $ = id => document.getElementById(id);
const OLD = 'sam-dy-old';
let A = null, X = null;                 // X = aakhri data {d, day, rows, out, date}
const S = { f: '', t: '', pick: '', way: '', open: false, sure: '', nw: '', hl: '', rec: null, busy: false };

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
  ok: '<path d="M5 12.5l4.5 4.5L19 7.5"/>', x: '<path d="M7 7l10 10M17 7L7 17"/>', find: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21"/>', back: '<path d="M15 5l-7 7 7 7"/>', cam: '<path d="M4 8h3l1.6-2.5h6.8L17 8h3v11H4z"/><circle cx="12" cy="13" r="3.4"/>', dn: '<path d="M7 10l5 5 5-5"/>',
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
<div class="dnz-ln"><div class="dnz-bl"><span>Gaya <b>${f0(gaya)}</b></span>${findChip(f0(gaya) + f0(d.change))}<button type="button" class="u" data-dnz-f="chg">Aaj ka change <b>${f0(d.change)}</b></button></div>${bar(dn)}</div></div>` };
}
function rowHTML(e, kind, tag) {
  const c = Number(e.createdAt) || 0, tm = c > 1e12 ? new Date(c).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }).toLowerCase() : '', bad = A.bad(e), cl = String(A.cls(e) || '').trim().replace(/^dy-/, 'dnz-'), prn = A.prn(e), note = nt(e).trim();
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
const menu = () => `<div class="dnz-mn"><button type="button" data-dnz-q="1" data-mn="d.find" data-mn-i="🔍" data-mn-t="Daily mein search" data-mn-s="naam · raqam · note · voucher number" data-mn-g="🧾 Daily Sale"></button>${A.srCan() ? '<button type="button" data-sr-open="1" data-mn="d.srep" data-mn-i="🧾" data-mn-t="Sale ki poori report" data-mn-s="return · cancel · wholesale" data-mn-g="🧾 Daily Sale"></button>' : ''}<button type="button" data-day-camera data-mn="d.cam" data-mn-i="📷" data-mn-t="Din ki pictures" data-mn-g="🧾 Daily Sale"></button><button type="button" data-dnz-old="1" data-mn="d.old" data-mn-i="↩" data-mn-t="Purani screen" data-mn-s="Daily Sale ka pehle wala layout" data-mn-g="🧾 Daily Sale"></button></div>`;

// ---------------- screen ----------------
export function dnzRender(x) {
  const q0 = A.q(); if (q0) { A.setQ(''); A.rerender(); findOpen(q0); return; }
  const h = F.hold; F.hold = null; if (h && F.bk && h.ret) { F.ret = h.ret; S.t = h.st; if (x.date !== h.ret.to) { A.setDate(h.ret.to); return; } }   // 📒 Khata / POS bill se ‹ back: wohi din, wohi chip
  const newDay = X && X.date !== x.date; X = x; if (newDay) { S.f = ''; S.hl = ''; } if (F.ret && F.ret.to !== x.date) F.ret = null;
  if (S.f === 'chk' && ![...x.rows, ...x.out].some(e => A.bad(e))) S.f = '';
  document.documentElement.classList.add('dnz-on'); draw(); bar(); mini(); if (h && F.bk && !h.ret) findOpen(h.t, h); else if (F.on) findDraw();
}
function draw() {
  const st = strips(), box = document.querySelector('main>header .top>div'); let g = $('dnzGal');
  if (!g && box) { g = document.createElement('div'); g.id = 'dnzGal'; box.appendChild(g); }
  if (g) { g.innerHTML = `<span>Galle mein hona chahiye</span><b class="${st.gal < 0 ? 'neg' : ''}">${st.gal < 0 ? '−' : ''}Rs ${f0(Math.abs(st.gal))}</b>`; g.classList.toggle('lg', f0(Math.abs(st.gal)).length > 9); }
  $('summary').innerHTML = st.html; $('list').innerHTML = `<div class="dnz">${listHTML()}</div>${menu()}`;
  let m = $('dnzMini'); if (!m) { m = document.createElement('button'); m.type = 'button'; m.id = 'dnzMini'; m.setAttribute('aria-label', 'Upar jao'); document.querySelector('main').appendChild(m); }
  m.innerHTML = `<span>Galla <b>${st.gal < 0 ? '−' : ''}Rs ${f0(Math.abs(st.gal))}</b><i>${esc(dayName(X.date))}</i></span>${st.thin}`;
  if (!$('dnzMs')) { const b = document.createElement('button'); b.type = 'button'; b.id = 'dnzMs'; b.dataset.dnzS = '1'; b.setAttribute('aria-label', 'Daily mein search'); b.innerHTML = ic('find', 20, 2.6); m.after(b); }
  A.bind();
}
export function dnzLeave() {
  const h = document.documentElement; if (!h.classList.contains('dnz-on')) return;
  h.classList.remove('dnz-on', 'dnz-mini'); $('dnzGal')?.remove(); $('dnzMini')?.remove(); $('dnzMs')?.remove(); F.hold = F.on ? { t: F.t, n: F.n, y: $('dnzS')?.querySelector('.dnz-sl').scrollTop || 0 } : F.ret ? { ret: F.ret, st: S.t } : null; if (F.ret) { S.t = F.ret.s; A.setDate(F.ret.d, true); } findShut(); F.ret = null; hush(); S.open = false; S.f = ''; S.hl = ''; const b = $('dnzBar'); if (b) { b.hidden = true; b.style.bottom = ''; } $('dnzNo')?.remove(); X = null;
}
let mT = 0;
function mini() { cancelAnimationFrame(mT); mT = requestAnimationFrame(() => { if (!X || F.on) return; const s = $('summary'); document.documentElement.classList.toggle('dnz-mini', !!s && s.getBoundingClientRect().bottom < 40); }); }
window.addEventListener('scroll', () => { if (X) mini(); }, { passive: true });
document.addEventListener('click', ev => { if (ev.target.closest?.('#back')) { F.bk = true; setTimeout(() => { F.bk = false; }, 300); } }, true);   // phone ka back bhi isi button se guzarta hai (app.js popstate)

// ---------------- 🔍 Search: khula din + baqi din ----------------
/* v2.615.0 (malik: "daily sale m search k option lgnavha" -> 3 namoone -> "1. Sab din"). Sab entries pehle se phone mein hain (cloud liveQuery) = Firebase ki nayi read nahi.
   F.on khirki khuli · t likhai · n kitni purani lines · k keyboard wali entry (id) · ret = "Us din ko kholo" ke baad wapsi {t, d, to, y, n, s = neeche ki adhoori likhai, ok}.
   hold = Daily se bahar jate waqt ki jagah (📒 Khata, POS bill): sirf ‹ back se wapas khulti hai; kisi aur raaste se Daily = saaf screen, aur "Us din" wali tareekh pehle wale din par (nayi entry ghalat din mein na lage).
   Purane din: malik hamesha, mulazim sirf CAP d.sfind par (shuru mein band). Paisa / khata kuch nahi likhta. */
const F = { on: false, t: '', n: 30, k: '', ret: null, hold: null, bk: false, T: 0, memo: null };
const QN = { was: ['Wasooli', 'was', 'wasooli aaya mila'], g0: ['Kharcha', 'g0', 'kharcha akhrajat payment'], g1: ['Bank', 'g1', 'bank payment'], g2: ['Purchase', 'g2', 'purchase bill'], sale: ['Sale', 'sale', 'sale cash'], out: ['Sirf khata', 'out', 'sirf khata'] };
const KW = new Set('wasooli wasuli kharcha harcha akhrajat bank purchase payment sale bill cash khata sirf'.split(' ').map(fold));
const FILL = new Set(['ka', 'ki', 'ke', 'ko', 'se', 'ne', 'rs', 'rs.', 'rupay', 'rupees', 'rupaye', 'hai', 'the', 'tha', 'wala', 'wali', 'wale', 'diye', 'diya', 'liye', 'liya', 'khata', 'khate', ...IZZAT]);
const TAR = /^\d{1,2}\s*[\/.-]\s*\d{1,2}([\/.-]\d{2,4})?$|^\d{4}-\d{1,2}-\d{1,2}$|\b\d{1,2}(st|nd|rd|th)?\s*(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\b|^(aaj|kal|parso|parson)$/i;
const lead0 = s => s.replace(/^0+(?=\d)/, '');
const runs = s => (digits(s).match(/\d[\d,]*/g) || []).map(x => lead0(x.replace(/,/g, '')));
const codeOf = c => { const m = /^([a-z]+)[-\s:]*0*(\d+)$/i.exec(String(c || '').trim()); return m ? { a: m[1].toLowerCase() + m[2], n: m[2] } : { a: '', n: '' }; };
const grp = e => !A.inD(e) ? (e.transferId ? '' : 'out') : e.kind === 'collection' ? 'was' : e.kind === 'sale' ? 'sale' : ['expense', 'payment', 'purchaseCash'].includes(e.kind) ? 'g' + A.rank(e) : '';
const isIn = e => e.kind === 'collection' || e.kind === 'sale';

/* likhai -> kya dhoondna hai: w lafz (fold) · n hindse {s, d} · x poori raqam ("2.5 lakh") · ph mobile · c voucher (crv4001) · only = sirf qism ka lafz */
export function readFind(text) {
  const raw = digits(text).toLowerCase().replace(/\s+/g, ' ').trim(), D = raw.replace(/\D/g, ''), P = { raw, w: [], n: [], x: 0, ph: '', c: '', only: false };
  if (!raw) return P;
  if (/^\+?\d[\d\s-]*$/.test(raw) && ((D.length >= 7 && /^(0|\+?92)/.test(raw)) || D.length >= 10)) P.ph = D.replace(/^92(?=\d{6,})/, '0');
  P.c = codeOf(raw).a.match(/^[a-z]{2,4}\d+$/)?.[0] || '';
  const tk = raw.split(/[\s،]+/).map(t => t.replace(/^[,;:()"']+|[,;:()"']+$/g, '')).filter(Boolean), am = readAmount(tk), fl = [];
  if (am && (am.b > am.a || !/^[\d,.]+$/.test(tk[am.a].replace(/^rs\.?|\/-?$/g, '')))) { P.x = am.v; tk.splice(am.a, am.b - am.a + 1); }
  for (const t of tk) {
    const m = /^(?:rs\.?)?(\d[\d,]*)(\.\d+)?(?:\/-?)?$/.exec(t);
    if (m) { const s = m[1].replace(/,/g, ''); P.n.push({ s: lead0(s), d: m[2] ? Math.round(Number(s + m[2]) * 100) : 0 }); }
    else { const f = fold(t); (FILL.has(t) ? fl : P.w).push(...(f.length < 2 && t.length > 2 ? [t] : f.split(' ').filter(Boolean))); }   // 'zzz' -> 'j' nahi
  }
  if (!P.w.length && !P.n.length && !P.x) P.w = fl;
  P.only = !!P.w.length && !P.n.length && !P.x && !P.c && P.w.every(t => KW.has(t));
  return P;
}
const nKey = new WeakMap(), tKey = new Map();
const txt = s => { let k = tKey.get(s); if (!k) { if (tKey.size > 4000) tKey.clear(); tKey.set(s, k = { p: smartParts(s), r: runs(s) }); } return k; };
const NIL = { p: smartParts(''), r: [] };
function noteKey(e) { const s = e.note || e.notes ? String(e.note || '') + ' ' + String(e.notes || '') : '', c = String(e.posCode || ''); let k = nKey.get(e); if (!k || k.s !== s || k.o !== c) nKey.set(e, k = { s, o: c, c: codeOf(c), ...(s ? { p: smartParts(s), r: runs(s) } : NIL) }); return k; }
const tokIn = (h, t) => h.f.includes(' ' + t) || (t.length > 3 && h.f.includes(t)) ? 0 : smartTok(h, t) ? 1 : 9;
/* 0 = saaf milan · +1 = lafz andaze wala (ghalat spelling / beech ka tukda) · +2 = raqam ke sirf shuru ke hindse · -1 = nahi. day = khula din (akele hindse bhi shuru se chalte hain) */
function findHit(e, P, day, g) {
  if (P.ph && String(A.phone(e)).replace(/\D/g, '').includes(P.ph)) return 0;
  const k = noteKey(e); if (P.c && k.c.a === P.c) return 0;
  if (P.x && Number(e.amount) !== Math.round(P.x * 100)) return -1;
  const nm = txt(A.name(e) || (g === 'sale' ? 'Cash sale' : '')); let pre = 0;
  if (P.n.length) {
    const a = String(Math.round(Math.abs(Number(e.amount) || 0) / 100)), w = P.w.length > 0;
    for (const { s, d } of P.n) {
      const has = q => s.length > 1 && q.includes(s), lo = q => w && q.some(r => r.startsWith(s));
      if ((d ? Number(e.amount) === d : a === s) || (s.length > 2 && k.c.n === s) || has(k.r) || has(nm.r)) continue;
      if ((!d && (day || w) && a.startsWith(s)) || lo(k.r) || lo(nm.r)) pre = 2; else return -1;
    }
  }
  let c = 0; for (const t of P.w) { const x = Math.min(tokIn(nm.p, t), tokIn(k.p, t), tokIn(txt(QN[g][2] + (g === 'out' ? ' ' + A.type(e) : '')).p, t)); if (x > 1) return -1; c = Math.max(c, x); }
  return c + pre;
}
const findOld = () => A.can('d.sfind');
function findRun() {
  const src = A.src(), m = F.memo; if (m && m.src === src && m.len === src.length && m.t === F.t && m.d === X.date) return m;
  const P = readFind(F.t), old = findOld() && P.raw.length > 1 && !P.only, D = [], O = []; let sure = false;
  for (const e of A.all()) { const day = e.date === X.date; if (!day && !old) continue; const g = grp(e); if (!g) continue; const c = P.raw ? findHit(e, P, day, g) : 0; if (c < 0) continue; if (!(c & 1)) sure = true; (day ? D : O).push([e, g, c]); }
  const fin = L => { if (sure) L = L.filter(x => !(x[2] & 1)); return L.some(x => !(x[2] & 2)) ? L.filter(x => !(x[2] & 2)) : L; };   // saaf milan ho to andaze wale nahi · "hamza 5000" = 5,000 mila to 50,000 nahi
  return F.memo = { src, len: src.length, t: F.t, d: X.date, P, old, D: fin(D), O: fin(O).sort((a, b) => String(b[0].date).localeCompare(String(a[0].date))) };
}
const dMon = s => new Date(s + 'T12:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', ...(s.slice(0, 4) === A.today().slice(0, 4) ? {} : { year: '2-digit' }) });
/* kul = upar ke khanon wala hisaab: "Sirf khata" (galle se nahi) Aaya / Gaya mein kabhi nahi, alag likha jata hai */
const findSum = L => { const of = f => sum(L.filter(f).map(x => x[0])), i = of(x => x[1] !== 'out' && isIn(x[0])), o = of(x => x[1] !== 'out' && !isIn(x[0])), k = of(x => x[1] === 'out'); return [i && 'Aaya ' + f0(i), o && 'Gaya ' + f0(o), k && 'Sirf khata ' + f0(k)].filter(Boolean); };
const cssW = () => window.innerWidth / (parseFloat(getComputedStyle(document.documentElement).zoom) || 1);
function findHead(k, name, L, no) {   // jagah tang ho: pehle 'entries' ka lafz, phir 'Sirf khata' hat jata hai; raqam kabhi nahi kat-ti
  const T = L.length ? findSum(L) : [], n = L.length.toLocaleString('en-US'), w = () => T.join('').length * 8.1 + T.length * 10, room = () => pcW() ? 999 : cssW() - 28 - name.length * 8 - 16 - w();
  if (T.length > 1 && /^Sirf/.test(T.at(-1)) && room() < n.length * 7.6) T.pop();
  return `<div class="dnz-gh dnz-fh ${k}"><b>${esc(name)}</b><span>${!L.length ? no : room() < (n.length + 8) * 7.6 ? n : `${n} ${L.length === 1 ? 'entry' : 'entries'}`}</span><strong>${T.map(t => `<em>${t}</em>`).join('')}</strong></div>`;
}
const findEx = (e, g) => { const prn = A.prn(e); return `${e.date !== X.date ? `<button type="button" class="dnz-ud" data-dnz-ud="${esc(e.id)}">Us din ko kholo</button>` : ''}${/ ok"|dy-pm">/.test(prn) ? prn : ''}${A.ex(e, g === 'was' ? 'collection' : g === 'out' ? e.kind : g === 'sale' ? 'sale' : 'expense')}`; };
function findRow([e, g], P) {
  const day = e.date === X.date, c = Number(e.createdAt) || 0, tm = c > 1e12 ? new Date(c).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }).toLowerCase() : '', bad = day ? A.bad(e) : '', note = nt(e).trim(), on = A.open() === e.id, [kn, kc] = QN[g], cl = String(A.cls(e) || '').trim().replace(/^dy-/, 'dnz-'), code = String(e.posCode || '').replace(/^([A-Z]+)-0+/, '$1-'), k = P.c || P.n.length ? codeOf(code) : null;
  return `<div class="dy-e dnz-r${cl ? ' ' + cl : ''}${on ? ' is-in' : ''}${F.k === e.id ? ' dnz-kb' : ''}" data-dy-e="${esc(e.id)}" data-g="${g}"><div class="dnz-l"><b class="dnz-n">${hlName(A.name(e) || (g === 'sale' ? 'Cash sale' : '—'), F.t)}</b><div class="dnz-m"><span class="d">${day ? tm || esc(dayName(e.date)) : esc(dMon(e.date))}</span><span class="qk s-${kc}">${kn}</span>${bad ? `<span class="bad">${esc(bad)}</span>` : ''}${k && k.n && (k.a === P.c || P.n.some(x => x.s === k.n)) ? `<span class="d">${esc(code)}</span>` : ''}${A.ph(e) ? `<span class="cam">${ic('cam', 14)}</span>` : ''}${note ? `<span class="nt">${hlName(note, F.t)}</span>` : ''}</div></div><strong class="dnz-a">${f2(e.amount)}</strong><div class="dy-ex">${on ? findEx(e, g) : ''}</div></div>`;
}
function findHTML() {
  const { P, D, O, old } = findRun(), dn = dayName(X.date);
  if (P.raw && !D.length && !O.length) return `<p class="dnz-no">"${esc(F.t.trim())}" ki ${old ? 'Daily mein' : esc(dn) + ' ki list mein'} koi entry nahi.${TAR.test(P.raw) ? '<br>Kisi din ki list dekhni ho to search band kar ke upar tareekh dabayein.' : findOld() && !old ? '<br>Purane dinon ke liye naam ya raqam likhein.' : ''}</p>${A.can('v:khata') ? '<div class="dnz-mk"><button type="button" data-dnz-mk="1">Mera Khata mein dhoondo</button></div>' : ''}`;
  const a = `<section>${findHead('s-sale', dn, D, 'koi entry nahi')}${D.map(x => findRow(x, P)).join('')}</section>`;
  if (!P.raw || !findOld()) return `<div class="dnz-fg one">${a}</div>`;
  const L = O.slice(0, F.n), more = O.length - L.length;
  return `<div class="dnz-fg">${a}<section>${findHead('s-out', 'Baqi din', O, old ? 'koi entry nahi' : 'naam ya raqam bhi likhein')}${L.map(x => findRow(x, P)).join('')}${more > 0 ? `<button type="button" class="dnz-more" data-dnz-more="1">Aur ${Math.min(more, 100).toLocaleString('en-US')} dikhao</button>` : ''}</section></div>`;
}
/* chip: "Gaya" ki line ke beech (alag qatar nahi). Jagah tang ho = sirf 🔍 */
function findChip(num) {
  const tight = !pcW() && cssW() - 262 < num.length * 8.2, r = F.ret && F.ret.t.trim();
  return `<button type="button" class="dnz-fs${tight ? ' ic' : ''}" data-dnz-s="1" aria-label="${r ? 'Wapas search par' : 'Daily mein search'}">${ic(r ? 'back' : 'find', 15, 2.8)}<span>${r ? esc(r.length > 9 ? r.slice(0, 8) + '…' : r) : 'Search'}</span></button>`;
}
function findOpen(t, o = {}) {
  if (!X) return; let el = $('dnzS'); F.on = true; F.t = t || ''; F.n = o.n || 30; F.k = ''; F.ret = null; A.shut();
  if (!el) {
    el = document.createElement('div'); el.id = 'dnzS'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Daily mein search');
    el.innerHTML = `<div class="dnz-sb"><button type="button" data-dnz-sx="1" aria-label="Search band karo">${ic('back', 28, 2.6)}</button><label><input id="dnzSi" type="text" inputmode="search" enterkeyhint="search" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" maxlength="80" aria-label="Naam, raqam ya note" placeholder="Naam, raqam ya note"><button type="button" data-dnz-sc="1" aria-label="Saaf karo">${ic('x', 20)}</button></label></div><div class="dnz-sl"><div class="dnz"></div></div>`;
    const m = document.querySelector('main'); m.insertBefore(el, m.querySelector(':scope>header')?.nextSibling || m.firstChild);   // #list se PEHLE: ek id do jagah ho to app khirki wali entry pakre
    const i = $('dnzSi'); i.addEventListener('input', () => { F.t = i.value; clearTimeout(F.T); F.T = setTimeout(findNew, 60); });
    el.addEventListener('pointerdown', ev => { if (ev.target.closest('[data-dnz-sc]')) ev.preventDefault(); });
    el.addEventListener('touchmove', ev => { if (ev.target.closest('.dnz-sl') && document.activeElement === i) i.blur(); }, { passive: true });   // list khiskao = keyboard band
    el.addEventListener('click', ev => {   // document wale handler se pehle: khulne wali entry ke kaam bhar do
      const r = ev.target.closest('.dnz-r'); if (!r || ev.target.closest('.dy-ex')) return; const x = r.querySelector('.dy-ex'), e = A.byId(r.dataset.dyE); if (e && !x.innerHTML) x.innerHTML = findEx(e, r.dataset.g);
    });
  }
  document.documentElement.classList.add('dnz-s'); document.documentElement.classList.remove('dnz-mini'); const i = $('dnzSi'); i.value = F.t; if (o.focus) i.focus({ preventScroll: true }); findDraw(); el.querySelector('.dnz-sl').scrollTop = o.y || 0; findKb(); findWarm();
}
function findDraw() { const el = $('dnzS'); if (!el || !X) return; el.classList.toggle('has', !!F.t); const b = el.querySelector('.dnz-sl'), y = b.scrollTop; b.firstElementChild.innerHTML = findHTML(); b.scrollTop = y; }
function findNew() { clearTimeout(F.T); if (!F.on) return; F.n = 30; F.k = ''; A.shut(); findDraw(); const b = $('dnzS')?.querySelector('.dnz-sl'); if (b) b.scrollTop = 0; }
function findShut() { clearTimeout(F.T); if (!F.on) return; F.on = false; F.t = ''; F.memo = null; document.documentElement.classList.remove('dnz-s'); $('dnzS')?.remove(); }
function findClose() { A.shut(); findShut(); mini(); }
/* purani entry ka din: wohi din + entry khuli; back / chip = wapas nateejon par */
function findDay(id) {
  const e = A.byId(id); if (!e) return; const b = $('dnzS')?.querySelector('.dnz-sl'), r = { t: F.t, d: X.date, to: e.date, y: b ? b.scrollTop : 0, n: F.n, s: S.t, ok: false }, g = grp(e);
  findShut(); F.ret = r; S.t = ''; S.open = false; A.openRow(id); A.setDate(e.date); if (g === 'sale') { S.f = 'sale'; } S.hl = id; draw(); bar();
  const row = document.querySelector(`#list [data-dy-e="${CSS.escape(id)}"]`); if (row) row.scrollIntoView({ block: 'center' }); mini(); setTimeout(() => { if (S.hl === id) { S.hl = ''; document.querySelector('.dnz-new')?.classList.remove('dnz-new'); } }, 4000);
}
function findBack(foc) { const r = F.ret; if (!r) return; F.ret = null; A.shut(); if (!S.t.trim()) S.t = r.s; if (X.date !== r.d) A.setDate(r.d); else { draw(); bar(); } findOpen(r.t, { y: r.y, n: r.n, focus: foc }); if (foc) $('dnzSi').select(); }
const findGo = () => { if (F.on) $('dnzSi').focus({ preventScroll: true }); else if (F.ret) findBack(true); else findOpen('', { focus: true }); };   // ⋮ · F2
/* notes ki likhai pehle se tayyar (8 ms ke tukde): likhte hi jawab */
let wT = 0;
function findWarm() { if (!findOld()) return; const L = A.all(); let i = 0; clearTimeout(wT); const go = () => { if (!F.on) return; const t = performance.now(); while (i < L.length && performance.now() - t < 8) noteKey(L[i++]); if (i < L.length) wT = setTimeout(go, 16); }; wT = setTimeout(go, 250); }
/* keyboard ke peeche list na chhupe */
function findKb() { const el = $('dnzS'), v = window.visualViewport; if (!el) return; const z = parseFloat(getComputedStyle(document.documentElement).zoom) || 1, g = v ? window.innerHeight - v.height - v.offsetTop : 0; el.style.bottom = !pcW() && g > 60 && (v.scale || 1) < 1.05 ? Math.round(g / z) + 'px' : ''; }
/* PC: F2 = search · ↓ ↑ = nateeja · Enter = kholo · Esc = ek qadam. window + capture: app ke apne teer wale handler se pehle */
window.addEventListener('keydown', ev => {
  if (!X || A.dlg() || ev.isComposing) return; const eat = () => { ev.preventDefault(); ev.stopImmediatePropagation(); };
  if (ev.key === 'F2') { eat(); findGo(); return; }
  if (!F.on) return; const inp = ev.target?.id === 'dnzSi'; if (!inp && ev.target?.closest?.('input,textarea,select')) return;
  if (ev.key === 'Escape') { eat(); if (A.open()) A.shut(); else findClose(); return; }
  if (F.memo && F.memo.t !== F.t) findNew();   // likhte hi foran teer / Enter: pehle nayi likhai ke nateeje
  const R = [...document.querySelectorAll('#dnzS .dnz-r')], at = R.findIndex(r => r.dataset.dyE === F.k), pick = r => { F.k = r ? r.dataset.dyE : ''; R.forEach(x => x.classList.toggle('dnz-kb', x === r)); };
  if (ev.key === 'ArrowDown' || ev.key === 'ArrowUp') { if (!R.length) return; eat(); const r = R[Math.max(-1, Math.min(R.length - 1, at + (ev.key === 'ArrowDown' ? 1 : -1)))]; pick(r); r?.scrollIntoView({ block: 'nearest' }); return; }
  if (ev.key === 'Enter' && (inp || ev.target === document.body)) { eat(); if (ev.repeat) return; if (!pcW()) { $('dnzSi').blur(); return; } const r = R[Math.max(0, at)]; if (r) { pick(r); r.click(); } }
}, true);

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
const nt = e => A.note ? String(A.note(e) || '') : String(e.note || '');   // v2.619.0
function balLine(L) {
  if (!L.p) return ''; if (L.k === 'k' || L.k === 'x') return L.k === 'x' ? 'Naya kharcha khata banega' : 'Kharcha khata'; if (L.k === 'b') return 'Bank khata'; if (!A.balOk(L.p)) return '';
  const b = A.balance(L.p), c = Math.round(L.amt * 100), n = L.way === 'in' ? b - c : b + c, w = v => v > 0 ? 'lene ' + f0(v) : v < 0 ? 'dene ' + f0(-v) : 'barabar', W = w(b);
  return W[0].toUpperCase() + W.slice(1) + (L.amt ? `, baad mein ${b * n > 0 ? f0(Math.abs(n)) : w(n)}` : '');
}
function card() {
  const b = $('dnzBar'); if (!b || !X) return; const c = b.querySelector('.dnz-cd'), show = pcW() || S.open || !!S.t.trim(); b.classList.toggle('is-in', show); b.classList.toggle('has', !!S.t.trim()); c.hidden = !show; if (!show) return;
  const L = look(), txt = S.t.trim(), oth = txt ? L.hits.filter(h => h.p !== L.p).slice(0, L.odd ? 2 : pcW() ? 3 : 4) : A.top(L.way).slice(0, pcW() ? 5 : 6).map(p => ({ p })), day = X.date === A.today() ? '' : ` (${dayName(X.date)})`;
  const nwN = L.odd ? L.nm : L.said, nwOk = !!txt && !L.p && !!nwN && !/^\d+$/.test(nwN), nw = nwOk && canOut() && S.way !== 'in', nk = nwOk && A.newAcc(), ok = !!(L.p && L.amt), ways = [canIn() && ['in', 'Paisa aaya'], canOut() && ['out', 'Paisa gaya']].filter(Boolean);
  c.innerHTML = `<div class="dnz-ag${ways.length < 2 ? ' one' : ''}">${ways.map(([k, t]) => `<button type="button" class="${k}${L.way === k ? ' is-in' : ''}" data-dnz-w="${k}" aria-pressed="${L.way === k}">${t}</button>`).join('')}</div>
<div class="dnz-who${L.p ? '' : ' no'}"><div><b>${L.p ? esc(L.p.name) : L.odd ? `"${esc(L.nm)}" ka khata nahi` : txt && L.said ? 'Khata nahi mila' : 'Kis ka?'}</b><span>${esc(L.odd ? 'Neeche se sahi khata chunein' : [balLine(L), L.note && (L.p || L.amt) ? 'Note: ' + L.note : ''].filter(Boolean).join(' · ') || (txt ? (L.said ? `"${L.said}" naam ka khata nahi` : 'Khate ka naam bhi likhein') : 'Misaal: hamza 5000'))}</span></div><strong class="${L.amt ? '' : 'no'}">${L.amt ? f2(L.amt * 100) : 'Rs ?'}</strong></div>
${oth.length || nw || nk ? `<div class="dnz-ot">${oth.map(h => `<button type="button" data-dnz-p="${esc(h.p.id)}">${esc(h.p.name)}</button>`).join('')}${nk ? `<button type="button" class="nw" data-dnz-nk="${esc(nwN)}">+ Naya khata</button>` : ''}${nw && A.can('kh.party') ? `<button type="button" class="nw" data-dnz-new="${esc(nwN)}">+ "${esc(nwN)}" kharcha khata</button>` : ''}</div>` : ''}
<button type="submit" class="dnz-sv${ok ? '' : ' off'}"${S.busy ? ' disabled' : ''}>${ok ? ic('ok', 21, 2.8) : ''}<span>${S.busy ? 'Save ho raha hai…' : ok ? `Save ${f2(L.amt * 100)}${day}` : !L.p && !L.amt ? 'Naam aur raqam likhein' : !L.p ? 'Khata chunein' : 'Raqam likhein'}</span></button>`;
}
const setText = (t, keep) => { S.t = t; const i = $('dnzIn'); if (i) { i.value = t; if (keep) { try { i.focus({ preventScroll: true }); i.setSelectionRange(t.length, t.length); } catch {} } } };
async function go(btn) {
  if (S.busy) return; if (S.rec) hush(); const L = look();
  if (!L.p || !L.amt) { A.notice(!S.t.trim() ? 'Naam aur raqam likhein, jaise: hamza 5000' : L.odd ? `"${L.nm}" naam ka khata nahi. Neeche se sahi khata chunein` : !L.p ? 'Khate ka naam likhein ya neeche se chunein' : 'Raqam likhein'); $('dnzIn')?.focus({ preventScroll: true }); return; }
  if (!btn && L.near && S.sure !== S.t) { S.sure = S.t; A.notice(`${L.p.name}? Sahi hai to dobara Enter, warna doosra khata chunein`); return; }
  if (!btn && F.ret && !F.ret.ok) { F.ret.ok = true; A.notice(`Yeh entry ${dayName(X.date)} mein lagegi. Sahi hai to dobara Enter`); return; }   // search se pohnche purane din par: chup-chaap ghalat din nahi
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
function kb() { findKb(); const b = $('dnzBar'), v = window.visualViewport; if (!b || !v || b.hidden || pcW()) { if (b) b.style.bottom = ''; return; } const z = parseFloat(getComputedStyle(document.documentElement).zoom) || 1, g = window.innerHeight - v.height - v.offsetTop; b.style.bottom = g > 60 && (v.scale || 1) < 1.05 ? Math.round(g / z) + 'px' : ''; }
try { window.visualViewport?.addEventListener('resize', kb); window.visualViewport?.addEventListener('scroll', kb); } catch {}

/* v2.604.0 (D7): phone ka back = pehle Daily ke andar ek qadam (likhne wala khana · khuli entry · chuna hissa), phir screen badle (app.js popstate) */
export function dnzBack() {
  if (!X) return false; if (S.rec) { hush(); card(); return true; }
  if (F.on) { if (A.open()) A.shut(); else findClose(); return true; }
  if (!pcW() && (S.open || S.t.trim())) { S.pick = ''; S.way = ''; S.sure = ''; setText(''); S.open = false; $('dnzIn')?.blur(); card(); return true; }
  if (F.ret) { findBack(); return true; }
  if (A.open()) { A.shut(); return true; }
  if (S.f) { dnzFilter(S.f); return true; } return false;
}
// ---------------- dabana ----------------
export function dnzFilter(k) { if (!X) return; S.f = S.f === k ? '' : k; if (S.f === 'chg') A.chgOpen(); draw(); bar(); mini(); try { const y = $('summary').getBoundingClientRect(); if (y.bottom < 0) window.scrollTo({ top: 0 }); } catch {} }
document.addEventListener('click', ev => {
  const t = ev.target.closest?.('[data-dnz-f],[data-dnz-w],[data-dnz-p],[data-dnz-new],[data-dnz-nk],[data-dnz-x],[data-dnz-mic],[data-dnz-q],[data-dnz-old],[data-dnz-naya],[data-dnz-aaj],[data-dnz-s],[data-dnz-sx],[data-dnz-sc],[data-dnz-more],[data-dnz-ud],[data-dnz-mk],#dnzMini');
  if (!t) { if (X && S.open && !pcW() && !S.rec && !(ev.composedPath?.() || []).some(n => n?.id === 'dnzBar' || n?.matches?.('dialog,[popover]')) && !S.t.trim()) { S.open = false; card(); } return; }
  const d = t.dataset;
  if (d.dnzOld != null || d.dnzNaya != null) { try { d.dnzOld != null ? localStorage.setItem(OLD, '1') : localStorage.removeItem(OLD); } catch {} dnzLeave(); F.hold = null; A.rerender(); window.scrollTo({ top: 0 }); return; }
  if (!X) return;
  if (d.dnzAaj != null) { A.setDate(A.today()); return; }
  if (t.id === 'dnzMini') { window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
  if (d.dnzF != null) { dnzFilter(d.dnzF); return; }
  if (d.dnzQ != null) { findGo(); return; }
  if (d.dnzS != null) { if (F.ret) findBack(); else findOpen('', { focus: true }); return; }
  if (d.dnzSx != null) { findClose(); return; }
  if (d.dnzSc != null) { A.shut(); F.t = ''; const i = $('dnzSi'); i.value = ''; findNew(); i.focus({ preventScroll: true }); return; }
  if (d.dnzMore != null) { F.n += 100; findDraw(); return; }
  if (d.dnzUd != null) { findDay(d.dnzUd); return; }
  if (d.dnzMk != null) { const q = F.t; findShut(); A.toKhata(q); return; }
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
