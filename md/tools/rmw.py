# ⏰ Reminder waqt par (md pkg v144, malik 20 Dec 2026: teen tajweez mein se '2 bana do' -> plan -> 'Bana do')
#   📝 Reminder ki list (global rmT — tile se ya Blue Khata se likhi) mein jis line mein WAQT likha ho, us waqt awaaz ke saath screen ke upar patti, EK dafa.
#   Waqt ki shaklein: '4 baje bank' · '4:30 Ali ko call' · 'subah 9 baje' · 'shaam 7 bje' · 'raat 9 baje' · 'kal 11 baje' · 'sarhe 4 baje' / 'sawa' / 'pone' · '16:30'.
#   Subah / shaam na likha ho: 1-6 = din / shaam (PM), 7-11 = subah, 12 = dopahar. Waqt guzar chuka ho = agle din. 'kal' = likhne ke agle din. Tareekh NAHI samajhta.
#   Har 1 min (alarm): Java rmT parhta hai; har waqt wali line ka nishana (ms) pehli dafa dekhte hi global rwS mein ('ms|chala 0/1|likhai', har line alag) —
#   nishana aa jaye = patti + chala 1 (12 ghante se purana = chup chaap chala 1). Line rmT se hate = rwS se bhi. remind.py ko nahi chheda — reminder list mein
#   pehle jaisa rehta hai (hatana Blue Khata se). Java ka matn rmw_java.txt (wohi matn /home/…/RmwTest.java mein asal Java ban kar test hua). JSON nahi
#   (v137: phone ki BeanShell org.json par atki thi). Likhai sirf phone mein (md/ PUBLIC). Koi app band nahi. AI nahi. Phone par azmaya nahi.
import json, os, re
from cb import iff, END, strne, lvar, var
from remind import java
D = os.path.dirname(os.path.abspath(__file__))
T1 = 112233445568131
SCAN = '\n'.join([
 'String ev(String k) { try { String v = magicText.evaluateString("{" + k + "}"); return v == null ? "" : v.trim(); } catch (Throwable e) { return ""; } }',
 open(os.path.join(D, 'rmw_java.txt'), encoding='utf-8').read().strip(),
 'try {',
 '  String t = ev("v=rmT"), st = ev("v=rwS");',
 '  if (t.length() == 0 && st.length() == 0) return "";',
 '  String SEP = String.valueOf((char) 1);',
 '  String r = scan(t, st, System.currentTimeMillis());',
 '  int k = r.indexOf(SEP); if (k < 0) return "";',
 '  String ns = r.substring(k + 1);',
 '  if (!ns.equals(st)) variableSetter.setString("rwS", ns, 2);',
 '  return r.substring(0, k);',
 '} catch (Throwable e) { return ""; }'])
assert not re.search(r'\{(?![\s"])', SCAN), 'magic text jaisa {'
NOTE = {"m_classType": "NotificationAction", "m_SIGUID": 0, "m_notificationSubject": "⏰ Reminder", "m_notificationText": "{lv=rw}",
        "m_overwriteExisting": False, "notificationIdString": "nt_rw", "autoExpand": True, "iconType": 0,
        "m_priority": 2, "m_notificationChannelType": 0, "showAsOverlayOption": 2}   # nabz.py ki 🔴 patti jaisa: awaaz + screen ke upar
RW = {"macroExportVersion": 1, "macro": {
    "m_name": "⏰ Reminder waqt par",
    "m_description": "📝 Reminder mein waqt likhein ('4 baje bank', '4:30', 'subah 9 baje', 'kal 11 baje') = us waqt awaaz ke saath patti, ek dafa. Subah / shaam na likhein: 1-6 shaam, 7-11 subah, 12 dopahar. Tareekh nahi samajhta. Reminder list mein rehta hai (hatana Blue Khata se). AI nahi.",
    "m_enabled": True, "m_completed": True, "m_GUID": 0, "aiGenerated": 1, "m_category": "Claude",
    "localVariables": [lvar("rw", 2)],
    "m_triggerList": [{"m_classType": "RegularIntervalTrigger", "m_SIGUID": T1, "m_seconds": 60, "m_useAlarm": True}],
    "m_actionList": [java(SCAN, "rw", True), iff([strne("rw", "", True)]), NOTE, END],
    "m_constraintList": []},
    "globalVariables": [var("rwS", 2), var("rmT", 2)], "userIcons": None}
if __name__ == '__main__':
    json.dump(RW, open(os.path.join(D, 'rmw.json'), 'w'), ensure_ascii=False, separators=(',', ':')); print('rmw ok', len(SCAN))
