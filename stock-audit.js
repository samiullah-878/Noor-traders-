// stock-audit.js — v2.605.0: 📋 AUDIT SCREEN (☰ Audit · Stock ⋮ Audit). Malik 29 Dec 2026: "stock aik hi din mein ginna ho … screen ka naam Audit · app nahi, screen hai · default sab mulazim on".
//   Malik jagah chun kar "Shuru karo" -> har phone ko apna harf (A, B, C…), rack ka number APP deti hai (A-1, A-2…), larka chalk se rack par likhta hai.
//   Item scan / naam -> tadad (apna pad, keyboard nahi) -> ✓. Ek item kai rack mein = khud JAMA. Larke ko system ka stock kabhi nahi dikhta. Net na ho = phone mein, baad mein khud.
//   "Jo reh gaya" = jis ka system mein stock hai magar abhi gina nahi + malik ne jo dobara maange. Hisaab (sirf malik): bara farq · nahi mila · chhota farq · gine hi nahi · theek.
//   DATA stockAudit/<a2-xxxx> {ty 'p'} ek jagah ka audit · <aid>_<rack>_<item> {ty 'c'} ek rack mein ek item · <aid>_u_<code> {ty 'u'} jo barcode system mein nahi. o {q, n, t} = pehle wali ginti (jab badli gayi).
//   System ka stock GINTI KE LAMHE ka PC (post-farq v23) har line par likhta hai (sp / spT) — is liye ginti ke dauran bikri hoti rahe to bhi farq theek.
//   Kai rack ek waqt mein nahi ginte: farq pehli aur aakhri ginti dono ke system se, jo chhota ho wohi (dono taraf ulta = barabar).
//   POS BILL sirf malik ke "Pakka + POS bill" se: stockCount/_adj-* (WAHI stock theek ka raasta, "stock fraq" khata, khareed rate). Larkon ki roz ki ginti (c-*, _posted) ko yeh screen kabhi nahi chhuti.
//   bls {<key>: {it: JSON {item: q}, st, sale, ret}} = ab tak ke bill; baqi = farq − bill ho chuka. Is liye dobara kholna / der se aayi ginti / bill wapas sab isi hisaab se theek rehta hai.
//   AI NAHI.
import { nxIc } from './nx-ic.js?v=2.625.0';
import { smartFind } from './dukan/dhoond.js?v=2.625.0';

const $ = id => document.getElementById(id);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const r3 = n => Math.round((Number(n) || 0) * 1000) / 1000;
const num = n => r3(n).toLocaleString('en-PK', { maximumFractionDigits: 3 });
const rs = n => 'Rs ' + Math.round(Math.abs(Number(n) || 0)).toLocaleString('en-PK');
const ls = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch {} } };
const svg = (d, s = 22, w = 2) => `<svg aria-hidden="true" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const I = { back: '<path d="M15 5l-7 7 7 7"/>', dots: '<circle cx="12" cy="5" r="1.2"/><circle cx="12" cy="12" r="1.2"/><circle cx="12" cy="19" r="1.2"/>', chev: '<path d="M9 5l7 7-7 7"/>', dn: '<path d="M5 9l7 7 7-7"/>', torch: '<path d="M13 3L6 13h5l-1 8 8-11h-6z"/>', bk: '<path d="M21 5H9l-6 7 6 7h12zM17 9l-6 6M11 9l6 6"/>' };
const maal = it => Math.abs(Number(it?.stock) || 0) > 0.0005;   // us jagah system mein maal hai (minus bhi)
const BIG_RS = 2000, LATE = 15 * 60000, NOR = '-';   // NOR = "nahi hai" wala rack

let A = null, dlg = null, cam = null, audio = null, stopP = null, tick = 0, waitT = 0, msgT = 0;
const mono = () => performance.now();   // ungli / scan ka waqfa: phone ki ghari beech mein badle to bhi na bigre
const S = { v: '', back: [], aid: '', b: 0, l: '', rn: 1, rack: '', it: null, q: '', sheet: null, hs: false, places: [], pOk: false, err: '', rows: new Map(), stops: new Map(), calc: new Map(), html: new Map(), joining: '', grp: '', more: 0, msg: null, seen: { code: '', at: -9999 }, camOn: null, rest: false, torch: false, kb: { s: '', at: 0, t: 0, g: 0 }, hold: 0, kept: new Set(), top: null, scr: 0, ov: false, had: false };
const owner = () => A.isOwner();
const DEV = (() => { let d = ls.get('sam-aud-dev'); if (!/^[a-z0-9]{8}$/.test(d || '')) { d = 'd' + (Date.now().toString(36) + Math.random().toString(36).slice(2)).replace(/[^a-z0-9]/g, '').slice(-7).padStart(7, '0'); ls.set('sam-aud-dev', d); } return d; })();

/* ---------- likhai: larke ko Urdu bara + Roman chhota, malik ko sirf Roman ---------- */
const ur = t => `<span class="aud-ur" dir="rtl">${esc(t)}</span>`;
const T = (u, r) => owner() ? `<span class="aud-ro">${esc(r)}</span>` : `${ur(u)}<small>${esc(r)}</small>`;
const Tx = (u, r) => owner() ? r : u;
const nmHTML = (id, name) => { const u = owner() ? '' : A.urdu(id); return u ? `${ur(u)}<small>${esc(name)}</small>` : `<b class="aud-en">${esc(name)}</b>`; };
const gNo = nm => { const m = String(nm || '').match(/(\d{1,2})\s*$/); return m ? m[1] : ''; };
const shop = nm => /noor/i.test(nm || '');
const uGodam = nm => { const n = gNo(nm); return shop(nm) ? 'نور ٹریڈرز' : n && /godam|godown/i.test(nm) ? 'گودام ' + n : ''; };
const gBadge = nm => `<span class="aud-g${shop(nm) ? ' nt' : ''}">${esc(shop(nm) ? 'NT' : gNo(nm) || String(nm || '?').slice(0, 2))}</span>`;
const pill = nm => { const u = !owner() && uGodam(nm); return `<span class="aud-pill">${gBadge(nm)}${u ? ur(u) : `<b>${esc(nm)}</b>`}</span>`; };
const hm = t => { const d = new Date(Number(t) || 0); return d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }).toLowerCase(); };
const dm = t => new Date(Number(t) || 0).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' });
const ago = t => { const m = Math.floor((Date.now() - t) / 60000); return m < 2 ? 'abhi' : m < 60 ? m + ' min pehle' : m < 1440 ? Math.floor(m / 60) + ' ghante pehle' : dm(t); };
const unitKg = it => /kg|kilo/i.test(it?.uName || '');
const cLab = it => /bag|bori/i.test(it?.cName || '') ? ['بوری', 'Bori'] : ['کارٹن', 'Carton'];
const cSh = it => String(it?.cName || 'ctn').toLowerCase().replace(/^carton$/, 'ctn');
const uSh = it => String(it?.uName || 'pcs').toLowerCase();
// tadad likhai: "6 ctn" · "2 ctn + 5" · "31"
function qTxt(q, it, unit) {
  const pk = Number(it?.pack) || 0, a = Math.abs(r3(q)), sg = q < -0.0005 ? '−' : '';
  if (pk > 1 && a >= pk) { const c = Math.floor(a / pk + 1e-9), p = r3(a - c * pk); return sg + num(c) + ' ' + cSh(it) + (p ? ' + ' + num(p) : ''); }
  return sg + num(a) + (unit ? ' ' + uSh(it) : '');
}
// farq: "−7 ctn −4" · "+15 pcs" (nishan har hisse ke saath, warna "−7 ctn + 4" samajh nahi aata)
const sTxt = (q, it) => { const g = q > 0 ? '+' : '−', t = qTxt(Math.abs(q), it, true); return g + t.replace(' + ', ' ' + g); };

/* ---------- data ---------- */
const place = aid => S.places.find(p => p.id === aid) || null;
const actives = () => S.places.filter(p => p.st === 'on').sort((a, b) => a.b - b.b);
const activeOf = b => S.places.find(p => p.st === 'on' && Number(p.b) === Number(b)) || null;
const rowsOf = aid => S.rows.get(aid) || new Map();
const live = aid => [...rowsOf(aid).values()].filter(r => r.ty === 'c' && !r.del);
const inRack = (aid, rack) => live(aid).filter(r => r.r === rack).sort((a, b) => b.t - a.t);
const rowId = (aid, rack, item) => `${aid}_${rack}_${item}`;
const itemOf = (b, id, nm) => A.item(b, id) || (() => { for (const x of A.branches()) { const it = A.item(x, id); if (it) return { ...it, stock: 0 }; } return { id: String(id), name: nm || 'Item ' + id, pack: 0, stock: 0, prate: 0 }; })();
function watch(aid) {
  if (!aid || S.stops.has(aid)) return;
  S.stops.set(aid, A.cloud.listenAuditRows(aid, list => { S.rows.set(aid, new Map(list.map(r => [r.id, r]))); S.calc.delete(aid); paint(); }, e => { S.err = e?.message || 'Ginti nahi aayi'; paint(); }));
}
// malik: chalte audit + haal hi mein khatam (3 din) ka data saath (doosre godam ka ishara)
function watchAll() { if (!owner()) return; for (const p of S.places) if (p.st === 'on' || p.id === S.aid || (p.st === 'pakka' && Date.now() - (p.end || 0) < 3 * 864e5)) watch(p.id); }

const billsOf = p => Object.entries(p?.bls || {}).map(([k, x]) => { let it = {}; try { it = JSON.parse(x.it || '{}'); } catch {} return { k, ...x, it }; }).sort((a, b) => a.at - b.at);
const billed = p => { const m = {}; for (const x of billsOf(p)) if (x.st !== 'fail') for (const [id, q] of Object.entries(x.it)) m[id] = r3((m[id] || 0) + Number(q)); return m; };

// poora hisaab ek jagah ka
function calc(aid) {
  const p = place(aid); if (!p) return null;
  const old = S.calc.get(aid); if (old && old.p === p && old.v === A.ver() && old.n === S.rows.get(aid)) return old;
  const by = new Map(), unk = [];
  for (const r of rowsOf(aid).values()) { if (r.del) continue; if (r.ty === 'u') { unk.push(r); continue; } if (r.ty !== 'c') continue; if (!by.has(r.i)) by.set(r.i, []); by.get(r.i).push(r); }
  const B = billsOf(p).filter(x => x.st === 'ok'), BL = billed(p), items = []; let miss = 0;
  for (const [id, all] of by) {
    const real = all.filter(r => r.r !== NOR), use = (real.length ? real : all).sort((a, b) => a.t - b.t), it = itemOf(p.b, id, use[0].nm);
    let T0 = 0, wait = false, bad = ''; const sys = [];
    for (const r of use) {
      T0 += Number(r.q) || 0; if (r.spE) bad = r.spE;
      const ok = r.spT === r.t && r.sp != null; if (!ok && !r.spE) wait = true;
      let s = ok ? Number(r.sp) : Number(r.s) || 0;
      for (const x of B) if (Number(x.dn) && r.t > Number(x.dn)) s = r3(s - (Number(x.it[id]) || 0));   // is audit ka apna bill us waqt tak ban chuka tha = us ka asar nikaal kar
      sys.push(s);
    }
    T0 = r3(T0); const f1 = r3(T0 - sys[0]), f2 = r3(T0 - sys[sys.length - 1]);
    const farq = !f1 || !f2 || (f1 < 0) !== (f2 < 0) ? 0 : Math.abs(f1) <= Math.abs(f2) ? f1 : f2, sy = Math.abs(f1) <= Math.abs(f2) ? sys[0] : sys[sys.length - 1];
    const band = A.hidden(it), skip = !!p.sk?.[id], cost = A.cost(it), money = farq * cost; if (wait) miss++;
    items.push({ id, it, nm: use[0].nm || it.name, rows: use, no: real.length ? all.find(r => r.r === NOR) : null, nahi: !real.length, q: T0, sys: farq ? sy : T0, farq, money, cost, wait, bad, band, skip, rem: skip || band || bad ? r3(-(BL[id] || 0)) : r3(farq - (BL[id] || 0)), big: Math.abs(farq) > 0.0005 && ((Number(it.pack) > 1 && Math.abs(farq) >= Number(it.pack)) || Math.abs(money) >= BIG_RS) });
  }
  const has = new Set(by.keys()), baqi = A.items(p.b).filter(it => !A.hidden(it) && maal(it) && !has.has(String(it.id)));
  const act = items.filter(x => !x.band && !x.skip && !x.bad), F = act.filter(x => x.farq), srt = (a, b) => Math.abs(b.money) - Math.abs(a.money) || Math.abs(b.farq) - Math.abs(a.farq);
  const G = { bara: F.filter(x => x.big && !x.nahi).sort(srt), nahi: F.filter(x => x.nahi).sort(srt), chhota: F.filter(x => !x.big && !x.nahi).sort(srt), theek: act.filter(x => !x.farq).sort((a, b) => a.nm.localeCompare(b.nm)), bahar: items.filter(x => x.skip), band: items.filter(x => x.band && x.q > 0), bad: items.filter(x => x.bad && !x.band) };
  const rem = items.filter(x => Math.abs(x.rem) > 0.0005); for (const [id, q] of Object.entries(BL)) if (Math.abs(q) > 0.0005 && !has.has(id)) rem.push({ id, it: itemOf(p.b, id), nm: itemOf(p.b, id).name, rem: r3(-q), wait: false });
  const racks = new Map(); for (const x of items) for (const r of x.rows) if (r.r !== NOR) { if (!racks.has(r.r)) racks.set(r.r, []); racks.get(r.r).push(r); }
  const c = { p, v: A.ver(), n: S.rows.get(aid), items, baqi, unk, G, rem, miss, racks, BL, kam: F.filter(x => x.farq < 0).reduce((t, x) => t - x.money, 0), zya: F.filter(x => x.farq > 0).reduce((t, x) => t + x.money, 0), kamN: F.filter(x => x.farq < 0).length, zyaN: F.filter(x => x.farq > 0).length, by: new Map(items.map(x => [x.id, x])) };
  c.dup = dups(c); S.calc.set(aid, c); return c;
}
// ek hi rack do dafa gina gaya? (5+ items ki tadad barabar aur chhote rack ka 60%+)
function dups(c) {
  const L = [...c.racks].filter(([, r]) => r.length >= 5).map(([k, r]) => [k, new Map(r.map(x => [x.i, x.q]))]), out = [];
  for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) { const [ka, a] = L[i], [kb, b] = L[j]; let n = 0; for (const [id, q] of a) if (q > 0 && b.get(id) === q) n++; const k = [ka, kb].sort().join('|'); if (n >= 5 && n >= 0.6 * Math.min(a.size, b.size) && !c.p.dk?.[k.replace(/[^A-Za-z0-9]/g, '_')]) out.push({ a: ka, b: kb, n, k }); }
  return out;
}
// malik ne dobara maanga: {item, rack, row}. rc[item] = maangte waqt us item ki AAKHRI ginti ka nishan (t) — kisi phone ki ghari aage peeche ho tab bhi nayi ginti lagte hi hat jaye
function recounts(aid) {
  const p = place(aid), out = []; if (!p?.rc) return out; const by = new Map(); for (const r of live(aid)) { if (!by.has(r.i)) by.set(r.i, []); by.get(r.i).push(r); }
  for (const [id, t] of Object.entries(p.rc)) { if (!t) continue; const all = by.get(id) || [], real = all.filter(r => r.r !== NOR), use = real.length ? real : all; for (const r of use) if (r.t <= t) out.push({ id, r: r.r, row: r, it: itemOf(p.b, id, r.nm) }); }
  return out.sort((a, b) => a.r.localeCompare(b.r, 'en', { numeric: true }));
}
const rcItems = aid => new Set(recounts(aid).map(r => r.id)).size;
const phOf = (p, letter) => Object.values(p?.ph || {}).find(x => x.l === letter) || null;
const letOf = rack => String(rack).split('-')[0];
const rcOf = x => Math.max(...x.rows.map(r => Number(r.t) || 0));                                   // dobara ginwane ka nishan
const nowT = (id, old) => Math.max(Date.now(), (Number(old?.t) || 0) + 1, (Number(place(S.aid)?.rc?.[id]) || 0) + 1);   // nayi ginti hamesha purani se aage
// kaun kis rack par: har phone ki aakhri ginti (malik ne kisi ki ginti badli ho to us ka naam yahan nahi)
function phones(p) {
  const last = new Map(); for (const r of live(p.id)) { if (r.r === NOR) continue; const l = letOf(r.r), o = last.get(l) || { n: 0, t: 0 }; o.n++; if (r.t > o.t && !(r.o && r.o.n !== r.byN)) { o.t = r.t; o.r = r.r; o.w = r.byN; } last.set(l, o); }
  return Object.entries(p.ph || {}).map(([dev, ph]) => { const o = last.get(ph.l); return { dev, t: o?.t || ph.t || 0, r: o?.r || ph.l + '-1', w: o?.w || ph.n, n: o?.n || 0, nm: p.nm }; });
}

/* ---------- khulna / band / qadam ---------- */
export function auditOpen(api) {
  A = api; css();
  if (!dlg) {
    dlg = document.createElement('dialog'); dlg.id = 'audDlg'; dlg.className = 'aud-dlg'; dlg.tabIndex = -1; dlg.setAttribute('aria-label', 'Audit');
    dlg.innerHTML = `<div class="aud-hd"><div class="aud-in"><div id="audT" class="aud-t"></div><div id="audSb" class="aud-sb" hidden><input id="audQ" type="search" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search"><span id="audPh" class="aud-ph"></span><button type="button" class="aud-sbt" data-aud="mic" id="audMic" aria-label="Bol kar dhoondo"></button><button type="button" class="aud-sbt cam" data-aud="cam" id="audCamB" aria-label="Camera"></button></div></div></div>
      <div class="aud-in aud-cw"><div id="audCam" class="aud-cam" hidden><video id="audVid" playsinline muted></video><i class="aud-ln"></i><button type="button" class="aud-tq" data-aud="torch" aria-label="Light">${svg(I.torch, 22)}</button><span id="audCl" class="aud-cl"></span></div></div>
      <div id="audM" class="aud-m"></div><div class="aud-mw"><div id="audMsg" class="aud-msg" hidden></div></div><div id="audF" class="aud-f"></div><div id="audS" class="aud-sh" hidden></div>`;
    document.body.appendChild(dlg);
    dlg.addEventListener('click', onClick);
    dlg.addEventListener('cancel', e => { e.preventDefault(); step(); });
    dlg.addEventListener('close', () => { if (dlg.open) return; if (S.bye) { S.bye = false; stopAll(); return; } dlg.showModal(); dlg.focus(); step(); });   // Android ka tez back khirki khud band kar deta hai = wapas + ek qadam
    $('audQ').addEventListener('input', e => { const o = S.q; S.q = e.target.value; S.more = 0; if (!S.q.trim()) { S.rest = false; FQ.r = null; } else if (!S.q.startsWith(o) && !o.startsWith(S.q)) S.rest = false; phSync(); paintMain(); camSync(); });
    document.addEventListener('visibilitychange', () => { if (dlg.open) camSync(); });
  }
  Object.assign(S, { v: '', back: [], it: null, q: '', sheet: null, err: '', grp: '', more: 0, rest: false, joining: '', msg: null, hold: 0, top: null, had: false, bye: false }); S.kept.clear(); S.html.clear();
  if (S.camOn == null) S.camOn = ls.get('sam-aud-cam') != null ? ls.get('sam-aud-cam') === '1' : innerWidth < 1000;
  if (!dlg.open) dlg.showModal(); dlg.focus(); window.addEventListener('keydown', onKey, true);   // window: dabaya hua button hat jaye to focus body par hota hai · neeche wali screen (Sale / Stock ka scanner) ko key KABHI na jaye
  A.start();
  if (!stopP) stopP = A.cloud.listenAudits(list => { S.places = list; S.pOk = true; S.err = ''; S.calc.clear(); watchAll(); route(); paint(); }, e => { S.err = /permission/i.test(String(e?.code || e?.message)) ? 'Ijazat nahi mili — app Update karein, phir dobara kholein' : (e?.message || 'Audit nahi khula'); paint(); });
  let sv = null, sl = null; clearInterval(waitT); waitT = setInterval(() => { const v = A.ver(), l = A.loaded() + A.err(); if (v !== sv || l !== sl) { sv = v; sl = l; S.calc.clear(); route(); paint(); } }, 700);   // stock taza hua (bikri) = hisaab bhi
  clearInterval(tick); tick = setInterval(() => { if (dlg.open && !document.hidden) { S.calc.clear(); paint(); } }, 30000);
  route(); paint();
}
window.ntAudClose = () => { if (!dlg || !dlg.open || $('dialog')?.open) return false; step(); return true; };   // upar PDF khuli ho to back us ka
function stopAll() { window.removeEventListener('keydown', onKey, true); camStop(); clearInterval(tick); clearInterval(waitT); tick = waitT = 0; if (stopP) { stopP(); stopP = null; } for (const f of S.stops.values()) { try { f(); } catch {} } S.stops.clear(); S.rows.clear(); S.calc.clear(); S.pOk = false; }
function shut() { if (dlg.open) { S.bye = true; dlg.close(); } }
// ek waqt ek qadam peeche
function step() {
  if (S.sheet) { S.sheet = S.sheet.up || null; paint(); return; }
  if (S.it) { leave(); paint(); return; }
  if (S.q) { setQ(''); paint(); return; }
  if (S.v === 'rack' && !mine()) { S.rack = ''; paint(); $('audM').scrollTop = 0; return; }   // purana rack khula tha = pehle apna rack
  if (S.back.length) { S.kept.clear(); S.v = S.back.pop(); S.more = 0; S.html.clear(); paint(); $('audM').scrollTop = 0; return; }
  shut();
}
function go(v) { S.kept.clear(); if (S.msg && !S.msg.undo) S.msg = null; if (S.v && S.v !== v) S.back.push(S.v); S.v = v; S.more = 0; setQ(''); paint(); $('audM').scrollTop = 0; }
function setQ(v) { S.q = v; if (!v.trim()) { S.rest = false; FQ.r = null; } const q = $('audQ'); if (q) { q.value = v; if (!v) q.blur(); } phSync(); }
function route() {
  if (!S.pOk) return;
  if (S.v === 'rack' || S.v === 'left') { const p = place(S.aid); if (p && p.st === 'on') return; S.it = null; S.sheet = null; S.back = []; S.v = owner() ? 'home' : 'pick'; if (p) say('آڈٹ مکمل ہو گیا', 'Audit poora ho gaya'); return; }
  const had = S.had; S.had = actives().length > 0;
  if (S.v === 'pick' && !had && !S.joining && !owner() && actives().length === 1) { join(actives()[0].id); return; }   // malik ne abhi shuru kiya = khud khul jaye
  if (S.v) return;
  if (owner()) { S.v = 'home'; return; }
  const on = actives(), last = on.find(p => p.id === ls.get('sam-aud-last'));
  if (last || on.length === 1) { S.v = 'pick'; join((last || on[0]).id); } else S.v = 'pick';
}
async function join(aid) {
  const p = place(aid); if (!p) return; const own = p.ph?.[DEV];
  S.aid = aid; S.b = p.b; watch(aid);
  const go2 = (l, r) => { S.l = l; S.rn = r; S.rack = ''; ls.set('sam-aud-last', aid); S.joining = ''; if (S.v !== 'rack') { if (owner()) S.back = ['home']; else S.back = actives().length > 1 ? ['pick'] : []; S.v = 'rack'; } paint(); };
  if (own) { const n = Math.max(Number(own.r) || 1, 1); go2(own.l, n); return; }
  S.joining = aid; paint();
  try { const x = await A.cloud.auditJoin(aid, DEV, A.who() || (owner() ? 'Malik' : 'Mulazim')); go2(x.l, x.r); }
  catch (e) { S.joining = ''; say('پہلی دفعہ انٹرنیٹ چاہیے', navigator.onLine === false ? 'Pehli dafa internet chahiye' : String(e?.message || e), 'bad'); paint(); }
}
const curRack = () => S.it?.rack || S.rack || `${S.l}-${S.rn}`;
const mine = () => !S.rack || S.rack === `${S.l}-${S.rn}`;

/* ---------- item kholna / likhna ---------- */
const pkUr = z => z < 1 ? Math.round(z * 1000) + ' گرام' : num(z) + ' کلو';
function fieldsOf(it, z) {
  const pk = Number(it.pack) || 0, F = [], sz = A.sizes(it);
  if (pk > 1) { const [u, r] = cLab(it); F.push({ k: 'c', m: pk, u, r }); }
  for (const x of sz) F.push({ k: 'z' + x.k, m: x.z, u: unitKg(it) || x.z < 1 ? pkUr(x.z) : num(x.z) + ' والا', r: A.pkName(x.z, it) });
  if (z > 0 && Math.abs(z - 1) > 1e-9 && !F.some(f => Math.abs(f.m - z) < 1e-9)) F.push({ k: 'z' + r3(z), m: r3(z), u: unitKg(it) || z < 1 ? pkUr(z) : num(z) + ' والا', r: A.pkName(z, it) });
  const kg = unitKg(it); F.push({ k: 'p', m: 1, u: kg ? (sz.length ? 'کھلا کلو' : 'کلو') : 'پیس', r: kg ? (sz.length ? 'Khula kg' : 'Kg') : (uSh(it) === 'pcs' ? 'Piece' : it.uName) });
  return F;
}
const vOf = r => { const v = { c: r.c ? String(r.c) : '', p: r.p ? String(r.p) : '' }; for (const [k, n] of Object.entries(r.z || {})) v['z' + k] = n ? String(n) : ''; return v; };
const retV = x => { if (x?.ret) { S.v = x.ret; S.top = S.scr; } };   // list ki wohi jagah
const short = nm => { const t = String(nm || ''); return t.length > 26 ? t.slice(0, 25) + '…' : t; };
const typed = x => !!x && Object.values(x.v || {}).some(s => String(s) !== '');
const sumOf = x => r3(x.F.reduce((t, f) => t + (Number(x.v[f.k]) || 0) * f.m, 0));
function openItem(it, o = {}) {
  if (S.it) leave();
  const rack = o.rack || curRack(), id = String(it.id), old = rowsOf(S.aid).get(rowId(S.aid, rack, id)), was = old && !old.del ? old : null;
  const F = fieldsOf(it, o.z), x = { id, it, rack, F, v: {}, i: 0, old: was, ed: !!o.ed, mode: o.rc ? 'badlo' : 'jama', rc: !!o.rc, ret: o.ret || '', fresh: {}, warn: 0 };
  if (o.ed && was) { x.v = vOf(was); for (const k of Object.keys(was.z || {})) if (!F.some(f => f.k === 'z' + k)) F.splice(F.length - 1, 0, { k: 'z' + k, m: Number(k), u: pkUr(Number(k)), r: A.pkName(Number(k), it) }); for (const f of F) x.fresh[f.k] = 1; x.mode = 'badlo'; }
  const z = Number(o.z) || 0, byZ = z && Math.abs(z - 1) > 1e-9 ? F.findIndex(f => Math.abs(f.m - z) < 1e-9) : -1;
  x.i = byZ >= 0 ? byZ : o.ed && was ? Math.max(0, F.findIndex(f => x.v[f.k])) : shop(place(S.aid)?.nm) ? F.length - 1 : 0;
  S.it = x; setQ(''); S.sheet = null; if (S.v !== 'rack') { S.scr = S.top ?? $('audM').scrollTop; S.top = null; x.ret = x.ret || S.v; S.v = 'rack'; } paint(); $('audM').scrollTop = 0; dlg.focus();
}
function key(k) {
  const x = S.it; if (!x) return; const f = x.F[x.i]; x.warn = 0; let s = x.fresh[f.k] ? '' : String(x.v[f.k] || '');
  if (k === 'bk') s = x.fresh[f.k] ? '' : s.slice(0, -1); else if (k === '.') { if (!s.includes('.')) s = (s || '0') + '.'; } else if (s.replace('.', '').length < 6) s = (s === '0' ? '' : s) + k;
  x.fresh[f.k] = 0; x.v[f.k] = s; paintItem();
}
function put(d) { const { id, _p, ...x } = d; A.cloud.auditPut(id, x).catch(e => { say('سیو نہیں ہوا', 'Save nahi hua: ' + (/permission/i.test(String(e?.code || e?.message)) ? 'ijazat nahi — app Update karein' : e?.message || e), 'bad'); }); }
// likhe hue khane -> {c, p, z, q} (jama ho to purani ke saath)
function build(x) {
  const z = {}; let c = 0, p = 0; for (const f of x.F) { const n = r3(x.v[f.k]); if (f.k === 'c') c = n; else if (f.k === 'p') p = n; else if (n) z[f.k.slice(1)] = n; }
  let q = sumOf(x); const o = x.old;
  if (o && x.mode === 'jama') { c = r3(c + (o.c || 0)); p = r3(p + (o.p || 0)); for (const [k, n] of Object.entries(o.z || {})) z[k] = r3((z[k] || 0) + n); q = r3(q + (o.q || 0)); }
  return { c, p, z, q };
}
const prevOf = (o, q) => o && r3(o.q) !== r3(q) ? { o: { q: r3(o.q), n: String(o.byN || '').slice(0, 40), t: Number(o.t) || 0 } } : o?.o ? { o: o.o } : {};
function commit(auto) {   // wapas = lagi hui line (sach) ya false
  const x = S.it; S.ov = false; if (!x) return true; if (x.unk) return commitUnk(auto);
  if (!typed(x)) { if (!auto) say('پہلے تعداد لکھیں', 'Pehle tadad likhein', 'bad'); return false; }
  const { c, p, z, q } = build(x), o = x.old;
  if (!q && !o && !x.rc) { beep(false); say('0 نہیں لکھتے — نہ ملے تو "جو رہ گیا" میں "نہیں ہے" دبائیں', '0 nahi likhte — item na mile to "Jo reh gaya" mein "Nahi hai"', 'bad'); return false; }
  if (!x.warn) {   // system se 1 carton+ zyada = ek dafa dobara gin lo (system ki tadad larke ko nahi batate)
    const rest = live(S.aid).filter(r => r.i === x.id && r.r !== NOR && r.r !== x.rack).reduce((t, r) => t + r.q, 0), over = rest + q - (Number(x.it.stock) || 0), pk = Number(x.it.pack) || 0;
    if (over >= (pk > 1 ? pk : Math.max(10, Number(x.it.stock) || 0)) && q > 0) { if (auto) S.ov = true; else { x.warn = 1; beep(false); paintItem(); return false; } }
  }
  const d = { id: rowId(S.aid, x.rack, x.id), ty: 'c', a: S.aid, b: S.b, r: x.rack, i: x.id, nm: String(x.it.name || '').slice(0, 150), c, p, z, q, pk: Number(x.it.pack) || 0, s: r3(x.it.stock), t: nowT(x.id, o), byN: A.who() || (owner() ? 'Malik' : ''), ...(x.mode === 'jama' ? (o?.o ? { o: o.o } : {}) : prevOf(o, q)) }; put(d);
  S.it = null; S.seen.at = mono(); S.hot = d.id; if (!auto) beep(true); retV(x); if (!auto) paint(); return d;
}
const dekho = d => () => { const r = rowsOf(d.a).get(d.id) || d; openItem(itemOf(d.b, d.i, d.nm), { rack: r.r, ed: 1 }); };
const zyMsg = d => say('یہ زیادہ لگ رہا ہے', `${short(d.nm)}: ${qTxt(d.q, itemOf(d.b, d.i, d.nm), true)} zyada lag raha hai`, 'bad', dekho(d), 9000, ['دیکھیں', 'Dekho']);
// item khula chhor kar kahin aur gaye (doosri line · back · ⋮): likhi hui tadad KABHI chup-chaap nahi jati — lag jati hai + Wapas
function leave() {
  const x = S.it; if (!x) return; const ch = x.unk ? !!r3(x.v.p) : typed(x) && !(x.ed && x.F.every(f => x.fresh[f.k])), was = x.old ? clean(x.old) : null;
  if (ch) { const d = commit(true); if (d) { if (S.ov) zyMsg(d); else say('لکھ لیا', x.unk ? 'Likh liya: ' + x.unk : `Likh liya: ${short(d.nm)} — ${qTxt(d.q, x.it, true)}`, 'ok', () => put(was || { ...clean(d), del: 1, t: Date.now() })); return; } }
  else if (x.ed && !typed(x)) say('پرانی گنتی وہی ہے', 'Purani ginti wahi hai');
  S.it = null; S.seen.at = mono(); retV(x);
}
function commitUnk(auto) {
  const x = S.it, n = r3(x.v.p); if (!n) { if (!auto) say('پہلے تعداد لکھیں', 'Pehle tadad likhein', 'bad'); return false; }
  const d = { id: `${S.aid}_u_${x.unk.replace(/[^A-Za-z0-9]/g, '').slice(0, 40) || 'x'}`, ty: 'u', a: S.aid, b: S.b, r: x.rack, cd: x.unk.slice(0, 60), q: n, t: Date.now(), byN: A.who() || (owner() ? 'Malik' : '') }; put(d);
  S.it = null; S.seen.at = mono(); retV(x); if (!auto) { beep(true); say('لکھ لیا — مالک دیکھ لے گا', 'Likh liya — malik dekh lega', 'ok'); paint(); } return d;
}
function delRow(r) { const keep = { ...r }; put({ ...clean(r), del: 1, t: Date.now() }); S.it = null; S.seen.at = mono(); say('ہٹا دیا', 'Hata diya', 'ok', () => put(clean(keep))); paint(); }
const clean = r => { const { sp, spT, spE, by, ...x } = r; return x; };
function nahi(id, rack = NOR) { const it = itemOf(S.b, id), o = rowsOf(S.aid).get(rowId(S.aid, rack, id)), was = o && !o.del ? o : null; put({ id: rowId(S.aid, rack, id), ty: 'c', a: S.aid, b: S.b, r: rack, i: String(id), nm: String(it.name || '').slice(0, 150), c: 0, p: 0, z: {}, q: 0, pk: Number(it.pack) || 0, s: r3(it.stock), t: nowT(String(id), was), byN: A.who() || (owner() ? 'Malik' : ''), ...prevOf(was, 0) }); return was; }
const nahiX = id => { const r = rowsOf(S.aid).get(rowId(S.aid, NOR, id)); if (r && !r.del) put({ ...clean(r), del: 1, t: Date.now() }); };
// item ghalat rack mein likh diya: rack badlo (wahan pehle se ho to jama)
function toRack(rack) {
  const x = S.it; if (!x || x.unk) return;
  if (!x.ed) { const o = rowsOf(S.aid).get(rowId(S.aid, rack, x.id)); x.rack = rack; x.old = o && !o.del ? o : null; x.warn = 0; paint(); return; }
  const r = rowsOf(S.aid).get(x.old.id) || x.old, n = typed(x) ? build(x) : { c: r.c || 0, p: r.p || 0, z: r.z || {}, q: r.q }, g = rowsOf(S.aid).get(rowId(S.aid, rack, x.id)), w = g && !g.del ? g : null, z = { ...n.z };
  if (w) for (const [k, m] of Object.entries(w.z || {})) z[k] = r3((z[k] || 0) + m);
  const d = { ...clean(r), id: rowId(S.aid, rack, x.id), r: rack, c: r3(n.c + (w?.c || 0)), p: r3(n.p + (w?.p || 0)), z, q: r3(n.q + (w?.q || 0)), t: Math.max(r.t, w?.t || 0) };
  put(d); put({ ...clean(r), del: 1, t: Date.now() }); S.it = null; S.seen.at = mono(); S.hot = d.id; retV(x);
  say(`ریک ${rack} میں کر دیا`, `${short(r.nm)} ab rack ${rack} mein`, 'ok', () => { put(clean(r)); put(w ? clean(w) : { ...clean(d), del: 1, t: Date.now() }); }); paint();
}
function addOne(it, z) {   // "har scan = 1": scan karte jao, har dafa +1
  const rack = curRack(), id = String(it.id), k = rowId(S.aid, rack, id), o = rowsOf(S.aid).get(k), w = o && !o.del ? o : { c: 0, p: 0, z: {}, q: 0 }, zz = { ...(w.z || {}) }; let c = w.c || 0, p = w.p || 0; z = Number(z) || 1;
  if (z > 1 && z === Number(it.pack)) c++; else if (Math.abs(z - 1) > 1e-9) zz[r3(z)] = (zz[r3(z)] || 0) + 1; else p++;
  put({ id: k, ty: 'c', a: S.aid, b: S.b, r: rack, i: id, nm: String(it.name || '').slice(0, 150), c, p, z: zz, q: r3((w.q || 0) + z), pk: Number(it.pack) || 0, s: r3(it.stock), t: nowT(id, o), byN: A.who() || (owner() ? 'Malik' : '') });
  S.hot = k; beep(true);
}
// barcode aaya (camera 'c' / hath wala scanner 'k')
const SCN = ['menu', 'racks', 'rkp', 'places', 'mvs'];   // yeh patti khuli ho tab bhi haath wala scan chalta hai
function onCode(raw, how) {
  const code = String(raw || '').trim(); if (!code || !['rack', 'left'].includes(S.v)) return;
  if (S.sheet) { if (how === 'c' || !SCN.includes(S.sheet.k)) return; S.sheet = null; }
  const hit = A.find(S.b, code), x = S.it; let miss = null, zy = null;
  if (x) {
    if (how === 'c') return;
    if (!x.unk && hit && String(hit.it.id) === x.id && !typed(x)) { const i = x.F.findIndex(f => Math.abs(f.m - (Number(hit.z) || 1)) < 1e-9); if (i >= 0 && hit.z > 1) x.i = i; beep(true); paint(); return; }   // wohi item dobara scan, tadad abhi nahi likhi
    if (x.unk ? r3(x.v.p) : typed(x) && !(x.ed && x.F.every(f => x.fresh[f.k]))) { const d = commit(true); if (!d) return; if (S.ov) zy = d; }
    else { S.it = null; retV(x); if (!x.ed) miss = x; }
  }
  if (how === 'c') S.hold = dlg._hold = mono() + 300;   // camera ne screen badal di: raste mein aata tap ghalat button par na lage
  if (!hit) { beep(false); if (S.v !== 'rack') { S.scr = S.top ?? $('audM').scrollTop; S.top = null; } S.it = { unk: code, rack: curRack(), F: [{ k: 'p', m: 1, u: 'پیس', r: 'Piece' }], v: {}, i: 0, fresh: {}, ret: S.v === 'left' ? 'left' : '' }; setQ(''); S.v = 'rack'; paint(); }
  else if (S.hs && S.v === 'rack') { addOne(hit.it, hit.z); setQ(''); paint(); }
  else {
    beep(!miss); const rc = S.v === 'left' ? recounts(S.aid).filter(y => y.id === String(hit.it.id)) : [];
    openItem(hit.it, { z: hit.z, ret: S.v === 'left' ? 'left' : '', ...(rc.length === 1 && rc[0].r !== NOR ? { rack: rc[0].r, rc: 1 } : {}) });
  }
  if (miss) say('تعداد نہیں لکھی', (miss.unk ? miss.unk : short(miss.it.name)) + ' ki tadad nahi likhi', 'bad', () => { if (miss.unk) { leave(); S.it = miss; S.v = 'rack'; } else openItem(miss.it, { rack: miss.rack, ret: miss.ret, ...(miss.rc ? { rc: 1 } : {}) }); }, 9000, ['لکھیں', 'Likho']);
  else if (zy) zyMsg(zy);
}
function rackDone() {
  const n = S.rn + 1; S.rn = n; S.rack = ''; S.hot = ''; paint(); $('audM').scrollTop = 0; A.cloud.auditRack(S.aid, DEV, n).catch(() => {});
}
function rackBack() { S.rn = Math.max(1, S.rn - 1); S.rack = ''; paint(); A.cloud.auditRack(S.aid, DEV, S.rn).catch(() => {}); }
// ghalat godam mein gin liya: poora rack doosre chalte audit mein
async function rackMove(aid2) {
  const was = curRack(), rows = inRack(S.aid, was), from = S.aid, q = place(aid2); if (!rows.length || !q) return; S.sheet = null;
  try {
    const x = q.ph?.[DEV] || await A.cloud.auditJoin(aid2, DEV, A.who() || (owner() ? 'Malik' : 'Mulazim')); watch(aid2); let n = Number(x.r) || 1; while (inRack(aid2, `${x.l}-${n}`).length) n++;
    const rack = `${x.l}-${n}`; for (const r of rows) { const it = itemOf(q.b, r.i, r.nm); put({ ...clean(r), id: rowId(aid2, rack, r.i), a: aid2, b: q.b, r: rack, s: r3(it.stock) }); put({ ...clean(r), del: 1, t: Date.now() }); }
    A.cloud.auditRack(aid2, DEV, n).catch(() => {}); S.aid = aid2; S.b = q.b; S.l = x.l; S.rn = n; S.rack = ''; ls.set('sam-aud-last', aid2); say(`اب یہ ${uGodam(q.nm) || q.nm} کا ریک ${rack} ہے`, `Ab yeh ${q.nm} ka rack ${rack} hai${rack === was ? '' : ' — chalk ka number badlein'}`, 'ok', null, 9000);
  } catch (e) { S.aid = from; say('نہیں ہوا — انٹرنیٹ دیکھیں', 'Nahi hua: ' + (e?.message || e), 'bad'); }
  paint();
}

/* ---------- paigham ---------- */
function say(u, r, k = '', undo = null, ms = 0, bt = null) { S.msg = { u, r, k, undo, bt: bt || ['واپس', 'Wapas'] }; clearTimeout(msgT); msgT = setTimeout(() => { S.msg = null; paintMsg(); }, ms || (undo ? 7000 : 3800)); paintMsg(); }
function paintMsg() { const e = $('audMsg'); if (!e) return; const m = S.msg; e.hidden = !m; if (m) { e.className = 'aud-msg ' + m.k; e.innerHTML = `<div>${T(m.u, m.r)}</div>${m.undo ? `<button type="button" data-aud="undo">${owner() ? m.bt[1] : ur(m.bt[0])}</button>` : ''}`; } }

/* ---------- screen ---------- */
function set(id, html) { const e = $(id); if (!e || S.html.get(id) === html) return; S.html.set(id, html); e.innerHTML = html; }
function paint() { if (!dlg || !dlg.open) return; paintHead(); paintMain(); paintFoot(); if (S.top != null) { $('audM').scrollTop = S.top; S.top = null; } paintSheet(); paintMsg(); camSync(); }
function paintItem() { paintMain(); paintFoot(); }
function paintHead() {
  const p = place(S.aid), many = actives().length > 1, v = S.v; let t = 'Audit', mid = '';
  if (v === 'rack') { t = 'Rack ' + (curRack() === NOR ? '' : curRack()); if (p) mid = many && !S.it ? `<button type="button" class="aud-pb" data-aud="places">${pill(p.nm)}</button>` : pill(p.nm); }
  else if (v === 'left') { t = 'Jo reh gaya'; if (p) mid = pill(p.nm); }
  else if (v === 'sum') t = p?.nm || 'Hisaab'; else if (v === 'list') t = GN[S.grp]?.[0] || ''; else if (v === 'old') t = 'Purane audit';
  const menu = !['pick', 'old', 'list'].includes(v) && S.pOk;
  set('audT', `<button type="button" class="aud-hb" data-aud="back" aria-label="Wapas">${svg(I.back)}</button>${v === 'rack' && p && !S.it?.unk ? `<button type="button" class="aud-tb" data-aud="${S.it ? 'rkp' : 'racks'}"><h1>${esc(t)}</h1>${svg(I.dn, 18, 2.6)}</button>` : `<h1>${esc(t)}</h1>`}${mid}${menu ? `<button type="button" class="aud-hb" data-aud="menu" aria-label="Aur kaam">${svg(I.dots, 22, 3)}</button>` : ''}`);
  const sb = ['home', 'rack', 'left'].includes(v) && !S.it && (v !== 'home' || actives().length > 0); $('audSb').hidden = !sb;
  if (sb) { $('audMic').innerHTML = nxIc('mic', 21); $('audMic').hidden = !(window.SpeechRecognition || window.webkitSpeechRecognition); $('audCamB').innerHTML = nxIc(v === 'home' ? 'search' : 'cam', 23); $('audCamB').classList.toggle('is-in', v !== 'home' && S.camOn); $('audCamB').disabled = v === 'home'; phSync(); }
}
function phSync() { const h = $('audPh'); if (!h) return; h.hidden = !!S.q; h.innerHTML = owner() ? (S.v === 'home' ? 'Item dhoondo' : 'Naam likho ya scan karo') : S.v === 'left' ? ur('اسکین کریں یا نام لکھیں') : `${ur('نام لکھیں')}<small>Naam likho</small>`; }
const H = (t, x = '', c = '') => `<div class="aud-h ${c}"><b>${t}</b>${x}</div>`;
const card = (rows, c = '') => rows ? `<div class="aud-card ${c}">${rows}</div>` : '';
const rk = r => `<b class="aud-rk">${esc(r === NOR ? '—' : r)}</b>`;
const wait = t => `<div class="aud-e"><i class="aud-sp"></i>${t}</div>`;
function paintMain() {
  const v = S.v; let h = '';
  if (S.err || A.err()) h = `<div class="aud-e"><b>${esc(S.err || A.err())}</b>${S.err ? '' : `<button type="button" class="aud-b2" data-aud="retry">${T('دوبارہ', 'Dobara')}</button>`}</div>`;
  else if (!S.pOk || !A.loaded()) h = wait(T('اسٹاک آ رہا ہے…', 'Stock aa raha hai…'));
  else if (S.joining) h = wait(T('جگہ کھل رہی ہے…', 'Khul raha hai…'));
  else if (S.q && ['home', 'rack', 'left'].includes(v)) h = findHTML();
  else h = v === 'home' ? homeHTML() : v === 'pick' ? pickHTML() : v === 'rack' ? rackHTML() : v === 'left' ? leftHTML() : v === 'sum' ? sumHTML() : v === 'list' ? listHTML() : v === 'old' ? oldHTML() : '';
  set('audM', `<div class="aud-in aud-mi">${h}</div>`);
}
const ringP = (pc, c) => { const L = 106.81; return `<span class="aud-pr"><svg aria-hidden="true" width="42" height="42" viewBox="0 0 42 42" fill="none"><circle cx="21" cy="21" r="17" stroke="var(--nx-track)" stroke-width="4"/>${pc ? `<circle cx="21" cy="21" r="17" stroke="${c}" stroke-width="4" stroke-linecap="round" stroke-dasharray="${(L * pc / 100).toFixed(1)} ${L}" transform="rotate(-90 21 21)"/>` : ''}</svg>${pc >= 100 ? `<b class="ok">${nxIc('ok', 21, 3)}</b>` : `<b>${pc}%</b>`}</span>`; };
const pct = c => { const g = c.items.length, n = g + c.baqi.length; return n ? (c.baqi.length ? Math.min(99, Math.floor(g * 100 / n)) : 100) : 0; };
const hrs = n => { const h = Math.max(0.5, Math.round(n * 26 / 1800) / 2), w = Math.floor(h); return (w ? w : '') + (h % 1 ? '½' : '') + (h <= 1 ? ' ghanta' : ' ghante'); };
// adhoora chhora hua audit (7 din, us ke baad koi pakka nahi hua) — naya shuru karne se pehle poochho
const halfOf = b => { const L = S.places.filter(p => p.st !== 'on' && Number(p.b) === Number(b)).sort((a, z) => (z.end || 0) - (a.end || 0)); return L[0] && L[0].st === 'x' && Date.now() - (L[0].end || 0) < 7 * 864e5 ? L[0] : null; };
function homeHTML() {
  const L = A.branches().map(b => ({ b, nm: A.branchName(b), n: A.items(b).filter(it => !A.hidden(it) && maal(it)).length, p: activeOf(b) })).filter(x => x.n || x.p).sort((a, b) => (b.p ? 1 : 0) - (a.p ? 1 : 0) || shop(a.nm) - shop(b.nm) || a.nm.localeCompare(b.nm, 'en', { numeric: true }));
  const rows = L.map(x => {
    if (x.p) { const c = calc(x.p.id), pc = c ? pct(c) : 0, rcN = rcItems(x.p.id), ok = c && !c.baqi.length && c.items.length; return `<button type="button" class="aud-r j" data-aud="sum|${x.p.id}">${ringP(pc, ok ? 'var(--nx-grn)' : 'var(--nx-blue)')}<span class="aud-mm"><b>${esc(x.nm)}</b><small>${!S.rows.has(x.p.id) ? '…' : ok ? num(c.items.length) + ' items poore' : num(c.items.length) + ' gine · ' + num(c.baqi.length) + ' baqi'}${rcN ? ` · <span class="am">${num(rcN)} dobara</span>` : ''}</small></span>${ok ? '<span class="aud-cb g1">Hisaab dekho</span>' : `<i class="aud-ch">${svg(I.chev, 20)}</i>`}</button>`; }
    const done = S.places.filter(p => p.st === 'pakka' && Number(p.b) === x.b).sort((a, b) => (b.end || 0) - (a.end || 0))[0], fresh = done && Date.now() - done.end < 20 * 3600e3, half = !fresh && halfOf(x.b);
    if (fresh) return `<button type="button" class="aud-r j" data-aud="sum|${done.id}">${ringP(100, 'var(--nx-grn)')}<span class="aud-mm"><b>${esc(x.nm)}</b><small>Pakka ${hm(done.end)}</small></span><span class="aud-cb g1">Hisaab dekho</span></button>`;
    return `<div class="aud-r j">${ringP(0)}<span class="aud-mm"><b>${esc(x.nm)}</b><small>${num(x.n)} items · 1 larka ~${hrs(x.n)}${half ? ' · <span class="am">adhoora ' + dm(half.end) + '</span>' : done ? ' · pichhla ' + dm(done.end) : ''}</small></span><button type="button" class="aud-cb n1" data-aud="start|${x.b}">Shuru karo</button></div>`;
  }).join('');
  const W = [], K = [];
  for (const p of actives()) {
    const c = calc(p.id); if (!c) continue; const many = actives().length > 1 ? esc(p.nm) + ' · ' : '';
    for (const d of c.dup) W.push(`<button type="button" class="aud-r" data-aud="dup|${p.id}|${esc(d.k)}"><span class="aud-mm"><b>${esc(d.a)} aur ${esc(d.b)} ek hi rack lagte hain</b><small>${many}${d.n} items ki ginti barabar</small></span><i class="aud-ch">${svg(I.chev, 20)}</i></button>`);
    if (c.unk.length) W.push(`<button type="button" class="aud-r" data-aud="unk|${p.id}"><span class="aud-mm"><b>${c.unk.length} barcode system mein nahi</b><small>${many}Larke ne tadad likh di hai</small></span><i class="aud-ch">${svg(I.chev, 20)}</i></button>`);
    K.push(...phones(p));
  }
  const late = k => Date.now() - k.t > LATE;
  return card(rows) + (W.length ? H('Dekhne wali baat', `<span>${W.length}</span>`, 'amb') + card(W.join(''), 'yl') : '')
    + (K.length ? H('Kaun kahan', `<span>${K.length} phone</span>`) + card(K.sort((a, b) => b.t - a.t).map(k => `<div class="aud-r k${late(k) ? ' late' : ''}">${rk(k.r)}<span class="aud-mm"><b>${esc(k.w || '?')}</b><small>${esc(k.nm)} · ${num(k.n)} items</small></span><span class="aud-ago">${ago(k.t)}</span></div>`).join('')) : '')
    + (!actives().length ? `<p class="aud-tip">Jagah ke saamne "Shuru karo" dabayein. Larke apne phone mein ☰ se Audit kholein — rack ka number, ginti aur jama app khud karegi.</p>` : !K.length ? '<p class="aud-tip">Larke apne phone mein ☰ se Audit kholein — woh yahan nazar aa jayenge.</p>' : '');
}
function pickHTML() {
  const on = actives(); if (!on.length) return `<div class="aud-e"><b>${T('ابھی کوئی آڈٹ نہیں چل رہا', 'Abhi koi audit nahi chal raha')}</b>${T('مالک شروع کریں گے تو یہاں خود کھل جائے گا', 'Malik shuru karein to yahan khud khul jayega')}</div>`;
  return H(T('آپ کہاں گن رہے ہیں؟', 'Aap kahan gin rahe hain?')) + card(on.map(p => `<button type="button" class="aud-r big" data-aud="join|${p.id}">${gBadge(p.nm)}<span class="aud-mm">${owner() || !uGodam(p.nm) ? `<b>${esc(p.nm)}</b>` : ur(uGodam(p.nm)) + `<small>${esc(p.nm)}</small>`}</span><i class="aud-ch">${svg(I.chev, 20)}</i></button>`).join(''));
}
const cell = n => n ? `<i>${num(n)}</i>` : '<i><s></s></i>';
function rowHTML(r) {
  const it = itemOf(S.b, r.i, r.nm), zs = Object.entries(r.z || {}).filter(([, n]) => n), x = owner() ? calc(S.aid)?.by.get(r.i) : null;
  const sy = x ? `<small class="${x.farq < 0 ? 'rd' : x.farq > 0 ? 'gn' : ''}">System ${qTxt(x.wait ? it.stock : x.sys, it)}${x.farq ? ' · ' + sTxt(x.farq, it) : ' · barabar'}</small>` : '';
  const qx = zs.length || (!(r.pk > 1) && !r.c) ? `<span class="aud-q1"><b>${num(r.q)}</b><small>${zs.length ? zs.map(([k, n]) => A.pkName(Number(k), it) + ' ×' + num(n)).join(' · ') : ''}</small></span>` : `<span class="aud-cs d">${cell(r.c)}${cell(r.p)}</span>`;
  return `<button type="button" class="aud-r l${S.hot === r.id ? ' hot' : ''}" data-aud="edit|${esc(r.id)}"><span class="aud-nm">${nmHTML(r.i, r.nm)}${sy}</span>${qx}${r._p ? `<i class="aud-pn" title="Phone mein">${nxIc('clock', 15)}</i>` : ''}</button>`;
}
function rackHTML() {
  const rack = curRack(), L = inRack(S.aid, rack).filter(r => !S.it || r.i !== S.it.id || S.it.old == null); let h = '';
  if (S.it) h += itemHTML();
  if (S.hs && !S.it) h += `<div class="aud-hs"><span>${T('ہر اسکین = 1 پیس', 'Har scan = 1')}</span><button type="button" data-aud="hs">${T('بند', 'Band')}</button></div>`;
  if (!L.length) { if (!S.it) h += boardHTML(rack) + leftBtn(); return h; }
  const two = L.some(r => r.pk > 1 && !Object.keys(r.z || {}).length);
  h += H(owner() ? `Is rack mein <small>${L.length} items</small>` : `${ur('اس ریک میں')}<small>${L.length} items</small>`, two ? `<span class="aud-cs">${owner() ? '<i>Ctn</i><i>Pcs</i>' : `<i>${ur('کارٹن')}</i><i>${ur('پیس')}</i>`}</span>` : '') + card(L.map(rowHTML).join('')) + (S.it ? '' : leftBtn());
  return h;
}
const leftN = () => { const c = calc(S.aid); return (c ? c.baqi.length : 0) + recounts(S.aid).length; };
const leftBtn = () => { const n = leftN(), rc = recounts(S.aid).length, p = place(S.aid), hot = rc || p?.jr; return `<button type="button" class="aud-lk${hot ? ' hot' : ''}" data-aud="left">${owner() ? '<span class="aud-ro">Jo reh gaya</span><small></small>' : `${ur('جو رہ گیا')}<small>Jo reh gaya</small>`}<b>${num(n)}</b></button>`; };
const boardHTML = r => `<div class="aud-nr"><svg aria-hidden="true" width="300" height="176" viewBox="0 0 300 176"><g fill="#8a5a2b"><rect x="14" y="4" width="15" height="170" rx="3"/><rect x="271" y="4" width="15" height="170" rx="3"/></g><g fill="#a8713a"><rect x="8" y="30" width="284" height="14" rx="3"/><rect x="8" y="148" width="284" height="14" rx="3"/></g><rect x="44" y="52" width="212" height="88" rx="10" fill="#2b3a2f"/><text x="150" y="121" text-anchor="middle" font-weight="700" font-size="${r.length > 4 ? 60 : 72}" fill="#fff">${esc(r)}</text></svg>${owner() ? '<b>Yeh number chalk se rack par likhein</b>' : `${ur('یہ نمبر چاک سے ریک پر لکھیں')}<small>Yeh number chalk se rack par likhein</small>`}</div>`;
function itemHTML() {
  const x = S.it; if (x.unk) return `<div class="aud-op"><div class="aud-oh"><span class="aud-nm">${owner() ? '<b class="aud-en">System mein nahi mila</b>' : `${ur('یہ بارکوڈ سسٹم میں نہیں')}<small>Yeh barcode system mein nahi</small>`}<small>${esc(x.unk)}</small></span><button type="button" class="aud-b2" data-aud="byname">${T('نام سے ڈھونڈیں', 'Naam se dhoondo')}</button></div>${inpsHTML(x)}</div>`;
  const it = x.it, pk = Number(it.pack) || 0, n = sumOf(x), o = x.old, add = o && x.mode === 'jama' && !x.ed, tot = add ? r3(n + o.q) : n, one = x.F.length === 1;
  const kl = add ? (n ? `${num(o.q)} + ${num(n)} = ${num(tot)}` : '') : !one && n ? num(n) : '';
  return `<div class="aud-op"><div class="aud-oh"><span class="aud-nm">${nmHTML(x.id, it.name)}</span>${pk > 1 ? `<span class="aud-tp">${owner() ? `1 ${esc(cSh(it))} = ${num(pk)}` : ur(`1 ${cLab(it)[0]} = ${num(pk)}`)}</span>` : ''}${x.ed ? `<button type="button" class="aud-del" data-aud="del" aria-label="Hatao">${nxIc('bin', 21)}</button>` : ''}</div>
    ${o && !x.ed && !x.rc ? `<div class="aud-md"><span>${T('پہلے ' + num(o.q), 'Pehle ' + num(o.q))}</span><button type="button" class="${x.mode === 'jama' ? 'is-in' : ''}" data-aud="mode|jama">${T('جمع کریں', 'Jama')}</button><button type="button" class="${x.mode === 'badlo' ? 'is-in' : ''}" data-aud="mode|badlo">${T('بدلیں', 'Badlo')}</button></div>` : ''}
    ${inpsHTML(x)}${kl ? `<div class="aud-kl">${owner() ? `Kul ${kl} ${esc(uSh(it))}` : `${ur('کل')}<b dir="ltr">${kl}</b>${ur(unitKg(it) ? 'کلو' : 'پیس')}`}</div>` : ''}
    ${x.warn ? `<div class="aud-wn"><div>${T('یہ زیادہ لگ رہا ہے — ایک دفعہ پھر گن لیں', 'Yeh zyada lag raha hai — ek dafa phir gin lein')}</div><button type="button" data-aud="ok2">${T('صحیح ہے', 'Sahi hai')}</button></div>` : ''}</div>`;
}
const inpsHTML = x => `<div class="aud-ins n${Math.min(4, x.F.length)}">${x.F.map((f, i) => `<button type="button" class="aud-iv${i === x.i ? ' is-in' : ''}" data-aud="fld|${i}"><em>${T(f.u, f.r)}</em><b class="${x.fresh[f.k] && x.v[f.k] ? 'fr' : ''}">${esc(x.v[f.k] ?? '')}${i === x.i ? '<i class="aud-cr"></i>' : ''}</b></button>`).join('')}</div>`;
function padHTML() {
  const x = S.it, nx = x.F.length > 1 ? x.F[(x.i + 1) % x.F.length] : null, f = x.F[x.i], dec = !x.unk && f.k === 'p' && (unitKg(x.it) || r3(x.it.stock) % 1 !== 0), k = n => `<button type="button" data-aud="k|${n}">${n}</button>`;
  return `<div class="aud-pad"><div class="aud-in">${[1, 2, 3].map(k).join('')}<button type="button" class="p2" data-aud="k|bk" aria-label="Mitao">${svg(I.bk, 27)}</button>${[4, 5, 6].map(k).join('')}${nx ? `<button type="button" class="p2" data-aud="nx">${owner() ? esc(nx.r) : ur(nx.u)}</button>` : '<button type="button" class="p2" disabled></button>'}${[7, 8, 9].map(k).join('')}<button type="button" class="pk" data-aud="save" aria-label="Save">${nxIc('ok', 38, 3)}</button>${dec ? `<button type="button" class="p3" data-aud="k|0">0</button><button type="button" data-aud="k|.">.</button>` : '<button type="button" class="p0" data-aud="k|0">0</button>'}</div></div>`;
}
function leftHTML() {
  const R = recounts(S.aid), c = calc(S.aid), N = live(S.aid).filter(r => r.r === NOR && !S.kept.has(r.i) && !c.items.some(x => x.id === r.i && !x.nahi)), KP = [...S.kept].filter(id => c.by.get(id)?.nahi && !c.baqi.some(it => String(it.id) === id)).map(id => ({ ...itemOf(S.b, id), _k: 1 }));
  const B = [...c.baqi, ...KP].sort((a, b) => String(a.name).localeCompare(String(b.name))), lim = 60 + S.more, rl = S.more ? R : R.slice(0, 6), no = owner() ? 'Nahi hai' : ur('نہیں ہے');
  let h = '';   // "nahi hai" dabaya = line apni jagah rehti hai (✓ + Wapas), neeche wali khisak kar ungli ke neeche nahi aati
  if (R.length) h += H(T('دوبارہ گنیں', 'Dobara gino'), `<span>${R.length}</span>`, 'red') + card(rl.map(x => `<div class="aud-r z"><button type="button" class="aud-nm" data-aud="rc|${esc(x.id)}|${esc(x.r)}">${nmHTML(x.id, x.it.name)}</button>${rk(x.r)}<button type="button" class="aud-bx" data-aud="rcno|${esc(x.id)}|${esc(x.r)}">${no}</button></div>`).join('') + (R.length > rl.length ? `<button type="button" class="aud-more" data-aud="more">Aur ${R.length - rl.length}</button>` : ''));
  if (B.length) h += H(T('ابھی تک نہیں گنا', 'Abhi tak nahi gina'), `<span>${num(c.baqi.length)}</span>`) + card(B.slice(0, lim).map(it => it._k ? `<div class="aud-r z no"><button type="button" class="aud-nm" data-aud="open|${esc(it.id)}">${nmHTML(it.id, it.name)}</button><span class="aud-kd">${nxIc('ok', 18, 3)}${no}</span><button type="button" class="aud-bx w" data-aud="nahix|${esc(it.id)}">${owner() ? 'Wapas' : ur('واپس')}</button></div>` : `<div class="aud-r z"><button type="button" class="aud-nm" data-aud="open|${esc(it.id)}">${nmHTML(it.id, it.name)}</button><button type="button" class="aud-bx" data-aud="nahi|${esc(it.id)}">${no}</button></div>`).join('') + (B.length > lim ? `<button type="button" class="aud-more" data-aud="more">Aur ${num(B.length - lim)}</button>` : ''));
  if (N.length) h += H(T('نہیں ملے', 'Nahi mile'), `<span>${N.length}</span>`) + card(N.sort((a, b) => b.t - a.t).slice(0, lim).map(r => `<div class="aud-r z no"><button type="button" class="aud-nm" data-aud="open|${esc(r.i)}">${nmHTML(r.i, r.nm)}</button><span class="aud-nah"><small>${esc(r.byN || '')}${r.byN ? ', ' : ''}${hm(r.t)}</small></span><button type="button" class="aud-bx w" data-aud="nback|${esc(r.id)}">${owner() ? 'Wapas' : ur('واپس')}</button></div>`).join(''));
  return h || `<div class="aud-e"><b>${T('سب گن لیا — شاباش!', 'Sab gin liya — shabash!')}</b></div>`;
}
// v2.622.0 (malik: "jo items audit wale godam mein maujood hon search mein bhi wohi aayein, sab nahi"): L = jin ka maal US jagah hai ya is audit mein gine ja chuke · near = un mein milte julte
//   rest = baqi naam, sirf "Baqi naam dekho" dabane par (maal para ho magar system mein 0). real = rest asal naam se mila · one = POORI list mein ek hi cheez mili aur woh yahan hai (Enter khud kholta hai)
let FQ = { q: '', v: -1, a: '', r: null };   // likhai wahi = list wahi (doosra phone gine to line ungli ke neeche se na khiske); setQ('') saaf karta hai
function find(q, p) {
  if (FQ.r && FQ.q === q && FQ.v === A.ver() && FQ.a === p.id) return FQ.r; const c = calc(p.id);
  const here = it => maal(it) || !!c?.by.has(String(it.id)), look = L => smartFind(L, q, x => x.name + ' ' + (A.urdu(x.id) || '') + ' ' + (x.code || ''), x => x.id);
  const all = A.items(p.b).filter(x => !A.hidden(x)), f = look(all), n = f.hits.length, one = n + f.near.length === 1 ? f.hits[0] || (/^\d+$/.test(q.trim()) ? null : f.near[0]) : null;
  const r = { L: f.hits.filter(here).slice(0, 40), near: n < 3 ? look(all.filter(here)).near : [], rest: (n ? f.hits : f.near).filter(x => !here(x)).slice(0, 40), real: n > 0, one: one && here(one) ? one : null };
  FQ = { q, v: A.ver(), a: p.id, r }; return r;
}
function findHTML() {
  if (S.v === 'home') {
    const on = actives(), out = []; let real = false; for (const p of on) { const f = find(S.q, p); real = real || f.real; for (const it of [...f.L, ...f.near].slice(0, 12)) { const x = calc(p.id)?.by.get(String(it.id)); out.push(`<button type="button" class="aud-r l" data-aud="info|${p.id}|${esc(it.id)}"><span class="aud-nm"><b class="aud-en">${esc(it.name)}</b><small>${esc(p.nm)} · ${x ? (x.nahi ? 'nahi mila' : 'gina ' + qTxt(x.q, it) + ' · ' + [...new Set(x.rows.map(r => r.r))].join(', ')) : 'abhi nahi gina'}</small></span>${x && x.farq ? `<b class="${x.farq < 0 ? 'rd' : 'gn'}">${sTxt(x.farq, it)}</b>` : ''}</button>`); } }
    return card(out.join('')) || `<div class="aud-e"><b>${real ? 'Chalte audit wale godam mein yeh item nahi' : 'Nahi mila'}</b></div>`;
  }
  const f = find(S.q, place(S.aid)), M = new Map(live(S.aid).filter(r => r.r === curRack()).map(r => [r.i, r]));
  const rows = L => card(L.map(it => { const r = M.get(String(it.id)); return `<button type="button" class="aud-r l" data-aud="open|${esc(it.id)}"><span class="aud-nm">${nmHTML(it.id, it.name)}</span>${r ? `<b>${num(r.q)}</b>` : ''}</button>`; }).join(''));
  const rest = !f.rest.length ? '' : S.rest ? H(T('باقی نام', 'Baqi naam')) + rows(f.rest) : card(`<button type="button" class="aud-more rs" data-aud="rest">${T('آئٹم نہیں ملا؟ باقی نام دیکھیں', 'Item nahi mila? Baqi naam dekho')}</button>`);
  // asal naam baqi mein ho to line milte julte se PEHLE (warna larka milti julti item par gin deta)
  return (rest && f.real ? rows(f.L) + rest + rows(f.near) : rows([...f.L, ...f.near]) + rest) || `<div class="aud-e"><b>${T('نہیں ملا — تھوڑا نام لکھیں', 'Nahi mila — naam ka thora hissa likhein')}</b></div>`;
}
/* ---------- malik ka hisaab ---------- */
const GN = { bara: ['Bara farq', 'red'], nahi: ['Nahi mila', 'red'], chhota: ['Chhota farq', ''], baqi: ['Gine hi nahi', 'amb'], theek: ['Theek', 'grn'], bahar: ['Bill se bahar', ''], band: ['Band items mile', 'amb'], bad: ['POS mein nahi pehchane', 'amb'] };
function otherHint(p, x) { for (const q of S.places) { if (q.id === p.id || !S.rows.has(q.id) || q.st === 'x') continue; const y = calc(q.id)?.by.get(x.id); if (y && y.farq && (y.farq < 0) !== (x.farq < 0)) return `${q.nm} mein ${qTxt(Math.abs(y.farq), y.it, true)} ${y.farq > 0 ? 'zyada nikle' : 'kam hain'}`; } return ''; }
// 'Dobara ginwao' button: jo abhi tak maange nahi gaye. Sab maange ja chuke = kitne baqi
function againBtn(k, L, p) { const nw = L.filter(x => !p.rc?.[x.id]).length, pn = L.filter(x => p.rc?.[x.id] && x.rows.some(r => r.t <= p.rc[x.id])).length; return nw ? `<button type="button" class="aud-cb n1" data-aud="again|${k}">Dobara ginwao${nw < L.length ? ' (' + num(nw) + ')' : ''}</button>` : pn ? `<span class="am">Bhej diya · ${num(pn)} baqi</span>` : '<span class="gn">Dobara gin liye</span>'; }
function fRow(p, x) {
  const rcT = p.rc?.[x.id], rcs = rcT && p.st === 'on' ? (x.rows.some(r => r.t <= rcT) ? '<small class="am">Dobara ginna baqi</small>' : '<small class="gn">Dobara gin liya</small>') : '';
  const h = x.farq ? otherHint(p, x) : '', d = x.nahi ? `${esc(x.rows[0].byN || '?')} ne kaha nahi hai` : `Gina ${qTxt(x.q, x.it)} · System ${qTxt(x.sys, x.it)}${x.wait ? ' …' : ''}`;
  return `<button type="button" class="aud-r y" data-aud="info|${p.id}|${esc(x.id)}"><span class="aud-mm"><b>${esc(x.nm)}</b><small>${d}</small>${x.bad ? `<small class="am">${esc(x.bad)}</small>` : h ? `<small class="am">${esc(h)}</small>` : ''}${rcs}</span>${x.farq ? `<span class="aud-fq ${x.farq < 0 ? 'rd' : 'gn'}"><b>${sTxt(x.farq, x.it)}</b><small>${rs(x.money)}</small></span>` : `<span class="aud-fq"><b>${qTxt(x.q, x.it, true)}</b></span>`}</button>`;
}
const baqiRow = it => `<div class="aud-r y"><span class="aud-mm"><b>${esc(it.name)}</b><small>System ${qTxt(it.stock, it, true)}</small></span><button type="button" class="aud-bx" data-aud="nahi|${esc(it.id)}">Nahi hai</button></div>`;
function sumHTML() {
  const p = place(S.aid), c = calc(S.aid); if (!p || !c || !S.rows.has(S.aid)) return wait('Hisaab aa raha hai…');
  const on = p.st === 'on', G = c.G, more = k => `<button type="button" class="aud-lx" data-aud="grp|${k}">Sab ›</button>`, sec = (k, L, n, x) => L.length ? H(`${GN[k][0]} · ${num(L.length)}`, x || (L.length > n ? more(k) : ''), GN[k][1]) + card(L.slice(0, n).map(i => fRow(p, i)).join('') + (x && L.length > n ? `<button type="button" class="aud-more" data-aud="grp|${k}">Sab ${num(L.length)}</button>` : '')) : '';
  const B = billsOf(p), last = B.map(x => `<div class="aud-r"><span class="aud-mm"><b>${x.rv ? 'Bill wapas' : 'POS bill'} ${x.st === 'ok' ? [x.sale && 'Sale ' + esc(String(x.sale).replace(/^0+/, '')), x.ret && 'Return ' + esc(String(x.ret).replace(/^0+/, ''))].filter(Boolean).join(' · ') : ''}</b><small>${x.st === 'ok' ? `${num(x.n)} items · ${hm(x.dn || x.at)}${x.tot != null ? ' · ' + rs(x.tot) : ''}` : x.st === 'fail' ? esc(x.err || 'nahi bana') : Date.now() - x.at > 120000 ? 'PC ka jawab nahi aaya — server PC on hai?' : 'PC bana raha hai…'}</small></span>${x.st === 'ok' ? `<i class="gn">${nxIc('ok', 22, 3)}</i>` : x.st === 'fail' ? `<i class="rd">${nxIc('x', 22, 3)}</i>` : Date.now() - x.at > 120000 ? `<button type="button" class="aud-bx w" data-aud="bstop|${esc(x.k)}">Rok do</button>` : '<i class="aud-sp s"></i>'}</div>`).join('');
  let h = ''; if (!on) h += card(`<div class="aud-r"><span class="aud-mm"><b>${p.st === 'x' ? 'Yeh audit band kar diya tha' : 'Pakka ho gaya'}</b><small>${dm(p.end)} ${hm(p.end)}${p.st === 'pakka' && !B.length ? ' · POS bill nahi bana' : ''}</small></span></div>` + last, p.st === 'x' ? 'yl' : ''); else if (last) h += card(last);
  if (!c.items.length) h += '<div class="aud-e"><b>Abhi kuch nahi gina</b>Larke ☰ se Audit kholein, ya neeche se khud ginein.</div>';
  h += sec('bara', G.bara, 6, on && G.bara.length ? againBtn('bara', G.bara, p) : '') + sec('nahi', G.nahi, 3, on && G.nahi.length ? againBtn('nahi', G.nahi, p) : '') + sec('chhota', G.chhota, 4) + sec('bad', G.bad, 3) + sec('band', G.band, 3) + sec('bahar', G.bahar, 3);
  if (c.baqi.length) h += H(`Gine hi nahi · ${num(c.baqi.length)}`, on ? '<button type="button" class="aud-cb n1" data-aud="tell">' + (p.jr ? 'Bhej diya' : 'Larkon ko bhejo') + '</button>' : more('baqi'), 'amb') + (on ? card(c.baqi.slice(0, 3).map(baqiRow).join('') + (c.baqi.length > 3 ? `<button type="button" class="aud-more" data-aud="grp|baqi">Sab ${num(c.baqi.length)}</button>` : '')) : '');
  if (G.theek.length) h += H(`Theek · ${num(G.theek.length)}`, more('theek'), 'grn');
  return h;
}
function listHTML() {
  const p = place(S.aid), c = calc(S.aid); if (!p || !c) return ''; const k = S.grp, lim = 80 + S.more;
  if (k === 'baqi') return card(c.baqi.slice(0, lim).map(p.st === 'on' ? baqiRow : it => `<div class="aud-r y"><span class="aud-mm"><b>${esc(it.name)}</b><small>System ${qTxt(it.stock, it, true)}</small></span></div>`).join('') + (c.baqi.length > lim ? `<button type="button" class="aud-more" data-aud="more">Aur ${num(c.baqi.length - lim)}</button>` : '')) || '<div class="aud-e"><b>Koi baqi nahi</b></div>';
  const L = c.G[k] || []; return card(L.slice(0, lim).map(x => fRow(p, x)).join('') + (L.length > lim ? `<button type="button" class="aud-more" data-aud="more">Aur ${num(L.length - lim)}</button>` : '')) || '<div class="aud-e"><b>Khali</b></div>';
}
function oldHTML() {
  const L = S.places.filter(p => p.st !== 'on').sort((a, b) => (b.end || 0) - (a.end || 0));
  return card(L.map(p => { const B = billsOf(p).filter(x => x.st === 'ok' && !x.rv); return `<button type="button" class="aud-r" data-aud="sum|${p.id}">${gBadge(p.nm)}<span class="aud-mm"><b>${esc(p.nm)} · ${dm(p.end)}</b><small>${p.st === 'x' ? 'Band kar diya tha' : B.length ? 'POS bill ' + B.map(x => esc(String(x.sale || x.ret || '').replace(/^0+/, ''))).join(', ') : 'Pakka · bill nahi'}</small></span><i class="aud-ch">${svg(I.chev, 20)}</i></button>`; }).join('')) || '<div class="aud-e"><b>Abhi koi purana audit nahi</b></div>';
}
function paintFoot() {
  const v = S.v; let h = '', pad = false;
  if (S.pOk && A.loaded() && !S.err) {
    if (v === 'rack' && S.it) { h = padHTML(); pad = true; }
    else if (S.q || S.joining) h = '';
    else if (v === 'home') h = actives().length ? '<button type="button" class="aud-go nv" data-aud="me">Main bhi ginoon</button>' : '';
    else if (v === 'rack') {
      const n = inRack(S.aid, curRack()).length, pr = `${S.l}-${S.rn - 1}`, pn = S.rn > 1 ? inRack(S.aid, pr).length : 0;
      if (!mine()) h = `<div class="aud-sn"><span>${T(num(n) + ' آئٹم', num(n) + ' items')}</span><button type="button" class="aud-go s nv" data-aud="own">${T(`اپنے ریک ${S.l}-${S.rn} پر`, `Apne rack ${S.l}-${S.rn} par`)}</button></div>`;
      else if (n) h = `<div class="aud-sn"><span>${T(num(n) + ' آئٹم', num(n) + ' items')}</span><button type="button" class="aud-go s" data-aud="done">${T('ریک پورا', 'Rack poora')}</button></div>`;
      else if (S.rn > 1) h = `<div class="aud-sn"><span>${T(`${pr} بند · ${pn} آئٹم`, `${pr} band · ${pn} items`)}</span><button type="button" class="aud-b2" data-aud="undo2">${T('واپس', 'Wapas')}</button></div>`;
    } else if (v === 'left') h = `<button type="button" class="aud-go nv" data-aud="toRack">${T(`ریک ${S.l}-${S.rn} پر واپس`, `Rack ${S.l}-${S.rn} par wapas`)}</button>`;
    else if (v === 'sum' || (v === 'list' && S.grp !== 'baqi')) h = sumFoot();
    else if (v === 'list' && place(S.aid)?.st === 'on' && calc(S.aid)?.baqi.length) h = `<button type="button" class="aud-go rd" data-aud="allno">In mein se koi nahi hai (${num(calc(S.aid).baqi.length)})</button>`;
  }
  const f = $('audF'); f.hidden = !h; f.classList.toggle('pad', pad); set('audF', pad ? h : h ? `<div class="aud-in">${h}</div>` : '');
}
function sumFoot() {
  const p = place(S.aid), c = calc(S.aid); if (!p || !c) return ''; if (!c.items.length) return p.st === 'on' ? `<button type="button" class="aud-go nv" data-aud="join|${p.id}">Main bhi ginoon</button>` : ''; const m = `<div class="aud-km"><b>Kami ${rs(c.kam)}</b><small>Zyada ${rs(c.zya)}</small></div>`;
  if (p.st === 'on') return `<div class="aud-two">${m}<button type="button" class="aud-go s" data-aud="pakka">Pakka karo</button></div>`;
  if (p.st === 'pakka' && c.rem.length && !billsOf(p).some(x => x.st === 'new')) return `<div class="aud-two">${m}<button type="button" class="aud-go s" data-aud="bill">${billsOf(p).some(x => x.st === 'ok') ? num(c.rem.length) + ' aur bill mein' : 'POS bill banao'}</button></div>`;
  return `<div class="aud-two">${m}</div>`;
}

/* ---------- neeche se khulne wale safhe ---------- */
const mi = (a, t, s = '', c = '') => `<button type="button" class="aud-mi2 ${c}" data-aud="${a}"><b>${t}</b>${s ? `<small>${s}</small>` : ''}</button>`;
function paintSheet() {
  const e = $('audS'), s = S.sheet; e.hidden = !s; if (!s) { set('audS', ''); return; }
  const p = place(s.aid || S.aid), c = p ? calc(p.id) : null; let t = '', h = '';
  if (s.k === 'menu') {
    if (S.v === 'home') { t = 'Audit'; h = mi('old', 'Purane audit', 'Har jagah ka pichhla hisaab'); }
    else if (S.v === 'sum') { t = p?.nm || ''; h = mi('pdf', 'PDF', 'Kholo ya bhejo') + mi('racks', 'Racks', 'Kaun se rack mein kitne items, kis ne')
      + (p.st === 'on' ? mi(`join|${p.id}`, 'Main bhi ginoon') + mi('stop', 'Audit band karo', 'Ginti mehfooz rahegi, POS mein kuch nahi hoga', 'rd') : '')
      + (Object.values(c?.BL || {}).some(q => q) && !billsOf(p).some(x => x.st === 'new') ? mi('unbill', 'POS bill wapas', 'Ulta bill banega, stock pehle jaisa', 'rd') : '')
      + (p.st !== 'on' ? mi('reopen', 'Dobara kholo', 'Ginti theek karne ke liye') : ''); }
    else { t = 'Rack ' + curRack(); h = mi('racks', T('میرے ریک', owner() ? 'Sab rack' : 'Mere rack')) + mi('hs', T(S.hs ? 'ہر اسکین = 1 بند کریں' : 'ہر اسکین = 1 پیس', S.hs ? 'Har scan = 1 band karo' : 'Har scan = 1 (khula maal, ek ek scan)'))
      + (actives().length > 1 ? mi('places', T('جگہ بدلیں', 'Jagah badlo')) + (inRack(S.aid, curRack()).length ? mi('mvs', T('یہ ریک دوسرے گودام کا ہے', 'Yeh rack doosre godam ka hai')) : '') : ''); }
  } else if (s.k === 'places' || s.k === 'mvs') { t = s.k === 'mvs' ? T('یہ ریک کس گودام کا ہے؟', 'Yeh rack kis godam ka hai?') : T('آپ کہاں گن رہے ہیں؟', 'Aap kahan gin rahe hain?'); h = actives().filter(x => x.id !== S.aid).map(x => mi(`${s.k === 'mvs' ? 'mv' : 'join'}|${x.id}`, owner() || !uGodam(x.nm) ? esc(x.nm) : ur(uGodam(x.nm)))).join(''); }
  else if (s.k === 'racks') { t = 'Racks'; const L = [...(c?.racks || [])].filter(([k]) => owner() || letOf(k) === S.l).sort((a, b) => a[0].localeCompare(b[0], 'en', { numeric: true })); h = L.map(([k, r]) => `<button type="button" class="aud-r k" data-aud="rack|${esc(k)}">${rk(k)}<span class="aud-mm"><b>${esc(r.slice().sort((a, b) => b.t - a.t)[0].byN || phOf(p, letOf(k))?.n || '')}</b><small>${r.length} items</small></span><i class="aud-ch">${svg(I.chev, 20)}</i></button>`).join('') || `<div class="aud-e">${T('ابھی کوئی ریک نہیں', 'Abhi koi rack nahi')}</div>`; }
  else if (s.k === 'rkp') { const x = S.it, set = new Set([`${S.l}-${S.rn}`, ...[...(c?.racks.keys() || [])].filter(k => owner() || letOf(k) === S.l)]); if (!owner()) for (let i = 1; i <= S.rn; i++) set.add(`${S.l}-${i}`); if (x) set.delete(x.rack); t = T('یہ کس ریک میں ہے؟', 'Yeh kis rack mein hai?'); const L = [...set].filter(k => !/-0$/.test(k)).sort((a, b) => a.localeCompare(b, 'en', { numeric: true })); h = L.length ? `<div class="aud-rks">${L.map(k => `<button type="button" data-aud="rkx|${esc(k)}">${rk(k)}</button>`).join('')}</div>` : `<div class="aud-e">${T('ابھی ایک ہی ریک ہے', 'Abhi ek hi rack hai')}</div>`; }
  else if (s.k === 'half') { const q = place(s.hid); t = esc(q?.nm || ''); h = mi(`start2|${q?.b}`, 'Naya audit shuru karo', 'Pehli ginti "Purane audit" mein rahegi') + mi(`re2|${s.hid}`, 'Pehle wala jari rakho', `${dm(q?.end)} ${hm(q?.end)} ko band kiya tha, ginti mehfooz hai`); }
  else if (s.k === 'info') { const x = c?.by.get(s.id), it = x?.it || itemOf(p.b, s.id), on = p.st === 'on'; t = esc(x?.nm || it.name);
    h = !x ? `<p class="aud-p">Abhi nahi gina. System ${qTxt(it.stock, it, true)}.</p>` : `<div class="aud-3"><span><small>Gina</small><b>${qTxt(x.q, it, true)}</b></span><span><small>System${x.wait ? ' (PC se aa raha)' : ''}</small><b>${qTxt(x.farq ? x.sys : x.q, it, true)}</b></span><span class="${x.farq < 0 ? 'rd' : x.farq > 0 ? 'gn' : ''}"><small>Farq${x.farq ? ' · ' + rs(x.money) : ''}</small><b>${x.farq ? sTxt(x.farq, it) : 'barabar'}</b></span></div>
      <div class="aud-card">${x.rows.map(r => `<div class="aud-r k">${rk(r.r)}<span class="aud-mm"><b>${r.r === NOR ? 'Nahi hai' : qTxt(r.q, it, true)}</b><small>${esc(r.byN || '?')} · ${hm(r.t)}</small>${r.o ? `<small class="am">Pehle ${qTxt(r.o.q, it, true)}${r.o.n ? ' · ' + esc(r.o.n) : ''}</small>` : ''}</span>${on ? `<button type="button" class="aud-ib" data-aud="fix|${p.id}|${esc(r.id)}" aria-label="Badlo">${nxIc(r.r === NOR ? 'x' : 'pen', 20)}</button>` : ''}</div>`).join('')}</div>
      ${x.no ? `<p class="aud-p am">${esc(x.no.byN || 'Larke')} ne pehle "nahi hai" likha tha (${hm(x.no.t)})</p>` : ''}${x.farq && otherHint(p, x) ? `<p class="aud-p am">${esc(otherHint(p, x))}</p>` : ''}${on ? mi(`again1|${esc(x.id)}`, 'Dobara ginwao', p.rc?.[x.id] && recounts(p.id).some(r => r.id === x.id) ? 'Larkon ko bhej diya hai' : '') : ''}${x.band || x.bad ? '' : mi(`skip|${esc(x.id)}`, x.skip ? 'Bill mein shamil karo' : 'Bill mein na dalo', x.skip ? '' : 'Farq nazar aata rahega, POS mein nahi jayega')}`; }
  else if (s.k === 'dup') { const [a, b] = String(s.dk).split('|'), n = (c?.dup || []).find(d => d.k === s.dk)?.n || 0, w = k => { const r = c?.racks.get(k) || []; return `<div class="aud-r k">${rk(k)}<span class="aud-mm"><b>${esc(r[0]?.byN || '')}</b><small>${r.length} items · ${r.length ? hm(Math.max(...r.map(q => q.t))) : ''}</small></span><button type="button" class="aud-bx" data-aud="rmrack|${esc(k)}">Hatao</button></div>`; }; t = 'Ek hi rack do dafa?'; h = `<p class="aud-p">Dono mein ${n} items ki tadad bilkul barabar hai. Ek hi rack do larkon ne gina ho to ek hata dein.</p><div class="aud-card">${w(a)}${w(b)}</div>` + mi(`dupok|${esc(s.dk)}`, 'Dono alag rack hain'); }
  else if (s.k === 'unk') { t = 'Barcode system mein nahi'; h = `<p class="aud-p">Item POS mein bana kar rack mein dobara scan karwayein, phir yahan se hata dein.</p><div class="aud-card">${(c?.unk || []).map(r => `<div class="aud-r k">${rk(r.r)}<span class="aud-mm"><b>${esc(r.cd)}</b><small>${num(r.q)} pcs · ${esc(r.byN || '')}</small></span><button type="button" class="aud-bx w" data-aud="unkx|${esc(r.id)}">Hatao</button></div>`).join('')}</div>`; }
  else if (s.k === 'pakka') { const n = c.rem.length, rcN = rcItems(p.id), Y = [];
    if (rcN) Y.push(`${num(rcN)} items dobara ginna baqi`); for (const k of phones(p)) if (k.dev !== DEV && Date.now() - k.t < 10 * 60000) Y.push(`${esc(k.w || 'Larka')} abhi gin raha hai: rack ${esc(k.r)}, ${ago(k.t)}`);
    for (const d of c.dup) Y.push(`${esc(d.a)} aur ${esc(d.b)} ek hi rack lagte hain`); if (c.unk.length) Y.push(`${num(c.unk.length)} barcode system mein nahi`);
    const B = (Y.length ? `<div class="aud-card yl">${Y.map(t => `<div class="aud-r k"><span class="aud-mm"><b>${t}</b></span></div>`).join('')}</div>` : '') + `<div class="aud-card"><div class="aud-r y"><span class="aud-mm"><b>Kami</b><small>${num(c.kamN)} items</small></span><span class="aud-fq rd"><b>${rs(c.kam)}</b></span></div><div class="aud-r y"><span class="aud-mm"><b>Zyada</b><small>${num(c.zyaN)} items</small></span><span class="aud-fq gn"><b>${rs(c.zya)}</b></span></div>${c.baqi.length ? `<div class="aud-r y"><span class="aud-mm"><b>Gine hi nahi: ${num(c.baqi.length)}</b><small>In ka stock wahi rahega</small></span></div>` : ''}</div>`;
    t = place(S.aid)?.nm + ' pakka karein?'; h = B + `<p class="aud-p">POS bill "stock fraq" khate mein banta hai: kami = Sale, zyada = Return, khareed rate par. Galle par asar nahi.</p>` + (c.miss ? `<p class="aud-p am">${num(c.miss)} items ka us waqt ka stock PC se aana baqi — server PC on ho to 1 minute. Tab tak bill nahi ban sakta.</p>` : '')
      + `<button type="button" class="aud-go" data-aud="pbill"${c.miss || !n ? ' disabled' : ''}>${n ? 'Pakka + POS bill banao' : 'Koi farq nahi'}</button><button type="button" class="aud-go o" data-aud="ponly">Sirf pakka${n ? ', bill nahi' : ''}</button><button type="button" class="aud-go o" data-aud="shx">Rehne do</button>`; }
  else if (s.k === 'ask') { t = s.t; h = `<p class="aud-p">${s.p}</p><button type="button" class="aud-go${s.c ? ' ' + s.c : ''}" data-aud="yes">${s.y}</button><button type="button" class="aud-go o" data-aud="shx">Rehne do</button>`; }
  set('audS', `<div class="aud-sb2" data-aud="shx"></div><div class="aud-sc" role="dialog"><div class="aud-st"><b>${t}</b><button type="button" class="aud-ib" data-aud="shx" aria-label="Band">${nxIc('x', 22)}</button></div><div class="aud-sm">${h}</div></div>`);
}
const ask = (t, p, y, fn, c = '') => { S.sheet = { k: 'ask', t, p, y, fn, c }; paint(); };

/* ---------- button ---------- */
// ek tap = ek kaam: button dabte hi screen badli to ~0.45 s koi tap nahi ginta (jaldi do tap = usi jagah aaya NAYA button dab jata tha)
const HOLD = 450, NH = new Set(['k', 'nx', 'fld', 'mode']), HA = new Set(['nahi', 'nahix', 'nback', 'rcno', 'undo', 'unkx', 'rest']), hold = () => { S.hold = dlg._hold = mono() + HOLD; };
const shape = () => [S.v, S.grp, S.sheet?.k, S.it ? (S.it.id || S.it.unk) + S.it.rack : '', S.it?.warn, S.rack, S.rn, S.aid, S.q ? 1 : 0, S.joining].join('|');
async function onClick(e) {
  const b = e.target.closest('[data-aud]'); if (!b || b.disabled) return; if (mono() < S.hold) { e.preventDefault(); return; }
  const [a, x, y] = b.dataset.aud.split('|'), p = place(S.aid), was = shape();
  try { const r = act(a, x, y, b, p), now = shape(); if (!NH.has(a) && (now !== was || HA.has(a))) hold(); await r; if (shape() !== now) hold(); }
  catch (er) { S.sheet = null; hold(); say('نہیں ہوا', 'Nahi hua: ' + (/permission/i.test(String(er?.code || er?.message)) ? 'ijazat nahi — app Update karein' : er?.message || er), 'bad'); paint(); }
  if (e.detail && dlg.open && document.activeElement?.tagName === 'BUTTON') dlg.focus({ preventScroll: true });   // dabaya hua button focus rakhta to keyboard ka Enter usi ko dobara dabata
}
const own1 = () => { if (!owner()) throw Error('sirf malik'); };
async function act(a, x, y, b, p) {
  const C = A.cloud;
  if (a === 'k') { key(x); buzz(); return; }
  if (a === 'save') { commit(false); return; }
  if (a === 'nx') { S.it.i = (S.it.i + 1) % S.it.F.length; paintItem(); return; }
  if (a === 'fld') { S.it.i = Number(x); paintItem(); return; }
  if (a === 'mode') { S.it.mode = x; S.it.warn = 0; paintItem(); return; }
  if (a === 'ok2') { S.it.warn = 1; commit(false); return; }
  if (a === 'del') { delRow(S.it.old); return; }
  if (a === 'back') { step(); return; }
  if (a === 'shx') { S.sheet = null; paint(); return; }
  if (a === 'undo') { const f = S.msg?.undo; S.msg = null; if (f) f(); paint(); return; }
  if (a === 'retry') { A.retry(); A.start(); paint(); return; }
  if (a === 'menu') { S.sheet = { k: 'menu' }; paint(); return; }
  if (a === 'mic') { mic(); return; }
  if (a === 'cam') { S.camOn = !S.camOn; ls.set('sam-aud-cam', S.camOn ? '1' : '0'); paint(); return; }
  if (a === 'torch') { S.torch = !S.torch; try { await cam?.s?.getVideoTracks()[0]?.applyConstraints({ advanced: [{ torch: S.torch }] }); } catch { say('اس فون میں لائٹ نہیں چلتی', 'Is phone mein light nahi chalti', 'bad'); } return; }
  if (a === 'more') { S.more += 200; paint(); return; }
  if (a === 'rest') { S.rest = true; paint(); return; }
  if (a === 'join') { S.sheet = null; leave(); setQ(''); if (S.v === 'rack' && x !== S.aid) S.v = owner() ? 'home' : 'pick'; await join(x); return; }
  if (a === 'edit') { const r = rowsOf(S.aid).get(x); if (r) openItem(itemOf(S.b, r.i, r.nm), { rack: r.r, ed: 1 }); return; }
  if (a === 'open') { openItem(itemOf(S.b, x), { ret: S.v === 'left' ? 'left' : '' }); return; }
  if (a === 'rc') { openItem(itemOf(S.b, x), { ...(y !== NOR ? { rack: y } : {}), rc: 1, ret: 'left' }); return; }
  if (a === 'byname') { const r = S.it?.ret; S.it = null; if (r) S.v = r; S.seen.at = mono(); paint(); $('audQ').focus(); return; }
  if (a === 'nahi') { if (S.v === 'left') S.kept.add(String(x)); nahi(x); beep(true); if (S.v !== 'left') say('لکھ لیا: نہیں ہے', short(itemOf(S.b, x).name) + ' — nahi hai', 'ok', () => nahiX(x)); return; }
  if (a === 'nahix') { S.kept.delete(String(x)); nahiX(x); return; }
  if (a === 'rcno') { const nm = short(itemOf(S.b, x).name), was = nahi(x, y); beep(true); say('لکھ لیا: نہیں ہے', nm + ' — nahi hai', 'ok', () => { if (was) put(clean(was)); }); return; }
  if (a === 'nback') { const r = rowsOf(S.aid).get(x); if (r) put({ ...clean(r), del: 1, t: Date.now() }); return; }
  if (a === 'left') { S.sheet = null; leave(); go('left'); return; }
  if (a === 'toRack') { S.kept.clear(); S.back = S.back.filter(v => v !== 'rack'); S.v = 'rack'; S.rack = ''; setQ(''); paint(); $('audM').scrollTop = 0; return; }
  if (a === 'own') { S.rack = ''; paint(); return; }
  if (a === 'done') { rackDone(); return; }
  if (a === 'undo2') { rackBack(); return; }
  if (a === 'hs') { S.sheet = null; leave(); S.hs = !S.hs; paint(); return; }
  if (a === 'rkx') { S.sheet = null; toRack(x); return; }
  if (a === 'racks' || a === 'places' || a === 'mvs' || a === 'rkp') { S.sheet = { k: a }; paint(); return; }
  if (a === 'mv') { leave(); await rackMove(x); return; }
  if (a === 'rack') { S.sheet = null; leave(); if (S.v !== 'sum') { S.kept.clear(); S.back = S.back.filter(v => v !== 'rack'); S.v = 'rack'; } if (S.v === 'sum') { const own = p.ph?.[DEV]; if (p.st !== 'on') { return; } if (!own) await join(p.id); else { S.l = own.l; S.rn = Number(own.r) || 1; S.b = p.b; } S.back = ['home', 'sum']; S.v = 'rack'; } S.rack = x === `${S.l}-${S.rn}` ? '' : x; paint(); $('audM').scrollTop = 0; return; }
  // --- malik ---
  own1();
  if (a === 'me') { const on = actives(); if (on.length === 1) await join(on[0].id); else go('pick'); return; }
  if (a === 'start') { const q = halfOf(x); if (q) { S.sheet = { k: 'half', hid: q.id }; paint(); return; } }
  if (a === 're2') { S.sheet = null; const q = place(x); if (activeOf(q.b)) throw Error(q.nm + ' ka naya audit chal raha hai'); await C.auditState(q.id, q.b, 'on', ''); say('', `${q.nm} ka audit wahin se jari`, 'ok'); paint(); return; }
  if (a === 'start' || a === 'start2') { S.sheet = null; const nm = A.branchName(Number(x)); b.disabled = true; try { await C.auditStart({ b: Number(x), nm, byN: A.who() || 'Malik' }); say('', `${nm} ka audit shuru. Larke ☰ se Audit kholein`, 'ok', null, 6000); } finally { b.disabled = false; } return; }
  if (a === 'sum') { S.aid = x; S.b = place(x)?.b || 0; watch(x); go('sum'); return; }
  if (a === 'grp') { S.grp = x; go('list'); return; }
  if (a === 'old') { S.sheet = null; go('old'); return; }
  if (a === 'info') { if (S.v === 'home') { S.aid = x; S.b = place(x)?.b || 0; } S.sheet = { k: 'info', aid: x, id: y }; paint(); return; }
  if (a === 'dup') { S.sheet = { k: 'dup', aid: x, dk: b.dataset.aud.split('|').slice(2).join('|') }; paint(); return; }
  if (a === 'unk') { S.sheet = { k: 'unk', aid: x }; paint(); return; }
  if (a === 'unkx') { const q = S.sheet.aid, r = rowsOf(q).get(x); put({ ...clean(r), del: 1, t: Date.now() }); if ((calc(q)?.unk.length || 0) <= 1) S.sheet = null; paint(); return; }
  if (a === 'dupok') { const q = S.sheet.aid, k = b.dataset.aud.slice(6); S.sheet = null; await C.auditPatch(q, { ['dk.' + k.replace(/[^A-Za-z0-9]/g, '_')]: 1 }); paint(); return; }
  if (a === 'rmrack') { const q = S.sheet.aid, L = inRack(q, x); S.sheet = null; for (const r of L) put({ ...clean(r), del: 1, t: Date.now() }); say('', `Rack ${x} ki ${L.length} ginti hata di`, 'ok', () => L.forEach(r => put(clean(r))), 9000); paint(); return; }
  if (a === 'fix') { const r = rowsOf(x).get(y); if (!r) return; if (r.r === NOR) { put({ ...clean(r), del: 1, t: Date.now() }); S.sheet = null; paint(); return; } S.aid = x; const q = place(x); S.b = q.b; if (!q.ph?.[DEV]) { S.l = letOf(r.r); S.rn = 0; } else { S.l = q.ph[DEV].l; S.rn = Number(q.ph[DEV].r) || 1; } openItem(itemOf(q.b, r.i, r.nm), { rack: r.r, ed: 1, ret: S.v }); return; }
  if (a === 'again1') { await C.auditPatch(S.sheet.aid, { ['rc.' + x]: rcOf(calc(S.sheet.aid).by.get(x)) }); S.sheet = null; say('', 'Larkon ke "Jo reh gaya" mein aa gaya', 'ok'); paint(); return; }
  if (a === 'again') { const L = calc(S.aid).G[x || 'bara'].filter(i => !p.rc?.[i.id]).slice(0, 400); if (!L.length) return; await C.auditPatch(S.aid, Object.fromEntries(L.map(i => ['rc.' + i.id, rcOf(i)]))); say('', `${L.length} items larkon ke "Jo reh gaya" mein`, 'ok'); paint(); return; }
  if (a === 'tell') { await C.auditPatch(S.aid, { jr: Date.now() }); say('', 'Larkon ki screen par "Jo reh gaya" laal ho gaya', 'ok'); return; }
  if (a === 'skip') { const q = place(S.sheet.aid), on = !q.sk?.[x]; await C.auditPatch(q.id, { ['sk.' + x]: on ? 1 : 0 }); S.sheet = null; paint(); return; }
  if (a === 'allno') { const L = calc(S.aid).baqi.slice(); ask(`${L.length} items "nahi hai" likh dein?`, 'In sab ki ginti 0 mani jayegi aur kami ban jayegi. Baad mein kisi ek ko bhi wapas kar sakte hain.', 'Haan, nahi hain', () => { L.forEach(it => nahi(it.id)); S.sheet = null; step(); say('', `${num(L.length)} items "nahi hai" likh diye`, 'ok', () => L.forEach(it => nahiX(it.id)), 12000); }, 'rd'); return; }
  if (a === 'yes') { const f = S.sheet?.fn; S.sheet = null; if (f) await f(); paint(); return; }
  if (a === 'pakka') { S.sheet = { k: 'pakka' }; paint(); return; }
  if (a === 'ponly') { await pakka(false); return; }
  if (a === 'pbill') { b.disabled = true; await pakka(true); return; }
  if (a === 'bill') { const c = calc(S.aid); if (c.miss) { S.sheet = { k: 'ask', t: 'Thora intezar', p: `${num(c.miss)} items ka us waqt ka stock PC se aana baqi. Server PC on ho to 1 minute mein aa jata hai.`, y: 'Theek hai', fn: null }; paint(); return; } ask('POS bill banao?', `${num(c.rem.length)} items ka farq "stock fraq" khate mein jayega.`, 'Haan, bill banao', () => bill(false)); return; }
  if (a === 'bstop') { await C.auditBillStop(p.id, x); say('', 'Bill rok diya — farq wapas baqi mein', 'ok'); paint(); return; }
  if (a === 'unbill') { ask('POS bill wapas?', 'Ulta bill banega: jo kam hua tha wapas aayega, jo barha tha wapas ghatega. Ginti yahin rahegi.', 'Haan, wapas karo', () => bill(true), 'rd'); return; }
  if (a === 'stop') { ask('Audit band karein?', 'Ginti mehfooz rahegi (Purane audit), POS mein kuch nahi hoga. Baad mein dobara khol sakte hain.', 'Haan, band karo', async () => { await C.auditState(p.id, p.b, 'x', ''); S.back = []; S.v = 'home'; }, 'rd'); return; }
  if (a === 'reopen') { const z = activeOf(p.b); S.sheet = null; if (z) { say('', `${p.nm} ka naya audit pehle se chal raha hai`, 'bad'); paint(); return; } await C.auditState(p.id, p.b, 'on', ''); say('', 'Dobara khul gaya', 'ok'); paint(); return; }
  if (a === 'pdf') { S.sheet = null; paint(); pdf(); return; }
}
async function pakka(withBill) { const p = place(S.aid), c = calc(S.aid); await A.cloud.auditState(p.id, p.b, 'pakka', c.items.map(x => x.id).join(',')); S.sheet = null; if (withBill && c.rem.length) await bill(false); else say('', p.nm + ' pakka ho gaya', 'ok'); paint(); }
async function bill(rv) {
  const p = place(S.aid), c = calc(S.aid); if (billsOf(p).some(x => x.st === 'new')) throw Error('Pehla bill abhi ban raha hai');
  const L = rv ? Object.entries(c.BL).filter(([, q]) => q).map(([id, q]) => ({ id, name: itemOf(p.b, id).name, q: r3(-q) })) : c.rem.map(x => ({ id: x.id, name: x.nm, q: x.rem })); if (!L.length) return;
  for (let i = 0; i < L.length; i += 400) await A.cloud.auditBill(p.id, { b: p.b, nm: p.nm, rv, items: L.slice(i, i + 400), byN: A.who() || 'Malik' });
  say('', rv ? 'Wapasi PC ko bhej di' : 'PC POS bill bana raha hai', 'ok');
}
function pdf() {
  const p = place(S.aid), c = calc(S.aid), row = x => `<tr><td>${esc(x.nm)}</td><td>${esc(qTxt(x.q, x.it, true))}</td><td>${esc(qTxt(x.farq ? x.sys : x.q, x.it, true).replace(/−/g, '-'))}</td><td>${x.farq ? esc(sTxt(x.farq, x.it).replace(/−/g, '-')) : '0'}</td><td>${x.farq ? Math.round(x.money).toLocaleString('en-PK') : ''}</td></tr>`;
  const tb = (t, L) => L.length ? `<h2>${t} (${L.length})</h2><table><thead><tr><th>Item</th><th>Gina</th><th>System</th><th>Farq</th><th>Rs</th></tr></thead><tbody>${L.map(row).join('')}</tbody></table>` : '';
  A.pdf(`<h1>Audit - ${esc(p.nm)}</h1><p>${dm(p.at)} ${hm(p.at)}${p.end ? ' se ' + dm(p.end) + ' ' + hm(p.end) : ''} | ${c.items.length} items gine | Kami Rs ${Math.round(c.kam).toLocaleString('en-PK')} | Zyada Rs ${Math.round(c.zya).toLocaleString('en-PK')}</p>${tb('Bara farq', c.G.bara)}${tb('Nahi mila', c.G.nahi)}${tb('Chhota farq', c.G.chhota)}${c.baqi.length ? `<h2>Gine hi nahi (${c.baqi.length})</h2><table><thead><tr><th>Item</th><th>System</th></tr></thead><tbody>${c.baqi.map(it => `<tr><td>${esc(it.name)}</td><td>${esc(qTxt(it.stock, it, true).replace(/−/g, '-'))}</td></tr>`).join('')}</tbody></table>` : ''}`, 'Audit ' + p.nm);
}

/* ---------- hath wala scanner / keyboard: jaldi jaldi aane wale harf = scan, ek ek = haath se likha ---------- */
// scan ya haath? 6+ harf (hindsa ho) = scan · chhota code sirf scanner ki raftar par (aam scanner < 40 ms fi harf; dheema scanner apni pehchani raftar K.g se) · kuch khula na ho aur code pehchana jaye = scan
function isScan(s, K, now) {
  const n = s.length, avg = n > 1 ? (K.at - K.t0) / (n - 1) : 0, end = now - K.at; if (!/\d/.test(s)) return n > 5 && avg < 40;
  if (n >= 6) { if (end < 260) { K.g = avg; return true; } return false; }
  if (n > 1 && avg < 40 && end < 90) return true; if (n === 1 && end < 45) return true;
  if (K.g >= 40 && n > 1 && avg <= K.g * 1.3 && end <= K.g * 1.6 + 20 && A.find(S.b, s)) return true;
  return !S.it && !!A.find(S.b, s);
}
function onKey(e) {
  if (!dlg.open) return; e.stopImmediatePropagation(); if (e.isComposing || e.ctrlKey || e.altKey || e.metaKey) return; const inQ = e.target?.id === 'audQ', K = S.kb, now = mono(), scan = ['rack', 'left'].includes(S.v) && (!S.sheet || SCN.includes(S.sheet.k));
  if (e.key === 'Escape') { e.preventDefault(); step(); return; }
  if (e.key === 'Enter') {
    clearTimeout(K.t); const s = K.s; K.s = ''; if (e.target?.closest?.('button') && !s) return; e.preventDefault();
    const cd = inQ && scan && !S.sheet && /^\d+$/.test(S.q.trim()) ? S.q.trim() : '';   // khane mein poora code likha + Enter = wohi item (stock 0 ho tab bhi), aakhri hindse ka nahi
    if (cd && A.find(S.b, cd)) { if (cd === s && isScan(s, K, now)) offCam(); setQ(''); onCode(cd, 'k'); return; }
    if (s && scan && !(inQ && !/\d/.test(s)) && isScan(s, K, now)) { S.camOn && offCam(); if (inQ) setQ(''); onCode(s, 'k'); return; }
    if (S.sheet) return;
    flush(s, inQ); if (inQ) { const it = scan && S.q.trim() ? find(S.q, place(S.aid)).one : null; if (it) openItem(it, { ret: S.v === 'left' ? 'left' : '' }); else $('audQ').blur(); return; }
    if (S.it) commit(false); return;
  }
  if (!scan) return;
  if (e.key === 'Tab' && S.it) { e.preventDefault(); S.it.i = (S.it.i + (e.shiftKey ? S.it.F.length - 1 : 1)) % S.it.F.length; paintItem(); return; }
  if (e.key === 'Backspace' && S.it && !inQ) { e.preventDefault(); key('bk'); return; }
  if (e.key.length !== 1) return;
  if (K.s && now - K.at > 115) { flush(K.s, inQ); K.s = ''; }   // dheeme scanner ka faasla 90 ms tak dekha gaya hai
  if (!K.s) K.t0 = now; K.s += e.key; K.at = now; clearTimeout(K.t);
  if (!inQ) e.preventDefault();
  K.t = setTimeout(() => { const s = K.s; K.s = ''; if (s.length >= 6 && /\d/.test(s)) { K.g = (K.at - K.t0) / (s.length - 1); S.camOn && offCam(); if (inQ) setQ(''); onCode(s, 'k'); } else flush(s, inQ); }, 160);
}
function flush(s, inQ) { if (!s || inQ || S.sheet) return; if (S.it) { for (const ch of s) if (/[0-9.]/.test(ch)) key(ch); return; } if (/[a-z\u0600-\u06ff]/i.test(s)) { $('audQ').focus(); setQ(S.q + s); $('audQ').focus(); paintMain(); } }
function offCam() { S.camOn = false; ls.set('sam-aud-cam', '0'); }
function mic() {
  const R = window.SpeechRecognition || window.webkitSpeechRecognition; if (!R) return; const r = new R(); r.lang = owner() ? 'en-IN' : 'ur-PK'; r.interimResults = true; const b = $('audMic'); b.classList.add('is-in');
  r.onresult = e => { const t = [...e.results].map(x => x[0].transcript).join(' ').trim(); if (t) { S.rest = false; setQ(t); paintMain(); camSync(); } }; r.onend = () => b.classList.remove('is-in'); r.onerror = () => { b.classList.remove('is-in'); say('آواز نہیں آئی', 'Awaz nahi aayi', 'bad'); }; try { r.start(); } catch {}
}
function buzz() { try { navigator.vibrate?.(8); } catch {} }
function beep(ok) { try { audio = audio || new (window.AudioContext || window.webkitAudioContext)(); if (audio.state === 'suspended') audio.resume(); const o = audio.createOscillator(), g = audio.createGain(); o.frequency.value = ok ? 1046 : 220; g.gain.value = 0.1; o.connect(g); g.connect(audio.destination); o.start(); o.stop(audio.currentTime + (ok ? 0.08 : 0.3)); } catch {} }

/* ---------- camera ---------- */
const camWant = () => dlg?.open && !document.hidden && S.camOn && ['rack', 'left'].includes(S.v) && !S.err && !S.joining && A.loaded();
function camSync() {
  const w = camWant(), show = w && !S.it && !S.q && !S.sheet; $('audCam').hidden = !show; if (show) $('audCl').innerHTML = cam?.er ? esc(cam.er) : owner() ? 'Item scan karo' : ur('آئٹم اسکین کریں');
  if (w && !cam) camStart(); else if (!w && cam) camStop(); if (cam) cam.pause = !show;
}
async function detector() {
  const want = ['code_128', 'code_39', 'code_93', 'ean_13', 'ean_8', 'itf', 'codabar', 'upc_a', 'upc_e'];
  if ('BarcodeDetector' in window) { try { let f = want; try { const sup = await window.BarcodeDetector.getSupportedFormats(); f = want.filter(x => sup.includes(x)); } catch {} return new window.BarcodeDetector(f.length ? { formats: f } : undefined); } catch {} }
  if (!window.ZXing) await new Promise((ok, no) => { const s = document.createElement('script'); s.src = new URL('./vendor/zxing.min.js?v=0.21.3', import.meta.url).href; s.onload = ok; s.onerror = () => no(Error('Scanner nahi aaya — internet dekhein')); document.head.appendChild(s); });
  const Z = window.ZXing, hints = new Map(); hints.set(Z.DecodeHintType.TRY_HARDER, true); const reader = new Z.MultiFormatReader(); reader.setHints(hints); const cv = document.createElement('canvas'), cx = cv.getContext('2d', { willReadFrequently: true });
  return { detect: async v => { const vw = v.videoWidth, vh = v.videoHeight; if (!vw) return []; const k = Math.min(1, 900 / vw); cv.width = Math.round(vw * k); cv.height = Math.round(vh * k); cx.drawImage(v, 0, 0, cv.width, cv.height); try { const r = reader.decodeWithState(new Z.BinaryBitmap(new Z.HybridBinarizer(new Z.HTMLCanvasElementLuminanceSource(cv)))); return [{ rawValue: r.getText() }]; } catch { return []; } finally { try { reader.reset(); } catch {} } } };
}
async function camStart() {
  const c = cam = { on: true, t: 0, s: null, det: null, er: '' };
  try {
    if (!navigator.mediaDevices?.getUserMedia) throw Error('Camera nahi — naam likh kar ginein');
    c.det = await detector(); const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false });
    if (!c.on) { s.getTracks().forEach(t => t.stop()); return; } c.s = s; const v = $('audVid'); v.srcObject = s; await v.play().catch(() => {}); S.torch = false; loop(c);
  } catch (e) { if (!c.on) return; c.er = /Permission|NotAllowed/i.test(String(e.name || e.message)) ? 'Camera ki ijazat nahi — 🔒 dabayein, Camera Allow' : String(e.message || e); camSync(); }
}
function camStop() { if (!cam) return; cam.on = false; clearTimeout(cam.t); try { cam.s?.getTracks().forEach(t => t.stop()); } catch {} cam = null; }
function loop(c) {
  if (!c.on) return;
  c.t = setTimeout(async () => {
    const v = $('audVid');
    if (!c.pause && v && v.readyState >= 2) { try { const r = await Promise.race([c.det.detect(v), new Promise(ok => setTimeout(() => ok(null), 2000))]); if (!r) c.det = await detector(); const code = r && r[0] && String(r[0].rawValue || '').trim();
      if (code && c.on && !c.pause) { const same = code === S.seen.code && mono() - S.seen.at < 1100; S.seen = { code, at: mono() }; if (!same) onCode(code, 'c'); } } catch {} }   // wohi code tab hi dobara jab ~1 second saamne se hat chuka ho
    loop(c);
  }, 140);
}

/* ---------- shakal (rang nx.css ke --nx-* se: halki + andheri dono) ---------- */
function css() {
  if ($('audCss')) return; const s = document.createElement('style'); s.id = 'audCss'; const D = 'html body dialog#audDlg';
  s.textContent = `
dialog.aud-dlg{position:fixed;inset:0;width:auto!important;height:auto!important;max-width:none!important;max-height:none!important;margin:0;border:0!important;border-radius:0!important;padding:0!important;background:var(--nx-bg)!important;color:var(--nx-ink);overflow:hidden;font-family:Poppins,"Segoe UI",system-ui,sans-serif;font-size:15px;line-height:1.3;-webkit-tap-highlight-color:transparent;outline:0}
dialog.aud-dlg[open]{display:flex;flex-direction:column}
.aud-dlg [hidden]{display:none!important}
${D}{border:0!important;border-radius:0!important;margin:0!important;padding:0!important;background:var(--nx-bg)!important;color:var(--nx-ink)!important;box-shadow:none!important}
${D} .aud-en,${D} .aud-st b,${D} .aud-sn>span,${D} .aud-nm .aud-ur{color:var(--nx-ink)}
${D} .aud-card>*{border-radius:0!important}${D} .aud-e:not(:only-child){margin:0}
${D} *{box-sizing:border-box}
${D} button{appearance:none;font-family:inherit;margin:0;min-height:0!important;min-width:0;box-shadow:none!important;text-shadow:none!important;transform:none;letter-spacing:0;cursor:pointer;color:inherit!important;background:transparent!important;border:0!important;padding:0;text-align:left;font-size:15px;font-weight:600;line-height:1.3}
${D} button:focus-visible{outline:2px solid var(--nx-blue)!important;outline-offset:1px}
${D} button:disabled{opacity:.45;cursor:default}
${D} .aud-in{width:100%;max-width:760px;margin:0 auto}
${D} .aud-hd{flex:none;background:var(--nx-hd);border-radius:0 0 21px 21px;padding:10px 13px 12px;padding-top:max(10px,env(safe-area-inset-top));color:#fff}
${D} .aud-t{display:flex;align-items:center;gap:9px}
${D} .aud-t h1{flex:1;min-width:0;margin:0;font-size:21px;font-weight:700;line-height:1.25;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
${D} button.aud-tb{flex:1;min-width:0;display:flex;align-items:center;gap:6px;height:42px;color:#fff!important}${D} .aud-tb h1{flex:0 1 auto}${D} .aud-tb svg{flex:none;opacity:.8}
${D} button.aud-hb{width:42px;height:42px;border-radius:14px!important;border:1px solid rgba(255,255,255,.28)!important;background:rgba(255,255,255,.12)!important;color:#fff!important;display:flex;align-items:center;justify-content:center;flex:none}
${D} .aud-pb{flex:none}
${D} .aud-pill{height:38px;border-radius:999px;background:#fff;color:#10192b;display:flex;align-items:center;gap:7px;padding:0 13px 0 5px;font-size:15px;white-space:nowrap}
${D} .aud-pill .aud-ur{font-size:18px;line-height:1.2}
${D} .aud-g{width:28px;height:28px;border-radius:50%;border:2px solid #d4a017;background:#ffefb8;color:#5a3e00;font-weight:800;font-size:15px;display:flex;align-items:center;justify-content:center;flex:none}
${D} .aud-g.nt{border-color:#c62828;background:#fff1f1;color:#8e1b1b;font-size:11.5px}
${D} .aud-sb{position:relative;height:46px;margin-top:9px;border-radius:15px;background:var(--nx-card);display:flex;align-items:center;gap:4px;padding:0 4px 0 13px}
${D} .aud-sb input{flex:1;min-width:0;height:44px!important;min-height:0!important;margin:0!important;border:0!important;outline:0!important;box-shadow:none!important;background:transparent!important;color:var(--nx-ink)!important;font:600 17px Poppins,system-ui,sans-serif!important;padding:0!important;appearance:none;-webkit-appearance:none;position:relative;z-index:1}
${D} .aud-ph{position:absolute;left:14px;top:0;bottom:0;display:flex;align-items:center;gap:9px;color:var(--nx-ink2);font-size:16px;pointer-events:none}
${D} .aud-ph .aud-ur{font-size:18.5px}${D} .aud-ph small{font-size:14.5px}
${D} button.aud-sbt{width:42px;height:38px;border-radius:12px!important;color:var(--nx-navy)!important;display:flex;align-items:center;justify-content:center;flex:none;position:relative;z-index:2}
${D} button.aud-sbt.cam{width:48px;background:var(--nx-soft)!important;opacity:1}
${D} button.aud-sbt.is-in{background:var(--nx-blue)!important;color:#fff!important}
${D} .aud-ur{font-family:"Noto Naskh Arabic","Noto Sans Arabic","Geeza Pro","Segoe UI",Tahoma,sans-serif;font-weight:700;font-size:19px;line-height:1.35;unicode-bidi:isolate}
${D} small{font-size:13.5px;font-weight:500;color:var(--nx-ink2)}
${D} .aud-mw{position:relative;height:0;flex:none;z-index:4}
${D} .aud-msg{position:absolute;left:12px;right:12px;bottom:8px;margin:0 auto;max-width:736px;box-shadow:0 6px 20px rgba(8,16,40,.28)!important;border:1px solid var(--nx-bd);border-radius:14px;padding:9px 13px;display:flex;align-items:center;gap:10px;background:var(--nx-soft);color:var(--nx-navy);font-weight:600}
${D} .aud-msg>div{flex:1;min-width:0;display:flex;flex-direction:column;align-items:flex-start}${D} .aud-msg small{color:inherit;font-weight:600}
${D} .aud-msg.bad{background:var(--nx-redb);color:var(--nx-red)}${D} .aud-msg.ok{background:var(--nx-okb);color:var(--nx-ok)}
${D} .aud-msg button{height:38px;padding:0 15px;border-radius:999px!important;background:var(--nx-card)!important;color:var(--nx-navy)!important;font-weight:700;border:1px solid var(--nx-bd)!important}
${D} .aud-cw{flex:none;padding:0 12px}
${D} .aud-cam{height:150px;margin-top:9px;border-radius:17px;background:linear-gradient(160deg,#3a4354,#1c2230);position:relative;overflow:hidden;color:#fff}
${D} .aud-cam video{width:100%;height:100%;object-fit:cover;display:block}
${D} .aud-ln{position:absolute;left:44px;right:44px;height:2.5px;top:74px;background:#ff3b3b;border-radius:2px}
${D} button.aud-tq{position:absolute;right:10px;top:10px;width:42px;height:42px;border-radius:50%!important;background:rgba(0,0,0,.34)!important;color:#fff!important;display:flex;align-items:center;justify-content:center}
${D} .aud-cl{position:absolute;left:0;right:0;bottom:0;padding:3px 10px 4px;text-align:center;background:linear-gradient(transparent,rgba(0,0,0,.55));font-weight:600;font-size:14.5px}${D} .aud-cl .aud-ur{font-size:18px}
${D} .aud-m{flex:1;min-height:0;overflow-y:auto;overflow-x:hidden;-webkit-overflow-scrolling:touch;overscroll-behavior:contain}
${D} .aud-mi{padding:9px 12px 16px;display:flex;flex-direction:column;gap:7px;min-height:100%}
${D} .aud-card{background:var(--nx-card);border:1px solid var(--nx-line);border-radius:17px;overflow:hidden;flex:none}${D} .aud-card>*+*{border-top:1px solid var(--nx-line)!important}
${D} .aud-r{width:100%;min-height:52px;padding:5px 12px;display:flex;align-items:center;gap:11px}
${D} button.aud-r{padding:5px 12px;font-weight:500}
${D} .aud-r.j{min-height:58px}${D} .aud-r.k{min-height:48px;padding:3px 12px}${D} .aud-r.big{min-height:66px}${D} .aud-r.z{min-height:54px;gap:9px}
${D} .aud-r.l.hot{background:var(--nx-okf)!important}
${D} .aud-mm{flex:1;min-width:0;display:flex;flex-direction:column}${D} .aud-mm b{font-size:15.5px;font-weight:600;line-height:1.3;color:var(--nx-ink);overflow-wrap:anywhere}${D} .aud-mm small{font-size:14px;line-height:1.3}
${D} .aud-nm{flex:1;min-width:0;display:flex;flex-direction:column;align-items:flex-start;text-align:left}${D} button.aud-nm{padding:4px 0;min-height:46px!important;justify-content:center}
${D} .aud-nm .aud-ur{max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}${D} .aud-nm small{line-height:1.25;max-width:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
${D} .aud-en{font-size:15.5px;font-weight:600;line-height:1.3;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
${D} .rd,${D} small.rd,${D} .rd small{color:var(--nx-red)!important}${D} .gn,${D} small.gn,${D} .gn small{color:var(--nx-ok)!important}${D} small.am,${D} .am{color:var(--nx-amb)!important;font-weight:600}
${D} .aud-ch{color:var(--nx-ink2);display:flex}
${D} .aud-pr{position:relative;width:42px;height:42px;flex:none}${D} .aud-pr b{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:11.5px;font-weight:700}${D} .aud-pr b.ok{color:var(--nx-ok)}
${D} .aud-cb{height:36px;border-radius:999px!important;padding:0 14px;font-size:14.5px;font-weight:700;white-space:nowrap;flex:none;display:flex;align-items:center}${D} .aud-cb.g1{background:var(--nx-grn)!important;color:#fff!important}${D} button.aud-cb.n1{padding:0 14px;background:var(--nx-soft)!important;color:var(--nx-navy)!important;border:1px solid var(--nx-bd2)!important}
${D} .aud-h{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:0 12px 0 5px;min-height:26px;margin-top:3px;flex:none}${D} .aud-h>b{font-size:16px;font-weight:700;color:var(--nx-navy);display:flex;align-items:center;gap:9px}${D} .aud-h>b small{font-size:14px;font-weight:600}${D} .aud-h>b .aud-ur{font-size:18.5px}${D} .aud-h>span{font-size:14px;font-weight:600;color:var(--nx-ink2)}
${D} .aud-h.red>b,${D} .aud-h.red>b small{color:var(--nx-red)}${D} .aud-h.amb>b{color:var(--nx-amb)}${D} .aud-h.grn>b{color:var(--nx-ok)}
${D} button.aud-lx{height:34px;padding:0 4px;font-size:14.5px;font-weight:700;color:var(--nx-blue)!important}
${D} .aud-card.yl{background:var(--nx-ambb);border-color:#ecd48a}${D} .aud-r.late{background:var(--nx-ambb)}${D} .late .aud-ago{color:var(--nx-amb);font-weight:700}
${D} .aud-ago{font-size:14px;font-weight:600;color:var(--nx-ink2);white-space:nowrap}
${D} .aud-rk{background:#1d3561;color:#fff;border-radius:9px;font-size:15px;font-weight:700;min-width:46px;text-align:center;padding:4px 7px;flex:none;line-height:1.3}
${D} .aud-tip{margin:4px 6px;font-size:14.5px;color:var(--nx-ink2);line-height:1.45}
${D} .aud-e{margin:auto 0;padding:26px 16px;text-align:center;font-size:15.5px;font-weight:600;color:var(--nx-ink2);line-height:1.5;display:flex;flex-direction:column;align-items:center;gap:6px}${D} .aud-e b{font-size:17px;color:var(--nx-ink);display:flex;flex-direction:column}
${D} .aud-sp{width:26px;height:26px;border-radius:50%;border:3px solid var(--nx-track);border-top-color:var(--nx-blue);animation:audsp .8s linear infinite;flex:none}${D} .aud-sp.s{width:20px;height:20px}@keyframes audsp{to{transform:rotate(360deg)}}
${D} .aud-cs{display:flex}${D} .aud-cs i{width:58px;font-style:normal;display:flex;justify-content:center;align-items:center;font-size:14px;font-weight:600;color:var(--nx-ink2)}${D} .aud-cs .aud-ur{font-size:16px}${D} .aud-cs.d i{font-size:20px;font-weight:700;color:var(--nx-ink)}${D} .aud-cs s{width:12px;height:2px;background:var(--nx-bd);border-radius:2px;text-decoration:none}
${D} .aud-q1{display:flex;flex-direction:column;align-items:flex-end;max-width:46%}${D} .aud-q1 b{font-size:20px;font-weight:700;line-height:1.2}${D} .aud-q1 small{font-size:13px;text-align:right}
${D} .aud-pn{color:var(--nx-amb);display:flex;margin-left:-6px}
${D} .aud-nr{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;text-align:center;padding:6px 0}${D} .aud-nr svg{max-width:100%}${D} .aud-nr>.aud-ur{font-size:25px;margin-top:8px}${D} .aud-nr>small{font-size:15.5px}${D} .aud-nr>b{font-size:17px;margin-top:10px}
${D} button.aud-lk{width:100%;height:50px;border-radius:15px!important;background:var(--nx-card)!important;border:1px solid var(--nx-bd)!important;display:flex;align-items:center;gap:10px;padding:0 14px;color:var(--nx-navy)!important;flex:none}${D} .aud-lk .aud-ur{font-size:19px}${D} .aud-lk small{font-size:14.5px;flex:1}${D} .aud-lk .aud-ro{font-size:16px;font-weight:700}${D} .aud-lk b{font-size:17px}
${D} button.aud-lk.hot{background:var(--nx-redb)!important;border-color:var(--nx-redl)!important;color:var(--nx-red)!important}${D} .aud-lk.hot small{color:var(--nx-red)}
${D} .aud-hs{display:flex;align-items:center;justify-content:space-between;background:var(--nx-ambb);color:var(--nx-amb);border-radius:14px;padding:6px 8px 6px 13px;font-weight:700}${D} .aud-hs span{display:flex;align-items:center;gap:8px}${D} .aud-hs small{color:inherit}${D} .aud-hs button{height:38px;padding:0 14px;border-radius:999px!important;background:var(--nx-card)!important;color:var(--nx-amb)!important;display:flex;align-items:center;gap:6px}
${D} .aud-op{border:2px solid var(--nx-blue);border-radius:17px;background:var(--nx-card);padding:7px 11px 8px;flex:none}
${D} .aud-oh{display:flex;align-items:center;gap:10px}${D} .aud-oh .aud-ur{font-size:23px;white-space:normal;line-height:1.3}${D} .aud-oh .aud-en{font-size:17px}${D} .aud-tp{white-space:nowrap;font-size:14px;font-weight:700;color:var(--nx-navy)}${D} .aud-tp .aud-ur{font-size:17px}
${D} button.aud-del{width:42px;height:42px;border-radius:13px!important;background:var(--nx-redb)!important;color:var(--nx-red)!important;border:1px solid var(--nx-redl)!important;display:flex;align-items:center;justify-content:center;flex:none}
${D} .aud-ins{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px 9px;margin-top:6px}${D} .aud-ins.n1{grid-template-columns:1fr}${D} .aud-ins.n3{grid-template-columns:repeat(3,minmax(0,1fr))}
${D} .aud-iv em{font-style:normal;display:flex;align-items:center;gap:7px;margin-bottom:2px;white-space:nowrap;overflow:hidden}${D} .aud-iv em .aud-ur{font-size:17px;color:var(--nx-ink2)}${D} .aud-iv em .aud-ro{font-size:14px;color:var(--nx-ink2)}${D} .aud-iv em small{font-size:13px;overflow:hidden;text-overflow:ellipsis}
${D} .aud-iv>b{display:flex;align-items:center;justify-content:center;height:46px;border-radius:13px;border:1.5px solid var(--nx-bd);background:var(--nx-soft2);font-size:25px;font-weight:700;color:var(--nx-ink)}${D} .aud-iv.is-in>b{border:2.5px solid var(--nx-blue);background:var(--nx-card)}${D} .aud-iv>b.fr{color:var(--nx-blue)}
${D} .aud-cr{width:2px;height:26px;background:var(--nx-blue);margin-left:3px;animation:audcr 1.1s steps(2) infinite}@keyframes audcr{50%{opacity:0}}
${D} .aud-kl{display:flex;justify-content:center;align-items:center;gap:7px;margin-top:4px;font-size:16px;font-weight:700;color:var(--nx-ok);direction:rtl}${D} .aud-kl b{font-size:18px}${D} .aud-kl:not(:has(.aud-ur)){direction:ltr}
${D} .aud-md{display:flex;align-items:center;gap:7px;margin-top:6px}${D} .aud-md span{flex:1;font-weight:700;color:var(--nx-amb)}${D} .aud-md span small{margin-left:6px}${D} .aud-md button{height:40px;padding:0 13px;border-radius:999px!important;background:var(--nx-soft2)!important;border:1px solid var(--nx-bd)!important;color:var(--nx-navy)!important;display:flex;align-items:center;gap:6px;white-space:nowrap}${D} .aud-md button .aud-ur{font-size:16.5px;color:inherit}${D} .aud-md button small{color:inherit}${D} .aud-md button.is-in{background:var(--nx-blue)!important;border-color:var(--nx-blue)!important;color:#fff!important}
${D} .aud-md span .aud-ur{color:inherit}
${D} .aud-wn{margin-top:7px;background:var(--nx-ambb);color:var(--nx-amb);border-radius:13px;padding:7px 8px 7px 12px;display:flex;align-items:center;gap:9px;font-weight:700}${D} .aud-wn div{flex:1;display:flex;flex-direction:column}${D} .aud-wn small{color:inherit}${D} .aud-wn button{min-height:44px!important;padding:3px 14px;border-radius:12px!important;background:var(--nx-card)!important;border:1px solid #ecd48a!important;color:var(--nx-amb)!important;font-weight:700;display:flex;flex-direction:column;align-items:center;justify-content:center;white-space:nowrap}
${D} .aud-f{flex:none;background:var(--nx-foot);border-top:1px solid var(--nx-line);padding:9px 12px 11px;padding-bottom:max(11px,env(safe-area-inset-bottom))}${D} .aud-f.pad{padding:0;border:0}
${D} button.aud-go{width:100%;height:54px;border-radius:16px!important;background:var(--nx-grn)!important;color:#fff!important;font-size:17.5px;font-weight:700;padding:0 17px;display:flex;align-items:center;justify-content:center;gap:9px;white-space:nowrap}${D} .aud-go.nv{background:#1d3561!important}${D} button.aud-go.rd{background:#9b1c1c!important;color:#fff!important}${D} button.aud-go.o{background:transparent!important;border:1.5px solid var(--nx-bd)!important;color:var(--nx-navy)!important}${D} button.aud-go.s{width:auto;flex:none}${D} .aud-go .aud-ur{font-size:20px;color:inherit}${D} .aud-go small{color:inherit;opacity:.9;font-weight:600}
${D} .aud-sn,${D} .aud-two{display:flex;align-items:center;justify-content:space-between;gap:10px}${D} .aud-sn>span{display:flex;flex-direction:column;font-weight:700;min-width:0}${D} .aud-km{display:flex;flex-direction:column}${D} .aud-km b{font-size:16.5px;color:var(--nx-red);line-height:1.3}${D} .aud-km small{font-size:14px;font-weight:600;color:var(--nx-ok)}
${D} button.aud-b2{min-height:50px!important;padding:3px 15px;border-radius:13px!important;background:var(--nx-soft2)!important;border:1px solid var(--nx-bd)!important;color:var(--nx-navy)!important;display:flex;flex-direction:column;align-items:center;justify-content:center;font-weight:700;flex:none}
${D} .aud-pad{background:var(--nx-soft);border-top:1px solid var(--nx-bd);padding:8px;padding-bottom:max(8px,env(safe-area-inset-bottom))}${D} .aud-pad .aud-in{display:grid;grid-template-columns:repeat(4,1fr);grid-auto-rows:clamp(40px,6.6vh,54px);gap:7px}
${D} .aud-pad button{background:var(--nx-card)!important;color:var(--nx-ink)!important;border-radius:13px!important;display:flex;align-items:center;justify-content:center;font-size:26px;font-weight:700;border-bottom:1px solid var(--nx-bd)!important;touch-action:manipulation;user-select:none}${D} .aud-pad button:active{background:var(--nx-bd)!important}
${D} .aud-pad button.p2{background:var(--nx-bd)!important;color:var(--nx-navy)!important;font-size:15px;text-align:center;padding:0 3px;overflow:hidden}${D} .aud-pad .p2 .aud-ur{font-size:19px;white-space:nowrap}${D} .aud-pad button.pk{background:var(--nx-grn)!important;color:#fff!important;grid-row:span 2}${D} .aud-pad .p0{grid-column:span 3}${D} .aud-pad .p3{grid-column:span 2}
${D} button.aud-bx{height:44px;border-radius:13px!important;background:var(--nx-redb)!important;border:1px solid var(--nx-redl)!important;color:var(--nx-red)!important;padding:0 13px;font-size:14.5px;font-weight:700;flex:none;white-space:nowrap}${D} .aud-kd{display:flex;align-items:center;gap:5px;color:var(--nx-ok);font-weight:700;font-size:14px;flex:none}${D} .aud-kd .aud-ur{font-size:17px;color:inherit}
${D} .aud-rks{display:grid;grid-template-columns:repeat(auto-fill,minmax(72px,1fr));gap:9px;padding:3px 2px 6px}${D} .aud-rks button{height:52px;border-radius:14px!important;background:var(--nx-card)!important;border:1px solid var(--nx-bd)!important;display:flex;align-items:center;justify-content:center}
${D} .aud-h .am,${D} .aud-h .gn{font-size:14px;font-weight:700}
${D} .aud-bx .aud-ur{font-size:18px;line-height:1.2}${D} button.aud-bx.w{background:var(--nx-soft2)!important;border-color:var(--nx-bd)!important;color:var(--nx-navy)!important}
${D} .aud-r.no{background:var(--nx-soft2)}${D} .aud-nah{text-align:right}
${D} button.aud-more{width:100%;height:44px;display:flex;align-items:center;justify-content:center;font-size:15px;font-weight:700;color:var(--nx-blue)!important}${D} button.aud-more.rs{height:auto;min-height:46px;flex-direction:column;gap:0;padding:4px 10px}${D} .aud-more.rs>*{color:inherit!important}
${D} .aud-fq{display:flex;flex-direction:column;align-items:flex-end;white-space:nowrap}${D} .aud-fq b{font-size:17px;font-weight:700;line-height:1.25}${D} .aud-fq small{font-size:14px;font-weight:600}
${D} .aud-sh{position:absolute;inset:0;z-index:5;display:flex;flex-direction:column;justify-content:flex-end}${D} .aud-sb2{position:absolute;inset:0;background:rgba(8,16,40,.5)}
${D} .aud-sc{position:relative;width:100%;max-width:760px;margin:0 auto;max-height:86%;background:var(--nx-bg);border-radius:21px 21px 0 0;display:flex;flex-direction:column;overflow:hidden}
${D} .aud-st{display:flex;align-items:center;gap:10px;padding:12px 12px 6px 18px}${D} .aud-st b{flex:1;display:flex;flex-wrap:wrap;align-items:baseline;gap:0 9px;font-size:18px;font-weight:700;line-height:1.3}
${D} button.aud-ib{width:42px;height:42px;border-radius:13px!important;background:var(--nx-soft)!important;color:var(--nx-navy)!important;display:flex;align-items:center;justify-content:center;flex:none}
${D} .aud-sm{overflow-y:auto;padding:4px 12px max(14px,env(safe-area-inset-bottom));display:flex;flex-direction:column;gap:8px}
${D} button.aud-mi2{width:100%;min-height:54px!important;padding:7px 15px;border-radius:15px!important;background:var(--nx-card)!important;border:1px solid var(--nx-line)!important;display:flex;flex-direction:column;justify-content:center;flex:none}${D} .aud-mi2 b{font-size:16px;font-weight:600;display:flex;align-items:center;gap:10px}${D} .aud-mi2.rd b{color:var(--nx-red)}
${D} .aud-p{margin:2px 6px;font-size:15px;line-height:1.45;color:var(--nx-ink)}
${D} .aud-3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px}${D} .aud-3 span{background:var(--nx-card);border:1px solid var(--nx-line);border-radius:14px;padding:7px 10px;display:flex;flex-direction:column}${D} .aud-3 b{font-size:16px;font-weight:700}${D} .aud-3 small{font-size:13px}
@media (max-width:349px){${D} .aud-pill .aud-ur,${D} .aud-pill b{display:none}${D} .aud-pill{padding:0 5px}}
@media (max-height:640px){${D} .aud-cam{height:112px}${D} .aud-ln{top:55px}${D} .aud-nr svg{height:130px;width:auto}}
@media (prefers-reduced-motion:reduce){${D} .aud-cr{animation:none}}`;
  document.head.appendChild(s);
}
