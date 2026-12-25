'use strict';
// hz-card.js v1.2 (1 Dec 2026; v1.0 30 Nov) — 🪪 CARD WALI HAZRI (Blue Khata ki 'Hazri' screen) · 🤳 link selfie · ⚠️ hazri na lagi = warning · 📋 kaam ka reminder
// Malik: "larkon ka card — PC ke camera par scan = hazri · bahar jaye to bhi scan · chhutti ka waqt fix (7 bje), us ke baad scan = chhutti ·
//         pehle jana ho to request WhatsApp par, main reply mein OK · link par selfie = hazri pakki · jo hazri na lagaye us ko WhatsApp, malik / Mubeen ko
//         na bataye to 3 warning ke baad chutti (faisla malik ka) · kaam ka waqt par reminder + link, tasveer AI jaanche, malik ko report".
// Kaise (sab isi file mein; hz-wa.js bulata hai, wa-out.js ka socket / waOut):
//   · card ka QR = "NT1|<code>|<raaz>" — code blueAccess/hzCodes (kabhi nahi badalta), raaz blueAccess/hzCard.m[phone] (malik ki app card banate waqt banaye)
//   · kiosk (app ka 📷) hzScan/<id> {q, at, by, dev, st 'new'} -> yahan faisla -> hazri app ka WAHI bluein (in via card · out · back · co) -> jawab usi doc mein
//     (st ok / x / ask; ask par kiosk wajah chunta hai: st 'go' + w) — PC hazri ke Firebase ko seedha kabhi nahi chhoota
//   · selfie / kaam ki tasveer: hzLink/<token> (public GET — naam ka pehla hissa, qism, waqt; NUMBER NAHI) · token -> phone sirf yahan (hz-tok.json)
//     · larke ka phone hzUp/<token> {im} -> bluein selfie (aamad / chhutti) ya 🤖 Gemini (kaam) -> malik ko WhatsApp (tasveer + AI ki line)
//   · warning: blueAccess/hzWarn {m: {phone: [[din, waqt]]}} — 3 poori = malik ko khabar; app KHUD kisi ko nahi nikalti
//   · aaj ki list (kiosk + app) hzDay/<din> — sirf code, naam, kaam, waqt (number nahi)
// AI: sirf kaam ki tasveer jaanchne mein (Gemini, blueAccess/aiConfig — key kabhi log mein nahi). Hazri / warning / faisla = qaide, AI nahi.
const fs = require('fs'), path = require('path'), crypto = require('crypto');
// v1.14 (22 Dec 2026): 🔕 'in ki hazri nahi lagi' + warning 1/3, 2/3 ki khabar malik ko roz nahi (hz-wa tellDaily — sirf Mubeen); 3/3 (chutti ka faisla) malik ko pehle jaisa.
const VER = '1.16';   // v1.16 (25 Dec 2026): 💵 link wala khata — cash purchase 25 Dec se hamesha payment (app jaisa) · v1.15 (24 Dec 2026, malik: 'mulazim khata se Mubeen kisi ki bhi hazri edit kar sake'): hzCmd 'att' mein 'sf' 1 = mulazim ka hukum -> sirf bharose wale naam (hzSet.ts, na ho = Mubeen) ka mana jata hai; malik ka (bina sf) pehle jaisa · v1.13 (19 Dec 2026, malik: 'hazri check box — tick kar ke Hazri par click, time aaye aur hazri lag jaye · Mubeen bhi laga sakta hai'): hzCmd 'hin' {cs: [codes], mk} -> har larke ki AAJ ki hazri PC ke ABHI ke waqt par (hazri bluein att st in — via blue, 'haath se'); pehle se lagi = nahi chhuti; sirf malik (mk 1) ya bharose wala (hzSet.ts, na ho = Mubeen); larke ko WhatsApp / selfie link NAHI · hzDay.hb = bharose walon ke naam (app check box kis ko dikhaye)   // purana: v1.12 — v1.12 (17 Dec 2026, malik: 'khate wale ko hi mulazim bana do'): hzCmd 'staff' op 'add' {n, p} -> hazri bluein staff add (naya larka, sab wali duty) -> code (hz-wa codesSync) ka ~100 s intezar -> {c, n, had}   // purana: v1.11 (14 Dec 2026, malik: 'jo log bahar hon wo neeche aayein aur un ka time stop watch jaisa chale'): aaj ki list (hzDay) ki bahar wali qatar mein `ot` = bahar jane ka waqt (ms) — card / ijazat ka asal waqt (l.ot), warna hazri app ke record (r.b) ka HH:MM   // purana: v1.10 (14 Dec 2026): outDecided(…, msg) — hz-wa ka ⌛ 10 min khud-cancel kiosk par apni likhai   // v1.9 (14 Dec 2026): publish() aaj ki list hz-wa ke onDay ko bhi deta hai (🖥 hz-bahar — bina login bahar jane ki screen)   // purana v1.8   // v1.8 (9 Dec 2026, malik: 'larkon ko paigham — 9 baje tak dukan pohancho warna shaam ko late · kal late / nahi aaye + time par walon ko shukriya · subah 8 baje'): subahTick — hzSet.sb / sbt (default ON, 08:00), pichhla kaam ka din hazri ke 'month' se (L / A / P), haal blueAccess/hzSb   // v1.7 (9 Dec 2026, malik: 'upar Hazri par click = scan se hazri · Checkout ka button · ek dafa dabaya to chalta rahe'): kiosk ka chuna tareeqa hzScan.m ('in' = sirf hazri, 'co' = seedhi chhutti — jaldi bhi, bina sawal, scan wale ke naam se early:1 okBy) · na ho = purana Auto   // v1.6 (6 Dec 2026): bharose wala scanner (hzSet.ts) = selfie link nahi   // v1.5 (5 Dec 2026): hzCmd 'att' (calendar se hazri) · kaam ka link / ⏳ duty khatam ke baad nahi   // v1.4 (5 Dec 2026, malik: 'tasveerein zyada bhi lag sakein · kaam ki pic malik ko bhejo'): kaam ki tasveerein 5 -> 10 (MAXP)
const MAXP = 10;
// v1.3 (1 Dec 2026, malik: 'kaam wale reminder ki tasveer mein multiple pics lagayi ja sakein · sab larkon ki selfie bhi saath mein aaye · card print par bhi'):
//   · kaam: link se 5 tak tasveerein (hzUp/<token> {im, n} + hzUp/<token>/p/<1..4>) -> Gemini sab ek saath -> hzKaamLog {im, pn} + hzKaamLog/<id>/p/<i>
//     -> malik ko WhatsApp par har tasveer (pehli par AI ki line). Selfie pehle jaisi EK.
//   · picTick: hazri bluein 'pics' -> hzPic/<code> (larke ki profile tasveer, sirf badli) — app ki list / scan / cards / khate / card print.
// v1.2 (1 Dec 2026, malik: 'Cards par larke ka edit / delete — khata bhi saath'): hzCmd a 'staff' {c, op: 'ed', n, r} | {c, op: 'del'} (sirf malik ki app)
//   -> hazri bluein staff (WAHI likhai jo hazri app ka saveStaff / deleteStaff) -> ed: hzCodes.nm taza · del: hzCodes.x[phone] 1 (code kisi aur ko nahi) +
//   hzCard.m[phone] '' (card foran band) + aaj ki list (publish) se bahar. Khata (party.hzc) malik ki APP badalti / hatati hai (baqaya 0 = delete, warna band).
// v1.1 (1 Dec 2026, malik: 'duty ka time + Friday alag + har larke ka apna · jis larke ke paas mobile nahi us ka link kisi aur larke ke phone par ·
//   larkon ke khate + mahine ka calendar · link mein khata ka chip · roti ka waqt WhatsApp se (roti 30) · 5 min pehle yaad · late walon ke code reply · 6 se zyada = ghair zimmedar'):
//   · chhutti ka waqt ab har larke ki DUTY KHATAM (hazri khulasa row.e — Juma ko Juma wali); cfg.co sirf jab duty khatam ka waqt na ho
//   · hzCmd/<id> {a: 'sched' | 'mon', d: JSON, by, st 'new'} (malik ki app) -> hazri bluein sched / month -> st ok | x + r
//   · hzMon/<ym> {d, at, j: JSON {days, cfg, r: {code: {n, r, a, d, t, own}}}, rt: {code: ['DD', …]} (roti se late ke din)} — har 30 min + hukum par. Number NAHI.
//   · blueAccess/hzSet.to {code: code} = us larke ke saare paigham (selfie / kaam / warning / roti) doosre larke ke phone par, upar '👤 Naam ke liye'
//   · hzLink.kh = larke ka khata (party.hzc == code): baqaya + aakhri 30 entries (h.html '📒 Mera khata'), har 10 min taza jab tak link khula · cfg.kh BAND = nahi
//   · 🍽 roti: rotiStart / rotiStop (hz-wa ka 'roti 30' / 'roti band') · khatam se 5 min pehle har larke ko · khatam = malik + Mubeen ko list (reply = late codes, 0 = sab time par)
//     · 20 min jawab nahi = ek yaad · late = larke ko paigham + hzMon.rt (mahine ki ginti) · 7th dafa = 'Ghair zimmedar' (khate par app dikhati hai) + malik ko khabar
const LINK = 'https://samiullah-878.github.io/Noor-traders-/h.html#';
const QR_RE = /^\s*NT1\|(\d{1,3})\|([A-Za-z0-9]{6,20})\s*$/;
const pad2 = n => String(n).padStart(2, '0');
const dayOf = t => `${t.getFullYear()}-${pad2(t.getMonth() + 1)}-${pad2(t.getDate())}`;
const hmOf = t => `${pad2(t.getHours())}:${pad2(t.getMinutes())}`;
const minOf = v => { const m = String(v ?? '').trim().match(/^(\d{1,2})[:.](\d{2})\s*([AaPp])?/); if (!m) return null; let h = Number(m[1]); const ap = (m[3] || '').toUpperCase(); if (ap === 'P' && h < 12) h += 12; if (ap === 'A' && h === 12) h = 0; return h * 60 + Number(m[2]); };
const t12 = v => { const n = typeof v === 'number' ? v : minOf(v); return n == null ? String(v || '') : `${((Math.floor(n / 60) + 11) % 12) + 1}:${pad2(n % 60)} ${n < 720 ? 'am' : 'pm'}`; };
const dur = m => m >= 60 ? `${Math.floor(m / 60)} gh ${m % 60} min` : `${m} min`;
const first = n => String(n || '').trim().split(/\s+/)[0].slice(0, 20);
const toOf = o => { const r = {}; if (o && typeof o === 'object') for (const k of Object.keys(o).slice(0, 80)) { const a = Number(k), b = Number(o[k]); if (a > 0 && b > 0 && a !== b && a < 1000 && b < 1000) r[a] = b; } return r; };
const cfgOf = d => { d = d || {}; return { co: minOf(d.co) != null ? String(d.co) : '19:00', lm: Math.min(240, Math.max(15, Number(d.lm) || 60)), wh: Math.min(10, Math.max(1, Number(d.wh) || 3)),
  sf: d.sf !== false, wa: d.wa !== false, wn: d.wn !== false, sm: Math.min(120, Math.max(10, Number(d.sm) || 30)), to: toOf(d.to), kh: d.kh !== false, ts: Array.isArray(d.ts) ? d.ts.map(x => String(x).toLowerCase().trim()).filter(Boolean).slice(0, 12) : null,
  sb: d.sb !== false, sbt: minOf(d.sbt) != null ? String(d.sbt) : '08:00' }; };
const ROTI_MAX = 6;   // malik: '6 dafa se zyada late = khate par ghair zimmedar'
// 📒 khata (app / kh-wa jaisa hisaab, raqam PAISA): + = hum ne lene hain (larke ke zimme), − = dene hain
const KH_FROM = '2026-09-20', KH_ALWAYS = '2026-12-25', khBill = e => (Array.isArray(e.posBillIds) && e.posBillIds.length > 0) || !!e.posBill;
const khSkip = e => e.purchase === true && e.kind === 'borrow' && !String(e.id || '').startsWith('pos-') && khBill(e);
const khSgn = e => (['credit', 'payment'].includes(e.kind) || (e.kind === 'purchaseCash' && (String(e.date || '') >= KH_ALWAYS || (String(e.date || '') >= KH_FROM && khBill(e))))) ? 1 : ['borrow', 'collection'].includes(e.kind) ? -1 : 0;
const khAsc = x => String(x == null ? '' : x).replace(/[\u0000-\u001f]/g, ' ').replace(/\s+/g, ' ').trim();

// Pure faisla (test ke liye alag): scan par kya karna hai
//   row = hazri khulasa (i aamad, o chhutti, b bahar [[k, waqt, mins (-1 = abhi bahar), wajah]]) · l = PC ki apni taza yaad (row se nayi) · now = minute · co = chhutti ka minute
const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
const pick = (l, row, k) => has(l, k) ? l[k] : row[k];   // l mein null = 'pakka nahi hai' (row purana ho to bhi)
function decide(row, l, now, co) {
  row = row || {}; l = l || {};
  const i = pick(l, row, 'i'), o = pick(l, row, 'o');
  const out = has(l, 'out') ? !!l.out : (row.b || []).some(b => Number(b[2]) < 0);
  if (!i) return 'in';
  if (o) return 'had';
  if (out) return 'back';
  if (now >= co) return 'co';
  return 'ask';
}

function makeCard({ biz, log, put: put0, dir, hz, call, approvers, codesGet, tell, tellDaily = tell, goOut, goBack, reasons, now, onDay }) {
  const BA = biz.collection('blueAccess'), SC = biz.collection('hzScan'), HL = biz.collection('hzLink'), HU = biz.collection('hzUp');
  const HK = biz.collection('hzKaam'), KL = biz.collection('hzKaamLog'), HD = biz.collection('hzDay');
  const HC = biz.collection('hzCmd'), HM = biz.collection('hzMon'), KH = biz.collection('blueKhata');
  // v1.1: 📲 jis larke ke paas mobile nahi — malik ne chuna kis larke ke phone par (hzSet.to {code: code}); har larke wala paigham wahan, upar naam
  async function route(o) {
    try {
      if (!o || o.kind !== 'hz' || !o.to) return o;
      const c = await codesGet(), code = Number(c.m[o.to]); if (!code) return o;
      const tc = cfg.to[code]; if (!tc) return o;
      const p2 = Object.keys(c.m).find(k => Number(c.m[k]) === Number(tc)); if (!p2 || p2 === o.to) return o;
      return { ...o, to: p2, txt: `👤 *${String(c.nm[o.to] || 'Larka')}* (code ${code}) ke liye:\n` + String(o.txt || '') };
    } catch { return o; }
  }
  const put = async (id, o) => put0(id, await route(o));
  const clock = () => (now ? now() : new Date());
  const today = () => dayOf(clock()), nowMin = () => { const t = clock(); return t.getHours() * 60 + t.getMinutes(); };
  let cfg = cfgOf(null), sec = {}, AI = { key: '', model: '' }, kaams = [];
  const tokFile = path.join(dir, 'hz-tok.json'), stFile = path.join(dir, 'hz-card.json');
  let TOK = {}; try { TOK = JSON.parse(fs.readFileSync(tokFile, 'utf8')) || {}; } catch {}
  let ST = null; try { ST = JSON.parse(fs.readFileSync(stFile, 'utf8')); } catch {}
  const st0 = () => { if (!ST || ST.d !== today()) ST = { d: today(), loc: {}, wn: {}, told: {}, kaam: {}, last: {} }; return ST; };
  const stSave = () => { try { fs.writeFileSync(stFile, JSON.stringify(ST)); } catch {} };
  const tokSave = () => { const lim = Date.now() - 2 * 86400000; for (const k of Object.keys(TOK)) if (!(Number(TOK[k].exp) > lim)) delete TOK[k]; try { fs.writeFileSync(tokFile, JSON.stringify(TOK)); } catch {} };
  try { BA.doc('hzSet').onSnapshot(s => { cfg = cfgOf(s.exists ? s.data() : null); }, e => log('⚠️ hzSet: ' + e.message)); } catch {}
  try { BA.doc('hzCard').onSnapshot(s => { const d = (s.exists && s.data()) || {}; sec = d.m && typeof d.m === 'object' ? d.m : {}; }, e => log('⚠️ hzCard: ' + e.message)); } catch {}
  try { BA.doc('aiConfig').onSnapshot(s => { const d = (s.exists && s.data()) || {}; AI = { key: String(d.key || ''), model: String(d.model || '') }; }, () => {}); } catch {}
  try { HK.onSnapshot(s => { kaams = s.docs.map(d => ({ id: d.id, ...(d.data() || {}) })); }, e => log('⚠️ hzKaam: ' + e.message)); } catch {}

  const rowOf = p => { const h = hz(); return h ? (h.rows || []).find(r => String(r.p || '') === p) || null : null; };
  const staffOf = async n => { const c = await codesGet(), p = Object.keys(c.m).find(k => Number(c.m[k]) === Number(n) && !(c.x && c.x[k])); return p ? { phone: p, code: Number(n), name: String(c.nm[p] || p) } : null; };
  const toLarka = async (id, p, txt, extra) => { if (!cfg.wa || !p) return; await put(id, { to: p, kind: 'hz', txt, ...(extra || {}) }); };
  const coOf = r => minOf(r && r.e) ?? minOf(cfg.co) ?? 19 * 60;   // v1.1: chhutti = us larke ki duty khatam (Juma ko Juma wali)

  // ---------- 🔗 bina-login link ----------
  async function linkMake(st, w, extra) {
    const tok = crypto.randomBytes(24).toString('base64').replace(/[^A-Za-z0-9]/g, '').slice(0, 32);
    const exp = Date.now() + (w === 't' ? 3 * 3600000 : cfg.sm * 60000);
    TOK[tok] = { p: st.phone, c: st.code, n: st.name, d: today(), w, exp, ...(extra || {}) }; tokSave();
    let kh = null; try { kh = await khSnap(st.code); } catch (e) { log('⚠️ hz khata: ' + e.message); }
    await HL.doc(tok).set({ k: w === 't' ? 't' : 's', w, n: first(st.name), t: String((extra && extra.t) || '').slice(0, 80), exp, st: 'open', at: Date.now(), ...(kh ? { kh } : {}) });
    if (kh) KHL.set(tok, kh);
    return LINK + tok;
  }
  // ---------- 📒 link mein larke ka khata (sirf jis ka khata jura ho · cfg.kh) ----------
  const KHL = new Map();   // token -> aakhri likha khata (har 10 min sirf badla ho to)
  async function khSnap(code) {
    if (!cfg.kh || !code) return null;
    const q = await KH.where('hzc', '==', Number(code)).limit(5).get();
    const p = q.docs.map(x => ({ ...(x.data() || {}), id: x.id })).find(x => x.type === 'party' && !x.deleted); if (!p) return null;
    const E = (await KH.where('partyId', '==', p.id).get()).docs.map(x => ({ ...(x.data() || {}), id: x.id })).filter(e => e.type === 'entry' && !e.deleted && !khSkip(e));
    E.sort((a, b) => String(a.date || '').localeCompare(String(b.date || '')) || (Number(a.createdAt) || 0) - (Number(b.createdAt) || 0));
    let bal = Number(p.opening) || 0; const L = [];
    for (const e of E) { const s = khSgn(e), a = Number(e.amount) || 0; bal += s * a; if (s) L.push([String(e.date || '').slice(0, 10), khAsc(e.note).slice(0, 60), a, s, bal]); }
    return JSON.stringify({ n: String(p.name || '').slice(0, 40), b: bal, op: Number(p.opening) || 0, e: L.slice(-30).reverse(), at: Date.now() });
  }
  let khAt = 0;
  async function khRefresh() {
    if (Date.now() - khAt < 10 * 60000) return; khAt = Date.now();
    const tn = Date.now();
    for (const tok of Object.keys(TOK)) {
      const t = TOK[tok]; if (!(Number(t.exp) > tn)) { KHL.delete(tok); continue; }
      let kh = null; try { kh = await khSnap(t.c); } catch (e) { log('⚠️ hz khata: ' + e.message); continue; }
      const old = KHL.get(tok) || '', strip = j => String(j || '').replace(/,"at":\d+\}$/, '}');
      if (strip(old) === strip(kh || '')) continue;
      KHL.set(tok, kh || '');
      await HL.doc(tok).set({ kh: kh || '' }, { merge: true }).catch(e => log('⚠️ hz khata likhna: ' + e.message));
    }
  }

  // ---------- 🪪 scan ----------
  const busy = new Set(), did = new Map();   // did = '<id>|<st>' pehle ho chuka (poll ki purani copy dobara na chalaye)
  const didOnce = k => { if (did.has(k)) return false; did.set(k, Date.now()); if (did.size > 600) did.delete(did.keys().next().value); return true; };
  const res = (ref, o) => ref.set({ ...o, done: Date.now() }, { merge: true }).catch(e => log('⚠️ hzScan jawab: ' + e.message));
  async function scanOne(doc) {
    const id = doc.id, d = doc.data() || {};
    if (busy.has(id) || !['new', 'go'].includes(d.st) || did.has(`${id}|${d.st}|${d.w || ''}`)) return; busy.add(id);
    didOnce(`${id}|${d.st}|${d.w || ''}`);
    try {
      if (d.st === 'go') return await scanGo(doc.ref, d);
      if (d.st !== 'new') return;
      if (Date.now() - Number(d.at) > 10 * 60000) return res(doc.ref, { st: 'x', k: 'err', r: '⌛ Purana scan — dobara scan karein' });
      const m = String(d.q || '').match(QR_RE);
      if (!m) return res(doc.ref, { st: 'x', k: 'err', r: '✕ Yeh Noor Traders ka card nahi' });
      const st = await staffOf(m[1]);
      if (!st) return res(doc.ref, { st: 'x', k: 'err', r: `✕ Code ${m[1]} kisi larke ka nahi` });
      if (!sec[st.phone] || String(sec[st.phone]) !== m[2]) return res(doc.ref, { st: 'x', k: 'err', c: st.code, n: st.name, r: '✕ Card purana / ghalat — malik se naya card lein' });
      const S = st0(), last = Number(S.last[st.phone]) || 0, tn = clock().getTime();
      if (tn - last >= 0 && tn - last < 45000) return res(doc.ref, { st: 'x', k: 'dup', c: st.code, n: st.name, r: '⏱ Abhi scan hua tha — ruk jao' });
      S.last[st.phone] = tn; stSave();
      await act(doc.ref, st, d, 0);
    } catch (e) { log('⚠️ hz scan: ' + e.message); res(doc.ref, { st: 'x', k: 'err', r: '⚠️ ' + String(e.message || e).slice(0, 80) }); }
    finally { busy.delete(id); }
  }
  // v1.6: ✅ bharose wala scanner (hzSet.ts = app login ke naam; na likha ho = Mubeen) — us ke scan par selfie link nahi, hazri seedhi pakki
  const trusted = by => { const b = String(by || '').toLowerCase().trim(); return !!b && (cfg.ts ? cfg.ts.includes(b) : /mubeen/.test(b)); };
  async function act(ref, st, d, depth) {
    const tr = trusted(d.by);
    const S = st0(), l = S.loc[st.phone] || (S.loc[st.phone] = {}), by = String(d.by || 'Card').slice(0, 30), base = { c: st.code, n: st.name };
    const row0 = rowOf(st.phone), what = decide(row0, l, nowMin(), coOf(row0));
    if (depth > 3) return res(ref, { ...base, st: 'x', k: 'err', r: '⚠️ Samajh nahi aaya — dobara scan karein' });
    // v1.7: kiosk ka chuna tareeqa (hzScan.m) — 'in' = sirf hazri, 'co' = seedhi chhutti (jaldi ho tab bhi, sawal nahi)
    const m = d.m === 'in' || d.m === 'co' ? d.m : '';
    if (m === 'in' && what !== 'in') return res(ref, { ...base, st: 'x', k: 'had', r: '✅ Hazri pehle se lagi' + ((x) => x && minOf(x) != null ? ' — ' + t12(x) : '')(pick(l, row0 || {}, 'i')), s: 'kuch nahi badla' });
    if (m === 'co' && what === 'in') return res(ref, { ...base, st: 'x', k: 'err', r: '✕ Aaj hazri hi nahi lagi', s: 'pehle ✅ Hazri chun kar scan karein' });
    if (m === 'co' && (what === 'ask' || what === 'back')) {
      const r = await call({ a: 'co', phone: st.phone, by: 'Card · ' + by, early: 1, okBy: by });
      if (!r.ok && r.err === 'had') { l.o = String(r.t || 'had'); stSave(); return res(ref, { ...base, st: 'x', k: 'had', r: `🏠 Aaj ki chhutti pehle ho chuki — ${t12(r.t)}` }); }
      if (!r.ok && r.err === 'noin') { l.i = null; stSave(); return res(ref, { ...base, st: 'x', k: 'err', r: '✕ Aaj hazri hi nahi lagi', s: 'pehle ✅ Hazri chun kar scan karein' }); }
      if (!r.ok) return res(ref, { ...base, st: 'x', k: 'err', r: '⚠️ ' + errTxt(r.err) });
      l.o = String(r.t); l.out = null; l.ot = null; if (tr) l.of = 1; stSave(); pubSoon();
      await res(ref, { ...base, st: 'ok', k: 'co', r: `🏠 Chhutti — ${t12(r.t)}`, s: `jaldi (duty ${t12(coOf(row0))} tak) · ${by}` + (r.in ? ` · aaye the ${t12(r.in)}` : '') });
      const link = cfg.sf && !tr ? await linkMake(st, 'o') : '';
      await toLarka(`hzc-o-${today()}-${st.phone.slice(-6)}`, st.phone, `🏠 *${st.name}* — chhutti ${t12(r.t)}. Khuda hafiz.` + (link ? `\n\n🤳 Chhutti ki selfie (${cfg.sm} min mein):\n${link}` : ''));
      return;
    }
    if (what === 'in') {
      const r = await call({ a: 'in', phones: [st.phone], by: 'Card · ' + by, via: 'card' });
      if (!r.ok) return res(ref, { ...base, st: 'x', k: 'err', r: '⚠️ ' + errTxt(r.err) });
      const x = (r.res || [])[0] || {};
      if (x.st === 'had') { l.i = String(x.t || 'had'); stSave(); return act(ref, st, d, depth + 1); }
      if (x.st !== 'ok') return res(ref, { ...base, st: 'x', k: 'err', r: '✕ Hazri app mein yeh larka chalu nahi' });
      l.i = String(x.t); if (tr) l.sf = 1; stSave(); pubSoon();
      const late = Number(x.late) || 0;
      await res(ref, { ...base, st: 'ok', k: 'in', r: `✅ Hazri lagi — ${t12(x.t)}`, s: (late > 0 ? `${dur(late)} late` : 'waqt par') + (tr ? ' · pakki' : '') });
      const link = cfg.sf && !tr ? await linkMake(st, 'i') : '';
      await toLarka(`hzc-i-${today()}-${st.phone.slice(-6)}`, st.phone, `✅ *${st.name}* — hazri lagi ${t12(x.t)}${late > 0 ? ' (' + dur(late) + ' late)' : ''}.` + (link ? `\n\n🤳 Hazri PAKKI karne ke liye ${cfg.sm} min mein selfie lagayein (camera khulega):\n${link}` : ''));
      return;
    }
    if (what === 'had') return res(ref, { ...base, st: 'x', k: 'had', r: `🏠 Aaj ki chhutti pehle ho chuki — ${t12(pick(l, rowOf(st.phone) || {}, 'o'))}` });
    if (what === 'back') {
      let txt = '';
      const r = await goBack(st, { by: 'Card · ' + by, wid: ref.id, card: true, reply: t => { txt = t; } });
      if (r === null) { l.out = null; l.ot = null; stSave(); return act(ref, st, d, depth + 1); }
      l.out = null; l.ot = null; stSave(); pubSoon();
      await res(ref, { ...base, st: 'ok', k: 'back', r: '↩️ Wapas aa gaye', s: String(txt || '').replace(/^[^\w]*\s*/, '').slice(0, 90) });
      return;
    }
    if (what === 'co') {
      const r = await call({ a: 'co', phone: st.phone, by: 'Card · ' + by });
      if (!r.ok && r.err === 'had') { l.o = String(r.t || 'had'); stSave(); return res(ref, { ...base, st: 'x', k: 'had', r: `🏠 Aaj ki chhutti pehle ho chuki — ${t12(r.t)}` }); }
      if (!r.ok && r.err === 'noin') { l.i = null; stSave(); return act(ref, st, d, depth + 1); }
      if (!r.ok) return res(ref, { ...base, st: 'x', k: 'err', r: '⚠️ ' + errTxt(r.err) });
      l.o = String(r.t); if (tr) l.of = 1; stSave(); pubSoon();
      await res(ref, { ...base, st: 'ok', k: 'co', r: `🏠 Chhutti — ${t12(r.t)}`, s: r.in ? `aaye the ${t12(r.in)}` : '' });
      const link = cfg.sf && !tr ? await linkMake(st, 'o') : '';
      await toLarka(`hzc-o-${today()}-${st.phone.slice(-6)}`, st.phone, `🏠 *${st.name}* — chhutti ${t12(r.t)}. Khuda hafiz.` + (link ? `\n\n🤳 Chhutti ki selfie (${cfg.sm} min mein):\n${link}` : ''));
      return;
    }
    // ask: bahar jana hai ya jaldi ghar?
    const o = reasons.map((x, i) => [String(i), x[0]]).concat([['home', '🏠 Ghar (jaldi chhutti)']]);
    return res(ref, { ...base, st: 'ask', k: 'ask', r: '🚶 Kahan ja rahe ho?', s: `chhutti ${t12(coOf(row0))} par`, o: JSON.stringify(o) });
  }
  async function scanGo(ref, d) {
    const st = await staffOf(Number(d.c)); if (!st) return res(ref, { st: 'x', k: 'err', r: '✕ Larka nahi mila' });
    const S = st0(), l = S.loc[st.phone] || (S.loc[st.phone] = {}), by = String(d.by || 'Card').slice(0, 30), base = { c: st.code, n: st.name }, w = String(d.w || '');
    if (Date.now() - Number(d.done || d.at) > 5 * 60000) return res(ref, { ...base, st: 'x', k: 'err', r: '⌛ Der ho gayi — dobara scan karein' });
    if (w === 'home') return homeAsk(ref, st, by);
    const ri = Number(w); if (!(ri >= 0 && ri < reasons.length)) return res(ref, { ...base, st: 'x', k: 'err', r: '✕ Ghalat chunao' });
    let txt = '';
    await goOut(st, ri, { by: 'Card · ' + by, wid: ref.id, card: true, sid: ref.id, reply: t => { txt = t; } });
    const ok = /^✅/.test(txt), wait = /^⏳/.test(txt), was = /pehle se BAHAR/.test(txt);
    if (ok || was) { l.out = reasons[ri][0]; if (ok) l.ot = Date.now(); stSave(); pubSoon(); }   // v1.11: ot = bahar jane ka waqt (stop watch)
    await res(ref, { ...base, st: ok || was ? 'ok' : wait ? 'wait' : 'x', k: wait ? 'wait' : 'out', r: ok ? `🚶 Bahar — ${reasons[ri][0]}` : wait ? '⏳ Malik / Mubeen se ijazat maangi' : was ? '🚶 Pehle se bahar likha hai' : '⚠️ Nahi hua', s: String(txt || '').split('\n')[0].replace(/^[^\w]*\s*/, '').slice(0, 90) });
    if (wait) await toLarka(`hzc-w-${ref.id}`, st.phone, `⏳ *${st.name}* — ${reasons[ri][0]} ke liye ijazat maangi hai. Jawab yahin WhatsApp par aayega.`);
  }
  async function homeAsk(ref, st, by) {
    const base = { c: st.code, n: st.name };
    await res(ref, { ...base, st: 'wait', k: 'home', r: '⏳ Jaldi chhutti — malik / Mubeen se poocha', s: 'jawab WhatsApp par aayega' });
    await tell(`hzh-${ref.id}`, `🏠 ${st.code} ${st.name} JALDI GHAR jana chahta hai — abhi ${t12(nowMin())}, chhutti ka waqt ${t12(coOf(rowOf(st.phone)))}.\n\nIS paigham par reply karein:\n1 = haan (ja sakta hai)\n2 = nahi`, { he: st.phone, hc: st.code, hn: st.name, hs: ref.id });
    await toLarka(`hzc-h-${ref.id}`, st.phone, `⏳ *${st.name}* — jaldi chhutti ki ijazat maangi hai. Jawab yahin WhatsApp par aayega. Tab tak dukan par rahein.`);
  }
  // malik / Mubeen ka jawab (hz-wa decide se) — text wapas (jawab dene wale ke liye)
  async function homeDecide(job, yes, me) {
    const st = { phone: String(job.he), code: job.hc, name: String(job.hn || '') }, tag = `${st.code} ${st.name}`.trim();
    const sref = job.hs ? SC.doc(String(job.hs)) : null;
    if (!yes) {
      if (sref) await res(sref, { st: 'x', k: 'home', r: `🚫 ${me.n} ne jaldi chhutti ki ijazat nahi di` });
      await toLarka(`hzc-hn-${job.hs || Date.now()}`, st.phone, `🚫 *${st.name}* — ${me.n} ne jaldi chhutti ki ijazat nahi di.`);
      return `🚫 ${tag} ko jaldi chhutti se mana kar diya.`;
    }
    const r = await call({ a: 'co', phone: st.phone, by: 'Card · ' + me.n, early: 1, okBy: me.n });
    if (!r.ok && r.err === 'had') return `ℹ️ ${tag} ki chhutti pehle ho chuki (${t12(r.t)}).`;
    if (!r.ok) return '⚠️ ' + errTxt(r.err);
    const S = st0(); (S.loc[st.phone] || (S.loc[st.phone] = {})).o = String(r.t); stSave(); pubSoon();
    if (sref) await res(sref, { st: 'ok', k: 'co', r: `🏠 Ijazat mili (${me.n}) — chhutti ${t12(r.t)}` });
    const link = cfg.sf ? await linkMake(st, 'o') : '';
    await toLarka(`hzc-hy-${job.hs || Date.now()}`, st.phone, `✅ *${st.name}* — ${me.n} ne ijazat de di, ja sakte ho. Chhutti ${t12(r.t)}.` + (link ? `\n\n🤳 Chhutti ki selfie (${cfg.sm} min mein):\n${link}` : ''));
    return `✅ ${tag} ko jaldi chhutti de di (${t12(r.t)}).`;
  }
  // card se bahar ki request par malik ka faisla (hz-wa decide) -> kiosk ka doc + larka
  async function outDecided(job, okd, me, msg) {
    if (job.hs) await res(SC.doc(String(job.hs)), okd ? { st: 'ok', k: 'out', r: `🚶 Ijazat mili (${me.n}) — ${job.hr || 'bahar'}` } : { st: 'x', k: 'out', r: msg ? String(msg) : `🚫 ${me.n} ne bahar jane ki ijazat nahi di` });
    if (okd && job.hp) { const S = st0(); const L0 = S.loc[String(job.hp)] || (S.loc[String(job.hp)] = {}); L0.out = String(job.hr || 'bahar'); L0.ot = Date.now(); stSave(); pubSoon(); }
  }
  const errTxt = e => e === 'nokey' ? 'Hazri app abhi juri nahi (Blue Khata → Reports → "Hazri app jorein").' : e === 'key' ? 'Hazri app ki chaabi ghalat — dobara jorein.' : e === 'staff' ? 'Yeh larka hazri app mein nahi.' : String(e || 'masla').slice(0, 60);

  // ---------- 🤳 link se tasveer ----------
  const upBusy = new Set();
  async function upOne(doc) {
    const tok = doc.id; if (upBusy.has(tok) || did.has('up|' + tok)) return; upBusy.add(tok); didOnce('up|' + tok);
    try {
      const x = doc.data() || {}, t = TOK[tok], im = String(x.im || '');
      const lref = HL.doc(tok); let subs = [];
      if (!t) { await lref.set({ st: 'lost' }, { merge: true }).catch(() => {}); try { for (const d of (await doc.ref.collection('p').get()).docs) await d.ref.delete(); } catch {} await doc.ref.delete().catch(() => {}); log('⚠️ hz tasveer: token PC ko yaad nahi'); return; }
      const st = { phone: t.p, code: t.c, name: t.n };
      if (t.w === 'i' || t.w === 'o') {
        const r = await call({ a: 'selfie', phone: t.p, img: im, w: t.w, d: t.d });
        if (r.ok) {
          await lref.set({ st: 'done', got: Date.now() }, { merge: true });
          const S = st0(); if (t.d === S.d) { const l = S.loc[t.p] || (S.loc[t.p] = {}); if (t.w === 'i') l.sf = 1; else l.of = 1; stSave(); pubSoon(); }
          await toLarka(`hzc-sf-${tok.slice(0, 12)}`, t.p, `✅ *${t.n}* — selfie mil gayi, ${t.w === 'i' ? 'hazri' : 'chhutti'} PAKKI.`);
        } else { await lref.set({ st: 'err', err: String(r.err || '') }, { merge: true }); log('⚠️ hz selfie: ' + r.err); await toLarka(`hzc-sx-${tok.slice(0, 12)}`, t.p, `⚠️ *${t.n}* — selfie nahi lagi (${errTxt(r.err)}). Malik / Mubeen ko batayein.`); }
      } else if (t.w === 't') {
        // v1.3: kai tasveerein — pehli hzUp/<token> {im, n}, baqi hzUp/<token>/p/<1..4> (link ne PEHLE likhi thin)
        const n = Math.max(1, Math.min(MAXP, Number(x.n) || 1)), ims = [im];
        if (n > 1) { try { const ps = await doc.ref.collection('p').get(), m = new Map(ps.docs.map(d => [d.id, String((d.data() || {}).im || '')])); subs = ps.docs;
          for (let i = 1; i < n; i++) { const s = m.get(String(i)); if (s && /^data:image\//.test(s)) ims.push(s); } } catch (e) { log('⚠️ hz tasveerein: ' + e.message); } }
        await lref.set({ st: 'done', got: Date.now() }, { merge: true });
        const k = kaams.find(q => q.id === t.kid) || { t: t.t || 'kaam' };
        let ai = null; try { ai = await aiCheck(ims, k); } catch (e) { ai = { ok: null, why: 'AI nahi chala: ' + String(e.message || e).slice(0, 60) }; }
        const lid = `${t.kid}_${t.c}_${t.d}`;
        await KL.doc(lid).set({ kid: String(t.kid || ''), c: t.c, n: t.n, t: String(k.t || t.t || ''), d: t.d, st: 'got', got: Date.now(), ok: ai ? ai.ok : null, why: ai ? String(ai.why || '').slice(0, 200) : '', im: im.length <= 400000 ? im : '', pn: ims.length }, { merge: true });
        for (let i = 1; i < MAXP; i++) { const pr = KL.doc(lid).collection('p').doc(String(i)); if (i < ims.length && ims[i].length <= 400000) await pr.set({ im: ims[i], at: Date.now() }); else await pr.delete().catch(() => {}); }
        const S = st0(), kk = `${t.kid}|${t.c}`; if (S.kaam[kk]) { S.kaam[kk].g = Date.now(); stSave(); }
        const ap = await approvers(), mk = ap[0];
        const line = ai && ai.ok === true ? `🤖 AI: ✅ kaam hua lagta hai — ${ai.why}` : ai && ai.ok === false ? `🤖 AI: ❓ shak — ${ai.why}` : `🤖 ${ai ? ai.why : 'AI nahi chala'}`;
        const bufOf = s => /^data:image\/jpeg;base64,/.test(s) ? Buffer.from(s.split(',')[1], 'base64') : null, wid = `hzk-${lid.replace(/[^A-Za-z0-9_-]/g, '').slice(0, 80)}`;
        if (mk) for (let i = 0; i < ims.length; i++) { const buf = bufOf(ims[i]);
          await put(i ? `${wid}-${i}` : wid, { to: mk.p, nm: mk.n, kind: 'rem', txt: i ? `📋 ${st.code} ${st.name} — tasveer ${i + 1}/${ims.length}` : `📋 ${st.code} ${st.name} — *${k.t || t.t}*${ims.length > 1 ? ` (${ims.length} tasveerein)` : ''}\n${line}`, ...(buf && buf.length < 600000 ? { im: buf } : {}) }); }
        await toLarka(`hzc-kt-${tok.slice(0, 12)}`, t.p, `✅ *${t.n}* — "${k.t || t.t}" ki ${ims.length > 1 ? ims.length + ' tasveerein' : 'tasveer'} mil gayi. Shukria.`);
      }
      delete TOK[tok]; tokSave();
      for (const d of subs) await d.ref.delete().catch(() => {});
      await doc.ref.delete().catch(() => {});
    } catch (e) { log('⚠️ hz tasveer: ' + e.message); }
    finally { upBusy.delete(tok); }
  }
  // 🤖 Gemini — sirf kaam ki tasveer (ginti-cam jaisa: model list se agla)
  const DEAD = new Set(); let GOOD = '';
  async function models() {
    try { const r = await fetch('https://generativelanguage.googleapis.com/v1beta/models?pageSize=200', { headers: { 'x-goog-api-key': AI.key } }); const j = await r.json().catch(() => ({})); if (!r.ok) return [];
      const names = (j.models || []).filter(m => (m.supportedGenerationMethods || []).includes('generateContent')).map(m => String(m.name || '').replace(/^models\//, '')).filter(n => /flash/.test(n) && !/(lite|tts|image|live|audio|embedding|preview|exp)/.test(n));
      const ver = n => Number((String(n).match(/gemini-(\d+(?:\.\d+)?)/) || [])[1] || 0); return names.sort((a, b) => ver(b) - ver(a)); } catch { return []; }
  }
  async function gemini(parts) {
    const tryOne = async mdl => {
      const ac = new AbortController(), tm = setTimeout(() => ac.abort(), 45000);
      try { const r = await fetch('https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(mdl) + ':generateContent', { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': AI.key }, signal: ac.signal, body: JSON.stringify({ contents: [{ role: 'user', parts }], generationConfig: { temperature: 0, responseMimeType: 'application/json' } }) });
        const j = await r.json().catch(() => ({})); if (!r.ok) throw Object.assign(Error('AI ' + r.status), { code: r.status });
        const c = j.candidates && j.candidates[0]; return ((c && c.content && c.content.parts) || []).filter(p => !p.thought).map(p => p.text || '').join(''); }
      finally { clearTimeout(tm); }
    };
    const list = [...new Set([AI.model, GOOD].filter(Boolean))].filter(m => !DEAD.has(m));
    for (const m of list) { try { const o = await tryOne(m); GOOD = m; return o; } catch (e) { if (e.code === 404) DEAD.add(m); if (e.code === 401 || e.code === 403) throw Error('AI key ghalat / band'); } }
    for (const m of (await models()).slice(0, 3)) { if (DEAD.has(m) || list.includes(m)) continue; try { const o = await tryOne(m); GOOD = m; return o; } catch (e) { if (e.code === 404) DEAD.add(m); } }
    throw Error('AI model nahi chala');
  }
  async function aiCheck(ims, k) {   // v1.3: ek ya kai tasveerein (sab EK sawal mein)
    if (!AI.key) return { ok: null, why: 'AI key nahi (Settings → AI)' };
    const parts = (Array.isArray(ims) ? ims : [ims]).map(s => String(s).match(/^data:(image\/[a-z]+);base64,(.+)$/)).filter(Boolean).slice(0, MAXP).map(m => ({ inline_data: { mime_type: m[1], data: m[2] } }));
    if (!parts.length) return { ok: null, why: 'tasveer nahi' };
    const many = parts.length > 1;
    const q = `Yeh ${many ? parts.length + ' tasveerein' : 'tasveer'} ek dukan (Noor Traders) ke mulazim ne bheji ${many ? 'hain (ek hi kaam ke alag hisse / alag rukh)' : 'hai'}. Us ko diya gaya kaam: "${String(k.t || '').slice(0, 120)}".` + (k.ai ? ` Tasveer mein yeh nazar aana chahiye: "${String(k.ai).slice(0, 200)}".` : '') +
      ` Kya ${many ? 'sab tasveeron ko mila kar' : 'tasveer se'} lagta hai ke yeh kaam hua hai? Sirf JSON do: {"ok": true | false | null, "why": "Roman Urdu mein ek chhoti line (Latin harf, Urdu / Hindi script nahi)"}. null = tasveer saaf nahi / samajh nahi aayi.`;
    const out = await gemini([{ text: q }, ...parts]);
    let j = null; try { j = JSON.parse(String(out).replace(/^```(json)?|```$/g, '').trim()); } catch {}
    if (!j || typeof j !== 'object') return { ok: null, why: String(out || '').slice(0, 120) };
    const ok = j.ok === true ? true : j.ok === false ? false : null, why = String(Array.isArray(j.why) ? j.why.join(' ') : j.why || '').slice(0, 160);
    return { ok, why };
  }

  // ---------- ⚠️ hazri na lagi / 📋 kaam / aaj ki list (har 30 s, hz-wa tick se) ----------
  let pubT = null, pubLast = '';
  const hmMs = s => { const m = /^(\d{1,2}):(\d{2})/.exec(String(s || '')); if (!m) return 0; const d = new Date(); d.setHours(Number(m[1]), Number(m[2]), 0, 0); const t = d.getTime(); return t > Date.now() + 60000 ? 0 : t; };   // v1.11: hazri ka 'HH:MM' -> aaj ka ms
  const pubSoon = () => { clearTimeout(pubT); pubT = setTimeout(() => publish().catch(e => log('⚠️ hzDay: ' + e.message)), 1200); };
  async function publish() {
    const h = hz(), S = st0(), c = await codesGet(), W = await warnGet();
    const R = h ? (h.rows || []) : [];
    const rows = R.filter(r => r.p && c.m[r.p] && !(c.x && c.x[r.p])).map(r => {   // v1.2: hataya larka nahi
      const l = S.loc[r.p] || {}, out = Object.prototype.hasOwnProperty.call(l, 'out') ? l.out : ((r.b || []).find(b => Number(b[2]) < 0) || [])[3];
      const o = { c: Number(c.m[r.p]), n: String(r.n || '').slice(0, 40), r: String(r.r || '').slice(0, 24) };
      const i = pick(l, r, 'i'), oo = pick(l, r, 'o'); if (i) o.i = String(i).slice(0, 5); if (oo) o.o = String(oo).slice(0, 5);
      if (out) { o.out = String(out === true ? 'bahar' : out).slice(0, 20);
        const bo = (r.b || []).filter(b => Number(b[2]) < 0).pop(), ot = l.out && Number(l.ot) > 0 ? Number(l.ot) : bo ? hmMs(bo[1]) : 0; if (ot) o.ot = ot; }   // v1.11: bahar kab gaya (🖥 screen ka stop watch)
      if (r.l) o.l = Number(r.l) || 0; if (r.lv) o.lv = r.lv; if (r.off) o.off = 1; if (l.sf || r.sf) o.sf = 1; if (l.of || r.of) o.of = 1;
      if (r.v) o.v = r.v; if (r.e) o.e = String(r.e).slice(0, 5); if (S.wn[r.p]) o.w1 = 1; if (S.told[r.p]) o.tb = String(S.told[r.p]).slice(0, 20);
      const wn = (W[r.p] || []).length; if (wn) o.wn = wn;
      if (r.q) o.q = 1; return o; }).sort((a, b) => a.c - b.c);
    const doc = { d: today(), at: Date.now(), co: cfg.co, sf: cfg.sf ? 1 : 0, closed: h && h.closed ? 1 : 0, hzAt: h ? Number(h.at) || 0 : 0, rows, ver: VER, hb: cfg.ts ? cfg.ts.slice(0, 12) : null };
    if (typeof onDay === 'function') { try { onDay(doc); } catch (e) { log('⚠️ hz onDay: ' + e.message); } }   // v1.9: 🖥 bahar screen (hz-bahar) ko aaj ki list
    const sig = JSON.stringify({ ...doc, at: Math.floor(Date.now() / 300000) }); if (sig === pubLast) return; pubLast = sig;   // badla ho ya 5 min = likho (app 'PC chup' pehchane)
    await HD.doc(doc.d).set(doc);
  }
  async function warnGet() { try { const s = await BA.doc('hzWarn').get(), d = (s.exists && s.data()) || {}; return d.m && typeof d.m === 'object' ? d.m : {}; } catch { return {}; } }
  async function warnAdd(p, day) {
    const ref = BA.doc('hzWarn'); let n = 0;
    await biz.firestore.runTransaction(async tx => {
      const s = await tx.get(ref), d = (s.exists && s.data()) || {}, m = d.m && typeof d.m === 'object' ? { ...d.m } : {};
      const L = Array.isArray(m[p]) ? m[p].filter(x => typeof x === 'string') : [];
      if (!L.includes(day)) L.push(day); m[p] = L.slice(-20); n = m[p].length;
      tx.set(ref, { m, at: Date.now() });
    });
    return n;
  }
  async function warnDrop(p, day) {
    const ref = BA.doc('hzWarn'); let had = false;
    await biz.firestore.runTransaction(async tx => {
      const s = await tx.get(ref), d = (s.exists && s.data()) || {}, m = d.m && typeof d.m === 'object' ? { ...d.m } : {};
      const L = Array.isArray(m[p]) ? m[p] : []; had = L.includes(day); if (!had) return;
      m[p] = L.filter(x => x !== day); if (!m[p].length) delete m[p];
      tx.set(ref, { m, at: Date.now() });
    });
    return had;
  }
  // 'bataya 3 7' (malik / Mubeen) -> aaj in ki warning nahi
  async function told(nums, by) {
    const S = st0(), L = [];
    for (const n of nums) { const st = await staffOf(n); if (!st) { L.push(`✕ code ${n} nahi mila`); continue; }
      S.told[st.phone] = by || 'malik'; let dropped = false; try { dropped = await warnDrop(st.phone, S.d); } catch (e) { log('⚠️ hzWarn: ' + e.message); }
      L.push(`👍 ${st.code} ${st.name} — aaj warning nahi${dropped ? ' (lagi hui warning hata di)' : ''}`); }
    stSave(); pubSoon(); return L.join('\n');
  }
  async function tick() {
    const h = hz(), S = st0(), t = nowMin(), c = await codesGet();
    // ⚠️ hazri na lagi
    if (cfg.wn && h && !h.closed) {
      const fresh = [], warned = [];
      for (const r of (h.rows || [])) {
        if (!r.p || !c.m[r.p] || r.lv === 'f' || r.off) continue;
        const l = S.loc[r.p] || {}; if (pick(l, r, 'i')) continue;
        const s = minOf(r.s) ?? 9 * 60, code = Number(c.m[r.p]), name = String(r.n || c.nm[r.p] || r.p);
        if (!S.wn[r.p] && t >= s + cfg.lm && t < s + cfg.lm + 120) {
          S.wn[r.p] = 1; stSave(); fresh.push(`${code} ${name} (duty ${t12(s)})`);
          await toLarka(`hzc-wn1-${S.d}-${r.p.slice(-6)}`, r.p, `⚠️ *${name}* — aaj aap ki hazri nahi lagi (duty ${t12(s)} se).\n\nDukan par ho to card scan karein. Nahi aa sakte to *Malik ya Mubeen ko SMS / call* kar ke batayein — warna warning lagegi.`);
        } else if (S.wn[r.p] === 1 && !S.told[r.p] && t >= s + cfg.lm + cfg.wh * 60) {
          S.wn[r.p] = 2; stSave();
          let n = 0; try { n = await warnAdd(r.p, S.d); } catch (e) { log('⚠️ hzWarn: ' + e.message); continue; }
          warned.push([code, name, n]);
          await toLarka(`hzc-wn2-${S.d}-${r.p.slice(-6)}`, r.p, `⚠️ *Warning ${n}/3* — ${name}, aaj na hazri lagi na aap ne Malik / Mubeen ko bataya.` + (n >= 3 ? '\nTeen warning poori — faisla malik karenge.' : ''));
        }
      }
      if (fresh.length) await tellDaily(`hzwn-${S.d}-${t}`, `⚠️ In ki hazri nahi lagi (larke ko WhatsApp chala gaya):\n` + fresh.join('\n') + `\n\nJis ne aap ko SMS / call kar ke bata diya ho us ka code likhein, jaise:\n*bataya 3 7*`);
      for (const [code, name, n] of warned) await (n >= 3 ? tell : tellDaily)(`hzwx-${S.d}-${code}`, n >= 3 ? `🚨 ${code} ${name} ki *3 warning* poori (aaj bhi na hazri, na bataya).\nChutti ka faisla aap ka — app khud kuch nahi karti.\nWarning saaf: Blue Khata → 👥 Hazri ⋮ → ⚠️ Warnings.` : `⚠️ ${code} ${name} ko warning ${n}/3 (aaj na hazri lagi, na bataya).`);
      if (fresh.length || warned.length) pubSoon();
    }
    // 📋 kaam ka waqt
    const d = today();
    for (const k of kaams) {
      if (k.on === false || !Array.isArray(k.cs) || !k.cs.length) continue;
      if (k.r !== 'roz' && String(k.d || '') !== d) continue;
      const at = minOf(k.at); if (at == null || t < at) continue;
      for (const code of k.cs.slice(0, 40)) {
        const kk = `${k.id}|${code}`, rec = S.kaam[kk];
        if (!rec) {
          if (t > at + 60) continue;   // waqt guzre ek ghanta — aaj nahi (PC der se jaga)
          const st = await staffOf(code); if (!st) continue;
          const row = rowOf(st.phone), l = S.loc[st.phone] || {};
          if (!pick(l, row || {}, 'i')) { S.kaam[kk] = { s: Date.now(), skip: 'nahi aaya' }; stSave(); continue; }
          const dEnd = minOf(row && row.e);   // v1.5: duty khatam ke baad kaam ka link nahi (malik: raat 9:40 ko paigham aaya)
          if (dEnd != null && t >= dEnd) {
            S.kaam[kk] = { s: Date.now(), skip: 'duty khatam' }; stSave();
            await tell(`hzk-n-${k.id}-${d}`.replace(/[^A-Za-z0-9_-]/g, '').slice(0, 90), `🌙 Kaam "${k.t}" ka waqt (${t12(at)}) larkon ki duty khatam hone ke baad hai — link nahi bheja.\nWaqt badlein: Blue Khata → Hazri ⋮ → 📋 Kaam → ✏️`);
            continue;
          }
          const link = await linkMake(st, 't', { kid: k.id, t: String(k.t || '').slice(0, 80) });
          S.kaam[kk] = { s: Date.now(), link }; stSave();
          await KL.doc(`${k.id}_${code}_${d}`).set({ kid: k.id, c: Number(code), n: st.name, t: String(k.t || ''), d, st: 'sent', sent: Date.now() }, { merge: true });
          await put(`hzk-s-${k.id}-${code}-${d}`.replace(/[^A-Za-z0-9_-]/g, '').slice(0, 90), { to: st.phone, kind: 'hz', txt: `📋 *${st.name}* — kaam ka waqt (${t12(at)}):\n*${k.t}*\n\nKaam kar ke is link par tasveer lagayein (camera khulega):\n${link}` });
        } else if (rec.link && !rec.g && !rec.rm && Date.now() - rec.s > 45 * 60000) {
          rec.rm = Date.now(); stSave();
          const st = await staffOf(code); if (!st) continue;
          const rEnd = minOf((rowOf(st.phone) || {}).e);
          if (rEnd != null && t >= rEnd) { await KL.doc(`${k.id}_${code}_${d}`).set({ st: 'late', rm: Date.now() }, { merge: true }); continue; }   // v1.5: duty ke baad WhatsApp nahi — sirf app mein ⏰
          await put(`hzk-r-${k.id}-${code}-${d}`.replace(/[^A-Za-z0-9_-]/g, '').slice(0, 90), { to: st.phone, kind: 'hz', txt: `⏰ *${st.name}* — "${k.t}" ki tasveer abhi nahi aayi. Kaam kar ke tasveer lagayein:\n${rec.link}` });
          await tell(`hzk-m-${k.id}-${code}-${d}`.replace(/[^A-Za-z0-9_-]/g, '').slice(0, 90), `⏳ ${st.code} ${st.name} ne "${k.t}" ki tasveer 45 min mein nahi lagayi.`);
          await KL.doc(`${k.id}_${code}_${d}`).set({ st: 'late', rm: Date.now() }, { merge: true });
        }
      }
    }
    await rotiTick().catch(e => log('⚠️ hz roti: ' + e.message));
    await subahTick().catch(e => log('⚠️ hz subah: ' + e.message));
    await publish().catch(e => log('⚠️ hzDay: ' + e.message));
    await monTick().catch(e => log('⚠️ hzMon: ' + e.message));
    await khRefresh().catch(e => log('⚠️ hz khata: ' + e.message));
    await picTick().catch(e => log('⚠️ hz tasveerein: ' + e.message));
    await poll();
  }

  // ---------- 🙂 v1.3: larkon ki tasveer (hazri app ki profile photo) -> hzPic/<code> {c, im, s, at} ----------
  //   har 30 min (shuru par foran) hazri bluein 'pics' {have: phone -> sig} = sirf BADLI tasveerein · hata di / larka hata = hzPic se bhi. Number NAHI (doc = code).
  const HP = biz.collection('hzPic'), picFile = path.join(dir, 'hz-pic.json');
  let PIC = {}; try { PIC = JSON.parse(fs.readFileSync(picFile, 'utf8')) || {}; } catch {}
  let picAt = 0, picFail = 0;
  async function picTick() {
    if (Date.now() - picAt < (picFail ? 10 : 30) * 60000) return; picAt = Date.now();
    const c = await codesGet(), cOf = p => (c.x && c.x[p]) ? 0 : Number(c.m[p]) || 0, have = {};
    for (const p of Object.keys(PIC)) if (PIC[p].c && PIC[p].c === cOf(p)) have[p] = PIC[p].s;   // code baad mein mila = dobara mangwao
    let got = 0;
    for (let round = 0; round < 6; round++) {
      const r = await call({ a: 'pics', have });
      if (!r || !r.ok) { picFail++; log('⚠️ hz tasveerein: ' + errTxt(r && r.err)); break; }
      picFail = 0;
      for (const x of (r.pics || [])) {
        const p = String(x.p || ''), code = cOf(p), im = String(x.im || ''), s = String(x.s || '');
        if (!code) { PIC[p] = { s, c: 0 }; continue; }
        if (!/^data:image\/(jpeg|png|webp);base64,/.test(im) || im.length > 900000) continue;
        if (PIC[p] && PIC[p].c && PIC[p].c !== code) await HP.doc(String(PIC[p].c)).delete().catch(() => {});
        await HP.doc(String(code)).set({ c: code, im, s, at: Date.now() });
        PIC[p] = { s, c: code }; have[p] = s; got++;
      }
      if (r.more) continue;
      const live = new Set((r.all || []).map(a => String(Array.isArray(a) ? a[0] : '')));
      for (const p of Object.keys(PIC)) if (!live.has(p) || !cOf(p)) { const old = PIC[p].c; delete PIC[p]; if (old) await HP.doc(String(old)).delete().catch(() => {}); got++; }
      break;
    }
    try { fs.writeFileSync(picFile, JSON.stringify(PIC)); } catch {}
    if (got) log(`🙂 hazri tasveerein: ${got} badli`);
  }

  // ---------- 🌅 v1.8: subah ka paigham (malik 9 Dec: '9 baje tak dukan par pohancho warna shaam ko late' — sirf kal late / nahi aaye + time par walon ko shukriya) ----------
  //   hzSet.sb (default ON) · sbt (default 08:00) · din mein EK dafa (PC der se khula = 3 ghante tak) · pichhla KAAM ka din = jis din koi larka aaya (7 din tak peeche)
  //   L = late wala · A = nahi aaya · P = shukriya · H / C / O / B = kuch nahi · aaj chhutti / off / band = us larke ko nahi · us ki duty shuru ho chuki = nahi
  //   paigham larke ke apne number par (bina mobile = route) kind 'hz' · haal blueAccess/hzSb {d, ref, l, a, p, sk, at} (app Hazri ⏰). AI nahi.
  const WDN = ['Itwaar', 'Peer', 'Mangal', 'Budh', 'Jumeraat', 'Juma', 'Hafta'];
  const dShift = (day, n) => { const [y, m, d] = String(day).split('-').map(Number); return dayOf(new Date(y, m - 1, d + n, 12)); };
  const dutyStart = (day, own, c) => { const fri = new Date(day + 'T12:00:00').getDay() === 5, ok = v => minOf(v) != null ? minOf(v) : null; own = own || {}; c = c || {};
    return (fri ? (ok(own.fs) ?? (ok(own.s) == null ? ok(c.fs) : null)) : null) ?? ok(own.s) ?? (fri ? ok(c.fs) : null) ?? ok(c.s); };
  let sbTry = 0;
  async function subahTick() {
    if (!cfg.sb) return;
    const S = st0(), t = nowMin(), at = minOf(cfg.sbt) ?? 480, d0 = today();
    if (S.sb || t < at || t >= at + 180 || Date.now() - sbTry < 10 * 60000) return;
    const MON = {}, mon = async ym => { if (!(ym in MON)) { const r = await call({ a: 'month', ym }); MON[ym] = r && r.ok && r.g ? r.g : null; } return MON[ym]; };
    const cur = await mon(d0.slice(0, 7)); if (!cur) { sbTry = Date.now(); log('🌅 subah paigham: hazri ka mahina nahi mila — 10 min baad dobara'); return; }
    const chOf = (g, p, day) => { const x = ((g && g.rows) || []).find(r => String(r.p || '') === p); return x ? String(x.d || '')[Number(day.slice(8)) - 1] || '-' : '-'; };
    let ref = '', rg = null;
    for (let i = 1; i <= 7 && !ref; i++) { const dd = dShift(d0, -i), g = await mon(dd.slice(0, 7)); if (!g) continue; if ((g.rows || []).some(x => 'PLH'.includes(String(x.d || '')[Number(dd.slice(8)) - 1] || '-'))) { ref = dd; rg = g; } }
    S.sb = Date.now(); stSave();
    const res = { d: d0, ref, l: [], a: [], p: [], sk: [], at: Date.now() };
    const done = async () => { try { await BA.doc('hzSb').set(res); } catch (e) { log('⚠️ hzSb: ' + e.message); } log(`🌅 subah paigham (${ref || 'koi din nahi'}): ⏰ ${res.l.length} late · 🔴 ${res.a.length} nahi aaye · ✅ ${res.p.length} shukriya${res.sk.length ? ' · chhoda ' + res.sk.length : ''}`); };
    if (!ref) { res.sk.push('pichhle 7 din mein koi kaam ka din nahi'); return done(); }
    if (!cfg.wa) { res.sk.push('📲 Larke ko WhatsApp BAND'); return done(); }
    const c = await codesGet(), lbl = ref === dShift(d0, -1) ? 'kal' : `${WDN[new Date(ref + 'T12:00:00').getDay()]} (${Number(ref.slice(8))} tareekh) ko`;
    for (const x of (rg.rows || [])) {
      const p = String(x.p || ''), code = Number(c.m[p]); if (!p || !code || (c.x && c.x[p])) continue;
      const nm = first(c.nm[p] || x.n) || 'Beta', ch = chOf(rg, p, ref); if (!'LAP'.includes(ch)) continue;
      const tc = chOf(cur, p, d0); if ('COB'.includes(tc)) { res.sk.push(`${code} aaj ${tc === 'C' ? 'chhutti' : tc === 'O' ? 'off' : 'dukan band'}`); continue; }
      const st = dutyStart(d0, x.own, cur.cfg), stT = st != null ? t12(st) : '9:00 am';
      if (st != null && t >= st) { res.sk.push(`${code} duty shuru ho chuki`); continue; }
      const T = new Map((Array.isArray(x.t) ? x.t : []).map(y => [Number(y[0]), y])), y = T.get(Number(ref.slice(8))) || [];
      let txt;
      if (ch === 'L') { const lm = Number(y[4]) || 0; txt = `⏰ *${nm}* — ${lbl} aap ${lm ? dur(lm) + ' ' : ''}late aaye the${y[1] ? ' (' + t12(y[1]) + ')' : ''}.\nAaj *${stT}* tak dukan par pohanch jayein — warna shaam ko der tak rukna parega.`; res.l.push(code); }
      else if (ch === 'A') { txt = `🔴 *${nm}* — ${lbl} aap dukan nahi aaye the.\nAaj *${stT}* tak dukan par pohanch jayein — warna shaam ko der tak rukna parega. Na aa sakein to pehle bata dein.`; res.a.push(code); }
      else { txt = `✅ *${nm}* — shabash! ${lbl.charAt(0).toUpperCase() + lbl.slice(1)} aap waqt par aaye the. Aaj bhi *${stT}* tak pohanch jayein. Shukriya 🙏`; res.p.push(code); }
      try { await toLarka(`hzsb-${d0}-${code}`, p, txt); } catch (e) { res.sk.push(`${code} nahi gaya: ${String(e.message || e).slice(0, 60)}`); }
    }
    await done();
  }

  // ---------- 📅 mahine ki hazri (larkon ke khate ka calendar / report) ----------
  const ymOf = d => String(d).slice(0, 7), ymPrev = ym => { let [y, m] = ym.split('-').map(Number); m -= 1; if (!m) { m = 12; y -= 1; } return `${y}-${pad2(m)}`; };
  let monAt = 0, monLast = '';
  async function monPull(ym) {
    const r = await call({ a: 'month', ym });
    if (!r || !r.ok || !r.g) return { ok: false, err: (r && r.err) || 'khali' };
    const c = await codesGet(), R = {};
    for (const x of (r.g.rows || [])) { const code = Number(c.m[x.p]); if (!code) continue;
      R[code] = { n: String(x.n || '').slice(0, 40), r: String(x.r || '').slice(0, 24), a: x.a ? 1 : 0, d: String(x.d || ''), t: Array.isArray(x.t) ? x.t.slice(0, 31) : [], own: x.own || null }; }
    const j = JSON.stringify({ days: Number(r.g.days) || 30, cfg: r.g.cfg || {}, r: R });
    await HM.doc(ym).set({ d: ym, at: Date.now(), j }, { merge: true });
    return { ok: true, n: Object.keys(R).length };
  }
  async function monTick() {
    const ym = ymOf(today());
    if (monLast !== ym) { monLast = ym; monAt = 0; await monPull(ymPrev(ym)).catch(() => {}); }   // naya mahina = pichhla bhi aakhri dafa taza
    if (Date.now() - monAt < 30 * 60000) return; monAt = Date.now();
    const r = await monPull(ym); if (!r.ok) log('⚠️ hzMon ' + ym + ': ' + errTxt(r.err));
  }
  // ---------- 🧾 app ke hukum (hzCmd) ----------
  const cmdBusy = new Set();
  const cmdRes = (ref, o) => ref.set({ ...o, done: Date.now() }, { merge: true }).catch(e => log('⚠️ hzCmd jawab: ' + e.message));
  const schedErr = e => e === 'time' ? 'Waqt sahi likhein (jaise 09:15)' : e === 'same' ? 'Shuru aur khatam ka waqt ek jaisa hai' : e === 'staff' ? 'Yeh larka hazri app mein nahi' : e === 'a' ? 'Hazri app purani hai (update ka intezar)' : e === 'name' ? 'Naam likhein' : errTxt(e);
  const attErr = e => e === 'date' ? 'Tareekh sahi nahi (aane wala din nahi lagta)' : e === 'time' ? 'Waqt sahi likhein' : e === 'order' ? 'Jane ka waqt aane se pehle hai ya 16 ghante se zyada — AM / PM dekhein' : e === 'lv' ? 'Is din kai din wali chhutti lagi hai — hazri app se badlein' : e === 'a' ? 'Hazri app ka server abhi purana hai — 2-3 min baad dobara Save' : schedErr(e);
  async function cmdOne(doc) {
    const id = doc.id, d = doc.data() || {};
    if (d.st !== 'new' || cmdBusy.has(id) || did.has('cmd|' + id)) return; cmdBusy.add(id); didOnce('cmd|' + id);
    try {
      if (Date.now() - Number(d.at) > 30 * 60000) return cmdRes(doc.ref, { st: 'x', r: '⌛ Purana hukum — dobara karein' });
      let x = {}; try { x = JSON.parse(String(d.d || '{}')) || {}; } catch {}
      const by = String(d.by || 'Blue Khata').slice(0, 40);
      if (d.a === 'sched') {
        const body = { a: 'sched', by };
        if (x.all) body.all = x.all;
        else { const st = await staffOf(Number(x.c)); if (!st) return cmdRes(doc.ref, { st: 'x', r: '✕ Larka nahi mila' }); body.phone = st.phone; if (x.reset) body.reset = 1; else body.own = x.own; }
        const r = await call(body);
        if (!r || !r.ok) return cmdRes(doc.ref, { st: 'x', r: '⚠️ ' + schedErr(r && r.err) });
        await cmdRes(doc.ref, { st: 'ok', r: x.all ? '✅ Sab ki duty badal gayi' : x.reset ? `✅ ${r.name || ''} — ab sab wali duty` : `✅ ${r.name || ''} ki apni duty lag gayi` });
        monAt = 0; setTimeout(() => monTick().catch(() => {}), 1500);
        return;
      }
      if (d.a === 'att') {   // v1.5: 📅 larke ke khate ke calendar se hazri (malik) · v1.15: bharose wala mulazim bhi (sf 1 — rules mulazim ko sirf sf wali shakal likhne deti hain)
        if (x.sf === 1 && !trusted(by)) return cmdRes(doc.ref, { st: 'x', r: '✕ Calendar se hazri sirf malik / bharose wale (Hazri ⋮ Duty + qaide → ✅ Scanner) badal sakte hain' });
        const st = await staffOf(Number(x.c)); if (!st) return cmdRes(doc.ref, { st: 'x', r: '✕ Larka nahi mila (code ' + (Number(x.c) || '?') + ')' });
        const day = String(x.d || '').slice(0, 10), kind = String(x.st || '');
        const r = await call({ a: 'att', by, phone: st.phone, date: day, st: kind, i: String(x.i || '').slice(0, 5), o: String(x.o || '').slice(0, 5) });
        if (!r || !r.ok) return cmdRes(doc.ref, { st: 'x', r: '⚠️ ' + attErr(r && r.err) });
        try { await monPull(day.slice(0, 7)); } catch (e) { log('⚠️ hzMon att: ' + e.message); }
        if (day === today()) pubSoon();
        const what = kind === 'in' ? `hazir (aaya ${t12(minOf(r.i))}${r.o ? ', gaya ' + t12(minOf(r.o)) : ''})` : kind === 'half' ? `aadha din (aaya ${t12(minOf(r.i))}${r.o ? ', gaya ' + t12(minOf(r.o)) : ''})` : kind === 'leave' ? 'chhutti' : 'nahi aaya';
        log(`📅 ${st.code} ${st.name} ${day} = ${what} (${by})`);
        return cmdRes(doc.ref, { st: 'ok', r: `✅ ${r.name || st.name} — ${day.slice(8)} tareekh: ${what}` });
      }
      if (d.a === 'staff') {   // v1.2: ✏️ / 🗑 Cards se
        if (x.op === 'add') {   // v1.12: ➕ khate wale ko hi mulazim banao (app ke 👥 'Kis mulazim se jorein?' ka chip) — hazri bluein staff add, code hz-wa codesSync deta hai
          const nm = String(x.n || '').trim().slice(0, 60); if (!nm) return cmdRes(doc.ref, { st: 'x', r: '✕ Naam likhein' });
          const r = await call({ a: 'staff', by, op: 'add', phone: String(x.p || '').slice(0, 20), name: nm, role: String(x.r || '').trim().slice(0, 40) });
          if (!r || !r.ok) return cmdRes(doc.ref, { st: 'x', r: '⚠️ ' + (r && r.err === 'phone' ? 'Mobile number sahi nahi (03XXXXXXXXX likhein)' : schedErr(r && r.err)) });
          if (r.off) return cmdRes(doc.ref, { st: 'x', r: `⚠️ Is number ka larka (${r.name || '?'}) hazri app mein BAND hai — pehle hazri app se chalu karein` });
          const ph = String(r.phone || ''); let code = 0;
          for (let i = 0; i < 20 && !code; i++) {   // ~100 s: hazri ka khulasa -> aaj ki list -> hz-wa (har 30 s) naya code lagata hai
            try { const c = await codesGet(true); if (!(c.x && c.x[ph])) code = Number(c.m[ph]) || 0; } catch {}
            if (!code) await new Promise(z => setTimeout(z, 5000));
          }
          const who = r.name || nm;
          log(`➕ ${code || '?'} ${who} ${r.had ? 'pehle se hazri app mein' : 'naya mulazim (khate se)'} (${by})`);
          pubLast = ''; pubSoon();
          return cmdRes(doc.ref, { st: 'ok', r: code ? `✅ ${who} — ${r.had ? 'pehle se mulazim' : 'naya mulazim'} · code ${code}` : `✅ ${who} ${r.had ? 'pehle se hazri app mein hai' : 'hazri app mein ban gaya'} — code thori der mein aayega`, c: code, n: who, had: r.had ? 1 : 0 });
        }
        const op = x.op === 'del' ? 'del' : x.op === 'ed' ? 'ed' : '';
        if (!op) return cmdRes(doc.ref, { st: 'x', r: '✕ Anjaan hukum' });
        const st = await staffOf(Number(x.c)); if (!st) return cmdRes(doc.ref, { st: 'x', r: '✕ Larka nahi mila (code ' + (Number(x.c) || '?') + ')' });
        const body = { a: 'staff', by, phone: st.phone, op };
        if (op === 'ed') { body.name = String(x.n || '').trim().slice(0, 60); body.role = String(x.r || '').trim().slice(0, 40); if (!body.name) return cmdRes(doc.ref, { st: 'x', r: '✕ Naam likhein' }); }
        const r = await call(body);
        if (!r || !r.ok) return cmdRes(doc.ref, { st: 'x', r: '⚠️ ' + schedErr(r && r.err) });
        if (op === 'ed') {
          try { await BA.doc('hzCodes').set({ nm: { [st.phone]: body.name }, at: Date.now() }, { merge: true }); } catch (e) { log('⚠️ hz codes naam: ' + e.message); }
          try { const c = await codesGet(); c.nm[st.phone] = body.name; } catch {}
          log(`✏️ ${st.code} ${st.name} -> ${body.name} · ${body.role || 'Staff'} (${by})`);
          return cmdRes(doc.ref, { st: 'ok', r: `✅ ${body.name} — naam / kaam badal gaya`, c: st.code, n: body.name, rl: body.role || 'Staff' });
        }
        try { await BA.doc('hzCodes').set({ x: { [st.phone]: 1 }, at: Date.now() }, { merge: true }); } catch (e) { log('⚠️ hz codes x: ' + e.message); }
        try { const c = await codesGet(); c.x = Object.assign({}, c.x, { [st.phone]: 1 }); } catch {}
        try { await BA.doc('hzCard').set({ m: { [st.phone]: '' } }, { merge: true }); } catch (e) { log('⚠️ hz card band: ' + e.message); }
        pubLast = ''; pubSoon();   // aaj ki list foran (publish hataye hue ko chhorta hai)
        log(`🗑 ${st.code} ${st.name} hazri app se hataya (${by})${r.gone ? ' — pehle se nahi tha' : ''}`);
        return cmdRes(doc.ref, { st: 'ok', r: `✅ ${st.name} hata diya${r.gone ? ' (hazri app mein pehle se nahi tha)' : ''} · card band`, c: st.code, n: st.name });
      }
      if (d.a === 'hin') {   // v1.13: ☑ Hazri list ke check box se haath ki hazri (malik / bharose wala) — waqt PC ka abhi ka
        if (!(x.mk === 1 || trusted(by))) return cmdRes(doc.ref, { st: 'x', r: '✕ Haath se hazri sirf malik / bharose wale (⋮ Duty + qaide → ✅ Scanner) laga sakte hain' });
        const cs = [...new Set((Array.isArray(x.cs) ? x.cs : []).map(Number).filter(n => n > 0 && n < 100000))].slice(0, 40);
        if (!cs.length) return cmdRes(doc.ref, { st: 'x', r: '✕ Koi larka nahi chuna' });
        const S = st0(), nm = nowMin(), hm = String(Math.floor(nm / 60)).padStart(2, '0') + ':' + String(nm % 60).padStart(2, '0'), ok = [], had = [], bad = [];
        for (const c of cs) {
          const st = await staffOf(c); if (!st) { bad.push('code ' + c + ' nahi mila'); continue; }
          const l = S.loc[st.phone] || (S.loc[st.phone] = {}), was = pick(l, rowOf(st.phone) || {}, 'i');
          if (was) { had.push(first(st.name)); continue; }
          const r = await call({ a: 'att', by, phone: st.phone, date: today(), st: 'in', i: hm, o: '' });
          if (!r || !r.ok) { bad.push(first(st.name) + ': ' + attErr(r && r.err)); continue; }
          l.i = hm; ok.push(first(st.name)); log(`☑ ${st.code} ${st.name} — haath se hazri ${hm} (${by})`);
        }
        stSave(); if (ok.length) pubSoon();
        const txt = [ok.length ? `✅ ${ok.length} ki hazri lagi — ${t12(nm)}` : '', had.length ? `• pehle se lagi: ${had.join(', ')}` : '', bad.length ? `✕ ${bad.join(' · ')}` : ''].filter(Boolean).join('  ');
        return cmdRes(doc.ref, { st: ok.length || (had.length && !bad.length) ? 'ok' : 'x', r: txt.slice(0, 400), n: ok.length });
      }
      if (d.a === 'mon') {
        const ym = /^\d{4}-\d\d$/.test(String(x.ym || '')) ? String(x.ym) : ymOf(today());
        const r = await monPull(ym);
        return cmdRes(doc.ref, r.ok ? { st: 'ok', r: `✅ ${ym} taza (${r.n} larke)` } : { st: 'x', r: '⚠️ ' + schedErr(r.err) });
      }
      return cmdRes(doc.ref, { st: 'x', r: '✕ Anjaan hukum' });
    } catch (e) { log('⚠️ hzCmd: ' + e.message); cmdRes(doc.ref, { st: 'x', r: '⚠️ ' + String(e.message || e).slice(0, 80) }); }
    finally { cmdBusy.delete(id); }
  }

  // ---------- 🍽 roti ka waqt (WhatsApp 'roti 30' — malik / Mubeen) ----------
  const nameOf = (c, p) => String(c.nm[p] || p);
  async function rotiStart(min, by) {
    const S = st0(), h = hz(), c = await codesGet(), tn = clock().getTime();
    const R0 = S.roti; if (R0 && !R0.x && tn < R0.e) return `🍽 Roti pehle se chal rahi hai — ${t12(hmOf(new Date(R0.e)))} tak (${R0.by}).\nBand karni ho to: *roti band*`;
    if (!h) return '⚠️ Aaj ka hazri data abhi nahi aaya — thori der baad dobara likhein.';
    const L = (h.rows || []).filter(r => { if (!r.p || !c.m[r.p]) return false; const l = S.loc[r.p] || {}; return !!pick(l, r, 'i') && !pick(l, r, 'o'); }).map(r => r.p);
    if (!L.length) return '⚠️ Abhi koi larka hazir nahi (hazri lagi ho, chhutti na hui ho).';
    const id = 'r' + tn.toString(36), e = tn + min * 60000, s1 = hmOf(new Date(tn)), e1 = hmOf(new Date(e));
    S.roti = { id, s: tn, e, min, by, L, w5: 0, ask: 0, rm: 0, ans: null, x: 0 }; stSave();
    for (const p of L) await toLarka(`hzr-s-${id}-${p.slice(-6)}`, p, `🍽 *${nameOf(c, p)}* (code ${c.m[p]}) — roti ka waqt: *${t12(s1)} se ${t12(e1)} tak* (${min} min).\n${t12(e1)} tak wapas kaam par aa jayein.`);
    return `🍽 Roti shuru — ${t12(s1)} se ${t12(e1)} tak (${min} min).\n${L.length} larkon ko paigham gaya. Khatam par late walon ki list aayegi.\nBand karni ho to: *roti band*`;
  }
  function rotiStop(by) {
    const S = st0(), R = S.roti, tn = clock().getTime();
    if (!R || R.x || tn >= R.e) return '• Abhi koi roti ka waqt nahi chal raha.';
    R.x = 1; R.e = tn; stSave();
    return `🍽 Roti ka waqt band kar diya (${by}). Late ki list nahi aayegi.`;
  }
  const rotiList = (R, c) => R.L.map(p => `${c.m[p] || '?'}  ${nameOf(c, p)}`).join('\n');
  async function rotiTick() {
    const S = st0(), R = S.roti; if (!R || R.x) return;
    const tn = clock().getTime(), c = await codesGet();
    if (!R.w5 && R.min > 5 && tn >= R.e - 5 * 60000 && tn < R.e) {
      R.w5 = 1; stSave();
      for (const p of R.L) { const row = rowOf(p), l = S.loc[p] || {}; if (row && pick(l, row, 'o')) continue;
        await toLarka(`hzr-5-${R.id}-${p.slice(-6)}`, p, `⏳ (${c.m[p] || '?'}) *${nameOf(c, p)}* — 5 minute reh gaye, beta jaldi jaldi kaam par jao.`); }
    }
    const msg = `🍽 Roti ka waqt khatam (${t12(hmOf(new Date(R.e)))}). Kaun late aaya?\n\nIS paigham par reply mein late walon ke code likhein, jaise:  3 7\n0 = sab time par\n\n` + rotiList(R, c);
    if (!R.ask && tn >= R.e) { R.ask = tn; stSave(); await tell(`hzr-a-${R.id}`, msg, { rt: R.id }); return; }
    if (R.ask && !R.ans && !R.rm && tn - R.ask > 20 * 60000) { R.rm = tn; stSave(); await tell(`hzr-m-${R.id}`, '⏰ Yaad dihani — ' + msg, { rt: R.id }); }
  }
  async function rotiAdd(code, day) {
    const ref = HM.doc(day.slice(0, 7)); let n = 0;
    await biz.firestore.runTransaction(async tx => {
      const s = await tx.get(ref), d = (s.exists && s.data()) || {}, rt = d.rt && typeof d.rt === 'object' ? { ...d.rt } : {};
      const L = Array.isArray(rt[code]) ? rt[code].filter(x => typeof x === 'string') : []; L.push(day.slice(8, 10)); rt[code] = L.slice(-40); n = rt[code].length;
      tx.set(ref, { d: day.slice(0, 7), rt }, { merge: true });
    });
    return n;
  }
  // malik / Mubeen ka reply (hz-wa) — text wapas
  async function rotiAns(job, nums, me) {
    const S = st0(), R = S.roti;
    if (!R || R.id !== String(job.rt || '')) return '✕ Yeh purani roti ki list hai (aaj ki nahi).';
    if (R.ans) return `ℹ️ Is roti ka jawab pehle ho chuka (${R.ans.by}).`;
    nums = [...new Set(nums)];
    R.ans = { by: me.n, at: Date.now(), n: nums }; stSave();
    if (!nums.length || (nums.length === 1 && nums[0] === 0)) return '👍 Sab roti se time par aaye — likh diya.';
    const L = [], bad = [], c = await codesGet(), d = S.d;
    for (const n of nums) {
      if (!n) continue;
      const st = await staffOf(n); if (!st) { L.push(`✕ code ${n} nahi mila`); continue; }
      let cnt = 0; try { cnt = await rotiAdd(String(st.code), d); } catch (e) { log('⚠️ roti ginti: ' + e.message); }
      L.push(`⏰ ${st.code} ${st.name} — late (is mahine ${cnt || '?'} dafa)${cnt > ROTI_MAX ? ' ⚠️ GHAIR ZIMMEDAR' : ''}`);
      await toLarka(`hzr-l-${R.id}-${st.code}`, st.phone, `⏰ *${st.name}* — aap roti se late aaye (${t12(hmOf(new Date(R.e)))} tak aana tha).${cnt ? ` Is mahine ${cnt} dafa.` : ''}` +
        (cnt > ROTI_MAX ? `\n⚠️ ${ROTI_MAX} se zyada dafa — khate par "Ghair zimmedar" likh diya gaya.` : cnt >= ROTI_MAX - 1 ? `\nDhyan rakhein — ${ROTI_MAX} se zyada dafa par khate par "Ghair zimmedar" likha jayega.` : ''));
      if (cnt === ROTI_MAX + 1) bad.push(`${st.code} ${st.name}`);
    }
    void c;
    if (bad.length) await tell(`hzr-g-${R.id}`, `⚠️ Roti se ${ROTI_MAX} se zyada dafa late (is mahine): ${bad.join(', ')}\nKhate par "Ghair zimmedar" patti lag gayi.`);
    return `🍽 Roti ka jawab likh diya:\n` + L.join('\n');
  }
  // onSnapshot ke saath poll (chup snapshot par bharosa nahi — wa-out v1.3 ka qaida)
  async function poll() {
    try { const q = await SC.where('st', 'in', ['new', 'go']).limit(30).get(); q.docs.forEach(x => scanOne(x)); } catch (e) { log('⚠️ hzScan poll: ' + e.message); }
    try { const q = await HU.limit(20).get(); q.docs.forEach(x => upOne(x)); } catch (e) { log('⚠️ hzUp poll: ' + e.message); }
    try { const q = await HC.where('st', '==', 'new').limit(20).get(); q.docs.forEach(x => cmdOne(x)); } catch (e) { log('⚠️ hzCmd poll: ' + e.message); }
  }
  try { SC.where('st', 'in', ['new', 'go']).onSnapshot(s => s.docChanges().forEach(ch => { if (ch.type !== 'removed') scanOne(ch.doc); }), e => log('⚠️ hzScan: ' + e.message)); } catch (e) { log('⚠️ hzScan sun: ' + e.message); }
  try { HU.onSnapshot(s => s.docChanges().forEach(ch => { if (ch.type === 'added') upOne(ch.doc); }), e => log('⚠️ hzUp: ' + e.message)); } catch (e) { log('⚠️ hzUp sun: ' + e.message); }
  try { HC.where('st', '==', 'new').onSnapshot(s => s.docChanges().forEach(ch => { if (ch.type !== 'removed') cmdOne(ch.doc); }), e => log('⚠️ hzCmd: ' + e.message)); } catch (e) { log('⚠️ hzCmd sun: ' + e.message); }
  // purane scan / link saaf (din mein ek dafa)
  let cleanD = '';
  async function clean() {
    if (cleanD === today()) return; cleanD = today();
    const lim = Date.now() - 3 * 86400000;
    try { const q = await SC.where('at', '<', lim).limit(300).get(); for (const x of q.docs) await x.ref.delete(); } catch (e) { log('⚠️ hzScan saaf: ' + e.message); }
    try { const q = await HL.where('exp', '<', lim).limit(300).get(); for (const x of q.docs) await x.ref.delete(); } catch (e) { log('⚠️ hzLink saaf: ' + e.message); }
    try { const q = await HC.where('at', '<', lim).limit(300).get(); for (const x of q.docs) await x.ref.delete(); } catch (e) { log('⚠️ hzCmd saaf: ' + e.message); }
  }
  return { tick: async () => { await tick(); await clean(); }, told, homeDecide, outDecided, route, rotiStart, rotiStop, rotiAns, ver: VER, _: { decide, publish, scanOne, upOne, aiCheck, st0, cmdOne, monPull, khSnap, rotiTick, subahTick } };
}
module.exports = makeCard; module.exports.decide = decide; module.exports.QR_RE = QR_RE; module.exports.VER = VER;
