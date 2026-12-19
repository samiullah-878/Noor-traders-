# 🔔 Phone dhoondo (md pkg v141, malik 20 Dec 2026: teen tajweez mein se '2 or teen laga do')
#   Blue Khata (PC scripts -> 📱 Phone report -> 🔔 Phone dhoondo) ka webhook nt_find, ya kisi bhi phone se SMS jis mein 'phone dhoondo' likha ho
#   -> phone ki apni ringtone ALARM ki awaaz par poori (silent / vibrate par bhi bajti hai), 2 minute tak. Phone khol lein (unlock) = 5 s mein chup.
#   Java 5-5 s ke tukron mein bajata hai (lambi Java action ruk sakti hai) — har tukre ke baad alarm ki awaaz pehle jaisi. Java na chale = oonchi patti.
#   SMS ka lafz PUBLIC hai (md/) — sirf ghanti bajti hai, koi data nahi jata. Koi number / naam / chaabi yahan nahi. AI nahi. Phone par azmaya nahi.
import json, os, re
from cb import iff, END, strne, lvar
from remind import java, ENDLOOP, BREAK
from nabz import note
D = os.path.dirname(os.path.abspath(__file__))
T1, T2 = 112233445568101, 112233445568102
RING = r'''try {
  android.media.AudioManager am = (android.media.AudioManager) appContext.getSystemService("audio");
  int old = am.getStreamVolume(4);
  try { am.setStreamVolume(4, am.getStreamMaxVolume(4), 0); } catch (Throwable e1) { }
  android.media.MediaPlayer mp = new android.media.MediaPlayer();
  String res = "baj";
  try {
    android.net.Uri u = android.media.RingtoneManager.getDefaultUri(1);
    if (u == null) u = android.media.RingtoneManager.getDefaultUri(4);
    mp.setAudioStreamType(4); mp.setDataSource(appContext, u); mp.setLooping(true); mp.prepare(); mp.start();
    Thread.sleep(5000L);
    android.app.KeyguardManager km = (android.app.KeyguardManager) appContext.getSystemService("keyguard");
    android.os.PowerManager pm = (android.os.PowerManager) appContext.getSystemService("power");
    if (pm.isInteractive() && !km.isKeyguardLocked()) res = "mila";
  } catch (Throwable e2) { res = "err"; }
  try { mp.stop(); } catch (Throwable e3) { }
  try { mp.release(); } catch (Throwable e4) { }
  try { am.setStreamVolume(4, old, 0); } catch (Throwable e5) { }
  return res;
} catch (Throwable e) { return "err"; }'''
assert not re.search(r'\{(?![\s"])', RING), 'RING: magic text'
acts = [
    {"m_classType": "LoopAction", "m_SIGUID": 0, "m_option": 0, "m_fixedOptionCount": 24},   # 24 x 5 s = 2 minute
      java(RING, "fr", True),
      iff([strne("fr", "baj", True)]), BREAK, END,
    ENDLOOP,
    iff([strne("fr", "baj", True), strne("fr", "mila", True)]),   # Java nahi chali — kam az kam oonchi patti
      note("🔔 Phone dhoondo", "Ghanti nahi baj saki — yeh patti us ki jagah hai.", "nt_find", True),
    END,
]
FIND = {"macroExportVersion": 1, "macro": {
    "m_name": "🔔 Phone dhoondo",
    "m_description": "Blue Khata ka 🔔 Phone dhoondo button, ya kisi phone se SMS 'phone dhoondo' = phone ki ghanti alarm ki poori awaaz par 2 minute (silent par bhi). Phone khol lein to chup. Koi data nahi jata. AI nahi.",
    "m_enabled": True, "m_completed": True, "m_GUID": 0, "aiGenerated": 1, "m_category": "Claude",
    "localVariables": [lvar("fr", 2)],
    "m_triggerList": [
        {"m_classType": "WebHookTrigger", "m_SIGUID": T1, "identifier": "nt_find", "variableWhiteListEnabled": True, "variableWhiteList": []},
        {"m_classType": "IncomingSMSTrigger", "m_SIGUID": T2, "m_option": 3, "m_smsContent": "phone dhoondo", "m_exactMatch": False, "ignoreCase": True, "subscriptionId": -1}],
    "m_actionList": acts, "m_constraintList": []},
    "globalVariables": [], "userIcons": None}
if __name__ == '__main__':
    json.dump(FIND, open(os.path.join(D, 'find.json'), 'w'), ensure_ascii=False, separators=(',', ':')); print('find ok', len(acts), len(RING))
