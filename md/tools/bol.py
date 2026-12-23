# 🎤 Bol kar reminder (malik 24 Dec 2026: chh tajweez mein se '5.2.1' — 1 = 'button dabao aur bolo … reminder ban jaye, likhna na pare')
#   Quick Settings tile 7 (ya home shortcut / 👆 Kinare ki patti) -> Google ka bolne wala dabba -> jo suna woh + kab bajega dikhao: ✅ Save (8 s mein khud) · 🎤 Dobara bolo ·
#     ✏️ Likh kar theek karo · ✕ Rehne do -> WAHI rmT (📝 Reminder ki list: unlock popup, Blue Khata, ⏰ waqt par patti). Naya raasta / nayi list nahi.
#   Zubaan 'en-IN': Google Urdu / Hindi baat ko ANGREZI harf mein likhta hai ('kal subah 9 baje') — 'ur-PK' Urdu harf deta hai jo malik parh nahi sakta (aur parser bhi Roman ka hai).
#     Naam kabhi ghalat aa sakte hain — is liye save se pehle dikhata hai. Bohat ghalat aaye to agla qadam: awaaz seedhi Gemini ko (malik ke OK par).
#   Waqt / tareekh = rmw_java.txt wala WAHI parser (remind.when). Hindse: bvN (kitni dafa bola) · bvR (1 save · 2 kuch suna nahi · 3 dobara · 4 likha · 5 chhora). Phone par azmaya nahi.
#   AI: Google ki awaaz pehchan (phone ka apna), aur kuch nahi.
import json, os, re
from cb import iff, END, ELSE, var, lvar, sint, inc, strne
from wasite import streq, toast, tile
from remind import java, sstr, SAVE, OPEN, RESTORE, ADD, when, PUSH, PUSH_LV, PUSH_GV, BREAK, ENDLOOP, WHITE, INK
D = os.path.dirname(os.path.abspath(__file__))
T1, T2 = 112233445573001, 112233445573002
# suni hui likhai -> dabbe ka matn (HTML) = jawab (lv vm); "" = kuch suna nahi
MSGJ = '\n'.join([
 open(os.path.join(D, 'rmw_java.txt'), encoding='utf-8').read().strip(),
 'try {',
 '  String s = magicText.evaluateString("{" + "lv=rn}"); if (s == null) s = "";',
 '  s = s.replace("\\r", " ").replace("\\n", " ").replaceAll("\\\\s+", " ").trim();',
 '  if (s.length() > 200) s = s.substring(0, 200).trim();',
 '  if (s.length() == 0 || s.startsWith("lv=") || s.startsWith("{" + "lv=")) return "";',
 '  long now = System.currentTimeMillis(), g = target(s, now);',
 '  String h = s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;");',
 '  String w = g > 0L ? "<font color=\'#0B5D1E\'>⏰ " + lab(g, now, rep(s)) + "</font>" : "<font color=\'#7A4F00\'>Waqt nahi mila — unlock par dikhta rahega</font>";',
 '  return "<b>" + h + "</b><br>" + w;',
 '} catch (Throwable e) { return ""; }'])
assert not re.search(r'\{(?![\s"])', MSGJ), 'magic text jaisa {'
KEYS = {"a": "✅ Save", "b": "🎤 Dobara bolo", "c": "✏️ Likh kar theek karo", "d": "✕ Rehne do"}
DIC = {"m_name": "ra", "m_type": 4, "isLocalVar": True, "m_stringValue": ""}
PICK = {"m_classType": "SelectionDialogAction", "m_SIGUID": 0, "option": 1, "dictionaryVarName": "ra", "message": "{lv=vm}", "htmlFormat": True, "textColor": INK, "bgColor": WHITE,
        "buttonStyle": 3, "saveKeyVariable": {"variableName": "rk"}, "preventBackButtonClose": False, "continueMacroOnBackPress": True, "showDictionaryKeys": False,
        "hasDefault": True, "defaultKey": "a", "defaultTimeOutSecs": 8}
VOICE = {"m_classType": "VoiceInputAction", "m_SIGUID": 0, "variableName": "rn", "language": "en-IN", "backgroundMode": False}
TYPE = {"m_classType": "SetVariableAction", "m_SIGUID": 0, "m_variable": {"m_name": "rn", "m_type": 2, "isLocalVar": True}, "m_userPrompt": True,
        "m_userPromptTitle": "✏️ Theek karo", "m_userPromptMessage": "Jo ghalat ho woh badal kar OK dabayein.", "m_userPromptShowCancel": True, "m_userPromptStopAfterCancel": False,
        "m_userPromptEmptyAtStart": False}
def saved(): return [java(ADD, "rr"),
    iff([streq("rr", "ok", True)]), sint("bvR", 1), java(when("rn"), "rl"), toast("✅ Reminder save{lv=rl}"), *PUSH, END,
    iff([streq("rr", "full", True)]), toast("⚠️ 40 reminder ho gaye — pehle Blue Khata (🎙 → 📝) se purane hatayein"), END]
acts = [
  *SAVE, inc("bvN"),
  sstr("rj", json.dumps(KEYS, ensure_ascii=False)),
  {"m_classType": "JsonParseAction", "m_SIGUID": 0, "stringVarName": "rj", "dictionaryVarName": "ra", "parseColors": False},
  {"m_classType": "LoopAction", "m_SIGUID": 0, "m_option": 0, "m_fixedOptionCount": 5},
    *OPEN, sstr("rn", ""), sstr("vm", ""), sstr("rk", ""),
    VOICE,
    java(MSGJ, "vm"),
    iff([strne("vm", "", True)]),
      PICK,
      iff([streq("rk", "a", True)]), *saved(), BREAK, END,
      iff([streq("rk", "c", True)]), sint("bvR", 4), TYPE, *saved(), BREAK, END,
      iff([streq("rk", "b", True)]), sint("bvR", 3), ELSE, sint("bvR", 5), BREAK, END,
    ELSE,
      sint("bvR", 2), toast("🎤 Kuch suna nahi — button dabakar dobara bolein"), BREAK,
    END,
  ENDLOOP,
  *RESTORE]
BV = {"macroExportVersion": 1, "macro": {
    "m_name": "🎤 Bol kar reminder",
    "m_description": "Notification patti ka tile 7 (ya home shortcut / kinare ki patti): dabao aur bolo — 'kal subah 9 baje Ali ko call'. Jo suna aur kab bajega dikhata hai, 8 second mein khud save. 📝 Reminder ki wahi list. AI: sirf Google ki awaaz pehchan.",
    "m_enabled": True, "m_completed": True, "m_GUID": 0, "aiGenerated": 1, "m_category": "Claude",
    "localVariables": [lvar("rn", 2), lvar("rr", 2), lvar("rl", 2), lvar("vm", 2), lvar("rk", 2), lvar("rj", 2), lvar("oA"), lvar("oS"), DIC] + PUSH_LV,
    "m_triggerList": [tile(T1, 6, "🎤 Bol kar", "Reminder"), {"m_classType": "ShortcutTrigger", "m_SIGUID": T2}],
    "m_actionList": acts, "m_constraintList": []},
    "globalVariables": [var("rmT", 2), var("sbAsk"), var("shAsk"), var("bvN"), var("bvR")] + PUSH_GV, "userIcons": None}
if __name__ == '__main__':
    json.dump(BV, open(os.path.join(D, 'bol.json'), 'w'), ensure_ascii=False, separators=(',', ':')); print('bol ok', len(acts))
