# 🎬 Netflix / Prime · sirf movie leti (md pkg v148, 23 Dec 2026)
#   Malik ki Netflix screenshot (list leti hui, beech mein patti): 'Jab play ho tab wo rotate kare, play se pehle na rotate kare' + 'hum ne droid banaya tha …
#   movie select karne par problem hoti thi, ya tab ho jab hum play karein video ko' + plan par 'Ok'.
#   PURANA 'NT Prime / Netflix Lita' (5 Nov, haath se import) app khulte hi POORI app ko leta kar deta tha. Yeh WAHI ID par aata hai (Overwrite by ID) = purana khud badal jata hai.
#   Ab: Netflix / Prime khule = har 0.7 s Usage access se saamne ki screen ka NAAM (UsageEvents class):
#     naam mein 'player' / 'playback' = movie -> ForceScreenRotation 7 (dono taraf leti, phone seedha pakro tab bhi) · koi aur screen (list / tafseel) ya doosri app = foran 2 (zabardasti khatam)
#     do screenon ke beech ka khali pal ('w') = kuch mat badlo (rotation par app apni screen dobara banati hai — warna jhilmilahat)
#     app se bahar / screen band = 3.5 s baad loop khatam. Phone kholne par app saamne ho to dobara shuru.
#   Awaz se NAHI pehchanta (list ke andar trailer bhi awaz karta hai).
#   Do loop ek saath nahi: ltB dhadkan (3 s). Java beech mein ruk jaye (EvalError catch nahi hota) = sc 'x' pehle se likha -> loop khud khatam, kabhi hamesha nahi chalta.
#   Hindse report: ltN (kitni dafa movie par leti hui) · ltR (0 list · 1 movie · 3 doosri app · 5 khali · 8 bahar · 9 ghalti) · ltC = in do apps ki screenon ke NAAM
#   ('N.HomeActivity', '+L' = app khud leti thi jab hum ne zabardasti nahi ki thi) — 📡 Phone report mein yeh EK likhai poori jati hai (sirf screen ke naam, koi zaati cheez nahi):
#   movie leti na ho to isi se asal naam dekh kar PL mein jodo, andaze se nahi. AI nahi. Koi paigham / toast nahi. Phone par azmaya nahi.
import json, os, re
from cb import iff, END, lvar, var, strne, expr, gt, sint, trig
from wasite import sv, java, streq
D = os.path.dirname(os.path.abspath(__file__))
GUID = -7233177307391320920   # malik ke phone wale purane 'NT Prime / Netflix Lita' ki ID (v147 export se)
NAME = '🎬 Netflix / Prime · sirf movie leti'
PK = ["com.netflix.mediaclient", "com.amazon.avod.thirdpartyclient"]; NM = ["Netflix", "Prime Video"]
PL = ["player", "playback"]            # movie wali screen ke naam ka hissa (chhote harf)
T1, T2 = 112233445569971, 112233445569972

LT = '\n'.join([
 'import android.app.usage.UsageStatsManager;',
 'import android.app.usage.UsageEvents;',
 'import android.view.WindowManager;',
 'String ev(String n) { try { String v = magicText.evaluateString("{" + n + "}"); return (v == null || v.startsWith("{")) ? "" : v.trim(); } catch (Throwable e) { return ""; } }',
 'try {',
 '  long now = System.currentTimeMillis();',
 '  String P1 = "' + PK[0] + '", P2 = "' + PK[1] + '";',
 '  String st = System.getProperty("nt.lita"); if (st == null) st = "";',
 '  String[] a = st.split("[|]", -1);',
 '  long ts = 0L, bs = 0L; String k = "", lr = ""; int sn = 0;',
 '  if (a.length == 5) { try { ts = Long.parseLong(a[0]); k = a[1]; bs = Long.parseLong(a[2]); sn = Integer.parseInt(a[3]); lr = a[4]; } catch (Throwable e1) { ts = 0L; } }',
 '  boolean fresh = ts > 0L && now >= ts && now - ts < 1800000L;',
 '  if (!fresh) { k = ""; bs = 0L; sn = 0; lr = ""; }',
 '  if (fresh && now - ts > 6000L) { bs = 0L; sn = 0; }',
 '  long from = fresh ? ts - 1500L : now - 600000L;',
 '  UsageStatsManager um = (UsageStatsManager) appContext.getSystemService("usagestats");',
 '  UsageEvents ue = um.queryEvents(from, now + 1000L);',
 '  UsageEvents.Event e = new UsageEvents.Event();',
 '  boolean off = false;',
 '  while (ue != null && ue.hasNextEvent()) {',
 '    ue.getNextEvent(e);',
 '    int t = e.getEventType();',
 '    if (t == 16) { k = ""; off = true; }',
 '    else if (t == 1) { k = e.getPackageName() + "/" + e.getClassName(); off = false; }',
 '    else if (t == 2) { if (k.equals(e.getPackageName() + "/" + e.getClassName())) k = ""; }',
 '  }',
 '  int sl = k.indexOf("/");',
 '  String p = sl > 0 ? k.substring(0, sl) : "", c = sl > 0 ? k.substring(sl + 1) : "";',
 '  boolean app = p.equals(P1) || p.equals(P2);',
 '  boolean wt = sn == 1 || ev("lv=md").equals("a");',
 '  String r = "x"; int rn = 8;',
 '  if (app) {',
 '    bs = 0L; sn = 1;',
 '    String s = c.substring(c.lastIndexOf(".") + 1).replaceAll("[^A-Za-z0-9_]", ""); if (s.length() > 50) s = s.substring(0, 50);',
 '    String lo = s.toLowerCase();',
 '    boolean pl = ' + ' || '.join('lo.indexOf("%s") >= 0' % x for x in PL) + ';',
 '    if (lo.indexOf("learnmore") >= 0 || lo.indexOf("setting") >= 0) pl = false;',
 '    r = pl ? "1" : "0"; rn = pl ? 1 : 0;',
 '    try {',
 '      int ro = ((WindowManager) appContext.getSystemService("window")).getDefaultDisplay().getRotation();',
 '      boolean ld = (ro == 1 || ro == 3) && !ev("v=ltOn").equals("1");',
 '      String tg = (p.equals(P1) ? "N." : "P.") + s + (ld ? "+L" : "");',
 '      String cs = ev("v=ltC");',
 '      if (s.length() > 0 && ("," + cs + ",").indexOf("," + tg + ",") < 0) {',
 '        cs = cs.length() == 0 ? tg : cs + "," + tg;',
 '        while (cs.length() > 420 && cs.indexOf(",") > 0) cs = cs.substring(cs.indexOf(",") + 1);',
 '        variableSetter.setString("ltC", cs, 2);',
 '      }',
 '    } catch (Throwable e3) { }',
 '  } else if (off) { r = "x"; rn = 8; }',
 '  else {',
 '    if (bs == 0L) bs = now;',
 '    if (now - bs > 3500L) { r = "x"; rn = 8; }',
 '    else if (k.length() == 0) { r = "w"; rn = 5; }',
 '    else if (wt) { r = "o"; rn = 3; }',
 '  }',
 '  if (r.equals("x")) { sn = 0; bs = 0L; }',
 '  System.setProperty("nt.lita", now + "|" + k + "|" + bs + "|" + sn + "|" + r);',
 '  if (!r.equals(lr)) { try { variableSetter.setInt("ltR", rn); } catch (Throwable e4) { } }',
 '  return r;',
 '} catch (Throwable x) { try { variableSetter.setInt("ltR", 9); } catch (Throwable e5) { } return "x"; }'])
_bad = [m.start() for m in re.finditer(r'\{(?![\s"])', LT)]
assert not _bad, ('magic text jaisa {', [LT[i:i + 24] for i in _bad])

def rot(o, cm): return {"m_classType": "ForceScreenRotationAction", "m_SIGUID": 0, "m_option": o, "m_comment": cm}
def geq(n, v): return {"m_classType": "MacroDroidVariableConstraint", "m_SIGUID": 0, "m_variable": {"m_name": n, "m_type": 1, "isLocalVar": False}, "m_intEqual": True, "m_intValue": v}
def pau(s, ms=0): return {"m_classType": "PauseAction", "m_SIGUID": 0, "m_delayInSeconds": s, "m_delayInMilliSeconds": ms, "m_useAlarm": False}
LETI = rot(7, "Movie chal rahi hai: leti (dono taraf, phone seedha pakro tab bhi)")
SEEDHI = lambda: rot(2, "List / bahar: zabardasti khatam")

acts = [
    sv("md", ""),
    iff([trig(T1, "Netflix / Prime khuli")]), sv("md", "a"), END,
    pau(1),
    expr("lb", "{system_time}-{v=ltB}", True),
    iff([gt("lb", 2, True)]),
      expr("ltB", "{system_time}"),
      iff([streq("md", "a", True)]), SEEDHI(), sint("ltOn", 0), END,        # purane droid / update ke beech reh gayi zabardasti bhi saaf
      iff([geq("ltOn", 1)]), SEEDHI(), sint("ltOn", 0), END,
      sv("sc", ""),
      {"m_classType": "LoopAction", "m_SIGUID": 0, "m_option": 1, "m_constraintList": [strne("sc", "x", True)]},
        expr("ltB", "{system_time}"),
        sv("sc", "x"),                                                # Java ruk jaye to loop khud khatam
        java(LT, "sc"),
        iff([streq("sc", "1", True), geq("ltOn", 0)]), LETI, sint("ltOn", 1), expr("ltN", "{v=ltN}+1"), END,
        iff([strne("sc", "1", True), strne("sc", "w", True), geq("ltOn", 1)]), SEEDHI(), sint("ltOn", 0), END,
        pau(0, 700),
      {"m_classType": "EndLoopAction", "m_SIGUID": 0},
      sint("ltB", 0),
    END,
]
GV = [var("ltB"), var("ltOn"), var("ltN"), var("ltR"), var("ltC", 2)]
LI = {"macroExportVersion": 1, "macro": {
    "m_name": NAME,
    "m_description": "Netflix / Prime Video: movie chunte waqt screen seedhi (normal), movie PLAY hote hi leti (phone seedha pakro tab bhi), movie se wapas list par = phir seedhi. Ijazat: Display over other apps + Usage access. Koi paigham nahi. AI nahi.",
    "m_enabled": True, "m_completed": True, "m_GUID": 0, "aiGenerated": 1, "m_category": "Claude", "m_excludeLog": True,
    "localVariables": [lvar("sc", 2), lvar("md", 2), lvar("lb")],
    "m_triggerList": [{"m_classType": "ApplicationLaunchedTrigger", "m_SIGUID": T1, "m_launched": True,
                       "m_packageNameList": PK, "m_applicationNameList": NM, "usePackageNameOption": 0},
                      {"m_classType": "DeviceUnlockedTrigger", "m_SIGUID": T2}],
    "m_actionList": acts, "m_constraintList": []},
    "globalVariables": GV, "userIcons": None}
if __name__ == '__main__':
    json.dump(LI, open(os.path.join(D, 'lita.json'), 'w'), ensure_ascii=False, separators=(',', ':')); print('lita ok', len(LT))
