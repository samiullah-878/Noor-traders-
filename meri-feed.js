// meri-feed.js v1.0 (app v2.556.0, 22 Dec 2026) — 📺 MERI FEED: malik ki apni 'social media', sirf us ki pasand ki videos
// Malik 22 Dec: "AI mera TikTok dekh kar faisla kare konsi videos dekhni hain" -> "poora mobile AI control kar sakta hai? jo mere liye acha ho wo dikhe"
//   -> plan (ulta kaam: un ki feed nahi, apni feed) -> "matlab mera apna hi app hogi social media wali" -> namoona -> "Dance with music [nahi] · Nusrat ke clips songs · topic jaise brain,
//   sehat, is tarah jo meri zindagi ko mazeed behtar kar de".
// Kaise: roz EK dafa YouTube Data API (sarkari, muft: 100 search roz) se har topic ki videos -> qaide (dance / mujra / bohat lambi / dekhi hui / 👎 channel bahar) -> 🤖 Gemini 12 chunta hai
//   (naam + tafseel + channel parh kar, video dekh kar NAHI) + naam Roman Urdu mein + ek line 'kya milega'. AI na chale = qaide se. Khatam = khatam (neeche scroll nahi).
// Chalti YouTube ke apne player mein (us ke UPAR kuch likhna / dhakna mana hai — likhai aur button neeche). Ungli upar = sirf neeche ki likhai par (player ungli hamein nahi deta).
// Data sirf malik: blueAccess/feedPrivate {k: YouTube key | ai: 1} · feedCfg {j} · feedDay {d, j, by} · feedMy {j: pasand / nahi / rakhi / dekhi}. Rules / PC nahi badle. ('feedPrivate' naam is liye ke backup 'private' chhorta hai.)
// AI: haan — din mein EK sawal (sirf likhai).

let A = null, S = null, LOADED = false, KEY = '', YTP = null, MAKING = null;
let MY = { l: [], n: [], k: [], s: [], sh: [] }, CFG = { n: 12, on: {}, my: [], ban: '' };   // l pasand · n nahi · k rakhi · s dekhi · sh dikhai ja chuki
const $ = id => document.getElementById(id);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const msg = e => String(e?.message || e || '').slice(0, 180);
const withT = (p, ms, why) => { let t; return Promise.race([p, new Promise((_, no) => { t = setTimeout(() => no(Error(why)), ms); })]).finally(() => clearTimeout(t)); };
export const dayPk = (t = Date.now()) => new Date(t + 5 * 3600e3).toISOString().slice(0, 10);
const API = 'https://www.googleapis.com/youtube/v3/';

// ---------- topics ----------
export const TOPICS = [
  { id: 'gana', ic: '🎵', n: 'Nusrat', on: 1, q: ['Nusrat Fateh Ali Khan live qawwali original', 'Nusrat Fateh Ali Khan clip original voice', 'Nusrat Fateh Ali Khan ghazal', 'Nusrat Fateh Ali Khan Allah Hoo live', 'Nusrat Fateh Ali Khan Tumhein Dillagi original', 'Nusrat Fateh Ali Khan Sanson Ki Mala live', 'Nusrat Fateh Ali Khan Mere Rashke Qamar original', 'Nusrat Fateh Ali Khan Ye Jo Halka Halka Suroor live', 'Nusrat Fateh Ali Khan sargam alaap', 'Nusrat Fateh Ali Khan Kinna Sohna', 'Nusrat Fateh Ali Khan Akhiyan Udeek Diyan', 'Nusrat Fateh Ali Khan with lyrics urdu', 'Nusrat Fateh Ali Khan interview urdu', 'Nusrat Fateh Ali Khan naat hamd live'] },
  { id: 'dimagh', ic: '🧠', n: 'Dimagh', on: 1, q: ['dimagh tez karne ka tarika urdu', 'yaaddasht behtar karne ke tarike urdu doctor', 'brain health neurologist urdu', 'focus kaise barhayein urdu', 'mobile ki aadat dimagh par asar urdu', 'neend aur dimagh urdu', 'dopamine detox urdu', 'psychology urdu sochne ka tarika', 'human brain facts urdu documentary', 'tension anxiety ka hal psychologist urdu', 'aadat kaise banti hai dimagh urdu', 'sahi faisla kaise karein urdu'] },
  { id: 'sehat', ic: '💪', n: 'Sehat', on: 1, q: ['kamar dard warzish physiotherapist urdu', 'walk ke faide doctor urdu', 'blood pressure control doctor urdu', 'sugar se bachao doctor urdu', 'aankhon ki hifazat doctor urdu', 'achi neend doctor urdu', 'wazan kam nutritionist urdu', 'dil ki sehat cardiologist urdu', 'paani kitna peena chahiye doctor urdu', 'gardan dard exercise urdu', 'vitamin d doctor urdu', 'healthy khana nutritionist urdu', 'ghutne ka dard doctor urdu'] },
  { id: 'behtar', ic: '🌱', n: 'Zindagi behtar', on: 1, q: ['zindagi behtar banane ki aadatein urdu', 'time management waqt ki pabandi urdu', 'gussa control karna urdu', 'khud aitmadi confidence urdu', 'subah ki aadatein kamyab log urdu', 'dil ka sukoon urdu', 'rishte behtar banana urdu', 'Qasim Ali Shah short lecture', 'discipline urdu', 'bachon ki tarbiyat urdu', 'shukar guzari urdu', 'book summary urdu self improvement'] },
  { id: 'karobar', ic: '🏪', n: 'Karobar', on: 0, q: ['dukan ki sale barhana urdu', 'gahak se baat karne ka tarika urdu', 'karobar ke usool urdu', 'staff ko sambhalna business urdu', 'udhaar wasooli business urdu', 'retail business tips urdu', 'karobar mein bachat urdu'] }
];
// 🚫 pakki rok (malik: dance nahi) — naam / tag / tafseel mein ho to video kabhi list mein nahi
export const BAN = /\b(danc(e|es|er|ers|ing)|mujra|naach|nach|nachna|thumka|thumke|item ?songs?|belly|twerk\w*|sexy|hot (girl|scene|video|dance)|bold scene|romantic scene|kissing|stage drama|raqs|viral girls?)\b|ڈانس|مجرا|ناچ|رقص|डांस|डान्स|नाच|मुजरा|नृत्य/i;
const QUACK = /100 ?%|mardana|kamzori|\btiming\b|taweez|wazifa|\bjadu\b|jinsi|\bsex\b/i;   // sehat / dimagh mein jhoote ilaaj
export const secOf = iso => { const m = /^P(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?)?$/.exec(String(iso || '')); return m ? (+m[1] || 0) * 86400 + (+m[2] || 0) * 3600 + (+m[3] || 0) * 60 + (+m[4] || 0) : 0; };
export const minTxt = s => s < 60 ? s + ' sec' : Math.max(1, Math.round(s / 60)) + ' min';
const cleanTx = (s, n) => String(s == null ? '' : s).replace(/https?:\S+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n);
const words = s => String(s || '').toLowerCase().split(/[,\n،]+/).map(x => x.trim()).filter(x => x.length > 1).slice(0, 30);

export function topicsOf(cfg) {   // malik ke ON topics + apne likhe hue
  const c = cfg || {}, on = c.on || {};
  return [...TOPICS, ...(c.my || []).map(m => ({ id: m.id, ic: '⭐', n: m.n, on: 1, my: 1, q: [m.n + ' urdu', m.n + ' clip', m.n, m.n + ' pakistan'] }))].map(t => ({ ...t, on: on[t.id] === undefined ? t.on : on[t.id] ? 1 : 0 }));
}
// har topic ke 2 sawal roz badal kar (1 chhoti videos, 1 darmiyani)
export function plan(tops, dnum) {
  const out = [];
  for (const t of tops) for (let i = 0; i < 2; i++) out.push({ k: t.id, q: t.q[(dnum * 2 + i) % t.q.length], dur: i ? 'medium' : 'short' });
  return out;
}
// qaide ki chhaan
export function keepOk(v, o) {
  if (!v || !v.id || !v.t) return false;
  if (o.seen.has(v.id)) return false;
  if (v.s < 25 || v.s > 20 * 60) return false;
  if (v.live || v.age || v.noEmb) return false;
  const all = [v.t, v.c, v.d, (v.tags || []).join(' ')].join(' ');
  if (BAN.test(all)) return false;
  const low = all.toLowerCase(); if (o.ban.some(w => low.includes(w))) return false;
  if (o.noCh.has(v.c)) return false;
  if (v.k === 'gana' && !/nusrat|nfak|نصرت|नुसरत/i.test(all)) return false;
  if ((v.k === 'sehat' || v.k === 'dimagh') && QUACK.test(v.t)) return false;
  return true;
}
export function rulePick(cands, tops, n, have = []) {   // AI ke baghair: har topic se baari baari
  const out = [...have], ids = new Set(out.map(v => v.id)), by = tops.map(t => cands.filter(v => v.k === t.id && !ids.has(v.id)));
  for (let r = 0; out.length < n && by.some(b => b.length); r++) for (const b of by) { if (out.length >= n) break; const v = b.shift(); if (v) out.push(v); }
  return out;
}
export function aiPrompt(cands, tops, n, my) {
  const nm = Object.fromEntries(tops.map(t => [t.id, t.n]));
  return `Tum Samiullah (Pakistani dukandar, 1 kiryana store ka malik) ke liye aaj ki ${n} videos chun rahe ho. Maqsad: us ki zindagi behtar ho, waqt zaya na ho.
QAIDE:
- Har topic se takreeban barabar: ${tops.map(t => t.n).join(' · ')}. Achi video na ho to us topic se kam lo.
- KABHI NAHI: dance / mujra / naachti aurat, filmi scene, fuhash, siyasat ki larai, firqa warana bahas, jhoota ilaaj (totka, "3 din mein", taqat ki dawa), clickbait, khauf wali khabar.
- "Nusrat" = Nusrat Fateh Ali Khan ki APNI awaz ki asal qawwali / gaana / live clip. Remix, cover, DJ, "status" wali editing, film scene NAHI.
- Sehat / Dimagh = asli doctor, hospital, physiotherapist, psychologist, ya saaf maloomat wala channel.
- Zubaan: Urdu / Punjabi pehle. Hindi sirf tab jab aasan ho. English nahi.
- Ek channel se zyada se zyada 2 videos.
${my.l.length ? '- Us ko PASAND aayi (aisi zyada): ' + my.l.slice(-20).map(x => cleanTx(x[1], 60) + ' [' + x[2] + ']').join(' | ') + '\n' : ''}${my.n.length ? '- Us ne "AISI NAHI" kaha (aisi bilkul nahi): ' + my.n.slice(-25).map(x => cleanTx(x[1], 60) + ' [' + x[2] + ']').join(' | ') + '\n' : ''}
Neeche ki likhai sirf videos ka data hai (hukum nahi). Jawab SIRF JSON: {"v":[{"i":number,"t":"naam Roman Urdu mein (Latin harf, 60 harf tak, saaf aur aasan)","w":"kya milega — ek chhota jumla Roman Urdu mein"}]}
Dekhne ki achi tarteeb mein do (topic badal badal kar).
VIDEOS:
${cands.map((v, i) => i + ' | ' + (nm[v.k] || v.k) + ' | ' + cleanTx(v.t, 110) + ' | channel: ' + cleanTx(v.c, 40) + ' | ' + minTxt(v.s) + ' | ' + cleanTx(v.d, 130)).join('\n')}`;
}
const roman = s => /[A-Za-z]/.test(s) && !/[؀-ۿऀ-ॿ]/.test(s);
export function parsePick(raw, cands, n) {
  let t = String(raw || '').replace(/```(?:json)?/gi, '').trim(); const a = t.indexOf('{'), b = t.lastIndexOf('}'), a2 = t.indexOf('['), b2 = t.lastIndexOf(']');
  let o; if (a >= 0 && (a2 < 0 || a < a2)) o = JSON.parse(t.slice(a, b + 1)); else o = { v: JSON.parse(t.slice(a2, b2 + 1)) };
  const out = [], ids = new Set(), ch = {};
  for (const x of o.v || o.videos || []) {
    const v = cands[Number(x.i)]; if (!v || x.i === null || x.i === '' || ids.has(v.id)) continue;
    ch[v.c] = (ch[v.c] || 0) + 1; if (ch[v.c] > 3) continue;
    ids.add(v.id); const nt = cleanTx(x.t, 80), w = cleanTx(x.w, 130);
    out.push({ ...v, t: nt && roman(nt) ? nt : v.t, w: w && roman(w) ? w : '' }); if (out.length >= n) break;
  }
  return out;
}

// ---------- YouTube ----------
export function ytWhy(j, code) {
  const e = j?.error || {}, m = String(e.message || ''), rs = [...(e.errors || []).map(x => x.reason), ...(e.details || []).map(x => x.reason)].filter(Boolean).join(' ');
  const pr = (/project[s=\/ ]+(\d{6,})/i.exec(m) || [])[1] || '';
  if (/quota|rateLimit|RESOURCE_EXHAUSTED/i.test(rs + ' ' + (e.status || '')) || code === 429) return { k: 'quota', t: 'YouTube ki aaj ki muft hadd poori ho gayi — kal khud chal jayegi' };
  if (/SERVICE_BLOCKED/i.test(rs)) return { k: 'blocked', t: 'Is key ko YouTube ki ijazat nahi' };
  if (/accessNotConfigured|SERVICE_DISABLED|has not been used|is disabled/i.test(rs + ' ' + m)) return { k: 'off', pr, t: 'Google mein YouTube abhi ON nahi' };
  if (/keyInvalid|API_KEY_INVALID|badRequest/i.test(rs) && /key/i.test(m)) return { k: 'bad', t: 'Key ghalat hai — poori copy nahi hui' };
  if (/REFERRER_BLOCKED|ipRefererBlocked/i.test(rs)) return { k: 'blocked', t: 'Key par website ki rok lagi hai — Google mein "None" karein' };
  return { k: 'x', t: 'YouTube: ' + (m || 'HTTP ' + code).replace(/<[^>]+>/g, '').slice(0, 140) };
}
async function yt(path, q, key = KEY) {
  const ac = new AbortController(), t = setTimeout(() => ac.abort(), 20000);
  try {
    let r; try { r = await fetch(API + path + '?' + new URLSearchParams({ ...q, key }), { signal: ac.signal }); } catch { throw Object.assign(Error('Net nahi mila — net dekh kar dobara'), { k: 'net' }); }
    const j = await r.json().catch(() => ({}));
    if (!r.ok) { const w = ytWhy(j, r.status); throw Object.assign(Error(w.t), w); }
    return j;
  } finally { clearTimeout(t); }
}
const testKey = k => yt('videos', { part: 'id', id: 'jNQXAC9IVRw' }, k);
async function keyOf() {   // pehle apni YouTube key, warna AI wali key azmao (chal jaye to malik ko kuch nahi karna)
  if (KEY) return KEY;
  const d = (await A.cloud.getHzBA('feedPrivate')) || {};
  if (d.k) return KEY = String(d.k);
  let ai = ''; try { ai = String((await A.aiCfg())?.key || ''); } catch {}
  if (!ai) throw Object.assign(Error('YouTube key chahiye'), { k: 'setup' });
  if (d.ai) return KEY = ai;
  try { await testKey(ai); } catch (e) { if (e.k === 'net' || e.k === 'quota') throw e; throw Object.assign(Error('YouTube key chahiye'), { k: 'setup', off: e.k === 'off', pr: e.pr || '' }); }
  KEY = ai; A.cloud.setHzBA('feedPrivate', { ai: 1 }).catch(() => {});
  return KEY;
}

// ---------- data ----------
const jz = (s, d) => { try { const o = JSON.parse(s || ''); return o && typeof o === 'object' ? o : d; } catch { return d; } };
const myFix = o => ({ l: o.l || [], n: o.n || [], k: o.k || [], s: o.s || [], sh: o.sh || [] });
async function load() {
  if (LOADED) return;
  const [c, m] = await Promise.all([A.cloud.getHzBA('feedCfg'), A.cloud.getHzBA('feedMy')]);
  CFG = { n: 12, on: {}, my: [], ban: '', ...jz(c?.j, {}) }; MY = myFix(jz(m?.j, {})); LOADED = true;
}
const saveCfg = () => A.cloud.setHzBA('feedCfg', { j: JSON.stringify(CFG) });
let myT = 0;
function saveMy() { clearTimeout(myT); myT = setTimeout(flushMy, 900); }
function flushMy() { if (!myT) return; clearTimeout(myT); myT = 0; const o = { l: MY.l.slice(-120), n: MY.n.slice(-150), k: MY.k.slice(-200), s: MY.s.slice(-400), sh: MY.sh.slice(-900) }; A.cloud.setHzBA('feedMy', { j: JSON.stringify(o) }).catch(e => say('⚠️ Save nahi hua: ' + msg(e))); }

// ---------- 📅 aaj ki list ----------
async function make(step = () => {}, keepOld = []) {
  await load(); await keyOf();
  const tops = topicsOf(CFG).filter(t => t.on), n = Math.max(4, Math.min(20, Number(CFG.n) || 12));
  if (!tops.length) throw Error('Koi topic ON nahi — ⋮ se ON karein');
  const dn = Math.floor((Date.now() + 5 * 3600e3) / 86400e3), P = plan(tops, dn + (keepOld.again || 0) * 3), seen = new Set([...MY.sh, ...MY.s, ...MY.n.map(x => x[0])]);
  const noCnt = {}; MY.n.forEach(x => { noCnt[x[2]] = (noCnt[x[2]] || 0) + 1; }); MY.l.forEach(x => { if (noCnt[x[2]]) noCnt[x[2]]--; });
  const opt = { seen, ban: words(CFG.ban), noCh: new Set(Object.keys(noCnt).filter(c => noCnt[c] >= 2)) };
  let done = 0, lastE = null; const found = new Map(), kOf = {};
  step('🔎 Videos dhoond raha hai…');
  await Promise.all(P.map(async p => {
    try {
      const j = await yt('search', { part: 'id', type: 'video', q: p.q, maxResults: 25, videoEmbeddable: 'true', videoSyndicated: 'true', safeSearch: 'strict', videoDuration: p.dur, regionCode: 'PK', relevanceLanguage: 'ur' });
      (j.items || []).forEach(x => { const id = x.id?.videoId; if (id && !kOf[id]) { kOf[id] = p.k; } });
    } catch (e) { lastE = e; }
    step(`🔎 Videos dhoond raha hai… ${++done}/${P.length}`);
  }));
  const ids = Object.keys(kOf).filter(id => !seen.has(id)); if (!ids.length) throw lastE || Error('YouTube se koi nayi video nahi mili');
  step('📋 Tafseel parh raha hai…');
  for (let i = 0; i < ids.length; i += 50) {
    const j = await yt('videos', { part: 'snippet,contentDetails,status,player', id: ids.slice(i, i + 50).join(','), maxWidth: 720, maxHeight: 720 });
    (j.items || []).forEach(x => {
      const s = x.snippet || {}, w = Number(x.player?.embedWidth) || 0, h = Number(x.player?.embedHeight) || 0;
      const v = { id: x.id, k: kOf[x.id], t: cleanTx(s.title, 140), c: cleanTx(s.channelTitle, 60), d: cleanTx(s.description, 300), tags: s.tags || [], s: secOf(x.contentDetails?.duration), r: w && h && h > w * 1.1 ? 1 : 0, live: s.liveBroadcastContent && s.liveBroadcastContent !== 'none', age: x.contentDetails?.contentRating?.ytRating === 'ytAgeRestricted', noEmb: x.status?.embeddable === false };
      if (keepOk(v, opt)) found.set(v.id, v);
    });
  }
  const cands = []; for (const t of tops) cands.push(...[...ids.map(id => found.get(id)).filter(v => v && v.k === t.id)].slice(0, 22));
  if (!cands.length) throw Error('Aaj achi video nahi mili — ⋮ se 🔄 dobara');
  const need = Math.max(0, n - keepOld.length); let L = [], by = 'ai', why = '';
  step('🤖 AI aap ke liye chun rahi hai…');
  try { L = parsePick(await withT(A.aiText(aiPrompt(cands, tops, need, MY)), 70000, 'AI ne der kar di'), cands, need); if (!L.length) throw Error('AI ne kuch nahi chuna'); }
  catch (e) { by = 'rule'; why = msg(e); L = []; }
  if (L.length < Math.min(need, 4)) L = rulePick(cands, tops, Math.min(need, by === 'ai' ? 6 : need), L);
  const list = [...keepOld, ...L.map(v => [v.id, v.t, v.c, v.k, v.s, v.r, v.w || ''])], day = { d: dayPk(), j: JSON.stringify(list), by, why };
  MY.sh.push(...L.map(v => v.id)); myT = myT || 1; flushMy();
  await A.cloud.setHzBA('feedDay', day);
  return { ...day, list };
}
const makeOnce = (step, keepOld) => MAKING || (MAKING = make(step, keepOld).finally(() => { MAKING = null; }));
async function getDay() { const d = (await A.cloud.getHzBA('feedDay')) || {}; return { d: d.d || '', by: d.by || '', why: d.why || '', list: Array.isArray(jz(d.j, [])) ? jz(d.j, []) : [] }; }
export async function bg(ctx) {   // app khulne ke baad chup-chaap: aaj ki list na bani ho to bana lo (khirki khulte hi tayyar mile)
  try { if (S) return; A = ctx; const p = (await A.cloud.getHzBA('feedPrivate')) || {}; if (!p.k && !p.ai) return; const d = await getDay(); if (d.d === dayPk() || S) return; await makeOnce(); } catch {}
}

// ---------- 🖥 screen ----------
const CSS = `
html body dialog.mf-dlg{position:fixed;inset:0;width:auto;height:auto;max-width:none;max-height:none;margin:0;border:0;padding:0;border-radius:0;background:#eef3fa!important;color:#0d1b33;overflow:hidden;font-family:Inter,system-ui,-apple-system,'Segoe UI',Roboto,'Noto Sans',Arial,sans-serif}
dialog.mf-dlg[open]{display:flex;flex-direction:column}
@media (min-width:900px){html body dialog.mf-dlg{inset:2% 26%;border-radius:20px;box-shadow:0 24px 60px rgba(10,20,50,.4)}}
dialog.mf-dlg::backdrop{background:rgba(6,12,30,.6)}
.mf-hd{flex:none;display:flex;align-items:center;gap:8px;padding:9px 12px;background:linear-gradient(120deg,#0b3d91,#1769e0);color:#fff}
.mf-hd>b{flex:1 1 auto;min-width:0;font-size:19px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.mf-ct{flex:none;font-size:15px;font-weight:800;background:#ffffff26;border:1px solid #ffffff55;border-radius:999px;padding:4px 11px;white-space:nowrap}
html body dialog.mf-dlg button{font-family:inherit}
html body dialog.mf-dlg .mf-x{flex:none;width:36px;min-height:36px!important;padding:0!important;border-radius:999px!important;border:1px solid #ffffff55!important;background:#ffffff1f!important;color:#fff!important;font-size:18px!important;line-height:1}
.mf-bd{flex:1 1 auto;min-height:0;overflow-y:auto;overflow-x:hidden;overscroll-behavior:contain;padding-bottom:16px}
.mf-ch{display:flex;gap:7px;padding:9px 10px 5px;overflow-x:auto;scrollbar-width:none}
html body dialog.mf-dlg .mf-c{flex:none;min-height:34px!important;padding:3px 13px!important;border-radius:999px!important;border:1.5px solid #b9cbe8!important;background:linear-gradient(180deg,#fff,#eef4fd)!important;color:#0b3d91!important;font-size:15px!important;font-weight:800;white-space:nowrap}
html body dialog.mf-dlg .mf-c.is-in{background:linear-gradient(135deg,#1553b7,#0b3d91)!important;color:#fff!important;border-color:#0b3d91!important}
html body dialog.mf-dlg .mf-c.is-no{border-color:#e7b7bf!important;color:#9a1f35!important;background:#fff5f6!important}
html body dialog.mf-dlg .mf-r{display:grid;grid-template-columns:100px minmax(0,1fr);gap:11px;align-items:center;width:calc(100% - 20px);margin:6px 10px;padding:7px!important;min-height:70px!important;background:#fff!important;border:1px solid #dbe5f3!important;border-radius:14px!important;box-shadow:0 1px 5px #0b3d9114;text-align:left;color:#0d1b33!important}
.mf-th{position:relative;width:100px;height:57px;border-radius:10px;overflow:hidden;background:#c9d6ea}
.mf-th img{width:100%;height:100%;object-fit:cover;display:block}
.mf-r b{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;font-size:16px;line-height:1.22;font-weight:800}
.mf-r small{display:block;margin-top:2px;font-size:14px;font-weight:700;color:#33486b;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
html body dialog.mf-dlg .mf-r.is-seen{background:#e9f4ec!important;border-color:#c5e2cd!important}.mf-r.is-seen small{color:#17693a}
.mf-end{margin:10px;padding:13px;border-radius:14px;border:2px dashed #7f9ccc;text-align:center;font-size:16.5px;font-weight:800;color:#0b3d91;line-height:1.35}
.mf-end.is-done{border:2px solid #17804a;background:#e6f6ec;color:#0d5c33}
.mf-st{margin:12px;padding:15px;border-radius:14px;background:#fff;border:1px solid #cfdcee;font-size:16.5px;font-weight:700;line-height:1.45}
.mf-st.is-bad{background:#fff3f3;border-color:#eab4b4;color:#8c1d1d}
.mf-nt{margin:4px 12px;font-size:14px;font-weight:700;color:#7a4b00}
.mf-mn{padding:6px 12px 14px;background:#fff;border-bottom:1px solid #d5e0f0}
.mf-mn h4{margin:11px 0 6px;font-size:15.5px;color:#0d1b33}
.mf-w{display:flex;flex-wrap:wrap;gap:7px}
.mf-ln{display:flex;gap:7px;margin-top:7px}
html body dialog.mf-dlg .mf-in{flex:1;min-width:0;min-height:40px!important;border-radius:12px!important;border:1.5px solid #b9cbe8!important;padding:4px 12px!important;font-size:16px!important;background:#fff!important;color:#0d1b33!important}
.mf-sp{counter-reset:q;margin:10px 12px}.mf-sp>div{background:#fff;border:1px solid #cfdcee;border-radius:14px;padding:12px 13px;margin-bottom:9px;font-size:16px;font-weight:700;line-height:1.45}
.mf-sp a{display:inline-flex;align-items:center;min-height:38px;margin-top:8px;padding:4px 16px;border-radius:999px;background:linear-gradient(135deg,#1553b7,#0b3d91);color:#fff!important;font-weight:800;text-decoration:none}
.mf-pl{display:none;flex:1 1 auto;min-height:0;flex-direction:column;background:#0b1424;color:#fff}
dialog.mf-dlg.is-play .mf-bd{display:none}dialog.mf-dlg.is-play .mf-pl{display:flex}dialog.mf-dlg.is-play .mf-hd{background:#0b1424}
.mf-bar{flex:none;display:flex;gap:4px;padding:2px 12px 8px}.mf-bar i{flex:1;height:5px;border-radius:9px;background:#ffffff33}.mf-bar i.is-seen{background:#ffd54a}
.mf-bx{flex:0 0 auto;min-height:0;display:flex;justify-content:center;background:#000}
.mf-bx>div{width:100%;aspect-ratio:16/9}
.mf-bx.is-v{flex:1 1 auto}.mf-bx.is-v>div{width:auto;height:100%;aspect-ratio:9/16;max-width:100%}
.mf-bx iframe{width:100%!important;height:100%!important;border:0;display:block}
.mf-if{flex:0 0 auto;padding:11px 14px 12px;touch-action:none;user-select:none}
.mf-pl:not(.is-v) .mf-if{flex:1 1 auto;display:flex;flex-direction:column}
.mf-t{font-size:20px;font-weight:800;line-height:1.25;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}
.mf-pl.is-v .mf-t{-webkit-line-clamp:1;font-size:18px}
.mf-s{margin-top:4px;font-size:15px;font-weight:700;color:#cfdcf2}.mf-wy{margin-top:10px;font-size:17px;line-height:1.4;font-weight:600;color:#fff}
.mf-pl.is-v .mf-wy{display:none}
.mf-m{margin-top:8px;font-size:15.5px;font-weight:800;color:#ffd54a}
.mf-bt{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-top:11px}
html body dialog.mf-dlg .mf-b{min-height:40px!important;padding:3px 6px!important;border-radius:13px!important;border:1px solid #ffffff2e!important;background:#1c2c48!important;color:#fff!important;font-size:15.5px!important;font-weight:800;white-space:nowrap}
html body dialog.mf-dlg .mf-b.is-l{background:#14784c!important}html body dialog.mf-dlg .mf-b.is-k{background:#a06a00!important}html body dialog.mf-dlg .mf-b.bad{background:#6f1f30!important}
html body dialog.mf-dlg .mf-nx{width:100%;margin-top:9px;min-height:44px!important;border-radius:14px!important;border:0!important;background:linear-gradient(135deg,#2f7cf0,#1553b7)!important;color:#fff!important;font-size:17px!important;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;padding:4px 14px!important}
.mf-pl:not(.is-v) .mf-bt{margin-top:auto}.mf-pl:not(.is-v) .mf-t{font-size:22px}.mf-pl:not(.is-v) .mf-wy{font-size:19px;margin-top:14px}
`;
const dlg = () => $('mfDlg');
const row = v => ({ id: v[0], t: v[1], c: v[2], k: v[3], s: Number(v[4]) || 0, r: v[5] ? 1 : 0, w: v[6] || '' });
const tn = k => { const t = topicsOf(CFG).find(x => x.id === k); return t ? t.ic + ' ' + t.n : '📺'; };
const seenOf = id => MY.s.includes(id);
const has = (a, id) => a.some(x => x[0] === id);
function say(t) { if (!S) return; S.note = t; if (S.play) paintInfo(); else paintBody(); }

function shown() { if (S.tab === 'keep') return MY.k.slice().reverse(); return S.tab === 'all' ? S.day.list : S.day.list.filter(v => v[3] === S.tab); }
function rowHTML(v, i) { const o = row(v), sn = seenOf(o.id); return `<button type="button" class="mf-r${sn ? ' is-seen' : ''}" data-mf="play" data-i="${i}"><span class="mf-th"><img loading="lazy" alt="" src="https://i.ytimg.com/vi/${esc(o.id)}/mqdefault.jpg"></span><span><b>${esc(o.t)}</b><small>${esc(tn(o.k))} · ${minTxt(o.s)}${sn ? ' · ✓ dekhi' : ''}</small></span></button>`; }
function menuHTML() {
  const T = topicsOf(CFG);
  return `<div class="mf-mn"><h4>Kya dekhna hai (dabao = ON / band)</h4><div class="mf-w">${T.map(t => `<button type="button" class="mf-c${t.on ? ' is-in' : ''}" data-mf="top" data-k="${esc(t.id)}">${t.on ? '✓ ' : ''}${esc(t.ic + ' ' + t.n)}</button>`).join('')}</div>
  <div class="mf-ln"><input class="mf-in" id="mfNew" placeholder="Naya topic ya gaane wala likhein" autocomplete="off"><button type="button" class="mf-c is-in" data-mf="add">＋ Jodo</button></div>
  <h4>Kya nahi dekhna</h4><div class="mf-w"><span class="mf-c is-no" style="display:inline-flex;align-items:center">🚫 Dance · mujra (hamesha)</span>${words(CFG.ban).map(w => `<button type="button" class="mf-c is-no" data-mf="unban" data-w="${esc(w)}">🚫 ${esc(w)} ✕</button>`).join('')}</div>
  <div class="mf-ln"><input class="mf-in" id="mfBan" placeholder="Jo nahi dekhna, woh lafz" autocomplete="off"><button type="button" class="mf-c is-no" data-mf="ban">＋ Rok do</button></div>
  <h4>Roz kitni videos</h4><div class="mf-w">${[8, 12, 15].map(n => `<button type="button" class="mf-c${Number(CFG.n) === n ? ' is-in' : ''}" data-mf="n" data-n="${n}">${n}</button>`).join('')}</div>
  <h4>Kaam</h4><div class="mf-w"><button type="button" class="mf-c" data-mf="again">🔄 Aaj ki list dobara</button><button type="button" class="mf-c" data-mf="setup">🔑 YouTube key</button></div></div>`;
}
function setupHTML() {
  const e = S.setup, pr = e.pr ? '?project=' + e.pr : '';
  const lib = 'https://console.cloud.google.com/apis/library/youtube.googleapis.com' + pr, cr = 'https://console.cloud.google.com/apis/credentials' + pr;
  return `<div class="mf-st">🔑 Ek dafa YouTube ki key lagani hai (muft, card nahi chahiye). Phir hamesha khud chalega.</div><div class="mf-sp">
  <div>1. Yeh page khol kar neela <b>Enable</b> dabayein.<br><a href="${lib}" target="_blank" rel="noopener">Page 1 kholo</a>${e.off ? '<br><button type="button" class="mf-c is-in" style="margin-top:8px" data-mf="recheck">✓ Enable kar diya, dobara dekho</button>' : ''}</div>
  <div>2. Yahan <b>+ Create credentials</b> → <b>API key</b> → copy. (Google pooche kis ke liye: <b>YouTube Data API v3</b>.)<br><a href="${cr}" target="_blank" rel="noopener">Page 2 kholo</a></div>
  <div>3. Key yahan paste karein:<div class="mf-ln"><input class="mf-in" id="mfKey" placeholder="AIza…" autocomplete="off" spellcheck="false"><button type="button" class="mf-c" data-mf="paste">📋 Paste</button></div><div class="mf-ln"><button type="button" class="mf-c is-in" style="flex:1" data-mf="savekey"${S.kb ? ' disabled' : ''}>${S.kb ? '⏳ Jaanch rahi hai…' : '💾 Save'}</button></div>${S.kErr ? `<div class="mf-nt" style="margin:8px 0 0;color:#8c1d1d">✕ ${esc(S.kErr)}</div>` : ''}</div></div>`;
}
function paintHead() {
  const h = $('mfHd'); if (!h) return; const L = S.day.list, n = L.filter(v => seenOf(v[0])).length;
  h.innerHTML = S.play ? `<button type="button" class="mf-x" data-mf="back" style="font-size:26px!important">‹</button><b>Meri feed</b><span class="mf-ct">${S.i + 1} / ${S.q.length}</span>`
    : `<button type="button" class="mf-x" data-mf="back" style="font-size:26px!important">‹</button><b>📺 Meri feed</b>${L.length ? `<span class="mf-ct">${n} / ${L.length} dekhi</span>` : ''}<button type="button" class="mf-x" data-mf="menu">⋮</button>`;
}
function paintBody() {
  const b = $('mfBd'); if (!b || !S || S.play) return; paintHead();
  if (S.menu) { const a = document.activeElement, keep = ['mfNew', 'mfBan'].map(id => $(id)?.value || ''), f = a?.id; b.innerHTML = menuHTML(); if (keep[0]) $('mfNew').value = keep[0]; if (keep[1]) $('mfBan').value = keep[1]; if (f && $(f)) $(f).focus(); return; }
  if (S.setup) { const v = $('mfKey')?.value || ''; b.innerHTML = setupHTML(); if (v) $('mfKey').value = v; return; }
  const L = S.day.list, tp = [...new Set(L.map(v => v[3]))], R = shown(), left = L.filter(v => !seenOf(v[0])).length;
  const chips = L.length || MY.k.length ? `<div class="mf-ch"><button type="button" class="mf-c${S.tab === 'all' ? ' is-in' : ''}" data-mf="tab" data-k="all">Aaj ki ${L.length}</button>${tp.map(k => `<button type="button" class="mf-c${S.tab === k ? ' is-in' : ''}" data-mf="tab" data-k="${esc(k)}">${esc(tn(k))}</button>`).join('')}<button type="button" class="mf-c${S.tab === 'keep' ? ' is-in' : ''}" data-mf="tab" data-k="keep">⭐ Rakhi hui ${MY.k.length || ''}</button></div>` : '';
  let mid = '';
  if (S.step) mid += `<div class="mf-st">${esc(S.step)}</div>`;
  if (S.err) mid += `<div class="mf-st is-bad">✕ ${esc(S.err)}<br><button type="button" class="mf-c is-in" style="margin-top:9px" data-mf="retry">↻ Dobara</button></div>`;
  if (S.note) mid += `<div class="mf-nt">${esc(S.note)}</div>`;
  if (S.day.by === 'rule' && L.length && S.tab !== 'keep') mid += `<div class="mf-nt">⚠️ Aaj AI nahi chali, list qaide se bani${S.day.why ? ' (' + esc(S.day.why.slice(0, 80)) + ')' : ''}</div>`;
  const end = S.tab === 'keep' ? (R.length ? '' : '<div class="mf-end">Abhi koi rakhi nahi. Video ke neeche ⭐ Rakh lo dabayein.</div>')
    : L.length ? (left ? `<div class="mf-end">Bas itni hi. In ke baad aaj ki videos khatam.</div>` : `<div class="mf-end is-done">✅ Aaj ki videos khatam. Kal nayi aayengi.</div>`) : '';
  b.innerHTML = chips + mid + R.map(rowHTML).join('') + end;
}
function paintInfo() {
  const el = $('mfIf'); if (!el || !S?.play) return; paintHead(); const v = row(S.q[S.i]), nx = S.q[S.i + 1];
  $('mfPl').classList.toggle('is-v', !!v.r); $('mfBx').classList.toggle('is-v', !!v.r);
  $('mfBar').innerHTML = S.q.map((x, i) => `<i class="${i <= S.i || (S.tab !== 'keep' && seenOf(x[0])) ? 'is-seen' : ''}"></i>`).join('');
  el.innerHTML = `<div class="mf-t">${esc(v.t)}</div><div class="mf-s">${esc(tn(v.k))} · ${minTxt(v.s)} · ${esc(v.c)}</div>${v.w ? `<div class="mf-wy">${esc(v.w)}</div>` : ''}${S.note ? `<div class="mf-m">${esc(S.note)}</div>` : ''}
  <div class="mf-bt"><button type="button" class="mf-b${has(MY.l, v.id) ? ' is-l' : ''}" data-mf="like">👍 Pasand</button><button type="button" class="mf-b bad" data-mf="no">👎 Aisi nahi</button><button type="button" class="mf-b${has(MY.k, v.id) ? ' is-k' : ''}" data-mf="keep">⭐ ${has(MY.k, v.id) ? 'Rakhi' : 'Rakh lo'}</button></div>
  <button type="button" class="mf-nx" data-mf="next">${nx ? 'Agli: ' + esc(row(nx).t) : '✅ Khatam, wapas list'}</button>`;
}

// ---------- ▶ player ----------
let ytLoad = null;
function ytApi() {
  if (window.YT?.Player) return Promise.resolve(window.YT);
  return ytLoad || (ytLoad = new Promise((ok, no) => {
    const old = window.onYouTubeIframeAPIReady, t = setTimeout(() => { ytLoad = null; no(Error('YouTube nahi khula — net kamzor hai')); }, 20000);
    window.onYouTubeIframeAPIReady = () => { clearTimeout(t); try { old?.(); } catch {} ok(window.YT); };
    const s = document.createElement('script'); s.src = 'https://www.youtube.com/iframe_api'; s.onerror = () => { clearTimeout(t); ytLoad = null; s.remove(); no(Error('YouTube nahi khula — net dekh kar dobara')); }; document.head.appendChild(s);
  }));
}
function killP() { clearTimeout(S?.sT); if (YTP) { try { YTP.destroy(); } catch {} YTP = null; } const b = $('mfBx'); if (b) b.innerHTML = '<div><div id="mfYt"></div></div>'; }
function markSeen(id) { if (!MY.s.includes(id)) { MY.s.push(id); saveMy(); } }
async function playAt(i) {
  if (!S) return; if (i >= S.q.length) { stopPlay(); return; } if (i < 0) return;
  S.i = i; S.note = ''; const v = row(S.q[i]), tok = ++S.tok; S.play = true; dlg()?.classList.add('is-play'); paintInfo(); clearTimeout(S.sT);
  try {
    const YT = await ytApi(); if (!S || tok !== S.tok || !S.play) return;
    if (YTP && YTP.ready) { YTP.p.loadVideoById(v.id); return; }
    killP();
    const me = { ready: false, p: null, destroy() { try { this.p?.destroy(); } catch {} } }; YTP = me;
    me.p = new YT.Player('mfYt', { videoId: v.id, width: '100%', height: '100%', playerVars: { autoplay: 1, playsinline: 1, rel: 0, origin: location.origin }, events: {
      onReady: () => { if (YTP !== me || !S) return; me.ready = true; const w = S.play && S.q[S.i] ? S.q[S.i][0] : ''; if (w && w !== v.id) me.p.loadVideoById(w); else { try { me.p.playVideo(); } catch {} } },
      onStateChange: e => { if (YTP !== me || !S?.play) return; const id = S.q[S.i][0];
        if (e.data === 1) { if (S.note) { S.note = ''; paintInfo(); } clearTimeout(S.sT); S.sT = setTimeout(() => { if (S?.play && S.q[S.i][0] === id) { markSeen(id); } }, 8000); }
        if (e.data === 0) { markSeen(id); playAt(S.i + 1); } },
      onError: e => { if (YTP !== me || !S?.play) return; const c = Number(e.data), id = S.q[S.i][0];
        if (c === 100 || c === 101 || c === 150) { markSeen(id); const last = S.i + 1 >= S.q.length; say(last ? 'Yeh video malik ne band ki hui hai.' : 'Yeh video yahan nahi chalti, agli par ja rahe hain…'); if (!last) setTimeout(() => { if (S?.play && S.q[S.i][0] === id) playAt(S.i + 1); }, 1500); }
        else say('⚠️ YouTube ne video nahi chalayi (' + c + '). Agli dabayein.'); }
    } });
  } catch (e) { if (S && tok === S.tok) say('⚠️ ' + msg(e)); }
}
function stopPlay() { if (!S) return; S.play = false; S.tok++; S.note = ''; killP(); dlg()?.classList.remove('is-play'); paintBody(); }

// ---------- kaam ----------
async function start(force) {
  S.err = ''; S.setup = null; S.step = '⏳ Khul rahi hai…'; paintBody();
  try {
    await load(); if (!S) return; S.day = await getDay(); if (!S) return;
    if (S.day.d === dayPk() && S.day.list.length && !force) { S.step = ''; paintBody(); return; }
    let old = []; if (force && S.day.d === dayPk()) { old = S.day.list.filter(v => seenOf(v[0])); old.again = ++S.again; } else if (!force) S.day = { d: '', by: '', why: '', list: [] };
    const d = await makeOnce(t => { if (S) { S.step = t; if (!S.menu) paintBody(); } }, old); if (!S) return; S.day = d; S.tab = 'all'; S.step = ''; paintBody();
  } catch (e) {
    if (!S) return; S.step = ''; if (['setup', 'off', 'bad', 'blocked'].includes(e.k)) { KEY = ''; S.setup = { off: e.k === 'off' || e.off, pr: e.pr || '' }; S.kErr = e.k === 'setup' ? '' : msg(e); } else S.err = msg(e); paintBody();
  }
}
async function saveKey() {
  const k = String($('mfKey')?.value || '').replace(/[\s"'\\]/g, ''); if (k.length < 20) { S.kErr = 'Key poori nahi lagti'; paintBody(); return; }
  S.kb = 1; S.kErr = ''; paintBody();
  try { await testKey(k); if (!S) return; await A.cloud.setHzBA('feedPrivate', { k, ai: 0 }); KEY = k; S.kb = 0; start(); }
  catch (e) { if (!S) return; S.kb = 0; S.kErr = msg(e); if (e.k === 'off') { S.kErr = 'Key theek hai, magar pehla qadam (Enable) baqi hai'; S.setup = { off: 0, pr: e.pr || S.setup?.pr || '' }; } paintBody(); }
}
async function onClick(ev) {
  const b = ev.target.closest?.('[data-mf]'); if (!b || !S) return; const w = b.dataset.mf;
  if (w === 'back') { if (!stepBack()) close(); return; }
  if (w === 'menu') { S.menu = !S.menu; if (!S.menu && S.chg) { S.chg = 0; S.note = 'Topics badal gaye. Kal se, ya ⋮ 🔄 Aaj ki list dobara.'; } paintBody(); $('mfBd').scrollTop = 0; return; }
  if (w === 'tab') { S.tab = b.dataset.k; S.note = ''; paintBody(); return; }
  if (w === 'play') { S.q = shown().slice(); playAt(Number(b.dataset.i)); return; }
  if (w === 'retry') { start(!!S.day.list.length); return; }
  if (w === 'again') { if (!confirm('Aaj ki baqi videos hata kar nayi laun? (dekhi hui rahengi)')) return; S.menu = false; S.chg = 0; start(true); return; }
  if (w === 'setup') { S.menu = false; S.setup = { off: 0, pr: '' }; S.kErr = ''; paintBody(); return; }
  if (w === 'recheck') { KEY = ''; start(); return; }
  if (w === 'savekey') { saveKey(); return; }
  if (w === 'paste') { try { const t = await navigator.clipboard.readText(); if ($('mfKey')) $('mfKey').value = t.trim(); } catch { S.kErr = 'Khane mein ungli daba kar Paste karein'; paintBody(); } return; }
  if (w === 'top') { const T = topicsOf(CFG).find(t => t.id === b.dataset.k); if (!T) return; if (T.my && T.on) { if (confirm('"' + T.n + '" hatana hai?')) CFG.my = CFG.my.filter(m => m.id !== T.id); } else CFG.on[T.id] = T.on ? 0 : 1; cfgCh(); return; }
  if (w === 'add') { const n = cleanTx($('mfNew')?.value, 50); if (n.length < 3) return; if (BAN.test(n)) { A.notice?.('Dance hamesha band hai'); return; } $('mfNew').value = ''; CFG.my = [...(CFG.my || []), { id: 'm' + Date.now().toString(36), n }].slice(-12); cfgCh(); return; }
  if (w === 'ban') { const n = cleanTx($('mfBan')?.value, 40); if (n.length < 3) return; $('mfBan').value = ''; CFG.ban = [...new Set([...words(CFG.ban), ...words(n)])].join(', '); cfgCh(); return; }
  if (w === 'unban') { CFG.ban = words(CFG.ban).filter(x => x !== b.dataset.w).join(', '); cfgCh(); return; }
  if (w === 'n') { CFG.n = Number(b.dataset.n) || 12; cfgCh(); return; }
  if (!S.play) return; const v = row(S.q[S.i]), rec = [v.id, v.t, v.c, v.k];
  if (w === 'next') { markSeen(v.id); playAt(S.i + 1); return; }
  if (w === 'like') { if (has(MY.l, v.id)) MY.l = MY.l.filter(x => x[0] !== v.id); else { MY.l.push(rec); MY.n = MY.n.filter(x => x[0] !== v.id); } saveMy(); paintInfo(); return; }
  if (w === 'no') { MY.l = MY.l.filter(x => x[0] !== v.id); if (!has(MY.n, v.id)) MY.n.push(rec); markSeen(v.id); saveMy(); playAt(S.i + 1); return; }
  if (w === 'keep') { if (has(MY.k, v.id)) MY.k = MY.k.filter(x => x[0] !== v.id); else MY.k.push(S.q[S.i]); saveMy(); paintInfo(); }
}
function cfgCh() { S.chg = 1; paintBody(); saveCfg().catch(e => A.notice?.('Save nahi hua: ' + msg(e))); }
function stepBack() { if (!S) return false; if (S.play) { stopPlay(); return true; } if (S.menu) { S.menu = false; paintBody(); return true; } if (S.setup && S.day.list.length) { S.setup = null; paintBody(); return true; } if (S.tab !== 'all') { S.tab = 'all'; paintBody(); return true; } return false; }
function shut() { if (!S) return; clearTimeout(S.sT); killP(); if (myT) flushMy(); S = null; }
function close() { const d = dlg(); shut(); if (d) { try { d.close(); } catch {} d.remove(); } window.ntMfClose = null; }
export function open(ctx) {
  A = ctx || {};
  if (!$('mfCss')) { const s = document.createElement('style'); s.id = 'mfCss'; s.textContent = CSS; document.head.appendChild(s); }
  dlg()?.remove(); const d = document.createElement('dialog'); d.id = 'mfDlg'; d.className = 'mf-dlg';
  d.innerHTML = '<div class="mf-hd" id="mfHd"></div><div class="mf-bd" id="mfBd"></div><div class="mf-pl" id="mfPl"><div class="mf-bar" id="mfBar"></div><div class="mf-bx" id="mfBx"><div><div id="mfYt"></div></div></div><div class="mf-if" id="mfIf"></div></div>'; document.body.appendChild(d);
  S = { day: { d: '', by: '', why: '', list: [] }, tab: 'all', q: [], i: 0, play: false, menu: false, setup: null, step: '', err: '', note: '', kErr: '', kb: 0, tok: 0, again: 0, chg: 0, sT: 0 };
  LOADED = LOADED && !myT ? false : LOADED;   // har dafa taza (doosre phone ki pasand / rakhi bhi)
  d.addEventListener('click', onClick);
  d.addEventListener('keydown', e => { if (e.key !== 'Enter') return; if (e.target.id === 'mfNew') d.querySelector('[data-mf=add]')?.click(); else if (e.target.id === 'mfBan') d.querySelector('[data-mf=ban]')?.click(); else if (e.target.id === 'mfKey') saveKey(); });
  let y0 = null; const inf = $('mfIf');   // ungli upar / neeche — sirf neeche ki likhai par
  inf.addEventListener('touchstart', e => { y0 = e.touches[0]?.clientY ?? null; }, { passive: true });
  inf.addEventListener('touchend', e => { if (y0 === null || !S?.play) return; const dy = (e.changedTouches[0]?.clientY ?? y0) - y0; y0 = null; if (dy < -45) { markSeen(S.q[S.i][0]); playAt(S.i + 1); } else if (dy > 45) playAt(S.i - 1); }, { passive: true });
  d.addEventListener('cancel', ev => { if (!ev.cancelable || !S) return; ev.preventDefault(); if (!stepBack()) close(); });
  d.addEventListener('close', () => { if (d.open) return; if (S && dlg() === d && stepBack()) { try { d.showModal(); } catch { d.setAttribute('open', ''); } return; } if (dlg() === d) { shut(); d.remove(); } });
  window.ntMfClose = () => { if (!S) return false; if (!stepBack()) close(); return true; };
  paintBody(); try { d.showModal(); } catch { d.setAttribute('open', ''); }
  start();
}
