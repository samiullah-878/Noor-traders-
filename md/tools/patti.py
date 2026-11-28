# 👆 Kinare ki patti (malik 29 Nov 2026: OnePlus Smart Sidebar ki tasveer — 'kya wo tile yahan aa sakta hai' -> OK)
#   OnePlus ka sidebar sirf apps leta hai; MacroDroid ke drawer ke button macro JSON se nahi bante (app ki apni setting).
#   Is liye: screen ke UPAR BAAYEIN kinare se andar ki taraf swipe (SwipeTrigger: Top Left, Across) -> chhoti list:
#     📞 Call (v97, dial.py) · 📋 Clipboard · 📝 Reminder · 💬 WhatsApp bina save · 🌐 Koi bhi site -> wohi macro chalta hai (ForceMacroRun, naam se).
#   Baayein is liye ke OnePlus ka sidebar daayein hai (takrao nahi). Tiles waise hi rehte hain.
#   Popup ke dauran sbAsk / shAsk = abhi + 40 (raat-band / sehat lock MacroDroid ki khirki Home na karein), chunne ke baad purani qeemat.
#   Naam badlo to NAMES bhi (clip.py / remind.py / wasite.py ke m_name). AI nahi. Phone par azmaya nahi (OxygenOS par swipe handle).
import json, os
from cb import iff, END, expr, lvar, var, NOW
from wasite import streq, sv
D = os.path.dirname(os.path.abspath(__file__))
T1 = 112233445570001
NAMES = [("a0", "📞 Call (list + number likh kar)", "📞 Call"), ("a1", "📋 Clipboard", "📋 Clipboard"), ("a2", "📝 Reminder", "📝 Reminder"),
         ("a3", "💬 WhatsApp bina save", "💬 WhatsApp bina save"), ("a4", "🌐 Koi bhi site", "🌐 Koi bhi site")]
DIC = {"m_name": "ra", "m_type": 4, "isLocalVar": True, "m_stringValue": ""}
def run(nm): return {"m_classType": "ForceMacroRunAction", "m_SIGUID": 0, "m_macroName": nm, "getByName": True, "m_GUID": 1,
                     "m_ignoreConstraints": True, "m_useOffStatus": False, "m_waitToComplete": False}
acts = [
    expr("oA", "{v=sbAsk}", True), expr("oS", "{v=shAsk}", True),
    expr("sbAsk", NOW + "+40"), expr("shAsk", NOW + "+40"),
    sv("rk", ""),
    sv("rj", json.dumps({k: lab for k, lab, _ in NAMES}, ensure_ascii=False)),
    {"m_classType": "JsonParseAction", "m_SIGUID": 0, "stringVarName": "rj", "dictionaryVarName": "ra", "parseColors": False},
    {"m_classType": "SelectionDialogAction", "m_SIGUID": 0, "option": 1, "dictionaryVarName": "ra", "message": "<b>👆 Jaldi ke kaam</b>",
     "htmlFormat": True, "textColor": -15658735, "bgColor": -1, "buttonStyle": 3, "saveKeyVariable": {"variableName": "rk"},
     "preventBackButtonClose": False, "continueMacroOnBackPress": True, "showDictionaryKeys": False, "hasDefault": False},
    expr("sbAsk", "{lv=oA}"), expr("shAsk", "{lv=oS}"),
]
for k, _, nm in NAMES:
    acts += [iff([streq("rk", k, True)]), run(nm), END]
PT = {"macroExportVersion": 1, "macro": {
    "m_name": "👆 Kinare ki patti",
    "m_description": "Chhota tairta gol button 👆 (ya upar baayein kinare se swipe) = chhoti list: Call · Clipboard · Reminder · WhatsApp bina save · Koi bhi site. Wohi kaam jo upar ke tiles karte hain. AI nahi.",
    "m_enabled": True, "m_completed": True, "m_GUID": 0, "aiGenerated": 1, "m_category": "Claude",
    "localVariables": [lvar("oA"), lvar("oS"), lvar("rk", 2), lvar("rj", 2), DIC],
    "m_triggerList": [{"m_classType": "SwipeTrigger", "m_SIGUID": T1, "m_swipeStartArea": 0, "m_swipeMotion": 0},
                      # v98: chhota tairta gol button (malik: 'gol button wala idea sahi hai') — swipe bhi rehta hai
                      {"m_classType": "FloatingButtonTrigger", "m_SIGUID": T1 + 1, "identifier": "ntPatti", "m_size": 1, "m_alpha": 45, "m_padding": 8,
                       "m_iconBgColor": -13882322, "m_transparentBackground": True, "iconType": 1, "iconText": "◉", "iconTextColor": -7829368,
                       "fixedLocation": False, "forceLocation": True, "usePercentForLocation": True, "useScreenCoordinates": True,
                       "xLocation": 86, "yLocation": 58, "vibrateOnClick": False, "longPressEnabled": False, "m_showOnLockScreen": False}],
    "m_actionList": acts, "m_constraintList": []},
    "globalVariables": [var("sbAsk"), var("shAsk")], "userIcons": None}
if __name__ == '__main__':
    json.dump(PT, open(os.path.join(D, 'patti.json'), 'w'), ensure_ascii=False, separators=(',', ':')); print('patti ok', len(acts))
