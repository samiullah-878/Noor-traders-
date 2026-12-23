# 📡 Phone report — md pkg v126 (9 Dec 2026)
#   Malik: 'report email ki bajaye … es ko PC ke saath connect karwa lo, wo report bhejta rahe' + 'PC script mein bhi daal do' + OK.
#   Har 30 min (alarm se) + phone shuru + app ka '📡 Abhi maango' (webhook nt_rep?prW=app) + har update ke baad (🤖 Claude Remote 5 isay chalata hai):
#     ExportMacros (nt-rep, Remote wala folder) -> Java: chaabi / password / lambi chaabi jaisi likhai chhupa kar (Remote ka hi qaida) ->
#     t = har macro 'ON / off naam  A<actions>' · v = har global variable 'naam=qeemat' (likhai SIRF lambai <N> — number / naam / link / chaabi kabhi nahi)
#     + ac (MacroDroid accessibility 1 / 0) · bt (battery %) · rv (aakhri laga pkg — have5.txt) · w (kyun bheja)
#   -> Firestore phoneRep/cur (PATCH, wahi chaabi ntK = blueAccess/awazKey jo 📝 Reminder / 💧 sehat istemal karte hain — rules 2.128)
#   -> server PC doctor (phone-rep.js) C:\khata-sync\phone-report.txt likhta hai — Claude wahan se parhta hai; app Settings → 🖥️ PC scripts → 📱 dabba.
#   v148: EK likhai poori jati hai — ltC (lita.py: Netflix / Prime ki screenon ke naam, zaati kuch nahi); baqi har likhai sirf lambai.
#   PATCH na chale = Java POST + X-HTTP-Method-Override (doosra raasta). Hindse report mein khud: prN (kitni dafa gaya) · prC (aakhri code; -1 link nahi ·
#   -2 export nahi · -3 ghalti). Email wala purana raasta (Remote) waise hi. Koi paigham / toast nahi. AI nahi. Phone par azmaya nahi.
import json, os, re
from cb import iff, END, ELSE, lvar, var, gt, lt, expr, sint
D = os.path.dirname(os.path.abspath(__file__))
DIR = "/storage/emulated/0/MacroDroid/Claude"
NAME = '📡 Phone report'
T1, T2, T3, T4 = 112233445569921, 112233445569922, 112233445569923, 112233445569924

REPJ = '\n'.join([
 'import java.io.*;',
 'import org.json.*;',
 'String rdf(File f) {',
 '  BufferedReader r = new BufferedReader(new InputStreamReader(new FileInputStream(f), "UTF-8"));',
 '  StringBuilder sb = new StringBuilder(); String line;',
 '  while ((line = r.readLine()) != null) sb.append(line).append("\\n");',
 '  r.close(); return sb.toString();',
 '}',
 'String je(String s) {',
 '  StringBuilder e = new StringBuilder();',
 '  for (int j = 0; j < s.length(); j++) { char c = s.charAt(j);',
 '    if (c == 34) e.append((char) 92).append((char) 34); else if (c == 92) e.append((char) 92).append((char) 92);',
 '    else if (c == 10) e.append((char) 92).append("n"); else if (c < 32) e.append(" "); else e.append(c); }',
 '  return e.toString();',
 '}',
 'String sf(String k, String v) { String Q = String.valueOf((char) 34); return Q + k + Q + ":" + String.valueOf((char) 123) + Q + "stringValue" + Q + ":" + Q + je(v) + Q + String.valueOf((char) 125); }',
 'String nf(String k, long v) { String Q = String.valueOf((char) 34); return Q + k + Q + ":" + String.valueOf((char) 123) + Q + "integerValue" + Q + ":" + Q + v + Q + String.valueOf((char) 125); }',
 'try {',
 '  String Q = String.valueOf((char) 34), BS = String.valueOf((char) 92), LB = String.valueOf((char) 123), RB = String.valueOf((char) 125);',
 '  String u = magicText.evaluateString("{" + "v=ntU}"); if (u == null) u = "";',
 '  String kk = magicText.evaluateString("{" + "v=ntK}"); if (kk == null) kk = ""; kk = kk.trim();',
 '  if (u.indexOf("/awazNotes?") < 0 || kk.length() < 24 || kk.indexOf(Q) >= 0 || kk.indexOf(BS) >= 0) { variableSetter.setInt("prC", -1); return "nolink"; }',
 '  File f = new File("' + DIR + '/nt-rep.mdr");',
 '  if (!f.exists()) { variableSetter.setInt("prC", -2); return "noexp"; }',
 '  String s = rdf(f);',
 '  s = s.replaceAll("(?i)\\"(k|key|token|pw|password|apiKey|bankKey|gaariKey|awazKey|encryptionPassword|basicAuthPassword)\\"\\\\s*:\\\\s*\\"[^\\"]*\\"", "\\"$1\\":\\"***\\"");',
 '  s = s.replaceAll("(?i)(key|token|k|pass|pw)=[^&\\"\\\\s]+", "$1=***");',
 '  s = s.replaceAll("(?=[A-Za-z0-9_-]*[0-9])[A-Za-z0-9_-]" + LB + "30," + RB, "***");',
 '  JSONObject ex = new JSONObject(s);',
 '  java.util.Iterator it = ex.keys(); JSONArray ms = null; JSONArray vs = null;',
 '  while (it.hasNext()) {',
 '    String k = (String) it.next(); JSONArray a = ex.optJSONArray(k);',
 '    if (a == null || a.length() == 0) continue;',
 '    JSONObject o0 = a.optJSONObject(0); if (o0 == null) continue;',
 '    if (o0.has("m_triggerList") && ms == null) ms = a;',
 '    if (o0.has("m_name") && o0.has("m_type") && !o0.has("m_triggerList") && vs == null) vs = a;',
 '  }',
 '  StringBuilder t = new StringBuilder();',
 '  if (ms != null) for (int i = 0; i < ms.length() && t.length() < 8500; i++) {',
 '    JSONObject m = ms.getJSONObject(i); JSONArray ac = m.optJSONArray("m_actionList");',
 '    t.append(m.optBoolean("m_enabled", true) ? "ON  " : "off ").append(m.optString("m_name")).append("  A").append(ac == null ? 0 : ac.length()).append("\\n");',
 '  }',
 '  StringBuilder w = new StringBuilder();',
 '  if (vs != null) for (int i = 0; i < vs.length() && w.length() < 8500; i++) {',
 '    JSONObject v = vs.getJSONObject(i); int ty = v.optInt("m_type", -1); String val;',
 '    if (ty == 2 && "ltC".equals(v.optString("m_name"))) val = v.optString("m_stringValue", "").replaceAll("[^A-Za-z0-9_.,+]", "");',
 '    else if (ty == 2) val = "<" + v.optString("m_stringValue", "").length() + ">";',
 '    else if (ty == 0) val = v.optBoolean("m_booleanValue", false) ? "T" : "F";',
 '    else if (ty == 1) val = String.valueOf(v.optLong("m_intValue", 0));',
 '    else if (ty == 3) val = String.valueOf(v.optDouble("m_decimalValue", 0));',
 '    else val = "dict";',
 '    w.append(v.optString("m_name")).append("=").append(val).append(" ");',
 '  }',
 '  long acc = 0;',
 '  try { String en = android.provider.Settings.Secure.getString(appContext.getContentResolver(), "enabled_accessibility_services"); if (en != null && en.toLowerCase().indexOf("macrodroid") >= 0) acc = 1; } catch (Throwable e1) { }',
 '  long bt = -1;',
 '  try { android.os.BatteryManager bm = (android.os.BatteryManager) appContext.getSystemService("batterymanager"); bt = bm.getIntProperty(4); } catch (Throwable e2) { }',
 '  String rv = "";',
 '  try { File hf = new File("' + DIR + '/have5.txt"); if (hf.exists()) { BufferedReader h = new BufferedReader(new InputStreamReader(new FileInputStream(hf), "UTF-8")); rv = h.readLine(); h.close(); } } catch (Throwable e3) { }',
 '  if (rv == null) rv = ""; rv = rv.trim(); if (rv.length() > 20) rv = rv.substring(0, 20);',
 '  String why = magicText.evaluateString("{" + "v=prW}"); if (why == null) why = ""; why = why.trim();',
 '  if (why.length() == 0 || why.indexOf("prW") >= 0) why = "30 min"; if (why.length() > 40) why = why.substring(0, 40);',
 '  String b = LB + Q + "fields" + Q + ":" + LB + sf("k", kk) + "," + sf("w", why) + "," + sf("rv", rv) + "," + sf("t", t.toString()) + "," + sf("v", w.toString())',
 '    + "," + nf("ac", acc) + "," + nf("bt", bt) + "," + nf("at", System.currentTimeMillis()) + RB + RB;',
 '  variableSetter.setString("prU", u.replace("/awazNotes?", "/phoneRep/cur?"));',
 '  variableSetter.setString("prB", b);',
 '  variableSetter.setString("prW", "");',
 '  return "1";',
 '} catch (Throwable e) { try { variableSetter.setInt("prC", -3); } catch (Throwable e4) { } return "err"; }'])

# doosra raasta: HttpRequest PATCH 2xx na de to Java POST + X-HTTP-Method-Override (network = peeche ki thread)
FALLJ = '\n'.join([
 'try {',
 '  String u = magicText.evaluateString("{" + "v=prU}"); String b = magicText.evaluateString("{" + "v=prB}");',
 '  if (u == null || b == null || u.length() < 20 || b.length() < 20) return "0";',
 '  java.net.HttpURLConnection c = (java.net.HttpURLConnection) new java.net.URL(u).openConnection();',
 '  c.setRequestMethod("POST"); c.setRequestProperty("X-HTTP-Method-Override", "PATCH");',
 '  c.setRequestProperty("Content-Type", "application/json; charset=utf-8");',
 '  c.setConnectTimeout(15000); c.setReadTimeout(15000); c.setDoOutput(true);',
 '  java.io.OutputStream o = c.getOutputStream(); o.write(b.getBytes("UTF-8")); o.close();',
 '  int rc = c.getResponseCode(); c.disconnect();',
 '  variableSetter.setInt("prC", rc);',
 '  if (rc >= 200 && rc < 300) { int n = 0; try { n = Integer.parseInt(magicText.evaluateString("{" + "v=prN}").trim()); } catch (Throwable e1) { n = 0; } variableSetter.setInt("prN", n + 1); }',
 '  return String.valueOf(rc);',
 '} catch (Throwable e) { try { variableSetter.setInt("prC", 0); } catch (Throwable e2) { } return "0"; }'])

for _j in (REPJ, FALLJ):
    _bad = [m.start() for m in re.finditer(r'\{(?![\s"])', _j)]
    assert not _bad, ('magic text jaisa {', [_j[i:i + 24] for i in _bad])


def java(src, res, bg=True): return {"m_classType": "JavaAction", "m_SIGUID": 0, "scriptText": src, "blockNextAction": True, "responseVariableName": res, "runInBackgroundThread": bg}
def streq(n, v): return {"m_classType": "MacroDroidVariableConstraint", "m_SIGUID": 0, "m_variable": {"m_name": n, "m_type": 2, "isLocalVar": True},
                         "m_stringValue": v, "m_stringComparisonType": 0, "m_stringEqual": True}
def lsint(n, v): return {"m_classType": "SetVariableAction", "m_SIGUID": 0, "m_variable": {"m_name": n, "m_type": 1, "isLocalVar": True}, "m_newIntValue": v}
PATCH = {"m_classType": "HttpRequestAction", "m_SIGUID": 0, "requestConfig": {"requestType": 4, "urlToOpen": "{v=prU}", "requestTimeOutSeconds": 20, "contentType": "application/json",
         "contentBodySource": 0, "contentBodyText": "{v=prB}", "blockNextAction": True, "followRedirects": True, "headerParams": [], "queryParams": [],
         "saveResponseType": 0, "saveReturnCodeToVariable": True, "returnCodeVariableName": "prh", "useStaticContentBodyFile": True}}   # 📝 remind.py PUSH jaisa
EXPORT = {"m_classType": "ExportMacrosAction", "m_SIGUID": 0, "option": 0, "m_fileName": "nt-rep", "useAllFilesAccess": True, "allFilesPath": DIR}

acts = [
    EXPORT,
    java(REPJ, "pr"),
    iff([streq("pr", "1")]),
      lsint("prh", 0), PATCH,
      iff([gt("prh", 199, True), lt("prh", 300, True)]),
        expr("prC", "{lv=prh}"), expr("prN", "{v=prN}+1"),
      ELSE,
        java(FALLJ, "pf"),
      END,
    END,
]
GV = [var("prU", 2), var("prB", 2), var("prW", 2), var("prC"), var("prN"), var("ntU", 2), var("ntK", 2)]
PR = {"macroExportVersion": 1, "macro": {
    "m_name": NAME,
    "m_description": "Har 30 min + phone shuru + app ka 📡 Abhi maango + har update ke baad: macros ka ON / off aur ginti ke hindse (likhai sirf lambai — number / naam / chaabi nahi) Blue Khata ko -> dukan ka PC file banata hai. Koi paigham nahi. AI nahi.",
    "m_enabled": True, "m_completed": True, "m_GUID": 0, "aiGenerated": 1, "m_category": "Claude",
    "localVariables": [lvar("pr", 2), lvar("pf", 2), lvar("prh")],
    "m_triggerList": [
        {"m_classType": "RegularIntervalTrigger", "m_SIGUID": T1, "m_seconds": 1800, "m_useAlarm": True},
        {"m_classType": "BootTrigger", "m_SIGUID": T2},
        {"m_classType": "WebHookTrigger", "m_SIGUID": T3, "identifier": "nt_rep", "variableWhiteListEnabled": True, "variableWhiteList": ["prW"]},
        {"m_classType": "MacroEnabledTrigger", "m_SIGUID": T4}],
    "m_actionList": acts},
    "globalVariables": GV, "userIcons": None}
