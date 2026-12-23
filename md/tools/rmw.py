# ⏰ Reminder waqt par (md pkg v144, malik 20 Dec 2026: teen tajweez mein se '2 bana do' -> plan -> 'Bana do')
#   📝 Reminder ki list (global rmT — tile se ya Blue Khata se likhi) mein jis line mein WAQT likha ho, us waqt awaaz ke saath screen ke upar patti, EK dafa.
#   Waqt ki shaklein: '4 baje bank' · '4:30 Ali ko call' · 'subah 9 baje' · 'shaam 7 bje' · 'raat 9 baje' · 'kal 11 baje' · 'sarhe 4 baje' / 'sawa' / 'pone' · '16:30'.
#   Subah / shaam na likha ho: 1-6 = din / shaam (PM), 7-11 = subah, 12 = dopahar. Waqt guzar chuka ho = agle din. 'kal' = likhne ke agle din. v149 se TAREEKH / DIN bhi (neeche).
#   Har 1 min (alarm): Java rmT parhta hai; har waqt wali line ka nishana (ms) pehli dafa dekhte hi global rwS mein ('ms|chala 0/1|likhai', har line alag) —
#   nishana aa jaye = patti + chala 1 (12 ghante se purana = chup chaap chala 1). Line rmT se hate = rwS se bhi. remind.py ko nahi chheda — reminder list mein
#   pehle jaisa rehta hai (hatana Blue Khata se). Java ka matn rmw_java.txt (wohi matn /home/…/RmwTest.java mein asal Java ban kar test hua). JSON nahi
#   (v137: phone ki BeanShell org.json par atki thi). Likhai sirf phone mein (md/ PUBLIC). Koi app band nahi. AI nahi. Phone par azmaya nahi.
#   v149 (24 Dec 2026, malik ne chh mein se '5.2.1' chuna — 2 = tareekh wala): '5 tareekh ko' · '28 ko' · '25 january ko' · '15/1/2027' · 'Jumay ko' · 'peer ko' ·
#     'agle hafte peer ko' · 'parson' · '3 din baad' · '10 minute baad' · 'aadhe ghante baad'; BAAR BAAR: 'har mahine 5 ko' · 'har Jumay ko' · 'roz subah 9 baje' ·
#     'har saal 14 august' (bajne ke baad agli dafa khud, jab tak list se na hatao). Waqt na likha ho = subah 10 (ya 'shaam ko' = 6 …). 31 tareekh chhote mahine mein = aakhri din.
#     Raat 12-4 ke darmiyan likha 'kal' = isi subah (malik raat ko jaagta hai) — jawab mein din ka naam likha aata hai. 'roz' bina waqt / 'peer sahab' = nahi bajta.
#     Haalat rwS: 'ms|0 baqi · 2 baj chuka (1 = purana)|likhai', ms 0 = waqt / tareekh nahi mili (har minute dobara nahi dhoondta). rwV = parser ka number: badlo to
#     sab lines dobara dekhi jati hain (aur pehle se pari 'kal' / 'aaj' wali purani lines chup-chaap baj chuki maani jati hain). lab() = '⏰ Kal (Juma), 9:00 subah' —
#     📝 Reminder (remind.py) aur 🎤 Bol kar (bol.py) save karte hi yehi dikhate hain. Matn badlo to PV +1 aur /tmp test (asal Java) dobara.
import json, os, re
from cb import iff, END, strne, lvar, var
from remind import java
D = os.path.dirname(os.path.abspath(__file__))
T1 = 112233445568131
PV = 2   # parser ka number (rwV)
EV = 'String ev(String k) { try { String v = magicText.evaluateString("{" + k + "}"); return v == null ? "" : v.trim(); } catch (Throwable e) { return ""; } }'
PARSE = open(os.path.join(D, 'rmw_java.txt'), encoding='utf-8').read().strip()
SCAN = '\n'.join([
 EV, PARSE,
 'try {',
 '  String t = ev("v=rmT"), st = ev("v=rwS");',
 '  if (t.length() == 0 && st.length() == 0) return "";',
 '  String SEP = String.valueOf((char) 1);',
 '  boolean fresh = !ev("v=rwV").equals("%d");' % PV,
 '  if (fresh) {',   # purani haalat se sirf asal waqt wali lines (ms > 0) — baqi naye parser se dobara
 '    String[] q = st.split("\\n"); StringBuilder z = new StringBuilder();',
 '    for (int i = 0; i < q.length; i++) if (q[i].length() > 0 && !q[i].startsWith("0|")) { if (z.length() > 0) z.append("\\n"); z.append(q[i]); }',
 '    st = z.toString();',
 '  }',
 '  String r = scan(t, st, System.currentTimeMillis(), fresh);',
 '  int k = r.indexOf(SEP); if (k < 0) return "";',
 '  String ns = r.substring(k + 1);',
 '  if (fresh || !ns.equals(st)) variableSetter.setString("rwS", ns, 2);',
 '  if (fresh) variableSetter.setInt("rwV", %d);' % PV,
 '  return r.substring(0, k);',
 '} catch (Throwable e) { return ""; }'])
assert not re.search(r'\{(?![\s"])', SCAN), 'magic text jaisa {'
NOTE = {"m_classType": "NotificationAction", "m_SIGUID": 0, "m_notificationSubject": "⏰ Reminder", "m_notificationText": "{lv=rw}",
        "m_overwriteExisting": False, "notificationIdString": "nt_rw", "autoExpand": True, "iconType": 0,
        "m_priority": 2, "m_notificationChannelType": 0, "showAsOverlayOption": 2}   # nabz.py ki 🔴 patti jaisa: awaaz + screen ke upar
RW = {"macroExportVersion": 1, "macro": {
    "m_name": "⏰ Reminder waqt par",
    "m_description": "📝 Reminder mein waqt likhein ('4 baje bank', '4:30', 'subah 9 baje', 'kal 11 baje') = us waqt awaaz ke saath patti, ek dafa. Tareekh / din bhi: '5 tareekh ko', '25 january ko', 'Jumay ko', 'har mahine 5 ko', 'roz subah 9 baje'. Subah / shaam na likhein: 1-6 shaam, 7-11 subah, 12 dopahar; waqt na ho = subah 10. Reminder list mein rehta hai (hatana Blue Khata se). AI nahi.",
    "m_enabled": True, "m_completed": True, "m_GUID": 0, "aiGenerated": 1, "m_category": "Claude",
    "localVariables": [lvar("rw", 2)],
    "m_triggerList": [{"m_classType": "RegularIntervalTrigger", "m_SIGUID": T1, "m_seconds": 60, "m_useAlarm": True}],
    "m_actionList": [java(SCAN, "rw", True), iff([strne("rw", "", True)]), NOTE, END],
    "m_constraintList": []},
    "globalVariables": [var("rwS", 2), var("rmT", 2), var("rwV")], "userIcons": None}
if __name__ == '__main__':
    json.dump(RW, open(os.path.join(D, 'rmw.json'), 'w'), ensure_ascii=False, separators=(',', ':')); print('rmw ok', len(SCAN))
