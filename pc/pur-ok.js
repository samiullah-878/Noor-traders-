'use strict';
// pur-ok.js v1.0 (14 Dec 2026, malik: 'purchase bill ke reply mein Ok likhein to wo post + check list se hat jaye, aur post bhi ho jaye')
//   wa-out ke andar ka module (alag service nahi). Malik ke number par purchase bill ki tasveer (pur-wa: waOut rp-pm-<PurchaseID>-<n>-<safha>)
//   par SIRF malik ka reply 'Ok' ->
//     1) postJobs/<id> {op post, items [{kind purchase, purchaseId}]} = transfer-sync ka WAHI usp_Voucher_Post raasta (app ka 📌 Post jaisa)
//     2) post ho jaye (ya pehle se posted) tab hi billChecks/pos-<id> (✅ check — Bill check list ke 'Baqi' se hat jata hai)
//   Post na ho = check NAHI (bill list mein rehta hai) + wajah malik ko. Tasveer ke baad bill POS mein badla (naya n) / mita / cancel = kuch nahi, saaf jawab.
//   PC 8 min mein post na kare = hukum band (status 'expired' — baad mein chup-chaap post na ho). AI nahi.
const VER = '1.0';
const OK_RE = /^\s*(?:ok+|okay|okey)\s*[.!]*\s*$/i, ID_RE = /^rp-pm-(\d+)-(\d+)-\d+$/;
const WAIT = 8 * 60000, TELL = 6000, STEP = 1500;
const zz = ms => new Promise(r => setTimeout(r, ms));

module.exports = function makePurOk({ biz, Q, log, FieldValue, malik, gpPut }) {
  const PJ = biz.collection('postJobs'), BC = biz.collection('billChecks'), EN = biz.collection('blueKhata');
  const seen = new Set(), busy = new Set();
  const db = Q.firestore || null;

  async function expire(ref) {   // abhi tak PC ne nahi uthaya = band (baad mein bina check ke post na ho)
    try {
      if (db && db.runTransaction) return await db.runTransaction(async t => { const d = (await t.get(ref)).data() || {}; if (d.status !== 'new') return d.status || ''; t.update(ref, { status: 'expired', expAt: Date.now() }); return 'expired'; });
      const d = (await ref.get()).data() || {}; if (d.status !== 'new') return d.status || ''; await ref.update({ status: 'expired', expAt: Date.now() }); return 'expired';
    } catch (e) { log('⚠️ purchase Ok (band): ' + e.message); return ''; }
  }

  async function run(pid, no, mid, say) {
    busy.add(pid);
    try {
      const jobId = 'wa' + pid + '-' + mid.slice(-10), ref = PJ.doc(jobId);
      await ref.create({ op: 'post', items: [{ kind: 'purchase', purchaseId: pid }], status: 'new', by: 'wa-malik', at: Date.now(), wa: 1 });
      log(`🛒✅ purchase #${no}: malik ka Ok — post ka hukum (${jobId})`);
      let r = null, told = false; const t0 = Date.now();
      while (Date.now() - t0 < WAIT) {
        await zz(STEP);
        try { const d = (await ref.get()).data() || {}; if (d.status === 'done' || d.status === 'failed') { r = d; break; } } catch {}
        if (!told && Date.now() - t0 > TELL) { told = true; await say('w', `⏳ *Bill #${no}* post ho raha hai…`); }
      }
      if (!r) {
        const s = await expire(ref);
        if (s === 'working') { await say('t', `⚠️ *Bill #${no}*: PC post kar raha hai magar jawab der se — check NAHI lagaya. App mein dekhein.`); log(`⚠️ purchase #${no}: post ka jawab 8 min mein nahi`); return; }
        await say('t', `⚠️ *Bill #${no}*: shop PC ne 8 min mein post nahi kiya — hukum band, check NAHI lagaya.\nPC on hai? Baad mein dobara *Ok* likhein.`);
        log(`⚠️ purchase #${no}: PC ne post nahi uthaya — hukum band`); return;
      }
      const errs = Array.isArray(r.errors) ? r.errors : [];
      if (!(Number(r.ok) > 0) || errs.length) {
        const why = String(errs[0] || 'post nahi hua').replace(/^Purchase \d+:\s*/, '').slice(0, 120);
        await say('x', `✕ *Bill #${no}* post NAHI hua: ${why}\nCheck nahi lagaya — bill list mein hai.`);
        log(`✕ purchase #${no}: post nahi — ${why}`); return;
      }
      let e = null; try { const sn = await EN.doc('pos-' + pid).get(); e = sn.exists ? (sn.data() || null) : null; } catch {}
      const ck = { at: Date.now(), by: 'wa-malik', n: 'Malik (WhatsApp)', billNo: String((e && String(e.note || '').replace(/^POS Purchase\s*/i, '').trim()) || no).slice(0, 30), date: String((e && e.date) || '').slice(0, 10), pid: String((e && e.partyId) || '').slice(0, 60), amt: Number(e && e.amount) || 0, ts: FieldValue.serverTimestamp() };
      let had = false;
      try { await BC.doc('pos-' + pid).create(ck); } catch (err) { if (/already exists|ALREADY_EXISTS|exists/i.test(String(err.message || err))) had = true; else { await say('x', `✅ *Bill #${no}* POST ho gaya — magar ✔ check nahi laga: ${String(err.message || err).slice(0, 80)}`); log('⚠️ purchase Ok (check): ' + err.message); return; } }
      await say('k', `✅ *Bill #${no}* POS mein POST + ✔ check${had ? ' (check pehle se tha)' : ''} — check list se hat gaya.`);
      log(`✅ purchase #${no}: post + check (WhatsApp Ok)`);
    } catch (err) {
      log('⚠️ purchase Ok: ' + ((err && err.message) || err));
      await say('x', `✕ *Bill #${no}*: hukum nahi gaya — ${String((err && err.message) || err).slice(0, 80)}`);
    } finally { busy.delete(pid); }
  }

  // true = yeh purchase tasveer ka Ok tha (aage koi handler nahi). Lamba kaam peeche chalta hai — onMsgs kabhi nahi rukta.
  async function handle(m, c, tx, fromMeMalik, fromNum, s) {
    if (!OK_RE.test(String(tx || ''))) return false;
    const jid = String((m.key && m.key.remoteJid) || ''); if (!jid || /@g\.us$|@broadcast$|@newsletter$/.test(jid)) return false;
    const kc = c && c.extendedTextMessage && c.extendedTextMessage.contextInfo, st = String((kc && kc.stanzaId) || ''); if (!st) return false;
    const mk = malik(), from = fromMeMalik ? mk : await fromNum(m, s); if (!from || from !== mk) return false;
    let id = '', job = null; try { const q = await Q.where('wid', '==', st).limit(1).get(); if (!q.empty) { id = q.docs[0].id; job = q.docs[0].data() || {}; } } catch (e) { log('⚠️ purchase Ok: ' + e.message); }
    const mm = ID_RE.exec(id); if (!job || !mm) return false;
    const mid = String((m.key && m.key.id) || Date.now()).replace(/[^a-zA-Z0-9]/g, '').slice(0, 40); if (seen.has(mid)) return true; seen.add(mid); if (seen.size > 200) seen.delete(seen.values().next().value);
    const pid = Number(mm[1]), n = Number(mm[2]), no = ((/#([^*\s]+)/.exec(String(job.txt || '')) || [])[1]) || String(pid);
    const say = (k, t) => gpPut(`pmok-${pid}-${mid.slice(-12)}-${k}`, { to: mk, nm: 'Malik', kind: 'rem', txt: t });
    if (!(pid > 0)) return true;
    if (busy.has(pid)) { await say('b', `⏳ *Bill #${no}* ka post pehle se chal raha hai.`); return true; }
    let maxN = n, gone = false;
    try {
      const q = await Q.where('pu', '==', pid).get(); for (const d of q.docs) { const x = ID_RE.exec(d.id); if (x && Number(x[1]) === pid) maxN = Math.max(maxN, Number(x[2])); }
      gone = (await Q.doc('rp-pmx-' + pid).get()).exists;
      if (!gone) { const sn = await EN.doc('pos-' + pid).get(); const e = sn.exists ? (sn.data() || {}) : null; if (e && (e.deleted === true || Number(e.posStatus) === 3)) gone = true; }
    } catch (e) { log('⚠️ purchase Ok (jaanch): ' + e.message); }
    if (gone) { await say('g', `⛔ *Bill #${no}* POS se mita / cancel ho chuka — post nahi hoga.`); return true; }
    if (maxN > n) { await say('o', `⚠️ *Bill #${no}* is tasveer ke baad POS mein BADLA gaya — naye wali tasveer (badla hua ${maxN}) dekh kar us par *Ok* likhein.`); return true; }
    run(pid, no, mid, say).catch(e => log('⚠️ purchase Ok: ' + ((e && e.message) || e)));
    return true;
  }
  log(`🛒✅ pur-ok v${VER} chalu (purchase tasveer par malik ka Ok = post + check)`);
  return { handle, VER, OK_RE, ID_RE };
};
