// bc-wa.js — v2.576.0: 🏷 BARCODE LABEL WHATSAPP SE (malik 26 Dec 2026: "larka business number par barcode ki tasveer bheje · Urdu naam se poochhe kitni tadad · larka tadad likhe, utne barcode print").
//   Kaam PC karta hai (pc/label-wa.js, wa-out ke andar). Yahan sirf malik ki setting blueAccess/lblWa {on, off:[number]} — na likha ho = SAB ON — aur haal blueAccess/lblWaSt {at, v, rd, err, ai, j}.
//   v2.583.0: 🧾 label ke saath transfer note ('12 t' / '12 t2') — har larke ka godam lblWa.g {number: branch | 'x' = note mana}; na ho = Godam 2 (v2.584.0, malik: 'Godam 2 par default rahe, ye option na aaye' — PC ab poochta nahi). Godam ki list PC se (lblWaSt.gd).
//   v2.614.0: ⏱ aam tor par kitne second (lblWaSt.tz, PC naapta hai).
//   Screen par kisi ka number nahi, sirf naam. Rules nahi badle (blueAccess = malik). AI: PC barcode na parh sake to Gemini tasveer par chhapa number parhta hai.
let C = null, cfg = null, cd = null, wp = null, st = null, stops = [];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const root = () => document.querySelector('#dialogBody [data-lbw-root]');
const unlisten = () => { for (const f of stops) { try { f?.(); } catch {} } stops = []; };
const isOn = () => !(cfg && (cfg.on === false || cfg.on === 0));
const offL = () => (Array.isArray(cfg?.off) ? cfg.off : []).map(String);
const gMap = () => (cfg?.g && typeof cfg.g === 'object' ? cfg.g : {});
const gods = () => { try { const L = JSON.parse(st?.gd || '[]'); return Array.isArray(L) ? L.filter(x => x && Number(x.b) > 0) : []; } catch { return []; } };
const defG = () => gods().find(x => /godam\D{0,3}2\b/i.test(x.n));   // = PC label-wa DEF_G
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
  let tz = {}; try { tz = JSON.parse(st.tz || '{}'); } catch {} const aam = L => { const x = (Array.isArray(L) ? L : []).map(Number).filter(n => n >= 0).sort((p, q) => p - q); return x.length ? x[x.length >> 1] : null; }, q = aam(tz.q), p = aam(tz.p);
  return `🟢 PC taiyar hai${Number(st.ai) ? ` · aaj AI ne ${Number(st.ai)} dafa parha` : ''}${q != null || p != null ? `<br>⏱ Aam tor par: ${[q != null ? `sawal ${q} second mein` : '', p != null ? `label printer ko ${p} second mein` : ''].filter(Boolean).join(' · ')}` : ''}`;
}
function html() {
  if (!cfg) return '<p class="gr-empty">⏳ Aa raha hai…</p>'; const on = isOn(), P = people(cd, wp), F = offL(); let H = []; try { H = JSON.parse(st?.j || '[]'); } catch {}
  return `<button type="button" class="rw-tg rw-main${on ? ' is-in' : ''}" data-lbw-on="1"><b>${on ? '🟢 Barcode label WhatsApp se: ON' : '⚪ Barcode label WhatsApp se: BAND'}</b><small>${pcLine()}</small></button>
    <p class="rw-h">Kaun bhej sakta hai <small>(dabao = band / chalu)</small></p>
    <div class="kw-to lbw-p">${P.map((o, i) => `<button type="button" class="${F.includes(o.p) ? 'kw-all' : ''}" data-lbw-p="${i}" aria-pressed="${!F.includes(o.p)}">${F.includes(o.p) ? '☐' : '✓'} ${esc(o.n)}${o.c ? ` <small>${o.c}</small>` : ''}</button>`).join('') || '<small>Hazri ke code abhi nahi aaye</small>'}</div>
    <p class="rw-h">🧾 Transfer note kis godam se <small>(dabao = agla)</small></p>
    ${gods().length ? `<div class="kw-to lbw-p">${P.map((o, i) => ({ o, i })).filter(x => !F.includes(x.o.p)).map(({ o, i }) => { const v = gMap()[o.p], g = gods().find(x => Number(x.b) === Number(v)); return `<button type="button" class="${v === 'x' ? 'kw-all' : ''}" data-lbw-g="${i}">${esc(o.n)} <small>${v === 'x' ? '✕ note mana' : g ? esc(g.n) : defG() ? esc(defG().n) + ' (default)' : '❓ poochho'}</small></button>`; }).join('')}</div>` : '<small class="rw-note">⏳ PC update hote hi godam yahan aa jayenge</small>'}
    <p class="rw-h">Haal hi mein</p>
    <div class="kw-list lbw-l">${H.slice(-15).reverse().map(h => `<p><b>${h[4] === 'tn' ? '🧾' : Number(h[3]) || 0}</b><span>${esc(h[2])}${h[4] === 'tn' && Number(h[3]) ? ` · ${Number(h[3])} item` : ''} <small>${esc(h[1])} · ${esc(tm(h[0]))}${h[4] === 'ai' ? ' · AI ne parha' : ''}</small></span></p>`).join('') || '<small class="rw-note">Abhi koi label nahi</small>'}</div>
    <p class="rw-h">Kaise chalta hai</p>
    <p class="kw-how">① Larka dukan ke Business number par <b>barcode ki tasveer</b> bheje (ek ya 20 tak)<br>② PC Urdu naam ke saath poochta hai: <b>kitne label?</b><br>③ Larka sirf <b>number</b> likhe — utne label nikal aate hain · kai hon to <b>12 5 20</b> bhi · <b>0</b> = chhoro<br>④ Number ke saath <b>t</b> likhe (<b>12 t</b>) = label bhi, <b>transfer note</b> bhi, godam se dukan · note <b>Godam 2</b> se banta hai, doosra ho to <b>12 t1</b> ya <b>12 t3</b> · kai tasveerein bhej kar aakhir mein sirf <b>t</b> = 10 minute ki sab cheezon ka ek note · <b>20 tt</b> = sirf transfer note, label nahi<br>⑤ <b>Ghalat number likh diya?</b> PC ke <b>usi paigham par reply</b> mein sahi number (50 ki jagah <b>5</b>) = baqi label ruk jate hain · <b>0</b> = ruk jao · note 20 second baad banta hai, us se pehle sab theek ho jata hai<br>⑥ Godam mein maal kam ho to note nahi banta: <b>60 t</b> = 60 ka note, label dobara nahi · printer ruk jaye to <b>dobara</b> = sirf baqi label<br>⑦ <b>Note ban chuka ho aur ghalat nikle</b> = aap aur Mubeen ko paigham aata hai: us par reply <b>1</b> = theek kar do, <b>2</b> = rehne do. Larka khud nahi badal sakta<br>⑧ <b>Sab notes ki ikathi parchi</b> = tasveer ya kisi bhi parchi par reply mein <b>+p</b>: us samait aage ke sab WhatsApp wale note ek parchi par (larke ki chat mein us larke ke, group mein sab larkon ke) · bina reply <b>+p</b> = pichhli ikathi parchi ke baad wale · parchi ka barcode Transfer notes mein scan karein to us ke sab note khulte hain</p>
    <p class="kw-how">Aap ya Mubeen ki tasveer par jawab na aaye to tasveer ke saath <b>barcode</b> likh dein.</p>`;
}
const paint = () => { const r = root(); if (r) r.innerHTML = html(); };
async function save(p) { const was = cfg; cfg = { ...(cfg || {}), ...p }; paint(); try { await C.cloud.setHzBA('lblWa', { on: isOn(), off: offL(), g: gMap() }, false); } catch (e) { cfg = was; paint(); C.notice('Save nahi hua: ' + (e?.message || e)); } }
export function lbwSetup(c) {
  C = c;
  document.addEventListener('click', e => {
    const r = root(); if (!r || !r.contains(e.target)) return; const t = e.target.closest('button'); if (!t || !cfg) return;
    if (t.dataset.lbwOn) { save({ on: !isOn() }); return; }
    if (t.dataset.lbwG != null) { const o = people(cd, wp)[Number(t.dataset.lbwG)]; if (!o) return; const L = gods(), D = L.find(x => x.n === defG()?.n), R = ['', ...L.filter(x => x !== D).map(x => Number(x.b)), 'x'], v = gMap()[o.p], n = R[(Math.max(0, R.findIndex(x => String(x) === String(v ?? ''))) + 1) % R.length], g = { ...gMap() }; if (n === '') delete g[o.p]; else g[o.p] = n; save({ g }); return; }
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
