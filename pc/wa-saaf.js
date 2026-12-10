// =========================================================
//  wa-saaf.js  v1.0 (2026-12-11) — 🧹 HISTORY SAAF ka PC hissa (wa-parchi.js ke andar chalta hai, alag service nahi)
//  Malik (11 Dec): "WhatsApp se auto jis contact ko select karo us ki chats, calls aur phone calls delete kar sako · WhatsApp ki chats bhi PC se
//    is tile par aa jayein · chat PC bhi delete kar sakta hai ya phone par MacroDroid" + plan par OK ("Ya bana de").
//  Do kaam (SIRF malik ke apne WhatsApp ka socket — Mubeen ka print phone / Business number kabhi nahi):
//   1) 💬 list: malik ke WhatsApp ki har 1:1 chat ka AAKHRI paigham ka pata (key id + fromMe + waqt) + number + naam (gahak ka pushName) —
//      PC ki apni file wa-chats.json (300 tak) — PAIGHAM KI LIKHAI KABHI NAHI. Aakhri 40 (sirf jin ka number maloom) Firestore
//      waChatPh/<chaabi> {t: 'number TAB naam TAB waqt' lines, at} — chaabi = blueAccess/awazKey.k (malik ke phone ka MacroDroid wohi jaanta hai,
//      rules: phone sirf apna doc GET). Badla ho to 30 s baad, warna har 5 min (at = phone ko pata chale PC zinda hai) — sirf jab WhatsApp juda ho.
//   2) 🧹 hukum: phone ka '🧹 History saaf' waDel/<hd…> {k, ph, at, st 'new'} likhta hai -> yahan us number ki har chat (PN / LID) par
//      Baileys chatModify({ delete: true, lastMessages: [aakhri paigham] }) = WhatsApp ka apna 'Delete chat' (malik ke phone se bhi khud gayab).
//      Jawab usi doc mein {st ok | nf (chat PC ko maloom nahi — phone khud screen se karega) | err | old, n, why, done} + k MITA (chaabi doc mein na rahe).
//      10 min purana hukum = 'old'. Ek hukum ek dafa (seen).
//  AI nahi. Asal WhatsApp par azmaya nahi — pehli dafa ka nateeja malik ke phone ke toast / waDel doc se.
// =========================================================
'use strict';
const fs = require('fs'), path = require('path');
const VER = '1.0';
const KEEP = 300, SHOW = 40, BEAT = 5 * 60000, DEBOUNCE = 30000, FRESH = 10 * 60000;

module.exports = function makeSaaf({ biz, BA, log, H }) {
  // H: { dir, sock(), open(), chatPh(m, s), normPh, okPh, badJid(jid), norm(msg), ts(m), within(p, ms, what), FieldValue }
  const FILE = path.join(H.dir, 'wa-chats.json');
  let C = {};   // jid -> { i: key id, f: 1|0 fromMe, t: sec, p: number ('03…' / bahar ka), n: naam }
  try { C = JSON.parse(fs.readFileSync(FILE, 'utf8')) || {}; } catch { C = {}; }
  let dirty = false, saveT = null, pubT = null, lastPub = 0, lastSig = '', KEY = '';
  const save = () => { if (saveT) return; saveT = setTimeout(() => { saveT = null; try { fs.writeFileSync(FILE + '.tmp', JSON.stringify(C)); fs.renameSync(FILE + '.tmp', FILE); } catch (e) { log('⚠️ wa-chats.json: ' + e.message); } }, 5000); };
  const trim = () => { const ks = Object.keys(C); if (ks.length <= KEEP) return; ks.sort((a, b) => (C[b].t || 0) - (C[a].t || 0)).slice(KEEP).forEach(k => delete C[k]); };
  const SKIP = ['protocolMessage', 'reactionMessage', 'senderKeyDistributionMessage', 'messageContextInfo', 'pollUpdateMessage', 'keepInChatMessage', 'pinInChatMessage'];

  // 1) har paigham (malik ke socket ka) — sirf pata yaad, likhai nahi
  async function note(m, s) {
    try {
      const k = (m && m.key) || {}, jid = k.remoteJid || '';
      if (!jid || !k.id || H.badJid(jid) || !m.message) return;
      if (!/@(s\.whatsapp\.net|lid)$/.test(jid)) return;
      const c = H.norm(m.message) || {}, types = Object.keys(c).filter(x => !SKIP.includes(x));
      if (!types.length) return;
      const t = Math.round((H.ts(m) || Date.now()) / 1000);
      const old = C[jid];
      if (old && old.t > t) return;   // purana (history) — naya hi rakho
      let p = old && old.p ? old.p : '';
      if (!p) { try { p = H.normPh(await H.chatPh(m, s) || ''); } catch {} }
      if (p && !H.okPh(p)) p = '';
      let n = old && old.n ? old.n : '';
      if (!k.fromMe && m.pushName) n = String(m.pushName).replace(/[\t\n\r|"\\{}<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 40);
      C[jid] = { i: String(k.id), f: k.fromMe ? 1 : 0, t, p, n };
      trim(); save(); dirty = true; pubSoon();
    } catch (e) { log('⚠️ saaf note: ' + e.message); }
  }

  // Firestore waChatPh/<chaabi> — phone ki list + PC zinda ka nishan
  function lines() {
    const by = new Map();
    for (const [jid, e] of Object.entries(C)) { if (!e.p) continue; const o = by.get(e.p); if (!o || e.t > o.t) by.set(e.p, { ...e, n: e.n || (o && o.n) || '' }); else if (!o.n && e.n) o.n = e.n; }
    return [...by.values()].sort((a, b) => b.t - a.t).slice(0, SHOW).map(e => `${e.p}\t${e.n || ''}\t${e.t * 1000}`).join('\n');
  }
  function pubSoon() { if (pubT) return; pubT = setTimeout(() => { pubT = null; pub(false).catch(() => {}); }, DEBOUNCE); }
  async function pub(beat) {
    if (!KEY || !H.open()) return;
    const t = lines(), sig = t;
    if (!beat && sig === lastSig && Date.now() - lastPub < BEAT) return;
    lastSig = sig; lastPub = Date.now(); dirty = false;
    try { await H.within(biz.collection('waChatPh').doc(KEY).set({ t, at: Date.now(), v: VER }), 20000, 'waChatPh'); }
    catch (e) { log('⚠️ waChatPh likha nahi: ' + e.message); }
  }
  setInterval(() => { if (H.open() && Date.now() - lastPub >= BEAT - 5000) pub(true).catch(() => {}); }, 60000);
  BA.doc('awazKey').onSnapshot(s => {
    const k = String(((s.exists && s.data()) || {}).k || '').trim();
    if (k && /^[A-Za-z0-9]{24,}$/.test(k)) { if (k !== KEY) { KEY = k; pub(true).catch(() => {}); } } else KEY = '';
  }, e => log('⚠️ awazKey: ' + e.message));

  // 2) 🧹 hukum
  const seen = new Set(), DEL = biz.collection('waDel');
  async function answer(ref, d) { try { await H.within(ref.set({ ...d, k: H.FieldValue.delete(), done: Date.now() }, { merge: true }), 20000, 'waDel jawab'); } catch (e) { log('⚠️ waDel jawab: ' + e.message); } }
  async function doDel(doc) {
    const d = doc.data() || {}, ref = doc.ref;
    const made = doc.createTime ? doc.createTime.toMillis() : Number(d.at) || 0;
    if (!KEY || String(d.k || '') !== KEY) { await answer(ref, { st: 'err', why: 'chaabi nahi mili' }); return; }
    if (Date.now() - made > FRESH) { await answer(ref, { st: 'old', why: 'hukum 10 min purana' }); return; }
    const want = H.normPh(String(d.ph || ''));
    if (!want) { await answer(ref, { st: 'err', why: 'number ghalat' }); return; }
    const s = H.sock();
    if (!s || !H.open()) { await answer(ref, { st: 'err', why: 'malik ka WhatsApp PC se juda nahi' }); return; }
    const hits = Object.entries(C).filter(([, e]) => e.p && H.normPh(e.p) === want);
    if (!hits.length) { log(`🧹 ${want}: chat PC ko maloom nahi — phone screen se karega`); await answer(ref, { st: 'nf', n: 0 }); return; }
    let ok = 0, why = '';
    for (const [jid, e] of hits) {
      try {
        await H.within(s.chatModify({ delete: true, lastMessages: [{ key: { remoteJid: jid, fromMe: !!e.f, id: e.i }, messageTimestamp: e.t }] }, jid), 25000, 'chat hatana');
        delete C[jid]; ok++;
      } catch (er) { why = String((er && er.message) || er).slice(0, 120); log(`⚠️ 🧹 ${jid.split('@')[1]}: ${why}`); }
    }
    save(); pub(false).catch(() => {});
    log(`🧹 ${want}: ${ok}/${hits.length} chat hatai`);
    await answer(ref, ok ? { st: 'ok', n: ok } : { st: 'err', n: 0, why: why || 'nahi hui' });
  }
  let q = Promise.resolve();
  DEL.where('st', '==', 'new').onSnapshot(snap => {
    for (const ch of snap.docChanges()) {
      if (ch.type === 'removed' || seen.has(ch.doc.id)) continue;
      seen.add(ch.doc.id); if (seen.size > 500) seen.delete(seen.values().next().value);
      const doc = ch.doc; q = q.then(() => doDel(doc)).catch(e => log('⚠️ 🧹 hukum: ' + e.message));
    }
  }, e => log('⚠️ waDel: ' + e.message));

  log(`🧹 wa-saaf v${VER} — ${Object.keys(C).length} chats yaad`);
  return { note, VER, _t: { lines, C: () => C } };
};
