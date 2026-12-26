// ============================================================
//  dobara-ok.js  v1.0  (2026-12-26) — 🔒 PURCHASE KI DOBARA PARCHI: kaun nikal sakta hai?
//  Malik: 'dobara print ka option purchase par sirf malik — baqi sab ke liye band. Wo bolein to bolo malik ko call karo, us ka print na nikle'.
//  printJobs likhne ki ijazat rules mein SIRF malik (session nahi hota) ya asal mulazim (blueStaffSessions/<uid> hota hai) ko hai:
//    session nahi = malik ✓ · session hai = us ki key (blueStaffKeys) ke `allow` mein app.purredo ka tick ho tab hi ✓ (shuru mein kisi ka nahi).
//  transfer-sync.js (kind 'purchase') aur pos-khata-sync.js ('PUR:' / cash purchase ka CPV) dono isi se poochte hain — purani app se bhi parchi nahi nikalti.
//  Sirf parhta hai. AI nahi.
// ============================================================
const CAP = 'app.purredo';
const MSG = 'Dobara parchi sirf malik nikal sakta hai — malik ko call karein';
module.exports = biz => ({
  CAP, MSG,
  async ok(uid) {
    const u = String(uid || '').trim(); if (!u) return false;
    const s = await biz.collection('blueStaffSessions').doc(u).get();
    if (!s.exists) return true;
    const cid = String((s.data() || {}).credentialId || ''); if (!cid) return false;
    const k = await biz.collection('blueStaffKeys').doc(cid).get(), a = (k.exists && k.data()) || {};
    return a.active !== false && Array.isArray(a.allow) && a.allow.includes(CAP);
  },
});
