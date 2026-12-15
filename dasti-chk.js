// dasti-chk.js v1.3 (app v2.516.0: har qatar par ✕ Dasti — ek click list se bahar + 6 s ↩ Wapas; khata / entries / POS wahi) · v1.2 (app v2.511.0: har qatar ke daayein 💬 WhatsApp + 📋 number copy — app.js dsWaHTML ctx.waChips se, CAP kh.dwa) · v1.1 (app v2.475.0: qatar ka background rang baqaye se — malik ne namoona A chuna) · v1.0 (app v2.474.0, 10 Dec 2026) — 💼 DASTI PAYMENT: khata list jaisi patli list + ☑ tick + note + 🖨 thermal / A4
// Malik: "dasti payment wale khaton par checks lagne ka option · un ki last transaction date print par bhi · thermal print plus A4 print · default mulazim on
//   (jis ko bhi khaton ki access ho) · poora check box system — tick lagaya to wo poora yellow, upar us ka time likh diya · baqi khanon ka bhi likh sakta hai"
//   + "baqi khata jaisi screen · ek line mein · tick lagne par jo likhein us ko baad mein edit / clear bhi kar sake · print par bhi aaye" (namoona 2 ka OK).
// Data: dastiChk/main {m: {<partyId>: {t ms, b naam, n likha}}, at} — sab phones par ek (rules 2.131). Tick tab tak jab tak hataya na jaye
//   (ek ek ✓ dobara dabao, ya malik ka ⋮ "Sab tick saaf"). Sirf app ka nishan — khata / baqaya / POS par KOI asar nahi.
// Print: thermal = WAHI khataPrints (j {k:'list', t:'d'}) -> PC pos-khata-sync listSlip (dasti) · A4 = canvas JPEG -> WAHI cloud.a4Queue (k 'dast').
// CAPs kh.dtick (tick + likhna) · kh.dprint (print) — dono default ON. AI NAHI.
import { money } from './model.js?v=2.521.0';

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const A = s => String(s ?? '').replace(/[^\x20-\x7e]/g, '').replace(/\s+/g, ' ').trim();
const LS = (k, v) => { try { if (v === undefined) return localStorage.getItem(k) || ''; localStorage.setItem(k, v); } catch {} return ''; };
let C = null;                 // app ka context (har render par taza)
let M = {};                   // server ka haal {pid: {t,b,n}}
let L = {};                   // apni likhai jo abhi server tak nahi pohanchi {pid: val | null}
const P = {};                 // haal: 'w' (⏳ ja raha) | 'x' (✕ nahi gaya)
let E = '';                   // jis khate ka note likha ja raha hai
const D = {};                 // likhai ka draft (render ke beech na mite)
let un = null, ready = false, err = '', blurP = '';   // blurP = jis likhai se ungli hati (save ka intezar)
let VIS = [];                 // abhi list mein jo khate (print isi tarteeb se)

const val = pid => (pid in L ? L[pid] : M[pid]) || null;
const same = (a, b) => (!a && !b) || (!!a && !!b && Number(a.t) === Number(b.t) && String(a.b || '') === String(b.b || '') && String(a.n || '') === String(b.n || ''));
const sortK = () => LS('sam-dc-sort') || 'n';
const hideZ = () => LS('sam-dc-z') === '1';
const nowTxt = t => { const d = new Date(Number(t) || 0); if (!t || isNaN(d)) return ''; let h = d.getHours(), m = d.getMinutes(); const ap = h >= 12 ? 'pm' : 'am'; h = h % 12 || 12; return h + ':' + String(m).padStart(2, '0') + ' ' + ap; };
const dayKey = d => d.getFullYear() + '-' + d.getMonth() + '-' + d.getDate();
function tkTime(t) {   // aaj = "5:32 pm" · kal = "kal 5:32 pm" · warna "08-12 5:32 pm"
  const d = new Date(Number(t) || 0); if (!t || isNaN(d)) return '';
  const n = new Date(), y = new Date(n.getTime() - 86400000);
  if (dayKey(d) === dayKey(n)) return nowTxt(t);
  if (dayKey(d) === dayKey(y)) return 'kal ' + nowTxt(t);
  return String(d.getDate()).padStart(2, '0') + '-' + String(d.getMonth() + 1).padStart(2, '0') + ' ' + nowTxt(t);
}
function dmy(s, full) { const m = /^(\d{4})-(\d\d)-(\d\d)/.exec(String(s || '')); if (!m) return ''; return full || m[1] !== String(new Date().getFullYear()) ? m[3] + '-' + m[2] + '-' + m[1].slice(2) : m[3] + '-' + m[2]; }

function lastMap(es) {
  const last = new Map();
  for (const e of es) {
    if (!e || e.deleted || !e.partyId) continue;
    const o = last.get(e.partyId);
    if (!o || String(e.date || '') > String(o.date || '') || (String(e.date || '') === String(o.date || '') && (e.createdAt || 0) > (o.createdAt || 0))) last.set(e.partyId, e);
  }
  return last;
}

function boot() {
  if (un || !C?.cloud?.listenDastiChk) return;
  try {
    un = C.cloud.listenDastiChk((m, e) => {
      if (m === null) { err = String(e?.code || e?.message || e || 'parhna nahi hua'); ready = true; paintTop(); return; }
      const old = M; M = m || {}; ready = true; err = '';
      for (const k of Object.keys(L)) { if (P[k] === 'w') continue; if (same(L[k], M[k])) delete L[k]; }
      const keys = new Set([...Object.keys(old), ...Object.keys(M)]);
      for (const k of keys) if (!same(old[k], M[k]) && !(k in L)) paintRow(k);
      paintTop();
    });
  } catch (e) { err = String(e?.message || e); }
}

function rowHTML(r) {
  const p = r.p, v = val(p.id), b = r.b, can = C.canTick, ed = E === p.id && can;
  const rk = b >= 100 ? 'ln' : b <= -100 ? 'dn' : 'zr';   // v1.1: qatar ka rang bhi isi se (lena laal · dena hara · Rs 0 grey)
  const bq = `<span class="dc-bq ${rk}">${esc(money(Math.abs(b)))}${rk === 'dn' ? ' <small>dena</small>' : ''}</span>`;
  const le = r.e ? `🕒 Aakhri ${esc(dmy(r.e.date))} · ${esc(money(r.e.amount))}` : '🕒 koi entry nahi';
  const st = P[p.id] === 'w' ? ' <i>⏳</i>' : P[p.id] === 'x' ? ' <i class="x">✕</i>' : '';
  let l3 = '';
  if (ed) {
    const t = p.id in D ? D[p.id] : (v?.n || '');
    l3 = `<div class="dc-l3 dc-edit"><input class="dc-in" data-dc-in="${esc(p.id)}" maxlength="120" enterkeyhint="done" autocomplete="off" placeholder="Likhein (zaroori nahi) — jaise kal 5000 dega" value="${esc(t)}"><small>↵ save</small></div>`;
  } else if (v) {
    l3 = `<div class="dc-l3"><span class="dc-tk">✓ ${esc(tkTime(v.t))}${v.b ? ' · ' + esc(v.b) : ''}${st}</span>${v.n ? `<span class="dc-nt">📝 ${esc(v.n)}</span>` : '<span class="dc-nt dc-nt0"></span>'}${can ? `<button type="button" class="dc-mb" data-dc-ed="${esc(p.id)}" title="Likhai badlein">✏️</button>${v.n ? `<button type="button" class="dc-mb" data-dc-cl="${esc(p.id)}" title="Likhai saaf">✕</button>` : ''}` : ''}</div>`;
  }
  // v1.3 (app v2.516.0): ✕ Dasti — ek click = khata Dasti list se hat jata hai (khata / entries / POS wahi), neeche 6 s ↩ Wapas
  const rm = C.canRm ? `<button type="button" class="dc-rm" data-dc-rm="${esc(p.id)}" title="Dasti list se hatao — khata wahi rehta hai">✕ Dasti</button>` : '';
  let w = typeof C.waChips === 'function' ? C.waChips(p) : '';
  if (rm) w = w ? w.replace(/<span class="dsw">/, '<span class="dsw has-rm">').replace(/<\/span>\s*$/, rm + '</span>') : `<span class="dsw has-rm">${rm}</span>`;
  return `<div class="dc-r dc-${rk}${v ? ' dc-y' : ''}" data-dc-row="${esc(p.id)}">${can ? `<button type="button" class="dc-ck${v ? ' on' : ''}" data-dc-ck="${esc(p.id)}" aria-label="${v ? 'Tick hatayein' : 'Tick lagayein'}">${v ? '✓' : ''}</button>` : `<span class="dc-ck dc-ro${v ? ' on' : ''}">${v ? '✓' : ''}</span>`}<button type="button" class="party dc-mid" data-party="${esc(p.id)}"><span class="dc-l1"><b>${esc(p.name)}</b>${bq}</span><span class="dc-l2">${le}</span></button>${w}${l3}</div>`;
}

let lastRows = new Map();
function rowsOf(ctx) {
  const last = lastMap(ctx.es), z = hideZ(), q = ctx.ps;
  let R = q.map(p => ({ p, b: Math.round(Number(ctx.balance(p, ctx.es)) || 0), e: last.get(p.id) || null }));
  const all = R.length;
  if (z) R = R.filter(r => Math.abs(r.b) >= 100 || val(r.p.id));
  const s = sortK();
  if (s === 'b') R.sort((x, y) => y.b - x.b || x.p.name.localeCompare(y.p.name));
  else if (s === 't') R.sort((x, y) => (val(y.p.id) ? 1 : 0) - (val(x.p.id) ? 1 : 0) || (Number(val(y.p.id)?.t) || 0) - (Number(val(x.p.id)?.t) || 0) || x.p.name.localeCompare(y.p.name));
  return { R, all };
}

// App ka render isi ko bulata hai: #summary ki patli patti + #list ka HTML deta hai
export function dcRender(ctx) {
  C = ctx; boot();
  const { R, all } = rowsOf(ctx);
  VIS = R; lastRows = new Map(R.map(r => [r.p.id, r]));
  const lene = R.reduce((n, r) => n + Math.max(0, r.b), 0), tk = R.filter(r => val(r.p.id)).length;
  const sk = sortK(), menu = `<div class="dc-mn">
    ${ctx.canPrint ? `<button type="button" data-dc-th="1" data-mn="dc.th" data-mn-i="🖨" data-mn-t="Thermal print" data-mn-s="dukan ke thermal printer par" data-mn-g="🖨 Print">🖨 Thermal</button>
    <button type="button" data-dc-a4="1" data-mn="dc.a4" data-mn-i="🖨" data-mn-t="A4 print" data-mn-s="A4 printer par — tick wale peele" data-mn-g="🖨 Print">🖨 A4</button>` : ''}
    <button type="button" data-dc-sort="1" data-mn="dc.sort" data-mn-i="↕" data-mn-t="Tarteeb: ${sk === 'b' ? 'zyada lene upar' : sk === 't' ? 'tick wale upar' : 'naam'}" data-mn-s="dabayein = agli tarteeb" data-mn-g="💼 Dasti">↕ ${sk === 'b' ? 'Zyada lene' : sk === 't' ? 'Tick upar' : 'Naam'}</button>
    <button type="button" data-dc-z="1" data-mn="dc.z" data-mn-i="👁" data-mn-t="${hideZ() ? 'Rs 0 wale dikhao' : 'Rs 0 wale chhupao'}" data-mn-s="jin ka baqaya nahi" data-mn-g="💼 Dasti">👁 ${hideZ() ? 'Rs 0 dikhao' : 'Rs 0 chhupao'}</button>
    ${ctx.owner && tk ? `<button type="button" data-dc-clear="1" data-mn="dc.clr" data-mn-i="✕" data-mn-t="Sab tick saaf" data-mn-s="sab khaton ke tick + likhai (sirf malik)" data-mn-g="💼 Dasti">✕ Sab tick saaf</button>` : ''}
  </div>`;
  const sum = `<div class="dc-sum"><span><b>${esc(money(lene))}</b> lene · ${R.length}${R.length !== all ? ' / ' + all : ''} khate</span><span class="dc-cnt${tk ? ' on' : ''}" id="dcCnt">✓ ${tk} / ${R.length}</span></div>`;
  const note = !ready ? '<div class="dc-wait">⏳ Tick parh rahe hain…</div>' : err ? `<div class="dc-wait x">⚠️ Tick nahi parhe (${esc(err.slice(0, 60))}) — internet / app update dekhein</div>` : '';
  const list = R.length ? `<div class="dc-list">${R.map(rowHTML).join('')}</div>` : `<div class="empty">${all ? 'Sab khaton ka baqaya Rs 0 — ⋮ se "Rs 0 wale dikhao"' : 'Abhi koi account nahi.'}</div>`;
  if (E) { const was = document.activeElement?.closest?.('#list .dc-in')?.dataset.dcIn === E; if (was) queueMicrotask(focusEdit); }   // app ne list dobara banayi: likhte hue the to wahin
  return { summary: sum, list: menu + note + list };
}

function paintTop() {
  const c = document.getElementById('dcCnt'); if (!c) return;
  const tk = VIS.filter(r => val(r.p.id)).length;
  c.textContent = `✓ ${tk} / ${VIS.length}`; c.classList.toggle('on', tk > 0);
  const w = document.querySelector('#list .dc-wait'); if (w && ready && !err) w.remove();
}
function paintRow(pid, force) {   // force = likhai ka khana kholna (tick / ✏️); warna likhte waqt qatar KABHI mat chhero
  if (!force && E === pid) return;
  const el = [...document.querySelectorAll('#list [data-dc-row]')].find(x => x.dataset.dcRow === pid), r = lastRows.get(pid);
  if (!el || !r) return;
  el.outerHTML = rowHTML(r);
  if (force && E === pid) focusEdit();
}
function focusEdit() {
  const i = [...document.querySelectorAll('#list .dc-in')].find(x => x.dataset.dcIn === E);
  if (i && document.activeElement !== i) { i.focus({ preventScroll: false }); try { const n = i.value.length; i.setSelectionRange(n, n); } catch {} }
}

async function write(pid, v, open) {
  L[pid] = v; P[pid] = 'w'; paintRow(pid, open); paintTop();
  try {
    await C.cloud.setDastiChk(pid, v);
    P[pid] = ''; if (same(M[pid], v)) delete L[pid];
    paintRow(pid);
  } catch (e) {
    P[pid] = 'x'; delete L[pid]; paintRow(pid); paintTop();
    C.notice('✕ Tick save nahi hua: ' + (e?.code === 'permission-denied' ? 'ijazat nahi (rules ka update abhi lagna baqi ho sakta hai — thori der baad)' : (e?.message || e)));
  }
}

function saveNote(pid) {
  if (E !== pid) return;
  const i = [...document.querySelectorAll('#list .dc-in')].find(x => x.dataset.dcIn === pid);
  const t = String(i ? i.value : (D[pid] ?? '')).replace(/\s+/g, ' ').trim().slice(0, 120);
  E = ''; delete D[pid];
  const v = val(pid);
  if (!v) { paintRow(pid); return; }
  if (t === (v.n || '')) { paintRow(pid); return; }
  write(pid, { t: v.t, b: v.b || '', n: t });
}

function tickTap(pid) {
  const v = val(pid);
  if (v) {
    if (v.n && !confirm('Tick hatayein?\n\nLikha hua bhi mit jayega: ' + v.n)) return;
    if (E === pid) { E = ''; delete D[pid]; }
    write(pid, null);
    return;
  }
  if (E && E !== pid) saveNote(E);
  E = pid; D[pid] = ''; blurP = '';
  write(pid, { t: Date.now(), b: String(C.me() || '').slice(0, 40), n: '' }, true);
  setTimeout(focusEdit, 30);
}

// ---- 🖨 THERMAL ----
let busyTh = false;
async function thermal() {
  if (busyTh) return; if (!VIS.length) { C.notice('🖨 List khali hai'); return; }
  const R = VIS.map(r => { const v = val(r.p.id); return [A(r.p.name).slice(0, 40) || '?', r.e ? dmy(r.e.date, 1) : '', r.e ? Math.round(Number(r.e.amount) || 0) : 0, r.b, v ? 1 : 0, v ? A(tkTime(v.t)).replace(' pm', 'pm').replace(' am', 'am') : '', v ? A(v.b).slice(0, 20) : '', v ? String(v.n || '').slice(0, 120) : '']; });
  const m = Math.max(1, Math.round(R.length * 1.6 + 14) / 100).toFixed(1);
  if (!confirm(`🖨 Dasti payment ki list — ${R.length} khate (✓ ${R.filter(x => x[4]).length})\n\nParchi taqreeban ${m} meter. Dukan ke thermal printer par chhapein?`)) return;
  busyTh = true; C.notice('⏳ Dasti list printer ko ja rahi hai…');
  try {
    const id = await C.cloud.requestKhataPrint({ j: JSON.stringify({ k: 'list', t: 'd', R }), name: 'Dasti payment list', byName: C.me() });
    let done = false;
    const u = C.cloud.watchKhataPrint?.(id, x => { const st = x?.status; if (!st || st === 'new' || st === 'printing' || done) return; done = true; busyTh = false; try { u?.(); } catch {} C.notice(st === 'done' ? `✅ 🖨 Dasti list chhap gayi (${R.length} khate)` : '✕ List nahi chhapi: ' + (x.err || st)); });
    setTimeout(() => { if (done) return; done = true; busyTh = false; try { u?.(); } catch {} C.notice('⚠️ 60 s mein PC ka jawab nahi aaya — shop PC / printer chal raha hai? (PC scripts ka 🖨 dabba dekhein)'); }, 60000);
  } catch (e) { busyTh = false; C.notice('❌ Print nahi gaya: ' + (e?.message || e)); }
}

// ---- 🖨 A4 (150 dpi khara safha, kaali lakeerein, tick wale peele) ----
function a4Pages(rows) {
  const W = 1240, H = 1754, M0 = 56, RH = 40, X = [M0, M0 + 50, M0 + 110, M0 + 440, M0 + 600, M0 + 800, W - M0];
  const out = []; let g = null, y = 0, cv = null, len = 0, den = 0, tk = 0;
  const stamp = (() => { const d = new Date(); return String(d.getDate()).padStart(2, '0') + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + d.getFullYear() + '  ' + nowTxt(d.getTime()); })();
  const fit = (s, w) => { s = String(s ?? ''); while (s.length > 1 && g.measureText(s).width > w) s = s.slice(0, -2) + '…'; return s; };
  const head = () => {
    g.fillStyle = '#000'; g.fillRect(M0, y, W - 2 * M0, RH); g.fillStyle = '#fff'; g.font = 'bold 21px Arial'; g.textBaseline = 'middle';
    ['', '#', 'Naam', 'Baqaya', 'Aakhri entry', '✓ Waqt · likha'].forEach((s, i) => { g.textAlign = i === 3 ? 'right' : 'left'; g.fillText(s, i === 3 ? X[i + 1] - 10 : X[i] + 8, y + RH / 2); });
    g.textAlign = 'left'; y += RH;
  };
  const page = () => {
    cv = document.createElement('canvas'); cv.width = W; cv.height = H; g = cv.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, W, H);
    g.fillStyle = '#000'; g.textBaseline = 'middle'; g.font = 'bold 34px Arial'; g.fillText('NOOR TRADERS — DASTI PAYMENT', M0, 66);
    g.font = '21px Arial'; g.fillText(`${stamp}   ·   ${rows.length} khate   ·   safha ${out.length + 1}`, M0, 106);
    y = 136; out.push(cv); head();
  };
  page();
  rows.forEach((r, i) => {
    if (y + RH > H - 110) page();
    const v = val(r.p.id), b = r.b; if (b > 0) len += b; else den += -b; if (v) tk++;
    if (v) { g.fillStyle = '#fde68a'; g.fillRect(M0, y, W - 2 * M0, RH); }
    g.strokeStyle = '#000'; g.lineWidth = 1; g.strokeRect(M0, y, W - 2 * M0, RH);
    g.beginPath(); for (let k = 1; k < X.length - 1; k++) { g.moveTo(X[k], y); g.lineTo(X[k], y + RH); } g.stroke();
    const bx = X[0] + 14, by = y + 9; g.lineWidth = 2; g.strokeRect(bx, by, 22, 22);
    if (v) { g.beginPath(); g.moveTo(bx + 4, by + 12); g.lineTo(bx + 9, by + 18); g.lineTo(bx + 19, by + 4); g.lineWidth = 3; g.stroke(); }
    g.lineWidth = 1; g.fillStyle = '#000'; g.textBaseline = 'middle';
    g.font = '20px Arial'; g.fillText(String(i + 1), X[1] + 8, y + RH / 2);
    g.font = (v ? 'bold ' : '') + '21px Arial'; g.fillText(fit(r.p.name, X[3] - X[2] - 16), X[2] + 8, y + RH / 2);
    g.font = 'bold 21px Arial'; g.textAlign = 'right'; g.fillText(money(Math.abs(b)).replace('Rs ', '') + (b < 0 ? ' D' : ''), X[4] - 10, y + RH / 2); g.textAlign = 'left';
    g.font = '19px Arial'; g.fillText(fit(r.e ? dmy(r.e.date, 1) + ' · ' + money(r.e.amount) : '—', X[5] - X[4] - 14), X[4] + 8, y + RH / 2);
    g.font = (v ? 'bold ' : '') + '19px Arial'; g.fillText(fit(v ? tkTime(v.t) + (v.n ? ' · ' + v.n : '') : '', X[6] - X[5] - 14), X[5] + 8, y + RH / 2);
    y += RH;
  });
  if (y + 100 > H - 30) page();
  y += 18; g.fillStyle = '#000'; g.font = 'bold 24px Arial'; g.textAlign = 'left';
  g.fillText(`KUL LENE HAIN: ${money(len)}${den ? '     KUL DENE: ' + money(den) : ''}`, M0, y + 16);
  g.fillText(`Tick: ${tk} / ${rows.length}`, M0, y + 52);
  return out;
}
function jpgOf(cv, limit = 860000) { let q = 0.9, s = cv.toDataURL('image/jpeg', q); while (s.length > limit && q > 0.5) { q -= 0.1; s = cv.toDataURL('image/jpeg', q); } return s.length <= limit ? s : ''; }
function thOf(cv) { const k = 150 / Math.max(cv.width, cv.height), t = document.createElement('canvas'); t.width = Math.round(cv.width * k); t.height = Math.round(cv.height * k); t.getContext('2d').drawImage(cv, 0, 0, t.width, t.height); const s = t.toDataURL('image/jpeg', 0.6); return s.length < 38000 ? s : ''; }
const tms = v => typeof v === 'number' ? v : v?.toMillis ? v.toMillis() : v?.seconds ? v.seconds * 1000 : 0;
function a4Pc() { return new Promise(res => { let done = false, u = null, last; const fin = v => { if (done) return; done = true; try { u && u(); } catch {} res(v); };
  try { u = C.cloud.listenA4Pc(d => { last = d; if (d === undefined || (d && Date.now() - tms(d.at) < 20 * 60000)) fin(d); }); if (done) { try { u(); } catch {} } } catch { fin(undefined); } setTimeout(() => fin(last), 5000); }); }
let busyA4 = false;
async function a4() {
  if (busyA4) return; if (!VIS.length) { C.notice('🖨 List khali hai'); return; }
  busyA4 = true; C.notice('⏳ A4 printer dekh rahe hain…');
  try {
    const pc = await a4Pc();
    if (pc === null) throw Error('A4 Print abhi set nahi — ☰ 🖨 A4 Print mein printer chunein');
    if (pc && Date.now() - tms(pc.at) > 20 * 60000) throw Error('🖥 Dukan ka PC jawab nahi de raha (PC on karein)');
    if (pc && !pc.use) throw Error('🖨 A4 printer nahi mila — ☰ 🖨 A4 Print → ⋮ Printer chunein');
    const pages = a4Pages(VIS), n = pages.length;
    if (n > 6 && !confirm(`${n} safhe chhapenge — chhapein?`)) return;
    let ok = 0, bad = '';
    for (let i = 0; i < n; i++) {
      const img = jpgOf(pages[i]); if (!img) throw Error('safha bohat bara bana');
      const id = await C.cloud.a4Queue({ img, th: thOf(pages[i]), k: 'dast', to: 'a4', ph: '', t: `Dasti payment ${i + 1}/${n}`, byName: String(C.me() || '').slice(0, 60), copies: 1 });
      const u = C.cloud.watchA4Job(id, d => { const st = String(d?.status || ''); if (!/done|failed|old/.test(st)) return; try { u(); } catch {} if (st === 'done') ok++; else bad = String(d.err || st).slice(0, 80);
        if (ok === n) C.notice(`✅ 🖨 Dasti list A4 par chhap gayi (${n} safha)`); else if (bad) C.notice(`✕ A4 nahi chhapa: ${bad}`); });
    }
    C.notice(`🖨 ⏳ ${n} safha A4 printer ko bheja`);
  } catch (e) { C.notice('✕ A4: ' + (e?.message || e)); }
  finally { busyA4 = false; }
}

// ---- clicks / likhai ----
// ---- ↩ WAPAS patti (✕ Dasti ke baad 6 s) — body mein fixed, list dobara bane to bhi rehti hai ----
function undoShow(pid, nm) {
  let el = document.getElementById('dcUndo');
  if (!el) { el = document.createElement('div'); el.id = 'dcUndo'; el.className = 'dc-undo'; el.setAttribute('role', 'status'); document.body.appendChild(el); }
  el.innerHTML = `<span>"${esc(nm || 'Khata')}" Dasti se hat gaya</span><button type="button" data-dc-undo="${esc(pid)}">↩ Wapas</button>`;
  el.hidden = false; el.classList.remove('out');
  clearTimeout(undoShow.t); undoShow.t = setTimeout(undoHide, 6000);
}
function undoHide() { clearTimeout(undoShow.t); const el = document.getElementById('dcUndo'); if (el) el.hidden = true; }
document.addEventListener('click', e => {
  const t = e.target.closest?.('#list [data-dc-ck],#list [data-dc-ed],#list [data-dc-cl],#list [data-dc-rm],[data-dc-undo],[data-dc-th],[data-dc-a4],[data-dc-sort],[data-dc-z],[data-dc-clear]');
  if (!t || !C) return;
  e.preventDefault(); e.stopPropagation();
  const d = t.dataset;
  if (d.dcRm) { if (!C.canRm || !C.setDasti) return; const pid = d.dcRm, nm = lastRows.get(pid)?.p?.name || '';
    t.disabled = true; t.textContent = '⏳';
    C.setDasti(pid, false).then(() => { undoShow(pid, nm); try { C.rerender(); } catch {} })
      .catch(er => { t.disabled = false; t.textContent = '✕ Dasti'; C.notice('✕ Dasti se nahi hata: ' + (er?.message || er)); });
    return; }
  if (d.dcUndo) { const pid = d.dcUndo; undoHide(); if (!C.setDasti) return;
    C.setDasti(pid, true).then(() => { C.notice('↩ Wapas Dasti list mein'); try { C.rerender(); } catch {} }).catch(er => C.notice('✕ Wapas nahi hua: ' + (er?.message || er)));
    return; }
  if (d.dcCk) { if (C.canTick) tickTap(d.dcCk); return; }
  if (d.dcEd) { if (!C.canTick) return; if (E && E !== d.dcEd) saveNote(E); E = d.dcEd; D[E] = val(E)?.n || ''; blurP = ''; paintRow(E, true); return; }
  if (d.dcCl) { if (!C.canTick) return; const v = val(d.dcCl); if (v) write(d.dcCl, { t: v.t, b: v.b || '', n: '' }); return; }
  if (d.dcTh) { if (C.canPrint) thermal(); return; }
  if (d.dcA4) { if (C.canPrint) a4(); return; }
  if (d.dcSort) { const s = sortK(); LS('sam-dc-sort', s === 'n' ? 'b' : s === 'b' ? 't' : 'n'); C.rerender(); return; }
  if (d.dcZ) { LS('sam-dc-z', hideZ() ? '0' : '1'); C.rerender(); return; }
  if (d.dcClear) { if (!C.owner) return; const n = Object.keys(M).length; if (!confirm(`Sab tick saaf karein? (${n} khate)\n\nTick aur likhai sab phones par mit jayegi. Khata / baqaya par koi asar nahi.`)) return;
    C.cloud.clearDastiChk().then(() => { L = {}; E = ''; C.notice('✓ Sab tick saaf'); C.rerender(); }).catch(er => C.notice('✕ Saaf nahi hua: ' + (er?.message || er))); return; }
}, true);
document.addEventListener('input', e => { const i = e.target.closest?.('#list .dc-in'); if (i) D[i.dataset.dcIn] = i.value; });
document.addEventListener('keydown', e => {
  const i = e.target.closest?.('#list .dc-in'); if (!i) return;
  if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); saveNote(i.dataset.dcIn); }
  else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); const p = i.dataset.dcIn; E = ''; delete D[p]; paintRow(p); }
}, true);
document.addEventListener('focusin', e => { if (e.target.closest?.('#list .dc-in')) blurP = ''; });
document.addEventListener('focusout', e => {
  const i = e.target.closest?.('#list .dc-in'); if (!i) return; const p = i.dataset.dcIn; blurP = p;
  setTimeout(() => {
    if (E !== p || blurP !== p) return;                          // dobara likhai mein aa gaye (app ne list dobara banayi)
    const a = document.activeElement; if (a && a !== document.body && a.closest?.('[data-dc-row]')?.dataset.dcRow === p) return;   // usi qatar ka ✏️ / ✕ / ✓
    saveNote(p);                                                 // bahar dabaya / khata khola = save (khana na ho to draft se)
  }, 150);
});

export const _t = { tkTime, dmy, lastMap, rowsOf: c => rowsOf(c) };
