// ============================================================
//  thermal-name.js  v1.5 (2026-12-01: quick(cur) — scripts har minute naam taza karti hain (sirf file parh kar, PowerShell nahi); 1 Dec PC restart par printer '(1)' bana phir wapas, scripts purane naam par atki rahin)
//  v1.4 (2026-11-30: 🖨 drv(printer) — thermal ka driver Generic / Text Only NA ho (Epson APD jaisa) = th-drv.js parchi ko TASVEER bana kar driver se chhaapta hai, RAW nahi; driver ka naam bhi yaad (thermal-printer.txt d)) · v1.3 (2026-11-16 13:35: ROKA ho to naam 'TM-T88IV-BAND' (jo hota hi nahi) — warna PC par 'TM-T88IV' naam ka printer lagte hi rok ke bawajood chhapne lagta) · v1.2 (2026-11-16 13:25: khud chun-na ab SIRF malik ki ijazat se — thermal-ok.txt (doctor v3.9 likhta hai jab malik '▶ Thermal dobara chalu' dabaye); na ho = purana pakka naam. Wajah: Epson (APD driver) par parchi phans kar Print Spooler 100% CPU) · v1.1 (2026-11-16 dopahar: 🛑 thermal-off.txt ho to khud chun-na BAND — purana pakka naam; doctor v3.6 spooler atakne par lagata hai) · v1.0 (2026-11-16) — 🧾 THERMAL PRINTER KA NAAM KHUD
//  Malik: naye server PC par printer ka naam "EPSON TM-T88IV Receipt" hai, scripts mein "TM-T88IV" pakka likha tha -> parchi nahi.
//  "Epson TM-T88IV receipt printer hi asal hai, us ko add kar do auto."
//  Qaida (pick): 1) bilkul "TM-T88IV" naam ka printer ho = wohi (purana server, kuch nahi badla)
//                2) warna jis ke naam mein "TM-T88" ho (Copy wala baad mein, chhota naam pehle)
//                3) kuch na mile = "TM-T88IV" (pehle jaisa)
//  Yaad: thermal-printer.txt {n, at} — doctor (prnTick) har 2 min taza rakhta hai; file na ho / 12 ghante purani = yahan ek dafa PowerShell (hadd 15 s).
//  Naam script ke shuru mein name() se, phir har minute quick() se (v1.5) — printer ka naam badle to 1-3 min mein khud naya naam.
//  Sirf PARHTA hai — Windows ke printer ka naam / setting kabhi nahi badalta. AI nahi.
// ============================================================
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const DEF = 'TM-T88IV', FILE = path.join(__dirname, 'thermal-printer.txt');
function pick(names) {
  const l = (Array.isArray(names) ? names : []).map(x => String(x || '').trim()).filter(Boolean);
  const ex = l.find(x => x.toLowerCase() === DEF.toLowerCase()); if (ex) return ex;
  const c = l.filter(x => /tm-?\s?t88/i.test(x));
  c.sort((a, b) => (/copy/i.test(a) ? 1 : 0) - (/copy/i.test(b) ? 1 : 0) || a.length - b.length || a.localeCompare(b));
  return c[0] || DEF;
}
function save(n, d) {   // v1.4: d = driver ka naam (na diya = pichhla, agar naam wahi)
  let o = null; if (d === undefined) { try { o = JSON.parse(fs.readFileSync(FILE, 'utf8')); } catch {} }
  const dd = d !== undefined ? String(d || '') : (o && o.n === n ? String(o.d || '') : '');
  try { fs.writeFileSync(FILE, JSON.stringify({ n, d: dd, at: Date.now() })); } catch {}
}
const plain = d => /generic|text only/i.test(String(d || ''));   // saada driver = RAW chalta hai
let DRC = null, DRT = 0;
function drv(printer) {   // v1.4: yeh printer hamara thermal hai aur us ka driver saada NAHI = driver se tasveer (th-drv.js)
  if (Date.now() - DRT > 20000) { DRT = Date.now(); try { DRC = JSON.parse(fs.readFileSync(FILE, 'utf8')); } catch { DRC = null; } }
  const c = DRC; if (!c || !c.n || !c.d || !printer) return false;
  return String(c.n).trim().toLowerCase() === String(printer).trim().toLowerCase() && !plain(c.d);
}
const OFF = path.join(__dirname, 'thermal-off.txt');
const OK = path.join(__dirname, 'thermal-ok.txt');
const BAND = 'TM-T88IV-BAND';   // v1.3: roka hua = aisa naam jo Windows mein nahi (script 'printer nahi mila' keh kar foran chhor deti hai, Spooler tak kuch nahi jata)
const isOff = () => { try { return fs.existsSync(OFF) || !fs.existsSync(OK); } catch { return true; } };
function name() {
  if (isOff()) return BAND;   // v1.1: 🛑 spooler atka tha — malik ke '▶ Dobara chalu' tak pakka naam (naye server par = print nahi, spooler mehfooz)
  let c = null; try { c = JSON.parse(fs.readFileSync(FILE, 'utf8')); } catch {}
  if (c && c.n && Date.now() - (Number(c.at) || 0) < 12 * 3600000) return String(c.n);
  if (process.platform === 'win32') {
    try {
      const out = execFileSync('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', 'Get-CimInstance Win32_Printer | ForEach-Object { "$($_.Name)|$($_.DriverName)" }'], { encoding: 'utf8', windowsHide: true, timeout: 15000, stdio: ['ignore', 'pipe', 'ignore'] });
      const rows = String(out || '').split(/\r?\n/).map(x => x.trim()).filter(Boolean).map(x => { const k = x.lastIndexOf('|'); return k > 0 ? [x.slice(0, k).trim(), x.slice(k + 1).trim()] : [x, '']; });
      if (rows.length) { const n = pick(rows.map(r => r[0])), f = rows.find(r => r[0] === n); save(n, f ? f[1] : ''); return n; }
    } catch {}
  }
  return (c && c.n) ? String(c.n) : DEF;
}
function quick(cur) {   // v1.5: sirf file (doctor har 2 min likhta hai) — PowerShell kabhi nahi (har minute 7 scripts mein bojh na ho); file na ho = pichhla naam
  if (isOff()) return BAND;
  let c = null; try { c = JSON.parse(fs.readFileSync(FILE, 'utf8')); } catch {}
  return (c && c.n) ? String(c.n) : (cur || DEF);
}
module.exports = { name, quick, pick, save, drv, plain, DEF, BAND, FILE, OFF, OK, isOff };
