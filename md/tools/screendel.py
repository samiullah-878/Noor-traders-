# 🗑 Screenshot mitao (md pkg v146, malik 20 Dec 2026: 'galley ma save hi na hoo' -> 'Phone ki storage se screen shot delete hona chahie,
#   kiya aiyasa mumkin ha to bana do · clipboard ma to a hi raha ha')
#   Har NAYI screenshot (DCIM/Screenshots · Pictures/Screenshots — sirf tasveer, screen recording / NT PIN nahi) 2 minute baad phone se DELETE.
#   2 minute isliye: Gboard ki clipboard patti se paste ho sake (Android clipboard tasveer nahi, sirf file ka pata rakhta hai) +
#   📸 Screenshot diary pehle Blue Khata mein chhoti copy bhej de (scD mein path = bhej di / chhor di). Diary ne na dekhi ho = 20 min baad phir bhi delete.
#   PURANI screenshots (macro lagne se pehle ki) KABHI nahi — global sdT = pehli dafa ka waqt, us se purani file nahi chhooti.
#   Delete = java File.delete (Android 11+ par MediaStore khud saaf) + MediaScanner — gallery ke 'Recently deleted' mein nahi jati, wapas nahi aati.
#   Hindse (phone report): sdN kul mitayi · sdW abhi intezar mein · sdE delete na hui · sdR Java kitni dafa chala · sdS ghalti ka qadam (0 = theek).
#   Koi popup / toast nahi. AI nahi. Phone par azmaya nahi (BeanShell + stubs se jaancha).
import json, os, re
from cb import pause, var
from remind import java
D = os.path.dirname(os.path.abspath(__file__))
T1, T2, T3 = 112233445568211, 112233445568212, 112233445568213
DIRS = ["/storage/emulated/0/DCIM/Screenshots", "/storage/emulated/0/Pictures/Screenshots",
        "/storage/emulated/0/Pictures/Screenshot", "/storage/emulated/0/DCIM/Screenshot"]
DELAY = 120          # sekand — paste ka waqt (malik ke kehne par hi badlo)
MAXW = 20 * 60       # diary na dekhe tab bhi itne baad delete
def jarr(L): return 'new String[] { ' + ', '.join('"' + x + '"' for x in L) + ' }'

DEL = '\n'.join([
 'import java.io.File;', 'import java.util.*;', 'import org.json.*;', 'import android.media.MediaScannerConnection;',
 'String ev(String k) { try { String v = magicText.evaluateString("{" + k + "}"); return v == null ? "" : v.trim(); } catch (Throwable e) { return ""; } }',
 'int num(String n) { try { return Integer.parseInt(ev("v=" + n)); } catch (Throwable e) { return 0; } }',
 'String[] DIRS = ' + jarr(DIRS) + ';',
 'int st = 1;',
 'try { variableSetter.setInt("sdR", num("sdR") + 1); } catch (Throwable e0) { }',
 'try {',
 '  long now = System.currentTimeMillis();',
 '  long t0 = 0; try { t0 = Long.parseLong(ev("v=sdT")); } catch (Throwable e) { t0 = 0; }',
 '  if (t0 <= 0 || t0 > now + 86400000L) { t0 = now; variableSetter.setString("sdT", "" + now, 2); }   // pehli dafa: purani screenshot nahi',
 '  st = 2;',
 '  HashSet done = new HashSet();',
 '  try { String s = ev("v=scD"); if (s.startsWith("[")) { JSONArray a = new JSONArray(s); for (int i = 0; i < a.length(); i++) done.add(a.optString(i)); } } catch (Throwable e) { }',
 '  st = 3; int del = 0, wt = 0, bad = 0;',
 '  for (int di = 0; di < DIRS.length; di++) {',
 '    File[] fs = new File(DIRS[di]).listFiles(); if (fs == null) continue;',
 '    for (int i = 0; i < fs.length; i++) {',
 '      File f = fs[i]; String nm = f.getName(), lo = nm.toLowerCase();',
 '      if (!f.isFile() || nm.startsWith(".")) continue;',
 '      if (!(lo.endsWith(".jpg") || lo.endsWith(".jpeg") || lo.endsWith(".png") || lo.endsWith(".webp"))) continue;',
 '      long m = f.lastModified(); if (m < t0) continue;',
 '      long age = now - m; String p = f.getAbsolutePath();',
 '      if (age < ' + str(DELAY * 1000) + 'L) { wt++; continue; }',
 '      if (!done.contains(p) && age < ' + str(MAXW * 1000) + 'L) { wt++; continue; }',
 '      st = 4;',
 '      boolean ok = false; try { ok = f.delete(); } catch (Throwable e) { ok = false; }',
 '      if (ok || !f.exists()) { del++; try { MediaScannerConnection.scanFile(appContext, new String[] { p }, null, null); } catch (Throwable e) { } }',
 '      else bad++;',
 '    }',
 '  }',
 '  st = 5;',
 '  if (del > 0) variableSetter.setInt("sdN", num("sdN") + del);',
 '  if (bad > 0) variableSetter.setInt("sdE", num("sdE") + bad);',
 '  variableSetter.setInt("sdW", wt); variableSetter.setInt("sdS", 0);',
 '  return "" + del;',
 '} catch (Throwable e) { try { variableSetter.setInt("sdS", st); } catch (Throwable e9) { } return "x"; }'])
assert not re.search(r'\{(?![\s"])', DEL), 'magic text'

def ftrig(s, path): return {"m_classType": "FileChangedTrigger", "m_SIGUID": s, "folderPath": path, "fileFilter": "*",
                            "watchForCreated": True, "watchForDeleted": False, "watchForModified": False, "useStaticFolder": True}
SD = {"macroExportVersion": 1, "macro": {
    "m_name": "🗑 Screenshot mitao",
    "m_description": "Har nayi screenshot 2 minute baad phone se delete (paste ka waqt + 📸 Screenshot diary pehle Blue Khata mein copy bhej de). Purani screenshot nahi chhooti, screen recording / NT PIN nahi. Wapas nahi aati. Koi popup nahi. AI nahi.",
    "m_enabled": True, "m_completed": True, "m_GUID": 0, "aiGenerated": 1, "m_category": "Claude",
    "localVariables": [],
    "m_triggerList": [
        ftrig(T1, DIRS[0]), ftrig(T2, DIRS[1]),
        {"m_classType": "RegularIntervalTrigger", "m_SIGUID": T3, "m_seconds": 300, "m_useAlarm": False}],
    "m_actionList": [pause(DELAY + 5), java(DEL, "", True)],
    "m_constraintList": []},
    "globalVariables": [var("sdT", 2), var("sdN"), var("sdW"), var("sdE"), var("sdR"), var("sdS")],
    "userIcons": None}
if __name__ == '__main__':
    json.dump(SD, open(os.path.join(D, 'screendel.json'), 'w'), ensure_ascii=False, separators=(',', ':')); print('screendel ok', len(DEL))
