// ============================================================
//  th-drv.js  v1.11 (2026-12-31, malik: 'paper BHT zyaya ho Raha ha .... Paper Ka zaya Hona Kam kr do' + namoona 1 ka OK): har server parchi ki KHALI jagah 10 dot (1.4 mm) tak simti (sikor):
//    tasveer / QR / barcode ke andar kabhi nahi (un ke saath 16 dot), '[ ]' wali list 24 dot, dastakhat '______' ke upar 40 dot (likhne ki jagah). Tally, wholesale QR aur WhatsApp wali tasveer (SaveOut) bilkul wahi.
//    + nt-lay ki qatar (ly) — transfer note / khata / bank ki chhoti parchi. DLL NtDrv10 (na bane to purani NtDrv9 = parchi purani shakal mein, kabhi na ruke) · ps1 srv6 / one6.
//  th-drv.js  v1.10 (2026-12-29): 🧾 tally parchi chhoti — qatar ab NtRow3.dll (nt-parchi v2.0), ps1 srv5 / one5; baqi parchiyan bilkul wahi.
//  th-drv.js  v1.9 (2026-12-27): 🧾 bill tally ki qatar (rw: naam | carton | piece | raqam) — NtRow2.dll (nt-parchi se), ps1 srv4 / one4; baqi parchiyan bilkul wahi.
//  th-drv.js  v1.8 (2026-12-16, malik: 'carton rate chhota kar do, piece rate bara'): PRow — carton item par upar wali (bari, 24) patti '1 pc' rate, neeche chhoti (17) patti 'ctn' rate · DLL NtDrv9 · ps1 srv3 / one3
//  th-drv.js  v1.7 (2026-12-14, malik: 'purchase bill parchi jaisa ho jo WhatsApp par aa raha hai · lambi parchi PDF mein'): SaveOut(prefix, maxH, oneMax, q) —
//    wohi parchi PRINTER KE BAGHAIR tasveer: ek doc + oonchai <= oneMax = JPEG ('J|file|w|h'), warna har doc maxH ke hisson mein (kaat = table ki lakeer / khali qatar)
//    1-bit kachi file ('B|file|w|h', 1 = safed; lakeer par kaat = lakeer dono safhon par) -> pur-wa PDF. renderOut(jobs, prefix, o) = wohi print wali qatar (q). DLL NtDrv8 · ps1 files ka naya naam
//    (th-drv-srv2 / th-drv-one2 — purani th-drv wali services ka apna ps1 rahe, takrao nahi). Print ka tareeqa bilkul wahi.
//  th-drv.js  v1.6 (2026-12-06, malik ki voucher parchi: 'zero 8 jaisa lag raha hai'): Consolas ka zero beech ki tirchi lakeer wala hai — moti likhai (v1.5) mein lakeer bhar kar 8 lagta tha.
//    Ab har angrezi likhai mein hindsa 0 ki jagah gol 'O' ki shakal chhapti hai (Z / Flush) — size, motai, khane wahi; barcode ki lakeerein + Urdu nahi chhere · DLL NtDrv7.
//  th-drv.js  v1.5 (2026-12-05, malik ki stock ledger parchi: 'jitne bhi print hain un ke fonts sahi kar do — nazar hi nahi aata, sirf purchase wala sahi · likhai oonchi na karo, size theek hai, bas lafz sahi nazar aayein'):
//    aam likhai (Font A / B) ab HAMESHA Bold font + do dafa (pehle Regular + do dafa = patli); mota (ESC E) = Bold + teesri dafa 1 dot neeche (farq rahe) · naap / khane / line ki oonchai WAHI (kaghaz utna hi) ·
//    10+ '-' / '=' ki line = seedhi 3 dot ki kaali lakeer · DLL NtDrv7.
//  th-drv.js  v1.4 (2026-12-04, malik: "pieces bhi hon to us ka rate bhi"): PRow(…, pa2, pb2) — carton item ki rate wali patti ke neeche doosri patti '1 pc' (khareed · bechna, lamba ho to khud chhota), upar wale khane par chhota 'ctn' · jobs {pp, pq} · DLL NtDrv7.
//  th-drv.js  v1.3 (2026-12-02, malik: "purchase parchi ka poora bill table — pehli line naam, aage khareed rate, aage bechna, neeche nafa % · kaali lines jaise transfer note"): naya hissa
//    PRow(kind, naam, neeche, khareed, bechna, nafa) = purchase table ki qatar ki tasveer (sar-khi kaali patti ITEM · KHAREED · BECHNA · item: naam 2 line tak moti,
//    neeche tadad · godam, daayein do khane rate (lamba ho to khud chhota), un ke neeche nafa, moti kaali lakeerein) · jobs mein {p, pn, pb, pa, ps, pz} (urdu-names v2.0 prow) · DLL NtDrv4.
//  th-drv.js  v1.2 (2026-12-02, malik: "transfer note ki parchi lines ke saath — oper Urdu neeche English, moti lakeer, aage tadad"): naya hissa
//    Row(kind, ur, en, q, q2) = table ki ek qatar ki tasveer (sar-khi kaali patti · item: Urdu upar daayein, English neeche, beech moti khari lakeer,
//    daayein bari tadad (lambi ho to khud chhoti), neeche lakeer) · jobs mein {t, u, e, q, q2} (urdu-names v1.9 row) · DLL NtDrv3.
//  th-drv.js  v1.1 (2026-11-30 shaam, malik: "fonts pehle ki tarah clear nahi"): har harf do dafa (1 dot hat kar) = Epson jaisi moti
//    lakeer (mota = Bold + do dafa) · printer ke dots par seedha 1:1 (PageUnit Pixel, dpi se; jagah bohat kam ho tab hi chhota) ·
//    'dpi' + 'Urdu N (font)' th-drv-last mein (app 🖨 dabba) · DLL NtDrv2.
//  th-drv.js  v1.0 (2026-11-30) — 🖨 THERMAL PARCHI EPSON KE DRIVER SE (POS ki tarah)
//  Malik (30 Nov): naya printer EPSON TM-T88V (driver "EPSON TM-T88V Receipt5", port ESDPRT001) par hamari parchiyan phans kar
//  "Thermal print ROKA" laga tha — hamari scripts printer ko kachcha ESC/POS (RAW) bhejti thin, Epson ka driver use nahi leta.
//  "pehla tareeqa": parchi ko TASVEER bana kar Windows ke driver se chhapo, bilkul POS ki tarah. Generic / Text Only wali
//  doosri line KABHI nahi (16 Nov: usi se Print Spooler 3 dafa gira).
//  Kaam: scripts wahi ESC/POS bytes / nt-parchi jobs dete hain -> yahan C# (NtDrvR) unhein parh kar 512 dots (180 dpi) ki tasveer
//  banata hai (Font A 12x24 · Font B 9x17 · mota · do guna · ulta · underline · CODE128 barcode · GS v 0 tasveer · Urdu likhai)
//  -> har kaat (GS V) = alag document -> PrintDocument (System.Drawing) se printer ke driver ko.
//  Kab: thermal-name.js drv(printer) — printer wohi thermal ho aur us ka driver Generic / Text Only NA ho. Warna purana RAW raasta.
//  Rok (thermal-off / ok) wahi: rok ho to scripts ko naam hi 'TM-T88IV-BAND' milta hai = kuch nahi chhapta.
//  Aakhri parchi ka haal th-drv-last.json (doctor app ke 🖨 dabbe mein dikhata hai). AI nahi. POS / printer ki setting nahi chhoota.
// ============================================================
const fs = require('fs'), path = require('path'), { spawn, execFile } = require('child_process');
const DIR = __dirname, VER = '1.11';
const SRV = path.join(DIR, 'th-drv-srv6.ps1'), ONE = path.join(DIR, 'th-drv-one6.ps1'), LAST = path.join(DIR, 'th-drv-last.json');

// ---------- C# — ESC/POS parhne wala + tasveer + driver print (DLL ka naam badlo jab C# badlo: NtDrv10) ----------
const CS = String.raw`using System;using System.Collections.Generic;using System.Drawing;using System.Drawing.Drawing2D;using System.Drawing.Imaging;using System.Drawing.Printing;using System.Drawing.Text;using System.Runtime.InteropServices;using System.Text;
public class NtDrvR{
 public const int DW=512;
 class Ch{public char c;public bool fb,b,u,rv;public int wm,hm;}
 class Pc{public Bitmap bm;public bool blank;public int k;}
 List<Pc> P=new List<Pc>();
 List<List<Pc>> D=new List<List<Pc>>();
 List<int> S=new List<int>();public int Sq=0;
 List<Ch> L=new List<Ch>();
 int al,ls,wm,hm,bw=2,bh=162,hri=0;bool fb,em,ds,ul,rv;
 static Encoding E437;
 static Dictionary<string,Font> FC=new Dictionary<string,Font>();
 static Dictionary<string,string> PK=new Dictionary<string,string>();
 static string FAM;
 static readonly string[] C128={"212222","222122","222221","121223","121322","131222","122213","122312","132212","221213","221312","231212","112232","122132","122231","113222","123122","123221","223211","221132","221231","213212","223112","312131","311222","321122","321221","312212","322112","322211","212123","212321","232121","111323","131123","131321","112313","132113","132311","211313","231113","231311","112133","112331","132131","113123","113321","133121","313121","211331","231131","213113","213311","213131","311123","311321","331121","312113","312311","332111","314111","221411","431111","111224","111422","121124","121421","141122","141221","112214","112412","122114","122411","142112","142211","241211","221114","413111","241112","134111","111242","121142","121241","114212","124112","124211","411212","421112","421211","212141","214121","412121","111143","111341","131141","114113","114311","411113","411311","113141","114131","311141","411131","211412","211214","211232","2331112"};
 public NtDrvR(){Reset();}
 static string Z(string s){return s==null?"":s.Replace('0','O');}
 void Reset(){al=0;ls=30;wm=1;hm=1;fb=false;em=false;ds=false;ul=false;rv=false;}
 static string Fam(){if(FAM!=null)return FAM;FAM="Courier New";try{var inst=new InstalledFontCollection();foreach(var f in inst.Families){if(f.Name=="Consolas"){FAM="Consolas";break;}}}catch{}return FAM;}
 static Font Fnt(bool fontB,bool bold){string k=(fontB?"B":"A")+(bold?"1":"0");Font f;if(FC.TryGetValue(k,out f))return f;f=new Font(Fam(),fontB?14.5f:20.5f,bold?FontStyle.Bold:FontStyle.Regular,GraphicsUnit.Pixel);FC[k]=f;return f;}
 static string Pick(string list){string r;if(PK.TryGetValue(list??"",out r))return r;r="Arial";try{var inst=new InstalledFontCollection();bool hit=false;foreach(var n in (list??"").Split(',')){string t=n.Trim();if(t.Length==0)continue;foreach(var ff in inst.Families){if(string.Equals(ff.Name,t,StringComparison.OrdinalIgnoreCase)){r=ff.Name;hit=true;break;}}if(hit)break;}}catch{}PK[list??""]=r;return r;}
 static char Dec(byte b){if(b<0x80)return (char)b;try{if(E437==null)E437=Encoding.GetEncoding(437);return E437.GetString(new byte[]{b})[0];}catch{return '?';}}
 static Bitmap NB(int w,int h){var b=new Bitmap(Math.Max(1,w),Math.Max(1,h),PixelFormat.Format32bppArgb);using(var g=Graphics.FromImage(b))g.Clear(Color.White);return b;}
 int LW(){int w=0;foreach(var c in L)w+=(c.fb?9:12)*c.wm;return w;}
 void Add(char ch){int cw=(fb?9:12)*wm;if(L.Count>0&&LW()+cw>DW)Flush(true,ls);L.Add(new Ch{c=ch,fb=fb,b=em||ds,u=ul,rv=rv,wm=wm,hm=hm});}
 void Blank(int h){if(h>0)P.Add(new Pc{bm=NB(DW,h),blank=true});}
 void Flush(bool feed,int feedH){
  if(L.Count==0){if(feed)Blank(feedH);return;}
  int w=0,h=0;foreach(var c in L){w+=(c.fb?9:12)*c.wm;h=Math.Max(h,(c.fb?17:24)*c.hm);}
  int lh=feed?Math.Max(h,feedH):h;var bm=NB(DW,lh);bool sp=true;
  using(var g=Graphics.FromImage(bm)){
   g.TextRenderingHint=TextRenderingHint.AntiAliasGridFit;
   int x=al==1?(DW-w)/2:(al==2?DW-w:0);if(x<0)x=0;
   var sf=new StringFormat(StringFormatFlags.NoWrap|StringFormatFlags.NoClip);sf.Alignment=StringAlignment.Center;sf.LineAlignment=StringAlignment.Center;
   bool dash=L.Count>=10;foreach(var c in L){if(c.c!='-'&&c.c!='='){dash=false;break;}}
   if(dash){sp=false;g.FillRectangle(Brushes.Black,x,h/2-1,Math.Min(w,DW-x),3);}
   else foreach(var c in L){int cw0=c.fb?9:12,ch0=c.fb?17:24,cw=cw0*c.wm,chh=ch0*c.hm,y=h-chh;
    if(c.rv){g.FillRectangle(Brushes.Black,x,y,cw,chh);sp=false;}
    if(c.c!=' '){sp=false;var st=g.Save();g.TranslateTransform(x,y);g.ScaleTransform(c.wm,c.hm);var fn=Fnt(c.fb,true);var br=c.rv?Brushes.White:Brushes.Black;string s1=c.c=='0'?"O":c.c.ToString();g.DrawString(s1,fn,br,new RectangleF(0,0,cw0,ch0),sf);g.DrawString(s1,fn,br,new RectangleF(1,0,cw0,ch0),sf);if(c.b&&!c.fb)g.DrawString(s1,fn,br,new RectangleF(0,1,cw0,ch0),sf);g.Restore(st);}
    if(c.u){sp=false;g.FillRectangle(Brushes.Black,x,y+chh-2*c.hm,cw,c.hm*2);}
    x+=cw;}
  }
  int us=0;foreach(var c in L)if(c.c=='_')us++;
  L.Clear();P.Add(new Pc{bm=bm,blank=sp,k=us>=6?2:0});
 }
 static void Bits(Bitmap bm,bool[] px,int w,int h){var bd=bm.LockBits(new Rectangle(0,0,w,h),ImageLockMode.WriteOnly,PixelFormat.Format32bppArgb);int st=bd.Stride/4;int[] a=new int[st*h];int wh=unchecked((int)0xFFFFFFFF),bk=unchecked((int)0xFF000000);for(int y=0;y<h;y++)for(int x=0;x<w;x++)a[y*st+x]=px[y*w+x]?bk:wh;Marshal.Copy(a,0,bd.Scan0,a.Length);bm.UnlockBits(bd);}
 void Raster(int m,int bwB,int rows,byte[] d,int off){
  if(L.Count>0)Flush(false,0);
  int sx=(m&1)==1?2:1,sy=(m&2)==2?2:1,W=bwB*8*sx,H=rows*sy;if(W<=0||H<=0)return;
  bool[] px=new bool[W*H];
  for(int y=0;y<rows;y++)for(int xb=0;xb<bwB;xb++){int q=off+y*bwB+xb;if(q>=d.Length)continue;int v=d[q];if(v==0)continue;for(int k=0;k<8;k++)if((v&(0x80>>k))!=0){int x=(xb*8+k)*sx;for(int a=0;a<sx;a++)for(int b=0;b<sy;b++)px[(y*sy+b)*W+x+a]=true;}}
  var src=NB(W,H);Bits(src,px,W,H);
  int oW=Math.Min(W,DW),oH=W>DW?(int)Math.Round(H*(double)DW/W):H;var bm=NB(DW,Math.Max(1,oH));
  int x0=al==1?(DW-oW)/2:(al==2?DW-oW:0);
  using(var g=Graphics.FromImage(bm)){g.InterpolationMode=InterpolationMode.NearestNeighbor;g.PixelOffsetMode=PixelOffsetMode.Half;g.DrawImage(src,new Rectangle(x0,0,oW,oH),new Rectangle(0,0,W,H),GraphicsUnit.Pixel);}
  src.Dispose();P.Add(new Pc{bm=bm,blank=false,k=1});
 }
 void Bar(int m,byte[] data){
  if(L.Count>0)Flush(false,0);
  string s=Encoding.ASCII.GetString(data),t=s;List<int> codes=null;
  if(m==73||m==8){if(t.StartsWith("{B")||t.StartsWith("{A"))t=t.Substring(2);t=t.Replace("{{","{");codes=new List<int>();codes.Add(104);foreach(char c in t){int v=c-32;if(v<0||v>94)v=0;codes.Add(v);}int sum=104;for(int i=1;i<codes.Count;i++)sum+=codes[i]*i;codes.Add(sum%103);codes.Add(106);}
  int top=(hri==1||hri==3||hri==49||hri==51)?28:0,bot=(hri==2||hri==3||hri==50||hri==51)?28:0;
  int mods=0;if(codes!=null)foreach(int c in codes)foreach(char z in C128[c])mods+=z-'0';
  int mw=Math.Max(1,bw);while(mw>1&&mods*mw>DW)mw--;int W=mods*mw,hb=codes!=null?Math.Max(8,bh):0;
  var bm=NB(DW,top+hb+bot+4);
  using(var g=Graphics.FromImage(bm)){
   int x=al==1?(DW-W)/2:(al==2?DW-W:0);if(x<0)x=0;
   if(codes!=null){bool bar=true;foreach(int c in codes)foreach(char z in C128[c]){int n=(z-'0')*mw;if(bar)g.FillRectangle(Brushes.Black,x,top,n,hb);x+=n;bar=!bar;}}
   g.TextRenderingHint=TextRenderingHint.AntiAliasGridFit;var sf=new StringFormat();sf.Alignment=StringAlignment.Center;
   if(top>0)g.DrawString(Z(t),Fnt(false,false),Brushes.Black,new RectangleF(0,2,DW,26),sf);
   if(bot>0||codes==null)g.DrawString(Z(t),Fnt(false,false),Brushes.Black,new RectangleF(0,top+hb+2,DW,26),sf);
  }
  P.Add(new Pc{bm=bm,blank=false,k=1});
 }
 static int A(byte[] d,int i){return i<d.Length?d[i]:0;}
 static int Z(int v){return v>=48&&v<=51?v-48:v;}
 public void Feed(byte[] d){
  int i=0,n=d.Length;
  while(i<n){int b=d[i];
   if(b==0x1B){int c=A(d,i+1),v=A(d,i+2);
    switch(c){
     case 0x40:Reset();i+=2;break;
     case 0x61:if(L.Count==0)al=Z(v)&3;i+=3;break;
     case 0x45:em=(v&1)==1;i+=3;break;
     case 0x47:ds=(v&1)==1;i+=3;break;
     case 0x21:fb=(v&1)!=0;em=(v&8)!=0;hm=(v&16)!=0?2:1;wm=(v&32)!=0?2:1;ul=(v&128)!=0;i+=3;break;
     case 0x4D:fb=(Z(v)&1)==1;i+=3;break;
     case 0x2D:ul=(Z(v)&3)!=0;i+=3;break;
     case 0x64:if(v<=0){if(L.Count>0)Flush(false,0);}else{Flush(true,ls);if(v>1)Blank((v-1)*ls);}i+=3;break;
     case 0x4A:if(L.Count>0)Flush(true,v);else Blank(v);i+=3;break;
     case 0x32:ls=30;i+=2;break;
     case 0x33:ls=v;i+=3;break;
     case 0x70:i+=5;break;
     case 0x63:i+=4;break;
     case 0x24:case 0x5C:i+=4;break;
     case 0x44:{int j=i+2;while(j<n&&d[j]!=0)j++;i=j+1;break;}
     case 0x2A:{int k=A(d,i+3)+A(d,i+4)*256;i+=5+k*(v>=32?3:1);break;}
     case 0x74:case 0x52:case 0x56:case 0x7B:case 0x20:case 0x55:case 0x25:case 0x3D:case 0x72:i+=3;break;
     default:i+=2;break;}
   }
   else if(b==0x1D){int c=A(d,i+1),v=A(d,i+2);
    switch(c){
     case 0x21:wm=((v>>4)&7)+1;hm=(v&7)+1;i+=3;break;
     case 0x42:rv=(v&1)==1;i+=3;break;
     case 0x68:bh=v;i+=3;break;
     case 0x77:bw=v;i+=3;break;
     case 0x48:hri=v;i+=3;break;
     case 0x6B:{if(v<=6){int j=i+3;while(j<n&&d[j]!=0)j++;byte[] dd=new byte[Math.Max(0,j-(i+3))];Array.Copy(d,i+3,dd,0,dd.Length);Bar(v,dd);i=j+1;}else{int k=A(d,i+3);byte[] dd=new byte[Math.Max(0,Math.Min(k,n-(i+4)))];Array.Copy(d,i+4,dd,0,dd.Length);Bar(v,dd);i+=4+k;}break;}
     case 0x76:{if(v==0x30){int m=A(d,i+3),bwB=A(d,i+4)+A(d,i+5)*256,rows=A(d,i+6)+A(d,i+7)*256;Raster(m,bwB,rows,d,i+8);i+=8+bwB*rows;}else i+=3;break;}
     case 0x56:{if(L.Count>0)Flush(false,0);Cut();i+=(v==65||v==66||v==97||v==98||v==103||v==104)?4:3;break;}
     case 0x28:{int k=A(d,i+3)+A(d,i+4)*256;i+=5+k;break;}
     case 0x2A:{int k=A(d,i+2)*A(d,i+3)*8;i+=4+k;break;}
     case 0x4C:case 0x57:case 0x50:case 0x24:case 0x5C:i+=4;break;
     default:i+=3;break;}
   }
   else if(b==0x10){int c=A(d,i+1);i+=(c==4||c==5)?3:(c==0x14?5:2);}
   else if(b==0x1C){int c=A(d,i+1);if(c==0x28){int k=A(d,i+3)+A(d,i+4)*256;i+=5+k;}else if(c==0x70)i+=4;else if(c==0x26||c==0x2E)i+=2;else i+=3;}
   else if(b==0x0A){Flush(true,ls);i++;}
   else if(b==0x09){int col=LW()/12;int to=((col/8)+1)*8;while(LW()/12<to&&LW()+12<=DW)Add(' ');i++;}
   else if(b<0x20){i++;}
   else{Add(Dec((byte)b));i++;}
  }
 }
 int urN=0;string urF="";
 public void Row(int kind,string ur,string en,string q,string q2,string fonts){
  if(L.Count>0)Flush(false,0);
  int X0=1,X1=DW-2,XV=344;en=Z(en);q=Z(q);q2=Z(q2);
  if(kind==1){
   var hb=NB(DW,36);
   using(var g=Graphics.FromImage(hb))using(var f=new Font(Fam(),21f,FontStyle.Bold,GraphicsUnit.Pixel)){
    g.TextRenderingHint=TextRenderingHint.AntiAliasGridFit;g.FillRectangle(Brushes.Black,X0,0,X1-X0+1,36);
    var sl=new StringFormat(StringFormatFlags.NoWrap);sl.LineAlignment=StringAlignment.Center;
    var sr=new StringFormat(StringFormatFlags.NoWrap);sr.Alignment=StringAlignment.Far;sr.LineAlignment=StringAlignment.Center;
    g.DrawString(string.IsNullOrEmpty(en)?"ITEM":en,f,Brushes.White,new RectangleF(X0+8,0,XV-X0-8,36),sl);
    g.DrawString(string.IsNullOrEmpty(q)?"TADAD":q,f,Brushes.White,new RectangleF(XV,0,X1-XV-8,36),sr);}
   P.Add(new Pc{bm=hb,blank=false});return;}
  en=en??"";ur=ur??"";q=q??"";q2=q2??"";
  int lw=XV-X0-16;bool hasU=ur.Length>0;if(hasU){urN++;urF=Pick(fonts);}
  using(var fu=new Font(Pick(fonts),31f,FontStyle.Bold,GraphicsUnit.Pixel))using(var fe=new Font(Fam(),21f,FontStyle.Bold,GraphicsUnit.Pixel))using(var f2=new Font(Fam(),18f,FontStyle.Bold,GraphicsUnit.Pixel)){
   var su=new StringFormat();su.Alignment=StringAlignment.Near;su.FormatFlags|=StringFormatFlags.DirectionRightToLeft;
   var se=new StringFormat();
   int uh=0,eh=0;float qpx=31f;
   using(var b0=new Bitmap(10,10))using(var g0=Graphics.FromImage(b0)){
    if(hasU)uh=(int)Math.Ceiling(g0.MeasureString(ur,fu,lw,su).Height);
    eh=(int)Math.Ceiling(g0.MeasureString(en.Length>0?en:" ",fe,lw,se).Height);
    while(qpx>15f){using(var fq0=new Font(Fam(),qpx,FontStyle.Bold,GraphicsUnit.Pixel)){if(g0.MeasureString(q.Length>0?q:" ",fq0).Width<=X1-XV-14)break;}qpx-=1f;}}
   int h=Math.Max(uh+eh+12,(q2.Length>0?66:44));
   var bm=NB(DW,h);
   using(var g=Graphics.FromImage(bm)){
    g.TextRenderingHint=TextRenderingHint.AntiAliasGridFit;int y=4;
    if(hasU){g.DrawString(ur,fu,Brushes.Black,new RectangleF(X0+8,y,lw,uh+2),su);y+=uh;}
    if(en.Length>0){g.DrawString(en,fe,Brushes.Black,new RectangleF(X0+8,y,lw,eh+2),se);g.DrawString(en,fe,Brushes.Black,new RectangleF(X0+9,y,lw,eh+2),se);}
    var sq=new StringFormat(StringFormatFlags.NoWrap);sq.Alignment=StringAlignment.Far;sq.LineAlignment=StringAlignment.Center;
    float qh=q2.Length>0?h-26:h;
    using(var fq=new Font(Fam(),qpx,FontStyle.Bold,GraphicsUnit.Pixel)){g.DrawString(q,fq,Brushes.Black,new RectangleF(XV+5,0,X1-XV-12,qh),sq);g.DrawString(q,fq,Brushes.Black,new RectangleF(XV+6,0,X1-XV-12,qh),sq);}
    if(q2.Length>0){g.DrawString(q2,f2,Brushes.Black,new RectangleF(XV+5,h-30,X1-XV-12,26),sq);g.DrawString(q2,f2,Brushes.Black,new RectangleF(XV+6,h-30,X1-XV-12,26),sq);}
    g.FillRectangle(Brushes.Black,X0,0,3,h);g.FillRectangle(Brushes.Black,X1-2,0,3,h);g.FillRectangle(Brushes.Black,XV-3,0,6,h);g.FillRectangle(Brushes.Black,X0,h-3,X1-X0+1,3);
   }
   P.Add(new Pc{bm=bm,blank=false});
  }
 }
 public void PRow(int kind,string nm,string sub,string ka,string kb,string nf,string pa2,string pb2){
  if(L.Count>0)Flush(false,0);
  int X0=1,X1=DW-2,XA=286,XB=398;nm=nm??"";sub=sub??"";ka=ka??"";kb=kb??"";nf=nf??"";pa2=pa2??"";pb2=pb2??"";nm=Z(nm);sub=Z(sub);ka=Z(ka);kb=Z(kb);nf=Z(nf);pa2=Z(pa2);pb2=Z(pb2);bool P2=pa2.Length>0||pb2.Length>0;
  if(P2){string t0=ka;ka=pa2;pa2=t0;t0=kb;kb=pb2;pb2=t0;}   // v1.8: upar bara 1 pc, neeche chhota ctn
  if(kind==1){
   var hb=NB(DW,38);
   using(var g=Graphics.FromImage(hb))using(var f=new Font(Fam(),20f,FontStyle.Bold,GraphicsUnit.Pixel)){
    g.TextRenderingHint=TextRenderingHint.AntiAliasGridFit;g.FillRectangle(Brushes.Black,X0,0,X1-X0+1,38);
    var sl=new StringFormat(StringFormatFlags.NoWrap);sl.LineAlignment=StringAlignment.Center;
    var sc=new StringFormat(StringFormatFlags.NoWrap);sc.Alignment=StringAlignment.Center;sc.LineAlignment=StringAlignment.Center;
    g.DrawString(nm.Length>0?nm:"ITEM",f,Brushes.White,new RectangleF(X0+8,0,XA-X0-8,38),sl);
    g.DrawString(ka.Length>0?ka:"KHAREED",f,Brushes.White,new RectangleF(XA,0,XB-XA,38),sc);
    g.DrawString(kb.Length>0?kb:"BECHNA",f,Brushes.White,new RectangleF(XB,0,X1-XB,38),sc);}
   P.Add(new Pc{bm=hb,blank=false});return;}
  using(var fn=new Font(Fam(),23f,FontStyle.Bold,GraphicsUnit.Pixel))using(var f2=new Font(Fam(),18f,FontStyle.Bold,GraphicsUnit.Pixel))using(var fz=new Font(Fam(),20f,FontStyle.Bold,GraphicsUnit.Pixel)){
   int lw=XA-X0-16,nh=30;float pa=24f,pb=24f,p2=18f;
   var se=new StringFormat();se.Trimming=StringTrimming.EllipsisWord;
   using(var b0=new Bitmap(10,10))using(var g0=Graphics.FromImage(b0)){
    float one=g0.MeasureString("Ag",fn).Height,full=g0.MeasureString(nm.Length>0?nm:" ",fn,lw,se).Height;
    nh=(int)Math.Ceiling(Math.Min(full,one*2f+1f));
    while(pa>14f){using(var q0=new Font(Fam(),pa,FontStyle.Bold,GraphicsUnit.Pixel)){if(g0.MeasureString(ka.Length>0?ka:" ",q0).Width<=XB-XA-(P2?46:12))break;}pa-=1f;}
    while(pb>14f){using(var q0=new Font(Fam(),pb,FontStyle.Bold,GraphicsUnit.Pixel)){if(g0.MeasureString(kb.Length>0?kb:" ",q0).Width<=X1-XB-12)break;}pb-=1f;}
    while(p2>12f){using(var q0=new Font(Fam(),p2,FontStyle.Bold,GraphicsUnit.Pixel)){if(g0.MeasureString(sub.Length>0?sub:" ",q0).Width<=lw)break;}p2-=1f;}}
   float qa2=17f,qb2=17f;
   using(var b1=new Bitmap(10,10))using(var g1=Graphics.FromImage(b1)){
    while(qa2>12f){using(var q0=new Font(Fam(),qa2,FontStyle.Bold,GraphicsUnit.Pixel)){if(g1.MeasureString(pa2.Length>0?pa2:" ",q0).Width<=XB-XA-34)break;}qa2-=1f;}
    while(qb2>12f){using(var q0=new Font(Fam(),qb2,FontStyle.Bold,GraphicsUnit.Pixel)){if(g1.MeasureString(pb2.Length>0?pb2:" ",q0).Width<=X1-XB-12)break;}qb2-=1f;}}
   int R2=P2?34:0;
   int h=Math.Max(74+R2,nh+40);
   var bm=NB(DW,h);
   using(var g=Graphics.FromImage(bm)){
    g.TextRenderingHint=TextRenderingHint.AntiAliasGridFit;
    g.DrawString(nm,fn,Brushes.Black,new RectangleF(X0+8,4,lw,nh+2),se);g.DrawString(nm,fn,Brushes.Black,new RectangleF(X0+9,4,lw,nh+2),se);
    var sl=new StringFormat(StringFormatFlags.NoWrap);sl.Trimming=StringTrimming.EllipsisCharacter;sl.LineAlignment=StringAlignment.Center;
    if(sub.Length>0){using(var fs2=new Font(Fam(),p2,FontStyle.Bold,GraphicsUnit.Pixel)){g.DrawString(sub,fs2,Brushes.Black,new RectangleF(X0+8,h-31,lw,26),sl);g.DrawString(sub,fs2,Brushes.Black,new RectangleF(X0+9,h-31,lw,26),sl);}}
    var sr=new StringFormat(StringFormatFlags.NoWrap);sr.Alignment=StringAlignment.Far;sr.LineAlignment=StringAlignment.Center;
    using(var qa=new Font(Fam(),pa,FontStyle.Bold,GraphicsUnit.Pixel)){g.DrawString(ka,qa,Brushes.Black,new RectangleF(XA+3,0,XB-XA-9,37),sr);g.DrawString(ka,qa,Brushes.Black,new RectangleF(XA+4,0,XB-XA-9,37),sr);}
    using(var qb=new Font(Fam(),pb,FontStyle.Bold,GraphicsUnit.Pixel)){g.DrawString(kb,qb,Brushes.Black,new RectangleF(XB+2,0,X1-XB-9,37),sr);g.DrawString(kb,qb,Brushes.Black,new RectangleF(XB+3,0,X1-XB-9,37),sr);}
    var sc=new StringFormat(StringFormatFlags.NoWrap);sc.Alignment=StringAlignment.Center;sc.LineAlignment=StringAlignment.Center;
    if(P2){using(var lb=new Font(Fam(),12f,FontStyle.Bold,GraphicsUnit.Pixel))using(var r2a=new Font(Fam(),qa2,FontStyle.Bold,GraphicsUnit.Pixel))using(var r2b=new Font(Fam(),qb2,FontStyle.Bold,GraphicsUnit.Pixel)){
      var st=new StringFormat(StringFormatFlags.NoWrap);st.LineAlignment=StringAlignment.Center;
      g.DrawString("1 pc",lb,Brushes.Black,new RectangleF(XA+4,0,34,37),st);g.DrawString("ctn",lb,Brushes.Black,new RectangleF(XA+4,38,30,R2),st);
      g.DrawString(pa2,r2a,Brushes.Black,new RectangleF(XA+3,38,XB-XA-9,R2),sr);g.DrawString(pa2,r2a,Brushes.Black,new RectangleF(XA+4,38,XB-XA-9,R2),sr);
      g.DrawString(pb2,r2b,Brushes.Black,new RectangleF(XB+2,38,X1-XB-9,R2),sr);g.DrawString(pb2,r2b,Brushes.Black,new RectangleF(XB+3,38,X1-XB-9,R2),sr);}}
    if(nf.Length>0){g.DrawString(nf,fz,Brushes.Black,new RectangleF(XA+3,38+R2,X1-XA-6,h-41-R2),sc);g.DrawString(nf,fz,Brushes.Black,new RectangleF(XA+4,38+R2,X1-XA-6,h-41-R2),sc);}
    g.FillRectangle(Brushes.Black,X0,0,3,h);g.FillRectangle(Brushes.Black,X1-2,0,3,h);g.FillRectangle(Brushes.Black,XA-3,0,6,h);
    g.FillRectangle(Brushes.Black,XB-1,0,3,37+R2);g.FillRectangle(Brushes.Black,XA,36,X1-XA,2);if(P2)g.FillRectangle(Brushes.Black,XA,36+R2,X1-XA,2);g.FillRectangle(Brushes.Black,X0,h-3,X1-X0+1,3);
   }
   P.Add(new Pc{bm=bm,blank=false});
  }
 }
 public void Img(string text,string fonts,float px,bool bold,int width,int align){
  if(L.Count>0)Flush(false,0);if(string.IsNullOrEmpty(text))return;
  int wd=Math.Max(64,Math.Min(DW,width<=0?DW:width));bool rtl=false;foreach(char c in text)if(c>=0x0600&&c<=0x06FF){rtl=true;break;}if(rtl){urN++;urF=Pick(fonts);}
  using(var f=new Font(Pick(fonts),px<=0?24:px,bold?FontStyle.Bold:FontStyle.Regular,GraphicsUnit.Pixel)){
   var sf=new StringFormat();sf.Alignment=align==1?StringAlignment.Center:(align==2?StringAlignment.Far:StringAlignment.Near);if(rtl)sf.FormatFlags|=StringFormatFlags.DirectionRightToLeft;
   int h;using(var b0=new Bitmap(10,10))using(var g0=Graphics.FromImage(b0)){h=(int)Math.Ceiling(g0.MeasureString(text,f,wd,sf).Height)+8;}
   var bm=NB(DW,h);using(var g=Graphics.FromImage(bm)){g.TextRenderingHint=TextRenderingHint.AntiAliasGridFit;g.DrawString(text,f,Brushes.Black,new RectangleF(0,4,wd,h),sf);}
   P.Add(new Pc{bm=bm,blank=false});
  }
 }
 void Cut(){bool any=false;foreach(var p in P)if(!p.blank){any=true;break;}if(any){D.Add(P);S.Add(Sq);}else foreach(var p in P)p.bm.Dispose();P=new List<Pc>();}
 public void EndJob(){if(L.Count>0)Flush(false,0);Cut();Reset();}
 public int Count(){return D.Count;}
 public Bitmap Doc(int i){
  var ps=D[i];int n=ps.Count;while(n>0&&ps[n-1].blank)n--;
  int H=12;for(int k=0;k<n;k++)H+=ps[k].bm.Height;
  var bm=NB(DW,H);
  using(var g=Graphics.FromImage(bm)){int y=0;for(int k=0;k<n;k++){g.DrawImageUnscaled(ps[k].bm,0,y);y+=ps[k].bm.Height;}}
  var bd=bm.LockBits(new Rectangle(0,0,DW,H),ImageLockMode.ReadWrite,PixelFormat.Format32bppArgb);int[] a=new int[(bd.Stride/4)*H];Marshal.Copy(bd.Scan0,a,0,a.Length);
  int wh=unchecked((int)0xFFFFFFFF),bk=unchecked((int)0xFF000000);
  for(int q=0;q<a.Length;q++){int v=a[q];int r=(v>>16)&255,gg=(v>>8)&255,bb=v&255;a[q]=(r*3+gg*6+bb)/10<150?bk:wh;}
  Marshal.Copy(a,0,bd.Scan0,a.Length);bm.UnlockBits(bd);
  if(i<S.Count&&S[i]>0){Bitmap b2=Sikor(bm,ps,n,S[i]);if(b2!=null){bm.Dispose();bm=b2;}}
  bm.SetResolution(180,180);return bm;
 }
 // v1.11: safed qatarein (poori line khali) 'lim' dot tak. Tasveer / barcode (k 1) ki apni qatarein kabhi nahi.
 static Bitmap Sikor(Bitmap bm,List<Pc> ps,int n,int lim){
  int H=bm.Height;byte[] ty=new byte[H];int y=0;for(int k=0;k<n;k++){int h=ps[k].bm.Height;if(ps[k].k==1){for(int j=0;j<h&&y+j<H;j++)ty[y+j]=1;}else if(ps[k].k==2&&y<H)ty[y]=2;y+=h;}
  var bd=bm.LockBits(new Rectangle(0,0,DW,H),ImageLockMode.ReadOnly,PixelFormat.Format32bppArgb);int st=bd.Stride/4;int[] a=new int[st*H];Marshal.Copy(bd.Scan0,a,0,a.Length);bm.UnlockBits(bd);
  bool[] wt=new bool[H];for(int r=0;r<H;r++){bool w=ty[r]!=1;for(int x=0;w&&x<DW;x++)if((a[r*st+x]&255)<128)w=false;wt[r]=w;}
  var keep=new List<int>();int q=0;
  while(q<H){if(!wt[q]){keep.Add(q);q++;continue;}int e=q;bool sg=false;while(e<H&&wt[e]){if(ty[e]==2)sg=true;e++;}if(e<H&&ty[e]==2)sg=true;
   int al=lim;if((q>0&&ty[q-1]==1)||(e<H&&ty[e]==1))al=Math.Max(al,16);if(sg)al=Math.Max(al,40);if(q==0)al=Math.Min(al,6);if(e>=H)al=12;int len=Math.Min(al,e-q);
   for(int k=0;k<len;k++)keep.Add(q+k);q=e;}
  if(keep.Count>=H)return null;
  var o=NB(DW,keep.Count);var od=o.LockBits(new Rectangle(0,0,DW,keep.Count),ImageLockMode.WriteOnly,PixelFormat.Format32bppArgb);int os=od.Stride/4;int[] b=new int[os*keep.Count];
  for(int r=0;r<keep.Count;r++)Array.Copy(a,keep[r]*st,b,r*os,DW);Marshal.Copy(b,0,od.Scan0,b.Length);o.UnlockBits(od);return o;
 }
 public void SavePng(string prefix){for(int i=0;i<D.Count;i++){using(var b=Doc(i))b.Save(prefix+i+".png",ImageFormat.Png);}}
 public string SaveOut(string prefix,int maxH,int oneMax,int q){
  var sb=new StringBuilder();int n=D.Count;if(n==0)return "";
  ImageCodecInfo jc=null;foreach(var c in ImageCodecInfo.GetImageEncoders())if(c.MimeType=="image/jpeg")jc=c;
  for(int i=0;i<n;i++){using(var b=Doc(i)){
   int W=b.Width,H=b.Height;
   if(n==1&&H<=oneMax&&jc!=null){var ep=new EncoderParameters(1);ep.Param[0]=new EncoderParameter(System.Drawing.Imaging.Encoder.Quality,(long)q);string f=prefix+"0.jpg";b.Save(f,jc,ep);sb.Append("J|"+f+"|"+W+"|"+H+";");continue;}
   var bd=b.LockBits(new Rectangle(0,0,W,H),ImageLockMode.ReadOnly,PixelFormat.Format32bppArgb);int st=bd.Stride/4;int[] a=new int[st*H];Marshal.Copy(bd.Scan0,a,0,a.Length);b.UnlockBits(bd);
   int[] blk=new int[H];for(int y=0;y<H;y++){int c=0,o=y*st;for(int x=0;x<W;x++)if((a[o+x]&255)<128)c++;blk[y]=c;}
   var ends=new List<int>();var starts=new List<int>();starts.Add(0);int y0=0;
   if(maxH<200)maxH=200;
   while(H-y0>maxH){int lim=y0+maxH,lo=y0+maxH*55/100,be=-1,bs=-1;
    for(int y=lim;y>=lo&&be<0;y--)if(blk[y]>=W*85/100){int t=y;while(t-1>y0&&blk[t-1]>=W*85/100)t--;int e=y;while(e+1<H&&blk[e+1]>=W*85/100)e++;be=e+1;bs=t;}
    if(be<0)for(int y=lim;y>=lo&&be<0;y--)if(blk[y]<=W/100){be=y;bs=y;}
    if(be<0||be>lim+8){be=lim;bs=lim;}ends.Add(be);starts.Add(bs);y0=be;}
   ends.Add(H);int k=0,rb=(W+7)/8;
   for(int j=0;j<ends.Count;j++){int s0=starts[j],h=ends[j]-s0;if(h>0){var bits=new byte[rb*h];for(int y=0;y<h;y++){int o=(s0+y)*st,r=y*rb;for(int x=0;x<W;x++)if((a[o+x]&255)>=128)bits[r+(x>>3)]|=(byte)(128>>(x&7));}
     string f=prefix+i+"_"+k+".b1";System.IO.File.WriteAllBytes(f,bits);sb.Append("B|"+f+"|"+W+"|"+h+";");k++;}}
  }}
  foreach(var ps in D)foreach(var p in ps)p.bm.Dispose();D.Clear();S.Clear();
  return sb.ToString();
 }
 public string PrintAll(string printer,string doc){
  if(D.Count==0)return "khali";
  var chk=new PrinterSettings();chk.PrinterName=printer;if(!chk.IsValid)throw new Exception("printer nahi mila: "+printer);
  string info="";int k=0,total=D.Count;
  for(int i=0;i<total;i++){var bm=Doc(i);k++;try{info=PrintOne(printer,bm,(doc??"NT parchi")+(total>1?" "+k:""));}finally{bm.Dispose();}}
  foreach(var ps in D)foreach(var p in ps)p.bm.Dispose();D.Clear();S.Clear();
  string ui=urN>0?" · Urdu "+urN+" ("+urF+")":"";urN=0;
  return "docs="+k+ui+" "+info;
 }
 static string PrintOne(string printer,Bitmap bm,string doc){
  var pd=new PrintDocument();pd.PrinterSettings.PrinterName=printer;pd.DocumentName=doc;pd.PrintController=new StandardPrintController();pd.OriginAtMargins=false;
  pd.DefaultPageSettings.Margins=new Margins(0,0,0,0);
  float imgW=bm.Width/180f*100f,imgH=bm.Height/180f*100f;
  string pinfo="";
  try{var cur=pd.DefaultPageSettings.PaperSize;int pw=(cur!=null&&cur.Width>=(int)imgW)?cur.Width:Math.Max((int)Math.Ceiling(imgW),315);pd.DefaultPageSettings.PaperSize=new PaperSize("NT",pw,(int)Math.Ceiling(imgH)+4);}catch(Exception ex){pinfo="paper? "+ex.Message+" ";}
  int y=0;
  pd.PrintPage+=delegate(object s,PrintPageEventArgs e){
   var G=e.Graphics;float dx=G.DpiX,dy=G.DpiY;if(dx<50)dx=180;if(dy<50)dy=180;G.PageUnit=GraphicsUnit.Pixel;
   var pa=e.PageSettings.PrintableArea;float paW=pa.Width/100f*dx,paH=pa.Height/100f*dy;
   float sx=dx/180f,sy=dy/180f;bool fit=false;if(paW>10&&bm.Width*sx>paW+16f){float k=paW/(bm.Width*sx);sx*=k;sy*=k;fit=true;}
   float pageH=paH>10?paH:bm.Height*sy;
   int srcH=(int)Math.Floor(pageH/sy);if(srcH<1)srcH=1;if(y+srcH>bm.Height)srcH=bm.Height-y;
   G.InterpolationMode=InterpolationMode.NearestNeighbor;G.PixelOffsetMode=PixelOffsetMode.Half;
   G.DrawImage(bm,new RectangleF(0,0,bm.Width*sx,srcH*sy),new RectangleF(0,y,bm.Width,srcH),GraphicsUnit.Pixel);
   if(pinfo.Length<2){var z=e.PageSettings.PaperSize;pinfo+="kaghaz "+z.PaperName+" "+z.Width+"x"+z.Height+" · jagah "+(int)pa.Width+"x"+(int)pa.Height+" · dpi "+(int)dx+(fit?" (chhota kiya)":" (1:1)");}
   y+=srcH;e.HasMorePages=y<bm.Height-2;
  };
  pd.Print();pd.Dispose();
  return pinfo+" · tasveer "+bm.Height+" dots";
 }
}
`;

// ---------- PowerShell (worker + ek dafa wala) ----------
// v1.9: 🧾 tally ki qatar (rw) — wohi C# jo counter par (nt-parchi ROW_PS → NtRow3.dll alag); na mile = purani Row. NtDrv9 ka C# nahi badla.
let ROW_PS = 'function NtRow3Bytes($s){ return $null }'; try { ROW_PS = require('./nt-parchi.js').ROW_PS || ROW_PS; } catch {}
let LAY_PS = 'function NtLay1Bytes($s){ return $null }'; try { LAY_PS = require('./nt-lay.js').LAY_PS || LAY_PS; } catch {}   // v1.11: 🧾 chhoti parchi ki qatar
const DLL_PART = String.raw`$dll=Join-Path $PSScriptRoot 'NtDrv10.dll'
try{
if(!(Test-Path $dll)){ Add-Type -ReferencedAssemblies System.Drawing -OutputAssembly $dll -TypeDefinition @"
` + CS + String.raw`
"@ }
Add-Type -Path $dll
} catch { $why=$_; $okd=$false; foreach($i in 1..3){ Start-Sleep -Seconds 3; try{ Add-Type -Path $dll; $okd=$true; break } catch {} }
 if(!$okd){ Remove-Item $dll -Force -ErrorAction SilentlyContinue; $old=Join-Path $PSScriptRoot 'NtDrv9.dll'; if(Test-Path $old){ Add-Type -Path $old } else { throw $why } } }
` + ROW_PS + '\n' + LAY_PS + String.raw`
function Run-Jobs($o){
 $r=New-Object NtDrvR
 foreach($job in $o.jobs){ try{ $r.Sq=$(if($o.out){0}else{[int]$job.sq}) }catch{}; foreach($s in $job.s){ if($s.r){ $r.Feed([Convert]::FromBase64String([string]$s.r)) } elseif($s.rw){ $rb=$null; try{ $rb=NtRow3Bytes $s } catch { $rb=$null }; if($null -ne $rb){ $r.Feed([byte[]]$rb) } elseif([int]$s.v -ne 4){ $r.Row(2,[string]$s.u,([string]$s.e+' '+[string]$s.x).Trim(),'','',[string]$s.f) } } elseif($s.ly){ $lb=$null; try{ $lb=NtLay1Bytes $s } catch { $lb=$null }; if($null -ne $lb){ $r.Feed([byte[]]$lb) } elseif($s.lt){ $r.Row(2,[string]$s.u,[string]$s.e,[string]$s.q,[string]$s.q2,[string]$s.f) } else { if($s.xu){ $r.Img([string]$s.xu,[string]$s.f,[float]$s.xp,$true,[int]$s.w,1) }; if($s.x){ $r.Feed([Convert]::FromBase64String([string]$s.x)) } } } elseif($s.p){ $r.PRow([int]$s.p,[string]$s.pn,[string]$s.pb,[string]$s.pa,[string]$s.ps,[string]$s.pz,[string]$s.pp,[string]$s.pq) } elseif($s.t){ $r.Row([int]$s.t,[string]$s.u,[string]$s.e,[string]$s.q,[string]$s.q2,[string]$s.f) } elseif($s.i){ $r.Img([string]$s.i,[string]$s.f,[float]$s.px,[bool]$s.b,[int]$s.w,[int]$s.a) } }; $r.EndJob() }
 if($o.out){ return $r.SaveOut([string]$o.out,[int]$o.mh,[int]$o.om,[int]$o.jq) }
 $x=''; if($script:layOk -eq $false){ $x=' (chhoti qatar nahi bani)' }
 return ($r.PrintAll([string]$o.printer,[string]$o.doc)+$x)
}
`;
const SRV_TXT = String.raw`$ErrorActionPreference='Stop'
` + DLL_PART + String.raw`try{ [void](NtLay1Bytes ([pscustomobject]@{d=(@('2','0','5','0','0','0') -join [string][char]31);f='Arial';w=512})) }catch{}
[Console]::Out.WriteLine('READY'); [Console]::Out.Flush()
while($true){
 $line=[Console]::In.ReadLine(); if($line -eq $null){ break }
 try{ $o=[Text.Encoding]::UTF8.GetString([Convert]::FromBase64String($line)) | ConvertFrom-Json; $res=Run-Jobs $o; [Console]::Out.WriteLine('OK ' + $res) }
 catch { [Console]::Out.WriteLine('ERR ' + ($_.Exception.Message -replace "[\r\n]+",' ')) }
 [Console]::Out.Flush()
}
`;
const ONE_TXT = String.raw`param([string]$spec)
$ErrorActionPreference='Stop'
` + DLL_PART + String.raw`$o=Get-Content -Raw -Encoding UTF8 $spec | ConvertFrom-Json
$res=Run-Jobs $o
Write-Output ('OK ' + $res)
`;
const crlf = t => t.replace(/\r?\n/g, '\r\n');
function writeIf(f, t) { try { if (!fs.existsSync(f) || fs.readFileSync(f, 'utf8') !== t) fs.writeFileSync(f, t); } catch (e) { throw e; } }

// ---------- kab driver se ----------
let T = null; try { T = require('./thermal-name.js'); } catch {}
function isDrv(printer) { try { return process.platform === 'win32' && !!(T && T.drv && T.drv(printer)); } catch { return false; } }

function note(ok, info, err) { try { fs.writeFileSync(LAST, JSON.stringify({ at: Date.now(), ok: ok ? 1 : 0, i: String(info || '').slice(0, 160), e: String(err || '').slice(0, 160), v: VER })); } catch {} }

// ---------- worker (PowerShell ek dafa khulta hai, DLL load; har parchi ek line) ----------
let wk = null, wkBad = 0;
function startWorker() {
  writeIf(SRV, crlf(SRV_TXT));
  const w = spawn('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-STA', '-File', SRV], { windowsHide: true, stdio: ['pipe', 'pipe', 'pipe'] });
  w.ready = false; w.buf = ''; w.wait = null; w.onReady = [];
  w.stdout.setEncoding('utf8');
  w.stdout.on('data', d => { w.buf += d; let i; while ((i = w.buf.indexOf('\n')) >= 0) { const l = w.buf.slice(0, i).trim(); w.buf = w.buf.slice(i + 1); if (!l) continue;
    if (l === 'READY') { w.ready = true; const f = w.onReady; w.onReady = []; f.forEach(g => g()); continue; }
    if (l.startsWith('OK') || l.startsWith('ERR ')) { const f = w.wait; w.wait = null; if (f) f(l); } } });
  w.stderr.on('data', () => {});
  const dead = () => { if (wk === w) wk = null; const f = w.wait; w.wait = null; if (f) f('ERRW worker band'); const g = w.onReady; w.onReady = []; g.forEach(x => x()); };
  w.on('exit', dead); w.on('error', dead); w.stdin.on('error', () => {});
  wk = w; return w;
}
function viaWorker(o) {
  return new Promise(res => {
    if (Date.now() < wkBad) { res('ERRW worker band (thori dair)'); return; }
    const w = wk || startWorker();
    const go = () => {
      if (!w.ready || wk !== w) { res('ERRW worker tayyar nahi'); return; }
      const t = setTimeout(() => { w.wait = null; try { w.kill(); } catch {} res('ERRW 40 sec mein jawab nahi'); }, 40000);
      w.wait = l => { clearTimeout(t); res(l); };
      try { w.stdin.write(Buffer.from(JSON.stringify(o), 'utf8').toString('base64') + '\n'); } catch { clearTimeout(t); w.wait = null; res('ERRW likh nahi saka'); }
    };
    if (w.ready) return go();
    const t0 = setTimeout(() => { wkBad = Date.now() + 10 * 60000; try { w.kill(); } catch {} res('ERRW worker 45 sec mein tayyar nahi'); }, 45000);   // pehli dafa C# compile (~10 s)
    w.onReady.push(() => { clearTimeout(t0); go(); });
  });
}
const warm = printer => { try { if (isDrv(printer) && !wk && Date.now() >= wkBad) startWorker(); } catch {} };   // v1.11: worker pehle se khula (DLL ban kar load) — kuch chhapta nahi
function oneShot(o) {
  try { writeIf(ONE, crlf(ONE_TXT)); } catch (e) { return Promise.resolve('ERR ' + e.message); }
  const spec = path.join(DIR, 'th-drv-job.json');
  try { fs.writeFileSync(spec, JSON.stringify(o), 'utf8'); } catch (e) { return Promise.resolve('ERR ' + e.message); }
  return new Promise(res => execFile('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-STA', '-File', ONE, '-spec', spec], { timeout: 90000, windowsHide: true },
    (err, out, se) => { const l = String(out || '').split(/\r?\n/).map(x => x.trim()).filter(Boolean).pop() || ''; res(!err && l.startsWith('OK') ? l : 'ERR ' + ((String(se || '').trim().split(/\r?\n/).pop()) || (err && err.message) || 'print nahi hua')); }));
}
let q = Promise.resolve();
// v1.11: 🧻 khali jagah kitni rahe (dot): tally / wholesale QR 0 (chhero mat) · '[ ]' (pen se nishan) 24 · baqi 10. Job mein sq likha ho to wohi.
function sqOf(j) {
  if (!j || !Array.isArray(j.s)) return 0; if (j.sq != null) return Math.max(0, Math.min(200, Number(j.sq) || 0));
  if (j.s.some(g => g && g.rw)) return 0;
  let k = 10; for (const g of j.s) { if (!g || !g.r) continue; const t = Buffer.from(String(g.r), 'base64').toString('latin1'); if (t.includes('WHOLESALE RATE LIST')) return 0; if (t.includes('[ ]')) k = 24; }
  return k;
}
// jobs = nt-parchi wali shakal [{ s: [{ r: base64 ESC/POS } | { i, f, px, b, w, a }] }] -> null (theek) ya Error. Printer ki ghalti = dobara mat chhapo.
function sendJobs(jobs, printer, doc = 'NT parchi') {
  const o = { printer: String(printer || ''), doc: String(doc || 'NT parchi').replace(/[\r\n]/g, ' ').slice(0, 60), jobs: (Array.isArray(jobs) ? jobs : []).map(j => j && typeof j === 'object' ? { ...j, sq: sqOf(j) } : j) };
  const run = async () => {
    let r = await viaWorker(o);
    if (r.startsWith('ERRW')) r = await oneShot(o);   // worker ka masla = ek dafa wala (parchi kabhi na ruke)
    if (r.startsWith('OK')) { note(true, r.slice(2).trim()); return null; }
    const m = r.replace(/^ERRW?\s*/, '') || 'print nahi hua'; note(false, '', m); return new Error(m);
  };
  const p = q.then(run, run); q = p.catch(() => {}); return p;
}
const sendBuf = (buf, printer, doc) => sendJobs([{ s: [{ r: Buffer.from(buf).toString('base64') }] }], printer, doc);
const sendText = (text, printer, doc) => sendBuf(Buffer.from(String(text), 'latin1'), printer, doc);
// v1.7: 📸 printer ke baghair tasveer (WhatsApp) — wohi qatar (print ke peeche), sirf Windows. -> [{k:'J'|'B', f, w, h}] ya Error
function renderOut(jobs, prefix, o = {}) {
  const x = { printer: '', doc: 'NT tasveer', jobs: Array.isArray(jobs) ? jobs : [], out: String(prefix), mh: Number(o.maxH) || 1100, om: Number(o.oneMax) || 1800, jq: Number(o.q) || 88 };
  const run = async () => {
    if (process.platform !== 'win32') return new Error('sirf Windows');
    let r = await viaWorker(x);
    if (r.startsWith('ERRW')) r = await oneShot(x);
    if (!r.startsWith('OK')) return new Error(r.replace(/^ERRW?\s*/, '') || 'tasveer nahi bani');
    const L = r.slice(2).trim().split(';').map(t => t.trim()).filter(Boolean).map(t => { const [k, f, w, h] = t.split('|'); return { k, f, w: Number(w) || 0, h: Number(h) || 0 }; }).filter(z => (z.k === 'J' || z.k === 'B') && z.f && z.w > 0 && z.h > 0);
    return L.length ? L : new Error('tasveer khali');
  };
  const p = q.then(run, run); q = p.catch(() => {}); return p;
}
module.exports = { RW: 1, isDrv, warm, sendJobs, sendBuf, sendText, renderOut, CS, VER, LAST };
