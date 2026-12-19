// =====================================================================================================
//  pr-total.js  v1.0 (2026-12-19) — 🖥 PC (POS) ki Sale report ka "Total Sale" — wahi raqam app mein
//  Malik (app ki screenshot + PC ki Sale report ki photo, Total Sale 2,309,077.75): 'yahan par PC wali sale aani chahiye' ·
//  'to us ko minus karna chahiye' (wapsi). App ka purana 'POS report' (sum.g) = cash + udhaar bill, stock fraq ke bill bahar,
//  Sale Return minus nahi = PC ki report se ~29 hazar zyada.
//  Yeh file sirf HISAAB hai (SQL / Firebase nahi) — pos-sales-dekho.js isay chalata hai. AI nahi.
//  Tareeqa: PC report ka formula andaze se pakka nahi kiya — malik ki report wali raqam (ANCHORS) se MILA kar chuna jata hai:
//  pichhle dinon ke hisse (bill / stock fraq / cancel / wapsi) se 9 mumkin hisaab; jo Rs 1 ke andar mile wohi formula.
//  Na mile = koi formula nahi = app pehle jaisi (kuch nahi badalta), sirf 'nahi mila' ki chhoti line.
// =====================================================================================================
'use strict';
const ANCHORS = [2309077.75];
const TOL = 1;
// tarteeb = do hisaab barabar hon (us din stock fraq / wapsi 0) to pehle wala
const ORDER = ['d', 'e', 'g', 'b', 'f', 'c', 'a', 'h', 'i'];
const NAMES = {
  a: 'sirf bill',
  b: 'bill − sab wapsi',
  c: 'bill + stock fraq',
  d: 'bill + stock fraq − sab wapsi (stock fraq ki wapsi bhi)',
  e: 'bill + stock fraq − sab wapsi',
  f: 'bill − cash wapsi',
  g: 'bill + stock fraq − cash wapsi',
  h: 'bill + stock fraq + cancel − sab wapsi',
  i: 'bill + cancel'
};
const n = x => Number(x) || 0;
const r2 = x => Math.round(n(x) * 100) / 100;
// x = { gx: cash + udhaar bill (cancel / stock fraq ke baghair), fq: stock fraq bill, cx: cancel bill,
//       rAll: sab wapsi (cancel / stock fraq ke baghair), rCash: cash wapsi, rFq: stock fraq party ki wapsi }
function parts(k, x) {
  const f = 'cdegh'.includes(k) ? n(x.fq) : 0;
  const c = 'hi'.includes(k) ? n(x.cx) : 0;
  const r = 'beh'.includes(k) ? n(x.rAll) : k === 'd' ? n(x.rAll) + n(x.rFq) : 'fg'.includes(k) ? n(x.rCash) : 0;
  return { f: r2(f), c: r2(c), r: r2(r) };
}
function total(k, x) {
  if (!NAMES[k] || !x) return null;
  const p = parts(k, x);
  return r2(n(x.gx) + p.f + p.c - p.r);
}
// days = [{ day, x }] (naya din pehle) -> { k, day, amb } ya { k: '', near: { day, k, d } }
function pick(days, anchors = ANCHORS) {
  let near = null;
  for (const a of anchors) {
    for (const d of days || []) {
      if (!d || !d.x) continue;
      const hit = [];
      for (const k of ORDER) {
        const df = r2(total(k, d.x) - a);
        if (Math.abs(df) <= TOL) hit.push(k);
        if (!near || Math.abs(df) < Math.abs(near.d)) near = { day: d.day, k, d: df };
      }
      if (hit.length) return { k: hit[0], day: d.day, amb: hit };
    }
  }
  return { k: '', near };
}
module.exports = { ANCHORS, ORDER, NAMES, parts, total, pick, r2 };
