# 🔕 Phone ulta rakho = khamosh (malik 24 Dec 2026: chh tajweez mein se '5.2.1' — 5 = 'phone ulta rakho to khamosh, seedha kiya to wapas · khaas logon ki call phir bhi bajegi')
#   Ulta (screen neeche) rakha = ek halki vibration + DND 'sirf alarm' (option 3): ghanti, WhatsApp, vibration sab band; alarm bajte hain. Uthaya / unlock = foran wapas.
#   PAKKA qaida: khamosh SIRF jab sensor saaf kahe ke phone ulta PARA hai (Java DOWNJ: accelerometer z < -8.3, thehra hua) aur (screen band / lock / proximity ke paas kuch).
#     Bistar par let kar phone upar pakra ho (screen on, unlock, kuch paas nahi) = khamosh NAHI. Sensor na parh sake ('x…') = khamosh NAHI (call chhootne se behtar).
#     MacroDroid ka FaceUpDownConstraint nahi — 'maloom na ho to pass' karta hai (screen band = hamesha khamosh ho jata).
#   Kab jaanchta hai: (1) ulta kiya jab screen on ho (FlipDeviceTrigger) (2) screen band hone ke 1, 4, 7 s baad (lock kar ke ulta rakha). Screen PEHLE se band ho aur ulta karein =
#     nahi pakra jata (MacroDroid ki setting 'flipWithScreenOff' band hai — ON karna sensor ko har waqt jagata = battery; malik ke kehne par hi).
#   Wapas: seedha kiya · unlock · screen on (aur ulta na ho) · har 45 s ki jaanch mein do dafa 'ulta nahi' (jeb mein daal liya) · phone dobara chalu.
#   Malik ka apna DND pehle se ON ho = kuch nahi chhota (dnd 0 par hi lagta hai).
#   📞 Khaas log (KV / KW) DND ko call ke dauran khud band karte hain aur baad mein PURANI haalat (3) wapas laga dete hain. Is liye uthate waqt DND 3 na mile = woh chal
#     rahe hain -> 11 min tak dekho, 3 wapas lagte hi band (warna uthane ke baad phone khamosh reh jata).
#   Hindse: uvS (1 = abhi khamosh) · uvN (kitni dafa) · uvR (aakhri jaanch: 1 ulta · 2 nahi · 3 ulta magar istemal mein · 8 sensor chup · 9 ghalti). AI nahi. Phone par azmaya nahi.
import json, os, re
from cb import iff, END, ELSE, var, lvar, trig, gt, lt, pause, sint, inc, strne
from wasite import streq
from remind import java, BREAK, ENDLOOP
from khaasvol import dnd, setdnd
D = os.path.dirname(os.path.abspath(__file__))
TF, TU, TL, TS, TO, TB = [112233445572001 + i for i in range(6)]
DOWNJ = '\n'.join([
 'try {',
 '  android.hardware.SensorManager sm = (android.hardware.SensorManager) appContext.getSystemService("sensor");',
 '  android.hardware.Sensor ac = sm.getDefaultSensor(1);',
 '  android.hardware.Sensor px = sm.getDefaultSensor(8);',
 '  if (ac == null) { variableSetter.setInt("uvR", 8); return "x0"; }',
 '  java.util.ArrayList Z = new java.util.ArrayList();',
 '  java.util.ArrayList P = new java.util.ArrayList();',
 '  android.hardware.SensorEventListener L = new android.hardware.SensorEventListener() {',
 '    public void onSensorChanged(android.hardware.SensorEvent ev) {',
 '      float[] q = ev.values;',
 '      if (ev.sensor.getType() == 8) P.add("" + q[0]); else Z.add("" + q[2]);',
 '    }',
 '    public void onAccuracyChanged(android.hardware.Sensor s, int a) { }',
 '  };',
 '  android.os.Handler H = new android.os.Handler(android.os.Looper.getMainLooper());',
 '  sm.registerListener(L, ac, 2, H);',
 '  if (px != null) sm.registerListener(L, px, 2, H);',
 '  Thread.sleep(900);',
 '  sm.unregisterListener(L);',
 '  Thread.sleep(60);',
 '  int n = Z.size();',
 '  if (n < 3) { variableSetter.setInt("uvR", 8); return "x1"; }',
 '  double lo = 99, hi = -99;',
 '  for (int i = 0; i < n; i++) { double z = Double.parseDouble((String) Z.get(i)); if (z < lo) lo = z; if (z > hi) hi = z; }',
 '  if (hi > -8.3 || hi - lo > 2.5) { variableSetter.setInt("uvR", 2); return "0"; }',
 '  boolean near = false;',
 '  if (P.size() > 0) { double p = Double.parseDouble((String) P.get(P.size() - 1)); near = p < 5.0 && p < px.getMaximumRange(); }',
 '  boolean on = ((android.os.PowerManager) appContext.getSystemService("power")).isInteractive();',
 '  boolean lk = ((android.app.KeyguardManager) appContext.getSystemService("keyguard")).isKeyguardLocked();',
 '  if (!on || lk || near) { variableSetter.setInt("uvR", 1); return "1"; }',
 '  variableSetter.setInt("uvR", 3); return "0u";',
 '} catch (Throwable e) { try { variableSetter.setInt("uvR", 9); } catch (Throwable e2) { } return "x9"; }'])
assert not re.search(r'\{(?![\s"])', DOWNJ), 'magic text jaisa {'
def down(): return [{"m_classType": "SetVariableAction", "m_SIGUID": 0, "m_variable": {"m_name": "dw", "m_type": 2, "isLocalVar": True}, "m_newStringValue": "x"}, java(DOWNJ, "dw", True)]
def orr(*c): x = iff(list(c)); x["m_isOrCondition"] = True; return x
def loopn(n): return {"m_classType": "LoopAction", "m_SIGUID": 0, "m_option": 0, "m_fixedOptionCount": n}
def loopw(*c): return {"m_classType": "LoopAction", "m_SIGUID": 0, "m_option": 1, "m_constraintList": list(c)}
def apause(s): p = pause(s); p["m_useAlarm"] = True; return p
YES = lambda: streq("dw", "1", True)
NOT = lambda: orr(streq("dw", "0", True), streq("dw", "0u", True))
BUZZ = {"m_classType": "VibrateAction", "m_SIGUID": 0, "m_vibratePattern": 1, "waitToFinish": True}
def restore(): return [sint("uvS", 0),
    iff([dnd(3)]), setdnd(0),
    ELSE,                                             # DND 3 nahi = 📞 Khaas log abhi baja raha hai, baad mein 3 wapas lagayega -> us ke baad band
      loopn(130), pause(5), iff([dnd(3)]), setdnd(0), BREAK, END, iff([gt("uvS", 0)]), BREAK, END, ENDLOOP,
    END]
acts = [
  orr(trig(TF, "Flip Device"), trig(TO, "Screen On/Off")),
    iff([lt("uvS", 1)]),
      loopn(3), pause(1), *down(), iff([YES()]), BREAK, END, pause(1), ENDLOOP,
      iff([YES(), lt("uvS", 1), dnd(0)]),
        sint("uvS", 1), inc("uvN"), BUZZ, setdnd(3),
        loopw(gt("uvS", 0)),
          apause(45), *down(),
          NOT(), pause(2), *down(),
            NOT(), iff([gt("uvS", 0)]), *restore(), END, BREAK, END,
          END,
        ENDLOOP,
      END,
    END,
  ELSE,
    iff([gt("uvS", 0)]),
      {"m_classType": "SetVariableAction", "m_SIGUID": 0, "m_variable": {"m_name": "dw", "m_type": 2, "isLocalVar": True}, "m_newStringValue": "0"},
      iff([trig(TS, "Screen On/Off")]), pause(1), *down(), END,
      iff([strne("dw", "1", True), gt("uvS", 0)]), *restore(), END,
    END,
  END]
UV = {"macroExportVersion": 1, "macro": {
    "m_name": "🔕 Phone ulta = khamosh",
    "m_description": "Phone ulta (screen neeche) rakho = halki vibration + khamosh (DND, sirf alarm bajte hain). Uthao / unlock karo = awaaz wapas. Screen jal rahi ho tab ulta karein, ya lock kar ke 7 second ke andar ulta rakh dein. 📞 Khaas logon ki call phir bhi bajti hai. AI nahi.",
    "m_enabled": True, "m_completed": True, "m_GUID": 0, "aiGenerated": 1, "m_category": "Claude",
    "localVariables": [lvar("dw", 2)],
    "m_triggerList": [
        {"m_classType": "FlipDeviceTrigger", "m_SIGUID": TF, "m_faceDown": True, "m_anyStart": True, "m_workWithScreenOff": False},
        {"m_classType": "FlipDeviceTrigger", "m_SIGUID": TU, "m_faceDown": False, "m_anyStart": True, "m_workWithScreenOff": False},
        {"m_classType": "DeviceUnlockedTrigger", "m_SIGUID": TL},
        {"m_classType": "ScreenOnOffTrigger", "m_SIGUID": TS, "m_screenOn": True},
        {"m_classType": "ScreenOnOffTrigger", "m_SIGUID": TO, "m_screenOn": False},
        {"m_classType": "BootTrigger", "m_SIGUID": TB}],
    "m_actionList": acts, "m_constraintList": []},
    "globalVariables": [var("uvS"), var("uvN"), var("uvR")], "userIcons": None}
if __name__ == '__main__':
    json.dump(UV, open(os.path.join(D, 'ulta.json'), 'w'), ensure_ascii=False, separators=(',', ':')); print('ulta ok', len(acts))
