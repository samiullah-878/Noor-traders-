// tnwa.js — v2.554.0 (malik 22 Dec: 'Transfer notes ki bhi picture bana do same aisi' · 'Dono tick khatam'): note bante hi URDU TASVEER (PC tn-wa v1.2 + gate-pic v1.1) — sirf khabar,
//   reply 1 / 2 aur 'de diya / mil gaya' khatam. Setting wahi (group ya har jagah ke number).
// tnwa.js — v2.430.0: 👥 GROUP (malik 2 Dec: 'transfer note ke liye group chunne ka option — group chunein, us mein jaye'): wa-grp.js ka chip — group chuna = dono paigham
//   (dene wala + lene wala) sirf us group mein, numbers par nahi; group mein reply 1 / 2 koi bhi member (PC tn-wa v1.1). tnWa {…, g, gn}.
// tnwa.js — v2.429.0: 📦 TRANSFER NOTE WHATSAPP PAR — SETTING (malik 2 Dec 2026: "godam 1 / godam 2 / godam 3 ki setting mein WhatsApp number likha ho —
//   transfer note bante hi paigham · 5 tak items likhai, zyada PDF · reply mein 1 = dukan ke larke ko paigham · wo bhi 1 likhe = 'Aane wala maal' se hat jaye").
//   App: sirf setting (blueAccess/tnWa {on, m:[{b: branch, n, p}]}) — sirf malik, ⇄ Transfer ⋮ 📲 TN WhatsApp. Bhejna + jawab: PC transfer-sync + wa-out (tn-wa.js),
//   dukan ka Business number. Haal: blueAccess/tnWaSt. AI nahi. Naya rule nahi (blueAccess = malik).
import { grpHTML, grpWatch, grpRefresh, grpName } from './wa-grp.js?v=2.568.0';
let C = null, cfg = null, stt = null, stops = [], addB = 0, wired = false, gOpen = false;
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ph = p => String(p || '').replace(/^(\d{4})(\d+)$/, '$1-$2');
const normPh = x => { let d = String(x || '').replace(/\D/g, ''); if (d.startsWith('00')) d = d.slice(2); if (d.length === 12 && d.startsWith('92')) d = '0' + d.slice(2); else if (d.length === 10 && d.startsWith('3')) d = '0' + d; return d; };
const root = () => document.querySelector('#dialogBody [data-tnw-root]');
const ago = ms => { const m = Math.max(0, Math.round((Date.now() - Number(ms || 0)) / 60000)); return m < 1 ? 'abhi' : m < 60 ? m + ' min pehle' : m < 1440 ? Math.floor(m / 60) + ' ghante pehle' : Math.floor(m / 1440) + ' din pehle'; };
function unlisten() { for (const f of stops) { try { f?.(); } catch {} } stops = []; }
function branches() {
  let B = [], N = {}; try { const x = C.brInfo() || {}; B = (x.branches || []).map(Number).filter(Boolean); N = x.names || {}; } catch {}
  if (!B.length) B = [1, 2, 3, 4];
  const shop = b => /noor/i.test(String(N[b] || '')) && !/godam/i.test(String(N[b] || ''));
  return B.map(b => ({ b, nm: String(N[b] || ('Branch ' + b)).trim(), shop: shop(b) || (!N[b] && b === 1) })).sort((x, y) => (x.shop - y.shop) || x.nm.localeCompare(y.nm));
}
function html() {
  if (cfg === null) return '<p class="gr-empty">⏳ Aa raha hai…</p>';
  const on = cfg.on === true, M = Array.isArray(cfg.m) ? cfg.m : [], BR = branches(), g = String(cfg.g || '');
  const st = stt && stt.at ? `<p class="kw-how tnw-st">🖥 Aakhri: ${stt.no ? `TN #${esc(String(stt.no).replace(/^0+/, ''))} · ` : ''}${stt.to === 'grp' ? '👥 group mein gaya · ' : stt.sent ? `📲 ${stt.sent} number ko gaya · ` : ''}${stt.pics ? `🖼 ${stt.pics > 1 ? stt.pics + ' tasveerein' : 'tasveer'} · ` : ''}${ago(stt.at)}${stt.err ? `<br><b style="color:#b42318">✕ ${esc(stt.err)}</b>` : ''}</p>` : '';
  const card = x => { const L = M.map((a, i) => ({ ...a, i })).filter(a => Number(a.b) === x.b);
    return `<div class="tnw-b"><div class="tnw-bh"><b>${x.shop ? '🏪' : '🏬'} ${esc(x.nm)}</b><small>${x.shop ? 'dukan ka larka' : 'godam wala'} · ${L.length || 'koi'} number</small></div>
      <div class="kw-al">${L.map(a => `<span class="kw-a"><b>${esc(a.n || '—')}</b> ${esc(ph(a.p))}<button type="button" data-tnw-del="${a.i}" aria-label="Hatao">✕</button></span>`).join('')}${addB === x.b ? '' : `<button type="button" class="tnw-plus" data-tnw-open="${x.b}">＋ Number</button>`}</div>
      ${addB === x.b ? `<div class="kw-add"><input id="tnwNm" placeholder="Naam (Zeeshan)" autocomplete="off"><input id="tnwPh" type="tel" inputmode="tel" placeholder="03xx-xxxxxxx" autocomplete="off"><button type="button" data-tnw-add="${x.b}">＋ Jorein</button></div>` : ''}</div>`; };
  return `<button type="button" class="rw-tg rw-main${on ? ' is-in' : ''}" data-tnw-on="1"><b>${on ? '🟢 Transfer note WhatsApp par: ON' : '⚪ Transfer note WhatsApp par: BAND'}</b><small>note bante hi Urdu tasveer · sirf khabar</small></button>
    ${on && !M.length && !g ? '<p class="kw-how" style="color:#b42318"><b>⚠️ Abhi na group, na number — neeche group chunein ya jagah ke saath number jorein.</b></p>' : ''}${st}
    <p class="rw-h">👥 WhatsApp group <small>(chuna = tasveer sirf group mein)</small></p>
    ${grpHTML('tnw', g, cfg.gn, gOpen)}
    <p class="rw-h">Har jagah ke number <small>${g ? '(group chuna hai — abhi in par NAHI jata)' : '(sirf yehi — kisi aur ko nahi)'}</small></p>
    ${BR.map(card).join('')}
    <p class="rw-h">Kaise chalta hai</p>
    <p class="kw-how">① Transfer note bante hi (app ka ho ya POS ka) <b>Urdu tasveer</b>: kahan se kahan · har item <b>Urdu bara, English chhota · tadad</b> · <b>"Baqi"</b> = ab godam mein kitna bacha (minus = laal)<br>② <b>Group chuna</b> ho to sirf group mein. Warna <b>maal nikalne wali</b> aur <b>lene wali</b> dono jagah ke number par (lene wale ko "Baqi" nahi)<br>③ 9 se zyada item = 2-3 tasveerein · 40 se zyada = PDF</p>
    <p class="kw-how">Yeh sirf khabar hai — jawab mein 1 / 2 likhne ki zaroorat nahi. Har number pehle dukan ke Business number ko ek dafa "Hi" bhej de. "Sirf hisaab" note par paigham nahi jata.</p>`;
}
function paint() { const r = root(); if (!r) return; const a = document.activeElement; if (a && (a.id === 'tnwNm' || a.id === 'tnwPh')) return; r.innerHTML = html(); }
async function saveCfg(patch) { try { cfg = { ...(cfg || {}), ...patch }; const r = root(); if (r) r.innerHTML = html(); await C.cloud.setTnWa({ on: cfg.on === true, m: cfg.m || [], g: cfg.g || '', gn: cfg.gn || '' }); C.notice('✅ Save ho gaya'); } catch (e) { C.notice('Save nahi hua: ' + (e?.message || e)); } }
function wire() {
  if (wired) return; wired = true;
  document.addEventListener('click', e => {
    const r = root(); if (!r || !r.contains(e.target)) return; const t = e.target.closest('button'); if (!t) return;
    if (t.dataset.tnwOn) { saveCfg({ on: cfg.on !== true }); return; }
    if (t.dataset.tnwGdd) { gOpen = !gOpen; r.innerHTML = html(); return; }   // v2.430.0: 👥
    if (t.dataset.tnwGref) { t.disabled = true; grpRefresh(C.cloud).then(() => C.notice('🔄 PC se groups ki list maangi — 10-20 sec')).catch(e => C.notice('Nahi hua: ' + (e?.message || e))); return; }
    if (t.dataset.tnwGp != null) { const g = String(t.dataset.tnwGp || ''); gOpen = false; saveCfg({ g, gn: g ? grpName(g, cfg.gn) : '', ...(g ? { on: true } : {}) }); return; }
    if (t.dataset.tnwOpen) { addB = Number(t.dataset.tnwOpen) || 0; r.innerHTML = html(); setTimeout(() => document.getElementById('tnwNm')?.focus(), 30); return; }
    if (t.dataset.tnwDel) { const M = [...(cfg.m || [])], a = M[Number(t.dataset.tnwDel)]; if (!a) return; if (t.dataset.arm !== '1') { t.dataset.arm = '1'; t.textContent = 'Hatao?'; t.style.width = 'auto'; t.style.padding = '0 8px'; setTimeout(() => { if (t.isConnected) { t.dataset.arm = ''; t.textContent = '✕'; t.style.width = ''; t.style.padding = ''; } }, 4000); return; } M.splice(Number(t.dataset.tnwDel), 1); saveCfg({ m: M }); return; }
    if (t.dataset.tnwAdd) { const b = Number(t.dataset.tnwAdd) || 0, n = (document.getElementById('tnwNm')?.value || '').trim().slice(0, 30), p = normPh(document.getElementById('tnwPh')?.value);
      if (!n) { C.notice('Naam likhein'); return; } if (!/^03\d{9}$/.test(p)) { C.notice('Number poora likhein (03xx-xxxxxxx)'); return; }
      const M = [...(cfg.m || [])]; if (M.some(a => Number(a.b) === b && a.p === p)) { C.notice('Yeh number is jagah par pehle se hai'); return; } if (M.length >= 40) { C.notice('40 se zyada nahi'); return; }
      M.push({ b, n, p }); addB = 0; saveCfg({ m: M }); return; }
  });
}
export function tnwOpen(c) {
  C = c; wire();
  if (!C?.owner?.()) { C?.notice?.('Sirf malik'); return; }
  unlisten(); cfg = null; stt = null; addB = 0; gOpen = false;
  const d = document.getElementById('dialog'); if (!d) return; d.classList.remove('search-dialog', 'full-dialog');
  document.getElementById('dialogTitle').textContent = '📲 Transfer note WhatsApp';
  document.getElementById('dialogBody').innerHTML = `<div class="rw kw" data-tnw-root="1">${html()}</div>`; if (!d.open) d.showModal();
  try { stops.push(C.cloud.listenTnWa(x => { if (!root()) return; cfg = x || {}; paint(); })); } catch {}
  try { stops.push(C.cloud.listenTnWaSt(x => { if (!root()) return; stt = x || {}; paint(); })); } catch {}
  try { stops.push(grpWatch(C.cloud, () => { if (root() && cfg) paint(); })); } catch {}
  try { d.addEventListener('close', unlisten, { once: true }); } catch {}
}
