// =========================================================
//  fs-bill.js v1.0 (2026-12-17, app v2.523.0) — 💳 FIRESTORE KA BILL (andaza) + BILLING KA HAAL
//  Malik: 'Firestore ka bill script mein jor do — khatam hone se pehle bhara ja sake' + plan OK.
//  doctor.js (sirf SERVER PC, BLOCKED nahi) chalata hai — har 60 min (aur app ke '🔄 Abhi taza' par):
//    • Google Cloud Monitoring se Blue Khata ke Firestore ki ginti — document reads / writes / deletes (ghante-war, phir din-war) + kul data (GB).
//    • Is se is mahine ka ANDAZA kharcha (Google ki aam qeemat: reads $0.03 · writes $0.09 · deletes $0.01 fi 1 lakh, roz ki muft hadd
//      50k / 20k / 20k, data 1 GB muft). Muft hadd Google ke Pacific din par lagti hai — hisaab bhi usi din par. Asal bill / baqi balance
//      Google kisi script ko nahi deta — wo sirf Google ke billing page par.
//    • Cloud Billing se: billing chalu hai ya band (25 Oct jaisa card decline = band).
//    → blueAccess/fsBill (app: Settings → 🖥️ PC scripts → 💳) + C:\khata-sync\fs-bill.txt.
//    • WhatsApp SIRF malik ko (waParchi.prFrom[0], waOut rp-fsb-*): billing band (har 6 ghante tak, theek = ✅) · mahine ka andaza hadd se upar
//      (mahine mein ek dafa) · ab tak ka kharcha hi hadd se upar (ek dafa). Setting blueAccess/fsBillCfg {lim Rs, r dollar rate, wa, req} — sirf malik.
//  Chaabi: wohi firebase-key.json (firebase-admin ka OAuth token, cloud-platform). Chaabi / token kabhi log / Firestore mein nahi.
//  Ijazat na ho (403) = wajah + Google ka link app mein (khamosh nahi). Sirf PARHTA hai — Google mein kuch nahi badalta, POS ko nahi chhoota. AI nahi.
// =========================================================
const fs = require('fs');
const path = require('path');
const https = require('https');
const VER = '1.0';
const H = 3600000, DAY = 24 * H, PKMS = 5 * H;
const PRICE = { r: 0.03 / 1e5, w: 0.09 / 1e5, x: 0.01 / 1e5, gbh: 0.000205479 };   // USD (Google ki aam qeemat, Standard edition)
const FREE = { r: 50000, w: 20000, x: 20000, gb: 1 };
const METRIC = {   // naya (Database) pehle, na mile to purana (firestore_instance)
  r: ['document/read_ops_count', 'document/read_count'],
  w: ['document/write_ops_count', 'document/write_count'],
  x: ['document/delete_ops_count', 'document/delete_count'],
};
const DEF = { lim: 2000, r: 285, wa: true };

const pkDay = t => new Date(t + PKMS).toISOString().slice(0, 10);
let PF = null;
try { PF = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Los_Angeles', year: 'numeric', month: '2-digit', day: '2-digit' }); } catch {}
function pacDay(t) {   // Google ki muft hadd Pacific din par
  if (PF) { try { const p = {}; for (const x of PF.formatToParts(new Date(t))) p[x.type] = x.value; if (p.year && p.month && p.day) return `${p.year}-${p.month}-${p.day}`; } catch {} }
  return new Date(t - 8 * H).toISOString().slice(0, 10);
}
function pacMonthStart(y, m) {   // m 1..12 → UTC ms jab Pacific mein us mahine ki 1 tareekh 00:00 (PDT = 07:00 UTC, PST = 08:00 UTC)
  const ny = m > 12 ? y + 1 : y, nm = m > 12 ? 1 : m;
  const a = Date.UTC(ny, nm - 1, 1, 7);
  return pacDay(a).slice(8, 10) === '01' ? a : Date.UTC(ny, nm - 1, 1, 8);
}
function dayCost(v, gb) {
  const [r, w, x] = v || [0, 0, 0];
  return Math.max(0, r - FREE.r) * PRICE.r + Math.max(0, w - FREE.w) * PRICE.w + Math.max(0, x - FREE.x) * PRICE.x
    + Math.max(0, (Number(gb) || 0) - FREE.gb) * PRICE.gbh * 24;
}
// hrs: { r: [[endMs, n]], w: […], x: […] } → din-war (PK + Pacific) + mahine ka andaza
function calc(hrs, now, gb) {
  const pk = {}, pac = {};
  const add = (o, k, i, n) => { (o[k] = o[k] || [0, 0, 0])[i] += n; };
  ['r', 'w', 'x'].forEach((key, i) => {
    for (const [end, n] of (hrs[key] || [])) { const t = end - 1; if (!(n > 0)) continue; add(pk, pkDay(t), i, n); add(pac, pacDay(t), i, n); }
  });
  const today = pacDay(now), y = +today.slice(0, 4), m = +today.slice(5, 7), mo = today.slice(0, 7);
  const ms0 = pacMonthStart(y, m), ms1 = pacMonthStart(y, m + 1);
  let mtd = 0, dd = 0;
  for (const [k, v] of Object.entries(pac)) if (k.slice(0, 7) === mo) { mtd += dayCost(v, gb); dd++; }
  const prev = Object.keys(pac).filter(k => k < today).sort().slice(-7);
  const avg7 = prev.length ? prev.reduce((s, k) => s + dayCost(pac[k], gb), 0) / prev.length : (mtd && now > ms0 ? mtd / Math.max(1, (now - ms0) / DAY) : 0);
  const rem = Math.max(0, (ms1 - now) / DAY);
  const proj = mtd + avg7 * rem;
  const days = Object.keys(pk).sort().slice(-8).reverse().map(k => [k, pk[k][0], pk[k][1], pk[k][2]]);
  return { mo, mtd, proj, avg7, dd, rem, days, pacToday: pac[today] || [0, 0, 0], ms0, ms1 };
}
function gErr(r, api, pid) {
  const e = (r.j && r.j.error) || {};
  const msg = String(e.message || r.t || '').replace(/\s+/g, ' ').slice(0, 180);
  const det = Array.isArray(e.details) ? e.details : [];
  const reason = det.map(d => d && d.reason).filter(Boolean)[0] || '';
  const act = det.map(d => d && d.metadata && d.metadata.activationUrl).filter(Boolean)[0] || '';
  if (!r.s) return { k: 'net', m: 'Google tak nahi pohancha: ' + msg.slice(0, 100) };
  if (reason === 'SERVICE_DISABLED' || /has not been used|is disabled|not been enabled/i.test(msg)) return { k: 'api', m: msg, u: act || `https://console.cloud.google.com/apis/library/${api}?project=${pid}` };
  if (r.s === 403) return { k: 'perm', m: msg };
  if (r.s === 401) return { k: 'auth', m: msg };
  return { k: 'err', m: (r.s + ' ' + msg).slice(0, 180) };
}
function getJ(url, tok, ms = 25000) {
  return new Promise(ok => {
    let done = false; const fin = x => { if (!done) { done = true; ok(x); } };
    try {
      const rq = https.get(url, { headers: { Authorization: 'Bearer ' + tok, Accept: 'application/json' }, timeout: ms }, res => {
        let b = ''; res.setEncoding('utf8');
        res.on('data', c => { if (b.length < 4e6) b += c; });
        res.on('end', () => { let j = null; try { j = JSON.parse(b); } catch {} fin({ s: res.statusCode, j, t: b.slice(0, 300) }); });
        res.on('error', e => fin({ s: 0, j: null, t: String(e && e.message || e) }));
      });
      rq.on('timeout', () => rq.destroy(new Error('waqt khatam')));
      rq.on('error', e => fin({ s: 0, j: null, t: String(e && e.message || e) }));
    } catch (e) { fin({ s: 0, j: null, t: String(e && e.message || e) }); }
  });
}
const iso = t => new Date(t).toISOString();
const rs = n => 'Rs ' + Math.round(Number(n) || 0).toLocaleString('en-US');
const num = n => Math.round(Number(n) || 0).toLocaleString('en-US');

module.exports = function start(ctx) {   // ctx: { fb, log, dir, blocked() }
  const log = (...a) => { try { ctx.log('💳 fs-bill: ' + a.join(' ')); } catch {} };
  const SF = path.join(ctx.dir, 'fs-bill.json'), TF = path.join(ctx.dir, 'fs-bill.txt');
  let S = {}; try { S = JSON.parse(fs.readFileSync(SF, 'utf8')) || {}; } catch {}
  const save = () => { try { fs.writeFileSync(SF, JSON.stringify(S)); } catch {} };
  let cfg = { ...DEF }, busy = false, lastRun = 0, lastReq = Number(S.lastReq) || 0, tokC = null, unsub = null;
  const biz = () => { const d = ctx.fb(); return d ? d.collection('businesses').doc('noor-traders') : null; };

  function cred() {
    try { const A = require('firebase-admin/app'); const app = A.getApps()[0]; return app && app.options && app.options.credential; } catch { return null; }
  }
  function keyInfo() {   // sirf project_id + client_email — chaabi kabhi nahi
    const c = cred() || {};
    let pid = c.projectId || '', sa = c.clientEmail || '';
    if (!pid || !sa) { try { const k = JSON.parse(fs.readFileSync(path.join(ctx.dir, 'firebase-key.json'), 'utf8')); pid = pid || k.project_id || ''; sa = sa || k.client_email || ''; } catch {} }
    return { pid: String(pid), sa: String(sa) };
  }
  async function token() {
    if (tokC && tokC.exp > Date.now() + 120000) return tokC.t;
    const c = cred(); if (!c || typeof c.getAccessToken !== 'function') throw new Error('Firebase chaabi se token nahi bana');
    const t = await c.getAccessToken();
    tokC = { t: t.access_token, exp: Date.now() + (Number(t.expires_in) || 3000) * 1000 };
    return tokC.t;
  }
  async function series(tok, pid, metric, t0, t1, aligner, period) {
    const q = new URLSearchParams({
      filter: `metric.type="firestore.googleapis.com/${metric}"`,
      'interval.startTime': iso(t0), 'interval.endTime': iso(t1),
      'aggregation.alignmentPeriod': period + 's', 'aggregation.perSeriesAligner': aligner, 'aggregation.crossSeriesReducer': 'REDUCE_SUM',
    });
    const out = []; let pt = '', n = 0;
    for (let i = 0; i < 12; i++) {
      const r = await getJ(`https://monitoring.googleapis.com/v3/projects/${encodeURIComponent(pid)}/timeSeries?${q}${pt ? '&pageToken=' + encodeURIComponent(pt) : ''}`, tok);
      if (r.s !== 200 || !r.j) return { err: gErr(r, 'monitoring.googleapis.com', pid) };
      for (const ts of r.j.timeSeries || []) { n++; for (const p of ts.points || []) { const v = p.value || {}; out.push([Date.parse(p.interval && p.interval.endTime), Number(v.int64Value != null ? v.int64Value : v.doubleValue) || 0]); } }
      pt = r.j.nextPageToken || ''; if (!pt) break;
    }
    return { pts: out, n };
  }
  async function counts(tok, pid, t0, t1) {
    const hrs = {}, used = {};
    for (const k of ['r', 'w', 'x']) {
      let got = null, err = null;
      for (const m of METRIC[k]) {
        const r = await series(tok, pid, m, t0, t1, 'ALIGN_SUM', 3600);
        if (r.err) { err = err || r.err; if (r.err.k === 'perm' || r.err.k === 'api' || r.err.k === 'auth' || r.err.k === 'net') break; continue; }
        if (r.n > 0 || !got) { got = r; used[k] = m; }
        if (r.n > 0) break;
      }
      if (!got) return { err };
      hrs[k] = got.pts;
    }
    return { hrs, used };
  }
  async function storage(tok, pid, t1) {
    const r = await series(tok, pid, 'storage/data_and_index_storage_bytes', t1 - 26 * H, t1, 'ALIGN_MAX', 3600);
    if (r.err || !r.pts.length) return null;
    const last = r.pts.sort((a, b) => b[0] - a[0])[0];
    return Math.round((last[1] / 1073741824) * 1000) / 1000;
  }
  async function billing(tok, pid) {
    const r = await getJ(`https://cloudbilling.googleapis.com/v1/projects/${encodeURIComponent(pid)}/billingInfo`, tok, 20000);
    if (r.s !== 200 || !r.j) return { err: gErr(r, 'cloudbilling.googleapis.com', pid) };
    const o = { be: r.j.billingEnabled === true, ba: String(r.j.billingAccountName || '') };
    if (o.ba) {   // account khula hai? (ijazat na ho to chup)
      const a = await getJ(`https://cloudbilling.googleapis.com/v1/${o.ba}`, tok, 20000);
      if (a.s === 200 && a.j) { o.bo = a.j.open === true; o.cur = String(a.j.currencyCode || ''); o.bn = String(a.j.displayName || '').slice(0, 60); }
    }
    return o;
  }
  async function malikTo(b) {
    try { const w = await b.collection('blueAccess').doc('waParchi').get(); const f = w.exists ? w.data().prFrom : null; return String((Array.isArray(f) ? f[0] : f) || '').replace(/\D/g, ''); } catch { return ''; }
  }
  async function wa(b, tag, txt) {
    if (cfg.wa === false) return false;
    const to = await malikTo(b); if (to.length < 10) { log('⚠️ malik ka WhatsApp number (setting ①) nahi'); return false; }
    const eid = 'rp-fsb-' + tag;
    try { await b.collection('waOut').doc(eid).create({ st: 'new', at: Date.now(), to, nm: 'Malik', kind: 'rem', eid, txt }); log('📲 ' + tag); return true; }
    catch (e) { if (/exists/i.test(e.message)) return true; log('⚠️ WhatsApp: ' + String(e.message).slice(0, 80)); return false; }
  }

  async function run(why) {
    if (busy) return; try { if (ctx.blocked && ctx.blocked()) return; } catch {}
    const b = biz(); if (!b) return;
    busy = true; lastRun = Date.now();
    const now = Date.now(), out = { v: VER, at: now, why: String(why || '').slice(0, 30) };
    try {
      const { pid, sa } = keyInfo(); out.pid = pid; out.sa = sa;
      if (!pid) throw new Error('project_id nahi mila');
      let tok; try { tok = await token(); } catch (e) { throw new Error('Google token: ' + String(e && e.message || e).slice(0, 100)); }
      const t1 = Math.floor(now / H) * H;
      const today = pacDay(now), y = +today.slice(0, 4), m = +today.slice(5, 7);
      const t0 = Math.min(pacMonthStart(y, m), Math.floor((now - 9 * DAY) / H) * H);
      const c = await counts(tok, pid, t0, t1);
      if (c.err) out.mErr = c.err;
      else {
        const gb = await storage(tok, pid, t1);
        const k = calc(c.hrs, now, gb);
        Object.assign(out, { ok: 1, mo: k.mo, mtd: +k.mtd.toFixed(4), proj: +k.proj.toFixed(4), avg7: +k.avg7.toFixed(4), dd: k.dd, d: JSON.stringify(k.days), pt: k.pacToday, gb, used: c.used });
      }
      const bl = await billing(tok, pid);
      if (bl.err) out.bErr = bl.err; else Object.assign(out, bl);
      out.pr = { r: PRICE.r * 1e5, w: PRICE.w * 1e5, x: PRICE.x * 1e5, gb: +(PRICE.gbh * 24 * 30).toFixed(4) };
    } catch (e) { out.err = String(e && e.message || e).slice(0, 180); }
    try { await b.collection('blueAccess').doc('fsBill').set(out); } catch (e) { log('⚠️ fsBill likhna: ' + String(e.message).slice(0, 80)); }
    try { fs.writeFileSync(TF, txtOf(out), 'utf8'); } catch {}
    try { await alerts(b, out); } catch (e) { log('⚠️ alerts: ' + String(e && e.message || e).slice(0, 80)); }
    const r = Number(cfg.r) || DEF.r;
    log(out.ok ? `${out.mo}: ab tak ${rs(out.mtd * r)} · andaza ${rs(out.proj * r)} · billing ${out.be === true ? 'chalu' : out.be === false ? 'BAND' : '?'}`
      : '✕ ' + (out.err || (out.mErr && out.mErr.m) || '?').slice(0, 120));
    busy = false;
  }

  async function alerts(b, o) {
    const r = Number(cfg.r) || DEF.r, lim = Number(cfg.lim) || DEF.lim, now = Date.now();
    const off = o.be === false || o.bo === false;
    const link = `https://console.cloud.google.com/billing?project=${o.pid}`;
    if (off) {
      if (!S.offAt || now - Number(S.offSent || 0) > 6 * H) {
        const sent = await wa(b, 'off-' + now, `🔴 Firebase (Blue Khata) ki BILLING BAND hai${o.bo === false ? ' — billing account band / suspend' : ''}.\nMuft hadd ke baad app / PC scripts ruk jayengi (25 Oct jaisa).\nCard / payment theek karein: ${link}`);
        if (sent) { S.offSent = now; S.offAt = S.offAt || now; save(); }
      }
    } else if (S.offAt && (o.be === true)) {
      await wa(b, 'on-' + now, '✅ Firebase (Blue Khata) ki billing wapas CHALU hai.');
      S.offAt = 0; S.offSent = 0; save();
    }
    if (o.ok && o.mo) {
      const proj = o.proj * r, mtd = o.mtd * r;
      if (proj > lim && S.limMo !== o.mo && (o.dd >= 3 || mtd > lim)) {
        const sent = await wa(b, 'lim-' + o.mo, `💳 Firestore (Blue Khata) ka is mahine ka ANDAZA ${rs(proj)} — aap ki hadd ${rs(lim)} se upar.\nAb tak: ${rs(mtd)} · roz ka aam ${rs(o.avg7 * r)}.\nAsal bill Google par: ${link}`);
        if (sent) { S.limMo = o.mo; save(); }
      }
      if (mtd > lim && S.lim2Mo !== o.mo) {
        const sent = await wa(b, 'lim2-' + o.mo, `⚠️ Firestore (Blue Khata) ka is mahine AB TAK ka kharcha ${rs(mtd)} — hadd ${rs(lim)} poori ho chuki.\nGoogle: ${link}`);
        if (sent) { S.lim2Mo = o.mo; save(); }
      }
    }
  }

  function txtOf(o) {
    const r = Number(cfg.r) || DEF.r, L = [`💳 FIRESTORE KA BILL (andaza) — PC ne likha ${new Date(Date.now() + PKMS).toISOString().slice(0, 16).replace('T', ' ')} (Pakistan)`];
    if (o.err) L.push('✕ ' + o.err);
    if (o.mErr) L.push('✕ ginti: ' + o.mErr.k + ' — ' + o.mErr.m + (o.mErr.u ? ' · ' + o.mErr.u : ''));
    if (o.ok) {
      L.push(`Mahina ${o.mo}: ab tak ${rs(o.mtd * r)} ($${o.mtd.toFixed(2)}) · poore mahine ka andaza ${rs(o.proj * r)} ($${o.proj.toFixed(2)}) · roz ka aam ${rs(o.avg7 * r)}`);
      L.push(`Data: ${o.gb != null ? o.gb + ' GB' : '?'} · dollar ${r}`);
      try { for (const [d, a, w, x] of JSON.parse(o.d || '[]')) L.push(`${d}: parhe ${num(a)} · likhe ${num(w)} · mitaye ${num(x)}`); } catch {}
    }
    L.push('Billing: ' + (o.bErr ? '? (' + o.bErr.k + ' — ' + o.bErr.m + ')' : o.be === true ? 'CHALU' : o.be === false ? 'BAND' : '?') + (o.bo === false ? ' · account BAND' : ''));
    return L.join('\r\n') + '\r\n';
  }

  function listen() {
    const b = biz(); if (!b) return setTimeout(listen, 60000);
    try {
      unsub = b.collection('blueAccess').doc('fsBillCfg').onSnapshot(s => {
        const d = s.exists ? (s.data() || {}) : {};
        cfg = { ...DEF, ...d };
        const rq = Number(d.req) || 0;
        if (rq > lastReq) { lastReq = rq; S.lastReq = rq; save(); if (Date.now() - rq < 30 * 60000) run('app se'); }
      }, e => { log('⚠️ setting: ' + String(e && e.message || e).slice(0, 60) + ' — 1 min baad dobara'); try { unsub && unsub(); } catch {} unsub = null; setTimeout(listen, 60000); });
    } catch (e) { setTimeout(listen, 60000); }
  }
  log('v' + VER + ' shuru');
  setTimeout(listen, 15000);
  setTimeout(() => run('shuru'), 45000);
  setInterval(() => { if (Date.now() - lastRun > 60 * 60000) run('ghanta'); }, 60000);
};
module.exports._t = { calc, dayCost, pacDay, pacMonthStart, pkDay, gErr, FREE, PRICE };
