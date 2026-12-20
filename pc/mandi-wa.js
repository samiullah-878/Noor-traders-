// 📈 mandi-wa.js v1.0 (20 Dec 2026, malik: 'jin cheezon ka zikr kiya en sab par laga do · koi bhi badlao foran batana · WhatsApp kar do · din mein do dafa'):
//   Claude ki mandi report (scheduled task, subah + shaam) device bridge se C:\khata-sync\mandi\out\<naam>.txt (saadi likhai) ya .json {txt} likhti hai.
//   Yeh module (raat-report ke andar) har 20 s woh folder dekhta hai -> waOut 'rp-mk-<naam>' SIRF malik ko (waParchi.prFrom[0]) ->
//   file mandi\done mein. 'rp-' = reply 'print' se thermal bhi. Haal mandi\haal.json (Claude agli dafa dekhta hai paigham gaya ya nahi).
//   Sirf likhai, sirf malik, sirf is folder ki .json — kisi aur number / file ko kabhi nahi. AI yahan nahi (research Claude karta hai).
'use strict';
const fs = require('fs'), path = require('path');
const VER = '1.1';   // v1.1: .txt bhi (saadi likhai = poora paigham)
const MAX_BYTES = 20000, MAX_TXT = 6000, KEEP_DAYS = 30;

function start({ DIR, biz, log }) {
  const L = (...a) => { try { log('📈 mandi:', ...a); } catch {} };
  const root = path.join(DIR, 'mandi'), OUT = path.join(root, 'out'), DONE = path.join(root, 'done'), BAD = path.join(root, 'bad'), HAAL = path.join(root, 'haal.json');
  try { for (const d of [OUT, DONE, BAD]) fs.mkdirSync(d, { recursive: true }); } catch (e) { L('folder nahi bana: ' + e.message); return; }
  const access = biz.collection('blueAccess');
  let busy = false, lastClean = 0;
  const haal = x => { try { const old = fs.existsSync(HAAL) ? JSON.parse(fs.readFileSync(HAAL, 'utf8')) : {}; fs.writeFileSync(HAAL, JSON.stringify({ ...old, ...x, v: VER, at: new Date().toISOString() }, null, 1)); } catch {} };
  async function malik() {
    try { const w = await access.doc('waParchi').get(), pf = w.exists ? (w.data() || {}).prFrom : null; return String((Array.isArray(pf) && pf[0]) || '').replace(/\D/g, ''); } catch { return ''; }
  }
  const move = (f, to) => { const name = path.basename(f); let dst = path.join(to, name); if (fs.existsSync(dst)) dst = path.join(to, Date.now().toString(36) + '-' + name); try { fs.renameSync(f, dst); } catch (e) { L('file hatai nahi: ' + e.message); } };
  function clean() {
    if (Date.now() - lastClean < 6 * 3600e3) return; lastClean = Date.now();
    for (const d of [DONE, BAD]) { try { for (const n of fs.readdirSync(d)) { const p = path.join(d, n), st = fs.statSync(p); if (st.isFile() && Date.now() - st.mtimeMs > KEEP_DAYS * 864e5) fs.unlinkSync(p); } } catch {} }
  }
  async function tick() {
    if (busy) return; busy = true;
    try {
      clean();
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
        const to = await malik();
        if (!to) { L('malik ka number (waParchi.prFrom) nahi mila — baad mein'); haal({ err: 'malik ka number nahi mila' }); return; }
        const id = 'rp-mk-' + n.replace(/\.(json|txt)$/, '');
        try {
          await biz.collection('waOut').doc(id).create({ st: 'new', at: Date.now(), to, nm: 'Malik', kind: 'rem', eid: id, txt });
          L(`${n} -> WhatsApp (${txt.length} harf)`); haal({ last: n, sentAt: new Date().toISOString(), err: '' });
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
module.exports = { start, VER };
