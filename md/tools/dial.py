# 📞 Call (malik 29 Nov 2026: 'jaldi call + meri call history attach kar do to main isi ko use kar liya karun · WhatsApp calls bhi (history mein pari hain) ·
#   iPhone mein WhatsApp call lagti hai, koi tareeqa hoga · dialer jaise number likh kar bhi · screen bari ho · side bar / tile mein bhi' + OK)
#   Quick Settings tile 5 / shortcut / 👆 Kinare ki patti -> poori chaurai ki list:
#     ✍️ Number likh kar · 📌 pakke log · aakhri 25 calls (📞 Call diary ki file NT Awaz/Calls/Calls <saal-mahina>.csv se — SIM + WhatsApp 🟢) · 📌 pakka karein / hatayein.
#   Tap: SIM line (saved) = seedhi call (MakeCallAction) · WhatsApp line (saved) = seedhi WhatsApp voice call (contact ki 'vnd.com.whatsapp.voip.call' line, VIEW) —
#     wo line na mile to chat khulti hai · unsaved / likha number = sawal 📞 SIM call · 💬 WhatsApp · 📇 Save.
#   Globals (SIRF phone mein; md/ PUBLIC — naam / number yahan KABHI nahi): dlP pakke (kind TAB num TAB naam) · dlM list ka naqsha · dlN / dlW / dlS chuna number ·
#     hindse report ke liye: dlC (kitni dafa khula) · dlR (list mein lines) · dlE (ghalti ka qadam 0 = nahi).
#   Popup ke dauran sbAsk / shAsk = abhi + 100, baad mein purani qeemat. AI nahi. Phone par azmaya nahi (OxygenOS par WhatsApp voip line, MakeCall ki ijazat).
import json, os, re
from cb import iff, END, expr, lvar, var, NOW, strne
from wasite import streq, toast, tile, sv, java
from calls import DIR
D = os.path.dirname(os.path.abspath(__file__))
T1, T2 = 112233445571001, 112233445571002
MAXR, MAXP = 25, 8

HELP = r'''String ev(String k) { String s = magicText.evaluateString("{" + k + "}"); return s == null ? "" : s; }
String dg(String s) { return s == null ? "" : s.replaceAll("[^0-9]", ""); }
String tail(String d) { return d.length() > 10 ? d.substring(d.length() - 10) : d; }
String intl(String d) { if (d.startsWith("00")) return d.substring(2); if (d.startsWith("0") && d.length() == 11) return "92" + d.substring(1); if (d.length() == 10 && d.startsWith("3")) return "92" + d; return d; }
int num(String k) { try { return Integer.parseInt(ev(k).trim()); } catch (Throwable e) { return 0; } }
String wachat(String w) {
  String[] pk = new String[2]; pk[0] = "com.whatsapp"; pk[1] = "com.whatsapp.w4b";
  for (int i = 0; i < 2; i++) {
    try {
      android.content.Intent it = new android.content.Intent("android.intent.action.VIEW", android.net.Uri.parse("https://api.whatsapp.com/send?phone=" + w));
      it.setPackage(pk[i]); it.addFlags(268435456); appContext.startActivity(it); return "w";
    } catch (Throwable e) { }
  }
  return "x";
}
String fin(String r) { try { variableSetter.setInt("dlA", (int) r.charAt(0)); } catch (Throwable e) { } return r; }
String simcall(String n) {
  int ok = -1;
  try { ok = appContext.checkSelfPermission("android.permission.CALL_PHONE"); } catch (Throwable e) { }
  try { variableSetter.setInt("dlQ", ok == 0 ? 1 : 0); } catch (Throwable e) { }
  String u = "tel:" + android.net.Uri.encode(n);
  if (ok == 0) {
    try {
      android.content.Intent it = new android.content.Intent("android.intent.action.CALL", android.net.Uri.parse(u));
      it.addFlags(268435456); appContext.startActivity(it); return "k";
    } catch (Throwable e) { }
    return "t";
  }
  try {
    android.content.Intent it = new android.content.Intent("android.intent.action.DIAL", android.net.Uri.parse(u));
    it.addFlags(268435456); appContext.startActivity(it); return "d";
  } catch (Throwable e) { }
  return "t";
}
String wacall(String d, String name) {
  long id = -1; int seenV = 0; String mt = "vnd.android.cursor.item/vnd.com.whatsapp.voip.call";
  try {
    String[] cols = new String[3]; cols[0] = "_id"; cols[1] = "data1"; cols[2] = "display_name";
    String[] args = new String[1]; args[0] = mt;
    android.database.Cursor c = appContext.getContentResolver().query(android.provider.ContactsContract.Data.CONTENT_URI, cols, "mimetype=?", args, null);
    if (c != null) {
      String want = d.length() >= 7 ? tail(intl(d)) : "";
      while (c.moveToNext()) {
        seenV++;
        String d1 = dg(c.getString(1)); String dn = c.getString(2);
        boolean hit = want.length() > 0 ? (d1.length() >= 7 && tail(d1).equals(want)) : (name.length() > 0 && dn != null && dn.trim().equalsIgnoreCase(name));
        if (hit) { id = c.getLong(0); break; }
      }
      c.close();
    }
  } catch (Throwable e1) { seenV = -1; }
  try { variableSetter.setInt("dlV", id >= 0 ? 1000 + seenV : seenV); } catch (Throwable e) { }
  if (id >= 0) {
    try {
      android.content.Intent it = new android.content.Intent("android.intent.action.VIEW");
      it.setDataAndType(android.net.Uri.parse("content://com.android.contacts/data/" + id), mt);
      it.setPackage("com.whatsapp"); it.addFlags(268435456); appContext.startActivity(it);
      return "k";
    } catch (Throwable e2) { }
  }
  return "";
}
String dialn(String numS) { String d = dg(numS); return numS.trim().startsWith("+") ? "+" + d : ((d.length() == 10 && d.startsWith("3")) ? "0" + d : d); }
String wanum(String name) {
  if (name == null || name.trim().length() == 0) return "";
  try {
    String[] cols = new String[3]; cols[0] = "_id"; cols[1] = "data1"; cols[2] = "display_name";
    String[] args = new String[1]; args[0] = "vnd.android.cursor.item/vnd.com.whatsapp.voip.call";
    android.database.Cursor c = appContext.getContentResolver().query(android.provider.ContactsContract.Data.CONTENT_URI, cols, "mimetype=?", args, null);
    String out = "";
    if (c != null) {
      while (c.moveToNext()) {
        String dn = c.getString(2); String d1 = dg(c.getString(1));
        if (dn != null && dn.trim().equalsIgnoreCase(name.trim()) && d1.length() >= 7) { out = d1; break; }
      }
      c.close();
    }
    return out;
  } catch (Throwable e) { return ""; }
}
void pick(String numS, String name) {
  String d = dg(numS);
  variableSetter.setString("dlN", dialn(numS), 2);
  variableSetter.setString("dlW", intl(d), 2);
  variableSetter.setString("dlS", name.length() > 0 ? name : numS.trim(), 2);
}
'''

LST = HELP + r'''int st = 1;
try {
  variableSetter.setInt("dlC", num("v=dlC") + 1);
  String md = ev("lv=md").trim();
  String Q = String.valueOf((char) 34), LB = String.valueOf((char) 123), RB = String.valueOf((char) 125), TB = String.valueOf((char) 9), NL = String.valueOf((char) 10);
  StringBuilder js = new StringBuilder(LB); StringBuilder mp = new StringBuilder();
  java.util.HashSet seen = new java.util.HashSet();
  if (!md.equals("p")) js.append(Q + "a0" + Q + ":" + Q + "🔍 Contact dhoondein (naam likh kar)" + Q + "," + Q + "a1" + Q + ":" + Q + "✍️ Number likh kar call / WhatsApp" + Q + ",");
  st = 2;
  String[] pl = ev("v=dlP").split(NL); int np = 0;
  for (int i = 0; i < pl.length && np < __MAXP__; i++) {
    String[] f = pl[i].split(TB, -1); if (f.length < 3) continue;
    np++; String key = "b" + (np < 10 ? "0" : "") + np;
    String lab = "📌 " + (f[2].length() > 0 ? f[2] : f[1]) + (f[0].equals("w") ? "  🟢" : "");
    js.append(Q + key + Q + ":" + Q + lab.replace(Q, "") + Q + ",");
    mp.append(key + TB + f[0] + TB + f[1] + TB + f[2] + NL);
    String d0 = dg(f[1]);
    seen.add(f[0] + (d0.length() >= 7 ? tail(intl(d0)) : f[2].toLowerCase()));
  }
  st = 3;
  java.util.ArrayList rows = new java.util.ArrayList();
  java.text.SimpleDateFormat fm = new java.text.SimpleDateFormat("yyyy-MM");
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
      if (c.length >= 6) rows.add(c);
    }
    br.close();
  }
  st = 4;
  java.text.SimpleDateFormat pf = new java.text.SimpleDateFormat("dd-MM-yyyy hh:mm a", java.util.Locale.ENGLISH);
  long now = System.currentTimeMillis(); int n = 0;
  for (int i = rows.size() - 1; i >= 0 && n < __MAXR__; i--) {
    String[] c = (String[]) rows.get(i);
    String q = c[2]; boolean wa = q.startsWith("WA");
    String nm = c[3].trim(), numS = c[5].trim(), d = dg(numS);
    boolean isNum = dg(nm).length() >= 7 && nm.replaceAll("[0-9+() -]", "").length() == 0;
    String name = isNum ? "" : nm;
    if (name.equals("Chhupa number")) continue;
    if (d.length() < 7 && name.length() == 0) continue;
    String sk = (wa ? "w" : "s") + (d.length() >= 7 ? tail(intl(d)) : name.toLowerCase());
    if (seen.contains(sk)) continue;
    seen.add(sk); n++;
    String ar = q.indexOf("Missed") >= 0 ? "✕" : (q.indexOf("Aayi") >= 0 ? "↙" : (q.indexOf("Gayi") >= 0 ? "↗" : "•"));
    String ago = "";
    try {
      long df = (now - pf.parse(c[0] + " " + c[1]).getTime()) / 60000L;
      ago = df < 1 ? "abhi" : (df < 60 ? df + " min" : (df < 1440 ? (df / 60) + " gh" : (df / 1440) + " din"));
    } catch (Throwable e1) { }
    String key = "c" + (n < 10 ? "0" : "") + n;
    String lab = ar + " " + (name.length() > 0 ? name : nm) + (wa ? "  🟢" : "") + (ago.length() > 0 ? "   · " + ago : "");
    js.append(Q + key + Q + ":" + Q + lab.replace(Q, "").replace("\\", "") + Q + ",");
    mp.append(key + TB + (wa ? "w" : "s") + TB + numS.replace(TB, " ") + TB + name.replace(TB, " ") + NL);
  }
  st = 5;
  if (!md.equals("p")) js.append(Q + "y1" + Q + ":" + Q + "📌 Kisi ko upar pakka karein / hatayein" + Q + ",");
  js.append(Q + "z" + Q + ":" + Q + "✕ Band" + Q).append(RB);
  variableSetter.setString("dlM", mp.toString(), 2);
  variableSetter.setInt("dlR", n + np); variableSetter.setInt("dlE", 0);
  return js.toString();
} catch (Throwable e) { try { variableSetter.setInt("dlE", st); } catch (Throwable e9) { } return ""; }'''.replace('__DIR__', DIR).replace('__MAXR__', str(MAXR)).replace('__MAXP__', str(MAXP))

# nateeja: c kuch nahi · k WhatsApp call lag gayi · w chat khuli · t SIM call lagao · q sawal (unsaved) · x nahi ho saka · p pakka · u pakke se hata · f pakke poore
ACT = HELP + r'''try {
  String k = ev("lv=rk").trim(), md = ev("lv=md").trim();
  if (k.length() == 0 || k.equals("z") || k.equals("y1") || k.equals("a0") || k.equals("a1")) return "c";
  String TB = String.valueOf((char) 9), NL = String.valueOf((char) 10);
  String[] ml = ev("v=dlM").split(NL); String[] f = null;
  for (int i = 0; i < ml.length; i++) { if (ml[i].startsWith(k + TB)) { f = ml[i].split(TB, -1); break; } }
  if (f == null || f.length < 4) return "c";
  String kind = f[1], numS = f[2], name = f[3], d = dg(numS);
  if (md.equals("p")) {
    String me = kind + (d.length() >= 7 ? tail(intl(d)) : name.toLowerCase());
    String[] pl = ev("v=dlP").split(NL); StringBuilder o = new StringBuilder(); boolean had = false; int cnt = 0;
    for (int i = 0; i < pl.length; i++) {
      String[] p = pl[i].split(TB, -1); if (p.length < 3) continue;
      String pd = dg(p[1]);
      String pk = p[0] + (pd.length() >= 7 ? tail(intl(pd)) : p[2].toLowerCase());
      if (pk.equals(me)) { had = true; continue; }
      o.append(pl[i]).append(NL); cnt++;
    }
    if (!had) { if (cnt >= __MAXP__) return "f"; o.append(kind + TB + numS + TB + name + NL); }
    variableSetter.setString("dlP", o.toString(), 2);
    return had ? "u" : "p";
  }
  pick(numS, name);
  if (md.equals("s")) return fin("o");
  if (kind.equals("w")) {
    if (d.length() >= 7) return fin(wachat(intl(d)));
    String wn = wanum(name);
    if (wn.length() >= 7) return fin(wachat(wn));
    return fin("x");
  }
  if (d.length() < 7) return fin("x");
  if (name.length() == 0) return fin("q");
  return fin("o");
} catch (Throwable e) { try { variableSetter.setInt("dlE", 7); } catch (Throwable e9) { } return "x"; }'''.replace('__MAXP__', str(MAXP))

NRM = HELP + r'''try {
  String s = ev("lv=nu").trim(); String d = dg(s);
  if (d.length() < 7) return s.length() == 0 ? "c" : "x";
  pick(s, "");
  return "q";
} catch (Throwable e) { return "x"; }'''

QA = HELP + r'''try {
  String k = ev("lv=rk").trim();
  if (k.equals("q1")) return fin(simcall(ev("v=dlN").trim()));
  if (k.equals("q4") || k.equals("q15")) { String r = wacall(dg(ev("v=dlW")), ""); return fin(r.length() > 0 ? r : wachat(ev("v=dlW").trim())); }
  if (k.equals("q2")) return fin(wachat(ev("v=dlW").trim()));
  if (k.equals("q3")) {
    android.content.Intent it = new android.content.Intent("android.intent.action.INSERT");
    it.setType("vnd.android.cursor.dir/raw_contact");
    it.putExtra("phone", "+" + ev("v=dlW").trim());
    it.putExtra("finishActivityOnSaveCompleted", true);
    it.addFlags(268435456); appContext.startActivity(it);
    return "s";
  }
  return "c";
} catch (Throwable e) { return "x"; }'''

# contact search: naam ka tukda -> phone ke contacts (25 tak) -> dict d01.. + naqsha dlM. "" = koi nahi mila.
SRCH = HELP + r'''try {
  String q = ev("lv=nu").trim(); if (q.length() == 0) return "";
  String Q = String.valueOf((char) 34), LB = String.valueOf((char) 123), RB = String.valueOf((char) 125), TB = String.valueOf((char) 9), NL = String.valueOf((char) 10);
  String[] cols = new String[2]; cols[0] = "display_name"; cols[1] = "data1";
  String[] args = new String[2]; args[0] = "%" + q + "%"; args[1] = "%" + dg(q) + "%";
  String sel = dg(q).length() >= 3 ? "display_name LIKE ? OR replace(replace(data1,' ',''),'-','') LIKE ?" : "display_name LIKE ?";
  if (dg(q).length() < 3) { String[] a1 = new String[1]; a1[0] = args[0]; args = a1; }
  android.database.Cursor c = appContext.getContentResolver().query(android.provider.ContactsContract.CommonDataKinds.Phone.CONTENT_URI, cols, sel, args, "display_name COLLATE NOCASE");
  StringBuilder js = new StringBuilder(LB); StringBuilder mp = new StringBuilder(); java.util.HashSet seen = new java.util.HashSet(); int n = 0;
  if (c != null) {
    while (c.moveToNext() && n < 25) {
      String nm = c.getString(0); String nu = c.getString(1); if (nm == null) nm = ""; if (nu == null) continue;
      String d = dg(nu); if (d.length() < 7) continue;
      String sk = tail(intl(d)); if (seen.contains(sk)) continue; seen.add(sk); n++;
      String key = "d" + (n < 10 ? "0" : "") + n;
      js.append(Q + key + Q + ":" + Q + (nm + "   · " + nu).replace(Q, "").replace("\\", "") + Q + ",");
      mp.append(key + TB + "s" + TB + nu.replace(TB, " ") + TB + nm.replace(TB, " ") + NL);
    }
    c.close();
  }
  variableSetter.setInt("dlF", n);
  if (n == 0) return "";
  js.append(Q + "z" + Q + ":" + Q + "✕ Band" + Q).append(RB);
  variableSetter.setString("dlM", mp.toString(), 2);
  return js.toString();
} catch (Throwable e) { try { variableSetter.setInt("dlF", -1); } catch (Throwable e9) { } return ""; }'''

for _j in (LST, ACT, NRM, QA, SRCH):
    _bad = [m.start() for m in re.finditer(r'\{(?![\s"])', _j)]
    assert not _bad, ('magic text jaisa {', [_j[i:i + 24] for i in _bad])

INK = -15658735
def dlg(dic, msg): return {"m_classType": "SelectionDialogAction", "m_SIGUID": 0, "option": 1, "dictionaryVarName": dic, "message": msg,
                           "htmlFormat": True, "textColor": INK, "bgColor": -1, "buttonStyle": 3, "dialogWidthPercent": 100,
                           "saveKeyVariable": {"variableName": "rk"}, "preventBackButtonClose": False, "continueMacroOnBackPress": True,
                           "showDictionaryKeys": False, "hasDefault": False}
def parse(src, dic): return {"m_classType": "JsonParseAction", "m_SIGUID": 0, "stringVarName": src, "dictionaryVarName": dic, "parseColors": False}
HEAD = "<b><big>📞 Call</big></b><br><small>Naam par tap = 📞 SIM / 🟢 WhatsApp chunein · 🟢 wali line = WhatsApp chat</small>"
QJ = json.dumps({"q1": "📞 SIM call", "q2": "💬 WhatsApp chat", "q3": "📇 Save karein", "q4": "🟢 WhatsApp call", "z": "✕ Band"}, ensure_ascii=False)
SJ = json.dumps({"q1": "📞 SIM call", "q15": "🟢 WhatsApp call", "q2": "💬 WhatsApp chat", "z": "✕ Band"}, ensure_ascii=False)
CALL = {"m_classType": "MakeCallAction", "m_SIGUID": 0, "m_number": "{v=dlN}", "slotId": -1}

acts = [
    expr("oA", "{v=sbAsk}", True), expr("oS", "{v=shAsk}", True),
    expr("sbAsk", NOW + "+100"), expr("shAsk", NOW + "+100"),
    sv("rk", ""), sv("a1", ""), sv("md", "c"), sv("rr", ""),
    java(LST, "rj"),
    iff([strne("rj", "", True)]),
      parse("rj", "ra"),
      dlg("ra", HEAD),
    END,
    sv("a1", "{lv=rk}"),
    iff([streq("a1", "y1", True)]),
      sv("md", "p"), sv("rk", ""),
      java(LST, "rj"),
      iff([strne("rj", "", True)]),
        parse("rj", "rb"),
        dlg("rb", "<b>📌 Kis ko upar pakka karna hai?</b><br><small>📌 wale par tap = pakke se hat jayega</small>"),
      END,
    END,
    iff([streq("a1", "a0", True)]),
      sv("nu", ""), sv("rk", ""),
      {"m_classType": "SetVariableAction", "m_SIGUID": 0, "m_variable": {"m_name": "nu", "m_type": 2, "isLocalVar": True}, "m_userPrompt": True,
       "m_userPromptTitle": "🔍 Contact", "m_userPromptMessage": "Naam ka koi hissa likhein (ya number ke kuch hindse).",
       "m_userPromptShowCancel": True, "m_userPromptStopAfterCancel": False, "m_userPromptEmptyAtStart": True},
      iff([strne("nu", "", True)]),
        java(SRCH, "rj"),
        iff([strne("rj", "", True)]),
          parse("rj", "rd"),
          dlg("rd", "<b><big>🔍 {lv=nu}</big></b><br><small>Naam par tap karein</small>"),
          sv("md", "s"),
          java(ACT, "rr"),
        {"m_classType": "ElseAction", "m_SIGUID": 0},
          sv("rr", "n"),
        END,
      END,
    END,
    iff([streq("a1", "a1", True)]),
      sv("nu", ""),
      {"m_classType": "SetVariableAction", "m_SIGUID": 0, "m_variable": {"m_name": "nu", "m_type": 2, "isLocalVar": True}, "m_userPrompt": True,
       "m_userPromptTitle": "📞 Number", "m_userPromptMessage": "Number likhein ya paste karein (0300… / +92… / bahar ka +966…).",
       "m_userPromptShowCancel": True, "m_userPromptStopAfterCancel": False, "m_userPromptEmptyAtStart": True},
      java(NRM, "rr"),
    END,
    iff([strne("a1", "a0", True), strne("a1", "a1", True), strne("a1", "", True), strne("a1", "z", True)]),
      java(ACT, "rr"),
    END,
    iff([streq("rr", "q", True)]),
      sv("rk", ""), sv("rj", QJ),
      parse("rj", "rc"),
      dlg("rc", "<b><big>{v=dlS}</big></b>"),
      java(QA, "rr"),
    END,
    iff([streq("rr", "o", True)]),
      sv("rk", ""), sv("rj", SJ),
      parse("rj", "re"),
      dlg("re", "<b><big>{v=dlS}</big></b>"),
      java(QA, "rr"),
    END,
    expr("sbAsk", "{lv=oA}"), expr("shAsk", "{lv=oS}"),
    iff([streq("rr", "t", True)]), CALL, END,
    iff([streq("rr", "d", True)]), toast("📞 Dialer khul gaya — hara button dabayein (MacroDroid ko Phone ki ijazat nahi)"), END,
    iff([streq("rr", "n", True)]), toast("🔍 Koi contact nahi mila"), END,
    iff([streq("rr", "x", True)]), toast("⚠️ Nahi ho saka — number / contact nahi mila"), END,
    iff([streq("rr", "p", True)]), toast("📌 Pakka ho gaya"), END,
    iff([streq("rr", "u", True)]), toast("Pakke se hat gaya"), END,
    iff([streq("rr", "f", True)]), toast("⚠️ %d pakke ho gaye — pehle koi hatayein" % MAXP), END,
]
DIC = lambda n: {"m_name": n, "m_type": 4, "isLocalVar": True, "m_stringValue": ""}
GV = [var("dlP", 2), var("dlM", 2), var("dlN", 2), var("dlW", 2), var("dlS", 2), var("dlC"), var("dlR"), var("dlE"), var("dlA"), var("dlQ"), var("dlV"), var("dlF"), var("sbAsk"), var("shAsk")]
DL = {"macroExportVersion": 1, "macro": {
    "m_name": "📞 Call",
    "m_description": "Tile 5 / shortcut / kinare ki patti: pakke log + aakhri %d calls (SIM + WhatsApp, Call diary ki file se) — tap = seedhi call; number likh kar call / WhatsApp / save. Sab sirf phone mein. AI nahi." % MAXR,
    "m_enabled": True, "m_completed": True, "m_GUID": 0, "aiGenerated": 1, "m_category": "Claude",
    "localVariables": [lvar("oA"), lvar("oS"), lvar("rk", 2), lvar("a1", 2), lvar("md", 2), lvar("rr", 2), lvar("rj", 2), lvar("nu", 2), DIC("ra"), DIC("rb"), DIC("rc"), DIC("rd"), DIC("re")],
    "m_triggerList": [tile(T1, 4, "📞 Call", "Call list"), {"m_classType": "ShortcutTrigger", "m_SIGUID": T2}],
    "m_actionList": acts, "m_constraintList": []},
    "globalVariables": GV, "userIcons": None}
if __name__ == '__main__':
    json.dump(DL, open(os.path.join(D, 'dial.json'), 'w'), ensure_ascii=False, separators=(',', ':')); print('dial ok', len(acts), len(LST), len(ACT))
