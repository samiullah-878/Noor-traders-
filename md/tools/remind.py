# 📝 Reminder (malik 26 Nov 2026: "upar ki taraf ek lagao · Reminder likhein · jo reminder ho wo yellow fonts ke saath har unlock karne par nazar aaye ·
#   tick karein to khatam ho jaye" + OK)
#   Quick Settings tile 3 "📝 Reminder" (ya home shortcut) -> popup mein likho -> global rmT (har reminder alag line) mein jama.
#   Har unlock (DeviceUnlockedTrigger) par, agar rmT khali nahi: SelectionDialog — har reminder ek PEELI line (☐ …), aakhir mein "⏭ Baad mein".
#     Reminder par tap = ✓ ho gaya -> rmT se hata -> baqi wale dobara dikhte hain (loop, 15 tak). Baad mein / back = band, agle unlock par phir.
#   Dialog ka data: Java rmT -> JSON object {"r01": "☐ …", …, "z": "⏭ Baad mein"} (keys zero-padded = tarteeb pakki) -> JsonParseAction
#     (bacha.macro wala azmaya raasta) -> local dictionary ra -> SelectionDialogAction option 1, chuna key -> rk.
#   🌙 Raat 12-11 band + 📸 Sehat lock MacroDroid ki khirki Home kar dete hain (askAge > 20) — popup ke dauran sbAsk / shAsk = abhi + 100,
#     popup ke baad PURANI qeemat wapas (wasite.py jaisa). Dohra unlock 20 s mein = ek hi dafa (rmAt).
#   v81 (26 Nov, malik: 'do click karni parti hain · Baad mein wali click khatam · Nahi dabaya to ye bhi hat jaye · alehda nahi, ikattha —
#     falsafa neeche, ye upar' + 'us ki peeli likhai ho' + OK): unlock ka popup ab 🧠 Falsafa (qaide.py) dikhata hai — EK SelectionDialog: upar
#     reminder, neeche falsafa, 😴 Sona hai / ✕ Nahi; "Baad mein" HATA; 15 s = Nahi. Yahan sirf likhna (tile / shortcut) + BUILD / DIALOG / DEL ka maal.
#   v84 (26 Nov): BUILD mein qaide.py ke 💧 sehat button (lv sj: s1…s4) bhi; DIALOG ka message = global skM (neeli sehat lines + reminder ki sar-khi).
#   v107 (1 Dec, malik: 'chhota button reminder ka bhi — jo MacroDroid wala reminder se jur jaye'): naya chhota macro RMA '📝 Reminder · app se' —
#     Blue Khata 🎙 Meri baatein ka 📝 / 🔔 → webhook nt_rem?rmA=<likhai> (Falcon wala device link) → global rmA → yahan rmT mein (dohra nahi, 40 tak).
#   Reminder ki likhai SIRF phone mein (md/ PUBLIC). Blue Khata ki Reminder screen / WhatsApp reminder se alag. AI nahi. Phone par azmaya nahi.
#   v108 (1 Dec raat, malik: 'MacroDroid mein reminder wali ke saath check box khatam kar ke · Meri baaton mein chip "Mera reminder" — us par se hum
#     reminder ko hata sakein · yahan (phone ki) screen se nahi' + OK): unlock popup mein reminder ab BUTTON nahi — sirf likhai (qaide.py SKL), tap se nahi
#     hat-ta. Hatana = Blue Khata 🎙 Meri baatein → 📝 → ✕ → webhook nt_rem?rmD=<likhai> (kai hon to har line alag) → DELA. Har badlaav (tile / app se
#     jura / hataya / rmP 'abhi bhejo') = rmS 0 → PUSH: poori list Firestore remPh/cur {k chaabi, t, n, at} (PATCH — wahi ntU / ntK jo 💧 sehat tick
#     istemal karta hai, md/ mein KABHI nahi); 2xx = rmS 1, warna agle unlock par (qaide.py) dobara. Popup ke buttons ki tarteeb (keys = alfabet):
#     ☕ / 🍎 / 🥜 (s2…s4) → 🧠 qoul (t) → 😴 Sona hai (u) → ✅ OK (v) SAB SE NEECHE.
import json, os, re
from cb import iff, END, ELSE, expr, lvar, var, NOW, strne, trig, gt, lt, pause, sint
from wasite import streq, toast, tile
D = os.path.dirname(os.path.abspath(__file__))
T1, T2, T3 = 112233445568001, 112233445568002, 112233445568003

def argb(h): v = int('FF' + h, 16); return v - (1 << 32)
YEL, BG = argb('FFD600'), argb('1C1C1E')
INK, WHITE = argb('111111'), -1   # v82: safed dabba, kaali likhai

# Java: naya reminder jorna. "" = kuch nahi likha · "full" = 40 se zyada.
ADD = '\n'.join([
 'try {',
 '  String s = magicText.evaluateString("{" + "lv=rn}"); if (s == null) s = "";',
 '  s = s.replace("\\r", " ").replace("\\n", " ").trim();',
 '  if (s.length() > 200) s = s.substring(0, 200);',
 '  if (s.length() == 0) return "";',
 '  String t = magicText.evaluateString("{" + "v=rmT}"); if (t == null) t = "";',
 '  String[] a = t.split("\\n");',
 '  int n = 0; for (int i = 0; i < a.length; i++) if (a[i].trim().length() > 0) n++;',
 '  if (n >= 40) return "full";',
 '  t = t.trim(); t = t.length() == 0 ? s : t + "\\n" + s;',
 '  variableSetter.setString("rmT", t, 2);',
 '  variableSetter.setInt("rmS", 0);',   # v108: list badli = Blue Khata ko bhejna baqi
 '  return "ok";',
 '} catch (Throwable e) { return "err " + e; }'])

# Java (v81): unlock ka MILA HUA popup ke BUTTON. v108: reminder ab button NAHI (malik: 'check box khatam · yahan se nahi hatana') — likhai
#   qaide.py SKL message mein dikhata hai. Keys = alfabet aur jorne ki tarteeb ek: rz… (📇) < s1…s4 (sehat) < t (🧠 qoul) < u (😴 sona / ☀️ jaag)
#   < v (✅ OK — SAB SE NEECHE, malik). "" = popup nahi (na reminder, na sehat button).
BUILD = '\n'.join([
 'try {',
 '  String t = magicText.evaluateString("{" + "v=rmT}"); if (t == null) t = "";',
 '  String qs = magicText.evaluateString("{" + "lv=qs}"); if (qs == null) qs = "";',
 '  String ro = magicText.evaluateString("{" + "v=recOff}"); if (ro == null) ro = "0";',
 '  String[] a = t.split("\\n");',
 '  String LB = String.valueOf((char) 123), RB = String.valueOf((char) 125), Q = String.valueOf((char) 34), BS = String.valueOf((char) 92), NL = String.valueOf((char) 10);',
 '  StringBuilder sb = new StringBuilder(LB);',
 '  int n = 0;',
 '  for (int i = 0; i < a.length; i++) if (a[i].trim().length() > 0) n++;',
 '  String sj = magicText.evaluateString("{" + "lv=sj}"); if (sj == null) sj = "";',   # v84: sehat ke button (qaide.py SKL — keys s1…s4, har ek ke baad ',')
 '  sb.append(sj);',
 '  if (n == 0 && sj.length() == 0) return "";',
 '  qs = "";',   # v120: 🧠 qoul ab button nahi — qaide.py SKL use message (skM) mein rangeen dikhata hai
 '  if (qs.length() > 0) {',
 '    qs = qs.replace(BS, BS + BS).replace(Q, BS + Q).replace(NL, BS + "n");',
 '    sb.append(Q).append("t").append(Q).append(":").append(Q).append("🧠 ").append(qs).append(Q).append(",");',   # v108: qoul Sona hai se pehle
 '  }',
 '  String sn = ro.trim().equals("1") ? "☀️ Jaag gaya" : "😴 Sona hai";',
 '  sb.append(Q).append("u").append(Q).append(":").append(Q).append(sn).append(Q).append(",");',
 '  sb.append(Q).append("v").append(Q).append(":").append(Q).append("✅ OK — band karo").append(Q);',   # v108: OK sab se aakhir (malik)
 '  sb.append(RB);',
 '  return sb.toString();',
 '} catch (Throwable e) { return ""; }'])

# Java: chuna reminder (rk = r01…) hatao. Jawab = kitne baqi ("0" = sab ho gaye).
DEL = '\n'.join([
 'try {',
 '  String k = magicText.evaluateString("{" + "lv=rk}"); if (k == null) k = "";',
 '  if (!k.matches("r[0-9]+")) return "x";',
 '  int want = Integer.parseInt(k.substring(1));',
 '  String t = magicText.evaluateString("{" + "v=rmT}"); if (t == null) t = "";',
 '  String[] a = t.split("\\n");',
 '  StringBuilder sb = new StringBuilder();',
 '  int n = 0, left = 0;',
 '  for (int i = 0; i < a.length; i++) {',
 '    String s = a[i].trim();',
 '    if (s.length() == 0) continue;',
 '    n++;',
 '    if (n == want) continue;',
 '    if (sb.length() > 0) sb.append("\\n");',
 '    sb.append(s); left++;',
 '  }',
 '  variableSetter.setString("rmT", sb.toString(), 2);',
 '  variableSetter.setInt("rmS", 0);',
 '  return "" + left;',
 '} catch (Throwable e) { return "x"; }'])

# Java (v107): app ka reminder (global rmA, webhook se) rmT mein jodo. ok · dup (pehle se) · full · "" (khali)
ADDA = '\n'.join([
 'try {',
 '  String s = magicText.evaluateString("{" + "v=rmA}"); if (s == null) s = "";',
 '  variableSetter.setString("rmA", "", 2);',
 '  s = s.replace("\\r", " ").replace("\\n", " ").trim();',
 '  if (s.length() > 200) s = s.substring(0, 200);',
 '  if (s.length() == 0) return "";',
 '  String t = magicText.evaluateString("{" + "v=rmT}"); if (t == null) t = "";',
 '  String[] a = t.split("\\n");',
 '  int n = 0; for (int i = 0; i < a.length; i++) { String x = a[i].trim(); if (x.length() == 0) continue; n++; if (x.equals(s)) return "dup"; }',
 '  if (n >= 40) return "full";',
 '  t = t.trim(); t = t.length() == 0 ? s : t + "\\n" + s;',
 '  variableSetter.setString("rmT", t, 2);',
 '  variableSetter.setInt("rmS", 0);',
 '  return "ok";',
 '} catch (Throwable e) { return "err " + e; }'])

# Java (v108): Blue Khata ka ✕ (global rmD — webhook se; kai hon to har line alag) rmT se hatao + rmP ('abhi bhejo') = rmS 0.
#   Milan: pehle bilkul wahi likhai, na mile to sirf a-z0-9 (chhote harf) — dohra ho to pehla. Jawab = kitne hate · "" = kuch nahi aaya.
DELA = '\n'.join([
 'try {',
 '  String p = magicText.evaluateString("{" + "v=rmP}"); if (p == null) p = "";',
 '  if (p.trim().length() > 0) { variableSetter.setString("rmP", "", 2); variableSetter.setInt("rmS", 0); }',
 '  String d = magicText.evaluateString("{" + "v=rmD}"); if (d == null) d = "";',
 '  variableSetter.setString("rmD", "", 2);',
 '  d = d.replace("\\r", "");',
 '  if (d.trim().length() == 0) return "";',
 '  String t = magicText.evaluateString("{" + "v=rmT}"); if (t == null) t = "";',
 '  String[] w = d.split("\\n"), a = t.split("\\n");',
 '  java.util.ArrayList L = new java.util.ArrayList();',
 '  for (int i = 0; i < a.length; i++) { String s = a[i].trim(); if (s.length() > 0) L.add(s); }',
 '  int gone = 0;',
 '  for (int j = 0; j < w.length; j++) {',
 '    String x = w[j].trim(); if (x.length() == 0) continue;',
 '    int at = -1;',
 '    for (int i = 0; i < L.size(); i++) if (((String) L.get(i)).equals(x)) { at = i; break; }',
 '    if (at < 0) {',
 '      String nx = x.toLowerCase().replaceAll("[^a-z0-9]", "");',
 '      if (nx.length() >= 3) for (int i = 0; i < L.size(); i++) if (((String) L.get(i)).toLowerCase().replaceAll("[^a-z0-9]", "").equals(nx)) { at = i; break; }',
 '    }',
 '    if (at >= 0) { L.set(at, ""); gone++; }',
 '  }',
 '  StringBuilder sb = new StringBuilder();',
 '  for (int i = 0; i < L.size(); i++) { String s = (String) L.get(i); if (s.length() == 0) continue; if (sb.length() > 0) sb.append("\\n"); sb.append(s); }',
 '  variableSetter.setString("rmT", sb.toString(), 2);',
 '  variableSetter.setInt("rmS", 0);',
 '  return "" + gone;',
 '} catch (Throwable e) { return "err"; }'])

# Java (v108): Blue Khata ko poori list — rmU (ntU ka /awazNotes? → /remPh/cur?) + rmB (Firestore PATCH body {k, t, n, at}). "1" = tayyar · "" = link / chaabi nahi.
PUSHJ = '\n'.join([
 'try {',
 '  String u = magicText.evaluateString("{" + "v=ntU}"); if (u == null) u = "";',
 '  String kk = magicText.evaluateString("{" + "v=ntK}"); if (kk == null) kk = "";',
 '  kk = kk.trim();',
 '  String Q = String.valueOf((char) 34), BS = String.valueOf((char) 92), LB = String.valueOf((char) 123), RB = String.valueOf((char) 125);',
 '  if (u.indexOf("/awazNotes?") < 0 || kk.length() < 24 || kk.indexOf(Q) >= 0 || kk.indexOf(BS) >= 0) return "";',
 '  String t = magicText.evaluateString("{" + "v=rmT}"); if (t == null) t = "";',
 '  String[] a = t.split("\\n"); StringBuilder sb = new StringBuilder(); int n = 0;',
 '  for (int i = 0; i < a.length && n < 40; i++) {',
 '    String s = a[i].trim(); if (s.length() == 0) continue;',
 '    if (s.length() > 200) s = s.substring(0, 200);',
 '    StringBuilder e = new StringBuilder();',
 '    for (int j = 0; j < s.length(); j++) { char c = s.charAt(j); if (c == 34) e.append(BS).append(Q); else if (c == 92) e.append(BS).append(BS); else if (c < 32) e.append(" "); else e.append(c); }',
 '    if (n > 0) sb.append(BS).append("n");',
 '    sb.append(e.toString()); n++;',
 '  }',
 '  String b = LB + Q + "fields" + Q + ":" + LB'
 ' + Q + "k" + Q + ":" + LB + Q + "stringValue" + Q + ":" + Q + kk + Q + RB + ","'
 ' + Q + "t" + Q + ":" + LB + Q + "stringValue" + Q + ":" + Q + sb.toString() + Q + RB + ","'
 ' + Q + "n" + Q + ":" + LB + Q + "integerValue" + Q + ":" + Q + n + Q + RB + ","'
 ' + Q + "at" + Q + ":" + LB + Q + "integerValue" + Q + ":" + Q + System.currentTimeMillis() + Q + RB'
 ' + RB + RB;',
 '  variableSetter.setString("rmU", u.replace("/awazNotes?", "/remPh/cur?"));',
 '  variableSetter.setString("rmB", b);',
 '  return "1";',
 '} catch (Throwable e) { return ""; }'])

for _j in (ADD, BUILD, DEL, ADDA, DELA, PUSHJ):
    _bad = [m.start() for m in re.finditer(r'\{(?![\s"])', _j)]
    assert not _bad, ('magic text jaisa {', [_j[i:i + 20] for i in _bad])

def java(src, res, bg=False): return {"m_classType": "JavaAction", "m_SIGUID": 0, "scriptText": src, "blockNextAction": True, "responseVariableName": res, "runInBackgroundThread": bg}
def sstr(n, v): return {"m_classType": "SetVariableAction", "m_SIGUID": 0, "m_variable": {"m_name": n, "m_type": 2, "isLocalVar": True}, "m_newStringValue": v}
LOOP = {"m_classType": "LoopAction", "m_SIGUID": 0, "m_option": 0, "m_fixedOptionCount": 15}
ENDLOOP = {"m_classType": "EndLoopAction", "m_SIGUID": 0}
BREAK = {"m_classType": "BreakFromLoopAction", "m_SIGUID": 0}
SAVE = [expr("oA", "{v=sbAsk}", True), expr("oS", "{v=shAsk}", True)]            # purani qeemat yaad
OPEN = [expr("sbAsk", NOW + "+100"), expr("shAsk", NOW + "+100")]                 # popup ke dauran raat-band / sehat lock Home na karein
RESTORE = [expr("sbAsk", "{lv=oA}"), expr("shAsk", "{lv=oS}")]                    # chhoot khatam
DIALOG = {"m_classType": "SelectionDialogAction", "m_SIGUID": 0, "option": 1, "dictionaryVarName": "ra",
          "message": "{v=skM}",   # v84: qaide.py SKL banata hai — upar NEELI sehat lines (💧 paani aaj N/6 · ☕ · 🍎 · 🥜), phir '📝 Aap ke reminder' (sirf jab hon)
          "htmlFormat": True, "textColor": INK, "bgColor": WHITE,   # v82 (malik: 'background white aur fonts colour black' — falsafa popup jaisa) "buttonStyle": 3, "titleAlignment": 0,
          "saveKeyVariable": {"variableName": "rk"}, "preventBackButtonClose": False, "continueMacroOnBackPress": True,
          "showDictionaryKeys": False, "hasDefault": True, "defaultKey": "v", "defaultTimeOutSecs": 15}   # 15 s = Nahi (falsafa jaisa); timeout ka jawab kabhi kaam nahi karta (dd guard, qaide.py)

# v108: Blue Khata ko list bhejo (sirf jab rmS 0 = badli ho) — PATCH remPh/cur; 2xx = rmS 1, warna baqi (agle unlock par qaide.py phir bhejta hai)
def lsint(n, v): return {"m_classType": "SetVariableAction", "m_SIGUID": 0, "m_variable": {"m_name": n, "m_type": 1, "isLocalVar": True}, "m_newIntValue": v}
def ieq(n, v): return {"m_classType": "MacroDroidVariableConstraint", "m_SIGUID": 0, "m_variable": {"m_name": n, "m_type": 1, "isLocalVar": False}, "m_intValue": v}
PATCH = {"m_classType": "HttpRequestAction", "m_SIGUID": 0, "requestConfig": {"requestType": 4, "urlToOpen": "{v=rmU}", "requestTimeOutSeconds": 10, "contentType": "application/json",
         "contentBodySource": 0, "contentBodyText": "{v=rmB}", "blockNextAction": True, "followRedirects": True, "headerParams": [], "queryParams": [],
         "saveResponseType": 0, "saveReturnCodeToVariable": True, "returnCodeVariableName": "rh", "useStaticContentBodyFile": True}}   # sehat SEND (qaide.py) jaisa
PUSH = [iff([ieq("rmS", 0)]),
          java(PUSHJ, "rpr"),
          iff([streq("rpr", "1", True)]),
            lsint("rh", 0), PATCH,
            iff([gt("rh", 199, True), lt("rh", 300, True)]), sint("rmS", 1), END,
          END,
        END]
PUSH_LV = [lvar("rpr", 2), lvar("rh")]
PUSH_GV = [var("rmS"), var("rmU", 2), var("rmB", 2), var("ntU", 2), var("ntK", 2)]

# v149: likhe reminder (lv rn) ka waqt / tareekh — rmw_java.txt wala WAHI parser (EK jagah). Jawab: ' · ⏰ Kal (Juma), 9:00 subah' ya ' — unlock par dikhega'.
def when(v): return '\n'.join([
 open(os.path.join(D, 'rmw_java.txt'), encoding='utf-8').read().strip(),
 'try {',
 '  String s = magicText.evaluateString("{" + "lv=%s}"); if (s == null) s = "";' % v,
 '  s = s.replace("\\r", " ").replace("\\n", " ").trim();',
 '  long now = System.currentTimeMillis(), g = target(s, now);',
 '  return g > 0L ? " · ⏰ " + lab(g, now, rep(s)) : " — unlock par dikhega";',
 '} catch (Throwable e) { return " — unlock par dikhega"; }'])
WHEN = when("rn")
assert not re.search(r'\{(?![\s"])', WHEN), 'magic text jaisa {'
acts = [
      *SAVE, *OPEN,
      sstr("rn", ""),
      {"m_classType": "SetVariableAction", "m_SIGUID": 0, "m_variable": {"m_name": "rn", "m_type": 2, "isLocalVar": True}, "m_userPrompt": True,
       "m_userPromptTitle": "📝 Reminder", "m_userPromptMessage": "Reminder likhein. Waqt / tareekh bhi likh sakte hain: kal 9 baje · 5 tareekh ko · Jumay ko · har mahine 5 ko · 10 minute baad",   # v109: 'Hatana = Blue Khata …' ki likhai HATI (malik)
       "m_userPromptShowCancel": True, "m_userPromptStopAfterCancel": False, "m_userPromptEmptyAtStart": True},
      java(ADD, "rr"),
      *RESTORE,
      iff([streq("rr", "ok", True)]), sstr("rl", ""), java(WHEN, "rl"), toast("✅ Reminder save{lv=rl}"), END,   # v149: '· ⏰ Mangal 5 Jan, 10:00 subah' — kab bajega (waqt / tareekh na mile = 'unlock par dikhega')
      iff([streq("rr", "full", True)]), toast("⚠️ 40 reminder ho gaye — pehle Blue Khata (🎙 → 📝) se purane hatayein"), END,
      *PUSH,
]
RM = {"macroExportVersion": 1, "macro": {
    "m_name": "📝 Reminder",
    "m_description": "Notification patti ka tile 3 (ya home shortcut): reminder likho. Unlock par 🧠 Falsafa ke popup mein likhai mein dikhte hain (tap se nahi hat-te). Hatana = Blue Khata 🎙 Meri baatein → 📝 Mera reminder → ✕. List Blue Khata ko bhi jati hai. AI nahi.",
    "m_enabled": True, "m_completed": True, "m_GUID": 0, "aiGenerated": 1, "m_category": "Claude",
    "localVariables": [lvar("rn", 2), lvar("rr", 2), lvar("rl", 2), lvar("oA"), lvar("oS")] + PUSH_LV,
    "m_triggerList": [tile(T1, 2, "📝 Reminder", "Likhein"), {"m_classType": "ShortcutTrigger", "m_SIGUID": T2}],   # v81: unlock trigger HATA — Falsafa ke popup mein
    "m_actionList": acts},
    "globalVariables": [var("rmT", 2), var("sbAsk"), var("shAsk")] + PUSH_GV, "userIcons": None}

T4 = 112233445568004
# v121 (7 Dec 2026, malik: 'Sona hai wala button apps se control kar loon · apps khulte hi wo pop aa jaye'): isi webhook par rmR = 1 (😴 Sona hai = recording
#   band, recOff 1) · 0 (☀️ Jaag gaya = recording chalu, recOff 0) — Blue Khata ka card (sona.js). Unlock popup se yeh sawal HATA (qaide.py FL_ON).
import rec as REC
SONA = [iff([streq("rmR", "1")]), sint("recOff", 1), REC.STOP, toast("😴 Recording band (Blue Khata se)"), END,
        iff([streq("rmR", "0")]), sint("recOff", 0), *REC.restart(), toast("☀️ Recording chalu (Blue Khata se)"), END,
        {"m_classType": "SetVariableAction", "m_SIGUID": 0, "m_variable": {"m_name": "rmR", "m_type": 2, "isLocalVar": False}, "m_newStringValue": ""}]
RMA = {"macroExportVersion": 1, "macro": {
    "m_name": "📝 Reminder · app se",
    "m_description": "Blue Khata (🎙 Meri baatein ka 📝 Mera reminder / 🔔) webhook nt_rem: rmA = naya reminder jodo · rmD = hatao (✕) · rmP = list abhi bhejo · rmR 1 / 0 = 😴 Sona hai (recording band) / ☀️ Jaag gaya (chalu). Har badlaav ke baad poori list Blue Khata (remPh/cur) ko. AI nahi.",
    "m_enabled": True, "m_completed": True, "m_GUID": 0, "aiGenerated": 1, "m_category": "Claude",
    "localVariables": [lvar("rr", 2), lvar("rd", 2)] + PUSH_LV,
    "m_triggerList": [{"m_classType": "WebHookTrigger", "m_SIGUID": T4, "identifier": "nt_rem", "variableWhiteListEnabled": True, "variableWhiteList": ["rmA", "rmD", "rmP", "rmR"]}],
    "m_actionList": [*SONA,   # v121: pehle Sona / Jaag (sirf jab rmR aaya), phir reminder ka purana kaam
                     java(ADDA, "rr"),
                     iff([streq("rr", "ok", True)]), toast("📝 Blue Khata se reminder jura — unlock par dikhega"), END,
                     iff([streq("rr", "full", True)]), toast("⚠️ 40 reminder ho gaye — pehle Blue Khata (🎙 → 📝) se purane hatayein"), END,
                     java(DELA, "rd"),   # v108: ✕ hatao + 🔄 abhi bhejo — koi toast nahi (malik app mein ⏳ / ✅ dekhta hai)
                     *PUSH]},
    "globalVariables": [var("rmT", 2), var("rmA", 2), var("rmD", 2), var("rmP", 2), var("rmR", 2), var("recOff", 1)] + REC.GV + PUSH_GV, "userIcons": None}

if __name__ == '__main__':
    json.dump(RM, open(os.path.join(D, 'remind.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
    json.dump(RMA, open(os.path.join(D, 'remind_app.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
    print('remind ok', len(acts))
