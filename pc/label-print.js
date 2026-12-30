// 2026-12-02: th-drv v1.2 (transfer note ki table qatar) + urdu-names v1.9 + nt-parchi v1.4 — yeh file sirf dobara shuru ke liye chhui (shared module badla).
// 2026-12-02 (v2.430.0): th-drv v1.3 (purchase parchi ki table qatar PRow) + urdu-names v2.0 + nt-parchi v1.5 — yeh file sirf dobara shuru ke liye chhui (shared module badla).
// =========================================================
//  label-print.js  v5.3 (2026-12-30: ⚡ TEZ — malik: 'printer foran print bhi nahi nikalta barcode': (1) ek PowerShell madadgar hamesha chalta rehta hai (label-srv.js), har label par 3 naye PowerShell nahi. (2) label-wa ka hukum seedha 47816 par, Urdu tasveer pehle se + yaad (label-urdu.json).
//                     (3) line ka hisaab doosri chat ke label-line.js se (v5.2), hisse ke naam mein hukum ki pehchan bhi. (4) label-mark.json: chhap chuka label net / restart se kabhi dobara nahi, na 'fail'. (5) waqt job.tm + log mein) · v5.2 (2026-12-30: malik 'Barcode printer bar bar ruk rha ha' -> 'Ok': line ka hisaab label-line.js mein: atki line 2 min mein khud saaf (roll / error par 10), jin ke label hate woh app mein ▶ Baqi, agla item chalta rahe; label-print.kaam = doctor chalte program ko band na kare; khud dobara chhapna KABHI nahi) · v5.1 (2026-11-19: 🔤 malik — "Urdu barcode par auto aana chahiye, naya server lagne se nahi aa raha": (1) save hua Urdu naam na ho = roman2ur (bina AI, urdu-names) — Urdu line kabhi gayab nahi (parchi wala qaida) · (2) Urdu tasveer na bane to ab HAMESHA ke liye band nahi (pehle null yaad ho jata tha jab tak script dobara na chale) — 2 min baad dobara, PowerShell ka poora raasta bhi · (3) har job par `ur` = Urdu ka haal (ok / roman / naam nahi / band / ✕ wajah) → app ki label patti par dikhta hai — khamosh nahi) · v5.0 (2026-11-09: 🏷 job.x = zyada label (Godam 2 default +5, app lagati hai) — copies + x chhapte, total mein bhi) · v4.9 (2026-10-27: 📅 malik — daayein kone ka number ('7J-463') HATA, us ki jagah chhapne ke din ki tareekh + mahine ka pehla harf
//                     '27-O' (J F M A M J J A S O N D), font 2 (bara) — Godam 2 theke ki packing: larka aaj ke packet jaldi gine, kal ka maal mix na ho. Factory batch label par batch no wahi.
//                     labelJobs numFrom/numTo pehle jaise likhe jate hain (app ka hisaab), sirf chhapai se number gaya) · v4.6 (2026-10-18: 🖨 PRINTER RUKA — malik: rice 350 SHAEEN BADSHA 48/100 par atka. Agla hissa bhejne se pehle line 30 s na
//                     chale to Windows se printer / job ka haal (Paper khatam / Error / Offline / Ruka hua) -> labelJobs.stuck {at, why} (app mein dikhe);
//                     Paused job ek dafa Resume-PrintJob (dohra nahi chhapta); chal pare to stuck hatao; 10 min ruka rahe to 'failed' + sent = asal
//                     chhape (app: ▶ Baqi chhapo). Urdu wale item ke hisse 4 qatar (12 label) — printer memory na bhare) · v4.5 (2026-10-15: 🏭 factory batch label — job.batch ho to daayein kone par batch no (running number ki jagah)) · v4.4 (2026-10-13: Urdu TEXT (ttf) — font printer mein sirf ek dafa (label-font.json), bhejne ke baad 20 s intezar;
//                     --send-font = LABEL-URDU-FONT.bat) · v4.3 (2026-10-13 sham: malik — printer baar baar rukta/chalta (2 qatar ke hisse) + 3rd column khali (sirf number).
//                     Hissa wapas 8 qatar (rowsMax 8) aur line mein 1 tak (agla hissa printer ke chalte chalte line mein — rukta nahi),
//                     0.8 s intezar hata. Naye bat: LABEL-URDU-TEXT (urduMode ttf) / LABEL-URDU-BAND (urdu false) / LABEL-URDU-TASVEER
//                     (bitmap) + LABEL-NAAP (--test: teeno par dabba). --show-settings) · v4.2 (2026-10-13: 🧯 LABEL ZAYA NA HON — malik: kisi label par sirf naam, kisi par sirf barcode, kuch khali / Urdu kharab.
//                     (1) Urdu tasveer ke data mein ESC (0x1B) / '~' (0x7E) byte nahi jata — TSC inhein FORAN hukum (reset / pause) samajh leta
//                     hai; ek pixel safed kar dete hain (aankh ko farq nahi). (2) hissa 8 qatar ki jagah 2 qatar (rowsMax, default 2) aur agla hissa
//                     tab jab Windows line BILKUL khali (0) + 0.8 s. (3) number ('3J-463') barcode ke code par nahi chadhta: barcode ka apna
//                     code band (readable 0), neeche code BAYEN + number DAYEN alag (jagah kam ho to code chhote font '1' mein).
//                     (4) --test-mix [urdu naam]: 2 qatar Urdu ke saath (U-1..6) + 2 qatar Urdu ke baghair (N-1..6) — LABEL-JAANCH.bat)
//                     · v4.1 (2026-10-08: ✕ CANCEL FORAN — alag watcher (labelJobs cancelReq == true): line wala foran 'cancelled' (baari ka
//                     intezar nahi), chhap raha = agla hissa nahi + 90 s line-intezar bhi foran tootta, atka hua (zombie: script beech mein band hui,
//                     'printing' par reh gaya) = foran 'cancelled' + printer line saaf · beatAt har 20 s · ATKE HUE saaf: shuru par aur har 2 min
//                     koi 'printing' jo yeh script nahi chhap rahi (is PC ka, ya 3 min se dhadkan nahi) = 'failed' "ruk gaya — ~X / Y chhape")
//                     · v4.0 (2026-10-07: 🖨 LIVE + ✕ CANCEL — har hissa (8 qatar) bhejne se pehle labelJobs.cancelReq dekho; printer ki Windows
//                     line mein 1 se zyada ho to ruko (ginti 'sent' asal chhapai ke qareeb, cancel foran); cancel = line saaf (Remove-PrintJob),
//                     status 'cancelled'; line mein hi cancel = chhapega nahi) · v3.9 (2026-10-06: 🔤 urduMode 'ttf' — Urdu TASVEER nahi, TEXT: Windows ka TTF font (tahoma) ek dafa printer ke flash mein
//                     (DOWNLOAD F,"UR.TTF"), harf urdu-shape.js se jure hue (presentation forms) + visual order; CODEPAGE UTF-8.
//                     --test-urdu [font] = ek qatar test. Data: har label par ~30 byte (tasveer 300-1600 thi)) · v3.8 (2026-10-06: ⚠ PUTBMP par TSC ~30-36 label ke baad ruk jata tha -> wapas BITMAP magar Urdu tasveer sirf
//                     likhai jitni (kaat kar, 2-4 guna chhoti) + bara order 8-8 qatar (24 label) ke ALAG print jobs mein) · v3.7 (2026-10-06: ⚡ Urdu tasveer printer ko EK dafa (DOWNLOAD "UR.BMP"), har label par sirf PUTBMP — job 158-357 KB se
//                     ~10 KB; labels ruk ruk kar nahi nikalte / "Error - Printing" nahi. label-settings "urduMode": "bitmap" = purana) · v3.6 (2026-10-05: Urdu raster upar/neeche padding px*0.35 — Nastaleeq ka sar kat-ta tha; default font Tahoma 24) · v3.5 (2026-10-05: lamba naam 2 line (char 14 dot), Urdu 46 dot tak, barcode 24/20%) · v3.4 (2026-10-05: English naam ke neeche URDU naam — blueAccess/urduNames, PowerShell raster -> TSPL BITMAP; label-settings urdu/urduFont/urduPx/urduInvert)
//  v4.7 (2026-10-19): BARA ORDER (900 label) par printer rukta tha — (1) har hisse se pehle line khali hone ka intezar (pehle sirf k>0), pichhle
//     hukum ka aakhri hissa bhi; (2) 100+ label = chhote hisse (4 qatar); (3) ruka 90 s = line saaf + wahi hissa dobara (2 dafa tak); (4) hisson ke beech 400 ms.
//  v3.3 (2026-09-24: number har BARCODE ka apna — ek item ke sub-barcode alag alag 1 se; dobara chhapne par aage se)
//  v3.2 (number barcode ke code wali line par dayen — naam 2 line ho to bhi theek)
//  v3.1 (number font 2, rate ki line 4 dot upar — neeche kat rahi thi)
//  v3 (2026-09-24: har label par NUMBER — roz 1 se, har item ka apna; tolai ki ginti ke liye)
//  v2.1 (2026-09-20, 3 columns, label-settings.json, --calibrate) â€” Blue Khata app se BARCODE LABEL print (TSC TTP-244 Pro)
//  App (Stock tab -> item -> ðŸ·ï¸ Label) Firestore "labelJobs" mein hukum likhti hai; yeh script usay
//  TSC printer par TSPL mein seedha chhapti hai. SQL / POS mein KUCH nahi likhti.
//  Chalana:  node label-print.js            (label-auto.bat loop mein chalata hai)
//            node label-print.js --test     (ek test label: "TEST LABEL" / 1234567890128)
// =========================================================
const fs = require('fs');
const os = require('os');
const net = require('net');
const path = require('path');
const { initializeApp, cert, getApps } = require('firebase-admin/app');
const { getFirestore, FieldValue } = require('firebase-admin/firestore');

// ---------------- SETTINGS ----------------
// Label ka naap label-settings.json mein hai (isi folder mein) â€” wahan badlein, script ko haath na lagayein.
const BUSINESS_ID = 'noor-traders';
const { shape: urduShape } = require('./urdu-shape.js');   // v3.9
let UR = null; try { UR = require('./urdu-names.js'); } catch {}   // v5.1: roman2ur (bina AI) — saved Urdu naam na ho to
const DEFAULTS = {
  printer: 'TSC TTP-244 Pro',   // Devices and Printers wala naam
  cols: 3,                      // ek qatar mein kitne labels (roll par 3)
  w: 32, h: 25,                 // EK label ki chaurai / unchai (mm)
  colGap: 3, rowGap: 3,         // labels ke beech gap (mm): dayen-bayen / upar-neeche
  xOffset: 0, yOffset: 0,       // poori qatar ko khiskana (mm) â€” bayen kate to + karein
  showRate: true, speed: 4, density: 8,
  urdu: true,                   // v3.4: English naam ke neeche URDU naam (blueAccess/urduNames se), tasveer bana kar
  urduFont: 'Tahoma,Segoe UI,Arial,Jameel Noori Nastaleeq',   // v3.6: Naskh (Tahoma) chhote label par saaf; Nastaleeq upar se kat-ta tha
  urduPx: 24,                   // Urdu harf ki unchai (dots)
  urduBold: false,              // v3.9.2: Urdu HALKE harf (malik: 'haroof halka') — true = mote
  urduInvert: false,            // agar Urdu ki jagah kala block aaye to true kar dein
  urduMode: 'bitmap',           // v3.9.2 default bitmap (malik: tasveer wali shakl theek thi) · v3.8: 'bitmap' (kati hui chhoti tasveer har label par). 'putbmp-test' = DOWNLOAD/PUTBMP (TSC ~35 label baad rukta tha)
  urduTtf: 'C:\\Windows\\Fonts\\tahomabd.ttf',   // v3.9: urduMode 'ttf' ke liye font (bold Tahoma); 'arialbd.ttf' bhi chal sakta
  urduPt: 10,                   // v3.9.1: TTF Urdu ka size (POINT — TSC mein TTF ka size point mein, 26 = bohat bara tha)
  urduReverse: false,           // v3.9.1: false = printer khud RTL karta hai (test: ulta aaya tha)
  rowsPerJob: 8,                // v3.8: itni qataron (x cols label) ka EK print job · v4.3: wapas 8 (2 par printer har 6 label baad rukta tha)
  rowsMax: 8                    // v4.3
};
const LOCK_PORT = 47816;
// -----------------------------------------------------------------

const DIR = __dirname;
// 2026-10-01 HEARTBEAT: har 30 sec '<script>.alive' mein waqt — doctor 3 min purana dekhe to script ko latki samajh kar dobara chalata hai
const ZINDA = (() => { try { return require('./zinda.js')(__filename, { sql: false }); } catch (e) { const f = require('path').join(__dirname, require('path').basename(__filename, '.js') + '.alive'), w = () => { try { require('fs').writeFileSync(f, String(Date.now())); } catch {} }; w(); setInterval(w, 30000).unref(); return { beat: w, guard: fn => fn }; } })();   // 2026-10-11: 💓 sachi dhadkan (zinda.js) — purani 30-sec khud-likhne wali hatayi
const log = (...a) => console.log(`[${new Date().toLocaleTimeString()}]`, ...a);
// ---- v3.4: URDU raster (PowerShell/System.Drawing) -> TSPL BITMAP (1 bit, TSPL mein 0 = kala) ----
const PS_UR = path.join(DIR, 'urdu-raster.ps1');
const PS_UR_TXT = `param([string]$text,[string]$fonts,[single]$px,[int]$width,[string]$out,[int]$bold=1)
$ErrorActionPreference='Stop'
Add-Type -AssemblyName System.Drawing
$inst=New-Object System.Drawing.Text.InstalledFontCollection
$fam='Arial'; foreach($n in $fonts.Split(',')){ $t=$n.Trim(); foreach($ff in $inst.Families){ if($ff.Name -ieq $t){ $fam=$ff.Name; break } }; if($fam -ne 'Arial'){ break } }
$st=[System.Drawing.FontStyle]::Regular; if($bold -eq 1){ $st=[System.Drawing.FontStyle]::Bold }
$f=New-Object System.Drawing.Font($fam,$px,$st,[System.Drawing.GraphicsUnit]::Pixel)
$sf=New-Object System.Drawing.StringFormat; $sf.Alignment=[System.Drawing.StringAlignment]::Near; $sf.FormatFlags=[System.Drawing.StringFormatFlags]::DirectionRightToLeft
$b0=New-Object System.Drawing.Bitmap 10,10; $g0=[System.Drawing.Graphics]::FromImage($b0); $sz=$g0.MeasureString($text,$f,$width,$sf); $pad=[int][Math]::Ceiling($px*0.35); $h=[int][Math]::Ceiling($sz.Height)+$pad*2; $g0.Dispose(); $b0.Dispose()
$bmp=New-Object System.Drawing.Bitmap $width,$h; $g=[System.Drawing.Graphics]::FromImage($bmp); $g.Clear([System.Drawing.Color]::White)
$g.TextRenderingHint=[System.Drawing.Text.TextRenderingHint]::AntiAliasGridFit
$g.DrawString($text,$f,[System.Drawing.Brushes]::Black,(New-Object System.Drawing.RectangleF 0,$pad,$width,$h),$sf); $g.Dispose()
$wb=[int][Math]::Ceiling($width/8); $out1=New-Object System.Collections.Generic.List[byte]
$out1.Add([byte]($wb -band 255)); $out1.Add([byte]($wb -shr 8)); $out1.Add([byte]($h -band 255)); $out1.Add([byte]($h -shr 8))
for($y=0;$y -lt $h;$y++){ for($xb=0;$xb -lt $wb;$xb++){ $v=0; for($k=0;$k -lt 8;$k++){ $x=$xb*8+$k; $white=$true; if($x -lt $width){ $c=$bmp.GetPixel($x,$y); if(($c.R+$c.G+$c.B) -lt 384){ $white=$false } }; if($white){ $v=$v -bor (0x80 -shr $k) } }; $out1.Add([byte]$v) } }
$bmp.Dispose(); [System.IO.File]::WriteAllBytes($out,$out1.ToArray())
`;
const urCache = new Map(), urFail = new Map();   // v5.1: urFail = key -> waqt (2 min baad dobara koshish)
let urLastErr = '';
const PS_EXE = () => { const p = path.join(process.env.SystemRoot || 'C:\\Windows', 'System32', 'WindowsPowerShell', 'v1.0', 'powershell.exe'); try { if (fs.existsSync(p)) return p; } catch {} return 'powershell.exe'; };
function urduRaster(text, S, widthDots) {
  const key = urKey(text, S, widthDots);
  if (urCache.has(key)) return urCache.get(key);
  if (Date.now() - (urFail.get(key) || 0) < 120000) return null;
  try {
    if (!fs.existsSync(PS_UR) || fs.readFileSync(PS_UR, 'utf8') !== PS_UR_TXT) fs.writeFileSync(PS_UR, PS_UR_TXT);
    const out = path.join(DIR, 'urdu-raster.bin');
    try { fs.unlinkSync(out); } catch {}   // v5.1: purani tasveer kabhi naye naam par na lage
    require('child_process').execFileSync(PS_EXE(), ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', PS_UR, '-text', text, '-fonts', S.urduFont, '-px', String(S.urduPx), '-width', String(widthDots), '-out', out, '-bold', S.urduBold ? '1' : '0'], { timeout: 30000, windowsHide: true });
    return urPut(key, fs.readFileSync(out), S);
  } catch (e) { urLastErr = String((e && (e.stderr ? (String(e.stderr).split(/\r?\n/).find(x => x.trim()) || '').trim() : '') || e.message) || e).slice(0, 140); log('Urdu raster nahi bana: ' + urLastErr); urFail.set(key, Date.now()); if (urFail.size > 500) urFail.clear(); return null; }
}
const urKey = (text, S, widthDots) => text + '|' + widthDots + '|' + S.urduPx + '|' + S.urduInvert + '|' + !!S.urduBold;
// v5.2: PowerShell ke bytes -> tasveer (kaat kar) -> yaad. Dono raaste (madadgar / purana ek dafa wala) isi se.
function urPut(key, b, S) {
    const wb = b[0] | (b[1] << 8), h = b[2] | (b[3] << 8);
    if (!(wb > 0 && h > 0) || b.length < 4 + wb * h) throw new Error('Urdu tasveer adhoori');
    let data = b.subarray(4);
    if (S.urduInvert) data = Buffer.from(data.map(x => 255 - x));
    const r = { wb, h, data: data.toString('latin1') };
    // v3.8: KAAT — sirf likhai wala hissa (safed byte = 0xFF). x byte-wise, y line-wise. Invert par nahi.
    if (!S.urduInvert) { let x0 = wb, x1 = -1, y0 = h, y1 = -1;
      for (let y = 0; y < h; y++) for (let xb = 0; xb < wb; xb++) if (data[y * wb + xb] !== 0xFF) { if (xb < x0) x0 = xb; if (xb > x1) x1 = xb; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      if (x1 >= 0) { const cw = x1 - x0 + 1, out = Buffer.alloc(cw * (y1 - y0 + 1));
        for (let y = y0; y <= y1; y++) data.copy(out, (y - y0) * cw, y * wb + x0, y * wb + x1 + 1);
        r.crop = { xb: x0, y: y0, wb: cw, h: y1 - y0 + 1, data: out.toString('latin1') }; } }
    r.data = safeBits(r.data); if (r.crop) r.crop.data = safeBits(r.crop.data);   // v4.2
    if (urCache.size > 2000) urCache.clear();
    urCache.set(key, r); urFail.delete(key); urLastErr = ''; urSaveSoon(); return r;
}
// v5.2: Urdu tasveerein disk par bhi yaad (label-urdu.json) - PC / script dobara chale to pehla label bhi foran. Font ki setting badle to yaad khud be-kaar.
const UR_FILE = path.join(DIR, 'label-urdu.json'); let urSaveT = null;
function urSaveSoon() { if (!LS || urSaveT) return; urSaveT = setTimeout(() => { urSaveT = null; try { const o = {}; for (const [k, r] of [...urCache].slice(-1500)) if (r && r.crop) o[k] = [r.wb, r.h, r.crop.xb, r.crop.y, r.crop.wb, r.crop.h, Buffer.from(r.crop.data, 'latin1').toString('base64')]; fs.writeFileSync(UR_FILE + '.tmp', JSON.stringify({ f: settings().urduFont, o })); fs.renameSync(UR_FILE + '.tmp', UR_FILE); } catch (e) { log('label-urdu.json: ' + e.message); } }, 20000); urSaveT.unref?.(); }
function urLoad() { try { const S = settings(), d = JSON.parse(fs.readFileSync(UR_FILE, 'utf8')); if (d.f !== S.urduFont || S.urduMode === 'putbmp-test') return; for (const k in d.o) { const a = d.o[k]; urCache.set(k, { wb: a[0], h: a[1], data: '', crop: { xb: a[2], y: a[3], wb: a[4], h: a[5], data: Buffer.from(a[6], 'base64').toString('latin1') } }); } } catch {} }
// v5.2: tasveer PEHLE se (label-wa sawal poochte hi, aur hukum uthate waqt saath saath) - madadgar se; na ho to purana raasta
async function urduPrep(text, S) {
  if (!text || !S.urdu || S.urduMode === 'ttf') return null; const w = urW(S), key = urKey(String(text), S, w); if (urCache.has(key)) return urCache.get(key);
  if (LS && Date.now() - (urFail.get(key) || 0) >= 120000) { const r = await LS.raster(String(text), S.urduFont, S.urduPx, w, !!S.urduBold); if (r && r.ok) { try { return urPut(key, Buffer.from(r.ok, 'base64'), S); } catch (e) { log('Urdu tasveer: ' + e.message); } } else if (r && r.err) log('Urdu tasveer (madadgar): ' + r.err.slice(0, 120)); }
  return urduRaster(String(text), S, w);
}
// v4.2: TSC 'foran hukm' (ESC ! R = reset, ESC ! P = pause …) BITMAP ke andar bhi pakar leta hai -> label ka baqi hissa ghayab.
// 0x1B -> 0x1F, 0x7E -> 0x7F (1 = safed: sirf ek pixel aur safed)
const safeBits = str => String(str).replace(/[\x1B\x7E]/g, c => c === '\x1B' ? '\x1F' : '\x7F');
let LS = null;   // v5.2: ⚡ label-srv.js (ek chalta PowerShell) — sirf jab yeh service chal rahi ho, test wale hukum purane raaste se
let urduMap = {}, urduAt = 0;
async function urduNames() {
  if (Date.now() - urduAt < 5 * 60000) return urduMap;
  if (urduAt && Object.keys(urduMap).length) { urduAt = Date.now(); urduFetch(); return urduMap; }   // v5.2: label intezar na kare - pichhli list foran, nayi peeche se
  await urduFetch(); return urduMap;
}
async function urduFetch() {
  try { const d = await db.collection('businesses').doc(BUSINESS_ID).collection('blueAccess').doc('urduNames').get(); urduMap = (d.exists && d.data().map) || {}; } catch (e) { log('urduNames nahi mile: ' + e.message); }
  urduAt = Date.now();
}
// v5.2: item ka Urdu (save hua naam, na ho to roman2ur bina AI)
async function urduOf(itemId, name, S) {
  if (!S.urdu) return { ur: '', st: 'band (label-settings)' };
  const umap = await urduNames(), saved = String(umap[String(itemId)] || ''); if (saved) return { ur: saved, st: 'ok' };
  let r = ''; if (UR && UR.roman2ur) { const t0 = String(name || '').replace(/\s+/g, ' ').trim(); if (/[a-z]/i.test(t0)) { try { r = String(UR.roman2ur(t0.slice(0, 60)) || ''); } catch {} } }
  return { ur: r, st: r ? 'roman' : 'naam nahi' + (Object.keys(umap).length ? '' : ' (Urdu list khali)') };
}
function settings() {
  try { return { ...DEFAULTS, ...JSON.parse(fs.readFileSync(path.join(DIR, 'label-settings.json'), 'utf8')) }; }
  catch { return { ...DEFAULTS }; }
}
if (!getApps().length) initializeApp({ credential: cert(require(path.join(DIR, 'firebase-key.json'))) });
const db = getFirestore();
const jobCol = db.collection('businesses').doc(BUSINESS_ID).collection('labelJobs');

const DOT = 8;   // TTP-244 Pro: 203 dpi = 8 dot fi mm
// ---------- v3: LABEL NUMBER (roz 1 se, har item ka apna) ----------
const NUM_FILE = path.join(DIR, 'label-numbers.json');
const MON = 'ABCDEFGHIJKL';
const dayKey = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
const dayCode = () => { const d = new Date(); return String(d.getDate() % 10) + MON[d.getMonth()]; };
const dateTag = () => { const d = new Date(); return d.getDate() + '-' + 'JFMAMJJASOND'[d.getMonth()]; };   // v4.9 (2026-10-27): malik — label par number nahi, aaj ki tareekh + mahine ka harf ('27-O') — larka aaj ke packet jaldi pehchane, maal mix na ho
function nextNums(itemId, copies) {
  let store = { day: '', items: {} };
  try { store = JSON.parse(fs.readFileSync(NUM_FILE, 'utf8')) || store; } catch {}
  const day = dayKey();
  if (store.day !== day) store = { day, items: {} };
  const key = String(itemId || 'x');
  const from = (Number(store.items[key]) || 0) + 1, to = from + copies - 1;
  store.items[key] = to;
  try { fs.writeFileSync(NUM_FILE, JSON.stringify(store)); } catch (e) { log('label-numbers.json nahi likhi: ' + e.message); }
  return { from, to, code: dayCode() };
}
const clean = (s, n) => String(s ?? '').replace(/[^\x20-\x7e]/g, ' ').replace(/["\\]/g, "'").replace(/\s+/g, ' ').trim().slice(0, n);
const num = v => String(Math.round((Number(v) || 0) * 1000) / 1000);
const money = v => (Math.round((Number(v) || 0) * 100) / 100).toLocaleString('en-US', { maximumFractionDigits: 2 });

// Ek label ka mawad â€” x0 = is column ka bayan kinara (dots)
// v3.7: 1-bit BMP (TSPL DOWNLOAD/PUTBMP) — raster ki bits: 1 = safed, 0 = kala -> palette[0] kala, palette[1] safed
function bmp1(r, uh) {
  const wpx = r.wb * 8, rowB = Math.ceil(r.wb / 4) * 4, size = 62 + rowB * uh, b = Buffer.alloc(size, 0);
  b.write('BM', 0, 'latin1'); b.writeUInt32LE(size, 2); b.writeUInt32LE(62, 10);
  b.writeUInt32LE(40, 14); b.writeInt32LE(wpx, 18); b.writeInt32LE(uh, 22); b.writeUInt16LE(1, 26); b.writeUInt16LE(1, 28);
  b.writeUInt32LE(0, 30); b.writeUInt32LE(rowB * uh, 34); b.writeInt32LE(2835, 38); b.writeInt32LE(2835, 42); b.writeUInt32LE(2, 46); b.writeUInt32LE(2, 50);
  b.writeUInt32LE(0x00000000, 54); b.writeUInt32LE(0x00FFFFFF, 58);
  const src = Buffer.from(r.data, 'latin1');
  for (let y = 0; y < uh; y++) { const dst = 62 + (uh - 1 - y) * rowB; src.copy(b, dst, y * r.wb, y * r.wb + r.wb); for (let k = r.wb; k < rowB; k++) b[dst + k] = 0xFF; }
  return b.toString('latin1');
}
const urW = S => Math.floor((S.w * DOT - 2 * Math.round(1.5 * DOT)) / 8) * 8;
function labelCmds(S, j, x0, tag, ur) {
  const W = S.w * DOT, H = S.h * DOT, m = Math.round(1.5 * DOT), y0 = Math.round(S.yOffset * DOT);
  const ttf = S.urdu && ur && S.urduMode === 'ttf';   // v3.9
  const urR = (S.urdu && ur && !ttf) ? urduRaster(String(ur), S, urW(S)) : null;   // v3.4: Urdu bitmap
  const code = clean(j.code, 40), qty = Number(j.qty) || 1;
  const nameMax = Math.floor((W - 2 * m) / (Number(S.charW) || 14));   // v3.5: font "2" asal mein ~14 dot chaura (12 par naam dayen se kat-ta tha)
  const name = clean(j.name, 60) + (qty !== 1 ? ' - ' + num(qty) : '');
  let l1 = name, l2 = '';
  if (name.length > nameMax) { const cut = name.lastIndexOf(' ', nameMax); const at = cut > nameMax / 2 ? cut : nameMax; l1 = name.slice(0, at).trim(); l2 = name.slice(at).trim().slice(0, nameMax); }
  const digits = /^\d+$/.test(code);
  const modules = digits ? (1 + Math.floor(code.length / 2) + (code.length % 2 ? 2 : 0) + 1) * 11 + 13 : (code.length + 3) * 11 + 13;
  const narrow = modules * 2 <= W - 2 * m ? 2 : 1;
  const bw = modules * narrow, bx = x0 + Math.max(m, Math.round((W - bw) / 2));
  const bh = Math.round(H * ((urR || ttf) ? (l2 ? 0.20 : 0.24) : 0.34));   // v3.5: Urdu + 2 line naam ho to barcode thora chhota
  const out = [`TEXT ${x0 + m},${y0 + m},"2",0,1,1,"${l1}"`];
  let y = y0 + m + 22;
  if (l2) { out.push(`TEXT ${x0 + m},${y},"2",0,1,1,"${l2}"`); y += 22; }
  if (ttf) { const pt = Math.max(5, Math.min(30, Number(S.urduPt) || 10)), dots = Math.round(pt * 203 / 72);
    const t = Buffer.from(urduShape(String(ur), { reverse: S.urduReverse === true }).replace(/"/g, ''), 'utf8').toString('latin1');
    out.push(`TEXT ${x0 + m},${y},"UR.TTF",0,${pt},${pt},"${t}"`); y += dots + 6; }   // v3.9.1: point size   // v3.9: Urdu as TEXT (font printer mein)
  if (urR) { const uh = Math.min(urR.h, 56), c = urR.crop;
    if (S.urduMode === 'putbmp-test') out.push(`PUTBMP ${x0 + m},${y},"UR.BMP"`);
    else if (c && c.y < uh) { const ch = Math.min(c.h, uh - c.y); out.push(`BITMAP ${x0 + m + c.xb * 8},${y + c.y},${c.wb},${ch},0,${c.data.slice(0, c.wb * ch)}`); }   // v3.8: kati hui (chhoti)
    else if (!c) out.push(`BITMAP ${x0 + m},${y},${urR.wb},${uh},0,${urR.data.slice(0, urR.wb * uh)}`);
    y += uh + 2; }
  out.push(`BARCODE ${bx},${y + 4},"128",${bh},0,0,${narrow},${narrow},"${code}"`);   // v4.2: readable 0 — code neeche khud likhte hain
  // v4.2: code BAYEN + number DAYEN, aapas mein nahi chadhte (pehle number barcode ke code ke upar aa jata tha)
  { const ty = y + 4 + bh + 3, tg = tag ? String(tag) : '', tgBig = !!tg && /^\d{1,2}-[A-Z]$/.test(tg), tw = tg.length * (tgBig ? 12 : 8), room = W - 2 * m - (tg ? tw + 8 : 0);   // v4.9: tareekh ('27-O') font "2" (12 dot) — bara; batch no font "1"
    const big = code.length * 12 <= room, cw = code.length * (big ? 12 : 8);
    const cx = tg ? x0 + m : x0 + Math.max(m, Math.round((W - cw) / 2));
    out.push(`TEXT ${cx},${ty},"${big ? 2 : 1}",0,1,1,"${code}"`);
    if (tg) out.push(`TEXT ${x0 + W - m - tw},${ty + (big || tgBig ? (tgBig ? 0 : 6) : 0)},"${tgBig ? 2 : 1}",0,1,1,"${tg}"`); }
  // rate ki line 4 dot upar (neeche kinare se kat rahi thi)
  if (S.showRate && Number(j.rate) > 0) out.push(`TEXT ${x0 + m},${y0 + H - m - 24},"2",0,1,1,"Rs ${money(j.rate)}"`);
  return out;
}
function rowHead(S) {
  const rowW = S.cols * S.w + (S.cols - 1) * S.colGap;
  return [`SIZE ${rowW} mm,${S.h} mm`, `GAP ${S.rowGap} mm,0 mm`, `SPEED ${S.speed}`, `DENSITY ${S.density}`, 'DIRECTION 1', `REFERENCE ${Math.round(S.xOffset * DOT)},0`, ...(S.urduMode === 'ttf' ? ['CODEPAGE UTF-8'] : [])];   // v3.9
}
// Ek hukum ke copies ko qataron mein baant kar TSPL (har qatar = ek PRINT)
// v3.8: ek hukum -> kai CHHOTE print jobs (har job rowsPerJob qataren), taake TSC ka buffer na bhare
const copiesOf = j => Math.max(1, Math.min(200, Math.floor(Number(j.copies) || 1))) + Math.max(0, Math.min(50, Math.floor(Number(j.x) || 0)));   // v5.0: + zyada (Godam 2)
const rowsPer = S => Math.max(1, Math.min(Number(S.rowsMax) || 8, Math.floor(Number(S.rowsPerJob) || 8)));   // v4.3: 8 qatar fi hissa
function tspl(S, j, nums, ur) {
  const copies = copiesOf(j);
  const per = rowsPer(S);
  const jobs = []; let out = null, rows = 0;
  const head = () => { const h = rowHead(S); if (S.urdu && ur && S.urduMode === 'putbmp-test') { const r = urduRaster(String(ur), S, urW(S)); if (r) { const bm = bmp1(r, Math.min(r.h, 56)); h.push(`DOWNLOAD "UR.BMP",${bm.length},${bm}`); } } return h; };
  for (let done = 0; done < copies; ) {
    if (!out) { out = head(); rows = 0; }
    out.push('CLS');
    for (let c = 0; c < S.cols && done < copies; c++, done++)
      out.push(...labelCmds(S, j, c * (S.w + S.colGap) * DOT, j.batch ? clean(j.batch, 16) : dateTag(), ur));   // v4.5: 🏭 factory batch no (factory-post.js) number ki jagah
    out.push('PRINT 1,1'); rows++;
    if (rows >= per || done >= copies) { out.push(''); jobs.push(out.join('\r\n')); out = null; }
  }
  return jobs;
}
// Test: teeno labels par box + naap (alignment dekhne ke liye)
function tsplTest(S) {
  const out = rowHead(S); out.push('CLS');
  for (let c = 0; c < S.cols; c++) {
    const x0 = c * (S.w + S.colGap) * DOT, W = S.w * DOT, H = S.h * DOT, y0 = Math.round(S.yOffset * DOT);
    out.push(`BOX ${x0 + 2},${y0 + 2},${x0 + W - 2},${y0 + H - 2},2`);
    out.push(...labelCmds(S, { name: `TEST ${c + 1} ${S.w}x${S.h}`, code: '123456', qty: 1, rate: 100 }, x0, dayCode() + '-' + (c + 1)));
  }
  out.push('PRINT 1,1', '');
  return out.join('\r\n');
}

// v3.9: Urdu TTF font printer ke FLASH mein (ek dafa fi process; flash band hone par bhi rehta hai)
let ttfSent = false;
function fontJob(S) {
  const f = String(S.urduTtf || DEFAULTS.urduTtf); const b = fs.readFileSync(f);
  return 'KILL F,"UR.TTF"\r\n' + `DOWNLOAD F,"UR.TTF",${b.length},` + b.toString('latin1') + '\r\nEOP\r\n';
}
// v4.4: font printer ke FLASH mein sirf EK dafa (label-font.json yaad rakhti hai: printer + font + size). Pehle har script-start par
//       KILL + DOWNLOAD hota tha — printer flash likhte waqt aaye hukum CHHOR deta tha (malik: U wali 2 qatar bilkul khali).
//       Bhejne ke baad line khali + 20 s intezar, phir label. Dobara bhejna ho: LABEL-URDU-FONT.bat (--send-font).
const FONT_FILE = path.join(DIR, 'label-font.json');
const fontSig = S => { const f = String(S.urduTtf || DEFAULTS.urduTtf); let n = 0; try { n = fs.statSync(f).size; } catch {} return { printer: S.printer, font: f, size: n }; };
async function ensureFont(S, force = false) {
  if (S.urduMode !== 'ttf' && !force) return null;
  if (ttfSent && !force) return null;
  const sig = fontSig(S);
  if (!force) { try { const o = JSON.parse(fs.readFileSync(FONT_FILE, 'utf8')); if (o && o.printer === sig.printer && o.font === sig.font && o.size === sig.size && sig.size > 0) { ttfSent = true; return null; } } catch {} }
  let err = null; try { err = await sendRaw(fontJob(S), S.printer); } catch (e) { err = e; }
  if (err) { log('Urdu font printer mein nahi gaya: ' + err.message); return err; }
  log(`Urdu font printer ko bheja (${path.basename(sig.font)}, ${Math.round(sig.size / 1024)} KB) — printer flash mein likh raha hai, 20 s intezar…`);
  await waitQueue(S.printer, 0, 120000); await new Promise(r => setTimeout(r, 20000));
  try { fs.writeFileSync(FONT_FILE, JSON.stringify({ ...sig, at: Date.now() })); } catch {}
  ttfSent = true; log('Urdu font tayyar'); return null;
}
const RAW_PART = String.raw`# 2026-10-02 TEZ PRINT: C# helper ek dafa RawCached.dll mein compile, phir har print par sirf load (pehle har dafa compile = 3-8 sec)
$dll=Join-Path $PSScriptRoot 'RawCached.dll'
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
Add-Type -Path $dll`;
// v5.2: madadgar chal raha ho to wahi bhejta hai (naya PowerShell nahi khulta). DOHRA NAHI: hindse us ko de diye aur jawab na aaya = 'shak' wali ghalti, dobara kabhi nahi bheja jata.
async function sendRaw(text, printerName, docName = 'Label') {
  const file = path.join(DIR, 'label-print.bin');
  fs.writeFileSync(file, Buffer.from(text, 'latin1'));
  if (LS && LS.ready()) { const r = await LS.send(printerName, file, docName);
    if (r.ok != null) return null; if (r.err) return new Error(r.err.slice(0, 200)); if (r.gone) { const e = new Error('Printer se jawab nahi aaya, label shayad nikal chuke hon. Pehle printer dekhein, phir baqi bhejein'); e.shak = true; return e; } }
  const ps = `
$ErrorActionPreference='Stop'
$bytes=[System.IO.File]::ReadAllBytes('${file.replace(/'/g, "''")}')
${RAW_PART}
[RawCached]::Send('${String(printerName).replace(/'/g, "''")}',$bytes,'${String(docName).replace(/'/g, '')}')
`;
  const psFile = path.join(DIR, 'label-raw.ps1');
  fs.writeFileSync(psFile, ps);
  return new Promise(res => {
    require('child_process').execFile(PS_EXE(), ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', psFile],
      { timeout: 30000 }, (err, so, se) => { if (err) err.message = String(se || '').trim().split(/\r?\n/)[0] || err.message; res(err); });
  });
}

// v4.0: 🖨 LIVE + ✕ CANCEL — printer ki Windows line (spooler) dekhna / saaf karna
const psq = s => "'" + String(s || '').replace(/'/g, "''") + "'";
async function psRun(cmd, ms = 20000) {
  if (LS && LS.ready()) { const r = await LS.cmd(cmd, ms); if (r.ok != null) return r.ok.trim(); if (r.err) return null; }   // v5.2: madadgar se (naya PowerShell nahi)
  return new Promise(res => require('child_process').execFile(PS_EXE(), ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-Command', cmd], { timeout: ms, windowsHide: true }, (e, so) => res(e ? null : String(so || '').trim())));
}
async function queueCount(printer) {   // abhi printer ki line mein kitne (chhape / retained wale nahi)
  const o = await psRun(`@(Get-PrintJob -PrinterName ${psq(printer)} -ErrorAction SilentlyContinue | Where-Object { $_.JobStatus -notmatch 'Printed|Deleted' }).Count`);
  const n = Number(o); return Number.isFinite(n) ? n : 0;
}
async function waitQueue(printer, max = 1, ms = 90000, stopIf = () => false) {   // agla hissa tab bhejo jab line mein <= max ho — ginti asal chhapai jaisi, cancel foran
  const t0 = Date.now(); while (Date.now() - t0 < ms) { if (stopIf()) return; if (await queueCount(printer) <= max) return; await new Promise(r => setTimeout(r, 2500)); }   // v4.1: cancel aaye to intezar foran khatam
}
// v5.3: NISHAN (label-mark.json) - printer ko kitne ja chuke. Net beech mein toote / script gire to 'chhap gaye' ka jawab gum na ho: pehle hukum 'fail, 0 chhape' ban jata tha aur larka dobara chhaap leta.
const MARK_FILE = path.join(DIR, 'label-mark.json'); let MK = {}; try { MK = JSON.parse(fs.readFileSync(MARK_FILE, 'utf8')) || {}; } catch {}
function mark(id, v) { if (v) MK[id] = { ...MK[id], ...v, at: Date.now() }; else delete MK[id]; for (const k in MK) if (Date.now() - (Number(MK[k].at) || 0) > 26 * 3600e3) delete MK[k]; try { fs.writeFileSync(MARK_FILE, JSON.stringify(MK)); } catch (e) { log('label-mark.json: ' + e.message); } }
const UND = k => ({ stuck: FieldValue.delete(), ...(k ? {} : { error: FieldValue.delete() }) });
async function finish(id, data) {   // aakhri haal: na likha jaye to nishan mein para rehta hai, har 20 s dobara (label dobara NAHI)
  mark(id, { fin: data }); try { await jobCol.doc(id).update({ ...UND(data.error), ...data }); mark(id, null); return true; } catch (e) { log(`⚠️ ${id}: haal app tak nahi pohancha (${String(e.message).slice(0, 60)}), dobara likhunga`); return false; }
}
async function finRetry() { for (const id of Object.keys(MK)) { const f = MK[id].fin; if (!f || live.has(id)) continue; try { await jobCol.doc(id).update({ ...UND(f.error), ...f }); mark(id, null); } catch (e) { if (e.code === 5) mark(id, null); else return; } } }

const busy = new Set();
const live = new Map();   // v4.1: jo hukum ABHI yeh script chhap rahi hai -> { cancel } (cancel watcher yahin jhanda lagata hai)
let queue = Promise.resolve();
const later = fn => { queue = queue.then(fn).catch(e => { log('Masla: ' + e.message); if (e?.code === 16 || /UNAUTHENTICATED|invalid authentication credentials/i.test(String(e?.message))) { log('Firebase ka rabta toot gaya (UNAUTHENTICATED) — script 30 sec mein nayi chabi se dobara shuru hogi'); setTimeout(() => process.exit(1), 500); } }); };   // 2026-09-30: pehle bas likh kar aage chal padti thi, bill atak jate

// v5.2: atki line, chhape hue magar pare label, wajah — sab label-line.js. lost = line se hataye gaye label us hukum par likho (chahe 'done' ho chuka ho)
const KAAM = path.join(DIR, 'label-print.kaam'), kaam = () => { try { fs.writeFileSync(KAAM, String(Date.now())); } catch {} };   // v5.2: 'kaam ho raha hai' — doctor taaza dekhe to band nahi karta
const baqiTxt = (n, why) => `${n} label shayad nahi nikle (${String(why || '').split(' — ')[0]}) — gin kar ▶ Baqi dabayein`.slice(0, 300);
const LINE = require('./label-line.js')({ ps: psRun, psq, printer: () => settings().printer, log, beat: kaam, nap: ms => new Promise(r => setTimeout(r, LS && LS.ready() ? Math.min(ms, 1200) : ms)),   // v5.3: madadgar ke saath sawal halka, agla hissa der se na jaye
  lost: async (id, n, why) => {
    if (live.has(id)) return;   // chalta hukum khud likhega
    const f = MK[id] && MK[id].fin; if (f) { if (f.status === 'done') mark(id, { fin: { ...f, status: 'failed', sent: Math.max(0, (Number(f.total) || 0) - n), error: baqiTxt(n, why) } }); return; }   // v5.3: 'chhap gaye' abhi app tak gaya hi nahi (net band) = wohi jawab badlo
    lostPut(id, n, why, 5);
  } });
async function lostPut(id, n, why, k) {
  const ref = jobCol.doc(id);
  try { await db.runTransaction(async t => { const c = (await t.get(ref)).data(); if (!c || c.status !== 'done') return; const tot = Number(c.total) || copiesOf(c); t.update(ref, { status: 'failed', sent: Math.max(0, tot - n), total: tot, error: baqiTxt(n, why), doneAt: Date.now() }); }); log(`⚠ ${id}: ${n} label line se hataye — app mein ▶ Baqi`); }
  catch (e) { log('Baqi label likhne mein masla: ' + e.message); if (k > 0) setTimeout(() => lostPut(id, n, why, k - 1), 20000); }
}

async function handle(doc) {
  if (busy.has(doc.id)) return;
  busy.add(doc.id); kaam();
  const ctl = { cancel: false }; live.set(doc.id, ctl);
  let beat = null;
  try {
    const ref = jobCol.doc(doc.id), id = doc.id, t0 = Date.now(), tm = {}, S = settings();
    const d0 = doc.pre || (typeof doc.data === 'function' ? doc.data() : null) || {};
    const preUr = d0.itemId != null ? urduOf(d0.itemId, d0.name, S).then(u => urduPrep(u.ur, S)).catch(() => {}) : null;   // v5.2: Urdu tasveer hukum pakka hone ke SAATH saath
    const preL = LS && LS.ready() ? LINE.look().catch(() => null) : null;
    const j = await db.runTransaction(async t => {
      const cur = (await t.get(ref)).data();
      if (!cur || cur.status !== 'new') return null;
      if (cur.cancelReq) { t.update(ref, { status: 'cancelled', sent: 0, doneAt: Date.now() }); return { cancelledEarly: true, ...cur }; }   // v4.0: line mein hi cancel
      t.update(ref, { status: 'printing', pc: os.hostname(), pickedAt: Date.now(), beatAt: Date.now(), sent: 0, total: copiesOf(cur) });
      return cur;
    });
    if (!j) return;
    if (j.cancelledEarly) { log(`✕ Cancel (line mein): ${j.name} ${j.code}`); return; }
    tm.p = Math.max(0, t0 - (Number(j.at) || t0)); tm.c = Date.now() - t0;   // hukum likhne se uthane tak · pakka karne mein
    beat = setInterval(() => { ref.update({ beatAt: Date.now() }).catch(() => {}); }, 20000);   // v4.1: dhadkan — app / doosra sweep 'atka hua' na samjhe
    // 2 ghante se purana hukum na chhapo: PC band raha ho to subah dher na nikle
    const age = Date.now() - (Number(j.at) || 0);
    if (age > 2 * 3600 * 1000) { await finish(id, { status: 'skipped', error: 'purana hukum (2 ghante se zyada), dobara bhejein', doneAt: Date.now() }); log(`Chhora (purana): ${j.name} ${j.code}`); return; }
    // v5.2: hukum der se utha (script / net band tha) aur isi bande ne isi item ka NAYA hukum bhej diya = purana chhoro (warna dono chhapte)
    if (age > 3 * 60000) { let nw = false; try { nw = (await jobCol.where('at', '>', Number(j.at) || 0).limit(200).get()).docs.some(x => { const d = x.data() || {}; return x.id !== id && d.by === j.by && String(d.code) === String(j.code) && !['cancelled', 'failed', 'skipped'].includes(d.status); }); } catch {}
      if (nw) { await finish(id, { status: 'skipped', error: 'isi item ka naya hukum aa chuka, yeh purana nahi chhapa', doneAt: Date.now() }); log(`Chhora (naya hukum aa chuka): ${j.name} ${j.code}`); return; } }
    const copies2 = copiesOf(j);
    const nums = nextNums(j.code || j.itemId, copies2);            // v3.3: har BARCODE (sub-barcode) ka apna silsila — surf 1kg alag, 2kg alag
    const t1 = Date.now(); if (preUr) await preUr;
    const U = await urduOf(j.itemId, j.name, S), ur = U.ur; let urState = U.st;   // v3.4 / v5.1: save hua naam, na ho to roman2ur (bina AI) — Urdu line kabhi gayab nahi
    if (ur && S.urduMode !== 'ttf' && !(await urduPrep(ur, S))) urState = '✕ tasveer nahi bani: ' + (urLastErr || '?');   // v5.1: na bane to wajah app ko
    tm.u = Date.now() - t1;
    let err = (S.urdu && ur) ? await ensureFont(S) : null;   // v3.9
    // v3.8: chhote jobs ek ke baad ek · v4.0: har hisse se pehle cancel dekho, line khali hone tak ruko (ginti = asal chhapai), ginti likho
    const SX = (ur && S.urduMode !== 'ttf') || copies2 >= 100 ? { ...S, rowsPerJob: Math.min(rowsPer(S), 4), rowsMax: Math.min(Number(S.rowsMax) || 8, 4) } : S;   // v4.6: Urdu tasveer = chhote hisse · v4.7: bara order bhi
    const parts = err ? [] : tspl(SX, j, nums, ur), perPart = rowsPer(SX) * Math.max(1, Number(S.cols) || 1);
    let sent = 0, cancelled = false, gone = 0;
    const stuck = why => ref.update(why ? { stuck: { at: Date.now(), why } } : { stuck: FieldValue.delete(), beatAt: Date.now() }).catch(() => {});
    for (let k = 0; k < parts.length && !err; k++) {
      if (ctl.cancel) { cancelled = true; break; }   // v4.1: watcher ne jhanda lagaya
      const w = await LINE.ready(id, { cancel: () => ctl.cancel, stuck, first: k === 0 ? preL : null });   // v5.2: ruka = wajah app ko, atki line khud saaf
      if (w === 'cancel' || ctl.cancel) { cancelled = true; break; } if (w && w.lost != null) { gone = w.lost; err = Error('line'); break; } if (w !== 'ok') { err = w; break; }
      if (k > 0) { try { if (((await ref.get()).data() || {}).cancelReq) { cancelled = true; break; } } catch {} }   // pehle hisse par abhi abhi dekha ja chuka (upar)
      kaam(); if (k === 0) tm.k = Date.now() - (Number(j.at) || t0);   // hukum likhne se printer ko jane tak
      const upto = Math.min(copies2, (k + 1) * perPart), nm = LINE.name(id, upto - sent); mark(id, { fl: upto, tot: copies2 });
      const ts = Date.now(); err = await sendRaw(parts[k], S.printer, nm); if (k === 0) tm.s = Date.now() - ts;
      if (err) { if (err.shak) sent = upto; else LINE.drop(nm); break; }
      sent = upto; mark(id, { fl: 0, sent });
      if (k < parts.length - 1) { await new Promise(r => setTimeout(r, 400));   // v4.7: saans
        ref.update({ sent: Math.max(0, sent - perPart), total: copies2, beatAt: Date.now() }).catch(() => {}); }   // line mein abhi ek hissa — chhap chuke ≈ pichhle
    }
    if (!cancelled && !err && ctl.cancel) cancelled = true;   // v4.1: aakhri hissa bhejte hi cancel aaya — line saaf karo
    if (cancelled) {
      const n = await LINE.clean(id).catch(() => 0);   // v5.2: sirf ISI hukum ke label hatao (pehle doosre item ke bhi hat jate the)
      const done0 = Math.max(0, sent - (n || (sent ? perPart : 0)));
      await finish(id, { status: 'cancelled', sent: done0, total: copies2, doneAt: Date.now() });
      log(`✕ Cancel: ${j.name} — ~${done0} / ${copies2} chhapne ke baad`); return;
    }
    if (err) {
      if (!gone && sent > 0 && !err.shak && err.message !== 'line') gone = await LINE.clean(id).catch(() => 0);
      const ok0 = err.shak ? sent : Math.max(0, sent - gone);
      await finish(id, { status: 'failed', error: err.message === 'line' ? baqiTxt(copies2 - ok0, 'print line atak gayi') : String(err.message).slice(0, 300), sent: ok0, total: copies2, doneAt: Date.now() });   // v4.6: sent = jitne asal mein nikle, app ka Baqi isi se
      log(`Label NAHI chhapa: ${j.name} — ~${ok0} / ${copies2} · ${err.message}`); }
    else { await finish(id, { status: 'done', sent: copies2, total: copies2, doneAt: Date.now(), numFrom: nums.from, numTo: nums.to, numCode: nums.code, day: dayKey(), ur: String(urState).slice(0, 160), tm });
      log(`Label chhapa: ${j.name}${Number(j.qty) !== 1 ? ' - ' + num(j.qty) : ''} x ${copies2} · printer ko ${(tm.k / 1000).toFixed(1)} s mein (uthaya ${(tm.p / 1000).toFixed(1)} · pakka ${(tm.c / 1000).toFixed(1)} · Urdu ${(tm.u / 1000).toFixed(1)} · bheja ${((tm.s || 0) / 1000).toFixed(1)})`); }
  } finally { busy.delete(doc.id); live.delete(doc.id); if (beat) clearInterval(beat); }
}

// v4.1: ✕ CANCEL WATCHER — app ne cancelReq likha: chhap raha (yahin) = jhanda; line wala = foran cancelled; atka hua = cancelled + line saaf
const STALE = 3 * 60 * 1000;
const lastBeat = d => Number(d.beatAt) || Number(d.pickedAt) || Number(d.at) || 0;
async function onCancel(doc) {
  const id = doc.id, d = doc.data() || {};
  if (!d.cancelReq || !['new', 'printing'].includes(d.status)) return;
  if (live.has(id)) { if (!live.get(id).cancel) { live.get(id).cancel = true; log(`✕ Cancel aaya (chhap raha): ${d.name} — agla hissa nahi jayega`); } return; }
  if (busy.has(id)) return;   // abhi uthaya ja raha hai — handle() khud dekh lega
  if (d.status === 'printing' && d.pc && d.pc !== os.hostname() && Date.now() - lastBeat(d) < STALE) return;   // doosra PC zinda chhap raha — woh khud karega
  const ref = jobCol.doc(id);
  const r = await db.runTransaction(async t => {
    const cur = (await t.get(ref)).data();
    if (!cur || !cur.cancelReq || !['new', 'printing'].includes(cur.status) || live.has(id)) return null;
    t.update(ref, { status: 'cancelled', sent: Number(cur.sent) || 0, doneAt: Date.now() });
    return cur;
  });
  if (!r) return;
  if (r.status === 'printing' && (!r.pc || r.pc === os.hostname()) && !live.size) { try { await LINE.clean(id); } catch {} }   // sirf isi hukum ke hisse
  log(`✕ Cancel (${r.status === 'new' ? 'line mein — foran' : 'atka hua'}): ${r.name} ${r.code}`);
}
// v4.1: ATKE HUE 'printing' — script beech mein band hui (PC restart / doctor) to hukum hamesha 'printing' par reh jata tha
async function sweepStuck(first) {
  const s = await jobCol.where('status', '==', 'printing').get();
  for (const doc of s.docs) {
    const id = doc.id, d = doc.data() || {};
    if (live.has(id) || busy.has(id)) continue;
    const mine = !d.pc || d.pc === os.hostname();
    if (!(mine || Date.now() - lastBeat(d) > STALE)) continue;
    if (!first && mine && Date.now() - lastBeat(d) < 60000) continue;   // abhi abhi shuru hua (race) — agli dafa
    const mk = mine ? MK[id] : null; if (mk && mk.fin) { await finRetry(); continue; }   // v5.2: chhap chuke the, sirf jawab likhna reh gaya tha
    const ref = jobCol.doc(id), tot = Number(d.total) || Number(d.copies) || 0, sent = Math.max(Number(d.sent) || 0, Number(mk && (mk.fl || mk.sent)) || 0), full = tot > 0 && sent >= tot && !(mk && mk.fl);
    const ok = await db.runTransaction(async t => {
      const cur = (await t.get(ref)).data(); if (!cur || cur.status !== 'printing' || live.has(id)) return false;
      t.update(ref, cur.cancelReq ? { status: 'cancelled', doneAt: Date.now() }
        : full ? { status: 'done', sent, doneAt: Date.now() } : { status: 'failed', sent, error: `ruk gaya, taqreeban ${sent} / ${tot} printer ko ja chuke. Printer dekh kar sirf baqi bhejein`, doneAt: Date.now() });
      return true;
    }).catch(() => false);
    if (ok) mark(id, null);
    if (ok) log(`⚠ Atka hua hukum saaf: ${d.name} ${d.code} (~${sent} / ${tot} chhape${d.cancelReq ? ', cancel' : ''})`);
  }
}

if (process.argv.includes('--calibrate')) {   // v2.1: roll badalne ke baad printer khud label ka naap napta hai (gap sensor)
  const S = settings();
  const rowW = S.cols * S.w + (S.cols - 1) * S.colGap;
  sendRaw([`SIZE ${rowW} mm,${S.h} mm`, `GAP ${S.rowGap} mm,0 mm`, 'GAPDETECT', 'AUTODETECT', ''].join('\r\n'), S.printer)
    .then(e => { console.log(e ? 'Nahi hua: ' + e.message : 'Calibrate ka hukum bhej diya â€” printer 2-3 khali labels nikalega, yeh theek hai.'); process.exit(e ? 1 : 0); });
} else if (process.argv.includes('--send-font')) {   // v4.4: LABEL-URDU-FONT.bat — font dobara bhejo (20 s) phir U/N test
  const S = { ...settings(), urdu: true, urduMode: 'ttf' };
  (async () => { console.log('Font bhej raha hoon: ' + S.urduTtf + ' (20-30 second lagenge, printer ko na chhedein)…');
    const e = await ensureFont(S, true); if (e) { console.log('Font NAHI gaya: ' + e.message); process.exit(1); }
    console.log('Font chala gaya. Ab test chhap raha hoon…');
    const j = { name: 'JAANCH harpic 1+1', code: '4979564544530', qty: 1, rate: 0, copies: 3 }; let e2 = null;
    for (const part of tspl(S, j, { code: 'U', from: 1 }, 'ہارپک 1+1 فری')) { e2 = await sendRaw(part, S.printer); if (e2) break; }
    console.log(e2 ? 'Nahi hua: ' + e2.message : 'Ek qatar U-1..3 (Urdu font) bheji — photo bhej dein.'); process.exit(e2 ? 1 : 0); })();
} else if (process.argv.includes('--show-settings')) {   // v4.3: bat files ke liye — abhi ki setting
  const S = settings(); console.log(`Printer: ${S.printer} · ${S.cols} column · label ${S.w}x${S.h} mm · gap ${S.colGap}/${S.rowGap} mm · khiskao (offset) ${S.xOffset}/${S.yOffset} mm · Urdu: ${S.urdu ? (S.urduMode === 'ttf' ? 'TEXT (font)' : 'TASVEER') : 'BAND'} · density ${S.density} speed ${S.speed}`); process.exit(0);
} else if (process.argv.includes('--test-mix')) {   // v4.2: LABEL-JAANCH.bat — Urdu ke saath vs baghair (wajah pakarne ke liye)
  const S = settings(); const ai = process.argv.indexOf('--test-mix'), ua = process.argv[ai + 1];
  const ur = ua && !ua.startsWith('--') ? ua : 'ہارپک 1+1 فری';
  const j = { name: 'JAANCH harpic 1+1', code: '4979564544530', qty: 1, rate: 0, copies: 6 };
  (async () => {
    const U = tspl({ ...S, urdu: true, urduMode: S.urduMode === 'ttf' ? 'ttf' : 'bitmap' }, j, { code: 'U', from: 1 }, ur);
    const N = tspl({ ...S, urdu: false }, j, { code: 'N', from: 1 }, '');
    if (S.urduMode === 'ttf') { const e0 = await ensureFont(S); if (e0) { console.log('Font nahi gaya: ' + e0.message); process.exit(1); } }
    let e = null; for (const part of [...U, ...N]) { e = await sendRaw(part, S.printer); if (e) break; await waitQueue(S.printer, 0, 60000); await new Promise(r => setTimeout(r, 800)); }
    console.log(e ? 'Nahi hua: ' + e.message : '4 qatar bhej di: U-1..6 (Urdu ke saath) aur N-1..6 (Urdu ke baghair). Dekhein kaun si kharab nikli — photo bhej dein.');
    process.exit(e ? 1 : 0); })();
} else if (process.argv.includes('--test-urdu')) {   // v3.9: node label-print.js --test-urdu [C:\Windows\Fonts\arialbd.ttf]
  const S = { ...settings(), urdu: true, urduMode: 'ttf' }; const fa = process.argv[process.argv.indexOf('--test-urdu') + 1]; if (fa && !fa.startsWith('--')) S.urduTtf = fa;
  console.log('Font: ' + S.urduTtf + ' · ' + S.urduPt + ' pt');
  (async () => { const e1 = await ensureFont(S); if (e1) { console.log('Font NAHI gaya: ' + e1.message); process.exit(1); }
    const j = { name: 'nimko 0.700gm', code: '03265', qty: 1, rate: 370, copies: 3 };
    const A = tspl({ ...S, urduReverse: false }, j, { code: 'A', from: 1 }, 'نمکو 0.700 گرام')[0];
    const B = tspl({ ...S, urduReverse: true }, j, { code: 'B', from: 1 }, 'نمکو 0.700 گرام')[0];
    const e2 = await sendRaw(A, S.printer) || await sendRaw(B, S.printer);
    console.log(e2 ? 'Nahi hua: ' + e2.message : 'Do qatarein: A-1..3 aur B-1..3 — jis mein "نمکو 0.700 گرام" SAHI parha jaye wo batayein'); process.exit(e2 ? 1 : 0); })();
} else if (process.argv.includes('--test')) {
  const S = settings();
  console.log('Naap: ' + S.cols + ' columns x ' + S.w + 'x' + S.h + ' mm, gap ' + S.colGap + '/' + S.rowGap + ' mm, offset ' + S.xOffset + '/' + S.yOffset + ' mm');
  sendRaw(tsplTest(S), S.printer)
    .then(e => { console.log(e ? 'Nahi hua: ' + e.message : 'Test qatar (box wale labels) bhej di.'); process.exit(e ? 1 : 0); });
} else {
  // v5.2: SEEDHA HUKUM — label-wa (isi PC par) hukum Firestore mein likhte hi yahan bhi batata hai ('L {id, itemId, name}'), Firestore ki khabar ka intezar nahi.
  //   'U {itemId, name}' = sawal poocha gaya hai, Urdu tasveer abhi se bana lo. Hukum phir bhi Firestore se pakka hota hai (status 'new' na ho = kuch nahi) — is raaste se dohra label nahi ban sakta.
  const lock = net.createServer(c => { let b = ''; c.setEncoding('utf8'); c.setTimeout(5000, () => c.destroy()); c.on('error', () => {});
    c.on('data', d => { b += d; if (b.length > 4000) { c.destroy(); return; } let i; while ((i = b.indexOf('\n')) >= 0) { const l = b.slice(0, i); b = b.slice(i + 1); let o = null; try { o = JSON.parse(l.slice(2)); } catch {} if (!o) continue;
      if (l[0] === 'L' && /^[\w-]{4,60}$/.test(String(o.id || ''))) later(() => handle({ id: String(o.id), pre: { itemId: o.itemId, name: o.name } }));
      else if (l[0] === 'U' && o.itemId != null) { const S = settings(); urduOf(o.itemId, o.name, S).then(u => urduPrep(u.ur, S)).catch(() => {}); } } }); });
  lock.once('error', () => { console.log('label-print pehle se chal raha hai.'); process.exit(3); });
  lock.listen(LOCK_PORT, '127.0.0.1', () => {
    { const S = settings(); log(`label-print v5.3 chal raha hai — printer "${S.printer}", ${S.cols} x ${S.w}x${S.h} mm. Band: Ctrl+C`); }
    try { LS = require('./label-srv.js')({ dir: DIR, log, exe: PS_EXE, rawPart: RAW_PART }); } catch (e) { LS = null; log('⚠️ label madadgar nahi, purana raasta: ' + e.message); }
    urLoad(); urduNames().catch(() => {});
    finRetry().catch(() => {}).then(() => sweepStuck(true)).catch(e => log('Atke hue dekhne mein masla: ' + e.message));   // v4.1
    setInterval(() => { finRetry().catch(() => {}); }, 20000);
    setInterval(() => { sweepStuck(false).catch(() => {}); }, 2 * 60000);
    setInterval(() => { if (LINE.flying() && !live.size) later(() => live.size ? null : LINE.idle()); }, 15000);   // v5.2: aakhri label line mein phanse to bhi pata chale
    let bad = 0;
    // listener toote = naya listener (script band nahi, chalta print beech mein nahi kat-ta) · 5 dafa lagatar = script dobara (print khatam hone par)
    const dekho = (q, fn, nm) => q.onSnapshot(s => { bad = 0; s.docChanges().forEach(c => { if (c.type !== 'removed') fn(c.doc); }); }, e => { log(`${nm} toota: ${e.message}, dobara jor raha`); if (++bad >= 5 || e.code === 16) { later(() => { setTimeout(() => process.exit(1), 300); }); return; } setTimeout(() => dekho(q, fn, nm), 3000); });
    dekho(jobCol.where('cancelReq', '==', true), d => onCancel(d).catch(e => log('Cancel masla: ' + e.message)), 'Cancel listener');   // v4.1: cancel foran (queue ke peeche nahi)
    const naya = jobCol.where('status', '==', 'new'), utha = d => later(() => handle(d));
    dekho(naya, utha, 'Listener');
    setInterval(() => { if (!live.size) naya.limit(20).get().then(s => s.docs.forEach(utha)).catch(() => {}); }, 30000);   // hifazat: listener chup ho to bhi 30 s mein
  });
}
