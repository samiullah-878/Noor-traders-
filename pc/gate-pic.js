// =========================================================
//  gate-pic.js  v1.2 (2026-12-29): transfer note badla gaya = laal patti 'نوٹ 901 کی جگہ' (tn.old).
//  gate-pic.js  v1.1 (2026-12-22, malik: 'Transfer notes ki bhi picture bana do same aisi' + 'Dono tick khatam'): 📦 tnPics(tn, rows, baqi) = TRANSFER NOTE ki Urdu tasveer
//    (tn-wa.js, transfer-sync ke andar): neeli patti ٹرانسفر نوٹ · #number · waqt | peeli patti 'گودام 1 سے نور ٹریڈرز' | item Urdu bara + English chhota · tadad laal dabbe mein ·
//    'باقی' ki chhoti goli (godam ka bacha, minus = laal). SIRF khabar — us par 1 / 2 nahi (tick system khatam). 40 se zyada item = null (tn-wa PDF bhejta hai).
//    🔁 pics(d, true) = bill DOBARA post hua: 'نیا گیٹ پاس' + laal warning; jo item pehle hi 'de diya' (g mein, wohi tadad) = nahi; tadad badli = goli 'N دے چکے'.
//  gate-pic.js  v1.0 (2026-12-22) — 🚪🖼 GATE PASS KI URDU TASVEER (WhatsApp group / numbers)
//  malik (22 Dec): 'Ye bi picture hi jaiya · Or Urdu ma ho' + namoona dekh kar 'Bana do'.
//  wa-out.js ka module (alag service nahi): gatePass doc -> wa-a4.ps1 -Mode gate -> JPEG (ek tasveer mein 9 item tak; zyada = bars bars barabar safhe).
//  Tasveer par: #bill · post ka waqt · gahak · har godam ki peeli patti · item ka Urdu naam bara (urdu-names UR.item: save hua naam, warna roman2ur) + English chhota ·
//  tadad laal dabbe mein (کارٹن / پیس) · neeche 1 دے دیا / 2 نہیں دیا. Rate / raqam KABHI nahi.
//  Na bane (PowerShell / Windows / 15 s) = [] -> wa-out purani likhai bhejta hai (gate pass kabhi nahi rukta); 2 dafa lagatar na bane = 30 min seedha likhai.
//  AI NAHI.
// =========================================================
const fs = require('fs'), path = require('path');
const { execFile } = require('child_process');
const UR = require('./urdu-names.js');
const PS1 = path.join(__dirname, 'wa-a4.ps1'), TMP = path.join(__dirname, 'wa-tmp');
const PER = 8, ONE = 9, IM_MAX = 850000, PS_MS = 15000, TN_MAX = 40;
const FONTS = { la: 'Arial,Segoe UI,Liberation Sans', ur: 'Jameel Noori Nastaleeq,Urdu Typesetting,Segoe UI,Tahoma,Arial' };

const r3 = v => Math.round((Number(v) || 0) * 1000) / 1000;
const nf = v => r3(v).toLocaleString('en-US', { maximumFractionDigits: 3 });
const tm12 = ms => { if (!ms) return ''; const d = new Date(ms); let h = d.getHours(); const ap = h < 12 ? 'am' : 'pm'; h = h % 12 || 12; return h + ':' + String(d.getMinutes()).padStart(2, '0') + ' ' + ap; };
const cln = (t, n) => String(t == null ? '' : t).replace(/[\u0000-\u001f]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n);
const T = { jagah: k => `یہ نوٹ ${k} کی جگہ ہے، پرانا کینسل`, ttl: 'گیٹ پاس', gahak: 'گاہک: ', se: ' سے دیں', ask: 'اسی تصویر کے جواب میں لکھیں', haan: 'دے دیا', nah: 'نہیں دیا', more: 'باقی سامان اگلی تصویر میں', ctn: 'کارٹن', pcs: 'پیس', pkt: 'پیکٹ', item: 'آئٹم', naya: 'نیا گیٹ پاس', warn: 'جو سامان دے چکے ہیں وہ دوبارہ مت دیں', dc: 'دے چکے', tn: 'ٹرانسفر نوٹ', baqi: 'باقی', ab: 'اب کل' };

// tadad: [hindsa, lafz] ya do line [ctn, pcs]
function qtyOf(q, pk) {
  q = r3(q); pk = Number(pk) || 0;
  if (pk > 1) { const c = Math.floor(q / pk + 1e-9), p = r3(q - c * pk); if (c && p) return { q: nf(c), qu: T.ctn, q2: nf(p), q2u: T.pcs }; if (c) return { q: nf(c), qu: T.ctn }; return { q: nf(p), qu: T.pcs }; }
  return { q: nf(q), qu: Number.isInteger(q) ? T.pcs : '' };   // 12.5 = khula wazan — 'پیس' ghalat lagta
}
// chhoti goli ke liye: '7 ctn + 15'
const latQ = (q, pk) => { q = r3(q); pk = Number(pk) || 0; if (pk > 1) { const c = Math.floor(q / pk + 1e-9), p = r3(q - c * pk); return c && p ? `${nf(c)} ctn + ${nf(p)}` : c ? `${nf(c)} ctn` : nf(p); } return nf(q); };
const itemUr = x => cln(UR.item(x.i, x.n) || UR.roman2ur(cln(x.n, 80)), 90);
function whoUr(p) {
  const t = cln(p, 60); if (!t) return '';
  if (/whole\s*sale/i.test(t)) return 'ہول سیل';
  if (/[\u0600-\u06FF]/.test(t)) return t;
  return cln(UR.roman2ur(t.replace(/\b(?:cus|cust|customer)\b\.?/ig, ' ')), 60);
}
// v1.1: dobara post = jo item wohi tadad mein pehle diya ja chuka (g.<k>.q) wo nahi
const diyaQ = (d, x) => { const g = ((d && d.g) || {})[x && x.k]; return g ? r3(g.q) : null; };
const baqiLines = d => (Array.isArray(d && d.l) ? d.l : []).filter(x => x && diyaQ(d, x) !== r3(x.q));
function specOf(d, again) {
  const L = again ? baqiLines(d) : Array.isArray(d && d.l) ? d.l.filter(Boolean) : [], gn = (d && d.gn) || {}, by = new Map();
  for (const x of L) { const g = String(x.g == null ? '' : x.g); if (!by.has(g)) by.set(g, []); by.get(g).push(x); }
  const flat = []; for (const [g, ls] of by) for (const x of ls) flat.push({ g, x });
  const np = flat.length <= ONE ? 1 : Math.ceil(flat.length / PER), per = Math.ceil(flat.length / np) || 1, pages = [];
  for (let i = 0; i < flat.length; i += per) {
    const rows = []; let cur = null;
    for (const { g, x } of flat.slice(i, i + per)) {
      if (g !== cur) { cur = g; const n = by.get(g).length, nm = cln(gn[g] || ('Godam ' + g), 40); rows.push({ h: (/[\u0600-\u06FF]/.test(nm) ? nm : UR.roman2ur(nm)) + T.se, c: n + ' item' }); }
      const dq = again ? diyaQ(d, x) : null; rows.push({ u: itemUr(x), e: cln(x.n, 60) || '?', ...qtyOf(x.q, x.pk), ...(dq ? { b: latQ(dq, x.pk), bn: 1 } : {}) });
    }
    pages.push({ rows });
  }
  const who = cln(d && d.p, 60) || 'Customer', no = String((d && d.no) || '').replace(/^0+/, '') || '?';
  return { W: 900, fonts: FONTS, ...(again ? { wr: T.warn, bq: T.dc } : {}), no: '#' + no, tm: tm12(Number(d && d.pt) || 0), ttl: again ? T.naya : T.ttl, who, whoU: T.gahak + (whoUr(who) || who), ask: T.ask, haan: T.haan, nah: T.nah, more: T.more, pages };
}

// ---------- v1.1: 📦 TRANSFER NOTE ----------
// rows (tn-wa) = [[English, Urdu, tadad likhai, packet likhai, bacha likhai], …] — likhai transfer-sync tqOf / ctnPcs ki: '4 Ctn + 6 Pcs' · '20 pkt (250 gm)' · '26 pkt' + pk '250 gm x 20 + 500 gm x 6' · '10'
const UNIT = [[/^(?:ctn|carton|cotton|cartoon|cttn)s?$/i, 'کارٹن'], [/^(?:pcs|pc|piece|pieces|nos?)$/i, 'پیس'], [/^(?:pkt|packet|pack)s?$/i, 'پیکٹ'], [/^bor[ai]?$|^bag$/i, 'بوری'], [/^(?:kg|kilo)s?$/i, 'کلو'], [/^(?:ltr|litre|liter)s?$/i, 'لیٹر'], [/^(?:dozen|dzn|doz)$/i, 'درجن'], [/^box(?:es)?$/i, 'ڈبہ'], [/^(?:tin|teen)$/i, 'ٹین']];
const unitUr = u => { const t = String(u || '').trim(); for (const [re, ur] of UNIT) if (re.test(t)) return ur; return t; };
function tnQty(t) {
  t = cln(t, 40); let m = t.match(/^(-?[\d,.]+)\s*pkt(?:\s*\((.+)\))?$/i);
  if (m) return { q: m[1], qu: T.pkt, ...(m[2] ? { q2: m[2], q2u: '' } : {}) };
  m = t.match(/^(-?[\d,.]+)\s*([^\d+]*?)(?:\s*\+\s*([\d,.]+)\s*([^\d+]*))?$/);
  if (!m) return { q: t || '?', qu: '' };
  const un = m[2].trim(), one = { q: m[1], qu: un ? unitUr(un) : Number.isInteger(Number(m[1].replace(/,/g, ''))) ? T.pcs : '' };
  return m[3] ? { ...one, q2: m[3], q2u: unitUr(m[4] || 'Pcs') } : one;
}
// '12 Ctn + 3 Pcs' -> '12 ctn + 3'
const tnBaqi = t => cln(t, 30).replace(/\s*(?:pcs|pc|pieces?)\b/ig, '').replace(/\bctn\b|\bcarton\b|\bcotton\b/ig, 'ctn');
const jagahUr = n => { const t = cln(n, 40); return /[\u0600-\u06FF]/.test(t) ? t : cln(UR.roman2ur(t), 40) || t; };
const aaj = ms => { const a = new Date(ms), b = new Date(); return a.toDateString() === b.toDateString(); };
function tnSpec(tn, rows, baqi) {
  const L = (Array.isArray(rows) ? rows : []).filter(Boolean); if (!L.length || L.length > TN_MAX) return null;
  const np = L.length <= ONE ? 1 : Math.ceil(L.length / PER), per = Math.ceil(L.length / np), pages = [], h = `${jagahUr(tn.fn)} سے ${jagahUr(tn.tnm)}`, at = Number(tn.ia) || Date.now(), D = new Date(at);
  for (let i = 0; i < L.length; i += per) pages.push({ rows: [{ h, c: L.length + ' item' }, ...L.slice(i, i + per).map(r => {
    const b = baqi && r[4] != null && String(r[4]).trim() ? tnBaqi(r[4]) : '', pk = cln(r[3], 80);
    return { u: cln(r[1] || UR.roman2ur(cln(r[0], 80)), 90), e: cln(r[0], 60) || '?', ...tnQty(r[2]), ...(pk && / \+ /.test(pk) ? { p: pk } : {}), ...(b ? { b, ...(/^-/.test(b) ? { bn: 1 } : {}) } : {}) };
  })] });
  const no = String(tn.no || '').replace(/^0+/, '') || '?';
  // baqi = nikalne wale godam ka bacha; dukan -> godam note par wo godam LENE wala hai = 'اب کل'
  return { W: 900, fonts: FONTS, th: 'tn', ...(tn.old ? { wr: T.jagah(String(tn.old).replace(/^0+/, '')) } : {}), bq: String(tn.gn || '') === String(tn.tnm || '') && tn.gn !== tn.fn ? T.ab : T.baqi, no: '#' + no, tm: (aaj(at) ? '' : String(D.getDate()).padStart(2, '0') + '-' + String(D.getMonth() + 1).padStart(2, '0') + '  ') + tm12(at), ttl: T.tn, more: T.more, pages };
}

const ps = a => new Promise(res => execFile('powershell.exe', ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-File', PS1, ...a], { timeout: PS_MS, windowsHide: true, maxBuffer: 1 << 20 }, (e, so, se) => res({ out: String(so || ''), err: String(se || (e && e.message) || '') })));
let nth = 0, bad = 0, line = Promise.resolve(), run = ps, force = false;
async function draw(spec) {
  try { fs.mkdirSync(TMP, { recursive: true }); } catch {}
  const base = path.join(TMP, 'gp-' + process.pid + '-' + Date.now() + '-' + (++nth)), specF = base + '.json', files = [specF];
  try {
    for (const q of [86, 68, 52]) {
      fs.writeFileSync(specF, JSON.stringify({ ...spec, q }), 'utf8');
      const r = await run(['-Mode', 'gate', '-Spec', specF, '-Out', base]), outs = r.out.split(/\r?\n/).filter(x => x.startsWith('OK ')).map(x => x.slice(3).trim()).filter(f => fs.existsSync(f));
      outs.forEach(f => { if (!files.includes(f)) files.push(f); });
      if (outs.length !== spec.pages.length) throw Error((r.out + ' ' + r.err).replace(/\s+/g, ' ').trim().slice(0, 160) || 'jawab nahi aaya');
      const bufs = outs.map(f => fs.readFileSync(f)); if (bufs.every(b => b.length <= IM_MAX)) return bufs;
    }
    throw Error('tasveer bohat bari');
  } finally { for (const f of files) { try { fs.unlinkSync(f); } catch {} } }
}
// spec -> { im: Buffer[], err } — kabhi throw nahi
function make(specFn) {
  const job = async () => {
    if (!force && process.platform !== 'win32') return { im: [], err: 'Windows nahi' };
    if (bad >= 2) return { im: [], err: 'tasveer 30 min band (2 dafa nahi bani)' };
    try { const spec = specFn(); if (!spec || !spec.pages.length) return { im: [], err: 'khali' }; const im = await draw(spec); bad = 0; return { im, err: '' }; }
    catch (e) { bad++; if (bad === 2) setTimeout(() => { bad = 0; }, 30 * 60000); return { im: [], err: String((e && e.message) || e).slice(0, 160) }; }
  };
  const p = line.then(job, job); line = p.catch(() => {}); return p;   // ek waqt ek (PC par bojh nahi)
}
const pics = (d, again) => make(() => specOf(d, again === true));   // gatePass doc
const tnPics = (tn, rows, baqi) => make(() => tnSpec(tn, rows, baqi));   // transfer note
module.exports = { pics, tnPics, specOf, tnSpec, tnQty, tnBaqi, baqiLines, TN_MAX, qtyOf, whoUr, T, watch: UR.watch, _t: { set: (fn, f) => { run = fn; force = !!f; }, reset: () => { bad = 0; } } };
