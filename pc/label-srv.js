// =========================================================
//  label-srv.js  v1.0 (2026-12-30) — ⚡ LABEL PRINTER KA MADADGAR (label-print.js ka hissa, alag service nahi)
//  Malik (30 Dec): 'WhatsApp wala tasveer wala kaam bohat late reply karta hai, phir printer foran print bhi nahi nikalta' -> plan -> 'Pehla label wala kaam taz kar lo'.
//  Pehle har label par 3 alag powershell.exe khulte the (Urdu tasveer · printer ki line · bhejna), har ek 1-3 s. Ab EK PowerShell khula rehta hai, teeno kaam usi mein.
//  Kaam WAHI purana: Urdu tasveer ka wahi hisaab, RawCached.dll wahi (us ka C# nahi badla), Get-PrintJob wahi.
//  DOHRA LABEL NAHI: label ke hindse madadgar ko de diye aur jawab na aaya = 'shak' (unsure) — dobara KABHI nahi bheja jata. Purana raasta (ek dafa wala PowerShell) sirf tab
//  jab madadgar tayyar hi na ho / hukum us tak gaya hi na ho. Memory 400 MB se upar = khali waqt mein naya. label-print band = yeh bhi band (stdin toota). AI nahi.
// =========================================================
const fs = require('fs'), path = require('path'), { spawn } = require('child_process');

// Urdu naam -> 1-bit tasveer (label-print v3.4 ka wahi hisaab)
const PS_RASTER = `function UrRaster([string]$text,[string]$fonts,[single]$px,[int]$width,[int]$bold){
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
$bmp.Dispose(); $f.Dispose(); $inst.Dispose(); return [Convert]::ToBase64String($out1.ToArray())
}`;
const PS_LOOP = `while($true){
 $line=[Console]::In.ReadLine(); if($line -eq $null){ break }
 try{ $o=[Text.Encoding]::UTF8.GetString([Convert]::FromBase64String($line)) | ConvertFrom-Json; $r=''
  if($o.k -eq 'u'){ $r=UrRaster ([string]$o.t) ([string]$o.f) ([single]$o.px) ([int]$o.w) ([int]$o.b) }
  elseif($o.k -eq 's'){ LoadRaw; [RawCached]::Send([string]$o.p,[System.IO.File]::ReadAllBytes([string]$o.file),[string]$o.doc); $r='sent' }
  else { $r=[string](@(Invoke-Expression ([string]$o.c)) -join "\`n") }
  $mb=[int]([Diagnostics.Process]::GetCurrentProcess().WorkingSet64/1MB)
  [Console]::Out.WriteLine('OK ' + $mb + ' ' + [Convert]::ToBase64String([Text.Encoding]::UTF8.GetBytes([string]$r))) }
 catch { [Console]::Out.WriteLine('ERR ' + ($_.Exception.Message -replace "[\\r\\n]+",' ')) }
 [Console]::Out.Flush()
}`;

module.exports = function labelSrv({ dir, log, exe, rawPart }) {
  const FILE = path.join(dir, 'label-srv.ps1');
  const TXT = `$ErrorActionPreference='Stop'
$ProgressPreference='SilentlyContinue'
Add-Type -AssemblyName System.Drawing
function LoadRaw(){ if(-not ('RawCached' -as [type])){ ${rawPart} } }
${PS_RASTER}
try{ LoadRaw } catch {}
try{ Import-Module PrintManagement -ErrorAction Stop } catch {}
[Console]::Out.WriteLine('READY'); [Console]::Out.Flush()
${PS_LOOP}
`.replace(/\r?\n/g, '\r\n');
  let w = null, bad = 0, fails = 0, cur = null, mb = 0, band = false; const Q = [];

  function start() {
    if (w || band || Date.now() < bad) return w;
    try { if (!fs.existsSync(FILE) || fs.readFileSync(FILE, 'utf8') !== TXT) fs.writeFileSync(FILE, TXT); } catch (e) { bad = Date.now() + 60000; log('⚠️ label madadgar ki file: ' + e.message); return null; }
    const p = spawn(exe(), ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', FILE], { windowsHide: true, stdio: ['pipe', 'pipe', 'pipe'] }), t0 = Date.now(); w = p; p.ready = false; p.buf = ''; let se = '';
    const t = setTimeout(() => { if (!p.ready) { log('⚠️ label madadgar 40 s mein tayyar nahi, purana raasta'); try { p.kill(); } catch {} } }, 40000);
    p.stdout.setEncoding('utf8'); p.stderr.setEncoding('utf8'); p.stderr.on('data', d => { se = (se + d).slice(-400); }); p.stdin.on('error', () => {});
    p.stdout.on('data', d => { p.buf += d; let i; while ((i = p.buf.indexOf('\n')) >= 0) { const l = p.buf.slice(0, i).trim(); p.buf = p.buf.slice(i + 1); if (!l) continue;
      if (l === 'READY') { p.ready = true; clearTimeout(t); fails = 0; log(`⚡ label madadgar tayyar (${((Date.now() - t0) / 1000).toFixed(1)} s)`); next(); continue; }
      if (/^(OK|ERR) /.test(l) && w === p && cur) { const c = cur; cur = null; clearTimeout(c.t); if (l.startsWith('ERR ')) c.res({ err: l.slice(4) || 'ghalti' }); else { const m = /^OK (\d+) ?(.*)$/.exec(l); mb = Number(m && m[1]) || 0; c.res({ ok: Buffer.from((m && m[2]) || '', 'base64').toString('utf8') }); } next(); } } });
    const dead = () => { clearTimeout(t); if (w !== p) return; w = null; if (!p.ready) { fails++; bad = Date.now() + (fails >= 3 ? 10 * 60000 : 5000); if (se) log('⚠️ label madadgar: ' + se.split(/\r?\n/).find(x => x.trim())); }
      const c = cur; cur = null; if (c) { clearTimeout(c.t); c.res({ gone: 1 }); } while (Q.length && !w) Q.shift().res({ no: 1 }); if (!band && p.ready) setTimeout(start, 1000); };
    p.on('exit', dead); p.on('error', dead); return p;
  }
  function next() {
    if (cur || !w || !w.ready) return; const c = Q.shift();
    if (!c) { if (mb > 400) { log(`🧠 label madadgar ${mb} MB, naya chala raha`); mb = 0; const p = w; w = null; try { p.stdin.end(); } catch {} setTimeout(() => { try { p.kill(); } catch {} }, 5000); start(); } return; }
    cur = c; const p = w; c.t = setTimeout(() => { if (cur !== c) return; log('⚠️ label madadgar chup (' + c.o.k + ')'); try { p.kill(); } catch {} }, c.ms);   // band hote hi dead() = gone
    try { p.stdin.write(Buffer.from(JSON.stringify(c.o), 'utf8').toString('base64') + '\n'); } catch { try { p.kill(); } catch {} }
  }
  // -> {ok} · {err} PowerShell ne saaf mana kiya · {no} hukum gaya hi nahi (purana raasta theek) · {gone} hukum gaya, jawab nahi aaya (bhejne wale kaam mein = shak)
  function run(o, ms, first) {
    return new Promise(res => { const p = start(); if (!p) return res({ no: 1 }); const c = { o, ms, res }; first ? Q.unshift(c) : Q.push(c);
      if (!p.ready) { setTimeout(() => { const i = Q.indexOf(c); if (i >= 0 && !(w && w.ready)) { Q.splice(i, 1); res({ no: 1 }); } }, 12000); } next(); });
  }
  start();
  return {
    raster: (t, f, px, wd, b) => run({ k: 'u', t, f, px, w: wd, b: b ? 1 : 0 }, 15000),
    send: (p, file, doc) => run({ k: 's', p, file, doc }, 25000, true),
    cmd: (c, ms = 20000) => run({ k: 'x', c }, ms, true),
    ready: () => !!(w && w.ready), mb: () => mb, stop: () => { band = true; try { w && w.stdin.end(); } catch {} }
  };
};
