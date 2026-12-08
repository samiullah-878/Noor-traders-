# 🧮 Hisaab (md pkg v125, 9 Dec 2026)
#   Malik: 'chat mein jo calculation karte hain us ka hal — calculator alag se nikalna parta hai, bohat problem' -> OnePlus par chahiye ->
#   MacroDroid wala tareeqa chuna (preview dekh kar OK).
#   Kaam: kisi bhi app mein hisaab likh kar copy karein (lamba daba kar Copy) -> ClipboardChangeTrigger -> Java:
#     · sirf hisaab wali likhai (hindse . , jagah + - * / x × ÷ =) — aam likhai / naam / number = kuch nahi
#     · 0 se shuru hone wala hindsa (0300-1234567 phone, 09-12-2026 tareekh) / +92-… / CNIC (5-7-1) = kuch nahi
#     · kam az kam ek + - * / zaroori; guna / taqseem pehle (aam calculator jaisa)
#     · malik ka apna tareeqa: '6700+14000=20700-1000-500' — '=' ke baad pehla hindsa = likha hua beech ka jawab; ghalat ho to
#       '⚠️ 20,800 nahi — 20,700 hona chahiye', aage ka hisaab SAHI jawab se
#     · aakhir mein hisaab ho (ya '=' khula) = clipboard mein '<hisaab>=<jawab>' + toast '🧮 = 18,200 · copy ho gaya' -> malik Paste kare
#     · aakhir mein sirf jawab likha ho ('69300+19500=88800') = sirf jaanch: '✅ Sahi — 88,800' ya ⚠️; clipboard nahi badalta
#   Apni hi likhi copy dobara na pakre: global hsL (aakhri jo hum ne copy kiya). Bank app saamne = nahi (bank.notBank).
#   ALAG macro (📋 Clipboard yaad nahi chheda — wo apna kaam karta rahe). Report ke hindse: hsN (kitni dafa jawab diya) · hsR (aakhri: 1 jawab · 2 sahi · 3 ghalti pakri).
#   AI nahi. Phone par azmaya nahi (javac + stubs se logic jaancha).
import json, os, re
from cb import iff, END, lvar, var, strne
from wasite import toast, sv, java
from bank import notBank
from cpx import CPX
D = os.path.dirname(os.path.abspath(__file__))
T1 = 112233445569911

# madadgar: jor tor (guna / taqseem pehle), shakal (18,200 / 12.5)
HF = '\n'.join([
 'String hsRaw(double v) {',
 '  long r = Math.round(v * 100.0); boolean ng = r < 0; if (ng) r = -r;',
 '  long ip = r / 100; long fp = r % 100;',
 '  String t = String.valueOf(ip);',
 '  if (fp != 0) { String f = fp < 10 ? "0" + fp : String.valueOf(fp); if (f.endsWith("0")) f = f.substring(0, 1); t = t + "." + f; }',
 '  return (ng ? "-" : "") + t;',
 '}',
 'String hsFmt(double v) {',
 '  String t = hsRaw(v); String sg = ""; if (t.startsWith("-")) { sg = "-"; t = t.substring(1); }',
 '  String dp = ""; int p = t.indexOf("."); if (p >= 0) { dp = t.substring(p); t = t.substring(0, p); }',
 '  StringBuilder o = new StringBuilder();',
 '  for (int i = 0; i < t.length(); i++) { if (i > 0 && (t.length() - i) % 3 == 0) o.append(","); o.append(t.charAt(i)); }',
 '  return sg + o.toString() + dp;',
 '}',
 'boolean hsNum(char c) { return (c >= 48 && c <= 57) || c == 46; }',
 'Double hsEv(String s) {',
 '  java.util.ArrayList N = new java.util.ArrayList(); java.util.ArrayList O = new java.util.ArrayList();',
 '  int i = 0; int n = s.length(); boolean wn = true;',
 '  while (i < n) {',
 '    char ch = s.charAt(i);',
 '    if (wn) {',
 '      int j = i; if (ch == 45 || ch == 43) j++;',
 '      int k = j; while (k < n && hsNum(s.charAt(k))) k++;',
 '      if (k == j) return null;',
 '      double d = Double.parseDouble(s.substring(j, k)); if (ch == 45) d = -d;',
 '      N.add(new Double(d)); i = k; wn = false;',
 '    } else {',
 '      if (ch != 43 && ch != 45 && ch != 42 && ch != 47) return null;',
 '      O.add(String.valueOf(ch)); i++; wn = true;',
 '    }',
 '  }',
 '  if (wn || N.size() == 0) return null;',
 '  java.util.ArrayList N2 = new java.util.ArrayList(); java.util.ArrayList O2 = new java.util.ArrayList();',
 '  double cur = ((Double) N.get(0)).doubleValue();',
 '  for (int t = 0; t < O.size(); t++) {',
 '    String o = (String) O.get(t); double b = ((Double) N.get(t + 1)).doubleValue();',
 '    if (o.equals("*")) cur = cur * b;',
 '    else if (o.equals("/")) { if (b == 0) return null; cur = cur / b; }',
 '    else { N2.add(new Double(cur)); O2.add(o); cur = b; }',
 '  }',
 '  N2.add(new Double(cur));',
 '  double r = ((Double) N2.get(0)).doubleValue();',
 '  for (int t = 0; t < O2.size(); t++) { double b = ((Double) N2.get(t + 1)).doubleValue(); if (((String) O2.get(t)).equals("+")) r = r + b; else r = r - b; }',
 '  return new Double(r);',
 '}',
 'void hsCount(String code) {',
 '  try { int n = 0; try { n = Integer.parseInt(magicText.evaluateString("{" + "v=hsN}").trim()); } catch (Throwable e1) { n = 0; } variableSetter.setInt("hsN", n + 1); variableSetter.setInt("hsR", Integer.parseInt(code)); } catch (Throwable e2) { }',
 '}'])

# asal kaam: lv ct = clipboard -> "" (kuch nahi) ya toast ki likhai
HB = '\n'.join(['try {',
 '  String s = magicText.evaluateString("{" + "lv=ct}"); if (s == null) return "";',
 '  String t = s.trim();',
 '  if (t.length() < 3 || t.length() > 200) return "";',
 '  String last = magicText.evaluateString("{" + "v=hsL}"); if (last != null && t.equals(last.trim())) return "";',
 '  StringBuilder e = new StringBuilder();',
 '  for (int i = 0; i < t.length(); i++) {',
 '    char c = t.charAt(i);',
 '    if (hsNum(c) || c == 43 || c == 45 || c == 42 || c == 47 || c == 61) e.append(c);',
 '    else if (c == 120 || c == 88 || c == 215) e.append((char) 42);',
 '    else if (c == 247) e.append((char) 47);',
 '    else if (c == 44 || c == 32) { }',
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
 '  if (tk.length == 3 && x.matches("[0-9]+-[0-9]+-[0-9]+") && tk[0].length() == 5 && tk[1].length() == 7 && tk[2].length() == 1) return "";',
 '  String[] sg = x.split("=", -1);',
 '  int m = sg.length; boolean open = false;',
 '  if (m > 1 && sg[m - 1].length() == 0) { m--; open = true; }',
 '  for (int i = 0; i < m; i++) if (sg[i].length() == 0) return "";',
 '  Double v0 = hsEv(sg[0]); if (v0 == null) return "";',
 '  double v = v0.doubleValue();',
 '  boolean op = sg[0].substring(1).matches(".*[-+*/].*");',
 '  boolean ans = false; String warn = "";',
 '  for (int k = 1; k < m; k++) {',
 '    String g = sg[k]; int j = 0; if (g.startsWith("-")) j = 1;',
 '    int st = j; while (j < g.length() && hsNum(g.charAt(j))) j++;',
 '    if (j == st) return "";',
 '    double cl = Double.parseDouble(g.substring(0, j));',
 '    if (Math.abs(cl - v) > 0.005 && warn.length() == 0) warn = "⚠️ " + hsFmt(cl) + " nahi — " + hsFmt(v) + " hona chahiye";',
 '    String rest = g.substring(j);',
 '    if (rest.length() > 0) { Double w = hsEv(hsRaw(v) + rest); if (w == null) return ""; v = w.doubleValue(); op = true; ans = false; }',
 '    else ans = true;',
 '  }',
 '  if (!op) return "";',
 '  if (ans && !open) {',
 '    if (warn.length() > 0) { hsCount("3"); return warn; }',
 '    hsCount("2"); return "✅ Sahi — " + hsFmt(v);',
 '  }',
 '  String base = t; while (base.endsWith("=") || base.endsWith(" ")) base = base.substring(0, base.length() - 1);',
 '  String out = base + "=" + hsRaw(v);',
 '  variableSetter.setString("hsL", out, 2);',
 '  cpCopy(out);',
 '  hsCount(warn.length() > 0 ? "3" : "1");',
 '  return "🧮 = " + hsFmt(v) + " · copy ho gaya" + (warn.length() > 0 ? "  " + warn : "");',
 '} catch (Throwable e) { return ""; }'])

HJ = CPX + '\n' + HF + '\n' + HB
_bad = [mm.start() for mm in re.finditer(r'\{(?![\s"])', HJ)]
assert not _bad, ('magic text jaisa {', [HJ[i:i + 24] for i in _bad])

acts = [
    sv("ct", "{clipboard}"),
    java(HJ, "hr"),
    iff([strne("hr", "", True)]),
      toast("{lv=hr}"),
    END,
]
GV = [var("hsL", 2), var("hsN"), var("hsR")]
HS = {"macroExportVersion": 1, "macro": {
    "m_name": "🧮 Hisaab",
    "m_description": "Kisi bhi app mein hisaab (6700+14000-1000) likh kar copy karein: jawab khud nikal kar '…=18200' copy ho jata hai, Paste karein. Beech ka likha jawab ghalat ho to batata hai. Aam likhai / phone number / tareekh par kuch nahi. Bank app par nahi. AI nahi.",
    "m_enabled": True, "m_completed": True, "m_GUID": 0, "aiGenerated": 1, "m_category": "Claude",
    "localVariables": [lvar("ct", 2), lvar("hr", 2)],
    "m_triggerList": [{"m_classType": "ClipboardChangeTrigger", "m_SIGUID": T1, "m_text": "", "enableRegex": False, "isConfigured": False, "ignoreCase": True}],
    "m_actionList": acts,
    "m_constraintList": [notBank()]},
    "globalVariables": GV, "userIcons": None}
