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
 'try {',
 '  String ps = magicText.evaluateString("{" + "lv=ps}"); boolean p2 = ps != null && ps.trim().equals("2");',
 '  if (!p2) { si("chN", gi("chN") + 1); si("chE", 0); } else si("chE", 1);',
 '  String last = gs("chL").replaceAll("[^0-9]", "");',
 '  variableSetter.setString("chJ", "", 2);',
 '  String ds = magicText.evaluateString("{" + "lv=ds}"); if (ds == null) ds = "";',
 r'''  java.util.regex.Matcher m = java.util.regex.Pattern.compile("(['\"])((?:(?!\\1).)*)\\1\\s*:\\s*(['\"])((?:(?!\\3).)*)\\3").matcher(ds);''',
 '  java.util.ArrayList V = new java.util.ArrayList();',
 '  while (m.find() && V.size() < 400) { String v = saaf(m.group(4)); if (v.length() > 0) V.add(v); }',
 '  si("chV", V.size());',
 '  if (V.size() == 0) { if (!p2) return "e"; si("chR", 8); return "x"; }',
 '  boolean tc = false, tu = false;',
 '  for (int i = 0; i < V.size(); i++) { String v = (String) V.get(i); if (v.equals("Chats")) tc = true; if (v.equals("Updates") || v.equals("Calls") || v.equals("Communities")) tu = true; }',
 '  if (tc && tu) { si("chR", 3); return "h"; }',
 '  java.util.ArrayList NM = new java.util.ArrayList(); java.util.ArrayList DG = new java.util.ArrayList(); String skip = "";',
 '  for (int i = 0; i < V.size() && i < 12 && DG.size() == 0; i++) {',
 '    String v = (String) V.get(i);',
 '    if (v.matches("[+]?[0-9][0-9 ()-]+")) {',
 '      String d = norm(v);',
 '      if (d.length() > 0 && last.length() > 0 && d.equals(last)) { if (skip.length() == 0) skip = d; continue; }',
 '      if (d.length() > 0) { NM.add(""); DG.add(d); }',
 '      continue;',
 '    }',
 '    if (v.length() < 2 || v.length() > 40) continue;',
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
 '      }',
 '    } catch (Throwable e1) { }',
 '  }',
 '  if (DG.size() == 0 && skip.length() > 0) { NM.add(""); DG.add(skip); }',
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
 '    sb.append(Q + "m" + (i + 1) + (String) DG.get(i) + Q + ":" + Q + nm + " · " + cpLoc((String) DG.get(i)) + Q + ",");',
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
    sv("rr", ""), sv("rk", ""), sv("ps", "1"),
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
      toast("❌ Number nahi mila — WhatsApp mein us ki chat khol kar dobara dabayein"),
    ELSE,
      iff([streq("rr", "h", True)]),
        toast("ℹ️ Pehle kisi ki chat kholein, phir dabayein"),
      ELSE,
        iff([strne("rr", "c", True), strne("rr", "m", True)]), toast("{lv=rr}"), END,
      END,
    END,
    END,
]
CH = {"macroExportVersion": 1, "macro": {
    "m_name": "📋 Chat ka number",
    "m_description": "👆 Kinare ki patti ki list se (ya home shortcut): WhatsApp mein jo chat khuli hai us ka number copy + 📋 Clipboard list mein. Unsaved = seedha number; saved = contacts se us naam ka number; kai hon to chhoti list. Number sirf phone mein. AI nahi.",
    "m_enabled": True, "m_completed": True, "m_GUID": 0, "aiGenerated": 1, "m_category": "Claude",
    "localVariables": [lvar("oA"), lvar("oS"), lvar("rr", 2), lvar("rk", 2), lvar("ds", 2), lvar("rj", 2), lvar("ps", 2), DIC("sc"), DIC("ra")],
    "m_triggerList": [{"m_classType": "ShortcutTrigger", "m_SIGUID": T1}],
    "m_actionList": acts},
    "globalVariables": [var("cpL", 2), var("chJ", 2), var("chL", 2), var("chN"), var("chR"), var("chV"), var("chE"), var("sbAsk"), var("shAsk")], "userIcons": None}

if __name__ == '__main__':
    json.dump(CH, open(os.path.join(D, 'chatnum.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
    print('chatnum ok', len(acts))
