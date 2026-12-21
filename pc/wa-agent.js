// =========================================================
//  wa-agent.js  v1.1 (2026-12-21) — 🤖 MALIK KA WHATSAPP MADADGAR (":" wala agent). wa-parchi.js (malik ka apna WhatsApp) isay chalata hai.
//  Malik (21 Dec 2026): "kisi bhi chat mein ':' likhun to agent usi chat mein kaam samjhe · ':' na ho to agent bilkul chup ·
//    'Hamza ka account ki picture bhejo' · 'Hafiz karahi ka baqaya kitna hai'" + plan par "Bana do".
//  Qaida:
//    * SIRF malik ka APNA bheja (fromMe) 1:1 paigham jo ":" se shuru ho (":)" / ":D" jaise nishan nahi) — baqi har paigham: na parho, na log, na jawab.
//    * Pehla qadam SIRF PARHNA: baqaya · khate ki tasveer (aakhri 30 din, har entry ka baqaya) / PDF · din ki sale · stock · bill. Koi entry / paigham khud nahi.
//    * Jawab kahan (v1.1, malik 21 Dec: "usi chat ma · jaldi"): HAR jawab USI chat mein jahan malik ne ":" likha (kisi aur ka khata ho tab bhi —
//      malik ka apna faisla). Gahak wali zubaan ("aap ke zimme") sirf jab khata usi chat ke NUMBER ka ho. ":" shuru mein ya aakhir mein
//      (aakhir wala SIRF jab seedha qaida samjhe — AI / madad nahi, warna aam paigham "rates ye hain:" par bhi chal jata).
//    * Tez (v1.1): paigham WhatsApp ki qatar ke BAHAR pakra jata hai (wa-parchi intake) · khate shuru mein hi yaad (prewarm) · waqfa 0.25-0.6 s.
//    * Raqam app ke asal data se (kh-wa ka WAHI hisaab = app runningOf); AI (Gemini) SIRF sawal samajhta hai jab seedha qaida na samjhe — raqam AI nahi deta.
//    * Jawab kabhi ":" se shuru nahi (apna jawab dobara na pakre) · 3 min se purana paigham nahi · ghante mein 40 jawab · dohra nahi (wa-agent.json).
//    * Switch: blueAccess/waAgent.on (na likha = ON).
// =========================================================
const fs = require('fs'), path = require('path');
const VER = '1.1';
const MAX_AGE = 3 * 60000, HOUR_MAX = 40, DAYS = 30, PEND_MS = 10 * 60000;

function make({ biz, log = () => {}, KHW, H }) {
  const BA = biz.collection('blueAccess'), SEEN_F = path.join(__dirname, 'wa-agent.json');
  let on = true;
  try { BA.doc('waAgent').onSnapshot(s => { const d = (s.exists && s.data()) || {}; on = d.on !== false; }, e => log('🤖 agent setting: ' + e.message)); } catch {}
  let seen = []; try { seen = JSON.parse(fs.readFileSync(SEEN_F, 'utf8')).s || []; } catch {}
  const seenHas = w => seen.includes(w), seenAdd = w => { seen.push(w); if (seen.length > 300) seen = seen.slice(-300); try { fs.writeFileSync(SEEN_F, JSON.stringify({ s: seen })); } catch {} };
  const SENT = new Set(), HOUR = [], PEND = new Map();
  const AG = () => (KHW && KHW.ag) || null;
  let DH = null; const dh = async () => DH || (DH = await import(require('url').pathToFileURL(path.join(__dirname, 'dhoond.mjs')).href));

  // ---------- chhote kaam ----------
  const pk = () => new Date(Date.now() + 5 * 3600000);
  const dayOf = (off = 0) => new Date(Date.now() + 5 * 3600000 + off * 86400000).toISOString().slice(0, 10);
  const rs = v => 'Rs ' + Math.round(Number(v) || 0).toLocaleString('en-PK');
  const rsP = p => rs((Number(p) || 0) / 100);
  const asc = x => String(x == null ? '' : x).replace(/[^\x20-\x7e]/g, '').replace(/\s+/g, ' ').trim();
  function phOf(raw) {
    let s = String(raw || '').replace(/[\u0660-\u0669\u06f0-\u06f9]/g, c => String((c.charCodeAt(0) - 0x660) % 0x90));
    const one = t => { let d = String(t).replace(/\D/g, ''); if (d.startsWith('00')) d = d.slice(2); if (d.length === 13 && d.startsWith('920')) d = '92' + d.slice(3);
      if (d.length === 12 && d.startsWith('92')) d = '0' + d.slice(2); else if (d.length === 10 && d.startsWith('3')) d = '0' + d; return /^03\d{9}$/.test(d) ? d : ''; };
    const a = one(s); if (a) return a;
    for (const x of s.match(/(?:(?:\+|00)?92[\s.\-()]{0,2}0?|0)?3(?:[\s.\-()]{0,2}\d){9}/g) || []) { const p = one(x); if (p) return p; }
    return '';
  }
  const dm = d => String(d || '').slice(8, 10) + '-' + String(d || '').slice(5, 7);
  const MON = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];

  // ---------- sawal samjho (pehle seedha qaida, phir AI) ----------
  const W_KH = /\b(khata|khaata|khate|khatay|kahta|kahata|khta|khatta|account|acount|akount|accnt|hisaab|hisab|hesab|picture|pic|pics|tasveer|tasvir|tasweer|photo|foto|ledger|statement|parchi)\b/;
  const W_PDF = /\bpdf\b/, W_BQ = /\b(baqaya|baqia|baqiya|bakaya|bakia|bakiya|baqi|baki|balance|bal|udhaar|udhar|udhr)\b/;
  const W_SALE = /\b(sale|sell|sail|sel|bikri|bikree|sales)\b/, W_STOCK = /\b(stock|stok|stak|stoke)\b/, W_BILL = /\bbill\b\s*#?\s*(\d{3,10})\b/;
  const FILL = new Set('ka ki ke ko se mein me ma main mai par pr pe hai ha hain hn hy he kitna kitni kitne kitna kya kia kiya batao btao bata bta batayein bhejo bhjo bhej bejo bej bjho bjo bhijo bhijwa bhjwa bhjwao bhijwao bhejdo bhjdo bjdo bhijdo cus cust custmr customer supp supplier party send kar karo kardo krdo do dena dein de mujhe muje mjhe mje ab abhi zara jara please plz pls wala wali wale ka ko aaj aj kal parson aur or bhi bi show dikhao dikha dekho dekh nikalo nikal sab poora pura hisaab hisab total kul mera meri mere iska is us uska wo woh ye yeh yahan isi chat k'.split(' '));
  function rules(t) {
    const L = t.toLowerCase().replace(/[?!.,،]+/g, ' ').replace(/\s+/g, ' ').trim();
    const bm = W_BILL.exec(L); if (bm) return { t: 'bill', n: bm[1] };
    const ALL = new RegExp([W_KH, W_PDF, W_BQ, W_SALE, W_STOCK].map(r => r.source).join('|'), 'g');
    if (W_SALE.test(L) && !/whole\s*sale/.test(L)) return { t: 'sale', d: dateOf(L) };
    if (W_STOCK.test(L)) return { t: 'stock', q: L.replace(ALL, ' ').split(' ').filter(w => w && !FILL.has(w)).join(' ').trim() };
    const nm = L.replace(ALL, ' ').split(' ').filter(w => w && !FILL.has(w)).join(' ').trim();
    if (W_PDF.test(L)) return { t: 'pdf', q: nm };
    if (W_KH.test(L)) return { t: 'khata', q: nm };
    if (W_BQ.test(L)) return { t: 'baqaya', q: nm };
    return null;
  }
  function dateOf(L) {
    if (/\b(kal|kl|yesterday)\b/.test(L)) return dayOf(-1);
    if (/\b(parson|parsoon|parso)\b/.test(L)) return dayOf(-2);
    let m = /\b(\d{1,2})[-\/.](\d{1,2})\b/.exec(L), dd = 0, mm = 0;
    if (m) { dd = +m[1]; mm = +m[2]; }
    else { m = new RegExp('\\b(\\d{1,2})\\s*(' + MON.join('|') + ')[a-z]*\\b').exec(L); if (m) { dd = +m[1]; mm = MON.indexOf(m[2]) + 1; } }
    if (dd >= 1 && dd <= 31 && mm >= 1 && mm <= 12) { const y = pk().getUTCFullYear(); let s = `${y}-${String(mm).padStart(2, '0')}-${String(dd).padStart(2, '0')}`; if (s > dayOf()) s = `${y - 1}${s.slice(4)}`; return s; }
    return dayOf();
  }
  // ---- 🤖 Gemini (sirf jab qaida na samjhe) — SIRF sawal ki qism + naam, raqam nahi ----
  const DEAD = new Set(); let GOODM = '';
  async function call(mdl, prompt, key, think) {
    const gc = { temperature: 0.1, responseMimeType: 'application/json', maxOutputTokens: 300 };
    if (think) gc.thinkingConfig = /gemini-3/i.test(mdl) ? { thinkingLevel: 'minimal' } : { thinkingBudget: 0 };
    const ac = new AbortController(), tm = setTimeout(() => ac.abort(), 30000);
    try {
      const r = await fetch('https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(mdl) + ':generateContent', {
        method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key }, signal: ac.signal,
        body: JSON.stringify({ contents: [{ role: 'user', parts: [{ text: prompt }] }], generationConfig: gc }) });
      const txt = await r.text(); let j = null; try { j = JSON.parse(txt); } catch {}
      if (!r.ok) throw Object.assign(Error('AI ' + r.status + ': ' + String((j && j.error && j.error.message) || txt).slice(0, 100)), { code: r.status });
      const c = j && j.candidates && j.candidates[0], out = ((c && c.content && c.content.parts) || []).filter(p => !p.thought).map(p => p.text || '').join('');
      if (!out) throw Error('AI ka jawab khali');
      return out;
    } catch (e) { if (e && e.name === 'AbortError') throw Error('AI 30 sec mein jawab nahi'); throw e; } finally { clearTimeout(tm); }
  }
  async function aiParse(t) {
    const A = (H.ai && H.ai()) || {}, key = A.key; if (!key) throw Error('AI key nahi (app → Settings → 🤖 AI)');
    const prompt = `Tum Noor Traders (kiryana dukan) ke malik ke WhatsApp madadgar ho. Malik ka sawal (Roman Urdu / English / Urdu): """${String(t).slice(0, 300)}"""
Sirf JSON do: {"t":"baqaya|khata|pdf|sale|stock|bill|madad","q":"","d":"","n":""}
- baqaya = kisi khate (gahak / supplier) ka baqaya ya hisaab kitna hai. khata = khate ki tasveer / account / statement bhejo. pdf = khate ki PDF.
- sale = dukan ki kisi din ki sale. stock = koi maal kitna para hai. bill = bill number ki tafseel. madad = in ke ilawa kuch bhi.
- q = khate ya maal ka naam bilkul jaise likha (khali agar nahi likha). d = sale ka din YYYY-MM-DD (aaj ${dayOf()}, kal ${dayOf(-1)}), na ho to "". n = bill number (sirf hindse) ya "".
Raqam / hisaab KHUD mat banao.`;
    const one = async mdl => { let out; try { out = await call(mdl, prompt, key, true); } catch (e) { if (Number(e.code) !== 400) throw e; out = await call(mdl, prompt, key, false); }
      const m = String(out).match(/\{[\s\S]*\}/); const j = JSON.parse(m ? m[0] : out); return j && typeof j === 'object' ? j : null; };
    const tried = new Set(), errs = [];
    for (const mdl of [String(A.model || '').replace(/^models\//, '').trim(), GOODM, H.good && H.good(), 'gemini-flash-latest'].filter(Boolean)) {
      if (tried.has(mdl) || DEAD.has(mdl)) continue; tried.add(mdl);
      try { const r = await one(mdl); GOODM = mdl; return r; }
      catch (e) { if (Number(e.code) === 404) DEAD.add(mdl); if ([401, 402, 403].includes(Number(e.code))) throw Error('AI key band / ghalat (' + e.code + ')'); errs.push(String(e.message || e).slice(0, 80)); }
    }
    let alts = []; try { alts = (H.models && await H.models(key)) || []; } catch {}
    for (const mdl of alts.slice(0, 3)) { if (tried.has(mdl) || DEAD.has(mdl)) continue; tried.add(mdl); try { const r = await one(mdl); GOODM = mdl; return r; } catch (e) { errs.push(String(e.message || e).slice(0, 80)); } }
    throw Error(errs.slice(-1)[0] || 'AI model nahi mila');
  }
  async function understand(t) {
    const r = rules(t); if (r) return r;
    try {
      const j = await aiParse(t), T = String(j.t || '').toLowerCase();
      if (!['baqaya', 'khata', 'pdf', 'sale', 'stock', 'bill'].includes(T)) return { t: 'madad' };
      return { t: T, q: asc(j.q).slice(0, 60), d: /^\d{4}-\d{2}-\d{2}$/.test(String(j.d || '')) && String(j.d) <= dayOf() ? String(j.d) : dayOf(), n: String(j.n || '').replace(/\D/g, '').slice(0, 10), ai: 1 };
    } catch (e) { log('🤖 agent AI: ' + e.message); return { t: 'madad', why: e.message }; }
  }
  const MADAD = '🤖 *Madadgar* — samajh nahi aaya. Aise likhein:\n: Hafiz karahi ka baqaya\n: Hamza ka khata bhejo   (tasveer)\n: Hamza khata pdf\n: aaj ki sale  ·  : kal ki sale\n: ghee ka stock\n: bill 151626\n\nJawab ISI chat mein aata hai. ":" shuru mein ya aakhir mein.\nGahak ki chat mein naam ke baghair ": khata bhejo" = usi gahak ka khata.';

  // ---------- khata ----------
  async function partiesOk() { const ag = AG(); const PT = await ag.parties(); return [...PT.values()].filter(p => ag.okParty(p)); }
  async function byPhone(ph) { if (!ph) return []; return (await partiesOk()).filter(p => phOf(p.phone) === ph); }
  async function byName(q0) {
    const L = await partiesOk(); if (!q0) return [];
    const D = await dh(), W = String(q0).split(' ').filter(Boolean);
    let q = q0, r = D.smartFind(L, q, p => String(p.name || ''), p => p.id, 40);
    // v1.1: kuch na mile = ek ek faltu lafz hata kar (aakhir se, phir shuru se) — "haseeb cus bjho" → "haseeb"
    for (let k = W.length - 1; k >= 1 && !r.hits.length && !r.near.length; k--) for (const ws of [W.slice(0, k), W.slice(W.length - k)]) {
      const q2 = ws.join(' '); if (q2.length < 3) continue; const r2 = D.smartFind(L, q2, p => String(p.name || ''), p => p.id, 40);
      if (r2.hits.length || r2.near.length) { q = q2; r = r2; break; } }
    const out = [];
    for (const p of [...r.hits, ...r.near]) { if (!out.includes(p)) out.push(p); if (out.length >= 6) break; }
    // naam bilkul wahi ho (chhote / bare harf) = sirf wohi
    const ex = out.filter(p => [q, q0].some(x => asc(p.name).toLowerCase() === asc(x).toLowerCase())); return ex.length === 1 ? ex : (r.hits.length === 1 ? [r.hits[0]] : out);
  }
  const side = (b, gh) => b > 0 ? (gh ? 'aap ke zimme' : 'lene hain') : b < 0 ? (gh ? 'Noor Traders ne aap ko dene hain' : 'dene hain') : 'hisaab barabar';
  async function khataOf(p) {
    const ms = x => !x ? 0 : typeof x === 'number' ? x : x.toMillis ? x.toMillis() : x._seconds ? x._seconds * 1000 : x.seconds ? x.seconds * 1000 : Number(x) || 0;
    const ag = AG(), E = (await ag.entriesOf(p.id)).slice().sort((a, b) => String(a.date || '').localeCompare(String(b.date || '')) || ms(a.createdAt) - ms(b.createdAt));
    const from = dayOf(-DAYS), to = dayOf();
    let bal = Number(p.opening) || 0, before = null; const rows = [];
    for (const e of E) {
      if (before === null && String(e.date || '') >= from) before = bal;
      const sg = ag.sgn(e); bal += sg * (Number(e.amount) || 0);
      if (sg && String(e.date || '') >= from) rows.push({ e, bal, sg });
    }
    if (before === null) before = bal;
    const EE = E.filter(e => ag.sgn(e)), last = EE[EE.length - 1] || null;
    return { p, rows: rows.reverse(), before, bal, from, to, last };
  }
  const TY = { purchaseCash: 'Cash purchase', sale: 'Daily sale', collection: 'Wasooli', payment: 'Payment di', expense: 'Akhrajat', credit: 'Udhar diya', borrow: 'Saman liya' };
  const lbl = e => e.transferId ? (e.transferRole === 'out' ? 'Transfer -> ' + asc(e.toName) : 'Transfer <- ' + asc(e.fromName)) : (TY[e.kind] || '');
  const heads = p => p.category === 'Customer' ? ['Udhar diya', 'Wasooli'] : p.category === 'Supplier' ? ['Payment di', 'Saman liya'] : ['Diye', 'Liye'];
  const balCell = b => (Math.abs(b) / 100).toLocaleString('en-PK', { maximumFractionDigits: 0 }) + (b > 0 ? ' L' : b < 0 ? ' D' : '');
  function khataPdf(K) {
    const PL = require('./pdf-lines.js'), [lt, rt] = heads(K.p), n = v => ((Number(v) || 0) / 100).toLocaleString('en-PK', { maximumFractionDigits: 2 });
    const rows = K.rows.map((x, i) => { const e = x.e, a = Number(e.amount) || 0, L = x.sg > 0;
      return [String(i + 1), dm(e.date), asc(e.note) || asc(lbl(e)) || '-', L ? n(a) : '', L ? '' : n(a), balCell(x.bal)]; });
    if (!rows.length) rows.push(['', '', 'Aakhri ' + DAYS + ' din mein koi entry nahi', '', '', balCell(K.bal)]);
    return PL.make({ title: (asc(K.p.name) || 'Khata') + ' - KHATA', sub: ['NOOR TRADERS', `Tareekh: ${dm(K.from)} se ${dm(K.to)} (aakhri ${DAYS} din, naya upar)`,
      `AB BAQAYA: Rs ${n(Math.abs(K.bal))} ${K.bal > 0 ? '(L = Noor Traders ke lene / aap ke zimme)' : K.bal < 0 ? '(D = Noor Traders ne dene hain)' : '(barabar)'}`,
      `Is se pehle ka baqaya (${dm(K.from)} se pehle): Rs ${n(Math.abs(K.before))}${K.before > 0 ? ' L' : K.before < 0 ? ' D' : ''}`],
      blocks: [{ cols: [{ h: '#', w: 3, r: 1 }, { h: 'Tareekh', w: 7 }, { h: 'Tafseel', w: 24 }, { h: lt, w: 11, r: 1 }, { h: rt, w: 11, r: 1 }, { h: 'Baqaya', w: 12, r: 1 }], rows, z: 9.5 }],
      foot: ['L = Noor Traders ke lene (aap ke zimme) - D = Noor Traders ne dene hain', 'Bana: ' + pk().toISOString().slice(0, 16).replace('T', ' ') + ' - Blue Khata'] });
  }

  // ---------- sale / stock / bill ----------
  async function saleTxt(d) {
    const s = await biz.collection('posSales').doc(d).get(); if (!s.exists) return `🧾 ${dm(d)} ki sale ka data nahi mila (PC us din chala tha?)`;
    const u = (s.data() || {}).sum || {}, kul = u.pr != null ? Number(u.pr) : u.g != null ? Number(u.g) : (Number(u.amt) || 0) / 100;
    const L = [`🧾 *Sale ${d === dayOf() ? 'aaj' : d === dayOf(-1) ? 'kal' : dm(d)}* (POS)`, `Kul: *${rs(kul)}*${u.pr != null ? ' (PC report ka Total Sale)' : ''}`];
    if (u.n) L.push(`Bill: ${u.n}`);
    if (u.gc != null || u.gu != null) L.push(`Cash bill: ${rs(u.gc)} · Udhaar bill: ${rs(u.gu)}`);
    if (u.rt) L.push(`Wapsi: ${u.rt} (${rs(u.rtRs)})`);
    if (u.cx) L.push(`Cancel: ${u.cx}`);
    if (u.ws) L.push(`Wholesale: ${u.ws} bill (${rs(u.wsRs)})`);
    if (d === dayOf()) L.push('', '(abhi tak ka — din khatam nahi hua)');
    return L.join('\n');
  }
  let STK = null, stkAt = 0;
  async function stockAll() {
    if (STK && Date.now() - stkAt < 3 * 60000) return STK;
    const sn = await biz.collection('posStock').get(), M = new Map();
    for (const d of sn.docs) { const x = d.data() || {}; if (!Array.isArray(x.items) || x.meta) continue; const bn = String(x.name || ('Branch ' + x.branch));
      for (const it of x.items) { if (!it || !it.id) continue; const o = M.get(it.id) || { id: it.id, name: String(it.name || ''), pack: Number(it.pack) || 0, c: String(it.cName || 'Ctn'), u: String(it.uName || 'Pcs'), per: [] };
        o.per.push([Number(x.branch) || 0, bn, Number(it.stock) || 0]); M.set(it.id, o); } }
    STK = [...M.values()]; stkAt = Date.now(); return STK;
  }
  const qty = (s, o) => { const r2 = v => Math.round(v * 1000) / 1000; if (o.pack > 1) { const neg = s < 0, a = Math.abs(s), c = Math.floor(a / o.pack + 1e-9), p = r2(a - c * o.pack); const t = (c ? c + ' ' + o.c : '') + (c && p ? ' + ' : '') + (p || !c ? p + ' ' + o.u : ''); return (neg ? '-' : '') + t; } return r2(s) + ' ' + o.u; };
  async function stockTxt(q) {
    if (!q) return '📦 Kis maal ka stock? Aise likhein:\n: ghee ka stock';
    const L = await stockAll(), r = (await dh()).smartFind(L, q, o => o.name, o => o.id, 20), hit = [...r.hits, ...r.near].slice(0, 4);
    if (!hit.length) return `📦 "${q}" naam ka maal stock mein nahi mila.`;
    return hit.map(o => `📦 *${o.name}*\n` + o.per.sort((a, b) => a[0] - b[0]).map(x => `  ${x[1]}: ${qty(x[2], o)}`).join('\n')).join('\n\n');
  }
  async function billTxt(n) {
    const want = String(n || '').replace(/^0+/, ''); if (!want) return '🧾 Bill number likhein: ": bill 151626"';
    for (const d of [dayOf(), dayOf(-1), dayOf(-2), dayOf(-3)]) {
      const s = await biz.collection('posSales').doc(d).get(); if (!s.exists) continue;
      const b = ((s.data() || {}).bills || []).find(x => String(x.no || '').replace(/^0+/, '') === want); if (!b) continue;
      let lines = []; try { const ls = await biz.collection('posSaleLines').doc(String(b.id)).get(); lines = (ls.exists && (ls.data() || {}).lines) || []; } catch {}
      const t = b.tm ? new Date(b.tm + 5 * 3600000).toISOString().slice(11, 16) : '';
      const head = [`🧾 *Bill #${b.no}* · ${dm(d)}${t ? ' ' + t : ''}`, `${b.p || 'Counter'} · *${rs(b.t)}*${b.x ? ' · ⛔ CANCEL' : b.ps === 2 ? ' · posted' : ' · un-posted'}`];
      const body = lines.slice(0, 40).map(l => `• ${l.n} — ${Math.round((Number(l.q) || 0) * 1000) / 1000} × ${Math.round(Number(l.r) || 0)} = ${rs((Number(l.q) || 0) * (Number(l.r) || 0))}`);
      if (!lines.length) body.push('(items abhi nahi aaye)'); else if (lines.length > 40) body.push(`… aur ${lines.length - 40} items`);
      return head.concat('', body).join('\n');
    }
    return `🧾 Bill #${n} pichhle 4 din mein nahi mila.`;
  }

  // ---------- bhejna ----------
  const hourOk = () => { const t = Date.now(); while (HOUR.length && t - HOUR[0] > 3600000) HOUR.shift(); return HOUR.length < HOUR_MAX; };
  async function send(jid, content, q) {
    if (content.text && /^\s*:/.test(content.text)) content.text = '🤖 ' + content.text;   // apna jawab dobara na pakre
    if (content.caption && /^\s*:/.test(content.caption)) content.caption = '🤖 ' + content.caption;
    HOUR.push(Date.now()); await new Promise(r => setTimeout(r, 250 + Math.floor(Math.random() * 350)));   // v1.1: tez (pehle 0.7-1.6 s)
    const r = await H.send(jid, content, q); try { if (r && r.key && r.key.id) { SENT.add(r.key.id); if (SENT.size > 300) SENT.delete(SENT.values().next().value); } } catch {}
    return r;
  }
  async function sendKhata(jid, K, gh, q, pdfOnly) {
    const cap = `📒 *${asc(K.p.name) || 'Khata'}*\nAb baqaya: *${rsP(Math.abs(K.bal))}* ${side(K.bal, gh)}\nAakhri ${DAYS} din · ${K.rows.length} entry`;
    const pdf = khataPdf(K), fn = (asc(K.p.name).replace(/[^A-Za-z0-9 ]/g, '').trim() || 'Khata') + ' khata.pdf';
    if (!pdfOnly && H.pdfJpgs) {
      try { const imgs = await H.pdfJpgs(pdf, 3); if (imgs && imgs.length) { for (let i = 0; i < imgs.length; i++) await send(jid, { image: imgs[i], caption: i === 0 ? cap + (imgs.length > 1 ? `\n(safha 1/${imgs.length})` : '') : `safha ${i + 1}/${imgs.length}` }, i === 0 ? q : null); return; } }
      catch (e) { log('🤖 agent tasveer nahi bani (PDF bhej raha): ' + String(e.message || e).slice(0, 100)); }
    }
    await send(jid, { document: pdf, mimetype: 'application/pdf', fileName: fn, caption: cap }, q);
  }

  // ---------- 🤖 paigham ----------
  function cmdOf(m) {
    const c = (H.norm && H.norm(m.message)) || m.message || {};
    const t = String(c.conversation || (c.extendedTextMessage && c.extendedTextMessage.text) || '').trim();
    const mm = /^[:：]\s*(.*)$/s.exec(t);
    if (!mm) {   // v1.1: aakhir mein ":" — "Haseeb ka khata bhejo :" (sirf jab seedha qaida samjhe)
      const ee = /^(.*?[A-Za-z0-9\u0600-\u06ff])\s*[:：]$/s.exec(t); if (!ee) return null;
      const r0 = ee[1].trim(); if (r0.length < 3 || r0.length > 300 || /[:：]\s*$/.test(r0) || !rules(r0)) return null;
      return r0;
    }
    const rest = mm[1].trim(); if (!rest || (rest.length < 2 && !/^\d$/.test(rest)) || !/^[A-Za-z0-9\u0600-\u06ff]/.test(rest)) return null;   // ":)" / ":D" / ":-)" nahi · ": 1" (list ka jawab) haan
    return rest.slice(0, 300);
  }
  async function take(m, s) {
    try {
      if (!m || !m.key || !m.key.fromMe || !m.message || !on) return false;
      const jid = m.key.remoteJid || ''; if (!jid || (H.badJid && H.badJid(jid)) || /@g\.us$|@broadcast$|@newsletter$/.test(jid)) return false;
      const wid = m.key.id || ''; if (!wid || SENT.has(wid)) return false;
      const t = cmdOf(m); if (t == null) return false;
      if (seenHas(wid)) return true;
      const ts = H.ts(m); if (ts && Date.now() - ts > MAX_AGE) { seenAdd(wid); return true; }   // purana (PC dobara chala) — chup
      seenAdd(wid);
      if (!AG()) { log('🤖 agent: kh-wa ka hissa nahi mila'); return true; }
      if (!hourOk()) { log('🤖 agent: ghante ki hadd (' + HOUR_MAX + ') poori — jawab nahi'); return true; }
      run(m, s, jid, t).catch(e => log('🤖 agent: ' + String(e.message || e).slice(0, 120)));   // peeche — WhatsApp ki qatar na ruke
      return true;
    } catch (e) { log('🤖 agent: ' + String(e.message || e).slice(0, 120)); return false; }
  }
  async function run(m, s, jid, t) {
    const t0 = Date.now(), me = H.me(), ch = await H.chatPh(m, s), mine = !!me && ch === me, q = m;
    const priv = async (txt, extra) => { await send(jid, { text: txt, ...(extra || {}) }, q); };   // v1.1: usi chat mein (malik ke ":" paigham ka jawab)
    // pending list ka jawab: ": 2"
    const pkey = jid, pd = PEND.get(pkey), pn = /^\s*(\d{1,2})\s*$/.exec(t);
    let I;
    if (pn && pd && Date.now() - pd.at < PEND_MS) { const p = pd.L[Number(pn[1]) - 1]; if (!p) { await priv('Is number ka khata list mein nahi. 1 se ' + pd.L.length + ' tak.'); return; } PEND.delete(pkey); I = { t: pd.t, pid: p.id }; }
    else I = await understand(t);
    log(`🤖 agent: ${I.t}${I.q ? ' "' + I.q.slice(0, 30) + '"' : ''}${I.ai ? ' (AI)' : ''}${mine ? ' · apni chat' : ' · dusri chat'}`);
    if (I.t === 'madad') { await priv(MADAD + (I.why ? '\n\n⚠️ ' + String(I.why).slice(0, 80) : '')); return; }
    if (I.t === 'sale') { await priv(await saleTxt(I.d || dayOf())); return; }
    if (I.t === 'stock') { await priv(await stockTxt(I.q)); return; }
    if (I.t === 'bill') { await priv(await billTxt(I.n)); return; }
    // baqaya / khata / pdf
    let P = null, L = [];
    if (I.pid) P = (await AG().parties()).get(I.pid) || null;
    else {
      const chatP = mine ? [] : await byPhone(ch);
      if (I.q) L = await byName(I.q);
      else if (!mine) L = chatP;
      if (L.length === 1) P = L[0];
    }
    if (!P) {
      if (!L.length) { await priv(I.q ? `📒 "${I.q}" naam ka khata nahi mila. Naam thora badal kar likhein, jaise:\n: Hafiz karahi ka baqaya` : mine ? '📒 Kis ka khata? Naam likhein, jaise:\n: Hafiz karahi ka baqaya' : '📒 Is chat ka number kisi khate mein nahi mila (ya kai khaton mein hai). Naam likhein, jaise:\n: Hamza ka khata bhejo'); return; }
      PEND.set(pkey, { t: I.t, L, at: Date.now() });
      await priv(`📒 Kaun sa khata?\n${L.map((p, i) => `${i + 1}. ${p.name}`).join('\n')}\n\nNumber bhejein (shuru mein ":"), jaise:  : 1`); return;
    }
    // v1.1: jawab usi chat mein · gahak wali zubaan sirf jab khata usi chat ke number ka ho
    const gh = !mine && !!phOf(P.phone) && phOf(P.phone) === ch, dest = jid;
    const K = await khataOf(P);
    if (I.t === 'baqaya') {
      const le = K.last ? `\nAakhri entry: ${dm(K.last.date)} · ${rsP(K.last.amount)} (${asc(lbl(K.last)) || asc(K.last.note) || '-'})` : '';
      await send(dest, { text: `📒 *${P.name}*\nBaqaya: *${rsP(Math.abs(K.bal))}* ${side(K.bal, gh)}` + (gh ? '' : le) + (mine ? `\n\nKhate ki tasveer chahiye to:  : ${asc(P.name) || 'is'} ka khata bhejo` : '') }, q);
      log(`🤖 agent: jawab ${((Date.now() - t0) / 1000).toFixed(1)} s`);
      return;
    }
    await sendKhata(dest, K, gh, q, I.t === 'pdf');
    log(`🤖 agent: khata gaya ${((Date.now() - t0) / 1000).toFixed(1)} s`);
  }
  setTimeout(() => { if (AG()) partiesOk().then(() => dh()).then(() => log('🤖 agent: khate yaad (tez jawab)')).catch(e => log('🤖 agent prewarm: ' + String(e.message || e).slice(0, 80))); }, 15000);   // v1.1: pehle jawab ka intezar nahi
  log(`🤖 Madadgar (":" wala agent) v${VER} tayyar — malik ka ":" (shuru / aakhir) wala paigham · jawab usi chat mein`);
  return { take, ver: VER };
}
module.exports = make;
