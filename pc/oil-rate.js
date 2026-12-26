// 🛢 oil-rate.js v1.0 (22 Dec 2026, malik ne dealer ki LOCAL MARKET RATE LIST bheji — RBD 16600 · Olein 16700 · Vacuum 508 — 'ya rate tum nikal sakte ho' -> plan ->
//   'Haan tum is hisaab se rate bana lo · is ko aaj ka hi shumar kar lo'):
//   Local rate kisi khuli site par roz nahi milta. Is liye: BUNYAD = dealer ki aakhri list (malik tasveer / likh kar bheje), aur us din ka Malaysia palm (Bursa) + dollar.
//   ANDAZA = bunyad + (Malaysia ki tabdeeli Rs / kilo) x TAX. Nayi list aate hi bunyad nayi + pichhla andaza kitna sahi nikla woh bhi likha jata hai.
//   Business number par SIRF malik: 'rate' = aaj ka andaza · 'rate 16600 16700 508' = list likh kar · tasveer + 'rate' = tasveer se (wa-parchi, Gemini SIRF parhne mein).
//   Malaysia: Business Recorder ki palm khabar (roz 2-3) · dollar: open.er-api.com. Cache C:\khata-sync\mandi\palm.json (wa-out bharta hai; wa-parchi / kh-wa parhte hain).
//   Data: blueAccess/oilRate {d: {<din>: {r, o, v, at, by, m ringgit/ton, k Rs fi ringgit, pd palm ki tareekh}}}. Yeh ANDAZA hai — guarantee kabhi nahi likhni.
'use strict';
const fs = require('fs'), path = require('path');
const VER = '1.1';   // v1.1 (26 Dec 2026): 🧮 'rate' ke neeche ghee / tel aage ka tajziya (tel-tajziya.js) · Malaysia ab mandi wali file se — Business Recorder dukan ke PC ko 403 deta hai (36 dafa), us se maangna BAND (BR_ON)
const MANN = 37.324;     // tel ka mann (kilo)
const TAX = 1.2;         // Malaysia ka 1 rupya barhe to yahan ~1.20 (sales tax waghera) — andaza; dealer ki lists se jaancho
const BR_ON = false;
const HOST = 'https://www.brecorder.com', PAGES = ['/trends/malaysian-palm-oil', '/trends/palm-oil'], FX = 'https://open.er-api.com/v6/latest/USD';
// 22 Dec ki dealer list (malik ki tasveer); Malaysia 21 Dec ka band bhao (list us ke baad ki), dollar open.er-api 21 Dec
const SEED = { '2026-12-22': { r: 16600, o: 16700, v: 508, at: Date.UTC(2026, 11, 22, 9, 0), by: 'tasveer', m: 4676, k: 66.1025, pd: Date.UTC(2026, 11, 21, 10, 34) } };
const RATE_RE = /^\s*(?:aa?j\s+k[aei]\s+)?(?:tel\s+k[aei]\s+)?rates?\s*[:\-.,]*\s*(?:(?:kya|kia|kiya|h[ae]i?|ba?tao|do|list|\?|\.)\s*)*(?:$|(?=\d)|(?=rbd\b)|(?=ol[a-z]{1,6}\b)|(?=vac[a-z]*\b))/i;
const LIM = { r: [6000, 40000], o: [6000, 40000], v: [200, 1500] }, NM = { r: 'RBD', o: 'Olein', v: 'Vacuum' };
const nf = n => Math.round(Number(n) || 0).toLocaleString('en-US');
const pk = t => new Date(Number(t) + 5 * 3600000), dayOf = t => pk(t).toISOString().slice(0, 10);
const DIN = ['Itwar', 'Peer', 'Mangal', 'Budh', 'Jumeraat', 'Juma', 'Hafta'], MAH = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const UMAH = ['جنوری', 'فروری', 'مارچ', 'اپریل', 'مئی', 'جون', 'جولائی', 'اگست', 'ستمبر', 'اکتوبر', 'نومبر', 'دسمبر'];
const dTxt = day => { const d = new Date(day + 'T00:00:00Z'); return `${DIN[d.getUTCDay()]} ${d.getUTCDate()} ${MAH[d.getUTCMonth()]}`; };
const dUr = day => { const d = new Date(day + 'T00:00:00Z'); return `${d.getUTCDate()} ${UMAH[d.getUTCMonth()]}`; };
const daysBetween = (a, b) => Math.round((Date.parse(b + 'T00:00:00Z') - Date.parse(a + 'T00:00:00Z')) / 864e5);

// 'rate rbd 16600 olein 16700 vacuum 508' · 'rate 16600 16700 508' · '16,600' -> {r,o,v} (jo mila) ya null
function parseTxt(t) {
  const s = String(t || '').toLowerCase().replace(RATE_RE, ' ').replace(/(\d),(?=\d{3}\b)/g, '$1'), out = {};
  const pick = (k, re) => { const m = re.exec(s); if (m) out[k] = Number(m[1]); };
  pick('r', /\brbd\D{0,12}(\d{3,6}(?:\.\d+)?)/); pick('o', /\bol[a-z]{1,6}\D{0,12}(\d{3,6}(?:\.\d+)?)/); pick('v', /\bvac[a-z]*\D{0,12}(\d{3,6}(?:\.\d+)?)/);
  if (!Object.keys(out).length) { const N = (s.match(/\d{3,6}(?:\.\d+)?/g) || []).map(Number); const big = N.filter(n => n >= LIM.r[0]), sm = N.filter(n => n < LIM.r[0]); if (big[0]) out.r = big[0]; if (big[1]) out.o = big[1]; if (sm[0]) out.v = sm[0]; }
  return Object.keys(out).length ? out : null;
}
const clean = x => { const o = {}; for (const k of ['r', 'o', 'v']) { const n = Number(String((x && x[k]) == null ? '' : x[k]).replace(/[^\d.]/g, '')); if (n > 0) o[k] = n; } return o; };
const badOf = x => Object.keys(x).filter(k => x[k] < LIM[k][0] || x[k] > LIM[k][1]);

// ---- Malaysia ----
const strip = h => String(h || '').replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/&nbsp;|&#160;/g, ' ').replace(/&#36;/g, '$').replace(/\s+/g, ' ');
function linksOf(html) { const S = new Map(); for (const m of String(html || '').matchAll(/\/news\/(\d{6,})\/([a-z0-9-]*palm[a-z0-9-]*)/gi)) S.set(m[1], HOST + '/news/' + m[1] + '/' + m[2]); return S; }
function articleOf(html) {
  const t = strip(html), m = /(?:to|at)\s+([\d,]{5,6})\s+ringgit(?:\s*\(\$\s?([\d,.]+)\))?\s*(?:a|per)\s+(?:metric\s+)?ton(.{0,40})/i.exec(t); if (!m) return null;
  const p = /article:published_time"?\s+content="([^"]+)"/i.exec(html) || /content="([^"]+)"\s+property="article:published_time"/i.exec(html), at = p ? Date.parse(p[1]) : NaN, n = Number(m[1].replace(/,/g, ''));
  if (!(n > 1500 && n < 15000) || !Number.isFinite(at)) return null;
  const c = /contract for (\w+) delivery/i.exec(t); return { m: n, at, cl: /close/i.test(m[3]) ? 1 : 0, c: c ? c[1].slice(0, 10) : '' };
}

// ---- hisaab ----
// bunyad b {r,o,v,m,k} + abhi ka palm P {m,k} -> {r,o,v,kg} (kg = Rs / kilo tabdeeli) ya null
function estimate(b, P) {
  if (!b || !(b.m > 0) || !(b.k > 0) || !P || !(P.m > 0) || !(P.k > 0)) return null;
  const kg = (P.m * P.k - b.m * b.k) / 1000 * TAX, e = { kg };
  if (b.r) e.r = Math.round((b.r + kg * MANN) / 10) * 10; if (b.o) e.o = Math.round((b.o + kg * MANN) / 10) * 10; if (b.v) e.v = Math.round(b.v + kg);
  return e;
}
const arrow = d => Math.abs(d) < 0.5 ? '= wahi' : (d > 0 ? '↑ ' : '↓ ') + nf(Math.abs(d));

function make({ DIR, biz, log, fetchFn }) {
  const L = (...a) => { try { log('🛢 tel rate:', ...a); } catch {} }, get = fetchFn || ((...a) => fetch(...a));
  const root = path.join(DIR, 'mandi'), F = path.join(root, 'palm.json'), REF = biz.collection('blueAccess').doc('oilRate');
  const cache = () => { try { return JSON.parse(fs.readFileSync(F, 'utf8')) || {}; } catch { return {}; } };
  const put = c => { try { fs.mkdirSync(root, { recursive: true }); fs.writeFileSync(F + '.tmp', JSON.stringify(c)); fs.renameSync(F + '.tmp', F); } catch (e) { L('palm.json: ' + e.message); } };
  const page = async (u, ms) => { const ac = new AbortController(), t = setTimeout(() => ac.abort(), ms || 12000); try { const r = await get(u, { signal: ac.signal, headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/130 Safari/537.36', Accept: 'text/html,application/json' } }); if (!r.ok) throw Error('HTTP ' + r.status); return await r.text(); } finally { clearTimeout(t); } };
  let TT = null; try { TT = require('./tel-tajziya.js').make({ DIR, log }); } catch (e) { L('⚠️ tel-tajziya nahi chala: ' + e.message); }
  // band bhao: mandi wali file (tel-hist) ya purani cache — jo nayi ho
  const bhao = c => { let q = null; try { q = TT && TT.palm(); } catch {} return q && !(c.p && c.p.at > q.at + 864e5) ? { m: q.m, at: q.at, cl: 1 } : c.p; };
  let running = null;
  const refresh = () => running || (running = (async () => {
    const c = cache(), now = Date.now(); let err = '';
    if (BR_ON) try {
      const S = new Map(); let pe = '';
      for (const p of PAGES) { try { for (const [k, v] of linksOf(await page(HOST + p))) S.set(k, v); } catch (e) { pe = String(e.message || e); } }
      if (!S.size) throw Error('khabar ki list nahi khuli' + (pe ? ' (' + pe + ')' : ''));
      const done = c.a || {}; let n = 0;
      for (const id of [...S.keys()].sort((a, b) => Number(b) - Number(a)).slice(0, 8)) { if (done[id]) { if (done[id].m) break; continue; } if (n++ >= 4) break; const a = articleOf(await page(S.get(id))); done[id] = a || { x: 1 }; if (a) break; }
      const ids = Object.keys(done).sort((a, b) => Number(b) - Number(a)).slice(0, 60); c.a = {}; for (const i of ids) c.a[i] = done[i];
      const best = ids.map(i => done[i]).filter(a => a.m).sort((x, y) => y.at - x.at)[0]; if (!best) throw Error('khabar mein ringgit ka rate nahi mila');
      if (!c.p || c.p.m !== best.m) L(`Malaysia ${best.m} ringgit (${dayOf(best.at)}${best.cl ? ' band' : ''})`); c.p = best; c.pAt = now;
    } catch (e) { err = 'Malaysia: ' + String((e && e.message) || e).slice(0, 90); }
    if (!(c.k > 0) || now - Number(c.kAt || 0) > 6 * 3600000) { try { const j = JSON.parse(await page(FX)), R = j.rates || {}; if (!(R.PKR > 50 && R.MYR > 1)) throw Error('jawab ajeeb'); c.k = R.PKR / R.MYR; c.usd = R.PKR; c.kAt = now; } catch (e) { err += (err ? ' · ' : '') + 'dollar: ' + String((e && e.message) || e).slice(0, 60); } }
    c.err = err; c.at = now; if (err) L('⚠️ ' + err); put(c); return c;
  })().finally(() => { running = null; }));
  // cache 4 ghante se purani = pehle taza (hadd 20 s), warna jo hai
  async function palm() { let c = cache(); if (!(c.kAt && Date.now() - c.kAt < 7 * 3600000 && c.k > 0)) c = await Promise.race([refresh(), new Promise(r => setTimeout(() => r(cache()), 20000))]); const p = bhao(c); return p && c.k > 0 ? { m: p.m, k: c.k, at: p.at, cl: p.cl, usd: c.usd, err: c.err || '' } : { m: 0, k: 0, err: c.err || 'PC ko Malaysia ka rate abhi nahi mila' }; }
  async function days() { const s = await REF.get(), d = (s.exists && (s.data() || {}).d) || {}; const all = { ...SEED, ...d }; return Object.keys(all).filter(k => /^\d{4}-\d\d-\d\d$/.test(k) && all[k] && (all[k].r || all[k].o || all[k].v)).sort().map(day => ({ day, ...all[day] })); }
  const rowTxt = (k, n, x) => `${NM[k]}: *${nf(n)}*${k === 'v' ? ' kilo' : ` mann · Rs ${nf(n / MANN)} kilo`}${x || ''}`;
  const palmTxt = (P, b) => P.m ? `🌴 Malaysia: ${nf(P.m)} ringgit (${dTxt(dayOf(P.at))}${P.cl ? ' band' : ''})${b && b.m && b.m !== P.m ? ` · list ke waqt ${nf(b.m)} ${P.m > b.m ? '↑' : '↓'}` : ''}${Date.now() - P.at > 4 * 864e5 ? '\n⚠️ Malaysia ka yeh rate purana hai' : ''}` : `⚠️ Malaysia ka rate abhi nahi mila — ${P.err}`;
  const estRows = (b, e) => ['r', 'o', 'v'].filter(k => e[k]).map(k => rowTxt(k, e[k], ` (${arrow(e[k] - b[k])})`)).join('\n');
  const NAYI = 'Nayi list ki tasveer bhej kar *rate* likhein', WARN = '_Yeh andaza hai, pakka nahi — sauda dealer se pooch kar. ' + NAYI + ' to theek ho jayega._';

  async function answer(now) {
    now = now || Date.now(); const D = await days(), b = D[D.length - 1], P = await palm(), today = dayOf(now), old = daysBetween(b.day, today), e = estimate(b, P), same = b.day === today;
    let t = same ? `🛢 *Aaj ki list* — ${dTxt(b.day)}\n` + ['r', 'o', 'v'].filter(k => b[k]).map(k => rowTxt(k, b[k])).join('\n') + '\n\n' : '';
    if (e && !(same && Math.abs(e.kg * MANN) < 15)) t += `🛢 *${same ? 'Agla andaza (kal ka)' : 'Aaj ka andaza — ' + dTxt(today)}*\n${estRows(b, e)}\n`;
    else if (!same) t += `🛢 *Aakhri list* — ${dTxt(b.day)}\n` + ['r', 'o', 'v'].filter(k => b[k]).map(k => rowTxt(k, b[k])).join('\n') + '\n';
    if (!same) t += `Bunyad: ${dTxt(b.day)} ki list${old > 7 ? ` — ⚠️ ${old} din purani, nayi bhejein` : ''}\n`;
    let taj = ''; try { if (TT) taj = '\n\n━━━━━━━━━━\n' + TT.roman(now); } catch (x) { L('tajziya: ' + x.message); }
    return (t.trim() + '\n' + palmTxt(P, b) + '\n\n' + (e ? WARN : '_' + NAYI + '._')).trim() + taj;
  }
  // x = {r,o,v} -> jawab ki likhai. Ajeeb raqam = save nahi.
  async function save(x, by, now) {
    now = now || Date.now(); x = clean(x); const seen = Object.keys(x); if (!seen.length) return { ok: 0, txt: '✕ Rate samajh nahi aaya. Aise likhein: *rate 16600 16700 508* (RBD · Olein · Vacuum)' };
    const today = dayOf(now), D = await days(), b = [...D].reverse().find(q => q.day < today), sameDay = D.find(q => q.day === today), bad = badOf(x), ref = b || sameDay, how = by === 'tasveer' ? 'Tasveer mein yeh parha' : 'Aap ne yeh likha';
    const far = ref && daysBetween(ref.day, today) <= 21 ? seen.filter(k => ref[k] && Math.abs(x[k] - ref[k]) / ref[k] > 0.15) : [];
    if (bad.length || far.length) return { ok: 0, txt: `⚠️ ${how}: ${seen.map(k => NM[k] + ' ' + nf(x[k])).join(' · ')}\nYeh ${bad.length ? 'raqam ajeeb hai' : 'pichhli list se bohat door hai'}, is liye save NAHI kiya.\nSahi rate likh dein: *rate 16600 16700 508* (RBD · Olein · Vacuum)` };
    const P = await palm(), e = b ? estimate(b, P) : null, keep = sameDay ? clean(sameDay) : {}, row = { ...keep, ...x, at: now, by: String(by || '').slice(0, 12), m: P.m || 0, k: P.k || 0, pd: P.at || 0 };
    await REF.set({ d: { [today]: row }, at: now }, { merge: true }); L(`${today}: ${seen.map(k => k + ' ' + x[k]).join(' ')} (${by})`);
    let t = `✅ *Tel ka rate likh liya* — ${dTxt(today)}\n` + ['r', 'o', 'v'].filter(k => row[k]).map(k => rowTxt(k, row[k], b && b[k] ? ` (${arrow(row[k] - b[k])})` : '')).join('\n');
    if (b) t += `\n_Tabdeeli ${dTxt(b.day)} ki list se_`;
    if (e) { const c = ['r', 'o', 'v'].filter(k => x[k] && e[k]); if (c.length) t += '\n\n🎯 Mera andaza tha: ' + c.map(k => `${NM[k]} ${nf(e[k])} (${Math.abs(e[k] - x[k]) < 1 ? 'bilkul sahi' : nf(Math.abs(e[k] - x[k])) + ' ka farq'})`).join(' · '); }
    return { ok: 1, txt: t + '\n' + palmTxt(P) + (by === 'tasveer' ? '\n\n_AI ne tasveer parhi hai. Ghalat ho to sahi rate likh dein: *rate 16600 16700 508*_' : '') };
  }
  // 'reports' -> 10 ke upar: Urdu harf
  async function ur(now) {
    now = now || Date.now(); const D = await days(), b = D[D.length - 1], P = await palm(), e = estimate(b, P), one = x => [x.r && `RBD ${nf(x.r)}`, x.o && `اولین ${nf(x.o)}`, x.v && `ویکیوم ${nf(x.v)}`].filter(Boolean).join(' · ');
    let t = `🛢️ *تیل کی لوکل لسٹ* (${dUr(b.day)})\n${one(b)}\n(RBD اور اولین فی من، ویکیوم فی کلو)`;
    if (e && Math.abs(e.kg * MANN) >= 15) t += `\n*اب کا اندازہ:* ${one(e)}\nملائیشیا ${nf(b.m)} سے ${nf(P.m)} رنگٹ ${P.m > b.m ? 'اوپر' : 'نیچے'}۔ یہ اندازہ ہے، پکا ریٹ ڈیلر سے پوچھیں۔`;
    return t;
  }
  function auto() { const go = () => { const h = pk(Date.now()).getUTCHours(); if (h >= 8 && h < 23) refresh().catch(() => {}); }; setTimeout(go, 40000); setInterval(go, 2 * 3600000); L(`v${VER} — dollar har 6 ghante, Malaysia mandi wali file se`); }
  return { answer, save, ur, refresh, palm, days, auto };
}
const AI_ASK = 'This is a Pakistani edible oil dealer\'s LOCAL MARKET RATE LIST (palm oil). Read the printed prices exactly as written. Return ONLY JSON {"r": <RBD rate number or null>, "o": <Olein / Olien rate number or null>, "v": <Vacuum rate number or null>}. Never guess: a rate that is not clearly printed is null.';
module.exports = { make, RATE_RE, parseTxt, clean, estimate, articleOf, linksOf, AI_ASK, SEED, VER };
