// =========================================================
//  ek-parchi.js  v1.0 (2027-01-02) — 🧾 '+p' = WHATSAPP KI SAB TRANSFER NOTES KI EK PARCHI (label-wa.js ka hissa, wa-out ke andar — alag service nahi)
//  Malik (2 Jan 2027, parchiyon ke dher ki photo): 'pehli picture ke reply mein +p likhein to ek hi sab ka transfer note ban ke nikal jaye … larke ko ek ek dekhna parta hai
//    … chahe pehle ke jaise niklte rahein, bas yeh kare ke system mein sab dekhe aur un ko ikatha kar ke ek hi parchi nikal de … baqi jaise chal raha hai … only WhatsApp ke liye' -> namoona -> 'Ya bana do'.
//  KYA: notes POS mein ALAG ALAG hi rehte hain, stock ko haath nahi — yahan sirf yeh tay hota hai ke kaun se note, chhapna transfer-sync.js (printJobs kind 'jama') karta hai: har note POS se TAZA
//    (cancel = bahar, badla hua = nayi tadad), ek item = ek line, number J1001 + barcode (app ki Transfer notes mein scan = usi ke sab note).
//  KAHAN: larke ki chat = us paigham / tasveer se aage SIRF us ke note · group mein note ki tasveer par reply = us se aage SAB ke WhatsApp wale note · Business phone se khud likha bhi (larke ki chat / group).
//    Bina reply '+p' = pichhli ek parchi ke baad wale (aaj ke). '20 t +p' = pehle 20 ka note, phir ikathi parchi. Gahak ki chat mein PC bilkul chup.
//  INTEZAR: note ban raha ho (2 min tak) ya ginti khuli ho (10 min) to pehle woh. Jo na bana us ka naam jawab mein. Sirf label wali cheez ka note khud KABHI nahi.
//  DOHRA: wohi notes dobara = chhapta nahi, 'dobara' likhein to chhapta hai. Naye note jure = nayi parchi par 'pehle wali J1001 phaar dein'. AI nahi.
// =========================================================
const VER = '1.0', LRI = '\u2066', PDI = '\u2069', PL = LRI + '+p' + PDI;   // Urdu jumle mein '+p' ulta ('p+') na dikhe
const WHOLE = /^(?:\+\s*(?:p+|پ|پی)|(?:p|پ)\s*\+|plus\s*p(?:ee|i)?|پلس\s*(?:p|پ|پی))\s*[.!۔]?$/i, SUF = /^(.*\S)\s*(?:\+\s*(?:p+|پ|پی)|\bplus\s*p|پلس\s*(?:p|پ|پی))\s*[.!۔]?$/i;
const dig = t => String(t || '').replace(/[۰-۹]/g, c => String(c.charCodeAt(0) - 0x06F0)).replace(/[٠-٩]/g, c => String(c.charCodeAt(0) - 0x0660)).replace(/[\u200e\u200f\u202a-\u202e\u2066-\u2069]/g, '').trim();
// -> {} poora '+p' · {rest} = '20 t' + '+p' · {plus} = akela '+' (ishara) · null. re = reply hai (akela 'p' bhi)
const PRE = /^(?:\+\s*(?:p|پ|پی)|plus\s*p)(?=[\s?؟!]|$)\s*[?؟!]*\s*(.*)$/i, ADAB = /^(?:bhai|bhi|ji|plz|pls|please|do|de|den|dein|kar|kr|karo|kro|krdo|kardo|nikal|nikalo|nikaldo|sab|sabka|sabki|ka|ki|ke|ek|aik|hi|parchi|parchiyan|note|notes|transfer|بھائی|جی|دو|دیں|کر|کرو|نکالو|نکال|سب|کا|کی|کے|ایک|ہی|پرچی|نوٹ|[?؟!.,،۔]+)$/i, adab = r => r.split(/\s+/).filter(Boolean).every(w => ADAB.test(w));   // '+p bhai' · 'note +p' = poora '+p'
function pull(tx, re) { const t = dig(tx); if (!t || t.length > 120) return null; const a = PRE.exec(t); if (a && a[1]) return adab(a[1]) ? {} : { rest: a[1] }; if (a) return {}; if (WHOLE.test(t) || (re && /^[pپ]$/i.test(t))) return {}; if (re && t === '+') return { plus: 1 }; const m = SUF.exec(t); const r = m ? m[1].replace(/[\s,،&]+$/, '') : ''; return m ? (adab(r) ? {} : { rest: r }) : null; }
const hm = ms => { const d = new Date(ms), h = d.getHours(); return `${h % 12 || 12}:${String(d.getMinutes()).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`; }, iso = t => LRI + t + PDI;
const few = (A, ur) => A.slice(0, 6).join(ur ? '، ' : ', ') + (A.length > 6 ? (ur ? ` اور ${A.length - 6} ${A.length > 7 ? 'چیزیں' : 'چیز'}` : ` aur ${A.length - 6} item`) : '');
// larka = Urdu, malik / Mubeen = Roman
const U = {
  ban: n => `${n} نوٹ ${n > 1 ? 'بن رہے ہیں' : 'بن رہا ہے'}، پھر اکٹھی پرچی نکلے گی`, gin: nm => `پہلے ${nm} کی گنتی لکھیں، پھر اکٹھی پرچی خود نکل آئے گی`, ing: 'اکٹھی پرچی بن رہی ہے، تھوڑا انتظار کریں',
  ok: (no, n, it) => `✅ *اکٹھی پرچی پرنٹر پر چلی گئی*\n${iso(no)} · ${n} نوٹ · ${it} ${it === 1 ? 'چیز' : 'چیزیں'}`, phaar: L => `پہلے والی پرچی ${iso(L.join(', '))} پھاڑ دیں`,
  kam: A => `شامل نہیں، مال کم تھا: ${few(A, 1)}`, der: A => `شامل نہیں، نوٹ ابھی نہیں بنا: ${few(A, 1)}`, lab: A => `ان کے صرف لیبل نکلے، نوٹ نہیں بنا: ${few(A, 1)}\nنوٹ چاہیے تو انہی کے پیغام پر ریپلائی میں t لکھیں`,
  gone: L => `کینسل نوٹ شامل نہیں: ${iso(L.join(' '))}`, oth: n => `ایپ اور POS ${n > 1 ? 'کے' : 'کا'} ${n} نوٹ شامل نہیں`, part: (no, n) => `${iso(no)} ${n > 1 ? `والے ${n} نوٹ` : 'والا 1 نوٹ'} بھی اسی میں ہے، وہ مال دوبارہ نہ دیں`, ginN: PL => `گنتی نہیں آئی، اس لیے اکٹھی پرچی نہیں نکلی۔ گنتی لکھ کر پھر ${PL} لکھیں`, der15: `اکٹھی پرچی نہیں نکل سکی، دوبارہ ${PL} لکھیں`, fx: 'یہ سب نوٹوں کی اکٹھی پرچی ہے۔ کوئی نوٹ ٹھیک کرنا ہو تو اسی نوٹ کے پیغام پر ریپلائی کریں',
  none: 'یہاں سے آگے کوئی ٹرانسفر نوٹ نہیں بنا', noneD: 'آج اس چیٹ سے کوئی ٹرانسفر نوٹ نہیں بنا', noneL: `پچھلی اکٹھی پرچی کے بعد کوئی نیا نوٹ نہیں بنا۔ جس تصویر سے شروع کرنا ہو اس پر ریپلائی میں ${PL} لکھیں`, one: no => `صرف 1 نوٹ ہے (${iso(no)})، اس کی پرچی نکل چکی`,
  same: (no, t) => `یہ پرچی ${iso(no)} ${iso(t)} پر نکل چکی۔ پھر چاہیے تو اسی پر ریپلائی میں لکھیں: دوبارہ`, fail: e => `❌ *اکٹھی پرچی نہیں نکلی*\n${/print|spool|driver|port|kaghaz|paper/i.test(e || '') ? 'پرنٹر دیکھیں' : 'مالک کو بتائیں'}، پھر ${PL} لکھیں`, slow: 'اکٹھی پرچی ابھی نہیں نکلی، پی سی کا انتظار ہے۔ مالک کو بتائیں',
  old: `یہ پیغام پرانا ہے۔ آج کی تصویر یا پرچی پر ریپلائی میں ${PL} لکھیں`, grp: `جس نوٹ سے شروع کرنا ہے اس کی تصویر پر ریپلائی میں ${PL} لکھیں`, plus: `سب نوٹوں کی اکٹھی پرچی چاہیے تو ${PL} لکھیں`, pur: no => `اکٹھی پرچی ${iso(no)} اب پرانی ہے، اسے پھاڑ دیں اور ${PL} دوبارہ لکھیں`
};
const R = {
  ban: n => `${n} note ban ${n > 1 ? 'rahe hain' : 'raha hai'}, phir ikathi parchi niklegi`, gin: nm => `Pehle ${nm} ki ginti likhein, phir ikathi parchi khud nikal aayegi`, ing: 'Ikathi parchi ban rahi hai, thora intezar karein',
  ok: (no, n, it) => `✅ *Ikathi parchi printer par chali gayi*\n${no} · ${n} note · ${it} item`, phaar: L => `Pehle wali parchi ${L.join(', ')} phaar dein`,
  kam: A => `Shamil nahi, maal kam tha: ${few(A)}`, der: A => `Shamil nahi, note abhi nahi bana: ${few(A)}`, lab: A => `In ke sirf label nikle, note nahi bana: ${few(A)}\nNote chahiye to inhi ke paigham par reply mein t likhein`,
  gone: L => `Cancel note shamil nahi: ${L.join(' ')}`, oth: n => `App aur POS ${n > 1 ? 'ke' : 'ka'} ${n} note shamil nahi`, part: (no, n) => `${no} ${n > 1 ? `wale ${n} note` : 'wala 1 note'} bhi isi mein hai, wo maal dobara na dein`, ginN: () => 'Ginti nahi aayi, is liye ikathi parchi nahi nikli. Ginti likh kar phir +p likhein', der15: 'Ikathi parchi nahi nikal saki, dobara +p likhein', fx: 'Yeh sab notes ki ikathi parchi hai. Koi note theek karna ho to usi note ke paigham par reply karein',
  none: 'Yahan se aage koi WhatsApp wala transfer note nahi bana', noneD: 'Aaj is chat se koi transfer note nahi bana', noneL: 'Is chat mein pichhli ikathi parchi ke baad koi naya note nahi. Jis tasveer ya parchi se shuru karna ho us par reply mein +p likhein', one: no => `Sirf 1 note hai (${no}), us ki parchi nikal chuki`,
  same: (no, t) => `Yeh parchi ${no} ${t} par nikal chuki. Phir chahiye to isi par reply mein likhein: dobara`, fail: e => `❌ *Ikathi parchi nahi nikli*${e ? '\n' + e : ''}\nTheek kar ke phir +p likhein`, slow: 'Ikathi parchi abhi nahi nikli: PC ka print wala hissa jawab nahi de raha. Chalte hi khud niklegi (10 minute tak)',
  old: 'Yeh paigham purana hai. Aaj ki tasveer ya parchi par reply mein +p likhein', grp: 'Jis note se shuru karna hai us ki tasveer par reply mein +p likhein', plus: 'Sab notes ki ikathi parchi chahiye to +p likhein', pur: no => `Ikathi parchi ${no} ab purani hai, usay phaar dein aur +p dobara likhein`
};
const DAY = 24 * 3600000, MIN = 60000;

// x = label-wa ke andar ka sab: {biz, log, say, num, who, parse, AGN, LS, S, Q, BQ, MS, TA, doneMsg, rootL, nmUr, save, dueSoon, sock, now, tick, tnOf, init}
module.exports = function makeEK(x) {
  const { biz, log, say, num, who, parse, AGN, LS, S, Q, BQ, MS, TA, doneMsg, nmUr, save, dueSoon, sock, now } = x, tnOf = x.tnOf || (async () => null);
  const PJ = biz.collection('printJobs'), TJ = biz.collection('transferJobs'), JW = new Map(), JR = new Map(), EQ = new Map(), PT = new Map(); let sq = 0, tm = null, tB = false;   // JW = '+p' jin ka kaam baqi · JR = nikli hui ek-parchiyan · EQ = un ke jawab wale paigham (un par reply)
  try { const d = x.init || {}; for (const w of d.w || []) if (now() - w.at < 15 * MIN) JW.set(w.id, w); for (const j of d.r || []) if (now() - j.at < 2 * DAY) JR.set(j.no, j); for (const [k, v] of d.q || []) if (now() - v.at < DAY) EQ.set(k, v); for (const [k, t] of d.p || []) if (now() - t < DAY) PT.set(k, t); } catch {}
  const pic = id => { PT.set(String(id), now()); while (PT.size > 800) PT.delete(PT.keys().next().value); };   // har tasveer kis waqt aayi (sab '0' ho kar list na bani ho tab bhi '+p' usi se shuru ho)
  const key = l => Math.max(l.c || 0, l.ta || 0);   // note kab MAANGA gaya ('t' baad mein likha ho to us waqt) — tarteeb isi se
  const dump = () => ({ w: [...JW.values()].map(({ m, busy, ...w }) => w), r: [...JR.values()].slice(-60), q: [...EQ].slice(-120), p: [...PT] });
  const act = l => l.I.some(i => i.n > 0), nm = (i, b) => b ? i.name + (i.qty !== 1 ? ' - ' + i.qty : '') : nmUr(i), T = w => w.boss ? R : U;
  const out = async (w, t, no) => { const id = await say(w.jid, t, w.grp ? w.m : undefined); if (id && no) { EQ.set(id, { no, at: now(), ph: w.ph }); while (EQ.size > 200) EQ.delete(EQ.keys().next().value); save(); } return id; };
  // jis paigham par reply hai wo kis waqt ka kaam tha (0 = pata nahi)
  function atOf(qd) {
    const has = i => i.pid === qd || i.am === qd || i.qid === qd, q = Q.get(qd), mq = MS.get(qd), eq = q && q.i ? i => i.pid === q.i.pid && i.key === q.i.key : mq && mq.k ? i => i.pid === mq.p && i.key === mq.k : null;
    if (mq && mq.l && LS.get(mq.l)) return mq.g === 3 ? key(x.rootL(mq.l) || LS.get(mq.l)) : LS.get(mq.l).c; let t = 0; for (const l of LS.values()) if (l.I.some(i => has(i) || (eq && eq(i)))) t = t ? Math.min(t, l.c) : l.c; if (t) return t;
    for (const o of S.values()) if (o.P.some(p => p.id === qd) || o.I.some(i => has(i) || (eq && eq(i)))) return o.at;
    if (BQ.has(qd)) return BQ.get(qd).at; for (const a of TA.values()) if (a.qid === qd) return a.at; return PT.get(qd) || (q && q.at) || (mq ? mq.at : 0);
  }
  // group mein note ki tasveer -> us ka apna kaam kab ka tha. App / POS ka note = us ki tasveer ka waqt
  async function tnAt(tn) {
    let id = Number(tn.id) || 0; for (let k = 0; id && k < 5; k++) { const l = [...LS.values()].find(l => !l.mg && ((l.nt && Number(l.nt.id) === id) || (l.oi || []).includes(id))); if (l) return key(l); let o = 0; try { const sn = await TJ.where('transferId', '==', id).limit(5).get(); sn.forEach(d => { const j = d.data() || {}; if (j.op === 'edit' && Number(j.oldId)) o = Number(j.oldId); }); } catch {} id = o; }   // app se badla hua note = purane ki jagah
    return Number(tn.at) || 0;
  }
  const mere = w => [...LS.values()].filter(l => !l.mg && (w.all || l.ph === w.ph) && (w.L ? w.L.includes(l.id) : key(l) >= w.from && key(l) <= w.cut) && (!w.lone || (!l.jp && (l.tn || l.due || l.rk ? (l.tnAt || now()) : l.c) > w.lc))).sort((a, b) => key(a) - key(b));
  // o = {ph chat ka number, jid, boss, mid, qd, tn, all, grp, m, suf, rep}
  async function start(o) {
    const t = o.boss ? R : U, mid = String(o.mid || ''), w = { id: 'ek' + (++sq) + now().toString(36), ph: o.ph, jid: o.jid, boss: o.boss ? 1 : 0, by: o.by || '', nm: o.nm || '', mid, all: o.all ? 1 : 0, grp: o.grp ? 1 : 0, suf: o.suf ? 1 : 0, at: now(), cut: now(), from: 0, lm: now() + 2 * MIN, st: 'w', m: o.m };
    const y = [...JW.values()].find(y => y.jid === w.jid && y.ph === w.ph); if (y) { const s = y.sid && S.get(y.ph), a = s && s.sid === y.sid && s.I.find(i => i.st === 'ask'); if (a) y.sat = now(); return void await out(w, a ? t.gin(nm(a, w.boss)) : t.ing); }
    const e = o.qd ? EQ.get(o.qd) : null, J = o.rep ? JR.get(o.rep) : e ? JR.get(e.no) : null;
    if (J) { const C = J.L.map(id => x.rootL(id)).filter(Boolean); if (!C.length) return void await out(w, t.old); w.all = J.all; if (o.rep) { w.rep = J.no; w.L = C.map(l => l.id); } else w.from = Math.min(...C.map(key)); }
    else if (o.tn) { w.all = 1; w.from = await tnAt(o.tn); if (!w.from || now() - w.from > DAY) return void await out(w, t.old); }
    else if (o.qd && !o.suf) { w.from = atOf(o.qd); if (!w.from) return void await out(w, t.old); }
    else { w.lone = 1; w.from = new Date(now()).setHours(0, 0, 0, 0); w.lc = Math.max(0, ...[...JR.values()].filter(j => !j.all && j.ph === w.ph).map(j => j.cut || j.at)); }
    const s = w.all || w.rep ? null : S.get(w.ph); if (s) { w.sid = s.sid = s.sid || ++sq + '-' + now(); w.sat = now(); const a = s.I.find(i => i.st === 'ask'); if (a && !o.cap) { w.tol = 1; await out(w, t.gin(nm(a, w.boss))); } }
    JW.set(w.id, w); save(); await one(w).catch(er => log('⚠️ ek parchi: ' + er.message)); soon();
  }
  const soon = () => { if (tm || x.tick === false || !JW.size) return; tm = setTimeout(() => { tm = null; tickE().catch(e => log('⚠️ ek parchi: ' + e.message)).finally(soon); }, 1500); };
  async function tickE() { if (tB || !sock()) return; tB = true; try { for (const w of [...JW.values()]) await one(w).catch(e => { log('⚠️ ek parchi: ' + e.message); if (now() - w.at > 15 * MIN) JW.delete(w.id); }); } finally { tB = false; } }
  const end = w => { JW.delete(w.id); save(); };
  const baqi = (w, d = {}) => { const t = T(w), X = w.x || {}; return [X.kam && X.kam.length && t.kam(X.kam), X.der && X.der.length && t.der(X.der), X.lab && X.lab.length && t.lab(X.lab), d.gone && d.gone.length && t.gone(d.gone), d.oth > 0 && t.oth(d.oth)].filter(Boolean).join('\n'); };
  const jor = (a, b) => b ? a + '\n\n' + b : a;
  async function one(w) {
    if (w.busy) return; w.busy = 1; try {
      const t = T(w);
      if (w.st === 'w') {
        if (now() - w.at > 15 * MIN) { end(w); return void await out(w, t.der15); }   // WhatsApp band tha / bohat der: purana hukum khud nahi chhapta
        if (w.sid) { const s = S.get(w.ph); if (s && s.sid === w.sid) { if (now() - Math.max(w.sat || w.at, s.askAt || 0) < 3 * MIN) return; end(w); return void await out(w, t.ginN(PL)); } w.sid = 0; w.cut = now() + 1; w.lm = now() + 2 * MIN; }   // ginti ho gayi — yahin tak. 3 min tak ginti na aaye = chhor diya (der se khud na nikle)
        const A = mere(w), P = A.filter(l => l.due || l.tn === 1);
        if (!w.all && !w.suf) for (const l of P) if (l.due > now() + 1500) { l.due = now() + 1500; dueSoon(); }   // '+p' = ginti pakki, 20 second ka intezar nahi
        if (P.length && now() < w.lm) { if (!w.tol && now() - w.at > 6000) { w.tol = 1; await out(w, t.ban(P.length)); } return; }
        if ([...JW.values()].some(y => y !== w && y.st === 'go')) { if (!w.tol && now() - w.at > 6000) { w.tol = 1; await out(w, t.ing); } return; }   // ek waqt mein ek hi: do log saath likhein to doosre ko 'nikal chuki' mile, doosri parchi nahi
        const hua = (i, l) => ok.some(o => key(o) > key(l) && o.I.some(z => z.n > 0 && z.key === i.key)), names = L => [...new Set(L.flatMap(l => l.I.filter(i => i.n > 0 && !hua(i, l)).map(i => nm(i, w.boss))))], ok = A.filter(l => l.tn === 2 && l.nt && l.nt.id), lb = A.filter(l => !l.tn && !l.due && !l.rk && !l.nn && act(l));
        w.x = { kam: names(A.filter(l => l.rk && !l.tn && !l.due)), der: names(P), lab: w.all ? [] : names(lb) };
        if (!ok.length) { end(w); return void await out(w, jor(w.lone ? (w.lc ? t.noneL : t.noneD) : t.none, baqi(w))); }
        if (ok.length === 1 && !w.rep) { end(w); return void await out(w, jor(t.one(ok[0].nt.no), baqi(w))); }
        const cur = new Set(ok.map(l => l.id)), prev = [...JR.values()].filter(j => !j.sup).map(j => { const m = j.L.filter(id => cur.has((x.rootL(id) || {}).id)).length; return { no: j.no, sig: j.sig || '', n: m, t: ok.filter(l => j.L.some(id => (x.rootL(id) || {}).id === l.id)).map(l => Number(l.nt.id)), full: m > 0 && j.L.every(id => { const l = x.rootL(id); return !l || cur.has(l.id) || l.tn !== 2; }) }; }).filter(j => j.n).slice(-6);
        w.L = ok.map(l => l.id); w.job = 'jp' + (w.mid.replace(/[^A-Za-z0-9]/g, '').slice(-24) || w.id); w.st = 'go'; w.goAt = now(); w.cf = prev.filter(j => j.full).map(j => j.no);
        try { await PJ.doc(w.job).create({ kind: 'jama', id: w.job, status: 'new', via: 'wa', by: 'wa-' + (w.by || '?'), byName: String(w.nm || '').slice(0, 40), at: now(), from: Math.min(...ok.map(key)), to: w.cut, all: w.all, rep: w.rep || '', prev, notes: ok.map(l => ({ id: Number(l.nt.id), no: String(l.nt.no || ''), j: String(l.jb || (l.w && l.w.id) || ''), w: String((l.w && l.w.w) || '').slice(0, 30) })) }); }
        catch (e) { if (!/already exists/i.test(String(e && e.message))) { end(w); log('⚠️ ek parchi ka hukum: ' + ((e && e.message) || e)); return void await out(w, t.fail('')); } }
        log(`🧾 ek parchi: ${ok.length} note (${w.all ? 'group' : w.by})`); save(); return;
      }
      const sn = await PJ.doc(w.job).get(), d = sn.exists ? sn.data() || {} : null, ago = now() - w.goAt;
      if (!d) { end(w); return void await out(w, t.fail('')); }
      if (d.status === 'failed') { end(w); log('🧾 ek parchi nahi nikli: ' + String(d.error || '').slice(0, 120)); return void await out(w, t.fail(String(d.error || '').slice(0, 160))); }
      if (d.status === 'done') {
        end(w); const J = JR.get(d.no); if (d.same) return void await out(w, jor(t.same(d.no, hm((J && J.at) || Number(d.pAt) || now())), baqi(w, d)), d.no);
        if (!(d.n > 1) && !w.rep) return void await out(w, jor(d.n ? t.one(d.no1 || '') : t.none, baqi(w, d)));
        for (const no of d.old || []) { const o = JR.get(no); if (o) o.sup = d.no; }
        JR.set(d.no, { no: d.no, at: now(), L: w.L, sig: d.sig || '', ph: w.ph, all: w.all, cut: w.rep && J ? J.cut : w.cut }); while (JR.size > 80) JR.delete(JR.keys().next().value); for (const id of w.L) { const l = LS.get(id); if (l) l.jp = d.no; } save();
        return void await out(w, jor(t.ok(d.no, d.n, d.it), [(d.old || []).length && t.phaar(d.old), ...(d.part || []).map(v => t.part(v.no, v.n)), baqi(w, d)].filter(Boolean).join('\n')), d.no);
      }
      if (ago > 90000 && !w.sl) { w.sl = 1; await out(w, t.slow); } if (ago > 12 * MIN) { end(w); await out(w, t.fail('')); }
    } finally { w.busy = 0; }
  }
  // ---------- paigham ----------
  const qOf = c => { const k = (c.extendedTextMessage && c.extendedTextMessage.contextInfo) || {}; return String(k.stanzaId || ''); };
  // larke / malik ki apni chat. null = hamara nahi · true = ho gaya · {tx, …} = '20 t' pehle, phir phir()
  // ikathi parchi ke paigham par reply: '+p' / 'dobara' ke siwa ginti / 0 / t = saaf jawab (warna aakhri chhote note par lag jata tha), 'ok' = chup
  const onEq = async (qd, tx, mid, jid, boss, g) => { const e = EQ.get(qd); if (!e || pull(tx, true) || AGN.test(dig(tx))) return false; const P = parse(tx, true); if (!P && !x.haan(dig(tx))) return false; doneMsg.add(mid); if (P) await out({ jid, ...(g || {}) }, (boss ? R : U).fx, e.no); return true; };
  async function msg(m, c, tx, s) {
    const qd = qOf(c), p = pull(tx, !!qd), again = !p && AGN.test(dig(tx)) && EQ.size > 0 && (!qd || EQ.has(qd)); if (!p && !again && !EQ.has(qd)) return null;
    const ph = await num(m, s), w = who(ph); if (!w) return null; const mid = String((m.key && m.key.id) || ''), jid = String((m.key && m.key.remoteJid) || ''), B = { ph, jid, boss: w.boss, by: w.c, nm: w.n, mid }; if (doneMsg.has(mid)) return true; if (!p && !again) return (await onEq(qd, tx, mid, jid, w.boss)) || null;
    if (again) { const e = qd ? EQ.get(qd) : [...EQ.values()].filter(v => v.ph === ph).pop(); if (!e || !JR.has(e.no)) return null; if (!qd) { const u = Math.max(0, ...[...LS.values()].filter(l => l.ph === ph).map(l => Math.max(l.c || 0, l.fxd || 0, l.rk || 0))); if (now() - e.at > 10 * MIN || u > e.at || now() - x.ruk(ph) < 30 * MIN) return null; }   // label printer ruka tha = 'dobara' label ka hai
      doneMsg.add(mid); await start({ ...B, rep: e.no }); return true; }
    if (p.plus) { if (!atOf(qd) && !EQ.has(qd)) return null; doneMsg.add(mid); await out({ jid }, w.boss ? R.plus : U.plus); return true; }
    if (p.rest) { if (parse(p.rest, true)) return { ...B, tx: p.rest, suf: 1 }; if (/\d/.test(p.rest)) return null; }   // 'sab ki ek parchi +p' = +p
    let tn = null; if (qd && !EQ.has(qd) && !atOf(qd)) { tn = await tnOf(qd); if (!tn && /^[pپ]$/i.test(dig(tx))) return null; }
    doneMsg.add(mid); await start({ ...B, qd, tn }); return true;
  }
  const phir = r => start(r);
  // malik Business phone se khud: larke ki chat (gahak ki chat = chup) · group = note ki tasveer par
  async function own(m, c, tx, s) { const qd = qOf(c), p = pull(tx, !!qd), e = qd && AGN.test(dig(tx)) ? EQ.get(qd) : null; if (!e && (!p || p.plus || p.rest)) return false; const ph = await num(m, s), w = who(ph); if (!w) return false; const mid = String((m.key && m.key.id) || ''); if (doneMsg.has(mid)) return true; const tn = !e && qd && !EQ.has(qd) && !atOf(qd) ? await tnOf(qd) : null; if (!e && qd && !tn && !EQ.has(qd) && !atOf(qd) && /^[pپ]$/i.test(dig(tx))) return false; doneMsg.add(mid); if (e) { await start({ ph, jid: String(m.key.remoteJid || ''), boss: 1, by: 'malik', nm: 'Malik', mid, rep: e.no }); return true; } await start({ ph, jid: String(m.key.remoteJid || ''), boss: 1, by: 'malik', nm: 'Malik', mid, qd, tn }); return true; }
  // g = {from number ('' = pata nahi), me (Business phone), hamara (yeh wohi group jahan notes ki tasveer jati hai)}
  async function grp(m, c, tx, s, g) {
    const qd = qOf(c), p = pull(tx, !!qd); if (!p || p.plus || p.rest) return false; const jid = String((m.key && m.key.remoteJid) || ''), mid = String((m.key && m.key.id) || ''), w = g.me ? { boss: 1, c: 'malik', n: 'Malik' } : g.from ? who(g.from) : { c: 'grp', n: '' }; if (!w || doneMsg.has(mid)) return false;
    const e = qd ? EQ.get(qd) : null, tn = qd && !e ? await tnOf(qd) : null; if (!e && !(tn && (!tn.grp || tn.grp === jid))) { if (!g.hamara || /^[pپ]$/i.test(dig(tx))) return false; doneMsg.add(mid); await out({ jid, grp: 1, m }, w.boss ? R.grp : U.grp); return true; }
    doneMsg.add(mid); await start({ ph: g.from || 'grp', jid, boss: w.boss, by: w.c, nm: w.n, mid, qd, tn, all: 1, grp: 1, m }); return true;
  }
  const grpAgain = async (m, c, tx, g) => { const qd = qOf(c), e = qd ? EQ.get(qd) : null; if (!e) return false; const w = g.me ? { boss: 1, c: 'malik', n: 'Malik' } : g.from ? who(g.from) : { c: 'grp', n: '' }, mid = String((m.key && m.key.id) || ''); if (!w || doneMsg.has(mid)) return false; if (!AGN.test(dig(tx))) return onEq(qd, tx, mid, String(m.key.remoteJid || ''), w.boss, { grp: 1, m }); doneMsg.add(mid); await start({ ph: g.from || 'grp', jid: String(m.key.remoteJid || ''), boss: w.boss, by: w.c, nm: w.n, mid, rep: e.no, all: 1, grp: 1, m }); return true; };
  // jis note ki ek parchi nikal chuki thi wo badla / cancel hua
  const badla = (l, boss) => { const no = l && l.jp; if (!no) return ''; l.jp = 0; const J = JR.get(no); if (J) J.sig = ''; return (boss ? R : U).pur(no); };
  if (x.tick !== false) setTimeout(soon, 3000);
  return { VER, msg, phir, own, grp, grpAgain, badla, dump, pull, pic, tickE, _: { JW, JR, EQ, atOf, mere } };
};
module.exports.pull = pull; module.exports.U = U; module.exports.R = R; module.exports.VER = VER;
