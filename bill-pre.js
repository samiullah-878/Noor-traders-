/* 🤖 bill-pre.js — v1.0 (app v2.589.0, rules 2.145): BILL PEHLE SE PARHA HUA
   Malik (27 Dec 2026): "AI mein auto — jaise hi hum click karein POS mein bill, to items AI ne peeche tayyar ki hui ho".
   Larka purchase entry bill ki tasveer ke saath save kare → yehi phone usi waqt PEECHE bill parhta hai (WAHI aiReadBill, ⚡ tez) → nateeja
   billAi/<entry id> {d din, st wk|ok|err, j JSON bill, n lines, e wajah, t koshish, sm chhoti tasveer, by, at} → har phone par "🤖 N items tayyar".
   "🧾 POS bill banao" dabao = app.js baOpen → baNeed → purchase.js ppPre → items foran (match WAHI aiPut). Bill khud POS mein KABHI nahi jata.
   • ASAL tasveer (2400px) sirf save wale phone par hoti hai — is liye pehle wahi parhta hai (phone ki yaad IndexedDB 'sam-bai-v1': app band / net gaya =
     agli dafa khulte hi). Kisi aur phone par Daily / Purchase khuli ho aur 90 s tak kisi ne na parha = wahi phone chhoti (saved) tasveer se.
   • Ek entry ek dafa: claimBillAi TRANSACTION (do phone ek bill nahi parhte). Nakaam = 2 dafa khud, phir sirf button par.
   • PC (POS jaisi screen) par kuch nahi — malik ne wahan AI band karwaya hai (ctx.ok). AI: haan, sirf bill ki tasveer parhna. */
let C = null, stop = null, day = '', ready = false, timer = 0, sweeping = false, failAt = 0, rowsOf = () => [];
const M = new Map(), RUN = new Map(), TTL = 150000;
const now = () => Date.now();
const msgOf = e => String((e && e.message) || e || '').replace(/\s+/g, ' ').trim().slice(0, 160);
const put = (id, x) => { M.set(String(id), x); try { C.paint(String(id)); } catch {} };

export function baSetup(ctx) {
  const first = !C; C = ctx; if (!first) return;
  setTimeout(() => void flush(), 15000); window.addEventListener('online', () => setTimeout(() => void flush(), 4000));
}
export const baOf = id => M.get(String(id)) || null;

/* ---------- phone ki yaad: jo abhi parha nahi gaya (asal tasveer ke saath) ---------- */
let dbP = null;
const db = () => dbP || (dbP = new Promise((res, rej) => {
  const r = indexedDB.open('sam-bai-v1', 1);
  r.onupgradeneeded = () => r.result.createObjectStore('q', { keyPath: 'id' }); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
}).catch(e => { dbP = null; throw e; }));
async function q(mode, fn) {
  try { const d = await db(); return await new Promise((res, rej) => { const tx = d.transaction('q', mode), r = fn(tx.objectStore('q')); tx.oncomplete = () => res(r.result ?? null); tx.onerror = () => rej(tx.error); }); } catch { return null; }
}
const qPut = j => q('readwrite', s => s.put(j)), qDel = id => q('readwrite', s => s.delete(String(id))), qGet = id => q('readonly', s => s.get(String(id)));
const qAll = async () => (await q('readonly', s => s.getAll())) || [];

/* ---------- ek bill parhna ---------- */
async function read(job, force) {
  const id = String(job.id), cfg = await C.cfg();
  if (!cfg || !cfg.key) throw Error('Malik ne abhi AI key nahi lagayi');
  let cl;
  try { cl = await C.cloud.claimBillAi(id, job.d, !!force); } catch (e) {
    if (!/permission-denied/.test(String((e && e.code) || ''))) throw e;
    cl = { go: true, t: 1, loc: 1 };   /* rules abhi na lagi hon = sirf isi phone par */
  }
  if (!cl.go) return cl.x;
  let x;
  try {
    const pool = await C.stock().catch(() => null);
    const b = await C.read({ cfg, images: job.imgs, partyId: job.pid || '', pool, onStatus: () => {} });
    const n = ((b && b.lines) || []).length; if (!n) throw Error('Tasveer se koi item nahi parha gaya');
    x = { d: job.d, st: 'ok', at: now(), t: cl.t, n, j: JSON.stringify(b), ...(job.sm ? { sm: 1 } : {}) };
  } catch (e) { x = { d: job.d, st: 'err', at: now(), t: cl.t, e: msgOf(e) || 'Nakam' }; }
  if (!cl.loc) Promise.resolve(C.cloud.putBillAi(id, x)).catch(e => console.warn('billAi', e));
  return x;
}
function run(job, force) {
  const id = String(job.id); if (RUN.has(id)) return RUN.get(id);
  const p = read(job, force)
    .catch(e => ({ d: job.d, st: 'err', at: now(), t: 0, e: msgOf(e) || 'Nakam' }))
    .then(async x => {
      if (job.keep) { job.n = (Number(job.n) || 0) + 1; if (x.st === 'err' && job.n < 4) await qPut(job); else await qDel(id); }   /* nakaam (net / Google rush) = asal tasveer rakho, agli koshish isi se */
      RUN.delete(id); put(id, x); return x;
    });
  RUN.set(id, p); put(id, { d: job.d, st: 'wk', at: now() });
  return p;
}
/* entry abhi save hui (bill ki nayi tasveer ke saath) */
export async function baSaved(e, files, again) {
  if (!C || !C.ok() || !e || !e.id || !files || !files.length) return;
  const id = String(e.id), L = [...files].slice(0, 3), px = L.length > 1 ? 2000 : 2400, imgs = [];
  put(id, { d: e.date, st: 'wk', at: now() });
  for (const f of L) { try { imgs.push(await C.shrink(f, px, 0.9)); } catch (er) { console.warn('bill-pre tasveer', er); } }
  if (!imgs.length) { M.delete(id); try { C.paint(id); } catch {} return; }
  const job = { id, pid: String(e.partyId || ''), d: String(e.date || ''), imgs, at: now(), keep: 1, ...(again ? { f: 1 } : {}) };
  await qPut(job); await run(job, !!again);
}
async function flush() {
  if (!C || !C.ok() || navigator.onLine === false) return;
  for (const j of await qAll()) {
    if (RUN.has(j.id)) continue;
    if (now() - Number(j.at || 0) > 20 * 3600e3) { await qDel(j.id); continue; }
    await run(j, !!j.f);
  }
}
const small = (e, pics) => ({ id: String(e.id), pid: String(e.partyId || ''), d: String(e.date || ''), sm: 1, imgs: pics.map(u => ({ mime: 'image/jpeg', data: u.slice(u.indexOf(',') + 1) })) });

/* ---------- button dabaya: tayyar ho to foran · parha ja raha ho to intezar · warna abhi parho ---------- */
const waitDoc = (id, ms) => new Promise(res => {
  let off = null, dn = false;
  const end = x => { if (dn) return; dn = true; clearTimeout(t); setTimeout(() => { try { off && off(); } catch {} }, 0); res(x); };
  const t = setTimeout(() => end(null), ms);
  off = C.cloud.watchBillAi(id, x => { if (x === undefined) end(null); else if (x && (x.st === 'ok' || x.st === 'err')) end(x); });
});
export async function baNeed(e) {   /* → {bill, n} · {why} · null = bill ki tasveer nahi */
  const id = String(e.id); let x = M.get(id);
  if (RUN.has(id)) x = await RUN.get(id);
  else if (!x || x.st !== 'ok') {
    const s = await C.cloud.getBillAi(id).catch(() => null); if (s) x = s;
    if (x && x.st === 'wk' && now() - x.at < TTL) x = await waitDoc(id, Math.max(4000, TTL - (now() - x.at)));
  }
  if (!x || x.st !== 'ok') {
    let job = await qGet(id);
    if (!job) { const pics = await C.pics(e); if (!pics.length) return null; job = small(e, pics); }
    x = await run(job, true);
  }
  if (!x || x.st !== 'ok') return { why: (x && x.e) || 'AI ne jawab nahi diya' };
  put(id, x);
  try { return { bill: JSON.parse(x.j), n: Number(x.n) || 0 }; } catch { return { why: 'AI ka parha hua kharab hai' }; }
}

/* ---------- Daily / Purchase khuli: sab phones ka nateeja suno + jo reh gaya wo parho ---------- */
export function baWatch(d, rows) {
  if (!C || !C.ok()) return;
  rowsOf = rows || rowsOf; if (day === d && stop) return;
  if (now() - failAt < 60000) return;
  if (stop) { try { stop(); } catch {} stop = null; }
  day = d; ready = false;
  stop = C.cloud.listenBillAi(d, L => {
    if (!L) { failAt = now(); const s = stop; stop = null; setTimeout(() => { try { s && s(); } catch {} }, 0); return; }
    for (const x of L) { if (RUN.has(x.id)) continue; const o = M.get(x.id); if (o && o.at === x.at && o.st === x.st) continue; put(x.id, x); }
    ready = true; setTimeout(() => void sweep(), 1500);
  });
  if (!timer) timer = setInterval(() => void sweep(), 60000);
}
export function baStop() { try { stop && stop(); } catch {} stop = null; day = ''; ready = false; M.clear(); clearInterval(timer); timer = 0; }
async function sweep() {
  if (sweeping || !ready || !stop || !C || !C.ok() || document.hidden || navigator.onLine === false) return;
  sweeping = true;
  try {
    for (const e of rowsOf() || []) {
      const id = String(e.id), x = M.get(id), t = now(), age = t - (Number(e.createdAt) || Date.parse(e.createdAt) || 0);
      const go = !x ? age > 90000 : x.st === 'wk' ? !RUN.has(id) && t - x.at > TTL : x.st === 'err' ? (Number(x.t) || 0) < 2 && t - x.at > 300000 : false;
      if (!go) continue;
      const kept = await qGet(id); if (kept) { await run(kept, false); continue; }
      const pics = await C.pics(e); if (!pics.length) { M.set(id, { st: 'no', at: t }); continue; }
      await run(small(e, pics), false);
    }
  } catch (e) { console.warn('bill-pre', e); } finally { sweeping = false; }
}
