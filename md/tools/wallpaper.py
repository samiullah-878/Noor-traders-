# 🖼 Wallpaper (md pkg v113, malik 7 Dec 2026: "Pinterest se bohat khubsoorat wallpaper lock screen par" -> "har dafa unlock karne par nayi tasveer
#   · Pinterest se auto download" -> "data par bhi ho" -> "Bana do")
#   Do macro:
#   (1) '🖼 Wallpaper · Pinterest se' — malik ka Pinterest board (Public) ka RSS (www.pinterest.com/<user>/<board>.rss) har 1 ghante (Wi-Fi YA data)
#       parh kar NAYI tasveerein (originals, na milein to 736x) phone ke folder Pictures/NT Wallpapers mein (p_<waqt>_<id>.<ext>). Ek dafa mein 15 tak.
#       Jo tasveer ek dafa aa gayi (wpSeen) wo dobara nahi aati — malik folder se hata de to wapas nahi aayegi. Apni (p_) 100 se zyada = sab se purani khud hat.
#       Board jorna: Pinterest mein board -> Share -> Copy link -> 👆 Kinare ki patti -> '🖼 Wallpaper board jorein' (ya home shortcut):
#       macro clipboard parhta hai (UpdateClipboardAction); Pinterest ka link na ho to popup mein paste. pin.it chhota link khud khulta hai.
#       Pin ka link (/pin/...) = saaf paigham 'poore board ka link'. Akela profile link = us ke saare pins (feed.rss).
#   (2) '🖼 Wallpaper · har dafa nayi' — screen BAND hote hi folder ki agli tasveer (naam ki tarteeb, pichhli wpI ke baad wali; aakhir = phir shuru)
#       lock screen + home screen dono par (WallpaperManager FLAG_SYSTEM|FLAG_LOCK, screen ke naap par beech se kaat kar). Screen band par is liye ke
#       unlock ke waqt phone dheema na ho — malik har dafa kholega to nayi tasveer. 3 s mein dohra trigger nahi gina jata (v119). Folder mein malik ki apni tasveerein bhi chalti hain.
#   Link / tasveerein SIRF phone mein (md/ PUBLIC). Koi popup nahi (sirf board jorte waqt). AI nahi.
#   v117: har 3rd dafa (EVERY, global wpK ginti) — malik: 'har teen lock kholne ke baad'.
#   v118: har 2nd dafa (EVERY 2) — malik: 'har dosra unlock par'.
#   v119 (GHALTI theek, malik: 'Nahi ho rha change'): v117 mein ginti (wpK) 15 s ki rok se PEHLE 0 hoti thi — jaldi jaldi lock / unlock
#     karo to ginti mit jati aur tasveer na lagti (lagta 'badalti hi nahi'). Ab: 3 s ki rok sirf dohre trigger ke liye (ginti nahi barhti),
#     ginti 0 SIRF tasveer lagne ke baad; home (1) aur lock (2) alag alag setBitmap — Android ka jawab wpY (home id) / wpZ (lock id),
#     0 / -1 = phone ne mana kiya (wpX 8). Export v118: 16:13 -> 22:34 mein 38 dafa lagi (wpS 3 -> 41), wpX 0.
#   Report hindse: wpN kul aayin · wpR feed mein kitni (minus = jawab ka code) · wpE ghalti ka qadam (0 = nahi) · wpC folder mein · wpS kitni dafa lagi · wpX lagane ki ghalti · wpY / wpZ Android ka home / lock id (0 / -1 = mana).
#   v121 (malik 7 Dec raat: 'new wallpaper nahi aa rahi · yaad nahi rakhta pehla konsa tha' + OK): export v120 — wpS 60 (lag rahi thi), wpC 39, wpN 30,
#     wpR 21 = Pinterest ka RSS board ki sirf aakhri ~21 pin deta hai, sab pehle aa chuki thin (naya pin na lage = kuch naya nahi). Ab:
#     (a) wpU mein 5 tak boards (har line ek RSS; naya jorna = 👆 patti '🖼 Wallpaper board jorein', 6th = sab se purana hat-ta) — DL sab parhta hai, wpB = kitne.
#     (b) SET: wpSh = lag chuki (",naam,"), pehle KABHI NAHI lagi wali (sab se nayi file) — wpH = kitni baqi. Sab lag chukin = phir purani tarteeb se shuru.
#   Hadd: Pinterest ka RSS pakka nahi (kabhi khali) — tab folder ki purani tasveerein badalti rahengi. Phone par azmaya nahi.
#   v147 (malik 20 Dec: 'jo wallpaper gallery se delete kar diya jaye wo wallpaper na lage' + OK): gallery ka delete Android 11+ par file ko usi folder
#     mein chhupi '.trashed-<waqt>-<naam>' bana deta hai (30 din, Recently deleted) — isImg ab '.' se shuru / 'trash' wali ko tasveer nahi ginta (SET + DL
#     ki ginti / 100 ki hadd). Abhi lagi (wpI) ki file na rahe = agli screen band par foran nayi (wpK ka intezar nahi), ginti wpG. Malik restore kare =
#     naam wapas, phir lag sakti hai. Pinterest wali dobara download nahi (wpSeen). Wajah andaza — phone par azmaya nahi.
import json, os, re
from cb import iff, END, ELSE, expr, lvar, var, NOW, strne, trig
from remind import java
D = os.path.dirname(os.path.abspath(__file__))
T1, T2, T3 = 112233445568211, 112233445568212, 112233445568213
DIR = "/storage/emulated/0/Pictures/NT Wallpapers"
EVERY = 2   # v118 (malik 7 Dec raat: 'har dosra unlock par wallpaper change') — har 2nd dafa screen band hone par agli tasveer (v117: 3)
UA = "Mozilla/5.0 (Linux; Android 15; Mobile) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36"

COMMON = [
 'import android.graphics.Bitmap;', 'import android.graphics.BitmapFactory;',
 'String ev(String k) { try { String v = magicText.evaluateString("{" + k + "}"); return v == null ? "" : v.trim(); } catch (Throwable e) { return ""; } }',
 'int num(String n) { try { return Integer.parseInt(ev("v=" + n)); } catch (Throwable e) { return 0; } }',
 'void si(String k, int v) { try { variableSetter.setInt(k, v); } catch (Throwable e) { } }',
 'void ss(String k, String v) { try { variableSetter.setString(k, v, 2); } catch (Throwable e) { } }',
 # v147: gallery se delete = Android usi folder mein chhupi '.trashed-<waqt>-<naam>' (30 din) — chhupi / trash wali kabhi tasveer nahi
 'boolean isImg(String n) { n = n.toLowerCase(); if (n.startsWith(".") || n.indexOf("trash") >= 0) return false; return n.endsWith(".jpg") || n.endsWith(".jpeg") || n.endsWith(".png") || n.endsWith(".webp"); }',
 'byte[] get(String u, int max, int[] gc) {',
 '  try {',
 '    java.net.HttpURLConnection h = (java.net.HttpURLConnection) new java.net.URL(u).openConnection();',
 '    h.setInstanceFollowRedirects(true); h.setConnectTimeout(15000); h.setReadTimeout(30000); h.setUseCaches(false);',
 '    h.setRequestProperty("User-Agent", "' + UA + '");',
 '    h.setRequestProperty("Accept", "*/*");',
 '    int c = h.getResponseCode(); gc[0] = c;',
 '    if (c != 200) { h.disconnect(); return null; }',
 '    java.io.InputStream in = h.getInputStream(); java.io.ByteArrayOutputStream bo = new java.io.ByteArrayOutputStream();',
 '    byte[] buf = new byte[16384]; int r; while ((r = in.read(buf)) > 0) { bo.write(buf, 0, r); if (bo.size() > max) { in.close(); h.disconnect(); gc[0] = -9; return null; } }',
 '    in.close(); h.disconnect(); return bo.toByteArray();',
 '  } catch (Throwable e) { gc[0] = -1; return null; }',
 '}',
]

# (1a) LNK: lv ct (clipboard / popup) -> Pinterest board ka RSS -> global wpU.
#   "a" = Pinterest link hai hi nahi (popup kholo) · "ok" · "p" = pin / search ka link · "x" = samajh nahi aaya · "z" = board khali / secret · "e" = jawab nahi (code wpR mein, minus)
LNK = '\n'.join(COMMON + [
 'try {',
 '  String s = ev("lv=ct");',
 '  java.util.regex.Matcher m = java.util.regex.Pattern.compile("(https?://)?([a-z0-9.-]*pinterest[.][a-z.]+|pin[.]it)/[^ \\n\\t\\"<>]*", java.util.regex.Pattern.CASE_INSENSITIVE).matcher(s);',
 '  if (!m.find()) return "a";',
 '  String cur = m.group().trim(); if (!cur.toLowerCase().startsWith("http")) cur = "https://" + cur;',
 '  for (int i = 0; i < 6; i++) {',
 '    java.net.URL uo = new java.net.URL(cur);',
 '    if (uo.getHost().toLowerCase().indexOf("pinterest.") >= 0 && uo.getPath().indexOf("url_shortener") < 0) break;',
 '    java.net.HttpURLConnection h = (java.net.HttpURLConnection) uo.openConnection();',
 '    h.setInstanceFollowRedirects(false); h.setConnectTimeout(15000); h.setReadTimeout(20000);',
 '    h.setRequestProperty("User-Agent", "' + UA + '");',
 '    int c = h.getResponseCode(); String loc = h.getHeaderField("Location"); h.disconnect();',
 '    if (c >= 300 && c < 400 && loc != null) { cur = new java.net.URL(uo, loc).toString(); continue; }',
 '    si("wpR", -c); return "e";',
 '  }',
 '  java.net.URL fu = new java.net.URL(cur);',
 '  if (fu.getHost().toLowerCase().indexOf("pinterest.") < 0) return "x";',
 '  String[] sg = fu.getPath().split("/"); java.util.ArrayList p = new java.util.ArrayList();',
 '  for (int i = 0; i < sg.length; i++) if (sg[i].length() > 0) p.add(sg[i]);',
 '  if (p.size() == 0) return "x";',
 '  String a0 = (String) p.get(0);',
 '  if (a0.equals("pin") || a0.equals("search") || a0.equals("ideas") || a0.equals("url_shortener") || a0.equals("today")) return "p";',
 '  String rss;',
 '  if (p.size() >= 2 && !((String) p.get(1)).equals("feed.rss") && !((String) p.get(1)).startsWith("_")) {',
 '    String b = (String) p.get(1); if (b.endsWith(".rss")) b = b.substring(0, b.length() - 4);',
 '    rss = "https://www.pinterest.com/" + a0 + "/" + b + ".rss";',
 '  } else rss = "https://www.pinterest.com/" + a0 + "/feed.rss";',
 '  int[] gc = new int[1]; byte[] bb = get(rss, 3000000, gc);',
 '  if (bb == null) { si("wpR", -gc[0]); return "e"; }',
 '  if (new String(bb, "UTF-8").indexOf("pinimg.com") < 0) return "z";',
 '  String[] ol = ev("v=wpU").split("\\n"); java.util.ArrayList L = new java.util.ArrayList();',   # v121: 5 tak boards (har line ek RSS), naya aakhir mein
 '  for (int i = 0; i < ol.length; i++) { String z = ol[i].trim(); if (z.length() > 20 && !z.equals(rss) && !L.contains(z)) L.add(z); }',
 '  L.add(rss); while (L.size() > 5) L.remove(0);',
 '  StringBuilder sb = new StringBuilder(); for (int i = 0; i < L.size(); i++) { if (i > 0) sb.append("\\n"); sb.append((String) L.get(i)); }',
 '  ss("wpU", sb.toString()); ss("wpT", "0"); si("wpB", L.size());',
 '  return "ok";',
 '} catch (Throwable e) { return "x"; }'])

# (1b) DL: board ka RSS -> nayi tasveerein folder mein. "n" = board nahi jura · "w" = abhi ghanta nahi hua · "e" (code wpR mein, minus) · "k" nayi aayin · "k0" koi nayi nahi
DL = '\n'.join(COMMON + [
 'String DIR = "' + DIR + '";',
 'int st = 1;',
 'try {',
 '  String U = ev("v=wpU"); if (U.length() < 20) return "n";',
 '  String[] UL = U.split("\\n");',   # v121: har line ek board ka RSS (5 tak)
 '  boolean force = ev("lv=wf").equals("1");',
 '  long now = System.currentTimeMillis() / 1000L;',
 '  long last = 0; try { last = Long.parseLong(ev("v=wpT")); } catch (Throwable e1) { last = 0; }',
 '  if (!force && now - last < 3000) return "w";',
 '  ss("wpT", "" + now);',
 '  st = 2;',
 '  java.util.ArrayList ids = new java.util.ArrayList();',
 '  java.util.ArrayList exs = new java.util.ArrayList();',
 '  int okB = 0, lastErr = 0, nb = 0;',
 '  java.util.regex.Pattern PI = java.util.regex.Pattern.compile("https://i[.]pinimg[.]com/[0-9a-z]+/([0-9a-f][0-9a-f]/[0-9a-f][0-9a-f]/[0-9a-f][0-9a-f]/[0-9a-f]+)[.](jpg|jpeg|png|webp|gif)");',
 '  for (int u = 0; u < UL.length; u++) {',
 '    String UU = UL[u].trim(); if (UU.length() < 20) continue; nb++;',
 '    int[] gc = new int[1]; byte[] b = get(UU, 3000000, gc);',
 '    if (b == null) { lastErr = gc[0]; continue; }',
 '    okB++;',
 '    java.util.regex.Matcher m = PI.matcher(new String(b, "UTF-8"));',
 '    while (m.find()) { String id = m.group(1); if (!ids.contains(id)) { ids.add(id); exs.add(m.group(2)); } }',
 '  }',
 '  si("wpB", nb);',
 '  if (okB == 0) { si("wpR", -lastErr); si("wpE", 2); return "e"; }',
 '  st = 3;',
 '  si("wpR", ids.size());',
 '  st = 4;',
 '  new java.io.File(DIR).mkdirs();',
 '  String seen = ev("v=wpSeen"); if (!seen.startsWith(",")) seen = ",";',
 '  int nw = 0;',
 '  for (int i = 0; i < ids.size() && nw < 15; i++) {',
 '    String id = (String) ids.get(i);',
 '    String ex = (String) exs.get(i);',
 '    String key = id.substring(id.lastIndexOf("/") + 1); if (key.length() > 16) key = key.substring(0, 16);',
 '    if (seen.indexOf("," + key + ",") >= 0) continue;',
 '    st = 5;',
 '    String[] tr = new String[] { "originals/" + id + "." + ex, "originals/" + id + ".jpg", "originals/" + id + ".png", "736x/" + id + "." + ex };',
 '    byte[] img = null; String okx = ex;',
 '    for (int t = 0; t < tr.length && img == null; t++) {',
 '      int[] g2 = new int[1]; img = get("https://i.pinimg.com/" + tr[t], 15000000, g2);',
 '      if (img != null) okx = tr[t].substring(tr[t].lastIndexOf(".") + 1);',
 '    }',
 '    if (img == null) continue;',
 '    seen = seen + key + ",";',
 '    BitmapFactory.Options o = new BitmapFactory.Options(); o.inJustDecodeBounds = true; BitmapFactory.decodeByteArray(img, 0, img.length, o);',
 '    if (o.outWidth < 400 || o.outHeight < 400) continue;',
 '    if (okx.equals("jpeg")) okx = "jpg";',
 '    if (okx.equals("gif")) okx = "jpg";',
 '    st = 6;',
 '    String fn = "p_" + System.currentTimeMillis() + "_" + key + "." + okx;',
 '    java.io.FileOutputStream fo = new java.io.FileOutputStream(new java.io.File(DIR, fn)); fo.write(img); fo.close();',
 '    nw++;',
 '  }',
 '  if (seen.length() > 6000) { seen = seen.substring(seen.length() - 6000); seen = seen.substring(seen.indexOf(",")); }',
 '  ss("wpSeen", seen);',
 '  st = 7;',
 '  java.io.File[] fs = new java.io.File(DIR).listFiles(); java.util.ArrayList own = new java.util.ArrayList(); int all = 0;',
 '  if (fs != null) for (int i = 0; i < fs.length; i++) { String n = fs[i].getName(); if (!isImg(n)) continue; all++; if (n.startsWith("p_")) own.add(n); }',
 '  java.util.Collections.sort(own);',
 '  int dl = 0; while (own.size() - dl > 100) { new java.io.File(DIR, (String) own.get(dl)).delete(); dl++; all--; }',
 '  si("wpC", all); si("wpN", num("wpN") + nw); si("wpE", 0);',
 '  return nw > 0 ? "k" : "k0";',
 '} catch (Throwable e) { si("wpE", st); return "e"; }'])

# (2) SET: folder ki agli tasveer -> lock + home. "ok" · "w" = 15 s mein dobara · "n" = folder khali · "b" = kharab tasveer (agli dafa agli) · "e"
SET = '\n'.join(COMMON + [
 'String DIR = "' + DIR + '";',
 'int st = 1;',
 'try {',
 '  long now = System.currentTimeMillis();',
 '  long lt = 0; try { lt = Long.parseLong(ev("v=wpLt")); } catch (Throwable e1) { lt = 0; }',
 '  if (now - lt < 3000 && now >= lt) return "w";',
 '  ss("wpLt", "" + now);',
 # v147 (malik: 'jo wallpaper gallery se delete kar diya jaye wo na lage'): abhi wali (wpI) ki file na rahi = foran agli, 2 ki ginti ka intezar nahi
 '  String cw0 = ev("v=wpI");',
 '  boolean gone = cw0.length() > 0 && !new java.io.File(DIR, cw0).isFile();',
 '  int kk = num("wpK") + 1;',
 '  if (kk < ' + str(EVERY) + ' && !gone) { si("wpK", kk); return "k"; }',
 '  si("wpK", kk); if (gone) si("wpG", num("wpG") + 1);',
 '  st = 2;',
 '  java.io.File[] fs = new java.io.File(DIR).listFiles();',
 '  java.util.ArrayList nm = new java.util.ArrayList();',
 '  if (fs != null) for (int i = 0; i < fs.length; i++) { if (fs[i].isFile() && isImg(fs[i].getName()) && fs[i].length() > 20000) nm.add(fs[i].getName()); }',
 '  si("wpC", nm.size());',
 '  if (nm.size() == 0) return "n";',
 '  java.util.Collections.sort(nm);',
 '  String last = ev("v=wpI");',
 '  String pick = null;',
 # v121 (malik: 'new wallpaper nahi aa rahi · yaad nahi rakhta pehla konsa tha'): wpSh = jo tasveerein lag chuki (",naam,"). Pehle WO jo kabhi nahi lagi —
 #   un mein sab se NAYI file (lastModified) pehle (abhi download hui = foran). Sab lag chukin = list saaf, phir naam ki tarteeb (wpI ke baad wali).
 '  String sh = ev("v=wpSh"); if (!sh.startsWith(",")) sh = ",";',
 '  StringBuilder kp = new StringBuilder(",");',
 '  long best = -1; int unseen = 0;',
 '  for (int i = 0; i < fs.length; i++) {',
 '    String n = fs[i].getName(); if (!nm.contains(n)) continue;',
 '    if (sh.indexOf("," + n + ",") >= 0) { kp.append(n).append(","); continue; }',
 '    unseen++; long lm = fs[i].lastModified(); if (lm > best) { best = lm; pick = n; }',
 '  }',
 '  if (pick == null) {',
 '    kp = new StringBuilder(",");',
 '    for (int i = 0; i < nm.size(); i++) { String n = (String) nm.get(i); if (n.compareTo(last) > 0) { pick = n; break; } }',
 '    if (pick == null) pick = (String) nm.get(0);',
 '  } else unseen--;',
 '  kp.append(pick).append(",");',
 '  ss("wpSh", kp.toString()); si("wpH", unseen);',
 '  ss("wpI", pick);',
 '  st = 3;',
 '  String path = DIR + "/" + pick;',
 '  BitmapFactory.Options o = new BitmapFactory.Options(); o.inJustDecodeBounds = true; BitmapFactory.decodeFile(path, o);',
 '  int w = o.outWidth;',
 '  int h = o.outHeight;',
 '  if (w <= 0 || h <= 0) { si("wpX", 3); return "b"; }',
 '  android.view.WindowManager wm = (android.view.WindowManager) appContext.getSystemService("window");',
 '  android.util.DisplayMetrics dm = new android.util.DisplayMetrics(); wm.getDefaultDisplay().getRealMetrics(dm);',
 '  int W = Math.min(dm.widthPixels, dm.heightPixels);',
 '  int H = Math.max(dm.widthPixels, dm.heightPixels);',
 '  if (W < 300 || H < 300) { W = 1080; H = 2400; }',
 '  int sm = 1; while (w / (sm * 2) >= W && h / (sm * 2) >= H) sm = sm * 2;',
 '  BitmapFactory.Options o2 = new BitmapFactory.Options(); o2.inSampleSize = sm;',
 '  Bitmap bm = BitmapFactory.decodeFile(path, o2);',
 '  if (bm == null) { si("wpX", 4); return "b"; }',
 '  st = 5;',
 '  int bw = bm.getWidth();',
 '  int bh = bm.getHeight();',
 '  double r = (double) W / (double) H;',
 '  int cw = bw;',
 '  int ch = bh;',
 '  if ((double) bw / (double) bh > r) cw = (int) Math.round(bh * r); else ch = (int) Math.round(bw / r);',
 '  if (cw < 1) cw = 1; if (ch < 1) ch = 1; if (cw > bw) cw = bw; if (ch > bh) ch = bh;',
 '  Bitmap cr = Bitmap.createBitmap(bm, (bw - cw) / 2, (bh - ch) / 2, cw, ch);',
 '  Bitmap fin = (cw > W) ? Bitmap.createScaledBitmap(cr, W, H, true) : cr;',
 '  st = 6;',
 '  android.app.WallpaperManager wpm = android.app.WallpaperManager.getInstance(appContext);',
 '  int a = 0;',
 '  int b = 0;',
 '  try { a = wpm.setBitmap(fin, null, true, 1); } catch (Throwable e2) { a = -1; }',
 '  st = 7;',
 '  try { b = wpm.setBitmap(fin, null, true, 2); } catch (Throwable e3) { b = -1; }',
 '  si("wpY", a); si("wpZ", b);',
 '  if (a <= 0 && b <= 0) { si("wpX", 8); return "x"; }',
 '  si("wpK", 0); si("wpS", num("wpS") + 1); si("wpX", 0);',
 '  return "ok";',
 '} catch (Throwable e) { si("wpX", st); return "e"; }'])

for _n, _j in (('LNK', LNK), ('DL', DL), ('SET', SET)):
    assert not re.search(r'\{(?![\s"])', _j), (_n, 'magic text jaisa {')

def sv(n, v): return {"m_classType": "SetVariableAction", "m_SIGUID": 0, "m_variable": {"m_name": n, "m_type": 2, "isLocalVar": True}, "m_newStringValue": v}
def streq(n, v): return {"m_classType": "MacroDroidVariableConstraint", "m_SIGUID": 0, "m_variable": {"m_name": n, "m_type": 2, "isLocalVar": True}, "m_stringValue": v, "m_stringComparisonType": 0, "m_stringEqual": True}
def toast(t): return {"m_classType": "ToastAction", "m_SIGUID": 0, "m_messageText": t, "m_duration": 2, "m_position": 1, "m_backgroundColor": -14606047, "m_textColor": -1, "useTextOnly": True, "cancelPrevious": True}
PROMPT = {"m_classType": "SetVariableAction", "m_SIGUID": 0, "m_variable": {"m_name": "ct", "m_type": 2, "isLocalVar": True}, "m_userPrompt": True,
          "m_userPromptTitle": "🖼 Pinterest board ka link", "m_userPromptMessage": "Pinterest mein apna board kholein -> Share -> Copy link -> yahan paste karein. Board badalna ho to naye board ka link.",
          "m_userPromptShowCancel": True, "m_userPromptStopAfterCancel": False, "m_userPromptEmptyAtStart": True}

dl_acts = [
    iff([trig(T1, "Regular Interval")]),
      sv("wf", "0"), java(DL, "dr", True),
    ELSE,
      expr("oA", "{v=sbAsk}", True), expr("oS", "{v=shAsk}", True),
      expr("sbAsk", NOW + "+100"), expr("shAsk", NOW + "+100"),      # popup ke dauran raat-band / sehat lock Home na karein
      sv("lr", ""), sv("ct", ""),
      {"m_classType": "UpdateClipboardAction", "m_SIGUID": 0},
      sv("ct", "{clipboard}"),
      java(LNK, "lr", True),
      iff([streq("lr", "a")]),
        PROMPT,
        iff([strne("ct", "", True)]), java(LNK, "lr", True), ELSE, sv("lr", "c"), END,
      END,
      expr("sbAsk", "{lv=oA}"), expr("shAsk", "{lv=oS}"),            # chhoot khatam (cancel par bhi)
      iff([streq("lr", "a")]), toast("❌ Yeh Pinterest ka link nahi — Pinterest mein board kholein -> Share -> Copy link"), END,
      iff([streq("lr", "p")]), toast("❌ Yeh ek pin ka link hai — poore BOARD ka link copy karein (board kholein -> Share)"), END,
      iff([streq("lr", "x")]), toast("❌ Board ka link samajh nahi aaya — dobara Copy link kar ke try karein"), END,
      iff([streq("lr", "z")]), toast("⚠️ Board khali hai ya Secret — board Public karein aur us mein tasveerein Save karein"), END,
      iff([streq("lr", "e")]), toast("⚠️ Pinterest ne jawab nahi diya — thori der baad dobara (net check karein)"), END,
      iff([streq("lr", "ok")]),
        toast("✅ Board jur gaya (5 tak jur sakte hain) — tasveerein aa rahi hain…"),
        sv("wf", "1"), java(DL, "dr", True),
        iff([streq("dr", "k")]), toast("🖼 Tasveerein aa gayin — phone band kar ke kholein, nayi tasveer lagi hogi"), END,
        iff([streq("dr", "e")]), toast("⚠️ Tasveerein abhi nahi aayin — har ghante khud koshish hogi"), END,
      END,
    END,
]
WP1 = {"macroExportVersion": 1, "macro": {
    "m_name": "🖼 Wallpaper · Pinterest se",
    "m_description": "Har ghante (Wi-Fi ya data) aap ke Pinterest boards (5 tak) ki nayi tasveerein phone ke folder Pictures/NT Wallpapers mein (100 tak, purani khud hat-ti). Board jorna: Pinterest board -> Share -> Copy link -> 👆 Kinare ki patti -> 🖼 Wallpaper board jorein. Link sirf phone mein. AI nahi.",
    "m_enabled": True, "m_completed": True, "m_GUID": 0, "aiGenerated": 1, "m_category": "Claude",
    "localVariables": [lvar("oA"), lvar("oS"), lvar("ct", 2), lvar("lr", 2), lvar("wf", 2), lvar("dr", 2)],
    "m_triggerList": [{"m_classType": "RegularIntervalTrigger", "m_SIGUID": T1, "m_seconds": 3600, "m_useAlarm": False},
                      {"m_classType": "ShortcutTrigger", "m_SIGUID": T2}],
    "m_actionList": dl_acts, "m_constraintList": []},
    "globalVariables": [var("sbAsk"), var("shAsk"), var("wpU", 2), var("wpT", 2), var("wpSeen", 2), var("wpN"), var("wpR"), var("wpE"), var("wpC"), var("wpB")],
    "userIcons": None}

WP2 = {"macroExportVersion": 1, "macro": {
    "m_name": "🖼 Wallpaper · har dafa nayi",
    "m_description": "Har 2 dafa phone kholne ke baad (2nd dafa screen band hone par) Pictures/NT Wallpapers folder ki agli tasveer lock screen + home screen par — pehle wo jo kabhi nahi lagi (nayi download sab se pehle), sab lag jayein to phir se. Gallery se delete ki hui tasveer kabhi nahi lagti; abhi wali delete ho to agli dafa foran nayi. Folder khali = kuch nahi. AI nahi.",
    "m_enabled": True, "m_completed": True, "m_GUID": 0, "aiGenerated": 1, "m_category": "Claude",
    "localVariables": [lvar("sr", 2)],
    "m_triggerList": [{"m_classType": "ScreenOnOffTrigger", "m_SIGUID": T3, "m_screenOn": False}],
    "m_actionList": [java(SET, "sr", True)], "m_constraintList": []},
    "globalVariables": [var("wpI", 2), var("wpLt", 2), var("wpC"), var("wpS"), var("wpX"), var("wpK"), var("wpY"), var("wpZ"), var("wpSh", 2), var("wpH"), var("wpG")],
    "userIcons": None}

if __name__ == '__main__':
    json.dump(WP1, open(os.path.join(D, 'wp1.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
    json.dump(WP2, open(os.path.join(D, 'wp2.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
    print('wallpaper ok', len(dl_acts), len(LNK), len(DL), len(SET))
