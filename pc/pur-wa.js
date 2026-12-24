// =========================================================
//  pur-wa.js  v1.6 (2026-12-24): rangeen tasveer mein WHOLESALE = do dabbe (Carton % | Piece %) + har item ke neeche us ka apna 'W Ctn % · Pc %' (khareed se kam = laal, na laga = nahi). kulOf mein '0 ctn +' nahi.
//  pur-wa.js  v1.5 (2026-12-14, malik: 'yeh tasveer rangeen aaye jaise pehle thi · us mein items ka khareed bechna nahi likha hota tha, percentage bhi nahi'):
//    malik ki tasveer ab RANGEEN table (wa-a4.ps1 -Mode pur, purSpec): har item ka Khareed + Bechna (carton par neeche 1 pc) + Nafa % ka chip
//    (hara theek · narangi KAM · laal GHAATA) + Raqam; upar WHOLESALE %, badla bill = peela TABDEELI dabba, neeche NET + laal DHYAN. 24 qatar fi tasveer.
//    Na bane = v1.4 wali thermal jaisi tasveer / PDF -> phir PDF. waOut id wahi rp-pm-<id>-<n>-<safha> ('Ok' = post + check wahi). Group PDF nahi badli.
//  pur-wa.js  v1.4 (2026-12-14, malik: 'purchase bill parchi jaisa ho jo WhatsApp par aa raha hai · lambi parchi PDF mein'): malik ki tasveer ab
//    BILKUL thermal parchi (PP.parchiText {wa: 1} -> UR.toJob -> th-drv renderOut, printer ke baghair, print ke 4 s baad wohi qatar):
//    oonchai <= 1800 dots = EK JPEG (im) · lambi = PDF (doc, har safha 1100 dots, 1-bit saaf likhai, kaat table ki lakeer par).
//    Na bane (Windows / th-drv / bari file) = purani table tasveer (wa-a4 -Mode bill) -> phir PDF. waOut id wahi rp-pm-<id>-<n>-1 ('Ok' = post + check wahi).
//  pur-wa.js  v1.2 (2026-12-13, malik: "purchase jaise hi lage mujhe us ki POS purchase tasveer aa jaye · default on"): har naya / badla bill ->
//    TASVEER (wa-a4.ps1 -Mode bill: # | Item | Tadad | Khareed rate | Raqam + NET) SIRF malik ke number par (waParchi.prFrom[0]) -> waOut rp-pm-<id>-<n>-<safha> {to, im}.
//    Khareed rate is mein hai — group / larkon ko KABHI nahi. Tasveer na bane = rate wali PDF malik ko. purWa.mk false = band (default ON, group ke baghair bhi).
//  pur-wa.js  v1.1 (2026-12-04): Khareed / Bechna khane mein carton item ka 1 piece ka rate bhi ('pc …', agli line).
//  pur-wa.js  v1.0 (2026-12-02) — 🛒 PURCHASE BILL WHATSAPP GROUP MEIN (malik: "purchase bill bhi group mein PDF ki shakal mein jaye ·
//    lazmi default · gate pass / transfer note ke liye group chunne ka option")
//  transfer-sync ka purchase watcher (purchase-parchi.js createWatcher onBill / onGone) har naya / badla / mita bill yahan deta hai
//  (thermal parchi chhape ya na chhape) -> waOut pu-<PurchaseID>-<n> {grp, doc: lines wali PDF (pdf-lines), fn, txt} -> wa-out.js
//  dukan ke Business number se group mein. Mita / cancel = pux-<PurchaseID> chhota paigham (sirf jis bill ki PDF gayi thi).
//  Setting: blueAccess/purWa {on, g (group ka jid), gn (naam), rt} — app Purchase ⋮ "📲 Purchase WhatsApp" (sirf malik).
//    on false = band · g na ho = kuch nahi jata · rt = khareed rate, bechna, nafa, raqam bhi PDF mein (default BAND — group mein larke hain).
//  Haal: blueAccess/purWaSt {at, no, n, err, v}. Dohra kabhi nahi: waOut ka doc id (create). AI nahi.
// =========================================================
const PL = require('./pdf-lines.js');
const fs = require('fs'), path = require('path'), { execFile } = require('child_process');
const VER = '1.6', DIR = __dirname, PS1 = path.join(DIR, 'wa-a4.ps1'), TMP = path.join(DIR, 'wa-tmp');
const grpOk = g => /^[0-9]{6,30}(-[0-9]{6,20})?@g\.us$/.test(String(g || ''));
const dayOf = t => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
function kulOf(bill, PP) {   // purchase-parchi jaisa: poore ctn + khule pcs
  let ctn = 0, loose = 0;
  for (const l of bill.lines) { const pk = Number(l.pack) || 0; if (pk > 1) { const c = Math.floor(l.qtyPcs / pk + 1e-9); ctn += c; loose += Math.round((l.qtyPcs - c * pk) * 1000) / 1000; } else loose += Number(l.qtyPcs) || 0; }
  return [ctn || !loose ? PP.nf(ctn) + ' ctn' : '', loose ? PP.nf(loose) + ' pcs' : ''].filter(Boolean).join(' + ');
}
function pdfOf(bill, kind, n, rows, rt, PP, changes) {
  const cols = rt
    ? [{ h: '#', w: 3, r: 1 }, { h: 'Item', w: 26 }, { h: 'Tadad', w: 14 }, { h: 'Godam', w: 11 }, { h: 'Khareed', w: 9, r: 1 }, { h: 'Bechna', w: 8, r: 1 }, { h: 'Nafa', w: 12 }, { h: 'Raqam', w: 10, r: 1 }]
    : [{ h: '#', w: 3, r: 1 }, { h: 'Item', w: 34 }, { h: 'Tadad', w: 18 }, { h: 'Godam', w: 14 }];
  const body = rows.map((r, i) => {
    const l = bill.lines[i] || {}, q = String(r.b || '').split(' · '), a = [String(i + 1), r.n, q[0] || '', q.slice(1).join(' ') || ''];
    if (rt) a.push(r.p ? r.a + ' pc ' + r.p : r.a, r.q ? r.s + ' pc ' + r.q : r.s, String(r.z || '').replace(/^nafa /, ''), PP.money(l.amount || 0));   // v1.1: carton item = ctn rate + neeche 'pc' rate (khana khud agli line)
    return a;
  });
  const bad = new Set(); rows.forEach((r, i) => { if (/GHAATA|KAM/.test(String(r.z || ''))) bad.add(i); });
  const blocks = [];
  if (kind === 'badla' && Array.isArray(changes) && changes.length) blocks.push({ t: 'TABDEELI (pichle bill se): ' + changes.slice(0, 12).join(' | '), b: true });
  blocks.push({ cols, rows: body, bold: rt ? bad : new Set() });
  return PL.make({
    title: `NOOR TRADERS - PURCHASE BILL #${String(bill.no || '').replace(/^0+/, '') || bill.id}${kind === 'badla' ? ` - BADLA HUA (${n})` : ''}`,
    sub: [`Supplier: ${PL.asc(bill.party)}${bill.invoice ? '   -   Supplier bill #' + PL.asc(bill.invoice) : ''}`, `${PP.stampOf(bill.date)}${bill.who ? '   -   Daala: ' + PL.asc(bill.who) : ''}`],
    blocks,
    foot: [`Items: ${rows.length}   -   Kul: ${kulOf(bill, PP)}` + (rt ? `   -   NET Rs ${PP.money(bill.net)}` : ''), 'Maal gin kar check karein. Kam / zyada ho to malik ko batayein.'],
  });
}
function capOf(bill, kind, n, rows, rt, PP) {
  const no = String(bill.no || '').replace(/^0+/, '') || bill.id;
  return [`🛒 *Purchase bill #${no}*${kind === 'badla' ? ` — BADLA HUA (${n})` : ''}`, `🏭 ${bill.party || '—'}`, `📦 ${rows.length} item · ${kulOf(bill, PP)}`, ...(rt ? [`💰 NET Rs ${PP.money(bill.net)}`] : []), '(poori list PDF mein)'].join('\n');
}
// v1.2: 📸 malik ki tasveer ka naqsha — tadad chhoti (khana 92px: '10 ctn' / '10c+5' / '12'), rate = khareed (ctn wale ka ctn rate)
function qShort(l, PP) {
  const pk = Number(l.pack) || 0, q = Number(l.qtyPcs) || 0;
  if (pk > 1) { const c = Math.floor(q / pk + 1e-9), r = Math.round((q - c * pk) * 1000) / 1000; return r ? `${c}c+${PP.nf(r)}` : c < 100 ? `${c} ctn` : `${c}c`; }
  return PP.nf(q);
}
function imgSpec(bill, kind, n, rows, PP) {
  const no = String(bill.no || '').replace(/^0+/, '') || bill.id, L = bill.lines, PER = Math.ceil(L.length / Math.ceil(L.length / 35)), pages = [];
  for (let i = 0; i < L.length; i += PER) pages.push({ rows: L.slice(i, i + PER).map((l, k) => ({ no: String(i + k + 1), n: String((rows[i + k] || {}).n || l.name || '').slice(0, 60), q: qShort(l, PP), r: String((rows[i + k] || {}).a || '-'), a: Math.round(Number(l.amount) || 0).toLocaleString('en-PK') })) });
  return { W: 900, fonts: { la: 'Segoe UI,Arial,Tahoma' }, title: `PURCHASE #${no}` + (kind === 'badla' ? ` - BADLA (${n})` : ''), sub: `${String(bill.party || '-').slice(0, 34)}   |   ${PP.stampOf(bill.date)}`,
    cnt: `${L.length} items - ${kulOf(bill, PP)}`, tot: `NET:  Rs ${PP.money(bill.net)}`, farq: [bill.invoice ? 'Supplier bill # ' + String(bill.invoice).slice(0, 20) : '', bill.who ? 'Daala: ' + String(bill.who).slice(0, 20) : ''].filter(Boolean).join('   |   '), thanks: 'Blue Khata - POS purchase', pages };
}
async function imgsOf(spec, tag, log, mode = 'bill') {   // JPEG Buffer[] | [] (Windows / PowerShell na chale = [] -> PDF)
  if (process.platform !== 'win32' || !fs.existsSync(PS1)) return [];
  try { fs.mkdirSync(TMP, { recursive: true }); } catch {}
  const base = path.join(TMP, 'pur-' + String(tag).replace(/[^A-Za-z0-9]/g, '') + '-' + Date.now()), specF = base + '.json', files = [specF];
  const ps = () => new Promise(res => execFile('powershell.exe', ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-File', PS1, '-Mode', mode, '-Spec', specF, '-Out', base], { timeout: 60000, windowsHide: true, maxBuffer: 1 << 20 }, (e, so, se) => res({ out: String(so || ''), err: String(se || (e && e.message) || '') })));
  try {
    for (const q of [84, 70, 56]) {
      fs.writeFileSync(specF, JSON.stringify({ ...spec, q }), 'utf8');
      const r = await ps(), outs = r.out.split(/\r?\n/).filter(x => x.startsWith('OK ')).map(x => x.slice(3).trim()).filter(f => fs.existsSync(f));
      outs.forEach(f => { if (!files.includes(f)) files.push(f); });
      if (outs.length !== spec.pages.length) { log('📸 purchase tasveer nahi bani: ' + (r.out + ' ' + r.err).replace(/\s+/g, ' ').slice(0, 200)); return []; }
      const bufs = outs.map(f => fs.readFileSync(f));
      if (bufs.every(b => b.length <= 850000)) return bufs;
    }
    log('📸 purchase tasveer bohat bari — PDF jayegi'); return [];
  } catch (e) { log('📸 purchase tasveer: ' + e.message); return []; }
  finally { for (const f of files) { try { fs.unlinkSync(f); } catch {} } }
}
// v1.5: 🎨 rangeen purchase tasveer ka naqsha (wa-a4.ps1 -Mode pur) — har item ka khareed, bechna, nafa %
function purSpec(bill, kind, n, PP, o = {}) {
  const minNafa = Number(o.minNafa) >= 0 ? Number(o.minNafa) : 3, warn = PP.analyse(bill, minNafa), rows = PP.itemRows(bill, minNafa);
  const no = String(bill.no || '').replace(/^0+/, '') || bill.id, L = bill.lines, PER = Math.ceil(L.length / Math.ceil(L.length / 24)), pages = [];
  const wT = l => { if (!PP.wOf) return {}; const w = PP.wOf(l), t = (k, nm) => k in w ? nm + ' ' + (w[k] == null ? 'nahi' : PP.wF(w[k])) : '', o2 = { wc: t('c', 'Ctn'), wp: t('p', 'Pc') }; return { ...o2, wcm: w.c != null && w.c < 0 ? 1 : 0, wpm: w.p != null && w.p < 0 ? 1 : 0 }; }, wA = PP.wParts ? PP.wParts(bill) : {};
  const row = (l, r, i) => {
    const nf = Number(l.nafa), has = l.nafa != null && isFinite(nf), zc = !has ? 'na' : nf < 0 ? 'gh' : nf < minNafa ? 'kam' : 'ok';
    const z = !has ? (l.saleU > 0 ? '' : 'bechna ?') : `${nf}%${zc === 'kam' ? ' KAM' : ''}`;
    return { no: String(i + 1), n: String(r.n || l.name || '').slice(0, 90), q: String(r.b || qShort(l, PP)).slice(0, 60), a: String(r.a || '-'), ap: r.p && r.p !== '-' ? String(r.p) : '',
      s: String(r.s || '-'), sp: r.q && r.q !== '-' ? String(r.q) : '', z, zc, ...wT(l), r: Math.round(Number(l.amount) || 0).toLocaleString('en-PK') };
  };
  for (let i = 0; i < L.length; i += PER) pages.push({ rows: L.slice(i, i + PER).map((l, k) => row(l, rows[i + k] || {}, i + k)) });
  const gods = [...new Set(L.map(l => String(l.godam || '').trim()).filter(Boolean))];
  const info = [gods.length === 1 ? 'Maal aaya: ' + gods[0].slice(0, 22) : '', bill.invoice ? 'Supplier bill # ' + String(bill.invoice).slice(0, 18) : '', bill.who ? 'Daala: ' + String(bill.who).slice(0, 24) : ''].filter(Boolean).join('   |   ');
  const nm = l => String(l.name || '').split(' ').slice(0, 2).join(' '), dh = [];
  if (warn.mehnga.length) dh.push(`${warn.mehnga.length} item mehnga hua: ` + warn.mehnga.slice(0, 3).map(l => nm(l) + ' +' + PP.money(l.diff)).join(', '));
  if (warn.ghaata.length) dh.push(`${warn.ghaata.length} item GHAATE mein (bechna < khareed)`);
  if (warn.kam.length) dh.push(`${warn.kam.length} item ka nafa ${minNafa}% se kam`);
  if (warn.sasta.length) dh.push(`${warn.sasta.length} item sasta mila`);
  const gross = L.reduce((t, l) => t + (Number(l.amount) || 0), 0);
  const farq = bill.discount || bill.tax ? [`Items Rs ${PP.money(gross)}`, bill.discount ? `Discount -${PP.money(bill.discount)}` : '', bill.tax ? `Tax +${PP.money(bill.tax)}` : ''].filter(Boolean).join('   |   ') : '';
  return { W: 900, fonts: { la: 'Segoe UI,Arial,Tahoma' }, title: `PURCHASE #${no}`, kind: kind === 'badla' ? `BADLA (${n})` : kind === 'dobara' ? 'DOBARA' : 'NAYA',
    sub: `${String(bill.party || '-').slice(0, 34)}   |   ${PP.stampOf(bill.date)}`, info, wl: PP.wLine ? String(PP.wLine(bill) || '') : '', wls: [wA.c ? 'Carton  ' + wA.c : '', wA.p ? 'Piece  ' + wA.p : ''].filter(Boolean),
    ch: kind === 'badla' && Array.isArray(o.changes) ? o.changes.slice(0, 8).map(c => String(c).slice(0, 70)) : [],
    cnt: `${L.length} item${L.length === 1 ? '' : 's'} - ${kulOf(bill, PP)}`, tot: `NET:  Rs ${PP.money(bill.net)}`, farq, dh: dh.slice(0, 4).map(x => x.slice(0, 74)), thanks: 'Blue Khata - POS purchase', pages };
}
// v1.4: 📸 thermal parchi jaisi tasveer / PDF
const zlib = require('zlib');
let TD = null; try { TD = require('./th-drv.js'); } catch {}
let URN = null; try { URN = require('./urdu-names.js'); } catch {}
const ONE_MAX = 1800, PDF_H = 1100;
function pdfB1(parts) {   // [{buf (1-bit, 1 = safed), w, h}] -> PDF Buffer (har hissa ek safha)
  const S = 0.4, M = 8, objs = [], kids = [];
  const obj = b => { objs.push(b); return objs.length; };
  obj(null); obj(null);   // 1 catalog, 2 pages (baad mein)
  for (const p of parts) {
    const iw = +(p.w * S).toFixed(2), ih = +(p.h * S).toFixed(2), z = zlib.deflateSync(p.buf, { level: 9 });
    const im = obj(Buffer.concat([Buffer.from(`<< /Type /XObject /Subtype /Image /Width ${p.w} /Height ${p.h} /ColorSpace /DeviceGray /BitsPerComponent 1 /Filter /FlateDecode /Length ${z.length} >>\nstream\n`, 'latin1'), z, Buffer.from('\nendstream', 'latin1')]));
    const cs = `q ${iw} 0 0 ${ih} ${M} ${M} cm /Im0 Do Q`;
    const ct = obj(Buffer.from(`<< /Length ${cs.length} >>\nstream\n${cs}\nendstream`, 'latin1'));
    kids.push(obj(Buffer.from(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${+(iw + 2 * M).toFixed(2)} ${+(ih + 2 * M).toFixed(2)}] /Resources << /XObject << /Im0 ${im} 0 R >> >> /Contents ${ct} 0 R >>`, 'latin1')));
  }
  objs[0] = Buffer.from('<< /Type /Catalog /Pages 2 0 R >>', 'latin1');
  objs[1] = Buffer.from(`<< /Type /Pages /Kids [${kids.map(k => k + ' 0 R').join(' ')}] /Count ${kids.length} >>`, 'latin1');
  const out = [Buffer.from('%PDF-1.4\n%\xe2\xe3\xcf\xd3\n', 'latin1')], off = []; let pos = out[0].length;
  objs.forEach((b, i) => { off.push(pos); const c = Buffer.concat([Buffer.from(`${i + 1} 0 obj\n`, 'latin1'), b, Buffer.from('\nendobj\n', 'latin1')]); out.push(c); pos += c.length; });
  const xref = `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n` + off.map(o => String(o).padStart(10, '0') + ' 00000 n \n').join('') + `trailer\n<< /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${pos}\n%%EOF\n`;
  out.push(Buffer.from(xref, 'latin1'));
  return Buffer.concat(out);
}
const urSmall = job => ({ ...job, s: (job.s || []).map(g => g && g.i != null && Number(g.px) >= 26 && Number(g.px) <= 120 ? { ...g, px: Math.max(24, Math.round(Number(g.px) * 0.8)) } : g) });   // nt-parchi compactJobs jaisa
async function parchiOut(bill, kind, n, o, tag, PP, log) {   // -> {im} | {doc, pages} | {err}
  if (process.platform !== 'win32') return { err: 'sirf Windows' };
  if (!TD || !TD.renderOut) return { err: 'th-drv purana' };
  if (!URN || !URN.toJob) return { err: 'urdu-names nahi' };
  try { fs.mkdirSync(TMP, { recursive: true }); } catch {}
  const base = path.join(TMP, 'pp-' + String(tag).replace(/[^A-Za-z0-9]/g, '') + '-' + Date.now() + '-');
  let L = [];
  try {
    const text = PP.parchiText(bill, { kind, n, changes: o.changes || null, minNafa: o.minNafa, wa: 1 });
    const r = await TD.renderOut([urSmall(URN.toJob(text, { dots: 512 }))], base, { maxH: PDF_H, oneMax: ONE_MAX, q: 88 });
    if (r instanceof Error) return { err: r.message };
    L = r;
    if (L.length === 1 && L[0].k === 'J') { const b = fs.readFileSync(L[0].f); return b.length <= 850000 ? { im: b } : { err: 'tasveer bohat bari' }; }
    const parts = L.filter(z => z.k === 'B').map(z => ({ buf: fs.readFileSync(z.f), w: z.w, h: z.h }));
    if (!parts.length) return { err: 'hisse nahi bane' };
    const pdf = pdfB1(parts);
    return pdf.length <= 900000 ? { doc: pdf, pages: parts.length } : { err: 'PDF bohat bari' };
  } catch (e) { return { err: e.message }; }
  finally { for (const z of L) { try { fs.unlinkSync(z.f); } catch {} } }
}
const normPh = v => { let d = String(v || '').replace(/\D/g, ''); if (d.startsWith('0092')) d = d.slice(4); else if (d.startsWith('92') && d.length === 12) d = d.slice(2); if (d.length === 10 && d[0] === '3') d = '0' + d; return /^03\d{9}$/.test(d) ? d : ''; };
module.exports = function make({ biz, log = () => {}, PP }) {
  const BA = biz.collection('blueAccess'), Q = biz.collection('waOut');
  let cfg = { on: false, g: '', gn: '', rt: false, mk: true }, day = '', cnt = 0, malikNo = '';
  try { BA.doc('purWa').onSnapshot(s => { const d = (s.exists && s.data()) || {}; cfg = { on: d.on !== false && grpOk(d.g), g: grpOk(d.g) ? String(d.g) : '', gn: String(d.gn || '').slice(0, 60), rt: d.rt === true, mk: d.mk !== false }; }, e => log('⚠️ purWa: ' + e.message)); } catch (e) { log('⚠️ purWa: ' + e.message); }
  try { BA.doc('waParchi').onSnapshot(s => { const d = (s.exists && s.data()) || {}; malikNo = Array.isArray(d.prFrom) ? normPh(d.prFrom[0]) : ''; }, e => log('⚠️ purWa number: ' + e.message)); } catch {}
  const st = x => BA.doc('purWaSt').set({ ...x, at: Date.now(), v: VER }, { merge: true }).catch(() => {});
  const put = (id, x) => Q.doc(id).create({ st: 'new', at: Date.now(), eid: id, kind: 'pur', ...x }).then(() => true).catch(e => { if (!/already exists|ALREADY_EXISTS/i.test(String(e.message || e))) log('⚠️ waOut ' + id + ': ' + e.message); return false; });
  // v1.2: 📸 malik ko tasveer — parchi / group ka intezar nahi karwati (alag chalti hai)
  async function toMalik(bill, kind, n, rows, o) {
    try {
      if (!malikNo) { log('📸 purchase tasveer: malik ka number (WhatsApp setting) nahi mila'); st({ mke: 'malik ka number nahi mila' }); return; }
      const bid = Number(bill.id) || String(bill.no).replace(/\D/g, ''), nn = Math.max(1, Number(n) || 1), no = String(bill.no || '').replace(/^0+/, '') || bill.id;
      const cap = [`🛒 *Purchase bill #${no}*${kind === 'badla' ? ` — BADLA HUA (${nn})` : ''}`, `🏭 ${bill.party || '—'}`, `📦 ${rows.length} item · ${kulOf(bill, PP)}`, `💰 NET Rs ${PP.money(bill.net)}`, ...(PP.wLine && PP.wLine(bill) ? ['🏷 ' + PP.wLine(bill)] : [])].join('\n');   // v1.3: wholesale % (sirf malik ki tasveer)
      const base = { to: malikNo, nm: 'Malik', kind: 'rem', pu: Number(bill.id) || 0 }, fn = `Purchase-${String(bill.no || bill.id).replace(/[^A-Za-z0-9]/g, '')}.pdf`;
      // v1.5: 🎨 pehle RANGEEN tasveer (khareed + bechna + nafa %)
      const cimgs = await imgsOf(purSpec(bill, kind, nn, PP, o || {}), 'c' + bid, log, 'pur');
      if (cimgs.length) {
        let k = 0, dup = 0;
        for (let i = 0; i < cimgs.length; i++) { const id = `rp-pm-${bid}-${nn}-${i + 1}`; if (await put(id, { ...base, at: Date.now() + i, im: cimgs[i], txt: i ? `🛒 Purchase #${no} — safha ${i + 1}/${cimgs.length}` : cap })) k++; else dup++; }
        if (k) { log(`🛒🎨 purchase #${bill.no} (${kind}) ki rangeen tasveer malik ko — ${cimgs.length} safha`); st({ mk: 'rangeen', mkNo: String(bill.no || ''), mkAt: Date.now(), mke: '' }); }
        if (k || dup) return;
      }
      await new Promise(r => setTimeout(r, 4000));   // v1.4: pehle thermal parchi chhape (wohi th-drv qatar)
      const pr = await parchiOut(bill, kind, nn, o || {}, bid, PP, log);
      if (pr.im && await put(`rp-pm-${bid}-${nn}-1`, { ...base, im: pr.im, txt: cap })) { log(`🛒📸 purchase #${bill.no} (${kind}) ki parchi (tasveer) malik ko`); st({ mk: 'tasveer', mkNo: String(bill.no || ''), mkAt: Date.now(), mke: '' }); return; }
      if (pr.doc && await put(`rp-pm-${bid}-${nn}-1`, { ...base, doc: pr.doc, fn, txt: cap + `\n📄 Lambi parchi — PDF (${pr.pages} safhe)` })) { log(`🛒📄 purchase #${bill.no} (${kind}) ki lambi parchi PDF malik ko — ${pr.pages} safhe`); st({ mk: 'pdf', mkNo: String(bill.no || ''), mkAt: Date.now(), mke: '' }); return; }
      if (pr.im || pr.doc) return;   // pehle ja chuki (dohra nahi)
      log('📸 purchase ki rangeen + parchi wali tasveer nahi bani: ' + pr.err + ' — PDF');
      if (await put(`rp-pm-${bid}-${nn}-1`, { ...base, doc: pdfOf(bill, kind, nn, rows, true, PP, o.changes), fn, txt: cap + '\n(tasveer nahi bani — PDF)' })) { log(`🛒📄 purchase #${bill.no}: tasveer nahi bani — PDF malik ko`); st({ mk: 'pdf', mkNo: String(bill.no || ''), mkAt: Date.now(), mke: 'tasveer nahi bani — PDF gayi' }); }
    } catch (e) { log('⚠️ purchase tasveer: ' + e.message); st({ mke: String(e.message || e).slice(0, 120) }); }
  }
  async function onBill(bill, kind, n, o = {}) {
    if (!bill || !Array.isArray(bill.lines) || !bill.lines.length || !PP) return false;
    const grp = cfg.on && !!cfg.g;
    if (!grp && !cfg.mk) return false;
    try {
      const minNafa = Number(o.minNafa) >= 0 ? Number(o.minNafa) : 3; PP.analyse(bill, minNafa);
      const rows = PP.itemRows(bill, minNafa), rt = cfg.rt === true;
      if (cfg.mk) toMalik(bill, kind, n, rows, o);
      if (!grp) return true;
      const id = `pu-${Number(bill.id) || String(bill.no).replace(/\D/g, '')}-${Math.max(1, Number(n) || 1)}`;
      const ok = await put(id, { grp: cfg.g, nm: cfg.gn || 'Group', doc: pdfOf(bill, kind, n, rows, rt, PP, o.changes), fn: `Purchase-${String(bill.no || bill.id).replace(/[^A-Za-z0-9]/g, '')}.pdf`, txt: capOf(bill, kind, n, rows, rt, PP), pu: Number(bill.id) || 0 });
      if (ok) { const d = dayOf(Date.now()); if (d !== day) { day = d; cnt = 0; } cnt++; log(`🛒📲 purchase #${bill.no} (${kind}) group "${cfg.gn || cfg.g}" mein — ${rows.length} item`); st({ no: String(bill.no || ''), kind, n: cnt, d: day, err: '' }); }
      return ok;
    } catch (e) { log('⚠️ purchase WhatsApp: ' + e.message); st({ err: String(e.message || e).slice(0, 120) }); return false; }
  }
  async function onGone(info, cancel) {
    if (!info || !info.id) return false;
    const no0 = String(info.no || '').replace(/^0+/, '') || info.id;
    if (cfg.mk && malikNo) { try { const wm = await Q.doc(`rp-pm-${Number(info.id)}-1-1`).get(); if (wm.exists) await put(`rp-pmx-${Number(info.id)}`, { to: malikNo, nm: 'Malik', kind: 'rem', txt: `⛔ *Purchase bill #${no0}* ${cancel ? 'CANCEL ho gaya' : 'POS se MITA diya gaya'}\n🏭 ${info.party || '—'} · ${Number(info.items) || 0} item · Rs ${PP.money(info.net || 0)}` }); } catch (e) { log('⚠️ purchase tasveer (mita): ' + e.message); } }
    if (!cfg.on || !cfg.g) return false;
    try {
      const was = await Q.doc(`pu-${Number(info.id)}-1`).get(); if (!was.exists) return false;   // sirf jis bill ki PDF group mein gayi thi
      const no = String(info.no || '').replace(/^0+/, '') || info.id;
      return await put(`pux-${Number(info.id)}`, { grp: cfg.g, nm: cfg.gn || 'Group', txt: `⛔ *Purchase bill #${no}* ${cancel ? 'CANCEL ho gaya' : 'POS se MITA diya gaya'}\n🏭 ${info.party || '—'} · ${Number(info.items) || 0} item${cfg.rt ? ` · Rs ${PP.money(info.net || 0)}` : ''}` });
    } catch (e) { log('⚠️ purchase WhatsApp (mita): ' + e.message); return false; }
  }
  return { onBill, onGone, VER, get cfg() { return cfg; } };
};
module.exports._t = { pdfOf, capOf, kulOf, grpOk, imgSpec, qShort, normPh, purSpec };
