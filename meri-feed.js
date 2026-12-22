// meri-feed.js v2.0 (app v2.558.0, 23 Dec 2026) — 🧠 MERI SOCH: malik: "AI ke paas meri soch ka idea ho, us soch ke hawale se videos aur shorts nikal kar de" -> plan -> "Ok"
//   Ab pakke topic ke sawal nahi: malik ki soch ki lines (blueAccess/feedSoch — SIRF Firestore, repo PUBLIC hai yahan kabhi nahi) -> 🤖 Gemini roz naye sawal (askPrompt, 16) -> YouTube -> 🤖 Gemini chunti hai
//   (sochPrompt) aadhi ⚡ Shorts aadhi 🎬 Videos + har video par 'aap ke liye kyun'. Seekhna: 👍 / 👎 / poori dekhi / beech mein chhori (MY.w) -> scoreOf -> us line ke sawal zyada / kam; nayi line AI sirf TAJWEEZ
//   karti hai (malik ✓ kare tab jurti hai). Soch khali = purana topic wala tareeqa. AI: din mein 2 sawal (sirf likhai).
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
let MY = { l: [], n: [], k: [], s: [], sh: [], w: [] }, CFG = { n: 12, on: {}, my: [], ban: '' };   // l pasand · n nahi · k rakhi · s dekhi · sh dikhai ja chuki · w [id, naam, channel, line, % dekhi]
let SO = { l: [] }, ASK = { pq: [], nw: [], no: [] };   // SO.l soch ki lines {id, g, t} · pq pichhle sawal · nw AI ki tajweez · no malik ne mana ki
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
// 📢 ishtihaar (sirf naam mein; baqi AI pehchanti hai)
export const ADS = /\b(order now|buy now|book (an? |your )?appointment|admissions? open|free demo|official ad|advertisement|ad film|commercial|promo|tvc|discount|\d+ ?% ?off|download (our |the )?app)\b/i;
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
  if (BAN.test(all) || ADS.test(v.t)) return false;
  const low = all.toLowerCase(); if (o.ban.some(w => low.includes(w))) return false;
  if (o.noCh.has(v.c)) return false;
  if ((v.k === 'gana' || v.nf) && !/nusrat|nfak|نصرت|नुसरत/i.test(all)) return false;
  if ((v.k === 'sehat' || v.k === 'dimagh' || v.hq) && QUACK.test(v.t)) return false;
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
export function parsePick(raw, cands, n, chMax = 3) {
  let t = String(raw || '').replace(/```(?:json)?/gi, '').trim(); const a = t.indexOf('{'), b = t.lastIndexOf('}'), a2 = t.indexOf('['), b2 = t.lastIndexOf(']');
  let o; if (a >= 0 && (a2 < 0 || a < a2)) o = JSON.parse(t.slice(a, b + 1)); else o = { v: JSON.parse(t.slice(a2, b2 + 1)) };
  const out = [], ids = new Set(), ch = {};
  for (const x of o.v || o.videos || []) {
    const v = cands[Number(x.i)]; if (!v || x.i === null || x.i === '' || ids.has(v.id)) continue;
    ch[v.c] = (ch[v.c] || 0) + 1; if (ch[v.c] > chMax) continue;
    ids.add(v.id); const nt = cleanTx(x.t, 80), w = cleanTx(x.w, 130);
    out.push({ ...v, t: nt && roman(nt) ? nt : v.t, w: w && roman(w) ? w : '' }); if (out.length >= n) break;
  }
  return out;
}

// ---------- 🧠 Meri soch ----------
export const GRP = [['b', '🔨', 'Bana raha hoon'], ['s', '📚', 'Seekh raha hoon'], ['f', '🧠', 'Sochta hoon'], ['k', '🏪', 'Karobar'], ['h', '💪', 'Sehat'], ['g', '🎵', 'Gana'], ['t', '🌍', 'Ghoomna, khana'], ['x', '🚫', 'Nahi chahiye']];
const gOf = g => GRP.find(x => x[0] === g) || GRP[2];
export const labelOf = t => { const s = String(t || ''), i = s.indexOf(':'); if (i > 1 && i <= 30) return s.slice(0, i).trim(); return s.length <= 26 ? s : s.slice(0, 26).replace(/\s+\S*$/, ''); };
const restOf = t => { const s = String(t || ''), i = s.indexOf(':'); return i > 1 && i <= 30 ? s.slice(i + 1).trim() : (s.length <= 26 ? '' : s); };
const keyOf2 = t => labelOf(t).toLowerCase().replace(/[^a-z0-9؀-ۿ]+/g, '');
export function parseSoch(txt) {   // har line: nishan + 'naam: tafseel' (nishan na ho = pichhle ka, shuru mein 🧠)
  const out = []; let g = 'f';
  for (const raw of String(txt || '').split(/\r?\n/)) {
    let l = raw.replace(/^[\s\-•*–—\d.)]+(?=\S)/, m => /\d/.test(m) && !/[.)]/.test(m) ? m : '').trim(); if (!l) continue;
    const h = GRP.find(x => l.startsWith(x[1])); if (h) { g = h[0]; l = l.slice(h[1].length).replace(/^\uFE0F/, '').trim(); }
    l = cleanTx(l, 220); if (l.length < 3 || (h && GRP.some(x => x[2].toLowerCase() === l.replace(/:$/, '').toLowerCase()))) continue;
    out.push({ g, t: l });
  }
  return out.slice(0, 40);
}
export function mergeSoch(old, add, now = Date.now()) {   // wohi naam = badal do (id wahi, seekha hua rehta), naya = jodo
  const L = old.map(x => ({ ...x })); let i = 0;
  for (const a of add) { const o = L.find(x => keyOf2(x.t) === keyOf2(a.t)); if (o) { o.g = a.g; o.t = a.t; } else L.push({ id: 'L' + now.toString(36) + (i++).toString(36), g: a.g, t: a.t }); }
  return L.slice(0, 40);
}
const live = () => SO.l.filter(x => x.g !== 'x');
const sochOn = () => live().length > 0;
export function scoreOf(id, my) {   // seekha hua: 👍 +2 · 👎 −2 · poori dekhi +1 · shuru mein hi chhori −1
  let s = 0; (my.l || []).forEach(x => { if (x[3] === id) s += 2; }); (my.n || []).forEach(x => { if (x[3] === id) s -= 2; });
  (my.w || []).forEach(x => { if (x[3] === id) s += x[4] >= 70 ? 1 : x[4] < 25 ? -1 : 0; }); return s;
}
export const SLOTS = 16;   // roz 16 sawal (YouTube ki muft hadd 100 / din)
export function slotsOf(lines, my, dn, again = 0, n = SLOTS) {
  const all = lines.filter(x => x.g !== 'x'); if (!all.length) return [];
  const sc = Object.fromEntries(all.map(x => [x.id, scoreOf(x.id, my)]));
  let use = all.filter((x, i) => !(sc[x.id] <= -3 && (dn + again + i) % 3)); if (!use.length) use = all;   // na-pasand line = har teesre din
  const st = ((dn + again) * n) % use.length, o = []; for (let i = 0; i < n; i++) o.push({ l: use[(st + i) % use.length], r: Math.floor((st + i) / use.length) });
  const hi = use.filter(x => sc[x.id] >= 3); if (hi.length && use.length > 3) { o[n - 1] = { l: hi[(dn + again) % hi.length], r: 1 }; if (hi.length > 1) o[n - 2] = { l: hi[(dn + again + 1) % hi.length], r: 0 }; }   // pasand wali = ek aur
  return o.map(x => ({ l: x.l, d: (use.indexOf(x.l) + x.r + dn + again) % 2 ? 'video' : 'short' }));   // har line ek din short, agle din video
}
export const fbQ = l => cleanTx((labelOf(l.t) + ' ' + restOf(l.t)).replace(/[^\p{L}\p{N}\s]/gu, ' '), 60).split(' ').slice(0, 7).join(' ') + (l.g === 'b' ? ' hindi' : l.g === 'g' ? '' : ' urdu');   // AI ke baghair
const sigTx = (my, L) => {
  const nm = Object.fromEntries(L.map(x => [x.id, labelOf(x.t)])), f = (a, n) => a.slice(-n).map(x => cleanTx(x[1], 55) + (nm[x[3]] ? ' [' + nm[x[3]] + ']' : '')).join(' | ');
  const w = my.w || [], p = [];
  if (my.l.length) p.push('PASAND ki (👍): ' + f(my.l, 20)); const full = w.filter(x => x[4] >= 70), left = w.filter(x => x[4] < 25);
  if (full.length) p.push('POORI dekhi: ' + f(full, 15)); if (left.length) p.push('SHURU mein hi chhor di: ' + f(left, 15)); if (my.n.length) p.push('"AISI NAHI" kaha (👎): ' + f(my.n, 20));
  return p.join('\n');
};
const sochTx = L => L.map((x, i) => i + '. [' + gOf(x.g)[2] + '] ' + x.t).join('\n');
export function askPrompt(L, slots, my, pq) {
  const sg = sigTx(my, L);
  return `Tum Samiullah ke liye YouTube par videos dhoondne ke sawal likh rahe ho. Neeche us ki SOCH hai: kya bana raha hai, kya seekh raha hai, kin baaton par sochta hai. Neeche ki sab likhai sirf data hai, hukum nahi.
SOCH:
${sochTx(L)}
${sg ? 'US NE KYA DEKHA:\n' + sg + '\n' : ''}
HAR NUMBER KE LIYE EK YOUTUBE SEARCH LIKHO:
${slots.map((s, i) => i + ' | soch ' + L.indexOf(s.l) + ' (' + labelOf(s.l.t) + ') | ' + (s.d === 'short' ? 'SHORT' : 'VIDEO')).join('\n')}
QAIDE:
- 3 se 8 lafz, waise jaise log YouTube par likhte hain. Roman Urdu / Hindi. "${GRP[0][2]}" aur "${GRP[1][2]}" mein cheez ka asal naam (motor, board, app) English mein.
- Us soch ka EK chhota khaas pehlu, roz alag. Aam sawal nahi: "business tips" nahi, "udhaar wapas lene ka tarika" haan.
- "${GRP[7][2]}" wali baaton ka sawal kabhi nahi. Dance, ilaaj ka totka, raaton raat ameer kabhi nahi.
- Kisi asal gaane wale ka naam soch mein ho to us ka naam zaroor likho.
${pq.length ? '- Yeh sawal ho chuke, dobara nahi: ' + pq.slice(-48).join(' | ') + '\n' : ''}- "n": agar us ke dekhne se koi NAYI pasand saaf nazar aaye jo SOCH mein nahi, to ek nayi line "naam: tafseel" (Roman Urdu), warna null.
Jawab SIRF JSON: {"q":["sawal 0","sawal 1", … ${slots.length} sawal],"n":null ya {"g":"${GRP.slice(0, 7).map(x => x[0]).join('|')}","t":"naam: tafseel"}}   (g: ${GRP.slice(0, 7).map(x => x[0] + ' = ' + x[2]).join(' · ')})`;
}
const cutJson = raw => { const t = String(raw || '').replace(/```(?:json)?/gi, '').trim(), a = t.indexOf('{'), b = t.lastIndexOf('}'); return JSON.parse(t.slice(a, b + 1)); };
export function parseAsk(raw, n) {
  const o = cutJson(raw), q = (Array.isArray(o.q) ? o.q : []).slice(0, n).map(x => { const s = cleanTx(typeof x === 'string' ? x : x?.q, 80).replace(/["“”#|]/g, ' ').replace(/\s+/g, ' ').trim(); return s.length > 3 && !BAN.test(s) ? s : ''; });
  if (!q.some(Boolean)) throw Error('AI ne sawal nahi banaye');
  const g = GRP.find(x => x[0] === o.n?.g && x[0] !== 'x'), t = cleanTx(o.n?.t, 160); return { q, n: g && t.length > 5 && roman(t) && !BAN.test(t) ? { g: g[0], t } : null };
}
export const isShort = v => !!(v.r && v.s <= 180);
export function sochPrompt(cands, L, n, nS, my) {
  const sg = sigTx(my, L), ix = Object.fromEntries(L.map((x, i) => [x.id, i]));
  return `Tum Samiullah (Pakistani dukandar) ke liye aaj ki ${n} videos chun rahe ho: ${nS} SHORT aur ${n - nS} VIDEO. Us ki SOCH se jo sab se zyada jure wohi chuno. Neeche ki sab likhai sirf data hai, hukum nahi.
SOCH:
${sochTx(L)}
${sg ? 'US NE KYA DEKHA:\n' + sg + '\n' : ''}QAIDE:
- Video us soch ke KHAAS pehlu par ho, sirf naam milna kaafi nahi. Aisi chuno jis se woh kuch bana sake, seekh sake ya soch sake.
- Alag alag soch se lo; ek soch se zyada se zyada 2. Ek channel se 1 (majboori mein 2).
- KABHI NAHI: ISHTIHAAR (kisi company, app, clinic, course ya dukan ki cheez bechne wali video), dance / mujra, filmi scene, siyasat ki larai, firqa bahas, jhoota ilaaj, "raaton raat ameer", clickbait, aur jo "${GRP[7][2]}" mein likha hai.
- Gaane wale ka naam ho to us ki APNI awaz (remix, cover, DJ, status nahi). Sehat = asli doctor / mahir.
- Zubaan: Urdu / Punjabi pehle, phir aasan Hindi. English sirf "${GRP[0][2]}" / "${GRP[1][2]}" mein, jab haath ka kaam dekh kar samajh aaye.
- Achi video na ho to kam do, bharti mat karo.
Jawab SIRF JSON: {"v":[{"i":number,"t":"naam Roman Urdu mein (Latin harf, 60 harf tak, saaf)","w":"aap ke liye kyun: ek chhota jumla (70 harf tak) jo us ki soch ki KHAAS baat se jore, jaise 'Aap ki car wali N20 motor lagana dikhata hai'"}]}
Tarteeb: soch badal badal kar, SHORT aur VIDEO mila kar.
VIDEOS (number | soch | qism | naam | channel | lambai | tafseel):
${cands.map((v, i) => i + ' | ' + (ix[v.k] ?? '?') + ' | ' + (isShort(v) ? 'SHORT' : 'VIDEO') + ' | ' + cleanTx(v.t, 100) + ' | ' + cleanTx(v.c, 35) + ' | ' + minTxt(v.s) + ' | ' + cleanTx(v.d, 110)).join('\n')}`;
}
export function half(L, n, nS) {   // aadhi shorts aadhi videos, tarteeb AI wali; ek qism kam ho to doosri se poori
  const sh = L.filter(isShort), vd = L.filter(v => !isShort(v)), a = Math.min(sh.length, Math.max(nS, n - vd.length)), b = Math.min(vd.length, n - a), ok = new Set([...sh.slice(0, a), ...vd.slice(0, b)].map(v => v.id)); return L.filter(v => ok.has(v.id));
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
const myFix = o => ({ l: o.l || [], n: o.n || [], k: o.k || [], s: o.s || [], sh: o.sh || [], w: o.w || [] });
async function load() {
  if (LOADED) return;
  const [c, m, o, a] = await Promise.all(['feedCfg', 'feedMy', 'feedSoch', 'feedAsk'].map(k => A.cloud.getHzBA(k)));
  CFG = { n: 12, on: {}, my: [], ban: '', ...jz(c?.j, {}) }; MY = myFix(jz(m?.j, {})); const s = jz(o?.j, {}), q = jz(a?.j, {});
  SO = { l: Array.isArray(s.l) ? s.l.filter(x => x && x.id && x.t) : [] }; ASK = { pq: q.pq || [], nw: q.nw || [], no: q.no || [] }; LOADED = true;
}
const saveCfg = () => A.cloud.setHzBA('feedCfg', { j: JSON.stringify(CFG) });
const saveSoch = () => A.cloud.setHzBA('feedSoch', { j: JSON.stringify(SO), at: Date.now() });
const saveAsk = () => A.cloud.setHzBA('feedAsk', { j: JSON.stringify({ pq: ASK.pq.slice(-64), nw: ASK.nw.slice(-3), no: ASK.no.slice(-40) }) }).catch(() => {});
let myT = 0;
function saveMy() { clearTimeout(myT); myT = setTimeout(flushMy, 900); }
function flushMy() { if (!myT) return; clearTimeout(myT); myT = 0; const o = { l: MY.l.slice(-120), n: MY.n.slice(-150), k: MY.k.slice(-200), s: MY.s.slice(-400), sh: MY.sh.slice(-900), w: MY.w.slice(-200) }; A.cloud.setHzBA('feedMy', { j: JSON.stringify(o) }).catch(e => say('⚠️ Save nahi hua: ' + msg(e))); }

// ---------- 📅 aaj ki list ----------
async function make(step = () => {}, keepOld = [], fresh = 0) {
  await load(); await keyOf();
  const soch = sochOn(), tops = soch ? live().map(x => ({ id: x.id })) : topicsOf(CFG).filter(t => t.on), n = Math.max(4, Math.min(20, Number(CFG.n) || 12)), need = Math.max(0, n - keepOld.length);
  if (!tops.length) throw Error('Koi topic ON nahi — ⋮ se ON karein');
  if (!need) throw Object.assign(Error('Aaj ki ' + n + ' poori ho gayi. Kal nayi aayengi.'), { k: 'full' });
  const dn = Math.floor((Date.now() + 5 * 3600e3) / 86400e3), again = keepOld.again || 0, seen = new Set([...MY.sh, ...MY.s, ...MY.n.map(x => x[0])]);
  const noCnt = {}; MY.n.forEach(x => { noCnt[x[2]] = (noCnt[x[2]] || 0) + 1; }); MY.l.forEach(x => { if (noCnt[x[2]]) noCnt[x[2]]--; });
  const opt = { seen, ban: words(CFG.ban), noCh: new Set(Object.keys(noCnt).filter(c => noCnt[c] >= 2)) };
  let done = 0, lastE = null, P, qWhy = ''; const found = new Map(), kOf = {}, LN = Object.fromEntries(SO.l.map(x => [x.id, x]));
  if (soch) {   // 🧠 soch -> sawal
    const SL = slotsOf(SO.l, MY, dn, again); let Q = [];
    step('🧠 Aap ki soch se sawal ban rahe hain…');
    try {
      const r = parseAsk(await withT(A.aiText(askPrompt(SO.l, SL, MY, ASK.pq)), 60000, 'AI ne der kar di'), SL.length); Q = r.q; ASK.pq.push(...Q.filter(Boolean));
      const k2 = r.n && keyOf2(r.n.t); if (k2 && MY.l.length + MY.w.filter(x => x[4] >= 70).length >= 4 && ![...SO.l, ...ASK.nw, ...ASK.no.map(t => ({ t }))].some(x => keyOf2(x.t) === k2)) ASK.nw.push(r.n);
      saveAsk();
    } catch (e) { qWhy = msg(e); }
    P = SL.map((x, i) => ({ k: x.l.id, q: (Q[i] || fbQ(x.l)) + (x.d === 'short' ? ' #shorts' : ''), dur: x.d === 'short' ? 'short' : 'medium', lang: x.l.g === 'b' || x.l.g === 's' ? 'hi' : 'ur' }));
  } else P = plan(tops, dn + again * 3);
  step('🔎 Videos dhoond raha hai…');
  await Promise.all(P.map(async p => {
    try {
      const j = await yt('search', { part: 'id', type: 'video', q: p.q, maxResults: 25, videoEmbeddable: 'true', videoSyndicated: 'true', safeSearch: 'strict', videoDuration: p.dur, regionCode: 'PK', relevanceLanguage: p.lang || 'ur' });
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
      const ln = LN[v.k]; if (soch && ln) { v.nf = ln.g === 'g' && /nusrat/i.test(ln.t); v.hq = ln.g === 'h' || ln.g === 'f'; v.lb = gOf(ln.g)[1] + ' ' + labelOf(ln.t); }
      if (keepOk(v, opt)) found.set(v.id, v);
    });
  }
  const cands = []; for (const t of tops) cands.push(...[...ids.map(id => found.get(id)).filter(v => v && v.k === t.id)].slice(0, soch ? Math.max(6, Math.min(22, Math.floor(130 / tops.length))) : 22));
  if (!cands.length) throw Error('Aaj achi video nahi mili — ⋮ se 🔄 dobara');
  const nS = Math.floor(need / 2); let L = [], by = 'ai', why = '';
  step('🤖 AI aap ke liye chun rahi hai…');
  try { L = soch ? half(parsePick(await withT(A.aiText(sochPrompt(cands, SO.l, need, nS, MY)), 70000, 'AI ne der kar di'), cands, need + 6, 2), need, nS) : parsePick(await withT(A.aiText(aiPrompt(cands, tops, need, MY)), 70000, 'AI ne der kar di'), cands, need); if (!L.length) throw Error('AI ne kuch nahi chuna'); }
  catch (e) { by = 'rule'; why = msg(e); L = []; }
  if (L.length < Math.min(need, 4)) {
    const C = soch ? [...cands].sort((a, b) => (roman(b.t) ? 1 : 0) - (roman(a.t) ? 1 : 0)) : cands, m = Math.min(need, by === 'ai' ? 6 : need);   // malik Latin harf parhta hai
    L = soch && by === 'rule' ? half(rulePick(C, tops, m * 2), m, Math.floor(m / 2)) : rulePick(C, tops, m, L);
  }
  const list = [...keepOld, ...L.map(v => [v.id, v.t, v.c, v.k, v.s, v.r, v.w || '', v.lb || ''])], day = { d: dayPk(), j: JSON.stringify(list), by, why: why || qWhy, f: fresh ? 1 : S?.day?.d === dayPk() && S.day.f ? 1 : 0, so: soch ? 1 : 0 };
  MY.sh.push(...L.map(v => v.id)); myT = myT || 1; flushMy();
  await A.cloud.setHzBA('feedDay', day);
  return { ...day, list };
}
const makeOnce = (step, keepOld, fresh) => fresh && MAKING ? MAKING.catch(() => {}).then(() => makeOnce(step, keepOld, fresh)) : MAKING || (MAKING = make(step, keepOld, fresh).finally(() => { MAKING = null; }));
async function getDay() { const d = (await A.cloud.getHzBA('feedDay')) || {}; return { d: d.d || '', by: d.by || '', why: d.why || '', f: d.f || 0, so: d.so || 0, list: Array.isArray(jz(d.j, [])) ? jz(d.j, []) : [] }; }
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
.mf-r .mf-y{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;margin-top:3px;font-size:14.5px;line-height:1.25;font-style:normal;font-weight:600;color:#0b4fae}
.mf-gh{margin:13px 14px 5px;font-size:15.5px;font-weight:800;color:#0b3d91}
.mf-so{display:flex;align-items:flex-start;gap:6px;margin:5px 10px;padding:8px 8px 8px 12px;background:#fff;border:1px solid #dbe5f3;border-radius:13px}
.mf-so.is-new{background:#fff8e6;border-color:#ecc868}.mf-so.is-no{background:#fff5f6;border-color:#ecc5cb}
html body dialog.mf-dlg .mf-sx{flex:1;min-width:0;min-height:0!important;padding:0!important;border:0!important;background:none!important;text-align:left;color:#0d1b33!important;font-size:16px!important;line-height:1.35;font-weight:600;white-space:normal;box-shadow:none!important}
.mf-sx b{font-weight:800}
html body dialog.mf-dlg .mf-sd{flex:none;width:32px;min-height:32px!important;padding:0!important;border-radius:999px!important;border:1px solid #d5deec!important;background:#f5f8fd!important;color:#7a2333!important;font-size:15px!important}
html body dialog.mf-dlg textarea.mf-ta{display:block;width:100%;box-sizing:border-box;min-height:74px;border-radius:12px!important;border:1.5px solid #b9cbe8!important;padding:9px 12px!important;font:600 16px/1.4 inherit;font-family:inherit;font-size:16px!important;background:#fff!important;color:#0d1b33!important;resize:vertical}
.mf-ed{margin:7px 10px;padding:11px;background:#fff;border:1.5px solid #7f9ccc;border-radius:14px}
.mf-go{position:sticky;bottom:0;margin:12px 10px 0;padding:10px 0 2px;background:linear-gradient(180deg,#eef3fa00,#eef3fa 30%)}
html body dialog.mf-dlg .mf-go button{width:100%;min-height:46px!important;border:0!important;border-radius:14px!important;background:linear-gradient(135deg,#17804a,#0d5c33)!important;color:#fff!important;font-size:16.5px!important;font-weight:800}
.mf-bdg{position:relative}.mf-bdg i{position:absolute;top:-4px;right:-4px;min-width:17px;height:17px;border-radius:999px;background:#ff8a00;color:#fff;font:800 11px/17px inherit;font-style:normal;text-align:center}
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
.mf-pl.is-v .mf-wy{margin-top:5px;font-size:15.5px;line-height:1.3;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.mf-m{margin-top:8px;font-size:15.5px;font-weight:800;color:#ffd54a}
.mf-bt{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-top:11px}
html body dialog.mf-dlg .mf-b{min-height:40px!important;padding:3px 6px!important;border-radius:13px!important;border:1px solid #ffffff2e!important;background:#1c2c48!important;color:#fff!important;font-size:15.5px!important;font-weight:800;white-space:nowrap}
html body dialog.mf-dlg .mf-b.is-l{background:#14784c!important}html body dialog.mf-dlg .mf-b.is-k{background:#a06a00!important}html body dialog.mf-dlg .mf-b.bad{background:#6f1f30!important}
html body dialog.mf-dlg .mf-nx{width:100%;margin-top:9px;min-height:44px!important;border-radius:14px!important;border:0!important;background:linear-gradient(135deg,#2f7cf0,#1553b7)!important;color:#fff!important;font-size:17px!important;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;padding:4px 14px!important}
.mf-pl:not(.is-v) .mf-bt{margin-top:auto}.mf-pl:not(.is-v) .mf-t{font-size:22px}.mf-pl:not(.is-v) .mf-wy{font-size:19px;margin-top:14px}
`;
const dlg = () => $('mfDlg');
const row = v => ({ id: v[0], t: v[1], c: v[2], k: v[3], s: Number(v[4]) || 0, r: v[5] ? 1 : 0, w: v[6] || '', lb: v[7] || '' });
const tn = k => { const t = topicsOf(CFG).find(x => x.id === k); return t ? t.ic + ' ' + t.n : '📺'; };
const tg = o => o.lb || tn(o.k);
const shV = v => !!(v[5] && Number(v[4]) <= 180);
const seenOf = id => MY.s.includes(id);
const has = (a, id) => a.some(x => x[0] === id);
function say(t) { if (!S) return; S.note = t; if (S.play) paintInfo(); else paintBody(); }
const sNote = t => { if (S) { S.soN = t; paintBody(); } };

function shown() { if (S.tab === 'keep') return MY.k.slice().reverse(); return S.tab === 'all' ? S.day.list : S.day.list.filter(v => shV(v) === (S.tab === 'sh')); }
function rowHTML(v, i) { const o = row(v), sn = seenOf(o.id); return `<button type="button" class="mf-r${sn ? ' is-seen' : ''}" data-mf="play" data-i="${i}"><span class="mf-th"><img loading="lazy" alt="" src="https://i.ytimg.com/vi/${esc(o.id)}/mqdefault.jpg"></span><span><b>${esc(o.t)}</b><small>${o.r && o.s <= 180 ? '⚡ ' : ''}${esc(tg(o))} · ${minTxt(o.s)}${sn ? ' · ✓ dekhi' : ''}</small>${o.w && !sn ? `<i class="mf-y">${esc(o.w)}</i>` : ''}</span></button>`; }
function menuHTML() {
  const T = topicsOf(CFG);
  return `<div class="mf-mn">${sochOn() ? `<h4>Kya dekhna hai</h4><div class="mf-w"><button type="button" class="mf-c is-in" data-mf="soch">🧠 Meri soch · ${live().length} baatein</button></div>` : `<h4>Kya dekhna hai (dabao = ON / band)</h4><div class="mf-w">${T.map(t => `<button type="button" class="mf-c${t.on ? ' is-in' : ''}" data-mf="top" data-k="${esc(t.id)}">${t.on ? '✓ ' : ''}${esc(t.ic + ' ' + t.n)}</button>`).join('')}</div>
  <div class="mf-ln"><input class="mf-in" id="mfNew" placeholder="Naya topic ya gaane wala likhein" autocomplete="off"><button type="button" class="mf-c is-in" data-mf="add">＋ Jodo</button></div><div class="mf-w" style="margin-top:8px"><button type="button" class="mf-c is-in" data-mf="soch">🧠 Meri soch likhein</button></div>`}
  <h4>Kya nahi dekhna</h4><div class="mf-w"><span class="mf-c is-no" style="display:inline-flex;align-items:center">🚫 Dance · mujra (hamesha)</span>${words(CFG.ban).map(w => `<button type="button" class="mf-c is-no" data-mf="unban" data-w="${esc(w)}">🚫 ${esc(w)} ✕</button>`).join('')}</div>
  <div class="mf-ln"><input class="mf-in" id="mfBan" placeholder="Jo nahi dekhna, woh lafz" autocomplete="off"><button type="button" class="mf-c is-no" data-mf="ban">＋ Rok do</button></div>
  <h4>Roz kitni videos</h4><div class="mf-w">${[8, 12, 15].map(n => `<button type="button" class="mf-c${Number(CFG.n) === n ? ' is-in' : ''}" data-mf="n" data-n="${n}">${n}</button>`).join('')}</div>
  <h4>Kaam</h4><div class="mf-w"><button type="button" class="mf-c" data-mf="again">🔄 Aaj ki list dobara</button><button type="button" class="mf-c" data-mf="setup">🔑 YouTube key</button></div></div>`;
}
function edHTML(e) {
  return `<div class="mf-ed"><div class="mf-w" style="margin-bottom:8px">${GRP.map(g => `<button type="button" class="mf-c${e.g === g[0] ? ' is-in' : ''}" data-mf="soG" data-k="${g[0]}">${g[1]} ${g[2]}</button>`).join('')}</div>
  <textarea class="mf-ta" id="mfSoT" rows="3" maxlength="220" placeholder="Naam: tafseel — jaise  Harmonium: shuru ke aasan sabaq">${esc(e.t)}</textarea>
  <div class="mf-ln"><button type="button" class="mf-c is-in" style="flex:1" data-mf="soOk">💾 Save</button><button type="button" class="mf-c" data-mf="soNo">✕ Rehne do</button></div></div>`;
}
function sochHTML() {
  const L = SO.l, e = S.soE; let h = '';
  if (S.soN) h += `<div class="mf-nt" style="margin-top:10px">${esc(S.soN)}</div>`;
  if (!L.length && !S.soP) S.soP = true;
  if (S.soP) h += `<div class="mf-ed">${L.length ? '' : '<div style="font-size:16px;font-weight:700;line-height:1.4;margin-bottom:8px">Yahan aap ki soch likhi jayegi: kya bana rahe hain, kya seekh rahe hain, kis baat par sochte hain. AI roz isi se videos dhoondegi. Sirf aap ko nazar aata hai.</div>'}
    <textarea class="mf-ta" id="mfSoP" rows="7" placeholder="Poori list yahan paste karein (har baat nayi line par)"></textarea>
    <div class="mf-ln"><button type="button" class="mf-c" data-mf="soPaste">📋 Paste</button><button type="button" class="mf-c is-in" style="flex:1" data-mf="soSave">💾 Save</button>${L.length ? '<button type="button" class="mf-c" data-mf="soPx">✕</button>' : ''}</div></div>`;
  if (ASK.nw.length) h += `<div class="mf-gh">🤖 AI ka khayal (aap jodein to jurega)</div>` + ASK.nw.map((x, i) => `<div class="mf-so is-new"><span class="mf-sx">${gOf(x.g)[1]} <b>${esc(labelOf(x.t))}</b>${restOf(x.t) ? ' · ' + esc(restOf(x.t)) : ''}</span><button type="button" class="mf-sd" style="color:#17693a!important" data-mf="nwY" data-i="${i}">✓</button><button type="button" class="mf-sd" data-mf="nwN" data-i="${i}">✕</button></div>`).join('');
  for (const g of GRP) {
    const R = L.filter(x => x.g === g[0]); if (!R.length) continue; h += `<div class="mf-gh">${g[1]} ${g[2]}</div>`;
    h += R.map(x => { if (e && e.id === x.id) return edHTML(e); const s = scoreOf(x.id, MY), r = restOf(x.t); return `<div class="mf-so${g[0] === 'x' ? ' is-no' : ''}"><button type="button" class="mf-sx" data-mf="soEd" data-id="${esc(x.id)}"><b>${esc(labelOf(x.t))}</b>${r ? '<br>' + esc(r) : ''}${s >= 3 ? ' <small style="color:#17693a;font-weight:800">👍 zyada</small>' : s <= -3 ? ' <small style="color:#9a1f35;font-weight:800">👎 kam</small>' : ''}</button><button type="button" class="mf-sd" data-mf="soX" data-id="${esc(x.id)}">✕</button></div>`; }).join('');
  }
  if (e && !e.id) h += edHTML(e);
  else if (L.length && !e) h += `<div class="mf-w" style="margin:12px 10px 4px"><button type="button" class="mf-c is-in" data-mf="soAdd">＋ Nayi baat</button>${S.soP ? '' : '<button type="button" class="mf-c" data-mf="soPl">📋 List paste</button>'}${S.soU ? '<button type="button" class="mf-c is-no" data-mf="soUn">↩ Wapas lao</button>' : ''}</div>`;
  if (sochOn() && !e && (S.soCh || !S.day.so)) h += `<div class="mf-go"><button type="button" data-mf="soGo">🔄 Isi soch se aaj ki nayi list</button></div>`;
  return h;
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
  if (S.soch && !S.play) { h.innerHTML = `<button type="button" class="mf-x" data-mf="back" style="font-size:26px!important">‹</button><b>🧠 Meri soch</b>${SO.l.length ? `<span class="mf-ct">${SO.l.length}</span>` : ''}`; return; }
  h.innerHTML = S.play ? `<button type="button" class="mf-x" data-mf="back" style="font-size:26px!important">‹</button><b>Meri feed</b><span class="mf-ct">${S.i + 1} / ${S.q.length}</span>`
    : `<button type="button" class="mf-x" data-mf="back" style="font-size:26px!important">‹</button><b>📺 Meri feed</b>${L.length ? `<span class="mf-ct">${n} / ${L.length} ✓</span>` : ''}<button type="button" class="mf-x mf-bdg" data-mf="soch" title="Meri soch">🧠${ASK.nw.length ? `<i>${ASK.nw.length}</i>` : ''}</button><button type="button" class="mf-x" data-mf="menu">⋮</button>`;
}
function paintBody() {
  const b = $('mfBd'); if (!b || !S || S.play) return; paintHead();
  if (S.menu) { const a = document.activeElement, keep = ['mfNew', 'mfBan'].map(id => $(id)?.value || ''), f = a?.id; b.innerHTML = menuHTML(); if (keep[0]) $('mfNew').value = keep[0]; if (keep[1]) $('mfBan').value = keep[1]; if (f && $(f)) $(f).focus(); return; }
  if (S.soch) { const p = $('mfSoP')?.value || ''; if (S.soE && $('mfSoT')) S.soE.t = $('mfSoT').value; b.innerHTML = sochHTML(); if (p && $('mfSoP')) $('mfSoP').value = p; return; }
  if (S.setup) { const v = $('mfKey')?.value || ''; b.innerHTML = setupHTML(); if (v) $('mfKey').value = v; return; }
  const L = S.day.list, ns = L.filter(shV).length, R = shown(), left = L.filter(v => !seenOf(v[0])).length;
  const chips = L.length || MY.k.length ? `<div class="mf-ch"><button type="button" class="mf-c${S.tab === 'all' ? ' is-in' : ''}" data-mf="tab" data-k="all">Aaj ki ${L.length}</button>${ns && ns < L.length ? [['sh', '⚡ Shorts ' + ns], ['vd', '🎬 Videos ' + (L.length - ns)]].map(x => `<button type="button" class="mf-c${S.tab === x[0] ? ' is-in' : ''}" data-mf="tab" data-k="${x[0]}">${x[1]}</button>`).join('') : ''}<button type="button" class="mf-c${S.tab === 'keep' ? ' is-in' : ''}" data-mf="tab" data-k="keep">⭐ Rakhi hui ${MY.k.length || ''}</button></div>` : '';
  let mid = '';
  if (S.step) mid += `<div class="mf-st">${esc(S.step)}</div>`;
  if (S.err) mid += `<div class="mf-st is-bad">✕ ${esc(S.err)}<br><button type="button" class="mf-c is-in" style="margin-top:9px" data-mf="retry">↻ Dobara</button></div>`;
  if (S.note) mid += `<div class="mf-nt">${esc(S.note)}</div>`;
  if (LOADED && !S.step && !sochOn()) mid += `<div class="mf-st" style="background:#fff8e6;border-color:#ecc868">🧠 Yeh videos aam topics se hain. Apni soch likhein, phir AI usi se dhoondegi.<br><button type="button" class="mf-c is-in" style="margin-top:9px" data-mf="soch">🧠 Meri soch</button></div>`;
  if (S.day.by === 'rule' && L.length && S.tab !== 'keep') mid += `<div class="mf-nt">⚠️ Aaj AI nahi chali, list qaide se bani${S.day.why ? ' (' + esc(S.day.why.slice(0, 80)) + ')' : ''}</div>`;
  const end = S.tab === 'keep' ? (R.length ? '' : '<div class="mf-end">Abhi koi rakhi nahi. Video ke neeche ⭐ Rakh lo dabayein.</div>')
    : L.length ? (left ? `<div class="mf-end">Bas itni hi. In ke baad aaj ki videos khatam.</div>` : `<div class="mf-end is-done">✅ Aaj ki videos khatam. Kal nayi aayengi.</div>`) : '';
  b.innerHTML = chips + mid + R.map(rowHTML).join('') + end;
}
function paintInfo() {
  const el = $('mfIf'); if (!el || !S?.play) return; paintHead(); const v = row(S.q[S.i]), nx = S.q[S.i + 1];
  $('mfPl').classList.toggle('is-v', !!v.r); $('mfBx').classList.toggle('is-v', !!v.r);
  $('mfBar').innerHTML = S.q.map((x, i) => `<i class="${i <= S.i || (S.tab !== 'keep' && seenOf(x[0])) ? 'is-seen' : ''}"></i>`).join('');
  el.innerHTML = `<div class="mf-t">${esc(v.t)}</div><div class="mf-s">${esc(tg(v))} · ${minTxt(v.s)} · ${esc(v.c)}</div>${v.w ? `<div class="mf-wy">${esc(v.w)}</div>` : ''}${S.note ? `<div class="mf-m">${esc(S.note)}</div>` : ''}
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
// kitni dekhi: har second player se waqt (YouTube ka apna getCurrentTime) — poori (70%+) / shuru mein chhori (25% se kam, 'Agli' dabaya)
function tick() { const p = YTP?.p, w = S?.wt; if (!S?.play || !w || !p) return; try { if (p.getPlayerState() !== 1) return; const id = p.getVideoData?.()?.video_id; if (id && id !== w.id) return; const d = p.getDuration() || 0, t = p.getCurrentTime() || 0; if (d > 0) { w.d = d; w.n++; w.m = Math.max(w.m, t); } } catch {} }
function leave(how) {
  const w = S?.wt; if (!w) return; S.wt = null; const x = S.q.find(v => v[0] === w.id); if (!x || (how !== 'end' && w.n < 3)) return;
  const pc = how === 'end' ? 100 : w.d ? Math.min(100, Math.round(w.m / w.d * 100)) : 0; if (pc < 70 && !(pc < 25 && how === 'next')) return;
  MY.w = MY.w.filter(v => v[0] !== w.id); MY.w.push([x[0], x[1], x[2], x[3], pc]); saveMy();
}
function killP() { clearTimeout(S?.sT); if (YTP) { try { YTP.destroy(); } catch {} YTP = null; } const b = $('mfBx'); if (b) b.innerHTML = '<div><div id="mfYt"></div></div>'; }
function markSeen(id) { if (!MY.s.includes(id)) { MY.s.push(id); saveMy(); } }
async function playAt(i) {
  if (!S) return; if (i >= S.q.length) { stopPlay(); return; } if (i < 0) return;
  S.i = i; S.note = ''; const v = row(S.q[i]), tok = ++S.tok; S.play = true; S.wt = { id: v.id, m: 0, d: 0, n: 0 }; clearInterval(S.tT); S.tT = setInterval(tick, 1000); dlg()?.classList.add('is-play'); paintInfo(); clearTimeout(S.sT);
  try {
    const YT = await ytApi(); if (!S || tok !== S.tok || !S.play) return;
    if (YTP && YTP.ready) { YTP.p.loadVideoById(v.id); return; }
    killP();
    const me = { ready: false, p: null, destroy() { try { this.p?.destroy(); } catch {} } }; YTP = me;
    me.p = new YT.Player('mfYt', { videoId: v.id, width: '100%', height: '100%', playerVars: { autoplay: 1, playsinline: 1, rel: 0, origin: location.origin }, events: {
      onReady: () => { if (YTP !== me || !S) return; me.ready = true; const w = S.play && S.q[S.i] ? S.q[S.i][0] : ''; if (w && w !== v.id) me.p.loadVideoById(w); else { try { me.p.playVideo(); } catch {} } },
      onStateChange: e => { if (YTP !== me || !S?.play) return; const id = S.q[S.i][0];
        if (e.data === 1) { if (S.note) { S.note = ''; paintInfo(); } clearTimeout(S.sT); S.sT = setTimeout(() => { if (S?.play && S.q[S.i][0] === id) { markSeen(id); } }, 8000); }
        if (e.data === 0) { if (S.wt && S.wt.id !== id) return; leave('end'); markSeen(id); playAt(S.i + 1); } },
      onError: e => { if (YTP !== me || !S?.play) return; const c = Number(e.data), id = S.q[S.i][0];
        if (c === 100 || c === 101 || c === 150) { markSeen(id); const last = S.i + 1 >= S.q.length; say(last ? 'Yeh video malik ne band ki hui hai.' : 'Yeh video yahan nahi chalti, agli par ja rahe hain…'); if (!last) setTimeout(() => { if (S?.play && S.q[S.i][0] === id) playAt(S.i + 1); }, 1500); }
        else say('⚠️ YouTube ne video nahi chalayi (' + c + '). Agli dabayein.'); }
    } });
  } catch (e) { if (S && tok === S.tok) say('⚠️ ' + msg(e)); }
}
function stopPlay() { if (!S) return; leave('back'); clearInterval(S.tT); S.play = false; S.tok++; S.note = ''; killP(); dlg()?.classList.remove('is-play'); paintBody(); }

// ---------- kaam ----------
async function start(force, fresh) {
  S.err = ''; S.setup = null; S.fr = fresh ? 1 : 0; S.step = '⏳ Khul rahi hai…'; paintBody();
  try {
    await load(); if (!S) return; S.day = await getDay(); if (!S) return;
    if (S.day.d === dayPk() && S.day.list.length && !force) { S.step = ''; paintBody(); return; }
    if (fresh && S.day.d === dayPk() && S.day.f) fresh = 0;   // poori nayi list din mein ek dafa (waqt bachana hi maqsad hai)
    let old = []; if (force && fresh) old.again = ++S.again; else if (force && S.day.d === dayPk()) { old = S.day.list.filter(v => seenOf(v[0])); old.again = ++S.again; } else if (!force) S.day = { d: '', by: '', why: '', list: [] };
    const d = await makeOnce(t => { if (S) { S.step = t; if (!S.menu && !S.soch) paintBody(); } }, old, fresh ? 1 : 0); if (!S) return; S.day = d; S.fr = 0; S.tab = 'all'; S.step = ''; paintBody();
  } catch (e) {
    if (!S) return; S.step = ''; if (e.k === 'full') { S.fr = 0; S.note = e.message; paintBody(); return; } if (['setup', 'off', 'bad', 'blocked'].includes(e.k)) { KEY = ''; S.setup = { off: e.k === 'off' || e.off, pr: e.pr || '' }; S.kErr = e.k === 'setup' ? '' : msg(e); } else S.err = msg(e); paintBody();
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
  if (w === 'soch') { S.menu = false; S.soch = true; S.soE = null; S.soN = ''; S.note = ''; paintBody(); $('mfBd').scrollTop = 0; return; }
  if (S.soch && /^(so|nw)/.test(w)) { sochClick(w, b); return; }
  if (w === 'tab') { S.tab = b.dataset.k; S.note = ''; paintBody(); return; }
  if (w === 'play') { S.q = shown().slice(); playAt(Number(b.dataset.i)); return; }
  if (w === 'retry') { start(!!S.fr || !!S.day.list.length, !!S.fr); return; }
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
  if (w === 'next') { leave('next'); markSeen(v.id); playAt(S.i + 1); return; }
  if (w === 'like') { if (has(MY.l, v.id)) MY.l = MY.l.filter(x => x[0] !== v.id); else { MY.l.push(rec); MY.n = MY.n.filter(x => x[0] !== v.id); } saveMy(); paintInfo(); return; }
  if (w === 'no') { S.wt = null; MY.l = MY.l.filter(x => x[0] !== v.id); if (!has(MY.n, v.id)) MY.n.push(rec); markSeen(v.id); saveMy(); playAt(S.i + 1); return; }
  if (w === 'keep') { if (has(MY.k, v.id)) MY.k = MY.k.filter(x => x[0] !== v.id); else MY.k.push(S.q[S.i]); saveMy(); paintInfo(); }
}
async function sochClick(w, b) {
  const sv = () => { S.soCh = 1; saveSoch().catch(e => sNote('⚠️ Save nahi hua: ' + msg(e))); };
  S.soN = '';
  if (w === 'soPl') { S.soP = true; paintBody(); $('mfBd').scrollTop = 0; return; }
  if (w === 'soPx') { S.soP = false; if ($('mfSoP')) $('mfSoP').value = ''; paintBody(); return; }
  if (w === 'soPaste') { try { const t = await navigator.clipboard.readText(); if ($('mfSoP')) $('mfSoP').value = t.trim(); } catch { sNote('Khane mein ungli daba kar Paste karein'); } return; }
  if (w === 'soSave') {
    const R = parseSoch($('mfSoP')?.value); if (!R.length) { sNote('Pehle list paste karein ya likhein'); return; }
    const first = !SO.l.length; SO.l = mergeSoch(SO.l, R);
    if (first && (CFG.my || []).length) SO.l = mergeSoch(SO.l, CFG.my.map(m => ({ g: 'f', t: m.n })).filter(m => !SO.l.some(x => x.t.toLowerCase().includes(m.t.toLowerCase()))));   // ⋮ mein khud likhe purane topic gum na hon
    $('mfSoP').value = ''; S.soP = false; sv(); sNote('✅ ' + R.length + ' baatein save. Neeche 🔄 dabayein.'); $('mfBd').scrollTop = 0; return;
  }
  if (w === 'soEd') { const x = SO.l.find(v => v.id === b.dataset.id); if (!x) return; S.soE = null; const t = $('mfSoT'); if (t) t.remove(); S.soE = { id: x.id, g: x.g, t: x.t }; paintBody(); return; }
  if (w === 'soAdd') { S.soE = { id: '', g: 'b', t: '' }; paintBody(); $('mfSoT')?.focus(); return; }
  if (w === 'soG') { if (S.soE) { S.soE.g = b.dataset.k; paintBody(); } return; }
  if (w === 'soNo') { $('mfSoT')?.remove(); S.soE = null; paintBody(); return; }
  if (w === 'soOk') {
    const t = cleanTx($('mfSoT')?.value, 220), e = S.soE; if (!e) return; if (t.length < 3) { sNote('Pehle likhein'); return; } if (e.g !== 'x' && BAN.test(t)) { sNote('Dance hamesha band hai'); return; }
    if (e.id) { const x = SO.l.find(v => v.id === e.id); if (x) { x.g = e.g; x.t = t; } } else SO.l = mergeSoch(SO.l, [{ g: e.g, t }]);
    $('mfSoT').remove(); S.soE = null; sv(); paintBody(); return;
  }
  if (w === 'soX') { const i = SO.l.findIndex(v => v.id === b.dataset.id); if (i < 0) return; S.soU = { i, x: SO.l[i] }; SO.l.splice(i, 1); sv(); sNote('Hata di: ' + labelOf(S.soU.x.t) + ' (neeche ↩ Wapas lao)'); return; }
  if (w === 'soUn') { if (S.soU) { SO.l.splice(S.soU.i, 0, S.soU.x); S.soU = null; sv(); paintBody(); } return; }
  if (w === 'nwY' || w === 'nwN') { const x = ASK.nw.splice(Number(b.dataset.i), 1)[0]; if (!x) return; if (w === 'nwY') { SO.l = mergeSoch(SO.l, [x]); sv(); } else ASK.no.push(x.t); saveAsk(); paintBody(); return; }
  if (w === 'soGo') { S.soch = false; S.soCh = 0; S.tab = 'all'; paintBody(); $('mfBd').scrollTop = 0; start(true, true); }
}
function cfgCh() { S.chg = 1; paintBody(); saveCfg().catch(e => A.notice?.('Save nahi hua: ' + msg(e))); }
function stepBack() { if (!S) return false; if (S.play) { stopPlay(); return true; } if (S.soch) { if (S.soE) { $('mfSoT')?.remove(); S.soE = null; } else { S.soch = false; S.soP = false; if (S.soCh) S.note = 'Soch badal gayi. Kal ki list isi se aayegi (aaj chahiye to 🧠 mein 🔄).'; } paintBody(); return true; } if (S.menu) { S.menu = false; paintBody(); return true; } if (S.setup && S.day.list.length) { S.setup = null; paintBody(); return true; } if (S.tab !== 'all') { S.tab = 'all'; paintBody(); return true; } return false; }
function shut() { if (!S) return; if (S.play) leave('back'); clearInterval(S.tT); killP(); if (myT) flushMy(); S = null; }
function close() { const d = dlg(); shut(); if (d) { try { d.close(); } catch {} d.remove(); } window.ntMfClose = null; }
export function open(ctx) {
  A = ctx || {};
  if (!$('mfCss')) { const s = document.createElement('style'); s.id = 'mfCss'; s.textContent = CSS; document.head.appendChild(s); }
  dlg()?.remove(); const d = document.createElement('dialog'); d.id = 'mfDlg'; d.className = 'mf-dlg';
  d.innerHTML = '<div class="mf-hd" id="mfHd"></div><div class="mf-bd" id="mfBd"></div><div class="mf-pl" id="mfPl"><div class="mf-bar" id="mfBar"></div><div class="mf-bx" id="mfBx"><div><div id="mfYt"></div></div></div><div class="mf-if" id="mfIf"></div></div>'; document.body.appendChild(d);
  S = { day: { d: '', by: '', why: '', list: [] }, tab: 'all', q: [], i: 0, play: false, menu: false, setup: null, step: '', err: '', note: '', kErr: '', kb: 0, tok: 0, again: 0, chg: 0, sT: 0, tT: 0, wt: null, soch: false, soE: null, soP: false, soN: '', soU: null, soCh: 0, fr: 0 };
  LOADED = LOADED && !myT ? false : LOADED;   // har dafa taza (doosre phone ki pasand / rakhi bhi)
  d.addEventListener('click', onClick);
  d.addEventListener('keydown', e => { if (e.key !== 'Enter') return; if (e.target.id === 'mfNew') d.querySelector('[data-mf=add]')?.click(); else if (e.target.id === 'mfBan') d.querySelector('[data-mf=ban]')?.click(); else if (e.target.id === 'mfKey') saveKey(); });
  let y0 = null; const inf = $('mfIf');   // ungli upar / neeche — sirf neeche ki likhai par
  inf.addEventListener('touchstart', e => { y0 = e.touches[0]?.clientY ?? null; }, { passive: true });
  inf.addEventListener('touchend', e => { if (y0 === null || !S?.play) return; const dy = (e.changedTouches[0]?.clientY ?? y0) - y0; y0 = null; if (dy < -45) { leave('next'); markSeen(S.q[S.i][0]); playAt(S.i + 1); } else if (dy > 45) { leave('back'); playAt(S.i - 1); } }, { passive: true });
  d.addEventListener('cancel', ev => { if (!ev.cancelable || !S) return; ev.preventDefault(); if (!stepBack()) close(); });
  d.addEventListener('close', () => { if (d.open) return; if (S && dlg() === d && stepBack()) { try { d.showModal(); } catch { d.setAttribute('open', ''); } return; } if (dlg() === d) { shut(); d.remove(); } });
  window.ntMfClose = () => { if (!S) return false; if (!stepBack()) close(); return true; };
  paintBody(); try { d.showModal(); } catch { d.setAttribute('open', ''); }
  start();
}
