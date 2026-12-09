// =========================================================
//  pdf-lines.js  v1.1 (2026-12-09; v1.0 2026-12-02) — 📄 LINES WALI TABLE KI PDF (malik: "pdf bi lines ma banana · ta ka oper wali item se neecha wali
//    item na parh le hm"). Har qatar ke neeche lakeer, har khane ke beech khari lakeer, upar kaali patti (sar-khi), safha badle to
//    sar-khi dobara. A4 khara (595 x 842), Courier (sirf ASCII — Urdu / emoji PDF mein nahi aate, WhatsApp likhai mein aate hain).
//    Lamba naam khane ke andar agli line mein (kata nahi). Istemal: tn-wa (transfer note), ginti-wa (aaj ki ginti), raat-report (reports).
//  make({ title, sub: [lines], blocks: [ { h: 'heading' } | { t: 'text', b } | { cols: [{ h, w, r }], rows: [[...]], bold: Set|fn } | { pics: [{ b: JPEG Buffer, cap: 'likhai' | ['line 1', 'line 2'] }], title } ], foot: [lines] }) -> Buffer
//  v1.1 (9 Dec 2026, malik: 'pdf ma bills ki tasveerin or saman ki tasveerian bi'): { pics } = naye safhe se, ek safhe par 4 (2 x 2), har tasveer apni shakal mein
//    (khinchi nahi), neeche 2 line caption. Sirf JPEG (DCTDecode — tasveer dobara nahi banti, asal bytes); ghalat / PNG tasveer chhod di jati hai.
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
function jpegInfo(b) {   // v1.1: JPEG ki chaurai / oonchai / rang (SOF marker) — na mile = null
  if (!Buffer.isBuffer(b) || b.length < 12 || b[0] !== 0xFF || b[1] !== 0xD8) return null;
  let i = 2, adobe = false;
  while (i + 9 < b.length) {
    if (b[i] !== 0xFF) { i++; continue; }
    const m = b[i + 1];
    if (m === 0xFF) { i++; continue; }
    if (m === 0xD8 || m === 0x01 || (m >= 0xD0 && m <= 0xD7)) { i += 2; continue; }
    const len = b.readUInt16BE(i + 2); if (len < 2) return null;
    if (m === 0xEE && b.toString('latin1', i + 4, i + 9) === 'Adobe') adobe = true;
    if (m >= 0xC0 && m <= 0xCF && m !== 0xC4 && m !== 0xC8 && m !== 0xCC) { const h = b.readUInt16BE(i + 5), w = b.readUInt16BE(i + 7), c = b[i + 9]; return h > 0 && w > 0 && [1, 3, 4].includes(c) ? { w, h, c, adobe } : null; }
    if (m === 0xDA || m === 0xD9) return null;
    i += 2 + len;
  }
  return null;
}
function make(doc = {}) {
  const pages = [], ims = []; let ops = [], y = TOP, pim = new Set();
  const page = () => { pages.push({ ops, im: [...pim] }); ops = []; pim = new Set(); y = TOP; };
  const text = (x, yy, s, z, b, white) => ops.push(`${white ? '1 g ' : ''}BT /${b ? 'F2' : 'F1'} ${z} Tf 1 0 0 1 ${x.toFixed(1)} ${yy.toFixed(1)} Tm (${esc(s)}) Tj ET${white ? ' 0 g' : ''}`);
  const line = (x1, y1, x2, y2, w) => ops.push(`${w} w ${x1.toFixed(1)} ${y1.toFixed(1)} m ${x2.toFixed(1)} ${y2.toFixed(1)} l S`);
  const need = h => { if (y - h < BOT) page(); };
  const para = (s, z, b) => { for (const l of wrap(s, Math.floor((W - 2 * M) / cw(z)))) { need(z + 4); y -= z + 4; text(M, y, l, z, b); } };
  if (doc.title) para(doc.title, 14, true);
  for (const s of doc.sub || []) para(s, 10, false);
  if (doc.title || (doc.sub || []).length) y -= 8;
  for (const B of doc.blocks || []) {
    if (Array.isArray(B.pics)) {   // v1.1: tasveerein — naye safhe se, 2 x 2
      const L = B.pics.map(p => ({ cap: p && p.cap, b: p && p.b, i: jpegInfo(p && p.b) })).filter(p => p.i); if (!L.length) continue;
      if (y < TOP - 1) page();
      if (B.title) { para(B.title, 12, true); y -= 4; }
      const gap = 12, cwd = (W - 2 * M - gap) / 2, capZ = 8.5, capN = Math.max(1, Math.floor(cwd / cw(capZ)));
      const box = Math.min(300, Math.floor((y - BOT - 2 * (2 * (capZ + 2) + 4 + gap)) / 2)), rowH = box + 2 * (capZ + 2) + 4 + gap;
      L.forEach((p, k) => {
        const col = k % 2;
        if (col === 0 && y - rowH < BOT) page();
        const idx = ims.length; ims.push(p); pim.add(idx);
        const x0 = M + col * (cwd + gap), top = y, sc = Math.min(cwd / p.i.w, box / p.i.h), dw = p.i.w * sc, dh = p.i.h * sc;
        ops.push(`q ${dw.toFixed(2)} 0 0 ${dh.toFixed(2)} ${(x0 + (cwd - dw) / 2).toFixed(2)} ${(top - (box - dh) / 2 - dh).toFixed(2)} cm /I${idx} Do Q`);
        ops.push(`0.6 w ${x0.toFixed(1)} ${(top - box).toFixed(1)} ${cwd.toFixed(1)} ${box.toFixed(1)} re S`);
        (Array.isArray(p.cap) ? p.cap.map(l => wrap(l, capN)[0] || '').filter(Boolean) : wrap(p.cap, capN)).slice(0, 2).forEach((l, n) => text(x0 + 2, top - box - (n + 1) * (capZ + 2), l, capZ, n === 0));
        if (col === 1 || k === L.length - 1) y -= rowH;
      });
      continue;
    }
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
  const imo = ims.map(p => add(`<< /Type /XObject /Subtype /Image /Width ${p.i.w} /Height ${p.i.h} /ColorSpace /${p.i.c === 1 ? 'DeviceGray' : p.i.c === 4 ? 'DeviceCMYK' : 'DeviceRGB'} /BitsPerComponent 8${p.i.c === 4 && p.i.adobe ? ' /Decode [1 0 1 0 1 0 1 0]' : ''} /Filter /DCTDecode /Length ${p.b.length} >>\nstream\n${p.b.toString('latin1')}\nendstream`));   // v1.1
  pages.forEach((p, i) => {
    const pg = pages.length > 1 ? [`BT /F1 8 Tf 1 0 0 1 ${W - M - 60} 20 Tm (Safha ${i + 1} / ${pages.length}) Tj ET`] : [];
    const st = ['0 G 0 g', ...p.ops, ...pg].join('\n'), c = add(`<< /Length ${Buffer.byteLength(st, 'latin1')} >>\nstream\n${st}\nendstream`);
    const xo = p.im.length ? ` /XObject << ${p.im.map(k => `/I${k} ${imo[k]} 0 R`).join(' ')} >>` : '';
    kids.push(add(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${W} ${H}] /Resources << /Font << /F1 ${f1} 0 R /F2 ${f2} 0 R >>${xo} >> /Contents ${c} 0 R >>`));
  });
  objs[1] = `<< /Type /Pages /Kids [${kids.map(k => k + ' 0 R').join(' ')}] /Count ${kids.length} >>`;
  let out = '%PDF-1.4\n'; const off = [];
  objs.forEach((x, i) => { off.push(Buffer.byteLength(out, 'latin1')); out += `${i + 1} 0 obj\n${x}\nendobj\n`; });
  const xr = Buffer.byteLength(out, 'latin1');
  out += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n` + off.map(n => String(n).padStart(10, '0') + ' 00000 n \n').join('') + `trailer\n<< /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${xr}\n%%EOF\n`;
  return Buffer.from(out, 'latin1');
}
module.exports = { make, asc, wrap, jpegInfo, VER: '1.1' };
