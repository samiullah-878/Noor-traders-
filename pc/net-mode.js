// =========================================================
//  net-mode.js  v1.1 (2026-12-19) — 📶 PC KA INTERNET: DUKAN KA WiFi YA HOTSPOT?
//  v1.1 (19 Dec 2026, malik: 'TP link wala hamara router hai, baqi sab hotspot hi hain — un par camera ruk jaye' + 'Bana do'): PAKKA QAIDA —
//    WiFi sirf tab dukan ka jab naam 'TP-Link' se shuru ho, ya malik ne '📶 Yeh dukan ka WiFi hai' kaha ho, ya gateway NVR wale network ka ho.
//    Baqi HAR WiFi (anjaan naam bhi) = hotspot (pehle anjaan WiFi 'dukan ka WiFi (andaza)' gina jata tha = camera chalta rehta).
//    Ghalti theek: HS_DEV mein 'lte' 'Realtek' adapter se bhi milta tha (Realtek wala PC har network par 'phone ki USB' = hotspot) — ab poora lafz.
//    Taar (phone ki USB nahi) pehle jaisa dukan ka. PC ka lagaya metered nishan dukan ke WiFi se khud wapas. PC ki disk wali recording is se NAHI rukti (internet nahi khati).
//  v1.0 (2026-12-01, app v2.423.0):
//  Malik (1 Dec 2026): "Camera sirf WiFi par hi chalein · dukan ka hotspot par nahi chalein · or bhi dekh lo koi".
//
//  Do kaam, ek file:
//   (1) LIKHNE WALA — sirf server PC ka doctor (watch()): har 10 s PC ke IP dekhta hai (badle = foran jaanch), warna har 60 s
//       ek PowerShell (hadd 20 s, async — doctor nahi rukta): internet kis adapter se (Windows ki 'internet wali' profile), WiFi ka naam,
//       Windows ka 'metered' nishan, gateway, adapter (phone ki USB = RNDIS). Faisla decide() se — malik ka bataya (blueAccess/netMode
//       {hs: [naam], wifi: [naam]}) sab se pehle, phir NVR wala network (billClip.ip ka /24 = dukan), phir hotspot ke nishan.
//       Nateeja: net-mode.json (isi folder — baqi scripts parhti hain) + blueAccess/pcNet (app ki 🖥️ PC scripts patti; badle to / har 10 min).
//       Hotspot WiFi ko Windows mein 'metered' (netsh cost=Fixed) — Windows update / Store hotspot ka data na khayein. Sirf jis WiFi ko
//       PC ne hotspot pehchana; malik 'dukan ka WiFi' bataye to PC ka lagaya nishan wapas (cost=Default). Doosri koi Windows setting nahi.
//   (2) PARHNE WALE — bill-clip, live-cam, wa-out, auto-backup, kh-wa: hs() = abhi hotspot? · say() = paigham · onChange(fn).
//       PC ke IP badle aur doctor ne abhi na dekha ho (file 5 min se taza) = ehtiyatan 'hotspot' (videos ruki) jab tak doctor na dekh le
//       (10-20 s). File 30 min purani / na ho = hotspot nahi (pehle jaisa — kuch na ruke).
//  Koi password / number nahi. AI nahi.
// =========================================================
const fs = require('fs');
const os = require('os');
const path = require('path');

const VER = '1.1';
const F = path.join(__dirname, 'net-mode.json');
const MT_F = path.join(__dirname, 'net-mode-mt.json');   // PC ne jin WiFi ko metered kiya (wapas karne ke liye)

// ---------- PC ke IP (sab script ek hi tareeqe se) ----------
function ipSig() {
  const L = [];
  try { for (const [n, a] of Object.entries(os.networkInterfaces())) for (const i of a || []) if (i && (i.family === 'IPv4' || i.family === 4) && !i.internal && !/^169\.254\./.test(i.address)) L.push(n + '=' + i.address); } catch {}
  return L.sort().join(',');
}

// ---------- parhne wale ----------
let cache = null, cAt = 0;
function read() { const now = Date.now(); if (now - cAt < 3000) return cache; cAt = now; try { cache = JSON.parse(fs.readFileSync(F, 'utf8')); } catch { cache = null; } return cache; }
function state() {
  const m = read(), now = Date.now();
  if (!m || !(Number(m.at) > 0) || now - Number(m.at) > 30 * 60000) return { hs: false, mode: '', name: '', why: 'pata nahi (doctor ki jaanch nahi)', fresh: false };
  const cur = ipSig();
  if (m.ips != null && cur !== String(m.ips) && now - Number(m.at) < 5 * 60000) return { ...m, hs: true, hold: true, why: 'network abhi badla — jaanch ho rahi hai' };
  return { ...m, hs: !!m.hs, fresh: true };
}
const hs = () => !!state().hs;
function say() {
  const s = state();
  if (!s.hs) return '';
  return s.hold ? '📶 PC ka network abhi badla — jaanch ho rahi hai (camera ka kaam thori der ruka)' : `📱 PC hotspot par hai${s.name ? ' (' + String(s.name).slice(0, 30) + ')' : ''} — camera ka kaam sirf dukan ke WiFi par`;
}
const subs = new Set(); let subT = null, subLast = null;
function onChange(fn) {
  if (typeof fn !== 'function') return () => {};
  subs.add(fn);
  if (!subT) { subLast = hs(); subT = setInterval(() => { const v = hs(); if (v === subLast) return; subLast = v; for (const f of subs) { try { f(v); } catch {} } }, 5000); subT.unref?.(); }
  return () => subs.delete(fn);
}

// ---------- faisla (saaf function — test bhi isi se) ----------
const low = s => String(s || '').trim().toLowerCase();
const net24 = ip => { const m = String(ip || '').trim().match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.\d{1,3}$/); return m ? m.slice(1, 4).join('.') : ''; };
const HS_GW = /^(192\.168\.43|172\.20\.10|192\.168\.42|192\.168\.137|192\.168\.44)\./;   // Android / iPhone / USB tethering / Windows ka apna hotspot
const HS_NAME = /iphone|android|hotspot|galaxy|redmi|xiaomi|poco|oneplus|infinix|tecno|vivo|oppo|realme|huawei|honor|pixel|nokia|itel|sparx|motorola|moto |samsung|mobile|jazz ?4g|zong ?4g|ufone|telenor|evo|charji|4g ?device|mifi/i;
const SHOP_NAME = /^\s*tp[-_ ]?link/i;   // v1.1: malik ka apna router — sirf yeh naam dukan ka WiFi
const HS_DEV = /rndis|remote ndis|android|iphone|apple mobile|tether|mobile broadband|wwan|\blte\b|\b4g\b|modem/i;   // v1.1: 'lte' poora lafz (pehle 'Realtek' adapter bhi phone ki USB gina jata tha)
function decide(d, ov, nvrIp) {
  d = d || {}; ov = ov || {};
  const name = String(d.ss || d.pn || d.al || '').trim().slice(0, 60);
  const wifi = d.ia === '71' || !!d.ss || /802\.11|wi-?fi|wireless|wlan/i.test(`${d.md} ${d.ds} ${d.al}`);
  const base = wifi ? 'wifi' : 'lan';
  const out = (mode, hsv, why, x) => ({ mode, hs: !!hsv, name, why, gw: String(d.gw || ''), ty: wifi ? 'wifi' : HS_DEV.test(d.ds) ? 'usb' : 'lan', co: String(d.co || ''), lv: String(d.lv || ''), ...(x || {}) });
  if (!d.gw && !name) return out('none', false, 'internet ka raasta nahi mila');
  const L = a => (Array.isArray(a) ? a : []).map(low).filter(Boolean);
  if (name && L(ov.hs).includes(low(name))) return out('hs', true, 'malik ne bataya: yeh hotspot hai', { ov: 1 });
  if (name && L(ov.wifi).includes(low(name))) return out(base, false, 'malik ne bataya: dukan ka WiFi', { ov: 1 });
  const nv = net24(nvrIp);
  if (nv && net24(d.gw) === nv) return out(base, false, `dukan ka network (NVR wala, gateway ${d.gw})`);
  if (wifi && name && SHOP_NAME.test(name)) return out(base, false, 'dukan ka WiFi (TP-Link)');
  if (d.ia === '243' || d.ia === '244' || HS_DEV.test(d.ds)) return out('hs', true, 'phone ki USB / mobile internet');
  if (/^(fixed|variable)$/i.test(String(d.co || ''))) return out('hs', true, 'Windows: metered network (hotspot)');
  if (HS_GW.test(String(d.gw || ''))) return out('hs', true, `hotspot wala gateway ${d.gw}`);
  if (name && HS_NAME.test(name)) return out('hs', true, 'naam phone / hotspot jaisa');
  if (wifi) return out('hs', true, 'TP-Link nahi — hotspot gina');
  return out(base, false, 'taar wala network (andaza)');
}

// ---------- PowerShell (doctor) ----------
//   10 khane: ifIndex | gateway | adapter ka naam | adapter | media | profile ka naam | WiFi ka naam | cost | Iana type | connectivity
const PS = "$ErrorActionPreference='SilentlyContinue'; $pn='';$ss='';$co='';$ia='';$lv='';$gid='';$ix='';$gw='';$ds='';$al='';$md=''; " +
  "try { $null=[Windows.Networking.Connectivity.NetworkInformation,Windows.Networking.Connectivity,ContentType=WindowsRuntime]; $p=[Windows.Networking.Connectivity.NetworkInformation]::GetInternetConnectionProfile(); " +
  "if ($p) { $pn=[string]$p.ProfileName; try { $co=[string]$p.GetConnectionCost().NetworkCostType } catch {}; try { $lv=[string]$p.GetNetworkConnectivityLevel() } catch {}; try { $ia=[string]$p.NetworkAdapter.IanaInterfaceType; $gid=[string]$p.NetworkAdapter.NetworkAdapterId } catch {}; try { if ($p.IsWlanConnectionProfile) { $ss=[string]$p.WlanConnectionProfileDetails.GetConnectedSsid() } } catch {} } } catch {}; " +
  "$a=$null; if ($gid) { $a=Get-NetAdapter | Where-Object { [string]$_.InterfaceGuid -match [regex]::Escape($gid) } | Select-Object -First 1 }; " +
  "$rs=@(Get-NetRoute -DestinationPrefix '0.0.0.0/0' | Sort-Object { [int]$_.RouteMetric + [int]$_.InterfaceMetric }); $r=$null; " +
  "if ($a) { $r=$rs | Where-Object { $_.ifIndex -eq $a.ifIndex } | Select-Object -First 1 } else { $r=$rs | Select-Object -First 1; if ($r) { $a=Get-NetAdapter -InterfaceIndex $r.ifIndex } }; " +
  "if ($r) { $gw=[string]$r.NextHop; $ix=[string]$r.ifIndex }; if ($a) { $ds=[string]$a.InterfaceDescription; $al=[string]$a.Name; $md=[string]$a.PhysicalMediaType; if (-not $ix) { $ix=[string]$a.ifIndex } }; " +
  "if (-not $pn -and $ix) { $c=Get-NetConnectionProfile -InterfaceIndex $ix | Select-Object -First 1; if ($c) { $pn=[string]$c.Name } }; " +
  "$f=@($ix,$gw,$al,$ds,$md,$pn,$ss,$co,$ia,$lv) | ForEach-Object { ([string]$_) -replace '[|\\r\\n]',' ' }; 'NETM|' + ($f -join '|'); exit 0";
function parse(out) {
  const l = String(out || '').split(/\r?\n/).map(s => s.trim()).find(s => s.startsWith('NETM|'));
  if (!l) return null;
  const a = l.split('|').slice(1), k = ['ix', 'gw', 'al', 'ds', 'md', 'pn', 'ss', 'co', 'ia', 'lv'], d = {};
  k.forEach((x, i) => { d[x] = String(a[i] || '').trim().slice(0, 120); });
  return d;
}

// ---------- likhne wala (sirf doctor, sirf server PC) ----------
function watch(o) {
  o = o || {};
  const log = typeof o.log === 'function' ? o.log : () => {};
  const blocked = typeof o.blocked === 'function' ? o.blocked : () => false;
  if (process.platform !== 'win32' || typeof o.psRun !== 'function') return { tick: () => {} };
  const W = { busy: false, at: 0, sig: '', ips: '', ov: {}, ovOk: false, nvr: '', nvrAt: 0, fsSig: '', fsAt: 0, last: null, mtTry: {} };
  let MT = {}; try { MT = JSON.parse(fs.readFileSync(MT_F, 'utf8')) || {}; } catch {}
  const bA = () => { try { return o.fb()?.collection('businesses').doc('noor-traders').collection('blueAccess'); } catch { return null; } };
  // malik ka bataya (blueAccess/netMode) — sunna, toote to 1 min baad dobara
  const listen = () => {
    const c = bA(); if (!c) return setTimeout(listen, 60000);
    let stop = null;
    try { stop = c.doc('netMode').onSnapshot(s => { W.ov = s.exists ? s.data() || {} : {}; W.ovOk = true; W.at = 0; tick('malik ki setting'); },
      e => { log('⚠ netMode: ' + String(e && e.message || e).slice(0, 80) + ' — 1 min baad dobara'); try { stop && stop(); } catch {} setTimeout(listen, 60000); }); }
    catch { setTimeout(listen, 60000); }
  };
  async function nvrIp() {
    if (Date.now() - W.nvrAt < 30 * 60000) return W.nvr; W.nvrAt = Date.now();
    try { const c = bA(); if (c) { const s = await Promise.race([c.doc('billClip').get(), new Promise((_, no) => setTimeout(() => no(Error('hadd')), 10000))]); W.nvr = String((s.exists && (s.data() || {}).ip) || '').trim(); } } catch {}
    return W.nvr;
  }
  function netsh(args) { return new Promise(res => { try { require('child_process').execFile('netsh', args, { windowsHide: true, timeout: 15000, encoding: 'utf8' }, (e, out) => res(e ? ('✕ ' + String((out || '') + ' ' + (e.message || '')).replace(/\s+/g, ' ').trim().slice(0, 80)) : 'ok')); } catch (e) { res('✕ ' + String(e.message || e).slice(0, 60)); } }); }
  async function metered(r) {   // hotspot WiFi = Windows metered · malik ne 'WiFi' kaha = PC ka lagaya nishan wapas
    const ss = String(r.name || ''); if (!ss || r.ty !== 'wifi') return '';
    if (r.hs && !/^(fixed|variable)$/i.test(r.co)) {
      if (Date.now() - (W.mtTry[ss] || 0) < 6 * 3600000) return W.mtSay || '';
      W.mtTry[ss] = Date.now();
      const x = await netsh(['wlan', 'set', 'profileparameter', 'name=' + ss, 'cost=Fixed']);
      W.mtSay = x === 'ok' ? '✅ Windows mein metered (update / Store data nahi khayenge)' : 'Windows metered nahi hua: ' + x.replace(/^✕ /, '');
      if (x === 'ok') { MT[ss] = Date.now(); try { fs.writeFileSync(MT_F, JSON.stringify(MT)); } catch {} }
      log(`📶 hotspot "${ss}" — ${W.mtSay}`);
      return W.mtSay;
    }
    if (!r.hs && MT[ss]) {
      const x = await netsh(['wlan', 'set', 'profileparameter', 'name=' + ss, 'cost=Default']);
      log(`📶 "${ss}" dukan ka WiFi — metered nishan wapas: ${x}`);
      if (x === 'ok') { delete MT[ss]; try { fs.writeFileSync(MT_F, JSON.stringify(MT)); } catch {} }
      return '';
    }
    return r.hs && /^(fixed|variable)$/i.test(r.co) ? '✅ Windows mein metered' : '';
  }
  async function tick(why) {
    if (W.busy || blocked()) return; W.busy = true;
    try {
      const ips = ipSig(), d = parse(await o.psRun(PS, 20000));
      if (!d) { if (!W.psBad) log('⚠ net-mode: PowerShell se network ka haal nahi mila'); W.psBad = (W.psBad || 0) + 1; return; }
      W.psBad = 0;
      const r = decide(d, W.ov, await nvrIp()), now = Date.now();
      r.mt = await metered(r).catch(() => '');
      const m = { v: VER, at: now, ips, ...r };
      try { fs.writeFileSync(F, JSON.stringify(m)); } catch (e) { log('⚠ net-mode.json: ' + String(e.message || e).slice(0, 60)); }
      cache = m; cAt = now;
      const sig = [r.mode, r.hs, r.name, r.why, r.gw, r.mt].join('|');
      if (sig !== W.sig) { log(`📶 internet: ${r.hs ? '📱 HOTSPOT' : r.mode === 'none' ? '⚫ nahi' : r.mode === 'wifi' ? '📶 WiFi' : '🔌 taar'}${r.name ? ' "' + r.name + '"' : ''} — ${r.why}${why ? ' (' + why + ')' : ''}`); }
      if (sig !== W.fsSig || now - W.fsAt > 10 * 60000) {
        const c = bA();
        if (c) { try { await Promise.race([c.doc('pcNet').set({ at: now, ver: VER, host: os.hostname(), mode: r.mode, hs: r.hs ? 1 : 0, name: r.name, why: r.why, ov: r.ov ? 1 : 0, gw: r.gw, ty: r.ty, co: r.co, lv: r.lv, mt: r.mt || '' }), new Promise((_, no) => setTimeout(() => no(Error('hadd')), 15000))]); W.fsSig = sig; W.fsAt = now; } catch (e) { /* agli dafa */ } }
      }
      W.sig = sig; W.ips = ips; W.last = m;
    } catch (e) { log('⚠ net-mode: ' + String(e && e.message || e).slice(0, 80)); }
    finally { W.busy = false; W.at = Date.now(); }
  }
  setTimeout(listen, 3000);
  setTimeout(() => tick('shuru'), 8000);
  const t1 = setInterval(() => { const s = ipSig(); if (W.ips && s !== W.ips) tick('PC ka network badla'); else if (Date.now() - W.at > 60000) tick(''); }, 10000); t1.unref?.();
  return { tick, state: () => W.last };
}

module.exports = { VER, hs, say, state, onChange, ipSig, decide, parse, watch, PS, _file: F };
