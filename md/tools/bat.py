# 🔋 Battery se pehle jagah (md pkg v142, malik 20 Dec 2026: '3 wala' -> 'Nahi 5 percent Ka baaad' -> chuna '5% se neeche har 1%')
#   Battery gir kar 5 / 4 / 3 / 2 / 1 % par aaye -> taza jagah (ForceLocationUpdate, 30 s tak) -> Firestore phoneRep/loc {k, ll 'lat,long', bt, at}
#   (rules 2.137; wahi chaabi ntU / ntK jo 📡 Phone report istemal karta hai). Sirf SAB SE TAZA jagah rehti hai (PATCH wohi doc).
#   App: 🖥️ PC scripts -> 📱 Phone report ke dabbe mein '📍 Aakhri jagah' + 🗺 Map (pc-drives.js). Charging par nahi (sirf girne wale trigger).
#   PATCH 2xx na de = Java POST + X-HTTP-Method-Override (phrep.py wala doosra raasta). Hindse: blN kitni dafa gayi · blC aakhri code (-1 link / jagah nahi).
#   Jagah / chaabi md/ (PUBLIC) mein kabhi nahi — sirf phone ke variable mein. Koi paigham nahi. AI nahi. Phone par azmaya nahi.
import json, os, re
from cb import iff, END, ELSE, lvar, var, gt, lt, expr
from phrep import java, streq, lsint, FALLJ
D = os.path.dirname(os.path.abspath(__file__))
LOCJ = '\n'.join([
 'String ev(String k) { try { String v = magicText.evaluateString("{" + k + "}"); return v == null ? "" : v.trim(); } catch (Throwable e) { return ""; } }',
 'try {',
 '  String Q = String.valueOf((char) 34), LB = String.valueOf((char) 123), RB = String.valueOf((char) 125);',
 '  String u = ev("v=ntU"), kk = ev("v=ntK"), ll = ev("last_loc_latlong").replace(" ", "");',
 '  if (u.indexOf("/awazNotes?") < 0 || !kk.matches("[A-Za-z0-9_-]+") || kk.length() < 16 || !ll.matches("-?[0-9]+[.][0-9]+,-?[0-9]+[.][0-9]+")) { variableSetter.setInt("blC", -1); return "0"; }',
 '  long bt = -1;',
 '  try { android.os.BatteryManager bm = (android.os.BatteryManager) appContext.getSystemService("batterymanager"); bt = bm.getIntProperty(4); } catch (Throwable e2) { }',
 '  String b = LB + Q + "fields" + Q + ":" + LB + Q + "k" + Q + ":" + LB + Q + "stringValue" + Q + ":" + Q + kk + Q + RB',
 '    + "," + Q + "ll" + Q + ":" + LB + Q + "stringValue" + Q + ":" + Q + ll + Q + RB',
 '    + "," + Q + "bt" + Q + ":" + LB + Q + "integerValue" + Q + ":" + Q + bt + Q + RB',
 '    + "," + Q + "at" + Q + ":" + LB + Q + "integerValue" + Q + ":" + Q + System.currentTimeMillis() + Q + RB + RB + RB;',
 '  variableSetter.setString("blU", u.replace("/awazNotes?", "/phoneRep/loc?"));',
 '  variableSetter.setString("blB", b);',
 '  return "1";',
 '} catch (Throwable e) { try { variableSetter.setInt("blC", -3); } catch (Throwable e4) { } return "err"; }'])
FALL = FALLJ.replace('prU', 'blU').replace('prB', 'blB').replace('prC', 'blC').replace('prN', 'blN')
for _j in (LOCJ, FALL): assert not re.search(r'\{(?![\s"])', _j), 'magic text jaisa {'
FLOC = {"m_classType": "ForceLocationUpdateAction", "m_SIGUID": 0, "timeoutSeconds": 30, "blockNextAction": True}   # rec.py jaisa
PATCH = {"m_classType": "HttpRequestAction", "m_SIGUID": 0, "requestConfig": {"requestType": 4, "urlToOpen": "{v=blU}", "requestTimeOutSeconds": 20, "contentType": "application/json",
         "contentBodySource": 0, "contentBodyText": "{v=blB}", "blockNextAction": True, "followRedirects": True, "headerParams": [], "queryParams": [],
         "saveResponseType": 0, "saveReturnCodeToVariable": True, "returnCodeVariableName": "blh", "useStaticContentBodyFile": True}}   # phrep.py PATCH jaisa
acts = [
    FLOC,
    java(LOCJ, "bl"),
    iff([streq("bl", "1")]),
      lsint("blh", 0), PATCH,
      iff([gt("blh", 199, True), lt("blh", 300, True)]),
        expr("blC", "{lv=blh}"), expr("blN", "{v=blN}+1"),
      ELSE,
        java(FALL, "bf"),
      END,
    END,
]
def bt(i): return {"m_classType": "BatteryLevelTrigger", "m_SIGUID": 112233445568120 + i, "m_decreasesTo": True, "m_batteryLevel": i, "m_option": 0}
BAT = {"macroExportVersion": 1, "macro": {
    "m_name": "🔋 Battery se pehle jagah",
    "m_description": "Battery gir kar 5, 4, 3, 2, 1 % par aaye = phone ki taza jagah Blue Khata ko (PC scripts -> Phone report -> 📍 Aakhri jagah + Map). Sirf sab se taza jagah rehti hai. Charging par nahi. Koi paigham nahi. AI nahi.",
    "m_enabled": True, "m_completed": True, "m_GUID": 0, "aiGenerated": 1, "m_category": "Claude",
    "localVariables": [lvar("bl", 2), lvar("bf", 2), lvar("blh", 1)],
    "m_triggerList": [bt(5), bt(4), bt(3), bt(2), bt(1)],
    "m_actionList": acts, "m_constraintList": []},
    "globalVariables": [var("blU", 2), var("blB", 2), var("blC"), var("blN"), var("ntU", 2), var("ntK", 2)], "userIcons": None}
if __name__ == '__main__':
    json.dump(BAT, open(os.path.join(D, 'bat.json'), 'w'), ensure_ascii=False, separators=(',', ':')); print('bat ok', len(acts), len(LOCJ))
