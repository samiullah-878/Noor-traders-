# 📳 WhatsApp mein haptic band (malik 7 Dec 2026: 'WhatsApp use karte hue haptic feed band rahni chahie' + OK).
#   WhatsApp / WhatsApp Business saamne = System haptic_feedback_enabled 0 ; bahar = pehle jaisa (`was`, sirf jab hum ne band kiya `on`).
#   Koi paigham / toast nahi. AI nahi. Keyboard ki apni vibration keyboard ki setting hai — wo shayad na ruke.
import json, os
D = os.path.dirname(os.path.abspath(__file__))
PK = ["com.whatsapp", "com.whatsapp.w4b"]; NM = ["WhatsApp", "WhatsApp Business"]
T_ON, T_OFF = 112233445566991, 112233445566992
READ = "\n".join([
 'try {',
 '  int h = android.provider.Settings.System.getInt(appContext.getContentResolver(), "haptic_feedback_enabled", 1);',
 '  return "" + h;',
 '} catch (Throwable t) {',
 '  return "1";',
 '}',
])
def gv(n, t): return {"m_name": n, "m_type": t, "isLocalVar": True}
def setv(n, t, **kw):
    a = {"m_classType": "SetVariableAction", "m_SIGUID": 0, "m_variable": gv(n, t)}; a.update(kw); return a
def eq(n, v): return {"m_classType": "MacroDroidVariableConstraint", "m_SIGUID": 0, "m_variable": gv(n, 1), "m_intEqual": True, "m_intValue": v}
def trig(s, n): return {"m_classType": "TriggerThatInvokedConstraint", "m_SIGUID": 0, "m_siGuidThatInvoked": s, "m_triggerName": n, "m_not": False}
def iff(c): return {"m_classType": "IfConditionAction", "m_SIGUID": 0, "m_constraintList": c}
END = {"m_classType": "EndIfAction", "m_SIGUID": 0}
ELSE = {"m_classType": "ElseAction", "m_SIGUID": 0}
NOTFG = {"m_classType": "ActiveApplicationConstraint", "m_SIGUID": 0, "m_active": False, "m_foreground": True,
         "m_packageNameList": PK, "m_applicationNameList": NM, "usePackageNameOption": 0, "mechanismOption": 2}
def hap(v): return {"m_classType": "SystemSettingAction", "m_SIGUID": 0, "tableOption": 0, "settingString": "haptic_feedback_enabled", "valueString": str(v), "valueType": 0}
def java(code, resp): return {"m_classType": "JavaAction", "m_SIGUID": 0, "scriptText": code, "blockNextAction": True,
                              "responseVariableName": resp, "runInBackgroundThread": True}
acts = [
    iff([trig(T_ON, "WhatsApp khula")]),
      iff([eq("on", 0)]),
        setv("cur", 2, m_newStringValue="1"), java(READ, "cur"),
        setv("was", 1, m_newIntValue=1), setv("was", 1, m_intExpression=True, m_expression="{lv=cur}"),
        setv("on", 1, m_newIntValue=1),
      END,
      hap(0),
    ELSE,
      iff([NOTFG, eq("on", 1)]),
        iff([eq("was", 0)]), hap(0), ELSE, hap(1), END,
        setv("on", 1, m_newIntValue=0),
      END,
    END,
]
def trg(sig, on): return {"m_classType": "ApplicationLaunchedTrigger", "m_SIGUID": sig, "m_launched": on,
                          "m_packageNameList": PK, "m_applicationNameList": NM, "usePackageNameOption": 0}
HW = {"macroExportVersion": 1, "macro": {
    "m_name": "📳 WhatsApp mein haptic band",
    "m_description": "WhatsApp khule = touch vibration (haptic) band. Bahar = pehle jaisi. Koi paigham nahi. AI nahi.",
    "m_enabled": True, "m_completed": True, "m_GUID": 0, "aiGenerated": 1,
    "localVariables": [{"m_name": "cur", "m_type": 2, "m_stringValue": "1", "isLocalVar": True},
                       {"m_name": "was", "m_type": 1, "m_intValue": 1, "isLocalVar": True},
                       {"m_name": "on", "m_type": 1, "m_intValue": 0, "isLocalVar": True}],
    "m_triggerList": [trg(T_ON, True), trg(T_OFF, False)],
    "m_actionList": acts, "m_constraintList": []},
    "globalVariables": [], "userIcons": None}
if __name__ == '__main__':
    json.dump(HW, open(os.path.join(D, 'hapwa.json'), 'w'), ensure_ascii=False, separators=(',', ':')); print('hapwa ok')
