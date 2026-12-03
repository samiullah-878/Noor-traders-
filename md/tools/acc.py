# 🛠 MacroDroid accessibility khud ON (Falcon "Screen Content - Accessibility Required") — bank app khuli ho to NAHI
# v110 (3 Dec, malik: 'OnePlus par MacroDroid ~1 baje band ho jata hai — sahi kar do'):
#   pehle macro-level shart bankOn == false thi — 🏦 Bank mode phansa reh jaye (loop beech mein ruka: MacroDroid band /
#   update) to bankOn hamesha true = yeh macro KABHI na chalta aur accessibility band hi rehti. Ab: bank app saamne nahi +
#   Bank mode ki dhadkan (bkBeat) 45 s purani = phansa hua -> wohi RESTORE (bank.py) + bankOn false. Har khud-ON ki ginti
#   accN + waqt accT, phansa Bank mode accB (phone report mein hindse — kab / kyun band hoti hai).
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from bank import RESTORE
D = os.path.dirname(os.path.abspath(__file__))
SVC = ["com.arlosoft.macrodroid/com.arlosoft.macrodroid.MacroDroidAccessibilityService",
       "com.arlosoft.macrodroid/com.arlosoft.macrodroid.action.services.UIInteractionAccessibilityService"]
NMS = ["MacroDroid", "MacroDroid UI Interaction"]
BANK = ["com.hbl.android.hblmobilebanking", "com.ofss.digx.mobile.obdx.bahl", "com.alhabib.digitalapp",
        "com.base.bankalfalah", "com.techlogix.mobilinkcustomer", "pk.com.telenor.phoenix"]
BNM = ["HBL Mobile", "AL Habib Mobile", "AL Habib Digital", "Alfa", "JazzCash", "easypaisa"]
def off(i): return {"m_classType": "AccessibilityServiceStateConstraint", "m_SIGUID": 0, "option": 1, "idList": [SVC[i]], "nameList": [NMS[i]]}
notBank = {"m_classType": "ActiveApplicationConstraint", "m_SIGUID": 0, "m_active": False, "m_foreground": True,
           "m_packageNameList": BANK, "m_applicationNameList": BNM, "usePackageNameOption": 0, "mechanismOption": 2}
def gv(n, t): return {"m_name": n, "m_type": t, "isLocalVar": False}
def boolc(n, val): return {"m_classType": "MacroDroidVariableConstraint", "m_SIGUID": 0, "m_variable": gv(n, 0), "m_booleanValue": val}
def gt(n, x): return {"m_classType": "MacroDroidVariableConstraint", "m_SIGUID": 0, "m_variable": gv(n, 1), "m_intGreaterThan": True, "m_intValue": x}
def expr(n, e): return {"m_classType": "SetVariableAction", "m_SIGUID": 0, "m_variable": gv(n, 1), "m_intExpression": True, "m_expression": e}
def setb(n, v): return {"m_classType": "SetVariableAction", "m_SIGUID": 0, "m_variable": gv(n, 0), "m_newBooleanValue": v}
def java(code, resp): return {"m_classType": "JavaAction", "m_SIGUID": 0, "scriptText": code, "blockNextAction": True, "responseVariableName": resp}
def iff(cons, orc=False):
    a = {"m_classType": "IfConditionAction", "m_SIGUID": 0, "m_constraintList": cons}
    if orc: a["m_isOrCondition"] = True
    return a
END = {"m_classType": "EndIfAction", "m_SIGUID": 0}
WHEN = 'return new java.text.SimpleDateFormat("d MMM h:mm a", java.util.Locale.ENGLISH).format(new java.util.Date());'
def var(n, t, **kw):
    v = {"m_name": n, "m_type": t, "isLocalVar": False, "m_booleanValue": False, "m_intValue": 0, "m_stringValue": ""}; v.update(kw); return v

acts = [
    expr("acAge", "{system_time}-{v=bkBeat}"),
    # Bank mode phansa: bankOn true magar 45 s se us ki dhadkan nahi (bank app saamne nahi — macro ki shart)
    iff([boolc("bankOn", True), gt("acAge", 45)]),
      java(RESTORE, "bkRes"),
      setb("bankOn", False),
      expr("accB", "{v=accB}+1"),
      java(WHEN, "accW"),
    END,
    iff([boolc("bankOn", False)]),
      iff([off(0), off(1)], orc=True),
        {"m_classType": "AccessibilityServiceAction", "m_SIGUID": 0, "option": 0, "idList": SVC, "nameList": NMS},
        expr("accN", "{v=accN}+1"),
        java(WHEN, "accT"),
      END,
    END,
]
out = {"macroExportVersion": 1, "macro": {
    "m_name": "🛠 Accessibility khud ON",
    "m_description": "Unlock / screen ON / Falcon / service band hote hi / har 1 min (v74; v110: phansa Bank mode bhi khud khatam): MacroDroid ki dono accessibility services band hon to khud ON. Bank app saamne ho to nahi. Ginti accN / accT (kab), accB / accW (phansa Bank mode).",
    "m_enabled": True, "m_completed": True, "m_GUID": 0, "aiGenerated": 1, "m_category": "Claude",
    "m_triggerList": [
        {"m_classType": "DeviceUnlockedTrigger", "m_SIGUID": 112233445566771},
        {"m_classType": "ApplicationLaunchedTrigger", "m_SIGUID": 112233445566772, "m_launched": True,
         "m_packageNameList": ["com.nxd.falconi"], "m_applicationNameList": ["Falcon-i"], "usePackageNameOption": 0},
        {"m_classType": "AccessibilityServiceStateTrigger", "m_SIGUID": 112233445566773, "option": 1, "idList": SVC, "nameList": NMS},
        {"m_classType": "RegularIntervalTrigger", "m_SIGUID": 112233445566774, "m_seconds": 60, "m_useAlarm": False},
        {"m_classType": "ScreenOnOffTrigger", "m_SIGUID": 112233445566775, "m_screenOn": True}],
    "m_actionList": acts,
    "m_constraintList": [notBank]},
    "globalVariables": [var("bankOn", 0), var("bkBeat", 1), var("bkSave", 2), var("bkRes", 2),
                        var("acAge", 1), var("accN", 1), var("accB", 1), var("accT", 2), var("accW", 2)],
    "userIcons": None, "aiFeedback": "WRITE_SECURE_SETTINGS zaroori."}
json.dump(out, open(os.path.join(D, "acc.json"), "w"), ensure_ascii=False, separators=(",", ":"))
print("ok")
