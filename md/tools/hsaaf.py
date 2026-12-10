# 🧹 History saaf (md pkg v128, malik 11 Dec 2026: 'WhatsApp se auto jis contact ko select karo us ki chats, calls aur phone calls delete kar sako' +
#   'WhatsApp wala contacts, calls wala contacts aur bina save ka number bhi us mein ho — jo hum ne pehle banaya tha (📞 Call list) wohi aa jaye ·
#   WhatsApp ki chats bhi PC se is tile par aa jayein · chat PC bhi delete kar sakta hai ya phone par MacroDroid' + 'bana de')
#   Quick Settings tile 6 / shortcut / 👆 Kinare ki patti -> poori chaurai ki list (ek banda = ek line):
#     🔍 Naam likh kar dhoondein · ✍️ Number likh kar · aakhri 25 log = 📞 Call diary (SIM + WhatsApp calls, save + bina save) + 💬 PC ki WhatsApp chats
#     (Firestore waChatPh/<chaabi>, PC wa-saaf.js likhta hai — sirf number + naam + waqt, paigham kabhi nahi).
#   Banda chuno -> kya hatana (🧹 Sab / 📞 phone calls + Call diary / 💬 WhatsApp chat / 🟢 WhatsApp calls) -> confirm 'wapas nahi aayega' -> kaam:
#     📞 phone calls: Java (CallLog ke wohi number, aakhri 10 hindse) — pehle / baad ki ginti = hsP; MacroDroid ko WRITE_CALL_LOG na ho = hsQ 0 + toast mein ilaaj
#        (MacroDroid ka ClearCallLogAction NAHI — m_contact ki shakal maloom nahi, ghalti = poori history saaf).
#     📄 Call diary: NT Awaz/Calls ki har csv se us number / us saved naam ki lines (hsD) + cnList / 📌 pakke (dlP) se bhi.
#     💬 WhatsApp chat: PC zinda (waChatPh.at 12 min ke andar) = hukum waDel/<hd…> (chaabi ntK) -> PC Baileys deleteChat (phone se bhi khud gayab) —
#        16 s tak jawab dekho (hsX 1 ok · 2 PC ko chat nahi maloom · 3 PC ghalti · 4 jawab nahi · 5 PC band · 6 hukum nahi gaya) ->
#        ok na ho = phone khud: chat kholo -> ⋮ More options -> More -> Clear chat -> Clear chat (hsU 1..4 = kahan tak pohancha, 9 = ho gaya).
#     🟢 WhatsApp calls: WhatsApp -> Calls tab -> us naam / '+92 3xx xxxxxxx' par lamba dabao -> Delete (10 dafa tak; har dafa screen gin kar —
#        ginti na ghate = ruk jao, hsV = kitni hatin, hsY = 1 na mila · 2 ruk gaya).
#   Globals (SIRF phone mein; md/ PUBLIC — naam / number yahan KABHI nahi): hsM naqsha · hsN / hsW / hsK / hsS / hsT / hsR chuna banda · hsI / hsB hukum ·
#     hindse report ke liye hsC (kitni dafa khula) · hsF (PC zinda 1/0) · hsP · hsD · hsX · hsU · hsV · hsY · hsE (ghalti ka qadam).
#   Popup ke dauran sbAsk / shAsk = abhi + 100 (raat / sehat wale macro MacroDroid ka popup band na karein), baad mein purani qeemat.
#   AI nahi. Phone par azmaya nahi (WhatsApp ke button ke naam, UI click mein {v=…}, PC ka deleteChat) — pehli dafa ke hindse report se theek karo.
import json, os, re
from cb import iff, END, ELSE, expr, lvar, var, NOW, strne, sint
from wasite import streq, toast, tile, sv, java
from calls import DIR
from dial import HELP as DHELP
D = os.path.dirname(os.path.abspath(__file__))
T1, T2 = 112233445572001, 112233445572002
MAXR = 25

def _fns(src):   # Java tukde naam ke saath (dial.HELP + apne) — har script ko sirf zaroorat wale (macro chhota)
    out, cur, name = {}, [], None
    for ln in src.split('\n'):
        m = re.match(r'^(?:String|int|void|long|boolean) (\w+)\(', ln)
        if m:
            if name: out[name] = '\n'.join(cur)
            name, cur = m.group(1), [ln]
        elif name: cur.append(ln)
    if name: out[name] = '\n'.join(cur)
    return out
MINE = r'''void si(String k, int v) { try { variableSetter.setInt(k, v); } catch (Throwable e) { } }
void ss(String k, String v) { try { variableSetter.setString(k, v, 2); } catch (Throwable e) { } }
String look(String num) {
  try {
    String[] pc = new String[1]; pc[0] = "display_name";
    android.net.Uri u = android.net.Uri.withAppendedPath(android.provider.ContactsContract.PhoneLookup.CONTENT_FILTER_URI, android.net.Uri.encode(num));
    android.database.Cursor p = appContext.getContentResolver().query(u, pc, null, null, null);
    String nm = "";
    if (p != null) { if (p.moveToFirst()) nm = p.getString(0); p.close(); }
    return nm == null ? "" : nm.trim();
  } catch (Throwable e) { return ""; }
}
String wOf(String numS) { String d = dg(numS); if (d.startsWith("00")) return d.substring(2); return numS.trim().startsWith("+") ? d : intl(d); }
String pretty(String w) { if (w.startsWith("92") && w.length() == 12) return "0" + w.substring(2, 5) + " " + w.substring(5); return "+" + w; }
String waText(String w) { if (w.startsWith("92") && w.length() == 12) return "+92 " + w.substring(2, 5) + " " + w.substring(5); return "+" + w; }
String clean(String s) { return s == null ? "" : s.replace(String.valueOf((char) 34), "").replace("\\", "").replace(String.valueOf((char) 123), "").replace(String.valueOf((char) 125), "").replace("<", " ").replace(">", " ").replace("&", "+").trim(); }
String person(String numS, String name) {
  String d = dg(numS);
  if (d.length() < 7 && name.length() > 0) { String wn = wanum(name.startsWith("~") ? name.substring(1).trim() : name); if (wn.length() >= 7) { numS = "+" + wn; d = wn; } }
  if (d.length() < 7) return "x";
  String w = wOf(numS);
  if (w.length() < 10 || w.length() > 15) return "x";
  String sav = look("+" + w);
  ss("hsN", dialn(numS)); ss("hsW", w); ss("hsK", tail(w));
  ss("hsT", clean(sav.length() > 0 ? sav : waText(w)));
  String show = sav.length() > 0 ? sav : (name.length() > 0 ? name : "");
  ss("hsS", (show.length() > 0 ? clean(show) + "  ·  " : "") + pretty(w));
  String t = tail(w); StringBuilder rx = new StringBuilder("^.*");
  for (int i = 0; i < t.length(); i++) { if (i > 0) rx.append("[^0-9]*"); rx.append(t.charAt(i)); }
  rx.append("$"); ss("hsR", rx.toString());
  return "p";
}
void add(java.util.HashMap byK, java.util.ArrayList order, String numS, String name, long ts, String tag) {
  String d = dg(numS);
  String k = d.length() >= 7 ? tail(wOf(numS)) : (name.length() > 0 ? "n:" + name.toLowerCase() : "");
  if (k.length() == 0) return;
  String[] e = (String[]) byK.get(k);
  if (e == null) { e = new String[4]; e[0] = numS; e[1] = name; e[2] = String.valueOf(ts); e[3] = tag; byK.put(k, e); order.add(k); return; }
  if (e[3].indexOf(tag) < 0) e[3] = e[3] + tag;
  if (ts > Long.parseLong(e[2])) e[2] = String.valueOf(ts);
  if (dg(e[0]).length() < 7 && d.length() >= 7) e[0] = numS;
  if ((e[1].length() == 0 || e[1].startsWith("~")) && name.length() > 0 && !name.startsWith("~")) e[1] = name;
}
'''
FN = _fns(DHELP); FN.update(_fns(MINE))
def H(*names): return '\n'.join(FN[n].rstrip() for n in names) + '\n'
BASE = ('ev', 'dg', 'tail', 'intl', 'num', 'si', 'ss')
PERS = BASE + ('wanum', 'dialn', 'look', 'wOf', 'pretty', 'waText', 'clean', 'person', 'add')
HELP = H(*PERS)

# list: a0 search · a1 number · c01.. log · z band. Naqsha hsM: key TAB number TAB naam.
LST = HELP + r'''int st = 1;
try {
  variableSetter.setInt("hsC", num("v=hsC") + 1);
  String Q = String.valueOf((char) 34), LB = String.valueOf((char) 123), RB = String.valueOf((char) 125), TB = String.valueOf((char) 9), NL = String.valueOf((char) 10);
  long now = System.currentTimeMillis();
  long pa = 0; try { pa = Long.parseLong(ev("lv=pa").trim()); } catch (Throwable e0) { }
  si("hsF", (pa > 0 && now - pa < 720000 && now - pa > -300000) ? 1 : 0);
  java.util.HashMap byK = new java.util.HashMap(); java.util.ArrayList order = new java.util.ArrayList();
  java.util.HashMap wm = new java.util.HashMap();
  try {
    String[] wc = new String[3]; wc[0] = "_id"; wc[1] = "data1"; wc[2] = "display_name";
    String[] wa0 = new String[1]; wa0[0] = "vnd.android.cursor.item/vnd.com.whatsapp.voip.call";
    android.database.Cursor c0 = appContext.getContentResolver().query(android.provider.ContactsContract.Data.CONTENT_URI, wc, "mimetype=?", wa0, null);
    if (c0 != null) {
      while (c0.moveToNext()) { String dn = c0.getString(2); String d1 = dg(c0.getString(1)); if (dn != null && d1.length() >= 7) wm.put(dn.trim().toLowerCase(), d1); }
      c0.close();
    }
  } catch (Throwable e1) { }
  st = 2;
  String[] pl = ev("lv=pt").split(NL);
  for (int i = 0; i < pl.length; i++) {
    String[] f = pl[i].split(TB, -1); if (f.length < 3) continue;
    String ph = dg(f[0]); if (ph.length() < 10 || ph.length() > 15) continue;
    long ts = 0; try { ts = Long.parseLong(f[2].trim()); } catch (Throwable e2) { }
    String pn = clean(f[1]);
    add(byK, order, ph.startsWith("0") ? ph : "+" + ph, pn.length() > 0 ? "~ " + pn : "", ts, "💬");
  }
  st = 3;
  java.text.SimpleDateFormat fm = new java.text.SimpleDateFormat("yyyy-MM");
  java.text.SimpleDateFormat pf = new java.text.SimpleDateFormat("dd-MM-yyyy hh:mm a", java.util.Locale.ENGLISH);
  java.util.Calendar cal = java.util.Calendar.getInstance(); cal.add(2, -1);
  for (int m = 0; m < 2; m++) {
    java.io.File f = new java.io.File("__DIR__", "Calls " + fm.format(cal.getTime()) + ".csv");
    cal.add(2, 1);
    if (!f.isFile()) continue;
    java.io.BufferedReader br = new java.io.BufferedReader(new java.io.InputStreamReader(new java.io.FileInputStream(f), "UTF-8"));
    String ln;
    while ((ln = br.readLine()) != null) {
      ln = ln.trim(); if (ln.length() < 12 || !ln.startsWith(Q) || !ln.endsWith(Q)) continue;
      String[] c = ln.substring(1, ln.length() - 1).split(Q + "," + Q, -1);
      if (c.length < 6) continue;
      String nm = c[3].trim(), numS = c[5].trim();
      boolean isNum = dg(nm).length() >= 7 && nm.replaceAll("[0-9+() -]", "").length() == 0;
      String name = isNum ? "" : clean(nm);
      if (name.equals("Chhupa number")) continue;
      if (dg(numS).length() < 7 && isNum) numS = nm;
      if (dg(numS).length() < 7 && name.length() > 0 && wm.containsKey(name.toLowerCase())) numS = "+" + (String) wm.get(name.toLowerCase());
      if (dg(numS).length() < 7 && name.length() == 0) continue;
      long ts = 0; try { ts = pf.parse(c[0] + " " + c[1]).getTime(); } catch (Throwable e3) { }
      add(byK, order, numS, name, ts, c[2].indexOf("WA") >= 0 ? "🟢" : "📞");
    }
    br.close();
  }
  st = 4;
  java.util.ArrayList ks = new java.util.ArrayList(order);
  StringBuilder js = new StringBuilder(LB); StringBuilder mp = new StringBuilder();
  js.append(Q + "a0" + Q + ":" + Q + "🔍 Naam likh kar dhoondein (phone ke contacts)" + Q + "," + Q + "a1" + Q + ":" + Q + "✍️ Number likh kar" + Q + ",");
  int n = 0;
  while (ks.size() > 0 && n < __MAXR__) {
    int bi = 0; long bt = -1;
    for (int i = 0; i < ks.size(); i++) { long t = Long.parseLong(((String[]) byK.get((String) ks.get(i)))[2]); if (t > bt) { bt = t; bi = i; } }
    String[] e = (String[]) byK.get((String) ks.get(bi)); ks.remove(bi);
    String d = dg(e[0]);
    String nm = e[1];
    if (d.length() >= 7 && (nm.length() == 0 || nm.startsWith("~"))) { String sv = look(e[0].trim().startsWith("+") ? "+" + d : e[0]); if (sv.length() > 0) nm = clean(sv); }
    String who = nm.length() > 0 ? nm + (d.length() >= 7 ? "  · " + pretty(wOf(e[0])) : "") : (d.length() >= 7 ? pretty(wOf(e[0])) : "?");
    String ago = "";
    long ms = Long.parseLong(e[2]);
    if (ms > 0) { long df = (now - ms) / 60000L; ago = df < 1 ? "abhi" : (df < 60 ? df + " min" : (df < 1440 ? (df / 60) + " gh" : (df / 1440) + " din")); }
    n++;
    String key = "c" + (n < 10 ? "0" : "") + n;
    js.append(Q + key + Q + ":" + Q + e[3] + " " + clean(who) + (ago.length() > 0 ? "   " + ago : "") + Q + ",");
    mp.append(key + TB + e[0].replace(TB, " ") + TB + e[1].replace(TB, " ") + NL);
  }
  st = 5;
  js.append(Q + "z" + Q + ":" + Q + "✕ Band" + Q).append(RB);
  ss("hsM", mp.toString()); si("hsE", 0);
  return js.toString();
} catch (Throwable e) { si("hsE", st); return ""; }'''.replace('__DIR__', DIR).replace('__MAXR__', str(MAXR))

# chuna banda (rk) -> hsN / hsW / hsK / hsS / hsT / hsR. "p" = mil gaya · "x" = number nahi · "c" = kuch nahi
ACT = HELP + r'''try {
  String k = ev("lv=rk").trim();
  if (k.length() == 0 || k.equals("z") || k.equals("a0") || k.equals("a1")) return "c";
  String TB = String.valueOf((char) 9), NL = String.valueOf((char) 10);
  String[] ml = ev("v=hsM").split(NL);
  for (int i = 0; i < ml.length; i++) { if (ml[i].startsWith(k + TB)) { String[] f = ml[i].split(TB, -1); if (f.length >= 3) return person(f[1], f[2]); } }
  return "c";
} catch (Throwable e) { si("hsE", 7); return "x"; }'''

NRM = HELP + r'''try {
  String s = ev("lv=nu").trim();
  if (dg(s).length() < 7) return s.length() == 0 ? "c" : "x";
  return person(s, "");
} catch (Throwable e) { return "x"; }'''

# naam ka tukda -> phone ke contacts (25 tak), ek banda ek line (d01..), naqsha hsM. "" = koi nahi
SRCH = H(*BASE, 'wOf', 'clean') + r'''try {
  String q = ev("lv=nu").trim(); if (q.length() == 0) return "";
  String Q = String.valueOf((char) 34), LB = String.valueOf((char) 123), RB = String.valueOf((char) 125), TB = String.valueOf((char) 9), NL = String.valueOf((char) 10);
  String[] cols = new String[2]; cols[0] = "display_name"; cols[1] = "data1";
  String[] args; String sel;
  if (dg(q).length() >= 3) { args = new String[2]; args[0] = "%" + q + "%"; args[1] = "%" + dg(q) + "%"; sel = "display_name LIKE ? OR replace(replace(data1,' ',''),'-','') LIKE ?"; }
  else { args = new String[1]; args[0] = "%" + q + "%"; sel = "display_name LIKE ?"; }
  android.database.Cursor c = appContext.getContentResolver().query(android.provider.ContactsContract.CommonDataKinds.Phone.CONTENT_URI, cols, sel, args, "display_name COLLATE NOCASE");
  StringBuilder js = new StringBuilder(LB); StringBuilder mp = new StringBuilder(); java.util.HashSet seen = new java.util.HashSet(); int n = 0;
  if (c != null) {
    while (c.moveToNext() && n < 25) {
      String nm = c.getString(0); String nu = c.getString(1); if (nm == null) nm = ""; if (nu == null) continue;
      String d = dg(nu); if (d.length() < 7) continue;
      String sk = tail(wOf(nu)); if (seen.contains(sk)) continue; seen.add(sk); n++;
      String key = "d" + (n < 10 ? "0" : "") + n;
      js.append(Q + key + Q + ":" + Q + "🧹 " + clean(nm) + "   · " + clean(nu) + Q + ",");
      mp.append(key + TB + nu.replace(TB, " ") + TB + nm.replace(TB, " ") + NL);
    }
    c.close();
  }
  if (n == 0) return "";
  js.append(Q + "z" + Q + ":" + Q + "✕ Band" + Q).append(RB);
  ss("hsM", mp.toString());
  return js.toString();
} catch (Throwable e) { si("hsE", 8); return ""; }'''

# phone ki CallLog: lv cm 'a' = gin kar hatao (Java, ijazat ho to) · 'b' = sirf gino. Jawab = us number ki lines (hatane se pehle)
CLJ = H(*BASE, 'wOf') + r'''try {
  String k = ev("v=hsK").trim(); if (k.length() < 7) return "0";
  boolean del = ev("lv=cm").trim().equals("a");
  int pm = -1; try { pm = appContext.checkSelfPermission("android.permission.WRITE_CALL_LOG"); } catch (Throwable e0) { }
  if (del) si("hsQ", pm == 0 ? 1 : 0);
  String[] cols = new String[2]; cols[0] = "_id"; cols[1] = "number";
  android.net.Uri U = android.provider.CallLog.Calls.CONTENT_URI;
  android.database.Cursor c = appContext.getContentResolver().query(U, cols, null, null, null);
  java.util.ArrayList ids = new java.util.ArrayList();
  if (c != null) { while (c.moveToNext()) { String d = dg(c.getString(1)); if (d.length() >= 7 && tail(wOf(c.getString(1))).equals(k)) ids.add(String.valueOf(c.getLong(0))); } c.close(); }
  if (del) {
    for (int i = 0; i < ids.size(); i++) {
      try { String[] a = new String[1]; a[0] = (String) ids.get(i); appContext.getContentResolver().delete(U, "_id=?", a); } catch (Throwable e1) { break; }
    }
  }
  return String.valueOf(ids.size());
} catch (Throwable e) { si("hsE", 9); return "0"; }'''

# 📄 Call diary + naye number ki list (cnList) + 📌 pakke (dlP) se us bande ki lines
DIARY = H(*BASE, 'wOf') + r'''int rem = 0;
try {
  String k = ev("v=hsK").trim(); if (k.length() < 7) return "0";
  String sn = ev("v=hsT").trim(); String nm = (sn.startsWith("+") ? "" : sn).toLowerCase();
  String Q = String.valueOf((char) 34), NL = String.valueOf((char) 10), CR = String.valueOf((char) 13);
  java.io.File[] fs = new java.io.File("__DIR__").listFiles();
  if (fs != null) for (int i = 0; i < fs.length; i++) {
    java.io.File f = fs[i]; String fn = f.getName();
    if (!fn.startsWith("Calls ") || !fn.endsWith(".csv")) continue;
    java.io.BufferedReader br = new java.io.BufferedReader(new java.io.InputStreamReader(new java.io.FileInputStream(f), "UTF-8"));
    java.util.ArrayList keep = new java.util.ArrayList(); int here = 0; String ln;
    while ((ln = br.readLine()) != null) {
      String t = ln.trim(); boolean hit = false;
      if (t.length() >= 12 && t.startsWith(Q) && t.endsWith(Q)) {
        String[] c = t.substring(1, t.length() - 1).split(Q + "," + Q, -1);
        if (c.length >= 6) {
          String n5 = c[5].trim(), n3 = c[3].trim();
          if (dg(n5).length() >= 7 && tail(wOf(n5)).equals(k)) hit = true;
          if (dg(n3).length() >= 7 && n3.replaceAll("[0-9+() -]", "").length() == 0 && tail(wOf(n3)).equals(k)) hit = true;
          if (nm.length() > 0 && dg(n5).length() < 7 && n3.toLowerCase().equals(nm)) hit = true;
        }
      }
      if (hit) here++; else keep.add(ln);
    }
    br.close();
    if (here == 0) continue;
    java.io.File tmp = new java.io.File(f.getParentFile(), fn + ".tmp");
    java.io.Writer w = new java.io.OutputStreamWriter(new java.io.FileOutputStream(tmp, false), "UTF-8");
    for (int j = 0; j < keep.size(); j++) w.write((String) keep.get(j) + CR + NL);
    w.close();
    if (!tmp.renameTo(f)) { f.delete(); tmp.renameTo(f); }
    rem += here;
  }
  String[] gl = new String[2]; gl[0] = "cnList"; gl[1] = "dlP";
  for (int g = 0; g < 2; g++) {
    String L = ev("v=" + gl[g]); if (L.length() == 0) continue;
    String[] la = L.split(NL); StringBuilder o = new StringBuilder(); boolean ch = false;
    for (int i = 0; i < la.length; i++) {
      String x = la[i]; String[] p = x.split(g == 0 ? "[|]" : String.valueOf((char) 9), -1);
      String num = g == 0 ? p[0] : (p.length > 1 ? p[1] : "");
      if (dg(num).length() >= 7 && tail(wOf(num)).equals(k)) { ch = true; continue; }
      if (o.length() > 0) o.append(NL); o.append(x);
    }
    if (ch) ss(gl[g], g == 0 ? o.toString() : (o.length() > 0 ? o.toString() + NL : ""));
  }
  si("hsD", rem);
  return String.valueOf(rem);
} catch (Throwable e) { si("hsE", 10); si("hsD", rem); return String.valueOf(rem); }'''.replace('__DIR__', DIR)

# PC ki list ka link (waChatPh/<chaabi>)
JURL = H(*BASE) + r'''try {
  String u = ev("v=ntU"); String k = ev("v=ntK").trim();
  if (u.indexOf("/awazNotes?") > 0 && k.length() >= 24 && k.matches("[A-Za-z0-9]+")) return u.replace("/awazNotes?", "/waChatPh/" + k + "?");
  return "";
} catch (Throwable e) { return ""; }'''

# hukum waDel/<hd + 28> (sirf naya) -> hsI / hsB, jawab = PATCH link
JDEL = H(*BASE) + r'''try {
  String u = ev("v=ntU"); String kk = ev("v=ntK").trim(); String w = ev("v=hsW").trim();
  if (u.indexOf("/awazNotes?") < 0 || kk.length() < 24 || !kk.matches("[A-Za-z0-9]+") || !w.matches("[0-9]+") || w.length() < 10 || w.length() > 15) return "";
  String al = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789"; java.security.SecureRandom r = new java.security.SecureRandom();
  StringBuilder id = new StringBuilder("hd"); for (int i = 0; i < 28; i++) id.append(al.charAt(r.nextInt(al.length())));
  String Q = String.valueOf((char) 34), LB = String.valueOf((char) 123), RB = String.valueOf((char) 125);
  String b = LB + Q + "fields" + Q + ":" + LB
    + Q + "k" + Q + ":" + LB + Q + "stringValue" + Q + ":" + Q + kk + Q + RB + ","
    + Q + "ph" + Q + ":" + LB + Q + "stringValue" + Q + ":" + Q + w + Q + RB + ","
    + Q + "at" + Q + ":" + LB + Q + "integerValue" + Q + ":" + Q + System.currentTimeMillis() + Q + RB + ","
    + Q + "st" + Q + ":" + LB + Q + "stringValue" + Q + ":" + Q + "new" + Q + RB + RB + RB;
  ss("hsB", b); ss("hsI", id.toString());
  return u.replace("/awazNotes?", "/waDel/" + id + "?currentDocument.exists=false&");
} catch (Throwable e) { si("hsE", 11); return ""; }'''

JGET = H(*BASE) + r'''try {
  String u = ev("v=ntU"); String id = ev("v=hsI").trim();
  if (u.indexOf("/awazNotes?") < 0 || !id.startsWith("hd")) return "";
  return u.replace("/awazNotes?", "/waDel/" + id + "?");
} catch (Throwable e) { return ""; }'''

# PC ka jawab (lv st) -> hsX
JST = H(*BASE) + r'''String s = ev("lv=st").trim();
int x = s.equals("ok") ? 1 : (s.equals("nf") ? 2 : ((s.equals("err") || s.equals("old")) ? 3 : 4));
si("hsX", x); ss("hsB", "");
return String.valueOf(x);'''

WAOPEN = H(*BASE, 'wachat') + r'''try { return wachat(ev("v=hsW").trim()); } catch (Throwable e) { return "x"; }'''

# screen ki likhai (lv ds) mein hsT kitni dafa (poori barabar). cm 'a' = gino aur yaad (hsA) · 'b' = gino, ghati to "y" warna "n"
CNT = H(*BASE) + r'''try {
  String ds = ev("lv=ds"); String t = ev("v=hsT").trim().toLowerCase(); if (t.length() == 0) return "n";
  java.util.regex.Matcher m = java.util.regex.Pattern.compile("(['" + String.valueOf((char) 34) + "])((?:(?!\\1).)*)\\1\\s*:\\s*(['" + String.valueOf((char) 34) + "])((?:(?!\\3).)*)\\3").matcher(ds);
  int n = 0;
  while (m.find()) {
    String v = m.group(4); StringBuilder sb = new StringBuilder();
    for (int i = 0; i < v.length(); i++) { char ch = v.charAt(i); if (Character.getType(ch) == Character.FORMAT) continue; sb.append(((int) ch == 160) ? ' ' : ch); }
    if (sb.toString().trim().toLowerCase().equals(t)) n++;
  }
  if (ev("lv=cm").trim().equals("a")) { si("hsA", n); return n > 0 ? "y" : "n"; }
  int a = num("v=hsA"); si("hsA", n);
  return n < a ? "y" : "n";
} catch (Throwable e) { si("hsE", 12); return "n"; }'''

SUM = H(*BASE) + r'''String op = ev("lv=op").trim(); StringBuilder o = new StringBuilder("🧹 ");
o.append(ev("v=hsS").trim());
if (op.equals("k1") || op.equals("k2")) {
  int p = num("v=hsP");
  o.append("\n📞 Phone calls: ").append(p < 0 ? 0 : p).append(" hatin");
  if (p <= 0 && num("v=hsQ") == 0) o.append(" — ⚠️ MacroDroid ko 'Call logs' ki ijazat chahiye (Settings → Apps → MacroDroid → Permissions → Call logs: band kar ke dobara Allow)");
  o.append("\n📄 Call diary: ").append(num("v=hsD")).append(" lines");
}
if (op.equals("k1") || op.equals("k3")) {
  int x = num("v=hsX"), u = num("v=hsU");
  o.append("\n💬 WhatsApp chat: ").append(x == 1 ? "✅ hat gayi (PC se)" : (u >= 9 ? "✅ saaf ki (screen se)" : "⚠️ nahi hui — haath se kar lein"));
}
if (op.equals("k1") || op.equals("k4")) {
  int v = num("v=hsV"), y = num("v=hsY");
  o.append("\n🟢 WhatsApp calls: ").append(v).append(" hatin").append(v == 0 && y == 2 ? " — ⚠️ nahi hat saki, haath se" : (v == 0 ? " (koi nahi mili)" : ""));
}
return o.toString();'''

for _j in (LST, ACT, NRM, SRCH, CLJ, DIARY, JURL, JDEL, JGET, JST, WAOPEN, CNT, SUM):
    _bad = [m.start() for m in re.finditer(r'\{(?![\s"])', _j)]
    assert not _bad, ('magic text jaisa {', [_j[i:i + 24] for i in _bad])

INK = -15658735
def dlg(dic, msg): return {"m_classType": "SelectionDialogAction", "m_SIGUID": 0, "option": 1, "dictionaryVarName": dic, "message": msg,
                           "htmlFormat": True, "textColor": INK, "bgColor": -1, "buttonStyle": 3, "dialogWidthPercent": 100,
                           "saveKeyVariable": {"variableName": "rk"}, "preventBackButtonClose": False, "continueMacroOnBackPress": True,
                           "showDictionaryKeys": False, "hasDefault": False}
def parse(src, dic): return {"m_classType": "JsonParseAction", "m_SIGUID": 0, "stringVarName": src, "dictionaryVarName": dic, "parseColors": False}
def ls(n, v): return {"m_classType": "SetVariableAction", "m_SIGUID": 0, "m_variable": {"m_name": n, "m_type": 1, "isLocalVar": True}, "m_newIntValue": v}
def gtl(n, v): return {"m_classType": "MacroDroidVariableConstraint", "m_SIGUID": 0, "m_variable": {"m_name": n, "m_type": 1, "isLocalVar": True}, "m_intGreaterThan": True, "m_intValue": v}
def ltl(n, v): return {"m_classType": "MacroDroidVariableConstraint", "m_SIGUID": 0, "m_variable": {"m_name": n, "m_type": 1, "isLocalVar": True}, "m_intLessThan": True, "m_intValue": v}
def geq(n, v): return {"m_classType": "MacroDroidVariableConstraint", "m_SIGUID": 0, "m_variable": {"m_name": n, "m_type": 1, "isLocalVar": False}, "m_intValue": v, "m_intGreaterThan": False, "m_intLessThan": False, "m_intNotEqual": False}
def bl(n, v): return {"m_classType": "MacroDroidVariableConstraint", "m_SIGUID": 0, "m_variable": {"m_name": n, "m_type": 0, "isLocalVar": True}, "m_booleanValue": v}
def any_(*keys): c = iff([streq("op", k, True) for k in keys]); c["m_isOrCondition"] = True; return c
def http(url, res, code): return {"m_classType": "HttpRequestAction", "m_SIGUID": 0, "requestConfig": {
    "requestType": 0, "urlToOpen": url, "requestTimeOutSeconds": 15, "blockNextAction": True, "followRedirects": True,
    "headerParams": [], "queryParams": [], "saveReturnCodeToVariable": True, "returnCodeVariableName": code,
    "saveResponseType": 1, "responseVariableName": res}}
PATCH = {"m_classType": "HttpRequestAction", "m_SIGUID": 0, "requestConfig": {"requestType": 4, "urlToOpen": "{lv=dq}", "requestTimeOutSeconds": 15, "contentType": "application/json",
         "contentBodySource": 0, "contentBodyText": "{v=hsB}", "blockNextAction": True, "followRedirects": True, "headerParams": [], "queryParams": [],
         "saveResponseType": 0, "saveReturnCodeToVariable": True, "returnCodeVariableName": "hc", "useStaticContentBodyFile": True}}   # phrep.py PATCH jaisa
def ok2xx(): return [gtl("hc", 199), ltl("hc", 300)]
PAUSE = lambda ms: {"m_classType": "PauseAction", "m_SIGUID": 0, "m_delayInSeconds": 0, "m_delayInMilliSeconds": ms, "m_useAlarm": False}
LOOP = lambda n: {"m_classType": "LoopAction", "m_SIGUID": 0, "m_option": 0, "m_fixedOptionCount": n}
ENDLOOP = {"m_classType": "EndLoopAction", "m_SIGUID": 0}
BREAK = {"m_classType": "BreakFromLoopAction", "m_SIGUID": 0}
BACK = {"m_classType": "PressBackAction", "m_SIGUID": 0}
HOME = {"m_classType": "LaunchHomeScreenAction", "m_SIGUID": 0, "useAccessibilityService": True}
WAPK, WANM = ["com.whatsapp", "com.whatsapp.w4b"], ["WhatsApp", "WhatsApp Business"]
WA = {"m_classType": "ActiveApplicationConstraint", "m_SIGUID": 0, "m_active": True, "m_foreground": True,
      "m_packageNameList": WAPK, "m_applicationNameList": WANM, "usePackageNameOption": 0, "mechanismOption": 2}
def click(text, exact=False, long=False):   # Falcon v5 ki asal export jaisi config (content-description bhi milta hai)
    c = {"blocking": True, "checkOverlays": False, "clickOption": 1, "longClick": long, "skipCount": "0", "textContent": text,
         "textMatchOption": 1 if exact else 0, "useRegex": False, "viewId": "", "xyPercentages": False, "xyPoint": {"x": 0, "y": 0}, "type": "Click"}
    if long: c["longClickDuration"] = 900
    return {"m_classType": "UIInteractionAction", "m_SIGUID": 0, "action": 1 if long else 0, "uiInteractionConfiguration": c}
def check(text, v, exact=True): return {"m_classType": "CheckTextOnScreenAction", "m_SIGUID": 0, "textToCheck": text, "booleanVariableName": v,
                                        "booleanDictionaryKeys": {"keys": []}, "matchOption": 0 if exact else 1, "ignoreCase": True, "ignoreHiddenText": False,
                                        "enableRegex": False, "includeOverlays": False, "forceScreenRefresh": True}
CLR = 'return String.valueOf((char) 123) + String.valueOf((char) 125);'
def readAll(): return [sv("ds", ""), java(CLR, "rj"), parse("rj", "sc"),
                       {"m_classType": "ReadScreenContentsAction", "m_SIGUID": 0, "variableName": "sc", "isLocalVar": True, "dictionaryKeys": {"keys": []},
                        "includeOverlays": False, "includeWithoutText": False, "forceScreenRefresh": True},
                       {"m_classType": "JsonOutputAction", "m_SIGUID": 0, "dictionaryKeys": {"keys": []}, "dictionaryVarName": "sc", "stringVarName": "ds"}]
# MacroDroid ka apna ClearCallLogAction JAAN BOOJH KAR nahi — m_contact (Contact) ki shakal maloom nahi; ghalat field = POORI call history saaf ho sakti thi.
HEAD = "<b><big>🧹 History saaf</big></b><br><small>Kis ki history hatani hai? 📞 SIM · 🟢 WhatsApp call · 💬 WhatsApp chat (PC se)</small>"
OPTJ = json.dumps({"k1": "🧹 Sab — phone calls · WhatsApp chat · WhatsApp calls · Call diary", "k2": "📞 Sirf phone calls (+ Call diary)",
                   "k3": "💬 Sirf WhatsApp chat", "k4": "🟢 Sirf WhatsApp calls", "z": "✕ Band"}, ensure_ascii=False)
CFJ = json.dumps({"h1": "🧹 Haan, hamesha ke liye hatao", "z": "✕ Nahi"}, ensure_ascii=False)
CFM = ("<b><big>⚠️ {v=hsS}</big></b><br>Yeh history hamesha ke liye hat jayegi — <b>wapas nahi aayegi</b>.<br>"
       "<small>WhatsApp wala hissa chalte waqt 15-20 second screen ko haath mat lagayein. Saamne wale ke phone aur WhatsApp ki Google Drive backup mein phir bhi rahegi.</small>")

chat = [   # 💬 WhatsApp chat: pehle PC, ok na ho to screen se
    sint("hsX", 5), sint("hsU", 0),
    iff([geq("hsF", 1)]),
      sint("hsX", 6),
      java(JDEL, "dq"),
      iff([strne("dq", "", True)]),
        ls("hc", 0), PATCH,
        iff(ok2xx()),
          sint("hsX", 4), java(JGET, "gq"), sv("st", ""),
          LOOP(8),
            PAUSE(2000),
            ls("hc", 0), http("{lv=gq}", "qr", "hc"),
            iff(ok2xx()),
              parse("qr", "qe"), sv("st", "{lv=qe[fields][st][stringValue]}"),
            END,
            iff([strne("st", "", True), strne("st", "new", True)]), BREAK, END,
          ENDLOOP,
          java(JST, "rx"),
        END,
      END,
      sv("rx", ""), {"m_classType": "SetVariableAction", "m_SIGUID": 0, "m_variable": {"m_name": "hsB", "m_type": 2, "isLocalVar": False}, "m_newStringValue": ""},
    END,
    iff([{"m_classType": "MacroDroidVariableConstraint", "m_SIGUID": 0, "m_variable": {"m_name": "hsX", "m_type": 1, "isLocalVar": False}, "m_intValue": 1, "m_intNotEqual": True}]),
      java(WAOPEN, "rw"), PAUSE(3500),
      iff([WA]),
        sint("hsU", 1), click("More options"), PAUSE(1200),
        check("More", "b1"),
        iff([bl("b1", True)]),
          sint("hsU", 2), click("More", exact=True), PAUSE(1200),
          check("Clear chat", "b2"),
          iff([bl("b2", True)]),
            sint("hsU", 3), click("Clear chat"), PAUSE(1500),
            check("Clear chat", "b3"),
            iff([bl("b3", True)]),
              sint("hsU", 4), click("Clear chat"), PAUSE(1500),
              check("Clear chat", "b4"),
              iff([bl("b4", True)]), click("CLEAR CHAT"), PAUSE(1500), check("Clear chat", "b4"), END,
              iff([bl("b4", False)]), sint("hsU", 9), END,
            END,
          END,
        END,
        BACK, PAUSE(800),
      END,
    END,
]

calls = [   # 🟢 WhatsApp calls: Calls tab -> lamba dabao -> Delete, har dafa screen gin kar
    sint("hsV", 0), sint("hsY", 0),
    {"m_classType": "LaunchActivityAction", "m_SIGUID": 0, "option": 0, "m_packageToLaunch": "com.whatsapp", "m_applicationName": "WhatsApp",
     "m_startNew": False, "m_excludeFromRecents": False, "launchByPackageName": ""},
    PAUSE(2500),
    LOOP(3),
      check("Calls", "b5"),
      iff([bl("b5", True)]), BREAK, END,
      iff([WA]), BACK, PAUSE(1000), END,
    ENDLOOP,
    iff([WA]),
      click("Calls", exact=True), PAUSE(1800),
      sv("cm", "a"), *readAll(), java(CNT, "r1"),
      iff([streq("r1", "n", True)]), sint("hsY", 1), END,
      LOOP(10),
        iff([streq("r1", "n", True)]), BREAK, END,
        iff([WA]), click("{v=hsT}", exact=True, long=True), END,
        PAUSE(1100),
        iff([WA]), click("Delete"), END,
        PAUSE(1100),
        check("Delete", "b6"),
        iff([bl("b6", True), WA]), click("Delete", exact=True), PAUSE(1000), END,
        PAUSE(800),
        sv("cm", "b"), *readAll(), java(CNT, "r2"),
        iff([streq("r2", "y", True)]),
          expr("hsV", "{v=hsV}+1"),
        ELSE,
          sint("hsY", 2), BREAK,
        END,
        sv("cm", "a"), *readAll(), java(CNT, "r1"),
      ENDLOOP,
    END,
]

acts = [
    expr("oA", "{v=sbAsk}", True), expr("oS", "{v=shAsk}", True),
    expr("sbAsk", NOW + "+100"), expr("shAsk", NOW + "+100"),
    sv("rk", ""), sv("a1", ""), sv("rr", ""), sv("op", ""), sv("pt", ""), sv("pa", ""),
    # PC ki WhatsApp chats ki list (waChatPh) — na mile to sirf Call diary
    java(JURL, "qu"),
    iff([strne("qu", "", True)]),
      ls("hc", 0), http("{lv=qu}", "qr", "hc"),
      iff(ok2xx()),
        parse("qr", "qd"), sv("pt", "{lv=qd[fields][t][stringValue]}"), sv("pa", "{lv=qd[fields][at][integerValue]}"),
      END,
    END,
    java(LST, "rj"),
    iff([strne("rj", "", True)]),
      parse("rj", "ra"),
      dlg("ra", HEAD),
    END,
    sv("a1", "{lv=rk}"),
    iff([streq("a1", "a0", True)]),
      sv("nu", ""),
      {"m_classType": "SetVariableAction", "m_SIGUID": 0, "m_variable": {"m_name": "nu", "m_type": 2, "isLocalVar": True}, "m_userPrompt": True,
       "m_userPromptTitle": "🔍 Naam", "m_userPromptMessage": "Naam ka hissa likhein (ya number ke kuch hindse).",
       "m_userPromptShowCancel": True, "m_userPromptStopAfterCancel": False, "m_userPromptEmptyAtStart": True},
      sv("rk", ""), java(SRCH, "rj"),
      iff([strne("rj", "", True)]),
        parse("rj", "rb"), dlg("rb", "<b>🔍 Kis ki history hatani hai?</b>"),
      ELSE,
        iff([strne("nu", "", True)]), toast("🔍 Koi contact nahi mila"), END,
      END,
      sv("a1", "{lv=rk}"),
    END,
    iff([streq("a1", "a1", True)]),
      sv("nu", ""),
      {"m_classType": "SetVariableAction", "m_SIGUID": 0, "m_variable": {"m_name": "nu", "m_type": 2, "isLocalVar": True}, "m_userPrompt": True,
       "m_userPromptTitle": "✍️ Number", "m_userPromptMessage": "Number likhein ya paste karein (0300… / +92… / bahar ka +966…).",
       "m_userPromptShowCancel": True, "m_userPromptStopAfterCancel": False, "m_userPromptEmptyAtStart": True},
      java(NRM, "rr"),
    END,
    iff([strne("a1", "a0", True), strne("a1", "a1", True), strne("a1", "", True), strne("a1", "z", True)]),
      java(ACT, "rr"),
    END,
    iff([streq("rr", "x", True)]), toast("⚠️ Is ka number nahi mila — ✍️ Number likh kar dobara"), END,
    iff([streq("rr", "p", True)]),
      sv("rk", ""), sv("rj", OPTJ), parse("rj", "rc"),
      dlg("rc", "<b><big>🧹 {v=hsS}</big></b><br><small>Kya hatana hai?</small>"),
      sv("op", "{lv=rk}"),
      any_("k1", "k2", "k3", "k4"),
        sv("rk", ""), sv("rj", CFJ), parse("rj", "rd"),
        dlg("rd", CFM),
        iff([streq("rk", "h1", True)]),
          expr("sbAsk", "{lv=oA}"), expr("shAsk", "{lv=oS}"),
          sint("hsP", 0), sint("hsD", 0),
          any_("k1", "k2"),
            sv("cm", "a"), java(CLJ, "c0"),
            PAUSE(500),
            sv("cm", "b"), java(CLJ, "c1"),
            expr("hsP", "{lv=c0}-{lv=c1}"),
            java(DIARY, "c2"),
          END,
          any_("k1", "k3"), *chat, END,
          any_("k1", "k4"), *calls, END,
          any_("k1", "k3", "k4"), HOME, END,
          java(SUM, "sm"),
          {"m_classType": "ToastAction", "m_SIGUID": 0, "m_messageText": "{lv=sm}", "m_duration": 1, "m_position": 1, "m_backgroundColor": -14606047,
           "m_textColor": -1, "useTextOnly": True, "cancelPrevious": True},
        END,
      END,
    END,
    expr("sbAsk", "{lv=oA}"), expr("shAsk", "{lv=oS}"),
]
DIC = lambda n: {"m_name": n, "m_type": 4, "isLocalVar": True, "m_stringValue": ""}
BOOL = lambda n: {"m_name": n, "m_type": 0, "isLocalVar": True, "m_intValue": 0, "m_stringValue": "", "m_booleanValue": False}
GV = [var("hsM", 2), var("hsN", 2), var("hsW", 2), var("hsK", 2), var("hsS", 2), var("hsT", 2), var("hsR", 2), var("hsI", 2), var("hsB", 2),
      var("hsC"), var("hsF"), var("hsP"), var("hsD"), var("hsX"), var("hsU"), var("hsV"), var("hsY"), var("hsA"), var("hsE"), var("hsQ"),
      var("ntU", 2), var("ntK", 2), var("cnList", 2), var("dlP", 2), var("sbAsk"), var("shAsk")]
HS = {"macroExportVersion": 1, "macro": {
    "m_name": "🧹 History saaf",
    "m_description": "Tile 6 / shortcut / kinare ki patti: kisi bande ki phone calls · WhatsApp chat · WhatsApp calls · Call diary ki lines hatao (list = Call diary + PC ki WhatsApp chats + naam / number likh kar). Chat pehle PC se, na ho to screen se. Wapas nahi aata. AI nahi.",
    "m_enabled": True, "m_completed": True, "m_GUID": 0, "aiGenerated": 1, "m_category": "Claude",
    "localVariables": [lvar("oA"), lvar("oS"), lvar("hc"), lvar("rk", 2), lvar("a1", 2), lvar("rr", 2), lvar("op", 2), lvar("rj", 2), lvar("nu", 2),
                       lvar("qu", 2), lvar("qr", 2), lvar("pt", 2), lvar("pa", 2), lvar("dq", 2), lvar("gq", 2), lvar("st", 2), lvar("rx", 2), lvar("rw", 2),
                       lvar("cm", 2), lvar("c0", 2), lvar("c1", 2), lvar("c2", 2), lvar("ds", 2), lvar("r1", 2), lvar("r2", 2), lvar("sm", 2),
                       BOOL("b1"), BOOL("b2"), BOOL("b3"), BOOL("b4"), BOOL("b5"), BOOL("b6"),
                       DIC("ra"), DIC("rb"), DIC("rc"), DIC("rd"), DIC("qd"), DIC("qe"), DIC("sc")],
    "m_triggerList": [tile(T1, 5, "🧹 History", "History saaf"), {"m_classType": "ShortcutTrigger", "m_SIGUID": T2}],
    "m_actionList": acts, "m_constraintList": []},
    "globalVariables": GV, "userIcons": None}
if __name__ == '__main__':
    json.dump(HS, open(os.path.join(D, 'hsaaf.json'), 'w'), ensure_ascii=False, separators=(',', ':')); print('hsaaf ok', len(acts), len(LST))
