# 👶 BACHON KE PHONE — MacroDroid macro banane wala (malik 9 Nov 2026).
# python3 bacha/build_macro.py  → bacha/bacha.macro  (PUBLIC — is mein koi chaabi NAHI: har phone ka code pehli dafa phone par likha jata hai).
# Ek hi macro (MacroDroid free mein bhi chale), sirf LOCAL variables (link / file import global variable nahi banata).
# Qaide (Blue Khata → 👶 Bachon ke phone → ⚙️) Firestore bachaCfg/<code> se har 5 min; data har 10 min bachaUse mein.
# v2.432.0 (malik 2 Dec 2026: "bachon ke phone par sab auto — jo bhi changing karein khud lage · 2-4 minute"): macro KHUD UPDATE hota hai —
#   har 3 min qaide (bachaCfg) + GitHub ki kv.txt; naya version = ExportMacros (backup) → Java (bacha.json, phone ki asal GUID + har local
#   variable ki maujooda qeemat) → ImportMacros 'Overwrite by ID'. Code / aaj ka time / log wahi rehte hain, link dobara nahi. App ka
#   🔄 Abhi update = bachaCfg.upf (naya waqt) → agle 3 min mein zabardasti update. Phone apna version (mv) + nateeja (ug) data mein bhejta hai.
#   MacroDroid ko 'All files access' chahiye (warna ug e2). Purana (bina mv) macro mile to Java usay band (m_enabled false) kar deta hai.
# v2.433.0 (VER 3, malik: "2-3 minute mein data · bacha jo apps use kar raha hai aur kitna time reh gaya app mein · MacroDroid uninstall na ho,
#   Play Store khula ho tab bhi"): har 3 min (qaide ke saath, screen band ho tab bhi + code lagte hi) bachaLive/<code> PATCH {k, p} —
#   waqt · gina · hadd · battery · screen (s) · saamne ki app (a) · version · abhi tak na bheji minute-log. Play Store mein 'MacroDroid' +
#   uninstall / disable likha = Back + Home + log U (Device admin wala pakka hal app ki setup khirki mein).
import json, os, sys, hashlib
D = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(D, '..', 'md', 'tools'))
from full import to_full
VER = 15   # har tabdeeli par +1 (kv.txt) — phone isi se naya version pehchanta hai
# v9 (malik 7 Dec 2026: "kuch games par rok nahi — Abdurehman ke phone par time khatam ke baad game chal rahi"): rok sirf 'app khuli' + har 60 s
#   par tiki thi. Ab (1) time khatam / Aaj band + screen on = EK loop har 3 s saamne ki app dekhta hai (gt = dhadkan, ek waqt ek loop);
#   (2) Home ke 2 s baad wohi app saamne = intent wala Home + phir accessibility Home + log '!F~pkg' (minute mein ek dafa) → app card par laal;
#   (3) screen on + khula phone + saamne ki app ka naam khali = '!E' (10 min mein ek dafa) — pata chale macro ko game ka naam milta hai ya nahi.
# v10 (malik 9 Dec 2026: 'aaj bachon ka mobile band nahi hua' + 'MacroDroid band ho to auto on · accessibility bhi'): saamne ki app
#   Usage access (fgset) se — ginti, rok, loop, recheck sab us par; Home ke baad bhi wohi app = screen LOCK (Device admin); unlock par bhi loop;
#   ♿ haal (hh: a/w/u) live mein + khud ON (WRITE_SECURE_SETTINGS ho to); har 3 min ALARM wala trigger = MacroDroid mar jaye to Android jagaye.
# v11 (malik 11 Dec 2026, photo: 'YouTube minimise ho kar use ho jati ha'): chhoti khirki (picture-in-picture) wali / peeche chalti video wali app
#   bhi saamne gini jati hai (FG_J pz + media) — ginti + rok; rok se pehle stopx (video pause + app khol kar bari, phir Home) · log 'V' · hh mein n (notification access).
# v12 (malik 11 Dec 2026, photo '⏰ Time khatam' popup: 'time jis app ka khatam ho us app ko MacroDroid wala password auto lag jaye — bina password khula hi na'):
#   time khatam / Aaj band + bacha KHUD app khole (T_APP) + PIN laga ho = Home ke baad wohi 🔑 PIN ka sawal (pin_ask). Sahi = wohi app khud khule
#   (OPEN_J) + 10 min sab khula (pinU, MacroDroid PIN jaisa; lock = phir band) · ghalat = band + log P · 5 ghalat = 10 min sawal nahi · Cancel = band.
#   Har minute / loop wali rok sirf band karti hai (sawal baar baar nahi). PIN na laga = pehle jaisa. ⛔ band apps par sawal nahi.
# v13 (malik 11 Dec 2026: 'bacha 5-6 baar YouTube par click karta hai to MacroDroid kaam nahi karta, chhoti khirki on ho jati' ->
#   'mobile hi lock ho jaye aur 5 minute baad on ho · picture in picture totally off rahe'): time khatam / Aaj band ke baad koi band app
#   20 s mein 2 dafa khule (rapid: 4 s ke andar dobara = wohi khulna, nahi gina — T_APP + loop ek hi khulna do dafa na ginein) = lock5:
#   video pause + Home + phone LOCK + kw = 5 min; is dauran phone khule / app khule / har minute = foran dobara lock (call ke dauran nahi), log Z.
#   📺 ⑥p ab har minute + phone khulte hi bhi (pehle sirf app khulne par).
# v14 (malik 26 Dec 2026, bache ke card ki photo: 'TikTok Facebook ka time add karne ka chip bana do, YouTube ka bhi · YouTube Shorts on / off ka bhi' + OK 1):
#   har bache ke apne qaide (bachaCfg, sirf jab axv = '1'): tkL fbL ytL — '0' = ⚙️ qaide wali list (purana), '1' = band, 5+ = roz ke minute (999 = kul time jitna) ·
#   tkX fbX ytX + xU = sirf aaj zyada · shO '1' = Shorts khule. Apna time kul time (cap) ke ANDAR ginta hai; ek app ka poora = sirf wohi app band (log T).
#   Limit wali app ⛔ list mein ho tab bhi khulti hai. Loop sirf us 1 (Usage access) par — andaze se kabhi kisi doosri app par Home nahi.
# v15 (malik 26 Dec 2026, card ki photo: 'Instagram ka bhi time ho · only chat chal sake' + OK): OWN mein 'ig' (Instagram, igL / igX — TikTok jaisa) +
#   💬 SIRF CHAT igC '1' (default ON): Instagram khulte hi EK loop (it = dhadkan) har 1-2 s screen ke VIEW ID parhta hai (IGS_J) — reels / home / search /
#   story / profile dikhe = wapas chat ki list: tab bar ho to direct_tab dabao · viewer ho to Back · na bane to instagram://direct-inbox, phir https wala ·
#   3 koshish mein na bane = Home (log J). Chat (list / thread) par kuch nahi. IDs bahar ke open-source projects se (Instagram 451 / 453, 2026) — Instagram
#   apni update mein badal sakta hai; is liye na-pehchani screen ke SIRF ID (likhai / chat ka matn KABHI nahi) 'iu' mein live jate hain (app card par 🩺).
#   Naye khane sirf ixv '1' par parhte hain (axv '1' wale purane doc mein ig khane nahi hote). Instagram Lite mein ID nahi hote = sirf chat ON par Lite band.
PAGES = 'https://samiullah-878.github.io/Noor-traders-/bacha/'
UDIR = '/storage/emulated/0/MacroDroid/NT'
PROJ = 'note-traders-khata-7ccc1'
API = 'AIzaSyAex-DAr0PDQTZNYqA_K4aWadg6HLn_hLY'   # web API key — config.js mein pehle se public (chaabi nahi)
BASE = f'https://firestore.googleapis.com/v1/projects/{PROJ}/databases/(default)/documents/businesses/noor-traders'

# Pehle se qaide (app se badal sakte hain — bacha.js DEF_ALLOW / DEF_BLOCK ke saath EK jaisa rakho)
ALLOW = ['com.google.android.dialer', 'com.android.dialer', 'com.samsung.android.dialer', 'com.android.contacts', 'com.google.android.contacts',
         'com.samsung.android.app.contacts', 'com.android.phone', 'com.android.server.telecom', 'com.android.incallui', 'com.samsung.android.incallui',
         'com.android.systemui', 'com.whatsapp', 'com.whatsapp.w4b', 'com.google.android.apps.maps',
         'com.google.android.calendar', 'com.samsung.android.calendar', 'com.android.calendar',
         'com.google.android.deskclock', 'com.sec.android.app.clockpackage', 'com.android.deskclock', 'com.android.alarmclock', 'com.transsion.deskclock',
         'com.google.android.apps.messaging', 'com.samsung.android.messaging', 'com.android.mms',
         'com.google.android.apps.bard', 'com.openai.chatgpt', 'com.google.android.permissioncontroller', 'com.android.permissioncontroller']
BLOCK = ['com.zhiliaoapp.musically', 'com.ss.android.ugc.trill', 'com.zhiliaoapp.musically.go', 'com.ss.android.ugc.aweme',
         'com.facebook.katana', 'com.facebook.lite', 'com.facebook.orca', 'com.facebook.mlite', 'com.instagram.android', 'com.instagram.lite',
         'com.instagram.barcelona', 'com.snapchat.android', 'com.twitter.android', 'com.pinterest', 'com.reddit.frontpage', 'video.like',
         'com.kwai.video', 'com.kwai.bulldog', 'sg.bigo.live', 'com.imo.android.imoim', 'org.telegram.messenger', 'com.discord',
         'com.android.vending', 'com.sec.android.app.samsungapps', 'com.xiaomi.mipicks', 'com.heytap.market', 'com.bbk.appstore', 'com.huawei.appmarket',
         'com.android.settings', 'com.miui.securitycenter', 'com.arlosoft.macrodroid',
         'com.google.android.packageinstaller', 'com.android.packageinstaller', 'com.miui.packageinstaller', 'com.samsung.android.packageinstaller']
LIM = 80   # 1 ghanta 20 minute
# v14: apne time wali apps (bacha.js AMI_APPS jaisi — Messenger is mein nahi)
OWN = [('tk', 'TikTok', ['com.zhiliaoapp.musically', 'com.ss.android.ugc.trill', 'com.zhiliaoapp.musically.go', 'com.ss.android.ugc.aweme']),
       ('fb', 'Facebook', ['com.facebook.katana', 'com.facebook.lite']), ('yt', 'YouTube', ['com.google.android.youtube']),
       ('ig', 'Instagram', ['com.instagram.android', 'com.instagram.lite'])]
OWN1 = OWN[:3]   # axv '1' wale khane (v14)
OWNL = {k: ',' + ','.join(ps) + ',' for k, _, ps in OWN}

T_MIN, T_APP, T_SHORTS, T_UNI, T_START = 112233445566771, 112233445566772, 112233445566773, 112233445566774, 112233445566775
T_PS = 112233445566777   # Play Store mein MacroDroid (Ami ka T_MDS 776)
T_OFF = 112233445566778  # v2.434.0: screen band = PIN se khula phone phir band
T_UNL, T_WAKE = 112233445566779, 112233445566780   # v10: unlock = rok ka loop foran · alarm = MacroDroid mar jaye to Android jagaye
TN = {T_MIN: 'Har minute', T_APP: 'App khuli', T_SHORTS: 'YouTube Shorts', T_UNI: 'Uninstall', T_START: 'Shuru (code)', T_PS: 'Play Store mein MacroDroid', T_OFF: 'Screen band',
      T_UNL: 'Phone khula', T_WAKE: 'Jagao (alarm)'}

def lv(n, t): return {'m_name': n, 'm_type': t, 'isLocalVar': True}
def setS(n, v): return {'m_classType': 'SetVariableAction', 'm_SIGUID': 0, 'm_variable': lv(n, 2), 'm_newStringValue': v}
def setI(n, v): return {'m_classType': 'SetVariableAction', 'm_SIGUID': 0, 'm_variable': lv(n, 1), 'm_newIntValue': v}
def expr(n, e): return {'m_classType': 'SetVariableAction', 'm_SIGUID': 0, 'm_variable': lv(n, 1), 'm_intExpression': True, 'm_expression': e}
def inc(n): return {'m_classType': 'SetVariableAction', 'm_SIGUID': 0, 'm_variable': lv(n, 1), 'm_intValueIncrement': True}
def iff(*c, orc=False):
    a = {'m_classType': 'IfConditionAction', 'm_SIGUID': 0, 'm_constraintList': list(c)}
    if orc: a['m_isOrCondition'] = True
    return a
def elif_(*c): return {'m_classType': 'ElseIfConditionAction', 'm_SIGUID': 0, 'm_constraintList': list(c)}
ELSE = {'m_classType': 'ElseAction', 'm_SIGUID': 0}
END = {'m_classType': 'EndIfAction', 'm_SIGUID': 0}
def trig(s, no=False): return {'m_classType': 'TriggerThatInvokedConstraint', 'm_SIGUID': 0, 'm_siGuidThatInvoked': s, 'm_triggerName': TN[s], 'm_not': no}
def ieq(n, v): return {'m_classType': 'MacroDroidVariableConstraint', 'm_SIGUID': 0, 'm_variable': lv(n, 1), 'm_intValue': v}
def igt(n, v): return {'m_classType': 'MacroDroidVariableConstraint', 'm_SIGUID': 0, 'm_variable': lv(n, 1), 'm_intGreaterThan': True, 'm_intValue': v}
def ilt(n, v): return {'m_classType': 'MacroDroidVariableConstraint', 'm_SIGUID': 0, 'm_variable': lv(n, 1), 'm_intLessThan': True, 'm_intValue': v}
def seq(n, v, eq=True): return {'m_classType': 'MacroDroidVariableConstraint', 'm_SIGUID': 0, 'm_variable': lv(n, 2), 'm_stringValue': v, 'm_stringComparisonType': 0, 'm_stringEqual': eq}
def has(a, b, yes=True): return {'m_classType': 'CompareValueConstraint', 'm_SIGUID': 0, 'type': 2, 'value1': a, 'value2': b, 'comparisonType': 4 if yes else 5, 'ignoreCase': True}
def same(a, b, yes=True): return {'m_classType': 'CompareValueConstraint', 'm_SIGUID': 0, 'type': 2, 'value1': a, 'value2': b, 'comparisonType': 0 if yes else 1, 'ignoreCase': True}
def OR(*c): return {'m_classType': 'LogicConstraint', 'm_SIGUID': 0, 'm_option': 1, 'm_childConstraints': list(c)}
SCR_ON = {'m_classType': 'ScreenOnOffConstraint', 'm_SIGUID': 0, 'm_screenOn': True}
NO_CALL = {'m_classType': 'InCallConstraint', 'm_SIGUID': 0, 'm_inCall': False}
LAUNCHER = {'m_classType': 'LauncherIsInForegroundConstraint', 'm_SIGUID': 0, 'm_inForeground': True}
NOT_LAUNCHER = {'m_classType': 'LauncherIsInForegroundConstraint', 'm_SIGUID': 0, 'm_inForeground': False}
HOME = {'m_classType': 'LaunchHomeScreenAction', 'm_SIGUID': 0, 'useAccessibilityService': True}
BACK = {'m_classType': 'PressBackAction', 'm_SIGUID': 0}
STOP_RUN = {'m_classType': 'TerminateRunningAction', 'm_SIGUID': 0}
def say(t): return {'m_classType': 'SpeakTextAction', 'm_SIGUID': 0, 'm_textToSay': t, 'm_pitch': 1.75, 'm_speed': 0.95, 'm_locale': 'hi_IN'}
def pop(t, bg=-1293727): return {'m_classType': 'FloatingTextAction', 'm_SIGUID': 0, 'option': 0, 'identifier': 'ntbacha', 'textToDisplay': t,
                                  'bgColor': bg, 'textColor': -1, 'alpha': 96, 'xPosition': 0.5, 'yPosition': 0.38, 'padding': 18, 'textSize': 22,
                                  'corners': 22, 'alignment': 0, 'autoHideAfterDelay': True, 'autoHideSeconds': 6, 'hideOnClick': True, 'moveOption': 2,
                                  'enableShadow': True, 'widthPercentage': 86}
def logE(code, pk=''): return setS('log', '{lv=log}!' + code + '~' + pk + '~{hour}:{minute},')
TODAY = '{year}-{month_digit}-{dayofmonth}'

def http_get():
    return {'m_classType': 'HttpRequestAction', 'm_SIGUID': 0, 'requestConfig': {
        'requestType': 0, 'urlToOpen': BASE + '/bachaCfg/{lv=code}?key=' + API, 'requestTimeOutSeconds': 20, 'blockNextAction': True,
        'saveReturnCodeToVariable': True, 'returnCodeVariableName': 'rc', 'saveResponseType': 1, 'responseVariableName': 'resp'}}
def http_post():
    body = ('{"fields":{"k":{"stringValue":"{lv=code}"},"d":{"stringValue":"{lv=day}"},'
            '"p":{"stringValue":"v1|t={system_time}|u={lv=used}|c={lv=cap}|b={battery_int}|mv={lv=mv}|ug={lv=ur}|tk={lv=tk}|fb={lv=fb}|yt={lv=yt}|ig={lv=ig}|{lv=log}"}}}')
    return {'m_classType': 'HttpRequestAction', 'm_SIGUID': 0, 'requestConfig': {
        'requestType': 1, 'urlToOpen': BASE + '/bachaUse?key=' + API, 'requestTimeOutSeconds': 25, 'contentType': 'application/json',
        'contentBodySource': 0, 'contentBodyText': body, 'blockNextAction': True, 'saveReturnCodeToVariable': True, 'returnCodeVariableName': 'rc2'}}
def F(k): return '{lv=r[fields][' + k + '][stringValue]}'

# ---------- 📡 live (har 3 min, screen band ho tab bhi) ----------
def http_live(p):
    body = '{"fields":{"k":{"stringValue":"{lv=code}"},"p":{"stringValue":"' + p + '"}}}'
    return {'m_classType': 'HttpRequestAction', 'm_SIGUID': 0, 'requestConfig': {
        'requestType': 4, 'urlToOpen': BASE + '/bachaLive/{lv=code}?key=' + API, 'requestTimeOutSeconds': 15, 'contentType': 'application/json',
        'contentBodySource': 0, 'contentBodyText': body, 'blockNextAction': True, 'saveResponseType': 0,
        'saveReturnCodeToVariable': True, 'returnCodeVariableName': 'rc3'}}
def live_acts(p):   # screen on = saamne ki app (v10: fgset — T_MIN par pehle hi bana), band = khali · hh = accessibility haal
    return [*acc_acts(),
            iff(SCR_ON), setS('so', '1'), iff(trig(T_MIN, True)), *fgset(), END, setS('ap', '{lv=fg}'), ELSE, setS('so', '0'), setS('ap', ''), END, http_live(p)]
LIVE_P = 'v2|t={system_time}|u={lv=used}|c={lv=cap}|b={battery_int}|mv={lv=mv}|ug={lv=ur}|s={lv=so}|a={lv=ap}|h={lv=hh}|tk={lv=tk}|fb={lv=fb}|yt={lv=yt}|ig={lv=ig}|iu={lv=iu}|{lv=log}'
PS_TRIG = {'m_classType': 'ScreenContentTrigger', 'm_SIGUID': T_PS, 'textToMatch': 'MacroDroid', 'enableRegex': False, 'ignoreCase': True, 'matchOption': 0,
           'packageNameList': ['com.android.vending'], 'appNameList': ['Google Play Store']}
def ps_guard(sayA, popA):   # Play Store mein MacroDroid ka safha + uninstall / disable = bahar
    return [iff(trig(T_PS), ilt('pm', 1)),
            {'m_classType': 'CheckTextOnScreenAction', 'm_SIGUID': 0, 'textToCheck': '.*(uninstall|ان انسٹال|disable|deactivate).*',
             'booleanVariableName': 'hit', 'enableRegex': True, 'matchOption': 1, 'ignoreCase': True, 'ignoreHiddenText': True, 'forceScreenRefresh': True},
            iff({'m_classType': 'MacroDroidVariableConstraint', 'm_SIGUID': 0, 'm_variable': lv('hit', 0), 'm_booleanValue': True}),
              BACK, HOME, sayA, popA, logE('U', 'com.arlosoft.macrodroid'), END,
            END]

# ---------- 🔑 v2.434.0 PIN (malik: "Papa mode khatam · MacroDroid par code — bacha na khol sake, bina WiFi ke bhi") ----------
# MacroDroid (aur bachon ke phone par band Settings) kholte hi Home + "🔑 PIN" ka sawal. PIN ka sirf SHA-256 (pinH, Blue Khata se) phone mein yaad —
# jaanch phone par hi (internet nahi chahiye). Sahi = 10 min sab khula (pinU) + wohi app khud khule; screen band = foran phir band.
# 5 ghalat = 10 min koi sawal nahi. Sawal ke dauran (pinA) MacroDroid ki asal screen (macro list) dikhe = Home (Recents se chori nahi).
MD_PK = 'com.arlosoft.macrodroid'
MAIN_UI = '.*(add macro|action blocks|macro wizard|templates|macro log|system log|bachon ka phone|ami ka phone|triggers|constraints|local variables).*'
PIN_J = "\n".join([
    'import java.security.MessageDigest;', 'String ev(String k) { try { String v = magicText.evaluateString("{" + "lv=" + k + "}"); return v == null ? "" : v; } catch (Throwable e) { return ""; } }',
    'try {',
    '  String p = ev("pinIn").trim();', '  String h = ev("pinH").trim().toLowerCase();',
    '  if (p.length() == 0) return "e";',
    '  if (h.length() != 64) return "0";',
    '  byte[] b = MessageDigest.getInstance("SHA-256").digest(("ntbk:" + p).getBytes("UTF-8"));',
    '  StringBuilder s = new StringBuilder();',
    '  for (int i = 0; i < b.length; i++) { String x = Integer.toHexString(b[i] & 255); if (x.length() < 2) s.append("0"); s.append(x); }',
    '  return s.toString().equals(h) ? "1" : "0";',
    '} catch (Throwable e) { return "0"; }'])
def pause(sec): return {'m_classType': 'PauseAction', 'm_SIGUID': 0, 'm_delayInSeconds': sec, 'm_useAlarm': False}
HIT = {'m_classType': 'MacroDroidVariableConstraint', 'm_SIGUID': 0, 'm_variable': lv('hit', 0), 'm_booleanValue': True}
CHK_MAIN = {'m_classType': 'CheckTextOnScreenAction', 'm_SIGUID': 0, 'textToCheck': MAIN_UI, 'booleanVariableName': 'hit', 'enableRegex': True,
            'matchOption': 1, 'ignoreCase': True, 'ignoreHiddenText': True, 'forceScreenRefresh': True}
PROMPT = {'m_classType': 'SetVariableAction', 'm_SIGUID': 0, 'm_variable': lv('pinIn', 2), 'm_userPrompt': True, 'm_userPromptTitle': '🔑 PIN',
          'm_userPromptMessage': 'Kholne ke liye PIN likhein', 'm_userPromptShowCancel': True, 'm_userPromptStopAfterCancel': False, 'm_userPromptEmptyAtStart': True}
def launch(pk, nm): return {'m_classType': 'LaunchActivityAction', 'm_SIGUID': 0, 'option': 1, 'm_packageToLaunch': pk, 'm_applicationName': nm, 'm_startNew': False, 'm_excludeFromRecents': False}
def guard(danger):   # Home ke baad 30 sec tak har 2 sec dobara (trigger chook jaye to bhi)
    return [{'m_classType': 'LoopAction', 'm_SIGUID': 0, 'm_option': 0, 'm_fixedOptionCount': 15}, pause(2),
            expr('pm', '{lv=pinU}-{system_time}'), expr('pa', '{lv=pinA}-{system_time}'),
            iff(SCR_ON, ilt('pm', 1), has(danger, ',{fg_app_package},')),
              iff(igt('pa', 0), same('{fg_app_package}', MD_PK)), ELSE, HOME, END,
            END,
            {'m_classType': 'EndLoopAction', 'm_SIGUID': 0}]
def pin_off(): return [iff(trig(T_OFF)), setI('pinU', 0), setI('pinA', 0), END]
# ---------- 👁 v10 asal saamne wali app (malik 9 Dec 2026: 'aaj bachon ka mobile band nahi hua') ----------
# Card par time khatam ke baad 'Home 1:10 ghanta' / 'Launcher3 1:12 ghanta' (jab ke bachay Roblox khelte rahe) + 'Rok fail ×3' = MacroDroid ki
# accessibility 'Not working' — {fg_app_package} purana (home screen) reh gaya, is liye na ginti na rok. Ab saamne ki app Android ke apne record
# (Usage access, UsageEvents) se: '' = kuch nahi (lock screen) · '@pkg' = home screen · 'pkg' = app · '!' = ijazat nahi (purana {fg_app_package}).
# Kai app ek saath 'resumed' (split screen / chhoti khirki) = jo ✅ allow mein nahi wohi saamne (bacha WhatsApp ke saath game na chala sake).
# Screen band (event 16) = purani list saaf (crash wali atki app agli dafa khud nikal jaye).
EV_FG = 'String ev(String k) { try { String v = magicText.evaluateString("{" + "lv=" + k + "}"); return v == null ? "" : v; } catch (Throwable e) { return ""; } }'
USE_OK = '\n'.join([
    '  android.app.AppOpsManager ao = (android.app.AppOpsManager) appContext.getSystemService("appops");',
    '  int md = ao.checkOpNoThrow("android:get_usage_stats", android.os.Process.myUid(), appContext.getPackageName());',
    '  boolean uok = md == 0 || (md == 3 && appContext.checkCallingOrSelfPermission("android.permission.PACKAGE_USAGE_STATS") == 0);'])
# v11 (malik 11 Dec 2026, bache ke phone ki photo: 'YouTube minimise ho kar use ho jati ha'): YouTube chhoti khirki (picture-in-picture) mein
#   'ruki' (event 2 PAUSED) hoti hai magar 'band' (23 STOPPED) nahi — purana code har ruki app hata deta tha = macro samajhta bacha Home par hai
#   (na ginti na rok; asal mein hamara apna Home dabana chalti video ko chhoti khirki bana deta tha). Ab: ruki + band nahi + 5 s purani = dikh rahi (pz);
#   chalti video (media session, MacroDroid ki notification access) bhi saamne gini jati hai. Tarteeb: chalti app > chalti video > chhoti khirki >
#   ✅ app > home. Qism System property 'ntbk.fgk' (r / m / v : pkg) mein — rok (PIPX_J) usi se jaanti hai ke app khol kar bari karni hai.
#   SDK < 29 (STOPPED event nahi) = pehle jaisa.
LSN = '\n'.join([   # MacroDroid ki notification access (chalti video dekhne ke liye) — enabled_notification_listeners mein apna component
    'String lsn(String en) {',
    '  if (en == null) return "";',
    '  String[] ps = en.split(":");',
    '  for (int i = 0; i < ps.length; i++) if (ps[i].startsWith(appContext.getPackageName() + "/")) return ps[i];',
    '  return "";',
    '}'])
PLAYING = '\n'.join([   # chalti video / gaana kis app ka (✅ / home / systemui / MacroDroid nahi) — access na ho = ""
    'String playing(String homes, String allow) {',
    '  try {',
    '    String cs = lsn(android.provider.Settings.Secure.getString(appContext.getContentResolver(), "enabled_notification_listeners"));',
    '    if (cs.length() == 0) return "";',
    '    android.media.session.MediaSessionManager ms = (android.media.session.MediaSessionManager) appContext.getSystemService("media_session");',
    '    java.util.List l = ms.getActiveSessions(android.content.ComponentName.unflattenFromString(cs));',
    '    for (int i = 0; l != null && i < l.size(); i++) {',
    '      android.media.session.MediaController mc = (android.media.session.MediaController) l.get(i);',
    '      android.media.session.PlaybackState st = mc.getPlaybackState();',
    '      if (st == null || st.getState() != 3) continue;',
    '      String p = mc.getPackageName();',
    '      if (p == null || p.equals("com.android.systemui") || p.equals("android") || p.equals("' + MD_PK + '")) continue;',
    '      if (homes.indexOf("," + p + ",") >= 0 || allow.indexOf("," + p + ",") >= 0) continue;',
    '      return p;',
    '    }',
    '  } catch (Throwable x) { }',
    '  return "";',
    '}'])
PZ_PICK = '\n'.join([   # ruki magar band nahi (5 s se zyada) — sab se nayi, ✅ / home / systemui / MacroDroid nahi
    'String pzPick(java.util.HashMap pz, String homes, String allow, long now) {',
    '  String bp = ""; long tp = -1L;',
    '  java.util.Iterator it = pz.keySet().iterator();',
    '  while (it.hasNext()) {',
    '    String k = (String) it.next(); long ts = ((Long) pz.get(k)).longValue();',
    '    if (now - ts < 5000L) continue;',
    '    int sl = k.indexOf("/"); String p = sl > 0 ? k.substring(0, sl) : k;',
    '    if (p.equals("com.android.systemui") || p.equals("android") || p.equals("' + MD_PK + '")) continue;',
    '    if (homes.indexOf("," + p + ",") >= 0 || allow.indexOf("," + p + ",") >= 0) continue;',
    '    if (ts > tp) { tp = ts; bp = p; }',
    '  }',
    '  return bp;',
    '}'])
FG_J = "\n".join([
    'import android.app.usage.UsageStatsManager;', 'import android.app.usage.UsageEvents;', 'import android.content.Intent;', 'import android.content.pm.ResolveInfo;',
    EV_FG, LSN, PLAYING, PZ_PICK,
    'try {',
    USE_OK,
    '  if (!uok) return "!";',
    '  UsageStatsManager um = (UsageStatsManager) appContext.getSystemService("usagestats");',
    '  String homes = ",";',
    '  Intent hi = new Intent("android.intent.action.MAIN"); hi.addCategory("android.intent.category.HOME");',
    '  java.util.List hl = appContext.getPackageManager().queryIntentActivities(hi, 0);',
    '  for (int i = 0; i < hl.size(); i++) {',
    '    String p = ((ResolveInfo) hl.get(i)).activityInfo.packageName;',
    '    if (p.equals("com.android.settings") || p.equals("android") || p.equals("com.android.provision") || p.equals("' + MD_PK + '")) continue;',
    '    homes = homes + p + ",";',
    '  }',
    '  String allow = ev("allow");',
    '  long now = System.currentTimeMillis();',
    '  boolean q = android.os.Build.VERSION.SDK_INT >= 29;',
    '  long[] win = new long[] { 180000L, 2700000L, 28800000L };',
    '  java.util.HashMap res = new java.util.HashMap();',
    '  java.util.HashMap pz = new java.util.HashMap();',
    '  boolean any = false;',
    '  for (int w = 0; w < win.length && !any; w++) {',
    '    res.clear(); pz.clear();',
    '    UsageEvents ue = um.queryEvents(now - win[w], now + 1000L);',
    '    UsageEvents.Event e = new UsageEvents.Event();',
    '    while (ue.hasNextEvent()) {',
    '      ue.getNextEvent(e);',
    '      int t = e.getEventType();',
    '      if (t == 16) { res.clear(); pz.clear(); any = true; continue; }',
    '      String k = e.getPackageName() + "/" + e.getClassName();',
    '      if (t == 1) { res.put(k, Long.valueOf(e.getTimeStamp())); pz.remove(k); any = true; }',
    '      else if (t == 2) { res.remove(k); if (q) pz.put(k, Long.valueOf(e.getTimeStamp())); }',
    '      else if (t == 23 || t == 24) { res.remove(k); pz.remove(k); }',
    '    }',
    '  }',
    '  String bn = "", ba = "", bh = ""; long tn = -1L, ta = -1L, th = -1L;',
    '  java.util.Iterator it = res.keySet().iterator();',
    '  while (it.hasNext()) {',
    '    String k = (String) it.next(); long ts = ((Long) res.get(k)).longValue();',
    '    int sl = k.indexOf("/"); String p = sl > 0 ? k.substring(0, sl) : k;',
    '    if (p.equals("com.android.systemui") || p.equals("android")) continue;',
    '    if (homes.indexOf("," + p + ",") >= 0) { if (ts > th) { th = ts; bh = p; } continue; }',
    '    if (allow.indexOf("," + p + ",") >= 0) { if (ts > ta) { ta = ts; ba = p; } continue; }',
    '    if (ts > tn) { tn = ts; bn = p; }',
    '  }',
    '  if (bn.length() > 0) { System.setProperty("ntbk.fgk", "r:" + bn); return bn; }',
    '  String mp = playing(homes, allow);',
    '  if (mp.length() > 0) { System.setProperty("ntbk.fgk", "m:" + mp); return mp; }',
    '  String bp = pzPick(pz, homes, allow, now);',
    '  if (bp.length() == 0 && q) {',
    '    boolean au = false;',
    '    try { au = ((android.media.AudioManager) appContext.getSystemService("audio")).isMusicActive(); } catch (Throwable e5) { }',
    '    if (au) {',
    '      pz.clear();',
    '      UsageEvents u2 = um.queryEvents(now - 28800000L, now + 1000L);',
    '      UsageEvents.Event e2 = new UsageEvents.Event();',
    '      while (u2.hasNextEvent()) {',
    '        u2.getNextEvent(e2);',
    '        int t2 = e2.getEventType();',
    '        if (t2 == 16) { pz.clear(); continue; }',
    '        String k2 = e2.getPackageName() + "/" + e2.getClassName();',
    '        if (t2 == 2) pz.put(k2, Long.valueOf(e2.getTimeStamp()));',
    '        else if (t2 == 1 || t2 == 23 || t2 == 24) pz.remove(k2);',
    '      }',
    '      bp = pzPick(pz, homes, allow, now);',
    '    }',
    '  }',
    '  if (bp.length() > 0) { System.setProperty("ntbk.fgk", "v:" + bp); return bp; }',
    '  System.setProperty("ntbk.fgk", "");',
    '  if (ba.length() > 0) return ba;',
    '  if (bh.length() > 0) return "@" + bh;',
    '  return "";',
    '} catch (Throwable x) { return "!"; }'])
# v11 rok se pehle (fp = jis app ko band karna hai): uski chalti video pause (notification access ho to usi app ki; na ho to aam 'pause' button) +
#   chhoti khirki / peeche chalti video ho (fgk m / v) to app khol kar BARI karo — phir caller ka Home = app band, chhoti khirki nahi banti
#   (YouTube sirf chalti video par chhoti khirki banata hai). Jawab: m / k = pause kiya · p = khol kar bari ki · x = khol nahi saka · '' = kuch nahi.
PIPX_J = "\n".join([
    'import android.content.Intent;', 'import android.view.KeyEvent;',
    EV_FG, LSN,
    'try {',
    '  String fp = ev("fp").trim();',
    '  if (fp.length() == 0 || fp.startsWith("@") || fp.equals("' + MD_PK + '")) return "";',
    '  String kd = System.getProperty("ntbk.fgk"); if (kd == null) kd = "";',
    '  String r = "";',
    '  boolean ls = false;',
    '  try {',
    '    String cs = lsn(android.provider.Settings.Secure.getString(appContext.getContentResolver(), "enabled_notification_listeners"));',
    '    if (cs.length() > 0) {',
    '      android.media.session.MediaSessionManager ms = (android.media.session.MediaSessionManager) appContext.getSystemService("media_session");',
    '      java.util.List l = ms.getActiveSessions(android.content.ComponentName.unflattenFromString(cs));',
    '      ls = true;',
    '      for (int i = 0; l != null && i < l.size(); i++) {',
    '        android.media.session.MediaController mc = (android.media.session.MediaController) l.get(i);',
    '        if (!fp.equals(mc.getPackageName())) continue;',
    '        android.media.session.PlaybackState st = mc.getPlaybackState();',
    '        if (st != null && (st.getState() == 3 || st.getState() == 6)) { mc.getTransportControls().pause(); r = "m"; }',
    '      }',
    '    }',
    '  } catch (Throwable e1) { ls = false; }',
    '  if (!ls) {',
    '    try {',
    '      android.media.AudioManager am = (android.media.AudioManager) appContext.getSystemService("audio");',
    '      if (am.isMusicActive()) {',
    '        long t = android.os.SystemClock.uptimeMillis();',
    '        am.dispatchMediaKeyEvent(new KeyEvent(t, t, 0, 127, 0)); am.dispatchMediaKeyEvent(new KeyEvent(t, t, 1, 127, 0)); r = "k";',
    '      }',
    '    } catch (Throwable e2) { }',
    '  }',
    '  if (kd.equals("v:" + fp) || kd.equals("m:" + fp)) {',
    '    try {',
    '      if (r.length() > 0) Thread.sleep(400L);',
    '      Intent li = appContext.getPackageManager().getLaunchIntentForPackage(fp);',
    '      if (li == null) r = r + "x";',
    '      else { li.addFlags(268435456); appContext.startActivity(li); Thread.sleep(1500L); r = r + "p"; }',
    '    } catch (Throwable e3) { r = r + "x"; }',
    '  }',
    '  return r;',
    '} catch (Throwable e) { return "!"; }'])
# ♿ accessibility ka haal: a1 chal rahi · a2 ON magar 'Not working' · a0 band · w1/w0 = khud ON ki ijazat (WRITE_SECURE_SETTINGS) · u1/u0 = Usage access.
# w1 ho aur accessibility na chal rahi ho = apni dono services hata kar dobara lagao (10 min mein ek dafa — aqT) → 'F' (macro log 'A').
ACC_SVC = 'com.arlosoft.macrodroid/com.arlosoft.macrodroid.MacroDroidAccessibilityService:com.arlosoft.macrodroid/com.arlosoft.macrodroid.action.services.UIInteractionAccessibilityService'
ACC_J = "\n".join([
    'import android.provider.Settings;', 'import android.view.accessibility.AccessibilityManager;', 'import android.accessibilityservice.AccessibilityServiceInfo;',
    EV_FG,
    'try {',
    '  android.content.ContentResolver cr = appContext.getContentResolver();',
    '  String en = Settings.Secure.getString(cr, "enabled_accessibility_services"); if (en == null) en = "";',
    '  boolean on = en.indexOf("' + MD_PK + '/") >= 0 && en.indexOf("MacroDroidAccessibilityService") >= 0;',
    '  boolean run = false;',
    '  try {',
    '    AccessibilityManager am = (AccessibilityManager) appContext.getSystemService("accessibility");',
    '    java.util.List l = am.getEnabledAccessibilityServiceList(-1);',
    '    for (int i = 0; l != null && i < l.size(); i++) { String id = ((AccessibilityServiceInfo) l.get(i)).getId(); if (id != null && id.indexOf("MacroDroidAccessibilityService") >= 0) run = true; }',
    '  } catch (Throwable e1) { run = on; }',
    '  int ac = run ? 1 : (on ? 2 : 0);',
    '  boolean ws = appContext.checkSelfPermission("android.permission.WRITE_SECURE_SETTINGS") == 0;',
    '  boolean uok = false;',
    '  try {', USE_OK.replace('boolean uok =', 'uok ='), '  } catch (Throwable e4) { }',
    '  String fx = "";',
    '  if (ac != 1 && ws) {',
    '    long nx = 0L; try { nx = Long.parseLong(ev("aqT").trim()); } catch (Throwable e3) { }',
    '    if (System.currentTimeMillis() / 1000L >= nx) {',
    '      String[] ps = en.split(":"); StringBuilder kb = new StringBuilder();',
    '      for (int i = 0; i < ps.length; i++) { if (ps[i].length() == 0 || ps[i].indexOf("' + MD_PK + '/") == 0) continue; if (kb.length() > 0) kb.append(":"); kb.append(ps[i]); }',
    '      String keep = kb.toString();',
    '      Settings.Secure.putString(cr, "enabled_accessibility_services", keep);',
    '      Thread.sleep(800L);',
    '      String add = "' + ACC_SVC + '";',
    '      Settings.Secure.putString(cr, "enabled_accessibility_services", keep.length() > 0 ? keep + ":" + add : add);',
    '      Settings.Secure.putInt(cr, "accessibility_enabled", 1);',
    '      fx = "F";',
    '    }',
    '  }',
    '  boolean nl = false;',   # v11: n1 = MacroDroid ki notification access (chalti video pakarne ke liye)
    '  try { String nn = Settings.Secure.getString(cr, "enabled_notification_listeners"); nl = nn != null && nn.indexOf("' + MD_PK + '/") >= 0; } catch (Throwable e6) { }',
    '  int pp = 9;',   # v12: p1 = YouTube ki chhoti khirki (picture-in-picture) ki ijazat ON · p0 band · p9 pata nahi
    '  try { int yu = appContext.getPackageManager().getApplicationInfo("com.google.android.youtube", 0).uid; pp = ((android.app.AppOpsManager) appContext.getSystemService("appops")).checkOpNoThrow("android:picture_in_picture", yu, "com.google.android.youtube") == 0 ? 1 : 0; } catch (Throwable e7) { }',
    '  return "a" + ac + "w" + (ws ? 1 : 0) + "u" + (uok ? 1 : 0) + "n" + (nl ? 1 : 0) + "p" + pp + fx;',
    '} catch (Throwable e) { return "a9"; }'])
# 🔒 Home ke baad bhi wohi app saamne (chhoti khirki / game Home nahi manti) = screen hi band (Device admin — setup ka qadam). 'a' = admin se · '0' = nahi hua.
LOCK_J = "\n".join([
    'try {',
    '  android.app.admin.DevicePolicyManager dp = (android.app.admin.DevicePolicyManager) appContext.getSystemService("device_policy");',
    '  dp.lockNow();',
    '  return "a";',
    '} catch (Throwable e) { return "0"; }'])
SCR_LOCK = {'m_classType': 'ScreenOnAction', 'm_SIGUID': 0, 'm_screenOff': True, 'm_pieLockScreen': False}   # admin na ho = accessibility se
def fgset():   # fg = saamne ki app (upar ka qaida) · us = 1 jab Usage access se mili
    return [setS('fg', '!'), jv_bg(FG_J, 'fg'),
            iff(seq('fg', '!')), setI('us', 0),
              setS('fg', '{fg_app_package}'), iff(LAUNCHER), setS('fg', '@{fg_app_package}'), END,
            ELSE, setI('us', 1), END]
def jv_bg(code, resp): return {'m_classType': 'JavaAction', 'm_SIGUID': 0, 'scriptText': code, 'blockNextAction': True,
                               'responseVariableName': resp, 'runInBackgroundThread': True}
SHIZ_ON = {'m_classType': 'ShizukuStateConstraint', 'm_SIGUID': 0, 'option': 3}
SHIZ_GRANT = {'m_classType': 'ShellScriptAction', 'm_SIGUID': 0, 'm_script': 'pm grant ' + MD_PK + ' android.permission.WRITE_SECURE_SETTINGS',
              'm_nonRoot': True, 'useShizuku': True, 'blockNextAction': True, 'timeoutSeconds': 20}
def acc_acts():   # ♿ haal (hh) + khud ON (ijazat ho to) · Shizuku chal raha ho to ijazat khud (ek dafa — sz)
    return [setS('hh', 'a9'), jv_bg(ACC_J, 'hh'),
            iff(has('{lv=hh}', 'F')), expr('aqT', '{system_time}+600'), logE('A'), END,
            iff(has('{lv=hh}', 'w0'), SHIZ_ON, ieq('sz', 0)), setI('sz', 1), SHIZ_GRANT, END]
# ---------- 🛡 v9 rok ki jaanch ----------
HOME_I ={'m_classType': 'LaunchHomeScreenAction', 'm_SIGUID': 0, 'useAccessibilityService': False}   # intent se (Game Turbo / accessibility na chale to)
SCR_OFF = {'m_classType': 'ScreenOnOffConstraint', 'm_SIGUID': 0, 'm_screenOn': False}
UNLOCKED = {'m_classType': 'DeviceLockedConstraint', 'm_SIGUID': 0, 'm_locked': False}
BREAK = {'m_classType': 'BreakFromLoopAction', 'm_SIGUID': 0}
END_LOOP = {'m_classType': 'EndLoopAction', 'm_SIGUID': 0}
def stopx():   # v11: Home se PEHLE — fp ki chalti video pause + chhoti khirki ho to app khol kar bari (PIPX_J); chhoti khirki band hui = log 'V' (minute mein ek)
    return [setS('pv', ''), jv_bg(PIPX_J, 'pv'),
            iff(has('{lv=pv}', 'p')), expr('vq', '{system_time}-{lv=vz}'), iff(igt('vq', 59)), expr('vz', '{system_time}'), logE('V', '{lv=fp}'), END, END]
def recheck():   # fp = jis app par Home dabaya; 2 s baad bhi wohi saamne = rok fail
    # v10: phir intent wala Home + accessibility Home; 1 s baad bhi wohi (Usage access se pakka) = screen LOCK ('L', minute mein ek log).
    #   Lock sirf jab us = 1 (asal app Android ke record se) — purane {fg_app_package} ke andaze par kabhi lock nahi.
    return [pause(2), *fgset(),
            iff(SCR_ON, same('{lv=fg}', '{lv=fp}')),
              HOME_I, pause(1), HOME,
              expr('fq', '{system_time}-{lv=fz}'),
              iff(igt('fq', 59)), expr('fz', '{system_time}'), logE('F', '{lv=fp}'), END,
              pause(1), *fgset(),
              iff(ieq('us', 1), SCR_ON, same('{lv=fg}', '{lv=fp}')),
                setS('lk', '0'), jv_bg(LOCK_J, 'lk'),
                iff(seq('lk', '0')), SCR_LOCK, END,
                expr('lq', '{system_time}-{lv=lz}'),
                iff(igt('lq', 59)), expr('lz', '{system_time}'), logE('L', '{lv=fp}'), END,
              END,
            END]
def pin_block(pins, danger, opens, sayB, sayW):   # pk pehle se set ho; aakhir mein pk = '' (aam rok dobara na chale)
    rel = []
    for i, (pk, nm) in enumerate(opens): rel += [(iff if i == 0 else elif_)(seq('pk', pk)), launch(pk, nm)]
    rel += [END]
    # v2.436.0 (VER 6): pins wali apps HAMESHA PIN — ✅ / ⛔ list par nahi (malik ne ⚙️ qaide mein Settings ka chip daba diya to Settings ✅ ho kar bina PIN khulti thi)
    return [iff(OR(trig(T_APP), trig(T_MIN)), SCR_ON, ilt('pm', 1), has(pins, ',{lv=pk},')),
              expr('pa', '{lv=pinA}-{system_time}'),
              iff(igt('pa', 0)),
                iff(seq('pk', MD_PK)), CHK_MAIN, iff(HIT), HOME, logE('P', MD_PK), END,
                ELSE, HOME, END,
              ELSE,
                HOME, expr('pb', '{lv=pinB}-{system_time}'),
                iff(igt('pb', 0)), pop('⏳ PIN 5 dafa ghalat — 10 minute baad'), *guard(danger),
                elif_(seq('pinH', '')), sayB, pop('⛔ Ye band hai'), logE('B', '{lv=pk}'), *guard(danger),
                ELSE,
                  expr('pinA', '{system_time}+45'), pause(1), PROMPT,
                  {'m_classType': 'JavaAction', 'm_SIGUID': 0, 'scriptText': PIN_J, 'blockNextAction': True, 'responseVariableName': 'pinR', 'runInBackgroundThread': True},
                  setS('pinIn', ''), setI('pinA', 0),
                  iff(seq('pinR', '1')),
                    expr('pinU', '{system_time}+600'), setI('pinX', 0), expr('pm', '{lv=pinU}-{system_time}'),
                    pop('🔓 10 minute khula — phone lock hote hi phir band', -15108810), logE('K', '{lv=pk}'), *rel,
                  elif_(seq('pinR', 'e')), HOME,
                  ELSE,
                    inc('pinX'), HOME, sayW, pop('❌ Ghalat PIN'), logE('P', '{lv=pk}'),
                    iff(igt('pinX', 4)), expr('pinB', '{system_time}+600'), setI('pinX', 0), END,
                    *guard(danger),
                  END,
                END,
              END,
              setS('pk', ''),
            END]
PIN_LV = lambda var: [var('pinH', 2), var('pinU', 1), var('pinA', 1), var('pinB', 1), var('pinX', 1), var('pinIn', 2), var('pinR', 2), var('pa', 1), var('pb', 1)]
# 🔑 v12: time khatam / Aaj band wali app par PIN. po = jis app ke liye sawal (sawal ke dauran doosra trigger pk badal de to bhi wohi khule).
# 📺 v12 (malik: 'picture in picture mode auto off ho jaye — kisi bhi app ka'): bacha koi app khole / Home dabaye = 3 s baad PIPF_J dekhta hai
#   koi app chhoti khirki mein to nahi (ruki magar band nahi, 2.5 s se purani — band hoti app ~1 s mein 'band' ho jati hai; ✅ / home / MacroDroid
#   nahi — WhatsApp video call wali khirki chalti rahe). Mile = 'ntbk.fgk' v:pkg likh kar wohi stopx (video pause + bari) + Home = khirki band.
#   Time baqi ho tab bhi. Shizuku chal raha ho to roz ek dafa har app ki chhoti khirki ki ijazat hi band (SHIZ_PIP, log 'Q').
PIPF_J = "\n".join([
    'import android.app.usage.UsageStatsManager;', 'import android.app.usage.UsageEvents;', 'import android.content.Intent;', 'import android.content.pm.ResolveInfo;',
    EV_FG,
    'try {',
    USE_OK,
    '  if (!uok || android.os.Build.VERSION.SDK_INT < 29) return "";',
    '  UsageStatsManager um = (UsageStatsManager) appContext.getSystemService("usagestats");',
    '  String homes = ",";',
    '  Intent hi = new Intent("android.intent.action.MAIN"); hi.addCategory("android.intent.category.HOME");',
    '  java.util.List hl = appContext.getPackageManager().queryIntentActivities(hi, 0);',
    '  for (int i = 0; i < hl.size(); i++) homes = homes + ((ResolveInfo) hl.get(i)).activityInfo.packageName + ",";',
    '  String allow = ev("allow");',
    '  long now = System.currentTimeMillis();',
    '  java.util.HashMap pz = new java.util.HashMap();',
    '  UsageEvents ue = um.queryEvents(now - 1800000L, now + 1000L);',
    '  UsageEvents.Event e = new UsageEvents.Event();',
    '  while (ue.hasNextEvent()) {',
    '    ue.getNextEvent(e);',
    '    int t = e.getEventType();',
    '    if (t == 16) { pz.clear(); continue; }',
    '    String k = e.getPackageName() + "/" + e.getClassName();',
    '    if (t == 2) pz.put(k, Long.valueOf(e.getTimeStamp()));',
    '    else if (t == 1 || t == 23 || t == 24) pz.remove(k);',
    '  }',
    '  String bp = ""; long tp = -1L;',
    '  java.util.Iterator it = pz.keySet().iterator();',
    '  while (it.hasNext()) {',
    '    String k = (String) it.next(); long ts = ((Long) pz.get(k)).longValue();',
    '    if (now - ts < 2500L) continue;',
    '    int sl = k.indexOf("/"); String p = sl > 0 ? k.substring(0, sl) : k;',
    '    if (p.equals("com.android.systemui") || p.equals("android") || p.equals("' + MD_PK + '")) continue;',
    '    if (homes.indexOf("," + p + ",") >= 0 || allow.indexOf("," + p + ",") >= 0) continue;',
    '    if (ts > tp) { tp = ts; bp = p; }',
    '  }',
    '  if (bp.length() > 0) System.setProperty("ntbk.fgk", "v:" + bp);',
    '  return bp;',
    '} catch (Throwable x) { return ""; }'])
SHIZ_PIP = {'m_classType': 'ShellScriptAction', 'm_SIGUID': 0, 'm_nonRoot': True, 'useShizuku': True, 'blockNextAction': False, 'timeoutSeconds': 180,
            'm_script': 'for p in $(pm list packages | cut -d: -f2); do case "$p" in *whatsapp*|*dialer*|*contacts*|*maps*|*meet*|*duo*|*telecom*) ;; *) appops set "$p" PICTURE_IN_PICTURE ignore ;; esac; done'}
# OPEN_J: sahi PIN ke baad wohi app khud kholo (launch intent) — 'o' khuli · 'x' kholne ka raasta nahi · '' khali / home / MacroDroid · '!' ghalti.
OPEN_J = "\n".join([
    'import android.content.Intent;', EV_FG,
    'try {',
    '  String p = ev("po").trim();',
    '  if (p.length() == 0 || p.startsWith("@") || p.equals("' + MD_PK + '")) return "";',
    '  Intent it = appContext.getPackageManager().getLaunchIntentForPackage(p);',
    '  if (it == null) return "x";',
    '  it.addFlags(268435456);',
    '  appContext.startActivity(it);',
    '  return "o";',
    '} catch (Throwable e) { return "!"; }'])
NOASK = ',com.android.systemui,android,' + MD_PK + ','
def prompt(msg): return dict(PROMPT, m_userPromptMessage=msg)
def pin_ask(sayX, popX, ask, sayW):   # Home ho chuka; sirf T_APP (bacha khud khole) par sawal — har minute / loop par purana (band + recheck)
    # pq = 'r' → aakhir mein EK recheck (har shaakh mein alag recheck = macro do guna bara ho jata tha); sahi PIN = pq khali
    A0 = [sayX] if sayX else []   # v14: None = awaz bulane wala khud bolta hai
    return [setS('pq', 'r'),
            iff(trig(T_APP), seq('pinH', '', False), has(NOASK, ',{lv=pk},', False)),
              expr('pb', '{lv=pinB}-{system_time}'), expr('pa', '{lv=pinA}-{system_time}'),
              iff(igt('pb', 0)), *A0, pop('⏳ PIN 5 dafa ghalat — 10 minute baad'),
              elif_(igt('pa', 0)),   # sawal pehle se khula (doosri app kholi) = sirf band
              ELSE,
                setS('po', '{lv=pk}'), *A0, expr('pinA', '{system_time}+120'), pause(1), prompt(ask),
                {'m_classType': 'JavaAction', 'm_SIGUID': 0, 'scriptText': PIN_J, 'blockNextAction': True, 'responseVariableName': 'pinR', 'runInBackgroundThread': True},
                setS('pinIn', ''), setI('pinA', 0),
                iff(seq('pinR', '1')),
                  expr('pinU', '{system_time}+600'), setI('pinX', 0), expr('pm', '{lv=pinU}-{system_time}'), setS('pq', ''),
                  pop('🔓 10 minute khula — phone lock hote hi phir band', -15108810), logE('K', '{lv=po}'), setS('op', ''), jv_bg(OPEN_J, 'op'),
                elif_(seq('pinR', 'e')), popX,
                ELSE,
                  inc('pinX'), sayW, pop('❌ Ghalat PIN'), logE('P', '{lv=po}'),
                  iff(igt('pinX', 4)), expr('pinB', '{system_time}+600'), setI('pinX', 0), END,
                END,
              END,
            ELSE, *A0, popX, END,
            iff(seq('pq', 'r')), *recheck(), END]

# ---------- 🔒 v13: jaldi jaldi kholna = 5 minute lock ----------
def lockit():   # Device admin se lock, na ho = accessibility se screen band
    return [setS('lk', '0'), jv_bg(LOCK_J, 'lk'), iff(seq('lk', '0')), SCR_LOCK, END]
def rapid():   # kc = 20 s ki khirki mein band app kitni dafa kholi · 4 s ke andar dobara = wohi khulna (nahi gina)
    # sirf asal khulna (T_APP) ya Usage access se pakki app (us 1) — atke purane {fg_app_package} ke andaze par ginti / lock KABHI nahi
    return [expr('kq', '{system_time}-{lv=kl}'),
            iff(igt('kq', 3), OR(trig(T_APP), ieq('us', 1))),
              expr('kl', '{system_time}'),
              expr('kq', '{system_time}-{lv=kt}'),
              iff(igt('kq', 20)), setI('kc', 0), expr('kt', '{system_time}'), END,
              inc('kc'),
            END]
def lock5():   # fp = jo app kholi · video pause + Home + 5 minute ka lock (kw) — '④c' har unlock / app / minute par dobara lock karta hai
    return [setI('kc', 0), expr('kw', '{system_time}+300'), logE('Z', '{lv=fp}'),
            *stopx(), HOME, say('बार बार खोला। फ़ोन पाँच मिनट के लिए बंद।'), pop('🔒 Baar baar khola — phone 5 minute ke liye band'), pause(2),
            *lockit()]

# ---------- ⏱ v14: TikTok / Facebook / YouTube ka apna time ----------
def own_left():   # kR = us app ka bacha (sirf jab kL 5+) · oz = koi apna time poora ho gaya · xU guzra = aaj wala zyada khatam
    a = [expr('xq', '{lv=xU}-{system_time}'), setI('oz', 0), iff(ilt('xq', 1)), *[setI(k + 'X', 0) for k, _, _p in OWN], END]
    for k, _, _p in OWN:
        a += [expr(k + 'R', '{lv=' + k + 'L}+{lv=' + k + 'X}-{lv=' + k + '}'), iff(igt(k + 'L', 4), ilt(k + 'R', 1)), setI('oz', 1), END]
    return a
def own_of(p, ov, nm):   # p wali app: ov 0 = purana qaida · 1 = apna time baqi · 2 = band · 3 = apna time poora · nm = naam
    a = [setI(ov, 0), setS(nm, '')]
    for i, (k, n, _p) in enumerate(OWN):
        a += [(iff if i == 0 else elif_)(has(OWNL[k], ',{lv=' + p + '},')), setS(nm, n),
              iff(ieq(k + 'L', 1)), setI(ov, 2), elif_(igt(k + 'L', 4), ilt(k + 'R', 1)), setI(ov, 3), elif_(igt(k + 'L', 4)), setI(ov, 1), END]
    return a + [END]
SAY_OWN = say('इस ऐप का आज का टाइम पूरा हो गया।')

# ---------- 💬 v15: Instagram sirf chat ----------
IG = 'com.instagram.android'
# IGS_J: ij = screen (ReadScreenContents → JSON, chaabi = view id) → '<haal>:<ids>' · c chat · t bura + neeche ki tab bar · b viewer (reel / story) ·
#   f feed / profile bina tab bar · q tab bar hai magar safha pehchana nahi · u na-pehchana (login, camera, call) = rehne do · n kisi aur app ki screen ·
#   x likhai hai magar ID nahi · e khali. Jagah (centerX / centerY) mile to screen se bahar wale (saath wale tab ke chhupe safhe) nahi ginte;
#   jagah na mile = chat ka nishan jeet-ta hai (chat kabhi band na ho). Jawab mein SIRF view id — chat ka matn kabhi nahi.
IGS_J = "\n".join([
    'import org.json.*;', EV_FG,
    'double nm(JSONObject o, String k) { try { return o.has(k) ? Double.parseDouble(String.valueOf(o.get(k)).trim()) : -99999.0; } catch (Throwable e) { return -99999.0; } }',
    'boolean st(String q, String l) { String[] a = l.split(","); for (int i = 0; i < a.length; i++) if (q.startsWith(a[i])) return true; return false; }',
    'try {',
    '  String s = ev("ij").trim();',
    '  if (s.length() < 5) return "e:";',
    '  int W = 100000, H = 100000;',
    '  try { android.util.DisplayMetrics dm = appContext.getResources().getDisplayMetrics(); W = dm.widthPixels; H = dm.heightPixels + 200; } catch (Throwable e0) { }',
    '  java.util.ArrayList ids = new java.util.ArrayList();',
    '  int n = 0, oth = 0; boolean loc = false;',
    '  JSONObject o = new JSONObject(s);',
    '  java.util.Iterator it = o.keys();',
    '  while (it.hasNext()) {',
    '    String k0 = String.valueOf(it.next()); n++;',
    '    String k = k0;',
    '    int c = k.indexOf(":id/");',
    '    if (c >= 0) { if (!k.startsWith("com.instagram.")) { oth++; continue; } k = k.substring(c + 4); }',
    '    int d = k.indexOf("$"); if (d >= 0) k = k.substring(0, d);',
    '    k = k.trim().toLowerCase();',
    '    if (k.length() < 4 || !k.matches("[a-z0-9_]+")) continue;',
    '    Object v = o.opt(k0);',
    '    if (v instanceof JSONObject) {',
    '      double x = nm((JSONObject) v, "centerX"), y = nm((JSONObject) v, "centerY");',
    '      if (x > -99990.0 && y > -99990.0) { loc = true; if (x < 1.0 || x > W - 1.0 || y < 1.0 || y > H) continue; }',
    '    }',
    '    if (!ids.contains(k)) ids.add(k);',
    '  }',
    '  if (ids.size() == 0) return n == 0 ? "e:" : (oth > 0 ? "n:" : "x:");',
    '  boolean C = false, V = false, B = false, P = false, T = false;',
    '  StringBuilder sb = new StringBuilder(); int m = 0;',
    '  for (int i = 0; i < ids.size(); i++) {',
    '    String q = (String) ids.get(i);',
    '    if (q.equals("feed_tab") || q.equals("clips_tab") || q.equals("direct_tab") || q.equals("search_tab") || q.equals("profile_tab")) { T = true; continue; }',
    '    if (m < 14 && sb.length() < 230) { if (m > 0) sb.append("."); sb.append(q); m++; }',
    '    if (st(q, "clips_viewer,reel_viewer_")) { V = true; continue; }',
    '    if (st(q, "row_thread_composer,direct_thread,row_inbox,inbox_refreshable,direct_inbox,inbox_thread,thread_title,message_list") && q.indexOf("share") < 0) { C = true; continue; }',
    '    if (st(q, "row_feed_,reels_tray,main_feed,feed_,clips_,explore_,grid_card,profile_viewpager,profile_tab_layout,profile_header,row_profile_header") && !q.equals("clips_sent_by")) { B = true; continue; }',
    '    if (q.equals("image_preview")) P = true;',
    '  }',
    '  String r = ":" + sb.toString();',
    '  if (V && loc) return (T ? "t" : "b") + r;',
    '  if (C) return "c:";',
    '  if (V) return (T ? "t" : "b") + r;',
    '  if (B || (P && T)) return (T ? "t" : "f") + r;',
    '  if (T) return "q" + r;',
    '  return "u" + r;',
    '} catch (Throwable e) { return "x:"; }'])
# IGO_J: chat ki list seedha (deep link). ic 1 = instagram:// · 2 = https (Instagram app mein hi)
IGO_J = "\n".join([
    'import android.content.Intent;', EV_FG,
    'try {',
    '  String[] us = new String[] { "instagram://direct-inbox", "https://www.instagram.com/direct/inbox/" };',
    '  int k = ev("ic").trim().equals("2") ? 1 : 0;',
    '  for (int i = 0; i < 2; i++) {',
    '    try {',
    '      Intent it = new Intent("android.intent.action.VIEW", android.net.Uri.parse(us[(k + i) % 2]));',
    '      it.setPackage("' + IG + '"); it.addFlags(268435456); it.addFlags(67108864);',
    '      appContext.startActivity(it);',
    '      return "" + ((k + i) % 2 + 1);',
    '    } catch (Throwable e1) { }',
    '  }',
    '  return "x";',
    '} catch (Throwable e) { return "!"; }'])
BRACES = 'return String.valueOf((char) 123) + String.valueOf((char) 125);'   # khali JSON — har dafa dictionary saaf (purani screen ka data na rahe)
IG_TAB = {'m_classType': 'UIInteractionAction', 'm_SIGUID': 0, 'action': 0, 'uiInteractionConfiguration': {
    'blocking': True, 'checkOverlays': False, 'clickOption': 4, 'contextClick': False, 'longClick': False, 'showTouchLocation': False, 'skipCount': '0',
    'textContent': '', 'textMatchOption': 0, 'useRegex': False, 'viewId': IG + ':id/direct_tab', 'xyPercentages': True, 'xyPoint': {'x': 50, 'y': 50}, 'type': 'Click'}}
def ig_id(rx): return {'m_classType': 'GetTextByViewIdAction', 'm_SIGUID': 0, 'viewId': '.*(' + rx + ').*', 'enableRegex': True, 'stringVariableName': 'ij',
                       'booleanVariableName': 'hit', 'ignoreCase': True, 'forceScreenRefresh': True, 'includeOverlays': False}
def ig_read():   # iz = haal
    return [{'m_classType': 'JsonParseAction', 'm_SIGUID': 0, 'stringVarName': 'io', 'dictionaryVarName': 'idd', 'parseColors': False},
            {'m_classType': 'ReadScreenContentsAction', 'm_SIGUID': 0, 'variableName': 'idd', 'isLocalVar': True, 'dictionaryKeys': {'keys': []},
             'includeOverlays': False, 'includeWithoutText': True, 'forceScreenRefresh': True, 'includeScreenLocation': True},
            setS('ij', ''), {'m_classType': 'JsonOutputAction', 'm_SIGUID': 0, 'dictionaryKeys': {'keys': []}, 'dictionaryVarName': 'idd', 'stringVarName': 'ij'},
            setS('iz', 'x:'), jv_bg(IGS_J, 'iz'), setS('ij', ''),
            iff(has('{lv=iz}', 'x:')),   # chaabi mein ID na mile = ID se seedha poochho (chat pehle)
              ig_id('row_thread_composer|direct_thread_header|row_inbox_|inbox_refreshable'), iff(HIT), setS('iz', 'c:'),
              ELSE, ig_id('clips_viewer|reel_viewer_|row_feed_|profile_viewpager'), iff(HIT), setS('iz', 'f:'), END, END,
              setS('ij', ''),
            END]
def ig_out(t):   # chat na khul saki = Home + log J
    return [setS('iu', '{lv=iz}'), HOME, pop(t), logE('J', IG), BREAK]
def ig_fg(v): return [setS(v, '!'), jv_bg(FG_J, v), iff(seq(v, '!')), setS(v, '{fg_app_package}'), END]   # fgset jaisa magar apna variable (ginti wala 'fg' na chhere)
def ig_block():
    OPEN = [setS('ix', ''), jv_bg(IGO_J, 'ix')]
    return [iff(OR(trig(T_APP), trig(T_MIN), trig(T_UNL)), SCR_ON, igt('igC', 0), ilt('pm', 1)),
              iff(trig(T_APP)), setS('ip', '{app_package}'), elif_(trig(T_UNL)), *ig_fg('ip'), ELSE, setS('ip', '{lv=fg}'), END,
              iff(same('{lv=ip}', IG)), expr('iq', '{lv=it}-{system_time}'),
              iff(ilt('iq', 1)),
                setI('ic', 0), setI('ie', 0), setI('ih', 0), setI('ik', 0), setS('iz', ''), jv_bg(BRACES, 'io'),
                {'m_classType': 'LoopAction', 'm_SIGUID': 0, 'm_option': 0, 'm_fixedOptionCount': 1500},
                  expr('it', '{system_time}+20'), pause(1), iff(has('{lv=iz}', 'c:')), pause(1), END,   # chat mein 2 s, warna 1 s
                  iff(SCR_OFF), BREAK, END,
                  expr('pm', '{lv=pinU}-{system_time}'), iff(OR(igt('pm', 0), ilt('igC', 1))), BREAK, END,
                  *ig_read(),
                  iff(OR(has('{lv=iz}', 'b:'), has('{lv=iz}', 't:'), has('{lv=iz}', 'f:'))),
                    setI('ie', 0), setS('iu', '{lv=iz}'),
                    iff(ieq('ic', 0)),
                      iff(ieq('ik', 0)), pop('💬 Instagram: sirf chat', -15108810), ELSE,   # khulte hi Home feed aati hai — pehli dafa daant nahi
                        pop('⛔ Reels / feed band — sirf chat'), expr('iq', '{system_time}-{lv=iy}'), iff(igt('iq', 59)), expr('iy', '{system_time}'), logE('I', IG), END, END,
                      inc('ik'),
                      iff(has('{lv=iz}', 't:')), IG_TAB, elif_(has('{lv=iz}', 'b:')), BACK, ELSE, *OPEN, END,
                    elif_(ilt('ic', 3)), *OPEN,
                    ELSE, *ig_out('⛔ Instagram mein sirf chat — chat nahi khuli, dobara kholo'), END,
                    inc('ic'),
                  elif_(OR(has('{lv=iz}', 'n:'), has('{lv=iz}', 'e:'))),   # doosri app / parda / parha nahi gaya — Instagram ab bhi saamne?
                    *ig_fg('ix'), iff(same('{lv=ix}', IG, False)), BREAK, END,
                    iff(has('{lv=iz}', 'e:')), inc('ie'), iff(igt('ie', 7)), *ig_out('⛔ Instagram abhi nahi — phone screen nahi parh pa raha (accessibility)'), END, END,
                  ELSE,
                    setI('ic', 0), setI('ie', 0),
                    iff(has('{lv=iz}', 'c:', False)), setS('iu', '{lv=iz}'), END,
                    iff(has('{lv=iz}', 'q:'), ieq('ih', 0)), setI('ih', 1), IG_TAB, END,
                  END,
                END_LOOP,
                setI('it', 0),
              END, END,
            END]
# ---------- 🔄 khud update (bachon + Ami dono) ----------
NOKEEP = {'resp', 'r', 'mv', 'uf', 'ufs', 'uv', 'ur', 'uc', 'nw', 'hit', 'so', 'ap', 'rc3', 'pinIn', 'pinR', 'pa', 'pb', 'pinA', 'nm', 'dw', 'd1', 'd2', 'ow',
          'fp', 'fz', 'fq', 'gt', 'gq', 'ez', 'eq', 'fg', 'us', 'hh', 'lk', 'lq', 'pv', 'vq', 'po', 'op', 'pq', 'pp', 'kq', 'kz', 'km',
          'xq', 'oz', 'ov', 'on', 'bk', 'oy', 'om', 'hz', 'tkR', 'fbR', 'ytR', 'tp', 'mt', 'ml',
          'igR', 'iz', 'ic', 'it', 'iq', 'ie', 'ih', 'ik', 'ij', 'io', 'ip', 'ix', 'iu'}   # v10: fg / haal har dafa naya   # v9: gt (loop ki dhadkan) update ke baad 0 — warna naya loop shuru na ho
def jv(code, resp): return {'m_classType': 'JavaAction', 'm_SIGUID': 0, 'scriptText': code, 'blockNextAction': True,
                            'responseVariableName': resp, 'runInBackgroundThread': True}
EV = 'String ev(String k) { try { String v = magicText.evaluateString("{" + "lv=" + k + "}"); return v == null ? "" : v; } catch (Throwable e) { return ""; } }'
def chk_java(vf):
    return "\n".join([
     'import java.io.*;', 'import java.net.*;', EV,
     'try {',
     '  new File("' + UDIR + '").mkdirs();',
     '  HttpURLConnection c = (HttpURLConnection) new URL("' + PAGES + vf + '?t=" + System.currentTimeMillis()).openConnection();',
     '  c.setConnectTimeout(15000);', '  c.setReadTimeout(15000);', '  c.setUseCaches(false);',
     '  BufferedReader r = new BufferedReader(new InputStreamReader(c.getInputStream(), "UTF-8"));',
     '  String v = r.readLine();', '  r.close();',
     '  if (v == null) return "err";', '  v = v.trim();',
     '  if (v.length() == 0 || v.length() > 6 || !v.matches("[0-9]+")) return "err";',
     '  if (ev("uf").trim().equals("1")) return "go";',
     '  int have = 0;', '  try { have = Integer.parseInt(ev("mv").trim()); } catch (Exception e2) { }',
     '  if (Integer.parseInt(v) > have) return "go";',
     '  return "same";',
     '} catch (Exception e) {', '  return "err";', '}'])
def build_java(jf, kw, keep):
    return "\n".join([
     'import java.io.*;', 'import java.net.*;', 'import org.json.*;',
     'String rd(InputStream in) {',
     '  BufferedReader r = new BufferedReader(new InputStreamReader(in, "UTF-8"));',
     '  StringBuilder sb = new StringBuilder();', '  String line;',
     '  while ((line = r.readLine()) != null) sb.append(line).append("\\n");',
     '  r.close();', '  return sb.toString();', '}',
     EV,
     'boolean hasMv(JSONObject m) {',
     '  JSONArray l = m.optJSONArray("localVariables");', '  if (l == null) return false;',
     '  for (int i = 0; i < l.length(); i++) if ("mv".equals(l.getJSONObject(i).optString("m_name"))) return true;',
     '  return false;', '}',
     'try {',
     '  if (ev("code").trim().length() < 10) return "e6";',
     '  HttpURLConnection c = (HttpURLConnection) new URL("' + PAGES + jf + '?t=" + System.currentTimeMillis()).openConnection();',
     '  c.setConnectTimeout(15000);', '  c.setReadTimeout(30000);', '  c.setUseCaches(false);',
     '  JSONObject pk = new JSONObject(rd(c.getInputStream()));',
     '  JSONObject nm = pk.getJSONObject("macro");', '  int ver = pk.optInt("v");',
     '  JSONObject n2 = pk.optJSONObject("macro2");', '  String kw2 = pk.optString("kw2", "");', '  JSONObject old2 = null;',
     '  File newest = null;', '  long now = System.currentTimeMillis();',
     '  String[] ds = new String[] { "' + UDIR + '", "/storage/emulated/0/MacroDroid", "/storage/emulated/0" };',
     '  for (int d = 0; d < ds.length; d++) {',
     '    File[] fs = new File(ds[d]).listFiles();', '    if (fs == null) continue;',
     '    for (int i = 0; i < fs.length; i++) {',
     '      File f = fs[i];', '      String n = f.getName();',
     '      if (f.isFile() && n.startsWith("ntb-bk") && n.endsWith(".mdr") && now - f.lastModified() < 300000 && (newest == null || f.lastModified() > newest.lastModified())) newest = f;',
     '    }', '  }',
     '  if (newest == null) return "e2";',
     '  JSONObject ex = new JSONObject(rd(new FileInputStream(newest)));',
     '  String mk = null;', '  java.util.Iterator it = ex.keys();',
     '  while (it.hasNext()) {',
     '    String k = (String) it.next();', '    JSONArray a = ex.optJSONArray(k);',
     '    if (a == null || a.length() == 0) continue;',
     '    JSONObject o = a.optJSONObject(0);', '    if (o == null) continue;',
     '    if (o.has("m_triggerList") && !o.optBoolean("isActionBlock", false)) { mk = k; break; }',
     '  }',
     '  if (mk == null) return "e4";',
     '  JSONArray ms = ex.getJSONArray(mk);', '  JSONObject old = null;', '  JSONArray out = new JSONArray();',
     '  for (int i = 0; i < ms.length(); i++) {',
     '    JSONObject m = ms.getJSONObject(i);',
     '    String mn = m.optString("m_name");',
     '    if (n2 != null && kw2.length() > 0 && mn.indexOf(kw2) >= 0) { if (old2 == null) { old2 = m; continue; } m.put("m_enabled", false); out.put(m); continue; }',
     '    if (mn.indexOf("' + kw + '") < 0) continue;',
     '    if (old == null && hasMv(m)) { old = m; continue; }',
     '    m.put("m_enabled", false);', '    out.put(m);',
     '  }',
     '  if (old == null) return "e5";',
     '  nm.put("m_GUID", old.getLong("m_GUID"));', '  nm.put("m_enabled", true);',
     '  String KEEP = "' + ',' + ','.join(keep) + ',' + '";',
     '  JSONArray nl = nm.optJSONArray("localVariables");',
     '  for (int i = 0; nl != null && i < nl.length(); i++) {',
     '    JSONObject v = nl.getJSONObject(i);', '    String n = v.optString("m_name");', '    int t = v.optInt("m_type");',
     '    if (n.equals("ur")) { v.put("m_stringValue", "ok" + ver); continue; }',
     '    if (n.equals("mv")) { v.put("m_intValue", ver); continue; }',
     '    if (KEEP.indexOf("," + n + ",") < 0) continue;',
     '    String cur = ev(n);',
     '    if (t == 1) { try { v.put("m_intValue", Long.parseLong(cur.trim())); } catch (Exception e3) { } }',
     '    else if (t == 2) v.put("m_stringValue", cur);',
     '  }',
     '  out.put(nm);',
     '  if (n2 != null) {',
     '    if (old2 != null) n2.put("m_GUID", old2.getLong("m_GUID")); else n2.put("m_GUID", new java.util.Random().nextLong() >>> 12);',
     '    n2.put("m_enabled", true);',
     '    JSONArray l2 = n2.optJSONArray("localVariables");',
     '    for (int i = 0; l2 != null && i < l2.length(); i++) { JSONObject v = l2.getJSONObject(i); if (v.optString("m_name").equals("code")) v.put("m_stringValue", ev("code")); }',
     '    out.put(n2);',
     '  }',
     '  ex.put(mk, out);',
     '  FileOutputStream o2 = new FileOutputStream("' + UDIR + '/ntb-new.mdr");',
     '  o2.write(ex.toString().getBytes("UTF-8"));', '  o2.close();',
     '  return "ok" + ver;',
     '} catch (Exception e) {', '  return "e9";', '}'])
EXPORT = {'m_classType': 'ExportMacrosAction', 'm_SIGUID': 0, 'option': 0, 'm_fileName': 'ntb-bk', 'useAllFilesAccess': True, 'allFilesPath': UDIR}
IMPORT = {'m_classType': 'ImportMacrosAction', 'm_SIGUID': 0, 'importMode': 1, 'fileName': 'ntb-new', 'useAllFilesAccess': True, 'allFilesPath': UDIR}
def cfg_upd():   # qaide aa gaye (rc 200) ke andar: app ka 🔄 (upf) + pehli dafa = zabardasti update, phir agle hisse mein jaanch
    return [setS('ufs', F('upf')),
            iff(trig(T_START)), setS('upl', '{lv=ufs}'), END,
            iff(ieq('nw', 1)), setI('uf', 1), END,
            iff(seq('ufs', '', False), seq('ufs', '0', False), same('{lv=ufs}', '{lv=upl}', False)), setI('uf', 1), setS('upl', '{lv=ufs}'), END,
            setI('uc', 1), setI('cok', 1)]
def upd_block(jf, vf, kw, lvs):   # macro ke AAKHIR mein — import ke baad kuch zaroori na chale
    keep = [x['m_name'] for x in lvs if x['m_type'] in (1, 2) and x['m_name'] not in NOKEEP]
    return [iff(ieq('uc', 1)), setI('uc', 0), setS('uv', 'err'), jv(chk_java(vf), 'uv'),
            iff(seq('uv', 'go')), setI('uf', 0), EXPORT, setS('ur', 'e9'), jv(build_java(jf, kw, keep), 'ur'),
              iff(has('{lv=ur}', 'ok')), IMPORT, END,
            END, END]
def h64(t): return int.from_bytes(hashlib.sha256(t.encode()).digest()[:8], 'big') & ((1 << 53) - 1)
def import_json(macro_export, tag, ver):   # phone ke ImportMacros ke liye: poori shakal + har cheez ka apna SIGUID (trigger wahi)
    ex = to_full(json.loads(json.dumps(macro_export)))
    m = ex['macro']; m['aiGenerated'] = 0; m['m_GUID'] = 0
    n = [0]
    def walk(o):
        if isinstance(o, dict):
            if 'm_classType' in o and not o['m_classType'].endswith('Trigger'):
                n[0] += 1; o['m_SIGUID'] = h64(f'{tag}|X|{n[0]}')
            for v in o.values(): walk(v)
        elif isinstance(o, list):
            for v in o: walk(v)
    walk(m['m_triggerList']); walk(m['m_actionList']); walk(m.get('m_constraintList', []))
    return {'v': ver, 'macro': m}

A = []
# ① Pehli dafa: papa ka code (Blue Khata → 👶 Bachon ke phone → ➕ Naya phone)
# v2.432.0: code sirf tab poochho jab is code se qaide kabhi nahi aaye (cok 0) — khud update ke baad macro dobara chale to code / awaaz nahi
A += [iff(trig(T_START)),
      iff(ieq('cok', 0)),
      {'m_classType': 'SetVariableAction', 'm_SIGUID': 0, 'm_variable': lv('code', 2), 'm_userPrompt': True,
       'm_userPromptTitle': '👶 Papa ka code', 'm_userPromptMessage': 'Blue Khata → 👶 Bachon ke phone mein likha code yahan likhein', 'm_userPromptShowCancel': True,
       'm_userPromptStopAfterCancel': True, 'm_userPromptEmptyAtStart': True},
      setI('nw', 1), END,
      setI('m5', 9), setI('n', 0), END]
# ② Code nahi = kuch nahi (setup ke dauran kuch band na ho)
A += [iff(seq('code', '')), STOP_RUN, END]
A += pin_off()   # v2.434.0: screen band = PIN wala khulna khatam
# ③ Naya din = time dobara
A += [iff(same('{lv=day}', TODAY, False)), setS('day', TODAY), setI('used', 0), *[setI(k, 0) for k, _, _p in OWN], logE('D'), END]
# ④ Aaj ka hisaab: cap = lim (+ papa ka diya zyada time, addU = kab tak — epoch, phone ki tareekh ki shakal par bharosa nahi)
A += [expr('au', '{lv=addU}-{system_time}'), iff(igt('au', 0)), expr('cap', '{lv=lim}+{lv=add}'), ELSE, expr('cap', '{lv=lim}'), END,
      expr('pm', '{lv=pinU}-{system_time}'), expr('sm', '{lv=stop}-{system_time}'), expr('left', '{lv=cap}-{lv=used}'), *own_left()]
# ④c 🔒 v13: 5 minute ka lock chal raha (kw) — phone khule / app khule / har minute = foran dobara lock (call ke dauran nahi)
A += [expr('kz', '{lv=kw}-{system_time}'),
      iff(OR(trig(T_UNL), trig(T_MIN), trig(T_APP)), SCR_ON, NO_CALL, igt('kz', 0)),
        expr('km', '({lv=kz}+59)/60'),
        pop('🔒 Phone abhi band hai — {lv=km} minute baad khulega'), pause(1),
        *lockit(), STOP_RUN,   # lock ke baad is chakkar ka baqi kaam nahi (PIN ka sawal band screen par na aaye)
      END]
# ④b v2.437.0: 🕐 phone ka waqt is macro se HATA — alag droid '🕐 Bachon ka waqt' (WMACRO, neeche). Malik: 'us ka alehda droid'.
# ⑤ Har minute: ginti + qaide lao (5 min) + data bhejo (10 min)
A += [iff(trig(T_MIN)), inc('n'), inc('m5'), *fgset(),   # v10: fg = asal saamne wali app
      iff(SCR_ON, NO_CALL, seq('fg', '', False)),
        iff(OR(has('{lv=allow}', ',{lv=fg},'), has('{lv=fg}', '@'))), ELSE,
          inc('used'), expr('left', '{lv=cap}-{lv=used}'),
          iff(ieq('left', 10), ilt('pm', 1)), say('सिर्फ़ दस मिनट बाक़ी हैं।'), pop('⏳ Sirf 10 minute baqi hain', -14527489), END,
          iff(ieq('left', 0)), logE('X'), END,
        END,
        # v14: is app ka apna time (kul ginti upar wahi) — 5 min baqi par yaad
        *[x for k, _, _p in OWN for x in (iff(has(OWNL[k], ',{lv=fg},')), inc(k), END)], *own_left(),
        *[x for k, n, _p in OWN for x in (iff(has(OWNL[k], ',{lv=fg},'), igt(k + 'L', 5), ieq(k + 'R', 5), ilt('pm', 1)), say('इस ऐप के सिर्फ़ पाँच मिनट बाक़ी हैं।'), pop('⏳ ' + n + ' ke sirf 5 minute baqi', -14527489), END)],
        setS('log', '{lv=log}{hour}:{minute}~{lv=fg},'),
      END, END]
# ⑤b v9: screen on + khula phone + launcher nahi + saamne ki app ka naam khali = macro andha (10 min mein ek dafa '!E')
A += [iff(trig(T_MIN), SCR_ON, UNLOCKED, seq('fg', '')),
        expr('eq', '{system_time}-{lv=ez}'), iff(igt('eq', 599)), expr('ez', '{system_time}'), logE('E'), END,
      END]
A += [iff(OR(trig(T_START), igt('m5', 2))), setI('m5', 0), http_get(),   # v2.432.0: har 3 min (pehle 5)
      iff(ieq('rc', 200)),
        {'m_classType': 'JsonParseAction', 'm_SIGUID': 0, 'stringVarName': 'resp', 'dictionaryVarName': 'r', 'parseColors': False},
        expr('lim', F('lim')), iff(ilt('lim', 1)), setI('lim', LIM), END, expr('add', F('add')), expr('addU', F('addU')), setS('pinH', F('pinH')), expr('stop', F('stop')),
        setS('allow', F('allow')), setS('block', F('block')),
        iff(same(F('axv'), '1')),   # v14: app ne naye khane likhe hon tabhi (warna sab 0 = purana qaida)
          *[expr(k + x, F(k + x)) for k, _, _p in OWN1 for x in ('L', 'X')], expr('xU', F('xU')), expr('shO', F('shO')),
        ELSE, *[setI(k + x, 0) for k, _, _p in OWN1 for x in ('L', 'X')], setI('xU', 0), setI('shO', 0), END,
        iff(same(F('ixv'), '1')), expr('igL', F('igL')), expr('igX', F('igX')), expr('igC', F('igC')),   # v15: Instagram (alag nishan — v14 wale docs mein yeh khane nahi)
        ELSE, setI('igL', 0), setI('igX', 0), setI('igC', 1), END,
        *cfg_upd(),
        iff(ieq('nw', 1)), setI('nw', 0), say('जुड़ गया। शुक्रिया।'), pop('✅ Jur gaya — Blue Khata se qaide aa gaye', -15108810), END,
      ELSE,
        iff(ieq('nw', 1)), setI('nw', 0), pop('⚠️ Code ghalat hai ya internet nahi — macro dobara band / chalu kar ke code likhein', -5636096), END,
      END,
      *live_acts(LIVE_P),   # v2.433.0: app ko har 3 min khabar (code lagte hi bhi)
      END]
A += [iff(trig(T_MIN), igt('n', 9)),
      iff(seq('log', '', False)), http_post(), iff(ieq('rc2', 200)), setS('log', ''), setI('n', 0), END,
      ELSE, setI('n', 0), END, END]
# ⑥ Rok: kis app par (khulte hi = app ka naam, har minute = saamne wali app)
A += [iff(trig(T_APP)), setS('pk', '{app_package}'), iff(LAUNCHER), setS('pk', ''), END,
      ELSE, setS('pk', '{lv=fg}'), iff(has('{lv=fg}', '@')), setS('pk', ''), END, END]   # v10: home screen = pk khali
# ⑥a 🔑 MacroDroid / Settings = PIN (v2.434.0)
KID_PIN = ',' + MD_PK + ',com.android.settings,com.miui.securitycenter,'   # v2.436.0: ⚙️ chip ki dono (Settings + MIUI Security)
KID_DANGER = ',' + ','.join([MD_PK, 'com.android.settings', 'com.miui.securitycenter', 'com.android.vending', 'com.sec.android.app.samsungapps', 'com.xiaomi.mipicks',
    'com.heytap.market', 'com.bbk.appstore', 'com.huawei.appmarket', 'com.google.android.packageinstaller', 'com.android.packageinstaller',
    'com.miui.packageinstaller', 'com.samsung.android.packageinstaller']) + ','
A += pin_block(KID_PIN, KID_DANGER, [(MD_PK, 'MacroDroid'), ('com.android.settings', 'Settings')], say('पिन लिखो।'), say('ग़लत पिन।'))
A += [iff(OR(trig(T_APP), trig(T_MIN)), SCR_ON, ilt('pm', 1), seq('pk', '', False)),
        *own_of('pk', 'ov', 'on'), setI('bk', 0),   # v14: bk = band (bache ka apna '⛔' ya qaide ki list — apna time laga ho to list nahi)
        iff(ieq('ov', 2)), setI('bk', 1), elif_(ieq('ov', 0), has('{lv=block}', ',{lv=pk},')), setI('bk', 1),
          elif_(igt('igC', 0), same('{lv=pk}', 'com.instagram.lite')), setI('bk', 1), END,   # v15: Lite mein reels / chat ka farq nahi dikhta
        setI('tp', 0), iff(has('{lv=allow}', ',{lv=pk},', False), ilt('left', 1)), setI('tp', 1), elif_(ieq('ov', 3)), setI('tp', 2), END,   # tp: 1 = kul time poora · 2 = sirf is app ka (phone lock nahi, baqi apps khuli)
        iff(ieq('bk', 1)), setS('fp', '{lv=pk}'), *stopx(), HOME, say('यह ऐप बंद है। पापा से पूछो।'), pop('⛔ Ye app band hai — Papa se poochho'),
          iff(trig(T_APP)), logE('B', '{lv=pk}'), END,
          iff(OR(ilt('left', 1), igt('sm', 0))), *rapid(), iff(igt('kc', 1)), *lock5(), END, END,   # v13
          iff(has(KID_DANGER, ',{lv=pk},')), *guard(KID_DANGER), ELSE, *recheck(), END,
        elif_(has('{lv=allow}', ',{lv=pk},', False), igt('sm', 0)), setS('fp', '{lv=pk}'), *rapid(),   # v13: 20 s mein 2 dafa = 5 min lock
          iff(igt('kc', 1)), *lock5(), ELSE, *stopx(), HOME,   # v12: khud kholi = 🔑 PIN
          *pin_ask(say('आज फ़ोन बंद है। पापा से पूछो।'), pop('⏸ Aaj phone band hai — Papa se poochho'), '⏸ Aaj phone band hai\nKholne ke liye Papa ka PIN likhein', say('ग़लत पिन।')), END,
        elif_(igt('tp', 0)), setS('fp', '{lv=pk}'), iff(ieq('tp', 1)), *rapid(), END,
          iff(ieq('tp', 1), igt('kc', 1)), *lock5(), ELSE,
          iff(ieq('tp', 1)), setS('mt', 'Time khatam ho gaya hai\nAb phone rakh do 🙂'), ELSE, setS('mt', '{lv=on} ka aaj ka time poora'), iff(trig(T_APP)), logE('T', '{lv=pk}'), END, END,
          *stopx(), HOME,
          iff(ieq('tp', 1)), say('टाइम ख़त्म हो गया है। अब फ़ोन रख दो।'), ELSE, SAY_OWN, END,   # v14: awaz yahan (pin_ask mein nahi) — dono ka ek hi PIN sawal
          *pin_ask(None, pop('⏰ {lv=mt}'), '⏰ Time khatam ho gaya hai\nKholne ke liye Papa ka PIN likhein', say('ग़लत पिन।')), END,
        END,
      END]
A += ig_block()   # ⑥i 💬 v15: Instagram sirf chat (loop jab tak Instagram saamne)
# ⑥p 📺 v12: chhoti khirki (picture-in-picture) hamesha band — koi app khule / Home dabe to 3 s baad dekho (PIN ka sawal khula ho to nahi)
A += [iff(OR(trig(T_APP), trig(T_MIN), trig(T_UNL)), SCR_ON, NO_CALL),   # v13: har minute + phone khulte hi bhi
        iff(trig(T_APP)), pause(3), END, expr('pa', '{lv=pinA}-{system_time}'),
        iff(ilt('pa', 1)),
          setS('pp', ''), jv_bg(PIPF_J, 'pp'),
          iff(seq('pp', '', False)), setS('fp', '{lv=pp}'), *stopx(), HOME, END,
        END,
      END]
A += [iff(trig(T_MIN), SHIZ_ON, same('{lv=pd}', TODAY, False)), setS('pd', TODAY), SHIZ_PIP, logE('Q'), END]   # Shizuku ho to roz ek dafa ijazat hi band
# ⑦ YouTube Shorts = foran bahar
A += [iff(trig(T_SHORTS), ilt('pm', 1), ilt('shO', 1)), BACK, HOME, say('शॉर्ट्स बंद हैं।'), pop('⛔ Shorts band hain'), logE('S'), END]
# ⑧ Uninstall ki koshish (home screen par "Uninstall") = band
A += [iff(trig(T_UNI), ilt('pm', 1)), BACK, HOME, say('पापा की इजाज़त के बग़ैर ऐप नहीं हट सकती।'), pop('⛔ Papa ki ijazat ke baghair app nahi hat sakti'), logE('U', '{fg_app_package}'), END]
# ⑧b Play Store mein MacroDroid ka safha (uninstall / disable) = band — Play Store khula ho tab bhi
A += ps_guard(say('पापा की इजाज़त के बग़ैर ऐप नहीं हट सकती।'), pop('⛔ MacroDroid nahi hat sakta — Papa se poochho'))
# ⑧c v9: time khatam / Aaj band + screen on = EK loop, har 3 s saamne ki app (trigger chook jaye — game ka 'app khuli' na aaye — to bhi).
#   gt = dhadkan (har chakkar +8 s); naya loop sirf jab koi chalu na ho. Screen band / PIN se khula / time mil gaya = foran khatam.
#   PIN wali apps (MacroDroid / Settings / MIUI Security) + systemui ko nahi chherta (PIN ka sawal MacroDroid ki khirki hai — pin_block sambhalta hai).
#   Update block se PEHLE (loop chalta rahe to bhi agla T_MIN apna kaam / update khud kar leta hai).
GSKIP = ',' + MD_PK + ',com.android.settings,com.miui.securitycenter,com.android.systemui,'
A += [iff(trig(T_UNL)), *acc_acts(), END]   # v10: phone khulte hi accessibility ka haal / khud ON
A += [iff(OR(trig(T_MIN), trig(T_UNL)), SCR_ON, ilt('pm', 1), OR(ilt('left', 1), igt('sm', 0), igt('oz', 0))),   # v14: ya kisi app ka apna time poora
        expr('gq', '{lv=gt}-{system_time}'),
        iff(ilt('gq', 1)),
          {'m_classType': 'LoopAction', 'm_SIGUID': 0, 'm_option': 0, 'm_fixedOptionCount': 400},
            expr('gt', '{system_time}+25'), pause(3),   # v10: +25 (recheck + Java ~6-10 s — doosra loop shuru na ho)
            iff(SCR_OFF), BREAK, END,
            expr('pm', '{lv=pinU}-{system_time}'), expr('sm', '{lv=stop}-{system_time}'), expr('left', '{lv=cap}-{lv=used}'), *own_left(),
            iff(igt('pm', 0)), BREAK, END,
            iff(igt('left', 0), ilt('sm', 1), ilt('oz', 1)), BREAK, END,
            iff(igt('left', 0), ilt('sm', 1)), pause(3), END,   # v14: sirf ek app ka time poora = aadhi raftar (battery)
            *fgset(), setI('hz', 0),
            iff(seq('fg', '', False), has('{lv=fg}', '@', False), has(GSKIP, ',{lv=fg},', False)),
              *own_of('fg', 'oy', 'om'), iff(ieq('oy', 3), ieq('us', 1)), setI('hz', 2), END,
              iff(OR(ilt('left', 1), igt('sm', 0)), has('{lv=allow}', ',{lv=fg},', False)), setI('hz', 1), END,
            END,
            iff(igt('hz', 0)), setS('fp', '{lv=fg}'), iff(ieq('hz', 1)), *rapid(), END,   # v13: 20 s mein 2 dafa = 5 min lock (sirf kul time par)
              iff(ieq('hz', 1), igt('kc', 1)), *lock5(), ELSE, *stopx(), HOME,
              iff(ieq('hz', 1)), setS('ml', 'Time khatam ho gaya hai\nAb phone rakh do 🙂'), ELSE, setS('ml', '{lv=om} ka aaj ka time poora'), END,
              expr('pa', '{lv=pinA}-{system_time}'), iff(ilt('pa', 1)), pop('⏰ {lv=ml}'), END,   # v12: PIN ka sawal khula = us ke upar paigham nahi
              *recheck(), END,
            END,
          END_LOOP,
          setI('gt', 0),
        END,
      END]

TRIG = [
    {'m_classType': 'RegularIntervalTrigger', 'm_SIGUID': T_MIN, 'm_seconds': 60, 'm_useAlarm': False},
    {'m_classType': 'ApplicationLaunchedTrigger', 'm_SIGUID': T_APP, 'm_launched': True, 'isAllApps': True, 'm_packageNameList': [], 'm_applicationNameList': []},
    {'m_classType': 'ScreenContentTrigger', 'm_SIGUID': T_SHORTS, 'textToMatch': '.*reel_(recycler|player_page_container|watch_player|player_overlay).*',
     'enableRegex': True, 'ignoreCase': True, 'matchOption': 1, 'packageNameList': ['com.google.android.youtube'], 'appNameList': ['YouTube']},
    {'m_classType': 'ScreenContentTrigger', 'm_SIGUID': T_UNI, 'textToMatch': '.*(uninstall|ان انسٹال).*', 'enableRegex': True, 'ignoreCase': True, 'matchOption': 0,
     'm_constraintList': [LAUNCHER]},
    {'m_classType': 'MacroEnabledTrigger', 'm_SIGUID': T_START},
    PS_TRIG,
    {'m_classType': 'ScreenOnOffTrigger', 'm_SIGUID': T_OFF, 'm_screenOn': False},
    {'m_classType': 'DeviceUnlockedTrigger', 'm_SIGUID': T_UNL},
    {'m_classType': 'RegularIntervalTrigger', 'm_SIGUID': T_WAKE, 'm_seconds': 180, 'm_useAlarm': True},   # v10: process mare to bhi Android alarm se jagata hai
]
def var(n, t, v=None):
    o = {'m_name': n, 'm_type': t, 'isLocalVar': True}
    if t == 1: o['m_intValue'] = v or 0
    if t == 2: o['m_stringValue'] = v or ''
    if t == 4: o['dictionary'] = {'entries': [], 'isArray': False}
    return o
LV = [var('code', 2), var('day', 2), var('used', 1), var('cap', 1, LIM), var('lim', 1, LIM), var('add', 1), var('addU', 1), var('au', 1), var('stop', 1),
      var('allow', 2, ',' + ','.join(ALLOW) + ','), var('block', 2, ',' + ','.join(BLOCK) + ','), var('log', 2), var('n', 1), var('m5', 1), var('rc', 1), var('rc2', 1),
      var('resp', 2), var('r', 4), var('pk', 2), var('pm', 1), var('sm', 1), var('left', 1, LIM),
      var('mv', 1, VER - 1),   # v2.437.0: link / purane updater se aaya macro = VER-1 → agla update naya Java chalaye (alag droid bhi lage); naya Java mv = asal VER
       var('uf', 1), var('ufs', 2), var('upl', 2), var('uc', 1), var('uv', 2), var('ur', 2), var('nw', 1), var('cok', 1),
      var('so', 2), var('ap', 2), var('rc3', 1), {'m_name': 'hit', 'm_type': 0, 'isLocalVar': True, 'm_booleanValue': False}] + PIN_LV(var) + \
     [var('fp', 2), var('fz', 1), var('fq', 1), var('gt', 1), var('gq', 1), var('ez', 1), var('eq', 1)] + \
     [var('fg', 2), var('us', 1), var('hh', 2), var('aqT', 1), var('sz', 1), var('lk', 2), var('lq', 1), var('lz', 1), var('pv', 2), var('vq', 1), var('vz', 1), var('po', 2), var('op', 2), var('pq', 2), var('pp', 2), var('pd', 2), var('kc', 1), var('kt', 1), var('kl', 1), var('kq', 1), var('kw', 1), var('kz', 1), var('km', 1)] + \
     [var(k + x, 1) for k, _, _p in OWN for x in ('', 'L', 'X', 'R')] + [var('igC', 1, 1), var('iz', 2), var('ic', 1), var('it', 1), var('iq', 1), var('ie', 1), var('ih', 1), var('ik', 1), var('iy', 1), var('ij', 2), var('io', 2), var('ip', 2), var('ix', 2), var('iu', 2), var('idd', 4)] + [var('xU', 1), var('shO', 1), var('xq', 1), var('oz', 1), var('ov', 1), var('oy', 1), var('bk', 1), var('hz', 1), var('on', 2), var('om', 2), var('tp', 1), var('mt', 2), var('ml', 2)]   # v14 apna time   # v11 chhoti khirki   # v9 rok ki jaanch · v10 asal app / haal / lock
# ⑨ khud update (har 3 min, sirf jab qaide aaye) — hamesha aakhir mein
A += upd_block('bacha.json', 'kv.txt', 'Bachon ka phone', LV)

# ---------- 🕐 v2.437.0 ALAG DROID: phone ka waqt (malik 3 Dec: 'us ka alehda droid bana kar laga do') ----------
# Waqt wala hissa main macro se nikal kar yahan — is mein kuch ghalat ho to bhi asal rok (band apps / time / PIN) par asar nahi.
# Apna code (khud update ke waqt main macro se), apna GET bachaCfg (wf / wt / allow) har 3 min, apni ghari. Bahar = sirf ✅ allow apps.
# MacroDroid / Settings / MIUI Security kabhi nahi (un par main macro ka 🔑 PIN — warna PIN ka sawal hi band ho jata).
W_MIN, W_APP, W_START = 112233445566781, 112233445566782, 112233445566783
TN.update({W_MIN: 'Har minute', W_APP: 'App khuli', W_START: 'Shuru'})
W_SKIP = ',' + MD_PK + ',com.android.settings,com.miui.securitycenter,com.android.systemui,'
WA = [iff(seq('code', '')), STOP_RUN, END,
      iff(trig(W_MIN)), inc('m3'), END,
      iff(OR(trig(W_START), igt('m3', 2))), setI('m3', 0), http_get(),
        iff(ieq('rc', 200)),
          {'m_classType': 'JsonParseAction', 'm_SIGUID': 0, 'stringVarName': 'resp', 'dictionaryVarName': 'r', 'parseColors': False},
          expr('wf', F('wf')), expr('wt', F('wt')),
          iff(has(F('allow'), ',com.')), setS('allow', F('allow')), END,
        END,
      END,
      expr('nm', '{hour}*60+{minute}'), expr('dw', '{lv=wt}-{lv=wf}'), expr('d1', '{lv=nm}-{lv=wf}'), expr('d2', '{lv=nm}-{lv=wt}'), setI('ow', 0),
      iff(igt('dw', 0)),
        iff(ilt('d1', 0)), setI('ow', 1), END,
        iff(igt('d2', -1)), setI('ow', 1), END,
      elif_(ilt('dw', 0)),
        iff(ilt('d1', 0), igt('d2', -1)), setI('ow', 1), END,
      END,
      iff(trig(W_MIN), ieq('ow', 0), ieq('d2', -10), OR(igt('dw', 0), ilt('dw', 0))),
        say('दस मिनट बाद फ़ोन का टाइम ख़त्म।'), pop('⏳ 10 minute baad phone ka waqt khatam', -14527489), END,
      iff(trig(W_APP)), setS('pk', '{app_package}'), ELSE, setS('pk', '{fg_app_package}'), END,
      iff(OR(trig(W_APP), trig(W_MIN)), ieq('ow', 1), SCR_ON, NO_CALL, NOT_LAUNCHER, seq('pk', '', False),
          has('{lv=allow}', ',{lv=pk},', False), has(W_SKIP, ',{lv=pk},', False)),
        HOME, say('अभी फ़ोन का टाइम नहीं है।'), pop('⏰ Abhi phone ka waqt nahi'),
      END]
WTRIG = [{'m_classType': 'RegularIntervalTrigger', 'm_SIGUID': W_MIN, 'm_seconds': 60, 'm_useAlarm': False},
         {'m_classType': 'ApplicationLaunchedTrigger', 'm_SIGUID': W_APP, 'm_launched': True, 'isAllApps': True, 'm_packageNameList': [], 'm_applicationNameList': []},
         {'m_classType': 'MacroEnabledTrigger', 'm_SIGUID': W_START}]
WLV = [var('code', 2), var('wf', 1), var('wt', 1), var('nm', 1), var('dw', 1), var('d1', 1), var('d2', 1), var('ow', 1),
       var('allow', 2, ',' + ','.join(ALLOW) + ','), var('pk', 2), var('m3', 1), var('rc', 1), var('resp', 2), var('r', 4)]
WMACRO = {'macroExportVersion': 1, 'macro': {
    'm_name': '🕐 Bachon ka waqt (Blue Khata)', 'm_description': 'Phone kab se kab tak chale (Blue Khata ⚙️ Bachon ke qaide). Bahar = sirf ✅ hamesha wali apps. Khud lagta hai — main macro ka saathi.',
    'm_enabled': True, 'm_completed': True, 'm_GUID': 0, 'aiGenerated': 1, 'm_category': 'Blue Khata', 'm_excludeLog': True,
    'localVariables': WLV, 'm_triggerList': WTRIG, 'm_actionList': WA, 'm_constraintList': []},
    'globalVariables': [], 'userIcons': None}
MACRO = {'macroExportVersion': 1, 'macro': {
    'm_name': '👶 Bachon ka phone (Blue Khata)', 'm_description': '(khud update + live — har 3 min · 🔑 MacroDroid / Settings PIN se · 🕐 waqt alag droid mein) Roz ka time (Blue Khata se), band apps, 💬 Instagram sirf chat, YouTube Shorts / TikTok / Play Store / Settings / uninstall ki rok, patli awaaz, data Blue Khata mein.',
    'm_enabled': True, 'm_completed': True, 'm_GUID': 0, 'aiGenerated': 1, 'm_category': 'Blue Khata', 'm_excludeLog': True,
    'localVariables': LV, 'm_triggerList': TRIG, 'm_actionList': A, 'm_constraintList': []},
    'globalVariables': [], 'userIcons': None}
if __name__ == '__main__':
    out = json.dumps(MACRO, ensure_ascii=False, separators=(',', ':'))
    open(os.path.join(D, 'bacha.macro'), 'w', encoding='utf-8').write(out)
    jo = import_json(MACRO, 'bacha', VER); jw = import_json(WMACRO, 'bachaw', VER)
    jo['macro2'] = jw['macro']; jo['kw2'] = 'Bachon ka waqt'   # v2.437.0 alag droid — naya Java khud lagata hai
    js = json.dumps(jo, ensure_ascii=False, separators=(',', ':'))
    open(os.path.join(D, 'waqt.macro'), 'w', encoding='utf-8').write(json.dumps(WMACRO, ensure_ascii=False, separators=(',', ':')))
    open(os.path.join(D, 'bacha.json'), 'w', encoding='utf-8').write(js)
    open(os.path.join(D, 'kv.txt'), 'w').write(str(VER) + '\n')
    print(len(out), 'bytes,', len(A), 'actions · json', len(js), '· v', VER)
