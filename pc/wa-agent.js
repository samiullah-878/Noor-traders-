// =========================================================
//  wa-agent.js  v1.2 (2026-12-21) — 🤖 MALIK KA WHATSAPP MADADGAR (":" wala agent). wa-parchi.js (malik ka apna WhatsApp) isay chalata hai.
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
//    * ⇄ v1.2 (21 Dec, malik: ": haseeb cus se transfer to Waleed bhaiya traders 1674836 Entry dal do" + plan par "Ok"): PEHLA LIKHNE wala kaam — SIRF transfer.
//      Raqam SIRF likhai se (AI kabhi nahi; do alag raqam = poochho) · naam WAHI byName (kai milein = list) · pehle PAKKA KARNE ka paigham
//      (dono khaton ka abhi -> baad ka baqaya) · ": ok" ke baghair kuch nahi lagta (10 min) · entry WAHI kh-wa mkTransfer (Business number wala raasta,
//      app + POS khud) · ": cancel" 10 min tak wapas. Pakka / jawab SIRF malik ki APNI chat (Message yourself) mein — gahak ki chat mein likha ho to
//      wahan sirf 📩 reaction (gahak ko doosre ka naam / raqam kabhi nahi). Payment li / di abhi NAHI (malik ke kehne par).
// =========================================================
const fs = require('fs'), path = require('path');
const VER = '1.2';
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
    if (trParse(t)) return { t: 'tr' };   // v1.2: ⇄ transfer ki likhai (run() mein trParse dobara)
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
  const MADAD = '🤖 *Madadgar* — samajh nahi aaya. Aise likhein:\n: Hafiz karahi ka baqaya\n: Hamza ka khata bhejo   (tasveer)\n: Hamza khata pdf\n: aaj ki sale  ·  : kal ki sale\n: ghee ka stock\n: bill 151626\n: Haseeb se Waleed ko 5000 transfer   (pakka aap ki apni chat mein)\n\nJawab ISI chat mein aata hai. ":" shuru mein ya aakhir mein.\nGahak ki chat mein naam ke baghair ": khata bhejo" = usi gahak ka khata.';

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

  // ---------- ⇄ v1.2: TRANSFER ki entry (pehla likhne wala kaam) ----------
  //   Malik (21 Dec): ": haseeb cus SE transfer to Waleed bhaiya traders 1674836 Entry Dal do" + plan par "Ok".
  //   Raqam SIRF likhai se (AI kabhi nahi) · ": ok" ke baghair kuch nahi lagta · pakka / jawab SIRF apni chat (Message yourself) mein.
  const W_TR = /\b(transfer|tranfer|transfar|transefer|tarnsfer|transfr|trnsfr|trnsfer|trf)\b/, W_ENT = /\b(entry|entri|intry|enrty|entery)\b/;
  const TR_FILL = new Set(('transfer tranfer transfar transefer tarnsfer transfr trnsfr trnsfer trf entry entri intry enrty entery dal daal dalo daalo dl daldo daaldo ' +
    'kar karo kr kro kardo krdo karden karein krein krna karna do dena dein de dijiye rs rs. rupay rupaye rupees rupee rupy raqam amount jama please plz pls ' +
    'ka ki ke wali wala wale ye yeh is iski uski aur bhi abhi ab aaj hai ha hain jo ki').split(' '));
  const FROM_W = new Set(['se', 'sy', 'say', 'sey', 'sai', 'from']), TO_W = new Set(['to', 'ko', 'koo', 'ku']);
  const OK_RE = /^(ok|okk|okay|oky|ha+n|han|haa|ji|jee|yes|y|theek|thik|lagao|laga do|pakka|done|kar do|kardo)$/i, NO_RE = /^(0|nahi|nhi|nai|no|na|chhoro|chhodo|choro|chodo|rehne do|rehnay do)$/i;
  const UNDO_RE = /^(cancel|cansel|wapas|wapis|undo|hatao|delete|ghalat|galat)$/i;
  // likhai se raqam (rupay) — do ALAG raqam = {many} (poochho, andaza nahi)
  function amtOf(L) {
    const re = /(?:^|[^\w])(\d[\d,]*(?:\.\d+)?)\s*(lakh|laakh|lac|lak|hazar|hazaar|hzar|hajar|crore|karor|cr|k)?(?![\w])/g, out = []; let m;
    while ((m = re.exec(L))) {
      const raw = m[1].replace(/,/g, ''); let v = parseFloat(raw); if (!isFinite(v) || v <= 0) continue;
      const u = m[2] || ''; v *= /^(lakh|laakh|lac|lak)$/.test(u) ? 1e5 : /^(hazar|hazaar|hzar|hajar|k)$/.test(u) ? 1e3 : /^(crore|karor|cr)$/.test(u) ? 1e7 : 1;
      v = Math.round(v * 100) / 100;
      out.push({ v, a: m.index + m[0].indexOf(m[1]), b: m.index + m[0].length });
    }
    return out;
  }
  function trParse(t) {
    let L = String(t || '').toLowerCase().replace(/-+>|=>|→|➡️?|>>?/g, ' to ').replace(/(\d)([a-z])/g, '$1 $2');
    if (!W_TR.test(L) && !(W_ENT.test(L) && /\b(se|sy|say|from)\b/.test(L) && /\b(to|ko)\b/.test(L))) return null;
    const A = amtOf(L), vals = [...new Set(A.map(x => x.v))];
    for (const x of A.slice().reverse()) L = L.slice(0, x.a) + ' ' + L.slice(x.b);
    const W = L.replace(/[?!.,،:;()"'*_~#/\\|]+/g, ' ').split(/\s+/).filter(w => w && !TR_FILL.has(w));
    const fi = W.findIndex(w => FROM_W.has(w)), ti = W.findIndex(w => TO_W.has(w));
    const J = a => { const r = a.filter(w => !FROM_W.has(w) && !TO_W.has(w)), f = r.filter(w => !FILL.has(w)); return (f.length ? f : r).join(' ').trim(); };   // cus / customer / supplier jaise faltu lafz bhi
    let a = '', b = '';
    if (fi >= 0 && ti >= 0 && fi < ti) { a = J(W.slice(0, fi)); const mid = J(W.slice(fi + 1, ti)); b = mid || J(W.slice(ti + 1)); }
    else if (fi >= 0 && ti >= 0) { b = J(W.slice(0, ti)); const mid = J(W.slice(ti + 1, fi)); a = mid || J(W.slice(fi + 1)); }
    else if (fi >= 0) { a = J(W.slice(0, fi)); b = J(W.slice(fi + 1)); }
    else if (ti >= 0) { a = J(W.slice(0, ti)); b = J(W.slice(ti + 1)); }
    const r = { a: a.slice(0, 60), b: b.slice(0, 60), amt: vals.length === 1 ? vals[0] : 0 };
    if (vals.length > 1) r.many = vals; return r;
  }
  async function aiNames(t) {   // naam alag na hon (se / to nahi likha) to AI SIRF do naam deta hai — raqam kabhi nahi
    const A = (H.ai && H.ai()) || {}, key = A.key; if (!key) return null;
    const prompt = `Noor Traders (dukan) ke malik ne WhatsApp par likha: """${String(t).slice(0, 300)}"""
Yeh ek khate se doosre khate mein TRANSFER ka hukum hai. Sirf JSON do: {"a":"","b":""}
a = jis khate SE paisa jayega (naam bilkul jaise likha), b = jis khate KO jayega. Samajh na aaye to "". Raqam mat likho.`;
    for (const mdl of [String(A.model || '').replace(/^models\//, '').trim(), GOODM, H.good && H.good(), 'gemini-flash-latest'].filter(Boolean)) {
      if (DEAD.has(mdl)) continue;
      try { let out; try { out = await call(mdl, prompt, key, true); } catch (e) { if (Number(e.code) !== 400) throw e; out = await call(mdl, prompt, key, false); }
        const m = String(out).match(/\{[\s\S]*\}/), j = JSON.parse(m ? m[0] : out); GOODM = mdl; return { a: asc(j.a).slice(0, 60), b: asc(j.b).slice(0, 60) }; }
      catch (e) { if (Number(e.code) === 404) DEAD.add(mdl); if ([401, 402, 403].includes(Number(e.code))) return null; }
    }
    return null;
  }
  let TR = null;   // { st: 'a'|'b'|'ok'|'done', amt, a, b, la:[ids], lb:[ids], from, w, at, tid, txt }
  const TR_MS = 10 * 60000;
  const okWa = w => String(w || '').replace(/[^A-Za-z0-9]/g, '').slice(0, 40);
  async function balP(p) { const ag = AG(); return ag.balOf(p, await ag.entriesOf(p.id)); }
  const balS = b => `${rsP(Math.abs(b))} ${b > 0 ? 'lene' : b < 0 ? 'dene' : 'barabar'}`;
  async function trCard(sendMe) {
    const PT = await AG().parties(), A = PT.get(TR.a), B = PT.get(TR.b); if (!A || !B) { TR = null; await sendMe('⇄ Khata nahi mila (hata diya gaya?). Dobara likhein.'); return; }
    const p = Math.round(TR.amt * 100), ba = await balP(A), bb = await balP(B);
    TR.st = 'ok'; TR.at = Date.now();
    await sendMe(`⇄ *Transfer pakka karein?*\n*${A.name}* → *${B.name}*\nRaqam: *${rs(TR.amt)}*\n\n${A.name}: ${balS(ba)} → ${balS(ba - p)}\n${B.name}: ${balS(bb)} → ${balS(bb + p)}${TR.from ? '\n(' + TR.from + ')' : ''}\n\n*: ok* = lagao  ·  *: 0* = chhoro  (10 minute)`);
  }
  // true = paigham transfer ka tha (aage kuch nahi)
  async function trStep(t, sendMe, hasPend) {
    const x = String(t || '').trim();
    if (TR && Date.now() - TR.at > TR_MS) TR = TR.st === 'done' ? null : (log('⇄ agent: transfer ka pakka 10 min mein nahi aaya — chhor diya'), null);
    if (!TR) return false;
    if (TR.st === 'done') {
      if (!UNDO_RE.test(x)) return false;
      const ag = AG(); if (!ag.undoTr) { await sendMe('↩ Wapas ka raasta PC mein nahi — app mein entry delete karein.'); return true; }
      const r = await ag.undoTr(TR.tid); TR = null; log('⇄ agent: transfer wapas — ' + r.slice(0, 60)); await sendMe(r); return true;
    }
    if (NO_RE.test(x)) { TR = null; await sendMe('⇄ Chhor diya — koi entry nahi lagi.'); return true; }
    const n = /^(\d{1,2})$/.exec(x);
    if ((TR.st === 'a' || TR.st === 'b') && n) {
      const L = TR.st === 'a' ? TR.la : TR.lb, id = L[Number(n[1]) - 1]; if (!id) { await sendMe('⇄ Is number ka khata list mein nahi — 1 se ' + L.length + ' tak.'); return true; }
      if (TR.st === 'a') TR.a = id; else TR.b = id; TR.at = Date.now();
      await trNext(sendMe); return true;
    }
    if (TR.st === 'ok' && OK_RE.test(x)) {
      const ag = AG(), PT = await ag.parties(), A = PT.get(TR.a), B = PT.get(TR.b), d = TR; TR = null;
      if (!A || !B || !ag.okParty(A) || !ag.okParty(B)) { await sendMe('⇄ Khata nahi mila / band hai — entry nahi lagi.'); return true; }
      if (!ag.mkTransfer) { await sendMe('⇄ PC ka transfer wala hissa purana hai — entry nahi lagi.'); return true; }
      try {
        const r = await ag.mkTransfer(A, B, d.amt, d.w, H.me() || 'malik', 'Malik (madadgar)');
        TR = { st: 'done', tid: 'wk' + d.w, at: Date.now() };
        await sendMe(String(r.txt || '✅ Transfer lag gaya').replace(/\n↩.*$/s, '') + '\n\n↩ Ghalat ho to 10 minute tak:  *: cancel*');
        log(`⇄ agent: transfer laga ${A.name} -> ${B.name} ${rs(d.amt)}`);
      } catch (e) { const dup = /ALREADY_EXISTS|already exists/i.test(String(e.message || e)); await sendMe(dup ? '⇄ Yeh transfer pehle hi lag chuka hai (dohra nahi lagaya).' : '⇄ Entry nahi lagi: ' + String(e.message || e).slice(0, 100)); }
      return true;
    }
    if (TR.st === 'ok') { if (/^\d{1,2}$/.test(x) && !hasPend) { await sendMe('⇄ Pehle wala transfer abhi pakka nahi hua —  *: ok* = lagao  ·  *: 0* = chhoro'); return true; } return false; }
    return false;
  }
  async function trNext(sendMe) {   // baqi naam ki list ya pakka karne ka paigham
    if (!TR.a) { TR.st = 'a'; const PT = await AG().parties(); await sendMe(`⇄ Kis khate *SE* (${rs(TR.amt)})?\n${TR.la.map((id, i) => `${i + 1}. ${(PT.get(id) || {}).name || '?'}`).join('\n')}\n\nNumber bhejein, jaise:  : 1   (: 0 = chhoro)`); return; }
    if (!TR.b) { TR.st = 'b'; const PT = await AG().parties(); await sendMe(`⇄ Kis khate *KO* (${rs(TR.amt)})?\n${TR.lb.map((id, i) => `${i + 1}. ${(PT.get(id) || {}).name || '?'}`).join('\n')}\n\nNumber bhejein, jaise:  : 1   (: 0 = chhoro)`); return; }
    if (TR.a === TR.b) { TR = null; await sendMe('⇄ Dono taraf ek hi khata hai — transfer nahi ho sakta. Dobara likhein.'); return; }
    await trCard(sendMe);
  }
  async function trStart(P, t, sendMe, w, from) {
    const ex = '\n\nAise likhein:\n: Haseeb se Waleed bhaiya traders ko 5000 transfer';
    if (P.many) { await sendMe(`⇄ Raqam saaf nahi — likhai mein ${P.many.slice(0, 4).map(v => rs(v)).join(', ')} hain. Sirf EK raqam likhein.` + ex); return; }
    if (!P.amt) { await sendMe('⇄ Raqam nahi mili.' + ex); return; }
    if (!P.a || !P.b) { const ai = await aiNames(t); if (ai && ai.a && ai.b) { P.a = ai.a; P.b = ai.b; P.ai = 1; } }
    if (!P.a || !P.b) { await sendMe('⇄ Dono khaton ke naam alag samajh nahi aaye ("se" aur "ko" ke saath likhein).' + ex); return; }
    const la = await byName(P.a), lb = await byName(P.b);
    if (!la.length || !lb.length) { await sendMe(`⇄ "${!la.length ? P.a : P.b}" naam ka khata nahi mila. Naam thora badal kar likhein.` + ex); return; }
    TR = { st: '', amt: P.amt, la: la.map(p => p.id), lb: lb.map(p => p.id), a: la.length === 1 ? la[0].id : '', b: lb.length === 1 ? lb[0].id : '', w: okWa(w) || ('t' + Date.now()), from, at: Date.now() };
    log(`⇄ agent: transfer "${P.a}" -> "${P.b}" ${rs(P.amt)}${P.ai ? ' (naam AI se)' : ''} · ${la.length}/${lb.length} khate`);
    await trNext(sendMe);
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
    // ⇄ v1.2: transfer — pakka / jawab SIRF malik ki APNI chat mein; gahak ki chat mein sirf 📩 (doosre ka naam / raqam gahak ko kabhi nahi)
    const meJ = mine ? jid : (me ? H.jidOf(me) : '');
    const sendMe = async txt => { if (!meJ) { await priv('⚠️ Apni chat ka number PC ko maloom nahi — yeh kaam apni "Message yourself" chat mein likhein.'); return; } await send(meJ, { text: txt }, meJ === jid ? q : null); };
    const react = async () => { if (mine) return; try { await send(jid, { react: { text: '📩', key: m.key } }); } catch (e) { log('⇄ agent 📩: ' + String(e.message || e).slice(0, 60)); } };
    { const pdK = PEND.get(jid), hasPend = !!(pdK && Date.now() - pdK.at < PEND_MS);
      if (await trStep(t, sendMe, hasPend)) { await react(); return; }
      const TP = trParse(t);
      if (TP) { await react(); let from = ''; if (!mine) { try { const cp = await byPhone(ch); from = (cp[0] ? cp[0].name : (ch || 'dusri')) + ' ki chat se likha'; } catch {} }
        await trStart(TP, t, sendMe, m.key && m.key.id, from); return; } }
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
