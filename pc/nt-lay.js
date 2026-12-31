// ============================================================
//  nt-lay.js  v1.0 (2026-12-31) — 🧾 CHHOTI PARCHI KI QATAREN
//  Malik (31 Dec, transfer note ki photo): "Jitni bi parchiya nikl rahi ha paper BHT zyaya ho Raha ha .... Paper Ka zaya Hona Kam kr do"
//  + namoona 1 ka OK ("Chhoti, bina dastakhat"). Likhai ki naap wahi, sirf khali jagah + dohri likhai gayi.
//  Kaam: ek qatar ka naqsha (baayein / daayein / beech, Urdu + English, barcode, kaali patti, table) -> asal SIYAHI naap kar tasveer
//  (ESC/POS GS v 0), is liye font ki apni khali jagah kaghaz nahi khati aur likhai kabhi nahi kat-ti (lambi ho to chauraai kam, phir agli line).
//  Istemal: urdu-names.js lay(o) (nishan wali line) -> toJob {ly: 1, …} -> th-drv.js (server ka Epson driver) aur nt-parchi.js (RAW raasta).
//  EK jagah: C# yahan. Badlo to class + DLL ka NAYA naam (NtLay2). C# 5 tak (PowerShell 5.1), andar dollar / backtick nahi.
//  DLL na bane = har qatar ki saadi likhai (x) + Urdu tasveer (xu) — naam / raqam / tadad kabhi gayab nahi. AI nahi, Firebase nahi.
// ============================================================
const VER = '1.0';
const FS = '\u001f', RS = '\u001e';

// Naqsha (d): pehla hissa = kind FS inv FS minH FS gap FS pad FS stackGap FS rightFirst · phir har khana RS: col FS type FS px FS sx FS sy FS minSx FS maxW FS minPx FS text
//   kind 0 = qatar · 1 = table ki item · 2 = moti kaali lakeer (minH) · 3 = dastakhat ki line · col 0 baayein, 1 daayein, 2 beech · type t likhai, b barcode (px oonchai, sx motai), v ulta dabba
const LAY_CS = String.raw`using System;using System.Collections.Generic;using System.Drawing;using System.Drawing.Text;using System.Globalization;using System.Runtime.InteropServices;
public class NtLay1{
 class In{public bool[] p;public int w,h;}
 static Dictionary<string,string> FC=new Dictionary<string,string>();
 static readonly string[] C128={"212222","222122","222221","121223","121322","131222","122213","122312","132212","221213","221312","231212","112232","122132","122231","113222","123122","123221","223211","221132","221231","213212","223112","312131","311222","321122","321221","312212","322112","322211","212123","212321","232121","111323","131123","131321","112313","132113","132311","211313","231113","231311","112133","112331","132131","113123","113321","133121","313121","211331","231131","213113","213311","213131","311123","311321","331121","312113","312311","332111","314111","221411","431111","111224","111422","121124","121421","141122","141221","112214","112412","122114","122411","142112","142211","241211","221114","413111","241112","134111","111242","121142","121241","114212","124112","124211","411212","421112","421211","212141","214121","412121","111143","111341","131141","114113","114311","411113","411311","113141","114131","311141","411131","211412","211214","211232","2331112"};
 static string Pick(string list){string r;if(FC.TryGetValue(list,out r))return r;r="Arial";var inst=new InstalledFontCollection();foreach(var n in list.Split(',')){string t=n.Trim();bool hit=false;foreach(var ff in inst.Families)if(string.Equals(ff.Name,t,StringComparison.OrdinalIgnoreCase)){r=ff.Name;hit=true;break;}if(hit)break;}FC[list]=r;return r;}
 static bool Ur(string t){foreach(char c in t)if(c>=0x0600&&c<=0x06FF)return true;return false;}
 static float F(string s,float d){float v;return float.TryParse(s,NumberStyles.Float,CultureInfo.InvariantCulture,out v)?v:d;}
 static int I(string s,int d){return (int)Math.Round(F(s,d));}
 static In Crop(Bitmap bmp,int W,int H){
  var bd=bmp.LockBits(new Rectangle(0,0,W,H),System.Drawing.Imaging.ImageLockMode.ReadOnly,System.Drawing.Imaging.PixelFormat.Format32bppArgb);int st=bd.Stride;byte[] pb=new byte[st*H];Marshal.Copy(bd.Scan0,pb,0,pb.Length);bmp.UnlockBits(bd);
  int x0=W,x1=-1,y0=H,y1=-1;for(int y=0;y<H;y++)for(int c=0;c<W;c++){int q=y*st+c*4;if(pb[q]+pb[q+1]+pb[q+2]<450){if(c<x0)x0=c;if(c>x1)x1=c;if(y<y0)y0=y;if(y>y1)y1=y;}}
  if(x1<0)return null;var o=new In();o.w=x1-x0+1;o.h=y1-y0+1;o.p=new bool[o.w*o.h];
  for(int y=0;y<o.h;y++)for(int c=0;c<o.w;c++){int q=(y+y0)*st+(c+x0)*4;o.p[y*o.w+c]=pb[q]+pb[q+1]+pb[q+2]<450;}
  return o;}
 // Angrezi: har harf apne barabar khane mein (th-drv jaisa) — chauraai pehle se pakki, kabhi nahi kat-ti. Hindsa 0 = gol O (malik: 'zero 8 jaisa lagta hai').
 static In InkL(string t,float px,float sx,float sy,float minSx,int maxW,float minPx){
  t=t.Replace('0','O');float p=px,x=sx;while(t.Length*p*0.56f*x>maxW){if(x>minSx+0.01f)x=Math.Max(minSx,x-0.05f);else if(p>minPx)p-=1;else break;}
  float cw=p*0.56f,ch=p*1.2f;int per=Math.Max(4,(int)(maxW/(cw*x)));var ls=new List<string>();
  while(t.Length>per){int k=t.LastIndexOf(' ',per);if(k<per/3)k=per;ls.Add(t.Substring(0,k).TrimEnd());t=t.Substring(k).TrimStart();}if(t.Length>0)ls.Add(t);
  int n=0;foreach(var l in ls)n=Math.Max(n,l.Length);int m=(int)Math.Ceiling(p),W=(int)Math.Ceiling((n*cw+m*2)*x)+2,H=(int)Math.Ceiling((ls.Count*ch+m*2)*sy)+2;
  using(var f=new Font(Pick("Consolas,Courier New,Arial"),p,FontStyle.Bold,GraphicsUnit.Pixel))using(var bmp=new Bitmap(W,H))using(var g=Graphics.FromImage(bmp)){
   var sf=new StringFormat(StringFormatFlags.NoWrap|StringFormatFlags.NoClip);sf.Alignment=StringAlignment.Center;sf.LineAlignment=StringAlignment.Center;
   g.Clear(Color.White);g.TextRenderingHint=TextRenderingHint.AntiAliasGridFit;g.ScaleTransform(x,sy);
   for(int r=0;r<ls.Count;r++)for(int i=0;i<ls[r].Length;i++){if(ls[r][i]==' ')continue;string s1=ls[r][i].ToString();float X=m+i*cw,Y=m+r*ch;
    g.DrawString(s1,f,Brushes.Black,new RectangleF(X,Y,cw,ch),sf);g.DrawString(s1,f,Brushes.Black,new RectangleF(X+1,Y,cw,ch),sf);if(sy>1.5f||p>=26)g.DrawString(s1,f,Brushes.Black,new RectangleF(X,Y+1,cw,ch),sf);}
   return Crop(bmp,W,H);}}
 static In Ink(string t,string fonts,float px,float sx,float sy,float minSx,int maxW,float minPx){
  if(string.IsNullOrEmpty(t))return null;if(!Ur(t))return InkL(t,px,sx,sy,minSx,maxW,minPx);
  string fam=Pick(fonts);float p=px,one;
  using(var b1=new Bitmap(10,10))using(var g1=Graphics.FromImage(b1)){
   while(true){using(var ft=new Font(fam,p,FontStyle.Bold,GraphicsUnit.Pixel))one=g1.MeasureString(t,ft).Width;if(one<=maxW||p<=minPx)break;p-=1;}
   bool many=one>maxW;float lw=many?maxW:(float)Math.Ceiling(one)+4;
   using(var f=new Font(fam,p,FontStyle.Bold,GraphicsUnit.Pixel)){
    var sf=new StringFormat();sf.Alignment=StringAlignment.Center;sf.FormatFlags|=StringFormatFlags.NoClip|StringFormatFlags.DirectionRightToLeft;if(!many)sf.FormatFlags|=StringFormatFlags.NoWrap;else sf.Alignment=StringAlignment.Near;
    int m=(int)Math.Ceiling(p),th=(int)Math.Ceiling(g1.MeasureString(t,f,(int)Math.Ceiling(lw),sf).Height)+m,W=(int)Math.Ceiling(lw)+m*2,H=th+m*2;
    using(var bmp=new Bitmap(W,H))using(var g=Graphics.FromImage(bmp)){
     g.Clear(Color.White);g.TextRenderingHint=TextRenderingHint.AntiAliasGridFit;g.DrawString(t,f,Brushes.Black,new RectangleF(m,m,lw,th),sf);
     return Crop(bmp,W,H);}}}}
 static In BarC(string t,int mw,int h){
  var codes=new List<int>();codes.Add(104);foreach(char c in t){int v=c-32;if(v<0||v>94)v=0;codes.Add(v);}int sum=104;for(int i=1;i<codes.Count;i++)sum+=codes[i]*i;codes.Add(sum%103);codes.Add(106);
  int mods=0;foreach(int c in codes)foreach(char z in C128[c])mods+=z-'0';while(mw>1&&mods*mw>500)mw--;
  var o=new In();o.w=mods*mw;o.h=h;o.p=new bool[o.w*h];int x=0;bool bar=true;
  foreach(int c in codes)foreach(char z in C128[c]){int n=(z-'0')*mw;if(bar)for(int y=0;y<h;y++)for(int k=0;k<n;k++)o.p[y*o.w+x+k]=true;x+=n;bar=!bar;}
  return o;}
 static In Box(In a){var o=new In();o.w=a.w+28;o.h=a.h+16;o.p=new bool[o.w*o.h];for(int i=0;i<o.p.Length;i++)o.p[i]=true;for(int y=0;y<a.h;y++)for(int x=0;x<a.w;x++)if(a.p[y*a.w+x])o.p[(y+8)*o.w+x+14]=false;return o;}
 static void Fill(bool[] c,int W,int H,int x,int y,int w,int h){for(int j=Math.Max(0,y);j<Math.Min(H,y+h);j++)for(int i=Math.Max(0,x);i<Math.Min(W,x+w);i++)c[j*W+i]=true;}
 static void Put(bool[] c,int W,int H,In t,int x,int y,bool inv){if(t==null)return;for(int j=0;j<t.h;j++)for(int i=0;i<t.w;i++)if(t.p[j*t.w+i]){int X=x+i,Y=y+j;if(X>=0&&X<W&&Y>=0&&Y<H)c[Y*W+X]=!inv;}}
 static int Wd(List<In> l){int m=0;foreach(var a in l)m=Math.Max(m,a.w);return m;}
 static int Ht(List<In> l,int g){int m=0;foreach(var a in l)m+=a.h;return m+Math.Max(0,l.Count-1)*g;}
 static void Col(bool[] c,int W,int H,List<In> l,int al,int xl,int xr,int y,int g,bool inv){foreach(var a in l){int x=al==0?xl:(al==1?xr-a.w:xl+(xr-xl-a.w)/2);Put(c,W,H,a,x,y,inv);y+=a.h+g;}}
 public static byte[] Row(string d,string fonts,int width){
  string[] R=d.Split('\u001e'),h0=R[0].Split('\u001f');
  int kind=I(h0[0],0),minH=I(h0[2],0),gap=I(h0[3],0),pad=I(h0[4],0),sg=I(h0[5],6);bool inv=h0[1]=="1",rf=h0.Length>6&&h0[6]=="1";
  int M=4,XV=344*width/512;
  if(kind==2){var cb=new bool[width*(minH+gap)];Fill(cb,width,minH,0,0,width,minH);return Bits(cb,width,minH+gap);}
  var L=new List<In>();var G=new List<In>();var E=new List<In>();var T=new List<int>();
  for(int i=1;i<R.Length;i++){string[] f=R[i].Split('\u001f');if(f.Length<9)continue;int col=I(f[0],0);string ty=f[1],t=f[8];if(t.Length==0)continue;In k;
   if(ty=="b")k=BarC(t,I(f[3],2),I(f[2],56));
   else{int mx=I(f[6],0);if(mx<=0)mx=width-M*2;k=Ink(t,fonts,F(f[2],21),F(f[3],1),F(f[4],1),F(f[5],1),mx,F(f[7],14));if(k!=null&&ty=="v")k=Box(k);}
   if(k==null)continue;if(col==0){L.Add(k);T.Add(Ur(t)?1:0);}else if(col==1)G.Add(k);else E.Add(k);}
  if(kind==1){
   int hl=Ht(L,5),hr=Ht(G,5),H=Math.Max(Math.Max(hl+15,hr+15),minH);var c=new bool[width*H];
   int y=6+(H-15-hl)/2;for(int i=0;i<L.Count;i++){Put(c,width,H,L[i],T[i]==1?XV-10-L[i].w:9,y,false);y+=L[i].h+5;}
   Col(c,width,H,G,1,XV+6,width-12,(H-3-hr)/2,5,false);
   Fill(c,width,H,0,H-3,width,3);Fill(c,width,H,0,0,3,H);Fill(c,width,H,width-3,0,3,H);Fill(c,width,H,XV-3,0,6,H);
   return Bits(c,width,H);}
  if(kind==3){
   int H=Math.Max(minH,Ht(G,0)+4);var c=new bool[width*(H+gap)];int xr=width-M;foreach(var a in G){Put(c,width,H,a,xr-a.w,H-a.h,false);xr-=a.w+10;}
   Fill(c,width,H,M,H-7,Math.Max(0,xr-M),3);return Bits(c,width,H+gap);}
  bool two=L.Count>0&&G.Count>0&&Wd(L)+Wd(G)+16>width-M*2;int hL=Ht(L,sg),hG=Ht(G,sg),hE=Ht(E,sg),hh;
  hh=two?hL+hG+sg:Math.Max(hL,hG);hh=Math.Max(Math.Max(hh,hE)+pad*2,minH);
  var o=new bool[width*(hh+gap)];if(inv)Fill(o,width,hh,0,0,width,hh);int ed=inv?M+4:M;
  if(two){int y=(hh-hL-hG-sg)/2;if(rf){Col(o,width,hh,G,1,ed,width-ed,y,sg,inv);Col(o,width,hh,L,0,ed,width-ed,y+hG+sg,sg,inv);}else{Col(o,width,hh,L,0,ed,width-ed,y,sg,inv);Col(o,width,hh,G,1,ed,width-ed,y+hL+sg,sg,inv);}}
  else{Col(o,width,hh,L,0,ed,width-ed,(hh-hL)/2,sg,inv);Col(o,width,hh,G,1,ed,width-ed,(hh-hG)/2,sg,inv);}
  Col(o,width,hh,E,2,ed,width-ed,(hh-hE)/2,sg,inv);
  return Bits(o,width,hh+gap);}
 static byte[] Bits(bool[] c,int width,int h){
  if(h<1)h=1;int bw=(width+7)/8;var o=new byte[11+bw*h];byte[] hd=new byte[]{0x1b,0x61,0x00,0x1d,0x76,0x30,0x00,(byte)(bw&255),(byte)(bw>>8),(byte)(h&255),(byte)(h>>8)};hd.CopyTo(o,0);
  for(int y=0;y<h;y++)for(int x=0;x<width;x++)if(y*width+x<c.Length&&c[y*width+x])o[11+y*bw+(x>>3)]|=(byte)(0x80>>(x&7));
  return o;}
}`;
// PowerShell: NtLay1Bytes($s) -> ESC/POS tasveer, DLL na bane / qatar na bane = $null (bulane wala saadi likhai chhape)
//   Do script ek waqt DLL banayein to doosri 9 sec intezar kar ke bani hui leti hai; tooti file hat jati hai (agli dafa dobara bane).
const LAY_PS = String.raw`$script:layOk=$null
function NtLay1Bytes($s){
 if($script:layOk -eq $null){ try{ $ld=Join-Path $PSScriptRoot 'NtLay1.dll'
   if(!(Test-Path $ld)){ Add-Type -ReferencedAssemblies System.Drawing -OutputAssembly $ld -TypeDefinition @"
` + LAY_CS + String.raw`
"@ }
   Add-Type -Path $ld; $script:layOk=$true } catch { $script:layOk=$false; foreach($i in 1..3){ Start-Sleep -Seconds 3; try{ Add-Type -Path $ld; $script:layOk=$true; break } catch {} }; if(!$script:layOk){ Remove-Item $ld -Force -ErrorAction SilentlyContinue } } }
 if($script:layOk){ try{ return ,([NtLay1]::Row([string]$s.d,[string]$s.f,[int]$s.w)) } catch {} }
 return $null
}`;

const cl = t => String(t == null ? '' : t).replace(/[\u0000-\u001f]+/g, ' ').trim();
const num = (v, d) => { const n = Number(v); return Number.isFinite(n) ? String(Math.round(n * 100) / 100) : String(d); };
// o = { k, inv, h, g, p, s, rf, c: [{ c col, t text, y type, px, sx, sy, mx (min sx), w (max chaurai), mn (min px) }], x saadi likhai, xu [Urdu, px], tr {u, e, q, q2} (table ki purani qatar) }
function enc(o) {
  const cells = (o.c || []).filter(z => z && cl(z.t));
  return [[o.k || 0, o.inv ? 1 : 0, num(o.h, 0), num(o.g, 0), num(o.p, 0), num(o.s == null ? 6 : o.s, 6), o.rf ? 1 : 0].join(FS)]
    .concat(cells.map(z => [z.c || 0, z.y || 't', num(z.px || 21, 21), num(z.sx || 1, 1), num(z.sy || 1, 1), num(z.mx || Math.min(1, z.sx || 1), 1), num(z.w, 0), num(z.mn || 14, 14), cl(z.t)].join(FS))).join(RS);
}
module.exports = { VER, LAY_CS, LAY_PS, enc, cl };
