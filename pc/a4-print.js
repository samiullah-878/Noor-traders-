// 2026-12-12 (v1.13): job k 'pdf' (WhatsApp se aayi PDF ka safha) bhi 2-up mein nahi jorta — har safha apne poore A4 par, tarteeb se.
// 2026-12-02: th-drv v1.2 (transfer note ki table qatar) + urdu-names v1.9 + nt-parchi v1.4 — yeh file sirf dobara shuru ke liye chhui (shared module badla).
// 2026-12-02 (v2.430.0): th-drv v1.3 (purchase parchi ki table qatar PRow) + urdu-names v2.0 + nt-parchi v1.5 — yeh file sirf dobara shuru ke liye chhui (shared module badla).
// =========================================================
//  a4-print.js  v1.11 (2026-12-01 shaam, malik: 'A4 printer ka dekhna · log mein chal kyun nahi raha'): 2:16 PM internet toota, a4Jobs ka listener
//    'Exceeded maximum number of retries' de kar HAMESHA ke liye chup ho gaya (script zinda dikhti rahi, doctor ne dobara nahi chalaya) -> 4:38 + 5:26 ki
//    WhatsApp parchi kabhi nahi chhapi. Ab: listener (a4Jobs / a4 setting) toote = jo print chal raha ho us ke baad script band -> bat 30 s mein dobara;
//    saath har 30 s 'new' jobs ki khud jaanch (poll) — listener chup ho tab bhi koi print na ruke.
//  a4-print.js  v1.10 (2026-12-01 malik: 'hazri cards ka auto print'): job k 'card' (Hazri cards ka safha) KABHI 2-up mein jora nahi jata (cfg.up 2 = card adhe naap ke ho jate) — har card safha apne poore A4 par.
// 2026-11-30 shaam: th-drv v1.1 (thermal parchi ki likhai moti, Epson jaisi) — yeh service dobara shuru ho taake nayi th-drv lage.
//  a4-print.js  v1.9 (2026-11-30): 🖨 thermal Epson driver wala = parchi th-drv.js se tasveer ban kar driver se (RAW nahi) ·
//  a4-print.js  v1.7 (2026-11-17 malik: 'abhi tak print nahi hua — taiz treen kar do · spooler ka issue na aaye'): aakhri chalne wala printer
//                 a4-last.json mein yaad + app ka chuna IP (cfg.prIp) bhi dhoondne mein · printer na mile aur A4 baqi ho = har 30 s SIRF yaad wale IP par
//                 seedha IPP sawal (Windows / spooler ko KABHI nahi chhoota — Get-Printer / Add-Printer purane waqt par hi) · shuru mein pehle yaad wala IP (poore
//                 WiFi ki talaash ka intezar nahi).
//              · v1.2 (2026-11-03 bug safai: 🧾 thermal A4 ke peeche nahi rukti (HP na mile tab bhi) · A4 jo 30 min printer na mile = 'old' (app par 🖨 Dobara) ·
//                 restart par 🧪 test page dobara nahi · chhapte waqt printer badle to bhi wahi printer (cur ki jagah pr))
//              · v1.1 (2026-11-03 raat: malik — "ALEHDA screen · sirf us screen ki tasveer · phone number tasveer par · THERMAL par bhi option":
//                 job.to 'th' = TM-T88IV parchi (NOOR TRADERS + tasveer (photo-print) + number BARA + waqt) · 'a4' = pehle jaisa (number app tasveer ki neeche patti mein likhti hai))
//              · v1.0 (2026-11-03) — 🖨 APP KI TASVEER → HP (WiFi) printer par A4
//  Malik: "printer apps ke saath connect karna hai — hum apps mein kisi saman ki pic add karein to us ka auto print nikle"
//         · printer = WiFi HP · "jo picture upload karein" (sab tasveerein).
//
//  App (kisi bhi phone / PC) tasveer lagate hi: a4Img/<id> {img JPEG data-URL} + a4Jobs/<id> {k qism, t naam, th chhoti, status 'new', copies}
//  Ye script (server PC):
//    • printer khud dhoondti hai — (1) WiFi par IPP (port 631) wale printer (apne /24 jaal mein + malik ka likha IP), (2) Windows mein lage printer.
//      Malik app mein chunta hai (blueAccess/a4.pr); na chuna ho to HP wala khud.
//    • har naya job: IPP par seedha JPEG (A4 · fit) — printer JPEG na le to PDF (A4 safha, hum banate hain) — wo bhi na le to
//      Windows mein printer khud jorti hai (Add-Printer -IppURL) aur Windows (System.Drawing) se chhapti hai. Windows printer chuna ho to seedha Windows.
//    • 2 tasveer ek page (cfg.up 2): PDF / Windows raaste par do job ek safhe par (15 sec doosri ka intezar).
//    • haalat (kaghaz khatam / ink kam / band) + printers ki list → blueAccess/a4Pc (app mein chips).
//    • 30 min purana job = 'old' (khud nahi chhapta — malik 🖨 Dobara) · ghante mein cfg.max (40) se zyada = 'hold' (malik ✓) · 7 din purane job + tasveer mita.
//  AI NAHI. POS / khata mein KUCH nahi likhti. Lock 47839. Chalana: a4-print-auto.bat (doctor). Log: a4-print-log.txt
// =========================================================
const fs = require('fs');
const os = require('os');
const net = require('net');
const http = require('http');
const https = require('https');
const path = require('path');
const { execFile } = require('child_process');
const DIR = __dirname, BUSINESS_ID = 'noor-traders', LOCK_PORT = 47839, VER = '1.13';
let TH_PRINTER = (() => { try { return require('./thermal-name.js').name(); } catch (e) { return 'TM-T88IV'; } })();   // dukan ka thermal (pos-khata-sync wala naam)
// 2026-12-01: printer ka naam har minute taza (thermal-name v1.5 quick) — 1 Dec: PC restart par printer dobara laga, naam '(1)' bana phir wapas, script purane naam par 'printer nahi mila' kehti rahi
setInterval(() => { try { const n = require('./thermal-name.js').quick(TH_PRINTER); if (n && n !== TH_PRINTER) { try { log('🖨 thermal printer ka naam badla: ' + TH_PRINTER + ' -> ' + n); } catch {} TH_PRINTER = n; } } catch {} }, 60000);
const OLD_MS = 30 * 60000, KEEP_MS = 7 * 864e5, SCAN_EVERY = 10 * 60000, ST_EVERY = 60000, BEAT = 5 * 60000;
const log = (...a) => console.log(`[${new Date().toLocaleTimeString()}]`, ...a);

// ---------- IPP (printer ki zubaan) ----------
const VT = { integer: 0x21, boolean: 0x22, enum: 0x23, text: 0x41, name: 0x42, keyword: 0x44, uri: 0x45, charset: 0x47, lang: 0x48, mime: 0x49 };
function ippEncode(op, reqId, groups, data) {
  const parts = [Buffer.from([2, 0, (op >> 8) & 255, op & 255, (reqId >>> 24) & 255, (reqId >> 16) & 255, (reqId >> 8) & 255, reqId & 255])];
  for (const [tag, attrs] of groups) {
    parts.push(Buffer.from([tag]));
    for (const [vt, name, vals] of attrs) (Array.isArray(vals) ? vals : [vals]).forEach((v, i) => {
      const nm = Buffer.from(i ? '' : name, 'utf8');
      let vb; if (vt === VT.integer || vt === VT.enum) { vb = Buffer.alloc(4); vb.writeInt32BE(Number(v) || 0); } else if (vt === VT.boolean) vb = Buffer.from([v ? 1 : 0]); else vb = Buffer.from(String(v), 'utf8');
      const h = Buffer.alloc(3); h[0] = vt; h.writeUInt16BE(nm.length, 1); const l = Buffer.alloc(2); l.writeUInt16BE(vb.length);
      parts.push(h, nm, l, vb);
    });
  }
  parts.push(Buffer.from([0x03])); if (data) parts.push(data);
  return Buffer.concat(parts);
}
function ippDecode(buf) {
  if (!buf || buf.length < 8) throw Error('IPP jawab khali');
  const r = { status: buf.readUInt16BE(2), id: buf.readUInt32BE(4), attrs: {} };
  let i = 8, last = null, depth = 0;
  while (i < buf.length) {
    const tag = buf[i++]; if (tag === 0x03) break;
    if (tag < 0x10) { last = null; continue; }   // nayi group
    if (i + 2 > buf.length) break; const nl = buf.readUInt16BE(i); i += 2; const name = buf.toString('utf8', i, i + nl); i += nl;
    if (i + 2 > buf.length) break; const vl = buf.readUInt16BE(i); i += 2; const v = buf.subarray(i, i + vl); i += vl;
    if (tag === 0x37) { if (depth > 0) depth--; continue; }   // collection khatam
    if (depth > 0) { if (tag === 0x34) depth++; continue; }   // collection ke andar — chhor do
    let val;
    if (tag === 0x34) { depth = 1; val = '{}'; }
    else if ((tag === 0x21 || tag === 0x23) && vl === 4) val = v.readInt32BE(0);
    else if (tag === 0x22) val = !!v[0];
    else if (tag === 0x33 && vl === 8) val = [v.readInt32BE(0), v.readInt32BE(4)];
    else if (tag >= 0x10 && tag < 0x20) val = null;
    else if (tag === 0x31 || tag === 0x32) val = '';
    else val = v.toString('utf8');
    if (nl) { last = name; r.attrs[name] = [val]; } else if (last) r.attrs[last].push(val);
  }
  return r;
}
function ippPost(p, body, ms = 25000) {
  return new Promise((res, rej) => {
    const mod = p.tls ? https : http;
    const rq = mod.request({ host: p.ip, port: p.port || 631, path: p.path || '/ipp/print', method: 'POST', timeout: ms, rejectUnauthorized: false,
      headers: { 'Content-Type': 'application/ipp', 'Content-Length': body.length } }, rs => {
      const ch = []; rs.on('data', c => ch.push(c)); rs.on('end', () => {
        if (rs.statusCode === 426 && !p.tls) { ippPost({ ...p, tls: true }, body, ms).then(x => { p.tls = true; res(x); }, rej); return; }   // printer TLS maange
        if (rs.statusCode !== 200) { rej(Error('HTTP ' + rs.statusCode)); return; }
        try { res(ippDecode(Buffer.concat(ch))); } catch (e) { rej(e); }
      });
    });
    rq.on('timeout', () => rq.destroy(Error('printer jawab nahi de raha (timeout)')));
    rq.on('error', rej);
    rq.end(body);
  });
}
const uriOf = p => `${p.tls ? 'ipps' : 'ipp'}://${p.ip}:${p.port || 631}${p.path || '/ipp/print'}`;
const opAttrs = p => [[VT.charset, 'attributes-charset', 'utf-8'], [VT.lang, 'attributes-natural-language', 'en'], [VT.uri, 'printer-uri', uriOf(p)], [VT.name, 'requesting-user-name', 'Blue Khata']];
const WANT = ['printer-make-and-model', 'printer-name', 'printer-info', 'printer-uuid', 'printer-state', 'printer-state-reasons', 'printer-is-accepting-jobs', 'document-format-supported',
  'media-supported', 'media-ready', 'print-scaling-supported', 'copies-supported', 'marker-names', 'marker-levels', 'marker-colors', 'marker-types'];
let reqN = 1;
async function ippAttrs(p, ms) {
  const r = await ippPost(p, ippEncode(0x000B, reqN++, [[0x01, [...opAttrs(p), [VT.keyword, 'requested-attributes', WANT]]]]), ms);
  if (r.status >= 0x0100) throw Error('IPP status 0x' + r.status.toString(16));
  return r.attrs;
}
// fmt: 'image/jpeg' | 'application/pdf'
async function ippPrint(p, data, fmt, o = {}) {
  const A = p.a || {}, job = [];
  const cp = Math.max(1, Math.min(5, Number(o.copies) || 1));
  if (cp > 1) job.push([VT.integer, 'copies', cp]);
  // v1.6 (8 Nov, malik: "button dabna parta hai"): WiFi (IPP) par bhi kaghaz ZABARDASTI A4 nahi — printer ka apna default (tray Letter / koi bhi ho to HP
  //   "Continue" ka intezar karta tha, batti blink, button dabao to chhapta). Windows wale raaste par v1.3 mein pehle hi hata diya tha. Sirf cfg.a4Force par purana.
  const media = o.a4Force ? (A['media-supported'] || []).find(m => /iso_a4_210x297mm/i.test(String(m))) : '';
  if (media) job.push([VT.keyword, 'media', media]);
  const sc = A['print-scaling-supported'] || [];
  if (sc.includes('fit')) job.push([VT.keyword, 'print-scaling', 'fit']); else if (sc.includes('auto-fit')) job.push([VT.keyword, 'print-scaling', 'auto-fit']);
  const groups = [[0x01, [...opAttrs(p), [VT.name, 'job-name', String(o.name || 'Blue Khata').slice(0, 60)], [VT.mime, 'document-format', fmt]]]];
  if (job.length) groups.push([0x02, job]);
  const r = await ippPost(p, ippEncode(0x0002, reqN++, groups, data), 120000);
  if (r.status >= 0x0100) { const e = Error(ippErr(r.status)); e.ipp = r.status; throw e; }
  return r;
}
const ippErr = s => s === 0x040A ? 'printer yeh shakal (format) nahi leta' : s === 0x0507 ? 'printer abhi kaam nahi le raha (ruka / band)' : s === 0x0505 ? 'printer ki memory bhari' : s === 0x0506 ? 'printer ruka hua' : 'printer ne mana kiya (0x' + s.toString(16) + ')';

// ---------- JPEG naap + A4 PDF (printer JPEG na le to) ----------
function jpegSize(b) {
  let i = 2; if (!b || b[0] !== 0xFF || b[1] !== 0xD8) return null;
  while (i + 9 < b.length) {
    if (b[i] !== 0xFF) { i++; continue; }
    const m = b[i + 1]; if (m === 0xD8 || m === 0x01 || (m >= 0xD0 && m <= 0xD7)) { i += 2; continue; }
    const len = b.readUInt16BE(i + 2);
    if ((m >= 0xC0 && m <= 0xC3) || (m >= 0xC5 && m <= 0xC7) || (m >= 0xC9 && m <= 0xCB) || (m >= 0xCD && m <= 0xCF)) return { h: b.readUInt16BE(i + 5), w: b.readUInt16BE(i + 7), c: b[i + 9] };
    i += 2 + len;
  }
  return null;
}
// imgs: [Buffer jpeg] · up 2 = ek safhe par do (upar / neeche) · tasveer ghoom kar badi jagah le (90°)
function pdfOf(imgs, up = 1) {
  const W = 595.28, H = 841.89, M = 18, G = 12, f = n => (Math.round(n * 100) / 100).toString();
  const per = up === 2 ? 2 : 1, pages = [];
  for (let i = 0; i < imgs.length; i += per) pages.push(imgs.slice(i, i + per));
  const objs = [], add = s => { objs.push(s); return objs.length; };
  const cat = add(null), pagesId = add(null), kids = [];
  for (const pg of pages) {
    const areas = pg.length === 2 || per === 2 ? [[M, H / 2 + G / 2, W - 2 * M, H / 2 - M - G / 2], [M, M, W - 2 * M, H / 2 - M - G / 2]] : [[M, M, W - 2 * M, H - 2 * M]];
    let cs = '', xo = '';
    pg.forEach((b, j) => {
      const sz = jpegSize(b) || { w: 1000, h: 1000, c: 3 };
      const im = add({ img: b, w: sz.w, h: sz.h, c: sz.c === 1 ? '/DeviceGray' : sz.c === 4 ? '/DeviceCMYK' : '/DeviceRGB' });
      const [ax, ay, aw, ah] = areas[j], rot = (aw > ah) !== (sz.w > sz.h) && Math.abs(sz.w - sz.h) > 8;
      if (!rot) { const k = Math.min(aw / sz.w, ah / sz.h), dw = sz.w * k, dh = sz.h * k; cs += `q ${f(dw)} 0 0 ${f(dh)} ${f(ax + (aw - dw) / 2)} ${f(ay + (ah - dh) / 2)} cm /I${j} Do Q\n`; }
      else { const k = Math.min(aw / sz.h, ah / sz.w), dw = sz.h * k, dh = sz.w * k, x0 = ax + (aw - dw) / 2, y0 = ay + (ah - dh) / 2; cs += `q 0 ${f(dh)} ${f(-dw)} 0 ${f(x0 + dw)} ${f(y0)} cm /I${j} Do Q\n`; }
      xo += `/I${j} ${im} 0 R `;
    });
    const content = add({ stream: Buffer.from(cs, 'latin1') });
    kids.push(add(`<< /Type /Page /Parent ${pagesId} 0 R /MediaBox [0 0 ${f(W)} ${f(H)}] /Resources << /XObject << ${xo}>> >> /Contents ${content} 0 R >>`));
  }
  objs[cat - 1] = `<< /Type /Catalog /Pages ${pagesId} 0 R >>`;
  objs[pagesId - 1] = `<< /Type /Pages /Kids [${kids.map(k => k + ' 0 R').join(' ')}] /Count ${kids.length} >>`;
  const out = [Buffer.from('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n', 'latin1')], offs = []; let pos = out[0].length;
  objs.forEach((o, i) => {
    let b;
    if (o && o.img) b = Buffer.concat([Buffer.from(`${i + 1} 0 obj\n<< /Type /XObject /Subtype /Image /Width ${o.w} /Height ${o.h} /ColorSpace ${o.c} /BitsPerComponent 8 /Filter /DCTDecode /Length ${o.img.length} >>\nstream\n`, 'latin1'), o.img, Buffer.from('\nendstream\nendobj\n', 'latin1')]);
    else if (o && o.stream) b = Buffer.concat([Buffer.from(`${i + 1} 0 obj\n<< /Length ${o.stream.length} >>\nstream\n`, 'latin1'), o.stream, Buffer.from('endstream\nendobj\n', 'latin1')]);
    else b = Buffer.from(`${i + 1} 0 obj\n${o}\nendobj\n`, 'latin1');
    offs.push(pos); out.push(b); pos += b.length;
  });
  const xref = `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n${offs.map(o => String(o).padStart(10, '0') + ' 00000 n \n').join('')}trailer\n<< /Size ${objs.length + 1} /Root ${cat} 0 R >>\nstartxref\n${pos}\n%%EOF\n`;
  out.push(Buffer.from(xref, 'latin1'));
  return Buffer.concat(out);
}

// ---------- printer ki haalat (Roman Urdu) ----------
function stateOf(A) {
  if (!A) return { k: 'bad', t: '✕ Printer jawab nahi de raha (band / WiFi se bahar?)' };
  const s = Number((A['printer-state'] || [])[0]) || 3, R = (A['printer-state-reasons'] || []).map(String).filter(r => r && r !== 'none');
  const has = re => R.some(r => re.test(r)), ink = [];
  const nm = A['marker-names'] || [], lv = A['marker-levels'] || [], co = A['marker-colors'] || [];
  for (let i = 0; i < Math.min(nm.length, lv.length, 8); i++) ink.push({ n: String(nm[i] || '').slice(0, 40), l: Number(lv[i]), c: String(co[i] || '').slice(0, 20) });
  let k = 'ok', t = '✅ Tayyar';
  if (has(/media-empty|media-needed/)) { k = 'bad'; t = '⚠️ Kaghaz khatam — tray mein A4 daalein'; }
  else if (has(/media-jam/)) { k = 'bad'; t = '⚠️ Kaghaz phans gaya'; }
  else if (has(/door-open|cover-open/)) { k = 'bad'; t = '⚠️ Printer ka dhakkan khula'; }
  else if (has(/marker-supply-empty|toner-empty/)) { k = 'bad'; t = '⚠️ Ink / toner khatam'; }
  else if (has(/offline|shutdown|stopped-partly/) || s === 5) { k = 'bad'; t = '✕ Printer ruka / band'; }
  else if (has(/marker-supply-low|toner-low|ink-low/) || ink.some(x => x.l >= 0 && x.l <= 10)) { k = 'warn'; t = '🟡 Ink kam — jaldi badlein'; }
  else if (s === 4) { k = 'ok'; t = '🖨 Chhap raha hai'; }
  return { k, t, ink };
}

// ---------- WiFi par printer dhoondna ----------
function lanHosts(extra = []) {
  const subs = new Set(), mine = new Set();
  for (const list of Object.values(os.networkInterfaces())) for (const a of list || []) {
    if (a.family !== 'IPv4' && a.family !== 4) continue; if (a.internal) continue;
    if (!/^(10|192\.168|172\.(1[6-9]|2\d|3[01]))\./.test(a.address)) continue;
    mine.add(a.address); subs.add(a.address.split('.').slice(0, 3).join('.'));
  }
  const out = []; for (const x of extra) if (/^\d{1,3}(\.\d{1,3}){3}$/.test(String(x).trim())) out.push(String(x).trim());
  for (const s of subs) for (let i = 1; i < 255; i++) { const h = s + '.' + i; if (!mine.has(h) && !out.includes(h)) out.push(h); }
  return out;
}
function probe(host, port, ms) {
  return new Promise(res => { const s = net.connect({ host, port }); let done = false; const end = ok => { if (done) return; done = true; try { s.destroy(); } catch {} res(ok); };
    s.setTimeout(ms, () => end(false)); s.on('connect', () => end(true)); s.on('error', () => end(false)); });
}
async function poolMap(arr, n, fn) { const out = new Array(arr.length); let i = 0; await Promise.all(Array.from({ length: Math.min(n, arr.length) }, async () => { while (i < arr.length) { const j = i++; out[j] = await fn(arr[j]); } })); return out; }
const PATHS = ['/ipp/print', '/ipp/printer', '/ipp', '/'];
async function describeIpp(ip, port = 631) {
  for (const pth of PATHS) {
    const p = { ip, port, path: pth };
    try { const A = await ippAttrs(p, 6000); const name = String((A['printer-make-and-model'] || A['printer-info'] || A['printer-name'] || ['Printer'])[0] || 'Printer').trim();
      const uuid = String((A['printer-uuid'] || [''])[0] || '').replace(/^urn:uuid:/i, '');
      return { id: 'ipp:' + (uuid || ip), how: 'ipp', name: name.slice(0, 60), ip, port, path: pth, tls: !!p.tls, a: A, fmt: (A['document-format-supported'] || []).map(String) };
    } catch (e) { if (/ECONNREFUSED|EHOSTUNREACH|ETIMEDOUT/i.test(String(e.code || e.message))) break; }
  }
  return null;
}
async function scanIpp(extra) {
  const hosts = lanHosts(extra), t0 = Date.now();
  const open = (await poolMap(hosts, 96, async h => (await probe(h, 631, 450)) ? h : null)).filter(Boolean);
  const found = (await poolMap(open, 6, h => describeIpp(h))).filter(Boolean);
  log(`🔎 WiFi par ${hosts.length} jagah dekhi · 631 khula ${open.length} · printer ${found.length} (${Date.now() - t0} ms)`);
  return found;
}

// ---------- Windows (PowerShell) ----------
const PS_LIST = `$ErrorActionPreference = 'SilentlyContinue'
$ports = @{}
foreach ($x in @(Get-PrinterPort)) { $ports[[string]$x.Name] = [string]$x.PrinterHostAddress }
$out = @()
foreach ($x in @(Get-Printer)) { $out += [pscustomobject]@{ n = [string]$x.Name; d = [string]$x.DriverName; port = [string]$x.PortName; ip = [string]$ports[[string]$x.PortName]; st = [string]$x.PrinterStatus } }
ConvertTo-Json -Compress -InputObject @($out)
`;
const PS_PRINT = `param([string]$Printer, [string]$Files, [int]$Copies = 1, [int]$Up = 1, [string]$Heads = 'H:')
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing
$imgs = New-Object System.Collections.ArrayList
foreach ($f in ($Files -split '\\|')) {
  if (-not $f) { continue }
  $im = [System.Drawing.Image]::FromFile($f)
  try {
    $o = [int]$im.GetPropertyItem(274).Value[0]
    if ($o -eq 3) { $im.RotateFlip([System.Drawing.RotateFlipType]::Rotate180FlipNone) }
    elseif ($o -eq 6) { $im.RotateFlip([System.Drawing.RotateFlipType]::Rotate90FlipNone) }
    elseif ($o -eq 8) { $im.RotateFlip([System.Drawing.RotateFlipType]::Rotate270FlipNone) }
  } catch {}
  [void]$imgs.Add($im)
}
if ($imgs.Count -eq 0) { Write-Output 'ERR:tasveer nahi mili'; exit 2 }
$hds = @(); if ($Heads.Length -gt 2) { $hds = @($Heads.Substring(2) -split '\\|') }
$pd = New-Object System.Drawing.Printing.PrintDocument
$pd.PrinterSettings.PrinterName = $Printer
if (-not $pd.PrinterSettings.IsValid) { Write-Output 'ERR:Windows mein yeh printer nahi mila'; exit 3 }
$def = $pd.PrinterSettings.DefaultPageSettings
$dk = $def.PaperSize.Kind
if ($dk -eq [System.Drawing.Printing.PaperKind]::A4 -or $dk -eq [System.Drawing.Printing.PaperKind]::Letter) { $pd.DefaultPageSettings.PaperSize = $def.PaperSize }
else { foreach ($ps in $pd.PrinterSettings.PaperSizes) { if ($ps.Kind -eq [System.Drawing.Printing.PaperKind]::A4) { $pd.DefaultPageSettings.PaperSize = $ps; break } } }
function IsMan($x) { return ($x -ne $null) -and (($x.Kind -eq [System.Drawing.Printing.PaperSourceKind]::Manual) -or ($x.Kind -eq [System.Drawing.Printing.PaperSourceKind]::ManualFeed) -or ($x.SourceName -match 'manual|priority')) }
if (IsMan $def.PaperSource) { foreach ($s in $pd.PrinterSettings.PaperSources) { if (-not (IsMan $s)) { $pd.DefaultPageSettings.PaperSource = $s; break } } }
else { $pd.DefaultPageSettings.PaperSource = $def.PaperSource }
Write-Output ('INFO ' + $pd.DefaultPageSettings.PaperSize.PaperName + ' | ' + $pd.DefaultPageSettings.PaperSource.SourceName)
if ($pd.DefaultPageSettings.PaperSize.Kind -eq [System.Drawing.Printing.PaperKind]::Letter) { $pd.DefaultPageSettings.Margins = New-Object System.Drawing.Printing.Margins(40, 40, 20, 30) }
else { $pd.DefaultPageSettings.Margins = New-Object System.Drawing.Printing.Margins(20, 20, 20, 20) }
if ($Copies -gt 1) { $pd.PrinterSettings.Copies = [int16]$Copies }
$pd.DocumentName = 'Blue Khata A4'
$pd.PrintController = New-Object System.Drawing.Printing.StandardPrintController
$script:i = 0
function Put($g, $im, $a, $hd) {
  if ($hd) {
    try {
      $f = New-Object System.Drawing.Font('Arial', 13, [System.Drawing.FontStyle]::Bold)
      $sf = New-Object System.Drawing.StringFormat; $sf.Trimming = [System.Drawing.StringTrimming]::EllipsisCharacter; $sf.FormatFlags = [System.Drawing.StringFormatFlags]::NoWrap
      $g.DrawString([string]$hd, $f, [System.Drawing.Brushes]::Black, (New-Object System.Drawing.RectangleF([single]$a.X, [single]$a.Y, [single]$a.Width, [single]26)), $sf)
      $g.DrawLine([System.Drawing.Pens]::Black, [int]$a.X, [int]($a.Y + 28), [int]($a.X + $a.Width), [int]($a.Y + 28))
      $f.Dispose(); $sf.Dispose()
      $a = New-Object System.Drawing.Rectangle([int]$a.X, [int]($a.Y + 34), [int]$a.Width, [int]($a.Height - 34))
    } catch {}
  }
  $use = $im
  if ((($a.Width -gt $a.Height) -ne ($im.Width -gt $im.Height)) -and [math]::Abs($im.Width - $im.Height) -gt 8) { $use = $im.Clone(); $use.RotateFlip([System.Drawing.RotateFlipType]::Rotate90FlipNone) }
  $k = [math]::Min($a.Width / $use.Width, $a.Height / $use.Height)
  $w = [int]($use.Width * $k); $h = [int]($use.Height * $k)
  $g.DrawImage($use, [int]($a.X + ($a.Width - $w) / 2), [int]($a.Y + ($a.Height - $h) / 2), $w, $h)
}
$pd.add_QueryPageSettings({ param($s, $e)
  if ($Up -ne 2 -and $script:i -lt $imgs.Count) { $e.PageSettings.Landscape = ($imgs[$script:i].Width -gt $imgs[$script:i].Height + 8) } })
$pd.add_PrintPage({ param($s, $e)
  $g = $e.Graphics
  $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
  $b = $e.MarginBounds
  if ($Up -eq 2) {
    $h = [int](($b.Height - 12) / 2)
    $top = New-Object System.Drawing.Rectangle($b.X, $b.Y, $b.Width, $h)
    $bot = New-Object System.Drawing.Rectangle($b.X, ($b.Y + $h + 12), $b.Width, $h)
    foreach ($a in @($top, $bot)) { if ($script:i -lt $imgs.Count) { Put $g $imgs[$script:i] $a $hds[$script:i]; $script:i++ } }
  } else { Put $g $imgs[$script:i] $b $hds[$script:i]; $script:i++ }
  $e.HasMorePages = ($script:i -lt $imgs.Count)
})
try { $pd.Print(); Write-Output 'OK' } catch { Write-Output ('ERR:' + $_.Exception.Message); exit 4 } finally { foreach ($im in $imgs) { $im.Dispose() } }
`;
const PS_ADD = `param([string]$Name, [string]$Url)
try { Add-Printer -Name $Name -IppURL $Url -ErrorAction Stop; Write-Output 'OK' } catch { Write-Output ('ERR:' + $_.Exception.Message) }
`;
const PS_TEST = `param([string]$Out, [string]$Line)
Add-Type -AssemblyName System.Drawing
$W = 1654; $H = 2339
$bmp = New-Object System.Drawing.Bitmap($W, $H)
$bmp.SetResolution(200, 200)
$g = [System.Drawing.Graphics]::FromImage($bmp)
$g.Clear([System.Drawing.Color]::White)
$g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
$g.TextRenderingHint = [System.Drawing.Text.TextRenderingHint]::AntiAlias
$navy = [System.Drawing.Color]::FromArgb(34, 59, 109)
$g.DrawRectangle((New-Object System.Drawing.Pen($navy, 6)), 40, 40, ($W - 80), ($H - 80))
$cp = New-Object System.Drawing.Pen([System.Drawing.Color]::Black, 5)
foreach ($c in @(@(60, 60, 1, 1), @(($W - 60), 60, -1, 1), @(60, ($H - 60), 1, -1), @(($W - 60), ($H - 60), -1, -1))) { $g.DrawLine($cp, $c[0], $c[1], ($c[0] + 90 * $c[2]), $c[1]); $g.DrawLine($cp, $c[0], $c[1], $c[0], ($c[1] + 90 * $c[3])) }
$f1 = New-Object System.Drawing.Font('Segoe UI', 64, [System.Drawing.FontStyle]::Bold)
$f2 = New-Object System.Drawing.Font('Segoe UI', 28)
$br = New-Object System.Drawing.SolidBrush($navy)
$g.DrawString('Noor Traders', $f1, $br, 130, 170)
$g.DrawString('Blue Khata - A4 printer test page', $f2, $br, 136, 300)
$g.DrawString($Line, $f2, [System.Drawing.Brushes]::Black, 136, 360)
$g.DrawLine((New-Object System.Drawing.Pen([System.Drawing.Color]::Black, 4)), 136, 560, 923, 560)
$g.DrawString('Yeh lakeer scale se 100 mm honi chahiye', $f2, [System.Drawing.Brushes]::Black, 136, 580)
$cols = @([System.Drawing.Color]::FromArgb(0, 174, 239), [System.Drawing.Color]::FromArgb(236, 0, 140), [System.Drawing.Color]::FromArgb(255, 221, 0), [System.Drawing.Color]::Black)
for ($i = 0; $i -lt 4; $i++) { $g.FillRectangle((New-Object System.Drawing.SolidBrush($cols[$i])), (136 + $i * 260), 760, 220, 220) }
$g.DrawString('Chaaron kone ke nishan poore nazar aayein = A4 theek', $f2, [System.Drawing.Brushes]::Black, 136, 1040)
$bmp.Save($Out, [System.Drawing.Imaging.ImageFormat]::Jpeg)
Write-Output 'OK'
`;
function psFile(name, body) { const f = path.join(DIR, name); try { const want = '﻿' + body; if (!fs.existsSync(f) || fs.readFileSync(f, 'utf8') !== want) fs.writeFileSync(f, want, 'utf8'); } catch {} return f; }
function ps(name, body, args = [], ms = 60000) {
  return new Promise(res => execFile('powershell.exe', ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-File', psFile(name, body), ...args.map(String)], { timeout: ms, windowsHide: true, maxBuffer: 4 << 20 },
    (e, out, er) => res({ ok: !e, out: String(out || '').trim(), err: String(String(er || '').trim() || (e && e.message) || '').trim() })));
}
const SKIP_WIN = /microsoft print to pdf|xps|onenote|fax|send to|adobe pdf|foxit|cutepdf|anydesk|tm-t\d|tm-t88|epson tm|pos-?\d|thermal|receipt|xprinter|tsc |tsc_|zebra|godex|label|barcode|bixolon|rongta|sewoo/i;
async function winList() {
  if (process.platform !== 'win32') return [];
  const r = await ps('a4-list.ps1', PS_LIST, [], 30000); if (!r.ok || !r.out) return [];
  let L = []; try { L = JSON.parse(r.out.slice(r.out.indexOf('['))); } catch { return []; } if (!Array.isArray(L)) L = [L];
  return L.filter(x => x && x.n && !SKIP_WIN.test(x.n + ' ' + x.d)).map(x => ({ id: 'win:' + x.n, how: 'win', name: String(x.n).slice(0, 60), drv: String(x.d || '').slice(0, 60), ip: /^\d{1,3}(\.\d{1,3}){3}$/.test(x.ip || '') ? x.ip : (String(x.port || '').match(/(\d{1,3}(?:\.\d{1,3}){3})/) || [])[1] || '', wst: String(x.st || '') }));
}
let LAST_PI = '';   // v1.3: aakhri Windows print ka kaghaz | tray (app ⚙️ mein — "Manually feed" jaisi ghalti pakarne ke liye)
const PS_Q = `param([string]$Printer, [string]$Mode = 'count', [int]$Old = 0)
$ErrorActionPreference = 'SilentlyContinue'
$j = @(Get-PrintJob -PrinterName $Printer | Where-Object { $_.DocumentName -like 'Blue Khata A4*' })
if ($Old -gt 0) { $lim = (Get-Date).AddSeconds(-$Old); $j = @($j | Where-Object { $_.SubmittedTime -lt $lim }) }
$p = @($j | Where-Object { ([string]$_.JobStatus) -match 'Printing|Spooling' -and ([string]$_.JobStatus) -notmatch 'Error|Offline|Paused|Blocked|Intervention' })
if ($Mode -eq 'clear') { foreach ($x in $j) { Remove-PrintJob -InputObject $x } }
Write-Output ('N:' + $j.Count + ';P:' + $p.Count)
`;
const sleepMs = ms => new Promise(r => setTimeout(r, ms));
async function winQ(name, mode, old) {
  if (process.platform !== 'win32') return { n: -1, p: 0 };
  const r = await ps('a4-q.ps1', PS_Q, [name, mode || 'count', Number(old) || 0], 30000);
  const m = String(r.out || '').match(/N:(\d+);P:(\d+)/); return m ? { n: Number(m[1]), p: Number(m[2]) } : { n: -1, p: 0 };
}
const WAIT_STEPS = [6, 8, 12, 20, 30, 44], WAIT_MORE = [45, 45, 45, 45];
async function winWait(q, sleep, clear) {
  for (const w of WAIT_STEPS) { await sleep(w * 1000); const r = await q(); if (r.n <= 0) return true; }
  for (const w of WAIT_MORE) { const r = await q(); if (r.n <= 0) return true; if (r.p < r.n) break; await sleep(w * 1000); }
  const r = await q(); if (r.n <= 0) return true;
  await clear(); return false;
}
async function winGo(name, files, o = {}) {
  await winQ(name, 'clear', 150).catch(() => {});
  await winPrint(name, files, o);
  const ok = await winWait(() => winQ(name, 'count', 0).catch(() => ({ n: -1, p: 0 })), sleepMs, () => winQ(name, 'clear', 0).catch(() => {}));
  if (!ok) { const e = Error('Printer ne print nahi liya (so gaya / band) — line se hata diya'); e.stuck = 1; throw e; }
  return true;
}
const nzName = x => String(x || '').toLowerCase().replace(/[^a-z0-9]/g, '');
function winPickFor(p, L) {
  const a = nzName(p && p.name);
  let w = (L || []).find(x => x.ip && p.ip && x.ip === p.ip) || (L || []).find(x => /^Blue Khata A4/i.test(x.name) && x.name.includes(String(p.name || '').slice(0, 20)));
  if (!w && a.length >= 8) w = (L || []).find(x => nzName(x.name).includes(a) || (nzName(x.drv).length >= 8 && (a.includes(nzName(x.drv)) || nzName(x.drv).includes(a))));
  return w ? w.name : '';
}
async function winMatch(p) {
  const L = await winList().catch(() => []); const w = winPickFor(p, L); if (w) return w;
  for (const x of L) {
    const h = (String(x.name).match(/^(NPI[0-9A-F]{4,})/i) || [])[1]; if (!h || !p.ip) continue;
    try { const r = await Promise.race([require('dns').promises.lookup(h, { family: 4 }), new Promise(res => setTimeout(() => res(null), 1500))]); if (r && r.address === p.ip) return x.name; } catch (e) {}
  }
  return '';
}
async function winPrint(name, files, o = {}) {
  const hd = 'H:' + (Array.isArray(o.hd) && o.hd.some(Boolean) ? o.hd.map(h => String(h || '').replace(/[|"\r\n]/g, ' ').slice(0, 140)).join('|') : '');   // v1.5: har tasveer ke upar patti (WhatsApp gahak ka number / naam)
  const r = await ps('a4-gdi.ps1', PS_PRINT, [name, files.join('|'), Math.max(1, Math.min(5, Number(o.copies) || 1)), o.up === 2 ? 2 : 1, hd], 180000);
  const lines = r.out.split(/\r?\n/).map(s => s.trim()), info = lines.find(s => s.startsWith('INFO '));
  if (info) { LAST_PI = info.slice(5, 90); log('🖨 ' + name + ' · ' + LAST_PI); }
  if (lines.includes('OK')) return true;
  throw Error(((lines.find(s => s.startsWith('ERR:')) || '').replace(/^ERR:/, '') || r.err || 'Windows print nahi hua').slice(0, 160));
}
// v1.3: 🧼 WhatsApp "print" (job k 'wa') = kaghaz ki photo → scan jaisi saaf (kaghaz safed, syahi gehri) — Windows print tez (safed safha chhota) + toner kam.
// App ki saman wali tasveer (k 'a4') waisi hi. Kuch na bane = asal tasveer. Saaf karna wa-parchi.js ka flatten (wahi qaida). AI NAHI.
const CRC_T = (() => { const t = new Int32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c; } return t; })();
function crc32(buf) { let c = -1; for (let i = 0; i < buf.length; i++) c = CRC_T[(c ^ buf[i]) & 255] ^ (c >>> 8); return (c ^ -1) >>> 0; }
function pngGray(w, h, px) {   // 8-bit grayscale PNG (apna — zlib Node ka)
  const raw = Buffer.alloc((w + 1) * h); for (let y = 0; y < h; y++) { raw[y * (w + 1)] = 0; px.copy ? px.copy(raw, y * (w + 1) + 1, y * w, y * w + w) : raw.set(px.subarray(y * w, y * w + w), y * (w + 1) + 1); }
  const chunk = (type, data) => { const len = Buffer.alloc(4); len.writeUInt32BE(data.length); const td = Buffer.concat([Buffer.from(type, 'latin1'), data]), crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(td)); return Buffer.concat([len, td, crc]); };
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 0; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
  return Buffer.concat([Buffer.from([0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A]), chunk('IHDR', ihdr), chunk('IDAT', require('zlib').deflateSync(raw, { level: 6 })), chunk('IEND', Buffer.alloc(0))]);
}
function sharpen(v, w, h) {   // halka unsharp (3×3) — patli likhai ka kinara saaf
  const o = new Float32Array(w * h);
  for (let y = 0; y < h; y++) { const ya = Math.max(0, y - 1), yb = Math.min(h - 1, y + 1); for (let x = 0; x < w; x++) { const xa = Math.max(0, x - 1), xb = Math.min(w - 1, x + 1); let t = 0; for (const yy of [ya, y, yb]) t += v[yy * w + xa] + v[yy * w + x] + v[yy * w + xb]; const c = v[y * w + x]; o[y * w + x] = Math.max(0, Math.min(255, c + 0.9 * (c - t / 9))); } }
  return o;
}
function maxNear(v, w, h, r) {   // har pixel ke r px andar sab se roshan (alag alag do dafa — tez)
  const t = new Float32Array(w * h), o = new Float32Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let m = 0; for (let k = Math.max(0, x - r); k <= Math.min(w - 1, x + r); k++) if (v[y * w + k] > m) m = v[y * w + k]; t[y * w + x] = m; }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let m = 0; for (let k = Math.max(0, y - r); k <= Math.min(h - 1, y + r); k++) if (t[k * w + x] > m) m = t[k * w + x]; o[y * w + x] = m; }
  return o;
}
function cleanDoc(jpg) {   // → PNG Buffer ya null (null = asal tasveer hi chhapo)
  try {
    const WP = require('./wa-parchi.js'), img = WP.decodeJpeg(jpg); if (!img) return null;
    const G0 = WP.grayOf(img, 2000), { w, h, g } = G0, { M, Md, B, bw, bh } = WP.flatten(G0);
    const sm = Array.from(M).sort((p, q) => p - q), ref = Math.max(60, sm[Math.floor(sm.length * 0.8)]);
    let pap = 0; for (let i = 0; i < M.length; i++) if (M[i] >= ref * 0.6 && Md[i] >= M[i] * 0.82) pap++;
    const frac = pap / M.length;
    if (frac < 0.55) { log('🧼 kaghaz nahi lagta (' + Math.round(frac * 100) + '%) — asal tasveer'); return null; }   // photo / screen / cheez = jaisi hai waisi
    const lo = ref * 0.38, S = new Float32Array(M.length), C = i => Math.max(M[i], lo);   // gehra hissa (dabba / button / phone ka frame) safed nahi banta — saya (38% tak) safed
    for (let by = 0; by < bh; by++) for (let bx = 0; bx < bw; bx++) { let t = 0, n = 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const yy = by + dy, xx = bx + dx; if (yy >= 0 && yy < bh && xx >= 0 && xx < bw) { t += C(yy * bw + xx); n++; } } S[by * bw + bx] = Math.max(t / n, C(by * bw + bx)); }
    const v = new Float32Array(w * h);
    for (let y = 0; y < h; y++) {
      const fy = Math.max(0, Math.min(bh - 1, (y + 0.5) / B - 0.5)), y0 = Math.floor(fy), y1 = Math.min(bh - 1, y0 + 1), ty = fy - y0;
      for (let x = 0; x < w; x++) {
        const fx = Math.max(0, Math.min(bw - 1, (x + 0.5) / B - 0.5)), x0 = Math.floor(fx), x1 = Math.min(bw - 1, x0 + 1), tx = fx - x0;
        const bg = (S[y0 * bw + x0] * (1 - tx) + S[y0 * bw + x1] * tx) * (1 - ty) + (S[y1 * bw + x0] * (1 - tx) + S[y1 * bw + x1] * tx) * ty;
        v[y * w + x] = Math.min(255, g[y * w + x] / Math.max(24, bg) * 255);
      }
    }
    // v1.3.1: halki likhai (phone ki screen / phiki pen) bhi GEHRI — syahi ka andaza sirf syahi se (kala kinara / phone ka frame nahi gintay)
    const sh = sharpen(v, w, h), hd = new Uint32Array(256);
    for (let i = 0; i < sh.length; i++) hd[Math.max(0, Math.min(255, 255 - sh[i])) | 0]++;
    const pct = (lo, hi, q) => { let n = 0; for (let i = lo; i <= hi; i++) n += hd[i]; if (!n) return -1; let a = 0; for (let i = lo; i <= hi; i++) { a += hd[i]; if (a >= n * q) return i; } return hi; };
    const md = pct(0, 255, 0.5), nf = Math.max(8, Math.min(30, md + 3 * Math.max(2, md - pct(0, 255, 0.25))));   // kaghaz ka shor (sirf neeche ka aadha — syahi isay nahi barhati)
    const lm = maxNear(sh, w, h, 3), hi2 = new Uint32Array(256), pv = 255 - nf - 10;   // syahi = jis ke 3 px andar kaghaz ho (bara kala hissa / frame nahi)
    for (let i = 0; i < sh.length; i++) { const d = 255 - sh[i]; if (d > nf + 4 && lm[i] >= pv) hi2[Math.min(255, d | 0)]++; }
    let tot = 0; for (let i = 0; i < 256; i++) tot += hi2[i]; let ir = 120;
    if (tot > sh.length * 0.002) { let a2 = 0; for (let i = 0; i < 256; i++) { a2 += hi2[i]; if (a2 >= tot * 0.85) { ir = i; break; } } }
    ir = Math.max(nf + 26, Math.min(170, ir));
    const big = maxNear(sh, w, h, 7), k = Math.max(1, Math.min(2, 2800 / Math.max(w, h))), W2 = Math.round(w * k), H2 = Math.round(h * k), out = Buffer.alloc(W2 * H2), sp = ir - nf;
    for (let y = 0; y < H2; y++) {
      const fy = Math.max(0, Math.min(h - 1, (y + 0.5) / k - 0.5)), y0 = Math.floor(fy), y1 = Math.min(h - 1, y0 + 1), ty = fy - y0;
      for (let x = 0; x < W2; x++) {
        const fx = Math.max(0, Math.min(w - 1, (x + 0.5) / k - 0.5)), x0 = Math.floor(fx), x1 = Math.min(w - 1, x0 + 1), tx = fx - x0;
        const q = (sh[y0 * w + x0] * (1 - tx) + sh[y0 * w + x1] * tx) * (1 - ty) + (sh[y1 * w + x0] * (1 - tx) + sh[y1 * w + x1] * tx) * ty;
        const t = Math.max(0, Math.min(1, (255 - q - nf) / sp)), bl = big[Math.round(fy) * w + Math.round(fx)] < pv;
        out[y * W2 + x] = 255 - Math.round((bl ? 120 : 255) * Math.pow(t, 0.8));   // bara kala hissa (haath / frame / mez) = halka gray — toner kam, likhai saaf
      }
    }
    if (cleanDoc.dbg) cleanDoc.dbg({ md, nf, ir, frac });
    return pngGray(W2, H2, out);
  } catch (e) { log('🧼 saaf nahi hui (asal tasveer chhapegi): ' + e.message); return null; }
}
async function winAdd(p) {
  const name = ('Blue Khata A4 - ' + (p.name || p.ip)).replace(/[\\/:*?"<>|]/g, ' ').slice(0, 60);
  const r = await ps('a4-add.ps1', PS_ADD, [name, `http://${p.ip}:${p.port || 631}${p.path || '/ipp/print'}`], 120000);
  if (r.out.startsWith('OK') || /already exists|pehle se/i.test(r.out)) { log(`➕ Windows mein printer jora: ${name}`); return name; }
  throw Error('Windows mein printer nahi jura: ' + (r.out.replace(/^ERR:/, '') || r.err).slice(0, 120));
}
async function testJpg() {
  const f = path.join(DIR, 'a4tmp', 'a4-test.jpg'); fs.mkdirSync(path.dirname(f), { recursive: true });
  const r = await ps('a4-test.ps1', PS_TEST, [f, new Date().toLocaleString('en-PK') + ' - ' + os.hostname()], 60000);
  if (!r.out.startsWith('OK') || !fs.existsSync(f)) throw Error('Test page nahi bana: ' + (r.out || r.err).slice(0, 100));
  return fs.readFileSync(f);
}

// ---------- 🧾 THERMAL parchi (TM-T88IV) — tasveer + number ----------
const RAW_PS = String.raw`param([string]$Printer, [string]$Bin)
$ErrorActionPreference='Stop'
$bytes=[System.IO.File]::ReadAllBytes($Bin)
$dll=Join-Path (Split-Path -Parent $MyInvocation.MyCommand.Path) 'RawCached.dll'
if(!(Test-Path $dll)){ Add-Type -TypeDefinition @"
using System;using System.IO;using System.Runtime.InteropServices;
public class RawCached{
 [StructLayout(LayoutKind.Sequential,CharSet=CharSet.Unicode)] public struct DI{[MarshalAs(UnmanagedType.LPWStr)]public string n;[MarshalAs(UnmanagedType.LPWStr)]public string o;[MarshalAs(UnmanagedType.LPWStr)]public string t;}
 [DllImport("winspool.Drv",EntryPoint="OpenPrinterW",SetLastError=true,CharSet=CharSet.Unicode)] public static extern bool OpenPrinter(string p,out IntPtr h,IntPtr d);
 [DllImport("winspool.Drv",EntryPoint="ClosePrinter")] public static extern bool ClosePrinter(IntPtr h);
 [DllImport("winspool.Drv",EntryPoint="StartDocPrinterW",SetLastError=true,CharSet=CharSet.Unicode)] public static extern bool StartDocPrinter(IntPtr h,int l,ref DI di);
 [DllImport("winspool.Drv",EntryPoint="EndDocPrinter")] public static extern bool EndDocPrinter(IntPtr h);
 [DllImport("winspool.Drv",EntryPoint="StartPagePrinter")] public static extern bool StartPagePrinter(IntPtr h);
 [DllImport("winspool.Drv",EntryPoint="EndPagePrinter")] public static extern bool EndPagePrinter(IntPtr h);
 [DllImport("winspool.Drv",EntryPoint="WritePrinter")] public static extern bool WritePrinter(IntPtr h,IntPtr b,int c,out int w);
 public static void Send(string printer,byte[] data,string doc){IntPtr h;if(!OpenPrinter(printer,out h,IntPtr.Zero))throw new Exception("printer nahi mila: "+printer);
  DI di=new DI();di.n=doc;di.t="RAW";StartDocPrinter(h,1,ref di);StartPagePrinter(h);
  IntPtr p=Marshal.AllocCoTaskMem(data.Length);Marshal.Copy(data,0,p,data.Length);int w;WritePrinter(h,p,data.Length,out w);
  Marshal.FreeCoTaskMem(p);EndPagePrinter(h);EndDocPrinter(h);ClosePrinter(h);}
}
"@ -OutputAssembly $dll }
Add-Type -Path $dll
[RawCached]::Send($Printer,$bytes,'A4 screen photo')
Write-Output 'OK'
`;
const phClean = v => String(v || '').replace(/[^0-9+\-() ]/g, '').replace(/\s+/g, ' ').trim().slice(0, 24);
// parchi: NOOR TRADERS · tasveer (photo-print, poori chaurai, 8 cm tak, kaat-na nahi) · number BARA (2x) · waqt · kaato
function thermalBytes(jpg, ph, copies = 1) {
  let PH = null; try { PH = require('./photo-print.js'); } catch {}
  const ESC = '\x1b', GS = '\x1d', p = phClean(ph), t = new Date();
  const photo = PH && PH.photoRaster ? PH.photoRaster('data:image/jpeg;base64,' + jpg.toString('base64'), 512, 640, { crop: 0 }) : '';
  if (!photo) throw Error('tasveer thermal ke liye nahi bani');
  let one = ESC + '@' + ESC + 'a\x01' + ESC + 'E\x01' + 'NOOR TRADERS' + ESC + 'E\x00' + '\r\n' + photo + ESC + 'a\x01';
  if (p) one += GS + '!\x11' + ESC + 'E\x01' + p + ESC + 'E\x00' + GS + '!\x00' + '\r\n';
  one += t.toLocaleDateString('en-GB') + ' ' + t.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }) + '\r\n\r\n' + GS + 'V\x42\x00';
  return Buffer.from(one.repeat(Math.max(1, Math.min(3, Number(copies) || 1))), 'latin1');
}
async function thermalPrint(jpg, ph, copies) {
  if (process.platform !== 'win32') throw Error('thermal sirf Windows PC par');
  let TD = null; try { TD = require('./th-drv.js'); } catch { TD = null; }   // v1.9
  if (TD && TD.isDrv(TH_PRINTER)) { const e = await TD.sendBuf(thermalBytes(jpg, ph, copies), TH_PRINTER, 'A4 screen photo'); if (e) throw Error(('Thermal: ' + e.message).slice(0, 160)); return; }
  const bin = path.join(DIR, 'a4tmp', 'th-' + Date.now() + '.bin'); fs.mkdirSync(path.dirname(bin), { recursive: true });
  fs.writeFileSync(bin, thermalBytes(jpg, ph, copies));
  try {
    const r = await ps('a4-raw.ps1', RAW_PS, ['-Printer', TH_PRINTER, '-Bin', bin], 45000);
    if (!r.out.includes('OK')) throw Error(('Thermal: ' + (r.err || r.out || 'print nahi hua').split(/\r?\n/)[0]).slice(0, 160));
  } finally { try { fs.unlinkSync(bin); } catch {} }
}

// ---------- kaun sa printer ----------
// cfg.pr = app mein chuna (id) · na ho = HP wala WiFi (IPP) → HP Windows → akela IPP
function pick(cfg, L) {
  if (cfg && cfg.pr) { const x = L.find(p => p.id === cfg.pr) || (cfg.prIp && L.find(p => p.ip === cfg.prIp && p.how === 'ipp')); if (x) return x; }
  const hp = p => /\bhp\b|hewlett|laserjet|deskjet|officejet|smart tank|ink tank|envy/i.test(p.name + ' ' + (p.drv || ''));
  const ipp = L.filter(p => p.how === 'ipp');
  return ipp.find(hp) || L.find(p => p.how === 'win' && hp(p)) || (ipp.length === 1 ? ipp[0] : null);
}
// v1.7: aakhri chalne wala IPP printer yaad (sirf is PC par, a4-last.json) — agli dafa / restart par poore WiFi ki talaash se pehle seedha wohi
const LAST_F = path.join(DIR, 'a4-last.json');
const okIp = x => /^\d{1,3}(\.\d{1,3}){3}$/.test(String(x || '').trim());
function lastGet() { try { const d = JSON.parse(fs.readFileSync(LAST_F, 'utf8')); return d && okIp(d.ip) ? d : null; } catch { return null; } }
function lastPut(p) { if (!p || p.how !== 'ipp' || !okIp(p.ip)) return; const o = lastGet(); if (o && o.ip === p.ip && o.port === (p.port || 631) && o.path === p.path) return; try { fs.writeFileSync(LAST_F, JSON.stringify({ ip: p.ip, port: p.port || 631, path: p.path || '/ipp/print', name: p.name || '', id: p.id || '', at: Date.now() })); } catch {} }
const pubOf = p => ({ id: p.id, how: p.how, name: p.name, ip: p.ip || '', ...(p.how === 'ipp' ? { fmt: (p.fmt || []).filter(f => /jpeg|pdf|urf|pwg|pclm/i.test(f)).slice(0, 6).join(' '), win: p.win || '' } : { drv: p.drv || '', wst: p.wst || '' }) });

if (require.main === module) main();
module.exports = { winWait, winPickFor, PS_Q, thermalBytes, phClean, ippEncode, ippDecode, ippAttrs, ippPrint, describeIpp, jpegSize, pdfOf, stateOf, lanHosts, pick, pubOf, VT, PS_PRINT, PS_LIST, PS_ADD, PS_TEST };

function main() {
  const ZINDA = (() => { try { return require('./zinda.js')(__filename, { fsExit: true, snapExit: true }); } catch (e) { const f = path.join(DIR, 'a4-print.alive'), w = () => { try { fs.writeFileSync(f, String(Date.now())); } catch {} }; w(); setInterval(w, 30000); return { guard: fn => fn }; } })();
  const { initializeApp, cert, getApps } = require('firebase-admin/app');
  const { getFirestore } = require('firebase-admin/firestore');
  if (!getApps().length) initializeApp({ credential: cert(require(path.join(DIR, 'firebase-key.json'))) });
  const db = getFirestore(), B = db.collection('businesses').doc(BUSINESS_ID);
  const JOBS = B.collection('a4Jobs'), IMGS = B.collection('a4Img'), CFG = B.collection('blueAccess').doc('a4'), PCD = B.collection('blueAccess').doc('a4Pc');
  const TMP = path.join(DIR, 'a4tmp'); try { fs.mkdirSync(TMP, { recursive: true }); } catch {}
  let cfg = {}, meta = new Map(), list = [], lastScan = 0, scanning = null, cur = null, st = null, stAt = 0, queue = [], busy = false, recent = [], lastPub = '', lastBeat = 0, err = '', lastTest = 0, lastScanReq = 0;
  try { ZINDA.setIdle && ZINDA.setIdle(() => !busy); } catch {}   // v1.12: zinda v1.2 — toota listener / atka rabta = chalta print poora kar ke dobara
  const cap = () => Math.max(5, Math.min(500, Number(cfg.max) || 40));
  const over = () => { const h = Date.now() - 3600000; recent = recent.filter(t => t > h); return recent.length >= cap(); };

  const knownIps = () => [...new Set([(lastGet() || {}).ip, cfg.prIp, ...String(cfg.ip || '').split(/[\s,]+/)].map(x => String(x || '').trim()).filter(okIp))];   // v1.7
  let lastQuick = 0, quicking = null;
  async function quick(why) {   // v1.7: SIRF yaad / chune hue IP par IPP sawal (network) — Windows / spooler bilkul nahi; mile to foran kaam
    if (quicking) return quicking;
    quicking = (async () => {
      lastQuick = Date.now(); const ips = knownIps(); if (!ips.length || cur) return false;
      const found = [];
      for (const ip of ips) { if (!(await probe(ip, 631, 900))) continue; const L0 = lastGet(), p = await describeIpp(ip, L0 && L0.ip === ip ? L0.port || 631 : 631).catch(() => null); if (p) found.push(p); }
      if (!found.length) return false;
      for (const p of found) { const k = list.findIndex(x => x.id === p.id); if (k >= 0) list[k] = { ...list[k], ...p }; else list.unshift(p); }
      cur = pick(cfg, list); if (!cur) return false;
      err = ''; log(`⚡ ${why || 'jaldi'}: yaad wala printer mil gaya — ${cur.name} (${cur.ip})`);
      await status().catch(() => {}); await publish(true);
      if (queue.length && !busy) work().catch(() => {});
      return true;
    })().finally(() => { quicking = null; });
    return quicking;
  }
  async function publish(force) {
    const doc = { host: os.hostname(), ver: VER, list: list.map(pubOf).slice(0, 20), use: cur ? pubOf(cur) : null, st: st || null, err: err || '', scanAt: lastScan, testAt: lastTest, pi: LAST_PI };
    const h = JSON.stringify(doc);
    if (!force && h === lastPub && Date.now() - lastBeat < BEAT) return;
    lastPub = h; lastBeat = Date.now();
    await PCD.set({ ...doc, at: Date.now() }).catch(e => log('⚠️ a4Pc: ' + e.message));
  }
  async function scan(why) {
    if (scanning) return scanning;
    scanning = (async () => {
      try {
        const extra = knownIps();   // v1.7: yaad wala + app ka chuna IP bhi (pehle sirf cfg.ip)
        const [ipp, win] = await Promise.all([scanIpp(extra).catch(e => { log('⚠️ WiFi dhoondna: ' + e.message); return []; }), winList().catch(() => [])]);
        for (const p of ipp) { const w = win.find(x => x.ip && x.ip === p.ip) || win.find(x => /^Blue Khata A4/i.test(x.name) && x.name.includes(p.name.slice(0, 20))); if (w) p.win = w.name; }
        const old = cur; list = [...ipp, ...win]; lastScan = Date.now();
        cur = pick(cfg, list) || (old && cfg.pr === old.id ? old : null);   // chuna hua kuch der na mile to purana hi (IP wahi)
        err = cur ? '' : list.length ? 'Printer chunein (app ⋮ → 🖨 Printer)' : 'WiFi par koi printer nahi mila — printer ON ho aur isi WiFi / router par';
        log(`🖨 ${why || 'dhoonda'}: ${list.length} printer · istemal: ${cur ? cur.name + (cur.ip ? ' (' + cur.ip + ')' : '') : '—'}`);
        await status();
        await publish(true);
      } finally { scanning = null; }
    })();
    return scanning;
  }
  async function status() {
    const c = cur; if (!c) { st = null; return; }   // v1.2: c = apna (beech mein cur badle to bhi)
    if (c.how === 'ipp') { try { c.a = await ippAttrs(c, 8000); c.fmt = (c.a['document-format-supported'] || c.fmt || []).map(String); st = stateOf(c.a); } catch { st = stateOf(null); } }
    else { const w = (await winList().catch(() => [])).find(x => x.name === c.name); st = !w ? { k: 'bad', t: '✕ Windows mein printer nahi mila' } : /offline|error|paperout|paper/i.test(w.wst) ? { k: 'bad', t: '⚠️ ' + w.wst } : { k: 'ok', t: '✅ Tayyar (Windows)' }; }
    stAt = Date.now();
  }
  const imgOf = async id => { const s = await IMGS.doc(id).get(); const u = s.exists ? String(s.data().img || '') : ''; const m = u.match(/^data:image\/jpe?g;base64,(.+)$/i); if (!m) throw Error('tasveer nahi mili'); return Buffer.from(m[1], 'base64'); };
  async function claim(id) {
    const ref = JOBS.doc(id);
    return db.runTransaction(async tx => {
      const s = await tx.get(ref); if (!s.exists) return null; const d = s.data(); if (d.status !== 'new') return null;
      const t0 = s.updateTime ? s.updateTime.toMillis() : Number(d.at) || 0;   // server ka waqt (dobara = naya waqt)
      if (Date.now() - t0 > OLD_MS) { tx.update(ref, { status: 'old', err: '30 min se purani — 🖨 Dobara dabao', pcAt: Date.now() }); return null; }
      if (!d.ok && over()) { tx.update(ref, { status: 'hold', err: `Ek ghante mein ${cap()} se zyada — malik ✓ kare`, pcAt: Date.now() }); return null; }
      tx.update(ref, { status: 'printing', pcAt: Date.now() });
      return { id, ...d };
    });
  }
  async function printSet(jobs, testBuf, pr = cur) {   // v1.2: pr = shuru wala printer (beech mein scan / setting se cur badle to bhi wahi)
    const bufs = [];
    for (const j of jobs) bufs.push(testBuf || await imgOf(j.id));
    const copies = Math.max(1, Math.min(5, Number(jobs[0].copies) || Number(cfg.copies) || 1)), up = jobs.length === 2 ? 2 : 1, name = jobs.map(j => j.t || 'Tasveer').join(' + ').slice(0, 60);
    const files = bufs.map((b, i) => { const f = path.join(TMP, (jobs[i].id || 'test') + '.jpg'); fs.writeFileSync(f, b); return f; });
    const cl = [], winFiles = () => files.map((f, i) => {   // v1.3: WhatsApp kaghaz = saaf safed PNG (Windows raasta) — na bane to asal JPEG
      if (testBuf || jobs[i].k !== 'wa') return f;
      const t0 = Date.now(), png = cleanDoc(bufs[i]); if (!png) return f;
      const g = f.replace(/\.jpg$/, '.png'); try { fs.writeFileSync(g, png); cl.push(g); log('🧼 saaf ' + (Date.now() - t0) + ' ms · ' + Math.round(png.length / 1024) + ' KB'); return g; } catch { return f; }
    });
    try {
      const hd = jobs.map(j => testBuf ? '' : String(j.hd || ''));
      if (pr.how === 'win') { await winGo(pr.name, winFiles(), { copies, up, hd }); return 'win'; }
      const F = pr.fmt || [], jpeg = F.includes('image/jpeg'), pdf = F.includes('application/pdf');
      if (up === 2 && pdf) { await ippPrint(pr, pdfOf(bufs, 2), 'application/pdf', { copies, name, a4Force: !!cfg.a4Force }); return 'ipp-pdf'; }
      if (up === 2 && pr.win) { await winGo(pr.win, winFiles(), { copies, up, hd }); return 'win'; }
      if (up === 1 && jpeg) { try { await ippPrint(pr, bufs[0], 'image/jpeg', { copies, name, a4Force: !!cfg.a4Force }); return 'ipp'; } catch (e) { if (e.ipp !== 0x040A) throw e; } }
      if (pdf) { try { await ippPrint(pr, pdfOf(bufs, up), 'application/pdf', { copies, name, a4Force: !!cfg.a4Force }); return 'ipp-pdf'; } catch (e) { if (e.ipp !== 0x040A) throw e; } }
      if (process.platform !== 'win32') throw Error('printer JPEG / PDF nahi leta');
      if (!pr.win) pr.win = (await winMatch(pr).catch(() => '')) || await winAdd(pr);   // v1.8: pehle Windows mein pehle se laga wohi printer, phir naya jorna
      await winGo(pr.win, winFiles(), { copies, up, hd }); return 'win';
    } finally { for (const f of [...files, ...cl]) { try { fs.unlinkSync(f); } catch {} } }
  }
  async function metaOf(id) {   // v1.2: { to, t } — snapshot se (to kabhi nahi badalta), na ho to ek read
    let m = meta.get(id); if (m) return m;
    const p = await JOBS.doc(id).get().catch(() => null); if (!p || !p.exists) return null; const d = p.data() || {};
    m = { to: String(d.to || 'a4'), k: String(d.k || ''), t: p.updateTime ? p.updateTime.toMillis() : Number(d.at) || 0, st: d.status }; meta.set(id, m); return m;
  }
  async function ageOut(id) {   // v1.2: HP nahi mila aur A4 30 min purani = 'old' (app par 🖨 Dobara) — taza ho (Dobara dabaya) to kuch nahi
    const ref = JOBS.doc(id);
    return db.runTransaction(async tx => {
      const s = await tx.get(ref); if (!s.exists) return true; const d = s.data(); if (d.status !== 'new') return true;
      const t0 = s.updateTime ? s.updateTime.toMillis() : Number(d.at) || 0; if (Date.now() - t0 <= OLD_MS) { meta.set(id, { to: String(d.to || 'a4'), k: String(d.k || ''), t: t0 }); return false; }
      tx.update(ref, { status: 'old', err: 'A4 printer 30 min nahi mila — 🖨 Dobara dabao', pcAt: Date.now() }); return true;
    });
  }
  async function work() {
    if (busy) return; busy = true;
    try {
      let noPr = false;
      while (queue.length) {
        let i = 0;
        if (noPr) {   // v1.2: 🐞 HP nahi mila — 🧾 thermal wali peeche na ruke (pehle saari ruk jaati thi)
          i = -1;
          for (let k = 0; k < queue.length; k++) {
            const m = await metaOf(queue[k]);
            if (!m || (m.st && m.st !== 'new')) { queue.splice(k--, 1); continue; }
            if (m.to === 'th') { i = k; break; }
            if (Date.now() - m.t > OLD_MS && await ageOut(queue[k]).catch(() => false)) { log('⌛ ' + queue[k] + ' — A4 printer nahi mila, 30 min purani = old'); queue.splice(k--, 1); }
          }
          if (i < 0) { if (queue.length) log('⏳ ' + queue.length + ' tasveer — printer nahi mila, 2 min baad dobara'); break; }
        }
        const m0 = await metaOf(queue[i]), to = m0 ? m0.to : 'a4';
        if (to === 'th') {   // 🧾 thermal — HP ki zaroorat nahi
          const j = await claim(queue.splice(i, 1)[0]).catch(e => { log('⚠️ claim: ' + e.message); return null; }); if (!j) continue;
          try { const b = await imgOf(j.id); await thermalPrint(b, j.ph, j.copies); recent.push(Date.now());
            await JOBS.doc(j.id).update({ status: 'done', doneAt: Date.now(), pr: TH_PRINTER, how: 'thermal', err: '' }).catch(() => {}); log(`🧾 ✅ ${j.t || j.id} → ${TH_PRINTER}`); }
          catch (e) { const m = String(e.message || e).slice(0, 160); await JOBS.doc(j.id).update({ status: 'failed', err: m, pcAt: Date.now() }).catch(() => {}); log(`🧾 ✕ ${j.t || j.id}: ${m}`); }
          continue;
        }
        if (!cur) { await quick('job aaya'); if (!cur && Date.now() - lastScan > 120000) await scan('job aaya'); if (!cur) { noPr = true; continue; } }   // v1.7: pehle yaad wala IP (1-2 s); poori talaash (Windows ki list bhi) 2 min mein ek dafa — pehle har 20 s spooler se poochhti thi
        const pr = cur;   // v1.2: is chhapai ka printer pakka
        const first = await claim(queue.shift()).catch(e => { log('⚠️ claim: ' + e.message); return null; }); if (!first) continue;
        const jobs = [first];
        if (Number(cfg.up) === 2 && first.k !== 'card' && first.k !== 'pdf') {   // v1.10: card ka safha akela
          const twoOk = pr.how === 'win' || pr.win || (pr.fmt || []).includes('application/pdf');
          if (twoOk) { const t = Date.now(); while (!queue.length && Date.now() - t < 15000) await new Promise(r => setTimeout(r, 500));
            if (queue.length) { const p2 = await metaOf(queue[0]); if (p2 && p2.to !== 'th' && p2.k !== 'card' && p2.k !== 'pdf') { const s2 = await claim(queue.shift()).catch(() => null); if (s2) jobs.push(s2); } } }
        }
        const t0 = Date.now();
        try {
          const how = await printSet(jobs, null, pr);
          for (const j of jobs) { recent.push(Date.now()); RT.delete(j.id); await JOBS.doc(j.id).update({ status: 'done', doneAt: Date.now(), pr: pr.name.slice(0, 60), how, err: '', rw: 0 }).catch(() => {}); }
          if (/^ipp/.test(how)) lastPut(pr);   // v1.7: agli dafa seedha yahi
          log(`✅ ${jobs.map(j => j.t || j.id).join(' + ')} → ${pr.name} (${how}, ${Date.now() - t0} ms)`);
          if (err) { err = ''; await publish(true); }
        } catch (e) {
          const m = String(e.message || e).slice(0, 160);
          for (const j of jobs) {
            if (e && e.stuck && retryPlan(j.id, pr)) { await JOBS.doc(j.id).update({ status: 'printing', rw: 1, err: 'Printer ne nahi liya — jaagte hi khud dobara (' + RT.get(j.id).n + ')', pcAt: Date.now() }).catch(() => {}); continue; }
            RT.delete(j.id);
            await JOBS.doc(j.id).update({ status: 'failed', err: e && e.stuck ? 'Printer 30 min tak nahi jaaga — 🖨 Dobara dabao' : m, rw: 0, pcAt: Date.now() }).catch(() => {});
          }
          log(`✕ ${jobs.map(j => j.t || j.id).join(' + ')}: ${m}`);
          err = m; await status().catch(() => {}); await publish(true);
          if (/ECONN|EHOST|timeout|jawab/i.test(m) && cur === pr) cur = null;   // printer ghaib — agli dafa dobara dhoondo
        }
      }
    } finally { busy = false; }
  }
  const RT = new Map();
  function retryPlan(id, pr) {
    if (!id || id === 'test') return false;
    const now = Date.now(), r = RT.get(id) || { n: 0, t0: now }; r.n++; r.at = now; r.ip = (pr && pr.ip) || ''; r.port = (pr && pr.how === 'ipp' && pr.port) || 631; RT.set(id, r);
    if (r.n > 6 || now - r.t0 > OLD_MS) return false;
    log('🔁 ' + id + ' atka — printer jaagte hi dobara (' + r.n + ')');
    return true;
  }
  async function retryTick() {
    for (const [id, r] of [...RT]) {
      if (!r.at || r.going) continue;
      const now = Date.now();
      if (now - r.t0 > OLD_MS) { RT.delete(id); await JOBS.doc(id).update({ status: 'failed', err: 'Printer 30 min tak nahi jaaga — 🖨 Dobara dabao', rw: 0, pcAt: now }).catch(() => {}); log('⌛ ' + id + ' — printer 30 min nahi jaaga'); continue; }
      if (now - r.at < 30000) continue;
      const alive = r.ip ? await probe(r.ip, r.port, 1500).catch(() => false) : now - r.at > 60000;
      if (!alive) continue;
      r.going = 1;
      try { const ref = JOBS.doc(id), s = await ref.get(); const d = (s.exists && s.data()) || {};
        if (d.status === 'printing' && d.rw === 1) { await ref.update({ status: 'new', pcAt: now }); log('🔁 ' + id + ' — printer jaag gaya, dobara bheja'); } else RT.delete(id);
      } catch (e) {} finally { r.going = 0; r.at = 0; }
    }
  }
  async function retryBoot() {
    try { const q = await JOBS.where('status', '==', 'printing').get();
      for (const d of q.docs) if ((d.data() || {}).rw === 1) await d.ref.update({ status: 'failed', err: 'PC script dobara chali — 🖨 Dobara dabao', rw: 0, pcAt: Date.now() }).catch(() => {});
    } catch (e) {}
  }
  async function testPage() {
    if (!cur) await scan('test page');
    if (!cur) { err = 'Test page: printer nahi mila'; await publish(true); return; }
    const pr = cur; try { const b = await testJpg(); const how = await printSet([{ id: 'test', t: 'Test page' }], b, pr); err = ''; log('🧪 Test page → ' + pr.name + ' (' + how + ')'); }
    catch (e) { err = 'Test page: ' + String(e.message || e).slice(0, 140); log('✕ ' + err); }
    await status().catch(() => {}); await publish(true);
  }
  async function cleanup() {
    const old = Date.now() - KEEP_MS;
    try {
      const s = await JOBS.where('at', '<', old).limit(200).get();
      if (s.empty) return; const b = db.batch();
      for (const d of s.docs) { b.delete(d.ref); b.delete(IMGS.doc(d.id)); }
      await b.commit(); log(`🧹 ${s.size} purane A4 job (7 din+) mita diye`);
    } catch (e) { log('⚠️ safai: ' + e.message); }
  }

  // v1.11: naye jobs — listener aur poll dono isi se (dohra nahi: queue mein pehle ho to dobara nahi)
  function gotNew(docs, full) {
    const ids = new Set(docs.map(d => d.id));
    if (full) for (const k of [...meta.keys()]) if (!ids.has(k) && !queue.includes(k)) meta.delete(k);
    let n = 0;
    for (const d of docs) { const x = d.data() || {}; meta.set(d.id, { to: String(x.to || 'a4'), k: String(x.k || ''), t: d.updateTime ? d.updateTime.toMillis() : Number(x.at) || 0 }); if (!queue.includes(d.id)) { queue.push(d.id); n++; } }
    if (docs.length) work().catch(e => log('⚠️ ' + e.message));
    return n;
  }
  // v1.11: listener toota = chalta print poora hone do (2 min tak), phir band -> bat 30 s mein dobara (sale / label scripts jaisa)
  let restarting = false;
  function restartSoon(why) {
    if (restarting) return; restarting = true;
    log('🔁 ' + why + ' — script 30 sec mein dobara chalegi');
    const t0 = Date.now();
    const go = () => { if (busy && Date.now() - t0 < 120000) return setTimeout(go, 2000); process.exit(1); };
    setTimeout(go, 1500);
  }
  const lock = net.createServer().listen(LOCK_PORT, '127.0.0.1');
  lock.on('error', () => { console.log('a4-print pehle se chal raha hai — yeh copy band.'); process.exit(3); });
  lock.on('listening', async () => {
    log(`a4-print v${VER} shuru — 🖨 app ki tasveer → A4 printer`);
    let cfgFirst = true;
    CFG.onSnapshot(s => {
      const prev = cfg; cfg = s.exists ? s.data() || {} : {};
      if (cfgFirst) { cfgFirst = false; lastTest = Math.max(lastTest, Number(cfg.testAt) || 0); lastScanReq = Math.max(lastScanReq, Number(cfg.scanAt) || 0); }   // v1.2: 🐞 restart par purana 🧪 test page dobara nahi
      if (prev.pr !== cfg.pr || prev.ip !== cfg.ip) { cur = pick(cfg, list) || null; if (!cur || prev.ip !== cfg.ip) scan('setting badli').catch(() => {}); else status().then(() => publish(true)).catch(() => {}); }
      const sr = Number(cfg.scanAt) || 0; if (sr > lastScanReq) { lastScanReq = sr; if (Date.now() - sr < 10 * 60000) scan('malik ne kaha').catch(() => {}); }
      const tr = Number(cfg.testAt) || 0; if (tr > lastTest) { lastTest = tr; if (Date.now() - tr < 10 * 60000) testPage().catch(() => {}); }
    }, e => { log('⚠️ a4 setting: ' + e.message); restartSoon('A4 setting ka listener toota'); });
    await new Promise(r => setTimeout(r, 1500));
    lastTest = Math.max(lastTest, Number(cfg.testAt) || 0); lastScanReq = Math.max(lastScanReq, Number(cfg.scanAt) || 0);
    await quick('shuru').catch(() => {});   // v1.7: yaad wala printer foran — poori talaash peeche
    await scan('shuru').catch(e => log('⚠️ ' + e.message));
    JOBS.where('status', '==', 'new').onSnapshot(s => { gotNew(s.docs, true); },
      e => { log('⚠️ a4Jobs: ' + e.message); if (e.code === 16 || /UNAUTHENTICATED/.test(String(e.message))) process.exit(1); restartSoon('Naye print sunne wala listener toota'); });
    // v1.11: listener chup ho jaye (bina ghalti ke) tab bhi har 30 s baqi 'new' jobs khud dekho
    let polling = false;
    setInterval(async () => {
      if (polling || restarting) return; polling = true;
      try { const q = await JOBS.where('status', '==', 'new').limit(20).get(); const n = gotNew(q.docs, false); if (n) log(`🔎 jaanch: ${n} print listener se chhoot gaye the — ab line mein`); }
      catch (e) { /* internet na ho to agli dafa */ }
      finally { polling = false; }
    }, 30000);
    const tick = async () => {
      if (queue.length && !cur && Date.now() - lastQuick > 30000 && await quick('intezar').catch(() => false)) { /* v1.7: 30 s mein yaad wala IP */ }
      else if (Date.now() - lastScan > (cur ? SCAN_EVERY * 3 : SCAN_EVERY) || (queue.length && !cur && Date.now() - lastScan > 120000)) await scan('waqt').catch(() => {});
      else if (cur && Date.now() - stAt > ST_EVERY) await status().catch(() => {});
      await publish(false);
      if (queue.length && !busy) work().catch(() => {});
    };
    setInterval(ZINDA.guard(tick, 10 * 60000, 'a4 tick'), 20000);
    retryBoot().catch(() => {}); setInterval(() => retryTick().catch(() => {}), 15000);
    setInterval(() => cleanup().catch(() => {}), 6 * 3600000); setTimeout(() => cleanup().catch(() => {}), 60000);
  });
}
// th-drv v1.5 (2026-12-05): thermal ki aam likhai moti (Bold) — is service ko sirf dobara shuru karne ke liye chhua.
// th-drv v1.6 (2026-12-06): thermal par zero saada gol (8 jaisa na lage) — is service ko sirf dobara shuru karne ke liye chhua.
