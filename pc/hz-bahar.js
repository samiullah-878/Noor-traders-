'use strict';
// hz-bahar.js v1.0 (14 Dec 2026) — 🖥 BAHAR JANE KI SCREEN (bina login page, dukan ke PC ka desktop)
// Malik (14 Dec): "ek PC par laga do — us ke desktop ki screen par · larka click kare, upar sab larkon ke naam, aur wo request WhatsApp se bhej sake ·
//   us screen ka link mujhe de dena · default bina password ka open ho".
// Kaise: malik ki app blueAccess/hzBahar {k} (32+ harf ki khufia chaabi) banati hai -> yahan (wa-out ke andar, hz-wa ka module) hzBahar/<k> {j, at, d, nd, cl}
//   = aaj ke hazir larkon ka [code, naam, haal (o bahar · q request · '' andar)] — PHONE NUMBER / TASVEER KABHI NAHI (page bina login hai).
//   Chaabi badli = purana doc + us ki requests foran mitao (purana link band).
//   Page (bahar.html, Firestore REST, bina login) hzBahar/<k>/r/<id> {c, a 'o'|'b', w wajah code, at} sirf NAYA likhta hai (rules) -> yahan WAHI hz-wa
//   goOut / goBack (ijazat dene walon ko WhatsApp, jawab 1 / 2, ijazat nama larke ke WhatsApp par + print) -> nateeja usi doc mein {st, r, pt} -> page par ⏳ / ✅ / 🚫.
//   hz-wa decide() faisla hone par decided() bulata hai (waOut doc ka `hb` = request ka path).
// Hifazat (link bahar chala jaye to spam na ho): minute mein 6 request (sab mila kar) · ek larke ki 20 s mein ek · 10 min purani request nahi ·
//   1 din purani request docs khud mitti hain. AI nahi.
const VER = '1.3';   // v1.3 (14 Dec 2026, malik: 'jo log bahar hon wo neeche aayein aur un ka time stop watch jaisa chale'): bahar wale ki qatar [code, naam, 'o', kab gaya (ms), wajah, minute] — page neeche alag hissa + chalti ghari   // purana: v1.2 (14 Dec 2026): har screen request log mein (code · wapsi / wajah · nateeja) — 'request nahi ja rahi' ki wajah log se
// purana: VER '1.1'   // v1.1 (14 Dec 2026): decided(…, msg) — hz-wa ka ⌛ 10 min khud-cancel apni likhai bhejta hai
const okKey = k => /^[A-Za-z0-9]{32,64}$/.test(String(k || ''));
const pad2 = n => String(n).padStart(2, '0');
const dayOf = t => `${t.getFullYear()}-${pad2(t.getMonth() + 1)}-${pad2(t.getDate())}`;
const short = n => String(n || '').trim().split(/\s+/).slice(0, 2).join(' ').slice(0, 22);
const OV_MS = 15 * 60000;

function makeBahar({ biz, log, codesGet, byCode, goOut, goBack, outc, reasons }) {
  const BA = biz.collection('blueAccess'), HB = biz.collection('hzBahar');
  let K = '', day = null, lastSig = '', lastAt = 0, unR = null, pubT = null, keyAt = 0, cleanAt = 0, busyKey = false;
  const ov = new Map(), seen = new Set(), win = [], perC = new Map();
  const stOf = t => /^✅/u.test(t) ? 'ok' : /^⏳/u.test(t) ? 'q' : /^ℹ/u.test(t) ? 'i' : 'x';
  // v1.3: 'o' par oa = ijazat / bahar jane ka asal waqt (pehle se bahar = old, waqt nahi) + wajah r + minute m — dobara 'o' par wahi rehte hain
  function mark(code, s, x) {
    code = Number(code); const p = ov.get(code), now = Date.now(), keep = s === 'o' && p && p.s === 'o' && now - p.at < OV_MS, X = x || {};
    ov.delete(code); ov.set(code, { s, at: now, oa: s === 'o' ? (keep ? p.oa : X.old ? 0 : now) : 0, r: s === 'o' ? String(X.r || (keep && p.r) || '').slice(0, 20) : '', m: s === 'o' ? Number(X.m || (keep && p.m) || 0) : 0 });
    if (ov.size > 200) ov.delete(ov.keys().next().value); pubSoon();
  }
  const ovOf = code => { const o = ov.get(Number(code)); return o && Date.now() - o.at < OV_MS ? o : null; };
  const sOf = (code, base) => { const o = ovOf(code); return o ? o.s : base; };
  const minOf = r => { const k = String(r || '').trim().toLowerCase(); const x = Object.values(outc || {}).concat(reasons || []).find(v => Array.isArray(v) && String(v[0]).toLowerCase() === k); return x ? Number(x[1]) || 0 : 0; };
  // v1.3: bahar wale ka waqt / wajah / minute — hazri ka ot (HH:MM = minute ka shuru) + ijazat ka asal waqt (oa) qareeb ho to wohi (second tak sahi)
  function outInfo(code, ot0, r0) {
    const o = ovOf(code); let ot = Number(ot0) || 0, r = String(r0 && r0 !== 'bahar' ? r0 : '');
    if (o && o.s === 'o') { if (o.oa && (!ot || (o.oa > ot - 60000 && o.oa - ot < 180000))) ot = o.oa; if (!r && o.r) r = o.r; }
    const m = (o && o.s === 'o' && o.m) || minOf(r);
    return [ot > 0 ? Math.round(ot) : 0, r.slice(0, 20), m > 0 ? m : 0];
  }
  const pubSoon = () => { clearTimeout(pubT); pubT = setTimeout(() => pub().catch(e => log('⚠️ 🖥 bahar list: ' + e.message)), 800); };

  // aaj ke hazir larke — hz-card ka hzDay khulasa (publish ke saath aata hai); na ho = sab larke (hazri app juri na ho tab bhi request chale)
  async function pub(force) {
    if (!K) return;
    const c = await codesGet(), now = Date.now(), today = dayOf(new Date());
    const rows = day && day.d === today && Array.isArray(day.rows) ? day.rows : null, cl = day && day.d === today && day.closed ? 1 : 0;
    let L;
    if (rows) L = rows.filter(r => r && r.i && !r.o && !r.off).map(r => { const s = sOf(r.c, r.out ? 'o' : r.q ? 'q' : ''), e = [Number(r.c), short(r.n), s]; return s === 'o' ? e.concat(outInfo(r.c, r.out ? r.ot : 0, r.out)) : e; });
    else L = Object.keys(c.m || {}).filter(p => !(c.x && c.x[p])).map(p => { const s = sOf(c.m[p], ''), e = [Number(c.m[p]), short(c.nm[p] || ''), s]; return s === 'o' ? e.concat(outInfo(c.m[p], 0, '')) : e; });
    L = L.filter(x => x[0] > 0 && x[1]).sort((a, b) => a[0] - b[0]).slice(0, 120);
    const sig = JSON.stringify([L, cl, rows ? 0 : 1, today]);
    if (!force && sig === lastSig && now - lastAt < 4 * 60000) return;
    await HB.doc(K).set({ j: JSON.stringify(L), at: now, d: today, nd: rows ? 0 : 1, cl, v: VER });
    lastSig = sig; lastAt = now;
  }

  async function wipe(ref) {
    try { for (const x of await ref.collection('r').listDocuments()) await x.delete().catch(() => {}); } catch {}
    await ref.delete().catch(() => {});
  }
  function listen() {
    if (!K || unR) return;
    const my = K;
    unR = HB.doc(K).collection('r').onSnapshot(q => {
      if (my !== K) return;
      for (const ch of q.docChanges()) if (ch.type === 'added') one(ch.doc.ref, ch.doc.data() || {}).catch(e => log('🖥 bahar: ' + e.message));
    }, e => { log('⚠️ 🖥 bahar requests: ' + e.message); unR = null; });
  }
  async function setKey(k) {
    if (k === K || busyKey) return; busyKey = true;
    try {
      if (unR) { try { unR(); } catch {} unR = null; }
      K = k; lastSig = '';
      try { for (const r of await HB.listDocuments()) if (r.id !== K) { await wipe(r); log('🖥 bahar screen: purana link band'); } } catch (e) { log('🖥 bahar purana link: ' + e.message); }
      if (!K) return;
      await pub(true).catch(e => log('⚠️ 🖥 bahar list: ' + e.message));
      listen(); log('🖥 bahar screen chalu (naya link)');
    } finally { busyKey = false; }
  }
  try { BA.doc('hzBahar').onSnapshot(s => { const k = String((s.exists && (s.data() || {}).k) || ''); setKey(okKey(k) ? k : '').catch(e => log('🖥 bahar link: ' + e.message)); }, e => log('⚠️ hzBahar: ' + e.message)); } catch (e) { log('⚠️ hzBahar: ' + e.message); }

  // page ki ek request
  async function one(ref, d) {
    const id = ref.id; if (d.st || seen.has(id)) return; seen.add(id); if (seen.size > 600) seen.delete(seen.values().next().value);
    const lg = `${Number(d.c) || '?'}${d.a === 'b' ? ' wapsi' : ' wajah ' + (Number(d.w) || '?')}`;
    const now = Date.now(), done = (st, r) => (log(`🖥 bahar ${lg} → ${st}: ${String(r || '').replace(/\s+/g, ' ').slice(0, 110)}`), ref.set({ st, r: String(r || '').slice(0, 300), pt: Date.now() }, { merge: true }).catch(e => log('🖥 bahar jawab: ' + e.message)));
    if (!(Number(d.at) > now - 10 * 60000)) return done('x', '⌛ Purani request — dobara dabayein.');
    while (win.length && now - win[0] > 60000) win.shift();
    if (win.length >= 6) return done('x', '✋ Abhi bohat request aayi hain — 1 minute baad dobara dabayein.');
    const code = Number(d.c), c = await codesGet(), st = byCode(c, code);
    if (!st) return done('x', 'Yeh code nahi mila — malik ko batayein.');
    if (now - (perC.get(code) || 0) < 20000) return done('x', '✋ Abhi request gayi hai — thori der intezar karein.');
    win.push(now); perC.set(code, now); if (perC.size > 200) perC.delete(perC.keys().next().value);
    const back = d.a === 'b';
    const ctx = { page: 1, hb: ref.path, by: st.name, wid: 'hb' + id, from: '', jid: '',
      reply: async txt => { txt = String(txt || ''); const s = stOf(txt); await done(s, txt);
        if (back) { if (s === 'ok') mark(code, ''); }
        else if (s === 'q') mark(code, 'q'); else if (s === 'ok' || /BAHAR/.test(txt)) mark(code, 'o'); } };
    try {
      if (back) { const r = await goBack(st, ctx); if (r === null) { await done('i', `ℹ️ ${st.code} ${st.name} bahar likhe hi nahi the — kuch nahi badla.`); mark(code, ''); } return; }
      const rc = outc[Number(d.w)]; if (!rc) return done('x', 'Wajah samajh nahi aayi — dobara dabayein.');
      await goOut(st, rc, ctx);
    } catch (e) { log('🖥 bahar: ' + e.message); await done('x', '⚠️ ' + String(e.message || e).slice(0, 100)); }
  }

  // hz-wa decide(): WhatsApp par 1 / 2 ka faisla -> page wali request par bhi
  async function decided(pathStr, okd, by, code, msg) {
    const p = String(pathStr || ''); if (!/^businesses\/[^/]+\/hzBahar\/[A-Za-z0-9]{32,64}\/r\/[A-Za-z0-9_-]{6,60}$/.test(p)) return;
    mark(code, okd ? 'o' : '');
    try { await biz.firestore.doc(p).set({ st: okd ? 'ok' : 'no', r: msg ? String(msg) : okd ? `✅ ${by || ''} ne ijazat de di — ja sakte ho. Ijazat nama aap ke WhatsApp par.` : `🚫 ${by || ''} ne ijazat NAHI di.`, pt: Date.now() }, { merge: true }); }
    catch (e) { log('🖥 bahar faisla: ' + e.message); }
  }

  // har 30 s (hz-wa tick): chaabi dobara (listener gira ho) · request ka poll (listener chup ho) · purani requests ki safai · list
  async function tick() {
    const now = Date.now();
    if (now - keyAt > 5 * 60000) { keyAt = now; try { const s = await BA.doc('hzBahar').get(), k = String((s.exists && (s.data() || {}).k) || ''); await setKey(okKey(k) ? k : ''); } catch (e) { log('🖥 bahar link: ' + e.message); } }
    if (!K) return;
    listen();
    try { const q = await HB.doc(K).collection('r').where('at', '>', now - 10 * 60000).get(); for (const x of q.docs) await one(x.ref, x.data() || {}); } catch (e) { log('🖥 bahar poll: ' + e.message); }
    if (now - cleanAt > 3600000) { cleanAt = now; try { const q = await HB.doc(K).collection('r').where('at', '<', now - 86400000).limit(200).get(); for (const x of q.docs) await x.ref.delete().catch(() => {}); } catch (e) { log('🖥 bahar safai: ' + e.message); } }
    await pub().catch(e => log('⚠️ 🖥 bahar list: ' + e.message));
  }
  return { day: d => { day = d; pubSoon(); }, tick, decided, mark, ver: VER, _: { one, pub, setKey } };
}
module.exports = makeBahar; module.exports.VER = VER;
