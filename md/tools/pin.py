# 🚨 Ghalat PIN par photo (md pkg v141, malik 20 Dec 2026: teen tajweez mein se '2 or teen laga do')
#   Phone par ghalat PIN / pattern lage (fingerprint ki ghalti nahi ginti) -> saamne wale camera ki tasveer folder 'Pictures/NT PIN' mein,
#   file ka naam = PIN_<waqt>_<aakhri jagah lat,long>. Bhejna 📸 Screenshot diary (shot.py) karta hai — wahi line / dobara koshish / chaabi (ntU / ntK):
#   is folder ki tasveer pk 'ghalat.pin' ke saath jati hai, app (shot-diary.js) AI ke bagair '🚨 Ghalat PIN' + 🗺 Map dikhati hai.
#   ZAROORI: MacroDroid ko phone par 'Device admin' ki ijazat (malik khud deta hai) — is ke bagair trigger nahi chalta.
#   Phone par azmaya nahi: lock screen par camera har phone par nahi chalta (OnePlus par dekhna baqi). Koi paigham nahi. AI nahi.
import json, os
from remind import java
D = os.path.dirname(os.path.abspath(__file__))
T1 = 112233445568111
DIR = "/storage/emulated/0/Pictures/NT PIN"
PIN = {"macroExportVersion": 1, "macro": {
    "m_name": "🚨 Ghalat PIN par photo",
    "m_description": "Phone par ghalat PIN / pattern lage = saamne wale camera ki tasveer + aakhri jagah Blue Khata ki 📸 Screenshot diary mein ('🚨 Ghalat PIN'). MacroDroid ko Device admin ki ijazat chahiye. Fingerprint ki ghalti nahi ginti. Koi paigham nahi. AI nahi.",
    "m_enabled": True, "m_completed": True, "m_GUID": 0, "aiGenerated": 1, "m_category": "Claude",
    "localVariables": [],
    "m_triggerList": [{"m_classType": "FailedLoginTrigger", "m_SIGUID": T1, "m_numFailures": 1, "m_timeIndex": 0}],
    "m_actionList": [
        java('try { new java.io.File("' + DIR + '").mkdirs(); } catch (Throwable e) { }\nreturn "ok";', "", False),
        {"m_classType": "TakePictureAction", "m_SIGUID": 0, "m_useFrontCamera": True, "m_showIcon": False, "m_flashOption": 0,
         "applyAutoFocus": False, "useAllFilesAccess": True, "allFilesPath": DIR, "customFilename": "PIN_{system_time}_{last_loc_latlong}"}],
    "m_constraintList": []},
    "globalVariables": [], "userIcons": None}
if __name__ == '__main__':
    json.dump(PIN, open(os.path.join(D, 'pin.json'), 'w'), ensure_ascii=False, separators=(',', ':')); print('pin ok')
