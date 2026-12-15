// profit-khata.js — v1.0 (app v2.510.0, 14 Dec 2026): 💰 PROFIT KHATA (sirf malik)
// malik: "harcha account ka paisa profit se minus · aik alehda account profit ka — auto profit aaye aur harcha minus · daily 7 bje tak ka profit,
//   us din ka harcha minus · sab auto · pura account jaise · monthly daily weekly apni tareekh" + "Only malik — mulazim ko kahin bhi nahi".
// Nafa: blueAccess/profitBook {d: {<din>: {p, s, n, a}}, h} — PC raat-report v3.1 roz 7 bje (din = kal 7 bje se aaj 7 bje tak ke POS bill;
//   nafa = andaza, WAHI jo raat ki report: bill − POS COGS, warna line × khareed rate) · paisa. Pichhle 2 mahine PC khud bharta hai.
// Kharcha: app ki entries — app.js kharchaRows (kharcha khate ki entries ka asar + purani 'expense' / transfer se kharcha) — ek jagah.
// Sirf HISAAB — POS / kisi khate mein koi entry / voucher nahi banta. blueAccess = rules mein sirf malik. AI nahi.
// v1.1 (app v2.514.0, 15 Dec, malik: 'Din ka nafa par click karein to har bill ka nafa aa jaye'): 📈 Din ka nafa dabao = us din ke HAR bill ka nafa
//   (blueAccess/pbBills-<din>, PC raat-report v3.2 — roz 7 bje 3 din, warna app maange: reportConfig.pbReq) · ghaate wale upar (⏱ Waqt se chip) ·
//   bill dabao = items (tadad · rate · khareed · nafa, ghaata laal). ⋮ '🔄 Sab din dobara' (reportConfig.pbAll -> haal profitBook.rd). Hisaab WAHI din wala.
// v1.2 (app v2.515.0, 15 Dec, malik: 'naya chip same as POS nafa · wo nafa us mein dikhe · ya nuqsan kaise ha dekhna · report har time foran'):
//   search ke andar chip '🖥 POS' (sam-pfk-pos, is phone par yaad) = nafa POS ke apne khareed se (SaleDetail.Cost — bill ke waqt ka rate; PC raat-report v3.3:
//   din pp, bill b[6], item l[4], l[5] 1 = POS mein khali tha, abhi ka rate laga). Ghaate wale bill ki wajah b[7] (PC banata hai). Din ki line par '🖥 POS +X'.
//   Foran: PC v3.3 sab 62 din ke bills pehle se banata hai — purana (v3.2) doc ho to ek dafa naya maango.
// v1.3 (app v2.521.0, 16 Dec, malik: 'khata ma profit wala ma stock fraq ki total raqam bi Kam honi chahie' + 'Waha pr stock fraq Ka Bina bi profit Ka option ho'):
//   har din '📉 Stock farq' line = POS ke 'stock fraq' khate ke us din ke bill (PC raat-report v3.5: profitBook.d.<din> f = kami − zyada paisa, fk, fz, fn) —
//   nuqsan = Kharcha khane mein, zyada = Nafa khane mein, baqaya se kata. Search ke andar chip '📉 Farq kata / Bina farq' (sam-pfk-sf, is phone par yaad, shuru = kata).
//   Sirf bill wala farq (bina bill ki ginti nahi). Purana doc (f nahi) = '⏳ PC se aana baqi'. AI nahi.
let C = null;
const S = { rng: 'm', f: '', t: '', q: '', dd: false, menu: false, pr: '', bd: '', bq: '', bo: 'g', bx: -1, rdAsk: 0, pos: (() => { try { return localStorage.getItem('sam-pfk-pos') === '1'; } catch { return false; } })(), sf: (() => { try { return localStorage.getItem('sam-pfk-sf') !== '0'; } catch { return true; } })() };
const BL = { d: '', doc: undefined, un: null, asked: 0, pa: -1, B: null, tm: 0 };   // khule din ke bills (listener)
const f0 = v => Math.round(Number(v) || 0).toLocaleString('en-PK');   // rupay -> '12,345'
const sg = v => (Number(v) < 0 ? '−' : '+') + f0(Math.abs(Number(v) || 0));
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const p2 = n => String(n).padStart(2, '0'), dk = d => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
const MN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const n0 = v => Math.round((Number(v) || 0) / 100).toLocaleString('en-PK');   // paisa -> '12,345'
const dmy = s => String(s || '').split('-').reverse().join('-');
const dayLab = s => { const d = new Date(s + 'T12:00:00'); return `${d.getDate()} ${MN[d.getMonth()]} · ${WD[d.getDay()]}`; };
const hmOf = at => { const d = new Date(at); let h = d.getHours(); const a = h >= 12 ? 'pm' : 'am'; h = h % 12 || 12; return `${h}:${p2(d.getMinutes())} ${a}`; };
const dlg = () => document.getElementById('pfkDlg');
const RNG = [['0', 'Aaj'], ['1', 'Kal'], ['w', 'Is hafta'], ['m', 'Is mahina'], ['pm', 'Pichhla mahina'], ['c', '🗓 Apni tareekh']];
const H0 = () => Number(C?.book()?.h) || 19;   // nafa kitne bje (PC likhta hai — default 7 bje)

function span() {
  const n = new Date(), a = new Date(n), b = new Date(n);
  if (S.rng === 'c' && S.f && S.t) return S.f <= S.t ? [S.f, S.t] : [S.t, S.f];
  if (S.rng === '1') { a.setDate(a.getDate() - 1); b.setDate(b.getDate() - 1); }
  else if (S.rng === 'w') a.setDate(a.getDate() - (a.getDay() + 6) % 7);   // hafta Peer (Mon) se
  else if (S.rng === 'm') a.setDate(1);
  else if (S.rng === 'pm') { a.setDate(1); a.setMonth(a.getMonth() - 1); b.setDate(0); }
  return [dk(a), dk(b)];
}
const rngLab = () => { const [f, t] = span(); return S.rng === 'c' ? `${dmy(f)} se ${dmy(t)}` : (RNG.find(x => x[0] === S.rng) || RNG[3])[1]; };

// ---- hisaab ----
function build() {
  const [f, t] = span(), book = C.book() || {}, B = book.d || {}, K = C.kharcha(f, t) || [], now = new Date(), td = dk(now), h0 = H0();
  const days = new Map(), get = d => { if (!days.has(d)) days.set(d, { d, rows: [] }); return days.get(d); };
  let FA = 0, fOld = 0;   // v1.3: arsay ka kul stock farq (paisa, + = nuqsan) · kitne din ka abhi PC se nahi aaya
  for (const k of Object.keys(B)) if (k >= f && k <= t) { const x = B[k] || {}; const at = new Date(k + 'T00:00:00'); at.setHours(h0, 0, 0, 0);
    get(k).rows.push({ k: 'p', d: k, v: Number(x.p) || 0, pp: x.pp == null ? null : Number(x.pp) || 0, s: Number(x.s) || 0, n: Number(x.n) || 0, t: at.getTime() });
    if (x.f == null) fOld++; else { FA += Number(x.f) || 0; if (S.sf && (Number(x.f) || Number(x.fn))) get(k).rows.push({ k: 'f', d: k, v: Number(x.f) || 0, fk: Number(x.fk) || 0, fz: Number(x.fz) || 0, fn: Number(x.fn) || 0, t: at.getTime() + 1 }); } }   // v1.3: 📉 stock farq
  for (const r of K) { const noon = new Date(r.d + 'T12:00:00').getTime(), at = Number(r.at) || 0;
    get(r.d).rows.push({ k: 'x', d: r.d, v: Number(r.v) || 0, nm: r.nm, note: r.note, t: at && dk(new Date(at)) === r.d ? at : noon }); }
  let wait = '';
  if (td >= f && td <= t && !B[td]) { wait = now.getHours() < h0 ? `⏳ Aaj ka nafa — ${h0 > 12 ? h0 - 12 : h0} bje khud aayega` : '⏳ Aaj ka nafa shop PC se abhi nahi aaya (PC on hai?)'; get(td); }
  const keys = Object.keys(B).sort(), first = keys[0] || '', lastDone = now.getHours() >= h0 ? td : dk(new Date(now.getTime() - 864e5));
  let miss = 0; for (let d = new Date(f + 'T12:00:00'); dk(d) <= t && dk(d) <= lastDone && dk(d) < td; d.setDate(d.getDate() + 1)) { const k = dk(d); if (first && k < first) continue; if (!B[k]) miss++; }
  const old = !!first && f < first, none = !keys.length;
  const L = [...days.values()].sort((a, b) => a.d.localeCompare(b.d));
  let bal = 0, P = 0, X = 0, F = 0, nD = 0;
  for (const g of L) { g.rows.sort((a, b) => a.t - b.t); let dn = 0;
    for (const r of g.rows) { if (r.k === 'p') { bal += r.v; P += r.v; dn += r.v; nD++; } else if (r.k === 'f') { bal -= r.v; F += r.v; dn -= r.v; } else { bal -= r.v; X += r.v; dn -= r.v; } r.b = bal; }
    g.net = dn; g.b = bal; }
  return { f, t, L, P, X, F, FA, fOld, net: P - X - F, nD, wait, td, miss, old, first, none, at: Number(book.at) || 0 };
}

// ---- screen ----
function rowHTML(r) {
  if (r.k === 'p') return `<div class="pfk-r pf" data-pfk-day="${esc(r.d)}" role="button" tabindex="0"><span class="x">📈 Din ka nafa <i class="pfk-go">bill ›</i><small>Sale Rs ${n0(r.s)} · ${r.n} bill${r.pp != null ? ` · <em class="pfk-ppl">🖥 POS ${r.pp < 0 ? '−' : '+'}${n0(Math.abs(r.pp))}</em>` : ''}</small></span><i class="k"></i><i class="n">${r.v < 0 ? '−' : '+'}${n0(Math.abs(r.v))}</i><b class="${r.b < 0 ? 'neg' : ''}">${r.b < 0 ? '−' : ''}${n0(Math.abs(r.b))}</b></div>`;
  if (r.k === 'f') { const ng = r.v > 0; return `<div class="pfk-r sf"><span class="x">📉 Stock farq<small>${r.fn} bill 'stock fraq'${r.fk ? ` · kami ${n0(r.fk)}` : ''}${r.fz ? ` · zyada ${n0(r.fz)}` : ''}</small></span><i class="k">${ng ? '−' + n0(r.v) : ''}</i><i class="n">${ng ? '' : '+' + n0(Math.abs(r.v))}</i><b class="${r.b < 0 ? 'neg' : ''}">${r.b < 0 ? '−' : ''}${n0(Math.abs(r.b))}</b></div>`; }   // v1.3
  return `<div class="pfk-r kx"><span class="x">🧾 ${esc(r.nm)}<small>${esc([hmOf(r.t), r.note].filter(Boolean).join(' · ')).slice(0, 140)}</small></span><i class="k">${r.v < 0 ? '+' : '−'}${n0(Math.abs(r.v))}</i><i class="n"></i><b class="${r.b < 0 ? 'neg' : ''}">${r.b < 0 ? '−' : ''}${n0(Math.abs(r.b))}</b></div>`;
}
function bodyHTML(R) {
  const q = S.q.trim().toLowerCase(), hit = r => !q || (r.k === 'p' ? /nafa|profit|sale/.test(q) : r.k === 'f' ? /farq|fraq|stock|ginti/.test(q) : `${r.nm} ${r.note}`.toLowerCase().includes(q));
  const notes = [];
  if (R.none) notes.push('⏳ Nafa abhi shop PC se nahi aaya — PC raat-report pehli dafa pichhle 2 mahine bhar raha hai (har din ~30 sec). Kharcha neeche hai.');
  else { if (R.miss) notes.push(`⏳ ${R.miss} din ka nafa PC se abhi aana baqi — PC on ho to khud aa jayega.`); if (R.old) notes.push(`ℹ️ ${dmy(R.first)} se pehle ka nafa PC ke paas nahi (sirf kharcha).`);
    if (S.sf && R.fOld) notes.push(`⏳ ${R.fOld} din ka 📉 stock farq shop PC se abhi aana baqi — PC on ho to ~2 min mein pichhle din khud dobara banenge.`); }
  let out = notes.map(x => `<p class="pfk-note">${esc(x)}</p>`).join('');
  const G = R.L.slice().reverse(); let any = false;
  for (const g of G) {
    const rows = g.rows.filter(hit).reverse(), w = g.d === R.td && R.wait && !q;
    if (!rows.length && !w) continue; any = true;
    out += `<div class="pfk-dh"><span>📅 ${esc(dayLab(g.d))}</span><b class="${g.net < 0 ? 'neg' : 'pos'}">${g.net < 0 ? '−' : '+'}Rs ${n0(Math.abs(g.net))}</b></div>`;
    if (w) out += `<div class="pfk-wait">${esc(R.wait)}</div>`;
    out += rows.map(rowHTML).join('');
  }
  if (!any) out += `<p class="pfk-none">${q ? 'Is talaash mein kuch nahi mila' : 'Is arsay mein na nafa aaya na kharcha'}</p>`;
  return out;
}
function html() {
  if (S.bd) return billsHTML();
  const R = build();
  const ddl = S.dd ? `<div class="pfk-ddl">${RNG.map(([k, l]) => `<button type="button" class="${S.rng === k ? 'is-in' : ''}" data-pfk-rng="${k}">${l}${S.rng === k ? ' ✓' : ''}</button>`).join('')}
    ${S.rng === 'c' ? `<div class="pfk-dates"><input type="date" data-pfk-f value="${esc(S.f || R.f)}"><span>se</span><input type="date" data-pfk-t value="${esc(S.t || R.t)}"><button type="button" class="is-in" data-pfk-go="1">✓ Dikhao</button></div>` : ''}</div>` : '';
  const menu = S.menu ? `<div class="pfk-menu"><button type="button" data-pfk-pdf="1">📄 PDF <small>kholo + bhejo</small></button><button type="button" data-pfk-th="1">${S.pr || '🖨 Thermal print'} <small>dukan ka printer</small></button><button type="button" data-pfk-redo="1">🔄 Sab din dobara <small>abhi ka rate + POS ka khareed (PC ~2 min)</small></button>
    <p class="pfk-how">💡 Nafa = POS ki sale − khareed rate (andaza, raat ki report jaisa) · '🖥 POS' = POS ne bill ke waqt jo khareed likha (aaj rate badle to purana din nahi badalta) · roz ${H0() > 12 ? H0() - 12 : H0()} bje shop PC khud likhta hai (kal ${H0() > 12 ? H0() - 12 : H0()} bje se aaj ${H0() > 12 ? H0() - 12 : H0()} bje tak ke bill). Kharcha = kharcha khaton ki entries. 📉 Stock farq = POS ke 'stock fraq' khate ke us din ke bill (ginti ka kam = nuqsan, zyada = plus; khareed rate par — sirf jin ka bill bana) · '📉' chip se is ke saath / bina. Sirf hisaab — POS / khate mein kuch nahi banta. AI nahi.</p></div>` : '';
  return `<div class="sld-hd"><button type="button" class="cl" data-pfk-back="1" aria-label="Wapas">‹</button><div class="sld-ti"><b>💰 Profit khata <i class="pfk-auto">AUTO</i></b><small>Roz ${H0() > 12 ? H0() - 12 : H0()} bje nafa · us din ka kharcha minus</small></div><button type="button" class="cl${S.menu ? ' is-in' : ''}" data-pfk-menu="1" aria-label="Aur">⋮</button></div>${menu}
    <div class="pfk-hero"><div class="pfk-h1"><small>Asal nafa (bacha) · ${esc(rngLab())}</small><b class="${R.net < 0 ? 'neg' : ''}">${R.net < 0 ? '− ' : ''}Rs ${n0(Math.abs(R.net))}</b></div>
      <div class="pfk-h2">📈 Nafa <b class="pos">Rs ${n0(R.P)}</b> − 🧾 Kharcha <b class="neg">Rs ${n0(R.X)}</b>${S.sf ? ` ${R.F < 0 ? '+' : '−'} 📉 Stock farq <b class="${R.F < 0 ? 'pos' : 'neg'}">Rs ${n0(Math.abs(R.F))}</b>` : ''} · ${R.nD} din${!S.sf && R.FA ? `<span class="pfk-sfo">📉 Stock farq ${R.FA < 0 ? '+' : '−'}Rs ${n0(Math.abs(R.FA))} is mein shamil NAHI</span>` : ''}</div>${rdHTML()}</div>
    <div class="pfk-find"><label class="pfk-q"><span>🔍</span><input type="search" data-pfk-q="1" placeholder="Kharcha dhoondo" value="${esc(S.q)}" autocomplete="off"><button type="button" class="pfk-dt pfk-sfc${S.sf ? ' is-in' : ''}" data-pfk-sf="1" aria-pressed="${S.sf}">📉 ${S.sf ? 'Farq kata' : 'Bina farq'}</button><button type="button" class="pfk-dt${S.dd ? ' is-in' : ''}" data-pfk-dd="1">📅 ${esc(rngLab())} ▾</button></label>${ddl}</div>
    <div class="pfk-th"><span>Tafseel</span><i class="k">Kharcha</i><i class="n">Nafa</i><b>Baqaya</b></div>
    <div class="pfk-scroll" data-pfk-body="1">${bodyHTML(R)}</div>`;
}
function paint(top) { const d = dlg(); if (!d) return; const sc = d.querySelector('.pfk-scroll'), y = sc && !top ? sc.scrollTop : 0, ae = document.activeElement, foc = ae?.matches?.('#pfkDlg [data-pfk-q]') ? '[data-pfk-q]' : ae?.matches?.('#pfkDlg [data-pfk-bq]') ? '[data-pfk-bq]' : '';
  d.innerHTML = html(); const s2 = d.querySelector('.pfk-scroll'); if (s2 && y) s2.scrollTop = y; if (foc) { const i = d.querySelector(foc); if (i) { i.focus(); try { i.setSelectionRange(i.value.length, i.value.length); } catch {} } } }
function paintBody() { const b = dlg()?.querySelector('[data-pfk-body]'); if (b) b.innerHTML = bodyHTML(build()); }

// ---- v1.1: din ke har bill ka nafa ----
function rdHTML() {
  const rd = (C?.book() || {}).rd || null, now = Date.now();
  if (rd && Number(rd.at) >= S.rdAsk && rd.st === 'wk') return `<div class="pfk-rd">🔄 Sab din dobara ban rahe hain — ${Number(rd.left) || 0} din baqi…</div>`;
  if (rd && rd.st === 'ok' && now - (Number(rd.done) || 0) < 10 * 60000) return `<div class="pfk-rd ok">✅ Sab din dobara ban gaye (abhi ka rate + POS ka khareed · bills bhi tayyar)</div>`;
  if (S.rdAsk && (!rd || Number(rd.at) < S.rdAsk)) return now - S.rdAsk < 120000 ? `<div class="pfk-rd">⏳ Shop PC ko bheja — 30 sec mein shuru hoga…</div>` : `<div class="pfk-rd bad">⚠️ Shop PC ne 2 min mein nahi pakra — PC on hai?</div>`;
  return '';
}
function billsParse() {
  const x = BL.doc; if (!x || !x.j) { BL.B = null; BL.pa = -1; return null; }
  if (BL.pa === Number(x.a) && BL.B) return BL.B;
  let B = []; try { B = JSON.parse(x.j) || []; } catch { B = []; }
  BL.B = B.map((b, i) => ({ i, no: String(b[0] || ''), t: Number(b[1]) || 0, pt: String(b[2] || ''), s: Number(b[3]) || 0, nf: Number(b[4]) || 0, L: Array.isArray(b[5]) ? b[5] : [], np: b[6] == null || b[6] === '' ? null : Number(b[6]) || 0, why: String(b[7] || '') }));
  BL.pa = Number(x.a); return BL.B;
}
const hasP = () => (BL.B || []).some(b => b.np != null);   // v1.2: doc mein POS nafa hai (PC v3.3)
const nfOf = b => (S.pos && b.np != null ? b.np : b.nf);
function billsState() {   // '' = data hai · warna intezar / ghalti ki likhai
  const x = BL.doc;
  if (x === undefined) return '⏳ Bills parh rahe hain…';
  if (x && x.j) return '';
  if (x && x.err && !(BL.asked && Number(x.a) < BL.asked)) return '';   // nayi ghalti dikhao · purani ghalti = naye jawab ka intezar
  if (!BL.asked) return '⏳ Bills parh rahe hain…';
  return Date.now() - BL.asked < 90000 ? '⏳ Shop PC is din ke bills bana raha hai — 30-60 sec…' : '⚠️ Shop PC ne 90 sec mein jawab nahi diya — PC on hai?';
}
function billsBodyHTML() {
  const x = BL.doc, wait = billsState();
  if (wait) return `<p class="pfk-note">${esc(wait)}</p>${/⚠️/.test(wait) ? '<p class="pfk-bre-w"><button type="button" class="pfk-dt" data-pfk-bre="1">↻ Dobara maango</button></p>' : ''}`;
  if (x && x.err && !x.j) return `<p class="pfk-note">✕ PC: ${esc(x.err)}</p><p class="pfk-bre-w"><button type="button" class="pfk-dt" data-pfk-bre="1">↻ Dobara maango</button></p>`;
  const B = billsParse() || [], q = S.bq.trim().toLowerCase();
  let L = B.filter(b => !q || b.no.toLowerCase().includes(q) || b.pt.toLowerCase().includes(q) || b.L.some(l => String(l[0] || '').toLowerCase().includes(q)));
  L = L.slice().sort(S.bo === 'g' ? (a, b) => nfOf(a) - nfOf(b) || b.t - a.t : (a, b) => b.t - a.t);
  if (!B.length) return '<p class="pfk-none">Is din koi bill nahi</p>';
  if (!L.length) return '<p class="pfk-none">Is talaash mein koi bill nahi mila</p>';
  const old = S.pos && !hasP(), top = old ? `<p class="pfk-note">⏳ Is din ka POS nafa shop PC se aana baqi — abhi ke rate wala dikh raha hai (PC on ho to 1 min mein khud).</p>` : '';
  return top + L.map(b => {
    const v = nfOf(b), pc = b.s ? Math.round(v / b.s * 1000) / 10 : 0, op = S.bx === b.i, wy = v < 0 && b.why ? b.why : '';
    let o = `<div class="pfk-b${v < 0 ? ' ng' : ''}${op ? ' op' : ''}" data-pfk-bill="${b.i}" role="button" tabindex="0"><span class="x"><b>#${esc(b.no)}</b><small>${esc(b.t ? hmOf(b.t) : '')}${wy ? ` · <em class="pfk-wy">${esc(wy)}</em>` : ''}${b.pt ? ' · ' + esc(b.pt) : ''}</small></span><span class="v"><b class="${v < 0 ? 'neg' : 'pos'}">${sg(v)}</b><small>Sale ${f0(b.s)} · ${pc}%</small></span></div>`;
    if (op) {
      if (b.why) o += `<p class="pfk-why">⚠️ ${esc(b.why)}</p>`;
      if (!b.L.length) o += `<div class="pfk-it"><p class="pfk-none">${x && x.cut ? 'Is din bills bohat zyada the — sirf ghaate wale bills ke items rakhe gaye' : 'Is bill ki items nahi mili'}</p></div>`;
      else { let fbn = 0; o += `<div class="pfk-it"><div class="pfk-ih"><span>Item</span><i>Tadad</i><i>Rate</i><i>${S.pos && b.L.some(l => l[4] != null) ? '🖥 Khareed' : 'Khareed'}</i><b>Nafa</b></div>` + b.L.map(l => { const q2 = Number(l[1]) || 0, r = Number(l[2]) || 0, pos = S.pos && l[4] != null, c = pos ? Number(l[4]) || 0 : Number(l[3]) || 0, fb = pos && Number(l[5]) === 1, n = q2 * (r - c); if (fb) fbn++;
        return `<div class="pfk-il${n < 0 ? ' ng' : ''}"><span>${esc(l[0])}</span><i>${q2.toLocaleString('en-PK', { maximumFractionDigits: 3 })}</i><i>${f0(r)}</i><i class="${c > r ? 'neg' : ''}">${c.toLocaleString('en-PK', { maximumFractionDigits: 2 })}${fb ? '*' : ''}</i><b class="${n < 0 ? 'neg' : 'pos'}">${sg(n)}</b></div>`; }).join('') +
        `<p class="pfk-ifoot">${S.pos && b.L.some(l => l[4] != null) ? `🖥 Khareed = POS ne bill ke waqt jo khareed likha (fi piece)${fbn ? ' · * = POS mein khali tha, abhi ka rate laga' : ''}.` : 'Khareed = item ka ABHI ka khareed rate (fi piece).'} Bill ki chhoot / gol raqam ki wajah se items ka jor bill ke nafa se alag ho sakta hai — upar laal likhai dekhein.</p></div>`; }
    }
    return o;
  }).join('');
}
function billsHTML() {
  const B = billsParse(), bk = ((C.book() || {}).d || {})[S.bd] || {};
  const hp = !!B && hasP(), pos = S.pos && (hp || bk.pp != null);
  const sumN = f => (B ? B.reduce((n, b) => n + f(b), 0) : 0);
  const s = B ? sumN(b => b.s) : (Number(bk.s) || 0) / 100, nb = B ? B.length : Number(bk.n) || 0;
  const nfA = B ? sumN(b => b.nf) : (Number(bk.p) || 0) / 100, nfP = B && hp ? sumN(b => (b.np != null ? b.np : b.nf)) : bk.pp != null ? Number(bk.pp) / 100 : null;
  const nf = pos && nfP != null ? nfP : nfA, ng = B ? B.filter(b => nfOf(b) < 0).length : 0, other = pos ? nfA : nfP;
  return `<div class="sld-hd"><button type="button" class="cl" data-pfk-back="1" aria-label="Wapas">‹</button><div class="sld-ti"><b>📈 ${esc(dayLab(S.bd))} · Din ka nafa</b><small>${S.pos ? '🖥 POS nafa · bill ke waqt ka khareed' : 'Har bill ka nafa · bill dabao = items'}</small></div></div>
    <div class="pfk-hero"><div class="pfk-h1"><small>${nb} bill · Sale Rs ${f0(s)}${ng ? ` · <span class="neg">🔻 ${ng} ghaate mein</span>` : ''}</small><b class="${nf < 0 ? 'neg' : ''}">${nf < 0 ? '− ' : ''}Rs ${f0(Math.abs(nf))}</b></div>${other != null ? `<div class="pfk-h2">${pos ? 'Abhi ke rate se' : '🖥 POS ke khareed se'}: <b class="${other < 0 ? 'neg' : 'pos'}">${other < 0 ? '−' : ''}Rs ${f0(Math.abs(other))}</b></div>` : ''}</div>
    <div class="pfk-find"><label class="pfk-q"><span>🔍</span><input type="search" data-pfk-bq="1" placeholder="Bill no / party / item" value="${esc(S.bq)}" autocomplete="off"><button type="button" class="pfk-dt${S.pos ? ' is-in' : ''}" data-pfk-pos="1" aria-pressed="${S.pos}">🖥 POS</button><button type="button" class="pfk-dt" data-pfk-bo="1">${S.bo === 'g' ? '🔻 Ghaata' : '⏱ Waqt'}</button></label></div>
    <div class="pfk-scroll" data-pfk-bbody="1">${billsBodyHTML()}</div>`;
}
function paintBB() { const b = dlg()?.querySelector('[data-pfk-bbody]'); if (b) b.innerHTML = billsBodyHTML(); else paint(); }
function billsAsk() { BL.asked = Date.now(); C.cloud.askPbBills?.(BL.d).catch(e => C.notice('Bills nahi maange: ' + (e?.message || e))); clearTimeout(BL.tm); BL.tm = setTimeout(() => { if (S.bd && dlg()?.open) paint(); }, 92000); }
function billsOpen(day) {
  billsClose(); S.bd = day; S.bq = ''; S.bx = -1; S.dd = false; S.menu = false; BL.d = day; BL.doc = undefined; BL.asked = 0; BL.B = null; BL.pa = -1;
  if (!C.cloud.listenPbBills) { BL.doc = { err: 'App update karein' }; paint(true); return; }
  BL.un = C.cloud.listenPbBills(day, (x, err) => {
    if (BL.d !== day) return;
    if (x === undefined) { BL.doc = { err: 'Parh nahi saka: ' + (err?.message || err || '') }; paintBB(); return; }
    BL.doc = x;
    const bk = ((C.book() || {}).d || {})[day], stale = x && x.j && ((bk && Number(bk.a) - Number(x.a) > 60000) || String(x.v || '') < '3.3');   // v1.2: purana doc (POS nafa nahi) = ek dafa naya maango
    if ((!x || stale) && !BL.asked) billsAsk();
    paintBB();
  });
  paint(true);
}
function billsClose() { try { BL.un?.(); } catch {} BL.un = null; BL.d = ''; clearTimeout(BL.tm); S.bd = ''; S.bx = -1; }

export function pfkSetup(ctx) {
  C = ctx; if (pfkSetup.on) return; pfkSetup.on = true;
  document.addEventListener('click', onClick);
  document.addEventListener('input', e => { const i = e.target?.closest?.('#pfkDlg [data-pfk-q]'); if (!i || !C) return; S.q = String(i.value || ''); clearTimeout(pfkSetup.t); pfkSetup.t = setTimeout(paintBody, 150); });
  document.addEventListener('input', e => { const i = e.target?.closest?.('#pfkDlg [data-pfk-bq]'); if (!i || !C) return; S.bq = String(i.value || ''); S.bx = -1; clearTimeout(pfkSetup.t2); pfkSetup.t2 = setTimeout(paintBB, 150); });   // v1.1
  document.addEventListener('keydown', e => { if (e.key !== 'Enter' && e.key !== ' ') return; const r = e.target?.closest?.('#pfkDlg [data-pfk-day],#pfkDlg [data-pfk-bill]'); if (!r) return; e.preventDefault(); r.click(); });
  window.addEventListener('sam-pf', () => { if (dlg()?.open && !document.activeElement?.matches?.('#pfkDlg input')) paint(); });
  window.ntPfkClose = () => { const d = dlg(); if (!d || !d.open) return false; if (S.dd || S.menu) { S.dd = false; S.menu = false; paint(); return true; } if (S.bd) { billsClose(); paint(); return true; } d.close(); return true; };   // v1.1: bills -> din ki list (ek qadam)
}
export function pfkOpen() {
  if (!C) return;
  let d = dlg();
  if (!d) { d = document.createElement('dialog'); d.id = 'pfkDlg'; d.className = 'sld-dlg pfk-dlg'; document.body.appendChild(d);
    d.addEventListener('cancel', e => { if (S.dd || S.menu || S.bd) { e.preventDefault(); window.ntPfkClose(); } });
    d.addEventListener('close', () => { if (d.open) return; if (S.dd || S.menu || S.bd) { window.ntPfkClose(); try { d.showModal(); } catch {} } else billsClose(); }); }   // v1.1: Android back khirki khud band kare = ek qadam
  billsClose(); S.dd = false; S.menu = false; S.pr = '';
  paint(); if (!d.open) d.showModal();
}

// ---- PDF / thermal ----
function pdfHTML(R) {
  let o = `<h1>Profit khata — Noor Traders</h1><p>${esc(dmy(R.f))} se ${esc(dmy(R.t))} · Nafa Rs ${n0(R.P)} − Kharcha Rs ${n0(R.X)}${S.sf ? ` ${R.F < 0 ? '+' : '−'} Stock farq Rs ${n0(Math.abs(R.F))}` : ''} = Bacha Rs ${R.net < 0 ? '−' : ''}${n0(Math.abs(R.net))} · nafa andaza (POS sale − khareed rate), roz ${H0() > 12 ? H0() - 12 : H0()} bje${!S.sf && R.FA ? ` · stock farq (Rs ${n0(Math.abs(R.FA))}) shamil nahi` : ''}</p>`;
  o += `<table><thead><tr><th>Tareekh</th><th>Tafseel</th><th style="text-align:right">Kharcha</th><th style="text-align:right">Nafa</th><th style="text-align:right">Baqaya</th></tr></thead><tbody>`;
  for (const g of R.L.slice().reverse()) for (const r of g.rows.slice().reverse())
    o += `<tr><td>${esc(dmy(r.d))}</td><td>${r.k === 'p' ? `Din ka nafa (sale Rs ${n0(r.s)} · ${r.n} bill)` : r.k === 'f' ? `Stock farq (${r.fn} bill 'stock fraq'${r.fk ? ' · kami ' + n0(r.fk) : ''}${r.fz ? ' · zyada ' + n0(r.fz) : ''})` : esc(r.nm + (r.note ? ' — ' + r.note : '')).slice(0, 160)}</td><td style="text-align:right">${r.k === 'x' || (r.k === 'f' && r.v > 0) ? n0(r.v) : ''}</td><td style="text-align:right">${r.k === 'p' ? n0(r.v) : r.k === 'f' && r.v < 0 ? n0(-r.v) : ''}</td><td style="text-align:right">${r.b < 0 ? '−' : ''}${n0(Math.abs(r.b))}</td></tr>`;
  o += `<tr><td></td><td><b>Kul</b></td><td style="text-align:right"><b>${n0(R.X + Math.max(0, R.F))}</b></td><td style="text-align:right"><b>${n0(R.P - Math.min(0, R.F))}</b></td><td style="text-align:right"><b>${R.net < 0 ? '−' : ''}${n0(Math.abs(R.net))}</b></td></tr></tbody></table>`;
  return o;
}
function slipText(R) {
  const L = ['*PROFIT KHATA*', `${dmy(R.f)} se ${dmy(R.t)}`, `Nafa:    Rs ${n0(R.P)}`, `Kharcha: Rs ${n0(R.X)}`, ...(S.sf ? [`St.farq: Rs ${R.F < 0 ? '+' : '-'}${n0(Math.abs(R.F))}`] : R.FA ? [`(Stock farq Rs ${n0(Math.abs(R.FA))} shamil nahi)`] : []), `*Bacha:  Rs ${R.net < 0 ? '-' : ''}${n0(Math.abs(R.net))}*`, ''];
  for (const g of R.L.slice().reverse()) { if (!g.rows.length) continue; L.push(`*${dmy(g.d)}*  ${g.net < 0 ? '-' : '+'}${n0(Math.abs(g.net))}`);
    for (const r of g.rows.slice().reverse()) L.push(r.k === 'p' ? `  Nafa (${r.n} bill)  +${n0(r.v)}` : r.k === 'f' ? `  Stock farq (${r.fn} bill)  ${r.v < 0 ? '+' : '-'}${n0(Math.abs(r.v))}` : `  ${String(r.nm).slice(0, 24)}  ${r.v < 0 ? '+' : '-'}${n0(Math.abs(r.v))}`); }
  return L.join('\n');
}
async function thGo(R) {
  if (!confirm('Profit khata dukan ke thermal printer par chhapein?')) return;
  S.pr = '⏳'; paint();
  const end = t => { S.pr = t; if (dlg()?.open) paint(); setTimeout(() => { S.pr = ''; if (dlg()?.open) paint(); }, 3000); };
  try {
    const id = await C.cloud.requestKhataPrint({ j: JSON.stringify({ k: 'txt', t: 'PROFIT KHATA', x: slipText(R) }), name: 'Profit khata', byName: 'Malik' });
    let done = false; const u = C.cloud.watchKhataPrint?.(id, x => { const s = x?.status; if (!s || s === 'new' || done) return; done = true; try { u?.(); } catch {} C.notice(s === 'done' ? '🖨 Profit khata chhap gaya' : '✕ Nahi chhapa: ' + (x.err || s)); end(s === 'done' ? '✅' : '✕'); });
    setTimeout(() => { if (done) return; done = true; try { u?.(); } catch {} C.notice('⚠️ 45 s mein PC ka jawab nahi aaya — shop PC chal raha hai?'); end('⚠️'); }, 45000);
  } catch (e) { C.notice('❌ Print nahi gaya: ' + (e?.message || e)); end('✕'); }
}
function onClick(e) {
  const t = e.target.closest?.('#pfkDlg [data-pfk-back],#pfkDlg [data-pfk-menu],#pfkDlg [data-pfk-dd],#pfkDlg [data-pfk-rng],#pfkDlg [data-pfk-go],#pfkDlg [data-pfk-pdf],#pfkDlg [data-pfk-th],#pfkDlg [data-pfk-day],#pfkDlg [data-pfk-bill],#pfkDlg [data-pfk-bo],#pfkDlg [data-pfk-pos],#pfkDlg [data-pfk-bre],#pfkDlg [data-pfk-redo],#pfkDlg [data-pfk-sf]'); if (!t || !C) return;
  e.preventDefault(); const d = t.dataset;
  if (d.pfkBack) { window.ntPfkClose(); return; }
  if (d.pfkDay) { billsOpen(d.pfkDay); return; }   // v1.1
  if (d.pfkBill != null) { const i = Number(d.pfkBill); S.bx = S.bx === i ? -1 : i; paintBB(); return; }
  if (d.pfkBo) { S.bo = S.bo === 'g' ? 't' : 'g'; S.bx = -1; const b = t; b.textContent = S.bo === 'g' ? '🔻 Ghaata' : '⏱ Waqt'; paintBB(); return; }
  if (d.pfkSf) { S.sf = !S.sf; try { localStorage.setItem('sam-pfk-sf', S.sf ? '1' : '0'); } catch {} paint(); try { window.dispatchEvent(new Event('sam-pfk-sf')); } catch {} return; }   // v1.3: 📉 stock farq ke saath / bina
  if (d.pfkPos) { S.pos = !S.pos; try { localStorage.setItem('sam-pfk-pos', S.pos ? '1' : '0'); } catch {} paint(); return; }   // v1.2: 🖥 POS nafa
  if (d.pfkBre) { billsAsk(); paintBB(); return; }
  if (d.pfkRedo) { if (!confirm('Pichhle 62 din ka nafa dobara banega — abhi ke khareed rate se, aur saath POS ka (bill ke waqt ka) khareed bhi.\n\nShop PC par ~2 minute.\n\nChalayein?')) return;
    S.menu = false; S.rdAsk = Date.now(); paint(); C.cloud.askPbAll?.().then(at => { if (at) S.rdAsk = at; }).catch(er => { S.rdAsk = 0; C.notice('Nahi bheja: ' + (er?.message || er)); paint(); }); setTimeout(() => { if (dlg()?.open) paint(); }, 121000); return; }
  if (d.pfkMenu) { S.menu = !S.menu; S.dd = false; paint(); return; }
  if (d.pfkDd) { S.dd = !S.dd; S.menu = false; paint(); return; }
  if (d.pfkRng) { S.rng = d.pfkRng; if (S.rng === 'c') { const [f, t2] = span(); S.f = S.f || f; S.t = S.t || t2; paint(); return; } S.dd = false; paint(); return; }
  if (d.pfkGo) { const f = dlg()?.querySelector('[data-pfk-f]')?.value, t2 = dlg()?.querySelector('[data-pfk-t]')?.value; if (!/^2\d{3}-\d\d-\d\d$/.test(f || '') || !/^2\d{3}-\d\d-\d\d$/.test(t2 || '')) { C.notice('Dono tareekh poori likhein'); return; } S.f = f; S.t = t2; S.dd = false; paint(); return; }
  const R = build();
  if (d.pfkPdf) { S.menu = false; dlg()?.close(); C.pdf(pdfHTML(R), 'Profit khata ' + rngLab()); return; }
  if (d.pfkTh) { if (!S.pr) thGo(R); return; }
}
export const _t = { span, build, html, pdfHTML, slipText, S, BL, billsHTML, billsBodyHTML, billsOpen, billsClose, rdHTML, nfOf, setC: c => { C = c; } };
