# 🛠 MacroDroid accessibility khud ON (Falcon "Screen Content - Accessibility Required") — bank app khuli ho to NAHI
# v110 (3 Dec, malik: 'OnePlus par MacroDroid ~1 baje band ho jata hai — sahi kar do'):
#   pehle macro-level shart bankOn == false thi — 🏦 Bank mode phansa reh jaye (loop beech mein ruka: MacroDroid band /
#   update) to bankOn hamesha true = yeh macro KABHI na chalta aur accessibility band hi rehti. Ab: bank app saamne nahi +
#   Bank mode ki dhadkan (bkBeat) 45 s purani = phansa hua -> wohi RESTORE (bank.py) + bankOn false. Har khud-ON ki ginti
#   accN + waqt accT, phansa Bank mode accB (phone report mein hindse — kab / kyun band hoti hai).
# v139 (15 Dec, malik: 'MacroDroid auto off ho jata hai — on karne wala zara tagra bana do' + OK):
#   (1) har minute wali jaanch ab Android ke ALARM se (m_useAlarm) — phone so jaye / MacroDroid ka process mare to bhi jaagti hai;
#   (2) phone restart (BootTrigger) + MacroDroid dobara shuru (MacroDroidInitialisedTrigger) par bhi foran;
#   (3) 'Not working' (Settings mein ON magar Android ne service jori nahi — crash ke baad yehi haal) pehle pakra hi nahi jata tha
#       (constraint sirf ON / OFF dekhta hai). Ab Java (NW): dono service ON hon magar chal na rahi hon 45 s se zyada = dono hata kar
#       dobara (bachon ke phone wala tareeqa), 10 min mein ek dafa (accQ). Hindse: accH haal (a1 chal rahi · a2 Not working · a0 band ·
#       w1 ijazat) · accF kitni dafa theek ki · accU aakhri waqt. Java ke shuru mein accH = 'a9 java ruka' (BeanShell ki EvalError catch
#       se nahi pakri jati — report mein nazar aaye kahan ruka).
# v143 (20 Dec, malik: WhatsApp call ke dauran popup 'Can't complete action during call … accessibility' — 'Cube ACR ka hai, hal nikalo' + OK):
#   Cube ACR (call recorder) WhatsApp call record karne ke liye apna 'App Connector' (accessibility) chahta hai; band ho to call shuru hote hi
#   khud ON karne ki koshish karta hai aur Android call ke dauran mana kar ke yeh popup dikhata hai. Ab yeh droid har minute Cube ka connector
#   bhi dekhta hai (Java CB): band = chupke se ON (setting seedhi — koi popup nahi), ON magar chal nahi raha 45 s = hata kar dobara (10 min
#   mein ek dafa). Call / ghanti ke dauran (AudioManager mode 1-6) KUCH nahi karta. Connector ka naam / package andaze se nahi — phone ki
#   accessibility list mein 'catalinagroup' package ya 'Cube ACR' naam se dhoondta hai. Hindse: cbH haal (c0 Cube nahi mila · c1 chal raha ·
#   c2 ON magar chal nahi raha · c3 band · w ijazat · k call chal rahi · F ON kiya · S pehli dafa ruka dekha · R dobara jora · c8 list nahi
#   mili · c9 java ruka) · cbN kitni dafa ON kiya · cbR kitni dafa dobara jora · cbT aakhri waqt.
# v145 (20 Dec, malik ki screenshot: v143 ke baad bhi call ke dauran wohi popup — 10 baje Cube ka connector chal raha tha):
#   phone report: accN 35,198 = yeh droid ~25 Nov se HAR MINUTE MacroDroid ka 'Accessibility ON' (AccessibilityServiceAction) chalata
#   tha (MacroDroid ki 'service band' wali shart har dafa sach — wajah pakki nahi), call ke dauran bhi. Naya Android call / ghanti ke
#   dauran accessibility ON karna rokta hai aur yehi popup dikhata hai (andaza — pakka nahi). Ab: (1) shuru mein CALL (bank.py) — call /
#   ghanti = poora macro chup (accK ginti); (2) NW Java khud dekhti hai service setting mein hai ya nahi — sirf nahi ho tab ON (M, accA
#   ginti); MacroDroid ka action SIRF jab WRITE_SECURE_SETTINGS na ho (w0). Bank mode ki wapsi bhi call ke dauran nahi (bank.py bkCk).
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from bank import RESTORE, PK, NM, CALL
D = os.path.dirname(os.path.abspath(__file__))
SVC = ["com.arlosoft.macrodroid/com.arlosoft.macrodroid.MacroDroidAccessibilityService",
       "com.arlosoft.macrodroid/com.arlosoft.macrodroid.action.services.UIInteractionAccessibilityService"]
NMS = ["MacroDroid", "MacroDroid UI Interaction"]
# v140 (16 Dec): bank list EK jagah — bank.py APPS (pehle yahan alag purani list thi: UBL / Meezan nahi = un ke khulne par yeh macro har minute accessibility wapas ON kar deta)
BANK = list(PK)
BNM = list(NM)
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
WHEN = "\n".join(['import java.text.*;', 'import java.util.*;',
                  'return new SimpleDateFormat("d MMM h:mm a", Locale.ENGLISH).format(new Date());'])
def jbg(code, resp):   # v139: lamba Java (Thread.sleep) background thread mein
    a = java(code, resp); a["runInBackgroundThread"] = True; return a
def has(n, s, yes=True): return {"m_classType": "CompareValueConstraint", "m_SIGUID": 0, "type": 2, "value1": "{v=" + n + "}", "value2": s,
                                 "comparisonType": 4 if yes else 5, "ignoreCase": False}
def sets(n, v): return {"m_classType": "SetVariableAction", "m_SIGUID": 0, "m_variable": gv(n, 2), "m_newStringValue": v}
ELSE = {"m_classType": "ElseAction", "m_SIGUID": 0}
# 'Not working' ki jaanch + ilaaj (phone ki BeanShell: sirf import + chhote naam)
NW = "\n".join([
    'import android.provider.Settings;',
    'import android.content.ContentResolver;',
    'import android.view.accessibility.AccessibilityManager;',
    'import android.accessibilityservice.AccessibilityServiceInfo;',
    'import java.util.List;',
    'String sa = "{v=acc2}";',   # magic text alag line par, kisi { } ke andar nahi
    'String sq = "{v=accQ}";',
    'try {',
    '  ContentResolver cr = appContext.getContentResolver();',
    '  String en = Settings.Secure.getString(cr, "enabled_accessibility_services");',
    '  if (en == null) en = "";',
    '  boolean e1 = en.indexOf("MacroDroidAccessibilityService") >= 0;',
    '  boolean e2 = en.indexOf("UIInteractionAccessibilityService") >= 0;',
    # v145: band service ko yahin Java se ON karo (pehle MacroDroid ka AccessibilityServiceAction har minute andha chalta tha — accN 35k)
    '  boolean ws = appContext.checkSelfPermission("android.permission.WRITE_SECURE_SETTINGS") == 0;',
    '  if (!e1 || !e2) {',
    '    if (!ws) return "a0w0";',
    '    String ad = "";',
    '    if (!e1) ad = "' + SVC[0] + '";',
    '    if (!e2) ad = ad.length() > 0 ? ad + ":' + SVC[1] + '" : "' + SVC[1] + '";',
    '    String bs = en.trim();',
    '    while (bs.endsWith(":")) bs = bs.substring(0, bs.length() - 1);',
    '    Settings.Secure.putString(cr, "enabled_accessibility_services", bs.length() > 0 ? bs + ":" + ad : ad);',
    '    Settings.Secure.putString(cr, "accessibility_enabled", "1");',
    '    return "a0w1M" + (e1 ? "" : "1") + (e2 ? "" : "2");',
    '  }',
    '  boolean r1 = false; boolean r2 = false; boolean ok = true;',
    '  try {',
    '    AccessibilityManager am = (AccessibilityManager) appContext.getSystemService("accessibility");',
    '    List l = am.getEnabledAccessibilityServiceList(-1);',
    '    for (int i = 0; l != null && i < l.size(); i++) {',
    '      String id = ((AccessibilityServiceInfo) l.get(i)).getId();',
    '      if (id == null) continue;',
    '      if (id.indexOf("MacroDroidAccessibilityService") >= 0) r1 = true;',
    '      if (id.indexOf("UIInteractionAccessibilityService") >= 0) r2 = true;',
    '    }',
    '  } catch (Throwable x1) { ok = false; }',
    '  if (!ok) return "a8";',
    '  int ac = (r1 && r2) ? 1 : ((e1 || e2) ? 2 : 0);',
    '  String r = "a" + ac + "w" + (ws ? 1 : 0);',
    '  if (ac != 2) return r;',
    '  long now = System.currentTimeMillis() / 1000L;',
    '  long s0 = 0L; try { s0 = Long.parseLong(sa.trim()); } catch (Throwable x2) { }',
    '  long nx = 0L; try { nx = Long.parseLong(sq.trim()); } catch (Throwable x3) { }',
    '  if (s0 <= 0L) return r + "S";',
    '  if (!ws || now - s0 < 45L || now < nx) return r;',
    '  String[] ps = en.split(":");',
    '  StringBuilder kb = new StringBuilder();',
    '  for (int i = 0; i < ps.length; i++) {',
    '    if (ps[i].length() == 0 || ps[i].indexOf("com.arlosoft.macrodroid/") == 0) continue;',
    '    if (kb.length() > 0) kb.append(":");',
    '    kb.append(ps[i]);',
    '  }',
    '  String keep = kb.toString();',
    '  Settings.Secure.putString(cr, "enabled_accessibility_services", keep);',
    '  Thread.sleep(900L);',
    '  String add = "' + SVC[0] + ':' + SVC[1] + '";',
    '  Settings.Secure.putString(cr, "enabled_accessibility_services", keep.length() > 0 ? keep + ":" + add : add);',
    '  Settings.Secure.putString(cr, "accessibility_enabled", "1");',
    '  return r + "F";',
    '} catch (Throwable e) { return "a9"; }'])
# v143: Cube ACR ka App Connector (accessibility) — call se PEHLE ON rahe, taake call ke dauran Cube popup na laye
CB = "\n".join([
    'import android.provider.Settings;',
    'import android.content.ContentResolver;',
    'import android.content.pm.ServiceInfo;',
    'import android.view.accessibility.AccessibilityManager;',
    'import android.accessibilityservice.AccessibilityServiceInfo;',
    'import android.media.AudioManager;',
    'import java.util.List;',
    'String sa = "{v=cbS}";',   # magic text alag line par
    'String sq = "{v=cbQ}";',
    'try {',
    '  ContentResolver cr = appContext.getContentResolver();',
    '  AccessibilityManager am = (AccessibilityManager) appContext.getSystemService("accessibility");',
    '  List all = am.getInstalledAccessibilityServiceList();',
    '  String cp = ""; String cc = ""; boolean pc = false;',
    '  for (int i = 0; all != null && i < all.size(); i++) {',
    '    ServiceInfo si = null;',
    '    try { si = ((AccessibilityServiceInfo) all.get(i)).getResolveInfo().serviceInfo; } catch (Throwable x0) { si = null; }',
    '    if (si == null || si.packageName == null || si.name == null) continue;',
    '    String lb = "";',
    '    try { lb = String.valueOf(si.loadLabel(appContext.getPackageManager())).toLowerCase(); } catch (Throwable x1) { lb = ""; }',
    '    boolean cu = si.packageName.indexOf("catalinagroup") >= 0 || lb.indexOf("cube acr") >= 0;',
    '    if (!cu) continue;',
    '    boolean cn = lb.indexOf("connector") >= 0 || si.name.toLowerCase().indexOf("connector") >= 0;',
    '    if (cp.length() == 0 || (cn && !pc)) { cp = si.packageName; cc = si.name; pc = cn; }',
    '  }',
    '  if (cp.length() == 0) return "c0";',
    '  String en = Settings.Secure.getString(cr, "enabled_accessibility_services");',
    '  if (en == null) en = "";',
    '  String[] ps = en.split(":");',
    '  boolean ise = false;',
    '  StringBuilder kb = new StringBuilder();',
    '  for (int i = 0; i < ps.length; i++) {',
    '    String t = ps[i].trim();',
    '    if (t.length() == 0) continue;',
    '    int sl = t.indexOf("/");',
    '    boolean me = false;',
    '    if (sl > 0) {',
    '      String pp = t.substring(0, sl);',
    '      String c2 = t.substring(sl + 1);',
    '      if (c2.startsWith(".")) c2 = pp + c2;',
    '      me = pp.equals(cp) && c2.equals(cc);',
    '    }',
    '    if (me) { ise = true; continue; }',
    '    if (kb.length() > 0) kb.append(":");',
    '    kb.append(t);',
    '  }',
    '  boolean run = false;',
    '  try {',
    '    List onl = am.getEnabledAccessibilityServiceList(-1);',
    '    for (int i = 0; onl != null && i < onl.size(); i++) {',
    '      ServiceInfo s2 = ((AccessibilityServiceInfo) onl.get(i)).getResolveInfo().serviceInfo;',
    '      if (s2 != null && cp.equals(s2.packageName) && cc.equals(s2.name)) run = true;',
    '    }',
    '  } catch (Throwable x2) { return "c8"; }',
    '  boolean ws = appContext.checkSelfPermission("android.permission.WRITE_SECURE_SETTINGS") == 0;',
    '  int st = run ? 1 : (ise ? 2 : 3);',
    '  String c = "c" + st + "w" + (ws ? 1 : 0);',
    '  if (st == 1) return c;',
    '  int md = 0;',
    '  try { md = ((AudioManager) appContext.getSystemService("audio")).getMode(); } catch (Throwable x3) { md = 0; }',
    '  if (md >= 1 && md <= 6) return c + "k";',   # ghanti / call / WhatsApp call — Android isi waqt mana karta hai, chhero mat
    '  if (!ws) return c;',
    '  String keep = kb.toString();',
    '  String add = cp + "/" + cc;',
    '  if (st == 3) {',
    '    Settings.Secure.putString(cr, "enabled_accessibility_services", keep.length() > 0 ? keep + ":" + add : add);',
    '    Settings.Secure.putString(cr, "accessibility_enabled", "1");',
    '    return c + "F";',
    '  }',
    '  long now = System.currentTimeMillis() / 1000L;',
    '  long s0 = 0L; try { s0 = Long.parseLong(sa.trim()); } catch (Throwable x4) { s0 = 0L; }',
    '  long nx = 0L; try { nx = Long.parseLong(sq.trim()); } catch (Throwable x5) { nx = 0L; }',
    '  if (s0 <= 0L) return c + "S";',
    '  if (now - s0 < 45L || now < nx) return c;',
    '  Settings.Secure.putString(cr, "enabled_accessibility_services", keep);',
    '  Thread.sleep(900L);',
    '  Settings.Secure.putString(cr, "enabled_accessibility_services", keep.length() > 0 ? keep + ":" + add : add);',
    '  Settings.Secure.putString(cr, "accessibility_enabled", "1");',
    '  return c + "R";',
    '} catch (Throwable e) { return "c9"; }'])
def var(n, t, **kw):
    v = {"m_name": n, "m_type": t, "isLocalVar": False, "m_booleanValue": False, "m_intValue": 0, "m_stringValue": ""}; v.update(kw); return v

acts = [
    expr("acAge", "{system_time}-{v=bkBeat}"),
    # v145: call / ghanti chal rahi ho to KUCH nahi (Android call ke dauran accessibility ON karna rokta hai aur popup dikhata hai)
    sets("acCl", "n"),
    java(CALL, "acCl"),
    iff([has("acCl", "k")]),
      expr("accK", "{v=accK}+1"),
    ELSE,
    # Bank mode phansa: bankOn true magar 45 s se us ki dhadkan nahi (bank app saamne nahi — macro ki shart)
    iff([boolc("bankOn", True), gt("acAge", 45)]),
      java(RESTORE, "bkRes"),
      setb("bankOn", False),
      expr("accB", "{v=accB}+1"),
      java(WHEN, "accW"),
    END,
    iff([boolc("bankOn", False)]),
      # v145: pehle MacroDroid ka 'Accessibility ON' har minute andha chalta tha (accN 35k). Ab Java khud dekhti hai: service setting
      # mein nahi = sirf tab ON (M), ON magar chal nahi rahi = purana S / F ilaaj. WRITE_SECURE_SETTINGS na ho (w0) to hi MacroDroid ka action.
      sets("accH", "a9 java ruka"),
      jbg(NW, "accH"),
      iff([has("accH", "M")]),
        expr("accN", "{v=accN}+1"),
        expr("accA", "{v=accA}+1"),
        java(WHEN, "accT"),
        expr("acc2", "0"),
      END,
      iff([has("accH", "w0")]),
        iff([off(0), off(1)], orc=True),
          {"m_classType": "AccessibilityServiceAction", "m_SIGUID": 0, "option": 0, "idList": SVC, "nameList": NMS},
          expr("accN", "{v=accN}+1"),
          expr("accA", "{v=accA}+1"),
          java(WHEN, "accT"),
          expr("acc2", "0"),
        END,
      END,
      iff([has("accH", "S")]),
        expr("acc2", "{system_time}"),
      END,
      iff([has("accH", "a2", False)]),
        expr("acc2", "0"),
      END,
      iff([has("accH", "F")]),
        expr("accQ", "{system_time}+600"),
        expr("acc2", "0"),
        expr("accF", "{v=accF}+1"),
        java(WHEN, "accU"),
      END,
      # v143: 🎙 Cube ACR ka connector — call se pehle ON (call ke dauran Java khud kuch nahi karta)
      sets("cbH", "c9 java ruka"),
      jbg(CB, "cbH"),
      iff([has("cbH", "F")]),
        expr("cbN", "{v=cbN}+1"),
        java(WHEN, "cbT"),
      END,
      iff([has("cbH", "S")]),
        expr("cbS", "{system_time}"),
      END,
      iff([has("cbH", "c2", False)]),
        expr("cbS", "0"),
      END,
      iff([has("cbH", "R")]),
        expr("cbQ", "{system_time}+600"),
        expr("cbS", "0"),
        expr("cbR", "{v=cbR}+1"),
        java(WHEN, "cbT"),
      END,
    END,
    END,   # v145: call wali shart ka END
]
out = {"macroExportVersion": 1, "macro": {
    "m_name": "🛠 Accessibility khud ON",
    "m_description": "Unlock / screen ON / Falcon / service band hote hi / har 1 min ALARM se / phone restart / MacroDroid shuru (v139: Not working bhi pakarta hai — dono service hata kar dobara, 10 min mein ek dafa; v74; v110: phansa Bank mode bhi khud khatam): MacroDroid ki dono accessibility services band hon to khud ON. Bank app saamne ho to nahi. Ginti accN / accT (kab), accB / accW (phansa Bank mode). v143: 🎙 Cube ACR ka App Connector bhi band mile to call se pehle chupke se ON (call ke dauran kuch nahi) — cbH / cbN / cbR / cbT. v145: call / ghanti ke dauran poora macro chup (accK), band service ko sirf asal band hone par ON (accA) — har minute andha ON nahi.",
    "m_enabled": True, "m_completed": True, "m_GUID": 0, "aiGenerated": 1, "m_category": "Claude",
    "m_triggerList": [
        {"m_classType": "DeviceUnlockedTrigger", "m_SIGUID": 112233445566771},
        {"m_classType": "ApplicationLaunchedTrigger", "m_SIGUID": 112233445566772, "m_launched": True,
         "m_packageNameList": ["com.nxd.falconi"], "m_applicationNameList": ["Falcon-i"], "usePackageNameOption": 0},
        {"m_classType": "AccessibilityServiceStateTrigger", "m_SIGUID": 112233445566773, "option": 1, "idList": SVC, "nameList": NMS},
        {"m_classType": "RegularIntervalTrigger", "m_SIGUID": 112233445566774, "m_seconds": 60, "m_useAlarm": True},
        {"m_classType": "ScreenOnOffTrigger", "m_SIGUID": 112233445566775, "m_screenOn": True},
        {"m_classType": "BootTrigger", "m_SIGUID": 112233445566776},
        {"m_classType": "MacroDroidInitialisedTrigger", "m_SIGUID": 112233445566777}],
    "m_actionList": acts,
    "m_constraintList": [notBank]},
    "globalVariables": [var("bankOn", 0), var("bkBeat", 1), var("bkSave", 2), var("bkRes", 2),
                        var("acAge", 1), var("accN", 1), var("accB", 1), var("accT", 2), var("accW", 2),
                        var("accH", 2), var("acc2", 1), var("accQ", 1), var("accF", 1), var("accU", 2),
                        var("cbH", 2), var("cbN", 1), var("cbT", 2), var("cbS", 1), var("cbQ", 1), var("cbR", 1),
                        var("acCl", 2), var("accA", 1), var("accK", 1)],
    "userIcons": None, "aiFeedback": "WRITE_SECURE_SETTINGS zaroori."}
json.dump(out, open(os.path.join(D, "acc.json"), "w"), ensure_ascii=False, separators=(",", ":"))
print("ok")
