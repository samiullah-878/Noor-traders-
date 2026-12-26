// cash-link.js v1.0 (2026-12-25, app v2.571.0) — 💵 CASH PURCHASE ↔ POS BILL
// Malik (aik supplier ka khata: 3 cash purchase khate mein gini hi nahi, voucher bhi nahi): 'cash purchase ka jaise hi voucher bane wo supplier ke khate mein bhi lag jaye ·
//   jab bill bane to wo auto lag jata hai · kabhi koi larka bill na chadhaye to supplier ke khate mein farq rahega'.
// Yahan DO kaam (dono SIRF malik):
//   ① PURANI CASH PURCHASE (Purchase ⋮): CASH_ALWAYS_FROM se pehle ki wo cash purchase jo kisi POS bill se nahi juri = khate mein nahi gini, POS mein voucher nahi.
//      Har qatar ke saath us ka bill (wahi supplier, 7 din, cash bill se 2.5% tak kam) — ☐ khud KABHI tick nahi · 🔗 N jorein → WAHI posBill wala jor (app.js save) → PC khud CPV. Parchi nahi chhapti.
//   ② 🎁 CHHOOT: juri hui cash bill se kam ho to bacha farq = ⇄ transfer 'Chhoot / Discount' khate → supplier (WAHI commitAccountTransfer, kh-zero wala khata) → PC khud JV. ↩ = wohi transfer delete.
//      Nishan cash entry ke posDiffOk mein: 'chh:<transferId>' = chhoot · true = 'baqi dena hai'. Khud KABHI nahi lagti.
// AI NAHI.
import { cashHasBill, cashNearBill, CASH_LINK_FROM, CASH_ALWAYS_FROM } from './model.js?v=2.578.0';
export const VER = '1.0';
export const CH_TAG = '🎁 Chhoot';
let A = null;
export function clSetup(c) { A = c; }
const gap = (a, b) => Math.abs((Date.parse(a) - Date.parse(b)) / 864e5);
const near1 = (a, b) => Math.abs((a || 0) - (b || 0)) <= Math.max(100, Math.round(Math.abs(b || 0) * 0.01));
const fits = (c, b) => near1(c.amount, b.amount) || cashNearBill(c.amount, b.amount);
export const isOldCash = e => !!e && e.type === 'entry' && e.kind === 'purchaseCash' && !e.deleted && !!e.partyId && !cashHasBill(e) && String(e.date || '') >= CASH_LINK_FROM && String(e.date || '') < CASH_ALWAYS_FROM;

// ---------- hisaab (pure — node test) ----------
// es = zinda entries · isPos(e) = POS purchase bill · → [{c, bills (7 din ke khule bill, qareeb pehle), fit (2.5% wale), sug (pakka aik-aik jor) | null, paid (isi raqam ki payment pehle se)}]
const rank = r => r.sug ? 2 : r.fit.length ? 1 : 0;   // pakka jor upar, phir 'aap chunein', phir bina bill
export function planOf(es, isPos) {
  const linked = new Set(), posBy = new Map(), cashBy = new Map(), payBy = new Map(), old = [];
  for (const e of es) {
    if (!e || e.type !== 'entry' || e.deleted) continue;
    if (cashHasBill(e)) for (const id of (Array.isArray(e.posBillIds) && e.posBillIds.length ? e.posBillIds : [e.posBill])) linked.add(id);
  }
  const push = (m, k, v) => { const a = m.get(k); if (a) a.push(v); else m.set(k, [v]); };
  for (const e of es) {
    if (!e || e.type !== 'entry' || e.deleted) continue;
    if (isPos(e)) { if (!linked.has(e.id) && Number(e.posStatus) !== 3) push(posBy, e.partyId, e); }
    else if (e.kind === 'purchaseCash') { if (!cashHasBill(e)) push(cashBy, e.partyId, e); if (isOldCash(e)) old.push(e); }
    else if (e.kind === 'payment' && !e.transferId) push(payBy, e.partyId, e);
  }
  return old.map(c => {
    const bills = (posBy.get(c.partyId) || []).filter(b => gap(b.date, c.date) <= 7)
      .sort((x, y) => (fits(c, y) ? 1 : 0) - (fits(c, x) ? 1 : 0) || Math.abs(x.amount - c.amount) - Math.abs(y.amount - c.amount) || gap(x.date, c.date) - gap(y.date, c.date));
    const fit = bills.filter(b => fits(c, b));
    const alone = fit.length === 1 && (cashBy.get(c.partyId) || []).filter(x => gap(x.date, fit[0].date) <= 7 && fits(x, fit[0])).length === 1;
    const paid = (payBy.get(c.partyId) || []).find(p => Math.abs(p.amount - c.amount) <= 100 && gap(p.date, c.date) <= 3) || null;
    return { c, bills, fit, sug: alone && !paid ? fit[0] : null, paid };
  }).sort((a, b) => rank(b) - rank(a) || String(b.c.date).localeCompare(String(a.c.date)) || b.c.amount - a.c.amount);
}

// ---------- ① khirki ----------
let R = [], pick = new Map(), st = new Map(), q = '', busy = false, tmr = 0;
const root = () => document.querySelector('#dialogBody [data-cpl-root]');
const dTxt = d => { const x = new Date(d + 'T12:00:00'); return isNaN(x) ? String(d || '') : x.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }); };
const billById = r => r.bills.find(b => b.id === pick.get(r.c.id)) || null;
const canTick = r => !st.has(r.c.id) || st.get(r.c.id)[0] === 'x';
function shown() { const L = R.filter(r => { const p = A.party(r.c.partyId); return !q || (p && A.match(p, q)); }); return { fit: L.filter(r => r.fit.length), no: L.filter(r => !r.fit.length) }; }
function rowHTML(r) {
  const c = r.c, on = pick.has(c.id), b = on ? billById(r) : (r.sug || (r.fit.length === 1 ? r.fit[0] : null)), s = st.get(c.id), nm = A.party(c.partyId)?.name || c.partyId;
  const df = b ? b.amount - c.amount : 0, pc = b && b.amount ? Math.round(Math.abs(df) / b.amount * 1000) / 10 : 0;
  const line = s ? (s[0] === 'ok' ? `✅ Jur gaya · ${codeOf(c.id)}` : s[0] === 'wk' ? '⏳ jor raha…' : '✕ ' + s[1])
    : b ? (df > 100 ? `Farq ${A.money(df)} (${pc}%)` : df < -100 ? `Cash ${A.money(-df)} ZYADA` : '✓ barabar') : r.fit.length ? `❓ ${r.fit.length} bill milte hain — aap chunein` : r.bills.length ? '❔ raqam nahi milti — bill khud chunein' : '❔ 7 din mein is supplier ka koi khula bill nahi';
  const many = !s && (r.fit.length > 1 || (!r.fit.length && r.bills.length) || (r.fit.length === 1 && !r.sug));
  const chips = many ? `<span class="cpl-bs">${(r.fit.length ? r.fit : r.bills).slice(0, 4).map(x => `<button type="button" class="cpl-b${pick.get(c.id) === x.id ? ' is-in' : ''}" data-cpl-b="${A.esc(c.id)}|${A.esc(x.id)}">🧾 ${A.esc(String(A.posNo(x) || '').replace(/^0+/, '') || dTxt(x.date))} · ${A.money(x.amount)}</button>`).join('')}</span>` : '';
  return `<div class="cpl-r${on ? ' is-in' : ''}${s ? ' ' + s[0] : ''}" data-cpl-r="${A.esc(c.id)}"${r.bills.length && canTick(r) ? ' role="button" tabindex="0"' : ''}>
    <span class="cpl-ck">${s ? (s[0] === 'ok' ? '✓' : s[0] === 'wk' ? '…' : '!') : on ? '✓' : ''}</span>
    <span class="cpl-m"><b>${A.esc(nm)}</b><span>${dTxt(c.date)} · Cash <i class="c">${A.money(c.amount)}</i>${b ? ` · Bill <i class="b">${A.money(b.amount)}</i>${b.date !== c.date ? ' (' + dTxt(b.date) + ')' : ''}` : ''}</span>
    <em>${A.esc(line)}</em>${r.paid && !s ? `<em class="w">⚠️ Isi raqam ki payment ${dTxt(r.paid.date)} ko pehle se likhi hai${r.paid.posCode ? ' (' + A.esc(r.paid.posCode) + ')' : ''} — dohri na ho jaye</em>` : ''}${chips}</span></div>`;
}
const codeOf = id => { const e = A.entries().find(x => x.id === id); return e?.posCode ? '🖥 ' + e.posCode : e?.posError ? '⚠️ ' + String(e.posError).slice(0, 60) : '⏳ PC voucher bana raha hai'; };
function listHTML() {
  const { fit, no } = shown();
  if (!R.length) return '<div class="pu-empty">👍<b>Koi purani cash purchase baqi nahi</b><small>25 Dec se har cash purchase khud khate mein lagti hai</small></div>';
  return (fit.length ? fit.map(rowHTML).join('') : '<p class="cpl-n">Is talaash mein bill se milti koi entry nahi.</p>')
    + (no.length ? `<details class="cpl-d"${q || !fit.length ? ' open' : ''}><summary>❔ Bill nahi mila / raqam alag (${no.length})</summary>${no.map(rowHTML).join('')}</details>` : '');
}
function footHTML() {
  const L = R.filter(r => pick.has(r.c.id) && canTick(r)), t = L.reduce((n, r) => n + r.c.amount, 0), ok = [...st.values()].filter(x => x[0] === 'ok').length;
  const free = shown().fit.filter(r => r.sug && canTick(r)), all = free.length > 0 && free.every(r => pick.has(r.c.id));
  return `<div class="cpl-ft">${free.length > 1 ? `<button type="button" class="cpl-all" data-cpl-all="1">${all ? '☐ Sab hatao' : `☑ Sab (${free.length})`}</button>` : ''}<button type="button" class="cpl-go" data-cpl-go="1"${L.length && !busy ? '' : ' disabled'}>${busy ? '⏳ Jor raha…' : L.length ? `🔗 ${L.length} jorein · ${A.money(t)}` : ok ? `✅ ${ok} jur gayin` : 'Pehle ☐ tick karein'}</button></div>`;
}
function paint() { const r = root(); if (!r) return; const l = r.querySelector('[data-cpl-list]'), f = r.querySelector('[data-cpl-foot]'), open = !!l.querySelector('details[open]'); l.innerHTML = listHTML(); if (open) l.querySelector('details')?.setAttribute('open', ''); f.innerHTML = footHTML(); }
export function clOpen(pid = '') {
  if (!A || !A.owner()) { A?.notice('Sirf malik'); return; }
  if (!A.loaded()) { A.notice('Khata load ho raha hai — chand second'); return; }
  R = planOf(A.entries(), A.isPos); pick = new Map(); st = new Map(); busy = false; q = pid ? String(A.party(pid)?.name || '') : '';
  A.modal('💵 Purani cash purchase', `<div class="cpl" data-cpl-root="1"><p class="cpl-n">Yeh cash purchase kisi POS bill se nahi juri — khate mein nahi gini, voucher bhi nahi. Tick karein aur jorein. <b>Parchi nahi chhapegi.</b></p>
    <div class="cpl-s"><input type="search" data-cpl-q="1" placeholder="🔍 Supplier ka naam" value="${A.esc(q)}" autocomplete="off"></div><div data-cpl-list="1"></div><div data-cpl-foot="1"></div></div>`, true);
  paint(); clearInterval(tmr); tmr = setInterval(() => { if (!root()) { clearInterval(tmr); tmr = 0; return; } if (!busy && [...st.values()].some(x => x[0] === 'ok')) paint(); }, 5000);
}
async function go() {
  const L = R.filter(r => pick.has(r.c.id) && canTick(r)); if (!L.length || busy) return;
  const warn = L.filter(r => r.paid), big = L.filter(r => { const b = billById(r); return b && !fits(r.c, b); });
  if (!confirm(`🔗 ${L.length} purani cash purchase jorein?\n\nKul ${A.money(L.reduce((n, r) => n + r.c.amount, 0))} supplier ke khate mein payment gini jayegi, aur PC POS mein voucher banayega (usi purani tareekh ka).\nParchi nahi chhapegi, galle se kuch nahi jata.${warn.length ? `\n\n⚠️ ${warn.length} ki isi raqam ki payment pehle se likhi hai — dohri na ho jaye.` : ''}${big.length ? `\n\n⚠️ ${big.length} ki raqam bill se 2.5% se zyada alag hai.` : ''}\n\nGhalat jur jaye to bill par "Alag karein".`)) return;
  busy = true; const used = new Set();
  for (const r of L) {
    const id = r.c.id, bid = pick.get(id);
    st.set(id, ['wk']); paint();
    try {
      const cur = A.entries().find(x => x.id === id), b = A.entries().find(x => x.id === bid);
      if (!cur || cur.deleted) throw Error('entry nahi mili'); if (cashHasBill(cur)) throw Error('pehle se juri hui hai');
      if (!b || b.deleted) throw Error('bill nahi mila'); if (used.has(bid) || A.linkedTo(b)) throw Error('is bill se doosri entry juri hai');
      used.add(bid); await A.save({ ...cur, posBill: bid, posBillIds: null, posDiffOk: null }, cur, true); st.set(id, ['ok']); pick.delete(id);
    } catch (e) { used.delete(bid); st.set(id, ['x', String(e?.message || e).slice(0, 80)]); pick.delete(id); }
    paint();
  }
  busy = false; paint();
  const ok = L.filter(r => st.get(r.c.id)?.[0] === 'ok').length; A.notice(`🔗 ${ok}/${L.length} jur gayin — PC POS mein voucher bana raha hai`);
}
function onClick(e) {
  const t = e.target.closest?.('[data-cpl-b],[data-cpl-all],[data-cpl-go],[data-cpl-r]'); if (!t || !root() || !root().contains(t)) return;
  e.preventDefault(); if (busy) return;
  if (t.dataset.cplGo) { void go(); return; }
  if (t.dataset.cplAll) { const F = shown().fit.filter(r => r.sug && canTick(r)), all = F.every(r => pick.has(r.c.id)); for (const r of F) if (all) pick.delete(r.c.id); else pick.set(r.c.id, r.sug.id); paint(); return; }
  if (t.dataset.cplB) { const [c, b] = t.dataset.cplB.split('|'); if (pick.get(c) === b) pick.delete(c); else { pick.set(c, b); st.delete(c); } paint(); return; }
  const r = R.find(x => x.c.id === t.dataset.cplR); if (!r || !canTick(r)) return;
  if (pick.has(r.c.id)) pick.delete(r.c.id); else { const b = r.fit.length === 1 ? r.fit[0] : null; if (!b) { A.notice(r.bills.length ? 'Pehle neeche se bill chunein' : 'Is supplier ka 7 din mein koi khula bill nahi'); return; } pick.set(r.c.id, b.id); st.delete(r.c.id); }
  paint();
}
if (typeof document !== 'undefined') {
  document.addEventListener('click', onClick);
  document.addEventListener('input', e => { if (e.target?.dataset?.cplQ && root()) { q = e.target.value.trim(); paint(); } });
}

// ---------- ② 🎁 chhoot ----------
export const chNote = (no, date) => `${CH_TAG} · POS ${no || '?'} · ${date}`;
const rowOf = (tid, pid) => A.entries().find(e => e.transferId === tid && !e.deleted && e.partyId === pid);
export async function chhootGo(cid, btn) {
  if (!A || !A.owner()) { A?.notice('Sirf malik'); return; }
  const c = A.entries().find(x => x.id === cid); if (!c) return;
  const bills = A.billsOf(c).map(id => A.entries().find(x => x.id === id)).filter(Boolean), tot = bills.reduce((n, b) => n + b.amount, 0), d = tot - c.amount, p = A.party(c.partyId);
  if (!bills.length || !p) { A.notice('Is entry ka bill nahi mila'); return; }
  if (!(d > 0)) { A.notice('Cash bill se kam nahi — chhoot nahi banti'); return; }
  const no = bills.map(b => String(A.posNo(b) || '').replace(/^0+/, '')).filter(Boolean).join('+'), note = chNote(no, c.date);
  const was = A.entries().find(e => e.transferId && !e.deleted && e.partyId === c.partyId && String(e.note || '') === note && e.amount === d);   // pehle lag chuki, sirf nishan reh gaya = dohri nahi
  if (!was && !confirm(`🎁 Chhoot lagayein?\n\n${p.name} · Bill ${no || ''} ${A.money(tot)}\nCash diya ${A.money(c.amount)}\nChhoot ${A.money(d)}\n\nYeh raqam "Chhoot / Discount" khate mein jayegi — supplier ko dena khatam. App + POS dono · Daily Sale / galla mein nahi.${d > tot * 0.05 ? '\n\n⚠️ Yeh bill ka ' + Math.round(d / tot * 100) + '% hai — raqam dekh lein.' : ''}\n\n↩ Baad mein wapas ho sakta hai.`)) return;
  const old = btn ? btn.textContent : ''; if (btn) { btn.disabled = true; btn.textContent = '⏳'; }
  try {
    let tid = was ? was.transferId : '';
    if (!tid) { const ch = await A.chhootId(); tid = crypto.randomUUID(); const ok = await A.transfer({ id: tid, rev: 0, fromPartyId: ch, toPartyId: c.partyId, amount: d, date: A.today(), note, posPending: false, posVoucher: '' }); if (!ok) throw Error('Chhoot save nahi hui — dobara dabayein'); }
    const cur = A.entries().find(x => x.id === cid) || c; await A.save({ ...cur, posDiffOk: 'chh:' + tid }, cur, true);
    A.notice(`🎁 ${A.money(d)} chhoot lag gayi · ${p.name} · POS mein PC khud voucher banayega`); A.render();
  } catch (e) { if (btn && btn.isConnected) { btn.disabled = false; btn.textContent = old; } A.error(e); }
}
export async function chhootUndo(cid, btn) {
  if (!A || !A.owner()) { A?.notice('Sirf malik'); return; }
  const c = A.entries().find(x => x.id === cid); if (!c) return;
  const v = String(c.posDiffOk || ''), t = v.startsWith('chh:') ? rowOf(v.slice(4), c.partyId) : null;
  if (t && !confirm(`↩ Chhoot wapas karein?\n\n${A.money(t.amount)} ka transfer hat jayega — app + POS dono se. Yeh raqam phir supplier ko dena ban jayegi.`)) return;
  if (btn) { btn.disabled = true; btn.textContent = '⏳'; }
  try {
    if (t) { const ok = await A.transfer({ id: t.transferId, rev: t.rev, remove: true }); if (!ok) throw Error('Wapas nahi hui — dobara dabayein'); }
    const cur = A.entries().find(x => x.id === cid) || c; await A.save({ ...cur, posDiffOk: null }, cur, true); A.notice(t ? '↩ Chhoot wapas ho gayi' : '↩ Dobara chunein'); A.render();
  } catch (e) { if (btn && btn.isConnected) { btn.disabled = false; btn.textContent = '↩ Wapas'; } A.error(e); }
}
