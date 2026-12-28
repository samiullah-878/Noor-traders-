// kaghaz.js — v1.3 (app v2.604.0, 29 Dec 2026: laal sawal ke andar 'khud likhoon · item badlo · line hatao' + '➕ Naya item'; carton wale item ki PIECE ginti saamne; back = pehle line band) — v1.2 (app v2.598.0, 28 Dec 2026: upar EK patli line — W Ctn · W Pcs · Discount · Mazdoori · Kiraya; har item ka apna godam) — v1.1 (v2.596.0, 27 Dec 2026: khule item mein "1 Ctn" aur "1 Pcs" dono ke rate saamne) — v1.0 (v2.593.0) 📄 KAGHAZ: phone ki Purchase screen = bill ka apna kaghaz.
//   malik ne 3 namoonon mein se chuna ("Ok"): bill ki har line ki ASAL likhai (photo ka tukda), usi ke neeche hamari item · pakki line par hara ✓,
//   shak wali par laal "?" + laal daira. Line dabao = wahin khule (sawal + button, ya khareed / wholesale / parchoon + − ginti +). Neeche EK button:
//   "Laal nishan dabayein (N)" → sab theek → malik "Thappa lagao: Post", mulazim "POS mein bhejo".
//   Yahan sirf DIKHANA + sawal hai: bill parhna (AI), hisaab, save, rate ke khane sab purchase.js ke PURANE raaste (data-pp-* / ctx). AI NAHI.
//   Sawal ka jawab row.kgA mein ({item, chk, fix, rate, low}) — draft ke saath mehfooz. Rate khud kabhi nahi badalta, sirf button se.
let C = null, open = '', full = false, gdAsk = false, W0 = 0;
const IM = new Map();   // tasveer -> {im, ok, w, h}
const esc = x => C.esc(x), r2 = x => C.r2(x), num = x => C.num(x);
const nice = v => { const n = Math.round(Number(v) || 0); return num(Math.abs(n - (Number(v) || 0)) < 0.03 ? n : r2(v)); };   // 9,099.99 = 9,100 (carton rate ÷ pack ki golai)
const rows = () => C.rows() || [];
const ansOf = r => r.kgA || (r.kgA = {});
export function kgSetup(c) {
  if (C) { C = c; return; }
  C = c;
  document.addEventListener('click', onClick, true);
  document.addEventListener('input', e => { const b = e.target?.closest?.('.kg-paper .kg-r'); if (b) touched(b, e.target); });
  let t = 0; window.addEventListener('resize', () => { clearTimeout(t); t = setTimeout(() => { const p = document.querySelector('.kg-paper'); if (p && Math.abs(p.clientWidth - W0) > 4) kgPaint(); }, 150); });
}
export const kgReset = () => { open = ''; full = false; gdAsk = false; };
export function kgBack() { if (!open && !gdAsk) return false; const k = open; open = ''; full = false; gdAsk = false; repaint(k); return true; }   // v1.3: phone ka back

/* ---------- sawal ---------- */
const lineOf = k => k[0] === 'c' ? C.cart().find(l => 'c' + l.k === k) || null : C.lineAt(rows()[Number(k.slice(1))]);
const ixOf = l => C.cart().indexOf(l);
const U = l => l.uName || 'Pcs', P = l => l.cName || 'Ctn';
const perOf = l => C.packOf(l) && Number(l.ctn) > 0 ? C.packOf(l) : 1;                     // carton wali line = rate fi carton dikhao
const money = (l, v) => nice(v * perOf(l)), unit = l => perOf(l) > 1 ? P(l) : U(l);
function topQs() {
  const q = [], c = C.cart();
  if (C.slip()) q.push('slip');          // v2.599.0: sab se pehle — ginti / rate ek line khiske lagte hain
  if (!C.party()) q.push('sup');
  if (c.length && c.some(l => !Number(l.godam))) q.push('gd');
  if (C.fmtAsk()) q.push('fmt');
  return q;
}
function sugg(r) {                       // item na mila: naam se, warna naam ke bare lafzon se 3 mashware
  const it = C.items(), nm = C.nameOf(r.ai), out = [], add = L => { for (const x of L) if (out.length < 3 && !out.some(y => y.id === x.id)) out.push(x); };
  if (nm) { add(C.find(it, nm, 3)); if (out.length < 3) add(C.sugg(nm)); }   // v2.599.0: chhote naam (SAM-SHAMPOO LRG) — bill-naam.js
  for (const w of nm.split(/[^A-Za-z0-9\u0600-\u06ff]+/).filter(x => x.length > 2).sort((a, b) => b.length - a.length).slice(0, 3)) if (out.length < 3) add(C.find(it, w, 3));
  return out;
}
export function kgQ(i) {                 // is line ka agla sawal, ya null = pakki ✓
  const r = rows()[i]; if (!r || r.skip) return null;
  const l = C.lineAt(r), a = r.kgA || {}, nm = esc(C.nameOf(r.ai) || r.ai.name || '');   // t = HTML (naam pehle hi esc)
  if (!l) return { k: 'none', t: `Bill par "${nm}" likha hai. Yeh kaun si item hai?`, o: [...sugg(r).map(x => [`pick:${x.id}`, x.name]), ['find', '🔍 Koi aur item'], ['newit', '➕ Naya item'], ['skip', 'Yeh line chhoro']] };
  if ((r.memFz || (!r.byAi && !r.mem)) && !a.item) return { k: 'item', t: `Bill par "${nm}" likha hai. Yeh <b>${esc(l.name)}</b> hi hai?`, o: [['item', 'Haan, yehi', 1], ['find', 'Nahi, koi aur']] };
  const first = C.rowsOf(l)[0] === r, why = r.j?.why || [];
  if (!(C.linePcs(l) > 0)) return { k: 'qty', t: 'Ginti khali hai. Kitna maal aaya?', o: [], f: 1 };
  if (!(Number(l.costP) > 0)) return { k: 'cost', t: 'Khareed ka rate khali hai.', o: [], f: 1 };
  if (r.j?.conf === 'r' && !a.chk) {
    const w = why.find(x => /pichhle se|Hisaab nahi|Stock ka pehra/.test(x)) || why[0] || 'Yeh line dekh lein';
    const o = [];
    if (r.fixQ) o.push(['fixq', `Ginti ${num(r.fixQ)} lagao`]);
    if (r.fixR) o.push(['fixr', `Rate ${num(r2(r.fixR))} lagao`]);
    for (const m of C.modes(r, l)) if (o.length < 3) o.push([`mode:${m.mode}`, m.ctn ? `${num(m.ctn)} ${P(l)}${m.pcs ? ' + ' + num(m.pcs) : ''} · Rs ${nice(m.costP * C.packOf(l))} fi ${P(l)}` : `${num(m.pcs)} ${U(l)} · Rs ${nice(m.costP)} fi ${U(l)}`]);
    return { k: 'chk', t: w, o: [...o, ['chk', 'Aise hi theek hai', 1]] };
  }
  if (r.fixNote && !r.aiFixUser && !a.fix) return { k: 'fix', t: r.fixNote, o: [['fix', 'Theek hai', 1], ['edit', 'Khud likhoon ga']] };
  const old = Number(l.oldCost) || 0, now = Number(l.costP) || 0, d = old > 0 ? now / old - 1 : 0, sig = String(r2(now));
  if (first && (d > 0.01 || d < -0.1) && a.rate !== sig) {
    const oth = C.others(l), wo = l.wMode === 'old' && Number(l.oldW) > 0, ro = l.rMode === 'old', big = perOf(l) > 1, W = x => nice(Number(big ? x.wctn : x.wpcs) || 0);
    const up = d > 0 && (wo || ro) ? ['raise', `Haan, ${wo && ro ? 'W / R' : wo ? 'W' : 'R'} bhi barhao${wo ? ` (W ${W(l)} se ${W(C.raiseW(l))})` : ''}`] : null;
    return { k: 'rate', t: `Khareed Rs ${money(l, old)} se <b>${money(l, now)}</b> ${d > 0 ? 'ho gayi' : 'reh gayi'} (fi ${esc(unit(l))}, ${d > 0 ? '+' : '−'}${Math.abs(Math.round(d * 1000) / 10)}%).${oth ? `<br><span class="kg-oth">${esc(oth.name)} se ${esc(oth.d)} ko ${money(l, oth.rate)} mein aayi thi.</span>` : ''}`, o: [['rate', d > 0 ? 'Theek hai, bechne ka rate wahi' : 'Theek hai', 1], ...(up ? [up] : [])] };
  }
  const c = C.eff(l), low = (Number(l.wpcs) > 0 && Number(l.wpcs) < c - 0.005) ? ['Wholesale', l.wpcs] : (Number(l.rpcs) > 0 && Number(l.rpcs) < c - 0.005) ? ['Parchoon', l.rpcs] : null;
  if (first && low && a.low !== sig) return { k: 'low', t: `${low[0]} Rs ${money(l, Number(low[1]))} hai, khareed Rs ${money(l, c)} se KAM.`, o: [...(old > 0 ? [['raise', '↺ Purana nafa lagao']] : [['edit', 'Naya rate likho']]), ['low', 'Rehne do', 1]] };
  return null;
}
export const kgLeft = () => { const n = rows().filter((r, i) => kgQ(i)).length; return topQs().length + n; };

/* ---------- likhai ---------- */
const TICK = '<svg class="kg-tk" width="26" height="24" viewBox="0 0 26 24" fill="none" stroke="#15803d" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 13.5c2 1.8 3.700 4 5 6.500C12 12.500 16.500 7 23 3"/></svg>';
function qtyTxt(l, pt) { const pk = C.packOf(l), c = Number(pt ? pt.c : l.ctn) || 0, p = Number(pt ? pt.p : l.pcs) || 0; return pk && c ? `${num(c)} ${P(l)}${p ? ' + ' + num(p) + ' ' + U(l) : ''}` : `${num(p)} ${U(l)}`; }
function subTxt(r, l) {
  const pt = r && r.pt && C.rowsOf(l).length > 1 ? r.pt : null;
  return `${esc(qtyTxt(l, pt))} × ${money(l, Number(l.costP) || 0)}`;
}
const amtOf = (r, l) => r && r.pt && C.rowsOf(l).length > 1 ? r2(C.ptPcs(l, r.pt) * (Number(l.costP) || 0)) : C.lineTotal(l);
function noteTxt(r, l) {
  const n = [];
  if (r) { const t = Number(r.ai.total) || 0, a = amtOf(r, l); if (t > 0 && Math.abs(t - a) > 1) n.push(`<em class="bad">bill par ${num(t)}</em>`); if (C.rowsOf(l).length > 1) n.push('🔗 jama'); }
  if (!(Number(l.wpcs) > 0)) n.push('<em>W rate khali</em>'); if (!(Number(l.rpcs) > 0)) n.push('<em>R rate khali</em>');
  const g = Number(l.godam) || 0; return (n.length ? ' · ' + n.join(' · ') : '') + (g && g !== C.mainGd() ? ` <u class="kg-lg">${esc(C.gdName(g))}</u>` : '');
}
const gdRow = (k, l) => `<div class="kg-gl"><small>Godam</small>${C.godams().map(g => `<button type="button" class="${Number(l.godam) === g.id ? 'is-in' : ''}" data-kg="lgd" data-k="${k}" data-g="${g.id}">${esc(g.name)}</button>`).join('')}</div>`;
const btn = (k, [a, t, m]) => `<button type="button" class="kg-o${m ? ' m' : ''}" data-kg="${esc(a)}" data-k="${k}">${esc(t)}</button>`;
const SD = [['k', 'Khareed', 'cost'], ['w', 'Wholesale', 'w'], ['r', 'Parchoon', 'r']];
const pcv = n => n == null ? '' : num(n) + '%';
const vOf = (l, s, big) => { const pk = C.packOf(l), c = Number(l.costP) || 0; return Number(s === 'k' ? r2(big ? c * pk : c) : r2(Number(l[s + (big ? 'ctn' : 'pcs')]) || 0)) || ''; };
const inp = (l, i, s, n, big) => { const v = vOf(l, s, big), a = s === 'k' ? (big ? 'costc' : 'costp') : s + (big ? 'ctn' : 'pcs'); return `<input type="number" class="${s}" min="0" step="any" inputmode="decimal" data-pp-${a}="${i}" value="${v}" aria-label="${n} 1 ${esc(big ? P(l) : U(l))}">`; };
// v1.1 (malik 27 Dec: 'es me piece ka rate kaise lagaya'): carton wala item = do qatar, 1 Ctn aur 1 Pcs — wahi data-pp-* khane (purchase.js khud hisaab karta hai, paintRates dono taza rakhta hai).
//   Bechne ka carton rate piece ko nahi chherta, ulta bhi nahi (v2.98.2 / v2.98.3); khareed dono taraf judi hai. Piece ka % sirf tab alag likha aata hai jab carton wale se alag ho.
function rates(l, i) {
  const big = C.packOf(l) > 0, hd = SD.map(([s, n]) => `<small class="${s}">${n}<i data-kg-n="${s}">${s === 'k' ? asal(l) : pcv(C.nafa(l, s + (big ? 'c' : 'p')))}</i></small>`).join('');
  const row = b => SD.map(([s, n]) => inp(l, i, s, n, b)).join('');
  return big ? `<div class="kg-ft"><span></span>${hd}<b>1 ${esc(P(l))}</b>${row(true)}<b>1 ${esc(U(l))}</b>${row(false)}<span class="kg-pf"${pfOn(l) ? '' : ' hidden'}></span>${SD.map(([s]) => `<i class="kg-pf ${s}" data-kg-m="${s}"${pfOn(l) ? '' : ' hidden'}>${s === 'k' ? '' : pcv(C.nafa(l, s + 'p'))}</i>`).join('')}</div>` : `<div class="kg-ft one">${hd}${row(false)}</div>`;
}
const asal = l => { const c = Number(l.costP) || 0, e = C.eff(l); return c > 0 && Math.abs(e - c) > 0.004 ? 'asal ' + nice(e * perOf(l)) : ''; };
const pfOn = l => ['w', 'r'].some(s => { const a = C.nafa(l, s + 'c'), b = C.nafa(l, s + 'p'); return b != null && (a == null || Math.abs(a - b) > 0.5); });
function panel(k, r, l) {
  const q = r ? kgQ(rows().indexOf(r)) : null, i = l ? ixOf(l) : -1;
  let h = '';
  if (r?.skip) return `<div class="kg-pn"><div class="kg-os">${btn(k, ['unskip', '↩ Yeh line wapas lao', 1])}</div></div>`;
  if (q) h += `<div class="kg-q">${q.t}</div>${q.o.length ? `<div class="kg-os${q.o.length === 1 ? ' one' : ''}">${q.o.map(o => btn(k, o)).join('')}</div>` : ''}`;
  if (q && l && !q.f && !full) h += `<div class="kg-mr"><button type="button" data-kg="full" data-k="${k}">✎ Khud likhoon</button>${q.k === 'item' ? '' : `<button type="button" data-kg="find" data-k="${k}">✏️ Item badlo</button>`}<button type="button" data-kg="skip" data-k="${k}">✕ Line hatao</button></div>`;   // v1.3 (P3): 'theek hai' kahe baghair bhi raasta
  if (l && (!q || q.f || full)) {
    const pk = C.packOf(l), merged = r && C.rowsOf(l).length > 1;
    h += full ? `<div class="kg-all">${C.rowHTML(i)}</div>`
      : `${rates(l, i)}
      <div class="kg-st"><button type="button" class="kg-pm" data-kg="dn" data-k="${k}" aria-label="Kam">−</button><label><input type="number" min="0" step="${pk ? 1 : 'any'}" inputmode="${pk ? 'numeric' : 'decimal'}" data-pp-${pk ? 'ctn' : 'pcs'}="${i}" value="${Number(pk ? l.ctn : l.pcs) || ''}" aria-label="Ginti"><small>${esc(pk ? P(l) : U(l))}</small></label><button type="button" class="kg-pm" data-kg="up" data-k="${k}" aria-label="Zyada">+</button>${pk ? `<label class="kg-lp"><input type="number" min="0" step="any" inputmode="decimal" data-pp-pcs="${i}" value="${Number(l.pcs) || ''}" placeholder="0" aria-label="${esc(U(l))} ginti"><small>${esc(U(l))}</small></label>` : ''}<button type="button" class="kg-ok" data-kg="shut" data-k="${k}">Theek</button></div>${merged ? '<p class="kg-mg">🔗 Yeh item bill par do jagah hai, POS mein ek line: ginti dono ki mila kar.</p>' : ''}${gdRow(k, l)}`;
    h += `<div class="kg-mr"><button type="button" data-kg="full" data-k="${k}">${full ? '▴ Kam khane' : '▾ Sab khane'}</button>${r ? `<button type="button" data-kg="find" data-k="${k}">✏️ Item badlo</button><button type="button" data-kg="skip" data-k="${k}">✕ Line hatao</button>` : `<button type="button" data-kg="del" data-k="${k}">✕ Line hatao</button>`}</div>`;
  }
  return `<div class="kg-pn">${h}</div>`;
}
function rowHTML(k, r, l) {
  const i = r ? rows().indexOf(r) : -1, q = r ? kgQ(i) : null, op = open === k, sk = !!r?.skip, pc = r && srcOf(r);
  const strip = !pc ? (r ? `<span class="kg-no-pic">${esc(C.nameOf(r.ai) || r.ai.name || '')}${Number(r.ai.total) ? ' · ' + num(r.ai.total) : ''}</span>` : '')
    : op ? '' : `<canvas class="kg-cv" data-kg-cv="${i}" style="height:${stripH(r)}px"></canvas>`;
  const nm = l ? esc(l.name) : sk ? esc(C.nameOf(r.ai) || r.ai.name || '') : 'Item chunein';
  return `<div class="kg-r${q ? ' q' : sk ? ' sk' : ''}${op ? ' is-op' : ''}" data-kg-r="${k}">
    ${op && pc && !sk ? `<div class="kg-zm" data-kg-zm="${i}"><canvas></canvas></div>` : ''}
    <button type="button" class="kg-b" data-kg="open" data-k="${k}" aria-expanded="${op}">${strip}<span class="kg-p"><span class="kg-mk">${q ? '<b>?</b>' : sk ? '<s>✕</s>' : TICK}</span><span class="kg-n"><b>${nm}</b><small data-kg-sub="1">${sk ? 'chhori hui line' : l ? subTxt(r, l) + noteTxt(r, l) : 'stock mein nahi mili'}</small></span><strong data-kg-amt="1">${l && !sk ? nice(amtOf(r, l)) : ''}</strong></span></button>
    ${op ? panel(k, r, l) : ''}</div>`;
}
function topHTML() {
  const q = topQs(), s = C.party(), gn = C.godamName();
  let h = '';
  if (q.includes('slip')) h += `<div class="kg-pn kg-tq"><div class="kg-q">⚠️ Ginti aur rate EK LINE KHISKE lagte hain: kai items ka rate ${C.slip() > 0 ? 'neeche' : 'upar'} wali line se milta hai. Bill ki seedhi photo se dobara parhein.</div><div class="kg-os"><button type="button" class="kg-o m" data-kg="slipre">🔄 Dobara parho</button><button type="button" class="kg-o" data-kg="slipok">Dekh liya, theek hai</button></div></div>`;
  if (q.includes('sup')) { const g = C.supGuess(); h += `<div class="kg-pn kg-tq"><div class="kg-q">Yeh kis supplier ka bill hai?${C.info()?.supplier ? ` <small>Bill par: ${esc(C.info().supplier)}</small>` : ''}</div><div class="kg-os">${g.map(x => `<button type="button" class="kg-o m" data-pp-sup="${esc(x.id)}">${esc(x.name)}</button>`).join('')}<button type="button" class="kg-o" data-pp-supdd="1">🔍 ${g.length ? 'Koi aur' : 'Supplier chunein'}</button></div></div>`; }
  if (q.includes('gd')) h += `<div class="kg-pn kg-tq"><div class="kg-q">Maal kis godam mein utra?</div><div class="kg-os">${C.godams().map(g => `<button type="button" class="kg-o${gdAsk && g.id === C.godam() ? ' m' : ''}" data-kg="gd" data-g="${g.id}">${esc(g.name)}</button>`).join('')}</div></div>`;
  if (q.includes('fmt')) h += `<div class="kg-pn kg-tq"><div class="kg-q">Is supplier ke bill par ginti kya hoti hai?</div><div class="kg-os"><button type="button" class="kg-o" data-pp-fmt="pcs">Pieces</button><button type="button" class="kg-o" data-pp-fmt="ctn">Carton</button><button type="button" class="kg-o" data-pp-fmt="both">Dono khane</button></div></div>`;
  return `<div class="kg-hd"><button type="button" class="kg-sup" data-pp-supdd="1"><b>${s ? esc(s.name) : 'Supplier?'}</b><small>${esc(C.dateTxt())}${C.invoice() ? ' · Bill ' + esc(C.invoice()) : ''}</small></button><span class="kg-hr">${gn && !q.includes('gd') ? `<span class="kg-wb"><button type="button" class="kg-tc g${gdAsk ? ' op' : ''}" data-kg="gdx" aria-expanded="${gdAsk}"><b>${esc(C.gdName(C.mainGd()))}</b><i>▾</i></button>${gdAsk ? `<div class="pp-wdrop">${C.godams().map(g => `<button type="button" class="${g.id === C.mainGd() ? 'is-in' : ''}" data-kg="gd" data-g="${g.id}"><b>${esc(g.name)}</b><i>${g.id === C.mainGd() ? '✓' : ''}</i></button>`).join('')}</div>` : ''}</span>` : ''}${C.pics().length ? `<button type="button" class="kg-gd" data-pp-pic="0" aria-label="Poora bill">📄</button>` : ''}</span></div>${C.tools()}${C.supDrop()}${h}`;
}
function totHTML() {
  const { mine, bill } = C.totals(), f = r2(bill - mine), ok = bill > 0 && Math.abs(f) < 1;
  const x = C.extras();
  return `${x.map(([t, v]) => `<div class="kg-xt"><span>${t}</span><b>${v}</b></div>`).join('')}<div class="kg-tot"><span>Total</span><b class="${ok ? 'ok' : bill > 0 ? 'bad' : ''}">${nice(C.pay())}</b></div><p class="kg-fq ${ok ? 'ok' : bill > 0 ? 'bad' : ''}">${ok ? 'Bill se barabar ✓' : bill > 0 ? `Bill par ${nice(bill)} · farq Rs ${nice(Math.abs(f))}` : 'Bill par kul nahi parha gaya'}</p>`;
}
export function kgHTML() {
  const R = rows(), c = C.cart(), used = new Set(R.filter(r => r.key && !r.skip).map(r => r.key));
  const list = R.map((r, i) => rowHTML('r' + i, r, r.skip ? null : C.lineAt(r))).join('') + c.filter(l => !used.has(l.k)).map(l => rowHTML('c' + l.k, null, l)).join('');
  return `<div class="kg-desk"><div class="kg-paper" data-kg-paper="1">${topHTML()}<div class="kg-ls">${list}<button type="button" class="kg-add" data-kg="add">＋ Bill ki koi line reh gayi? Yahan jorein</button></div><div class="kg-tt" data-kg-tot="1">${totHTML()}</div></div></div>`;
}
/* neeche ka EK button */
export function kgFoot(saving, owner) {
  const n = kgLeft(), t = saving ? '⏳ Bhej raha…' : n ? `Laal nishan dabayein (${n})` : (owner ? 'Thappa lagao: Post' : 'POS mein bhejo') + ` · Rs ${nice(C.pay())}`;   // --kl = lambai: bari raqam par likhai khud chhoti, button hamesha ek line
  return `<button type="button" class="kg-x" data-pp-clear="1" aria-label="Naya bill" title="Naya bill">✕</button><button type="button" class="kg-go${n ? ' q' : ''}" style="--kl:${t.length}" data-kg="${n ? 'next' : 'stamp'}"${saving ? ' disabled' : ''}>${t}</button>`;
}
/* ---------- thappa: bhejne ke baad wahi kaghaz + mohar ---------- */
export function kgSnap() {
  const R = rows(), used = new Set(R.filter(r => r.key && !r.skip).map(r => r.key));
  open = ''; full = false;
  const cv = R.map((r, i) => ({ i, src: srcOf(r), y: C.yOf(r), sp: spOf(r) }));
  return { cv, h: `<div class="kg-paper is-snap" inert>${topHTML()}<div class="kg-ls">${R.map((r, i) => r.skip ? '' : rowHTML('r' + i, r, C.lineAt(r))).join('')}${C.cart().filter(l => !used.has(l.k)).map(l => rowHTML('c' + l.k, null, l)).join('')}</div><div class="kg-tt">${totHTML()}</div></div>` };
}
const STAMP = { send: '', wait: '', post: '', ok: 'POSTED', made: 'BILL BAN GAYA', bad: '' };
export function kgFlowHTML(F) {
  const s = STAMP[F.st] || '', bad = F.st === 'bad';
  return `<div class="kg-desk"><div class="kg-sw">${F.snap.h}${s ? `<div class="kg-stamp${F.st === 'ok' ? '' : ' g'}${F.shown ? ' st' : ''}">${s}<small>Noor Traders · ${esc(C.dateTxt())}</small></div>` : ''}</div>${bad ? `<p class="kg-bad">✕ ${esc(F.why || 'Nahi hua')}</p>` : F.why ? `<p class="kg-bad w">${esc(F.why)}</p>` : ''}</div>`;
}
export function kgFlowFoot(F) {
  const T = { send: '⏳ Bhej raha hoon…', wait: '⏳ POS mein bill ban raha hai…', post: '⏳ Post ho raha hai…' }[F.st];
  return T ? `<button type="button" class="kg-go w" disabled>${T}</button><button type="button" class="kg-x" data-kg="hide" aria-label="Peeche chalne do" title="Peeche chalne do">✕</button>` : `<button type="button" class="kg-go${F.st === 'bad' ? ' q' : ''}" data-kg="fin">${F.st === "bad" ? "Theek hai" : (window.ntPpBack?.() || "Agla bill")}</button>`;
}

/* ---------- photo ke tukde ---------- */
function srcOf(r) {                      // AI ne line ki jagah nahi di (ya us safhe ki photo nahi) = tukda nahi, bill ka naam likha aata hai — ghalat likhai ghalat item par kabhi nahi
  const p = C.pics(), pg = Number(r?.ai?.page) || 1, y = x => Number(x.ai?.y) > 0; if (pg > p.length) return '';
  if (!y(r) && rows().filter(x => (Number(x.ai?.page) || 1) === pg && y(x)).length < 2) return '';
  return p[C.pageIx(r)] || '';
}
function pic(src) {
  let p = IM.get(src); if (p) return p;
  p = { im: new Image(), ok: false, w: 1, h: 1 }; IM.set(src, p); if (IM.size > 8) IM.delete(IM.keys().next().value);
  p.im.onload = () => { p.ok = true; p.w = p.im.naturalWidth || 1; p.h = p.im.naturalHeight || 1; kgPaint(); };
  p.im.src = src; return p;
}
function spOf(r) {                       // do lines ke beech ka faasla (0..1000) — isi safhe ki lines ka darmiyana
  const pg = C.pageIx(r), Y = rows().filter(x => C.pageIx(x) === pg).map(x => C.yOf(x)).sort((a, b) => a - b), d = [];
  for (let i = 1; i < Y.length; i++) if (Y[i] - Y[i - 1] > 4) d.push(Y[i] - Y[i - 1]);
  if (!d.length) return 60; d.sort((a, b) => a - b); return d[d.length >> 1];
}
const paperW = () => { const p = document.querySelector('.kg-paper'); return (p && p.clientWidth) || W0 || Math.min(430, window.innerWidth) - 16; };
function hOf(p, sp, w) { return p.ok ? Math.round(Math.max(28, Math.min(58, sp / 1000 * (w * p.h / p.w) * 1.2))) : 36; }
const stripH = r => hOf(pic(srcOf(r)), spOf(r), paperW());
function draw(cv, src, y, w, h, ring) {
  const p = pic(src), k = Math.min(3, window.devicePixelRatio || 1); if (!p.ok || !(w > 0)) return;
  cv.width = Math.round(w * k); cv.height = Math.round(h * k);
  const g = cv.getContext('2d'), sh = h * p.w / w, sy = Math.max(0, Math.min(Math.max(0, p.h - sh), y / 1000 * p.h - sh / 2));
  g.imageSmoothingQuality = 'high'; g.drawImage(p.im, 0, sy, p.w, Math.min(sh, p.h), 0, 0, cv.width, cv.height);
  if (ring) { g.strokeStyle = '#d11a35'; g.lineWidth = 2.2 * k; g.beginPath(); g.ellipse(cv.width / 2, cv.height / 2, cv.width / 2 - 5 * k, cv.height / 2 - 2.5 * k, -0.006, 0.15, 6.55); g.stroke(); }
}
export function kgPaint(snap) {
  const p = document.querySelector('.kg-paper'); if (!p) return; W0 = p.clientWidth;
  const S = snap || kgPaint.snap || null, shot = p.classList.contains('is-snap');
  for (const cv of p.querySelectorAll('[data-kg-cv]')) {
    const i = Number(cv.dataset.kgCv), r = shot ? S && S.cv.find(x => x.i === i) : rows()[i]; if (!r) continue;
    const src = shot ? r.src : srcOf(r); if (!src) continue;
    const y = shot ? r.y : C.yOf(r), h = hOf(pic(src), shot ? r.sp : spOf(r), W0);
    cv.style.height = h + 'px'; draw(cv, src, y, W0, h, !shot && !r.skip && !!kgQ(i));
  }
  for (const z of p.querySelectorAll('[data-kg-zm]')) {
    const r = rows()[Number(z.dataset.kgZm)], cv = z.firstElementChild; if (!r || !cv) continue;
    const im = pic(srcOf(r)); if (!im.ok) continue;
    const w = Math.round(W0 * 1.9), h = Math.round(Math.max(64, Math.min(118, spOf(r) / 1000 * (w * im.h / im.w) * 1.35)));
    cv.style.width = w + 'px'; cv.style.height = h + 'px'; draw(cv, srcOf(r), C.yOf(r), w, h, false);
  }
}

/* ---------- ungli ---------- */
function repaint(to) {
  const d = document.querySelector('.kg-desk'); if (!d || !document.querySelector('[data-kg-paper]')) { C.rerender(); return; }
  d.outerHTML = kgHTML(); const a = document.getElementById('actions'); if (a) a.innerHTML = kgFoot(false, C.owner()); kgPaint();
  if (to) see(to);
}
function see(k) { requestAnimationFrame(() => { const e = document.querySelector(`[data-kg-r="${CSS.escape(k)}"]`); if (!e) return; const b = e.getBoundingClientRect(), f = document.getElementById('actions')?.getBoundingClientRect().top || window.innerHeight; if (b.top < 70 || b.bottom > f - 8) e.scrollIntoView({ block: b.height > f - 90 ? 'start' : 'center', behavior: 'smooth' }); }); }
function next() {                        // agla laal nishan khud khule
  full = false;
  if (topQs().length) { open = ''; repaint(); requestAnimationFrame(() => document.querySelector('.kg-tq')?.scrollIntoView({ block: 'center', behavior: 'smooth' })); return; }
  const i = rows().findIndex((r, x) => kgQ(x)); open = i < 0 ? '' : 'r' + i; repaint(open);
}
function touched(b, t) {                 // khane mein likha: hisaab purchase.js kar chuka — yahan sirf likhai taza (khana dobara nahi banta)
  const k = b.dataset.kgR, l = lineOf(k), r = k[0] === 'r' ? rows()[Number(k.slice(1))] : null; if (!l) return;
  if (r) { const a = ansOf(r), d = t.dataset; a.chk = 1; a.fix = 1; if (d.ppCostc != null || d.ppCostp != null || d.ppAmt != null) for (const x of C.rowsOf(l)) ansOf(x).rate = String(r2(l.costP)); if (d.ppWctn != null || d.ppWpcs != null || d.ppRctn != null || d.ppRpcs != null) for (const x of C.rowsOf(l)) ansOf(x).low = String(r2(l.costP)); }
  const M = r ? C.rowsOf(l) : [];
  if (M.length > 1 && r.pt && (t.dataset.ppCtn != null || t.dataset.ppPcs != null)) for (const [f, g] of [['c', 'ctn'], ['p', 'pcs']]) { const sum = M.reduce((n, x) => n + (Number(x.pt?.[f]) || 0), 0); r.pt[f] = Math.max(0, r2((Number(r.pt[f]) || 0) + (Number(l[g]) || 0) - sum)); }   // jama line: badli ginti isi likhai wali line mein dikhe
  C.keep(); soft(b, r, l);
  const pk = C.packOf(l) > 0;
  { const n = b.querySelector('[data-kg-n="k"]'); if (n) n.textContent = asal(l); }
  for (const s of ['w', 'r']) { const n = b.querySelector(`[data-kg-n="${s}"]`), v = C.nafa(l, pk ? s + 'c' : s + 'p'); if (n) n.textContent = pcv(v); }
  if (pk) { const on = pfOn(l); for (const x of b.querySelectorAll('.kg-pf')) { x.hidden = !on; const s = x.dataset.kgM; if (s && s !== 'k') x.textContent = pcv(C.nafa(l, s + 'p')); } }
}
function soft(b, r, l) {
  const s = b.querySelector('[data-kg-sub]'), a = b.querySelector('[data-kg-amt]'); if (s) s.innerHTML = subTxt(r, l) + noteTxt(r, l); if (a) a.textContent = nice(amtOf(r, l));
  const t = document.querySelector('[data-kg-tot]'); if (t) t.innerHTML = totHTML();
  const f = document.getElementById('actions'); if (f) f.innerHTML = kgFoot(false, C.owner());
}
async function onClick(e) {
  const paper = e.target.closest?.('.kg-desk, #actions, .kg-sum'); if (!paper || !C) return;
  const del = e.target.closest('.kg-paper [data-pp-del]');
  if (del) {                             // "Sab khane" wali purani line ka ✕ = kaghaz ki line chhoro (AI ki row khali na latke)
    const l = C.cart()[Number(del.dataset.ppDel)], R = l ? C.rowsOf(l) : []; if (!R.length) return;
    e.preventDefault(); e.stopPropagation(); open = ''; full = false; for (const r of R) C.skip(rows().indexOf(r)); return;
  }
  const b = e.target.closest('[data-kg]'); if (!b || b.disabled) return;
  e.preventDefault(); e.stopPropagation();
  const [act, arg] = b.dataset.kg.split(/:(.*)/s), k = b.dataset.k || '', r = k[0] === 'r' ? rows()[Number(k.slice(1))] : null, i = r ? rows().indexOf(r) : -1, l = k ? lineOf(k) : null;
  const on = v => { for (const x of l ? C.rowsOf(l) : r ? [r] : []) Object.assign(ansOf(x), v); C.keep(); };
  const after = () => { if (r && kgQ(i)) { open = k; repaint(k); } else next(); };
  const sig = l ? String(r2(l.costP)) : '';
  if (act === 'open') { open = open === k ? '' : k; full = false; repaint(); if (open) see(k); return; }
  if (act === 'shut') { open = ''; full = false; repaint(); return; }
  if (act === 'full') { full = !full; repaint(k); return; }
  if (act === 'edit') { on({ chk: 1, fix: 1, low: sig, rate: sig }); full = true; open = k; repaint(k); return; }
  if (act === 'next') { next(); return; }
  if (act === 'slipok') { C.slipOk(); next(); return; }
  if (act === 'slipre') { C.slipRedo(); return; }
  if (act === 'gdx') { gdAsk = !gdAsk; repaint(); return; }
  if (act === 'gd') { gdAsk = false; C.setGodam(Number(b.dataset.g)); if (topQs().length || kgLeft()) next(); else repaint(); return; }
  if (act === 'lgd') { C.lineGd(l, r, Number(b.dataset.g)); repaint(k); return; }
  if (act === 'add') { C.add(); return; }
  if (act === 'up' || act === 'dn') { const inp = b.parentElement.querySelector('input'); if (!inp) return; inp.value = Math.max(0, r2((Number(inp.value) || 0) + (act === 'up' ? 1 : -1))) || ''; inp.dispatchEvent(new Event('input', { bubbles: true })); return; }
  if (act === 'del') { const x = ixOf(l); open = ''; if (x >= 0) { C.cart().splice(x, 1); C.keep(); } repaint(); return; }
  if (act === 'skip') { open = ''; full = false; C.skip(i); return; }
  if (act === 'unskip') { open = ''; C.unskip(i); return; }
  if (act === 'find') { C.pick(i); return; }
  if (act === 'newit') { C.newItem(i); return; }
  if (act === 'pick') { open = k; full = false; await C.picked(i, arg); after(); return; }
  if (act === 'item') { ansOf(r).item = 1; C.learn(r); C.keep(); after(); return; }
  if (act === 'fixq' || act === 'fixr') { C.fix(i, act === 'fixq' ? 'q' : 'r'); ansOf(r).fix = 1; if (kgQ(i)?.k === 'chk') ansOf(r).chk = 1; C.keep(); after(); return; }
  if (act === 'mode') { C.mode(i, arg); ansOf(r).chk = 1; C.keep(); after(); return; }
  if (act === 'raise') { C.raise(l); on({ rate: sig, low: sig }); after(); return; }
  if (['chk', 'fix', 'rate', 'low'].includes(act)) { on({ [act]: act === 'rate' || act === 'low' ? sig : 1 }); after(); return; }
  if (act === 'stamp') { C.stamp(); return; }
  if (act === 'fin' || act === 'hide') { C.fin(act === 'fin'); return; }
}
