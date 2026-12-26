// bc-wa.js — v2.576.0: 🏷 BARCODE LABEL WHATSAPP SE (malik 26 Dec 2026: "larka business number par barcode ki tasveer bheje · Urdu naam se poochhe kitni tadad · larka tadad likhe, utne barcode print").
//   Kaam PC karta hai (pc/label-wa.js, wa-out ke andar). Yahan sirf malik ki setting blueAccess/lblWa {on, off:[number]} — na likha ho = SAB ON — aur haal blueAccess/lblWaSt {at, v, rd, err, ai, j}.
//   Screen par kisi ka number nahi, sirf naam. Rules nahi badle (blueAccess = malik). AI: PC barcode na parh sake to Gemini tasveer par chhapa number parhta hai.
let C = null, cfg = null, cd = null, wp = null, st = null, stops = [];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const root = () => document.querySelector('#dialogBody [data-lbw-root]');
const unlisten = () => { for (const f of stops) { try { f?.(); } catch {} } stops = []; };
const isOn = () => !(cfg && (cfg.on === false || cfg.on === 0));
const offL = () => (Array.isArray(cfg?.off) ? cfg.off : []).map(String);
const tm = t => { try { const d = new Date(Number(t)), n = new Date(), s = d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }).toLowerCase(); return d.toDateString() === n.toDateString() ? s : d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) + ' ' + s; } catch { return ''; } };
export function people(codes, parchi) {   // [{p, n, c}] — malik, Mubeen, phir larke (code ki tarteeb)
  const m = codes?.m || {}, nm = codes?.nm || {}, x = codes?.x || {}, one = a => String((Array.isArray(a) ? a[0] : '') || '').replace(/\D/g, '').replace(/^92(\d{10})$/, '0$1'), O = [], add = (p, n, c) => { if (p && !O.some(o => o.p === p)) O.push({ p, n, c }); };
  add(one(parchi?.prFrom), 'Malik', 0); add(one(parchi?.prTo), 'Mubeen', 0);
  Object.keys(m).filter(p => !x[p]).sort((a, b) => (Number(m[a]) || 0) - (Number(m[b]) || 0)).forEach(p => add(p, String(nm[p] || 'Larka'), Number(m[p]) || 0));
  return O;
}
function pcLine() {
  if (!st) return '⏳ PC ka haal abhi nahi aaya (PC on hai?)'; const old = Date.now() - (Number(st.at) || 0) > 25 * 60000;
  if (old) return `⚪ PC ki aakhri khabar ${esc(tm(st.at))} — PC band ho to jawab nahi aata`;
  if (st.rd === 'install') return '⏳ PC barcode parhne wala laga raha hai (1-2 minute)'; if (st.rd === 'err') return '⚠️ ' + esc(st.err || 'barcode parhne wala nahi laga') ;
  return `🟢 PC taiyar hai${Number(st.ai) ? ` · aaj AI ne ${Number(st.ai)} dafa parha` : ''}`;
}
function html() {
  if (!cfg) return '<p class="gr-empty">⏳ Aa raha hai…</p>'; const on = isOn(), P = people(cd, wp), F = offL(); let H = []; try { H = JSON.parse(st?.j || '[]'); } catch {}
  return `<button type="button" class="rw-tg rw-main${on ? ' is-in' : ''}" data-lbw-on="1"><b>${on ? '🟢 Barcode label WhatsApp se: ON' : '⚪ Barcode label WhatsApp se: BAND'}</b><small>${pcLine()}</small></button>
    <p class="rw-h">Kaun bhej sakta hai <small>(dabao = band / chalu)</small></p>
    <div class="kw-to lbw-p">${P.map((o, i) => `<button type="button" class="${F.includes(o.p) ? 'kw-all' : ''}" data-lbw-p="${i}" aria-pressed="${!F.includes(o.p)}">${F.includes(o.p) ? '☐' : '✓'} ${esc(o.n)}${o.c ? ` <small>${o.c}</small>` : ''}</button>`).join('') || '<small>Hazri ke code abhi nahi aaye</small>'}</div>
    <p class="rw-h">Haal hi mein</p>
    <div class="kw-list lbw-l">${H.slice(-15).reverse().map(h => `<p><b>${Number(h[3]) || 0}</b><span>${esc(h[2])} <small>${esc(h[1])} · ${esc(tm(h[0]))}${h[4] === 'ai' ? ' · AI ne parha' : ''}</small></span></p>`).join('') || '<small class="rw-note">Abhi koi label nahi</small>'}</div>
    <p class="rw-h">Kaise chalta hai</p>
    <p class="kw-how">① Larka dukan ke Business number par <b>barcode ki tasveer</b> bheje (ek ya 20 tak)<br>② PC Urdu naam ke saath poochta hai: <b>kitne label?</b><br>③ Larka sirf <b>number</b> likhe — utne label nikal aate hain · kai hon to <b>12 5 20</b> bhi · <b>0</b> = chhoro</p>
    <p class="kw-how">Aap ya Mubeen ki tasveer par jawab na aaye to tasveer ke saath <b>barcode</b> likh dein.</p>`;
}
const paint = () => { const r = root(); if (r) r.innerHTML = html(); };
async function save(p) { const was = cfg; cfg = { ...(cfg || {}), ...p }; paint(); try { await C.cloud.setHzBA('lblWa', { on: isOn(), off: offL() }, false); } catch (e) { cfg = was; paint(); C.notice('Save nahi hua: ' + (e?.message || e)); } }
export function lbwSetup(c) {
  C = c;
  document.addEventListener('click', e => {
    const r = root(); if (!r || !r.contains(e.target)) return; const t = e.target.closest('button'); if (!t || !cfg) return;
    if (t.dataset.lbwOn) { save({ on: !isOn() }); return; }
    if (t.dataset.lbwP != null) { const o = people(cd, wp)[Number(t.dataset.lbwP)]; if (!o) return; const F = offL(); save({ off: F.includes(o.p) ? F.filter(x => x !== o.p) : [...F, o.p] }); }
  });
}
export function lbwOpen() {
  if (!C?.owner()) { C?.notice('Sirf malik'); return; }
  unlisten(); cfg = null; st = null;
  C.modal('🏷 Barcode label WhatsApp se', `<div class="rw kw" data-lbw-root="1">${html()}</div>`, true);
  const L = (k, f) => { try { stops.push(C.cloud.listenHzBA(k, d => { if (!root()) return; f(d); paint(); })); } catch {} };
  L('lblWa', d => { cfg = d || {}; }); L('hzCodes', d => { cd = d; }); L('waParchi', d => { wp = d; }); L('lblWaSt', d => { st = d; });
  try { document.getElementById('dialog')?.addEventListener('close', unlisten, { once: true }); } catch {}
}
