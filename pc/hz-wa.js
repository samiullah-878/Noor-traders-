'use strict';
// hz-wa.js v1.0 (14 Nov 2026) — 🚶 LARKON KI BAHAR JANE KI REQUEST WHATSAPP SE (Business number)
// Malik: "sab larkon ka code bana do (1 Abdurehman…) · larka Business number par code likhe -> reply mein bahar jane ki wajoohat -> number chune ·
//         roz ki pehli 2 request khud manzoor, hamein sirf khabar · teesri se mujhe aur Mubeen ko request, hum OK karein · kisi bhi phone se ·
//         jitni bhi request hain WhatsApp par aayein · sab larkon ke code mere aur Mubeen ke number par bhej do".
// Kaise: aaj ka hazri khulasa pc/hazri-day.json (raat-report hzPull likhta hai; rows p = phone, b = bahar, q = intezar wali request, rq = doosri requests)
//   · code blueAccess/hzCodes {m: {phone: n}, nm: {phone: naam}, next} — ek dafa laga number KABHI nahi badalta
//   · likhna = hazri app ka Cloud Function `bluein` (chaabi blueAccess/hazriKey) — PC hazri ke Firebase ko seedha kabhi nahi chhoota
//   · jawab: usi chat mein seedha (socket) · malik + Mubeen ko waOut se (to: number). Manzoori = us paigham par reply 1 (haan) / 2 (nahi) — waOut doc `hq`.
// wa-out.js sirf bulata hai (handle / own / tick). AI nahi.
// v1.8 (9 Dec, malik: 'sab mulazimo ke number par un ke card ki photo — PC'): hzSend a 'cards' {ps} — har larke ki card tasveer blueAccess/hzcw-<phone>
//   (app ne banayi, wahi id) -> us ke APNE number par (putL: bina mobile = doosre larke ka phone) waOut kind 'hz' {im, txt} -> hzcw doc mita. Hataya larka nahi.
// v1.9 (9 Dec, malik: 'jo aik dafa code ho wohi rahe, baar baar change na ho'): naya code SIRF jab hzCodes server se parh liya ho (net ki ghalti = khali list
//   = sab ko 1 se dobara number — yeh raasta band) + TRANSACTION (taza doc): jis phone ka code pehle se hai us ka number KABHI nahi likha jata, next = max(next, sab se bara + 1).
const fs = require('fs'), path = require('path');
// v1.18 (22 Dec 2026, malik: 'larkon ki hazri wala daily SMS band karo'): roz khud BAND (reportConfig.rz !== 1) = subah ka 'kaun kaun aaya?' + hz-card ki 'hazri nahi lagi' list SIRF Mubeen ko (hazri lagane wala), malik ko nahi — tellDaily.
const VER = '1.18';   // v1.17 (19 Dec 2026): hz-card v1.13 (☑ Hazri list ke check box se haath ki hazri — hzCmd 'hin') — sirf dobara shuru ke liye   // purana: v1.16 (14 Dec 2026): bMark(code, s, x) — 🖥 bahar screen ko ijazat ke waqt wajah + minute (stop watch)   // purana: v1.15 (14 Dec 2026, malik ki bahar screen tasveer: 'request nahi ja rahi' — Wasif / Wishal / Zohaib ki purani request hazri app mein baqi thi = nayi par sirf ⏳, ijazat dene walon ko kuch nahi): baqi request par larka dobara maange (WhatsApp / card / screen) = WOHI request 🔔 yaad-dihani ke saath ijazat dene walon ko DOBARA (us par 1 / 2 chalta hai, `remindOut`, 2 min mein ek dafa); PC ki yaad se bahar wali purani baqi request (hazri-day q) bhi ⌛ 10 min wale hisaab mein (`pqAdd` ad 1, faisla ho chuka = GONE). AI nahi.
// purana: VER '1.14'   // v1.14 (14 Dec 2026, malik: '10 minute tak jawab na milne par request auto cancel ho jaye'): ⌛ bahar jane ki request (WhatsApp code / card / screen / hazri app) 10 min (AUTO_MIN) tak 1 / 2 na mile = PC khud hazri app ko a 'no' (by AUTO_BY) — larke ko paigham, screen / kiosk ka ⏳ hata, ijazat dene walon ko khabar. Yaad hz-pend.json (PC dobara chale tab bhi). 60 min se purani (PC band raha) = chup-chaap cancel. Baad mein 1 likha = 'pehle ho chuka — MANA (Auto)'. AI nahi.
// purana: VER '1.13'   // v1.13 (14 Dec 2026, malik ki tasveer: Mubeen ke 'nahi' ke baad larke ne dobara 43-100 bheja = '⏳ jawab abhi nahi aaya' — 'hamesha request hi samjhi jaye' + 'ek PC ki desktop screen par larkon ke naam, click = request'):
//   (1) hazri-day.json ka q / b (hazri app se der se taza) par request KABHI mat roko — seedha hazri app (goOut -> a 'out'): sach mein baqi = 'pending', sach mein bahar = 'out'.
//   (2) 🖥 bahar.html (bina login, khufia chaabi) — hz-bahar.js: page ki request WAHI goOut / goBack se; faisla (decide) page par bhi (waOut doc ka `hb`).
// purana: VER '1.12'   // v1.12 (12 Dec 2026): 🖨 ijazat nama ka thermal print (hzSet.ip, default ON) — reply 1 par khataPrints k 'ij' (pos-khata-sync ijSlip, larke ki tasveer hzPic se)
// purana: VER '1.11'   // v1.11 (9 Dec 2026): hz-card v1.8 (🌅 subah 8 baje paigham — kal late / nahi aaye / shukriya) — sirf dobara shuru ke liye   // v1.10 (9 Dec 2026): hz-card v1.7 (kiosk ✅ Hazri / 🏠 Checkout) — yeh file sirf dobara shuru ke liye chhui
// v1.5 (6 Dec 2026, malik: 'code mein bahar jane ka code — 1-100 bathroom 5 minute · pehli do dafa wala khatam · manager ke number par jaye, number hazri mein chunein ·
//   reply par ijazat ka form larke ke number par · 2 = ijazat nahi di · sab larkon ko codes bhej do'): '<code>-<wajah code>' (OUTC) = seedhi request (wajah ka sawal nahi) ·
//   FREE 0 = har request par ijazat · blueAccess/hzSet.mg (larke ka code) = manager: bahar jane ki request / khabar SIRF us ke number par (na ho = malik + Mubeen) ·
//   haan = '📝 IJAZAT NAMA' larke ke apne number par (bina mobile = route) · har larke ko us ka code + wajah ke code ek dafa (hzCodes.cs) · 'codes bhejo' (malik / Mubeen) = dobara.
// v1.4 (1 Dec 2026, malik: 'Cards par larke ka edit / delete — khata bhi saath'): blueAccess/hzCodes.x {phone: 1} = hataya hua larka (hz-card staff del) — code wahi rehta hai
//   (kisi aur ko nahi milta), magar code list / byCode / aaj ki list / card mein nahi. Wohi number hazri app mein dobara aaye = x[phone] 0 (purana code wapas).
// v1.3 (1 Dec 2026, malik: 'WhatsApp par roti likhein to time start · minute hum khud rakhein · 5 min pehle sab ko · late walon ke code reply'):
//   'roti 30' (sirf malik / Mubeen) = abhi se 30 min roti (hz-card rotiStart) · akela 'roti' = 'kitne minute?' · 'roti band' = band.
//   Roti ki list par reply (codes / 0) = hz-card rotiAns. Larke ko jane wala har paigham (card se bahar / ijazat) hz-card route se (bina mobile wala larka = doosre larke ka phone).
// v1.2 (30 Nov 2026, malik: 'larkon ka card — PC par scan = hazri / bahar / wapsi / chhutti · selfie link · warning · kaam ka reminder'): sab kaam hz-card.js mein —
//   yahan sirf: card ko apne andar banana (makeCard), 'bataya 3 7' (malik / Mubeen — aaj in ki warning nahi), jaldi chhutti ke jawab (job.he), card se bahar ki
//   request ka jawab kiosk + larke tak (job.hs / job.hp), isStaff (wa-out: larke ko hazri ke paigham tez line mein).
const URL_IN = 'https://asia-south1-nt-traders.cloudfunctions.net/bluein';
const REASONS = [['Khana', 30], ['Namaz', 20], ['Bank', 45], ['Ghar', 60], ['Dukan ka kaam', 60], ['Aur', 30]];
const FREE = 0;
const REM_GAP = 120000;   // v1.15: 🔔 ek baqi request ki yaad-dihani 2 min mein ek dafa
const AUTO_MIN = 10, AUTO_BY = 'Auto (10 min jawab nahi)', AUTO_QUIET = 60;   // v1.14: ⌛ itne min baad request khud cancel · 60 min se purani = bina paigham
const OUTC = { 100: ['Bathroom', 5], 101: ['Khana', 30], 102: ['Namaz', 20], 103: ['Bank', 45], 104: ['Ghar', 60], 105: ['Dukan ka kaam', 60] };
const OUT2 = /^\s*(\d{1,3})\s*[-–_.\/ ]\s*(\d{3})\s*$/, CSEND = /^\s*codes?\s*(bhejo|bhej\s*do|send)\s*$/i, CS_VER = 2;
const outList = code => Object.keys(OUTC).map(k => `${code}-${k}  ${OUTC[k][0]} (${OUTC[k][1]} min)`).join('\n');
const pad2 = n => String(n).padStart(2, '0');
const dayOf = t => `${t.getFullYear()}-${pad2(t.getMonth() + 1)}-${pad2(t.getDate())}`;
const t12 = t => `${((t.getHours() + 11) % 12) + 1}:${pad2(t.getMinutes())} ${t.getHours() < 12 ? 'am' : 'pm'}`;
const dur = m => m >= 60 ? `${Math.floor(m / 60)} gh ${m % 60} min` : `${m} min`;
const nth = n => n === 1 ? 'pehli' : n === 2 ? 'doosri' : n === 3 ? 'teesri' : n + 'vi';
// v1.1 (15 Nov, malik: 'number select kar ke hazri lag jaye — duty par aane ka waqt ho · sirf main / Mubeen · subah paigham mujhe aur Mubeen ko'):
//   'hazri 1 3 5 8' = un codes ki hazri ABHI (hazri function a: in) · 'hazri nahi 3' = WhatsApp wali hazri wapas (a: unin) · 'hazri list' = code + aaj kis ki lagi.
//   Sirf approvers (malik + Mubeen). Subah ASK_AT par dono ko 'kaun kaun aaya?' (din mein 1 dafa, PC on ho to 12 baje tak). Akela 'hazri' = report (kh-wa, pehle jaisa).
const HZIN = /^\s*ha[zj]i?r[iy]\s+((?:\d{1,3}[\s,]+)*\d{1,3})\s*$/i, HZNO = /^\s*ha[zj]i?r[iy]\s+(?:nahi|nai|no|wapas|hatao)\s+(\d{1,3})\s*$/i, HZLS = /^\s*ha[zj]i?r[iy]\s+(?:list|codes?)\s*$/i;
const ASK_AT = 9 * 60 + 15;
const BATAYA = /^\s*(?:bata(?:ya|ia|ea)|told|btaya)\s+((?:\d{1,3}[\s,]+)*\d{1,3})\s*$/i;
const ROTI = /^\s*ro+t[iy]\s*(?:(\d{1,3})|(band|khatam|khtm|cancel|stop|off))?\s*(?:min(?:ute)?s?|m)?\s*$/i, NUMS = /^\s*\d{1,3}(?:[\s,]+\d{1,3})*\s*$/;
const YES = /^\s*(1|ha+n|han|ok|yes|ji)\s*$/i, NO = /^\s*(2|nahi|nai|no)\s*$/i, CODE = /^\s*(\d{1,3})\s*$/, LIST = /^\s*(codes?|code\s*list|larko+n?\s*ke\s*code)\s*$/i;

const SCAN_URL = 'https://samiullah-878.github.io/Noor-traders-/#hazri=scan';
const BAHAR_URL = 'https://samiullah-878.github.io/Noor-traders-/bahar.html#';   // v1.13: 🖥 bina login bahar jane ki screen (chaabi peeche lagti hai)   // v1.6: Blue Khata seedha card scan par (login zaroori)
function makeHz({ biz, log, put, dir, who, norm, now }) {
  const BA = biz.collection('blueAccess'), Q = biz.collection('waOut');
  const file = path.join(dir, 'hazri-day.json'), seenFile = path.join(dir, 'hz-seen.json');
  const clock = () => (now ? now() : new Date());
  let day = null, dayAt = 0, codes = null, codesAt = 0, key = '', keyAt = 0, appr = null, apprAt = 0, seen = null;
  const pend = new Map(), outNow = new Set();
  // v1.14: ⌛ baqi requests (hazri id -> {at, c, n, p, r, m, hb, hs, hp}) — file mein, taake PC dobara chale tab bhi 10 min ka hisaab rahe
  const pqFile = path.join(dir, 'hz-pend.json'); let PQ = null;
  const pqLoad = () => { if (!PQ) { try { PQ = JSON.parse(fs.readFileSync(pqFile, 'utf8')) || {}; } catch { PQ = {}; } } return PQ; };
  const pqSave = () => { try { fs.writeFileSync(pqFile, JSON.stringify(PQ || {})); } catch (e) { log('hz pend file: ' + e.message); } };
  const GONE = new Set(), remAt = new Map();   // v1.15: GONE = faisla / cancel ho chuki (dobara PQ mein nahi) · remAt = 🔔 aakhri yaad-dihani
  function pqAdd(id, o) { const q = pqLoad(); id = String(id || ''); if (!id || q[id] || GONE.has(id)) return; q[id] = { at: Date.now(), ...o }; const ks = Object.keys(q); if (ks.length > 120) for (const k of ks.slice(0, ks.length - 100)) delete q[k]; pqSave(); }
  function pqDel(id) { const q = pqLoad(); id = String(id || ''); if (id) GONE.add(id); if (GONE.size > 400) GONE.delete(GONE.values().next().value); if (id && q[id]) { delete q[id]; pqSave(); } }
  const pqLeft = phone => { const q = pqLoad(); let best = null; for (const x of Object.values(q)) if (x && x.p === phone && (!best || x.at > best.at)) best = x; return best ? Math.max(1, Math.ceil(AUTO_MIN - (Date.now() - Number(best.at || 0)) / 60000)) : 0; };
  const today = () => dayOf(clock());
  const hz = () => { if (Date.now() - dayAt > 4000) { dayAt = Date.now(); try { day = JSON.parse(fs.readFileSync(file, 'utf8')); } catch { day = null; } } return day && day.d === today() && Array.isArray(day.rows) ? day : null; };
  const rowOf = phone => { const h = hz(); return h ? h.rows.find(r => String(r.p || '') === phone) || null : null; };
  let codesOk = false;   // v1.9: true sirf jab hzCodes server se kamyabi se parha gaya
  const shape = d => ({ cs: Number(d.cs) || 0, cmg: String(d.cmg || ''), m: d.m && typeof d.m === 'object' ? d.m : {}, nm: d.nm && typeof d.nm === 'object' ? d.nm : {}, x: d.x && typeof d.x === 'object' ? d.x : {}, next: Number(d.next) || 1 });
  async function codesGet(force) {
    if (!force && codes && Date.now() - codesAt < 60000) return codes;
    try { const sn = await BA.doc('hzCodes').get(), d = sn.exists ? sn.data() || {} : {}; codes = shape(d); codesAt = Date.now(); codesOk = true; }
    catch (e) { log('hz codes: ' + e.message); if (!codes) { codes = { m: {}, nm: {}, x: {}, next: 1 }; codesOk = false; } }
    return codes;
  }
  // naye larke ko agla number (naam ki tarteeb se pehli dafa) · naam badle to sirf naam taza. true = koi naya code laga
  async function codesSync() {
    const h = hz(); if (!h) return false;
    const c = await codesGet(), fresh = h.rows.filter(r => r.p && !c.m[r.p]).sort((a, b) => String(a.n).localeCompare(String(b.n)));
    const ren = h.rows.filter(r => r.p && c.m[r.p] && c.nm[r.p] !== r.n), back = h.rows.filter(r => r.p && c.m[r.p] && c.x && c.x[r.p]);   // v1.4: hataya larka wapas
    if (!fresh.length && !ren.length && !back.length) return false;
    if (!codesOk) { log('hz codes: server se list nahi parhi — naya code abhi nahi (purane code mehfooz)'); return false; }   // v1.9
    if (!fresh.length) {   // sirf naam / wapsi — number ko haath nahi lagta
      const nm = {}, x = {};
      for (const r of ren) nm[r.p] = String(r.n || r.p);
      for (const r of back) x[r.p] = 0;
      try { await BA.doc('hzCodes').set(Object.assign({ nm, at: Date.now() }, back.length ? { x } : {}), { merge: true }); Object.assign(c.nm, nm); if (back.length) c.x = Object.assign({}, c.x, x); } catch (e) { log('hz codes likhna: ' + e.message); }
      return false;
    }
    let got = null;   // v1.9: naya number transaction mein — taza doc dekh kar, pehle wale phone ka number kabhi nahi likha jata
    try {
      const ref = BA.doc('hzCodes');
      got = await (biz.firestore || biz).runTransaction(async t => {
        const sn = await t.get(ref), d = shape(sn.exists ? sn.data() || {} : {});
        const used = Object.values(d.m).map(Number).filter(n => n > 0), m = {}, nm = {}, x = {};
        let next = Math.max(d.next, used.length ? Math.max(...used) + 1 : 1);
        for (const r of fresh) { if (d.m[r.p]) continue; m[r.p] = next++; nm[r.p] = String(r.n || r.p); }
        for (const r of h.rows) if (r.p && d.m[r.p] && d.nm[r.p] !== r.n) nm[r.p] = String(r.n || r.p);
        for (const r of h.rows) if (r.p && d.m[r.p] && d.x[r.p]) x[r.p] = 0;
        t.set(ref, Object.assign({ m, nm, next, at: Date.now() }, Object.keys(x).length ? { x } : {}), { merge: true });
        return { d, m, nm, x, next };
      });
    } catch (e) { log('hz codes likhna: ' + e.message); return false; }
    codes = shape(got.d); Object.assign(codes.m, got.m); Object.assign(codes.nm, got.nm); codes.x = Object.assign({}, codes.x, got.x); codes.next = got.next; codesAt = Date.now();
    const nNew = Object.keys(got.m).length; if (nNew) log('🔢 hz: naya code ' + Object.entries(got.m).map(([p, n]) => n + ' ' + (got.nm[p] || '')).join(', '));
    return nNew > 0;
  }
  const live = c => Object.keys(c.m).filter(p => !(c.x && c.x[p]));   // v1.4: hataye hue larke bahar
  const byCode = (c, n) => { const p = live(c).find(k => Number(c.m[k]) === n); return p ? { phone: p, code: n, name: String(c.nm[p] || p) } : null; };
  const listText = c => { const L = live(c).map(p => [Number(c.m[p]), String(c.nm[p] || p)]).sort((a, b) => a[0] - b[0]); return '👥 *Larkon ke code* (bahar jana ho to Business number par sirf apna code likhein):\n\n' + L.map(x => `${x[0]}  ${x[1]}`).join('\n') + '\n\nWapas aa kar wohi code dobara likhein.'; };
  async function approvers() {
    if (appr && Date.now() - apprAt < 60000) return appr;
    let mk = '', mb = ''; try { const w = await BA.doc('waParchi').get(), d = w.exists ? w.data() || {} : {}; mk = String((Array.isArray(d.prFrom) && d.prFrom[0]) || ''); mb = String((Array.isArray(d.prTo) && d.prTo[0]) || ''); } catch {}
    mk = norm(mk || '03450412515'); mb = norm(mb);
    appr = [{ p: mk, n: 'Malik' }].concat(mb && mb !== mk ? [{ p: mb, n: 'Mubeen' }] : []); apprAt = Date.now(); return appr;
  }
  async function call(body) {
    if (!key || Date.now() - keyAt > 5 * 60000) { try { const sn = await BA.doc('hazriKey').get(); key = String((sn.exists && (sn.data() || {}).k) || ''); keyAt = Date.now(); } catch (e) { log('hz chaabi: ' + e.message); } }
    if (!key) return { ok: false, err: 'nokey' };
    try {
      const ac = new AbortController(), tm = setTimeout(() => ac.abort(), 12000);
      const r = await fetch(URL_IN, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...body, k: key }), signal: ac.signal }).finally(() => clearTimeout(tm));
      let j = null; try { j = await r.json(); } catch {}
      if (j && typeof j === 'object') return j;
      return { ok: false, err: 'http ' + r.status };
    } catch (e) { return { ok: false, err: 'net ' + String(e.message || e).slice(0, 60) }; }
  }
  const errText = e => e === 'nokey' ? 'Hazri app abhi juri nahi (Blue Khata → Reports → "Hazri app jorein").' : e === 'key' ? 'Hazri app ki chaabi nahi mili — Blue Khata → Reports → "Hazri app dobara jorein".' : e === 'staff' ? 'Yeh larka hazri app mein chalu nahi.' : 'Hazri app se rabta nahi hua (' + e + '). Thori der baad dobara likhein.';
  const putL = async (id, o) => put(id, CARD && CARD.route ? await CARD.route(o) : o);   // v1.3: larke wala paigham (bina mobile = doosre larke ka phone)
  // v1.5: 👔 manager (hzSet.mg = larke ka code) — bahar jane ki request / khabar sirf us ko; na ho = malik + Mubeen
  let mgC = 0, mgAt = 0, apL = null, ipOn = true; const okBy = new Map();
  async function outAp() {
    if (Date.now() - mgAt > 60000) { mgAt = Date.now(); try { const sn = await BA.doc('hzSet').get(), d = (sn.exists && sn.data()) || {}; mgC = Number(d.mg || 0) || 0; apL = Array.isArray(d.ap) ? d.ap.map(String).slice(0, 12) : null; ipOn = d.ip !== false; } catch (e) { log('hz manager: ' + e.message); } }
    const want = apL && apL.length ? apL : (mgC ? [String(mgC)] : []);
    if (want.length) {   // v1.6: malik ke chune hue (kai) log — 'mk' Malik · 'mb' Mubeen · larke ka code
      const ap = await approvers(), c = await codesGet(), out = [];
      for (const k of want) {
        let x = null;
        if (k === 'mk') x = ap[0]; else if (k === 'mb') x = ap.find(a => a.n === 'Mubeen') || null;
        else { const st = byCode(c, Number(k)); if (st) x = { p: st.phone, n: String(st.name).split(' ')[0] + ' (Manager)', mg: 1 }; }
        if (x && x.p && !out.some(o => o.p === x.p)) out.push(x);
      }
      if (out.length) return out;
    }
    return approvers();
  }
  const tellOut = async (id, txt, extra, skip) => { const L = await outAp(); await Promise.all(L.filter(a => a.p !== skip).map(a => put(`${id}-${a.p.slice(-4)}`, { to: a.p, nm: a.n, kind: a.mg ? 'hz' : 'rem', txt, ...(extra || {}) }).catch(e => log('hz khabar: ' + e.message)))); };   // v1.7: sab ko ek saath (pehle ek ek)
  const apName = async () => { const L = await outAp(); return L.map(a => a.n).join(' / '); };
  const codeMsg = (code, name) => `🪪 *${name}* — aap ka code: *${code}*\n\nBahar jana ho to is number par likhein:\n${outList(code)}\n\nIjazat ka jawab aap ke number par aayega.\nWapas aa kar sirf *${code}* likhein.`;
  async function sendCodes() {
    const c = await codesGet(true), L = live(c), stamp = Date.now().toString(36); let n = 0;
    for (const ph of L) { try { await putL(`hzcs-${stamp}-${c.m[ph]}`, { to: ph, kind: 'hz', txt: codeMsg(Number(c.m[ph]), String(c.nm[ph] || ph)) }); n++; } catch (e) { log('hz code bhejna: ' + e.message); } }
    return n;
  }
  const tell = async (id, txt, extra, skip) => { for (const a of await approvers()) if (a.p !== skip) await put(`${id}-${a.p.slice(-4)}`, { to: a.p, nm: a.n, kind: 'rem', txt, ...(extra || {}) }); };

  // ---- v1.1: number se hazri (sirf malik / Mubeen) ----
  const inOf = r => String((r && r.i) || '').slice(0, 5);
  // v1.18: 🔕 roz wale hazri ke paigham — malik ne band kiye (rz 1 = phir se malik ko bhi)
  let rzV = false, rzAt = 0;
  async function rzOn() { if (Date.now() - rzAt < 5 * 60000) return rzV; try { const s = await BA.doc('reportConfig').get(), d = (s.exists && s.data()) || {}; rzV = d.rz === 1 || d.rz === true; rzAt = Date.now(); } catch (e) { log('hz rz: ' + e.message); } return rzV; }
  const tellDaily = async (id, txt) => { const on = await rzOn(); for (const a of await approvers()) if (on || a.n !== 'Malik') await put(`${id}-${a.p.slice(-4)}`, { to: a.p, nm: a.n, kind: 'rem', txt }); };
  function todayText(c, head) {
    const h = hz(), L = live(c).map(p => [Number(c.m[p]), String(c.nm[p] || p), p]).sort((a, b) => a[0] - b[0]);
    return head + '\n\n' + L.map(x => { const r = h ? h.rows.find(q => String(q.p || '') === x[2]) : null, t = inOf(r); return `${t ? '✅' : '⬜'} ${x[0]}  ${x[1]}${t ? ' — ' + t : ''}`; }).join('\n');
  }
  async function mark(ctx, text) {
    const ap = await approvers(), c = await codesGet();
    if (!ap.some(a => a.p === ctx.from)) { if (!ctx.by && !Object.prototype.hasOwnProperty.call(c.m, ctx.from)) return false; await ctx.reply('✕ Hazri sirf malik / Mubeen laga sakte hain.'); return true; }
     if (!Object.keys(c.m).length) { await ctx.reply('⚠️ Abhi koi code nahi bana — hazri app juri nahi ya aaj ka data nahi aaya.'); return true; }
    const by = ctx.by || (ap.find(a => a.p === ctx.from) || {}).n || 'WhatsApp', wid = String(ctx.wid || Date.now()).replace(/[^a-zA-Z0-9]/g, '').slice(0, 30);
    if (HZLS.test(text)) { await ctx.reply(todayText(c, '👥 *Aaj ki hazri* (✅ lagi · ⬜ nahi)') + '\n\nLagane ke liye: hazri 1 3 5'); return true; }
    let m = text.match(HZNO);
    if (m) {
      const st = byCode(c, Number(m[1])); if (!st) { await ctx.reply(`✕ Code ${m[1]} nahi mila ("hazri list" likh kar dekhein).`); return true; }
      const r = await call({ a: 'unin', phone: st.phone, by });
      await ctx.reply(r.ok ? `↩ ${st.code} ${st.name} ki hazri (${r.t}) wapas ho gayi.` : r.err === 'none' ? `• ${st.code} ${st.name} ki aaj hazri lagi hi nahi.` : r.err === 'own' ? `✕ ${st.code} ${st.name} ne hazri khud app se lagayi thi — wo hazri app se hi badlegi.` : r.err === 'outdone' ? `✕ ${st.code} ${st.name} ka Check-Out lag chuka — hazri app se badlein.` : '⚠️ ' + errText(r.err));
      return true;
    }
    m = text.match(HZIN); if (!m) return false;
    const nums = [...new Set(m[1].split(/[\s,]+/).map(Number).filter(n => n > 0))], found = [], miss = [];
    for (const n of nums) { const st = byCode(c, n); if (st) found.push(st); else miss.push(n); }
    if (!found.length) { await ctx.reply(`✕ In mein se koi code nahi mila: ${miss.join(', ')} ("hazri list" likh kar dekhein).`); return true; }
    const r = await call({ a: 'in', phones: found.map(x => x.phone), by });
    if (!r.ok) { await ctx.reply('⚠️ ' + errText(r.err)); return true; }
    const L = [], okN = [];
    for (const st of found) { const x = (r.res || []).find(q => q.phone === st.phone) || {};
      if (x.st === 'ok') { okN.push(`${st.code} ${st.name}`); L.push(`✅ ${st.code} ${st.name} — ${x.t}${Number(x.late) > 0 ? ' (' + dur(Number(x.late)) + ' late)' : ''}`); }
      else if (x.st === 'had') L.push(`• ${st.code} ${st.name} — pehle se lagi (${x.t})`);
      else L.push(`✕ ${st.code} ${st.name} — hazri app mein chalu nahi`); }
    for (const n of miss) L.push(`✕ code ${n} nahi mila`);
    await ctx.reply(`👥 Hazri (${okN.length} lagi):\n` + L.join('\n') + (okN.length ? '\n\nGhalti ho to: hazri nahi <code>' : ''));
    if (okN.length) await tell(`hzi-${wid}`, `👥 ${by} ne hazri lagayi (${r.t}): ${okN.join(', ')}`, null, ctx.from);
    dayAt = 0;
    return true;
  }
  // wajah chuni -> hazri app ko bhejo
  async function goOut(st, ri, ctx) {
    const [reason, minutes] = Array.isArray(ri) ? ri : REASONS[ri], [r] = await Promise.all([call({ a: 'out', phone: st.phone, reason, minutes, free: FREE, by: ctx.by }), outAp().catch(() => null)]);   // v1.7: list saath garam
    const tag = `${st.code} ${st.name}`, wid = String(ctx.wid || Date.now()).replace(/[^a-zA-Z0-9]/g, '').slice(0, 30);
    if (!r.ok) {
      if (r.err === 'out') { outNow.add(st.phone); bMark(st.code, 'o', { old: 1 }); return ctx.reply(`ℹ️ ${tag} pehle se BAHAR likha hai. Wapas aa gaye ho to dobara ${ctx.card ? 'card scan karein' : ctx.page ? 'screen par apna naam dabayein' : st.code + ' likhein'}.`); }
      if (r.err === 'pending') { bMark(st.code, 'q'); return remindOut(st, reason, minutes, ctx, tag); }   // v1.15: 🔔 wohi baqi request dobara ijazat dene walon ko
      log('hz out: ' + r.err); return ctx.reply('⚠️ ' + errText(r.err));
    }
    if (r.st === 'approved') {
      outNow.add(st.phone); bMark(st.code, 'o', { r: reason, m: minutes });
      await ctx.reply(`✅ ${tag}: ijazat hai — ${reason}.\nWapas aa kar ${ctx.card ? 'card scan karein' : ctx.page ? 'screen par apna naam dabayein' : st.code + ' likhein'}.`);
      if (ctx.card) await putL(`hzc-o-${wid}`, { to: st.phone, kind: 'hz', txt: `🚶 *${st.name}* — bahar: ${reason} (${t12(clock())}). Wapas aa kar card scan karein.` });
      return tellOut(`hzo-${wid}`, `🚶 ${tag} bahar gaya — ${reason} · ${t12(clock())}\n(aaj ki ${nth(Number(r.n) || 1)} — khud manzoor)`, null, ctx.from);
    }
    // v1.7 (malik: 'fastest'): request ijazat dene walon ko PEHLE aur sab ko ek saath; larke ka '⏳' saath saath
    const rq = tellOut(`hzq-${r.id}`, `❓ ${tag} bahar jana chahta hai — ${reason} (${minutes} min)\n(aaj ki ${nth(Number(r.n) || 1)})\n\nIS paigham par reply karein:\n1 = ijazat di\n2 = ijazat nahi di`, { hq: String(r.id), hj: String(ctx.jid || ''), hc: st.code, hn: st.name, hr: reason, hm: Number(minutes) || 0, hf: st.phone, ...(ctx.card ? { hp: st.phone, hs: String(ctx.sid || '') } : {}), ...(ctx.hb ? { hb: String(ctx.hb) } : {}) });   // v1.13: hb = screen wali request ka path
    pqAdd(r.id, { c: st.code, n: st.name, p: st.phone, r: reason, m: Number(minutes) || 0, ...(ctx.card ? { hp: st.phone, hs: String(ctx.sid || '') } : {}), ...(ctx.hb ? { hb: String(ctx.hb) } : {}) });   // v1.14: ⌛ 10 min ka hisaab
    const nm = await apName(); bMark(st.code, 'q');
    await Promise.all([rq, Promise.resolve(ctx.reply(`⏳ ${tag}: ${reason} (${minutes} min) ki ijazat ${nm} se maangi hai — jawab aap ke number par aayega.`)).catch(e => log('hz jawab: ' + e.message))]);
  }
  // v1.15: 🔔 baqi request par larka dobara maange = WOHI request (hazri id) ijazat dene walon ko dobara — us par 1 / 2 chalta hai (decide: waOut hq)
  async function remindOut(st, reason, minutes, ctx, tag) {
    const q = pqLoad(); let id = '', x = null;
    for (const [k, v] of Object.entries(q)) if (v && v.p === st.phone && (!x || Number(v.at) > Number(x.at))) { id = k; x = v; }
    if (!id) { dayAt = 0; const row = rowOf(st.phone); if (row && Array.isArray(row.q) && row.q[0]) { id = String(row.q[0]); x = { r: String(row.q[1] || '') }; } }
    const lf = () => { const l = pqLeft(st.phone); return l ? `\n(${l} min mein jawab na aaya to khud cancel ho jayegi, phir dobara bhej sakte ho.)` : ''; };
    if (!id) { log(`🔔 hz: ${tag} ki baqi request ki pehchan nahi mili — dobara nahi bheji`); return ctx.reply(`⏳ ${tag} ki pehli request ka jawab abhi nahi aaya — intezar karein.` + lf()); }
    const ex = { ...(ctx.card ? { hp: st.phone, hs: String(ctx.sid || '') } : {}), ...(ctx.hb ? { hb: String(ctx.hb) } : {}) };
    const r0 = String((x && x.r) || reason || ''), m0 = Number(x && x.m) || (r0 === reason ? Number(minutes) || 0 : Number((Object.values(OUTC).concat(REASONS).find(o => o[0] === r0) || [])[1]) || 0);
    if (q[id]) { Object.assign(q[id], ex); pqSave(); }   // naya screen / kiosk wala raasta — ⌛ cancel ki khabar wahan bhi
    else pqAdd(id, { c: st.code, n: st.name, p: st.phone, r: r0, m: m0, ad: 1, ...ex });   // PC ki yaad se bahar (purani) — ab ⌛ 10 min ka hisaab
    const ago = Date.now() - (remAt.get(id) || 0);
    if (ago < REM_GAP) return ctx.reply(`⏳ ${tag}: pehli request (${r0}) ka jawab abhi nahi aaya — ${Math.max(1, Math.round(ago / 1000))} s pehle hi dobara bheji thi, intezar karein.` + lf());
    remAt.set(id, Date.now()); if (remAt.size > 200) remAt.delete(remAt.keys().next().value);
    const sid = id.replace(/[^a-zA-Z0-9]/g, '').slice(0, 30), how = ctx.card ? 'card scan kiya' : ctx.page ? 'screen par naam dabaya' : 'dobara likha';
    const rq = tellOut(`hzq-${sid}-r${Date.now().toString(36)}`, `🔔 YAAD-DIHANI — ${tag} bahar jana chahta hai — ${r0}${m0 ? ' (' + m0 + ' min)' : ''}\nPehli request ka jawab abhi nahi aaya (larke ne ${how}).\n\nIS paigham par reply karein:\n1 = ijazat di\n2 = ijazat nahi di`, { hq: id, hj: String(ctx.jid || ''), hc: st.code, hn: st.name, hr: r0, hm: m0, hf: st.phone, ...ex });
    log(`🔔 hz: ${tag} ki baqi request (${r0}) ijazat dene walon ko DOBARA bheji`);
    const nm = await apName();
    await Promise.all([rq, Promise.resolve(ctx.reply(`⏳ ${tag}: pehli request (${r0}) ka jawab abhi nahi aaya — ${nm} ko 🔔 DOBARA bhej di.` + lf())).catch(e => log('hz jawab: ' + e.message))]);
  }
  async function goBack(st, ctx) {
    const r = await call({ a: 'back', phone: st.phone, by: ctx.by }), tag = `${st.code} ${st.name}`, wid = String(ctx.wid || Date.now()).replace(/[^a-zA-Z0-9]/g, '').slice(0, 30);
    outNow.delete(st.phone);
    if (!r.ok) { if (r.err === 'notout') { bMark(st.code, ''); return null; } log('hz back: ' + r.err); await ctx.reply('⚠️ ' + errText(r.err)); return true; }
    bMark(st.code, '');
    const rb = Promise.resolve(ctx.reply(`✅ ${tag} wapas — ${dur(Number(r.mins) || 0)} bahar raha${r.reason ? ' (' + r.reason + ')' : ''}.`)).catch(e => log('hz wapsi: ' + e.message));   // v1.7: khabar saath saath
    { const txt = `↩️ ${tag} wapas aa gaya — ${dur(Number(r.mins) || 0)} bahar raha${r.reason ? ' (' + r.reason + ')' : ''} · ${t12(clock())}`, g = okBy.get(st.phone); okBy.delete(st.phone);
      if (g && g.p) { if (g.p !== ctx.from) await put(`hzb-${wid}-${g.p.slice(-4)}`, { to: g.p, nm: g.n, kind: g.mg ? 'hz' : 'rem', txt }); }   // v1.6: sirf jis ne ijazat di
      else await tellOut(`hzb-${wid}`, txt, null, ctx.from); }
    await rb;
    return true;
  }
  // malik / Mubeen ka jawab (request wale paigham par reply 1 / 2). true = yeh hamara tha
  async function decide(ctx) {
    const yes = YES.test(ctx.text), no = NO.test(ctx.text); if ((!yes && !no) || !ctx.quoted) return false;
    let job = null; const jq = Q.where('wid', '==', String(ctx.quoted)).limit(1).get().then(q => { if (!q.empty) job = q.docs[0].data() || {}; }).catch(e => log('hz jawab: ' + e.message));
    const [ap, oap] = await Promise.all([approvers(), outAp(), jq]);   // v1.7: teeno sawal ek saath
    if (!job || (!job.hq && !job.he)) return false; let me = ctx.fromMe ? ap[0] : ap.find(a => a.p === ctx.from);
    if (!me && job.hq) me = oap.find(a => a.p === ctx.from);
    if (!me) return false;
    if (job.he) {   // v1.2: 🏠 card se jaldi chhutti ki request
      if (!CARD) return false;
      const wid0 = String(ctx.wid || Date.now()).replace(/[^a-zA-Z0-9]/g, '').slice(0, 30);
      const txt0 = await CARD.homeDecide(job, yes, me);
      if (ctx.fromMe) await put(`hzr-${wid0}`, { to: me.p, nm: me.n, kind: 'rem', txt: txt0 }); else await ctx.reply(txt0);
      for (const a of ap) if (a.p !== me.p) await put(`hzd-${wid0}-${a.p.slice(-4)}`, { to: a.p, nm: a.n, kind: 'rem', txt: `ℹ️ ${me.n}: ${txt0}` });
      return true;
    }
    const tag = `${job.hc || ''} ${job.hn || ''}`.trim(), r = await call({ a: yes ? 'ok' : 'no', id: job.hq, by: me.n }), wid = String(ctx.wid || Date.now()).replace(/[^a-zA-Z0-9]/g, '').slice(0, 30);
    const back = txt => ctx.fromMe ? put(`hzr-${wid}`, { to: me.p, nm: me.n, kind: 'rem', txt }) : ctx.reply(txt);
    if (r.ok || r.err === 'done' || r.err === 'gone') pqDel(job.hq);   // v1.14: faisla ho gaya — ⌛ khud cancel nahi
    if (!r.ok) { await back(r.err === 'done' ? `ℹ️ ${tag}: is ka jawab pehle ho chuka — ${r.st === 'approved' || r.st === 'returned' ? 'IJAZAT' : r.st === 'rejected' ? 'MANA' : r.st}${r.by ? ' (' + r.by + ')' : ''}.` : r.err === 'gone' ? `✕ ${tag}: yeh request ab nahi mili.` : '⚠️ ' + errText(r.err)); return true; }
    const okd = r.st === 'approved';
    const lp = String(job.hf || job.hp || ''), hm = Number(job.hm) || 0, t0 = clock(), W = [], bg = (x, w) => W.push(Promise.resolve(x).catch(e => log('hz ' + w + ': ' + e.message)));
    // v1.7 (malik: 'fastest'): larke ka ijazat nama SAB SE PEHLE; jawab dene wale ki tasdeeq + baqi ki khabar saath saath (neeche W)
    if (lp) bg(putL(`hzf-${wid}`, { to: lp, kind: 'hz', txt: okd
      ? `📝 *IJAZAT NAMA*\n\nNaam: *${tag}*\nWajah: ${job.hr || '-'}\n` + (hm ? `Waqt: ${hm} min · ${t12(t0)} se ${t12(new Date(t0.getTime() + hm * 60000))} tak\n` : `Gaya: ${t12(t0)}\n`) + `Ijazat: ${me.n}\n\nWapas aa kar *${job.hc}* likhein${job.hp ? ' (ya card scan karein)' : job.hb ? ' (ya screen par apna naam dabayein)' : ''}.`
      : `🚫 *${tag}* — ${me.n} ne bahar jane ki ijazat NAHI di${job.hr ? ' (' + job.hr + ')' : ''}.` }), 'nama');
    else if (job.hj && ctx.sendJid) { try { await ctx.sendJid(String(job.hj), okd ? `✅ ${tag}: ${me.n} ne ijazat de di — ja sakte ho.\nWapas aa kar ${job.hc} likhein.` : `🚫 ${tag}: ${me.n} ne ijazat nahi di.`); } catch (e) { log('hz larke ko jawab: ' + e.message); } }
    bMark(job.hc, okd ? 'o' : '', okd ? { r: job.hr, m: hm } : null);   // v1.16: wajah + minute (stop watch) · v1.13: 🖥 screen par haal (WhatsApp wali request ka bhi)
    if (job.hb && BAH) bg(BAH.decided(String(job.hb), okd, me.n, Number(job.hc)), 'screen');   // v1.13: 🖥 screen wali request par bhi faisla
    bg(back(okd ? `✅ ${tag} ko ijazat de di${job.hr ? ' (' + job.hr + ')' : ''}.` : `🚫 ${tag} ko ijazat nahi di.`), 'tasdeeq');
    for (const a of oap) if (a.p !== me.p) bg(put(`hzd-${wid}-${a.p.slice(-4)}`, { to: a.p, nm: a.n, kind: a.mg ? 'hz' : 'rem', txt: okd ? `ℹ️ ${me.n} ne ${tag} ko bahar jane ki ijazat de di${job.hr ? ' (' + job.hr + ')' : ''}.` : `ℹ️ ${me.n} ne ${tag} ko mana kar diya.` }), 'khabar');
    // v1.12 (malik 12 Dec: 'jis larke ko ijazat mile us ka print thermal se · larke ki photo bhi · default on'): dukan ke thermal par ijazat nama — pos-khata-sync ijSlip
    if (okd && ipOn) bg(biz.collection('khataPrints').doc('ij' + wid).create({ j: JSON.stringify({ k: 'ij', n: String(job.hn || ''), c: Number(job.hc) || 0, w: String(job.hr || ''), m: hm, a: t12(t0), b: hm ? t12(new Date(t0.getTime() + hm * 60000)) : '', by: String(me.n || '') }), name: ('Ijazat ' + tag).slice(0, 80), byName: String(me.n || '').slice(0, 60), status: 'new', by: 'pc-hz', at: Date.now() }), 'print');
    if (okd) { const c = await codesGet(), st = byCode(c, Number(job.hc)); if (st) { outNow.add(st.phone); okBy.set(st.phone, { p: me.p, n: me.n, mg: me.mg ? 1 : 0 }); if (okBy.size > 80) okBy.delete(okBy.keys().next().value); } }
    if (job.hp) {   // v1.2: card se aayi request — kiosk ka doc (larke ko form upar ja chuka)
      if (!lp) await putL(`hzc-d-${wid}`, { to: String(job.hp), kind: 'hz', txt: okd ? `✅ *${job.hn || ''}* — ${me.n} ne ijazat de di${job.hr ? ' (' + job.hr + ')' : ''}. Ja sakte ho, wapas aa kar card scan karein.` : `🚫 *${job.hn || ''}* — ${me.n} ne bahar jane ki ijazat nahi di.` });
      if (CARD) await CARD.outDecided(job, okd, me).catch(e => log('hz card jawab: ' + e.message));
    }
    await Promise.all(W);
    return true;
  }
  // aane wala paigham. ctx: { text, jid, from (number ya ''), quoted, wid, khBusy (kharcha menu chal raha), reply(txt), sendJid(jid, txt) }. true = hamara tha
  // v1.3: 🍽 roti — sirf malik / Mubeen
  async function roti(ctx, text) {
    const ap = await approvers(), me = ctx.fromMe ? ap[0] : ap.find(a => a.p === ctx.from); if (!me) return false;
    const m = text.match(ROTI), wid = String(ctx.wid || Date.now()).replace(/[^a-zA-Z0-9]/g, '').slice(0, 30);
    let txt;
    if (m[2]) txt = CARD.rotiStop(me.n);
    else if (!m[1]) txt = '🍽 Roti kitne minute ki? Minute saath likhein, jaise:\n*roti 30*';
    else { const n = Number(m[1]); txt = n < 5 || n > 180 ? '✕ Minute 5 se 180 tak likhein, jaise: roti 30' : await CARD.rotiStart(n, me.n); }
    if (ctx.fromMe) await put(`hzrt-${wid}`, { to: me.p, nm: me.n, kind: 'rem', txt }); else await ctx.reply(txt);
    if (/^🍽 Roti (shuru|ka waqt band)/.test(txt)) for (const a of ap) if (a.p !== me.p) await put(`hzrt-${wid}-${a.p.slice(-4)}`, { to: a.p, nm: a.n, kind: 'rem', txt: `ℹ️ ${me.n}: ${txt.split('\n')[0]}` });
    return true;
  }
  async function rotiReply(ctx, text) {
    let job = null; try { const q = await Q.where('wid', '==', String(ctx.quoted)).limit(1).get(); if (!q.empty) job = q.docs[0].data() || {}; } catch (e) { log('hz roti jawab: ' + e.message); }
    if (!job || !job.rt) return false;
    const ap = await approvers(), me = ctx.fromMe ? ap[0] : ap.find(a => a.p === ctx.from); if (!me) return false;
    const nums = text.split(/[\s,]+/).map(Number).filter(n => Number.isFinite(n) && n >= 0), wid = String(ctx.wid || Date.now()).replace(/[^a-zA-Z0-9]/g, '').slice(0, 30);
    const txt = await CARD.rotiAns(job, nums, me);
    if (ctx.fromMe) await put(`hzra-${wid}`, { to: me.p, nm: me.n, kind: 'rem', txt }); else await ctx.reply(txt);
    if (/^(🍽|👍)/.test(txt)) for (const a of ap) if (a.p !== me.p) await put(`hzra-${wid}-${a.p.slice(-4)}`, { to: a.p, nm: a.n, kind: 'rem', txt: `ℹ️ ${me.n}: ${txt}` });
    return true;
  }
  async function handle(ctx) {
    const text = String(ctx.text || ''); if (!text) return false;
    if (CARD && !ctx.quoted && text.length <= 30 && ROTI.test(text)) { if (await roti(ctx, text)) return true; }
    if (CARD && ctx.quoted && text.length <= 160 && NUMS.test(text)) { if (await rotiReply(ctx, text)) return true; }
    if (!ctx.quoted && BATAYA.test(text) && CARD) {   // v1.2: 'bataya 3 7' — sirf malik / Mubeen
      const ap = await approvers(), me = ap.find(a => a.p === ctx.from); if (!me) return false;
      const nums = [...new Set(text.match(BATAYA)[1].split(/[\s,]+/).map(Number).filter(n => n > 0))];
      await ctx.reply(await CARD.told(nums, me.n)); return true;
    }
    const big = !ctx.quoted && text.length <= 160 && (HZIN.test(text) || HZNO.test(text) || HZLS.test(text));
    if (!big && text.length > 30) return false;
    ctx.by = (ctx.from && who && who(ctx.from)) || '';
    if (big) return mark(ctx, text);
    if (!ctx.quoted && CSEND.test(text)) {   // v1.5: 'codes bhejo' — sirf malik / Mubeen
      const ap = await approvers(); if (!ctx.fromMe && !ap.some(a => a.p === ctx.from)) return false;
      const n = await sendCodes(); await ctx.reply(`📲 ${n} larkon ko un ka code + bahar jane ke code bhej diye.`); return true;
    }
    const m2 = !ctx.quoted && text.match(OUT2);
    if (m2) {   // v1.5: '<code>-<wajah>' = seedhi request
      if (ctx.khBusy) return false;
      const c2 = await codesGet(), st = byCode(c2, Number(m2[1])); if (!st) return false;
      const rc = OUTC[Number(m2[2])];
      if (!rc) { await ctx.reply(`✕ Wajah ka code ${m2[2]} nahi hai. Yeh likhein:\n${outList(st.code)}`); return true; }
      if (!ctx.by) ctx.by = st.name;
      if (!hz()) { await ctx.reply('⚠️ Aaj ka hazri data abhi nahi aaya — thori der baad dobara likhein.'); return true; }
      // v1.13: yahan PC ki purani yaad (outNow / hazri-day q / b) nahi — 'nahi' ya wapsi ke foran baad bhi nayi request bane. Sach mein bahar / baqi = hazri app ka jawab (goOut).
      pend.delete(String(ctx.jid || ctx.from));
      await goOut(st, rc, ctx); return true;
    }
    if (ctx.quoted) return decide(ctx);
    const c = await codesGet();
    if (LIST.test(text)) { const ap = await approvers(); if (!ap.some(a => a.p === ctx.from)) return false; if (!Object.keys(c.m).length) { await ctx.reply('⚠️ Abhi koi code nahi bana — hazri app juri nahi ya aaj ka data nahi aaya.'); return true; } await ctx.reply(listText(c)); return true; }
    const m = text.match(CODE); if (!m) return false;
    const n = Number(m[1]), key2 = String(ctx.jid || ctx.from), p = pend.get(key2);
    if (p && Date.now() - p.at < 10 * 60000) {
      pend.delete(key2);
      if (n === 0) { await ctx.reply('👍 Chhor diya.'); return true; }
      if (n < 1 || n > REASONS.length) { pend.set(key2, p); await ctx.reply(`✕ 1 se ${REASONS.length} tak number bhejein (0 = chhoro).`); return true; }
      if (!ctx.by) ctx.by = p.name;
      await goOut(p, n - 1, ctx); return true;
    }
    if (ctx.khBusy) return false;                       // kharcha / payment ka menu chal raha hai — us ka number us ka
    const st = byCode(c, n); if (!st) return false;     // yeh kisi larke ka code nahi — hamara paigham nahi
    if (!ctx.by) ctx.by = st.name;
    const row = rowOf(st.phone);
    if (!hz()) { await ctx.reply('⚠️ Aaj ka hazri data abhi nahi aaya — thori der baad dobara likhein.'); return true; }
    if (outNow.has(st.phone) || (row && (row.b || []).some(b => Number(b[2]) < 0))) { const r = await goBack(st, ctx); if (r) return true; }
    pend.set(key2, { ...st, at: Date.now() }); if (pend.size > 60) pend.delete(pend.keys().next().value);
    await ctx.reply(`🚶 *${st.code} ${st.name}* — bahar jane ki wajah?\n\n` + REASONS.map((r, i) => `${i + 1}  ${r[0]}`).join('\n') + '\n\nNumber bhejein (0 = chhoro)');
    return true;
  }
  // v1.14: ⌛ 10 min tak jawab nahi = hazri app mein 'no' (by AUTO_BY) + larka / screen / kiosk / ijazat dene walon ko khabar
  async function autoCancel() {
    const q = pqLoad(), t0 = Date.now();
    for (const [id, x] of Object.entries(q)) {
      const age = (t0 - Number((x && x.at) || 0)) / 60000;
      if (!x || age < AUTO_MIN) continue;
      const r = await call({ a: 'no', id, by: AUTO_BY });
      if (!r.ok && r.err !== 'done' && r.err !== 'gone') {   // net / chaabi — agle chakkar mein dobara (2 ghante tak)
        x.tries = (Number(x.tries) || 0) + 1; if (x.tries >= 240) { delete q[id]; GONE.add(id); log(`⌛ hz: ${x.c} ${x.n} ki request cancel nahi hui (${r.err}) — chhor di`); } pqSave(); continue;
      }
      delete q[id]; GONE.add(id); pqSave();
      if (!r.ok) { log(`⌛ hz: ${x.c} ${x.n} ki request ka faisla pehle ho chuka (${r.st || r.err})`); continue; }
      const tag = `${x.c || ''} ${x.n || ''}`.trim(), sid = String(id).replace(/[^a-zA-Z0-9]/g, '').slice(0, 30), quiet = age > AUTO_QUIET;
      log(`⌛ hz: ${tag} ki bahar jane ki request ${Math.round(age)} min jawab nahi — khud cancel${quiet ? ' (purani — paigham nahi)' : ''}`);
      bMark(x.c, '');
      const msg = `⌛ ${AUTO_MIN} minute tak ijazat ka jawab nahi aaya — request khud cancel ho gayi. Zaroorat ho to dobara request bhejein.`;
      if (x.hb && BAH) await Promise.resolve(BAH.decided(String(x.hb), false, AUTO_BY, Number(x.c), msg)).catch(e => log('hz ⌛ screen: ' + e.message));
      if (x.hs && CARD) await Promise.resolve(CARD.outDecided({ hs: x.hs, hp: x.hp, hr: x.r }, false, { n: AUTO_BY }, msg)).catch(e => log('hz ⌛ kiosk: ' + e.message));
      if (quiet) continue;
      if (x.p) await putL(`hzx-${sid}-l`, { to: x.p, kind: 'hz', txt: `⌛ *${tag}* — ${x.r ? x.r + ': ' : ''}${AUTO_MIN} minute tak ijazat ka jawab nahi aaya, request khud CANCEL ho gayi.\nZaroorat ho to dobara request bhejein${x.c && !x.hs && !x.hb && !x.app ? ' (' + x.c + '-<wajah code>)' : ''}.` }).catch(e => log('hz ⌛ larka: ' + e.message));
      await tellOut(`hzx-${sid}`, `⌛ ${tag} ki bahar jane ki request${x.r ? ' (' + x.r + ')' : ''} ${AUTO_MIN} min tak jawab na milne par khud cancel ho gayi.`);
    }
  }
  // har 30 s: naye code -> malik + Mubeen ko list · hazri APP se aayi nayi requests ki khabar (ek dafa)
  async function tick() {
    if (CARD) { try { await CARD.tick(); } catch (e) { log('⚠️ hz card: ' + e.message); } }
    if (BAH) { try { await BAH.tick(); } catch (e) { log('⚠️ hz bahar: ' + e.message); } }   // v1.13: 🖥 bahar screen
    try { await autoCancel(); } catch (e) { log('⚠️ hz ⌛: ' + e.message); }   // v1.14
    const h = hz(); if (!h) return;
    if (await codesSync()) await tell(`hzc-${(await codesGet()).next}`, listText(await codesGet()));
    { const c0 = await codesGet();   // v1.5: har larke ko us ka code ek dafa + manager ko poori list (manager badle = dobara)
      if (Object.keys(c0.m).length && Number(c0.cs) !== CS_VER) { c0.cs = CS_VER; try { await BA.doc('hzCodes').set({ cs: CS_VER }, { merge: true }); const n = await sendCodes(); log('📲 hz: ' + n + ' larkon ko code bheje'); } catch (e) { log('hz code flag: ' + e.message); } }
      const L0 = (await outAp()).filter(a => a.mg), was = String(c0.cmg || '').split(','), nowS = L0.map(a => a.p).sort().join(',');
      if (L0.length && String(c0.cmg || '') !== nowS) { c0.cmg = nowS; try { await BA.doc('hzCodes').set({ cmg: nowS }, { merge: true });
        for (const mg of L0) if (!was.includes(mg.p)) await put(`hzcm-${Date.now().toString(36)}-${mg.p.slice(-4)}`, { to: mg.p, nm: mg.n, kind: 'hz', txt: '👔 Aap ko larkon ki bahar jane ki IJAZAT dene ka haq mila hai — request aap ke paas aayegi (reply 1 = ijazat di · 2 = nahi di).\n\n' + listText(c0) + '\n\nWajah ke code:\n' + Object.keys(OUTC).map(k => `${k}  ${OUTC[k][0]} (${OUTC[k][1]} min)`).join('\n') }); } catch (e) { log('hz manager list: ' + e.message); } } }
    if (!seen) { try { seen = JSON.parse(fs.readFileSync(seenFile, 'utf8')); } catch { seen = null; } }
    if (!seen || seen.d !== h.d) seen = { d: h.d, ids: [] };
    const c = await codesGet(); let ch = false;
    { const t = clock(), mins = t.getHours() * 60 + t.getMinutes();   // v1.1: subah 'kaun kaun aaya?' malik + Mubeen ko (din mein 1 dafa)
      if (mins >= ASK_AT && mins < 12 * 60 && seen.ask !== h.d && Object.keys(c.m).length) { seen.ask = h.d; ch = true; await tellDaily(`hza-${h.d}`, todayText(c, '👥 *Hazri — kaun kaun aaya?*') + '\n\nJo aaye hain un ke code likh dein, jaise:\nhazri 1 3 5'); } }
    for (const r of h.rows) if (r.q && r.q[0] && (Number(r.q[2]) || seen.ids.includes(r.q[0])) && !pqLoad()[String(r.q[0])] && !GONE.has(String(r.q[0]))) pqAdd(r.q[0], { c: c.m[r.p] || '', n: r.n, p: String(r.p || ''), r: r.q[1] || '', ad: 1, ...(Number(r.q[2]) ? {} : { app: 1 }) });   // v1.15: v1.14 se pehle ki baqi (hazri app wali) bhi ⌛ 10 min mein khud cancel
    for (const r of h.rows) if (r.q && r.q[0] && !Number(r.q[2]) && !seen.ids.includes(r.q[0])) {
      seen.ids.push(r.q[0]); ch = true; const code = c.m[r.p] || '';
      pqAdd(r.q[0], { c: code, n: r.n, p: String(r.p || ''), r: r.q[1] || '', app: 1 });   // v1.14
      await tellOut(`hzq-${r.q[0]}`, `❓ ${code} ${r.n} bahar jana chahta hai (hazri app se) — ${r.q[1] || ''}\n\nIS paigham par reply karein:\n1 = ijazat di\n2 = ijazat nahi di`, { hq: String(r.q[0]), hc: code, hn: r.n, hr: r.q[1] || '', hf: String(r.p || '') });
    }
    for (const x of (Array.isArray(h.rq) ? h.rq : [])) if (x && x[0] && !seen.ids.includes(x[0])) {
      seen.ids.push(x[0]); ch = true;
      await tell(`hzn-${x[0]}`, `📝 Nayi request — ${x[1] || ''}\n${x[2] || ''}${x[3] ? '\nWajah: ' + x[3] : ''}\n\nJawab hazri app mein dein.`);
    }
    if (ch) { if (seen.ids.length > 400) seen.ids = seen.ids.slice(-300); try { fs.writeFileSync(seenFile, JSON.stringify(seen)); } catch {} }
  }
  const isStaff = p => !!(codes && codes.m && Object.prototype.hasOwnProperty.call(codes.m, String(p || '')));
  let CARD = null, BAH = null;
  function bMark(code, s, x) { try { if (BAH && Number(code) > 0) BAH.mark(Number(code), s, x); } catch {} }
  try { CARD = require('./hz-card.js')({ biz, log, put, dir, hz, call, approvers, codesGet, tell, tellDaily, goOut, goBack, reasons: REASONS, now, onDay: d => { if (BAH) BAH.day(d); } }); log('🪪 hz-card v' + CARD.ver + ' chalu'); }
  catch (e) { log('⚠️ hz-card.js nahi chala: ' + e.message); }
  try { BAH = require('./hz-bahar.js')({ biz, log, codesGet, byCode, goOut, goBack, outc: OUTC, reasons: REASONS }); log('🖥 hz-bahar v' + BAH.ver + ' chalu'); }   // v1.13: bina login bahar jane ki screen
  catch (e) { log('⚠️ hz-bahar.js nahi chala: ' + e.message); }
  codesGet().catch(() => {});
  // v1.6: app ke chips '📲 Codes bhejo' / '🔗 Scan link Mubeen ko' (sirf malik likh sakta hai — blueAccess)
  let sendDone = '';
  async function sendCmd(d) {
    if (!d || d.st !== 'new' || !d.id || d.id === sendDone || Date.now() - Number(d.at || 0) > 10 * 60000) return;
    sendDone = String(d.id); let r = '', st = 'ok';
    try {
      if (d.a === 'codes') { const n = await sendCodes(); r = n ? `${n} larkon ko code bhej diye` : 'Koi larka nahi mila (hazri app juri hai?)'; if (!n) st = 'x'; }
      else if (d.a === 'scan') {
        const ap = await approvers(), mb = ap.find(a => a.n === 'Mubeen');
        if (!mb) { st = 'x'; r = 'Mubeen ka number nahi mila (WhatsApp Parchi ki setting mein lagayein)'; }
        else { await put(`hzsl-${String(d.id).replace(/[^a-zA-Z0-9]/g, '').slice(0, 20)}`, { to: mb.p, nm: mb.n, kind: 'rem', txt: '📷 *Card scan (hazri)*\n\nIs link par dabayein — Blue Khata seedha card scan (camera) par khulega:\n' + SCAN_URL + '\n\nAap ke phone se scan = hazri seedhi pakki (larke ko selfie nahi lagani).\nLink save kar lein — roz yehi chalega.' }); r = 'Link Mubeen ko bhej diya'; }
      } else if (d.a === 'bahar') {   // v1.13: 🖥 bahar screen ka link malik ke apne WhatsApp par
        const ap = await approvers(), mk = ap[0], s0 = await BA.doc('hzBahar').get(), k = String((s0.exists && (s0.data() || {}).k) || '');
        if (!/^[A-Za-z0-9]{32,64}$/.test(k)) { st = 'x'; r = 'Pehle app mein link banayein'; }
        else if (!mk) { st = 'x'; r = 'Aap ka number nahi mila (WhatsApp Parchi ki setting)'; }
        else { await put(`hzbl-${String(d.id).replace(/[^a-zA-Z0-9]/g, '').slice(0, 20)}`, { to: mk.p, nm: mk.n, kind: 'rem', txt: '🖥 *Bahar jane ki screen* (bina login)\n\nDukan ke PC par yeh link kholein, phir F11 (poori screen):\n' + BAHAR_URL + k + '\n\nLarka apna naam dabaye -> wajah -> request ijazat dene walon ko WhatsApp par.\nYeh link kisi aur ko na bhejein. Bahar chala jaye to app mein 🔄 Naya link (purana foran band).' }); r = 'Link aap ke WhatsApp par bhej diya'; }
      } else if (d.a === 'cards') {   // v1.8: 🪪 card ki tasveer larke ke apne number par
        const ps = Array.isArray(d.ps) ? d.ps.map(String).slice(0, 80) : [], c = await codesGet(true), tag = String(d.id).replace(/[^a-zA-Z0-9]/g, '').slice(0, 16);
        let n = 0; const bad = [];
        for (const ph of ps) {
          const nm = String(c.nm[ph] || ph);
          if (!Object.prototype.hasOwnProperty.call(c.m, ph) || (c.x && c.x[ph])) { bad.push(nm + ' (larka nahi)'); continue; }
          let x = null; try { const sn = await BA.doc('hzcw-' + ph).get(); x = sn.exists ? sn.data() || {} : null; } catch (e) { log('hz card tasveer: ' + e.message); }
          if (!x || String(x.id || '') !== String(d.id) || typeof x.im !== 'string') { bad.push(nm + ' (tasveer nahi mili)'); continue; }
          const buf = Buffer.from(x.im.replace(/^data:image\/[a-z]+;base64,/i, ''), 'base64');
          if (buf.length < 2000 || buf.length > 950000) { bad.push(nm + ' (tasveer kharab)'); continue; }
          const code = Number(c.m[ph]);
          try { await putL(`hzcw-${tag}-${code}`, { to: ph, kind: 'hz', im: buf, txt: `🪪 *${nm}* — aap ka hazri card (code *${code}*)\n\nIs card ko dukan ke PC camera ke saamne dikhayein — hazri / bahar / chhutti isi se lagti hai.\nKisi ko forward na karein. Gum ho jaye to foran malik ko batayein.` }); n++; }
          catch (e) { bad.push(nm + ' (' + String(e.message || e).slice(0, 30) + ')'); continue; }
          try { await BA.doc('hzcw-' + ph).delete(); } catch {}
        }
        r = n ? `${n} larkon ko card WhatsApp par bhej diya${bad.length ? ' · ✕ ' + bad.slice(0, 4).join(', ') + (bad.length > 4 ? ' +' + (bad.length - 4) : '') : ''}` : 'Kisi ko nahi gaya' + (bad.length ? ': ' + bad.slice(0, 4).join(', ') : '');
        if (!n) st = 'x';
        log('🪪 hz cards WhatsApp: ' + n + ' / ' + ps.length);
      } else { st = 'x'; r = 'Hukum samajh nahi aaya'; }
    } catch (e) { st = 'x'; r = String(e.message || e).slice(0, 80); log('hz send: ' + e.message); }
    try { await BA.doc('hzSend').set({ st, r, done: Date.now() }, { merge: true }); } catch (e) { log('hz send jawab: ' + e.message); }
  }
  try { BA.doc('hzSend').onSnapshot(sn => { sendCmd(sn.exists ? sn.data() : null).catch(e => log('hz send: ' + e.message)); }, e => log('⚠️ hzSend: ' + e.message)); } catch {}
  return { handle, tick, isStaff, ver: VER, card: CARD, _: { codesSync, listText, codesGet } };
}
module.exports = makeHz; module.exports.REASONS = REASONS; module.exports.CODE = CODE; module.exports.OUTC = OUTC;
