// =========================================================
//  pdf-lines.js  v1.0 (2026-12-02) — 📄 LINES WALI TABLE KI PDF (malik: "pdf bi lines ma banana · ta ka oper wali item se neecha wali
//    item na parh le hm"). Har qatar ke neeche lakeer, har khane ke beech khari lakeer, upar kaali patti (sar-khi), safha badle to
//    sar-khi dobara. A4 khara (595 x 842), Courier (sirf ASCII — Urdu / emoji PDF mein nahi aate, WhatsApp likhai mein aate hain).
//    Lamba naam khane ke andar agli line mein (kata nahi). Istemal: tn-wa (transfer note), ginti-wa (aaj ki ginti), raat-report (reports).
//  make({ title, sub: [lines], blocks: [ { h: 'heading' } | { t: 'text', b } | { cols: [{ h, w, r }], rows: [[...]], bold: Set|fn } ], foot: [lines] }) -> Buffer
//  AI nahi.
// =========================================================
const W = 595, H = 842, M = 28, TOP = 812, BOT = 36;
const asc = x => String(x == null ? '' : x).replace(/[–—]/g, '-').replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/→|➜/g, '->').replace(/[^\x20-\x7e]/g, '').replace(/\s+/g, ' ').trim();
const esc = x => asc(x).replace(/([\\()])/g, '\\$1');
const cw = z => z * 0.6;   // Courier: har harf = 0.6 em
function wrap(s, n) {   // khane ki chaurai (harf) se lambi likhai = agli line (lafz tod kar nahi, bahut lamba lafz ho to tod do)
  s = asc(s); if (n < 2 || s.length <= n) return [s];
  const out = []; let cur = '';
  for (const w0 of s.split(' ')) {
    let w = w0;
    while (w.length > n) { if (cur) { out.push(cur); cur = ''; } out.push(w.slice(0, n)); w = w.slice(n); }
    if (!cur) cur = w; else if (cur.length + 1 + w.length <= n) cur += ' ' + w; else { out.push(cur); cur = w; }
  }
  if (cur) out.push(cur);
  return out.length ? out : [''];
}
function make(doc = {}) {
  const pages = []; let ops = [], y = TOP;
  const page = () => { pages.push(ops); ops = []; y = TOP; };
  const text = (x, yy, s, z, b, white) => ops.push(`${white ? '1 g ' : ''}BT /${b ? 'F2' : 'F1'} ${z} Tf 1 0 0 1 ${x.toFixed(1)} ${yy.toFixed(1)} Tm (${esc(s)}) Tj ET${white ? ' 0 g' : ''}`);
  const line = (x1, y1, x2, y2, w) => ops.push(`${w} w ${x1.toFixed(1)} ${y1.toFixed(1)} m ${x2.toFixed(1)} ${y2.toFixed(1)} l S`);
  const need = h => { if (y - h < BOT) page(); };
  const para = (s, z, b) => { for (const l of wrap(s, Math.floor((W - 2 * M) / cw(z)))) { need(z + 4); y -= z + 4; text(M, y, l, z, b); } };
  if (doc.title) para(doc.title, 14, true);
  for (const s of doc.sub || []) para(s, 10, false);
  if (doc.title || (doc.sub || []).length) y -= 8;
  for (const B of doc.blocks || []) {
    if (B.h != null) { need(30); y -= 6; para(B.h, 11, true); y -= 2; continue; }
    if (B.t != null) { para(B.t, Number(B.z) || 10, !!B.b); continue; }
    const cols = Array.isArray(B.cols) ? B.cols : []; if (!cols.length) continue;
    const rows = Array.isArray(B.rows) ? B.rows : [];
    const isB = i => (typeof B.bold === 'function' ? B.bold(i) : B.bold instanceof Set ? B.bold.has(i) : false);
    const wOf = c => Math.max(2, Number(c.w) || 8, asc(c.h).length);   // sar-khi kabhi khane se bahar na nikle
    const tot = cols.reduce((s, c) => s + wOf(c), 0), pad = 4, room = W - 2 * M - cols.length * 2 * pad;
    const z = Math.max(6.5, Math.min(Number(B.z) || 10, room / (tot * 0.6)));
    const xs = [M]; for (const c of cols) xs.push(xs[xs.length - 1] + wOf(c) * cw(z) + 2 * pad);
    const R = xs[xs.length - 1], lead = z + 3.2, hh = z + 9;
    let top = y;
    const head = () => {
      ops.push(`0 g ${M.toFixed(1)} ${(y - hh).toFixed(1)} ${(R - M).toFixed(1)} ${hh.toFixed(1)} re f`);
      cols.forEach((c, i) => { const s = asc(c.h); const x = c.r ? xs[i + 1] - pad - s.length * cw(z) : xs[i] + pad; text(x, y - hh + 3.6, s, z, true, true); });
      top = y; y -= hh;
    };
    const close = () => { for (const x of xs) line(x, top, x, y, x === M || x === R ? 1 : 0.6); line(M, y, R, y, 1); };
    y -= 5; need(hh + lead + 6); head();
    rows.forEach((row, ri) => {
      const cells = cols.map((c, i) => wrap(row[i], wOf(c)));
      const n = Math.max(1, ...cells.map(a => a.length)), rh = n * lead + 4;
      if (y - rh < BOT) { close(); page(); head(); }
      const b = isB(ri);
      cells.forEach((a, i) => a.forEach((s, k) => { const c = cols[i]; const x = c.r ? xs[i + 1] - pad - s.length * cw(z) : xs[i] + pad; text(x, y - 2 - (k + 1) * lead + 3.2, s, z, b); }));
      y -= rh; line(M, y, R, y, 0.5);
    });
    close(); y -= 10;
  }
  for (const s of doc.foot || []) para(s, 9, false);
  page();
  const objs = [], add = x => { objs.push(x); return objs.length; };
  add('<< /Type /Catalog /Pages 2 0 R >>'); add('');
  const f1 = add('<< /Type /Font /Subtype /Type1 /BaseFont /Courier /Encoding /WinAnsiEncoding >>'), f2 = add('<< /Type /Font /Subtype /Type1 /BaseFont /Courier-Bold /Encoding /WinAnsiEncoding >>'), kids = [];
  pages.forEach((p, i) => {
    const pg = pages.length > 1 ? [`BT /F1 8 Tf 1 0 0 1 ${W - M - 60} 20 Tm (Safha ${i + 1} / ${pages.length}) Tj ET`] : [];
    const st = ['0 G 0 g', ...p, ...pg].join('\n'), c = add(`<< /Length ${Buffer.byteLength(st, 'latin1')} >>\nstream\n${st}\nendstream`);
    kids.push(add(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${W} ${H}] /Resources << /Font << /F1 ${f1} 0 R /F2 ${f2} 0 R >> >> /Contents ${c} 0 R >>`));
  });
  objs[1] = `<< /Type /Pages /Kids [${kids.map(k => k + ' 0 R').join(' ')}] /Count ${kids.length} >>`;
  let out = '%PDF-1.4\n'; const off = [];
  objs.forEach((x, i) => { off.push(Buffer.byteLength(out, 'latin1')); out += `${i + 1} 0 obj\n${x}\nendobj\n`; });
  const xr = Buffer.byteLength(out, 'latin1');
  out += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n` + off.map(n => String(n).padStart(10, '0') + ' 00000 n \n').join('') + `trailer\n<< /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${xr}\n%%EOF\n`;
  return Buffer.from(out, 'latin1');
}
module.exports = { make, asc, wrap, VER: '1.0' };
