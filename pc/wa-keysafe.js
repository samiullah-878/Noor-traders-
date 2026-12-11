// =========================================================
//  wa-keysafe.js  v1.0 (2026-12-11) — 🔑 WhatsApp ki "app-state" chabiyan (SIRF malik ke apne WhatsApp ka socket, wa-parchi.js ke andar)
//  Malik 11 Dec: WhatsApp saaf ne "✅ 1 chat hat gayi" likha magar ek contact ki chat phone par wahin thi — 'Ye chat Nahi htyiiii us ne' + OK.
//  WAJAH (PC ka wa-baileys-log): 'failed to find key "AAAAABeQ" to decode mutation'. WhatsApp chat hatana / parhna / pin wagera 'app-state'
//    se karta hai — har nayi jori par phone PC ko chabiyan deta hai (APP_STATE_SYNC_KEY_SHARE), Baileys har chabi ek file mein rakhta hai:
//    'app-state-sync-key-<id>.json'. Chabi ka id base64 hai jis mein CHHOTE aur BARE harf dono hote hain (AAAAABeQ / AAAAABeq) — WINDOWS ke
//    liye yeh EK hi file hai: ek chabi doosri par likh jati / adhoori reh jati. Is liye PC WhatsApp ki list kabhi poori nahi parh saka aur
//    hamara 'Delete chat' purani (v0) list par bana — phone tak nahi pohancha.
//  ILAAJ:
//   1) wrap(state): app-state chabiyan ab file naam 'app-state-sync-key-x<hex>.json' (sirf chhote harf + hindse) — kabhi nahi takratin.
//      Purani (base64 naam wali) files par bharosa NAHI (kaun si sahi, pata nahi) — un ki jagah phone se dobara maangi jati hain.
//   2) Gum chabi (Baileys ne maangi, file nahi) = phone se maango: WhatsApp Web wala APP_STATE_SYNC_KEY_REQUEST (peer paigham, sirf
//      apne phone ko). Ek chabi 10 min mein ek dafa, poora hukum 30 s mein ek dafa. Phone ki chabiyan aayein = jis list ki ruki thi wo khud
//      dobara (Baileys) + myAppStateKeyId sab se NAYI chabi par (jawab mein purani chabi aakhir mein ho to Baileys use naya samajh leta).
//   3) ready(name): chat hatane se PEHLE us list ko taza karo; koi chabi gum / jaanch fail / v0 = 'abhi nahi' (wajah ke saath) — kabhi
//      andhe ho kar hukum nahi.
//   4) watch(name): hukum ke dauran WhatsApp ka jawab (iq result > sync > collection) — type 'error' = hukum NAHI mana (jhoota ✅ nahi);
//      us list ka apna version mita do taake agli dafa poori list (snapshot) se shuru ho.
//   5) logWrap(blog): Baileys ka logger — 'synced X to vN' (✅) / 'blocked on missing key' / 'failed to sync' (✕) har list ka haal +
//      'unprocessable update' (Baileys jo kaam nahi jaanta, jaise WhatsApp CALL hatana) wa-saaf ko (📞 tareeqa seekhna).
//   6) probe(): jurne ke 25 s baad + chabiyan aane par + har 6 ghante — saari 5 lists ek ek kar ke taza (kaun si chabi gum hai, pata chale).
//  Firestore mein kuch nahi likhta — haal health() se wa-saaf app tak le jata hai (sirf ginti + waqt, chabi KABHI nahi). AI nahi.
//  QAIDA: Windows par kisi bhi 'id = file naam' wali cheez (base64, chhote-bare harf) ko seedha file naam mat banao — hex / hash.
// =========================================================
'use strict';
const fs = require('fs'), path = require('path');
const VER = '1.0';
const T = 'app-state-sync-key';
const NAMES = ['regular_high', 'regular_low', 'regular', 'critical_block', 'critical_unblock_low'];
const sleep = ms => new Promise(r => setTimeout(r, ms));
const within = (p, ms, what) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error((what || 'kaam') + ' — ' + Math.round(ms / 1000) + ' s mein jawab nahi')), ms))]);
const numOf = v => { if (v && typeof v === 'object') { if (typeof v.toNumber === 'function') return v.toNumber() || 0; return ((Number(v.high) || 0) * 4294967296 + ((Number(v.low) || 0) >>> 0)) || 0; } return Number(v) || 0; };
const kids = n => (n && Array.isArray(n.content) ? n.content.filter(x => x && typeof x === 'object' && x.tag) : []);

// base64 id -> Windows ke liye pakka naam (sirf 0-9 a-f)
function sid(id) {
  const s = String(id == null ? '' : id);
  try { const b = Buffer.from(s, 'base64'); if (b.length && b.toString('base64').replace(/=+$/, '') === s.replace(/=+$/, '')) return 'x' + b.toString('hex'); } catch {}
  return 'y' + Buffer.from(s, 'utf8').toString('hex');
}

module.exports = function makeKeySafe({ B, log, dir }) {
  const AUTH = path.join(dir, 'wa-auth');
  const K = { have: new Set(), miss: new Map(), asked: new Map(), seq: 0, lastAsk: 0, nAsk: 0, askAt: 0, askN: 0, askErr: '', got: 0, gotAt: 0, gotN: 0, newId: '', newTs: 0 };
  const AS = {};            // list -> { ok: waqt, v, bad: { at, why } }
  const W = new Set();      // chalte hukum ki nigrani
  const SS = [];            // aakhri server_sync (list ke naam + waqt)
  const subs = { keys: [], unk: [] };
  let sock = null, state = null, live = () => false, isOpen = () => false, askT = null, keyT = null, probeT = null, probing = false, PROBE = '', lastProbe = 0;
  const emit = (L, x) => { for (const f of L) { try { f(x); } catch (e) { log('⚠️ 🔑 ' + e.message); } } };

  // shuru: pakke naam wali chabiyan (ginti + sab se nayi)
  function scan() {
    K.have.clear(); K.newId = ''; K.newTs = 0;
    let fl = []; try { fl = fs.readdirSync(AUTH); } catch {}
    for (const f of fl) {
      const m = /^app-state-sync-key-x([0-9a-f]+)\.json$/.exec(f); if (!m) continue;
      const id = Buffer.from(m[1], 'hex').toString('base64');
      K.have.add(id);
      try { const o = JSON.parse(fs.readFileSync(path.join(AUTH, f), 'utf8')) || {}; const ts = numOf(o.timestamp); if (ts >= K.newTs) { K.newTs = ts; K.newId = id; } } catch {}
    }
  }
  scan();
  // ek dafa: purani (takrati chabiyon wali) lists ke version mitao — 12:50 ka ghalat hukum local list ko v1 (ghalat hash) par chhor gaya tha
  try {
    const MK = path.join(dir, 'wa-keysafe.json'); let mk = {}; try { mk = JSON.parse(fs.readFileSync(MK, 'utf8')) || {}; } catch {}
    if (!mk.v1) { let n = 0; try { for (const f of fs.readdirSync(AUTH)) if (/^app-state-sync-version-.+\.json$/.test(f)) { fs.unlinkSync(path.join(AUTH, f)); n++; } } catch {} mk.v1 = Date.now(); fs.writeFileSync(MK, JSON.stringify(mk)); log(`🔑 purani WhatsApp lists ke ${n} version mitaye — poori list (snapshot) dobara, ab pakki chabiyon se`); }
  } catch (e) { log('⚠️ 🔑 purani list: ' + e.message); }

  // 1) state ke keys par chhota sa parda — sirf 'app-state-sync-key'
  function wrap(st) {
    state = st; scan();
    const g0 = st.keys.get.bind(st.keys), s0 = st.keys.set.bind(st.keys);
    st.keys.get = async (type, ids) => {
      if (type !== T) return g0(type, ids);
      const map = (ids || []).map(id => [id, sid(id)]);
      const r = await g0(T, map.map(x => x[1])) || {};
      const out = {};
      for (const [id, x] of map) { const v = r[x]; if (v && v.keyData && v.keyData.length) { out[id] = v; K.have.add(id); K.miss.delete(id); } else noteMiss(id); }
      return out;
    };
    st.keys.set = async data => {
      const d = data && data[T];
      if (d && typeof d === 'object') {
        const nd = {}; let n = 0;
        for (const [id, v] of Object.entries(d)) {
          nd[sid(id)] = v;
          if (v && v.keyData && v.keyData.length) {
            n++; K.have.add(id); K.miss.delete(id); K.asked.delete(id);
            const ts = numOf(v.timestamp); if (ts >= K.newTs) { K.newTs = ts; K.newId = id; }
          }
        }
        data = { ...data, [T]: nd };
        if (n) { K.got++; K.gotAt = Date.now(); K.gotN += n; gotSoon(n); }
      }
      return s0(data);
    };
    return st;
  }
  function noteMiss(id) {
    if (!id || K.have.has(id)) return;
    if (!K.miss.has(id)) K.miss.set(id, Date.now());
    K.seq++; askSoon(3000);
  }
  // 2) phone se gum chabiyan maango
  function askSoon(ms) { if (askT) return; askT = setTimeout(() => { askT = null; ask().catch(e => log('⚠️ 🔑 maangna: ' + e.message)); }, ms); }
  async function ask() {
    const s = sock; if (!s || !live() || !isOpen()) return;
    const now = Date.now();
    const ids = [...K.miss.keys()].filter(id => !K.have.has(id) && now - (K.asked.get(id) || 0) > 10 * 60000).slice(0, 80);
    if (!ids.length) return;
    if (now - K.lastAsk < 30000) { askSoon(30000 - (now - K.lastAsk) + 200); return; }
    const me = state && state.creds && state.creds.me && state.creds.me.id; if (!me) return;
    const ty = B.proto && B.proto.Message && B.proto.Message.ProtocolMessage && B.proto.Message.ProtocolMessage.Type && B.proto.Message.ProtocolMessage.Type.APP_STATE_SYNC_KEY_REQUEST;
    if (ty == null || typeof s.relayMessage !== 'function') { K.askErr = 'is Baileys mein chabi maangne ka raasta nahi'; return; }
    const jn = typeof B.jidNormalizedUser === 'function' ? B.jidNormalizedUser : (j => String(j).replace(/:\d+@/, '@'));
    K.lastAsk = now;
    try {
      await within(s.relayMessage(jn(me), { protocolMessage: { type: ty, appStateSyncKeyRequest: { keyIds: ids.map(id => ({ keyId: Buffer.from(id, 'base64') })) } } },
        { additionalAttributes: { category: 'peer', push_priority: 'high_force' }, additionalNodes: [{ tag: 'meta', attrs: { appdata: 'default' } }] }), 20000, 'chabi maangna');
      for (const id of ids) K.asked.set(id, now);
      K.nAsk++; K.askAt = now; K.askN = ids.length; K.askErr = '';
      log(`🔑 PC ne phone se ${ids.length} chabiyan maangi (WhatsApp ki list ke liye) — jawab ka intezar`);
    } catch (e) { K.askErr = String((e && e.message) || e).slice(0, 100); log('⚠️ 🔑 chabi maangna nahi hua: ' + K.askErr); }
  }
  // chabiyan aayin: sab se nayi chabi = apni (myAppStateKeyId) + ruki lists dobara + wa-saaf ko khabar
  function gotSoon(n) {
    clearTimeout(keyT);
    keyT = setTimeout(() => {
      keyT = null;
      log(`🔑 phone ne chabiyan di — ab ${K.have.size} chabiyan, ${K.miss.size} baqi`);
      try {
        const s = sock, my = state && state.creds && state.creds.myAppStateKeyId;
        if (s && K.newId && my !== K.newId && (!my || !K.have.has(my) || K.newTs > 0)) { s.ev.emit('creds.update', { myAppStateKeyId: K.newId }); }
      } catch {}
      emit(subs.keys, { n, have: K.have.size, miss: K.miss.size });
      probeSoon(4000);
    }, 3000);
  }

  // 5) Baileys ka logger — har list ka haal + anjaan kaam (📞)
  function logWrap(base) {
    const cap = (o, m) => {
      try {
        const msg = typeof o === 'string' ? o : String(m || '');
        let x = /^synced (\S+) to v(\d+)/.exec(msg) || /^restored state of (\S+) from snapshot to v(\d+)/.exec(msg);
        if (x) { const a = AS[x[1]] || (AS[x[1]] = {}); a.ok = Date.now(); a.v = Number(x[2]); if (/^restored/.test(msg)) K.snapAt = Date.now(); return; }   // snapshot = poori list (bulk)
        if (/blocked on missing key|failed to sync|giving up|LTHash verification failed/.test(msg)) {
          const nm = (o && typeof o === 'object' && o.name) || ((/(?:sync|of) (\S+)/.exec(msg) || [])[1]) || '?';
          const a = AS[nm] || (AS[nm] = {}); a.bad = { at: Date.now(), why: /missing key/.test(msg) ? 'chabi gum' : /LTHash/.test(msg) ? 'jaanch (MAC) fail' : 'list taza nahi hui' };
        }
      } catch {}
    };
    const mk = b => ({
      get level() { return b.level; }, set level(v) { try { b.level = v; } catch {} },
      child: o => mk(b.child ? b.child(o) : b),
      trace: () => {},
      debug: (o, m) => { if (m === 'unprocessable update' && o && o.syncAction) unk(o.syncAction); },
      info: (o, m) => { cap(o, m); },
      warn: (o, ...r) => { cap(o, r[0]); try { b.warn(o, ...r); } catch {} },
      error: (...a) => { try { b.error(...a); } catch {} },
      fatal: (...a) => { try { (b.fatal || b.error).apply(b, a); } catch {} },
    });
    return mk(base);
  }
  function unk(mu) {
    try {
      const idx = Array.isArray(mu.index) ? mu.index.map(String) : [];
      const sa = mu.syncAction || {}, val = sa.value || {};
      let plain = val; try { plain = B.proto.SyncActionValue.toObject(val, { longs: Number, enums: Number, bytes: String, defaults: false }); } catch {}
      const now = Date.now();
      let name = PROBE;
      if (!name) { const rec = [...new Set(SS.filter(x => now - x.at < 30000).map(x => x.n))]; if (rec.length === 1) name = rec[0]; }
      emit(subs.unk, { name, idx, val: plain, ver: numOf(sa.version), at: now });
    } catch (e) { log('⚠️ 🔑 anjaan kaam: ' + e.message); }
  }

  // 4) WhatsApp ke jawab (frames)
  function onFrame(fr) {
    try {
      if (!fr || fr instanceof Uint8Array || !fr.tag) return;
      if (fr.tag === 'notification' && fr.attrs && fr.attrs.type === 'server_sync') { for (const c of kids(fr)) if (c.tag === 'collection' && c.attrs && c.attrs.name) { SS.push({ n: String(c.attrs.name), at: Date.now() }); if (SS.length > 20) SS.shift(); } return; }
      if (fr.tag !== 'iq' || !fr.attrs || fr.attrs.type !== 'result' || !W.size) return;
      for (const sy of kids(fr)) {
        if (sy.tag !== 'sync') continue;
        for (const c of kids(sy)) {
          if (c.tag !== 'collection' || !c.attrs) continue;
          for (const w of W) {
            if (w.name !== c.attrs.name) continue;
            if (c.attrs.type === 'error') { const er = kids(c).find(x => x.tag === 'error'); w.err = String((er && er.attrs && (er.attrs.code || er.attrs.text)) || 'error'); }
            else if (c.attrs.version != null) w.ver = Number(c.attrs.version) || w.ver;
            w.seen = 1;
          }
        }
      }
    } catch {}
  }
  function watch(name) { const w = { name, err: '', ver: 0, seen: 0, t: Date.now() }; W.add(w); return { stop: () => { W.delete(w); return w; } }; }
  async function verOf(name) { try { const r = await state.keys.get('app-state-sync-version', [name]); const v = r && r[name]; return v ? numOf(v.version) : 0; } catch { return 0; } }
  async function resetList(name) { try { await state.keys.set({ 'app-state-sync-version': { [name]: null } }); log(`🔑 ${name}: apni list ka version mitaya — agli dafa poori list se`); } catch (e) { log('⚠️ 🔑 reset: ' + e.message); } }

  // 3) hukum se pehle: list taza + koi chabi gum nahi
  async function ready(name) {
    const s = sock; if (!s || !live() || !isOpen()) return { ok: false, why: 'WhatsApp PC se juda nahi' };
    if (typeof s.resyncAppState !== 'function') return { ok: false, why: 'is Baileys mein list taza karne ka raasta nahi' };
    const s0 = K.seq, t0 = Date.now();
    try { await within(s.resyncAppState([name], false), 90000, 'WhatsApp ki list'); } catch (e) { return { ok: false, why: String((e && e.message) || e).slice(0, 100) }; }
    const my = state && state.creds && state.creds.myAppStateKeyId;
    if (!my) return { ok: false, why: 'WhatsApp ne abhi PC ko apni chabi nahi di' };
    const kk = await state.keys.get(T, [my]);
    const a = AS[name] || {};
    if (a.bad && a.bad.at >= t0 && /MAC/.test(a.bad.why) && K.seq === s0) { await resetList(name); return { ok: false, why: 'WhatsApp ki list ki jaanch (MAC) nahi mili — PC poori list dobara le raha hai' }; }   // appStateMacVerification ON (wa-parchi)
    if (!kk[my] || K.seq > s0 || (a.bad && a.bad.at >= t0)) { askSoon(500); return { ok: false, miss: K.miss.size, why: `${K.miss.size || 1} chabiyan abhi baqi — PC ne phone se maangi hain` }; }
    const v = await verOf(name);
    if (!v) return { ok: false, why: 'WhatsApp ki list abhi khali (v0) — thori der baad' };
    return { ok: true, v };
  }

  // 6) saari lists ek ek kar ke (kaun si chabi gum — pata chale; 📞 purane kaam bhi yahin se seekhe jate hain)
  function probeSoon(ms) { clearTimeout(probeT); probeT = setTimeout(() => { probeT = null; probe().catch(e => log('⚠️ 🔑 jaanch: ' + e.message)); }, ms); }
  async function probe() {
    const s = sock; if (probing || !s || !live() || !isOpen() || typeof s.resyncAppState !== 'function') return;
    probing = true; const s0 = K.seq, t0 = Date.now(), out = [];
    try {
      for (const n of NAMES) {
        if (!live() || !isOpen()) break;
        PROBE = n; const q = K.seq;
        try { await within(s.resyncAppState([n], false), 120000, n); } catch (e) { out.push(n + ' ✕'); continue; } finally { PROBE = ''; }
        const a = AS[n] || {}; out.push(n + (K.seq > q || (a.bad && a.bad.at >= t0) ? ' ✕' : ' ✓') + (a.v ? ' v' + a.v : ''));
        await sleep(400);
      }
    } finally { probing = false; PROBE = ''; lastProbe = Date.now(); }
    log(`🔑 WhatsApp ki lists: ${out.join(' · ')} · chabiyan ${K.have.size}${K.seq > s0 ? ' · ' + K.miss.size + ' gum (phone se maangi)' : ''}`);
  }
  setInterval(() => { if (Date.now() - lastProbe > 6 * 3600000) probeSoon(1000); }, 30 * 60000);

  function attach(s, isLive, openFn) {
    sock = s; live = isLive || (() => true); isOpen = openFn || (() => true);
    try { s.ws.on('frame', fr => { if (live()) onFrame(fr); }); } catch (e) { log('⚠️ 🔑 frames: ' + e.message); }
    try { s.ev.on('connection.update', u => { if (live() && u && u.connection === 'open') { probeSoon(25000); if (K.miss.size) askSoon(8000); } }); } catch {}
  }
  function reset() { K.miss.clear(); K.asked.clear(); K.seq = 0; K.lastAsk = 0; K.askAt = 0; K.askN = 0; K.askErr = ''; for (const k of Object.keys(AS)) delete AS[k]; scan(); }
  function health() {
    const now = Date.now(), bad = Object.entries(AS).filter(([, a]) => a.bad && (!a.ok || a.bad.at > a.ok)).map(([n, a]) => n + ':' + a.bad.why);
    return { ok: !K.miss.size && !bad.length ? 1 : 0, n: K.have.size, miss: K.miss.size, ask: K.askAt, askN: K.askN, err: K.askErr, got: K.gotAt, bad: bad.slice(0, 5), rh: (AS.regular_high && AS.regular_high.v) || 0, at: now };
  }
  log(`🔑 wa-keysafe v${VER} — ${K.have.size} chabiyan pakke naam se (purani base64 naam wali files par bharosa nahi)`);
  return { VER, wrap, logWrap, attach, ready, watch, resetList, verOf, probe: () => probeSoon(500), busy: () => probing || Date.now() - (K.snapAt || 0) < 20000, health, reset, onKeys: f => subs.keys.push(f), onUnknown: f => subs.unk.push(f), _t: { sid, K, AS, onFrame, unk, ask } };
};
