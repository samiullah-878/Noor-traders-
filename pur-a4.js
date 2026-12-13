// pur-a4.js v1.0 (v2.498.0, 13 Dec 2026) — 🖨 A4: Purchase bill ki tasveer dukan ke A4 printer par
//   malik: "Bill ki tasveer ka print chip bana do ... A4 print" + OK
//   Purchase list ke khule card ka chip '🖨 A4' -> (1) POS bill ki BANI HUI tasveer (item · tadad · khareed rate · raqam · NET, cloud.purchaseBill)
//   (2) bill ke saath lagi ASAL tasveerein (entryPhotos billPhotos; na hon to baqi) — har ek apna A4 safha
//   -> WAHI cloud.a4Queue (k 'pbil', to 'a4') -> PC a4-print · haal watchA4Job (chip par ⏳ / ✅ / ✕). EK KE BAAD EK. CAP pur.a4 (default ON). AI NAHI.
const W = 1240, H = 1754, M = 60;
const tms = v => Number(v) || (v && typeof v.toMillis === 'function' ? v.toMillis() : 0) || 0;
function jpgOf(cv, limit = 860000) { let q = 0.9, s = cv.toDataURL('image/jpeg', q); while (s.length > limit && q > 0.4) { q -= 0.1; s = cv.toDataURL('image/jpeg', q); } return s.length <= limit ? s : ''; }
function thOf(cv) { const k = 150 / Math.max(cv.width, cv.height), t = document.createElement('canvas'); t.width = Math.round(cv.width * k); t.height = Math.round(cv.height * k); t.getContext('2d').drawImage(cv, 0, 0, t.width, t.height); return t.toDataURL('image/jpeg', 0.6); }
function page() { const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); g.fillStyle = '#000'; g.textBaseline = 'middle'; return [c, g]; }
function fit(g, t, w) { t = String(t == null ? '' : t); if (g.measureText(t).width <= w) return t; while (t.length > 1 && g.measureText(t + '…').width > w) t = t.slice(0, -1); return t + '…'; }
const num = v => { const n = Number(v) || 0; return (Math.round(n * 100) / 100).toLocaleString('en-PK'); };
export function qtyOf(l) { const c = Number(l.qty) || 0, p = Number(l.loose) || 0, cn = l.cName || 'ctn', un = l.uName || 'pcs'; return c && p ? `${num(c)} ${cn} + ${num(p)}` : c ? `${num(c)} ${cn}` : `${num(p)} ${un}`; }
export function rateOf(l, money) { return l.ctn != null && Number(l.qty) ? money(l.ctn) : l.pcs != null ? money(l.pcs) : l.ctn != null ? money(l.ctn) : '-'; }
// bani hui tasveer — har safha 30 items
function billPages(h, lines, money) {
  const PER = 30, n = Math.max(1, Math.ceil(lines.length / PER)), out = [], X = [M, M + 60, M + 640, M + 830, M + 980, W - M];
  for (let p = 0; p < n; p++) {
    const [c, g] = page(); let y = M + 26;
    g.font = '800 44px Arial, sans-serif'; g.fillText(fit(g, `PURCHASE BILL ${h.no ? '#' + h.no : ''}`, W - 2 * M - 260), M, y);
    g.font = '600 24px Arial, sans-serif'; g.textAlign = 'right'; g.fillText(`NOOR TRADERS${n > 1 ? `  ·  ${p + 1}/${n}` : ''}`, W - M, y); g.textAlign = 'left';
    y += 52; g.font = '700 32px Arial, sans-serif'; g.fillText(fit(g, h.name, W - 2 * M - 300), M, y);
    g.font = '600 26px Arial, sans-serif'; g.textAlign = 'right'; g.fillText(h.date || '', W - M, y); g.textAlign = 'left';
    y += 40; g.fillRect(M, y, W - 2 * M, 4); y += 34;
    g.font = '800 24px Arial, sans-serif'; g.fillText('#', X[0] + 6, y); g.fillText('Item', X[1], y); g.textAlign = 'right'; g.fillText('Tadad', X[3] - 12, y); g.fillText('Rate', X[4] - 12, y); g.fillText('Raqam', X[5] - 6, y); g.textAlign = 'left';
    y += 24; g.fillRect(M, y, W - 2 * M, 3); const top = y;
    const part = lines.slice(p * PER, p * PER + PER);
    part.forEach((l, i) => {
      const cy = y + 24; g.font = '600 22px Arial, sans-serif'; g.fillText(String(p * PER + i + 1), X[0] + 6, cy);
      g.font = '700 23px Arial, sans-serif'; const gd = l.godam ? '  · ' + l.godam : ''; g.fillText(fit(g, String(l.name || '') + gd, X[2] - X[1] - 14), X[1], cy);
      g.textAlign = 'right'; g.font = '700 23px Arial, sans-serif'; g.fillText(fit(g, qtyOf(l), X[3] - X[2] - 10), X[3] - 12, cy);
      g.font = '600 23px Arial, sans-serif'; g.fillText(rateOf(l, money), X[4] - 12, cy); g.font = '800 23px Arial, sans-serif'; g.fillText(money(l.total), X[5] - 6, cy); g.textAlign = 'left';
      y += 48; g.fillStyle = '#777'; g.fillRect(M, y, W - 2 * M, 1); g.fillStyle = '#000';
    });
    g.fillStyle = '#000'; for (const x of [X[2], X[3], X[4]]) g.fillRect(x, top, 2, y - top); g.fillRect(M, top, 2, y - top); g.fillRect(W - M - 2, top, 2, y - top); g.fillRect(M, y, W - 2 * M, 3);
    if (p === n - 1) { y += 46; g.font = '700 26px Arial, sans-serif'; g.fillText(`${lines.length} items`, M, y); g.font = '800 40px Arial, sans-serif'; g.textAlign = 'right'; g.fillText('NET  ' + h.amt, W - M, y); g.textAlign = 'left'; }
    g.font = '500 18px Arial, sans-serif'; g.fillStyle = '#444'; g.fillText('Blue Khata · POS purchase · ' + new Date().toLocaleString('en-PK', { day: '2-digit', month: 'short', hour: 'numeric', minute: '2-digit' }), M, H - 34);
    out.push(c);
  }
  return out;
}
const imgOf = src => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(Error('tasveer nahi khuli')); i.src = src; });
// asal tasveer — poore A4 par (leti ho to ghuma kar), upar chhoti patti
async function photoPage(h, src, k, n) {
  const im = await imgOf(src), [c, g] = page(), top = 70, bw = W - 2 * 30, bh = H - top - 30, rot = im.width > im.height * 1.15;
  g.font = '700 24px Arial, sans-serif'; g.fillText(fit(g, `${h.name}${h.no ? '  ·  POS #' + h.no : ''}  ·  ${h.amt}  ·  ${h.date || ''}${n > 1 ? `  ·  tasveer ${k}/${n}` : ''}`, W - 60), 30, 36); g.fillRect(30, 60, W - 60, 2);
  const iw = rot ? im.height : im.width, ih = rot ? im.width : im.height, s = Math.min(bw / iw, bh / ih), dw = iw * s, dh = ih * s;
  g.save(); g.translate(30 + bw / 2, top + bh / 2); if (rot) g.rotate(Math.PI / 2); g.imageSmoothingQuality = 'high';
  if (rot) g.drawImage(im, -dh / 2, -dw / 2, dh, dw); else g.drawImage(im, -dw / 2, -dh / 2, dw, dh); g.restore();
  return c;
}
function a4Pc(cloud) { return new Promise(res => { let done = false, u = null, last; const fin = v => { if (done) return; done = true; try { u && u(); } catch {} res(v); };
  try { u = cloud.listenA4Pc(d => { last = d; if (d === undefined || (d && Date.now() - tms(d.at) < 20 * 60000)) fin(d); }); if (done) { try { u(); } catch {} } } catch { fin(undefined); } setTimeout(() => fin(last), 5000); }); }
let busy = false;
// o: { cloud, notice, money, byName, head {name, no, amt, date}, billId (POS bill ka entry id ya ''), photoIds [entry ids], btn }
export async function purA4(o) {
  const { cloud, notice, btn } = o; if (busy) { notice('⏳ Pehla A4 print chal raha hai'); return; }
  if (!cloud?.a4Queue || !cloud.watchA4Job) { notice('✕ A4 print is app mein nahi mila — Update karein'); return; }
  busy = true; const lbl = btn ? btn.textContent : '', set = t => { if (btn && btn.isConnected) btn.textContent = t; };
  try {
    set('⏳ A4…'); if (btn) btn.disabled = true;
    const pc = await a4Pc(cloud);
    if (pc === null) throw Error('A4 Print abhi set nahi — ☰ 🖨 A4 Print mein printer chunein');
    if (pc && Date.now() - tms(pc.at) > 20 * 60000) throw Error('🖥 Dukan ka PC jawab nahi de raha (PC on karein)');
    if (pc && !pc.use) throw Error('🖨 A4 printer nahi mila — ☰ 🖨 A4 Print → ⋮ Printer chunein');
    const pages = [];
    if (o.billId && cloud.purchaseBill) { try { const b = await cloud.purchaseBill(o.billId); if (b && Array.isArray(b.lines) && b.lines.length) pages.push(...billPages(o.head, b.lines, o.money)); } catch (e) { console.warn('pur-a4 bill', e); } }
    let pics = [], rest = [];
    for (const id of [...new Set((o.photoIds || []).filter(Boolean))]) { try { const d = cloud.getPhotos ? await cloud.getPhotos(id) : null; if (!d) continue; const ok = a => (Array.isArray(a) ? a : []).filter(u => /^data:image\//.test(String(u)));
      pics.push(...ok(d.billPhotos)); rest.push(...ok(d.photos), ...ok(d.goodsPhotos)); } catch (e) { console.warn('pur-a4 photo', e); } }
    if (!pics.length) pics = rest; pics = pics.slice(0, 6);
    for (let i = 0; i < pics.length; i++) { try { pages.push(await photoPage(o.head, pics[i], i + 1, pics.length)); } catch (e) { console.warn('pur-a4 img', e); } }
    if (!pages.length) throw Error('is bill ki tafseel abhi POS se nahi aayi aur koi tasveer bhi nahi lagi');
    if (pages.length > 4 && !confirm(`${pages.length} safhe A4 par chhapenge — chhapein?`)) { set(lbl); return; }
    let ok = 0;
    for (let i = 0; i < pages.length; i++) {
      set(`⏳ ${i + 1}/${pages.length}`);
      const img = jpgOf(pages[i]); if (!img) throw Error('safha bohat bara bana');
      const id = await cloud.a4Queue({ img, th: thOf(pages[i]), k: 'pbil', to: 'a4', ph: '', t: `Purchase bill · ${o.head.name}${o.head.no ? ' #' + o.head.no : ''} ${i + 1}/${pages.length}`.slice(0, 100), byName: String(o.byName || '').slice(0, 60), copies: 1 });
      const st = await new Promise(res => { let u = null, done = false; const fin = v => { if (done) return; done = true; try { u && u(); } catch {} res(v); };
        u = cloud.watchA4Job(id, d => { const s = String(d?.status || ''); if (/done/.test(s)) fin({ ok: 1 }); else if (/failed|old|hold/.test(s)) fin({ err: String(d.err || s).slice(0, 80) }); }); setTimeout(() => fin({ wait: 1 }), 120000); });
      if (st.err) throw Error(st.err);
      if (st.wait) { notice(`⚠️ A4: ${i + 1}/${pages.length} printer ko gaya magar 2 minute mein jawab nahi aaya — ☰ 🖨 A4 Print mein dekhein`); set('⚠️ A4'); setTimeout(() => set(lbl), 6000); return; }
      ok++;
    }
    notice(`✅ 🖨 Bill A4 par chhap gaya (${ok} safha)`); set('✅ A4'); setTimeout(() => set(lbl), 5000);
  } catch (e) { notice('✕ A4: ' + (e?.message || e)); set('✕ A4'); setTimeout(() => set(lbl), 5000); }
  finally { busy = false; if (btn && btn.isConnected) btn.disabled = false; }
}
export const _t = { qtyOf, rateOf };
