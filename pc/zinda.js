// =========================================================
//  zinda.js  v1.2 (pehla v1.0 2026-10-11) — 💓 SACHI DHADKAN, sab PC scripts ke liye ek jagah
//  v1.2 (2026-12-01 raat, malik: 'net change karte hain to kaafi cheezein ruk jati hain — dekho kyun'): (1) 📶 PC ke IP har 15 s — badle = 15 s mein Firebase
//    jaanch (pehle 5 min mein ek dafa) aur 10 min tak atka rabta 60 s mein pakra jata hai · (2) 🎧 Firestore ka har onSnapshot ek jagah se dekha jata hai (prototype par
//    lapet): koi sunne wala hissa net ki ghalti se toote (Firebase SDK 'maximum number of retries' ke baad KHUD kabhi nahi jurta — 1 Dec A4 2:16 se chup thi) =
//    o.snapExit wali script (sirf jo POS mein KUCH nahi likhti) internet aate hi, chalta kaam poora kar ke (o.idle / setIdle, 2 min tak) khud dobara · permission /
//    index ki ghalti par nahi (dobara se theek nahi hoti) · fsExit ab 2 min (pehle 3) · dono milkar 1 ghante mein 6 dafa se zyada nahi. AI nahi.
//  v1.1 (2026-12-01, malik: Bills screen net aane ke baad bhi atki — pos-sales-dekho ka Firebase rabta purane network par phansa, 18 min DEADLINE_EXCEEDED):
//    Firebase ki ghalti ab ALAG gini jati hai (pehle har agla SQL wala minute ginti 0 kar deta tha = Firebase atka kabhi nahi pakra). Ghalti ke baad har minute
//    Firebase jaanch. o.fsExit (sirf woh script jo POS mein KUCH nahi likhti — dohra bill ka khatra nahi) = Firebase 3 min lagatar atka + internet chal raha
//    (firestore.googleapis.com:443 TCP 5 s) = script band -> bat 30 s mein naya rabta. Internet hi nahi = sirf intezar. 1 ghante mein 3 dafa se zyada nahi (<naam>.fsx).
//    Script apni likhai ka nateeja bhi de sakti hai: ZINDA.fsBad(e) / ZINDA.fsOk(). o.log = script ki apni log file.
//
//  Pehle har script '<script>.alive' har 30 sec KHUD likhti thi — kaam atak jata (SQL / Firebase ka jawab na aaye)
//  to bhi doctor ko "zinda" dikhti aur dobara nahi chalata (11-Oct: stock 12 min ruka, raat ki report 3 ghante khamosh).
//
//  Ab: .alive SIRF tab likha jata hai jab asal jaanch kamyab ho —
//    har 1 min  POS SQL se 'SELECT 1' (sql: true wali scripts)         — 20 sec mein jawab
//    har 5 min  Firebase se ek chhota doc parhna                        — 30 sec mein jawab
//  Jaanch na guzre to dhadkan rukti hai -> doctor 3 min mein script dobara chalata hai. 5 dafa lagatar fail = script khud band (bat dobara chalati hai).
//  guard(fn, ms, naam): koi chakkar (tick) had se lamba chale = script band -> bat 30 sec mein dobara.
//
//  Istemal (script ke shuru mein, purani dhadkan wali line ki jagah):
//    const ZINDA = (() => { try { return require('./zinda.js')(__filename, { sql: true }); } catch (e) { const f = require('path').join(__dirname, require('path').basename(__filename, '.js') + '.alive'), w = () => { try { require('fs').writeFileSync(f, String(Date.now())); } catch {} }; w(); setInterval(w, 30000).unref(); return { beat: w, guard: fn => fn }; } })();
//    setInterval(ZINDA.guard(tick, 10 * 60000, 'tick'), 30000);
//  SQL ki setting sql-config.js se (password yahan NAHI). Kuch nahi likhta — sirf parhta hai.
// =========================================================
const fs = require('fs');
const path = require('path');

module.exports = function zinda(file, o = {}) {
  const name = path.basename(file, '.js'), hb = path.join(path.dirname(file), name + '.alive');
  const log = (...a) => { if (typeof o.log === 'function') { try { o.log('💓 ' + a.join(' ')); return; } catch {} } console.log(`[${new Date().toLocaleTimeString()}] 💓 ${name}:`, ...a); };   // v1.1: o.log
  const beat = () => { try { fs.writeFileSync(hb, String(Date.now())); } catch {} };
  beat();   // shuru hote hi (doctor shuru mein hi na maare)
  const every = Number(o.every) || 60000, fsEvery = Number(o.fsEvery) || 5;
  const within = (p, ms, what) => { let t; return Promise.race([p, new Promise((_, rej) => { t = setTimeout(() => rej(Error(`${what} ne ${ms / 1000} sec mein jawab nahi diya`)), ms); })]).finally(() => clearTimeout(t)); };
  let pool = null, n = 0, fails = 0, busy = false;
  // v1.1: Firebase atka (DEADLINE / UNAVAILABLE / jawab nahi) — alag hisaab
  const FS_NET = /DEADLINE_EXCEEDED|UNAVAILABLE|ETIMEDOUT|ECONNRESET|jawab nahi diya|maximum number of retries/i;
  const fxFile = path.join(path.dirname(file), name + '.fsx');
  let fsBadAt = 0, fsJudging = false, fsWaitLog = 0, netAt = 0, idleFn = typeof o.idle === 'function' ? o.idle : null, snapPend = false, snapN = 0;   // v1.2
  const netUp = () => new Promise(res => { let done = false; const fin = v => { if (done) return; done = true; clearTimeout(t); try { s.destroy(); } catch {} res(v); }; const s = require('net').connect({ host: 'firestore.googleapis.com', port: 443 }); const t = setTimeout(() => fin(false), 5000); s.once('connect', () => fin(true)); s.once('error', () => fin(false)); });
  async function fsJudge(why) {
    if (!o.fsExit || !fsBadAt || fsJudging) return;
    const mins = (Date.now() - fsBadAt) / 60000;
    const lim = netAt && Date.now() - netAt < 10 * 60000 ? 60000 : (Number(o.fsExitMs) || 120000);   // v1.2: network abhi badla = 1 min, warna 2 min
    if (mins * 60000 < lim) return;
    fsJudging = true;
    try {
      if (!(await netUp())) { if (Date.now() - fsWaitLog > 5 * 60000) { fsWaitLog = Date.now(); log(`Firebase ${Math.round(mins)} min se nahi mil raha — internet bhi nahi, intezar (script band nahi ki)`); } return; }
      if (!rateOk()) { if (Date.now() - fsWaitLog > 5 * 60000) { fsWaitLog = Date.now(); log(`Firebase ${Math.round(mins)} min se atka — 1 ghante mein ${RATE} dafa dobara chali, ab nahi (intezar)`); } return; }
      rateAdd();
      log(`Firebase ${Math.round(mins)} min se atka, internet chal raha — purana rabta phansa hai, script dobara shuru (${String(why || '').slice(0, 70)})`);
      setTimeout(() => process.exit(7), 800);
    } finally { fsJudging = false; }
  }
  // v1.2: 1 ghante mein kitni dafa khud dobara (fsExit + toota listener milkar)
  const RATE = 6;
  const rateList = () => { try { return JSON.parse(fs.readFileSync(fxFile, 'utf8')).filter(t => Date.now() - t < 3600000); } catch { return []; } };
  const rateOk = () => rateList().length < RATE;
  const rateAdd = () => { const L = rateList(); L.push(Date.now()); try { fs.writeFileSync(fxFile, JSON.stringify(L)); } catch {} };
  // v1.2: 🎧 toota sunne wala hissa — net ki ghalti = internet aate hi (kaam poora kar ke) script dobara; permission / index = nahi
  const SNAP_NET = new Set([1, 2, 4, 10, 13, 14, 16]);
  function snapErr(e) {
    snapN++;
    const m = String((e && (e.message || e.code)) || e || ''), c = Number(e && e.code);
    try { fsBad(e); } catch {}
    if (!o.snapExit) return;
    if (!(SNAP_NET.has(c) || FS_NET.test(m) || /retries|RST_STREAM|stream removed|socket|network|disconnect|Connection/i.test(m))) { log(`sunne wala hissa band (${m.slice(0, 70)}) — net ki ghalti nahi, dobara chalane se theek nahi hoga`); return; }
    if (snapPend) return; snapPend = true;
    log(`🎧 Firebase ka sunne wala hissa toot gaya (${m.slice(0, 70)}) — internet aate hi script dobara (naya rabta)`);
    const t0 = Date.now();
    const loop = async () => {
      try {
        if (!(await netUp())) { if (Date.now() - fsWaitLog > 5 * 60000) { fsWaitLog = Date.now(); log('🎧 internet abhi nahi — intezar'); } setTimeout(loop, 20000); return; }
        let idle = true; try { idle = idleFn ? !!idleFn() : true; } catch { idle = true; }
        if (!idle && Date.now() - t0 < 120000) { setTimeout(loop, 3000); return; }
        if (!rateOk()) { if (Date.now() - fsWaitLog > 5 * 60000) { fsWaitLog = Date.now(); log(`🎧 1 ghante mein ${RATE} dafa dobara chali — ab 5 min ka intezar`); } setTimeout(loop, 5 * 60000); return; }
        rateAdd(); log('🎧 script dobara shuru — sunne wale hisse naye rabte se'); setTimeout(() => process.exit(8), 800);
      } catch { setTimeout(loop, 20000); }
    };
    setTimeout(loop, 3000);
  }
  // v1.2: Firestore ke har onSnapshot ki ghalti pehle snapErr se guzre (script ka apna handler phir bhi chale — pehle jaisa)
  (function wrapSnap() {
    let F; try { F = require('firebase-admin/firestore'); } catch { return; }
    for (const C of [F.Query, F.DocumentReference]) {
      const P = C && C.prototype; if (!P || typeof P.onSnapshot !== 'function' || P.onSnapshot.__ntZ) continue;
      const orig = P.onSnapshot;
      const w = function (onNext, onError) {
        const cb = function (e) { try { (w.__h || (() => {}))(e); } catch {} if (typeof onError === 'function') return onError.call(this, e); console.error(e); };
        return orig.call(this, onNext, cb);
      };
      w.__ntZ = 1; w.__h = snapErr; P.onSnapshot = w;
    }
  })();
  function fsBad(e) { const m = String((e && (e.message || e.code)) || e || ''); if (!(FS_NET.test(m) || (e && (e.code === 4 || e.code === 14)))) return; if (!fsBadAt) fsBadAt = Date.now(); fsJudge(m).catch(() => {}); }
  function fsOk() { fsBadAt = 0; }
  const dropPool = () => { const p = pool; pool = null; try { p && p.close(); } catch {} };
  async function sqlCheck() {
    const sql = require('mssql');
    if (!pool || !pool.connected) { dropPool(); pool = await new sql.ConnectionPool({ ...require('./sql-config.js'), pool: { max: 1, min: 0, idleTimeoutMillis: 120000 }, requestTimeout: 20000, connectionTimeout: 15000 }).connect(); }
    await pool.request().query('SELECT 1 AS ok');
  }
  async function fsCheck() {
    let A, F; try { A = require('firebase-admin/app'); F = require('firebase-admin/firestore'); } catch { return; }   // is PC par Firebase hi nahi (NT-PRINT awaz-only)
    if (!A.getApps().length) return;   // script ne abhi Firebase shuru nahi kiya
    const { getFirestore } = F;
    await getFirestore().collection('businesses').doc('noor-traders').collection('blueAccess').doc('pcPing').get();
  }
  async function check() {
    if (busy) return; busy = true; n++;
    try {
      if (o.sql) await within(sqlCheck(), Number(o.sqlMs) || 25000, 'POS SQL');
      if (o.firebase !== false && (n % fsEvery === 1 || fsBadAt)) {   // v1.1: Firebase ki ghalti ke baad har minute; ghalti alag gini (fails nahi)
        try { await within(fsCheck(), Number(o.fsMs) || 30000, 'Firebase'); fsOk(); }
        catch (e) { log(`Firebase jaanch fail: ${e.message}`); fsBad(e); }
      }
      if (fails) log('jaanch theek — phir se zinda');
      fails = 0; beat();
    } catch (e) {
      fails++; dropPool();
      log(`jaanch fail (${fails}/5): ${e.message}`);
      if (fails >= 5) { log('5 dafa lagatar fail — script band, bat dobara chalayegi'); process.exit(5); }
    } finally { busy = false; }
  }
  const timer = setInterval(check, every); timer.unref?.();
  setTimeout(check, 5000).unref?.();
  // v1.2: 📶 PC ka network badla (IP) = 15 s baad Firebase jaanch (atka rabta jaldi pakra jaye)
  let ipS = ''; try { ipS = require('./net-mode.js').ipSig(); } catch {}
  const netT = setInterval(() => {
    let s = ''; try { s = require('./net-mode.js').ipSig(); } catch { return; }
    if (s === ipS) return; const was = ipS; ipS = s; if (!was) return;
    netAt = Date.now(); log('📶 PC ka network badla — 15 s mein Firebase ka rabta jaancha jayega');
    setTimeout(() => { if (o.firebase === false) return; within(fsCheck(), Number(o.fsMs) || 30000, 'Firebase').then(() => fsOk()).catch(e => { log(`Firebase jaanch fail (network badalne ke baad): ${e.message}`); fsBad(e); }); }, 15000).unref?.();
  }, 15000); netT.unref?.();
  // chowkidar: chakkar had se lamba = atka hua
  function guard(fn, ms, label = 'kaam') {
    return async (...a) => {
      const t = setTimeout(() => { log(`CHOWKIDAR: ${label} ${Math.round(ms / 60000)} min se atka — script band, bat dobara chalayegi`); process.exit(4); }, ms);
      t.unref?.();
      try { return await fn(...a); } finally { clearTimeout(t); }
    };
  }
  return { beat, guard, check, fsBad, fsOk, setIdle: fn => { idleFn = typeof fn === 'function' ? fn : null; }, _snapErr: snapErr, _state: () => ({ n, fails, fsBadAt, netAt, snapN, snapPend }) };
};
