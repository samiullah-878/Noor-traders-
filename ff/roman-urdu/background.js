// Roman Urdu tarjuma v1.0 (Noor Traders) — Gemini se tarjuma, sirf yahan (page ka CSP rasta nahi rokta).
// Key sirf is phone ke Firefox mein (storage.local) — kahin aur nahi jati.
'use strict';
const B = typeof browser !== 'undefined' ? browser : chrome;
const API = 'https://generativelanguage.googleapis.com/v1beta/';
const DEF_MODEL = 'gemini-flash-latest';
const CACHE_MAX = 6000;

const PROMPT = [
  'You translate web page text for a Pakistani shopkeeper who can only read ROMAN URDU',
  '(Urdu written in English letters, the way people type on WhatsApp in Pakistan,',
  'e.g. "Aap ka order kal pohanch jayega").',
  'Translate EVERY item of the JSON array below into Roman Urdu.',
  'Rules:',
  '- Use everyday Pakistani Urdu words, NOT Hindi/Sanskrit words (zaroori not avashyak, shukriya not dhanyavaad, sawal not prashn).',
  '- If an item is already Roman Urdu, return it unchanged.',
  '- Keep numbers, prices, dates, units, product and brand names, person names, URLs, emails and codes unchanged.',
  '- Common words that Pakistanis say in English can stay English (mobile, order, login, online, offer).',
  '- Short and natural. Never add notes, quotes or explanations.',
  '- Never use Urdu/Arabic or Hindi script — only English letters.',
  'Return ONLY a JSON array of strings with exactly the same number of items, in the same order.',
].join('\n');

let cacheMem = null;
async function store(keys) { return B.storage.local.get(keys); }
async function save(o) { return B.storage.local.set(o); }

async function cacheGet() {
  if (cacheMem) return cacheMem;
  const s = await store(['tc']);
  cacheMem = (s && s.tc && typeof s.tc === 'object') ? s.tc : {};
  return cacheMem;
}
let cacheTimer = 0;
function cachePut(pairs) {
  if (!cacheMem) return;
  for (const [a, b] of pairs) cacheMem[a] = b;
  const ks = Object.keys(cacheMem);
  if (ks.length > CACHE_MAX) for (const k of ks.slice(0, ks.length - Math.floor(CACHE_MAX * 0.7))) delete cacheMem[k];
  clearTimeout(cacheTimer);
  cacheTimer = setTimeout(() => { save({ tc: cacheMem }).catch(() => {}); }, 1500);
}

function today() { return new Date().toISOString().slice(0, 10); }
async function countUse(n) {
  const s = await store(['use']);
  const u = (s && s.use) || {};
  const d = today();
  const o = u.d === d ? u : { d, n: 0, r: 0 };
  o.n += n; o.r += 1;
  await save({ use: o });
}

function errOf(st, txt) {
  const t = String(txt || '').toLowerCase();
  if (st === 400 && /api key not valid|api_key_invalid/.test(t)) return { err: 'key', msg: 'AI key ghalat hai — ⚙️ mein dobara lagayein' };
  if (st === 401 || st === 403) return { err: 'key', msg: 'AI key band / ghalat (' + st + ') — ⚙️ mein nayi key' };
  if (st === 402) return { err: 'pay', msg: 'Google: paisa / billing ka masla (402) — nayi key lagayein' };
  if (st === 429) return /per day|daily|quota.*day/.test(t)
    ? { err: 'day', msg: 'Google ki aaj ki hadd poori — kal chalega' }
    : { err: 'wait', msg: 'Google ki hadd — 1 minute baad khud dobara' };
  if (st >= 500) return { err: 'net', msg: 'Google ka server dheema (' + st + ') — thori der baad' };
  return { err: 'x', msg: 'Ghalti ' + st + ': ' + String(txt || '').slice(0, 120) };
}

async function pickModel(key) {
  // Google purane model band karta rehta hai — list se jo chal raha ho wohi (pakka naam nahi).
  const r = await fetch(API + 'models?pageSize=200', { headers: { 'x-goog-api-key': key } });
  if (!r.ok) return null;
  const j = await r.json().catch(() => ({}));
  const ok = (j.models || []).filter(m => (m.supportedGenerationMethods || []).includes('generateContent'))
    .map(m => String(m.name || '').replace(/^models\//, ''))
    .filter(n => /flash/.test(n) && !/image|tts|audio|live|embed|vision|thinking/.test(n));
  const score = n => (/latest/.test(n) ? 50 : 0) + (/lite/.test(n) ? -5 : 0) + (/preview|exp/.test(n) ? -20 : 0)
    + (parseFloat((n.match(/(\d+(?:\.\d+)?)/) || [])[1]) || 0);
  ok.sort((a, b) => score(b) - score(a));
  return ok[0] || null;
}

async function callGemini(key, model, list, noThink) {
  const body = {
    contents: [{ role: 'user', parts: [{ text: PROMPT + '\n\nJSON:\n' + JSON.stringify(list) }] }],
    generationConfig: {
      temperature: 0.2,
      responseMimeType: 'application/json',
      responseSchema: { type: 'ARRAY', items: { type: 'STRING' } },
    },
  };
  if (!noThink) body.generationConfig.thinkingConfig = { thinkingBudget: 0 };
  const ac = new AbortController();
  const tm = setTimeout(() => ac.abort(), 45000);
  try {
    const r = await fetch(API + 'models/' + encodeURIComponent(model) + ':generateContent', {
      method: 'POST', signal: ac.signal,
      headers: { 'content-type': 'application/json', 'x-goog-api-key': key },
      body: JSON.stringify(body),
    });
    const txt = await r.text();
    return { st: r.status, txt };
  } finally { clearTimeout(tm); }
}

function parseOut(txt, n) {
  let j; try { j = JSON.parse(txt); } catch (e) { return null; }
  const parts = (((j.candidates || [])[0] || {}).content || {}).parts || [];
  const raw = parts.map(p => p.text || '').join('').trim().replace(/^```(?:json)?\s*|\s*```$/g, '');
  let arr; try { arr = JSON.parse(raw); } catch (e) { return null; }
  if (!Array.isArray(arr)) return null;
  const out = [];
  for (let i = 0; i < n; i++) out.push(typeof arr[i] === 'string' && arr[i].trim() ? arr[i] : null);
  return out;
}

async function translate(items) {
  const list = (items || []).map(s => String(s || '')).slice(0, 120);
  if (!list.length) return { ok: true, tr: [] };
  const s = await store(['key', 'model', 'noThink']);
  const key = String((s && s.key) || '').trim();
  if (!key) return { err: 'nokey', msg: 'AI key nahi lagi — ⚙️ Settings mein paste karein' };
  const cache = await cacheGet();
  const tr = list.map(t => (Object.prototype.hasOwnProperty.call(cache, t) ? cache[t] : null));
  const miss = [];
  list.forEach((t, i) => { if (tr[i] == null && !miss.includes(t)) miss.push(t); });
  if (!miss.length) return { ok: true, tr, cached: true };

  let model = (s && s.model) || DEF_MODEL;
  let noThink = !!(s && s.noThink);
  let res;
  for (let step = 0; step < 4; step++) {
    try { res = await callGemini(key, model, miss, noThink); }
    catch (e) { return { err: 'net', msg: e && e.name === 'AbortError' ? 'Google ne 45 s mein jawab nahi diya' : 'Internet nahi / Google tak rasta nahi' }; }
    if (res.st === 400 && /thinking/i.test(res.txt) && !noThink) { noThink = true; await save({ noThink: true }); continue; }
    if (res.st === 404 || (res.st === 400 && !/thinking/i.test(res.txt) && /not found|is not supported|no longer/i.test(res.txt))) {
      const m2 = await pickModel(key).catch(() => null);
      if (m2 && m2 !== model) { model = m2; await save({ model }); continue; }
      return { err: 'model', msg: 'Google ka koi chalta model nahi mila' };
    }
    break;
  }
  if (res.st !== 200) return errOf(res.st, res.txt);
  const out = parseOut(res.txt, miss.length);
  if (!out) return { err: 'x', msg: 'Google ka jawab samajh nahi aaya — dobara dabayein' };
  const pairs = [];
  miss.forEach((t, i) => { if (out[i] != null) pairs.push([t, out[i]]); });
  cachePut(pairs);
  const map = new Map(pairs);
  list.forEach((t, i) => { if (tr[i] == null && map.has(t)) tr[i] = map.get(t); });
  countUse(pairs.length).catch(() => {});
  return { ok: true, tr, model };
}

B.runtime.onMessage.addListener((m) => {
  if (!m || typeof m !== 'object') return undefined;
  if (m.a === 'tr') return translate(m.items).catch(e => ({ err: 'x', msg: String(e && e.message || e).slice(0, 120) }));
  if (m.a === 'test') return translate(['Your order has been shipped and will arrive tomorrow.']);
  if (m.a === 'clear') { cacheMem = {}; return save({ tc: {} }).then(() => ({ ok: true })); }
  if (m.a === 'opt') return Promise.resolve(B.runtime.openOptionsPage()).then(() => ({ ok: true }), () => ({ ok: false }));
  return undefined;
});

// node test ke liye
if (typeof module !== 'undefined') module.exports = { translate, parseOut, errOf, pickModel, _reset: () => { cacheMem = null; } };
