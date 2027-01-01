// likhi.js — v2.607.0: ✍️ LIKHI HUI ITEMS (Nayi Sale ke upar ka chip)
// malik 29 Dec 2026: "search kar ke jo items larka likhta hai … ghee oil cheeni chawal gur ke ilawa … taake ham barcode add kar sakein … un ke names sale ki
// screen mein chip ke oper aa jayein, phir names remove bhi karwaye ja sakein" · "wo chip mein aaye to wahan se ham label print kar sakein ge" (khud print NAHI).
// GINTI PC karta hai (pc/naam-se.js -> posStats/naamse): counter POS ki Search khirki + Blue Khata ki search. Yahan sirf list, label, barcode, hatana.
// Hataya / label laga = blueAccess/naamse {x: {itemId: {w: 'x' haath se | 'l' label | 'b' barcode, t, c: us waqt ki kul ginti}}}. Haath se hataya = hamesha;
// label / barcode laga = khud hat jata hai, phir bhi 3 dafa likha jaye to wapas. Label + barcode WAHI Stock wali khirki (ntItemLabel / ntItemBarcode).
// CAP sale.likhi (OPT_IN — shuru mein sirf malik). AI nahi.
import { saleStock } from './pos-stock.js?v=2.620.0';

const $ = id => document.getElementById(id);
const esc = x => String(x ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const can = () => { try { return typeof window.ntCan === 'function' && window.ntCan('sale.likhi'); } catch { return false; } };
const PAGE = 30, BACK = 3, UNDO = 8000;

let cl = null, note = () => {}, unA = null, unB = null;
let D = null, X = {}, err = '', open = false, sel = '', view = '', more = 1, undo = null, undoT = null, holdAt = 0, gulp = 0;

// khula maal jis par barcode lagana hi nahi (malik ki list) — poora lafz; baal / jism ka tel, sugar free waghera is mein NAHI
const LOOSE = /\b(ghee|ghi|banaspati|canola|cooking oil|oil|cheeni|cheni|chini|sugar|chawal|rice|basmati|gurr?|shakk?ar)\b/i;
const NOT_LOOSE = /\b(hair|baby|amla|coconut|castor|almond|badam|body|face|skin|massage|beard|onion|olive|zaitoon|vatika|parachute|sugar free|rice (cracker|flour|powder|biscuit)s?)\b/i;
export const lkLoose = n => { const s = String(n || '').replace(/[^A-Za-z0-9]+/g, ' '); return LOOSE.test(s) && !NOT_LOOSE.test(s); };

function when(t) {
  const d = new Date(Number(t) || 0); if (!Number(t)) return '';
  const day = x => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime(), k = Math.round((day(new Date()) - day(d)) / 86400000);
  const hm = d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }).toLowerCase();
  return (k <= 0 ? 'aaj ' : k === 1 ? 'kal ' : d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) + ' ') + hm;
}
// company ka barcode laga hai? (8+ hindse); chhota code (49, 121) = hamara label
const hasBar = r => !!r && [r.code, ...(Array.isArray(r.bc) ? r.bc : []), ...(Array.isArray(r.bq) ? r.bq.map(x => x && x.b) : []), ...(Array.isArray(r.sb) ? r.sb.map(x => x && x.b) : [])].some(c => /^\d{8,14}$/.test(String(c || '').trim()));

function data() {
  const st = saleStock(), b = st.branches.find(x => /noor/i.test(String(st.names[x] || ''))) ?? st.branches[0];
  const by = new Map((b == null ? [] : st.itemsFor(b)).map(r => [String(r.id), r]));
  const L = [], gone = []; let loose = 0;
  for (const [id, nm, n, , last, , k] of D?.rows || []) {
    const r = by.get(String(id)), name = r?.name || nm;
    if (!name || st.hidden?.[String(id)]) continue;
    if (lkLoose(name)) { loose++; continue; }
    const x = X[id], row = { id: String(id), name, n: Number(n) || 0, last: Number(last) || 0, k: Number(k) || 0, r, x };
    if (x && (x.w === 'x' || row.k - (Number(x.c) || 0) < BACK)) gone.push(row); else L.push(row);
  }
  return { L, gone, loose, ready: st.loaded };
}

export function lkWatch(cloud, notice) {
  if (typeof notice === 'function') note = notice;
  if (!can() || !cloud?.listenLikhi || cl === cloud) return;
  cl = cloud; try { unA?.(); unB?.(); } catch {}
  unA = cloud.listenLikhi((d, e) => {
    err = e ? String(e?.code || e?.message || e) : '';
    if (d) { let rows = [], dg = []; try { rows = JSON.parse(d.j || '[]'); } catch {} try { dg = JSON.parse(d.dg || '[]'); } catch {} D = { rows, dg, at: Number(d.at) || 0, from: String(d.from || '') }; }
    paint();
  });
  unB = cloud.listenLikhiX(x => { X = x && typeof x === 'object' ? x : {}; paint(); });
}

const chipIn = n => `✍️ <span>Likhi hui</span> <b>${n}</b><i>▾</i>`;
export function lkChipHTML() {
  const n = can() && D ? data().L.length : 0;
  return `<button type="button" class="lkh-chip${open ? ' is-in' : ''}" data-lkh="chip" data-mn-keep="1" title="Naam likh kar lagi items"${n ? '' : ' hidden'}>${chipIn(n)}</button>`;
}
export const lkMenuHTML = () => can() ? '<button class="sh-wide" type="button" data-lkh="chip" data-lkh-m="1" data-mn="sale.likhi" data-mn-i="✍️" data-mn-t="Likhi hui items" data-mn-s="jo scan nahi hotin — label / barcode lagao" data-mn-g="🧾 Sale">✍️ Likhi hui items</button>' : '';

function rowHTML(w, gone) {
  const tag = w.r ? (hasBar(w.r) ? '' : ' · <em>barcode nahi</em>') : ' · <em>stock mein nahi</em>';
  const why = gone ? (w.x?.w === 'l' ? 'label laga' : w.x?.w === 'b' ? 'barcode laga' : 'hatayi') + (w.x?.t ? ' · ' + when(w.x.t) : '') : `${w.n} dafa · ${when(w.last)}${tag}${w.x ? ' · <em>label ke baad bhi likhi</em>' : ''}`;
  const op = !gone && sel === w.id;
  return `<div class="lkh-r${op ? ' is-in' : ''}"><button type="button" class="lkh-m" data-lkh="${gone ? '' : 'row'}" data-id="${esc(w.id)}"><b>${esc(w.name)}</b><small>${why}</small></button>${gone
    ? `<button type="button" class="lkh-w" data-lkh="un" data-id="${esc(w.id)}">↩ Wapas</button>` : `<button type="button" class="lkh-x" data-lkh="x" data-id="${esc(w.id)}" aria-label="List se hatao">✕</button>`}${op
    ? `<div class="lkh-k">${w.r ? `<button type="button" class="lkh-a" data-lkh="lb" data-id="${esc(w.id)}">🏷 Label chhapo</button><button type="button" class="lkh-b" data-lkh="bc" data-id="${esc(w.id)}">📷 Barcode lagao</button>` : '<small>Yeh item stock list mein nahi mili, is liye label nahi chhap sakta.</small>'}</div>` : ''}</div>`;
}
function dgHTML() {
  const L = D?.dg || []; if (!L.length) return '';
  return `<p class="lkh-d">🖥 Aaj: ${L.map(([n, s, j, b, ok]) => `${esc(n)} ${n === 'Blue Khata' ? `${Number(j) || 0} likhi` : !Number(ok) ? '⏳ update baqi' : Number(b) >= 15 && !Number(s) ? '⚠️ khirki nahi pakri' : `${Number(j) || 0} likhi`}`).join(' · ')}</p>`;
}
function paint() {
  const Z = can() && D ? data() : { L: [], gone: [], loose: 0 }, n = Z.L.length;
  document.querySelectorAll('.lkh-chip').forEach(c => { c.hidden = !n; c.innerHTML = chipIn(n); c.classList.toggle('is-in', open); });
  const b = $('lkhDrop'); if (!b) return;
  if (!open || !document.querySelector('[data-sale-root]')) { if (open) close(); return; }
  if (view === 'gone' && !Z.gone.length) view = '';
  const G = view === 'gone', S = G ? Z.gone : Z.L;
  b.innerHTML = `<div class="lkh-h">${G ? '<button type="button" class="lkh-bk" data-lkh="back" aria-label="Wapas">‹</button>' : ''}<b>${G ? 'Hatayi hui items' : 'Naam likh kar lagi items'}<small>${G ? S.length : '30 din'}</small></b><button type="button" class="lkh-cl" data-lkh="close" aria-label="Band">✕</button></div>${undo
    ? `<div class="lkh-u"><span>${esc(undo.msg)}</span><button type="button" data-lkh="undo">↩ Wapas</button></div>` : ''}<div class="lkh-l">${S.slice(0, PAGE * more).map(w => rowHTML(w, G)).join('') || `<p class="lkh-e">${!D
      ? (err ? (/permission/i.test(err) ? '⚠️ Ijazat nahi mili. App ke rules update hone dein (5 minute), phir dobara kholein.' : '⚠️ List nahi aayi: ' + esc(err)) : 'PC se abhi list nahi aayi. PC ka naya hissa lagte hi (5 minute) ginti shuru ho jaye gi.')
      : 'Abhi koi item nahi. Larka jo item scan ke bajaye naam likh kar lagaye ga, 2 dafa hote hi yahan aa jaye gi.'}</p>`}</div>${S.length > PAGE * more ? `<button type="button" class="lkh-more" data-lkh="more">Aur ${S.length - PAGE * more} dikhao</button>` : ''}${G ? '' : `<div class="lkh-f">${Z.loose ? `<span>Ghee · oil · cheeni · chawal · gur chhupe: ${Z.loose}</span>` : ''}${Z.gone.length ? `<button type="button" data-lkh="gone">Hatayi hui: ${Z.gone.length} ›</button>` : ''}</div>${dgHTML()}`}`;
}
function openIt() {
  const sm = $('summary'); if (!sm || !can()) return;
  let b = $('lkhDrop'); if (!b) { b = document.createElement('div'); b.id = 'lkhDrop'; }
  if (b.previousElementSibling !== sm) sm.insertAdjacentElement('afterend', b);
  b.hidden = false; open = true; view = ''; more = 1; sel = ''; paint();
  if (b.getBoundingClientRect().top < 0) window.scrollTo(0, 0);   // ⋮ se khola aur screen neeche thi
}
function close() { open = false; sel = ''; view = ''; const b = $('lkhDrop'); if (b) { b.hidden = true; b.innerHTML = ''; } document.querySelectorAll('.lkh-chip').forEach(c => c.classList.remove('is-in')); }
window.ntLkhClose = () => { if (!open || !document.querySelector('[data-sale-root]')) return false; if (view === 'gone') { view = ''; paint(); return true; } if (sel) { sel = ''; paint(); return true; } close(); return true; };
try { new MutationObserver(() => { if (open && !document.querySelector('[data-sale-root]')) close(); }).observe($('summary') || document.body, { childList: true }); } catch {}

function undoKeep() {   // khirki (label / barcode) khuli ho to waqt nahi chalta
  clearTimeout(undoT); undoT = setTimeout(() => { if (document.querySelector('dialog[open]')) { undoKeep(); return; } undo = null; paint(); }, UNDO);
}
function mark(id, w, msg) {
  const row = (D?.rows || []).find(r => String(r[0]) === String(id)); if (!row || !cl) return;
  const prev = X[id] || null, v = { w, t: Date.now(), c: Number(row[6]) || 0 };
  X = { ...X, [id]: v }; if (sel === String(id)) sel = '';
  undo = { id: String(id), prev, msg }; undoKeep(); paint();
  cl.setLikhiX(id, v).catch(e => { if (X[id] === v) { X = { ...X }; if (prev) X[id] = prev; else delete X[id]; } undo = null; paint(); note('List se nahi hati: ' + (/permission/i.test(String(e?.code || e?.message)) ? 'ijazat nahi (rules abhi nahi lage)' : e?.message || e)); });
}
function unmark(id, prev) {
  X = { ...X }; if (prev) X[id] = prev; else delete X[id]; undo = null; paint();
  cl?.setLikhiX(id, prev || null).catch(e => note('Wapas nahi aayi: ' + (e?.message || e)));
}
// pos-stock.js: label chhap gaya ('l') / naya barcode POS mein ban gaya ('b') -> item list mein ho to khud hat jaye
window.ntLikhiDone = (id, w) => {
  if (!can() || !D) return; const r = data().L.find(x => x.id === String(id)); if (!r) return;
  mark(id, w, w === 'b' ? `${r.name}: barcode lag gaya` : `${r.name}: label chhap gaya`);
};

// khirki khulte hi doosra tap (do dafa tap) us ke kisi button par na lage
for (const k of ['mousedown', 'click']) document.addEventListener(k, e => { if (performance.now() < gulp && e.isTrusted) { e.preventDefault(); e.stopImmediatePropagation(); } }, true);
document.addEventListener('click', e => {   // bahar tap = band, magar CLICK ke BAAD (pehle band karne se screen upar chhalang lagati aur tap kisi aur button par lagta)
  if (!open) return; const p = e.composedPath ? e.composedPath() : [];
  if (p.some(n => n && (n.id === 'lkhDrop' || n.tagName === 'DIALOG' || n.id === 'toast' || (n.dataset && n.dataset.lkh) || (n.classList && n.classList.contains('scan-box'))))) return;
  setTimeout(() => { if (open) close(); }, 0);
}, true);
document.addEventListener('click', e => {
  const t = e.target.closest?.('[data-lkh]'); if (!t) return;
  const a = t.dataset.lkh, id = t.dataset.id || ''; if (!a) return;
  if (a === 'chip') { if (open && !t.dataset.lkhM) close(); else openIt(); return; }
  if (performance.now() - holdAt < 450) return;   // line khulte / hatte hi ungli ke neeche doosra button aa jata hai
  if (a === 'close') { close(); return; }
  if (a === 'row') { sel = sel === id ? '' : id; holdAt = performance.now(); paint(); return; }
  if (a === 'gone' || a === 'back') { view = a === 'gone' ? 'gone' : ''; sel = ''; more = 1; holdAt = performance.now(); paint(); return; }
  if (a === 'more') { more++; paint(); return; }
  if (a === 'undo') { if (undo) unmark(undo.id, undo.prev); return; }
  if (a === 'un') { holdAt = performance.now(); unmark(id, null); return; }
  if (a === 'x') { const r = data().L.find(x => x.id === id); holdAt = performance.now(); if (r) mark(id, 'x', `${r.name}: hata di`); return; }
  if (a === 'lb' || a === 'bc') { const f = a === 'lb' ? window.ntItemLabel : window.ntItemBarcode; gulp = performance.now() + 450; if (typeof f !== 'function' || !f(id)) note('Yeh item stock list mein nahi mili'); }
});
export const _t = { data, rowHTML, set: (d, x) => { D = d; X = x || {}; } };
