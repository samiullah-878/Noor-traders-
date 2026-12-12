# 🧮 Hisaab · likhte hi (md pkg v127, 9 Dec 2026)
#   Malik: 'koi aisa tareeqa — jaise hi number likhain, screen par hisaab ho jaye, paste karne ka kaam khatam' -> plan OK.
#   Sirf WhatsApp / WhatsApp Business. Keyboard khula + WhatsApp saamne = har 0.8 s message ka khana (view id .../entry) parho:
#     · likhai badli ho + '=' ho -> Java (hisaab.py ka HF) -> aakhir mein '=' (khula) ho to khana khud '<hisaab>=<jawab>' (Paste, forceClear)
#     · beech ka likha jawab ghalat = ⚠️ toast (hisaab.py jaisa), aage ka hisaab SAHI se; sahi = koi toast nahi (jawab khane mein hi)
#     · 0 se shuru hindsa (phone / tareekh) / +92 / CNIC / aam likhai = kuch nahi. Kai line ho to sirf aakhri line ka hisaab.
#   Do loop ek saath nahi: global hlB dhadkan (3 s). Copy wala 🧮 Hisaab apni hi paste dobara na pakre: hsL = jo likha.
#   Hindse report: hlN (kitni dafa bhara) · hlR (1 bhara · 3 ghalti pakri · 8 message ka khana nahi mila). Log band (har 0.8 s).
#   AI nahi. Phone par azmaya nahi (javac + stubs se Java jaancha) — WhatsApp ka view id ya Paste na chale to hlR 8 / hlN 0.
import json, os, re
from cb import iff, END, lvar, var, strne, boolc, expr, gt, sint
from wasite import toast, sv, java
from hisaab import HF
import tarjuma as TJM   # v131: 🔤 English · likhte hi (aakhir mein '..')
D = os.path.dirname(os.path.abspath(__file__))
PK = ["com.whatsapp", "com.whatsapp.w4b"]; NM = ["WhatsApp", "WhatsApp Business"]
T1, T2 = 112233445569921, 112233445569922

HB = '\n'.join(['try {',
 '  variableSetter.setString("hlW", "", 2);',
 '  String s = magicText.evaluateString("{" + "lv=ct}"); if (s == null) return "";',
 '  String all = s.trim();',
 '  if (all.length() < 4 || all.length() > 600 || !all.endsWith("=")) return "";',
 '  int nl = all.lastIndexOf(10);',
 '  String t = all.substring(nl + 1).trim();',
 '  if (t.length() < 4 || t.length() > 200) return "";',
 '  StringBuilder e = new StringBuilder(); boolean cm = false;',
 '  for (int i = 0; i < t.length(); i++) {',
 '    char c = t.charAt(i);',
 '    if (hsNum(c) || c == 43 || c == 45 || c == 42 || c == 47 || c == 61) e.append(c);',
 '    else if (c == 120 || c == 88 || c == 215) e.append((char) 42);',
 '    else if (c == 247) e.append((char) 47);',
 '    else if (c == 44) cm = true;',
 '    else if (c == 32) { }',
 '    else return "";',
 '  }',
 '  String x = e.toString();',
 '  String[] tk = x.split("[^0-9.]+");',
 '  int nums = 0;',
 '  for (int i = 0; i < tk.length; i++) {',
 '    if (tk[i].length() == 0) continue; nums++;',
 '    if (tk[i].length() >= 2 && tk[i].charAt(0) == 48 && tk[i].charAt(1) != 46) return "";',
 '  }',
 '  if (nums < 2) return "";',
 '  if (x.startsWith("+92") || x.startsWith("0092")) return "";',
 '  String[] sg = x.split("=", -1);',
 '  int m = sg.length - 1;',
 '  if (m < 1 || sg[m].length() != 0) return "";',
 '  for (int i = 0; i < m; i++) if (sg[i].length() == 0) return "";',
 '  Double v0 = hsEv(sg[0]); if (v0 == null) return "";',
 '  double v = v0.doubleValue();',
 '  boolean op = sg[0].substring(1).matches(".*[-+*/].*");',
 '  String warn = "";',
 '  for (int k = 1; k < m; k++) {',
 '    String g = sg[k]; int j = 0; if (g.startsWith("-")) j = 1;',
 '    int st = j; while (j < g.length() && hsNum(g.charAt(j))) j++;',
 '    if (j == st) return "";',
 '    double cl = Double.parseDouble(g.substring(0, j));',
 '    if (Math.abs(cl - v) > 0.005 && warn.length() == 0) warn = "⚠️ " + hsFmt(cl) + " nahi — " + hsFmt(v) + " hona chahiye";',
 '    String rest = g.substring(j);',
 '    if (rest.length() > 0) { Double w = hsEv(hsRaw(v) + rest); if (w == null) return ""; v = w.doubleValue(); op = true; }',
 '  }',
 '  if (!op) return "";',
 '  String out = all + (cm ? hsFmt(v) : hsRaw(v));',
 '  variableSetter.setString("hsL", out, 2);',
 '  if (warn.length() > 0) variableSetter.setString("hlW", warn, 2);',
 '  try { int n = 0; try { n = Integer.parseInt(magicText.evaluateString("{" + "v=hlN}").trim()); } catch (Throwable e1) { n = 0; } variableSetter.setInt("hlN", n + 1); variableSetter.setInt("hlR", warn.length() > 0 ? 3 : 1); } catch (Throwable e2) { }',
 '  return out;',
 '} catch (Throwable e) { return ""; }'])

HJ = HF + '\n' + HB
_bad = [mm.start() for mm in re.finditer(r'\{(?![\s"])', HJ)]
assert not _bad, ('magic text jaisa {', [HJ[i:i + 24] for i in _bad])

FG = {"m_classType": "ActiveApplicationConstraint", "m_SIGUID": 0, "m_active": True, "m_foreground": True,
      "m_packageNameList": PK, "m_applicationNameList": NM, "usePackageNameOption": 0, "mechanismOption": 2}
KB = {"m_classType": "KeyboardShowingConstraint", "m_SIGUID": 0, "option": 0}
def has(n, v): return {"m_classType": "MacroDroidVariableConstraint", "m_SIGUID": 0, "m_variable": {"m_name": n, "m_type": 2, "isLocalVar": True},
                       "m_stringValue": v, "m_stringComparisonType": 1, "enableRegex": False}
READ = {"m_classType": "GetTextByViewIdAction", "m_SIGUID": 0, "viewId": "com\\.whatsapp(\\.w4b)?:id/entry", "enableRegex": True,
        "ignoreCase": True, "stringVariableName": "ct", "booleanVariableName": "fd", "forceScreenRefresh": True}
PASTE = {"m_classType": "UIInteractionAction", "m_SIGUID": 0, "action": 4,
         "uiInteractionConfiguration": {"type": "Paste", "useClipboard": False, "forceClear": True, "text": "{lv=hr}"}}
WAIT = {"m_classType": "PauseAction", "m_SIGUID": 0, "m_delayInSeconds": 0, "m_delayInMilliSeconds": 800, "m_useAlarm": False}
gstr = lambda n: {"m_classType": "MacroDroidVariableConstraint", "m_SIGUID": 0, "m_variable": {"m_name": n, "m_type": 2, "isLocalVar": False},
                  "m_stringValue": "", "m_stringComparisonType": 0, "m_stringEqual": False}
acts = [
    expr("hlA", "{system_time}-{v=hlB}", True),
    iff([gt("hlA", 2, True)]),
      {"m_classType": "LoopAction", "m_SIGUID": 0, "m_option": 1, "m_constraintList": [KB, FG]},
        expr("hlB", "{system_time}"),
        sv("ct", ""),
        READ,
        iff([boolc("fd", False)]), sint("hlR", 8), END,
        iff([has("ct", "="), strne("ct", "{lv=lt}", True)]),
          java(HJ, "hr"),
          sv("lt", "{lv=ct}"),
          iff([strne("hr", "", True)]),
            PASTE,
            sv("lt", "{lv=hr}"),
            iff([gstr("hlW")]), TJM.fhl("{v=hlW}"), END,   # v136: toast keyboard ke peeche chhupta — upar tairti patti
          END,
        END,
        *TJM.acts(READ),   # v131: likhai ke aakhir mein '..' = Gemini se English, usi khane mein (Send malik khud)
        WAIT,
      {"m_classType": "EndLoopAction", "m_SIGUID": 0},
      sint("hlB", 0),
    END,
]
GV = [var("hlB"), var("hlN"), var("hlR"), var("hlW", 2), var("hsL", 2)] + TJM.GV
HL = {"macroExportVersion": 1, "macro": {
    "m_name": "🧮 Hisaab · likhte hi",
    "m_description": "WhatsApp mein hisaab likh kar aakhir mein '=' lagayein (7600+78900-6700=): khana khud '…=79800' ban jata hai — copy / paste nahi. Beech ka likha jawab ghalat ho to ⚠️ toast. Phone number / tareekh / aam likhai par kuch nahi. Sirf WhatsApp + Business, keyboard khula ho tab. 🔤 Roman Urdu likh kar aakhir mein '..' = English (Gemini) usi khane mein, Send aap khud.",
    "m_enabled": True, "m_completed": True, "m_GUID": 0, "aiGenerated": 1, "m_category": "Claude", "m_excludeLog": True,
    "localVariables": [lvar("ct", 2), lvar("hr", 2), lvar("lt", 2), lvar("hlA"), lvar("fd", 0)] + TJM.LV,
    "m_triggerList": [{"m_classType": "KeyboardOpenCloseTrigger", "m_SIGUID": T1, "option": 0},
                      {"m_classType": "ApplicationLaunchedTrigger", "m_SIGUID": T2, "m_launched": True,
                       "m_packageNameList": PK, "m_applicationNameList": NM, "usePackageNameOption": 0}],
    "m_actionList": acts,
    "m_constraintList": [FG]},
    "globalVariables": GV, "userIcons": None}
if __name__ == '__main__':
    json.dump(HL, open(os.path.join(D, 'likhte.json'), 'w'), ensure_ascii=False, separators=(',', ':')); print('likhte ok')
