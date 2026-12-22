// =========================================================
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
const PER = 8, ONE = 9, IM_MAX = 850000, PS_MS = 15000;

const r3 = v => Math.round((Number(v) || 0) * 1000) / 1000;
const nf = v => r3(v).toLocaleString('en-US', { maximumFractionDigits: 3 });
const tm12 = ms => { if (!ms) return ''; const d = new Date(ms); let h = d.getHours(); const ap = h < 12 ? 'am' : 'pm'; h = h % 12 || 12; return h + ':' + String(d.getMinutes()).padStart(2, '0') + ' ' + ap; };
const cln = (t, n) => String(t == null ? '' : t).replace(/[\u0000-\u001f]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n);
const T = { ttl: 'گیٹ پاس', gahak: 'گاہک: ', se: ' سے دیں', ask: 'اسی تصویر کے جواب میں لکھیں', haan: 'دے دیا', nah: 'نہیں دیا', more: 'باقی سامان اگلی تصویر میں', ctn: 'کارٹن', pcs: 'پیس', item: 'آئٹم' };

// tadad: [hindsa, lafz] ya do line [ctn, pcs]
function qtyOf(q, pk) {
  q = r3(q); pk = Number(pk) || 0;
  if (pk > 1) { const c = Math.floor(q / pk + 1e-9), p = r3(q - c * pk); if (c && p) return { q: nf(c), qu: T.ctn, q2: nf(p), q2u: T.pcs }; if (c) return { q: nf(c), qu: T.ctn }; return { q: nf(p), qu: T.pcs }; }
  return { q: nf(q), qu: Number.isInteger(q) ? T.pcs : '' };   // 12.5 = khula wazan — 'پیس' ghalat lagta
}
const itemUr = x => cln(UR.item(x.i, x.n) || UR.roman2ur(cln(x.n, 80)), 90);
function whoUr(p) {
  const t = cln(p, 60); if (!t) return '';
  if (/whole\s*sale/i.test(t)) return 'ہول سیل';
  if (/[\u0600-\u06FF]/.test(t)) return t;
  return cln(UR.roman2ur(t.replace(/\b(?:cus|cust|customer)\b\.?/ig, ' ')), 60);
}
function specOf(d) {
  const L = Array.isArray(d && d.l) ? d.l.filter(Boolean) : [], gn = (d && d.gn) || {}, by = new Map();
  for (const x of L) { const g = String(x.g == null ? '' : x.g); if (!by.has(g)) by.set(g, []); by.get(g).push(x); }
  const flat = []; for (const [g, ls] of by) for (const x of ls) flat.push({ g, x });
  const np = flat.length <= ONE ? 1 : Math.ceil(flat.length / PER), per = Math.ceil(flat.length / np) || 1, pages = [];
  for (let i = 0; i < flat.length; i += per) {
    const rows = []; let cur = null;
    for (const { g, x } of flat.slice(i, i + per)) {
      if (g !== cur) { cur = g; const n = by.get(g).length, nm = cln(gn[g] || ('Godam ' + g), 40); rows.push({ h: (/[\u0600-\u06FF]/.test(nm) ? nm : UR.roman2ur(nm)) + T.se, c: n + ' item' }); }
      rows.push({ u: itemUr(x), e: cln(x.n, 60) || '?', ...qtyOf(x.q, x.pk) });
    }
    pages.push({ rows });
  }
  const who = cln(d && d.p, 60) || 'Customer', no = String((d && d.no) || '').replace(/^0+/, '') || '?';
  return { W: 900, fonts: { la: 'Arial,Segoe UI,Liberation Sans', ur: 'Jameel Noori Nastaleeq,Urdu Typesetting,Segoe UI,Tahoma,Arial' }, no: '#' + no, tm: tm12(Number(d && d.pt) || 0), ttl: T.ttl, who, whoU: T.gahak + (whoUr(who) || who), ask: T.ask, haan: T.haan, nah: T.nah, more: T.more, pages };
}

const ps = a => new Promise(res => execFile('powershell.exe', ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-File', PS1, ...a], { timeout: PS_MS, windowsHide: true, maxBuffer: 1 << 20 }, (e, so, se) => res({ out: String(so || ''), err: String(se || (e && e.message) || '') })));
let nth = 0, bad = 0, line = Promise.resolve(), run = ps, force = false;
async function draw(spec) {
  try { fs.mkdirSync(TMP, { recursive: true }); } catch {}
  const base = path.join(TMP, 'gp-' + Date.now() + '-' + (++nth)), specF = base + '.json', files = [specF];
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
// gatePass doc -> { im: Buffer[], err } — kabhi throw nahi
function pics(d) {
  const job = async () => {
    if (!force && process.platform !== 'win32') return { im: [], err: 'Windows nahi' };
    if (bad >= 2) return { im: [], err: 'tasveer 30 min band (2 dafa nahi bani)' };
    try { const spec = specOf(d); if (!spec.pages.length) return { im: [], err: 'khali' }; const im = await draw(spec); bad = 0; return { im, err: '' }; }
    catch (e) { bad++; if (bad === 2) setTimeout(() => { bad = 0; }, 30 * 60000); return { im: [], err: String((e && e.message) || e).slice(0, 160) }; }
  };
  const p = line.then(job, job); line = p.catch(() => {}); return p;   // ek waqt ek (PC par bojh nahi)
}
module.exports = { pics, specOf, qtyOf, whoUr, T, watch: UR.watch, _t: { set: (fn, f) => { run = fn; force = !!f; }, reset: () => { bad = 0; } } };
