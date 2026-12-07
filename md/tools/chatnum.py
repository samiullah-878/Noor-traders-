# 📋 Chat ka number (md pkg v111, 6 Dec 2026) (malik: 'apne mobile ke WhatsApp ke number automatic copy' -> 1 + 3, plan OK)
#   👆 Kinare ki patti ki list ka '📋 Is chat ka number copy' (ya home shortcut): WhatsApp mein jo chat khuli hai us ka number copy + 📋 Clipboard list mein.
#   Kaise: 1 s ruk (patti ki list band ho) -> ReadScreenContents (accessibility) -> JsonOutput -> Java CHJ: screen ki pehli 12 likhaiyon mein
#     (a) jo khud number ho (unsaved chat ka title) = wohi · (b) jo phone ke kisi contact ka POORA naam ho = us ke number.
#     Ek number = seedha copy + toast (naam + number — malik dekh le kis ka hai). Kai number (ek naam ke do log / do number) = chhoti list, malik chune.
#     WhatsApp ki chats wali list (Chats + Updates / Calls nazar aayein) = 'pehle chat kholein' — andaze se kisi aur ka number KABHI nahi.
#   Number SIRF phone mein (clipboard + cpL; chJ list ke baad khali). md/ PUBLIC — yahan koi number nahi. Hindse report ke liye: chN (kitni dafa) ·
#     chR (1 copy · 2 list · 3 chats ki list · 0 nahi mila · 9 ghalti) · chV (screen ki kitni likhai mili).
#   AI nahi. Phone par azmaya nahi (accessibility ki likhai ki tarteeb / JsonOutput ki shakal) — malik ki pehli dafa ke nateeje + chR / chV se theek karo.
# v112 (7 Dec 2026, malik: 'ek dafa copy kar la to agli dafa nayi chat mein wohi number baar baar le aata hai'): wajah pakki nahi (andaza):
#   (a) ReadScreenContents purani (cache) screen deta tha — forceScreenRefresh nahi tha; (b) parhna nakaam ho to local dictionary `sc` mein
#   PICHHLI chat ki likhai reh jati thi (local variable dafa dafa yaad rehta hai) -> wohi purana number. Ab: har dafa pehle `sc` khali (JsonParse '{}'),
#   forceScreenRefresh, khali mile = 1 s ruk kar dobara (chE), phir bhi khali = saaf paigham (kabhi purana number nahi). Pichhla copy kiya number
#   (global chL) agar screen par seedha number ban kar aaye (keyboard / clipboard ki patti) to pehle us ke ilawa title dhoondo; aur kuch na mile tab wohi.
#   Toast mein '(pichhli dafa bhi yehi)' — ghalat ho to malik foran pakar le.
# v115 (7 Dec 2026, malik ki screenshot 1:36 pm: chat '+92 346 6757…' — keyboard ki clipboard patti mein purana 0342… · 'koi aur number baar baar'):
#   WhatsApp header mein lamba number KATA hota hai ('+92 346 6757…' — ellipsis) to v112 ka regex use number nahi samajhta tha, aur pichhla
#   (clipboard / chL wala) number fallback se DOBARA copy ho jata tha (ya kuch copy nahi hota aur clipboard mein purana hi reh jata). Ab:
#   (1) clipboard / chL jaisa number (bina '+') KABHI nahi chuna — v112 ka fallback HATA; '+92 …' (WhatsApp ka header) hi pakka.
#   (2) kata number = us ke shuru ke hindse se phone ki apni list (cnSeen · cnList · cpL · call log) mein POORA number dhoondo; ek mile = copy, kai = chhoti list,
#       na mile = 't' toast 'upar number par tap karein (info khule) phir dobara' — info ki screen par poora number hota hai.
#   (3) likhai ke \uXXXX (JSON) khole jate hain + chhupe harf saaf; pehli 30 likhaiyan (12 nahi).
#   Hindsa chT: 1 '+' number · 2 aam number · 3 contact naam · 4 kata number list se · 5 kata, list mein nahi · 6 sirf clipboard wala tha (chhoda).
# v116 (7 Dec 2026, malik: 'Nahi sahi hua' — wahi screenshot): chat ki screen par number pakka nahi milta (header kata / chhupa,
#   keyboard ki clipboard patti, message mein likhe number). Ab chat ki screen par andaza NAHI: macro khud upar naam par tap (38% / 8%,
#   sirf jab WhatsApp saamne ho) -> contact INFO khulti hai (wahan poora number) -> parho -> number copy -> Back (sirf jab info / group
#   ki pehchan mile, `chB`). Pehle se info khuli = seedha. Group = 'yeh group hai'. Tap kaam na kare = chat screen ka akela '+92' number
#   (`chU`) ya saaf 'nahi mila' + screen ki pehli likhai toast mein (`chX` — malik ki screenshot se agla ilaaj). Saved naam ka andaza bhi HATA.
#   chT: 1 info pehle se · 7 info se · 4 kata, list se · 5 chat screen ka akela '+' · 8 nahi mila · 9 group.
import json, os, re
from cb import iff, END, ELSE, expr, lvar, var, NOW, strne
from wasite import streq, toast, sv, java
from cpx import CPX
D = os.path.dirname(os.path.abspath(__file__))
T1 = 112233445571001

HELP = CPX + '\n' + '\n'.join([
 'String saaf(String x) {',
 '  if (x == null) return "";',
 '  StringBuilder sb = new StringBuilder();',
 '  for (int i = 0; i < x.length(); i++) {',
 '    char ch = x.charAt(i); int cp = (int) ch;',
 '    if (Character.getType(ch) == Character.FORMAT) continue;',
 '    if (cp == 160 || cp == 8199 || cp == 8239) { sb.append(" "); continue; }',
 '    sb.append(ch);',
 '  }',
 '  return sb.toString().trim();',
 '}',
 'String norm(String n) {',
 '  String d = n.replaceAll("[^0-9]", "");',
 '  if (n.startsWith("00")) d = d.substring(2);',
 '  else if (!n.startsWith("+") && d.startsWith("0")) d = "92" + d.substring(1);',
 '  else if (!n.startsWith("+") && d.length() == 10 && d.startsWith("3")) d = "92" + d;',
 '  if (d.startsWith("920") && d.length() == 13) d = "92" + d.substring(3);',
 '  if (d.length() < 10 || d.length() > 15) return "";',
 '  return d;',
 '}',
 'void si(String k, int v) { try { variableSetter.setInt(k, v); } catch (Throwable e) { } }',
 'void ss(String k, String v) { try { variableSetter.setString(k, v, 2); } catch (Throwable e) { } }',
 'String gs(String k) { try { String x = magicText.evaluateString("{" + "v=" + k + "}"); return x == null ? "" : x.trim(); } catch (Throwable e) { return ""; } }',
 'int gi(String k) { try { return Integer.parseInt(magicText.evaluateString("{" + "v=" + k + "}").trim()); } catch (Throwable e) { return 0; } }'])

CHJ = HELP + '\n' + '\n'.join([
 'String unesc(String x) {',
 '  if (x == null) return "";',
 '  StringBuilder sb = new StringBuilder(); int n = x.length();',
 '  for (int i = 0; i < n; i++) {',
 '    char ch = x.charAt(i);',
 '    if (ch == (char) 92 && i + 5 < n && x.charAt(i + 1) == (char) 117) {',
 '      try { sb.append((char) Integer.parseInt(x.substring(i + 2, i + 6), 16)); i = i + 5; continue; } catch (Throwable e) { }',
 '    }',
 '    sb.append(ch);',
 '  }',
 '  return sb.toString();',
 '}',
 'void runs(String s, java.util.ArrayList out) {',
 '  if (s == null) return;',
 '  StringBuilder d = new StringBuilder();',
 '  for (int i = 0; i <= s.length(); i++) {',
 '    char ch = i < s.length() ? s.charAt(i) : (char) 32;',
 '    if (ch >= (char) 48 && ch <= (char) 57) { d.append(ch); continue; }',
 '    if (d.length() >= 10) { String n2 = norm(d.toString()); if (n2.length() > 0 && !out.contains(n2)) out.add(n2); }',
 '    d.setLength(0);',
 '  }',
 '}',
 'java.util.ArrayList known() {',
 '  java.util.ArrayList K = new java.util.ArrayList();',
 '  runs(gs("cnSeen"), K); runs(gs("cnList"), K); runs(gs("chL"), K);',
 '  try {',
 '    String[] ls = gs("cpL").split(String.valueOf((char) 10));',
 '    for (int i = 0; i < ls.length; i++) {',
 '      String q = ls[i].trim(); int p = q.indexOf("|"); if (p < 0) continue;',
 '      try { runs(new String(android.util.Base64.decode(q.substring(p + 1), 0), "UTF-8"), K); } catch (Throwable e2) { }',
 '    }',
 '  } catch (Throwable e1) { }',
 '  try {',
 '    String[] cols = new String[1]; cols[0] = "number";',
 '    android.database.Cursor c = appContext.getContentResolver().query(android.net.Uri.parse("content://call_log/calls"), cols, null, null, "date DESC");',
 '    if (c != null) { int k = 0; while (c.moveToNext() && k < 400) { k++; runs(c.getString(0), K); } c.close(); }',
 '  } catch (Throwable e3) { }',
 '  return K;',
 '}',
 'java.util.ArrayList readV(String ds) {',
 r"""  java.util.regex.Matcher m = java.util.regex.Pattern.compile("(['\"])((?:(?!\\1).)*)\\1\\s*:\\s*(['\"])((?:(?!\\3).)*)\\3").matcher(ds);""",
 '  java.util.ArrayList V = new java.util.ArrayList();',
 '  while (m.find() && V.size() < 400) { String v = saaf(unesc(m.group(4))); if (v.length() > 0) V.add(v); }',
 '  return V;',
 '}',
 'boolean hasT(java.util.ArrayList V, String eqs, String hs) {',
 '  String[] e = eqs.split("[|]"); String[] h = hs.split("[|]");',
 '  for (int i = 0; i < V.size(); i++) {',
 '    String v = ((String) V.get(i)).toLowerCase();',
 '    for (int k = 0; k < e.length; k++) if (e[k].length() > 0 && v.equals(e[k])) return true;',
 '    for (int k = 0; k < h.length; k++) if (h[k].length() > 0 && v.indexOf(h[k]) >= 0) return true;',
 '  }',
 '  return false;',
 '}',
 'boolean isInfo(java.util.ArrayList V) { return hasT(V, "encryption|disappearing messages|media visibility|chat lock|starred messages|advanced chat privacy|add to favourites|add to favorites", "media, links"); }',
 'boolean isGroup(java.util.ArrayList V) { return hasT(V, "exit group|add members|group permissions|invite via link", "group ' + chr(183) + '| participants"); }',
 'void nums(java.util.ArrayList V, java.util.ArrayList full, java.util.ArrayList cutp, boolean plusOnly) {',
 '  String ell = String.valueOf((char) 8230);',
 '  for (int i = 0; i < V.size(); i++) {',
 '    String b = (String) V.get(i); boolean cut = false;',
 '    if (b.endsWith(ell)) { b = b.substring(0, b.length() - 1).trim(); cut = true; }',
 '    else if (b.endsWith("...")) { b = b.substring(0, b.length() - 3).trim(); cut = true; }',
 '    if (b.length() < 2 || !b.matches("[+]?[0-9][0-9 ()-]+")) continue;',
 '    boolean plus = b.startsWith("+");',
 '    if (plusOnly && !plus) continue;',
 '    if (!cut) { String d = norm(b); if (d.length() > 0 && !full.contains(d)) full.add(d); continue; }',
 '    String pd = b.replaceAll("[^0-9]", "");',
 '    if (b.startsWith("00") && pd.length() > 2) pd = pd.substring(2);',
 '    else if (!plus && pd.startsWith("0")) pd = "92" + pd.substring(1);',
 '    if (pd.length() >= 6 && !cutp.contains(pd)) cutp.add(pd);',
 '  }',
 '}',
 'java.util.ArrayList match(String pd) {',
 '  java.util.ArrayList K = known(); java.util.ArrayList R = new java.util.ArrayList();',
 '  for (int k = 0; k < K.size() && R.size() < 8; k++) { String q = (String) K.get(k); if (q.startsWith(pd) && !R.contains(q)) R.add(q); }',
 '  return R;',
 '}',
 'String done(String d0, String last, String note) {',
 '  String t = cpLoc(d0); cpCopy(t); cpAdd(t); ss("chL", d0); si("chR", 1);',
 '  return "✅ " + t + " — copy ho gaya" + note + (d0.equals(last) ? " (pichhli dafa bhi yehi)" : "");',
 '}',
 'String mlist(java.util.ArrayList DG) {',
 '  String LB = String.valueOf((char) 123); String RB = String.valueOf((char) 125); String Q = String.valueOf((char) 34);',
 '  StringBuilder sb = new StringBuilder(LB);',
 '  for (int i = 0; i < DG.size(); i++) sb.append(Q + "m" + (i + 1) + (String) DG.get(i) + Q + ":" + Q + cpLoc((String) DG.get(i)) + Q + ",");',
 '  sb.append(Q + "z" + Q + ":" + Q + "✕ Band" + Q).append(RB);',
 '  variableSetter.setString("chJ", sb.toString(), 2);',
 '  si("chR", 2);',
 '  return "m";',
 '}',
 'String fromInfo(java.util.ArrayList V, String last, String note) {',
 '  java.util.ArrayList F = new java.util.ArrayList(); java.util.ArrayList C = new java.util.ArrayList();',
 '  nums(V, F, C, true);',
 '  if (F.size() > 0) return done((String) F.get(0), last, note);',
 '  if (C.size() > 0) {',
 '    java.util.ArrayList R = match((String) C.get(0));',
 '    if (R.size() == 1) { si("chT", 4); return done((String) R.get(0), last, note); }',
 '    if (R.size() > 1) { si("chT", 4); return mlist(R); }',
 '  }',
 '  java.util.ArrayList F2 = new java.util.ArrayList(); java.util.ArrayList C2 = new java.util.ArrayList();',
 '  nums(V, F2, C2, false);',
 '  if (F2.size() > 0) return done((String) F2.get(0), last, note);',
 '  return "";',
 '}',
 'String fb(String last) {',
 '  String u = gs("chU").replaceAll("[^0-9]", "");',
 '  if (u.length() >= 10) { si("chT", 5); return done(u, last, " (chat ki screen se)"); }',
 '  si("chT", 8); si("chR", 0); return "";',
 '}',
 'String sample(java.util.ArrayList V) {',
 '  StringBuilder sb = new StringBuilder();',
 '  for (int i = 0; i < V.size() && i < 6; i++) {',
 '    String v = (String) V.get(i); if (v.length() > 18) v = v.substring(0, 18) + String.valueOf((char) 8230);',
 '    if (sb.length() > 0) sb.append(" · "); sb.append(v);',
 '  }',
 '  return sb.toString();',
 '}',
 'try {',
 '  String ps = magicText.evaluateString("{" + "lv=ps}"); if (ps == null) ps = ""; ps = ps.trim();',
 '  int mode = ps.equals("3") ? 3 : (ps.equals("2") ? 2 : 1);',
 '  if (mode == 1) { si("chN", gi("chN") + 1); si("chE", 0); } else if (mode == 2) si("chE", 1);',
 '  String last = gs("chL").replaceAll("[^0-9]", "");',
 '  variableSetter.setString("chJ", "", 2);',
 '  String ds = magicText.evaluateString("{" + "lv=ds}"); if (ds == null) ds = "";',
 '  java.util.ArrayList V = readV(ds);',
 '  si("chV", V.size()); ss("chX", sample(V));',
 '  if (mode != 3) {',
 '    si("chB", 0); ss("chU", "");',
 '    if (V.size() == 0) { if (mode == 1) return "e"; si("chR", 8); return "x"; }',
 '    boolean tc = false; boolean tu = false;',
 '    for (int i = 0; i < V.size(); i++) { String v = (String) V.get(i); if (v.equals("Chats")) tc = true; if (v.equals("Updates") || v.equals("Calls") || v.equals("Communities")) tu = true; }',
 '    if (tc && tu) { si("chR", 3); si("chT", 0); return "h"; }',
 '    if (isGroup(V)) { si("chT", 9); si("chR", 4); return "g"; }',
 '    if (isInfo(V)) { si("chT", 1); String r = fromInfo(V, last, ""); if (r.length() > 0) return r; si("chT", 8); si("chR", 0); return ""; }',
 '    java.util.ArrayList F = new java.util.ArrayList(); java.util.ArrayList C = new java.util.ArrayList();',
 '    nums(V, F, C, true);',
 '    if (F.size() == 1) ss("chU", (String) F.get(0));',
 '    else if (F.size() == 0 && C.size() == 1) { java.util.ArrayList R = match((String) C.get(0)); if (R.size() == 1) ss("chU", (String) R.get(0)); }',
 '    si("chT", 0); si("chR", 0);',
 '    return "i";',
 '  }',
 '  String d0 = magicText.evaluateString("{" + "lv=d0}"); if (d0 == null) d0 = "";',
 '  if (V.size() == 0 || ds.equals(d0)) { si("chB", 0); return fb(last); }',
 '  if (isGroup(V)) { si("chB", 1); si("chT", 9); si("chR", 4); return "g"; }',
 '  if (isInfo(V)) { si("chB", 1); si("chT", 7); String r = fromInfo(V, last, " (info se)"); if (r.length() > 0) return r; return fb(last); }',
 '  si("chB", 0);',
 '  java.util.ArrayList F3 = new java.util.ArrayList(); java.util.ArrayList C3 = new java.util.ArrayList();',
 '  nums(V, F3, C3, true);',
 '  if (F3.size() == 1) { si("chT", 5); return done((String) F3.get(0), last, " (chat ki screen se)"); }',
 '  return fb(last);',
 '} catch (Throwable e) { si("chR", 9); return ""; }'])

# list se chuna (lv rk = m<i><hindse>) -> copy. "c" = kuch nahi.
CHP = HELP + '\n' + '\n'.join([
 'try {',
 '  variableSetter.setString("chJ", "", 2);',
 '  String k = magicText.evaluateString("{" + "lv=rk}"); if (k == null) k = ""; k = k.trim();',
 '  if (!k.matches("m[0-9][0-9]+")) return "c";',
 '  String t = cpLoc(k.substring(2)); cpCopy(t); cpAdd(t); ss("chL", k.substring(2));',
 '  si("chR", 1);',
 '  return "✅ " + t + " — copy ho gaya";',
 '} catch (Throwable e) { return "c"; }'])

for _j in (CHJ, CHP):
    _bad = [m.start() for m in re.finditer(r'\{(?![\s"])', _j)]
    assert not _bad, ('magic text jaisa {', [_j[i:i + 24] for i in _bad])

CLR = 'return String.valueOf((char) 123) + String.valueOf((char) 125);'
def readAll():   # v112: sc khali -> taza parho (force) -> JSON -> CHJ
    return [sv("ds", ""), java(CLR, "rj"),
            {"m_classType": "JsonParseAction", "m_SIGUID": 0, "stringVarName": "rj", "dictionaryVarName": "sc", "parseColors": False},
            {"m_classType": "ReadScreenContentsAction", "m_SIGUID": 0, "variableName": "sc", "isLocalVar": True, "dictionaryKeys": {"keys": []},
             "includeOverlays": False, "includeWithoutText": False, "forceScreenRefresh": True},
            {"m_classType": "JsonOutputAction", "m_SIGUID": 0, "dictionaryKeys": {"keys": []}, "dictionaryVarName": "sc", "stringVarName": "ds"},
            java(CHJ, "rr")]

DIC = lambda n: {"m_name": n, "m_type": 4, "isLocalVar": True, "m_stringValue": ""}
WA = {"m_classType": "ActiveApplicationConstraint", "m_SIGUID": 0, "m_active": True, "m_foreground": True,
      "m_packageNameList": ["com.whatsapp", "com.whatsapp.w4b"], "m_applicationNameList": ["WhatsApp", "WhatsApp Business"],
      "usePackageNameOption": 0, "mechanismOption": 2}
# v116: WhatsApp chat ke upar naam par tap (38% / 8%) = contact info. Asal export (Falcon v5) jaisi config.
TAP = {"m_classType": "UIInteractionAction", "m_SIGUID": 0, "action": 0, "uiInteractionConfiguration": {
    "blocking": True, "checkOverlays": False, "clickOption": 2, "contextClick": False, "longClick": False, "showTouchLocation": False,
    "skipCount": "0", "textContent": "", "textMatchOption": 0, "useRegex": False, "viewId": "", "xyPercentages": True,
    "xyPoint": {"x": 38, "y": 8}, "type": "Click"}}
BACK = {"m_classType": "PressBackAction", "m_SIGUID": 0}
def chB(): return {"m_classType": "MacroDroidVariableConstraint", "m_SIGUID": 0, "m_variable": {"m_name": "chB", "m_type": 1, "isLocalVar": False}, "m_intGreaterThan": True, "m_intValue": 0}
PAUSE = {"m_classType": "PauseAction", "m_SIGUID": 0, "m_delayInSeconds": 1, "m_useAlarm": False}
acts = [
    sv("rr", ""), sv("rk", ""), sv("ps", "1"), sv("cb", ""), sv("d0", ""),
    {"m_classType": "UpdateClipboardAction", "m_SIGUID": 0}, sv("cb", "{clipboard}"),
    PAUSE,
    *readAll(),
    iff([streq("rr", "e", True)]),   # v112: kuch nahi parha = 1 s ruk kar dobara (purana number kabhi nahi)
      PAUSE, sv("ps", "2"), *readAll(),
    END,
    iff([streq("rr", "i", True)]),   # v116: chat ki screen = info khol kar parho
      iff([WA]),
        sv("d0", "{lv=ds}"), TAP, PAUSE,
        sv("ps", "3"), *readAll(),
        iff([chB()]), BACK, END,
      END,
    END,
    iff([streq("rr", "m", True)]),
      expr("oA", "{v=sbAsk}", True), expr("oS", "{v=shAsk}", True),
      expr("sbAsk", NOW + "+60"), expr("shAsk", NOW + "+60"),
      sv("rj", "{v=chJ}"),
      {"m_classType": "JsonParseAction", "m_SIGUID": 0, "stringVarName": "rj", "dictionaryVarName": "ra", "parseColors": False},
      {"m_classType": "SelectionDialogAction", "m_SIGUID": 0, "option": 1, "dictionaryVarName": "ra", "message": "<b>📋 Kaun sa number copy karna hai?</b>",
       "htmlFormat": True, "textColor": -15658735, "bgColor": -1, "buttonStyle": 3, "saveKeyVariable": {"variableName": "rk"},
       "preventBackButtonClose": False, "continueMacroOnBackPress": True, "showDictionaryKeys": False, "hasDefault": False},
      java(CHP, "rr"),
      expr("sbAsk", "{lv=oA}"), expr("shAsk", "{lv=oS}"),
    END,
    iff([streq("rr", "x", True)]),
      toast("❌ Screen nahi parh saka — chat khuli rakh kar 1 second baad dobara dabayein"),
    ELSE,
    iff([streq("rr", "", True)]),
      toast("❌ Is chat ka number nahi mila — screen par: {v=chX}"),
    ELSE,
    iff([streq("rr", "i", True)]),
      toast("ℹ️ WhatsApp ki chat khol kar dabayein"),
    ELSE,
    iff([streq("rr", "g", True)]),
      toast("ℹ️ Yeh group hai — kisi ek bande ki chat kholein"),
    ELSE,
      iff([streq("rr", "h", True)]),
        toast("ℹ️ Pehle kisi ki chat kholein, phir dabayein"),
      ELSE,
        iff([strne("rr", "c", True), strne("rr", "m", True)]), toast("{lv=rr}"), END,
      END,
    END,
    END,
    END,
    END,
]
CH = {"macroExportVersion": 1, "macro": {
    "m_name": "📋 Chat ka number",
    "m_description": "👆 Kinare ki patti ki list se (ya home shortcut): WhatsApp mein jo chat khuli hai us ka number copy + 📋 Clipboard list mein. Unsaved = seedha number; saved = contacts se us naam ka number; kai hon to chhoti list. Number sirf phone mein. AI nahi.",
    "m_enabled": True, "m_completed": True, "m_GUID": 0, "aiGenerated": 1, "m_category": "Claude",
    "localVariables": [lvar("oA"), lvar("oS"), lvar("rr", 2), lvar("rk", 2), lvar("ds", 2), lvar("rj", 2), lvar("ps", 2), lvar("cb", 2), lvar("d0", 2), DIC("sc"), DIC("ra")],
    "m_triggerList": [{"m_classType": "ShortcutTrigger", "m_SIGUID": T1}],
    "m_actionList": acts},
    "globalVariables": [var("cpL", 2), var("chJ", 2), var("chL", 2), var("chN"), var("chR"), var("chV"), var("chE"), var("chT"), var("chB"), var("chU", 2), var("chX", 2), var("cnSeen", 2), var("cnList", 2), var("sbAsk"), var("shAsk")], "userIcons": None}

if __name__ == '__main__':
    json.dump(CH, open(os.path.join(D, 'chatnum.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
    print('chatnum ok', len(acts))
