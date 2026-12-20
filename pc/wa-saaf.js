// =========================================================
//  wa-saaf.js  v2.0 (2026-12-11) — 🧹 WHATSAPP SAAF ka PC hissa (wa-parchi.js ke andar chalta hai, alag service nahi)
//  v1.0 (11 Dec raat): phone ke '🧹 History saaf' ki chats ki list (waChatPh) + 'Delete chat' ka hukum (waDel).
//  v2.0 (11 Dec 01:21, malik): "WhatsApp chat history aur calls PC se delete hon · delete se PEHLE PC sab data meri Drive mein save kare — tasveerein
//    waghera, ek PDF — upar naam, neeche chats, reply, har cheez · PC contacts ko pehchane: aaj hataya, 3 din baad wohi insaan = usi folder mein ·
//    mobile wala MacroDroid na hataye · Blue Khata mein screen: sirf naam, checkbox · password · sab chat walon ke naam tile mein ·
//    hati hui chat wale se dobara jur sakoon · khali line (0318…) bhi hate" + "Ha, password protected".
//  SIRF malik ke APNE WhatsApp ka socket (Mubeen ka print phone / Business number kabhi nahi). Group / status kabhi nahi (socket hi ignore karta hai).
//  1) 💾 COPY: har 1:1 paigham (aaya + gaya, phone se bheja bhi) PC ki file wa-saaf\m\<number>\log.jsonl — likhai, reply (kis paigham ka), forward,
//     hataya / badla, reaction; tasveer / awaz / file / video (30 MB tak; hotspot par 2 MB tak) usi folder mein. WhatsApp call (aayi) bhi.
//     Yeh SIRF PC + malik ki Google Drive mein — Firestore / app mein sirf naam, number, ginti.
//  2) 📜 PURANI CHAT (azmaish): hatane se pehle phone se pichhli chat maangta hai (Baileys fetchMessageHistory, 50 x 6) — mile to PDF mein.
//  3) 📄 BACKUP: HTML (WhatsApp jaisa: upar naam + number, din-war, reply ka dabba, tasveer andar) -> Edge headless se PDF ->
//     wa-saaf\pdf\<naam number>\ + Google Drive (Drive for Desktop) 'Blue Khata Backup\WhatsApp chats\<naam number>\' (+ '… files' mein awaz / video /
//     file / tasveer asal). Number se pehchan: wohi banda dobara = USI folder. Hatayi chat wale ki nayi baat = har 10 min 'Chat … se (chalu).pdf' usi folder
//     mein khud. Hotspot par Drive copy WiFi aane tak ruki. PDF na bane = HTML (backup phir bhi). Backup na bane = chat NAHI hatti.
//  4) 🧹 HATANA: Baileys chatModify delete (WhatsApp ka apna 'Delete chat' — phone se bhi poori line gayab, khali line bhi). WhatsApp CALLS ka
//     tareeqa Baileys mein nahi (andaze ka hukum WhatsApp ki sync bigaar sakta) — calls NAHI hatti, malik ko saaf bataya.
//  5) Hukum: app 🧹 WhatsApp saaf -> blueAccess/waSaafJob {id, ps:[number], st new} · phone tile -> waDel/<hd…> (chaabi, 18 ghante tak — PC band ho to
//     subah). Jawab: blueAccess/waSaaf.jb (app) / waDel {st wk|ok|err|old, why, pdf} (phone). Ek waqt ek kaam (qatar).
//  6) App ki list: blueAccess/waSaaf {j: JSON [[key, num, naam, aakhri ms, paigham, media]], ar: hataye hue, op, dr, ed, at} · phone: waChatPh/<chaabi>
//     (200 log). AI nahi. Asal WhatsApp / Edge par azmaya nahi — pehli dafa ka nateeja app ki screen se.
//  v2.1 (11 Dec 12:00, malik: list khali — 'Yaha pr chats Nahi Hain'): malik ka link 10 Dec 3:22 PM se jura magar paigham nahi aa rahe the.
//    Dobara jorne (PIN) par WhatsApp jo haal ki chats bhejta hai (INITIAL_BOOTSTRAP / RECENT) = list mein (naam, number) + likhai ki copy;
//    un ki tasveer / file FORAN nahi (q.jsonl mein yaad) — sirf hatate waqt PDF se pehle (qLoad, 150 tak). App ki list mein link ki sehat (hl).
//  v2.2 (11 Dec 13:00, malik: '✅ 1 chat hat gayi' magar ek contact ki chat phone par wahin — 'Ye chat Nahi htyiiii us ne' + OK; phir: 'Snapchat jaisa —
//    jaise hi SMS parh le usi time hat jaye · calls bhi us WhatsApp chat ki' + OK):
//    🔑 hatane se PEHLE WhatsApp ki list (regular_high) taza + koi chabi gum nahi (H.ks = wa-keysafe.js) — warna 'abhi nahi' + wajah, chabi aate hi khud.
//       Hukum ke baad WhatsApp ka jawab dekha jata hai (collection type error = ✕, jhoota ✅ kabhi nahi). Pehle 'hati' likhi (bina jaanch) chats
//       (ST.redo) chabiyan theek hote hi khud dobara.
//    👻 blueAccess/waSaafGh {g: [number]} (app ka 👻 chip) — us contact ka paigham malik phone par PARHE (read-self receipt = messages.update
//       status 4, fromMe false · ya markChatAsRead = chats.update unreadCount 0) -> 2 s -> PDF (Drive) -> poori chat hatao, us waqt TAK ki
//       (cut = parhne ka waqt): baad mein aaya na-parha paigham nahi hatta, us ki copy PC par rehti hai. Har dafa PDF ka naam waqt ke saath.
//    📞 WhatsApp CALL hatana: Baileys mein tareeqa nahi — malik phone par ek call haath se delete kare, PC WhatsApp ki list mein us ka asal
//       hukum (deleteIndividualCallLog: list + index + version) dekh kar yaad rakhta hai (ST.cl), phir hatai chat wale ki calls bhi khud. Seekhne
//       tak calls nahi hatti (app mein saaf). WhatsApp ne mana nahi kiya = tareeqa band (ST.cl.bad), andhe ho kar dobara nahi.
//  v2.3 (11 Dec, malik ki 🧹 screenshot: 'Yaha pr Puri chat a skti ha · Kiya ma yaha SE bi chat Kar skta ho' -> plan OK): 💬 APP MEIN CHAT + JAWAB.
//    Purana faisla ('paigham kabhi app mein nahi') malik ke OK se badla — magar sirf jab malik khud chat KHOLE, aur band karte hi mit jaye:
//    app -> blueAccess/waSaafCv {k, n, hb, old, md, mi, mdAt} (sirf malik) -> PC isi chat ke aakhri n (20-400) paigham fold kar ke
//    blueAccess/waSaafCh {k, j: JSON, tot, sh, op, ow} (tasveer ka chhota namoona _t base64, 300 KB tak; poora doc 880 KB tak) — nayi baat aate hi
//    khud dobara (append / status). Band (k '') / app 20 min chup (hb) = PC Ch + Mf mita deta hai. ⬆ 'pehle ke' = n barhao; 📜 phone se purani =
//    WAHI fetchMore (qatar mein). 📷 / 🎤 / 🎬 / 📄 dabane par EK file blueAccess/waSaafMf {b Bytes, mt} (900 KB tak, sirf usi chat ke folder ki).
//    ✍️ JAWAB: app -> blueAccess/waSaafTx.q.<id> {k, x, at} -> PC (apni qatar, saaf kaam ke peeche NAHI) malik ke socket se sendMessage (sirf likhai,
//    2000 harf, sirf usi chat ka jid) -> r.<id> {st wk|ok|err, mid, why} + q mita. 5 min se purana hukum = NAHI bheja (raat ka paigham subah
//    achanak na jaye). PC ne bhejna shuru kiya (ST.txs) aur dobara chala = dobara NAHI (dohra paigham kabhi nahi). Log mein likhai KABHI nahi.
//    ✓✓: malik ke paigham ka messages.update status (3 pohancha / 4 parha) STS mein -> view ka s. AI nahi.
//  v2.4 (11 Dec raat, malik: 'tasveerein HD hon · paigham ki speed bohat zyada · doosri chats pehle se aa rahi hon, kholo to saamne ho' + OK):
//    ⚡ pehla load chhota: aakhri 40 paigham + chhote namoone (12 KB tak, kul 150 KB) — pehle 60 + 300 KB.
//    🆕 nayi baat / bheja hua / ✓✓ / tasveer utri = sirf WOH paigham blueAccess/waSaafChN {k, j, tot, op, at, n} (0.15 s mein) — poori chat
//       (880 KB tak) har paigham par dobara nahi, 30 s baad ek dafa. Bhejna: 'wk' likhai ka intezar nahi (seedha WhatsApp), baad ka waqfa 0.25 s.
//    🖼 HD: khuli chat ki tasveer / sticker (naye pehle, 24 fi khulna, session mein 80 / 30 MB) asal file alag doc blueAccess/wsi-<paigham id>
//       {k, i, m, b Bytes, mt, sz, wsi 1, wsx 1} — 900 KB se bari = sirf namoona. List band hone tak rehti hain (dobara kholo = foran).
//    📥 PEHLE SE: app ki list khuli (Cv.lo, har 3 min) = upar ki 15 chats ke aakhri 30 paigham (sirf likhai, 120 KB tak) blueAccess/wsp-<key>
//       {k, j, tot, op, nm, p, at, wsp 1, wsx 1}; nayi baat = sirf us chat ka doc (2.5 s). List band (lo 0) / 20 min chup / PC shuru = sab
//       mita (wsx 1 se dhoond kar bhi). auto-backup in docs ko backup mein nahi leta. AI nahi.
//  v2.5 (11 Dec raat, malik: 'chat hatata howa time BHT lagta ha · check box ma option — har dafa chat ko hatana, jaise hi me sun lo foran hat
//    jaiye' + OK): ⚡ HATANA TEZ — phone se purani chat ek hi koshish (8 s, pehle 6 x 25 s); tasveer / file ka intezar sirf ISI chat ki (3 ek saath,
//    20 s tak — pehle poori qatar, 90 s+); jo na aaye us ka PDF mein naam. Har qadam app ki line par (JB.r[k] = ['wk', qadam]) + aakhir mein
//    kitne second (r[7]). 👻 v2.5: likhai / tasveer parhne ke 10 s baad (pehle 2 s); 🎤 aaya hua awaz ka paigham = SUNNE ke baad (phone ka
//    'played-self' receipt — Baileys messages.update mein nahi deta, is liye ws 'CB:receipt' khud suna) + awaz ki lambai + 3 s; 'suni' ki
//    khabar na aaye = parhne ke 3 min baad. App ka ☐ 'Aage bhi har dafa hatao' = wohi waSaafGh. Intezar wali chats rs.w -> app ki line. AI nahi.
// =========================================================
'use strict';
const fs = require('fs'), path = require('path'), os = require('os'), { execFile } = require('child_process'), { pathToFileURL } = require('url');
const VER = '2.15';   // v2.15 (20 Dec, malik: 'awaz chalane mein bohat time — PC ne 30 s jawab nahi diya' + OK): 🎤 khuli chat ki aakhri 10 awazein (400 KB tak) HD tasveeron se PEHLE app ko (wsi), HD tasveer sirf 8, jawab / file ja rahi ho to HD ruki, app ka ▶ = waSaafCv.pl (👻 suni), app ke hisse der se milein to 6 dafa dekho   // v2.9 (13 Dec raat, malik: 'mobile kisi ke hath lage to chats na dekh paye — locked wala nahi' + OK): ⚡ Foran ghayab — waSaafGh.f wali chat ka paigham AATE hi WhatsApp se hata (delOnly), copy PC par jab tak app mein parha na jaye, phir PDF
// pehle:   // v2.8 (13 Dec raat, malik: 'abhi 3 minute se hataya nahi — thora slow' + OK): 'suni' ki khabar na aaye = awaz ki lambai + 10 s (pehle 3 min) · Blue Khata mein awaz chalai = suni · receipt ki qism log mein  //   // v2.7 (13 Dec 2026, malik: 'time kam kar do — foran delete' -> raasta 2): 👻 pehle chat hatao, PDF + Drive peeche se (ST.gp baqi list, PC dobara chale to khud) · intezar 1 s  //   // v2.6 (13 Dec 2026): 👻 app mein parha (waSaafCv.sn) bhi 'parh liya' — ghostMark
const KEEP = 400, SHOW = 200, BEAT = 5 * 60000, DEBOUNCE = 30000, FRESH = 18 * 3600000;
const MAX_MEDIA = 30 * 1048576, HS_MAX = 2 * 1048576, DISK_MAX = 8 * 1073741824;
const NM = (() => { try { return require('./net-mode.js'); } catch { return { hs: () => false }; } })();
const QMAX = 150;
const MSGK = ['t', 'i', 's', 'v', 'a', 'd', 'l', 'c', 'p', 'o', 'call'];
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const numOf = v => Number(v && typeof v === 'object' ? (v.toNumber ? v.toNumber() : v.low) : v) || 0;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const safeId = s => String(s || '').replace(/[^A-Za-z0-9_-]/g, '').slice(0, 60);
const fname = s => String(s || '').replace(/[<>:"/\\|?*\x00-\x1f]/g, ' ').replace(/\s+/g, ' ').trim().replace(/[. ]+$/, '').slice(0, 60);
const two = n => String(n).padStart(2, '0');
const pk = ms => new Date(ms + 5 * 3600000);   // Pakistan waqt (DST nahi)
const DAYS = ['Itwaar', 'Peer', 'Mangal', 'Budh', 'Jumeraat', 'Jumma', 'Hafta'], MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const tmOf = ms => { const d = pk(ms); let h = d.getUTCHours(); const ap = h < 12 ? 'am' : 'pm'; h = h % 12 || 12; return `${h}:${two(d.getUTCMinutes())} ${ap}`; };
const dayOf = ms => { const d = pk(ms); return `${DAYS[d.getUTCDay()]}, ${d.getUTCDate()} ${MON[d.getUTCMonth()]} ${d.getUTCFullYear()}`; };
const dmy = ms => { const d = pk(ms); return `${two(d.getUTCDate())}-${two(d.getUTCMonth() + 1)}-${d.getUTCFullYear()}`; };
const dkey = ms => { const d = pk(ms); return d.getUTCFullYear() * 10000 + (d.getUTCMonth() + 1) * 100 + d.getUTCDate(); };
const prettyPh = p => /^03\d{9}$/.test(p) ? p.slice(0, 4) + ' ' + p.slice(4) : (/^\d{10,15}$/.test(p) ? '+' + p : String(p || ''));
const mmss = s => { s = Math.round(Number(s) || 0); return s > 0 ? `${Math.floor(s / 60)}:${two(s % 60)}` : ''; };

module.exports = function makeSaaf({ biz, BA, log, H }) {
  // H: { dir, sock(), open(), chatPh(m, s), normPh, okPh, badJid(jid), norm(msg), ts(m), within(p, ms, what), FieldValue, dl(m, s), pnOf(jid, s), lidOf(pnJid, s) }
  const FILE = path.join(H.dir, 'wa-chats.json');
  const ROOT = path.join(H.dir, 'wa-saaf'), MD = path.join(ROOT, 'm'), OUT = path.join(ROOT, 'pdf'), WORK = path.join(ROOT, 'work'), STF = path.join(ROOT, 'st.json');
  for (const d of [MD, OUT, WORK]) { try { fs.mkdirSync(d, { recursive: true }); } catch {} }
  let C = {};   // jid -> { i: key id, f: 1|0 fromMe, t: sec, p: number, n: naam }
  try { C = JSON.parse(fs.readFileSync(FILE, 'utf8')) || {}; } catch { C = {}; }
  let ST = { arch: {}, pend: [], jobs: [], sz: 0 };   // arch: key -> { f: folder, nm, n: kitni dafa, at, last, ap: chalu pdf ka waqt, cur: chalu pdf naam, from }
  try { ST = Object.assign(ST, JSON.parse(fs.readFileSync(STF, 'utf8')) || {}); } catch {}
  let dirty = false, saveT = null, pubT = null, lastPub = 0, lastSig = '', KEY = '', appT = null, appSig = '', JB = null;
  const CV = { k: '', n: 40, hb: 0, op: -1, sig: '', T: null, ids: new Set(), mdDone: 0, oldDone: 0, ow: '', dirty: new Set(), tT: null, tn: 0 }, STS = new Map();   // v2.3: 💬 app mein khuli chat · malik ke paigham ka ✓✓
  const save = () => { if (saveT) return; saveT = setTimeout(() => { saveT = null; try { fs.writeFileSync(FILE + '.tmp', JSON.stringify(C)); fs.renameSync(FILE + '.tmp', FILE); } catch (e) { log('⚠️ wa-chats.json: ' + e.message); } }, 5000); };
  const saveST = () => { try { fs.writeFileSync(STF + '.tmp', JSON.stringify(ST)); fs.renameSync(STF + '.tmp', STF); } catch (e) { log('⚠️ wa-saaf st: ' + e.message); } };
  const trim = () => { const ks = Object.keys(C); if (ks.length <= KEEP) return; ks.sort((a, b) => (C[b].t || 0) - (C[a].t || 0)).slice(KEEP).forEach(k => delete C[k]); };
  const SKIP = ['protocolMessage', 'reactionMessage', 'senderKeyDistributionMessage', 'messageContextInfo', 'pollUpdateMessage', 'keepInChatMessage', 'pinInChatMessage'];
  const keyOf = (p, jid) => (p && H.okPh(p)) ? p : ('j' + String(jid || '').split('@')[0].split(':')[0].replace(/\D/g, '').slice(0, 20));
  const okKey = k => /^(\d{10,15}|j\d{5,20})$/.test(String(k || ''));

  // ---------- 💾 copy (log.jsonl) ----------
  const IDS = new Map(), CNT = new Map();   // key -> Set(u) · key -> { n, md, t, nm }
  const logF = key => path.join(MD, key, 'log.jsonl');
  function readRecs(key) { const out = []; try { for (const ln of fs.readFileSync(logF(key), 'utf8').split('\n')) { if (!ln) continue; try { out.push(JSON.parse(ln)); } catch {} } } catch {} return out; }
  function idsOf(key) { let s = IDS.get(key); if (s) return s; s = new Set(); for (const r of readRecs(key)) if (r.u) s.add(r.u); IDS.set(key, s); return s; }
  function cntOf(key) { let c = CNT.get(key); if (!c) { c = { n: 0, md: 0, t: 0, nm: '' }; CNT.set(key, c); } return c; }
  function append(key, r) {
    if (!okKey(key)) return false;
    const ids = idsOf(key);
    if (r.u) { if (ids.has(r.u)) return false; ids.add(r.u); }
    try { fs.mkdirSync(path.join(MD, key), { recursive: true }); fs.appendFileSync(logF(key), JSON.stringify(r) + '\n'); } catch (e) { log('⚠️ saaf copy: ' + e.message); return false; }
    const c = cntOf(key);
    if (MSGK.includes(r.k)) { c.n++; if (r.t * 1000 > c.t) c.t = r.t * 1000; if (['i', 's', 'v', 'a', 'd'].includes(r.k)) c.md++; }
    if (r.nm && !c.nm) c.nm = r.nm;
    appSoon();
    try { cvHook(key, r); } catch {}   // v2.3 / v2.4: khuli chat = sirf naya paigham (ChN) · pehle se wali list
    return true;
  }
  function recount(k) { const c = cntOf(k); c.n = 0; c.md = 0; c.t = 0; for (const r of readRecs(k)) { if (MSGK.includes(r.k)) { c.n++; if (r.t * 1000 > c.t) c.t = r.t * 1000; if (['i', 's', 'v', 'a', 'd'].includes(r.k)) c.md++; } if (r.nm && !c.nm) c.nm = r.nm; } return c; }
  (function scan() {   // shuru: har chat ki ginti (app ki list)
    let ks = []; try { ks = fs.readdirSync(MD).filter(okKey); } catch {}
    for (const k of ks) recount(k);
  })();

  const txtOf = c => String((c && (c.conversation || (c.extendedTextMessage && c.extendedTextMessage.text))) || '');
  function vcardInfo(vc) { const tel = (String(vc || '').match(/TEL[^:]*:([+\d \-()]+)/g) || []).map(x => x.split(':').pop().trim()).slice(0, 3); return tel.join(', '); }
  // WhatsApp ka paigham -> chhota record (likhai 4000 tak)
  function parseMsg(c) {
    if (!c) return null;
    if (c.protocolMessage) {
      const p = c.protocolMessage, ty = numOf(p.type);
      if (ty === 0 && p.key && p.key.id) return { k: 'x', to: String(p.key.id) };   // 🚫 sab ke liye hataya
      if (ty === 14 && p.key && p.key.id && p.editedMessage) { const e = H.norm(p.editedMessage) || {}; return { k: 'e', to: String(p.key.id), x: (txtOf(e) || (e.imageMessage && e.imageMessage.caption) || '').slice(0, 4000) }; }
      return null;
    }
    if (c.reactionMessage) { const r = c.reactionMessage; return r.key && r.key.id ? { k: 'r', to: String(r.key.id), x: String(r.text || '').slice(0, 12) } : null; }
    if (c.conversation != null || c.extendedTextMessage) return { k: 't', x: txtOf(c).slice(0, 4000), ci: c.extendedTextMessage && c.extendedTextMessage.contextInfo };
    if (c.imageMessage) { const o = c.imageMessage; return { k: 'i', x: String(o.caption || '').slice(0, 2000), ci: o.contextInfo, mt: o.mimetype, sz: numOf(o.fileLength), th: o.jpegThumbnail, med: o }; }   // v2.3: th = app ki chat mein chhota namoona
    if (c.stickerMessage) { const o = c.stickerMessage; return { k: 's', ci: o.contextInfo, mt: o.mimetype, sz: numOf(o.fileLength), med: o }; }
    if (c.videoMessage || c.ptvMessage) { const o = c.videoMessage || c.ptvMessage; return { k: 'v', x: String(o.caption || '').slice(0, 2000), ci: o.contextInfo, mt: o.mimetype, sz: numOf(o.fileLength), d: numOf(o.seconds), th: o.jpegThumbnail, med: o }; }
    if (c.audioMessage) { const o = c.audioMessage; return { k: 'a', ci: o.contextInfo, mt: o.mimetype, sz: numOf(o.fileLength), d: numOf(o.seconds), pt: o.ptt ? 1 : 0, med: o }; }
    if (c.documentMessage) { const o = c.documentMessage; return { k: 'd', x: String(o.caption || '').slice(0, 2000), fn: String(o.fileName || o.title || 'file').slice(0, 120), ci: o.contextInfo, mt: o.mimetype, sz: numOf(o.fileLength), th: o.jpegThumbnail, med: o }; }
    if (c.locationMessage || c.liveLocationMessage) { const o = c.locationMessage || c.liveLocationMessage; return { k: 'l', x: [o.name, o.address].filter(Boolean).join(' · ').slice(0, 300), la: Number(o.degreesLatitude) || 0, lo: Number(o.degreesLongitude) || 0, ci: o.contextInfo }; }
    if (c.contactMessage) { const o = c.contactMessage; return { k: 'c', x: [o.displayName, vcardInfo(o.vcard)].filter(Boolean).join(' — ').slice(0, 300), ci: o.contextInfo }; }
    if (c.contactsArrayMessage) { const o = c.contactsArrayMessage; return { k: 'c', x: ((o.contacts || []).map(x => [x.displayName, vcardInfo(x.vcard)].filter(Boolean).join(' — '))).join(' | ').slice(0, 600) }; }
    const pl = c.pollCreationMessage || c.pollCreationMessageV2 || c.pollCreationMessageV3;
    if (pl) return { k: 'p', x: (String(pl.name || '') + ' — ' + (pl.options || []).map(o => o.optionName).filter(Boolean).join(' / ')).slice(0, 600) };
    const ty = Object.keys(c).filter(x => !SKIP.includes(x))[0];
    return ty ? { k: 'o', x: ty.replace(/Message$/, '') } : null;
  }
  function snip(c) { const p = parseMsg(H.norm(c) || c); if (!p) return ''; const L = { i: '📷 Tasveer', s: '🙂 Sticker', v: '🎬 Video', a: '🎤 Awaz', d: '📄 ' + (p.fn || 'File'), l: '📍 Location', c: '👤 Contact', p: '📊 Poll' }; return ((L[p.k] ? L[p.k] + (p.x ? ' · ' : '') : '') + (p.x || '')).slice(0, 160); }

  // ---------- 📥 media (ek ek kar ke, intake nahi rukta) ----------
  const MQ = []; let mqRun = false;
  const extOf = (k, mt, fn) => {
    const m = String(mt || '').toLowerCase();
    if (k === 'd') { const e = String(fn || '').match(/\.([A-Za-z0-9]{1,6})$/); if (e) return e[1].toLowerCase(); }
    if (/png/.test(m)) return 'png'; if (/webp/.test(m)) return 'webp'; if (/gif/.test(m)) return 'gif'; if (/jpe?g/.test(m)) return 'jpg';
    if (/ogg|opus/.test(m)) return 'ogg'; if (/mpeg|mp3/.test(m)) return 'mp3'; if (/audio\/(mp4|aac|m4a)/.test(m)) return 'm4a'; if (/amr/.test(m)) return 'amr';
    if (/video\/mp4|mp4/.test(m)) return 'mp4'; if (/3gp/.test(m)) return '3gp'; if (/pdf/.test(m)) return 'pdf';
    return { i: 'jpg', s: 'webp', a: 'ogg', v: 'mp4', d: 'bin' }[k] || 'bin';
  };
  function mqAdd(key, rid, p, m) { MQ.push({ key, rid, p, m }); if (MQ.length > 600) MQ.shift(); kick(); }
  // v2.5: ek file — kick (peeche) aur chatMedia (hatate waqt, isi chat ki) dono yehi
  async function dlOne(j, s) {
    if (j.dead || !fs.existsSync(path.join(MD, j.key))) return;   // v2.1: chat hat chuki · v2.5: hatane wale ne waqt khatam kar diya
    let er = '';
    if (!s || !H.open()) er = 'WhatsApp juda nahi tha';
    else if (j.p.sz > MAX_MEDIA) er = 'bari file (' + Math.round(j.p.sz / 1048576) + ' MB) — sirf naam';
    else if (NM.hs() && j.p.sz > HS_MAX) er = 'hotspot par bari file nahi li';
    else if ((ST.sz || 0) > DISK_MAX) er = 'PC par jagah ki hadd (8 GB) — file nahi li';
    if (!er) {
      try {
        const buf = await H.dl(j.m, s);
        if (j.dead) return;
        if (!buf || !buf.length) throw Error('khali');
        const fn = safeId(j.rid) + '.' + extOf(j.p.k, j.p.mt, j.p.fn);
        fs.writeFileSync(path.join(MD, j.key, fn), buf); ST.sz = (ST.sz || 0) + buf.length;
        append(j.key, { k: '_m', to: j.rid, m: fn, u: '_m:' + j.rid });
        return;
      } catch (e) { if (j.dead) return; er = 'download nahi hui: ' + String((e && e.message) || e).slice(0, 80); }
    }
    append(j.key, { k: '_m', to: j.rid, er, u: '_m:' + j.rid });
  }
  async function kick() {
    if (mqRun) return; mqRun = true;
    try {
      while (MQ.length) { const j = MQ.shift(); MQ.cur = j; try { await dlOne(j, H.sock()); } finally { MQ.cur = null; } }
    } finally { mqRun = false; }
  }
  // v2.5: hatane se pehle SIRF isi chat ki baqi files — 3 ek saath, ms tak; reh jayein = 'waqt kam' (PDF mein naam). Doosri chats ka intezar nahi.
  async function chatMedia(key, ms, hist) {
    let qn = 0; if (hist) { try { qn = qLoad(key); } catch {} }
    const end = Date.now() + ms, mine = [], fly = new Set();
    for (let i = MQ.length - 1; i >= 0; i--) if (MQ[i].key === key) mine.unshift(MQ.splice(i, 1)[0]);
    const tot = mine.length + (MQ.cur && MQ.cur.key === key ? 1 : 0);
    const work = async () => { while (mine.length && Date.now() < end) { const j = mine.shift(); fly.add(j); try { await dlOne(j, H.sock()); } finally { fly.delete(j); } } };
    const all = Promise.all([work(), work(), work()]);
    while (Date.now() < end && (mine.length || fly.size || (MQ.cur && MQ.cur.key === key))) await Promise.race([all, sleep(300)]);
    let late = 0;
    for (const j of [...mine, ...fly, ...(MQ.cur && MQ.cur.key === key ? [MQ.cur] : [])]) { j.dead = 1; late++; append(key, { k: '_m', to: j.rid, er: 'waqt kam — file nahi li', u: '_m:' + j.rid }); }
    return { tot, late, qn };
  }
  const mqIdle = async ms => { const end = Date.now() + ms; while ((MQ.length || mqRun) && Date.now() < end) await sleep(500); };

  // 1) har paigham (malik ke socket ka) — pata (list) + poori copy
  async function note(m, s, hist, lazy) {
    try {
      const k = (m && m.key) || {}, jid = k.remoteJid || '';
      if (!jid || !k.id || H.badJid(jid) || !m.message) return;
      if (!/@(s\.whatsapp\.net|lid)$/.test(jid)) return;
      const c = H.norm(m.message) || {}, types = Object.keys(c).filter(x => !SKIP.includes(x));
      const t = Math.round((H.ts(m) || Date.now()) / 1000);
      const old = C[jid];
      let p = old && old.p ? old.p : '';
      if (!p) { try { p = H.normPh(await H.chatPh(m, s) || ''); } catch {} }
      if (p && !H.okPh(p)) p = '';
      let n = old && old.n ? old.n : '';
      if (!k.fromMe && m.pushName) n = String(m.pushName).replace(/[\t\n\r|"\\{}<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 40);
      if (types.length && (!old || old.t <= t)) { C[jid] = { i: String(k.id), f: k.fromMe ? 1 : 0, t, p, n }; trim(); save(); dirty = true; pubSoon(); }
      // 💾 copy
      const pr = parseMsg(c); if (!pr) return;
      const key = keyOf(p, jid), id = String(k.id);
      const r = { u: id, id, j: jid, f: k.fromMe ? 1 : 0, t, k: pr.k };
      if (pr.x) r.x = pr.x; if (pr.to) r.to = pr.to; if (pr.d) r.d = pr.d; if (pr.fn) r.fn = pr.fn; if (pr.pt) r.pt = 1;
      if (pr.la || pr.lo) { r.la = pr.la; r.lo = pr.lo; }
      if (!k.fromMe && n) r.nm = n;
      if (hist) r.h = 1;
      const ci = pr.ci || null;
      if (ci && ci.stanzaId && ci.quotedMessage) r.q = { id: String(ci.stanzaId), x: snip(ci.quotedMessage), me: ci.participant ? (H.normPh(ci.participant) !== H.normPh(jid) ? 1 : 0) : 0 };
      if (ci && ci.isForwarded) r.fw = 1;
      if (!append(key, r)) return;
      if (pr.th && pr.th.length) { try { const tf = safeId(id) + '_t.jpg'; fs.writeFileSync(path.join(MD, key, tf), Buffer.from(pr.th)); append(key, { k: '_t', to: id, m: tf, u: '_t:' + id }); } catch {} }
      if (pr.med) { if (lazy) qSave(key, id, m); else mqAdd(key, id, pr, m); }   // v2.1: history ki file foran nahi
      if (!hist && !lazy && FG.has(key) && Math.abs(Date.now() / 1000 - t) < 900) foranSoon(key);   // v2.9: ⚡ aate hi hatao
    } catch (e) { log('⚠️ saaf note: ' + e.message); }
  }
  // 📞 WhatsApp call (aayi) — PC ko sirf aane wali calls ka pata chalta hai
  async function callNote(c, s) {
    try {
      if (!c || c.isGroup || !c.id) return;
      const jid = String(c.chatId || c.from || ''); if (!/@(s\.whatsapp\.net|lid)$/.test(jid)) return;
      let p = ''; try { p = H.normPh(await H.pnOf(jid, s) || ''); } catch {}
      if (p && !H.okPh(p)) p = '';
      const key = keyOf(p, jid), t = Math.round((c.date ? new Date(c.date).getTime() : Date.now()) / 1000), st = String(c.status || '');
      if (st === 'offer') append(key, { u: 'call:' + c.id, id: String(c.id), j: jid, f: 0, t, k: 'call', v: c.isVideo ? 1 : 0 });
      else if (['accept', 'reject', 'timeout', 'terminate'].includes(st)) append(key, { u: 'cs:' + c.id + ':' + st, k: '_c', to: String(c.id), st, t });
    } catch (e) { log('⚠️ saaf call: ' + e.message); }
  }
  // 📜 purani chat ka jawab — ON_DEMAND (🧹 hatate waqt mangi) + v2.1: dobara jorne par WhatsApp ki haal ki chats (INITIAL_BOOTSTRAP / RECENT)
  let HW = null;
  const cleanNm = v => String(v || '').replace(/[\t\n\r|"\\{}<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 40);
  async function histChats(ev, s) {
    const NMS = new Map();
    for (const c of (ev && ev.contacts) || []) { const n = cleanNm(c && (c.name || c.notify || c.verifiedName)); if (!n) continue; for (const j of [c.id, c.phoneNumber, c.lid]) if (j) NMS.set(String(j), n); }
    let n = 0;
    for (const ch of (ev && ev.chats) || []) {
      const jid = String((ch && ch.id) || '');
      if (!jid || H.badJid(jid) || !/@(s\.whatsapp\.net|lid)$/.test(jid)) continue;
      const t = numOf(ch.conversationTimestamp || ch.lastMsgTimestamp);
      let p = '';
      if (/@s\.whatsapp\.net$/.test(jid)) p = H.normPh(jid);
      else if (ch.pnJid && /@s\.whatsapp\.net$/.test(String(ch.pnJid))) p = H.normPh(String(ch.pnJid));
      else { try { p = H.normPh(await H.pnOf(jid, s) || ''); } catch {} }
      if (p && !H.okPh(p)) p = '';
      const nm = cleanNm(ch.name || ch.displayName || NMS.get(jid) || (ch.pnJid && NMS.get(String(ch.pnJid))) || (ch.lidJid && NMS.get(String(ch.lidJid))) || '');
      const old = C[jid];
      if (!old) { C[jid] = { i: '', f: 0, t, p, n: nm }; n++; }
      else { if (!old.n && nm) old.n = nm; if (!old.p && p) old.p = p; if (!old.i && t > (old.t || 0)) old.t = t; }
    }
    if (n) { trim(); save(); dirty = true; }
    return n;
  }
  async function hist(ev, s) {
    try {
      const od = H.OD != null && Number(ev && ev.syncType) === Number(H.OD);
      const L = (ev && ev.messages) || []; let hit = 0, nc = 0;
      if (!od) { try { nc = await histChats(ev, s); } catch (e) { log('⚠️ saaf chats: ' + e.message); } }
      for (const m of L) { const j = m && m.key && m.key.remoteJid; if (HW && j && HW.jids.has(j)) hit++; await note(m, s, true, !od); }
      if (HW && hit) { const w = HW; setTimeout(() => w.res(hit), 1500); }
      if (!od && (L.length || nc)) { log(`📜 🧹 WhatsApp ki haal ki chats aayin: ${nc} nayi chat · ${L.length} paigham (qism ${ev.syncType})`); save(); pubSoon(); appSoon(true); }
    } catch (e) { log('⚠️ saaf purani chat: ' + e.message); }
  }
  // 📎 history ki tasveer / file: foran nahi (PC par bojh) — paigham yaad (q.jsonl), hatate waqt PDF se pehle utarti hai
  const qF = key => path.join(MD, key, 'q.jsonl');
  function qSave(key, id, m) {
    try {
      if (!H.BJ || !okKey(key)) return;
      const f = qF(key); let sz = 0; try { sz = fs.statSync(f).size; } catch {}
      if (sz > 8e6) return;
      fs.mkdirSync(path.join(MD, key), { recursive: true });
      fs.appendFileSync(f, JSON.stringify({ id, m: { key: m.key, message: m.message, messageTimestamp: m.messageTimestamp } }, H.BJ.replacer) + '\n');
    } catch (e) { log('⚠️ saaf q: ' + e.message); }
  }
  function qLoad(key) {
    if (!H.BJ) return 0;
    const ids = idsOf(key), out = [], had = new Set();
    try { for (const ln of fs.readFileSync(qF(key), 'utf8').split('\n')) { if (!ln) continue; try { const o = JSON.parse(ln, H.BJ.reviver); if (o && o.id && o.m && o.m.message && !ids.has('_m:' + o.id) && !had.has(o.id)) { had.add(o.id); out.push(o); } } catch {} } } catch {}
    let n = 0;
    for (const o of out.slice(-QMAX)) { const pr = parseMsg(H.norm(o.m.message) || {}); if (pr && pr.med) { mqAdd(key, String(o.id), pr, o.m); n++; } }
    return n;
  }
  function attach(s, live) {
    try {
      s.ev.on('call', arr => { if (live()) for (const c of arr || []) callNote(c, s); });
      s.ev.on('messaging-history.set', ev => { if (live()) hist(ev, s); });
      // 👻 v2.2: malik ne phone par parh liya (read-self) / chat 'parhi hui' (markChatAsRead)
      s.ev.on('messages.update', arr => {
        if (!live()) return;
        for (const u of arr || []) {
          const st = Number(u && u.update && u.update.status);
          if (st >= 2 && u.key && u.key.fromMe === true && u.key.id) { const id = String(u.key.id); if (st > (STS.get(id) || 0)) { STS.set(id, st); if (STS.size > 3000) STS.delete(STS.keys().next().value); if (CV.ids.has(id)) cvTouch(CV.k, id); } continue; }   // v2.3: ✓✓ (v2.4: sirf woh paigham)
          if (!(st >= 4) || !u.key || u.key.fromMe !== false || !u.key.remoteJid) continue;
          RS.n++; RS.at = Date.now();
          ghostRead(String(u.key.remoteJid), numOf(u.update.messageTimestamp), s);   // v2.5: 10 s baad (awaz = suni ke baad)
        }
      });
      // 🎤 v2.5: phone par awaz SUNI (played-self) — Baileys yeh receipt messages.update mein nahi deta (STATUS_MAP mein nahi), is liye khud suno
      try {
        s.ws.on('CB:receipt', node => {
          try {
            if (!live()) return;
            const a = (node && node.attrs) || {};
            { const ty = String(a.type || 'delivery').slice(0, 24); RS.rt = RS.rt || {}; if (!RS.rt[ty]) { RS.rt[ty] = 1; log('🩺 WhatsApp receipt ki qism: ' + ty); } }
            if (a.type !== 'played-self') return;
            const chat = String(a.recipient || a.from || ''); if (!chat || H.badJid(chat) || !/@(s\.whatsapp\.net|lid)$/.test(chat)) return;
            const ids = [a.id]; const l = Array.isArray(node.content) ? node.content[0] : null;
            if (l && Array.isArray(l.content)) for (const it of l.content) if (it && it.tag === 'item' && it.attrs && it.attrs.id) ids.push(it.attrs.id);
            RS.pl = Date.now(); RS.pn = (RS.pn || 0) + 1;
            ghostPlayed(chat, ids.filter(Boolean).map(String), s);
          } catch (e) { log('⚠️ 🎤 suni: ' + e.message); }
        });
      } catch (e) { log('⚠️ 🎤 receipt: ' + e.message); }
      // markChatAsRead: sirf phone ki taza harkat (1-2 chat) — poori list (snapshot / jaanch) ke saikron 'parhi hui' se KABHI nahi
      s.ev.on('chats.update', arr => { if (!live() || !arr || arr.length > 2 || (H.ks && H.ks.busy && H.ks.busy())) return; for (const c of arr) if (c && c.unreadCount === 0 && c.id) { RS.mk = Date.now(); ghostRead(String(c.id), Math.floor(Date.now() / 1000), s); } });
    } catch (e) { log('⚠️ saaf attach: ' + e.message); }
  }

  // Firestore waChatPh/<chaabi> — phone ki list + PC zinda ka nishan
  function lines() {
    const by = new Map();
    for (const [, e] of Object.entries(C)) { if (!e.p) continue; const o = by.get(e.p); if (!o || e.t > o.t) by.set(e.p, { ...e, n: e.n || (o && o.n) || '' }); else if (!o.n && e.n) o.n = e.n; }
    return [...by.values()].sort((a, b) => b.t - a.t).slice(0, SHOW).map(e => `${e.p}\t${e.n || ''}\t${e.t * 1000}`).join('\n');
  }
  function pubSoon() { if (pubT) return; pubT = setTimeout(() => { pubT = null; pub(false).catch(() => {}); }, DEBOUNCE); }
  async function pub(beat) {
    appSoon();
    if (!KEY || !H.open()) return;
    const t = lines(), sig = t;
    if (!beat && sig === lastSig && Date.now() - lastPub < BEAT) return;
    lastSig = sig; lastPub = Date.now(); dirty = false;
    try { await H.within(biz.collection('waChatPh').doc(KEY).set({ t, at: Date.now(), v: VER }), 20000, 'waChatPh'); }
    catch (e) { log('⚠️ waChatPh likha nahi: ' + e.message); }
  }
  // 📱 app ki list: blueAccess/waSaaf (sirf malik parhta hai — blueAccess)
  function rows() {
    const R = new Map();
    for (const [jid, e] of Object.entries(C)) { const k = keyOf(e.p, jid); const o = R.get(k) || { k, p: e.p || '', nm: '', t: 0 }; if (e.n && !o.nm) o.nm = e.n; if (e.t * 1000 > o.t) o.t = e.t * 1000; R.set(k, o); }
    for (const [k, c] of CNT) { if (!c.n) continue; const o = R.get(k) || { k, p: /^\d/.test(k) ? k : '', nm: '', t: 0 }; if (c.nm && !o.nm) o.nm = c.nm; if (c.t > o.t) o.t = c.t; R.set(k, o); }
    return [...R.values()].sort((a, b) => b.t - a.t).slice(0, KEEP).map(o => { const c = CNT.get(o.k) || {}; return [o.k, o.p, o.nm || (ST.arch[o.k] && ST.arch[o.k].nm) || '', o.t, c.n || 0, c.md || 0]; });
  }
  function archRows() { return Object.entries(ST.arch).sort((a, b) => (b[1].at || 0) - (a[1].at || 0)).slice(0, 300).map(([k, a]) => [k, /^\d/.test(k) ? k : '', a.nm || '', a.at || 0, a.n || 1, a.f || '', a.last || '', a.cur || '', a.rd ? 'r' : (a.vf ? 'v' : ''), a.gh || 0, a.cn || 0]); }
  function appSoon(now) { if (appT) { if (!now) return; clearTimeout(appT); } appT = setTimeout(() => { appT = null; appPub().catch(() => {}); }, now ? 300 : DEBOUNCE); }
  async function appPub() {
    const j = JSON.stringify(rows()), ar = JSON.stringify(archRows()), dr = driveRoot() ? 1 : 0, ed = edgeExe() ? 1 : 0, op = H.open() ? 1 : 0;
    let hl = null; try { hl = H.health ? H.health() : null; } catch {}   // v2.1: 🩺 link jura magar paigham nahi
    let ak = null; try { ak = H.ks ? H.ks.health() : null; if (ak) delete ak.at; } catch {}   // v2.2: 🔑 chabiyan
    const cl = ST.cl ? { at: ST.cl.at || 0, coll: ST.cl.coll || '', why: ST.cl.bad || ST.cl.why || '' } : null;   // v2.2: 📞 seekha?
    const rs = { n: RS.n, at: RS.at, mk: RS.mk || 0, pl: RS.pl || 0, pn: RS.pn || 0, w: ghWait(), fw: Object.keys(ST.fw || {}).slice(0, 60) };   // v2.5: 🎤 'suni' ki khabar + 👻 intezar wali chats
    const sig = [j, ar, dr, ed, op, (ST.pend || []).length, JSON.stringify(hl), JSON.stringify(ak), JSON.stringify(cl), RS.n ? 1 : 0, RS.pn ? 1 : 0, JSON.stringify(rs.w), (ST.redo || []).length].join('|');
    if (sig === appSig && Date.now() - (appPub.at || 0) < BEAT) return;
    appSig = sig; appPub.at = Date.now();
    try { await H.within(BA.doc('waSaaf').set({ j, ar, dr, ed, op, hl: hl || null, ak: ak || null, cl, rs, rd: (ST.redo || []).length, hs: NM.hs() ? 1 : 0, pd: (ST.pend || []).length, at: Date.now(), v: VER }, { mergeFields: ['j', 'ar', 'dr', 'ed', 'op', 'hl', 'ak', 'cl', 'rs', 'rd', 'hs', 'pd', 'at', 'v'] }), 20000, 'waSaaf'); }
    catch (e) { log('⚠️ waSaaf likha nahi: ' + e.message); }
  }
  let jbT = null;
  const jbSoon = () => { if (jbT) return; jbT = setTimeout(() => { jbT = null; jbPub(); }, 250); };   // v2.5: qadam ki likhai (ek waqt ek)
  async function jbPub() { if (!JB) return; try { await H.within(BA.doc('waSaaf').set({ jb: JB, at: Date.now() }, { mergeFields: ['jb', 'at'] }), 20000, 'waSaaf jb'); } catch (e) { log('⚠️ waSaaf jb: ' + e.message); } }
  setInterval(() => { if (H.open() && Date.now() - lastPub >= BEAT - 5000) pub(true).catch(() => {}); else appSoon(); }, 60000);
  BA.doc('awazKey').onSnapshot(s => {
    const k = String(((s.exists && s.data()) || {}).k || '').trim();
    if (k && /^[A-Za-z0-9]{24,}$/.test(k)) { if (k !== KEY) { KEY = k; pub(true).catch(() => {}); } } else KEY = '';
  }, e => log('⚠️ awazKey: ' + e.message));

  // ---------- 📄 backup: HTML -> PDF -> Drive ----------
  const cfgLocal = () => { try { return JSON.parse(fs.readFileSync(path.join(H.dir, 'local-config.json'), 'utf8')) || {}; } catch { return {}; } };
  function driveRoot() {   // auto-backup.js wala Drive for Desktop folder
    const c = cfgLocal();
    const cands = [c.driveFolder, path.join(os.homedir(), 'My Drive'), path.join(os.homedir(), 'Google Drive'), 'G:\\My Drive', 'H:\\My Drive', 'I:\\My Drive'].filter(Boolean);
    try { for (const d of fs.readdirSync(os.homedir())) if (/drive/i.test(d)) cands.push(path.join(os.homedir(), d)); } catch {}
    for (const d of cands) { try { if (fs.statSync(d).isDirectory()) return path.join(d, 'Blue Khata Backup', 'WhatsApp chats'); } catch {} }
    return '';
  }
  function edgeExe() {
    const c = cfgLocal().edgePath, pf = process.env['ProgramFiles(x86)'] || 'C:\\Program Files (x86)', pf2 = process.env.ProgramFiles || 'C:\\Program Files', la = process.env.LOCALAPPDATA || '';
    const L = [c, path.join(pf, 'Microsoft', 'Edge', 'Application', 'msedge.exe'), path.join(pf2, 'Microsoft', 'Edge', 'Application', 'msedge.exe'), la && path.join(la, 'Microsoft', 'Edge', 'Application', 'msedge.exe'),
      path.join(pf2, 'Google', 'Chrome', 'Application', 'chrome.exe'), path.join(pf, 'Google', 'Chrome', 'Application', 'chrome.exe'), la && path.join(la, 'Google', 'Chrome', 'Application', 'chrome.exe'),
      '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser'].filter(Boolean);
    for (const p of L) { try { if (fs.statSync(p).isFile()) return p; } catch {} }
    return '';
  }
  function edgePdf(html, out) {
    return new Promise(res => {
      const exe = edgeExe(); if (!exe) return res({ ok: false, why: 'Edge / Chrome nahi mila' });
      try { fs.unlinkSync(out); } catch {}
      const args = ['--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check', '--disable-extensions', '--disable-sync', '--mute-audio',
        '--user-data-dir=' + path.join(ROOT, 'edge'), '--no-pdf-header-footer', '--print-to-pdf-no-header', '--print-to-pdf=' + out, '--allow-file-access-from-files',
        '--run-all-compositor-stages-before-draw', '--virtual-time-budget=20000'];
      if (process.platform !== 'win32' && process.getuid && process.getuid() === 0) args.push('--no-sandbox');
      args.push(pathToFileURL(html).href);
      const ch = execFile(exe, args, { timeout: 180000, windowsHide: true }, err => {
        let sz = 0; try { sz = fs.statSync(out).size; } catch {}
        if (sz > 800) return res({ ok: true, sz });
        res({ ok: false, why: err ? String(err.message || err).slice(0, 120) : 'PDF khali' });
      });
      try { os.setPriority(ch.pid, os.constants.priority.PRIORITY_BELOW_NORMAL); } catch {}
    });
  }
  function copyDir(src, dst) { fs.mkdirSync(dst, { recursive: true }); for (const f of fs.readdirSync(src)) { const a = path.join(src, f), b = path.join(dst, f); if (fs.statSync(a).isDirectory()) copyDir(a, b); else fs.copyFileSync(a, b); } }
  const nmOf = key => { const a = ST.arch[key] || {}; let n = ''; for (const e of Object.values(C)) if (keyOf(e.p, '') === key && e.n) { n = e.n; break; } return n || (CNT.get(key) || {}).nm || a.nm || ''; };
  function folderOf(key, nm) {
    const a = ST.arch[key]; if (a && a.f) return a.f;
    const tail = /^\d/.test(key) ? prettyPh(key) : key;
    const dr = driveRoot();
    try { if (dr) for (const f of fs.readdirSync(dr)) if (f.endsWith(tail)) return f; } catch {}
    try { for (const f of fs.readdirSync(OUT)) if (f.endsWith(tail)) return f; } catch {}
    return fname((fname(nm) ? fname(nm) + ' ' : '') + tail) || tail;
  }
  // records -> WhatsApp jaisa HTML (pre = media ka raasta)
  function fold(recs) {
    const M = new Map(), list = [], late = [];
    for (const r of recs) {
      if (MSGK.includes(r.k)) { if (M.has(r.id)) continue; const o = { ...r, re: [] }; M.set(r.id, o); list.push(o); }
      else late.push(r);
    }
    for (const r of late) {
      const o = M.get(r.to); if (!o) continue;
      if (r.k === '_m') { if (r.m) o.m = r.m; if (r.er) o.er = r.er; }
      else if (r.k === '_t') o.th = r.m;
      else if (r.k === 'x') o.del = 1;
      else if (r.k === 'e') { o.x = r.x; o.ed = 1; }
      else if (r.k === 'r') { if (r.x) o.re.push(r.x); }
      else if (r.k === '_c') { if (r.st === 'accept') o.ac = r.t; else if (r.st === 'terminate') o.end = r.t; else if (r.st === 'reject' || r.st === 'timeout') o.miss = 1; }
    }
    return list.sort((a, b) => a.t - b.t);
  }
  const CSS = `@page{size:A4;margin:11mm 9mm}*{box-sizing:border-box}
body{font-family:'Segoe UI','Segoe UI Emoji','Noto Color Emoji',Arial,sans-serif;font-size:11pt;color:#111;background:#efeae2;margin:0;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.hd{background:#075e54;color:#fff;padding:12px 16px;border-radius:10px;margin-bottom:10px}.hd h1{margin:0;font-size:22pt;line-height:1.2;unicode-bidi:plaintext}
.hd .ph{font-size:13pt;margin-top:2px}.hd .mt{font-size:9.5pt;opacity:.92;margin-top:6px;line-height:1.45}
.nt{font-size:9.5pt;color:#5a4a00;background:#fff4c2;border-radius:8px;padding:6px 10px;margin:6px 0}
.day{text-align:center;margin:12px 0 5px;break-after:avoid}.day span{background:#e1f3fb;color:#334;font-size:9pt;font-weight:600;padding:3px 12px;border-radius:8px}
.m{display:flex;margin:3px 0;break-inside:avoid;page-break-inside:avoid}.m.me{justify-content:flex-end}
.b{max-width:78%;background:#fff;border-radius:9px;padding:5px 9px 3px;box-shadow:0 1px 0 rgba(0,0,0,.13)}.me .b{background:#d9fdd3}
.q{border-left:3px solid #06cf9c;background:rgba(0,0,0,.05);border-radius:5px;padding:3px 7px;margin-bottom:4px;font-size:9.5pt;color:#444;unicode-bidi:plaintext}
.q b{display:block;color:#06855f;font-size:8.5pt}.me .q{border-left-color:#53bdeb}.me .q b{color:#1f7aa8}
.x{white-space:pre-wrap;overflow-wrap:anywhere;unicode-bidi:plaintext}.t{text-align:right;font-size:7.8pt;color:#667;margin-top:2px;white-space:nowrap}
.fw{font-size:8.3pt;color:#888;font-style:italic;margin-bottom:2px}.del{color:#888;font-style:italic}.f{font-size:9.5pt;color:#334}.er{font-size:8.5pt;color:#a33}
img.i{display:block;max-width:100%;max-height:115mm;border-radius:6px;margin-bottom:3px}img.s{display:block;width:30mm}img.th{display:block;max-width:60mm;border-radius:6px;opacity:.9}
.re{font-size:10pt;margin-top:1px}.call{background:#fff;color:#334}.ft{text-align:center;font-size:8pt;color:#778;margin-top:14px}`;
  function build(key, recs, meta, pre) {
    const L = fold(recs), byId = new Map(L.map(o => [o.id, o]));
    const nm = meta.nm, ph = /^\d/.test(key) ? prettyPh(key) : '';
    const first = L.length ? L[0].t * 1000 : 0, last = L.length ? L[L.length - 1].t * 1000 : 0;
    const nImg = L.filter(o => o.k === 'i' && o.m).length, nMed = L.filter(o => o.m && o.k !== 'i').length;
    const media = f => esc(pre + f);
    let h = `<!doctype html><html><head><meta charset="utf-8"><title>${esc(nm || ph)}</title><style>${CSS}</style></head><body>`;
    h += `<div class="hd"><h1 dir="auto">${esc(nm || ph || 'WhatsApp chat')}</h1>${ph && nm ? `<div class="ph">${esc(ph)}</div>` : ''}
      <div class="mt">💬 ${L.length} paigham${nImg ? ` · 📷 ${nImg} tasveer` : ''}${nMed ? ` · 📎 ${nMed} file / awaz / video` : ''}${first ? `<br>📅 ${esc(dayOf(first))} — ${esc(dayOf(last))}` : ''}<br>🧾 Backup: ${esc(dayOf(Date.now()) + ' ' + tmOf(Date.now()))} · Blue Khata PC (malik ka WhatsApp)</div></div>`;
    if (meta.note) h += `<div class="nt">${esc(meta.note)}</div>`;
    let dk = 0;
    for (const o of L) {
      const ms = o.t * 1000, d = dkey(ms);
      if (d !== dk) { dk = d; h += `<div class="day"><span>${esc(dayOf(ms))}</span></div>`; }
      let b = '';
      if (o.fw) b += '<div class="fw">↪ Forward kiya hua</div>';
      if (o.q) { const qo = byId.get(o.q.id), me = qo ? !!qo.f : !!o.q.me; b += `<div class="q"><b>↩ ${me ? 'Aap' : esc(nm || 'Woh')}</b>${esc((qo && (qo.x || ({ i: '📷 Tasveer', a: '🎤 Awaz', v: '🎬 Video', s: '🙂 Sticker', d: '📄 ' + (qo.fn || 'File') })[qo.k])) || o.q.x || '…')}</div>`; }
      if (o.del) b += '<div class="del">🚫 bhejne wale ne hata diya</div>';
      if (o.k === 't') b += `<div class="x" dir="auto">${esc(o.x || '')}</div>`;
      else if (o.k === 'i') b += (o.m ? `<img class="i" src="${media(o.m)}">` : `<div class="f">📷 Tasveer${o.er ? ` <span class="er">(${esc(o.er)})</span>` : ''}</div>`) + (o.x ? `<div class="x" dir="auto">${esc(o.x)}</div>` : '');
      else if (o.k === 's') b += o.m ? `<img class="s" src="${media(o.m)}">` : '<div class="f">🙂 Sticker</div>';
      else if (o.k === 'v') b += (o.th ? `<img class="th" src="${media(o.th)}">` : '') + `<div class="f">🎬 Video${o.d ? ' ' + mmss(o.d) : ''}${o.m ? ` — file: ${esc(o.m)} (isi folder ke 'files' mein)` : (o.er ? ` <span class="er">(${esc(o.er)})</span>` : '')}</div>` + (o.x ? `<div class="x" dir="auto">${esc(o.x)}</div>` : '');
      else if (o.k === 'a') b += `<div class="f">🎤 ${o.pt ? 'Awaz ka paigham' : 'Audio'}${o.d ? ' ' + mmss(o.d) : ''}${o.m ? ` — file: ${esc(o.m)} (isi folder ke 'files' mein)` : (o.er ? ` <span class="er">(${esc(o.er)})</span>` : '')}</div>`;
      else if (o.k === 'd') b += (o.th ? `<img class="th" src="${media(o.th)}">` : '') + `<div class="f">📄 ${esc(o.fn || 'File')}${o.m ? ` — file: ${esc(o.m)}` : (o.er ? ` <span class="er">(${esc(o.er)})</span>` : '')}</div>` + (o.x ? `<div class="x" dir="auto">${esc(o.x)}</div>` : '');
      else if (o.k === 'l') b += `<div class="f">📍 Location ${o.la || o.lo ? esc(o.la.toFixed(5) + ', ' + o.lo.toFixed(5)) : ''}${o.x ? '<br>' + esc(o.x) : ''}</div>`;
      else if (o.k === 'c') b += `<div class="f">👤 Contact: ${esc(o.x || '')}</div>`;
      else if (o.k === 'p') b += `<div class="f">📊 Poll: ${esc(o.x || '')}</div>`;
      else if (o.k === 'call') b += `<div class="f">📞 WhatsApp ${o.v ? 'video' : 'voice'} call aayi${o.miss ? ' — utha nahi' : (o.ac && o.end && o.end > o.ac ? ' — baat ' + mmss(o.end - o.ac) : '')}</div>`;
      else b += `<div class="f">▫️ ${esc(o.x || 'paigham')}</div>`;
      if (o.re && o.re.length) b += `<div class="re">${esc(o.re.slice(-3).join(' '))}</div>`;
      b += `<div class="t">${esc(tmOf(ms))}${o.ed ? ' · badla hua' : ''}</div>`;
      h += `<div class="m${o.f ? ' me' : ''}"><div class="b${o.k === 'call' ? ' call' : ''}">${b}</div></div>`;
    }
    if (!L.length) h += '<div class="nt">Is chat ka koi paigham PC ke paas nahi tha.</div>';
    h += `<div class="ft">Blue Khata · WhatsApp saaf · ${esc(nm || '')} ${esc(ph)}</div></body></html>`;
    return { html: h, first, last, n: L.length };
  }
  // ek chat ka backup: PC (wa-saaf\pdf\<folder>) + Drive. live = 'chalu' (hatayi chat wale ki nayi baat)
  async function backup(key, recs, meta, live, stamp) {
    const nm = meta.nm || nmOf(key), folder = folderOf(key, nm);
    const B = build(key, recs, { nm, note: meta.note }, '');
    if (!B.n) return { ok: true, empty: 1, folder };
    let base = live ? `Chat ${dmy(B.first)} se (chalu)` : `Chat ${dmy(B.first)} se ${dmy(B.last)}`;
    if (!live) {   // v2.2: wohi naam pehle se = purani PDF par likh na jaye (👻 din mein kai dafa)
      const od0 = path.join(OUT, folder), d = pk(Date.now()), hm = `${two(d.getUTCHours())}-${two(d.getUTCMinutes())}-${two(d.getUTCSeconds())}`;
      if (stamp || fs.existsSync(path.join(od0, base + '.pdf')) || fs.existsSync(path.join(od0, base + '.html'))) base += ` (${hm})`;
    }
    const dir = path.join(MD, key), html = path.join(dir, '_chat.html');
    fs.writeFileSync(html, B.html);
    const tmp = path.join(WORK, key + '-' + Date.now() + '.pdf');
    const P = await edgePdf(html, tmp);
    const od = path.join(OUT, folder); fs.mkdirSync(od, { recursive: true });
    const files = fs.readdirSync(dir).filter(f => f !== 'log.jsonl' && f !== '_chat.html' && !/_t\.jpg$/.test(f));
    const fd = path.join(od, base + ' files');
    if (files.length) { fs.mkdirSync(fd, { recursive: true }); for (const f of files) fs.copyFileSync(path.join(dir, f), path.join(fd, f)); }
    let out = '';
    if (P.ok) { out = base + '.pdf'; fs.copyFileSync(tmp, path.join(od, out)); try { fs.unlinkSync(tmp); } catch {} }
    else { out = base + '.html'; const B2 = build(key, recs, { nm, note: meta.note }, encodeURIComponent(base + ' files') + '/'); fs.writeFileSync(path.join(od, out), B2.html); log(`⚠️ 🧹 PDF nahi bani (${P.why}) — HTML backup`); }
    try { fs.unlinkSync(html); } catch {}
    // purana 'chalu' wala hatao (final ban gaya / naya chalu)
    const a = ST.arch[key];
    if (a && a.cur && a.cur !== out) for (const r of [od, driveRoot() && path.join(driveRoot(), folder)].filter(Boolean)) { try { fs.unlinkSync(path.join(r, a.cur)); } catch {} try { fs.rmSync(path.join(r, a.cur.replace(/\.(pdf|html)$/, '') + ' files'), { recursive: true, force: true }); } catch {} }
    // Drive
    const dr = driveRoot(); let drv = 'nahi';
    if (dr) {
      const item = { src: od, dst: path.join(dr, folder), names: [out, files.length ? base + ' files' : ''].filter(Boolean) };
      if (NM.hs()) { ST.pend = (ST.pend || []).filter(p => !(p.src === item.src && p.names.join() === item.names.join())); ST.pend.push(item); drv = 'baad'; }
      else { try { flushOne(item); drv = 'ha'; } catch (e) { ST.pend = (ST.pend || []).concat([item]); drv = 'baad'; log('⚠️ 🧹 Drive copy: ' + e.message); } }
      saveST();
    }
    return { ok: true, pdf: out, pdfOk: P.ok, why: P.ok ? '' : P.why, folder, n: B.n, drv, first: B.first, last: B.last };
  }
  function flushOne(it) { fs.mkdirSync(it.dst, { recursive: true }); for (const n of it.names) { const a = path.join(it.src, n), b = path.join(it.dst, n); if (fs.statSync(a).isDirectory()) copyDir(a, b); else fs.copyFileSync(a, b); } }
  setInterval(() => {
    if (!(ST.pend || []).length || NM.hs() || !driveRoot()) return;
    const keep = [];
    for (const it of ST.pend) { try { flushOne(it); } catch (e) { keep.push(it); } }
    if (keep.length !== ST.pend.length) { log(`☁️ 🧹 Drive copy: ${ST.pend.length - keep.length} ho gayi`); ST.pend = keep; saveST(); appSoon(true); }
  }, 120000);

  // ---------- 🧹 ek chat: purani mangwao -> backup -> hatao ----------
  async function waitOpen(ms) { const end = Date.now() + ms; while (Date.now() < end) { const s = H.sock(); if (s && H.open()) return s; await sleep(3000); } return null; }
  async function jidsOf(key, s) {
    const J = new Set(Object.entries(C).filter(([j, e]) => keyOf(e.p, j) === key).map(([j]) => j));
    for (const r of readRecs(key)) if (r.j) J.add(r.j);
    if (/^\d/.test(key)) {
      const pn = (/^03\d{9}$/.test(key) ? '92' + key.slice(1) : key) + '@s.whatsapp.net'; J.add(pn);
      try { const l = await H.lidOf(pn, s); if (l && /@lid$/.test(l)) J.add(String(l).split(':')[0].replace(/@lid$/, '') + '@lid'); } catch {}
    }
    return [...J].filter(j => /@(s\.whatsapp\.net|lid)$/.test(j));
  }
  function oldestOf(key, jids) {
    let o = null;
    for (const r of readRecs(key)) if (MSGK.includes(r.k) && r.k !== 'call' && r.id && r.j && (!o || r.t < o.t)) o = { jid: r.j, id: r.id, f: r.f, t: r.t };
    if (!o) for (const j of jids) { const e = C[j]; if (e && e.i && (!o || e.t < o.t)) o = { jid: j, id: e.i, f: e.f, t: e.t }; }
    return o;
  }
  async function fetchMore(key, jids, s, op = {}) {   // v2.5: op {rounds, wait} — hatate waqt 1 x 8 s (📜 'phone se purane' pehle jaisa 6 x 25 s)
    if (typeof s.fetchMessageHistory !== 'function') return { n: 0, why: 'is Baileys mein nahi' };
    let got = 0, why = '';
    const RN = Number(op.rounds) || 6, WT = Number(op.wait) || 25000;
    for (let round = 0; round < RN; round++) {
      const o = oldestOf(key, jids); if (!o) { why = 'koi paigham PC ke paas nahi'; break; }
      const before = (CNT.get(key) || {}).n || 0;
      const wait = new Promise(res => { HW = { res, jids: new Set(jids) }; setTimeout(() => res(0), WT); });
      try { await H.within(s.fetchMessageHistory(50, { remoteJid: o.jid, fromMe: !!o.f, id: o.id }, o.t * 1000), Math.min(15000, WT), 'purani chat'); }
      catch (e) { HW = null; why = String((e && e.message) || e).slice(0, 80); break; }
      const hit = await wait; HW = null;
      await sleep(RN > 1 ? 1500 : 400);
      const added = ((CNT.get(key) || {}).n || 0) - before;
      got += Math.max(0, added);
      if (!hit || added <= 0) { if (!got) why = 'phone ne purani chat nahi di'; break; }
    }
    return { n: got, why };
  }
  function lastOf(key, jid, cut) {   // v2.2: cut = sirf us waqt TAK (👻 — baad ka na-parha paigham bache)
    const e = C[jid]; if (e && e.i && (!cut || e.t <= cut)) return [{ key: { remoteJid: jid, fromMe: !!e.f, id: e.i }, messageTimestamp: e.t }];
    let o = null; for (const r of readRecs(key)) if (r.j === jid && r.id && MSGK.includes(r.k) && r.k !== 'call' && (!cut || r.t <= cut) && (!o || r.t >= o.t)) o = r;
    if (o) return [{ key: { remoteJid: jid, fromMe: !!o.f, id: o.id }, messageTimestamp: o.t }];
    return { lastMessageTimestamp: cut || Math.floor(Date.now() / 1000) };   // khali chat (sirf line) — azmaish
  }
  async function saafOne(key, o = {}) {
    if (!okKey(key)) return { st: 'err', why: 'number ghalat' };
    const T0 = Date.now(), step = t => { try { if (o.step) o.step(t); } catch {} };   // v2.5: har qadam app ki line par
    const sec = () => Math.round((Date.now() - T0) / 1000);
    if (!H.open()) step('📲 WhatsApp jurne ka intezar');
    const s = await waitOpen(o.ghost ? 30000 : 180000); if (!s) return { st: 'err', wait: 1, why: 'malik ka WhatsApp PC se juda nahi' };
    // v2.2: 🔑 WhatsApp ki list poori na ho = hukum NAHI (pehle bina jaanch bheja tha — chat phone par nahi hati)
    step('🔑 WhatsApp se jaanch');
    if (H.ks && !o.pdfOnly) { const R = await H.ks.ready('regular_high'); if (!R.ok) return { st: 'err', wait: 1, why: R.why }; }
    const jids = await jidsOf(key, s);
    if (!jids.length && !o.pdfOnly) return { st: 'err', why: 'is number ki chat ka pata nahi' };
    const nm = nmOf(key), cut = Number(o.cut) || 0;
    let F = { n: 0, why: '' }, MDR = { tot: 0, late: 0 };
    // v2.7: 👻 = pehle hatao, phir files + PDF (peeche se). Aam hatana = pehle PDF (pehle jaisa).
    const media = async () => {
      step('📷 is chat ki tasveerein');
      try { MDR = await chatMedia(key, o.ghost ? 15000 : 20000, !o.ghost); } catch (e) { log('⚠️ 🧹 files: ' + e.message); }
      for (let i = MQ.length - 1; i >= 0; i--) if (MQ[i].key === key) { const j = MQ.splice(i, 1)[0]; append(key, { k: '_m', to: j.rid, er: 'waqt kam — file nahi li', u: '_m:' + j.rid }); }
    };
    let all = [], recs = [];
    const c = CNT.get(key) || {};
    const load = () => { all = readRecs(key); recs = cut ? all.filter(r => !MSGK.includes(r.k) || (r.t || 0) <= cut) : all; };
    let bk = { ok: true, empty: 1 };
    const mkPdf = async () => {
      const note = o.ghost ? `👻 Snapchat jaisa — aap ne parha, PC ne foran hataya (${tmOf(Date.now())}).` : F.n ? `📜 Purani chat phone se mangwai — ${F.n} paigham mile.` : (c.n ? `📜 PC is chat ko ${dayOf((recs.find(r => MSGK.includes(r.k)) || { t: Date.now() / 1000 }).t * 1000)} se dekh raha tha; is se pehle ki chat phone se nahi mili (${F.why || '—'}).` : (o.redo ? '🔁 Pehli dafa chat phone par nahi hati thi (chabiyan) — dobara hatai. Purani PDF isi folder mein hai.' : ''));
      step('📄 PDF ban rahi');
      try { bk = await backup(key, recs, { nm, note: note + (MDR.late ? ` ⏱ ${MDR.late} file waqt par nahi aayi — sirf naam.` : '') }, false, !!o.ghost); } catch (e) { return 'backup nahi bana: ' + e.message; }
      return bk.ok ? '' : 'backup nahi bana';
    };
    const gp0 = (ST.gp || {})[key] || 0;
    if (!o.ghost) {
      step('📜 phone se purani chat');
      try { F = await fetchMore(key, jids, s, { rounds: 1, wait: 8000 }); } catch (e) { F.why = e.message; }   // v2.5: 1 x 8 s (pehle 6 x 25 s)
      await media(); load();
      const e1 = await mkPdf(); if (e1) return { st: 'err', why: e1 };
    } else {
      load();
      if (!recs.some(r => MSGK.includes(r.k) && r.k !== 'call') && !jids.some(j => C[j] && C[j].t && C[j].t <= cut)) { if (gp0) { delete ST.gp[key]; saveST(); } return { st: 'ok', n: 0, skip: 1 }; }   // 👻 hatane ko kuch nahi
      if (!o.pdfOnly) { ST.gp = ST.gp || {}; ST.gp[key] = Math.max(gp0, cut || Math.floor(Date.now() / 1000)); saveST(); }   // PDF baqi — PC gire to bhi yaad
    }
    let ok = 0, why = '';
    step('🧹 WhatsApp se hata raha');
    if (!o.pdfOnly) for (const jid of jids) {
      const w = H.ks ? H.ks.watch('regular_high') : null;
      try {
        await H.within(s.chatModify({ delete: true, lastMessages: lastOf(key, jid, cut) }, jid), 25000, 'chat hatana');
        await sleep(1200);
        const r = w ? w.stop() : {};
        if (r.err) { why = `WhatsApp ne hukum nahi mana (${r.err})`; log(`⚠️ 🧹 ${jid.split('@')[1]}: ${why}`); if (H.ks) await H.ks.resetList('regular_high'); continue; }
        ok++;
      } catch (er) { if (w) w.stop(); why = String((er && er.message) || er).slice(0, 120); log(`⚠️ 🧹 ${jid.split('@')[1]}: ${why}`); }
    }
    if (!ok && !o.pdfOnly) { if (o.ghost) { if (gp0) ST.gp[key] = gp0; else delete ST.gp[key]; saveST(); } return { st: 'err', why: why || 'chat nahi hati', pdf: bk.pdf || '' }; }
    const tDel = sec();
    if (o.delOnly) { ST.fw = ST.fw || {}; ST.fw[key] = Math.max(ST.fw[key] || 0, cut); saveST(); log(`🧹 ⚡ ${key}: aate hi hatai ⏱ ${tDel} s — copy PC par (app mein parhne tak)`); return { st: 'ok', n: ok, sec: tDel }; }
    // 📞 is chat wale ki WhatsApp calls (tareeqa seekha ho to)
    let CL = { n: 0, why: '' }; if (!o.pdfOnly) { try { CL = await callDel(key, jids, s); } catch (e) { CL.why = e.message; } }
    // v2.2: hukum ke baad list dobara taza — chabi gum = 'pakka nahi'
    let vf = 1, vwhy = '';
    step('✔️ pakki jaanch');
    if (H.ks && !o.pdfOnly) { const R2 = await H.ks.ready('regular_high'); if (!R2.ok) { vf = 0; vwhy = R2.why; } }
    if (o.ghost) {   // v2.7: chat hat chuki — ab files + PDF. Na bane = PC ki copy wahin, ST.gp mein baqi (retryKick dobara)
      if (!o.pdfOnly) log(`🧹 👻 ${key}: chat hatai ⏱ ${tDel} s — PDF ab ban rahi hai`);
      await media(); load();
      const e2 = await mkPdf();
      if (e2) { if (!vf) { ST.redo = (ST.redo || []).filter(k => k !== key); ST.redo.push(key); saveST(); } appSoon(true); log(`⚠️ 👻 ${key}: PDF baqi — ${e2} (copy PC par mehfooz, khud dobara)`); return { st: vf ? 'ok' : 'err', n: ok, pend: 1, sec: sec(), why: 'chat hat gayi — PDF baqi (PC khud dobara banayega): ' + e2 }; }
      if (ST.gp) delete ST.gp[key];
    }
    // PC ki copy: cut ho to sirf us waqt TAK ki hatao (baad ka na-parha paigham rahe)
    const keep = cut ? all.filter(r => MSGK.includes(r.k) && (r.t || 0) > cut) : [];
    for (const j of jids) if (!cut || !C[j] || (C[j].t || 0) <= cut) delete C[j];
    for (const [j, e] of Object.entries(C)) if (keyOf(e.p, j) === key && (!cut || (e.t || 0) <= cut)) delete C[j];
    save();
    if (keep.length) {
      const kid = new Set(keep.map(r => r.id)), late = all.filter(r => !MSGK.includes(r.k) && r.to && kid.has(r.to)), L2 = keep.concat(late), mf = new Set(late.map(r => r.m).filter(Boolean));
      try { fs.writeFileSync(logF(key), L2.map(r => JSON.stringify(r)).join('\n') + '\n'); for (const f of fs.readdirSync(path.join(MD, key))) if (f !== 'log.jsonl' && !mf.has(f)) { try { fs.rmSync(path.join(MD, key, f), { recursive: true, force: true }); } catch {} } } catch (e) { log('⚠️ 🧹 copy: ' + e.message); }
      IDS.delete(key); CNT.delete(key); recount(key);
    } else { try { fs.rmSync(path.join(MD, key), { recursive: true, force: true }); } catch {} IDS.delete(key); CNT.delete(key); }
    const a = ST.arch[key] || {};
    ST.arch[key] = { f: bk.folder || a.f || '', nm: nm || a.nm || '', n: (a.n || 0) + 1, at: Date.now(), last: bk.pdf || a.last || '', ap: 0, cur: '', vf, rd: vf ? 0 : 1, gh: (a.gh || 0) + (o.ghost ? 1 : 0), cn: (a.cn || 0) + (CL.n || 0) };
    ST.redo = (ST.redo || []).filter(k => k !== key); if (!vf) ST.redo.push(key);
    saveST(); pub(false).catch(() => {}); appSoon(true);
    log(`🧹 ${o.ghost ? '👻 ' : ''}${key}: ${ok}/${jids.length} chat hatai ⏱ ${sec()} s${MDR.tot ? ' (files ' + (MDR.tot - MDR.late) + '/' + MDR.tot + ')' : ''}${vf ? ' ✅ WhatsApp ne qabool kiya' : ' ⚠️ jaanch baqi: ' + vwhy}${cut ? ' (' + tmOf(cut * 1000) + ' tak)' : ''} · 📞 ${CL.n ? CL.n + ' call hatai' : 'calls: ' + (CL.why || 'nahi')} · backup ${bk.empty ? 'khali (koi paigham nahi)' : bk.pdf + ' (' + bk.n + ' paigham, Drive: ' + bk.drv + ')'}`);
    return { st: vf ? 'ok' : 'err', n: ok, pdf: bk.pdf || '', m: bk.n || 0, drv: bk.drv || '', cn: CL.n || 0, cw: CL.why || '', sec: sec(), why: !vf ? 'hukum gaya magar jaanch baqi — ' + vwhy : bk.pdfOk === false ? 'PDF nahi bani — HTML backup' : '' };
  }

  // ---------- 📞 v2.2: WhatsApp CALL hatana — tareeqa phone se seekh kar (Baileys mein nahi) ----------
  const shape = idx => (idx || []).map(x => /@/.test(x) ? '<jid>' : String(x).length > 24 ? String(x).slice(0, 8) + '…' : x).join(', ');
  function mkTpl(idx, av) {
    let lid = av && /@lid$/.test(String(av.peerJid || '')) ? 1 : 0, why = '', jj = 0;
    const out = idx.map((x, i) => {
      if (i === 0) return x;
      if (/@(s\.whatsapp\.net|lid)$/.test(x)) { jj = 1; if (/@lid$/.test(x)) lid = 1; return '{j}'; }
      if (/^(0|1|true|false)$/.test(x)) return '{in:' + x + '}';
      if (/^[0-9A-Fa-f]{16,}$/.test(x)) { why = 'har call ka apna number chahiye — abhi nahi'; return '{id}'; }
      return x;
    });
    return jj ? { idx: out, lid, why } : null;
  }
  function learn(u) {
    const v = u.val || {}, ks = Object.keys(v).filter(k => k !== 'timestamp'), a0 = String((u.idx || [])[0] || '');
    if (!ks.some(k => /call/i.test(k)) && !/call/i.test(a0)) return;
    const act = ks.find(k => /call/i.test(k)) || '';
    if (!/delete/i.test(act) && !/delete/i.test(a0)) { if (!ST.clSeen) { ST.clSeen = 1; saveST(); log(`📞 🧹 WhatsApp ki call ki maloomat aayi (${act || a0}) — hatane ka tareeqa abhi nahi`); } return; }
    if (!u.name) { log(`📞 🧹 call hatane ka kaam dikha (${a0}) magar kis list mein — pakka nahi; agli dafa`); return; }
    const t = mkTpl(u.idx || [], act ? v[act] : null);
    if (!t) { log('📞 🧹 call hatane ka index samajh nahi aaya: [' + shape(u.idx) + ']'); return; }
    const was = ST.cl;
    if (was && was.coll === u.name && JSON.stringify(was.idx) === JSON.stringify(t.idx) && !was.bad) return;
    ST.cl = { coll: u.name, idx: t.idx, act: act || a0, ver: u.ver || 0, lid: t.lid, at: Date.now(), why: t.why || '' };
    saveST(); appSoon(true);
    log(`📞 🧹 WhatsApp call hatane ka tareeqa seekh liya: list ${u.name} · [${shape(t.idx)}] · v${u.ver || 0}${t.why ? ' · ' + t.why : ''}`);
  }
  if (H.ks) H.ks.onUnknown(u => { try { learn(u); } catch (e) { log('⚠️ 📞 seekhna: ' + e.message); } });
  async function callDel(key, jids, s) {
    const L = ST.cl;
    if (!L) return { n: 0, why: 'tareeqa abhi seekha nahi' };
    if (L.bad || L.why) return { n: 0, why: L.bad || L.why };
    if (!H.ks || typeof s.appPatch !== 'function') return { n: 0, why: 'is Baileys mein nahi' };
    const tj = jids.filter(j => L.lid ? /@lid$/.test(j) : /@s\.whatsapp\.net$/.test(j));
    if (!tj.length) return { n: 0, why: 'is contact ka ' + (L.lid ? 'LID' : 'number') + ' nahi mila' };
    const R = await H.ks.ready(L.coll); if (!R.ok) return { n: 0, why: R.why };
    const hasIn = L.idx.some(x => /^\{in:/.test(x));
    let n = 0, why = '';
    for (const j of tj) for (const inc of (hasIn ? [true, false] : [null])) {
      const idx = L.idx.map(x => x === '{j}' ? j : /^\{in:(0|1)\}$/.test(x) ? (inc ? '1' : '0') : /^\{in:(true|false)\}$/.test(x) ? String(!!inc) : x);
      const av = { peerJid: j }; if (inc != null) av.isIncoming = inc;
      const w = H.ks.watch(L.coll);
      try {
        await H.within(s.appPatch({ type: L.coll, index: idx, syncAction: { timestamp: Date.now(), [L.act]: av }, apiVersion: L.ver || 0, operation: H.SET || 0 }), 25000, 'call hatana');
        await sleep(1000);
        const r = w.stop();
        if (r.err) { why = 'WhatsApp ne nahi mana (' + r.err + ')'; L.bad = why; saveST(); appSoon(true); await H.ks.resetList(L.coll); log('⚠️ 📞 ' + why + ' — call hatana band'); return { n, why }; }
        n++;
      } catch (e) { w.stop(); why = String((e && e.message) || e).slice(0, 100); }
    }
    return { n, why };
  }

  // ---------- 👻 v2.2: Snapchat jaisa — parhte hi chat hate ----------
  let GH = new Set(), FG = new Set();
  const GR = new Map(), RS = { n: 0, at: 0, mk: 0 };
  BA.doc('waSaafGh').onSnapshot(sn => { const g = ((sn.exists && sn.data()) || {}).g; const f = ((sn.exists && sn.data()) || {}).f; FG = new Set((Array.isArray(f) ? f : []).map(String).filter(okKey)); GH = new Set((Array.isArray(g) ? g : []).map(String).filter(okKey).concat([...FG])); log(`👻 Snapchat wale: ${GH.size} (⚡ foran ${FG.size})`); for (const k of Object.keys(ST.fw || {})) if (!FG.has(k)) { delete ST.fw[k]; saveST(); } }, e => log('⚠️ waSaafGh: ' + e.message));
  async function keyOfJid(jid, s) {
    const e = C[jid]; if (e && e.p) return keyOf(e.p, jid);
    let p = ''; if (/@s\.whatsapp\.net$/.test(jid)) p = H.normPh(jid); else { try { p = H.normPh(await H.pnOf(jid, s) || ''); } catch {} }
    if (p && !H.okPh(p)) p = '';
    return keyOf(p, jid);
  }
  // v2.5: kab hategi — likhai / tasveer parhne ke 10 s baad · 🎤 aaya awaz ka paigham SUNNE ke baad (lambai + 3 s) · 'suni' na aaye = parhne ke 3 min baad
  const GH_TXT = 1000, GH_PLAY = 1000, GH_WAIT = 180000, GH_NOPL = 10000, GH_DEF = 20000;   // v2.8: GH_NOPL = 'suni' ki khabar ke baghair awaz ki lambai ke baad · GH_DEF = lambai maloom na ho   // v2.7: 10 s / 3 s -> 1 s (malik: 'foran')
  const PL = new Map();   // awaz paigham id -> kab suna (ms)
  const plMark = (id, ms) => { PL.set(String(id), ms); if (PL.size > 3000) PL.delete(PL.keys().next().value); };
  function ghWait() { const out = []; for (const [k, g] of GR) if (g.due) out.push([k, g.due, g.wv || 0, g.q ? 1 : 0]); return out.slice(0, 30); }
  async function ghostRead(jid, tSec, s) {
    try {
      if (!GH.size || !jid || H.badJid(jid) || !/@(s\.whatsapp\.net|lid)$/.test(jid)) return;
      const key = await keyOfJid(jid, s); ghostMark(key, tSec);
    } catch (e) { log('⚠️ 👻 ' + e.message); }
  }
  // v2.6: parha (phone par YA Blue Khata ki khuli chat mein) -> 10 s baad hatao
  function ghostMark(key, tSec, how) {
    if (!key || !GH.has(key) || FG.has(key)) return false;   // v2.11: ⚡ wali chat parhne par nahi hat-ti — Blue Khata mein rehti hai (chip se hate)
    const g = GR.get(key) || { cut: 0 };
    g.cut = Math.max(g.cut, tSec || Math.floor(Date.now() / 1000)); g.rd = Date.now(); GR.set(key, g);
    if (how) log(`👻 ${key}: ${how}`);
    ghostSoon(key); return true;
  }
  async function ghostPlayed(chat, ids, s) {
    try {
      const now = Date.now(); for (const id of ids) plMark(id, now);
      if (!GH.size) return;
      const key = await keyOfJid(chat, s); if (!GH.has(key) || FG.has(key)) return;
      const hit = readRecs(key).filter(r => r.k === 'a' && !r.f && ids.includes(String(r.id)));
      if (!hit.length && !GR.has(key)) return;
      const g = GR.get(key) || { cut: 0, rd: now };
      for (const r of hit) g.cut = Math.max(g.cut, r.t || 0);   // suna hua paigham parhne ke baad aaya ho sakta hai
      GR.set(key, g); log(`🎤 👻 ${key}: awaz suni (${hit.length || ids.length})`);
      ghostSoon(key);
    } catch (e) { log('⚠️ 👻 🎤 ' + e.message); }
  }
  // v2.9: ⚡ Foran ghayab — paigham aate hi (2.5 s, kai ek saath = ek dafa) chat WhatsApp se hatao; copy PC par, PDF tab jab app mein parha jaye
  const FT = new Map();
  function foranSoon(key) { clearTimeout(FT.get(key)); FT.set(key, setTimeout(() => { FT.delete(key); foranGo(key, 0); }, 500)); }
  function foranGo(key, n) {
    if (!FG.has(key)) return;
    const g = GR.get(key); if (g && g.q) { FT.set(key, setTimeout(() => { FT.delete(key); foranGo(key, n); }, 4000)); return; }
    enqF(async () => {
      const cut = Math.floor(Date.now() / 1000);
      let r; try { r = await saafOne(key, { ghost: true, cut, delOnly: true }); } catch (e) { r = { st: 'err', why: e.message }; }
      if (r.st !== 'ok') { log(`⚠️ ⚡ ${key}: ${r.why || 'nahi hati'}`); if (n < 5 && !FT.has(key)) FT.set(key, setTimeout(() => { FT.delete(key); foranGo(key, n + 1); }, r.wait ? 60000 : 20000)); }
      appSoon(true);
    });
  }
  // v2.13: ⚡ jaanch — PC band / restart ke dauran aaya paigham (note() sirf 'abhi aaya' dekhta hai) bhi hate: pichhli dafa hatane ke baad 24 ghante ka naya paigham = chat hatao
  const FSW = new Map();
  function foranSweep() {
    try {
      if (!H.open()) return;
      const now = Math.floor(Date.now() / 1000);
      for (const key of FG) {
        if (FT.has(key) || (GR.get(key) || {}).q) continue;
        const fw = (ST.fw || {})[key] || 0; let last = 0;
        for (const x of readRecs(key)) if (MSGK.includes(x.k) && (x.t || 0) > last) last = x.t || 0;
        if (!last || last <= fw + 5 || now - last > 86400 || now - last < 3) continue;
        const sg = key + ':' + last, n = FSW.get(sg) || 0; if (n >= 5) continue;
        FSW.set(sg, n + 1); if (FSW.size > 400) FSW.clear();
        log('🧹 ⚡ ' + key.slice(0, 4) + 'xxxx: reh gaya paigham mila (PC band / restart ke dauran) — ab hata raha hai');
        foranGo(key, 0);
      }
    } catch (e) { log('⚠️ ⚡ jaanch: ' + e.message); }
  }
  setInterval(foranSweep, 60000); setTimeout(foranSweep, 45000);
  function ghostSoon(key) { const g = GR.get(key); if (!g) return; clearTimeout(g.pt); g.pt = setTimeout(() => ghostPlan(key), 300); }   // ek receipt mein kai paigham = ek hisaab
  function ghostPlan(key) {
    const g = GR.get(key); if (!g || g.q) return;
    const now = Date.now(), rd = g.rd || now;
    let due = rd + GH_TXT, wv = 0, wd = 0;
    for (const r of readRecs(key)) {
      if (r.k !== 'a' || r.f || !r.id || (r.t || 0) > g.cut) continue;
      const p = PL.get(String(r.id));
      if (p) due = Math.max(due, p + (Number(r.d) || 0) * 1000 + GH_PLAY); else { wv++; wd += (Number(r.d) || 0) * 1000 || GH_DEF; }
    }
    if (wv) due = Math.max(due, rd + Math.min(GH_WAIT, wd + GH_NOPL));   // v2.8: na-suni awazon ki kul lambai + 10 s (3 min se zyada kabhi nahi)
    g.due = due; g.wv = wv;
    clearTimeout(g.tm); g.tm = setTimeout(() => ghostGo(key), Math.max(500, due - now));
    appSoon(true);
  }
  function ghostGo(key) {
    const g = GR.get(key); if (!g || g.q) return;
    g.q = 1; appSoon(true);
    enq(async () => {
      const cut = g.cut;
      const fw = (ST.fw || {})[key] || 0, po = !!fw && !readRecs(key).some(x => MSGK.includes(x.k) && (x.t || 0) > fw && (x.t || 0) <= cut);   // v2.9: ⚡ pehle hi hat chuki = sirf PDF
      let r; try { r = await saafOne(key, { ghost: true, cut, pdfOnly: po }); } catch (e) { r = { st: 'err', why: e.message }; }
      if (r.st === 'ok' && ST.fw && ST.fw[key]) { delete ST.fw[key]; saveST(); }
      g.q = 0;
      if (r.st === 'ok' || !r.wait) {
        if (r.st !== 'ok') log(`⚠️ 👻 ${key}: ${r.why || 'nahi hui'}`);
        if (g.cut > cut) { g.rd = Math.max(g.rd || 0, Date.now() - GH_TXT); ghostPlan(key); } else if (GR.get(key) === g) { GR.delete(key); appSoon(true); }
      } else { g.due = 0; appSoon(true); if (!g.wn) { g.wn = 1; log(`⏳ 👻 ${key}: abhi nahi — ${r.why} (chabi aate hi khud)`); } }
    });
  }
  // 🔁 pehle bina jaanch 'hati' likhi chats (ST.redo) + ruke 👻 — chabiyan theek hote hi
  if (!ST.v22) { ST.v22 = Date.now(); ST.redo = Object.entries(ST.arch).filter(([, a]) => (a.at || 0) > Date.parse('2026-12-10T19:00:00Z') && !a.vf).map(([k]) => k); for (const k of ST.redo) ST.arch[k].rd = 1; saveST(); if (ST.redo.length) log(`🔁 🧹 ${ST.redo.length} chat pehle phone par nahi hati thi — chabiyan theek hote hi dobara`); }
  const GPN = new Map();
  function retryKick() {
    if (Q.busy || !H.open()) return;
    for (const [k, g] of GR) if (!g.q && g.wn) { g.wn = 0; ghostGo(k); }
    // v2.7: 👻 hatai chat jis ki PDF reh gayi (PC band / net) — ab banao
    const P = Object.keys(ST.gp || {}).filter(k => !(GR.get(k) || {}).q && (GPN.get(k) || 0) < 6 && !(ST.fw || {})[k]);
    if (P.length) enq(async () => {
      for (const k of P) {
        const cut = (ST.gp || {})[k]; if (!cut) continue;
        let r; try { r = await saafOne(k, { ghost: true, cut, pdfOnly: 1 }); } catch (e) { r = { st: 'err', why: e.message }; }
        if (r.st === 'ok' && !r.pend) { GPN.delete(k); log(`📄 👻 ${k}: baqi PDF ${r.skip ? 'ki zaroorat nahi' : 'ban gayi ✅'}`); continue; }
        GPN.set(k, (GPN.get(k) || 0) + 1); log(`⏳ 📄 👻 ${k}: PDF abhi nahi — ${r.why || ''}`); if (r.wait) break;
      }
    });
    const L = (ST.redo || []).slice(); if (!L.length) return;
    enq(async () => {
      for (const k of L) {
        let r; try { r = await saafOne(k, { redo: 1 }); } catch (e) { r = { st: 'err', why: e.message }; }
        if (r.st === 'ok') { log(`🔁 🧹 ${k}: dobara hatai ✅`); continue; }
        if (r.wait) { log(`⏳ 🔁 ${k}: abhi nahi — ${r.why}`); break; }
        ST.redo = (ST.redo || []).filter(x => x !== k); if (ST.arch[k]) ST.arch[k].rd = 0; saveST(); appSoon(true); log(`⚠️ 🔁 ${k}: ${r.why || 'nahi hui'} — dobara nahi`);
      }
    });
  }
  if (H.ks) H.ks.onKeys(() => { appSoon(true); setTimeout(retryKick, 8000); });
  setInterval(retryKick, 10 * 60000);
  setTimeout(retryKick, 90000);
  // 📂 hatayi chat wale ki nayi baat — usi folder mein khud (har 10 min, ek ek kar ke)
  setInterval(async () => {
    try {
      if (Q.busy) return;
      for (const [key, a] of Object.entries(ST.arch)) {
        const c = CNT.get(key); if (!c || !c.n || !c.t) continue;
        if (c.t <= (a.ap || 0) || Date.now() - c.t < 10 * 60000) continue;
        const bk = await backup(key, readRecs(key), { nm: nmOf(key) || a.nm, note: `🔁 ${a.nm || key} ki chat ${dayOf(a.at)} ko hatai gayi thi — yeh us ke baad ki nayi baat hai (khud).` }, true);
        a.ap = Date.now(); if (bk.pdf) a.cur = bk.pdf; saveST(); appSoon(true);
        log(`🔁 🧹 ${key}: nayi baat usi folder mein (${bk.pdf || 'khali'})`);
        break;
      }
    } catch (e) { log('⚠️ 🧹 chalu backup: ' + e.message); }
  }, 10 * 60000);

  // ---------- 🧹 hukum: app (waSaafJob) + phone (waDel) — ek qatar ----------
  const Q = { p: Promise.resolve(), busy: 0 };
  const FP = [];
  const drainF = async () => { while (FP.length) { const f = FP.shift(); try { await f(); } catch (e) { log('⚠️ ⚡ kaam: ' + e.message); } } };
  const enq = fn => { Q.busy++; Q.p = Q.p.then(async () => { await drainF(); return fn(); }).catch(e => log('⚠️ 🧹 kaam: ' + e.message)).finally(() => { Q.busy--; }); return Q.p; };
  // v2.10: ⚡ Foran ghayab line mein sab se aage — chalta kaam poora hote hi, baqi qatar se pehle
  const enqF = fn => { FP.push(fn); return enq(async () => {}); };
  BA.doc('waSaafJob').onSnapshot(snap => {
    const d = (snap.exists && snap.data()) || {}, id = String(d.id || '');
    if (d.st !== 'new' || !id || (ST.jobs || []).includes(id)) return;
    ST.jobs = (ST.jobs || []).concat([id]).slice(-60); saveST();
    if (d.a === 'pub') { snap.ref.set({ st: 'done', done: Date.now() }, { merge: true }).catch(() => {}); appSig = ''; appSoon(true); return; }
    const ps = (Array.isArray(d.ps) ? d.ps : []).map(String).filter(okKey).slice(0, 50);
    const fwA = d.a === 'fw';   // v2.11: ⚡ chat 'Yahan se bhi hatao' = sirf PDF + PC ki copy saaf (WhatsApp se pehle hi hat chuki)
    enq(async () => {
      JB = { id, st: 'wk', at: Date.now(), n: ps.length, r: {} };
      for (const k of ps) JB.r[k] = ['q'];
      await snap.ref.set({ st: 'wk', pk: Date.now() }, { merge: true }).catch(() => {});
      await jbPub();
      for (const k of ps) {
        JB.r[k] = ['wk', '']; await jbPub();
        let r; try { r = await saafOne(k, fwA ? { ghost: true, cut: Math.floor(Date.now() / 1000), pdfOnly: 1 } : { step: t => { if (JB && JB.r[k] && JB.r[k][0] === 'wk') { JB.r[k] = ['wk', t]; jbSoon(); } } }); } catch (e) { r = { st: 'err', why: e.message }; }
        if (fwA && r.st === 'ok' && ST.fw && ST.fw[k]) { delete ST.fw[k]; saveST(); }
        JB.r[k] = [r.st, String(r.why || '').slice(0, 140), String(r.pdf || ''), r.m || 0, r.drv || '', r.cn || 0, String(r.cw || '').slice(0, 80), r.sec || 0];
        await jbPub();
      }
      JB.st = 'ok'; JB.done = Date.now(); await jbPub();
      await snap.ref.set({ st: 'done', done: Date.now() }, { merge: true }).catch(() => {});
    });
  }, e => log('⚠️ waSaafJob: ' + e.message));

  const seen = new Set(), DEL = biz.collection('waDel');
  async function answer(ref, d) { try { await H.within(ref.set({ ...d, k: H.FieldValue.delete(), done: Date.now() }, { merge: true }), 20000, 'waDel jawab'); } catch (e) { log('⚠️ waDel jawab: ' + e.message); } }
  async function doDel(doc) {
    const d = doc.data() || {}, ref = doc.ref;
    const made = doc.createTime ? doc.createTime.toMillis() : Number(d.at) || 0;
    if (!KEY || String(d.k || '') !== KEY) { await answer(ref, { st: 'err', why: 'chaabi nahi mili' }); return; }
    if (Date.now() - made > FRESH) { await answer(ref, { st: 'old', why: 'hukum 18 ghante purana' }); return; }
    const want = H.normPh(String(d.ph || ''));
    if (!want || !okKey(want)) { await answer(ref, { st: 'err', why: 'number ghalat' }); return; }
    try { await H.within(ref.set({ st: 'wk', pk: Date.now() }, { merge: true }), 20000, 'waDel wk'); } catch {}
    let r; try { r = await saafOne(want); } catch (e) { r = { st: 'err', why: e.message }; }
    await answer(ref, { st: r.st, why: String(r.why || '').slice(0, 140), pdf: String(r.pdf || ''), n: r.n || 0 });
  }
  DEL.where('st', '==', 'new').onSnapshot(snap => {
    for (const ch of snap.docChanges()) {
      if (ch.type === 'removed' || seen.has(ch.doc.id)) continue;
      seen.add(ch.doc.id); if (seen.size > 500) seen.delete(seen.values().next().value);
      const doc = ch.doc; enq(() => doDel(doc));
    }
  }, e => log('⚠️ waDel: ' + e.message));

  // ---------- 💬 v2.3 / v2.4: app mein chat dekhna + jawab (malik ka apna WhatsApp) ----------
  // Sab blueAccess mein (sirf malik). Chat sirf khulne par Firestore mein, band / 20 min chup = mit jati hai. AI nahi.
  // v2.4: ⚡ chhota pehla load (40 + chhote namoone) · 🆕 nayi baat / ✓✓ = waSaafChN (sirf badle paigham, 0.15 s) · 🖼 HD tasveer alag docs wsi-<id>
  //       · 📥 list khuli (Cv.lo) = upar ki 15 chats pehle se wsp-<key> (sirf likhai) · list band / 20 min chup = sab mita (wsx 1 se dhoond kar bhi)
  const CVD = BA.doc('waSaafCv'), CHD = BA.doc('waSaafCh'), CHN = BA.doc('waSaafChN'), MFD = BA.doc('waSaafMf'), TXD = BA.doc('waSaafTx');
  const CV_MAX = 400, CV_BYTES = 880000, TH_BUDGET = 150000, TH_ONE = 12000, CV_STALE = 20 * 60000, TX_FRESH = 5 * 60000, MF_MAX = 900 * 1024, MF_PART = 700 * 1024, MF_BIG = 12 * 1048576;
  const PRE_N = 15, PRE_M = 30, PRE_X = 800, PRE_BYTES = 120000, PRE_DEB = 2500, TAIL_DEB = 150, IMG_N = 8, AUD_N = 10, AUD_MAX = 400 * 1024, IMG_SESS = 80, IMG_SESS_B = 30 * 1048576;
  const LBL = { i: '📷 Tasveer', s: '🙂 Sticker', v: '🎬 Video', a: '🎤 Awaz', d: '📄 File', l: '📍 Location', c: '👤 Contact', p: '📊 Poll', call: '📞 Call' };
  const MT = { jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', gif: 'image/gif', ogg: 'audio/ogg', mp3: 'audio/mpeg', m4a: 'audio/mp4', amr: 'audio/amr', mp4: 'video/mp4', '3gp': 'video/3gpp', pdf: 'application/pdf' };
  const FNOK = m => /^[A-Za-z0-9_-]{1,64}\.[A-Za-z0-9]{1,6}$/.test(String(m || '')) && path.basename(m) === m;
  const PRE = { on: false, done: new Map(), dirty: new Set(), T: null, full: true, run: null };   // key -> sig (jo likha)
  const IMG = { done: new Map(), q: [], run: false, b: 0, n: 0 };   // paigham id -> doc id ('' = bari / nahi)
  // ek paigham -> app ki shakal (namoona _th baad mein)
  function vOf(key, o, byId, xmax) {
    const v = { i: String(o.id || ''), f: o.f ? 1 : 0, t: Number(o.t) || 0, k: o.k };
    if (o.x) v.x = String(o.x).slice(0, xmax);
    if (o.q) { const qo = byId.get(o.q.id); v.q = { me: qo ? (qo.f ? 1 : 0) : (o.q.me ? 1 : 0), x: String((qo && (qo.x || (qo.k === 'd' ? '📄 ' + (qo.fn || 'File') : LBL[qo.k]))) || o.q.x || '…').slice(0, 140) }; }
    if (o.fw) v.fw = 1; if (o.del) v.del = 1; if (o.ed) v.ed = 1;
    if (o.re && o.re.length) v.re = o.re.slice(-3).join(' ');
    if (o.d) v.d = o.d; if (o.fn) v.fn = String(o.fn).slice(0, 120); if (o.pt) v.pt = 1;
    if (o.la || o.lo) { v.la = Number(o.la) || 0; v.lo = Number(o.lo) || 0; }
    if (o.m) v.m = o.m; else if (o.er) v.er = String(o.er).slice(0, 80);
    if (o.k === 'call') { v.v = o.v ? 1 : 0; if (o.miss) v.ms = 1; else if (o.ac && o.end && o.end > o.ac) v.bt = o.end - o.ac; }
    if ((o.k === 'i' || o.k === 's') && o.m && FNOK(o.m)) { try { v.z = fs.statSync(path.join(MD, key, o.m)).size; } catch {} }   // v2.4: HD aayegi? (900 KB tak)
    const st = o.f ? STS.get(v.i) : 0; if (st) v.s = st;
    v._th = o.th || (o.k === 's' && o.m ? o.m : '');
    return v;
  }
  // chhota namoona (tasveer / video / file ka _t · sticker ka webp) — naye paigham pehle
  function thFill(key, out, budget) {
    for (let i = out.length - 1; i >= 0; i--) {
      const v = out[i], f = v._th; delete v._th;
      if (!f || budget <= 0 || !/^[A-Za-z0-9_-]{1,64}\.(jpg|webp)$/.test(f)) continue;
      try { const b = fs.readFileSync(path.join(MD, key, f)); if (b.length > TH_ONE) continue; const s64 = b.toString('base64'); if (s64.length > budget) continue; budget -= s64.length; v.th = s64; if (/\.webp$/.test(f)) v.tt = 'w'; } catch {}
    }
    return out;
  }
  function cvView(key, n) {
    const L = fold(readRecs(key)), byId = new Map(L.map(o => [o.id, o]));
    const sl = L.slice(-Math.max(1, Math.min(n || 40, CV_MAX)));
    const out = thFill(key, sl.map(o => vOf(key, o, byId, 3000)), TH_BUDGET);
    let o2 = out, j = JSON.stringify(o2);
    while (o2.length > 10 && Buffer.byteLength(j) > CV_BYTES) { o2 = o2.slice(10); j = JSON.stringify(o2); }
    return { j, tot: L.length, sh: o2.length, ids: o2.map(v => v.i), L: sl.slice(-o2.length) };
  }
  function cvSoon(ms) { if (!CV.k) return; if (CV.T) { if (ms) return; clearTimeout(CV.T); } CV.T = setTimeout(() => { CV.T = null; cvPub().catch(e => log('⚠️ 💬 chat bheji nahi: ' + e.message)); }, ms || 0); }
  async function cvPub() {
    const key = CV.k; if (!key) return;
    const V = cvView(key, CV.n), op = H.open() ? 1 : 0;
    const sig = [key, V.j, op, CV.ow, V.tot].join('|');
    CV.ids = new Set(V.ids); CV.op = op;
    if (sig !== CV.sig) {
      await H.within(CHD.set({ k: key, j: V.j, tot: V.tot, sh: V.sh, op, ow: CV.ow || '', nm: nmOf(key) || '', at: Date.now(), v: VER }), 25000, 'chat bhejna');
      if (CV.k === key) CV.sig = sig;
    }
    if (CV.k === key) imgPlan(key, V.L);
  }
  // 🆕 v2.4: nayi baat / ✓✓ / tasveer utri — sirf woh paigham (chhoti file), poori chat 20 s baad
  function cvTouch(key, id) { if (!key || CV.k !== key || !id) return; CV.dirty.add(String(id)); if (!CV.tT) CV.tT = setTimeout(() => { CV.tT = null; cvTail().catch(e => log('⚠️ 💬 nayi baat: ' + e.message)); }, TAIL_DEB); }
  async function cvTail() {
    const key = CV.k; if (!key || !CV.dirty.size) return;
    const ids = CV.dirty; CV.dirty = new Set();
    if (!CV.sig) { cvSoon(0); return; }   // poori chat abhi gayi hi nahi — wohi sab le jayegi
    const L = fold(readRecs(key)), byId = new Map(L.map(o => [o.id, o])), got = [];
    for (const id of ids) { const o = byId.get(id); if (o) got.push(o); }
    if (!got.length) return;
    got.sort((a, b) => a.t - b.t);
    const out = thFill(key, got.slice(-20).map(o => vOf(key, o, byId, 3000)), 60000);
    CV.tn = (CV.tn || 0) + 1;
    await H.within(CHN.set({ k: key, j: JSON.stringify(out), tot: L.length, op: H.open() ? 1 : 0, at: Date.now(), n: CV.tn, v: VER }), 15000, 'nayi baat');
    if (CV.k !== key) return;
    for (const v of out) CV.ids.add(v.i);
    imgPlan(key, got);
    cvSoon(30000);
  }
  // 🖼 v2.4: HD tasveer / sticker — khuli chat ki naye pehle, ek ek kar ke (har ek 900 KB tak), session mein 80 / 30 MB tak
  function imgPlan(key, L) {
    if (CV.k !== key) return;
    const have = new Set(IMG.q.map(j => j.id)), au = [], im = [];
    for (let i = L.length - 1; i >= 0 && (im.length < IMG_N || au.length < AUD_N); i--) {
      const o = L[i]; if (!o || !o.m || IMG.done.has(String(o.id)) || have.has(String(o.id))) continue;
      if (o.k === 'a') { if (au.length < AUD_N) au.push({ key, id: String(o.id), m: o.m, a: 1 }); }   // v2.15: awaz pehle — dabate hi chale
      else if ((o.k === 'i' || o.k === 's') && im.length < IMG_N) im.push({ key, id: String(o.id), m: o.m });
    }
    if (!au.length && !im.length) return;
    IMG.q = au.concat(IMG.q, im);
    imgRun();
  }
  async function imgRun() {
    if (IMG.run) return; IMG.run = true;
    try {
      while (IMG.q.length) {
        const j = IMG.q.shift();
        if (CV.k !== j.key || IMG.done.has(j.id)) continue;
        for (let w = 0; (TXB > 0 || MFB > 0) && w < 200; w++) await sleep(300);   // v2.15: jawab / dabai file pehle, HD baad mein (60 s tak)
        if (CV.k !== j.key || IMG.done.has(j.id)) continue;
        if (IMG.n >= IMG_SESS || IMG.b >= IMG_SESS_B) { IMG.q = []; break; }
        const did = 'wsi-' + safeId(j.id);
        if (!FNOK(j.m) || did === 'wsi-') { IMG.done.set(j.id, ''); continue; }
        const f = path.join(MD, j.key, j.m); let sz = 0; try { sz = fs.statSync(f).size; } catch { continue; }
        if (!sz || sz > (j.a ? AUD_MAX : MF_MAX)) { IMG.done.set(j.id, ''); continue; }
        const ext = (j.m.split('.').pop() || '').toLowerCase();
        IMG.done.set(j.id, did);   // pehle — mitane wala bhi isay jaane
        await H.within(BA.doc(did).set({ k: j.key, i: j.id, m: j.m, b: fs.readFileSync(f), mt: MT[ext] || (j.a ? 'audio/ogg' : 'image/jpeg'), sz, at: Date.now(), v: VER, wsi: 1, wsx: 1, ...(j.a ? { au: 1 } : {}) }), 30000, j.a ? 'awaz pehle se' : 'HD tasveer');
        IMG.n++; IMG.b += sz;
        if (!PRE.on && !CV.k) break;
      }
    } catch (e) { log('⚠️ 💬 HD tasveer: ' + e.message); IMG.q = []; }
    finally { IMG.run = false; }
  }
  // 📥 v2.4: list khuli = upar ki 15 chats ke aakhri 30 paigham pehle se (sirf likhai) — dabate hi app mein foran
  function preTouch(key) { if (!PRE.on || !key) return; PRE.dirty.add(key); preSoon(PRE_DEB); }
  function preSoon(ms) { if (!PRE.on || PRE.T) return; PRE.T = setTimeout(() => { PRE.T = null; if (PRE.run) { PRE.run.then(() => preSoon(300)); return; } PRE.run = prePub().catch(e => log('⚠️ 📥 pehle se chats: ' + e.message)).finally(() => { PRE.run = null; }); }, ms || 0); }
  async function prePub() {
    if (!PRE.on) return;
    const dirty = PRE.dirty, full = PRE.full; PRE.dirty = new Set(); PRE.full = false;
    const R = rows().filter(r => r[4] > 0 && okKey(r[0])).slice(0, PRE_N), want = new Set(R.map(r => r[0])), op = H.open() ? 1 : 0;
    PRE.op = op;
    for (const r of R) {
      const key = r[0];
      if (!PRE.on) return;
      if (!full && PRE.done.has(key) && !dirty.has(key)) continue;
      const L = fold(readRecs(key)), byId = new Map(L.map(o => [o.id, o]));
      let out = L.slice(-PRE_M).map(o => { const v = vOf(key, o, byId, PRE_X); delete v._th; return v; }), j = JSON.stringify(out);
      while (out.length > 5 && Buffer.byteLength(j) > PRE_BYTES) { out = out.slice(3); j = JSON.stringify(out); }
      const sig = j + '|' + L.length + '|' + op;
      if (PRE.done.get(key) === sig) continue;
      PRE.done.set(key, sig);
      await H.within(BA.doc('wsp-' + key).set({ k: key, j, tot: L.length, op, nm: nmOf(key) || r[2] || '', p: r[1] || '', at: Date.now(), v: VER, wsp: 1, wsx: 1 }), 20000, 'pehle se chat');
    }
    for (const key of [...PRE.done.keys()]) if (!want.has(key) && PRE.on) { PRE.done.delete(key); try { await H.within(BA.doc('wsp-' + key).delete(), 15000, 'mitana'); } catch {} }
  }
  async function imgGone() {
    const ds = [...IMG.done.values()].filter(Boolean); IMG.done.clear(); IMG.q = []; IMG.n = 0; IMG.b = 0;
    for (const d of ds) { try { await H.within(BA.doc(d).delete(), 15000, 'tasveer mitana'); } catch {} }
  }
  // list band / app chup = pehle se wali chats + HD tasveerein mita (bachi hui bhi: wsx 1)
  async function sweep() {
    if (PRE.on || CV.k) return;
    try { const s = await H.within(BA.where('wsx', '==', 1).get(), 20000, 'dhoondna'); for (const d of s.docs) { if (PRE.on || CV.k) return; try { await d.ref.delete(); } catch {} } } catch (e) { log('⚠️ 📥 safai: ' + e.message); }
  }
  async function preGone(why) {
    const was = PRE.on || PRE.done.size; PRE.on = false; if (PRE.T) { clearTimeout(PRE.T); PRE.T = null; }
    try { await PRE.run; } catch {}
    const ks = [...PRE.done.keys()]; PRE.done.clear(); PRE.dirty = new Set(); PRE.full = true;
    for (const k of ks) { try { await H.within(BA.doc('wsp-' + k).delete(), 15000, 'mitana'); } catch {} }
    if (!CV.k) { await imgGone(); await sweep(); }
    if (was) log(`📥 WhatsApp saaf ki list band (${why}) — pehle se wali chats + HD tasveerein Firestore se mit gayi`);
  }
  async function cvGone(why) {
    const had = CV.k; CV.k = ''; CV.sig = ''; CV.ids = new Set(); CV.ow = ''; CV.dirty = new Set(); if (CV.T) { clearTimeout(CV.T); CV.T = null; } if (CV.tT) { clearTimeout(CV.tT); CV.tT = null; }
    try { await H.within(CHD.delete(), 20000, 'chat mitana'); } catch {}
    try { await H.within(CHN.delete(), 20000, 'nayi baat mitana'); } catch {}
    try { await H.within(MFD.delete(), 20000, 'file mitana'); } catch {}
    if (CV.k) { CV.sig = ''; cvSoon(0); }   // beech mein nayi chat khul gayi — mitane ke baad dobara likho
    else if (!PRE.on) { await imgGone(); await sweep(); }
    if (had) log(`💬 app wali chat band (${why}) — Firestore se mit gayi`);
  }
  // append() se: khuli chat = chhoti file · pehle se wali list = 2.5 s baad
  function cvHook(key, r) {
    if (CV.k === key) { const id = MSGK.includes(r.k) ? r.id : r.to; if (CV.sig && id) cvTouch(key, id); else cvSoon(700); }
    if (PRE.on && (MSGK.includes(r.k) || ['x', 'e', 'r', '_c'].includes(r.k))) preTouch(key);
  }
  async function cvApply(d) {
    d = d || {};
    const lo = Number(d.lo) || 0, loOk = lo > 0 && Date.now() - lo < CV_STALE;   // v2.4: 📥 list khuli hai
    if (loOk && !PRE.on) { PRE.on = true; PRE.full = true; log(`📥 WhatsApp saaf ki list khuli — upar ki ${PRE_N} chats pehle se app ko`); preSoon(0); }
    else if (!loOk && (PRE.on || !cvApply.init)) await preGone(lo ? 'app 20 min chup' : 'app ne band ki');
    const k = okKey(d.k) ? String(d.k) : '', hb = Math.max(Number(d.hb) || 0, Number(d.at) || 0);
    if (!k || Date.now() - hb > CV_STALE) { if (CV.k || !cvApply.init) { cvApply.init = 1; await cvGone(!k ? 'app ne band ki' : 'app 20 min chup'); } return; }
    cvApply.init = 1; CV.hb = hb;
    const n = Math.max(20, Math.min(CV_MAX, Number(d.n) || 40));
    if (k !== CV.k) { CV.k = k; CV.n = n; CV.sig = ''; CV.ow = ''; CV.dirty = new Set(); CV.mdDone = Number(d.mdAt) || 0; CV.plDone = Number(d.plAt) || 0; CV.oldDone = Number(d.old) || 0; CV.rf = Number(d.rf) || 0; log(`💬 app mein chat khuli: ${k}`); cvSoon(0); }
    else if (n !== CV.n) { CV.n = n; cvSoon(0); }
    const sn = Number(d.sn) || 0;   // v2.6: app ne khuli chat mein paigham dikhaya
    if (k !== CV.snK) { CV.snK = k; CV.sn = 0; }
    if (sn > (CV.sn || 0) && Math.abs(Date.now() - sn) < 600000) { CV.sn = sn; try { ghostMark(k, Math.floor(Math.min(Date.now(), sn) / 1000), 'app mein parha'); } catch (e) { log('⚠️ 👻 app: ' + e.message); } }
    if ((Number(d.rf) || 0) > (CV.rf || 0)) { CV.rf = Number(d.rf); CV.sig = ''; cvSoon(0); }   // app: 'dobara lao' / 12 s mein chat nahi aayi
    const oa = Number(d.old) || 0;
    if (oa > CV.oldDone) {
      CV.oldDone = oa; CV.ow = '⏳ Phone se purani chat mangwa rahe hain (line mein)…'; cvSoon(0);
      enq(async () => {
        if (CV.k !== k) return;
        const s = await waitOpen(30000);
        let r = { n: 0, why: 'aap ka WhatsApp PC se juda nahi' };
        if (s) { CV.ow = '⏳ Phone se purani chat aa rahi hai…'; cvSoon(0); try { r = await fetchMore(k, await jidsOf(k, s), s); } catch (e) { r = { n: 0, why: String(e.message || e).slice(0, 80) }; } }
        if (CV.k !== k) return;
        CV.ow = r.n ? `✅ ${r.n} purane paigham phone se aaye` : `✕ Purani chat nahi aayi — ${r.why || 'phone ne nahi di'}`;
        cvSoon(0);
      });
    }
    const ma = Number(d.mdAt) || 0;
    if (ma > CV.mdDone) { CV.mdDone = ma; try { const mi = String(d.mi || ''); if (mi && GH.has(k) && readRecs(k).some(r => r.k === 'a' && !r.f && String(r.id) === mi)) { plMark(mi, Date.now() + 2500); log('🎤 👻 ' + k + ': app mein awaz chalai'); if (GR.has(k)) ghostSoon(k); } } catch (e) { log('⚠️ 👻 app awaz: ' + e.message); } MFB++; mfSend(k, String(d.md || ''), String(d.mi || ''), ma).catch(e => log('⚠️ 💬 file: ' + e.message)).finally(() => { MFB = Math.max(0, MFB - 1); }); }
    const pa = Number(d.plAt) || 0;   // v2.15: pehle se aayi awaz app mein chali (PC se maangi nahi) = 👻 suni
    if (pa > (CV.plDone || 0)) { CV.plDone = pa; try { const pi = String(d.pl || ''); if (pi && GH.has(k) && readRecs(k).some(r => r.k === 'a' && !r.f && String(r.id) === pi)) { plMark(pi, Date.now() + 2500); log('🎤 👻 ' + k + ': app mein awaz chalai (pehle se aayi)'); if (GR.has(k)) ghostSoon(k); } } catch (e) { log('⚠️ 👻 app awaz: ' + e.message); } }
  }
  async function mfSend(key, m, mi, at) {
    const put = o => H.within(MFD.set({ k: key, m, mi, at: Date.now(), rq: at, ...o }), 25000, 'file bhejna');
    if (!FNOK(m)) return put({ er: 'file ka naam ghalat' });
    const f = path.join(MD, key, m);
    let sz = 0; try { sz = fs.statSync(f).size; } catch { return put({ er: 'file PC par nahi mili' }); }
    const ext = (m.split('.').pop() || '').toLowerCase();
    if (sz > MF_MAX) {
      // v2.12: bari file hisson mein — blueAccess/wsm-<i> {rq, i, b, wsx 1} (700 KB), phir Mf {pt 1, n, rd 1}; app jor kar chalati hai aur hisse mita deti hai
      if (sz > MF_BIG) return put({ er: `bohat bari file (${Math.round(sz / 1048576)} MB, hadd 12 MB) — PC / Drive ki PDF mein` });
      if (NM.hs() && sz > 3 * 1048576) return put({ er: 'PC hotspot par hai — 3 MB se bari file WiFi par' });
      const buf = fs.readFileSync(f), n = Math.ceil(buf.length / MF_PART), mt = MT[ext] || 'application/octet-stream';
      await put({ pt: 1, n, sz, mt, rd: 0 });
      for (let i = 0; i < n; i++) {
        if (CV.k !== key || CV.mdDone !== at) { log('💬 bari file: app ne doosri maangi / chat band — ruk gaya'); return; }
        await H.within(BA.doc('wsm-' + i).set({ rq: at, i, b: buf.subarray(i * MF_PART, (i + 1) * MF_PART), at: Date.now(), wsx: 1 }), 40000, 'file ka hissa');
      }
      log(`💬 bari file app ko: ${key} (${Math.round(sz / 1024)} KB, ${n} hisse)`);
      return put({ pt: 1, n, sz, mt, rd: 1 });
    }
    return put({ b: fs.readFileSync(f), mt: MT[ext] || 'application/octet-stream', sz });
  }
  // ✍️ jawab — apni qatar (🧹 hatane ka kaam is ko nahi rokta), ek ek kar ke
  const TXS = new Set(); let TXP = Promise.resolve(), TXR = {}, TXB = 0, MFB = 0;   // v2.15: TXB / MFB = jawab / file chal rahi (HD ruki)
  async function sendJid(key, s) {
    let best = null;
    for (const r of readRecs(key)) if (r.j && MSGK.includes(r.k) && r.k !== 'call' && /@(s\.whatsapp\.net|lid)$/.test(r.j) && (!best || r.t >= best.t)) best = r;
    for (const [j, e] of Object.entries(C)) if (keyOf(e.p, j) === key && e.i && (!best || e.t > best.t)) best = { j, t: e.t };
    if (best) return best.j;
    const J = await jidsOf(key, s);
    return J.find(j => /@s\.whatsapp\.net$/.test(j)) || J[0] || '';
  }
  async function txAns(id, res) {
    const up = { ['q.' + id]: H.FieldValue.delete(), ['r.' + id]: { ...res, at: Date.now() } };
    for (const [rid, r] of Object.entries(TXR)) if (rid !== id && r && Number(r.at) && Date.now() - Number(r.at) > 2 * 3600000) up['r.' + rid] = H.FieldValue.delete();
    try { await H.within(TXD.update(up), 20000, 'jawab'); } catch (e) { log('⚠️ 💬 jawab likha nahi: ' + e.message); }
  }
  // v2.11: 📎 tasveer / video + 🎤 awaz — app ke hisse blueAccess/wsu-<id>-<i> {b Bytes} -> jor kar malik ke socket se (sirf jo malik ne khud bheja)
  const UP_MAX = 12 * 1024 * 1024;
  function ffPath() { try { const f = require(require.resolve('ffmpeg-static', { paths: [path.join(__dirname, 'clip-mods')] })); if (f && fs.existsSync(f)) return f; } catch {} return ''; }
  async function upLoad(id, M) {
    const n = Math.min(24, Math.max(1, Number(M.n) || 0)), bufs = []; let sz = 0;
    for (let i = 0; i < n; i++) {
      let d = null, b = null;
      for (let r = 0; r < 6 && !b; r++) { if (r) await sleep(1500); d = await H.within(BA.doc('wsu-' + id + '-' + i).get(), 25000, 'file ka hissa'); b = d.exists ? (d.data() || {}).b : null; }   // v2.15: app hisse bina intezar bhejti hai if (!b) throw new Error('file ka hissa ' + (i + 1) + '/' + n + ' PC tak nahi pohancha');
      const bb = Buffer.isBuffer(b) ? b : Buffer.from(b); sz += bb.length; if (sz > UP_MAX) throw new Error('file 12 MB se bari'); bufs.push(bb);
    }
    return Buffer.concat(bufs);
  }
  function upClear(id, n) { for (let i = 0; i < Math.min(24, Number(n) || 0); i++) BA.doc('wsu-' + id + '-' + i).delete().catch(() => {}); }
  function toOgg(buf) {
    return new Promise((res, rej) => {
      const ff = ffPath(); if (!ff) return rej(new Error('PC par awaz badalne wala (ffmpeg) nahi mila'));
      const base = path.join(os.tmpdir(), 'ntws-' + Date.now() + '-' + Math.random().toString(36).slice(2, 8)), fin = base + '.in', fout = base + '.ogg';
      const done = (e, b) => { try { fs.unlinkSync(fin); } catch {} try { fs.unlinkSync(fout); } catch {} e ? rej(e) : res(b); };
      try { fs.writeFileSync(fin, buf); } catch (e) { return done(e); }
      execFile(ff, ['-y', '-v', 'error', '-i', fin, '-vn', '-c:a', 'libopus', '-b:a', '24k', '-ac', '1', '-ar', '16000', '-f', 'ogg', fout], { timeout: 40000, windowsHide: true }, err => {
        if (err) return done(new Error('awaz nahi badli'));
        try { const b = fs.readFileSync(fout); if (b.length < 200) return done(new Error('awaz khali')); done(null, b); } catch (e) { done(e); }
      });
    });
  }
  async function txBody(id, M, x) {
    const t = String(M.t || ''), buf = await upLoad(id, M), cap = x ? { caption: x } : {};
    if (t === 'i') return { c: { image: buf, mimetype: 'image/jpeg', ...cap }, sz: buf.length, nm: 'tasveer' };
    if (t === 'v') return { c: { video: buf, mimetype: 'video/mp4', ...cap }, sz: buf.length, nm: 'video' };
    if (t === 'a') { const og = await toOgg(buf); const sec = Math.max(1, Math.min(600, Math.round(Number(M.sec) || 0))); return { c: { audio: og, mimetype: 'audio/ogg; codecs=opus', ptt: true, seconds: sec }, sz: og.length, nm: 'awaz' }; }
    throw new Error('file ki qism ghalat');
  }
  async function txOne(id, o) {
    const key = String(o.k || ''), x = String(o.x || '').replace(/\r/g, '').trim(), at = Number(o.at) || 0;
    if ((ST.txs || []).includes(id)) return txAns(id, { st: 'err', why: 'PC dobara chala — pata nahi paigham gaya ya nahi, WhatsApp mein dekh lein (dobara nahi bheja)' });
    if (!okKey(key)) return txAns(id, { st: 'err', why: 'number ghalat' });
    const M = (o.m && typeof o.m === 'object') ? o.m : null;
    const bad = why => { if (M) upClear(id, M.n); return txAns(id, { st: 'err', why }); };
    if (!x && !M) return txAns(id, { st: 'err', why: 'khali paigham' });
    if (x.length > 2000) return bad('2000 harf se lamba');
    const age = Date.now() - at;
    if (!at || age > TX_FRESH) return bad(`PC ko ${Math.max(1, Math.round(age / 60000))} min der se mila — NAHI bheja, dobara bhejein`);
    const s = H.sock(); if (!s || !H.open()) return bad('aap ka WhatsApp PC se juda nahi');
    const jid = await sendJid(key, s); if (!jid) return bad('is chat ka WhatsApp pata nahi mila');
    ST.txs = (ST.txs || []).concat([id]).slice(-200); saveST();   // bhejne se PEHLE yaad — PC gire to dobara nahi
    TXD.update({ ['r.' + id]: { st: 'wk', at: Date.now() } }).catch(() => {});   // v2.4: intezar nahi — seedha WhatsApp ko
    let body = { c: { text: x }, sz: 0, nm: '' };
    if (M) { try { body = await txBody(id, M, x); } catch (e) { return bad(String((e && e.message) || e).slice(0, 120)); } }
    const lim = 30000 + Math.ceil(body.sz / 1048576) * 25000;
    let res;
    try { res = await H.within(s.sendMessage(jid, body.c), lim, 'WhatsApp ko bhejna'); }
    catch (e) { const m = String((e && e.message) || e); if (M) upClear(id, M.n); return txAns(id, { st: 'err', why: /sec mein nahi hua/.test(m) ? `WhatsApp ka jawab ${Math.round(lim / 1000)} s mein nahi aaya — shayad chala gaya ho, WhatsApp mein dekh kar hi dobara bhejein` : 'WhatsApp ne nahi liya: ' + m.slice(0, 100) }); }
    if (M) upClear(id, M.n);
    const mid = String((res && res.key && res.key.id) || '');
    if (res && res.key) { try { await note(res, s); } catch {} }
    log(M ? `💬 app se ${body.nm} gayi -> ${key} (${Math.round(body.sz / 1024)} KB)` : `💬 app se paigham gaya -> ${key} (${x.length} harf)`);   // likhai log mein KABHI nahi
    await txAns(id, { st: 'ok', mid });
    await sleep(250);
  }
  function txApply(d) {
    d = d || {}; TXR = (d.r && typeof d.r === 'object') ? d.r : {};
    const q = (d.q && typeof d.q === 'object') ? d.q : {};
    for (const [id, o] of Object.entries(q)) {
      if (!/^[A-Za-z0-9]{6,40}$/.test(id) || TXS.has(id) || (TXR[id] && TXR[id].st && TXR[id].st !== 'wk')) continue;
      TXS.add(id); if (TXS.size > 500) TXS.delete(TXS.values().next().value);
      TXB++; TXP = TXP.then(() => txOne(id, o || {})).catch(e => log('⚠️ 💬 bhejna: ' + e.message)).then(() => { TXB = Math.max(0, TXB - 1); });
    }
  }
  CVD.onSnapshot(sn => { cvApply(sn.exists ? sn.data() : {}).catch(e => log('⚠️ 💬 ' + e.message)); }, e => log('⚠️ waSaafCv: ' + e.message));
  TXD.onSnapshot(sn => txApply(sn.exists ? sn.data() : {}), e => log('⚠️ waSaafTx: ' + e.message));
  // poll bhi (sunne wala chup ho jaye to bhi) + chup app ki chat mitao + WhatsApp juda / toota = taza
  setInterval(() => {
    CVD.get().then(sn => cvApply(sn.exists ? sn.data() : {})).catch(() => {});
    TXD.get().then(sn => txApply(sn.exists ? sn.data() : {})).catch(() => {});
    const op = H.open() ? 1 : 0;
    if (CV.k && op !== CV.op) cvSoon(0);
    if (PRE.on && op !== PRE.op) { PRE.op = op; PRE.full = true; preSoon(0); }
  }, 20000);

  appSoon();
  log(`🧹 wa-saaf v${VER} — ${Object.keys(C).length} chats yaad · ${CNT.size} ki copy · ${Object.keys(ST.arch).length} hatayi · Drive ${driveRoot() ? '✅' : '✕'} · Edge ${edgeExe() ? '✅' : '✕'}`);
  return { note, attach, VER, pubNow: () => appSoon(true), _t: { hist, qLoad, chatMedia, dlOne, fetchMore, ghostRead, ghostMark, ghostPlayed, ghostPlan, GR: () => GR, PL: () => PL, RS: () => RS, GH: () => GH, setGH: g => { GH = new Set(g); }, MQ: () => MQ, lines, rows, archRows, build, fold, parseMsg, backup, saafOne, edgePdf, C: () => C, ST: () => ST, CNT: () => CNT, keyOf, cvView, cvApply, txApply, txOne, mfSend, sendJid, CV: () => CV, STS, PRE: () => PRE, IMG: () => IMG, prePub, cvTail, imgRun, sweep } };
};
