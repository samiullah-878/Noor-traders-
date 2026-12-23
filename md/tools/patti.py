# 👆 Kinare ki patti / tairta button
#   v96 (29 Nov 2026): upar baayein kinare se swipe -> chhoti list. v98: tairta gol button. v100: transparent.
#   v102 (malik 29 Nov: 'jahan gol daira ho wahin khule · jagah fix theek hai, ghoomne wala khul jaye'): MacroDroid ki list hamesha screen ke beech khulti hai
#     (jagah ka option nahi) — is liye iPhone jaisa: gol button (jagah PAKKI, daayein kinara) dabao = us ke gird 4 chhote gol button
#     📞 Call · 📋 Clipboard · 📝 Reminder · 💬 WhatsApp; dobara dabao / kisi par tap = band. Har chhota button isi macro ka apna FloatingButtonTrigger,
#     dikhana / chhupana FloatingButtonConfigureAction (enableOption 1 / 2) — pkg.fix triggerGuid / macroGuid khud bharta hai. Macro chalu / boot = chhote chhupe.
#   Swipe wali list (bina 🌐 Site — malik ne 'Koi bhi site' hamesha band karwaya) fallback ke taur par rehti hai.
#   Popup ke dauran sbAsk / shAsk = abhi + 40. Naam badlo to NAMES bhi. AI nahi. Phone par azmaya nahi (chhote button ki jagah / chhupna).
import json, os
from cb import iff, END, ELSE, expr, lvar, var, NOW, trig, gt, sint
from wasite import streq, sv
D = os.path.dirname(os.path.abspath(__file__))
T1 = 112233445570001
TSW, TMAIN, TEN, TBOOT = T1, T1 + 1, T1 + 2, T1 + 3
MNAME = "👆 Kinare ki patti"
# (key, list ki line, macro ka naam, button ka nishan, x %, y %)
#   v104 (malik 29 Nov: 'screen ke beech hai, ek side par laga do'): gol daira nahi — daayein kinare par seedhi qatar (◉ ke upar 2, neeche 2), x = MX.
NAMES = [("a0", "📞 Call (list + number likh kar)", "📞 Call", "📞", 86, 42), ("a1", "📋 Clipboard", "📋 Clipboard", "📋", 86, 50),
         ("a2", "📝 Reminder", "📝 Reminder", "📝", 86, 66), ("a3", "💬 WhatsApp bina save", "💬 WhatsApp bina save", "💬", 86, 74),
         ("a4", "📋 Is chat ka number copy", "📋 Chat ka number", "🔢", 86, 82),   # v111 (chatnum.py)
         ("a5", "🖼 Wallpaper board jorein (Pinterest)", "🖼 Wallpaper · Pinterest se", "🖼", 86, 90),   # v113 (wallpaper.py)
         ("a6", "🧹 History saaf (calls · WhatsApp chat)", "🧹 History saaf", "🧹", 86, 94),   # v128 (hsaaf.py)
         ("a7", "🎤 Bol kar reminder", "🎤 Bol kar reminder", "🎤", 86, 34)]   # v149 (bol.py)
MX, MY = 86, 58
#   v105 (malik 29 Nov: 'is ko khatam kar do'): tairta button (◉ + 4 chhote) BAND — sirf swipe wali list. Wapas = FLOAT_ON True.
FLOAT_ON = False
DARK = -13882322
def tk(i): return T1 + 10 + i
def ident(i): return "ntP%d" % i
DIC = {"m_name": "ra", "m_type": 4, "isLocalVar": True, "m_stringValue": ""}
def run(nm): return {"m_classType": "ForceMacroRunAction", "m_SIGUID": 0, "m_macroName": nm, "getByName": True, "m_GUID": 1,
                     "m_ignoreConstraints": True, "m_useOffStatus": False, "m_waitToComplete": False}
def child_trig(i):
    _, _, _, ic, x, y = NAMES[i]
    return {"m_classType": "FloatingButtonTrigger", "m_SIGUID": tk(i), "identifier": ident(i), "m_size": 1, "m_alpha": 92, "m_padding": 8,
            "m_iconBgColor": DARK, "m_transparentBackground": False, "iconType": 1, "iconText": ic, "iconTextColor": -1,
            "fixedLocation": True, "forceLocation": True, "usePercentForLocation": True, "useScreenCoordinates": True,
            "xLocation": x, "yLocation": y, "vibrateOnClick": False, "longPressEnabled": False, "m_showOnLockScreen": False}
def cfg(i, en):
    _, _, _, ic, x, y = NAMES[i]
    return {"m_classType": "FloatingButtonConfigureAction", "m_SIGUID": 0, "enableOption": en, "triggerGuid": tk(i), "macroGuid": 0, "macroName": MNAME,
            "identifier": ident(i), "iconBgColor": DARK, "alpha": 92, "size": 1, "transparentBackground": False, "updateLocation": True,
            "xLocation": x, "yLocation": y, "padding": 8, "usePercentForLocation": True, "useScreenCoordinates": True, "preventRemoveByDrag": True,
            "iconType": 1, "iconText": ic, "iconTextColor": -1, "fixedLocation": True, "isInitialised": True}
N = range(len(NAMES))
def hide(): return [cfg(i, 2) for i in N] + [sint("ptOpen", 0)]
def show(): return [cfg(i, 1) for i in N] + [sint("ptOpen", 1)]
acts = []
for t, nm in () if not FLOAT_ON else ((TEN, "Macro Enabled"), (TBOOT, "Device Boot")):
    acts += [iff([trig(t, nm)])] + hide() + [END]
if FLOAT_ON: acts += [iff([trig(TMAIN, "Floating Button")]),
           iff([gt("ptOpen", 0)])] + hide() + [ELSE] + show() + [END,
         END]
for i in (N if FLOAT_ON else ()):
    acts += [iff([trig(tk(i), "Floating Button")])] + hide() + [run(NAMES[i][2]), END]
acts += [iff([trig(TSW, "Swipe Screen")]),
    expr("oA", "{v=sbAsk}", True), expr("oS", "{v=shAsk}", True),
    expr("sbAsk", NOW + "+40"), expr("shAsk", NOW + "+40"),
    sv("rk", ""),
    sv("rj", json.dumps({n[0]: n[1] for n in NAMES}, ensure_ascii=False)),
    {"m_classType": "JsonParseAction", "m_SIGUID": 0, "stringVarName": "rj", "dictionaryVarName": "ra", "parseColors": False},
    {"m_classType": "SelectionDialogAction", "m_SIGUID": 0, "option": 1, "dictionaryVarName": "ra", "message": "<b>👆 Jaldi ke kaam</b>",
     "htmlFormat": True, "textColor": -15658735, "bgColor": -1, "buttonStyle": 3, "saveKeyVariable": {"variableName": "rk"},
     "preventBackButtonClose": False, "continueMacroOnBackPress": True, "showDictionaryKeys": False, "hasDefault": False},
    expr("sbAsk", "{lv=oA}"), expr("shAsk", "{lv=oS}")]
for n in NAMES:
    acts += [iff([streq("rk", n[0], True)]), run(n[2]), END]
acts += [END]
PT = {"macroExportVersion": 1, "macro": {
    "m_name": MNAME,
    "m_description": "Upar baayein kinare se swipe = chhoti list Call · Clipboard · Reminder · WhatsApp · Chat ka number · Wallpaper board · History saaf · Bol kar reminder. Tairta button band (malik). AI nahi.",
    "m_enabled": True, "m_completed": True, "m_GUID": 0, "aiGenerated": 1, "m_category": "Claude",
    "localVariables": [lvar("oA"), lvar("oS"), lvar("rk", 2), lvar("rj", 2), DIC],
    "m_triggerList": [{"m_classType": "SwipeTrigger", "m_SIGUID": TSW, "m_swipeStartArea": 0, "m_swipeMotion": 0}] + ([] if not FLOAT_ON else [
                      {"m_classType": "FloatingButtonTrigger", "m_SIGUID": TMAIN, "identifier": "ntPatti", "m_size": 1, "m_alpha": 45, "m_padding": 8,
                       "m_iconBgColor": DARK, "m_transparentBackground": True, "iconType": 1, "iconText": "◉", "iconTextColor": -7829368,
                       "fixedLocation": True, "forceLocation": True, "usePercentForLocation": True, "useScreenCoordinates": True,
                       "xLocation": MX, "yLocation": MY, "vibrateOnClick": False, "longPressEnabled": False, "m_showOnLockScreen": False},
                      {"m_classType": "MacroEnabledTrigger", "m_SIGUID": TEN},
                      {"m_classType": "BootTrigger", "m_SIGUID": TBOOT}] + [child_trig(i) for i in N]),
    "m_actionList": acts, "m_constraintList": []},
    "globalVariables": [var("sbAsk"), var("shAsk"), var("ptOpen")], "userIcons": None}
if __name__ == '__main__':
    json.dump(PT, open(os.path.join(D, 'patti.json'), 'w'), ensure_ascii=False, separators=(',', ':')); print('patti ok', len(acts))
