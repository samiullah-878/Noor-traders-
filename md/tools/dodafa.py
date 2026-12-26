# 📞 Do dafa call = zaroori (md pkg v152, malik 27 Dec 2026: teen tajweez mein se '3 call do dafaaa per bjhain')
#   Phone khamosh / vibrate / DND / 🔕 ulta para ho aur WOHI banda 5 minute mein DOOSRI dafa call kare (SIM ya WhatsApp) = ghanti poori awaaz par, 40 s tak ya call uthne / khatam hone tak.
#   Ghanti ALARM ki awaaz par bajti hai (find.py jaisa) — mode / DND ko haath NAHI lagata, is liye 🔕 Phone ulta aur 📞 Khaas log (jo DND khud badalte aur wapas karte hain) se takrao nahi.
#   KAB NAHI: phone ki apni ghanti pehle se theek baj rahi ho (khaas log wala droid baja raha ho tab bhi — is liye 2 s ruk kar dekhta hai) · kisi se baat chal rahi ho (kaan mein alarm na baje) ·
#     pehli SIM call malik ne KHUD kaati / uthayi ho (CallLog: missed na mile) · number chhupa / 7 hindse se kam.
#   Ek hi call ki dohri khabar (Android 2 dafa batata hai, WhatsApp notification taza karta hai) nahi ginta: SIM 6 s, WhatsApp 12 s.
#   Rukna: SIM = TelephonyManager (ringing nahi rahi) · WhatsApp = 'incoming' notification hati (dcG 0) · dono = baat shuru (AudioManager mode 2 / 3).
#   Number / naam SIRF phone mein (dcL, 5 minute baad khud saaf; report mein sirf lambai). md/ PUBLIC — yahan koi number nahi. AI nahi. Phone par azmaya nahi.
#   Hindse: dcC (SIM call dekhi) · dcW (WhatsApp call dekhi) · dcN (kitni dafa ghanti baji) · dcR aakhri nateeja: 1 baji · 2 phone khud baj raha tha · 3 baat chal rahi thi ·
#     4 pehli call · 5 pehli khud kaati / uthayi thi · 6 bajne se pehle call khatam · 8 number chhupa · 9 ghalti.
import json, os, re
from cb import iff, END, ELSE, var, lvar, trig, pause, sint, strne
from wasite import streq
from remind import java, sstr, BREAK, ENDLOOP
from khaaswa import notif
D = os.path.dirname(os.path.abspath(__file__))
T1, T2, T3 = 112233445574001, 112233445574002, 112233445574003
WIN = 300        # 5 minute (second)
EV = 'String ev(String k) { try { String v = magicText.evaluateString("{" + k + "}"); return v == null ? "" : v.trim(); } catch (Throwable e) { return ""; } }'
NUM = 'long lg(String s) { try { return Long.parseLong(s.trim()); } catch (Throwable e) { return 0L; } }'
# jawab "2" = isi bande ki doosri (ya us ke baad ki) call, warna ""
COUNT = '\n'.join([EV, NUM,
 'try {',
 '  boolean w = ev("lv=ck").equals("w");',
 '  String n = ev("lv=cn"), x = ev("lv=cx"), key = "";',
 '  if (w) {',
 '    x = x.toLowerCase().replace((char) 10, (char) 32).trim();',
 '    if (!(x.startsWith("incoming") && x.indexOf("call") > 0 && x.length() < 60)) return "";',   # aam chat ka 'incoming' lafz nahi
 '    StringBuilder c = new StringBuilder();',
 '    for (int i = 0; i < n.length(); i++) {',
 '      char ch = n.charAt(i);',
 '      if (Character.getType(ch) == Character.FORMAT || ch == (char) 124 || ch == (char) 10) continue;',
 '      c.append(ch == (char) 160 ? (char) 32 : ch);',
 '    }',
 '    n = c.toString().replaceAll("[(][0-9]+[^)]*[)]$", "").trim().toLowerCase();',
 '    variableSetter.setInt("dcW", (int) lg(ev("v=dcW")) + 1);',
 '    if (n.length() < 1) { variableSetter.setInt("dcR", 8); return ""; }',
 '    key = "w:" + n;',
 '  } else {',
 '    n = n.replaceAll("[^0-9]", "");',
 '    variableSetter.setInt("dcC", (int) lg(ev("v=dcC")) + 1);',
 '    if (n.length() < 7) { variableSetter.setInt("dcR", 8); return ""; }',
 '    if (n.length() > 10) n = n.substring(n.length() - 10);',
 '    key = "s:" + n;',
 '  }',
 '  long now = System.currentTimeMillis(), last = 0L;',
 '  String[] a = ev("v=dcL").split("\\n");',
 '  StringBuilder z = new StringBuilder();',
 '  for (int i = 0; i < a.length; i++) {',
 '    int p = a[i].lastIndexOf("|"); if (p < 1) continue;',
 '    long t = lg(a[i].substring(p + 1));',
 '    if (now - t > %d000L || t > now + 5000L) continue;' % WIN,
 '    if (a[i].substring(0, p).equals(key)) last = t; else { z.append(a[i]); z.append("\\n"); }',
 '  }',
 '  z.append(key + "|" + now);',
 '  variableSetter.setString("dcL", z.toString(), 2);',
 '  if (last == 0L) { variableSetter.setInt("dcR", 4); return ""; }',
 '  if (now - last < (w ? 12000L : 6000L)) return "";',   # wohi call, dohri khabar
 '  if (!w) {',
 '    boolean miss = false, other = false;',
 '    try {',
 '      String[] cols = new String[] { "number", "type", "date" };',
 '      android.database.Cursor c = appContext.getContentResolver().query(android.provider.CallLog.Calls.CONTENT_URI, cols, null, null, "date DESC");',
 '      int m = 0;',
 '      while (c != null && m < 20 && c.moveToNext()) {',
 '        m++;',
 '        if (c.getLong(2) < last - 8000L) break;',
 '        String q = c.getString(0); if (q == null) continue;',
 '        q = q.replaceAll("[^0-9]", ""); if (q.length() > 10) q = q.substring(q.length() - 10);',
 '        if (!q.equals(n)) continue;',
 '        if (c.getInt(1) == 3) miss = true; else other = true;',
 '      }',
 '      if (c != null) c.close();',
 '    } catch (Throwable e1) { }',   # call log na mile = bajao (call chhootne se behtar)
 '    if (other && !miss) { variableSetter.setInt("dcR", 5); return ""; }',
 '  }',
 '  return "2";',
 '} catch (Throwable e) { try { variableSetter.setInt("dcR", 9); } catch (Throwable e2) { } return ""; }'])
# 2 s baad: call abhi baj rahi hai aur phone khud nahi baj raha? "go" / ""
STATE = '\n'.join([
 'int cst() { try { return ((android.telephony.TelephonyManager) appContext.getSystemService("phone")).getCallState(); } catch (Throwable e) { return -1; } }',
 'boolean chalu(android.media.AudioManager am, boolean w) {',   # call abhi bhi baj rahi hai?
 '  int md = am.getMode(); if (md == 2 || md == 3) return false;',
 '  if (w) return ev("v=dcG").equals("1");',
 '  int s = cst(); return s == 1 || s == -1;',
 '}'])
NEED = '\n'.join([EV, NUM, STATE,
 'try {',
 '  boolean w = ev("lv=ck").equals("w");',
 '  android.media.AudioManager am = (android.media.AudioManager) appContext.getSystemService("audio");',
 '  int md = am.getMode();',
 '  if (md == 2 || md == 3) { variableSetter.setInt("dcR", 3); return ""; }',
 '  if (!chalu(am, w)) { variableSetter.setInt("dcR", cst() == 2 ? 3 : 6); return ""; }',
 '  boolean chup = am.getRingerMode() != 2 || am.getStreamVolume(2) * 10 < am.getStreamMaxVolume(2) * 4;',
 '  try { if (((android.app.NotificationManager) appContext.getSystemService("notification")).getCurrentInterruptionFilter() > 1) chup = true; } catch (Throwable e1) { }',
 '  if (!chup) { variableSetter.setInt("dcR", 2); return ""; }',
 '  variableSetter.setInt("dcR", 1);',
 '  variableSetter.setInt("dcN", (int) lg(ev("v=dcN")) + 1);',
 '  return "go";',
 '} catch (Throwable e) { try { variableSetter.setInt("dcR", 9); } catch (Throwable e2) { } return ""; }'])
# 8 s ka tukra: "baj" = call abhi bhi aa rahi hai, "bas" = uthi / khatam, "err"
RING = '\n'.join([EV, STATE,
 'try {',
 '  boolean w = ev("lv=ck").equals("w");',
 '  android.media.AudioManager am = (android.media.AudioManager) appContext.getSystemService("audio");',
 '  if (!chalu(am, w)) return "bas";',
 '  int old = am.getStreamVolume(4);',
 '  String res = "baj";',
 '  android.media.MediaPlayer mp = new android.media.MediaPlayer();',
 '  try {',
 '    am.setStreamVolume(4, am.getStreamMaxVolume(4), 0);',
 '    android.net.Uri u = android.media.RingtoneManager.getDefaultUri(1);',
 '    if (u == null) u = android.media.RingtoneManager.getDefaultUri(4);',
 '    mp.setAudioStreamType(4); mp.setDataSource(appContext, u); mp.setLooping(true); mp.prepare(); mp.start();',
 '    long t0 = System.currentTimeMillis();',
 '    while (System.currentTimeMillis() - t0 < 8000L) {',
 '      Thread.sleep(250L);',
 '      if (!chalu(am, w)) { res = "bas"; break; }',
 '    }',
 '  } catch (Throwable e1) { res = "err"; variableSetter.setInt("dcR", 9); }',
 '  try { mp.stop(); } catch (Throwable e2) { }',
 '  try { mp.release(); } catch (Throwable e3) { }',
 '  try { am.setStreamVolume(4, old, 0); } catch (Throwable e4) { }',
 '  return res;',
 '} catch (Throwable e) { return "err"; }'])
for _j in (COUNT, NEED, RING):
    assert not re.search(r'\{(?![\s"])', _j), 'magic text jaisa {'
acts = [
  iff([trig(T3, "WhatsApp call hati")]), sint("dcG", 0),
  ELSE,
    iff([trig(T2, "WhatsApp call")]), sstr("ck", "w"), sstr("cn", "{not_title}"), sstr("cx", "{notification}"),
    ELSE, sstr("ck", "s"), sstr("cn", "{call_number}"), sstr("cx", ""),
    END,
    sstr("rs", ""), java(COUNT, "rs"),
    iff([streq("rs", "2", True)]),
      sint("dcG", 1),
      pause(2),                                  # 📞 Khaas log wala droid pehle apna kaam kar le (woh ghanti khud khol deta hai)
      sstr("rs", ""), java(NEED, "rs", True),
      iff([streq("rs", "go", True)]),
        {"m_classType": "LoopAction", "m_SIGUID": 0, "m_option": 0, "m_fixedOptionCount": 5},   # 5 x 8 s = 40 s
          sstr("rs", ""), java(RING, "rs", True),
          iff([strne("rs", "baj", True)]), BREAK, END,
        ENDLOOP,
      END,
      sint("dcG", 0),
    END,
  END,
]
DC = {"macroExportVersion": 1, "macro": {
    "m_name": "📞 Do dafa call = zaroori",
    "m_description": "Phone khamosh / vibrate / DND / ulta ho aur wohi banda 5 minute mein doosri dafa call kare (SIM ya WhatsApp) = ghanti poori awaaz par, call uthne ya khatam hone tak. Pehli SIM call aap ne khud kaati ho to nahi bajti. Phone ka mode nahi badalta. AI nahi.",
    "m_enabled": True, "m_completed": True, "m_GUID": 0, "aiGenerated": 1, "m_category": "Claude",
    "localVariables": [lvar("ck", 2), lvar("cn", 2), lvar("cx", 2), lvar("rs", 2)],
    "m_triggerList": [{"m_classType": "IncomingCallTrigger", "m_SIGUID": T1, "m_option": 3, "m_incomingCallFromList": []},
                      notif(T2, 0, "incoming"), notif(T3, 1, "incoming")],
    "m_actionList": acts, "m_constraintList": []},
    "globalVariables": [var("dcL", 2), var("dcG"), var("dcC"), var("dcW"), var("dcN"), var("dcR")], "userIcons": None}
if __name__ == '__main__':
    json.dump(DC, open(os.path.join(D, 'dodafa.json'), 'w'), ensure_ascii=False, separators=(',', ':')); print('dodafa ok', len(acts), len(COUNT), len(NEED), len(RING))
