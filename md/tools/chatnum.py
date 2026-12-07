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
 'try {',
 '  String ps = magicText.evaluateString("{" + "lv=ps}"); boolean p2 = ps != null && ps.trim().equals("2");',
 '  if (!p2) { si("chN", gi("chN") + 1); si("chE", 0); } else si("chE", 1);',
 '  String last = gs("chL").replaceAll("[^0-9]", "");',
 '  String cbt = magicText.evaluateString("{" + "lv=cb}"); if (cbt == null) cbt = ""; String cbn = norm(saaf(cbt));',
 '  variableSetter.setString("chJ", "", 2);',
 '  String ds = magicText.evaluateString("{" + "lv=ds}"); if (ds == null) ds = "";',
 r"""  java.util.regex.Matcher m = java.util.regex.Pattern.compile("(['\"])((?:(?!\\1).)*)\\1\\s*:\\s*(['\"])((?:(?!\\3).)*)\\3").matcher(ds);""",
 '  java.util.ArrayList V = new java.util.ArrayList();',
 '  while (m.find() && V.size() < 400) { String v = saaf(unesc(m.group(4))); if (v.length() > 0) V.add(v); }',
 '  si("chV", V.size());',
 '  if (V.size() == 0) { if (!p2) return "e"; si("chR", 8); return "x"; }',
 '  boolean tc = false, tu = false;',
 '  for (int i = 0; i < V.size(); i++) { String v = (String) V.get(i); if (v.equals("Chats")) tc = true; if (v.equals("Updates") || v.equals("Calls") || v.equals("Communities")) tu = true; }',
 '  if (tc && tu) { si("chR", 3); si("chT", 0); return "h"; }',
 '  java.util.ArrayList NM = new java.util.ArrayList(); java.util.ArrayList DG = new java.util.ArrayList();',
 '  int how = 0; String ell = String.valueOf((char) 8230);',
 '  for (int i = 0; i < V.size() && i < 30 && DG.size() == 0; i++) {',
 '    String v = (String) V.get(i);',
 '    if (v.length() < 2) continue;',
 '    String b = v; boolean cut = false;',
 '    if (b.endsWith(ell)) { b = b.substring(0, b.length() - 1).trim(); cut = true; }',
 '    else if (b.endsWith("...")) { b = b.substring(0, b.length() - 3).trim(); cut = true; }',
 '    if (b.length() > 1 && b.matches("[+]?[0-9][0-9 ()-]+")) {',
 '      boolean plus = b.startsWith("+");',
 '      if (!cut) {',
 '        String d = norm(b); if (d.length() == 0) continue;',
 '        if (!plus && ((cbn.length() > 0 && d.equals(cbn)) || (last.length() > 0 && d.equals(last)))) { how = 6; continue; }',
 '        NM.add(""); DG.add(d); how = plus ? 1 : 2; continue;',
 '      }',
 '      String pd = b.replaceAll("[^0-9]", "");',
 '      if (b.startsWith("00") && pd.length() > 2) pd = pd.substring(2);',
 '      else if (!plus && pd.startsWith("0")) pd = "92" + pd.substring(1);',
 '      if (pd.length() < 6) continue;',
 '      java.util.ArrayList K = known();',
 '      for (int k = 0; k < K.size() && DG.size() < 8; k++) { String q = (String) K.get(k); if (q.startsWith(pd)) { NM.add(""); DG.add(q); } }',
 '      if (DG.size() > 0) { how = 4; continue; }',
 '      si("chT", 5); si("chR", 0); return "t";',
 '    }',
 '    if (v.length() > 40) continue;',
 '    try {',
 '      String[] cols = new String[2]; cols[0] = "data1"; cols[1] = "display_name";',
 '      String[] args = new String[1]; args[0] = v;',
 '      android.database.Cursor c = appContext.getContentResolver().query(android.net.Uri.parse("content://com.android.contacts/data/phones"), cols, "display_name = ? COLLATE NOCASE", args, null);',
 '      if (c != null) {',
 '        java.util.ArrayList seen = new java.util.ArrayList();',
 '        while (c.moveToNext() && DG.size() < 8) {',
 '          String raw = c.getString(0); if (raw == null) continue;',
 '          String d = norm(saaf(raw)); if (d.length() == 0) continue;',
 '          String t10 = d.length() > 10 ? d.substring(d.length() - 10) : d;',
 '          if (seen.contains(t10)) continue;',
 '          seen.add(t10); NM.add(v); DG.add(d);',
 '        }',
 '        c.close();',
 '        if (DG.size() > 0) how = 3;',
 '      }',
 '    } catch (Throwable e1) { }',
 '  }',
 '  si("chT", how);',
 '  if (DG.size() == 0) { si("chR", 0); return ""; }',
 '  if (DG.size() == 1) {',
 '    String d0 = (String) DG.get(0); String t = cpLoc(d0); cpCopy(t); cpAdd(t); ss("chL", d0);',
 '    si("chR", 1);',
 '    String nm = (String) NM.get(0);',
 '    return "✅ " + (nm.length() > 0 ? nm + ": " : "") + t + " — copy ho gaya" + (d0.equals(last) ? " (pichhli dafa bhi yehi)" : "");',
 '  }',
 '  String LB = String.valueOf((char) 123), RB = String.valueOf((char) 125), Q = String.valueOf((char) 34);',
 '  StringBuilder sb = new StringBuilder(LB);',
 '  for (int i = 0; i < DG.size(); i++) {',
 '    String nm = ((String) NM.get(i)).replace(Q, "").replace("\\\\", "/");',
 '    sb.append(Q + "m" + (i + 1) + (String) DG.get(i) + Q + ":" + Q + (nm.length() > 0 ? nm + " · " : "") + cpLoc((String) DG.get(i)) + Q + ",");',
 '  }',
 '  sb.append(Q + "z" + Q + ":" + Q + "✕ Band" + Q).append(RB);',
 '  variableSetter.setString("chJ", sb.toString(), 2);',
 '  si("chR", 2);',
 '  return "m";',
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
acts = [
    sv("rr", ""), sv("rk", ""), sv("ps", "1"), sv("cb", ""),
    {"m_classType": "UpdateClipboardAction", "m_SIGUID": 0}, sv("cb", "{clipboard}"),   # v115: abhi ka clipboard (keyboard ki patti wala number dobara copy na ho)
    {"m_classType": "PauseAction", "m_SIGUID": 0, "m_delayInSeconds": 1, "m_useAlarm": False},
    *readAll(),
    iff([streq("rr", "e", True)]),   # v112: kuch nahi parha = 1 s ruk kar dobara (purana number kabhi nahi)
      {"m_classType": "PauseAction", "m_SIGUID": 0, "m_delayInSeconds": 1, "m_useAlarm": False},
      sv("ps", "2"),
      *readAll(),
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
      toast("❌ Is chat ka number screen par nahi mila — upar naam / number par tap karein (info khule), phir dobara dabayein"),
    ELSE,
    iff([streq("rr", "t", True)]),
      toast("ℹ️ Number poora nazar nahi aa raha (…) — upar number par tap karein, info khule to dobara dabayein"),
    ELSE,
      iff([streq("rr", "h", True)]),
        toast("ℹ️ Pehle kisi ki chat kholein, phir dabayein"),
      ELSE,
        iff([strne("rr", "c", True), strne("rr", "m", True)]), toast("{lv=rr}"), END,
      END,
    END,
    END,
    END,
]
CH = {"macroExportVersion": 1, "macro": {
    "m_name": "📋 Chat ka number",
    "m_description": "👆 Kinare ki patti ki list se (ya home shortcut): WhatsApp mein jo chat khuli hai us ka number copy + 📋 Clipboard list mein. Unsaved = seedha number; saved = contacts se us naam ka number; kai hon to chhoti list. Number sirf phone mein. AI nahi.",
    "m_enabled": True, "m_completed": True, "m_GUID": 0, "aiGenerated": 1, "m_category": "Claude",
    "localVariables": [lvar("oA"), lvar("oS"), lvar("rr", 2), lvar("rk", 2), lvar("ds", 2), lvar("rj", 2), lvar("ps", 2), lvar("cb", 2), DIC("sc"), DIC("ra")],
    "m_triggerList": [{"m_classType": "ShortcutTrigger", "m_SIGUID": T1}],
    "m_actionList": acts},
    "globalVariables": [var("cpL", 2), var("chJ", 2), var("chL", 2), var("chN"), var("chR"), var("chV"), var("chE"), var("chT"), var("cnSeen", 2), var("cnList", 2), var("sbAsk"), var("shAsk")], "userIcons": None}

if __name__ == '__main__':
    json.dump(CH, open(os.path.join(D, 'chatnum.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
    print('chatnum ok', len(acts))
