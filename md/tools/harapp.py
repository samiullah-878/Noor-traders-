# 🔤 English · har app (md pkg v153, 29 Dec 2026)
#   Malik: 'ya mujhe kisi aur apps mein bhi kaam karne ka keh do' -> 'Hostelworld apps hai us mein laga do … main to kehta hoon sab mein hi laga do,
#   taake dobara tumhein na kehna pare' -> 'double dot lagaya hai to jayegi likhai, warna kyun jayegi — bank apps mein na bhi lage to farq nahi'.
#   WhatsApp wala (likhte.py + tarjuma.py) BILKUL nahi chheda — yeh ALAG macro hai, WhatsApp / WhatsApp Business mein khud chup rehta hai.
#   Kaise: keyboard khula = har 0.8 s chhoti Java 'accessibility.findFocus' se WOHI khana parhti hai jis mein likha ja raha hai (kisi app ki view id nahi chahiye).
#     Likhai ke aakhir mein THEEK DO nuqte '..' (teen ya zyada = kuch nahi — malik jumle ke beech '...' lagata hai) aur do parhai (~1.6 s) tak wahi rahe
#     = tarjuma.py ki wohi shaakh (wohi patti, wohi chaabi, wohi Gemini) -> English usi khane mein. Send malik khud.
#   Kahan NAHI: password ka khana · id mein pass / pin / otp / cvv / card · bank apps (bank.py ki list; Bank mode wahan accessibility waise bhi band karta hai) ·
#     WhatsApp dono (purana macro) · Claude app (malik wahan Roman Urdu mein '..' ke saath likhta hai) · MacroDroid khud.
#   Wapsi: badalne ke baad asal Roman likhai (aakhri nuqton ke baghair) clipboard mein (English ghalat bane to paste se wapas). Paste na lage (kuch apps / web ke khane) =
#     English clipboard mein + patti '✕ Is app mein khud nahi badli …' — chup kabhi nahi.
#   Hindse report: eaN (kitni dafa badla) · eaR (1 badla · 2 paste nahi laga, copy · -1 is phone ki MacroDroid Java mein 'accessibility' nahi · -2 Java chali hi nahi · -3 Java mein ghalti;
#     teeno minus = droid is phone par nahi chal sakta, pehli dafa upar patti bhi).
#   insaan agent (29 Dec) ki 9 kamiyan isi version mein theek: nakaami ke baad dobara '..' · Roman wapsi nuqton ke baghair · chup nakaami · id mein package ka naam · '..' ke baad space.
#   AI: haan — sirf tarjuma (Gemini), sirf '..' par. Phone par azmaya nahi (BeanShell + stubs se Java jaancha, MacroDroid validator).
import json, os, re
from cb import iff, END, lvar, var, strne, expr, gt, sint, inc
from wasite import sv, java, streq
from bank import PK as BANKS
import tarjuma as TJM
D = os.path.dirname(os.path.abspath(__file__))
T1 = 112233445569941
NO = ["com.whatsapp", "com.whatsapp.w4b", "com.anthropic.claude", "com.arlosoft.macrodroid"] + BANKS

def FJ(raw):
    """Focus wale khane ki likhai. raw False = sirf tab jab '..' par khatam (warna khali); raw True = jo bhi likha hai (paste laga ya nahi dekhne ko)."""
    L = ['import android.view.accessibility.*;',
     'try {',
     '  if (accessibility == void || accessibility == null) return "NA!";',
     '  if (!accessibility.isAvailable()) return "";',
     '  AccessibilityNodeInfo n = accessibility.findFocus(1);',
     '  if (n == null) return "";',
     '  if (!n.isEditable() || n.isPassword()) return "";',
     '  if (n.isShowingHintText()) return "";',
     '  CharSequence p = n.getPackageName(); String pk = ""; if (p != null) pk = p.toString();',
     '  String[] no = new String[] {' + ', '.join('"%s"' % x for x in NO) + '};',
     '  for (int i = 0; i < no.length; i++) if (pk.equals(no[i])) return "";',
     '  String id = n.getViewIdResourceName(); if (id == null) id = ""; id = id.toLowerCase();',
     '  int ix = id.indexOf(":id/"); if (ix >= 0) id = id.substring(ix + 4);',   # sirf khane ka naam — package ka naam nahi (pinterest mein 'pin' hai)
     '  if (id.indexOf("passw") >= 0 || id.indexOf("passcode") >= 0 || id.indexOf("otp") >= 0 || id.indexOf("cvv") >= 0 || id.indexOf("cvc") >= 0 || id.indexOf("cardn") >= 0 || id.indexOf("card_n") >= 0) return "";',
     '  String[] tk = id.split("[^a-z]+");',
     '  for (int i = 0; i < tk.length; i++) if (tk[i].equals("pin") || tk[i].equals("mpin") || tk[i].equals("tpin")) return "";',
     '  CharSequence c = n.getText(); if (c == null) return "";',
     '  String s = c.toString();']
    if raw: L += ['  return s;']
    else: L += [
     '  if (!s.endsWith("..")) return "";',                      # '..' ke baad space / nayi line = woh aage likh raha hai, kuch nahi
     '  String a = s.trim(); int z = a.length();',
     '  if (z < 4) return "";',
     '  if (a.charAt(z - 3) == 46) return "";',
     '  return s;']
    L += ['} catch (Throwable e) { return "ER!"; }']
    return '\n'.join(L)

def CPJ(v, cut=False):
    """local variable v ki likhai clipboard mein (clip.py wala tareeqa). cut = aakhir ke nuqte / space kaat kar (Roman wapas paste ho to dobara English na bane)."""
    return '\n'.join(['try {',
     '  String s = magicText.evaluateString("{" + "lv=' + v + '}"); if (s == null || s.length() == 0) return "";',
     *(['  int e = s.length();',
        '  while (e > 0 && (s.charAt(e - 1) == 46 || s.charAt(e - 1) == 32 || s.charAt(e - 1) == 10)) e--;',
        '  s = s.substring(0, e); if (s.length() == 0) return "";'] if cut else []),
     '  android.content.ClipboardManager cm = (android.content.ClipboardManager) appContext.getSystemService("clipboard");',
     '  cm.setPrimaryClip(android.content.ClipData.newPlainText("nt", s));',
     '  return "1";',
     '} catch (Throwable e) { return ""; }'])

F_DOTS, F_RAW, CP_LT, CP_TX = FJ(False), FJ(True), CPJ("lo", True), CPJ("tx")
for _src in (F_DOTS, F_RAW, CP_LT, CP_TX):
    _bad = [mm.start() for mm in re.finditer(r'\{(?![\s"])', _src)]
    assert not _bad, ('magic text jaisa {', [_src[i:i + 24] for i in _bad])

READF = java(F_DOTS, "ct")
KB = {"m_classType": "KeyboardShowingConstraint", "m_SIGUID": 0, "option": 0}
WAIT = {"m_classType": "PauseAction", "m_SIGUID": 0, "m_delayInSeconds": 0, "m_delayInMilliSeconds": 800, "m_useAlarm": False}
WAIT4 = {"m_classType": "PauseAction", "m_SIGUID": 0, "m_delayInSeconds": 0, "m_delayInMilliSeconds": 800, "m_useAlarm": False}
BREAK = {"m_classType": "BreakFromLoopAction", "m_SIGUID": 0}
gset = lambda n, v: {"m_classType": "SetVariableAction", "m_SIGUID": 0, "m_variable": {"m_name": n, "m_type": 2, "isLocalVar": False}, "m_newStringValue": v}

PRE = [sv("lo", "{lv=lt}")]                    # asal Roman likhai yaad (acts Paste ke baad lt ko English kar deta hai)
POST = [WAIT4, sv("cv", ""), java(F_RAW, "cv"),
        iff([streq("cv", "{lv=lt}", True)]),    # khana ab bhi wohi Roman '..' = paste nahi laga
          java(CP_TX, "cz"),
          sv("dn", "{lv=cv}"),                  # isi likhai par dobara tarjuma nahi (jab tak badle na)
          sint("eaR", 2),
          gset("tjW", "✕ Is app mein khud nahi badli — English copy ho gayi, purani likhai mita kar paste karein"),
        {"m_classType": "ElseAction", "m_SIGUID": 0},
          java(CP_LT, "cz"),                    # badal gayi: asal Roman (nuqton ke baghair) clipboard mein — English ghalat bane to paste se wapas. Paste ke BAAD, taake Paste clipboard se ho to bhi sahi
          inc("eaN"), sint("eaR", 1),
        END]

def nochal(code):
    return [iff([gt("eaR", -1)]), TJM.fts("✕ English · har app is phone par nahi chal saka — Claude ko batayein", 8), END, sint("eaR", code), BREAK]

acts = [
    expr("eaA", "{system_time}-{v=eaB}", True),
    iff([gt("eaA", 2, True)]),
      {"m_classType": "LoopAction", "m_SIGUID": 0, "m_option": 1, "m_constraintList": [KB]},
        expr("eaB", "{system_time}"),
        sv("ct", "ZZ!"),
        READF,
        # Java chali hi nahi (ZZ! wahi raha) / 'accessibility' nahi (NA!) / Java mein ghalti (ER!) = chup nahi: pehli dafa patti, report mein eaR -2 / -1 / -3, chakkar band
        iff([streq("ct", "ZZ!", True)]), *nochal(-2), END,
        iff([streq("ct", "NA!", True)]), *nochal(-1), END,
        iff([streq("ct", "ER!", True)]), *nochal(-3), END,
        iff([streq("ct", "", True)]), sv("lq", ""), sv("dn", ""), END,       # '..' hat gaye = wohi likhai dobara '..' par phir ban sakti hai (nakaami ke baad dobara koshish)
        iff([strne("ct", "{lv=pv}", True)]), sv("pv", "{lv=ct}"), sv("ct", ""), END,   # '..' do parhai tak wahi rahe tab hi (likhte likhte na badle)
        iff([streq("ct", "{lv=dn}", True)]), sv("ct", ""), END,
        *TJM.acts(READF, beat="eaB", pre=PRE, post=POST),
        WAIT,
      {"m_classType": "EndLoopAction", "m_SIGUID": 0},
      sint("eaB", 0),
    END,
]
GV = [var("eaB"), var("eaN"), var("eaR")] + TJM.GV
HA = {"macroExportVersion": 1, "macro": {
    "m_name": "🔤 English · har app",
    "m_description": "Kisi bhi app mein Roman Urdu likh kar aakhir mein do nuqte '..' lagayein aur ruk jayein: wohi khana English ho jata hai (Gemini), Send aap khud. Teen nuqte '...' par kuch nahi. Khufia (PIN wale) khane, bank apps, Claude app mein nahi; WhatsApp mein purana droid yehi kaam karta hai. Asal likhai clipboard mein rehti hai (paste se wapas).",
    "m_enabled": True, "m_completed": True, "m_GUID": 0, "aiGenerated": 1, "m_category": "Claude", "m_excludeLog": True,
    "localVariables": [lvar("ct", 2), lvar("lt", 2), lvar("pv", 2), lvar("dn", 2), lvar("cv", 2), lvar("cz", 2), lvar("lo", 2), lvar("eaA")] + TJM.LV,
    "m_triggerList": [{"m_classType": "KeyboardOpenCloseTrigger", "m_SIGUID": T1, "option": 0}],
    "m_actionList": acts,
    "m_constraintList": []},
    "globalVariables": GV, "userIcons": None}
if __name__ == '__main__':
    json.dump(HA, open(os.path.join(D, 'harapp.json'), 'w'), ensure_ascii=False, separators=(',', ':')); print('harapp ok')
