// ============================================================
//  nt-parchi.js  v2.1 (2026-12-31: 🧾 chhoti parchi ki qatar (ly, nt-lay.js) — server par th-drv tasveer banata hai; is purane RAW raaste par wahi qatar saadi likhai + Urdu tasveer (rowsPlain), kuch gayab nahi. Counter ki parchiyan bilkul wahi)
//  v2.0 (2026-12-29: 🧾 TALLY PARCHI CHHOTI — malik: 'tally mazeed parchi chhoti banana' + namoona 1 ka OK: 1 item ~8.5 cm -> ~3.5 cm, 10 item ~16.4 -> ~11. Likhai ki naap wahi, sirf khali jagah + dohrai gayi:
//                     unwan + tareekh ek line · #bill waqt larka CASH ek line · qatar ki oonchai naam ki asal siyahi se · ginti kul ki kaali qatar mein · 1 item = kul ki qatar nahi (sar-khi mein کل) · PC code / (ikatthi) / Tally-Dastakhat line hatayi. NtRow3.dll)
//  v1.9 (2026-12-27, app v2.587.0: 🧾 tally parchi mein CARTON + PIECE alag khane (malik ki photo: 'cotton pieces jaise ana chahie', namoona B) — NtRow2.dll, ROW_PS server (th-drv) bhi yahi istemal karta hai)
//  v1.8 (2026-12-27, app v2.584.0: 🧾 tally parchi URDU — har item ek qatar ki tasveer (NtRow1.dll alag, na bane = purana tareeqa), tlParts) · v1.6 (2026-12-20, app v2.541.0: 📋 WHOLESALE QR PARCHI — malik: 'har wholesale bill ke saath QR, scan kare to wholesale rate list'. Link pakka hai is liye QR
//                     pehle se bana (segno, version 4, ECC M) — WSQR_M qataren; qrRaster(dots) = GS v 0 tasveer (poori chaurai, QR beech mein, 7 dot fi khana); wsQrJob(o) = counter (NT-PRINT)
//                     ki Seg parchi. Server (pos-khata-sync) apni likhai mein wahi qrRaster + WSQR lafz. AI nahi.)
//  nt-parchi.js  v1.5 (2026-12-02: 🛒 purchase table ki qatar {p, pn, pb, pa, ps, pz} (urdu-names v2.0 prow) — Epson driver (th-drv) tasveer banata hai; is purane RAW raaste par saadi likhai (urdu-names prowPlain), item kabhi gayab nahi).
//  nt-parchi.js  v1.4 (2026-12-02: 🧾 table ki qatar {t,u,e,q,q2} (urdu-names v1.9 row — transfer note) — Epson driver (th-drv) tasveer banata hai; is purane RAW raaste par qatar = Urdu tasveer + saadi likhai + '-' lakeer (rowsPlain), C# nahi badla) · v1.3 (2026-11-30: 🖨 server ka thermal Epson driver (Generic nahi) wala ho = th-drv.js se tasveer ban kar driver se; counter par th-drv nahi = pehle jaisa) · v1.2 (2026-10-27: 🧻 kaghaz kam — Urdu tasveer 20% chhoti, kaatne se pehle 1 khali line) · v1.1.1 (2026-10-06: ⚠ v1.1 ka C# compile NAHI hota tha (px naam do dafa) -> print ruk gaya; theek + NtPrint3.dll) · v1.1 (2026-10-06: ⚡ TEZ — PowerShell EK dafa khula (worker), har print seedha; Urdu tasveer LockBits se; parchiyon
//                     ke beech 150 ms; worker atke to purana tareeqa khud) · v1.0 (2026-10-04) — SAANJHI parchi: ESC/POS segments + Urdu/bara text ka raster + Windows RAW print (har job alag cut)
//  Istemal: nt-print.js (💻 PC) aur sale-post.js (counter: Abdurehman / Bilal / Mithu) — token parchi dono jagah ek jaisi.
//  make(opts) -> { Seg, tokenJobs(d), sendJobs(jobs, printer), ESC, GS, line, hr, big, bold, when, FONT_UR }
//  opts: { dir, width (harf/line, 32), dots (512), fontUr }
// ============================================================
const fs = require('fs');
const path = require('path');
const { execFile, spawn } = require('child_process');

// v2.0 (2026-12-29): 🧾 TALLY KI QATAR — khane آئٹم | کارٹن | پیس | رقم. EK jagah: counter (upar PS1) + server (th-drv.js) dono yahi C#.
// NtRow3.Row(ur, en, fonts, px, width, ctn, pcs, raqam, flags): flags 0 = item · 1 = kaali KUL ki qatar (wohi 4 khane) · 4 = kaali sar-khi · 8 = unwan ki line (ur baayein, ctn = tareekh daayein).
// Har lafz ki asal SIYAHI naap kar rakha jata hai (Ink): font ki apni khali jagah kaghaz nahi khati, aur oonchai siyahi se banti hai is liye naam kabhi nahi kat-ta.
// C# badlo to DLL ka NAYA naam (NtRow4…). DLL na bane = Urdu tasveer + saadi likhai (x) — item / kul kabhi gayab nahi. C# 5 tak (PowerShell 5.1), andar dollar / backtick nahi.
const ROW_CS = String.raw`using System;using System.Collections.Generic;using System.Drawing;using System.Drawing.Text;using System.Runtime.InteropServices;
public class NtRow3{
 class In{public bool[] p;public int w,h;}
 static Dictionary<string,string> FC=new Dictionary<string,string>();
 static string Pick(string list){string r;if(FC.TryGetValue(list,out r))return r;r="Arial";var inst=new InstalledFontCollection();foreach(var n in list.Split(',')){string t=n.Trim();bool hit=false;foreach(var ff in inst.Families)if(string.Equals(ff.Name,t,StringComparison.OrdinalIgnoreCase)){r=ff.Name;hit=true;break;}if(hit)break;}FC[list]=r;return r;}
 static bool Ur(string t){foreach(char c in t)if(c>=0x0600&&c<=0x06FF)return true;return false;}
 static In Ink(string t,string fonts,float px,int maxW,float minPx,bool wrap){
  if(string.IsNullOrEmpty(t))return null;bool u=Ur(t);string fam=u?Pick(fonts):"Arial";float p=px,one;
  using(var b1=new Bitmap(10,10))using(var g1=Graphics.FromImage(b1)){
   while(true){using(var ft=new Font(fam,p,FontStyle.Bold,GraphicsUnit.Pixel)){one=g1.MeasureString(t,ft).Width;}if(one<=maxW||p<=minPx)break;p-=2;}
   bool many=wrap&&one>maxW;float lw=many?maxW:(float)Math.Ceiling(one)+4;
   using(var f=new Font(fam,p,FontStyle.Bold,GraphicsUnit.Pixel)){
    var sf=new StringFormat();sf.Alignment=u?StringAlignment.Center:StringAlignment.Near;sf.FormatFlags|=StringFormatFlags.NoClip;if(!many)sf.FormatFlags|=StringFormatFlags.NoWrap;if(u)sf.FormatFlags|=StringFormatFlags.DirectionRightToLeft;
    int m=(int)Math.Ceiling(p),th=(int)Math.Ceiling(g1.MeasureString(t,f,(int)Math.Ceiling(lw),sf).Height)+m,W=(int)Math.Ceiling(lw)+m*2,H=th+m*2;
    using(var bmp=new Bitmap(W,H))using(var g=Graphics.FromImage(bmp)){
     g.Clear(Color.White);g.TextRenderingHint=TextRenderingHint.AntiAliasGridFit;g.DrawString(t,f,Brushes.Black,new RectangleF(m,m,lw,th),sf);
     var bd=bmp.LockBits(new Rectangle(0,0,W,H),System.Drawing.Imaging.ImageLockMode.ReadOnly,System.Drawing.Imaging.PixelFormat.Format32bppArgb);int st=bd.Stride;byte[] pb=new byte[st*H];Marshal.Copy(bd.Scan0,pb,0,pb.Length);bmp.UnlockBits(bd);
     int x0=W,x1=-1,y0=H,y1=-1;for(int y=0;y<H;y++)for(int x=0;x<W;x++){int q=y*st+x*4;if(pb[q]+pb[q+1]+pb[q+2]<384){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;}}
     if(x1<0)return null;var o=new In();o.w=x1-x0+1;o.h=y1-y0+1;o.p=new bool[o.w*o.h];
     for(int y=0;y<o.h;y++)for(int x=0;x<o.w;x++){int q=(y+y0)*st+(x+x0)*4;o.p[y*o.w+x]=pb[q]+pb[q+1]+pb[q+2]<384;}
     return o;}}}}
 static void Fill(bool[] c,int W,int H,int x,int y,int w,int h){for(int j=Math.Max(0,y);j<Math.Min(H,y+h);j++)for(int i=Math.Max(0,x);i<Math.Min(W,x+w);i++)c[j*W+i]=true;}
 static void Put(bool[] c,int W,int H,In t,int x,int y,bool inv){if(t==null)return;for(int j=0;j<t.h;j++)for(int i=0;i<t.w;i++)if(t.p[j*t.w+i]){int X=x+i,Y=y+j;if(X>=0&&X<W&&Y>=0&&Y<H)c[Y*W+X]=!inv;}}
 static int Ht(In a){return a==null?0:a.h;}
 public static byte[] Row(string ur,string en,string fonts,float px,int width,string q,string q2,string a,int flags){
  int aW=(int)(width*0.235),kW=(int)(width*0.135),nW=width-aW-kW*2;bool head=(flags&4)!=0,kul=(flags&1)!=0,inv=head||kul;
  bool[] c;int H;string nm=string.IsNullOrEmpty(ur)?en:ur;bool u=!string.IsNullOrEmpty(ur);
  if((flags&8)!=0){
   In l=Ink(nm,fonts,px,(int)(width*0.36),18,false),r=Ink(q,fonts,px,(int)(width*0.6),16,false);
   H=Math.Max(Ht(l),Ht(r))+6;c=new bool[width*H];
   if(l!=null)Put(c,width,H,l,4,(H-l.h)/2,false);if(r!=null)Put(c,width,H,r,width-4-r.w,(H-r.h)/2,false);
   return Bits(c,width,H);}
  In n=Ink(nm,fonts,u||inv?px:(float)Math.Round(px*0.62),nW-14,u?26:18,!inv),k1=Ink(q,fonts,head?px:30,kW-8,12,false),k2=Ink(q2,fonts,head?px:30,kW-8,12,false),m=Ink(a,fonts,head?px:(kul?28:26),aW-14,12,false);
  int mx=Math.Max(Math.Max(Ht(n),Ht(k1)),Math.Max(Ht(k2),Ht(m)));
  H=head?Math.Max(34,mx+6):Math.Max(46,mx+12);c=new bool[width*H];int hh=inv?H:H-3;
  if(inv)Fill(c,width,H,0,0,width,H);
  if(n!=null)Put(c,width,H,n,head?(nW-n.w)/2:(u?nW-8-n.w:8),(hh-n.h)/2,inv);
  if(k1!=null)Put(c,width,H,k1,nW+(kW-k1.w)/2,(hh-k1.h)/2,inv);
  if(k2!=null)Put(c,width,H,k2,nW+kW+(kW-k2.w)/2,(hh-k2.h)/2,inv);
  if(m!=null)Put(c,width,H,m,head?nW+kW*2+(aW-m.w)/2:width-8-m.w,(hh-m.h)/2,inv);
  if(!inv){Fill(c,width,H,0,H-3,width,3);foreach(int x in new int[]{0,nW-1,nW+kW-1,nW+kW*2-1,width-3})Fill(c,width,H,x,0,3,H);}
  return Bits(c,width,H);}
 static byte[] Bits(bool[] c,int width,int h){
  int bw=(width+7)/8;var o=new byte[11+bw*h];byte[] hd=new byte[]{0x1b,0x61,0x00,0x1d,0x76,0x30,0x00,(byte)(bw&255),(byte)(bw>>8),(byte)(h&255),(byte)(h>>8)};hd.CopyTo(o,0);
  for(int y=0;y<h;y++)for(int x=0;x<width;x++)if(c[y*width+x])o[11+y*bw+(x>>3)]|=(byte)(0x80>>(x&7));
  return o;}
}`;
// PowerShell: NtRowOk (DLL ek dafa bane) · NtRow3Bytes (qatar -> ESC/POS tasveer; DLL na ho to null)
const ROW_PS = String.raw`$script:rowOk=$null
function NtRow3Bytes($s){
 if($script:rowOk -eq $null){ try{ $rd=Join-Path $PSScriptRoot 'NtRow3.dll'
   if(!(Test-Path $rd)){ Add-Type -ReferencedAssemblies System.Drawing -OutputAssembly $rd -TypeDefinition @"
` + ROW_CS + String.raw`
"@ }
   Add-Type -Path $rd; $script:rowOk=$true } catch { $script:rowOk=$false } }
 if($script:rowOk){ try{ return ,([NtRow3]::Row([string]$s.u,[string]$s.e,[string]$s.f,[float]$s.px,[int]$s.w,[string]$s.q,[string]$s.q2,[string]$s.m,[int]$s.v)) } catch {} }
 return $null
}`;
function make(opts = {}) {
  const DIR = opts.dir || __dirname;
  const W = Math.max(24, Math.min(64, Number(opts.width) || 32));
  const DOTS = Math.max(256, Math.min(640, Number(opts.dots) || 512));
  const FONT_UR = opts.fontUr || 'Jameel Noori Nastaleeq,Urdu Typesetting,Segoe UI,Tahoma,Arial';
  const ESC = '\x1b', GS = '\x1d';
const num = v => Number(v || 0).toLocaleString('en-PK', { maximumFractionDigits: 2 });
const line = (l, r) => { l = String(l); r = String(r); return (l + ' '.repeat(Math.max(1, W - l.length - r.length))).slice(0, Math.max(0, W - r.length)) + r; };
const hr = () => '-'.repeat(W);
const ascii = t => !/[^\x00-\x7f]/.test(String(t));
function Seg() {
  const a = []; let buf = '';
  const flush = () => { if (buf) { a.push({ r: Buffer.from(buf, 'latin1').toString('base64') }); buf = ''; } };
  return {
    raw(t) { buf += t; },
    ln(t = '') { t = String(t); if (ascii(t)) buf += t + '\r\n'; else { flush(); a.push({ i: t, f: FONT_UR, px: 24, b: false, w: DOTS, a: 0 }); } },
    img(t, px, bold, align = 1, font = FONT_UR) { flush(); a.push({ i: String(t), f: font, px, b: !!bold, w: DOTS, a: align }); },
    row(o) { flush(); a.push({ rw: 1, u: String(o.u || ''), e: String(o.e || ''), q: String(o.q || ''), q2: String(o.p || ''), x: String(o.x || ''), m: String(o.a || ''), v: Number(o.v) || 0, f: FONT_UR, px: Number(o.px) || 34, w: DOTS }); },   // v1.8: table ki qatar (Urdu naam | tadad | raqam) ek tasveer
    end(gap = '\r\n\r\n') { buf += gap + GS + 'V' + '\x42' + '\x00'; flush(); return { s: a }; }   // v1.2 (2026-10-27): kaghaz kam — GS V 66 khud kaatne tak le jata hai
  };
}
const when = d => new Date(Number(d.doneAt) || Number(d.createdAt) || Date.now());
const dstr = t => t.toLocaleDateString('en-GB');
const tstr = t => t.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true }).toLowerCase();
function tokenJobs(d) {
  const n = Math.max(1, Math.min(20, Number(d.crates) || 1)), tok = Number(d.token) || 0, t = when(d);
  return Array.from({ length: n }, (_, i) => {
    const s = Seg();
    s.raw(ESC + '@' + ESC + 'a\x01'); s.ln(ESC + 'E\x01T O K E N' + ESC + 'E\x00');
    s.img(String(tok || '-'), 170, true, 1, 'Arial Black,Arial');
    s.img(`اس بل کے ${n} کریٹ ہیں`, 38, true, 1);
    s.raw(ESC + 'a\x01'); s.ln(ESC + '!\x30Crate ' + (i + 1) + ' / ' + n + ESC + '!\x00');
    s.raw(ESC + 'a\x00'); s.ln(line('Bill # ' + String(d.saleNo || ''), tstr(t)));
    return s.end();
  });
}

  const PS1 = path.join(DIR, 'nt-print.ps1');
const PS1_TXT = `param([string]$spec,[string]$printer)
$ErrorActionPreference='Stop'
$dll=Join-Path $PSScriptRoot 'NtPrint3.dll'
if(!(Test-Path $dll)){ Add-Type -ReferencedAssemblies System.Drawing -OutputAssembly $dll -TypeDefinition @"
using System;using System.Collections.Generic;using System.Drawing;using System.Drawing.Text;using System.Runtime.InteropServices;
public class NtPrint3{
 static Dictionary<string,string> FC=new Dictionary<string,string>();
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
 static string Pick(string list){string r;if(FC.TryGetValue(list,out r))return r;r="Arial";var inst=new InstalledFontCollection();foreach(var n in list.Split(',')){string t=n.Trim();bool hit=false;foreach(var ff in inst.Families)if(string.Equals(ff.Name,t,StringComparison.OrdinalIgnoreCase)){r=ff.Name;hit=true;break;}if(hit)break;}FC[list]=r;return r;}
 public static byte[] Img(string text,string fonts,float px,bool bold,int width,int align){
  bool rtl=false;foreach(char c in text)if(c>=0x0600&&c<=0x06FF){rtl=true;break;}
  using(var f=new Font(Pick(fonts),px,bold?FontStyle.Bold:FontStyle.Regular,GraphicsUnit.Pixel)){
   var sf=new StringFormat();sf.Alignment=align==1?StringAlignment.Center:(align==2?StringAlignment.Far:StringAlignment.Near);if(rtl)sf.FormatFlags|=StringFormatFlags.DirectionRightToLeft;
   int h;using(var b0=new Bitmap(10,10))using(var g0=Graphics.FromImage(b0)){h=(int)Math.Ceiling(g0.MeasureString(text,f,width,sf).Height)+8;}
   using(var bmp=new Bitmap(width,h))using(var g=Graphics.FromImage(bmp)){
    g.Clear(Color.White);g.TextRenderingHint=TextRenderingHint.AntiAliasGridFit;
    g.DrawString(text,f,Brushes.Black,new RectangleF(0,4,width,h),sf);
    int bw=(width+7)/8;var o=new List<byte>();o.AddRange(new byte[]{0x1b,0x61,0x00,0x1d,0x76,0x30,0x00,(byte)(bw&255),(byte)(bw>>8),(byte)(h&255),(byte)(h>>8)});
    var bd=bmp.LockBits(new Rectangle(0,0,width,h),System.Drawing.Imaging.ImageLockMode.ReadOnly,System.Drawing.Imaging.PixelFormat.Format32bppArgb);int st=bd.Stride;byte[] pb=new byte[st*h];Marshal.Copy(bd.Scan0,pb,0,pb.Length);bmp.UnlockBits(bd);
    for(int y=0;y<h;y++)for(int xb=0;xb<bw;xb++){int v=0;for(int k=0;k<8;k++){int x=xb*8+k;if(x<width){int q=y*st+x*4;if(pb[q]+pb[q+1]+pb[q+2]<384)v|=0x80>>k;}}o.Add((byte)v);}
    return o.ToArray();}}}
}
"@ }
Add-Type -Path $dll
${ROW_PS}
function NtRowBytes($s){
 $b1=NtRow3Bytes $s; if($null -ne $b1){ return ,$b1 }
 $ms2=New-Object System.IO.MemoryStream
 if(([string]$s.u).Length -gt 0 -and [int]$s.v -ne 4){ $b2=[NtPrint3]::Img([string]$s.u,[string]$s.f,[float]$s.px,$true,[int]$s.w,2); $ms2.Write($b2,0,$b2.Length) }
 $t2=([string]$s.e + '   ' + [string]$s.x).Trim() + [string][char]13 + [string][char]10
 $b3=[Text.Encoding]::ASCII.GetBytes($t2); $ms2.Write($b3,0,$b3.Length)
 return ,($ms2.ToArray())
}
$o=Get-Content -Raw -Encoding UTF8 $spec | ConvertFrom-Json
$k=0
foreach($job in $o.jobs){
 $ms=New-Object System.IO.MemoryStream
 foreach($s in $job.s){ if($s.r){$b=[Convert]::FromBase64String([string]$s.r)} elseif($s.rw){$b=NtRowBytes $s} else {$b=[NtPrint3]::Img([string]$s.i,[string]$s.f,[float]$s.px,[bool]$s.b,[int]$s.w,[int]$s.a)}; $ms.Write($b,0,$b.Length) }
 $k++; [NtPrint3]::Send($printer,$ms.ToArray(),('NT-PRINT '+$k)); if($k -lt $o.jobs.Count){Start-Sleep -Milliseconds 150}
}
`;
// v1.1: WORKER — PowerShell ek dafa khulta hai (DLL load), phir har print ek line (base64 JSON) -> "OK" / "ERR ...".
const SRV = path.join(DIR, 'nt-print-srv.ps1');
const DLL_PART = PS1_TXT.slice(PS1_TXT.indexOf('$dll='), PS1_TXT.indexOf('$o=Get-Content'));
const SRV_TXT = `$ErrorActionPreference='Stop'
${DLL_PART}
[Console]::Out.WriteLine('READY'); [Console]::Out.Flush()
while($true){
 $line=[Console]::In.ReadLine(); if($line -eq $null){ break }
 try{
  $o=[Text.Encoding]::UTF8.GetString([Convert]::FromBase64String($line)) | ConvertFrom-Json
  $k=0
  foreach($job in $o.jobs){
   $ms=New-Object System.IO.MemoryStream
   foreach($s in $job.s){ if($s.r){$b=[Convert]::FromBase64String([string]$s.r)} elseif($s.rw){$b=NtRowBytes $s} else {$b=[NtPrint3]::Img([string]$s.i,[string]$s.f,[float]$s.px,[bool]$s.b,[int]$s.w,[int]$s.a)}; $ms.Write($b,0,$b.Length) }
   $k++; [NtPrint3]::Send([string]$o.printer,$ms.ToArray(),('NT-PRINT '+$k)); if($k -lt $o.jobs.Count){Start-Sleep -Milliseconds 150}
  }
  [Console]::Out.WriteLine('OK')
 } catch { [Console]::Out.WriteLine('ERR ' + ($_.Exception.Message -replace "[\r\n]+",' ')) }
 [Console]::Out.Flush()
}
`;
let wk = null;
function writeIf(f, t) { if (!fs.existsSync(f) || fs.readFileSync(f, 'utf8') !== t) fs.writeFileSync(f, t); }
function startWorker() {
  writeIf(PS1, PS1_TXT); writeIf(SRV, SRV_TXT);
  const w = spawn('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', SRV], { windowsHide: true, stdio: ['pipe', 'pipe', 'pipe'] });
  w.ready = false; w.buf = ''; w.wait = null; w.onReady = null;
  w.stdout.setEncoding('utf8');
  w.stdout.on('data', d => { w.buf += d; let i; while ((i = w.buf.indexOf('\n')) >= 0) { const l = w.buf.slice(0, i).trim(); w.buf = w.buf.slice(i + 1); if (!l) continue;
    if (l === 'READY') { w.ready = true; const f = w.onReady; w.onReady = null; f?.(); continue; }
    if (l === 'OK' || l.startsWith('ERR ')) { const f = w.wait; w.wait = null; f?.(l); } } });
  w.stderr.on('data', () => {});
  const dead = () => { if (wk === w) wk = null; const f = w.wait; w.wait = null; f?.('ERRW worker band'); const g = w.onReady; w.onReady = null; g?.(); };
  w.on('exit', dead); w.on('error', dead);
  w.stdin.on('error', () => {});
  wk = w; return w;
}
let wkBadUntil = 0;
function viaWorker(jobs, printer) {
  return new Promise(res => {
    if (Date.now() < wkBadUntil) { res('ERRW worker band (thori dair)'); return; }
    const w = wk || startWorker();
    if (!w.ready) {   // abhi tayyar nahi -> is dafa purana tareeqa (intezar NAHI), worker peeche tayyar hota rahe
      if (!w.t0) w.t0 = setTimeout(() => { if (!w.ready) { wkBadUntil = Date.now() + 10 * 60000; try { w.kill(); } catch {} } }, 40000);
      res('ERRW abhi tayyar nahi'); return;
    }
    const t = setTimeout(() => { w.wait = null; try { w.kill(); } catch {} res('ERRW 15 sec mein jawab nahi'); }, 15000);
    w.wait = l => { clearTimeout(t); res(l); };
    try { w.stdin.write(Buffer.from(JSON.stringify({ printer, jobs }), 'utf8').toString('base64') + '\n'); } catch { clearTimeout(t); w.wait = null; res('ERRW likh nahi saka'); }
  });
}
function oneShot(jobs, printer) {
  try { writeIf(PS1, PS1_TXT); } catch (e) { return Promise.resolve(e); }
  const spec = path.join(DIR, 'nt-print-job.json');
  fs.writeFileSync(spec, JSON.stringify({ jobs }), 'utf8');
  return new Promise(res => execFile('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', PS1, '-spec', spec, '-printer', printer],
    { timeout: 90000, windowsHide: true }, (err, out, errOut) => res(err ? new Error((String(errOut || '').trim().split(/\r?\n/).pop()) || err.message) : null)));
}
let q = Promise.resolve();
// v1.2 (2026-10-27): 🧻 KAGHAZ KAM — malik: "parchi bohat bari nikalti hai, paper bohat lagta hai" (har parchi isi raaste: voucher, kharcha, purchase,
//   transfer, sale, galla, factory, farq). (1) Urdu likhai ki tasveer 20% chhoti (px 26-120; token ka bara number 170 wahi), (2) kaatne (GS V 66 0 —
//   printer khud kaatne ki jagah tak le jata hai) se pehle sirf EK khali line. Printer / C# worker wahi.
const UR_SCALE = 0.8, CUTSEQ = GS + 'V' + '\x42' + '\x00';
function compactJobs(jobs) {
  return (Array.isArray(jobs) ? jobs : []).map(j => (j && Array.isArray(j.s)) ? { ...j, s: j.s.map(g => {
    if (!g) return g;
    if (g.i != null && Number(g.px) >= 26 && Number(g.px) <= 120) return { ...g, px: Math.max(24, Math.round(Number(g.px) * UR_SCALE)) };
    if (g.r) {
      const t = Buffer.from(String(g.r), 'base64').toString('latin1'), k = t.lastIndexOf(CUTSEQ);
      if (k < 0) return g;
      let a = k; while (a >= 2 && t.slice(a - 2, a) === '\r\n') a -= 2;   // kaatne se pehle ki saari khali lines
      const n = (k - a) / 2; if (n <= 2) return g;                       // 2 = aakhri line ka khatma + 1 khali line
      return { ...g, r: Buffer.from(t.slice(0, a) + '\r\n\r\n' + t.slice(k), 'latin1').toString('base64') };
    }
    return g;
  }) } : j);
}
// v1.4: 🧾 table ki qatar (t) — th-drv tasveer banata hai; yahan (RAW) Urdu naam tasveer + English / tadad saadi likhai + lakeer (item kabhi gayab nahi)
const asc1 = x => String(x || '').replace(/[^\x20-\x7e]/g, '').replace(/\s+/g, ' ').trim();
function rowsPlain(jobs) {
  return (Array.isArray(jobs) ? jobs : []).map(j => (j && Array.isArray(j.s) && j.s.some(g => g && (g.t || g.p || g.ly))) ? { ...j, s: j.s.flatMap(g => {
    if (g && g.ly) {   // v2.1: 🧾 nt-lay ki qatar
      if (!g.lt) return [...(g.xu ? [{ i: String(g.xu), f: g.f || FONT_UR, px: Number(g.xp) || 32, b: true, w: DOTS, a: 1 }] : []), ...(g.x ? [{ r: String(g.x) }] : [])];
      g = { t: 2, u: g.u, e: g.e, q: g.q, q2: g.q2, f: g.f, w: g.w };
    }
    if (g && g.p) {   // v1.5: 🛒 purchase ki qatar — saadi likhai
      let L = null; try { L = require('./urdu-names.js').prowPlain({ k: g.p, n: g.pn, b: g.pb, a: g.pa, s: g.ps, z: g.pz }, W); } catch { L = null; }
      if (!L) L = [asc1(g.pn) + '  ' + asc1(g.pa) + '  ' + asc1(g.ps), '  ' + asc1(g.pb) + '  ' + asc1(g.pz), '-'.repeat(W)];
      return [{ r: Buffer.from(L.join('\r\n') + '\r\n', 'latin1').toString('base64') }];
    }
    if (!g || !g.t) return [g];
    const B0 = ESC + '!' + '\x08', B1 = ESC + '!' + '\x00', q = asc1(g.q), q2 = asc1(g.q2), out = [];
    if (Number(g.t) === 1) return [{ r: Buffer.from('='.repeat(W) + '\r\n' + B0 + (asc1(g.e) || 'ITEM').padEnd(Math.max(1, W - q.length)) + q + B1 + '\r\n' + '='.repeat(W) + '\r\n', 'latin1').toString('base64') }];
    if (g.u) out.push({ i: String(g.u), f: g.f || FONT_UR, px: 32, b: true, w: DOTS, a: 2 });
    const ls = String(g.e || '').split('\n').map(asc1).filter(Boolean), n0 = ls[0] || '', t = [];
    if (n0.length + 1 + q.length <= W) t.push(B0 + n0.padEnd(W - q.length) + q + B1); else { t.push(B0 + n0.slice(0, W) + B1); t.push(B0 + ' '.repeat(Math.max(0, W - q.length)) + q + B1); }
    for (const l of ls.slice(1)) t.push(l.slice(0, W));
    if (q2) t.push(' '.repeat(Math.max(0, W - q2.length)) + q2.slice(0, W));
    t.push('-'.repeat(W));
    out.push({ r: Buffer.from(t.join('\r\n') + '\r\n', 'latin1').toString('base64') });
    return out;
  }) } : j);
}
function sendJobs(jobs, printer) {   // -> null (theek) ya Error
  jobs = compactJobs(jobs);   // v1.2 (2026-10-27): har parchi chhoti
  let TD = null; try { TD = require('./th-drv.js'); } catch { TD = null; }   // v1.3
  if (TD && TD.RW && TD.isDrv(printer)) return TD.sendJobs(jobs, printer, 'NT parchi');   // v1.9: th-drv khud yahi qatar (NtRow3) banata hai
  if (TD && TD.isDrv(printer)) return TD.sendJobs(jobs.map(j => (j && Array.isArray(j.s) && j.s.some(g => g && g.rw)) ? { ...j, s: j.s.map(g => g && g.rw ? { t: 2, u: g.u, e: g.e, q: (g.v & 1) ? g.m : g.q, q2: (g.v & 1) ? '' : g.m, f: g.f, w: g.w } : g) } : j), printer, 'NT parchi');   // v1.8: driver wale printer par qatar th-drv ki
  jobs = rowsPlain(jobs);   // v1.4: purane C# (NtPrint3) ko qatar nahi aati
  const run = async () => {
    if (process.platform === 'win32' && opts.worker !== false) {
      const r = await viaWorker(jobs, printer);
      if (r === 'OK') return null;
      if (r.startsWith('ERR ')) return new Error(r.slice(4));   // printer ki ghalti — dobara mat chhapo
      // ERRW = worker ka masla -> purana tareeqa (print kabhi na ruke)
    }
    return oneShot(jobs, printer);
  };
  const p = q.then(run, run); q = p.catch(() => {}); return p;
}
// sirf ESC/POS bytes (rasid / gate pass) — ek job
const sendRaw = (bin, printer) => sendJobs([{ s: [{ r: Buffer.from(bin, 'binary').toString('base64') }] }], printer);
const warm = () => { try { if (process.platform === 'win32' && opts.worker !== false && !wk) { const w = startWorker(); w.t0 = setTimeout(() => { if (!w.ready) { wkBadUntil = Date.now() + 10 * 60000; try { w.kill(); } catch {} } }, 40000); } } catch {} };
  // worker mar jaye to agle print se pehle dobara garam
  setInterval(() => { if (!wk && Date.now() >= wkBadUntil) warm(); }, 60000).unref?.();


  // v1.6: 📋 wholesale bill ke saath QR parchi (counter NT-PRINT) — o {no, d}. Asal printer ki chaurai = DOTS / 12 harf (Font A).
  function wsQrJob(o = {}) {
    const s = Seg(), C = ESC + 'a\x01', cols = Math.floor(DOTS / 12), no = String(o.no || '').replace(/[^\x20-\x7e]/g, '').slice(0, 20), dt = dmy(o.d);
    s.raw(ESC + '@' + C + ESC + 'G\x01');
    s.ln(ESC + '!\x30NOOR TRADERS' + ESC + '!\x00');
    s.ln(GS + 'B\x01' + ESC + (cols >= 40 ? '!\x30' : '!\x18') + ' WHOLESALE RATE LIST ' + ESC + '!\x00' + GS + 'B\x00');
    s.raw(qrRaster(DOTS) + ESC + 'J\x0c');
    s.ln(ESC + 'E\x01' + (cols >= 30 ? WSQR.t1 : 'Camera se scan karein') + ESC + 'E\x00');
    s.ln(cols >= 32 ? WSQR.t2 : 'Har item ka taza rate');
    s.img(WSQR.ur, 34, true, 1);
    s.raw(C); s.ln(hr());
    if (no || dt) s.ln(ESC + '!\x01' + (no ? 'Bill #' + no : '') + (no && dt ? '  -  ' : '') + dt + ESC + '!\x00');
    s.raw(ESC + 'G\x00');
    return s.end();
  }
  // v1.7: 🧾 bill tally parchi (counter NT-PRINT) — d = tlSlip doc. Likhai tlLines (neeche) se, asal printer ki chaurai par.
  // v1.8: U = { item(id, naam) -> Urdu naam, date -> Urdu tareekh ki line } ho to URDU parchi (har item EK qatar ki tasveer: Urdu naam | tadad | raqam); na ho = purani English
  // v2.0: chhoti — kaat se pehle sirf 2 mm (ESC J 28; server par th-drv aakhri khali khud kaat-ta hai)
  function tlJob(d = {}, U) {
    const s = Seg(), GAP = ESC + 'J\x1c'; s.raw(ESC + '@');
    const cols = Math.max(30, Math.floor(DOTS / 12));
    if (!U) { for (const t of tlLines(d, cols)) s.ln(t); return s.end(GAP); }
    const P = tlParts(d, cols), cq = c => c ? P.q0(c) : '-', pq = (c, p) => p || !c ? P.q0(p) : '-';
    s.row({ u: '\u0628\u0644 \u0679\u06cc\u0644\u06cc', q: U.date || P.date, v: 8, px: 30, x: 'BILL TALLY   ' + P.date });   // بل ٹیلی | تاریخ
    for (const t of P.head) s.ln(t);
    s.raw(ESC + 'a\x00');
    if (P.L.length) s.row({ u: '\u0622\u0626\u0679\u0645', q: '\u06a9\u0627\u0631\u0679\u0646', p: '\u067e\u06cc\u0633', a: P.one ? '\u06a9\u0644' : '\u0631\u0642\u0645', v: 4, px: 26, x: 'ITEM   CTN + PCS   ' + (P.one ? 'KUL' : 'RAQAM') });   // آئٹم | کارٹن | پیس | رقم (1 item: کل)
    P.L.forEach(r => { let u = ''; try { u = String(U.item(r[3], r[0]) || ''); } catch {} if (!/[\u0600-\u06ff]/.test(u)) u = '';
      const [c, p] = ctnPcs(r[1], r[4]), a = P.n0(r[2]);
      s.row({ u, e: u ? '' : P.asc(r[0]) || '?', q: cq(c), p: pq(c, p), a, x: ctnTxt(c, p, P.q0) + '   ' + a }); });
    for (const t of P.mid) s.ln(t);
    if (!P.one) s.row({ u: '\u06a9\u0644' + (P.n ? ' ' + P.n + ' \u0622\u0626\u0679\u0645' : ''), q: P.sum ? cq(P.sum[0]) : '', p: P.sum ? pq(...P.sum) : '', a: P.n0(P.j.t), v: 1, px: 30, x: P.kul + '   Rs ' + P.n0(P.j.t) });   // کل N آئٹم
    return s.end(GAP);
  }
  return { Seg, tokenJobs, wsQrJob, tlJob, sendJobs, sendRaw, warm, ESC, GS, line, hr, when, dstr, tstr, FONT_UR, W, DOTS, num };
}
// v1.6: 📋 WHOLESALE RATE LIST ka QR (link pakka — QR yahan pehle se bana; link badle to segno se dobara banao). 1 = kala khana.
const WSQR = { url: 'https://samiullah-878.github.io/Noor-traders-/dukan/wholesale/', n: 33,
  m: ['fe18b13f8','823346208','ba9a862e8','ba8458ae8','ba94f9ae8','82d14e208','feaaaabf8','00b3bd800','be765a3e0','b91471368','16d72a0b0','d4e23eae8','4f19434d8','1084b1258','ab37c6f50','85531de60','6a035ad88','08c6f5760','de99c61b0','2585845f8','d275534d8','ddc6ff248','8b43ac050','a596066e8','bbf7cafd8','00fed48a8','fe690faa0','82b32f8f8','bab4d2fd8','bab4b9cb8','bacd8cb00','8237b44a0','fea551910'],
  t1: 'Mobile camera se scan karein', t2: 'Har item ka taza wholesale rate', ur: '\u06c1\u0648\u0644 \u0633\u06cc\u0644 \u0631\u06cc\u0679 \u0644\u0633\u0679 \u06a9\u06d2 \u0644\u06cc\u06d2 \u0627\u0633\u06a9\u06cc\u0646 \u06a9\u0631\u06cc\u06ba' };
// GS v 0 tasveer: poori chaurai (dots), QR beech mein, 2 khane safed kinara, har khana sc dots (7 tak — kaghaz kam, phone phir bhi foran parhta hai)
function qrRaster(dots = 512, maxSc = 7) {
  const n = WSQR.n, q = 2, mods = n + q * 2, w = Math.max(64, Math.ceil(Number(dots) || 512) >> 3 << 3), bw = w >> 3;
  const sc = Math.max(3, Math.min(maxSc, Math.floor((w - 16) / mods))), side = mods * sc, x0 = (w - side) >> 1, h = side, buf = Buffer.alloc(bw * h);
  const dark = (r, c) => (parseInt(WSQR.m[r][c >> 2], 16) >> (3 - (c & 3))) & 1;
  for (let y = 0; y < h; y++) { const r = Math.floor(y / sc) - q; if (r < 0 || r >= n) continue;
    for (let x = 0; x < side; x++) { const c = Math.floor(x / sc) - q; if (c < 0 || c >= n || !dark(r, c)) continue; const X = x0 + x; buf[y * bw + (X >> 3)] |= 0x80 >> (X & 7); } }
  return '\x1d' + 'v0\x00' + String.fromCharCode(bw & 255, bw >> 8, h & 255, h >> 8) + buf.toString('latin1');
}
const dmy = d => /^\d{4}-\d{2}-\d{2}$/.test(String(d || '')) ? String(d).slice(8, 10) + '-' + String(d).slice(5, 7) + '-' + String(d).slice(0, 4) : '';
// v1.7 (2026-12-27): 🧾 BILL TALLY PARCHI ki likhai (counter + server dono isi se) — d = tlSlip doc {no, d, pc, j JSON {p, by, t, c, cr, tm, mg, more, L:[[naam, tadad, raqam]]}}.
// Aam (chhoti) likhai, sirf sar-khi + kul moti. Items usi tarteeb mein jo bill mein. Sirf ASCII. cols = ek line ke harf (Font A).
// v1.9: tadad -> [carton, khule pcs] (pack = POS PackQty; 1 / khali = sab pcs). Minus line dono minus. 1000 / 50 = [20, 0] · 50 / 16 = [3, 2]
function ctnPcs(q, pk) {
  q = Math.round((Number(q) || 0) * 1000) / 1000; pk = Number(pk) || 0; if (!(pk > 1)) return [0, q];
  const s = q < 0 ? -1 : 1, a = Math.abs(q), c = Math.floor(a / pk + 1e-9), p = Math.round((a - c * pk) * 1000) / 1000;
  return [c ? s * c : 0, p ? s * p : 0];
}
const ctnTxt = (c, p, q0) => c && p ? q0(c) + ' CTN + ' + q0(p) + ' PCS' : c ? q0(c) + ' CTN' : q0(p) + ' PCS';
const tlSum = L => { let c = 0, p = 0; for (const r of L) { const x = ctnPcs(r[1], r[4]); c += x[0]; p += x[1]; } return [Math.round(c * 1000) / 1000, Math.round(p * 1000) / 1000]; };
// v2.0 (2026-12-29): parchi ke hisse, Urdu (tlJob) aur saadi English (tlLines) dono isi se: date · head [#bill waqt larka CASH, gahak + cash] · L · one (1 item aur kul = usi ki raqam: alag kul nahi) · n · sum [ctn, pcs] · mid · kul
// sum: 150 se zyada item par server ka j.sm (poori list ka jor); na ho = khali (adhoora jor kabhi nahi). j.er = server ko items nahi mile.
function tlParts(d, cols) {
  const E = '\x1b', B1 = E + 'E\x01', B0 = E + 'E\x00', RV = '\x1dB';
  cols = Math.max(30, Number(cols) || 42);
  const asc = v => String(v == null ? '' : v).replace(/[^\x20-\x7e]/g, '').replace(/\s+/g, ' ').trim();
  const n0 = v => { const x = Math.round((Number(v) || 0) * 100) / 100; return x.toLocaleString('en-US', { maximumFractionDigits: 2 }); };
  const q0 = v => String(Math.round((Number(v) || 0) * 1000) / 1000);
  const two = (l, r) => { l = String(l); r = String(r); const g = cols - l.length - r.length; return g >= 1 ? l + ' '.repeat(g) + r : l.slice(0, Math.max(0, cols - r.length - 1)) + ' ' + r; };
  let j = {}; try { j = JSON.parse(d.j || '{}') || {}; } catch {}
  const L = Array.isArray(j.L) ? j.L : [], more = Number(j.more) || 0, n = L.length + more, tm = Number(j.tm) || Number(d.at) || 0;
  let tx = ''; if (tm) { const t = new Date(tm + 5 * 3600000), h = t.getUTCHours(); tx = ((h % 12) || 12) + ':' + String(t.getUTCMinutes()).padStart(2, '0') + (h < 12 ? ' am' : ' pm'); }
  const bn = '#' + asc(d.no) + (tx ? '  ' + tx : ''), pay = j.cr ? ' UDHAAR ' : 'CASH', room = cols - bn.length - pay.length - 4, by0 = asc(j.by), by = by0.length > room && room < 4 ? '' : by0.slice(0, Math.max(0, room));
  const head = [E + 'a\x01' + B1 + bn + (by ? '  ' + by : '') + '  ' + (j.cr ? RV + '\x01' + pay + RV + '\x00' : pay) + B0];
  const cu = /^counter sale$/i.test(asc(j.p)) ? '' : asc(j.p), cash = j.cr && Number(j.c) > 0 ? 'Cash ' + n0(j.c) : '';
  if (cu || cash) head.push(E + 'a\x00' + (cash ? two(cu.slice(0, Math.max(0, cols - cash.length - 2)), cash) : cu.slice(0, cols)));
  const one = n === 1 && L.length === 1 && Math.abs((Number(j.t) || 0) - (Number(L[0][2]) || 0)) < 0.005;
  const sum = more ? (Array.isArray(j.sm) ? j.sm : null) : L.length ? tlSum(L) : null;
  const mid = !L.length ? [j.er || Number(j.t) ? 'Items nahi mile - asal bill dekhein' : 'Items 0'] : more ? ['   ... aur ' + more + ' item (parchi par nahi)'] : [];
  return { date: dmy(d.d), head, L, one, n, sum, mid, kul: 'KUL' + (n ? ' ' + n + ' item' : '') + (sum ? '  ' + ctnTxt(sum[0], sum[1], q0) : ''), j, asc, n0, q0, two };
}
// Urdu band ho (ya Urdu parchi na bane) to yehi saadi parchi: wohi milawat, sirf ASCII
function tlLines(d, cols) {
  cols = Math.max(30, Number(cols) || 42);
  const B1 = '\x1bE\x01', B0 = '\x1bE\x00', P = tlParts(d, cols), { L, asc, n0, q0, two } = P, hr = '-'.repeat(cols);
  const out = [B1 + two('BILL TALLY', P.date) + B0, ...P.head, '\x1ba\x00' + hr];
  const CW = 5, QW = 7, AW = 10, IW = 3, NW = cols - IW - CW - QW - AW;   // v1.9: Ctn | Pcs alag
  if (L.length) out.push(' # ' + 'Item'.padEnd(NW) + 'Ctn'.padStart(CW) + 'Pcs'.padStart(QW) + (P.one ? 'KUL' : 'Amount').padStart(AW));
  L.forEach((r, i) => {
    const nm = asc(r[0]) || '?', [c, p] = ctnPcs(r[1], r[4]), q = (c ? q0(c) : '-').padStart(CW) + (p || !c ? q0(p) : '-').padStart(QW), a = n0(r[2]).padStart(AW), ix = String(i + 1).padStart(2) + ' ';
    if (nm.length <= NW) out.push(ix + nm.padEnd(NW) + q + a);
    else { const w = cols - IW; for (let k = 0; k < nm.length && k < w * 3; k += w) out.push((k ? ' '.repeat(IW) : ix) + nm.slice(k, k + w)); out.push(' '.repeat(IW + NW) + q + a); }
  });
  out.push(...P.mid);
  if (!P.one) {
    const rs = 'Rs ' + n0(P.j.t), ek = P.kul.length + rs.length < cols;   // ek line mein na aaye to ginti apni line par (hindsa kabhi nahi kat-ta)
    out.push(hr); if (!ek) out.push(P.kul.slice(4));
    out.push(B1 + two(ek ? P.kul : 'KUL', rs) + B0);
  }
  return out;
}
module.exports = { make, qrRaster, WSQR, dmy, tlLines, tlParts, tlSum, ctnPcs, ROW_CS, ROW_PS };