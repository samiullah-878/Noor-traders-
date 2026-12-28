# 🔤 English · likhte hi (md pkg v131, 12 Dec 2026 · v135 13 Dec: darkhwast MacroDroid ki HttpRequest se, Java mein internet nahi · v136: paigham upar tairti patti, toast nahi)
#   Malik: 'koi aisa droid — main aisa (Roman Urdu) likhun aur English mein convert ho kar SMS jaye' -> plan OK ('Ok ha plane').
#   WhatsApp / WhatsApp Business ke message wale khane mein Roman Urdu likh kar aakhir mein DO NUQTE '..' = wohi likhai Gemini se English
#   ho kar usi khane mein (Paste, forceClear). SEND MALIK KHUD dabata hai (ghalat tarjuma khud na jaye). 2-4 s, internet zaroori.
#   Alag loop NAHI: 🧮 Hisaab · likhte hi (likhte.py) ke usi 0.8 s wale loop mein ek aur shaakh (TJ_ACTS) — screen do dafa nahi parhi jati.
#   Chaabi REPO MEIN NAHI (md/ PUBLIC): Blue Khata (sona.js tjSend, sirf malik, din mein ek dafa) Falcon wale device link par webhook
#   nt_tj?tjK=<Gemini key>&tjM=<model> -> globals tjK / tjM (neeche wala chhota macro '🔤 English · chaabi'). Phone report mein 30+ harf = '***'.
#   v135: Request MacroDroid ki HttpRequest se (header x-goog-api-key — nayi 'AQ.' key URL mein nahi); Java sirf body + jawab (internet nahi). Likhai tarjume ke dauran badal jaye = paste NAHI.
#   Hindse report: tjN (kitni dafa bana) · tjR (1 bana · 2 shaakh · 3 Java · 31 body bani · 32 chaabi theek · 8 Google ko gaya · 9 jawab · 4 likhai badli · 5 net / Google ki ghalti · 6 khali jawab · 7 chaabi nahi) · tjC (aakhri HTTP code) · tjG (chaabi kab aayi).
#   AI: haan — sirf tarjuma (Gemini). Phone par azmaya nahi (javac + stubs se Java jaancha).
import json, os, re
from cb import iff, END, lvar, var, strne, expr, sint
from wasite import sv
D = os.path.dirname(os.path.abspath(__file__))
T1 = 112233445569931

PROMPT = ("You translate chat messages for a Pakistani shop owner. Translate the message below from Roman Urdu / Urdu / Hindi "
          "(it may be mixed with English) into clear, natural, polite English. Keep names, numbers, amounts and dates exactly as written. "
          "If it is already English, only fix the grammar. Reply with ONLY the English message - no quotes, no notes, no explanation.\\n\\nMessage:\\n")

# v135 (13 Dec, malik: 'same issue nahi chal raha'): v134 report mein tjR 3 + tjL 107 + tjC 0 + tjW khali = Java Google ki darkhwast
#   par ruka / mara (na jawab, na catch). Ab Java mein internet NAHI — Java sirf likhai jaanch kar body banata hai (TB), chaabi kholta hai (TK),
#   darkhwast MacroDroid ka apna HttpRequest bhejta hai (phone report / qoul wala — is phone par chalta hai, prC 200), jawab Java parhta hai (TP).
#   Har nakaami ka apna paigham (tjW) — khamosh kabhi nahi. tjR: 3 Java shuru · 8 Google ko gaya · 9 jawab aaya · 1 bana · 5 Google / net · 6 khali · 7 chaabi.
JS = lambda L: '\n'.join(L)
# v137 (13 Dec, phone report 12:30 am: tjR 3 · tjU <93> · tjW khali · tjC 0): TB ne tjU likha phir RUK GAYA — catch bhi nahi chala
#   = BeanShell ki EvalError (script ka try use pakar nahi sakta). Wajah: poora naam (org.json + class) (is phone ki BeanShell nahi
#   pehchanti; chalne wale macros 'import org.json.*' + chhota naam). v133 / v134 ka 'net par atka' bhi yehi tha. Ab body org.json ke BAGHAIR
#   (apna escape), jawab 'import org.json.*' se. Har qadam se pehle tjW mein 'kahan ruka' — script beech mein ruke to bhi patti par wajah.
TB = JS(['try {',
 '  variableSetter.setInt("tjR", 3);',
 '  variableSetter.setString("tjW", "✕ English nahi bani — droid ruk gaya (likhai)", 2);',
 '  String s = magicText.evaluateString("{" + "lv=ct}"); if (s == null) s = "";',
 '  String a = s.trim();',
 '  if (!a.endsWith("..")) { variableSetter.setString("tjW", "✕ Likhai parhi nahi gayi — aakhir mein dobara .. lagayein", 2); return ""; }',
 '  int e = a.length();',
 '  while (e > 0 && (a.charAt(e - 1) == 46 || a.charAt(e - 1) == 32 || a.charAt(e - 1) == 10)) e--;',
 '  String t = a.substring(0, e);',
 '  boolean lt = false;',
 '  for (int i = 0; i < t.length(); i++) if (Character.isLetter(t.charAt(i))) lt = true;',
 '  if (t.length() < 2 || !lt) { variableSetter.setString("tjW", "🔤 .. se pehle kuch likhein", 2); return ""; }',
 '  if (t.length() > 1500) { variableSetter.setString("tjW", "🔤 Likhai bohat lambi hai (1500 harf tak)", 2); return ""; }',
 '  String k = magicText.evaluateString("{" + "v=tjK}"); if (k == null) k = ""; k = k.trim();',
 '  variableSetter.setInt("tjL", k.length());',
 '  if (k.length() < 20 || k.indexOf(123) >= 0) { variableSetter.setString("tjW", "🔤 Chaabi nahi aayi — Blue Khata ek dafa kholein (malik login)", 2); variableSetter.setInt("tjR", 7); return ""; }',
 '  String m = magicText.evaluateString("{" + "v=tjM}"); if (m == null) m = ""; m = m.trim();',
 '  if (m.length() < 5 || !m.matches("[A-Za-z0-9._-]+")) m = "gemini-flash-latest";',
 '  variableSetter.setString("tjU", "https://generativelanguage.googleapis.com/v1beta/models/" + m + ":generateContent", 2);',
 '  variableSetter.setString("tjW", "✕ English nahi bani — droid ruk gaya (body)", 2);',
 '  String L = String.valueOf((char) 123), R = String.valueOf((char) 125), Q = String.valueOf((char) 34);',
 '  String all = "' + PROMPT + '" + t;',
 '  StringBuilder o = new StringBuilder();',
 '  o.append(L).append(Q).append("contents").append(Q).append(":[").append(L).append(Q).append("parts").append(Q).append(":[").append(L).append(Q).append("text").append(Q).append(":").append(Q);',
 '  for (int i = 0; i < all.length(); i++) {',
 '    int c = all.charAt(i);',
 '    if (c == 34 || c == 92) { o.append((char) 92); o.append((char) c); }',
 '    else if (c == 10) { o.append((char) 92); o.append("n"); }',
 '    else if (c < 32 || c > 126) { String h = Integer.toHexString(c); while (h.length() < 4) h = "0" + h; o.append((char) 92); o.append("u"); o.append(h); }',
 '    else o.append((char) c);',
 '  }',
 '  o.append(Q).append(R).append("]").append(R).append("],").append(Q).append("generationConfig").append(Q).append(":").append(L).append(Q).append("temperature").append(Q).append(":0.2").append(R).append(R);',
 '  variableSetter.setInt("tjR", 31);',
 '  variableSetter.setString("tjW", "", 2);',
 '  return o.toString();',   # body sirf ASCII (Urdu / emoji = \uXXXX) — phone ki encoding ka masla nahi
 '} catch (Throwable e) {',
 '  try { variableSetter.setString("tjW", "✕ English nahi bani — droid ki ghalti (body)", 2); } catch (Throwable e2) { }',
 '  return "";',
 '}'])
# chaabi: app 'h' + hex bhejti hai (v133) — yahan wapas; purani saadi chaabi waise hi
TK = JS(['try {',
 '  variableSetter.setString("tjW", "✕ English nahi bani — droid ruk gaya (chaabi)", 2);',
 '  String k = magicText.evaluateString("{" + "v=tjK}"); if (k == null) k = ""; k = k.trim();',
 '  if (k.length() > 41 && k.charAt(0) == 104 && (k.length() % 2) == 1) {',
 '    byte[] kb = new byte[(k.length() - 1) / 2];',
 '    for (int i = 0; i < kb.length; i++) kb[i] = (byte) Integer.parseInt(k.substring(1 + i * 2, 3 + i * 2), 16);',
 '    k = new String(kb, "UTF-8").trim();',
 '  }',
 '  if (k.length() < 20) { variableSetter.setString("tjW", "🔤 Chaabi nahi aayi — Blue Khata ek dafa kholein (malik login)", 2); variableSetter.setInt("tjR", 7); return ""; }',
 '  variableSetter.setInt("tjR", 32); variableSetter.setString("tjW", "", 2);',
 '  return k;',
 '} catch (Throwable e) {',
 '  try { variableSetter.setString("tjW", "🔤 Chaabi kharab aayi — Blue Khata ek dafa kholein (malik login)", 2); variableSetter.setInt("tjR", 7); } catch (Throwable e2) { }',
 '  return "";',
 '}'])
# jawab: code tc + likhai tr (MacroDroid ki HttpRequest ne bhari)
TP = JS(['import org.json.*;',
 'try {',
 '  variableSetter.setInt("tjR", 9);',
 '  variableSetter.setString("tjW", "✕ English nahi bani — droid ruk gaya (jawab)", 2);',
 '  int rc = 0; try { rc = Integer.parseInt(magicText.evaluateString("{" + "lv=tc}").trim()); } catch (Throwable e0) { rc = 0; }',
 '  variableSetter.setInt("tjC", rc);',
 '  String b = magicText.evaluateString("{" + "lv=tr}"); if (b == null) b = "";',
 '  if (rc < 200 || rc > 299) {',
 '    String why = "";',
 '    try { why = new JSONObject(b).getJSONObject("error").optString("message", ""); } catch (Throwable e1) { why = ""; }',
 '    if (why.length() > 80) why = why.substring(0, 80);',
 '    if (rc <= 0) variableSetter.setString("tjW", "✕ English nahi bani — Google se jawab nahi aaya (internet?)", 2);',
 '    else variableSetter.setString("tjW", "✕ English nahi bani (Google " + rc + (why.length() > 0 ? " · " + why : "") + ")", 2);',
 '    variableSetter.setInt("tjR", 5); return "";',
 '  }',
 '  JSONArray ps = new JSONObject(b).getJSONArray("candidates").getJSONObject(0).getJSONObject("content").getJSONArray("parts");',
 '  StringBuilder out = new StringBuilder();',
 '  for (int i = 0; i < ps.length(); i++) { JSONObject p = ps.getJSONObject(i); if (p.optBoolean("thought", false)) continue; out.append(p.optString("text", "")); }',
 '  String r = out.toString().trim();',
 '  if (r.length() >= 2 && r.charAt(0) == 34 && r.charAt(r.length() - 1) == 34) r = r.substring(1, r.length() - 1).trim();',
 '  if (r.length() == 0) { variableSetter.setString("tjW", "✕ English khali aayi — dobara .. lagayein", 2); variableSetter.setInt("tjR", 6); return ""; }',
 '  int n = 0; try { n = Integer.parseInt(magicText.evaluateString("{" + "v=tjN}").trim()); } catch (Throwable e1) { n = 0; }',
 '  variableSetter.setInt("tjN", n + 1); variableSetter.setInt("tjR", 1); variableSetter.setString("tjW", "", 2);',
 '  return r;',
 '} catch (Throwable e) {',
 '  try { variableSetter.setString("tjW", "✕ English nahi bani — Google ka jawab samajh nahi aaya", 2); variableSetter.setInt("tjR", 6); } catch (Throwable e2) { }',
 '  return "";',
 '}'])
for _src in (TB, TK, TP):
    _bad = [mm.start() for mm in re.finditer(r'\{(?![\s"])', _src)]
    assert not _bad, ('magic text jaisa {', [_src[i:i + 24] for i in _bad])

def has(n, v): return {"m_classType": "MacroDroidVariableConstraint", "m_SIGUID": 0, "m_variable": {"m_name": n, "m_type": 2, "isLocalVar": True},
                       "m_stringValue": v, "m_stringComparisonType": 1, "enableRegex": False}
gstr = lambda n: {"m_classType": "MacroDroidVariableConstraint", "m_SIGUID": 0, "m_variable": {"m_name": n, "m_type": 2, "isLocalVar": False},
                  "m_stringValue": "", "m_stringComparisonType": 0, "m_stringEqual": False}
def _jv(src, res): return {"m_classType": "JavaAction", "m_SIGUID": 0, "scriptText": src, "blockNextAction": True, "responseVariableName": res, "runInBackgroundThread": False}
JAVA_B, JAVA_K, JAVA_P = _jv(TB, "tb"), _jv(TK, "tk"), _jv(TP, "tx")
# MacroDroid ki apni darkhwast (phrep / qoul wali shakal) — chaabi header mein, jawab tr, code tc
HTTP = {"m_classType": "HttpRequestAction", "m_SIGUID": 0, "requestConfig": {
    "requestType": 1, "urlToOpen": "{v=tjU}", "requestTimeOutSeconds": 20, "maxTotalDurationSeconds": 35, "contentType": "application/json",
    "contentBodySource": 0, "contentBodyText": "{lv=tb}", "useStaticContentBodyFile": True, "blockNextAction": True, "followRedirects": True,
    "headerParams": [{"paramName": "x-goog-api-key", "paramValue": "{lv=tk}"}], "queryParams": [],
    "saveResponseType": 1, "responseVariableName": "tr", "saveReturnCodeToVariable": True, "returnCodeVariableName": "tc"}}
lint = lambda n, v: {"m_classType": "SetVariableAction", "m_SIGUID": 0, "m_variable": {"m_name": n, "m_type": 1, "isLocalVar": True}, "m_newIntValue": v}
TQ = '\n'.join(['try {',
 '  String s = magicText.evaluateString("{" + "lv=ct}"); if (s == null) return "";',
 '  String a = s.trim();',
 '  if (a.length() > 3 && a.endsWith("..")) return "1";',
 '  return "";',
 '} catch (Throwable e) { return ""; }'])
JAVAQ = {"m_classType": "JavaAction", "m_SIGUID": 0, "scriptText": TQ, "blockNextAction": True, "responseVariableName": "tq", "runInBackgroundThread": False}
PASTE = {"m_classType": "UIInteractionAction", "m_SIGUID": 0, "action": 4,
         "uiInteractionConfiguration": {"type": "Paste", "useClipboard": False, "forceClear": True, "text": "{lv=tx}"}}

# v136 (13 Dec, malik: 'koi paigham nahi aaya' magar 5+5= chalta hai): Toast keyboard ke PEECHE chhup jata hai (Android: keyboard ki khirki
#   toast se upar hoti hai, aur naye Android par text-toast ki jagah badalti nahi) — is liye ⏳ / ✕ kabhi nazar nahi aaye (v132 se).
#   Ab paigham screen ke UPAR tairti patti (FloatingText — 🧠 qoul wali, is phone par chalti hai), keyboard se upar.
def fts(text, secs):
    return {"m_classType": "FloatingTextAction", "m_SIGUID": 0, "option": 0, "identifier": "nttj", "textToDisplay": text,
            "bgColor": -15788246, "textColor": -1, "alpha": 94, "updateLocation": False, "xPosition": 0.5, "yPosition": 0.06, "padding": 10, "textSize": 15,
            "corners": 14, "alignment": 0, "moveOption": 0, "variableWidth": True, "widthPercentage": 92, "showOverStatusBar": False, "enableShadow": False,
            "autoHideAfterDelay": True, "autoHideSeconds": secs, "htmlFormattingEnabled": False, "hideOnClick": True}
FTH = {"m_classType": "FloatingTextAction", "m_SIGUID": 0, "option": 1, "identifier": "nttj"}
def fhl(text):   # 🧮 hisaab ki ⚠️ ghalti (likhte.py) — wohi patti, alag naam
    d = dict(fts(text, 5)); d['identifier'] = 'nthl'; return d

def acts(READ, beat="hlB", pre=(), post=()):
    """likhte.py ke loop ke andar: ct = khane ki likhai (abhi parhi), lt = pichhli dekhi likhai. READ = wohi GetTextByViewId action (dobara parhne ko).
    v153 (harapp.py): beat = us loop ki apni dhadkan (global), pre / post = Paste se pehle / baad ke actions. Default = likhte.py wala purana rasta, bilkul wahi."""
    return [
        iff([strne("ct", "{lv=lq}", True), strne("ct", "", True)]),
         sv("lq", "{lv=ct}"),
         sv("tq", ""),
         JAVAQ,
         iff([strne("tq", "", True)]),
          sv("lt", "{lv=ct}"),
          sv("tx", ""),
          expr(beat, "{system_time}+45"),          # tarjume ke 2-35 s mein doosra loop na shuru ho (dhadkan aage ki) — v135: 45 (darkhwast kul 35 s)
          sint("tjR", 2),                            # v132: 2 = shaakh chali (Java se pehle) · 3 = Java shuru hua
          fts("⏳ English ban rahi hai…", 40),      # v136: toast keyboard ke peeche chhupta tha — ab upar tairti patti
          {"m_classType": "SetVariableAction", "m_SIGUID": 0, "m_variable": {"m_name": "tjW", "m_type": 2, "isLocalVar": False}, "m_newStringValue": "✕ English nahi bani — droid ka script nahi chala"},   # Java chale to pehli line ise saaf karti hai; na chale = yehi paigham
          sv("tb", ""), sv("tk", ""), sv("tr", ""), lint("tc", 0),
          JAVA_B,                                   # v135: Java mein internet nahi — sirf jaanch + body
          iff([strne("tb", "", True)]),
            JAVA_K,
            iff([strne("tk", "", True)]),
              sint("tjR", 8),
              HTTP,                                 # MacroDroid ki apni darkhwast (20 s, kul 35 s)
              sv("tk", ""),
              JAVA_P,
            END,
          END,
          sv("tb", ""), sv("tk", ""), sv("tr", ""),  # likhai / chaabi macro mein na rahe
          iff([strne("tx", "", True)]),
            sv("ct", ""), READ,                      # likhai beech mein badli? (malik likhta raha) = paste NAHI
            iff([strne("ct", "{lv=lt}", True)]),
              sv("tx", ""), {"m_classType": "SetVariableAction", "m_SIGUID": 0, "m_variable": {"m_name": "tjR", "m_type": 1, "isLocalVar": False}, "m_newIntValue": 4},
              FTH, fts("🔤 Likhai badal gayi — aakhir mein dobara .. lagayein", 6),
            END,
          END,
          iff([strne("tx", "", True)]),
            *pre,
            PASTE,
            *post,
            sv("lt", "{lv=tx}"),
            FTH,                                   # bana = patti band
          END,
          iff([gstr("tjW")]), FTH, fts("{v=tjW}", 8), END,
          sv("lq", "{lv=lt}"),
          expr(beat, "{system_time}"),
         END,
        END,
    ]
LV = [lvar("tx", 2), lvar("tq", 2), lvar("lq", 2), lvar("tb", 2), lvar("tk", 2), lvar("tr", 2), lvar("tc")]
GV = [var("tjK", 2), var("tjM", 2), var("tjU", 2), var("tjW", 2), var("tjN"), var("tjR"), var("tjC"), var("tjG"), var("tjL")]

# chhota macro: sirf chaabi lene ko (likhte wale macro par 'WhatsApp saamne' ki shart hai — webhook wahan ruk jata)
KEY = {"macroExportVersion": 1, "macro": {
    "m_name": "🔤 English · chaabi",
    "m_description": "Blue Khata (sirf malik) din mein ek dafa Gemini ki chaabi + model bhejti hai (webhook nt_tj -> tjK / tjM) — WhatsApp mein Roman Urdu likh kar aakhir mein '..' lagane par English isi se banti hai. Koi popup nahi.",
    "m_enabled": True, "m_completed": True, "m_GUID": 0, "aiGenerated": 1, "m_category": "Claude", "m_excludeLog": True,
    "localVariables": [],
    "m_triggerList": [{"m_classType": "WebHookTrigger", "m_SIGUID": T1, "identifier": "nt_tj", "variableWhiteListEnabled": True, "variableWhiteList": ["tjK", "tjM"]}],
    "m_actionList": [expr("tjG", "{system_time}")],
    "m_constraintList": []},
    "globalVariables": GV, "userIcons": None}
if __name__ == '__main__':
    json.dump(KEY, open(os.path.join(D, 'tarjuma.json'), 'w'), ensure_ascii=False, separators=(',', ':')); print('tarjuma ok')
