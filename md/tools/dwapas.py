# 🧹 Display wapas (ek dafa) — md pkg v124 (9 Dec 2026)
#   Malik: 'mujhe koi bhi display wala droid nahi chahiye — permanent disable, agli update par bhi enable na ho'
#   -> chuna: 👁 Aankh ka aram + 🔎 Bari likhai. Dono pkg mein m_enabled False (pakka band).
#   Masla: band macro apna asar wapas nahi karta — raat ko band hua to screen peeli / dark reh jati, Claude / WhatsApp
#   khula ho to likhai 130% reh jati. Yeh chhota macro SIRF v124 ke pkg (ONCE) mein: ek dafa
#     · akOn 1 (Aankh ne raat wali haalat lagai thi) = night_display / brightness mode wahi jo pehle tha (akNd0 / akBm0),
#       dark theme sirf tab wapas light jab Aankh ne khud lagaya tha (akUi0 == 1) — phir akOn 0
#     · font_scale 1.25–1.35 (Bari likhai ka 130%) = 100%
#   phir apne aap ko BAND (DisableMacro by name). Agle pkg mein nahi aata = band hi rehta hai.
#   Koi paigham / toast nahi. AI nahi.
import json, os
from cb import iff, END, lvar
D = os.path.dirname(os.path.abspath(__file__))
NAME = '🧹 Display wapas (ek dafa)'
DWJ = '\n'.join([
 'import android.provider.Settings;',
 'int gi(String k, int d) {',
 '  try { String s = magicText.evaluateString("{" + "v=" + k + "}"); return Integer.parseInt(s.trim()); } catch (Throwable e) { return d; }',
 '}',
 'try {',
 '  cr = appContext.getContentResolver();',
 '  String r = "";',
 '  if (gi("akOn", 0) == 1) {',
 '    int nd = gi("akNd0", 0); int bm = gi("akBm0", 1); int ui = gi("akUi0", 1);',
 '    try { Settings.Secure.putInt(cr, "night_display_activated", nd); } catch (Throwable e1) { }',
 '    try { Settings.System.putInt(cr, "screen_brightness_mode", bm); } catch (Throwable e2) { }',
 '    variableSetter.setInt("akOn", 0);',
 '    if (ui == 1) r = r + "d";',
 '  }',
 '  float f = 1.0f; try { f = Settings.System.getFloat(cr, "font_scale", 1.0f); } catch (Throwable e3) { }',
 '  if (f > 1.25f && f < 1.35f) r = r + "f";',
 '  return r.length() == 0 ? "x" : r;',
 '} catch (Throwable e) { return "err"; }'])


def streq(n, v): return {"m_classType": "MacroDroidVariableConstraint", "m_SIGUID": 0, "m_variable": {"m_name": n, "m_type": 2, "isLocalVar": True},
                         "m_stringValue": v, "m_stringComparisonType": 0, "m_stringEqual": True}
def dark_off(): return {"m_classType": "DarkThemeAction", "m_SIGUID": 0, "option": 1}
def font100(): return {"m_classType": "FontScaleAction", "m_SIGUID": 0, "scalePercent": 100}
def self_off(): return {"m_classType": "DisableMacroAction", "m_SIGUID": 0, "m_state": 1, "getByName": True, "m_macroName": NAME}


acts = [
    {"m_classType": "JavaAction", "m_SIGUID": 0, "scriptText": DWJ, "blockNextAction": True, "responseVariableName": "dw", "runInBackgroundThread": True},
    iff([streq("dw", "d")]), dark_off(), END,
    iff([streq("dw", "df")]), dark_off(), font100(), END,
    iff([streq("dw", "f")]), font100(), END,
    iff([streq("dw", "x")]), self_off(), END,
    iff([streq("dw", "d")]), self_off(), END,
    iff([streq("dw", "df")]), self_off(), END,
    iff([streq("dw", "f")]), self_off(), END,
]
DW = {"macroExportVersion": 1, "macro": {
    "m_name": NAME,
    "m_description": "Ek dafa: band kiye gaye 👁 Aankh ka aram aur 🔎 Bari likhai ka asar wapas (screen ka rang / dark theme / likhai ka size pehle jaisa), phir khud band. Koi paigham nahi. AI nahi.",
    "m_enabled": True, "m_completed": True, "m_GUID": 0, "aiGenerated": 1, "m_category": "Claude",
    "localVariables": [lvar("dw", 2)],
    "m_triggerList": [
        {"m_classType": "MacroEnabledTrigger", "m_SIGUID": 112233445569901},
        {"m_classType": "RegularIntervalTrigger", "m_SIGUID": 112233445569902, "m_seconds": 60, "m_useAlarm": False},
        {"m_classType": "BootTrigger", "m_SIGUID": 112233445569903}],
    "m_actionList": acts},
    "globalVariables": [], "userIcons": None}
