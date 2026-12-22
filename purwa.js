// purwa.js — v2.430.0: 🛒 PURCHASE BILL WHATSAPP GROUP MEIN — SETTING (malik 2 Dec 2026: "purchase bill bhi group mein PDF ki shakal mein jaye · lazmi default").
//   App: sirf setting (blueAccess/purWa {on, g, gn, rt}) — sirf malik, Purchase screen ⋮ "📲 Purchase WhatsApp". Group chunte hi ON (default). rt = khareed rate,
//   bechna, nafa, raqam bhi PDF mein — default BAND (group mein larke hain). Bhejna: PC transfer-sync (purchase parchi chhapte waqt) -> pur-wa.js -> wa-out
//   (dukan ka Business number). Haal: blueAccess/purWaSt. AI nahi. Naya rule nahi (blueAccess = malik).
import { grpHTML, grpWatch, grpRefresh, grpName } from './wa-grp.js?v=2.550.0';
let C = null, cfg = null, stt = null, stops = [], wired = false, gOpen = false;
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ago = ms => { const m = Math.max(0, Math.round((Date.now() - Number(ms || 0)) / 60000)); return m < 1 ? 'abhi' : m < 60 ? m + ' min pehle' : m < 1440 ? Math.floor(m / 60) + ' ghante pehle' : Math.floor(m / 1440) + ' din pehle'; };
const root = () => document.querySelector('#dialogBody [data-puw-root]');
function unlisten() { for (const f of stops) { try { f?.(); } catch {} } stops = []; }
function html() {
  if (cfg === null) return '<p class="gr-empty">⏳ Aa raha hai…</p>';
  const g = String(cfg.g || ''), on = cfg.on !== false && !!g, rt = cfg.rt === true, mk = cfg.mk !== false;
  const st = stt && stt.at ? `<p class="kw-how tnw-st">🖥 Aakhri: ${stt.no ? `bill #${esc(String(stt.no).replace(/^0+/, ''))}${stt.kind === 'badla' ? ' (badla)' : ''} group mein gaya · ` : ''}${stt.n && stt.d ? `aaj ${Number(stt.n)} · ` : ''}${ago(stt.at)}${stt.err ? `<br><b style="color:#b42318">✕ ${esc(stt.err)}</b>` : ''}</p>` : '';
  const mks = stt && stt.mkAt ? `<p class="kw-how tnw-st">📸 Aakhri tasveer: bill #${esc(String(stt.mkNo || '').replace(/^0+/, ''))} · ${stt.mk === 'pdf' ? 'PDF gayi' : 'tasveer gayi'} · ${ago(stt.mkAt)}${stt.mke ? `<br><b style="color:#b54708">⚠️ ${esc(stt.mke)}</b>` : ''}</p>` : stt && stt.mke ? `<p class="kw-how tnw-st"><b style="color:#b42318">✕ ${esc(stt.mke)}</b></p>` : '';
  return `<p class="rw-h">📸 Aap ke number par <small>(sirf malik — khareed rate ke saath)</small></p>
    <button type="button" class="rw-tg rw-main${mk ? ' is-in' : ''}" data-puw-mk="1"><b>${mk ? '🟢 Purchase ki tasveer mujhe: ON' : '⚪ Purchase ki tasveer mujhe: BAND'}</b><small>POS mein bill lagte hi — item · tadad · khareed rate · raqam · NET</small></button>
    ${mks}
    <p class="rw-h">👥 WhatsApp group <small>(purchase bill ki PDF isi mein jayegi)</small></p>
    ${grpHTML('puw', g, cfg.gn, gOpen, 'abhi group nahi — kuch nahi jata')}
    ${g ? `<button type="button" class="rw-tg rw-main${on ? ' is-in' : ''}" data-puw-on="1"><b>${on ? '🟢 Purchase bill group mein: ON' : '⚪ Purchase bill group mein: BAND'}</b><small>har naya / badla bill — parchi chhapte hi PDF</small></button>` : ''}
    <button type="button" class="rw-tg${rt ? ' is-in' : ''}" data-puw-rt="1"><b>${rt ? '💰 Rate + nafa bhi: ON' : '💰 Rate + nafa: BAND'}</b><small>${rt ? 'PDF mein khareed · bechna · nafa · raqam · NET' : 'PDF mein sirf item · tadad · godam (group mein larke hain)'}</small></button>
    ${st}
    <p class="rw-h">Kaise chalta hai</p>
    <p class="kw-how">① POS mein purchase bill bante hi (wohi waqt jab thermal parchi chhapti hai) dukan ke Business number se chune hue group mein <b>lines wali PDF</b>: supplier · bill # · har item ki tadad + godam<br>② Bill badla = "BADLA HUA" nayi PDF · bill mita / cancel = chhota paigham<br>③ Group mein dukan ka Business number hona chahiye (🔒 sirf admin wala group ho to us ko admin banayein)</p>`;
}
function paint() { const r = root(); if (r) r.innerHTML = html(); }
async function saveCfg(patch) { try { cfg = { ...(cfg || {}), ...patch }; paint(); await C.cloud.setPurWa({ on: cfg.on !== false, g: cfg.g || '', gn: cfg.gn || '', rt: cfg.rt === true, mk: cfg.mk !== false }); C.notice('✅ Save ho gaya'); } catch (e) { C.notice('Save nahi hua: ' + (e?.message || e)); } }
function wire() {
  if (wired) return; wired = true;
  document.addEventListener('click', e => {
    const r = root(); if (!r || !r.contains(e.target)) return; const t = e.target.closest('button'); if (!t) return;
    if (t.dataset.puwGdd) { gOpen = !gOpen; paint(); return; }
    if (t.dataset.puwGref) { t.disabled = true; grpRefresh(C.cloud).then(() => C.notice('🔄 PC se groups ki list maangi — 10-20 sec')).catch(er => C.notice('Nahi hua: ' + (er?.message || er))); return; }
    if (t.dataset.puwGp != null) { const g = String(t.dataset.puwGp || ''); gOpen = false; saveCfg({ g, gn: g ? grpName(g, cfg.gn) : '', on: true }); return; }
    if (t.dataset.puwOn) { saveCfg({ on: cfg.on === false }); return; }
    if (t.dataset.puwMk) { saveCfg({ mk: cfg.mk === false }); return; }
    if (t.dataset.puwRt) { saveCfg({ rt: cfg.rt !== true }); return; }
  });
}
export function puwOpen(c) {
  C = c; wire();
  if (!C?.owner?.()) { C?.notice?.('Sirf malik'); return; }
  unlisten(); cfg = null; stt = null; gOpen = false;
  const d = document.getElementById('dialog'); if (!d) return; d.classList.remove('search-dialog', 'full-dialog');
  document.getElementById('dialogTitle').textContent = '📲 Purchase WhatsApp';
  document.getElementById('dialogBody').innerHTML = `<div class="rw kw" data-puw-root="1">${html()}</div>`; if (!d.open) d.showModal();
  try { stops.push(C.cloud.listenPurWa(x => { if (!root()) return; cfg = x || {}; paint(); })); } catch {}
  try { stops.push(C.cloud.listenPurWaSt(x => { if (!root()) return; stt = x || {}; paint(); })); } catch {}
  try { stops.push(grpWatch(C.cloud, () => { if (root() && cfg) paint(); })); } catch {}
  try { d.addEventListener('close', unlisten, { once: true }); } catch {}
}
