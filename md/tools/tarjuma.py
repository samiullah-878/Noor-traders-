# 🔤 English · likhte hi (md pkg v131, 12 Dec 2026)
#   Malik: 'koi aisa droid — main aisa (Roman Urdu) likhun aur English mein convert ho kar SMS jaye' -> plan OK ('Ok ha plane').
#   WhatsApp / WhatsApp Business ke message wale khane mein Roman Urdu likh kar aakhir mein DO NUQTE '..' = wohi likhai Gemini se English
#   ho kar usi khane mein (Paste, forceClear). SEND MALIK KHUD dabata hai (ghalat tarjuma khud na jaye). 2-4 s, internet zaroori.
#   Alag loop NAHI: 🧮 Hisaab · likhte hi (likhte.py) ke usi 0.8 s wale loop mein ek aur shaakh (TJ_ACTS) — screen do dafa nahi parhi jati.
#   Chaabi REPO MEIN NAHI (md/ PUBLIC): Blue Khata (sona.js tjSend, sirf malik, din mein ek dafa) Falcon wale device link par webhook
#   nt_tj?tjK=<Gemini key>&tjM=<model> -> globals tjK / tjM (neeche wala chhota macro '🔤 English · chaabi'). Phone report mein 30+ harf = '***'.
#   Request Java se (header x-goog-api-key — nayi 'AQ.' key URL mein nahi), background thread. Likhai tarjume ke dauran badal jaye = paste NAHI.
#   Hindse report: tjN (kitni dafa bana) · tjR (1 bana · 4 likhai badli · 5 net / Google ki ghalti · 6 khali jawab · 7 chaabi nahi) · tjC (aakhri HTTP code) · tjG (chaabi kab aayi).
#   AI: haan — sirf tarjuma (Gemini). Phone par azmaya nahi (javac + stubs se Java jaancha).
import json, os, re
from cb import iff, END, lvar, var, strne, expr, sint
from wasite import toast, sv
D = os.path.dirname(os.path.abspath(__file__))
T1 = 112233445569931

PROMPT = ("You translate chat messages for a Pakistani shop owner. Translate the message below from Roman Urdu / Urdu / Hindi "
          "(it may be mixed with English) into clear, natural, polite English. Keep names, numbers, amounts and dates exactly as written. "
          "If it is already English, only fix the grammar. Reply with ONLY the English message - no quotes, no notes, no explanation.\\n\\nMessage:\\n")

TJ = '\n'.join(['try {',
 '  variableSetter.setInt("tjR", 3);',
 '  variableSetter.setString("tjW", "", 2);',
 '  String s = magicText.evaluateString("{" + "lv=ct}"); if (s == null) return "";',
 '  String a = s.trim();',
 '  if (!a.endsWith("..")) return "";',
 '  int e = a.length();',
 '  while (e > 0 && (a.charAt(e - 1) == 46 || a.charAt(e - 1) == 32 || a.charAt(e - 1) == 10)) e--;',
 '  String t = a.substring(0, e);',
 '  if (t.length() < 2 || t.length() > 1500) return "";',
 '  boolean lt = false;',
 '  for (int i = 0; i < t.length(); i++) if (Character.isLetter(t.charAt(i))) lt = true;',
 '  if (!lt) return "";',
 '  String k = magicText.evaluateString("{" + "v=tjK}"); if (k == null) k = ""; k = k.trim();',
 '  variableSetter.setInt("tjL", k.length());',
 '  if (k.length() > 41 && k.charAt(0) == 104 && (k.length() % 2) == 1) {',
 '    try {',
 '      byte[] kb = new byte[(k.length() - 1) / 2];',
 '      for (int i = 0; i < kb.length; i++) kb[i] = (byte) Integer.parseInt(k.substring(1 + i * 2, 3 + i * 2), 16);',
 '      k = new String(kb, "UTF-8").trim();',
 '    } catch (Throwable eh) { k = ""; }',
 '  }',
 '  if (k.length() < 20 || k.indexOf(123) >= 0) { variableSetter.setString("tjW", "🔤 Chaabi nahi aayi — Blue Khata ek dafa kholein (malik login)", 2); variableSetter.setInt("tjR", 7); return ""; }',
 '  String m = magicText.evaluateString("{" + "v=tjM}"); if (m == null) m = ""; m = m.trim();',
 '  if (m.length() < 5 || !m.matches("[A-Za-z0-9._-]+")) m = "gemini-flash-latest";',
 '  org.json.JSONObject part = new org.json.JSONObject(); part.put("text", "' + PROMPT + '" + t);',
 '  org.json.JSONArray parts = new org.json.JSONArray(); parts.put(part);',
 '  org.json.JSONObject con = new org.json.JSONObject(); con.put("parts", parts);',
 '  org.json.JSONArray cons = new org.json.JSONArray(); cons.put(con);',
 '  org.json.JSONObject gc = new org.json.JSONObject(); gc.put("temperature", 0.2);',
 '  org.json.JSONObject root = new org.json.JSONObject(); root.put("contents", cons); root.put("generationConfig", gc);',
 '  java.net.HttpURLConnection c = (java.net.HttpURLConnection) new java.net.URL("https://generativelanguage.googleapis.com/v1beta/models/" + m + ":generateContent").openConnection();',
 '  c.setConnectTimeout(6000); c.setReadTimeout(15000);',
 '  c.setRequestMethod("POST"); c.setDoOutput(true);',
 '  c.setRequestProperty("Content-Type", "application/json; charset=utf-8");',
 '  c.setRequestProperty("x-goog-api-key", k);',
 '  java.io.OutputStream o = c.getOutputStream(); o.write(root.toString().getBytes("UTF-8")); o.close();',
 '  int rc = c.getResponseCode();',
 '  variableSetter.setInt("tjC", rc);',
 '  if (rc < 200 || rc > 299) { c.disconnect(); variableSetter.setString("tjW", "✕ English nahi bani (Google " + rc + ")", 2); variableSetter.setInt("tjR", 5); return ""; }',
 '  java.io.BufferedReader br = new java.io.BufferedReader(new java.io.InputStreamReader(c.getInputStream(), "UTF-8"));',
 '  StringBuilder sb = new StringBuilder(); String ln;',
 '  while ((ln = br.readLine()) != null) sb.append(ln).append((char) 10);',
 '  br.close(); c.disconnect();',
 '  org.json.JSONArray ps = new org.json.JSONObject(sb.toString()).getJSONArray("candidates").getJSONObject(0).getJSONObject("content").getJSONArray("parts");',
 '  StringBuilder out = new StringBuilder();',
 '  for (int i = 0; i < ps.length(); i++) { org.json.JSONObject p = ps.getJSONObject(i); if (p.optBoolean("thought", false)) continue; out.append(p.optString("text", "")); }',
 '  String r = out.toString().trim();',
 '  if (r.length() >= 2 && r.charAt(0) == 34 && r.charAt(r.length() - 1) == 34) r = r.substring(1, r.length() - 1).trim();',
 '  if (r.length() == 0) { variableSetter.setString("tjW", "✕ English khali aayi — dobara .. lagayein", 2); variableSetter.setInt("tjR", 6); return ""; }',
 '  int n = 0; try { n = Integer.parseInt(magicText.evaluateString("{" + "v=tjN}").trim()); } catch (Throwable e1) { n = 0; }',
 '  variableSetter.setInt("tjN", n + 1); variableSetter.setInt("tjR", 1);',
 '  return r;',
 '} catch (Throwable e) {',
 '  try { variableSetter.setString("tjW", "✕ English nahi bani — internet dekhein", 2); variableSetter.setInt("tjR", 5); } catch (Throwable e2) { }',
 '  return "";',
 '}'])
_bad = [mm.start() for mm in re.finditer(r'\{(?![\s"])', TJ)]
assert not _bad, ('magic text jaisa {', [TJ[i:i + 24] for i in _bad])

def has(n, v): return {"m_classType": "MacroDroidVariableConstraint", "m_SIGUID": 0, "m_variable": {"m_name": n, "m_type": 2, "isLocalVar": True},
                       "m_stringValue": v, "m_stringComparisonType": 1, "enableRegex": False}
gstr = lambda n: {"m_classType": "MacroDroidVariableConstraint", "m_SIGUID": 0, "m_variable": {"m_name": n, "m_type": 2, "isLocalVar": False},
                  "m_stringValue": "", "m_stringComparisonType": 0, "m_stringEqual": False}
JAVA = {"m_classType": "JavaAction", "m_SIGUID": 0, "scriptText": TJ, "blockNextAction": True, "responseVariableName": "tx", "runInBackgroundThread": True}
TQ = '\n'.join(['try {',
 '  String s = magicText.evaluateString("{" + "lv=ct}"); if (s == null) return "";',
 '  String a = s.trim();',
 '  if (a.length() > 3 && a.endsWith("..")) return "1";',
 '  return "";',
 '} catch (Throwable e) { return ""; }'])
JAVAQ = {"m_classType": "JavaAction", "m_SIGUID": 0, "scriptText": TQ, "blockNextAction": True, "responseVariableName": "tq", "runInBackgroundThread": False}
PASTE = {"m_classType": "UIInteractionAction", "m_SIGUID": 0, "action": 4,
         "uiInteractionConfiguration": {"type": "Paste", "useClipboard": False, "forceClear": True, "text": "{lv=tx}"}}

def acts(READ):
    """likhte.py ke loop ke andar: ct = khane ki likhai (abhi parhi), lt = pichhli dekhi likhai. READ = wohi GetTextByViewId action (dobara parhne ko)."""
    return [
        iff([strne("ct", "{lv=lq}", True), strne("ct", "", True)]),
         sv("lq", "{lv=ct}"),
         sv("tq", ""),
         JAVAQ,
         iff([strne("tq", "", True)]),
          sv("lt", "{lv=ct}"),
          sv("tx", ""),
          expr("hlB", "{system_time}+30"),          # tarjume ke 2-20 s mein doosra loop na shuru ho (dhadkan aage ki)
          sint("tjR", 2),                            # v132: 2 = shaakh chali (Java se pehle) · 3 = Java shuru hua
          toast("⏳ English ban rahi hai…"),        # v132: malik ko pata chale ke '..' pakra gaya (pehle khamosh tha)
          {"m_classType": "SetVariableAction", "m_SIGUID": 0, "m_variable": {"m_name": "tjW", "m_type": 2, "isLocalVar": False}, "m_newStringValue": "✕ English nahi bani — droid ka script nahi chala"},   # Java chale to pehli line ise saaf karti hai; na chale = yehi paigham
          JAVA,
          iff([strne("tx", "", True)]),
            sv("ct", ""), READ,                      # likhai beech mein badli? (malik likhta raha) = paste NAHI
            iff([strne("ct", "{lv=lt}", True)]),
              sv("tx", ""), {"m_classType": "SetVariableAction", "m_SIGUID": 0, "m_variable": {"m_name": "tjR", "m_type": 1, "isLocalVar": False}, "m_newIntValue": 4},
              toast("🔤 Likhai badal gayi — aakhir mein dobara .. lagayein"),
            END,
          END,
          iff([strne("tx", "", True)]),
            PASTE,
            sv("lt", "{lv=tx}"),
          END,
          iff([gstr("tjW")]), toast("{v=tjW}"), END,
          sv("lq", "{lv=lt}"),
          expr("hlB", "{system_time}"),
         END,
        END,
    ]
LV = [lvar("tx", 2), lvar("tq", 2), lvar("lq", 2)]
GV = [var("tjK", 2), var("tjM", 2), var("tjW", 2), var("tjN"), var("tjR"), var("tjC"), var("tjG"), var("tjL")]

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
