/* 🔤 bill-naam.js — v1.0 (app v2.599.0): SUPPLIER KE BILL KE CHHOTE NAAM -> humari items
   Malik (28 Dec 2026): Hafiz & Sons ka bill — "SAM- SHAMPOO LRG", "HAM-F-WASH SML", "OLIV-CLNZER-SMALL": aam search (har lafz mila ho) ko kuch nahi milta, line "Item chunein"
   par atki rehti thi. Yahan lafz ka SHURU (SAM = Samsol), beech ke harf ghayab (CLNZER = Cleanser) aur aam chhote lafz (LRG = Large) bhi milte hain.
   Sirf 3 MASHWARE deta hai — item khud KABHI nahi lagti, malik / larka chunta hai (phir naam save par yaad). AI nahi. */
const CH = { lrg: 'large', lge: 'large', lg: 'large', sml: 'small', smal: 'small', sm: 'small', med: 'medium', mdm: 'medium', fml: 'family', fmly: 'family', fam: 'family', fmily: 'family', jmb: 'jumbo', reg: 'regular',
  powd: 'powder', pwd: 'powder', pow: 'powder', pwdr: 'powder', shamp: 'shampoo', shmp: 'shampoo', shp: 'shampoo', cond: 'conditioner', condi: 'conditioner', clnzer: 'cleanser', clnzr: 'cleanser', clnsr: 'cleanser', cln: 'cleaner',
  color: 'colour', colr: 'colour', clr: 'colour', col: 'colour', blk: 'black', yel: 'yellow', ylw: 'yellow', wht: 'white', wt: 'white', pnk: 'pink', grn: 'green', blu: 'blue', org: 'orange', orig: 'original', origina: 'original', ros: 'rose',
  tlc: 'talc', talcum: 'talc', lot: 'lotion', lotn: 'lotion', crm: 'cream', bdy: 'body', btl: 'bottle', jh: 'johnson', jhn: 'johnson', jnj: 'johnson', bsct: 'biscuit', bisc: 'biscuit', choc: 'chocolate', tp: 'toothpaste', det: 'detergent', srf: 'surf', tis: 'tissue', dpr: 'diaper', pmpr: 'pampers' };
const EK = { f: [['wash', 'face'], ['cream', 'face']], h: [['wash', 'hand'], ['oil', 'hair'], ['colour', 'hair'], ['cream', 'hair']], b: [['shampoo', 'baby'], ['oil', 'baby'], ['powder', 'baby'], ['lotion', 'body'], ['soap', 'baby'], ['wash', 'body']], d: [['wash', 'dish']], t: [['paste', 'tooth'], ['brush', 'tooth']] };
const UNIT = new Set(['m', 'ml', 'g', 'gm', 'gms', 'gr', 'kg', 'l', 'ltr', 'no', 'num', 'pcs', 'pc', 'rs', 'x', 'the', 'and', 'of', 'new', 'n']);
const NAAP = new Set(['large', 'small', 'medium', 'family', 'jumbo', 'regular', 'mini', 'big']);
const tod = s => String(s || '').toLowerCase().replace(/([a-z])(\d)/g, '$1 $2').replace(/(\d)([a-z])/g, '$1 $2').split(/[^a-z0-9\u0600-\u06ff.]+/).map(x => x.replace(/^\.+|\.+$/g, '')).filter(Boolean);
const full = t => CH[t] || t;
function lafz(nm) {                      // bill ka naam -> [{t asal, f poora, w wazan}]
  const T = tod(nm), out = [];
  T.forEach((t, i) => {
    if (UNIT.has(t)) return; let f = full(t);
    if (t.length === 1 && EK[t]) { const nx = full(T[i + 1] || ''), h = EK[t].find(x => x[0] === nx); if (!h) return; f = h[1]; }
    else if (t.length === 1 && !/\d/.test(t)) return;
    out.push({ t, f, w: out.length === 0 ? 1.8 : /^[\d.]+$/.test(t) ? 0.7 : NAAP.has(f) ? 0.7 : 1 });
  });
  return out;
}
const beech = (t, w) => { if (t[0] !== w[0] || t.length < 3 || t.length / w.length < 0.4) return false; let i = 0; for (const c of w) if (c === t[i]) i++; return i >= t.length; };   // clnz -> CLeaNSer jaisa
function mila(x, w) {                    // bill ka lafz vs item ka lafz: 0..1
  const { t, f } = x, W = full(w); if (t === w || f === w || f === W) return 1; if (/^[\d.]+$/.test(t) || /^[\d.]+$/.test(w)) return 0;
  if (f.length >= 3 && w.startsWith(f)) return 0.95; if (t.length >= 2 && w.startsWith(t)) return 0.72 + 0.25 * t.length / w.length;
  if (w.length >= 3 && (t.startsWith(w) || f.startsWith(w))) return 0.8; return beech(t, w) || (f !== t && beech(f, w)) ? 0.6 : 0;
}
function number(q, words) {
  if (!q.length || !words.length) return 0; const used = new Set(); let s = 0, W = 0, first = 0;
  q.forEach((x, i) => { let b = 0, at = -1; words.forEach((w, j) => { if (used.has(j)) return; const m = mila(x, w); if (m > b) { b = m; at = j; } }); if (at >= 0) used.add(at); s += b * x.w; W += x.w; if (!i) first = b; });
  const dq = q.filter(x => /^[\d.]+$/.test(x.t)).map(x => x.t), dw = words.filter(w => /^[\d.]+$/.test(w));
  const extra = words.filter((w, j) => !used.has(j) && !UNIT.has(w) && !/^[\d.]+$/.test(w)).length;
  return s / W - Math.min(0.12, extra * 0.03) - (dq.length && dw.length && !dq.some(d => dw.includes(d)) ? 0.12 : 0) - (first ? 0 : 0.15);
}
/* items: [{id, name}] · opt.alias(id) = yaad kiye naam · opt.plus(item) = isi supplier se aati ho to thora upar */
export function chhotaNaam(items, nm, n = 3, opt = {}) {
  const q = lafz(nm); if (!q.length || q.every(x => /^[\d.]+$/.test(x.t))) return [];
  const L = []; for (const it of items || []) {
    let s = number(q, tod(it.name)); const al = opt.alias ? String(opt.alias(it.id) || '') : ''; if (al) for (const a of al.split(',')) if (a.trim()) s = Math.max(s, number(q, tod(a)));
    if (s >= 0.45) L.push([s + (opt.plus ? Number(opt.plus(it)) || 0 : 0), it]);
  }
  L.sort((a, b) => b[0] - a[0] || String(a[1].name).length - String(b[1].name).length); const top = L[0]?.[0] || 0;
  return L.filter(x => x[0] >= Math.max(0.5, top - 0.3)).slice(0, n).map(x => x[1]);
}
