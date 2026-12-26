// 📈 mandi-wa.js v1.0 (20 Dec 2026, malik: 'jin cheezon ka zikr kiya en sab par laga do · koi bhi badlao foran batana · WhatsApp kar do · din mein do dafa'):
//   Claude ki mandi report (scheduled task, subah + shaam) device bridge se C:\khata-sync\mandi\out\<naam>.txt (saadi likhai) ya .json {txt} likhti hai.
//   Yeh module (raat-report ke andar) har 20 s woh folder dekhta hai -> waOut 'rp-mk-<naam>' SIRF malik ko (waParchi.prFrom[0]) ->
//   file mandi\done mein. 'rp-' = reply 'print' se thermal bhi. Haal mandi\haal.json (Claude agli dafa dekhta hai paigham gaya ya nahi).
// v1.2 (22 Dec 2026, malik: 'daily ka SMS band karo' + 'mandi ki khabar bhi reports wale mein add kar do'): khud WhatsApp SIRF jab reportConfig.rz 1
//   (📊 'Roz khud bhejo' ON); warna file seedhi done mein (paigham nahi). Malik 'reports' -> 10 likhe = kh-wa v1.21 latest() se foran deta hai
//   (sab se nayi POORI khabar + us ke baad wali shaam ki tabdeeli; 18 ghante se purani = upar saaf likha). Firestore ka koi naya read nahi.
//   Sirf likhai, sirf malik, sirf is folder ki .json — kisi aur number / file ko kabhi nahi. AI yahan nahi (research Claude karta hai).
'use strict';
const fs = require('fs'), path = require('path');
const VER = '1.4';   // v1.4 (26 Dec): 🧮 tel-tajziya.js — Claude ki mandi\\tel-aaj.json (palm, soya, crude, ghee ke rate) har 20 s dekh kar hisaab mandi\\tel-hisaab.json mein · v1.3 (22 Dec, malik ki screenshot: 'Urdu mein hona chahiye'): khabar Urdu harf mein (Claude ka task 21 Dec dopahar se) — 'purani hai' wali line bhi Urdu; Roman wali purani khabar par ek line ke nayi Urdu mein aayegi
const MAX_BYTES = 20000, MAX_TXT = 6000, KEEP_DAYS = 30;
const bodyOf = f => { const raw = fs.readFileSync(f, 'utf8').replace(/^\uFEFF/, '').replace(/\r\n/g, '\n'); return String(f.endsWith('.txt') ? raw : ((JSON.parse(raw) || {}).txt || '')).trim().slice(0, MAX_TXT); };
// naam YYYYMMDD-HHMM (Pakistan waqt) -> { f, at, h }; '-r' (purana record) aur baqi naam yahan nahi
const nameOf = n => { const m = /^(\d{4})(\d{2})(\d{2})-(\d{2})(\d{2})\.(?:json|txt)$/.exec(n); return m ? { at: Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]) - 5 * 3600000, h: +m[4] } : null; };
const URX = /[\u0600-\u06FF]/, UDIN = ['اتوار', 'پیر', 'منگل', 'بدھ', 'جمعرات', 'جمعہ', 'ہفتہ'], UMAH = ['جنوری', 'فروری', 'مارچ', 'اپریل', 'مئی', 'جون', 'جولائی', 'اگست', 'ستمبر', 'اکتوبر', 'نومبر', 'دسمبر'];
const whenUr = at => { const d = new Date(at + 5 * 3600000), h = d.getUTCHours(); return `${UDIN[d.getUTCDay()]} ${d.getUTCDate()} ${UMAH[d.getUTCMonth()]}، ${h < 12 ? 'صبح' : h < 17 ? 'دوپہر' : h < 20 ? 'شام' : 'رات'} ${h % 12 || 12}:${String(d.getUTCMinutes()).padStart(2, '0')}`; };

// v1.2: sab se nayi khabar -> { txt, at, old } ya null. POORI = subah wali ya 1500+ harf; shaam wali chhoti (sirf tabdeeli) us ke neeche jurti hai.
function latest(DIR, now) {
  now = now || Date.now(); const root = path.join(DIR, 'mandi'), L = [];
  for (const d of ['out', 'done']) { let N = []; try { N = fs.readdirSync(path.join(root, d)); } catch {} for (const n of N) { const x = nameOf(n); if (x) L.push({ ...x, f: path.join(root, d, n) }); } }
  L.sort((a, b) => b.at - a.at); let top = null, full = null;
  for (const x of L.slice(0, 12)) { let t = ''; try { t = bodyOf(x.f); } catch { continue; } if (!t) continue; x.t = t; if (!top) top = x; if (x.h < 12 || t.length > 1500) { full = x; break; } }
  if (!top) return null;
  const noPrint = t => t.replace(/\n+[^\n]*(?:\*print\*|print = thermal)[^\n]*\s*$/i, '').trim();
  let txt = top.t; if (full && full !== top && top.at - full.at <= 48 * 3600000) txt = noPrint(full.t) + '\n\n━━━━━━━━━━\n' + top.t;
  const old = now - top.at > 18 * 3600000;
  const roman = !URX.test(top.t);
  if (old) txt = `⚠️ یہ خبر *${whenUr(top.at)}* کی ہے، اس کے بعد نئی نہیں بنی۔ نئی تب بنتی ہے جب دکان کے PC پر Claude ایپ کھلی ہو۔${roman ? '\nیہ پرانی خبر رومن میں ہے، نئی خبر اردو میں آئے گی۔' : ''}\n\n` + txt;
  return { txt: txt.slice(0, MAX_TXT), at: top.at, old };
}

function start({ DIR, biz, log }) {
  const L = (...a) => { try { log('📈 mandi:', ...a); } catch {} };
  const root = path.join(DIR, 'mandi'), OUT = path.join(root, 'out'), DONE = path.join(root, 'done'), BAD = path.join(root, 'bad'), HAAL = path.join(root, 'haal.json');
  try { for (const d of [OUT, DONE, BAD]) fs.mkdirSync(d, { recursive: true }); } catch (e) { L('folder nahi bana: ' + e.message); return; }
  const access = biz.collection('blueAccess');
  let busy = false, lastClean = 0, TT = null; try { TT = require('./tel-tajziya.js').make({ DIR, biz, log }); } catch (e) { L('⚠️ tel-tajziya nahi chala: ' + e.message); }
  const haal = x => { try { const old = fs.existsSync(HAAL) ? JSON.parse(fs.readFileSync(HAAL, 'utf8')) : {}; fs.writeFileSync(HAAL, JSON.stringify({ ...old, ...x, v: VER, at: new Date().toISOString() }, null, 1)); } catch {} };
  async function malik() {
    try { const w = await access.doc('waParchi').get(), pf = w.exists ? (w.data() || {}).prFrom : null; return String((Array.isArray(pf) && pf[0]) || '').replace(/\D/g, ''); } catch { return ''; }
  }
  async function khud() { const s = await access.doc('reportConfig').get(), c = s.exists ? s.data() || {} : {}; return c.rz === 1 || c.rz === true; }   // ghalti = throw (file wahin, agli dafa)
  const move = (f, to) => { const name = path.basename(f); let dst = path.join(to, name); if (fs.existsSync(dst)) dst = path.join(to, Date.now().toString(36) + '-' + name); try { fs.renameSync(f, dst); } catch (e) { L('file hatai nahi: ' + e.message); } };
  function clean() {
    if (Date.now() - lastClean < 6 * 3600e3) return; lastClean = Date.now();
    for (const d of [DONE, BAD]) { try { for (const n of fs.readdirSync(d)) { const p = path.join(d, n), st = fs.statSync(p); if (st.isFile() && Date.now() - st.mtimeMs > KEEP_DAYS * 864e5) fs.unlinkSync(p); } } catch {} }
  }
  async function tick() {
    if (busy) return; busy = true;
    try {
      clean(); if (TT) { try { await TT.tick(); } catch (e) { L('tel tajziya: ' + e.message); } }
      let names = []; try { names = fs.readdirSync(OUT).filter(n => /^[A-Za-z0-9_-]{1,60}\.(json|txt)$/.test(n)).sort(); } catch { return; }
      for (const n of names) {
        const f = path.join(OUT, n); let st; try { st = fs.statSync(f); } catch { continue; }
        if (!st.isFile() || Date.now() - st.mtimeMs < 3000) continue;   // abhi likhi ja rahi ho to agli dafa
        if (st.size > MAX_BYTES) { L(`${n}: bohat bari (${st.size} B) — nahi bheji`); haal({ err: n + ': bohat bari' }); move(f, BAD); continue; }
        let j; const raw = fs.readFileSync(f, 'utf8').replace(/^\uFEFF/, '').replace(/\r\n/g, '\n');
        if (n.endsWith('.txt')) j = { txt: raw };
        else { try { j = JSON.parse(raw); } catch (e) { L(`${n}: JSON ghalat — ` + e.message); haal({ err: n + ': JSON ghalat' }); move(f, BAD); continue; } }
        const txt = String((j && j.txt) || '').trim().slice(0, MAX_TXT);
        if (!txt) { L(`${n}: txt khali`); haal({ err: n + ': txt khali' }); move(f, BAD); continue; }
        let ok; try { ok = await khud(); } catch (e) { L('setting nahi parhi — baad mein: ' + e.message); return; }
        if (!ok) { L(`${n}: rakh li (${txt.length} harf) — khud bhejna BAND, malik 'reports' -> 10 likhe`); haal({ last: n, held: 1, keptAt: new Date().toISOString(), err: '' }); move(f, DONE); continue; }
        const to = await malik();
        if (!to) { L('malik ka number (waParchi.prFrom) nahi mila — baad mein'); haal({ err: 'malik ka number nahi mila' }); return; }
        const id = 'rp-mk-' + n.replace(/\.(json|txt)$/, '');
        try {
          await biz.collection('waOut').doc(id).create({ st: 'new', at: Date.now(), to, nm: 'Malik', kind: 'rem', eid: id, txt });
          L(`${n} -> WhatsApp (${txt.length} harf)`); haal({ last: n, held: 0, sentAt: new Date().toISOString(), err: '' });
        } catch (e) {
          if (/ALREADY_EXISTS|already exists/i.test(String(e.message || e))) { L(`${n}: pehle ja chuki`); }
          else { L(`${n}: waOut ghalti — ` + e.message); haal({ err: n + ': ' + String(e.message || e).slice(0, 120) }); return; }   // net ki ghalti = file wahin, agli dafa
        }
        move(f, DONE);
      }
    } catch (e) { L('ghalti: ' + e.message); }
    finally { busy = false; }
  }
  L(`v${VER} — ${OUT} dekh raha hai (har 20 s)`); haal({ on: 1 });
  setTimeout(tick, 8000); setInterval(tick, 20000);
}
module.exports = { start, latest, VER };
