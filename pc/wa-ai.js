// =========================================================
//  wa-ai.js  v1.1 (2026-12-09) — 🤖 MALIK KE APNE WHATSAPP PAR AI (wa-parchi.js ke andar chalta hai, alag service nahi)
//  Malik (9 Dec): "WhatsApp par AI — voice sune, shikayat dekhe, parchi khud print + number, gahak ko paigham · mera PERSONAL number ·
//    jawab sirf us ko jis ne pehle likha (bohat SMS aate hain) · bill ka khayal". Plan par OK ("Ha bana do bhai").
//
//  Kis paigham par: SIRF 1:1 chat ka AAYA paigham (10 min taza) — group / status / apna bheja / malik / Mubeen / dukan ka Business number /
//    mulazim (hzCodes · larkaWa · khWa) / ijazat wale parchi number (waParchi.allow — un ka purana raasta) / 🚫 chhoro list KABHI nahi.
//    "ok / shukriya / 👍" jaisa chhota paigham AI ko nahi jata (bill bachao). Video / sticker / PDF / location = kuch nahi.
//  Gemini EK sawal (tasveer / likhai / voice) → t: parchi | shikayat | sawal | paisa | aam  (+ s khulasa · q voice ki likhai · l likhi list · r sawal ka jawab)
//    🧾 parchi + tasveer = A4 print (gahak ka number upar) + Print auto (Mubeen ko tasveer, gahak ko 'parchi mil gayi', malik ko khabar) — WAHI purana raasta
//    🧾 parchi likhi / voice = WhatsApp Parchi Sale order (thermal packing list) + Print auto (list Mubeen ke paigham mein)
//    📣 shikayat = malik + Mubeen ko WhatsApp (Business number se) + app ki 📣 list (✓ hal malik)
//    ❓ sawal = jawab SIRF 'dukan ki maloomat' (app) se · 💰 paisa (rate / stock / udhaar / payment) = AI KABHI jawab nahi, sirf app ki list · 💬 aam = sirf list
//  💬 Jawab (malik ke personal number se) default BAND (pehla hafta) — on ho to sirf sawal + shikayat ki rasid; 6–18 s ruk kar, quoted, aakhir mein
//    "auto jawab" likha; malik ne khud jawab de diya ho / paigham 5 min purana / us chat mein 30 min mein jawab ja chuka / roz ki hadd = nahi.
//  Setting blueAccess/waAi (app WhatsApp Parchi ⋮ → 🤖 WhatsApp AI, sirf malik) · nateeja blueAccess/waAiLog (aakhri 80 + aaj ki ginti / tokens)
//    + waAiSk (shikayatein, aakhri 60) · ✓ hal = app blueAccess/waAiDone. Roz ki hadd (AI paigham) = bill ki hadd.
//  AI = Gemini (malik ki key blueAccess/aiConfig) — SIRF yahan; baqi har faisla qaide se.
//  v1.1 (9 Dec, malik: '3-4' — order ka haal + shaam ka khulasa): 📦 haal = 'mera saman kahan / kab / bill bana?' → Print auto list (8 ghante) se haal
//    (⏳ parchi mili · ▶️ Mubeen ne start · ✅ bill ban gaya — raqam KABHI nahi) · list mein nahi = sirf app · jawab WAHI reply() (💬 Jawab ON ho to).
//    ST.k = aaj har qism ki ginti → raat-report shaam ki Daily Sale report mein '🤖 WhatsApp AI' hissa.
//  v1.2 (14 Dec, malik: 'AI only parchiya saman wali dekhain, bas baqi kuch bhi nahi · voice bhi nahi' + OK): 🖼 CF.im 'Sirf saman ki parchi' (default ON) —
//    likha paigham / voice AI ko jate hi NAHI (take false = purane raaste); tasveer parchi na nikle = kuch nahi (shikayat / sawal / haal / jawab nahi). im band = pehle jaisa.
//  v1.3 (19 Dec, malik: 'AI ko train karo ke farq kare parchi mein aur doosri tasveeron mein' + 'Bana do'): 🎯 PAKKI JAANCH — Gemini ko asal training mumkin nahi, is liye:
//    (1) sakht hidayat: parchi = sirf khareedne ki cheezon ki LIST (bill / raseed / bank screenshot / card / product ki tasveer / rate list / log = nahi)
//    (2) AI har tasveer par c (0-100 yaqeen) + n (kitni cheezein) deta hai (3) hadd CF.pm (blueAccess/waAi.pm, default 90) + kam se kam 3 cheezein — poori ho tabhi
//    print + Print auto (gahak / Mubeen ko paigham). Kam = kisi ko kuch nahi, malik ko Business number se '🤔 pakka nahi' khabar (tasveer ke saath, waOut pp 'shak:<wid>');
//    us par reply 1 = confirm() (print + Print auto), 0 = kuch nahi. Tasveer 6 ghante PC ki yaad mein (HOLD, sirf memory).
//    (4) malik 'Parchi Mubeen ko gayi' par 0 likhe = wrong(): log mein ✕ + blueAccess/waAiGhalat (aakhri 60) — in se hidayat behtar karni hai. c / n log mein (e.c / e.n).
// =========================================================
'use strict';
const VER = '1.3';
const FRESH = 10 * 60000, FB_MODEL = 'gemini-3.8-flash', SIGN = '\n\n_— Noor Traders · 🤖 auto jawab_';
const MIN_N = 3, HOLD_MS = 6 * 3600000;
const KINDS = ['parchi', 'shikayat', 'sawal', 'haal', 'paisa', 'aam'];
const SMALL_RE = /^(ok+|okay|oky|okk|k|kk|theek|thik|theek hai|thik hai|ji|jee|g|haan|han|hmm+|acha|achha|accha|shukriya|shukria|thanks?|thank you|thx|ty|jazakallah|jazak allah|ameen|aameen|walaikum ?salam|wa ?alaikum ?(us)? ?salam|salam|assalam ?o? ?alaikum|aoa|ok ji|ji ok|done|good|nice|sahi|bilkul)[\s.!?]*$/i;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const clamp = (v, a, b, d) => { const n = Math.round(Number(v)); return Number.isFinite(n) && n > 0 ? Math.max(a, Math.min(b, n)) : d; };
const arr = v => Array.isArray(v) ? v : [];
const SCRIPT_RE = /[؀-ۿݐ-ݿऀ-ॿ]/;   // Urdu / Hindi harf — malik parh nahi sakta

function dayOf(t) { return new Date((t || Date.now()) + 5 * 3600000).toISOString().slice(0, 10); }   // Pakistan
// "ok / shukriya / 👍" — AI ko nahi (bill bachao)
function isSmall(t) {
  const s = String(t || '').trim();
  if (!s) return true;
  if (!/[a-z0-9؀-ۿ]/i.test(s)) return true;   // sirf emoji / nishan
  if (s.length <= 2) return true;
  return s.length <= 30 && SMALL_RE.test(s.replace(/[\u{1F300}-\u{1FAFF}☀-➿]/gu, '').trim());
}
function prompt(kind, ilm, cap) {
  const src = kind === 'img' ? 'The person sent this PHOTO' + (cap ? ` with caption: "${String(cap).slice(0, 200)}"` : '') + '.'
    : kind === 'voice' ? 'The person sent this VOICE NOTE (Urdu / Punjabi / Saraiki / English).' : 'The person sent the text message below.';
  return `You help the owner of NOOR TRADERS (a grocery / general store in Pakistan) with messages people send to his PERSONAL WhatsApp. ${src}
Reply with ONLY one JSON object: {"t":"...","s":"...","q":"...","l":"...","r":"...","c":0,"n":0}
t = one of:
 "parchi"   = an ORDER: photo of a handwritten / printed shopping list, a typed list of items to buy, or a voice note listing items / asking the shop to prepare or send items.
 "shikayat" = a COMPLAINT about the shop: wrong / missing / damaged / expired item, wrong or high bill, late / missing delivery, bad behaviour of shop staff.
 "sawal"    = a general QUESTION to the shop: opening time, is the shop open, location / address, delivery area, how to order. NOT prices.
 "haal"     = asking about the STATUS of an order / parchi ALREADY sent to the shop: is it ready, when will it come, has it been started or sent, was the bill made. NOT the bill amount or prices (that is "paisa").
 "paisa"    = prices / rates, stock ("ye cheez hai?"), payment, bank transfer, udhaar / balance / khata, discount, money return, bill amount.
 "aam"      = everything else: greetings, thanks, personal or family talk, forwarded videos / news / religious messages, photos of people / places / documents, screenshots.
 A photo is "parchi" ONLY if it is a customer's SHOPPING LIST: a handwritten, printed or typed list (a paper, a notebook page, or a phone note that is itself a list) of grocery / general-store items the person wants to BUY, normally one item per line, often with quantities.
 These photos are NOT "parchi" (choose "aam", or "paisa" for money matters) even if they contain item names: a shop bill / receipt / invoice with prices and totals, a bank or wallet payment screenshot, a deposit slip or cheque, an ID card or visiting card, a photo of a product, packet, carton or shelf, a supplier rate list / price list, a stock, ledger or khata page with amounts, a delivery challan, a chat screenshot that is conversation and not a list, a photo of people or places, a meme, a religious or news forward.
 When unsure, do NOT choose "parchi".
c = for a PHOTO only: an integer 0-100 = how sure you are that this photo is a customer's shopping list as defined above. Use 90 or more ONLY when you can clearly read a list of items to buy and nothing suggests it is one of the NOT-parchi kinds. If t is not "parchi", c must be low. For text / voice c = 0.
n = for a PHOTO only: an integer = how many separate item lines (things to buy) you can see in the list. For text / voice, or when it is not a list, n = 0.
s = ONE short line in Roman Urdu (Urdu written in ENGLISH letters — never Urdu or Hindi script): what the person wants. Max 120 characters.
q = only for a voice note: what was said, in Roman Urdu (English letters), max 400 characters. Otherwise "".
l = only for "parchi" from a text or voice note: the items, one per line, as the person said them (Roman Urdu / English, with quantity). Max 30 lines. Otherwise "".
r = only for "sawal": a short polite reply in Roman Urdu (English letters) using ONLY the SHOP INFO below. If SHOP INFO does not clearly answer it, r = "". Never promise prices, stock, timings or anything not written in SHOP INFO.
SHOP INFO: ${ilm ? String(ilm).slice(0, 800) : '(none)'}`;
}
function parseOut(raw) {
  let s = String(raw || '').trim().replace(/^```(?:json)?/i, '').replace(/```$/, '').trim();
  const a = s.indexOf('{'), b = s.lastIndexOf('}'); if (a >= 0 && b > a) s = s.slice(a, b + 1);
  let o = {}; try { o = JSON.parse(s); } catch { throw Error('AI ka jawab samajh nahi aaya'); }
  const str = (v, n) => (Array.isArray(v) ? v.join('\n') : String(v == null ? '' : v)).replace(/\r/g, '').trim().slice(0, n);
  const t = KINDS.includes(String(o.t || '').toLowerCase().trim()) ? String(o.t).toLowerCase().trim() : 'aam';
  let r = t === 'sawal' ? str(o.r, 300) : '';
  if (SCRIPT_RE.test(r)) r = '';   // Urdu / Hindi harf wala jawab kabhi nahi bhejna
  const num = (v, max) => { const x = Math.round(Number(v)); return v === '' || v == null || !Number.isFinite(x) ? -1 : Math.max(0, Math.min(max, x)); };
  return { t, s: str(o.s, 160), q: str(o.q, 500), l: t === 'parchi' ? str(o.l, 1200) : '', r, c: num(o.c, 100), n: num(o.n, 999) };
}

module.exports = function make({ BA, log, H, opt = {} }) {
  // ---------- ⚙️ setting (app) ----------
  let CF = { on: true, im: true, pa: true, sk: true, vo: true, jw: false, hm: 300, jm: 40, pm: 90, skip: new Set(), ilm: '' }, cfReady = false;
  BA.doc('waAi').onSnapshot(s => {
    const d = (s.exists && s.data()) || {};
    CF = { on: d.on !== false, im: d.im !== false, pa: d.pa !== false, sk: d.sk !== false, vo: d.vo !== false, jw: d.jw === true, hm: clamp(d.hm, 20, 3000, 300), jm: clamp(d.jm, 1, 300, 40), pm: clamp(d.pm, 50, 100, 90),
      skip: new Set(arr(d.skip).map(H.normPh).filter(Boolean)), ilm: String(d.ilm || '').slice(0, 800) };
    cfReady = true;
  }, e => { log('⚠️ waAi setting: ' + e.message); cfReady = true; });
  // ---------- 🚫 apne log (mulazim / Business number) — in ke paigham AI ko kabhi nahi ----------
  let BIZ = '', STF = new Set(), LRK = new Set(), KHN = new Set();
  BA.doc('waLinkOut').onSnapshot(s => { BIZ = H.normPh(((s.exists && s.data()) || {}).me || ''); }, () => {});
  BA.doc('hzCodes').onSnapshot(s => { const d = (s.exists && s.data()) || {}; STF = new Set(Object.keys(d.m || {}).map(H.normPh).filter(Boolean)); }, () => {});
  BA.doc('larkaWa').onSnapshot(s => { const d = (s.exists && s.data()) || {}; LRK = new Set(Object.values(d.m || {}).flatMap(v => String(v || '').split(/[,\s]+/)).map(H.normPh).filter(Boolean)); }, () => {});
  BA.doc('khWa').onSnapshot(s => { const d = (s.exists && s.data()) || {}; KHN = new Set(arr(d.allow).map(a => H.normPh(a && a.p)).filter(Boolean)); }, () => {});
  const ours = (ph, S) => ph === H.me() || ph === BIZ || S.allow.includes(ph) || S.prFrom.includes(ph) || S.prTo.includes(ph) || STF.has(ph) || LRK.has(ph) || KHN.has(ph);

  // ---------- 📜 nateeja app ko (blueAccess/waAiLog + waAiSk) — poora doc, ek waqt ek ----------
  let LOG = [], SK = [];
  const ST = { d: dayOf(), n: 0, j: 0, ti: 0, to: 0, x: 0, k: {} };
  const stDay = () => { const d = dayOf(); if (ST.d !== d) Object.assign(ST, { d, n: 0, j: 0, ti: 0, to: 0, x: 0, k: {} }); };
  let wq = Promise.resolve(), saveT = null, skT = null;
  const saveLog = () => { clearTimeout(saveT); saveT = setTimeout(() => { const snap = { j: JSON.stringify(LOG.slice(0, 80)), st: { ...ST, k: { ...ST.k } }, at: Date.now(), ver: VER, me: H.me(), jw: CF.jw, on: CF.on, im: CF.im };
    wq = wq.then(() => BA.doc('waAiLog').set(snap)).catch(e => log('⚠️ waAiLog likha nahi: ' + e.message)); }, 1200); };
  const saveSk = () => { clearTimeout(skT); skT = setTimeout(() => { const snap = { j: JSON.stringify(SK.slice(0, 60)), at: Date.now() };
    wq = wq.then(() => BA.doc('waAiSk').set(snap)).catch(e => log('⚠️ waAiSk likha nahi: ' + e.message)); }, 800); };
  (async () => {
    try { const s = await BA.doc('waAiLog').get(); const d = (s.exists && s.data()) || {}; const L = JSON.parse(d.j || '[]'); if (Array.isArray(L)) LOG = L.concat(LOG).slice(0, 80);
      if (d.st && d.st.d === dayOf()) { for (const k of ['n', 'j', 'ti', 'to', 'x']) ST[k] = Math.max(ST[k], Number(d.st[k]) || 0); const K = d.st.k || {}; for (const t of KINDS) if (Number(K[t]) > (ST.k[t] || 0)) ST.k[t] = Number(K[t]); } } catch {}
    try { const s = await BA.doc('waAiSk').get(); const L = JSON.parse(((s.exists && s.data()) || {}).j || '[]'); if (Array.isArray(L)) SK = L.concat(SK).slice(0, 60); } catch {}
    saveLog();   // app ko foran pata chale PC par AI chal raha hai
  })();
  setInterval(saveLog, 10 * 60000);   // app ko pata rahe PC zinda (aaj ki ginti)
  const rec = e => { const i = LOG.findIndex(x => x.w === e.w); if (i >= 0) LOG[i] = e; else LOG.unshift(e); if (LOG.length > 80) LOG.length = 80; saveLog(); };

  // ---------- 🤖 Gemini (EK sawal) ----------
  const DEAD = new Set(); let GOODM = '';
  async function call(mdl, parts, think, key) {
    const gc = { temperature: 0.2, responseMimeType: 'application/json', maxOutputTokens: 1400 };
    if (think) gc.thinkingConfig = /gemini-3/i.test(mdl) ? { thinkingLevel: 'minimal' } : { thinkingBudget: 0 };   // aasan faisla — sochne ke tokens ka kharcha nahi
    const ac = new AbortController(), tm = setTimeout(() => ac.abort(), 45000);
    try {
      const r = await fetch('https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(mdl) + ':generateContent', {
        method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key }, signal: ac.signal, body: JSON.stringify({ contents: [{ role: 'user', parts }], generationConfig: gc }) });
      const txt = await r.text(); let j = null; try { j = JSON.parse(txt); } catch {}
      if (!r.ok) throw Object.assign(Error('AI ' + r.status + ': ' + String((j && j.error && j.error.message) || txt).slice(0, 120)), { code: r.status });
      const u = (j && j.usageMetadata) || {}; stDay(); ST.ti += Number(u.promptTokenCount) || 0; ST.to += (Number(u.candidatesTokenCount) || 0) + (Number(u.thoughtsTokenCount) || 0);
      const c = j && j.candidates && j.candidates[0], out = ((c && c.content && c.content.parts) || []).filter(p => !p.thought).map(p => p.text || '').join('');
      if (!out) throw Error('AI ka jawab khali (' + ((c && c.finishReason) || (j && j.promptFeedback && j.promptFeedback.blockReason) || '?') + ')');
      return out;
    } catch (e) { if (e && e.name === 'AbortError') throw Error('AI 45 sec mein jawab nahi'); throw e; } finally { clearTimeout(tm); }
  }
  const gone = e => Number(e && e.code) === 404 || /no longer available|not found|is not supported for generateContent/i.test(String(e && e.message));
  async function gem(parts) {
    const { key, model } = H.ai(); if (!key) throw Error('AI key nahi (app → Settings → 🤖 AI)');
    const one = async mdl => { let out; try { out = await call(mdl, parts, true, key); } catch (e) { if (Number(e.code) !== 400 || gone(e)) throw e; out = await call(mdl, parts, false, key); } return parseOut(out); };
    const tried = new Set(), errs = [];
    const attempt = async (mdl, again) => {
      tried.add(mdl);
      try { const r = await one(mdl); GOODM = mdl; return r; }
      catch (e) {
        if (gone(e)) DEAD.add(mdl);
        if (Number(e.code) === 401 || Number(e.code) === 403) throw Error('AI key ghalat / band (' + e.code + ') — app → Settings → 🤖 AI');
        if (again && [429, 500, 502, 503, 504].includes(Number(e.code))) { await sleep(2500); return attempt(mdl, false); }
        errs.push(String(e.message || e).slice(0, 90)); return null;
      }
    };
    for (const mdl of [String(model || '').replace(/^models\//, '').trim(), GOODM, H.good(), FB_MODEL].filter(Boolean)) {
      if (tried.has(mdl) || DEAD.has(mdl)) continue; const r = await attempt(mdl, true); if (r) return r;
    }
    let alts = []; try { alts = await H.models(key); } catch {}
    for (const mdl of alts.slice(0, 4)) { if (tried.has(mdl) || DEAD.has(mdl)) continue; const r = await attempt(mdl, true); if (r) return r; }
    throw Error(errs.slice(-2).join(' · ') || 'AI model nahi mila');
  }

  // ---------- 💬 malik ne khud jawab diya? (us chat mein apna paigham AI ke jawab se pehle) ----------
  const OWN = new Map(), LAST = new Map();
  function own(m) {
    const k = (m && m.key) || {}, ts = H.ts(m) || Date.now();
    for (const j of [k.remoteJid, k.remoteJidAlt]) if (j) { OWN.set(j, Math.max(OWN.get(j) || 0, ts)); }
    if (OWN.size > 500) for (const [j, t] of [...OWN]) if (Date.now() - t > 3600000) OWN.delete(j);
  }
  const ownAfter = J => Math.max(OWN.get(J.jid) || 0, OWN.get(J.alt) || 0) > J.ts;
  async function reply(J, e, text) {
    const done = d => { e.d.push(d); rec(e); };
    try {
      if (!CF.jw) { e.r = text; return done('💬 jawab hota — 💬 Jawab BAND hai'); }
      stDay();
      if (ST.j >= CF.jm) return done('💬 jawab ki roz ki hadd poori');
      if (Date.now() - (LAST.get(J.jid) || 0) < 30 * 60000) return done('💬 is chat mein 30 min mein jawab ja chuka');
      await sleep(opt.waitMs != null ? opt.waitMs : 6000 + Math.floor(Math.random() * 12000));   // insaan jaisa waqfa
      if (!CF.jw || !CF.on) return done('💬 jawab nahi — beech mein band hua');
      if (ownAfter(J)) return done('💬 aap ne khud jawab de diya — AI chup');
      if (Date.now() - J.ts > 5 * 60000) return done('💬 der ho gayi — jawab nahi');
      if (ST.j >= CF.jm) return done('💬 jawab ki roz ki hadd poori');
      ST.j++; LAST.set(J.jid, Date.now());
      await H.send(J.jid, text + SIGN, J.m);
      e.r = text; done('💬 jawab gaya (aap ke number se)');
      log(`🤖💬 jawab gaya — ${H.phPretty(J.from)}`);
    } catch (er) { e.e = 'jawab nahi gaya: ' + String(er.message || er).slice(0, 90); rec(e); log('⚠️ AI jawab: ' + er.message); }
  }

  // ---------- 🔄 kaam (ek waqt do) ----------
  const Q = []; let run = 0;
  function pump() { while (run < 2 && Q.length) { const J = Q.shift(); run++; work(J).catch(e => log('⚠️ AI kaam: ' + e.message)).finally(() => { run--; pump(); }); } }
  async function work(J) {
    const t0 = Date.now(), e = { w: J.wid, at: J.ts, ph: J.from, nm: H.nameOf(J.jid, J.m), src: J.kind, k: '', s: '', q: '', l: '', r: '', d: [], e: '' };
    if (J.kind === 'txt') e.tx = H.txtOf(J.c).slice(0, 300);
    rec(e);
    let im = null, buf = null, g = null;
    try {
      let parts;
      if (J.kind === 'img') {
        im = H.imgOf(J.c);
        if (Number(im.fileLength) > 12 * 1024 * 1024) throw Error('tasveer 12 MB se bari');
        buf = await H.dl(J.m, J.s); g = await H.prep(buf, String(im.mimetype || 'image/jpeg'));
        parts = [{ inline_data: { mime_type: g.gm, data: g.gem.toString('base64') } }, { text: prompt('img', CF.ilm, im.caption || '') }];
      } else if (J.kind === 'voice') {
        const au = J.c.audioMessage;
        if (Number(au.seconds) > 240 || Number(au.fileLength) > 6 * 1024 * 1024) throw Error('voice note 4 min se lambi — AI ko nahi bheji');
        buf = await H.dl(J.m, J.s);
        parts = [{ inline_data: { mime_type: String(au.mimetype || 'audio/ogg').split(';')[0].trim() || 'audio/ogg', data: buf.toString('base64') } }, { text: prompt('voice', CF.ilm) }];
      } else parts = [{ text: prompt('txt', CF.ilm) + '\nMessage:\n' + H.txtOf(J.c).slice(0, 3000) }];
      const R = await gem(parts);
      Object.assign(e, { k: R.t, s: R.s, q: R.q, l: R.l });
      if (J.kind === 'img') { e.c = R.c; e.n = R.n; }
      stDay(); ST.k[R.t] = (ST.k[R.t] || 0) + 1;   // v1.1: shaam ke khulase ke liye
      log(`🤖 ${H.phPretty(J.from)} (${J.kind}) = ${R.t} · ${R.s.slice(0, 60)} · ${Date.now() - t0} ms`);
      rec(e);
      await act(J, e, R, im, buf, g);
    } catch (er) { e.e = String(er.message || er).slice(0, 140); log(`✕ 🤖 ${H.phPretty(J.from)}: ${e.e}`); }
    rec(e);
  }
  async function act(J, e, R, im, buf, g) {
    const S = H.S(), nm = e.nm || '', who = (nm ? nm + ' · ' : '') + H.phPretty(J.from);
    if (CF.im && R.t !== 'parchi') { e.d.push('🖼 saman ki parchi nahi — kuch nahi (Sirf parchi ON)'); return; }   // v1.2
    if (R.t === 'parchi') {
      if (!CF.pa) { e.d.push('🧾 parchi — auto print BAND (⚙️)'); return; }
      if (J.kind === 'img') {
        if (!(R.c >= CF.pm && R.n >= MIN_N)) { await shak(J, e, R, im, buf); return; }   // v1.3: 🎯 pakka nahi = kisi ko kuch nahi, malik se poocho
        if (H.a4On()) { await H.printImg(J.m, im, J.from, J.jid, buf); e.d.push('🖨 A4 print'); } else e.d.push('🖨 A4 band (WhatsApp Parchi ⚙️)');
        const ok = await H.track(J.m, J.c, J.from, buf, {}); e.d.push(ok ? '📋 Print auto: Mubeen + gahak ko paigham' : '📋 pehle se Print auto list mein');
      } else {
        const list = (R.l || (J.kind === 'txt' ? H.txtOf(J.c) : R.q) || '').trim();
        if (list) { await H.order({ from: J.from, cap: (nm ? nm + ' ' : '') + J.from, txt: list, wid: J.wid, mt: J.ts }); e.d.push('🧾 WhatsApp Parchi order + thermal'); }
        const ok = await H.track(J.m, J.c, J.from, null, { tx: list, v: J.kind === 'voice' }); e.d.push(ok ? '📋 Print auto: Mubeen + gahak ko paigham' : '📋 pehle se Print auto list mein');
      }
      return;
    }
    if (R.t === 'shikayat') {
      if (!CF.sk) { e.d.push('📣 shikayat — alert BAND (⚙️)'); return; }
      const txt = `📣 *Shikayat* (🤖 AI ne pehchani)\n👤 ${who}\n📝 ${R.s || '-'}${R.q ? '\n🎙 "' + R.q.slice(0, 300) + '"' : e.tx ? '\n💬 "' + e.tx.slice(0, 200) + '"' : ''}\n(${H.tstr(J.ts)} · aap ke WhatsApp par aaya)`;
      const mk = S.prFrom[0] || H.me(), mb = S.prTo[0] || '';
      let n = 0;
      if (mk && await H.out('ai-sk-' + J.wid, { to: mk, nm: 'Malik', kind: 'rem', eid: 'ai-sk-' + J.wid, txt })) n++;
      if (mb && mb !== mk && await H.out('ai-sk2-' + J.wid, { to: mb, nm: 'Mubeen', kind: 'rem', eid: 'ai-sk2-' + J.wid, txt })) n++;
      SK.unshift({ w: J.wid, at: J.ts, ph: J.from, nm, s: R.s, q: R.q, tx: e.tx || '', src: J.kind }); if (SK.length > 60) SK.length = 60; saveSk();
      e.d.push(n ? '📣 aap + Mubeen ko WhatsApp' : '📣 app ki list mein (WhatsApp nahi gaya)');
      rec(e);
      reply(J, e, 'Assalam o Alaikum. Aap ki shikayat mil gayi hai 🙏 Hum jald aap se rabta karte hain.');
      return;
    }
    if (R.t === 'sawal') {
      if (R.r) { rec(e); reply(J, e, R.r); }
      else e.d.push(CF.ilm ? '❓ dukan ki maloomat mein jawab nahi — aap dekhein' : '❓ dukan ki maloomat khali (⚙️) — aap dekhein');
      return;
    }
    if (R.t === 'haal') {   // v1.1: 📦 order ka haal — sirf Print auto list se (raqam / waqt ka wada KABHI nahi)
      const t = H.trOf ? H.trOf(J.from) : null;
      if (!t) { e.d.push('📦 order ka haal pochha — Print auto list mein is number ki parchi nahi (8 ghante) — aap dekhein'); return; }
      const txt = t.st === 'done' ? 'Assalam o Alaikum. Aap ka bill ban gaya hai — saman tayyar hai ✅'
        : t.st === 'start' ? 'Assalam o Alaikum. Aap ka saman tayyar ho raha hai — thori der mein ✅'
        : 'Assalam o Alaikum. Aap ki parchi mil gayi hai — saman jald tayyar ho jayega 🙏';
      e.d.push(`📦 haal: ${t.st === 'done' ? '✅ bill ban gaya' : t.st === 'start' ? '▶️ Mubeen ne start kiya' : '⏳ abhi start nahi hua'} (${H.tstr(t.at)} ki parchi)`);
      rec(e); reply(J, e, txt);
      return;
    }
    if (R.t === 'paisa') { e.d.push('💰 rate / paisa — AI jawab nahi deta, aap dekhein'); return; }
  }

  // ---------- 🎯 v1.3: pakka nahi (malik se poocho) · malik ka 1 / 0 · ghalat pehchan ki yaad ----------
  const HOLD = new Map();
  let GH = [], ghT = null;
  (async () => { try { const s = await BA.doc('waAiGhalat').get(); const L = JSON.parse(((s.exists && s.data()) || {}).j || '[]'); if (Array.isArray(L)) GH = GH.concat(L).slice(0, 60); } catch {} })();
  const saveGh = () => { clearTimeout(ghT); ghT = setTimeout(() => { const snap = { j: JSON.stringify(GH.slice(0, 60)), at: Date.now() }; wq = wq.then(() => BA.doc('waAiGhalat').set(snap)).catch(e => log('⚠️ waAiGhalat likha nahi: ' + e.message)); }, 800); };
  async function shak(J, e, R, im, buf) {
    const S = H.S(), mk = S.prFrom[0] || H.me(), who = (e.nm ? e.nm + ' · ' : '') + H.phPretty(J.from);
    for (const [k, h] of [...HOLD]) if (Date.now() - h.at > HOLD_MS) HOLD.delete(k);
    while (HOLD.size >= 12) HOLD.delete(HOLD.keys().next().value);
    HOLD.set(J.wid, { J, im, buf, at: Date.now() });
    const why = R.c < 0 ? 'AI ne yaqeen nahi bataya' : `AI ${R.c}% pakka` + (R.n >= 0 && R.n < MIN_N ? ` · sirf ${R.n} cheez` : '');
    let pic = null; try { pic = H.small ? await H.small(buf) : null; } catch {}
    const ok = !!mk && await H.out('ai-shak-' + J.wid, { to: mk, nm: 'Malik', kind: 'rem', eid: 'ai-shak-' + J.wid, pp: 'shak:' + J.wid, ...(pic ? { im: pic } : {}),
      txt: `🤔 Parchi lagti hai, pakka nahi (${why}): ${who} (${H.tstr(J.ts)})\nKisi ko koi paigham nahi gaya, print bhi nahi.\nParchi hai to IS paigham par reply mein 1 likhein (print + Mubeen + gahak ko paigham). Nahi hai to 0 likhein ya chhor dein.` });
    e.d.push(`🤔 pakka nahi (${why} · hadd ${CF.pm}%) — kisi ko kuch nahi gaya${ok ? ' · aap ko khabar' : ''}`);
    log(`🤔 ${H.phPretty(J.from)}: parchi pakki nahi (${why}) — malik se poocha`);
  }
  async function confirm(wid, yes) {
    const h = HOLD.get(wid), e = LOG.find(x => x.w === wid) || null;
    if (!h || Date.now() - h.at > HOLD_MS) { HOLD.delete(wid); return yes ? '✕ Yeh tasveer PC ki yaad mein nahi rahi (6 ghante / PC dobara chala). Gahak ki chat mein us tasveer par reply mein "auto print" likh dein.' : '👍 Theek — kuch nahi kiya.'; }
    HOLD.delete(wid);
    if (!yes) { if (e) { e.d.push('✕ aap ne kaha: parchi nahi'); rec(e); } return '👍 Theek — kuch nahi kiya.'; }
    try {
      const J = h.J;
      if (H.a4On()) await H.printImg(J.m, h.im, J.from, J.jid, h.buf);
      const ok = await H.track(J.m, J.c, J.from, h.buf, { at: Date.now() });
      if (e) { e.k = 'parchi'; e.d.push('✅ aap ne 1 kaha — ' + (ok ? 'print + Print auto' : 'pehle se list mein')); rec(e); }
      return ok ? '✅ Parchi maan li — print, Mubeen aur gahak ko paigham ja raha hai.' : 'ℹ️ Yeh parchi pehle hi Print auto list mein hai.';
    } catch (er) { log('⚠️ AI confirm: ' + er.message); return '✕ Nahi ho saka: ' + String(er.message || er).slice(0, 90); }
  }
  function wrong(ids) {
    for (const w of arr(ids)) {
      const e = LOG.find(x => x.w === w);
      if (e && !e.x) { e.x = 1; e.d.push('✕ aap ne bataya: yeh parchi nahi thi (AI ki ghalti)'); rec(e); }
      if (!GH.some(g => g.w === w)) GH.unshift({ w, at: Date.now(), ph: (e && e.ph) || '', nm: (e && e.nm) || '', s: (e && e.s) || '', c: e && e.c != null ? e.c : -1, n: e && e.n != null ? e.n : -1 });
    }
    if (GH.length > 60) GH.length = 60;
    saveGh(); log(`✕ 🤖 ghalat pehchan darj (${arr(ids).length})`);
  }

  // ---------- 📥 darwaza: wa-parchi handleMsg se (jaldi lautta hai — AI peeche apni qatar mein) ----------
  async function take(m, s) {
    try {
      if (!cfReady || !CF.on || !m || !m.key || !m.message) return false;
      const k = m.key, jid = k.remoteJid || '', wid = k.id || '';
      if (k.fromMe || !wid || H.badJid(jid) || H.seen(wid)) return false;
      const ts = H.ts(m) || Date.now(); if (Date.now() - ts > FRESH) return false;
      const c = H.norm(m.message) || {};
      const kind = H.imgOf(c) ? 'img' : c.audioMessage ? 'voice' : H.txtOf(c) ? 'txt' : '';
      if (!kind || (CF.im && kind !== 'img') || (kind === 'voice' && !CF.vo)) return false;   // v1.2: 🖼 sirf tasveer (likhai / voice AI ko nahi)
      if (H.ready) await H.ready();   // ijazat wali list (waParchi) pehle aa jaye
      const S = H.S(), from = await H.senderPh(m, s);
      if (!from || ours(from, S) || CF.skip.has(from)) return false;
      if (kind === 'txt' && isSmall(H.txtOf(c))) { H.markSeen(wid); return true; }
      stDay();
      if (ST.n >= CF.hm) {
        H.markSeen(wid);
        if (!ST.x++) { rec({ w: 'hadd-' + ST.d, at: Date.now(), ph: '', nm: '', src: '', k: 'hadd', s: `Aaj ki hadd (${CF.hm} paigham) poori — baqi paigham AI ko nahi gaye (⚙️ se barhayein)`, d: [], e: '' }); log(`🤖 aaj ki hadd ${CF.hm} poori`); }
        else saveLog();
        return true;
      }
      H.markSeen(wid); ST.n++;
      Q.push({ m, s, c, kind, from, jid, alt: k.remoteJidAlt || '', wid, ts }); pump();
      return true;
    } catch (e) { log('⚠️ AI darwaza: ' + e.message); return false; }
  }
  log(`🤖 wa-ai v${VER} — aap ke WhatsApp par AI (setting: app WhatsApp Parchi ⋮ → 🤖 WhatsApp AI)`);
  return { take, own, confirm, wrong, ver: VER, _t: { isSmall, parseOut, prompt, HOLD } };
};
module.exports._t = { isSmall, parseOut, prompt, dayOf };
