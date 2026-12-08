// =========================================================
//  phone-rep.js v1.0 (2026-12-09, app v2.459.0, md pkg v126) — 📡 MALIK KE PHONE KI MACRODROID REPORT dukan ke PC par
//  Malik: 'report email ki bajaye … es ko PC ke saath connect karwa lo, wo report bhejta rahe' + 'PC script mein bhi daal do' + OK.
//  Phone ka '📡 Phone report' macro (md/tools/phrep.py) har 30 min + update ke baad + app ke '📡 Abhi maango' par Firestore phoneRep/cur likhta hai
//    {k chaabi, w kyun, rv pkg version, t macros (ON / off naam  A<actions>), v variables (likhai sirf lambai <N>), ac accessibility, bt battery, at phone ka waqt}.
//  doctor.js (sirf SERVER PC, BLOCKED nahi) is ko chalata hai: har 60 s EK parhai; naya ho to C:\khata-sync\phone-report.txt (Claude yahan se parhta hai)
//    + phone-report-log.txt (har report ki ek line, aakhri 500). Chaabi (k) file / log mein KABHI nahi. Email wala purana raasta waise hi. AI nahi.
// =========================================================
const fs = require('fs');
const path = require('path');
const VER = '1.0';
const PK = 5 * 3600000;
const pkTime = t => { if (!(t > 0)) return '?'; const d = new Date(t + PK); const h = d.getUTCHours(), m = d.getUTCMinutes();
  return `${d.toISOString().slice(0, 10)} ${((h + 11) % 12) + 1}:${String(m).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`; };
const withIn = (p, ms) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error('hadd')), ms))]);
const ms = ts => { try { return ts && typeof ts.toMillis === 'function' ? ts.toMillis() : 0; } catch { return 0; } };

function render(d, upd) {
  const lines = String(d.t || '').split('\n').map(x => x.replace(/\r/g, '')).filter(Boolean);
  const on = lines.filter(x => x.startsWith('ON')).length, off = lines.length - on;
  const vars = String(d.v || '').trim().split(/\s+/).filter(Boolean);
  const out = [
    '📡 PHONE REPORT (MacroDroid) — malik ka phone',
    `Phone ka waqt   : ${pkTime(Number(d.at) || 0)}`,
    `Server par aaya : ${pkTime(upd)}`,
    `PC ne likha     : ${pkTime(Date.now())}`,
    `Kyun            : ${String(d.w || '?')}`,
    `Pkg (have5)     : v${String(d.rv || '?')}`,
    `Accessibility   : ${Number(d.ac) === 1 ? 'ON ✅' : 'BAND ⚠️'}`,
    `Battery         : ${Number(d.bt) >= 0 ? Number(d.bt) + '%' : '?'}`,
    `Macros          : ${lines.length} (ON ${on} · off ${off})`,
    '',
    '— MACROS (ON / off · naam · A = actions) —',
    ...lines,
    '',
    `— VARIABLES (${vars.length}; likhai sirf lambai <N>) —`,
  ];
  for (let i = 0; i < vars.length; i += 6) out.push(vars.slice(i, i + 6).join('  '));
  return out.join('\r\n') + '\r\n';
}

module.exports = function start(ctx) {   // ctx: { fb, log, dir, blocked() }
  const log = (...a) => { try { ctx.log('📡 phone-rep: ' + a.join(' ')); } catch {} };
  const S = { sig: '', busy: false, err: '' };
  const base = () => { const d = ctx.fb(); return d ? d.collection('businesses').doc('noor-traders') : null; };
  const F = path.join(ctx.dir, 'phone-report.txt'), L = path.join(ctx.dir, 'phone-report-log.txt');

  function logLine(d, upd) {
    const lines = String(d.t || '').split('\n').filter(Boolean), on = lines.filter(x => x.startsWith('ON')).length;
    const row = `${pkTime(upd)} · ${String(d.w || '?')} · v${String(d.rv || '?')} · acc ${Number(d.ac) === 1 ? 'ON' : 'BAND'} · bat ${Number(d.bt)}% · macros ${lines.length} (ON ${on})`;
    let old = [];
    try { old = fs.readFileSync(L, 'utf8').split(/\r?\n/).filter(Boolean); } catch {}
    old.push(row);
    fs.writeFileSync(L, old.slice(-500).join('\r\n') + '\r\n', 'utf8');
  }

  async function tick() {
    if (S.busy) return;
    try { if (ctx.blocked && ctx.blocked()) return; } catch {}
    const b = base(); if (!b) return;
    S.busy = true;
    try {
      const s = await withIn(b.collection('phoneRep').doc('cur').get(), 15000);
      if (!s.exists) { if (S.sig !== 'none') { S.sig = 'none'; log('abhi phone se koi report nahi aayi'); } return; }
      const d = s.data() || {}, upd = ms(s.updateTime);
      const sig = (Number(d.at) || 0) + '|' + upd;
      if (sig === S.sig) return;
      S.sig = sig;
      fs.writeFileSync(F, render(d, upd), 'utf8');
      logLine(d, upd);
      S.err = '';
      log(`nayi report (${String(d.w || '?')}, v${String(d.rv || '?')}) → phone-report.txt`);
    } catch (e) {
      const m = String(e && e.message || e).slice(0, 80);
      if (m !== S.err) { S.err = m; log('⚠ ' + m); }
    } finally { S.busy = false; }
  }
  log('v' + VER + ' shuru');
  setTimeout(tick, 20000);
  setInterval(tick, 60000);
};
module.exports._t = { render, pkTime };
