'use strict';
// hz-card.js v1.0 (30 Nov 2026) — 🪪 CARD WALI HAZRI (Blue Khata ki 'Hazri' screen) · 🤳 link selfie · ⚠️ hazri na lagi = warning · 📋 kaam ka reminder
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
const VER = '1.0';
const LINK = 'https://samiullah-878.github.io/Noor-traders-/h.html#';
const QR_RE = /^\s*NT1\|(\d{1,3})\|([A-Za-z0-9]{6,20})\s*$/;
const pad2 = n => String(n).padStart(2, '0');
const dayOf = t => `${t.getFullYear()}-${pad2(t.getMonth() + 1)}-${pad2(t.getDate())}`;
const hmOf = t => `${pad2(t.getHours())}:${pad2(t.getMinutes())}`;
const minOf = v => { const m = String(v ?? '').trim().match(/^(\d{1,2})[:.](\d{2})\s*([AaPp])?/); if (!m) return null; let h = Number(m[1]); const ap = (m[3] || '').toUpperCase(); if (ap === 'P' && h < 12) h += 12; if (ap === 'A' && h === 12) h = 0; return h * 60 + Number(m[2]); };
const t12 = v => { const n = typeof v === 'number' ? v : minOf(v); return n == null ? String(v || '') : `${((Math.floor(n / 60) + 11) % 12) + 1}:${pad2(n % 60)} ${n < 720 ? 'am' : 'pm'}`; };
const dur = m => m >= 60 ? `${Math.floor(m / 60)} gh ${m % 60} min` : `${m} min`;
const first = n => String(n || '').trim().split(/\s+/)[0].slice(0, 20);
const cfgOf = d => { d = d || {}; return { co: minOf(d.co) != null ? String(d.co) : '19:00', lm: Math.min(240, Math.max(15, Number(d.lm) || 60)), wh: Math.min(10, Math.max(1, Number(d.wh) || 3)),
  sf: d.sf !== false, wa: d.wa !== false, wn: d.wn !== false, sm: Math.min(120, Math.max(10, Number(d.sm) || 30)) }; };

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

function makeCard({ biz, log, put, dir, hz, call, approvers, codesGet, tell, goOut, goBack, reasons, now }) {
  const BA = biz.collection('blueAccess'), SC = biz.collection('hzScan'), HL = biz.collection('hzLink'), HU = biz.collection('hzUp');
  const HK = biz.collection('hzKaam'), KL = biz.collection('hzKaamLog'), HD = biz.collection('hzDay');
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
  const staffOf = async n => { const c = await codesGet(), p = Object.keys(c.m).find(k => Number(c.m[k]) === Number(n)); return p ? { phone: p, code: Number(n), name: String(c.nm[p] || p) } : null; };
  const toLarka = async (id, p, txt, extra) => { if (!cfg.wa || !p) return; await put(id, { to: p, kind: 'hz', txt, ...(extra || {}) }); };
  const coMin = () => minOf(cfg.co) ?? 19 * 60;

  // ---------- 🔗 bina-login link ----------
  async function linkMake(st, w, extra) {
    const tok = crypto.randomBytes(24).toString('base64').replace(/[^A-Za-z0-9]/g, '').slice(0, 32);
    const exp = Date.now() + (w === 't' ? 3 * 3600000 : cfg.sm * 60000);
    TOK[tok] = { p: st.phone, c: st.code, n: st.name, d: today(), w, exp, ...(extra || {}) }; tokSave();
    await HL.doc(tok).set({ k: w === 't' ? 't' : 's', w, n: first(st.name), t: String((extra && extra.t) || '').slice(0, 80), exp, st: 'open', at: Date.now() });
    return LINK + tok;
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
  async function act(ref, st, d, depth) {
    const S = st0(), l = S.loc[st.phone] || (S.loc[st.phone] = {}), by = String(d.by || 'Card').slice(0, 30), base = { c: st.code, n: st.name };
    const what = decide(rowOf(st.phone), l, nowMin(), coMin());
    if (depth > 3) return res(ref, { ...base, st: 'x', k: 'err', r: '⚠️ Samajh nahi aaya — dobara scan karein' });
    if (what === 'in') {
      const r = await call({ a: 'in', phones: [st.phone], by: 'Card · ' + by, via: 'card' });
      if (!r.ok) return res(ref, { ...base, st: 'x', k: 'err', r: '⚠️ ' + errTxt(r.err) });
      const x = (r.res || [])[0] || {};
      if (x.st === 'had') { l.i = String(x.t || 'had'); stSave(); return act(ref, st, d, depth + 1); }
      if (x.st !== 'ok') return res(ref, { ...base, st: 'x', k: 'err', r: '✕ Hazri app mein yeh larka chalu nahi' });
      l.i = String(x.t); stSave(); pubSoon();
      const late = Number(x.late) || 0;
      await res(ref, { ...base, st: 'ok', k: 'in', r: `✅ Hazri lagi — ${t12(x.t)}`, s: late > 0 ? `${dur(late)} late` : 'waqt par' });
      const link = cfg.sf ? await linkMake(st, 'i') : '';
      await toLarka(`hzc-i-${today()}-${st.phone.slice(-6)}`, st.phone, `✅ *${st.name}* — hazri lagi ${t12(x.t)}${late > 0 ? ' (' + dur(late) + ' late)' : ''}.` + (link ? `\n\n🤳 Hazri PAKKI karne ke liye ${cfg.sm} min mein selfie lagayein (camera khulega):\n${link}` : ''));
      return;
    }
    if (what === 'had') return res(ref, { ...base, st: 'x', k: 'had', r: `🏠 Aaj ki chhutti pehle ho chuki — ${t12(pick(l, rowOf(st.phone) || {}, 'o'))}` });
    if (what === 'back') {
      let txt = '';
      const r = await goBack(st, { by: 'Card · ' + by, wid: ref.id, card: true, reply: t => { txt = t; } });
      if (r === null) { l.out = null; stSave(); return act(ref, st, d, depth + 1); }
      l.out = null; stSave(); pubSoon();
      await res(ref, { ...base, st: 'ok', k: 'back', r: '↩️ Wapas aa gaye', s: String(txt || '').replace(/^[^\w]*\s*/, '').slice(0, 90) });
      return;
    }
    if (what === 'co') {
      const r = await call({ a: 'co', phone: st.phone, by: 'Card · ' + by });
      if (!r.ok && r.err === 'had') { l.o = String(r.t || 'had'); stSave(); return res(ref, { ...base, st: 'x', k: 'had', r: `🏠 Aaj ki chhutti pehle ho chuki — ${t12(r.t)}` }); }
      if (!r.ok && r.err === 'noin') { l.i = null; stSave(); return act(ref, st, d, depth + 1); }
      if (!r.ok) return res(ref, { ...base, st: 'x', k: 'err', r: '⚠️ ' + errTxt(r.err) });
      l.o = String(r.t); stSave(); pubSoon();
      await res(ref, { ...base, st: 'ok', k: 'co', r: `🏠 Chhutti — ${t12(r.t)}`, s: r.in ? `aaye the ${t12(r.in)}` : '' });
      const link = cfg.sf ? await linkMake(st, 'o') : '';
      await toLarka(`hzc-o-${today()}-${st.phone.slice(-6)}`, st.phone, `🏠 *${st.name}* — chhutti ${t12(r.t)}. Khuda hafiz.` + (link ? `\n\n🤳 Chhutti ki selfie (${cfg.sm} min mein):\n${link}` : ''));
      return;
    }
    // ask: bahar jana hai ya jaldi ghar?
    const o = reasons.map((x, i) => [String(i), x[0]]).concat([['home', '🏠 Ghar (jaldi chhutti)']]);
    return res(ref, { ...base, st: 'ask', k: 'ask', r: '🚶 Kahan ja rahe ho?', s: `chhutti ${t12(coMin())} par`, o: JSON.stringify(o) });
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
    if (ok || was) { l.out = reasons[ri][0]; stSave(); pubSoon(); }
    await res(ref, { ...base, st: ok || was ? 'ok' : wait ? 'wait' : 'x', k: wait ? 'wait' : 'out', r: ok ? `🚶 Bahar — ${reasons[ri][0]}` : wait ? '⏳ Malik / Mubeen se ijazat maangi' : was ? '🚶 Pehle se bahar likha hai' : '⚠️ Nahi hua', s: String(txt || '').split('\n')[0].replace(/^[^\w]*\s*/, '').slice(0, 90) });
    if (wait) await toLarka(`hzc-w-${ref.id}`, st.phone, `⏳ *${st.name}* — ${reasons[ri][0]} ke liye ijazat maangi hai. Jawab yahin WhatsApp par aayega.`);
  }
  async function homeAsk(ref, st, by) {
    const base = { c: st.code, n: st.name };
    await res(ref, { ...base, st: 'wait', k: 'home', r: '⏳ Jaldi chhutti — malik / Mubeen se poocha', s: 'jawab WhatsApp par aayega' });
    await tell(`hzh-${ref.id}`, `🏠 ${st.code} ${st.name} JALDI GHAR jana chahta hai — abhi ${t12(nowMin())}, chhutti ka waqt ${t12(coMin())}.\n\nIS paigham par reply karein:\n1 = haan (ja sakta hai)\n2 = nahi`, { he: st.phone, hc: st.code, hn: st.name, hs: ref.id });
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
  async function outDecided(job, okd, me) {
    if (job.hs) await res(SC.doc(String(job.hs)), okd ? { st: 'ok', k: 'out', r: `🚶 Ijazat mili (${me.n}) — ${job.hr || 'bahar'}` } : { st: 'x', k: 'out', r: `🚫 ${me.n} ne bahar jane ki ijazat nahi di` });
    if (okd && job.hp) { const S = st0(); (S.loc[String(job.hp)] || (S.loc[String(job.hp)] = {})).out = String(job.hr || 'bahar'); stSave(); pubSoon(); }
  }
  const errTxt = e => e === 'nokey' ? 'Hazri app abhi juri nahi (Blue Khata → Reports → "Hazri app jorein").' : e === 'key' ? 'Hazri app ki chaabi ghalat — dobara jorein.' : e === 'staff' ? 'Yeh larka hazri app mein nahi.' : String(e || 'masla').slice(0, 60);

  // ---------- 🤳 link se tasveer ----------
  const upBusy = new Set();
  async function upOne(doc) {
    const tok = doc.id; if (upBusy.has(tok) || did.has('up|' + tok)) return; upBusy.add(tok); didOnce('up|' + tok);
    try {
      const x = doc.data() || {}, t = TOK[tok], im = String(x.im || '');
      const lref = HL.doc(tok);
      if (!t) { await lref.set({ st: 'lost' }, { merge: true }).catch(() => {}); await doc.ref.delete().catch(() => {}); log('⚠️ hz tasveer: token PC ko yaad nahi'); return; }
      const st = { phone: t.p, code: t.c, name: t.n };
      if (t.w === 'i' || t.w === 'o') {
        const r = await call({ a: 'selfie', phone: t.p, img: im, w: t.w, d: t.d });
        if (r.ok) {
          await lref.set({ st: 'done', got: Date.now() }, { merge: true });
          const S = st0(); if (t.d === S.d) { const l = S.loc[t.p] || (S.loc[t.p] = {}); if (t.w === 'i') l.sf = 1; else l.of = 1; stSave(); pubSoon(); }
          await toLarka(`hzc-sf-${tok.slice(0, 12)}`, t.p, `✅ *${t.n}* — selfie mil gayi, ${t.w === 'i' ? 'hazri' : 'chhutti'} PAKKI.`);
        } else { await lref.set({ st: 'err', err: String(r.err || '') }, { merge: true }); log('⚠️ hz selfie: ' + r.err); await toLarka(`hzc-sx-${tok.slice(0, 12)}`, t.p, `⚠️ *${t.n}* — selfie nahi lagi (${errTxt(r.err)}). Malik / Mubeen ko batayein.`); }
      } else if (t.w === 't') {
        await lref.set({ st: 'done', got: Date.now() }, { merge: true });
        const k = kaams.find(q => q.id === t.kid) || { t: t.t || 'kaam' };
        let ai = null; try { ai = await aiCheck(im, k); } catch (e) { ai = { ok: null, why: 'AI nahi chala: ' + String(e.message || e).slice(0, 60) }; }
        const lid = `${t.kid}_${t.c}_${t.d}`;
        await KL.doc(lid).set({ kid: String(t.kid || ''), c: t.c, n: t.n, t: String(k.t || t.t || ''), d: t.d, st: 'got', got: Date.now(), ok: ai ? ai.ok : null, why: ai ? String(ai.why || '').slice(0, 200) : '', im: im.length <= 400000 ? im : '' }, { merge: true });
        const S = st0(), kk = `${t.kid}|${t.c}`; if (S.kaam[kk]) { S.kaam[kk].g = Date.now(); stSave(); }
        const ap = await approvers(), mk = ap[0];
        const line = ai && ai.ok === true ? `🤖 AI: ✅ kaam hua lagta hai — ${ai.why}` : ai && ai.ok === false ? `🤖 AI: ❓ shak — ${ai.why}` : `🤖 ${ai ? ai.why : 'AI nahi chala'}`;
        const buf = /^data:image\/jpeg;base64,/.test(im) ? Buffer.from(im.split(',')[1], 'base64') : null;
        if (mk) await put(`hzk-${lid.replace(/[^A-Za-z0-9_-]/g, '').slice(0, 80)}`, { to: mk.p, nm: mk.n, kind: 'rem', txt: `📋 ${st.code} ${st.name} — *${k.t || t.t}*\n${line}`, ...(buf && buf.length < 600000 ? { im: buf } : {}) });
        await toLarka(`hzc-kt-${tok.slice(0, 12)}`, t.p, `✅ *${t.n}* — "${k.t || t.t}" ki tasveer mil gayi. Shukria.`);
      }
      delete TOK[tok]; tokSave();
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
  async function aiCheck(im, k) {
    if (!AI.key) return { ok: null, why: 'AI key nahi (Settings → AI)' };
    const m = String(im).match(/^data:(image\/[a-z]+);base64,(.+)$/); if (!m) return { ok: null, why: 'tasveer nahi' };
    const q = `Yeh tasveer ek dukan (Noor Traders) ke mulazim ne bheji hai. Us ko diya gaya kaam: "${String(k.t || '').slice(0, 120)}".` + (k.ai ? ` Tasveer mein yeh nazar aana chahiye: "${String(k.ai).slice(0, 200)}".` : '') +
      ` Kya tasveer se lagta hai ke yeh kaam hua hai? Sirf JSON do: {"ok": true | false | null, "why": "Roman Urdu mein ek chhoti line (Latin harf, Urdu / Hindi script nahi)"}. null = tasveer saaf nahi / samajh nahi aayi.`;
    const out = await gemini([{ text: q }, { inline_data: { mime_type: m[1], data: m[2] } }]);
    let j = null; try { j = JSON.parse(String(out).replace(/^```(json)?|```$/g, '').trim()); } catch {}
    if (!j || typeof j !== 'object') return { ok: null, why: String(out || '').slice(0, 120) };
    const ok = j.ok === true ? true : j.ok === false ? false : null, why = String(Array.isArray(j.why) ? j.why.join(' ') : j.why || '').slice(0, 160);
    return { ok, why };
  }

  // ---------- ⚠️ hazri na lagi / 📋 kaam / aaj ki list (har 30 s, hz-wa tick se) ----------
  let pubT = null, pubLast = '';
  const pubSoon = () => { clearTimeout(pubT); pubT = setTimeout(() => publish().catch(e => log('⚠️ hzDay: ' + e.message)), 1200); };
  async function publish() {
    const h = hz(), S = st0(), c = await codesGet(), W = await warnGet();
    const R = h ? (h.rows || []) : [];
    const rows = R.filter(r => r.p && c.m[r.p]).map(r => {
      const l = S.loc[r.p] || {}, out = Object.prototype.hasOwnProperty.call(l, 'out') ? l.out : ((r.b || []).find(b => Number(b[2]) < 0) || [])[3];
      const o = { c: Number(c.m[r.p]), n: String(r.n || '').slice(0, 40), r: String(r.r || '').slice(0, 24) };
      const i = pick(l, r, 'i'), oo = pick(l, r, 'o'); if (i) o.i = String(i).slice(0, 5); if (oo) o.o = String(oo).slice(0, 5);
      if (out) o.out = String(out === true ? 'bahar' : out).slice(0, 20);
      if (r.l) o.l = Number(r.l) || 0; if (r.lv) o.lv = r.lv; if (r.off) o.off = 1; if (l.sf || r.sf) o.sf = 1; if (l.of || r.of) o.of = 1;
      if (r.v) o.v = r.v; if (S.wn[r.p]) o.w1 = 1; if (S.told[r.p]) o.tb = String(S.told[r.p]).slice(0, 20);
      const wn = (W[r.p] || []).length; if (wn) o.wn = wn;
      if (r.q) o.q = 1; return o; }).sort((a, b) => a.c - b.c);
    const doc = { d: today(), at: Date.now(), co: cfg.co, sf: cfg.sf ? 1 : 0, closed: h && h.closed ? 1 : 0, hzAt: h ? Number(h.at) || 0 : 0, rows, ver: VER };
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
      if (fresh.length) await tell(`hzwn-${S.d}-${t}`, `⚠️ In ki hazri nahi lagi (larke ko WhatsApp chala gaya):\n` + fresh.join('\n') + `\n\nJis ne aap ko SMS / call kar ke bata diya ho us ka code likhein, jaise:\n*bataya 3 7*`);
      for (const [code, name, n] of warned) await tell(`hzwx-${S.d}-${code}`, n >= 3 ? `🚨 ${code} ${name} ki *3 warning* poori (aaj bhi na hazri, na bataya).\nChutti ka faisla aap ka — app khud kuch nahi karti.\nWarning saaf: Blue Khata → 👥 Hazri ⋮ → ⚠️ Warnings.` : `⚠️ ${code} ${name} ko warning ${n}/3 (aaj na hazri lagi, na bataya).`);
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
          const link = await linkMake(st, 't', { kid: k.id, t: String(k.t || '').slice(0, 80) });
          S.kaam[kk] = { s: Date.now(), link }; stSave();
          await KL.doc(`${k.id}_${code}_${d}`).set({ kid: k.id, c: Number(code), n: st.name, t: String(k.t || ''), d, st: 'sent', sent: Date.now() }, { merge: true });
          await put(`hzk-s-${k.id}-${code}-${d}`.replace(/[^A-Za-z0-9_-]/g, '').slice(0, 90), { to: st.phone, kind: 'hz', txt: `📋 *${st.name}* — kaam ka waqt (${t12(at)}):\n*${k.t}*\n\nKaam kar ke is link par tasveer lagayein (camera khulega):\n${link}` });
        } else if (rec.link && !rec.g && !rec.rm && Date.now() - rec.s > 45 * 60000) {
          rec.rm = Date.now(); stSave();
          const st = await staffOf(code); if (!st) continue;
          await put(`hzk-r-${k.id}-${code}-${d}`.replace(/[^A-Za-z0-9_-]/g, '').slice(0, 90), { to: st.phone, kind: 'hz', txt: `⏰ *${st.name}* — "${k.t}" ki tasveer abhi nahi aayi. Kaam kar ke tasveer lagayein:\n${rec.link}` });
          await tell(`hzk-m-${k.id}-${code}-${d}`.replace(/[^A-Za-z0-9_-]/g, '').slice(0, 90), `⏳ ${st.code} ${st.name} ne "${k.t}" ki tasveer 45 min mein nahi lagayi.`);
          await KL.doc(`${k.id}_${code}_${d}`).set({ st: 'late', rm: Date.now() }, { merge: true });
        }
      }
    }
    await publish().catch(e => log('⚠️ hzDay: ' + e.message));
    await poll();
  }
  // onSnapshot ke saath poll (chup snapshot par bharosa nahi — wa-out v1.3 ka qaida)
  async function poll() {
    try { const q = await SC.where('st', 'in', ['new', 'go']).limit(30).get(); q.docs.forEach(x => scanOne(x)); } catch (e) { log('⚠️ hzScan poll: ' + e.message); }
    try { const q = await HU.limit(20).get(); q.docs.forEach(x => upOne(x)); } catch (e) { log('⚠️ hzUp poll: ' + e.message); }
  }
  try { SC.where('st', 'in', ['new', 'go']).onSnapshot(s => s.docChanges().forEach(ch => { if (ch.type !== 'removed') scanOne(ch.doc); }), e => log('⚠️ hzScan: ' + e.message)); } catch (e) { log('⚠️ hzScan sun: ' + e.message); }
  try { HU.onSnapshot(s => s.docChanges().forEach(ch => { if (ch.type === 'added') upOne(ch.doc); }), e => log('⚠️ hzUp: ' + e.message)); } catch (e) { log('⚠️ hzUp sun: ' + e.message); }
  // purane scan / link saaf (din mein ek dafa)
  let cleanD = '';
  async function clean() {
    if (cleanD === today()) return; cleanD = today();
    const lim = Date.now() - 3 * 86400000;
    try { const q = await SC.where('at', '<', lim).limit(300).get(); for (const x of q.docs) await x.ref.delete(); } catch (e) { log('⚠️ hzScan saaf: ' + e.message); }
    try { const q = await HL.where('exp', '<', lim).limit(300).get(); for (const x of q.docs) await x.ref.delete(); } catch (e) { log('⚠️ hzLink saaf: ' + e.message); }
  }
  return { tick: async () => { await tick(); await clean(); }, told, homeDecide, outDecided, ver: VER, _: { decide, publish, scanOne, upOne, aiCheck, st0 } };
}
module.exports = makeCard; module.exports.decide = decide; module.exports.QR_RE = QR_RE; module.exports.VER = VER;
