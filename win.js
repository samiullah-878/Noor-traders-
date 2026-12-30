/* 🪟 KHIRKI (v2.601.0) — Blue Khata do / teen khirkiyon (tabs) mein ek saath.
   Malik (28 Dec 2026, PC par do khirkiyan aamne saamne): "ye do tab pr problem karta ha, fix it".
   Pehle: sab khirkiyan EK hi adhoore bill ki yaad (localStorage 'sam-pp-draft' waghera) par likhti thin — nayi khirki khulte hi pehli ka bill utha
   leti, ek mein item hatao to doosri refresh par wohi kho deti. Ab har khirki ka apna number (navigator.locks — khirki band = number khud khali):
   · khirki 1 = purani chaabiyan, bilkul pehle jaisa (phone / akeli khirki ke liye kuch nahi badla) · khirki 2+ = wohi chaabi + '~2'
   · refresh = wohi number (sessionStorage) = apna hi bill · BAND ho chuki khirki ka AAJ ka adhoora bill agli khulne wali khirki utha leti hai
     (sirf jab us ka apna khali ho); KHULI khirki ka bill kabhi nahi.
   Naya 'adhoora kaam' localStorage mein rakho to winKey('...') se + KINDS mein jodo. navigator.locks na ho = sab 1 (pehle jaisa). AI nahi. */
const MAX = 9, PRE = 'sam-win-', SS = 'sam-win', BYE = 'sam-win-bye~';
const KINDS = ['sam-pp-draft', 'sam-sale-draft', 'sam-ws-draft', 'sam-tn-draft', 'sam-sk-draft'];
const L = (() => { try { return navigator.locks && typeof navigator.locks.request === 'function' ? navigator.locks : null; } catch { return null; } })();
let no = 1, mem = false, fixed = false, busy = 0;
const from = {}, leads = {};

const name = (k, n) => n > 1 ? k + '~' + n : k;
export const winNo = () => no;
export const winKey = k => name(k, no);
// adhoora bill kisi band khirki se uthaya ho to us ki tasveer ki purani chaabi (warna '')
export const winFrom = (kind, k) => from[kind] ? name(k, from[kind]) : '';
// jab yeh khirki khuli tab doosri bhi khuli thi = Firestore ki yaad sirf memory mein (cloud.js single tab) — net band ho to khirki band karte hi na-bheja kaam gaya
export const winUnsent = () => mem && busy > 0;
export function winTrack(p) { busy++; const f = () => { busy--; }; Promise.resolve(p).then(f, f); return p; }

// taala: khirki band hone tak pakra rehta hai. wait = itne ms intezar (refresh: purana safha abhi chhor raha hota hai)
function take(n, wait) {
  if (!L) return Promise.resolve(true);
  return new Promise(ok => {
    let t = 0, o = { ifAvailable: true };
    if (wait) { const c = new AbortController(); t = setTimeout(() => c.abort(), wait); o = { signal: c.signal }; }
    L.request(PRE + n, o, l => { clearTimeout(t); if (!l) { ok(false); return undefined; } ok(true); return new Promise(() => {}); }).catch(() => ok(false));
  });
}
const held = async () => { try { return ((await L.query()).held || []).filter(x => x.name.startsWith(PRE)); } catch { return []; } };
export const winOthers = async () => L ? (await held()).length > 1 : false;

/* 👑 ek hi khirki ka kaam (khud chalne wala): pehli maangne wali khirki ko milta hai, woh band ho to agli khud le leti hai. */
export function winLead(what) {
  if (!L) return Promise.resolve(true);
  const s = leads[what] || (leads[what] = { on: false });
  if (!s.p) s.p = new Promise(ok => { L.request('sam-lead-' + what, () => { s.on = true; ok(true); return new Promise(() => {}); }).catch(() => { s.on = true; ok(true); }); });
  return s.on ? Promise.resolve(true) : Promise.race([s.p, new Promise(r => setTimeout(r, 400, false))]);
}

const today = () => { const d = new Date(), p = n => String(n).padStart(2, '0'); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`; };
const get = k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch { return null; } };
const dayOf = d => String(d?.saved || d?.day || '');
const full = d => !!d && dayOf(d) === today() && ((Array.isArray(d.cart) && d.cart.length > 0) || !!d.jd?.rows?.length || !!d.holds?.length || Object.keys(d.m || {}).length > 0);   // v2.612.0: m = Stock ki likhi hui ginti (sam-sk-draft)
// uthane ke qabil: POS ka bill sirf dekhne ko khola tha (un = kuch badla nahi) ya purani sale ka edit = nahi
const lift = d => full(d) && (!d.editing || !!d.holds?.length) && !(d.edit && d.un);   // v2.604.0: sale ke ruke hue bill bhi
const left = n => { try { return Date.now() - (Number(localStorage.getItem(BYE + n)) || 0); } catch { return 1e9; } };

async function start() {
  if (!L) return;
  let want = 0; try { want = Number(sessionStorage.getItem(SS)) || 0; } catch {}
  const others = await held();
  let got = 0;
  if (want >= 1 && want <= MAX && await take(want, 900)) got = want;
  for (let n = 1; !got && n <= MAX; n++) if (n !== want && await take(n)) got = n;
  if (fixed) return;
  no = got || MAX + 1; mem = others.some(x => x.name !== PRE + no);
  try { sessionStorage.setItem(SS, String(no)); } catch {}
  addEventListener('pagehide', () => { try { localStorage.setItem(BYE + no, String(Date.now())); } catch {} });
  for (const k of KINDS) {
    for (let n = 2; n <= MAX + 1; n++) { const d = get(name(k, n)); if (d && dayOf(d) !== today()) try { localStorage.removeItem(name(k, n)); } catch {} }
    if (full(get(winKey(k)))) continue;
    const list = []; for (let n = 1; n <= MAX; n++) if (n !== no && left(n) > 15000) { const d = get(name(k, n)); if (lift(d)) list.push([Number(d.t) || 0, n]); }
    list.sort((a, b) => b[0] - a[0]);
    for (const [, n] of list) {
      const ok = await L.request(PRE + n, { ifAvailable: true }, l => { if (!l || fixed) return false; const raw = localStorage.getItem(name(k, n)); if (!raw) return false; localStorage.setItem(winKey(k), raw); localStorage.removeItem(name(k, n)); return true; }).catch(() => false);
      if (ok) { from[k] = n; break; }
    }
  }
}
// setup se PEHLE number pakka: 1.6 s mein na ho to jo hai wohi (kabhi beech mein nahi badalta)
export const winReady = Promise.race([start().catch(e => console.warn('khirki', e)), new Promise(r => setTimeout(r, 1600))]).then(() => { fixed = true; });
