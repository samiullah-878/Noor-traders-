// Blue Khata v2.99.0 (DISTRIBUTOR bill: line par gross / net / free + advance tax xtra mein; bill 'soch kar' parhna) · v2.4.2 (ek number do khano mein nahi) · v2.4.1 (line ki jagah y + ginti ke total) · v2.4.0 (bill ka سائز bhi) — AI se PARHWANA (hisaab nahi). v2.3.0: bill ke liye "pro" model (pickProModel) aur prompt
// ab ginti ka ANDAZA nahi lagata — column ke asal heading bhi wapas karta hai (supplier ka naqsha app khud banati hai).
// v2.0.0: v2.0.0: (1) purchase bill parhte waqt humare items ki
// list bhi saath jati hai taake AI khud sahi item ka id (itemId) laga de; (2) 'thinking' band (tez jawab).
// v1.81 — sham ka milan: kaapi ki tasveer (AI sirf PARHTA hai) vs Daily Sale (milan yeh code karta hai).
// AI se hisaab nahi karwaya jata — sirf raqmein parhwai jati hain. Koi entry khud nahi badalti.

import { seedhi, ulta as ultaKaro } from './bill-seedha.js?v=2.609.1';   // v2.599.0: 🔄 leti / tirchhi bill ki tasveer khud seedhi

const API = 'https://generativelanguage.googleapis.com/v1beta';

export const TALLY_PROMPT = [
  'Yeh ek Pakistani dukaan ki haath se likhi hui rozana ki kaapi (roznamcha) ke page hain. Likhai Urdu / Roman Urdu mein hai, hindse English mein.',
  'Kaam: page par likhi hui HAR raqam nikaal kar do. Hisaab mat karo, jama mat karo, kuch apni taraf se mat banao.',
  'Qawaid:',
  '- amount = poore rupay, sirf hindse (comma / Rs ke baghair). Misal 13,330 -> 13330.',
  '- text = us raqam ke sath jo naam / lafz likha hai, jaisa parha jaye (na parha jaye to "").',
  '- Agar ek line mein kai raqmein "+" se juri hon (8500+13380+128000) to HAR raqam alag item.',
  '- Kati hui (cross ki hui) raqam ke liye struck=true. Tareekh, mobile number, memo number aur page number SHAMIL NA karo.',
  '- Jo hindsa saaf na ho us par unsure=true lagao, magar apna behtareen andaza zaroor do.',
  'Sirf yeh JSON do, aur kuch nahi: {"items":[{"amount":13330,"text":"hbl noor","struck":false,"unsure":false}]}'
].join('\n');

export async function shrinkForAI(file, maxPx = 1800, quality = 0.85) {
  if (!file || !String(file.type || '').startsWith('image/')) throw Error('Sirf picture choose karein');
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, maxPx / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close?.();
  const url = canvas.toDataURL('image/jpeg', quality);
  return { mime: 'image/jpeg', data: url.slice(url.indexOf(',') + 1) };
}

// v2.179.1: 🤖 Google ne purane model band kiye (gemini-2.5-flash: 2 Nov 2026 — "This model … is no longer available" 404). Purana naam = foran naya
//   Koi model 404 de to Google ki LIST se agla (MODEL_PREF wale pehle — sirf jo list mein hon; qaida: naam kabhi pakka nahi) — chal jaye to malik ki app
//   naya model aiConfig mein bhi likh deti hai (setModelGoneHook) taake PC bhi wohi le. Is session mein band mila model dobara nahi aazmaya jata (liveModel).
const OLD_MODEL = /^gemini-(1\.\d|2\.0)|^gemini-2\.5-(flash|pro)$/;
export const MODEL_PREF = ['gemini-3.5-flash', 'gemini-3.6-flash', 'gemini-3.5-flash-lite'];
const goneSet = new Set(); let goneHook = null;
export const setModelGoneHook = f => { goneHook = typeof f === 'function' ? f : null; };
export const isOldModel = m => OLD_MODEL.test(String(m || ''));
let goneAlt = '';   // is session mein band model ki jagah jo chala
export const liveModel = m => { m = String(m || ''); return m && goneSet.has(m) && goneAlt ? goneAlt : m; };
const okAlt = n => n && !OLD_MODEL.test(n) && !goneSet.has(n);
const tellGone = (m, alt) => { goneAlt = alt; try { goneHook?.(m, alt); } catch { /* sirf yaad */ } };
async function api(path, key, init = {}) {
  let res, body = null; const { ms = 0, ...rest } = init;   // v2.103.90: ms = is koshish ki hadd (Google rush mein 40-60 s latka rehta tha)
  const ac = ms ? new AbortController() : null, tm = ac ? setTimeout(() => ac.abort(), ms) : 0;
  try {
    res = await fetch(API + path, { ...rest, ...(ac ? { signal: ac.signal } : {}), headers: { 'x-goog-api-key': key, 'Content-Type': 'application/json', ...(rest.headers || {}) } });
    try { body = await res.json(); } catch { /* khali jawab */ }
  } catch (e) { if (ac?.signal.aborted) throw Error('Google ne ' + Math.round(ms / 1000) + ' second mein jawab nahi diya (rush / timeout)'); throw Error('Internet / Google tak rasai nahi hui: ' + (e.message || '')); }
  finally { if (tm) clearTimeout(tm); }
  if (!res.ok) {
    const msg = body?.error?.message || ('HTTP ' + res.status);
    if (res.status === 400 && /API key/i.test(msg)) throw Error('AI key ghalat hai — Settings mein dobara paste karein.');
    if (res.status === 403) throw Error('AI key par ijazat nahi (403): ' + msg);
    if (res.status === 404) throw Object.assign(Error('Yeh AI model Google par band / nahi mila — Settings > AI key > ⚡ Speed test se naya chunein.'), { gone: true });   // v2.179.1: gone = agla model
    if (res.status === 429) throw Error('AI ki aaj ki muft hadd poori ho gayi (429). Thori der baad ya kal koshish karein.');
    throw Error('AI error: ' + msg);
  }
  return body || {};
}

// Google model ke naam badalta rehta hai — list se behtareen "flash" model khud chuno.
export async function pickModel(key) {
  const out = await api('/models?pageSize=200', key, { method: 'GET' });
  const names = (out.models || [])
    .filter(m => (m.supportedGenerationMethods || []).includes('generateContent'))
    .map(m => String(m.name || '').replace(/^models\//, ''));
  const ver = n => Number((n.match(/gemini-(\d+(?:\.\d+)?)/) || [])[1] || 0);
  const plain = names.filter(n => /^gemini-\d+(\.\d+)?-flash$/.test(n)).sort((a, b) => ver(b) - ver(a));
  const loose = names.filter(n => /flash/.test(n) && !/(lite|tts|image|live|audio|embedding)/.test(n)).sort((a, b) => ver(b) - ver(a));
  return { best: plain[0] || loose[0] || names[0] || '', all: names };
}

// v2.3.0: bill ki tasveer ke liye behtar (pro) model — na mile to flash hi.
export async function pickProModel(key) {
  const out = await api('/models?pageSize=200', key, { method: 'GET' });
  const names = (out.models || [])
    .filter(m => (m.supportedGenerationMethods || []).includes('generateContent'))
    .map(m => String(m.name || '').replace(/^models\//, ''))
    .filter(n => !/(tts|image|live|audio|embedding|vision-latest)/.test(n));
  const ver = n => Number((n.match(/gemini-(\d+(?:\.\d+)?)/) || [])[1] || 0);
  const plain = names.filter(n => /^gemini-\d+(\.\d+)?-pro$/.test(n)).sort((a, b) => ver(b) - ver(a));
  const loose = names.filter(n => /pro/.test(n) && !/lite/.test(n)).sort((a, b) => ver(b) - ver(a));
  return plain[0] || loose[0] || '';
}

const wait = ms => new Promise(r => setTimeout(r, ms));
const busyError = e => /overloaded|high demand|try again later|temporar|unavailable|503|504|500|internal|deadline|timeout|jawab nahi diya/i.test(String(e?.message || ''));
const short = m => String(m || '').replace(/^gemini-/, '');

// v2.103.90: malik — "AI ne 2 minute laga diye" (Google par rush). Pehle: ek hi model par 3 dafa poora intezar (har dafa 30-60 s) + ruk ruk kar.
//   Ab: har koshish ki HADD (tez 25 s · pakka 50 s), rush / hadd par FORAN doosra model (koi waqfa nahi), aakhri koshish lambi (60 s).
//   Gemini 3 ko "sochna kam" = thinkingLevel 'minimal' (thinkingBudget 0 woh nahi maanta → pehle be-had sochta tha = slow).
async function generate({ key, model, parts, onStatus, fast = false, think = '' }) {
  const asked = model; model = liveModel(model);   // v2.179.1: band model (2.5-flash) = foran naya
  const g3 = m => /gemini-3/i.test(String(m || ''));
  const cfgOf = (m, lv) => {   // lv: 0 = had wala sochna, 1 = thora narm, 2 = bina config
    let tc = null;
    if (lv < 2) {
      if (fast) tc = g3(m) ? { thinkingLevel: lv ? 'low' : 'minimal' } : (lv ? null : { thinkingBudget: 0 });
      else if (think === 'low') tc = g3(m) ? { thinkingLevel: 'low' } : (lv ? null : { thinkingBudget: 1024 });
    }
    return { temperature: 0, responseMimeType: 'application/json', ...(tc ? { thinkingConfig: tc } : {}) };
  };
  const once = (m, lv, ms) => api('/models/' + encodeURIComponent(m) + ':generateContent', key, {
    method: 'POST', ms,
    body: JSON.stringify({ contents: [{ role: 'user', parts }], generationConfig: cfgOf(m, lv) })
  });
  const call = async (m, ms) => {
    for (let lv = 0; ; lv++) {
      try { return await once(m, lv, ms); }
      catch (e) { if (lv < 2 && /thinking|thinking_budget|thinkingConfig|thinking_level|generation_?config|INVALID_ARGUMENT|HTTP 400/i.test(String(e?.message || ''))) continue; throw e; }   // yeh model yeh had nahi maanta — agla tareeqa
    }
  };
  const lim = (fast ? 25000 : 50000) + Math.max(0, parts.filter(x => x.inline_data).length - 1) * 10000;   // har agla page +10 s
  let lastErr = null, alts = null;
  const altList = async () => {
    if (alts) return alts;
    try {
      const m = await pickModel(key), seen = new Set([model]), have = new Set(m.all);
      alts = [...MODEL_PREF.filter(n => have.has(n)), m.best, ...m.all.filter(n => /flash/.test(n) && !/(lite|tts|image|live|audio|embedding)/.test(n))].filter(n => okAlt(n) && !seen.has(n) && seen.add(n));
    } catch { alts = MODEL_PREF.filter(n => n !== model && okAlt(n)); }
    return alts;
  };
  try { const r = await call(model, lim); if (asked !== model) tellGone(asked, model); return r; }
  catch (e) { lastErr = e; if (e?.gone) goneSet.add(model); else if (!busyError(e)) throw e; }
  const gone = !!lastErr?.gone, L = await altList(), nTry = Math.min(gone ? 3 : 2, L.length);
  for (let i = 0; i < nTry; i++) {
    onStatus?.((gone ? 'Yeh model Google par band — naya model: ' : 'Google par rush — doosra model: ') + short(L[i]) + '…');
    try { const r = await call(L[i], i === nTry - 1 ? 60000 : lim); if (gone) tellGone(asked, L[i]); return r; }
    catch (e) { lastErr = e; if (e?.gone) goneSet.add(L[i]); else if (!busyError(e)) throw e; }
  }
  if (gone) throw Error('Yeh AI model Google ne band kar diya aur doosra bhi nahi chala — Settings → AI key → ⚡ Speed test se naya chunein. (' + (lastErr?.message || '') + ')');
  if (!L.length) {   // doosra model hai hi nahi — wahi ek dafa aur, lambi hadd
    onStatus?.('Google par rush — ' + short(model) + ' dobara…');
    try { return await call(model, 60000); } catch (e) { lastErr = e; if (!busyError(e)) throw e; }
  }
  throw Error('Google ke server par abhi bohat rush hai. 2-5 minute baad dobara koshish karein. (' + (lastErr?.message || '') + ')');
}

// v2.103.90: ⚡ SPEED TEST (Settings → AI key) — malik: "flash ka koi aur model dekho, 4-5 din pehle wala tez tha".
//   Ek chhota sawal, sirf EK koshish (koi doosra model nahi), 30 s hadd. Lauta: { ms } ya galti.
export async function pingModel({ key, model, ms = 30000 }) {
  if (!key || !model) throw Error('key / model khali');
  const g3 = /gemini-3/i.test(model), t0 = Date.now();
  const body = tc => JSON.stringify({ contents: [{ role: 'user', parts: [{ text: 'Sirf yeh JSON do: {"ok":1}' }] }], generationConfig: { temperature: 0, responseMimeType: 'application/json', ...(tc ? { thinkingConfig: tc } : {}) } });
  const go = tc => api('/models/' + encodeURIComponent(model) + ':generateContent', key, { method: 'POST', ms, body: body(tc) });
  try { await go(g3 ? { thinkingLevel: 'minimal' } : { thinkingBudget: 0 }); }
  catch (e) { if (!/thinking|INVALID_ARGUMENT|HTTP 400/i.test(String(e?.message || ''))) throw e; await go(null); }
  return { ms: Date.now() - t0 };
}
export const SPEED_MODELS = ['gemini-3.5-flash', 'gemini-3.6-flash', 'gemini-3.8-flash', 'gemini-3.5-flash-lite'];   // v2.179.1: 2.5-flash Google ne band kiya (2 Nov 2026)

// v2.99.4: 🤖 NOOR AGENT — Gemini "function calling". contents = poori baat-cheet; model ka jawab (content) BILKUL waisa hi
//   wapas history mein rakhna hai (Gemini 3 ke functionCall parts par 'thoughtSignature' hota hai — badla to 400).
//   Rush (503) par 2 dafa ruk kar, phir doosra flash model. Thinking thori (tez + tools sahi); jo model na maane us par bina.
export async function agentStep({ key, model, system, contents, tools, onStatus }) {
  if (!key) throw Error('AI key nahi lagi — malik Settings mein "AI key" save kare.');
  if (!model) throw Error('Model ka naam khali hai — Settings > AI key > Test dabayein.');
  const asked = model; model = liveModel(model);   // v2.179.1
  // v2.99.7: ⚡ TEZ — "sochna" kam se kam: Gemini 3 = thinkingLevel minimal (na maane to low), 2.x = thinkingBudget 0; na maane to bina
  let tcfg = /gemini-3/i.test(String(model || '')) ? { thinkingLevel: 'minimal' } : { thinkingBudget: 0 };
  const body = () => JSON.stringify({
    systemInstruction: { parts: [{ text: String(system || '') }] },
    contents, tools: [{ functionDeclarations: tools }],
    toolConfig: { functionCallingConfig: { mode: 'AUTO' } },
    generationConfig: { temperature: 0.1, ...(tcfg ? { thinkingConfig: tcfg } : {}) }
  });
  const once = m => api('/models/' + encodeURIComponent(m) + ':generateContent', key, { method: 'POST', body: body() });
  const call = async m => {
    for (let k = 0; k < 3; k++) {
      try { return await once(m); }
      catch (e) {
        if (!tcfg || !/thinking|thinking_budget|thinkingConfig|thinking_level|INVALID_ARGUMENT|HTTP 400/i.test(String(e?.message || ''))) throw e;
        tcfg = tcfg.thinkingLevel === 'minimal' ? { thinkingLevel: 'low' } : null;
      }
    }
    return await once(m);
  };
  let out = null, lastErr = null;
  const delays = [2000, 5000];
  for (let i = 0; i <= delays.length && !out; i++) {
    try { out = await call(model); if (asked !== model) tellGone(asked, model); }
    catch (e) { lastErr = e; if (e?.gone) { goneSet.add(model); break; } if (!busyError(e)) throw e; if (i < delays.length) { onStatus?.('Google par rush — dobara koshish…'); await wait(delays[i]); } }
  }
  if (!out) {
    try { let all = []; try { all = (await pickModel(key)).all; } catch { /* list nahi — pasand wale */ } const have = new Set(all);
      const L = [...MODEL_PREF.filter(n => !all.length || have.has(n)), ...all.filter(n => /flash/.test(n) && !/(lite|tts|image|live|audio|embedding)/.test(n))].filter(n => n !== model && okAlt(n));
      for (const alt of [...new Set(L)].slice(0, 2)) { try { out = await call(alt); if (lastErr?.gone) tellGone(asked, alt); break; } catch (e) { if (e?.gone) goneSet.add(alt); } } } catch { /* fallback bhi nakam */ }
  }
  if (!out) throw Error('Google ke server par abhi rush hai — thori der baad dobara. (' + (lastErr?.message || '') + ')');
  const content = out.candidates?.[0]?.content;
  if (!content || !Array.isArray(content.parts) || !content.parts.length) throw Error('AI ne jawab nahi diya' + (out.promptFeedback?.blockReason ? ' (' + out.promptFeedback.blockReason + ')' : '') + ' — dobara likhein.');
  return { ...content, role: 'model' };
}
export async function askImage({ key, model, images, prompt }) {   // v2.92: tasveer + sawal (gaari: meter / parchi / tracker)
  if (!key) throw Error('AI key nahi lagi — malik Settings mein "AI key" save kare.');
  const parts = (images || []).map(im => ({ inline_data: { mime_type: im.mime, data: im.data } })); parts.push({ text: String(prompt || '') });
  return textOf(await generate({ key, model, parts, fast: true }));
}
export async function askText({ key, model, prompt, fast = false }) {   // v2.34: sirf likhai (purchase order) · v2.99.79: fast = bina soche (tez)
  if (!key) throw Error('AI key nahi lagi — malik Settings mein "AI key" save kare.');
  return textOf(await generate({ key, model, parts: [{ text: String(prompt || '') }], fast }));
}
function textOf(out) {
  const text = (out.candidates?.[0]?.content?.parts || []).map(p => p.text || '').join('');
  if (!text) throw Error('AI ne khali jawab diya' + (out.promptFeedback?.blockReason ? ' (' + out.promptFeedback.blockReason + ')' : '') + ' — tasveer dobara saaf le kar koshish karein.');
  return text;
}

export async function readPages({ key, model, images, onStatus }) {
  if (!key) throw Error('AI key nahi lagi — malik Settings mein "AI key" save kare.');
  if (!model) throw Error('Model ka naam khali hai — Settings > AI key > Test dabayein.');
  if (!images?.length) throw Error('Kam az kam 1 picture chunein');
  const parts = images.map(im => ({ inline_data: { mime_type: im.mime, data: im.data } }));
  parts.push({ text: TALLY_PROMPT });
  return parseItems(textOf(await generate({ key, model, parts, onStatus })));
}

// ---------- v1.82: PURCHASE BILL ki photo se form ----------
export const BILL_PROMPT = [
  'Yeh ek Pakistani supplier ke PURCHASE BILL / invoice ki tasveer hai (Urdu / Roman Urdu / English, hindse English).',
  'Kaam: bill se yeh cheezein nikaal do. Hisaab mat karo, jo likha hai wohi do.',
  '- supplier: bill dene wali dukaan / company ka naam (na mile to "").',
  '- date: bill ki tareekh YYYY-MM-DD (na mile ya samajh na aaye to "").',
  '- total: bill ka aakhri grand total (Net Payable / sab se neeche wali asal raqam), rupay, sirf hindse (na mile to 0).',
  '- lines: HAR item ki line: {"name": item ka naam BILKUL waisa jaisa likha hai (Urdu likha ho to Urdu hi), "roman": agar naam Urdu/Arabic rasm-ul-khat mein hai to wohi naam Roman Urdu (English harfon) mein — jaise "چینی" ka "cheeni" — warna "", "ctn": carton / peti / bora ki ginti (na mile to 0), "pcs": khule pieces / dozen se bahar ginti (na mile to 0), "rate": fi carton qeemat rupay agar ctn hai warna fi piece (na mile to 0), "total": us line ka total rupay (na mile to 0), "unsure": true agar hindsa saaf na ho}.',
  '- GINTI KA ANDAZA MAT LAGAO: bill par jo ek hi ginti likhi ho usay "qty" mein daalo aur "qtyLabel" mein us column ka asal heading likho (jaise "Qty.", "Pcs", "Ctn", "Packs"). Sirf tab "ctn" aur "pcs" alag alag bharo jab bill par SAAF do alag khane hon. "5+3" jaisi likhai ka matlab 5 carton aur 3 pieces hota hai (ctn 5, pcs 3).',
  '- size: agar bill par "سائز" / "Size" / "Packing" / "Wt" jaisa column ho (ek carton / bori mein kitne kg ya pieces) to us line ka wo number, warna 0. "من ریٹ" (fi 40 kg rate) ko rate MAT samjho — rate wohi hai jo ginti se zarb ho kar line ka total banta hai.',
  '- mr: agar bill par "من ریٹ" / "Man Rate" column ho to us line ka number (0.00 ho to 0), warna 0.',
  '- EK HI NUMBER KO "ctn" AUR "pcs" DONO MEIN MAT DAALO — jis khane (کارٹن / پیس) mein likha ho sirf usi mein. Bill ke hisaab se jaanch lo: ginti × rate = us line ki kul raqam.',
  '- TARTEEB: "lines" BILKUL usi tarteeb mein do jis mein bill par likhi hain — sab se UPAR wali line pehle, phir us ke foran neeche wali, aakhir tak (Urdu bill mein bhi upar se neeche). Lines ko naam, item, raqam ya rang se aage peeche MAT karo, koi line chhoro mat, do dafa mat likho. Ek se zyada tasveerein hon to pehli tasveer ki saari lines pehle.',
  '- sn: agar bill par alag "S.No" / "Sr" / "#" / "نمبر شمار" / "نمبر" ka khana ho to us line ka wo number, warna 0. Ginti (qty / ctn / pcs) ko sn MAT samjho.',
  '- y: har line tasveer par KAHAN hai — upar se kitni neeche, 0 se 1000 tak (0 = tasveer ka bilkul upar, 1000 = bilkul neeche). page: ek se zyada tasveerein hon to line kis tasveer par hai (1, 2, ...), warna 1.',
  '- qtxt: ginti ke khane mein us line par jo likha hai BILKUL waisa hi, nishan samet ("0+24", "1+0", "12", "5 Ctn"). "1+0" = 1 carton 0 piece, "0+24" = 0 carton 24 piece.',
  '- HAR LINE KA NAAM AUR HINDSE EK HI QATAR SE: naam se seedha daayein ja kar ginti, rate, raqam lo. Naam upar wali line ka aur hindse neeche wali ke (ya ulta) KABHI nahi — pehli line aur aakhri line dobara dekh kar jaancho.',
  '- ulta: jin tasveeron mein likhai ULTI ho (sar neeche) un ke number, jaise [1]. Sab seedhi hon to [].',
  '- xtra: bill ke NEECHE items ke jor ke UPAR jo kharche JAMA kiye gaye hon — labour / لیبر / مزدوری / کرایہ / freight / loading / packing / cartage — har ek {"name": jaisa likha ho, "amount": raqam}. "Advance Tax" / "Further Tax" / 236G / 236H jo lines ke jor ke BAAD JAMA ho kar Net Payable banaye, woh bhi yahan ({"name":"Advance Tax","amount": jo raqam likhi ho}). Discount, trade offer, lines mein shamil sales tax, "previous balance", pichhla baqaya, tax number SHAMIL NA karo. Na hon to [].',
  '- DISTRIBUTOR / COMPANY BILL (jaise Colgate, Unilever, P&G, Nestle ke distributor — khane: Ctn, Pcs, Trade Offer, Retail Price, Trade Price, Value Ex Tax, Disc, Sales Tax, Net Amount): har line par "ctn" aur "pcs" apne apne khane se; "rate" = "Trade Price" / "T.P" column BILKUL waisa jitne decimal likhe hain (248.5133 — gol mat karo; yeh aam taur par FI PIECE hota hai); "gross" = woh raqam jo ginti × rate se banti hai ("Value Ex Tax" / "Gross Amount" / "Value"); "net" = line ki AAKHRI raqam discount, sales tax aur trade offer ke BAAD ("Net Amount" / "Net Rate After T.O" / "Value Incl Tax" — aksar sab se dayen khana); "free" = muft pieces ("Trade Offer Pcs" / "Bonus" / "Scheme" / "FOC" — sirf ginti, Rs wala trade offer nahi); "total" = net hi. Retail Price / MRP ko rate MAT samjho.',
  '- Aam bill (sirf ginti, rate, raqam — discount / tax ke alag khane nahi) par gross = 0, net = 0, free = 0.',
  '- Lambi table mein har line ki raqmein USI line se lo (tah / mohar / watermark ke neeche bhi) — line chhorni nahi, upar neeche wali line se mat milao.',
  '- ctnTotal / pcsTotal: bill ke neeche agar ginti ke total likhe hon (carton / کارٹن ka jama, pieces / پیس ka jama) to wo numbers, warna 0.',
  '- Bill ke upar wale column headings jaisay ke likhe hain: qtyLabel (ginti ka heading), rateLabel (rate ka heading), amtLabel (aakhri raqam ka heading). Na dikhein to "".',
  '- Tareekh, mobile number, address, "previous balance", tax number waghera ko LINES mein SHAMIL NA karo.',
  '- itemId: agar neeche "HUMARE ITEMS" ki list di gayi ho to har line ka sab se milta julta item us list mein se dhoondo aur wahan likha hua id yahan do. Poora yaqeen na ho to itemId "" chhor do — ghalat item lagane se behtar khali chhorna hai. List se bahar ka koi id mat banao.',
  'Sirf yeh JSON do, aur kuch nahi: {"supplier":"","date":"","total":0,"ctnTotal":0,"pcsTotal":0,"xtra":[{"name":"","amount":0}],"qtyLabel":"","rateLabel":"","amtLabel":"","ulta":[],"lines":[{"name":"","roman":"","itemId":"","qtxt":"","qty":0,"ctn":0,"pcs":0,"free":0,"size":0,"mr":0,"rate":0,"gross":0,"net":0,"total":0,"sn":0,"y":0,"page":1,"unsure":false}]}'
].join('\n');

// v2.0.0: humare POS items ki list — AI ko saath bhejte hain taake wohi sahi item chun le.
// known = [{id, name, code, alias}] — alias woh naam hain jo malik ne bill se "yaad" karwaye (in se match sab se acha hota hai).
// v2.20: naye yaad kiye naam AAKHIR mein judte hain — pehle 80 harf kaatne se AI ko wohi nahi dikhte the. Ab aakhri 160.
const aliasTail = a => { const s = String(a || ''); if (s.length <= 160) return s; const t = s.slice(-160); const c = t.indexOf(','); return c >= 0 ? t.slice(c + 1).trim() : t; };
export function knownItemsText(known) {
  const rows = (known || []).filter(k => k && k.id && k.name).slice(0, 400)
    .map(k => String(k.id) + ' | ' + String(k.name).slice(0, 60) + (k.alias ? ' | ' + aliasTail(k.alias) : ''));
  if (!rows.length) return '';
  return ['HUMARE ITEMS (shakal: id | naam | doosre naam) — itemId inhi mein se chunna hai:', ...rows].join('\n');
}

// v2.599.0: "1+0" / "0+24" = carton + piece — bill khud batata hai, supplier ka sawal nahi. plus: 1 = purchase.js plusOf (raqam ÷ rate = kul pieces)
export function plusQty(t) {
  const m = String(t || '').trim().match(/^(\d{1,5})\s*\+\s*(\d{1,6})(?:\s*[a-z.]*)?$/i); if (!m) return {};
  const c = Number(m[1]), p = Number(m[2]); return c || p ? { plus: 1, ctn: c, pcs: p, qty: c + p } : {};
}
export function parseBill(text) {
  let raw = String(text || '').replace(/```json|```/g, '').trim();
  const a = raw.indexOf('{'), b = raw.lastIndexOf('}');
  if (a >= 0 && b > a) raw = raw.slice(a, b + 1);
  let d; try { d = JSON.parse(raw); } catch { throw Error('AI ka jawab parha nahi gaya — dobara koshish karein.'); }
  const num = v => { const n = Number(String(v ?? '').replace(/[^\d.]/g, '')); return isFinite(n) ? n : 0; };
  const lines = (Array.isArray(d.lines) ? d.lines : []).map(l => ({
    name: String(l?.name || '').slice(0, 120).trim(),
    roman: String(l?.roman || '').slice(0, 120).trim(),
    itemId: String(l?.itemId || '').slice(0, 40).trim(),
    qty: Math.max(0, num(l?.qty)),
    size: Math.max(0, num(l?.size)),
    mr: Math.max(0, num(l?.mr)),            // v2.4.2: من ریٹ (fi 40 kg) — sirf saboot, rate nahi        // v2.4.0: bill ka سائز (ek carton mein kitne)
    y: Math.min(1000, Math.max(0, num(l?.y))),   // v2.4.1: tasveer par line ki jagah (0 upar .. 1000 neeche)
    sn: Math.min(9999, Math.round(Math.max(0, num(l?.sn)))),   // v2.99.2: bill par S.No / # ka khana (na ho to 0) — line ki tarteeb
    page: Math.max(1, Math.round(num(l?.page)) || 1),          // v2.3.0: bill par likhi hui ek hi ginti (pcs ya ctn — naqsha faisla karta hai)
    ctn: Math.max(0, num(l?.ctn)) || (Math.max(0, num(l?.qty)) || 0),   // purana "qty" bhi ctn ban jata hai
    pcs: Math.max(0, num(l?.pcs)),
    rate: Math.max(0, num(l?.rate)),
    free: Math.max(0, num(l?.free)),                       // v2.99.0: distributor — muft pieces (Trade Offer Pcs / Bonus)
    gross: Math.round(Math.max(0, num(l?.gross)) * 100) / 100,   // v2.99.0: ginti × rate wali raqam (Value Ex Tax)
    net: Math.round(Math.max(0, num(l?.net)) * 100) / 100,       // v2.99.0: discount / tax / T.O. ke baad line ki aakhri raqam
    total: Math.round(Math.max(0, num(l?.total))),
    amt: Math.round(Math.max(0, num(l?.total)) * 100) / 100,     // v2.599.0: paise samet (raqam ÷ rate = pieces ka pakka hisaab)
    ...plusQty(l?.qtxt),
    unsure: l?.unsure === true
  })).filter(l => l.name || l.total > 0).slice(0, 100);
  for (const l of lines) { if (!l.ctn && !l.pcs) l.ctn = 1; if (!l.total && l.net) l.total = Math.round(l.net); if (!l.total && l.ctn && l.rate) l.total = Math.round(l.ctn * l.rate); }
  return { supplier: String(d.supplier || '').slice(0, 120), date: /^\d{4}-\d{2}-\d{2}$/.test(String(d.date || '')) ? d.date : '', total: Math.round(num(d.total)),
    ctnTotal: Math.max(0, num(d.ctnTotal)), pcsTotal: Math.max(0, num(d.pcsTotal)),   // v2.4.1: bill ke neeche ginti ke total
    xtra: (Array.isArray(d.xtra) ? d.xtra : []).map(x => ({ name: String(x?.name || '').slice(0, 30), amount: Math.round(Math.max(0, num(x?.amount))) })).filter(x => x.amount > 0).slice(0, 5),   // v2.4.6: labour / kiraya
    qtyLabel: String(d.qtyLabel || '').slice(0, 30), rateLabel: String(d.rateLabel || '').slice(0, 30), amtLabel: String(d.amtLabel || '').slice(0, 30), ulta: [...new Set((Array.isArray(d.ulta) ? d.ulta : []).map(Number).filter(n => n >= 1 && n <= 6))], lines };
}

// v2.99.0: bill par default 'soch kar' (fast = false) — lambi / distributor table zyada sahi parhti hai (20-40 s zyada)
export async function readPurchaseBill({ key, model, images, onStatus, known = null, fast = false, note = '', think = '' }) {
  if (!key) throw Error('AI key nahi lagi — malik Settings mein "AI key" save kare.');
  if (!model) throw Error('Model ka naam khali hai — Settings > AI key > Test dabayein.');
  if (!images?.length) throw Error('Bill ki kam az kam 1 picture chunein');
  const list = knownItemsText(known);
  const parho = async imgs => {
    const parts = imgs.map(im => ({ inline_data: { mime_type: im.mime, data: im.data } }));
    parts.push({ text: BILL_PROMPT });
    if (note) parts.push({ text: note });       // v2.3.0: is supplier ke bill ka naqsha (app ne seekha hua)
    if (list) parts.push({ text: list });
    return parseBill(textOf(await generate({ key, model, parts, onStatus, fast, think })));
  };
  let S = await seedhi(images, (im, q) => { onStatus?.('🔄 Tasveer leti hai — seedhi kar raha hoon…'); return askImage({ key, model, images: im, prompt: q }); });   // v2.599.0
  let bill = await parho(S.images);
  if (bill.ulta.length) {                       // AI: "yeh page ulta hai" — 180 ghuma kar EK dafa aur
    onStatus?.('🔄 Tasveer ulti thi — seedhi kar ke dobara parh raha hoon…');
    try { const S2 = await ultaKaro(S.images, S.rot, bill.ulta), b2 = await parho(S2.images); if (b2.lines.length && !b2.ulta.length) { bill = b2; S = S2; } } catch (e) { console.warn('ulta bill', e); }
  }
  if (S.rot.length) bill.rot = S.rot;           // app apni tasveer (kaghaz ke tukde) bhi isi tarah ghumati hai — purchase.js picSeedhi
  return bill;
}

// ---------- v2.7: TOLAI — label ki tasveer se number parhna ----------
export const LABEL_PROMPT = [
  'Yeh ek dukan ke packet par laga BARCODE LABEL ki tasveer hai. Us par item ka naam, barcode, rate (Rs ...) aur neeche DAYEN kone mein ek NUMBER hota hai.',
  'Number ki shakal aisi hai: pehle ek hindsa, phir ek angrezi harf, phir dash, phir ginti — misal "3I-47" (yani 23 tareekh, September, us item ka 47wan label).',
  'Tasveer mein ek se zyada label hon to jis par number sab se BARA ho wohi lena.',
  'Sirf yeh JSON do, aur kuch nahi: {"name":"item ka naam jaisa likha hai","code":"barcode ka number agar parha jaye warna khali","tag":"3I-47","n":47,"rate":0}',
  'Number saaf na parha jaye to n 0 aur tag "" kar do — andaza MAT lagao.'
].join('\n');
export async function readLabel({ key, model, images, onStatus }) {
  if (!key) throw Error('AI key nahi lagi — malik Settings mein "AI key" save kare.');
  if (!model) throw Error('Model ka naam khali hai — Settings > AI key > Test dabayein.');
  if (!images?.length) throw Error('Label ki tasveer chunein');
  const parts = images.map(im => ({ inline_data: { mime_type: im.mime, data: im.data } }));
  parts.push({ text: LABEL_PROMPT });
  let raw = textOf(await generate({ key, model, parts, onStatus, fast: true }));
  raw = String(raw || '').replace(/```json|```/g, '').trim();
  const a = raw.indexOf('{'), b = raw.lastIndexOf('}');
  if (a >= 0 && b > a) raw = raw.slice(a, b + 1);
  let d; try { d = JSON.parse(raw); } catch { throw Error('Label parha nahi gaya — saaf tasveer lein.'); }
  const n = Math.max(0, Math.floor(Number(d?.n) || 0));
  return { name: String(d?.name || '').slice(0, 120), code: String(d?.code || '').slice(0, 50),
    tag: String(d?.tag || '').slice(0, 20), n, rate: Math.max(0, Number(d?.rate) || 0) };
}

export function parseItems(text) {
  let raw = String(text || '').replace(/```json|```/g, '').trim();
  const a = raw.indexOf('{'), b = raw.lastIndexOf('}');
  if (a >= 0 && b > a) raw = raw.slice(a, b + 1);
  let data;
  try { data = JSON.parse(raw); } catch { throw Error('AI ka jawab parha nahi gaya — dobara koshish karein.'); }
  const list = Array.isArray(data) ? data : (data.items || []);
  return list.map(x => ({
    amount: Math.round(Number(String(x?.amount ?? '').replace(/[^\d.]/g, '')) || 0),
    text: String(x?.text || '').slice(0, 80),
    struck: x?.struck === true,
    unsure: x?.unsure === true
  })).filter(x => x.amount > 0 && x.amount < 1e11).slice(0, 300);
}

// ---------- MILAN (sirf code, AI nahi) ----------
function distance1(a, b) {               // ek hindse ka farq / ek hindsa zyada-kam / do hindse aage-peeche
  if (a === b) return false;
  if (a.length === b.length) {
    const diff = [];
    for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) diff.push(i);
    if (diff.length === 1) return true;
    return diff.length === 2 && diff[1] === diff[0] + 1 && a[diff[0]] === b[diff[1]] && a[diff[1]] === b[diff[0]];
  }
  const [s, l] = a.length < b.length ? [a, b] : [b, a];
  if (l.length - s.length !== 1) return false;
  for (let i = 0; i < l.length; i++) if (l.slice(0, i) + l.slice(i + 1) === s) return true;
  return false;
}

// book: [{amount(rupay), text, struck}] · rows: [{id, cents, label, kind}] · totals: [{label, cents}]
export function matchTally(book, rows, totals = []) {
  const live = book.map((b, i) => ({ ...b, i })).filter(b => !b.struck && b.amount > 0);
  const left = rows.map(r => ({ ...r }));
  const matched = [], near = [], onlyBook = [], totalHits = [];
  for (const b of live) {                                   // 1) bilkul barabar
    const k = left.findIndex(r => r.cents === b.amount * 100);
    if (k >= 0) { matched.push({ book: b, row: left[k] }); left.splice(k, 1); } else onlyBook.push(b);
  }
  for (let n = onlyBook.length - 1; n >= 0; n--) {          // 2) kaapi mein likha hua total (entry nahi)
    const t = totals.find(t => t.cents > 0 && t.cents === onlyBook[n].amount * 100);
    if (t) { totalHits.push({ book: onlyBook[n], label: t.label }); onlyBook.splice(n, 1); }
  }
  for (let n = onlyBook.length - 1; n >= 0; n--) {          // 3) milti-julti raqam
    const b = onlyBook[n], bs = String(b.amount);
    if (bs.length < 3) continue;
    let best = -1, gap = Infinity;
    left.forEach((r, k) => {
      if (r.cents % 100) return;
      const rs = String(r.cents / 100);
      if (rs.length < 3 || !distance1(bs, rs)) return;
      const g = Math.abs(r.cents / 100 - b.amount);
      if (g < gap) { gap = g; best = k; }
    });
    if (best >= 0) { near.push({ book: b, row: left[best] }); left.splice(best, 1); onlyBook.splice(n, 1); }
  }
  const sum = list => list.reduce((s, x) => s + x, 0);
  return {
    matched, near: near.reverse(), onlyBook, onlyApp: left, totalHits: totalHits.reverse(),
    bookSum: sum(live.filter(b => !totalHits.some(t => t.book.i === b.i)).map(b => b.amount * 100)),
    appSum: sum(rows.map(r => r.cents))
  };
}

// v2.99.10: 🎤 AWAZ -> LIKHAI — Gemini khud awaz sunta hai (phone ka purana awaz-system Urdu harf likhta tha aur naam ghalat pakarta tha).
//   audio = { mime: 'audio/wav', data: base64 } · jawab JSON {"text": "..."} Roman Urdu mein. Sochna kam se kam (tez). Rush par 2 dafa, phir doosra flash.
export async function hearAudio({ key, model, audio, prompt, onStatus }) {
  if (!key) throw Error('AI key nahi lagi — malik Settings mein "AI key" save kare.');
  if (!model) throw Error('Model ka naam khali hai — Settings > AI key > Test dabayein.');
  model = liveModel(model);   // v2.179.1
  let tcfg = /gemini-3/i.test(String(model || '')) ? { thinkingLevel: 'minimal' } : { thinkingBudget: 0 };
  const parts = [{ inline_data: { mime_type: audio.mime, data: audio.data } }, { text: String(prompt || '') }];
  const once = m => api('/models/' + encodeURIComponent(m) + ':generateContent', key, { method: 'POST',
    body: JSON.stringify({ contents: [{ role: 'user', parts }], generationConfig: { temperature: 0, responseMimeType: 'application/json', ...(tcfg ? { thinkingConfig: tcfg } : {}) } }) });
  const call = async m => {
    for (let k = 0; k < 3; k++) {
      try { return await once(m); }
      catch (e) { if (!tcfg || !/thinking|thinking_budget|thinkingConfig|thinking_level|INVALID_ARGUMENT|HTTP 400/i.test(String(e?.message || ''))) throw e; tcfg = tcfg.thinkingLevel === 'minimal' ? { thinkingLevel: 'low' } : null; }
    }
    return await once(m);
  };
  let out = null, lastErr = null;
  for (const d of [0, 1500, 4000]) {
    if (d) { onStatus?.('Google par rush — dobara koshish…'); await wait(d); }
    try { out = await call(model); break; } catch (e) { lastErr = e; if (e?.gone) { goneSet.add(model); break; } if (!busyError(e)) throw e; }
  }
  if (!out) { try { let all = []; try { all = (await pickModel(key)).all; } catch { /* pasand wale */ } const have = new Set(all);
    const alt = [...MODEL_PREF.filter(n => !all.length || have.has(n)), ...all.filter(n => /flash/.test(n) && !/(lite|tts|image|live|embedding)/.test(n))].find(n => n !== model && okAlt(n)); if (alt) out = await call(alt); } catch { /* nakam */ } }
  if (!out) throw Error('Google ke server par abhi rush hai — thori der baad. (' + (lastErr?.message || '') + ')');
  const txt = (out.candidates?.[0]?.content?.parts || []).filter(p => !p.thought).map(p => p.text || '').join('').trim();
  try { const a = txt.indexOf('{'), b = txt.lastIndexOf('}'); const j = JSON.parse(txt.slice(a, b + 1)); return String(j.text ?? '').trim(); }
  catch { return txt.replace(/^["'`]+|["'`]+$/g, '').trim(); }
}

// v2.101.1: 🏭 FACTORY FORMULA photo se (Excel / haath ki parchi) — malik: "excel ki pic lagayein, items wagaira sab kuch formula khud add ho jaye"
export const FORMULA_PROMPT = `Ye ek factory ke FORMULA (nuskha / recipe) ki tasveer hai — Excel sheet ya haath ki likhi parchi (Pakistan, Urdu / Roman Urdu / English naam).
Is mein ek BATCH ka raw material (naam, miqdaar, rate / kharcha) hota hai, phir kul, phir aksar packing (bottle, dakan / cap, rapper / label, labour / mazdoori) FI PIECE.
Sirf JSON do, aur kuch nahi:
{"product":"<tayyar maal ka naam agar likha ho, warna \"\">","pack_size":"<ek piece kitna, jaise 1.5 L / 1 kg, warna \"\">",
 "batch_total_qty":<raw maal ka kul wazan/miqdaar agar likha ho warna 0>,"batch_total_cost":<kul kharcha warna 0>,"pieces_per_batch":<ek batch se kitne piece bante hain agar likha ya saaf ho warna 0>,
 "lines":[{"name":"<jaisa likha hai>","qty":<number>,"unit":"<kg|g|L|ml|pcs|bori|ctn|->","rate":<fi unit rate, 0 agar nahi>,"amount":<line ka kul kharcha, 0 agar nahi>,"per":"batch"|"piece","kind":"raw"|"packing"|"labour"|"other"}]}
Qaide: per = "batch" jo ek poore batch mein lagta hai (raw material, pani, chemical); per = "piece" jo HAR piece / bottle par lagta hai (dakan, bottle, rapper, label, labour fi piece).
kind: labour / mazdoori / bijli / gas = "labour"; bottle, dakan, cap, rapper, label, carton = "packing"; baqi = "raw". Pani (water) bhi raw, rate 0.
Kul / total / sum wali line "lines" mein NA daalein. Hindse theek parho (3 aur 8 mein farq). Naam waisa hi rakho jaisa likha hai (spelling na badlo).`;
export async function readFormula({ key, model, images }) {
  const t = await askImage({ key, model, images, prompt: FORMULA_PROMPT });
  const m = String(t || '').match(/\{[\s\S]*\}/); if (!m) throw Error('AI ne formula nahi parha — saaf tasveer lein');
  let j; try { j = JSON.parse(m[0]); } catch { throw Error('AI ka jawab samajh nahi aaya — dobara'); }
  const lines = (Array.isArray(j.lines) ? j.lines : []).map(l => ({ name: String(l.name || '').trim().slice(0, 80), qty: Number(l.qty) || 0, unit: String(l.unit || '').trim().slice(0, 8), rate: Number(l.rate) || 0, amount: Number(l.amount) || 0,
    per: l.per === 'piece' ? 'piece' : 'batch', kind: ['raw', 'packing', 'labour', 'other'].includes(l.kind) ? l.kind : 'raw' })).filter(l => l.name && (l.qty > 0 || l.amount > 0));
  if (!lines.length) throw Error('Tasveer mein koi line nahi mili');
  return { product: String(j.product || '').trim().slice(0, 80), packSize: String(j.pack_size || '').trim().slice(0, 20), totalQty: Number(j.batch_total_qty) || 0, totalCost: Number(j.batch_total_cost) || 0, pieces: Number(j.pieces_per_batch) || 0, lines };
}
