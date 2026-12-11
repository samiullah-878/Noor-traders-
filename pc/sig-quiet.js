// =========================================================
//  sig-quiet.js  v1.0 (2026-12-11 raat) — 🔒 WhatsApp (Baileys) ki khufia chabiyan log file mein NAHI
//  Baileys ke andar libsignal har session badalne par console.info('Closing session:', session) / 'Removing old closed session' waghera
//  ke saath POORA SessionEntry chhapta hai (privKey, rootKey, chainKey) — wa-parchi-log / wa-out-log mein hazaron dafa (11 Dec: wa-out 7606 dafa).
//  Yeh file console.log / info / warn / error / debug ko lapet-ti hai: aisi line (pehla hissa yehi lafz) chhupa di jati hai, sirf ginti;
//  'Session error' / 'Failed to decrypt' ki EK chhoti line (bina object, minute mein ek). Har 30 min: kitni chhupi. Baqi log pehle jaisa.
//  wa-parchi.js + wa-out.js ke bilkul shuru mein: try { require('./sig-quiet.js'); } catch {}  · AI nahi.
// =========================================================
'use strict';
if (!global.__ntSigQuiet) {
  global.__ntSigQuiet = 1;
  const HIDE = /^(Closing session|Opening session|Removing old closed session|Session already (closed|open)|Closing open session|Decrypted message with closed session|Migrating session|V1 session storage migration)/i;
  const SHORT = /^(Session error|Failed to decrypt|Bad MAC|No session (record|found))/i;
  const ts = () => `[${new Date().toLocaleTimeString()}]`;
  let n = 0, lastShort = 0, nShort = 0;
  const orig = {};
  for (const k of ['log', 'info', 'warn', 'error', 'debug']) {
    if (typeof console[k] !== 'function') continue;
    orig[k] = console[k].bind(console);
    console[k] = (...a) => {
      const f = a[0];
      if (typeof f === 'string') {
        if (HIDE.test(f)) { n++; return; }
        if (SHORT.test(f)) {
          nShort++;
          if (Date.now() - lastShort < 60000) return;
          lastShort = Date.now();
          return orig.log(ts(), '🔑 signal: ' + f.replace(/\s+/g, ' ').slice(0, 140) + (nShort > 1 ? ` (+${nShort - 1} pichhli)` : ''));
        }
      }
      return orig[k](...a);
    };
  }
  setInterval(() => {
    if (!n && !nShort) return;
    orig.log(ts(), `🔒 WhatsApp signal: ${n} session-badlaav line chhupi (khufia chabiyan log mein nahi)${nShort ? ` · ${nShort} 'session error'` : ''}`);
    n = 0; nShort = 0;
  }, 30 * 60000).unref();
}
module.exports = {};
