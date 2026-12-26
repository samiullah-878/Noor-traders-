// salary.js — v1.0 (app v2.572.0, 25 Dec 2026): 💰 TANKHWAH (larke ki salary din-war)
// malik: "rate fi din larke ka · Mubeen ya Malik days ke upar checklist lagaye ga, un days ko rate se zarb kar ke print · larke ke khate mein bhi dikhe ke is ne salary le li ·
//   weekly / today / monthly ya khud click · click hue din peele · itna paisa bana, is mein itni wasooli deni hai · ek print par poora hisaab · extra paiso ka chip poore mahine ka"
//   + "aik chip do tankhwah, us mein sab aage se khule — warna khata bara ho jaye ga" (OK 'Oo').
// Data: hzPay/<code> {r rate PAISA, p: {<id>: {at, by, ds [din], hd [aadhe din], r, n, ex, xm, t, cut, cash, tid, eid, kp, b0, b1, x (wapas)}}} — rules 2.143: malik + bharose wala Full mulazim.
//   Ek din do dafa KABHI nahi: pehle record TRANSACTION se (din taala), phir entries. Entry beech mein reh jaye = '⚠️ adhoori' + ▶ Poora karo (wohi pakki ID).
// Hisaab: kul = din × rate + extra. Udhaar mein kaata = WAHI ⇄ transfer (larke ka khata -> 'Tankhwah' kharcha khata; galla nahi).
//   Haath mein = 'Tankhwah' kharcha khate ki payment (Daily ke Akhrajat mein). POS voucher PC khud (pehle jaisa) — naya PC raasta nahi. AI nahi.
let C = null, Z = null;
export const VER = '1.1';
// v1.1 (app v2.579.0, 26 Dec 2026, malik: 'upar aik chip jis mein amount likhi ho — katwane ke liye, hum aik dafa likhein, us ko edit bhi kar sakein · agli dafa jab bhi tankhwah bane wo paisa auto minus ho' + 'tankhwah wali tab mein aaye, bana do'):
//   ✂️ HAR DAFA KAATNA — hzPay/<code>.k (PAISA). 'Udhaar mein kaato' khud bharta hai (salary / udhaar se zyada kabhi nahi); khane mein likha = SIRF is dafa (S.cutT), chip wali raqam wahi.
export const TK_NAME = 'Tankhwah';
const PV = {};   // code -> {d, un, err}
const S = { code: 0, pid: '', ym: '', sel: new Set(), pre: '', menu: false, view: '', ex: '', cut: '', cutT: false, kv: null, kb: false, rate: null, busy: '', msg: '', bad: false, open: '' };
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const p2 = n => String(n).padStart(2, '0'), dk = d => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
const MN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], WD = ['Peer', 'Mng', 'Budh', 'Jum', 'Juma', 'Haf', 'Itw'];
export const rs = v => Math.round((Number(v) || 0) / 100).toLocaleString('en-PK');   // paisa -> '12,345'
const num = v => { const n = Number(String(v ?? '').replace(/[^\d.]/g, '')); return Number.isFinite(n) && n > 0 ? Math.min(n, 1e8) : 0; };
const ps = v => Math.round(num(v)) * 100;   // likhe rupay -> paisa
const dm = s => { const [, m, d] = String(s).split('-').map(Number); return `${d} ${MN[m - 1] || ''}`; };
const when = t => { const d = new Date(Number(t) || 0); let h = d.getHours(); const a = h >= 12 ? 'pm' : 'am'; h = h % 12 || 12; return `${d.getDate()} ${MN[d.getMonth()]} · ${h}:${p2(d.getMinutes())} ${a}`; };
const ymL = ym => { const [y, m] = ym.split('-').map(Number); return `${MN[m - 1]} ${y}`; };
const nDin = n => (Number(n) % 1 ? Number(n).toFixed(1) : String(Number(n) || 0));
const dlg = () => document.getElementById('tkhDlg');
const doc = c => (PV[c || S.code] || {}).d || null;
export const live = d => Object.entries((d && d.p) || {}).map(([id, r]) => ({ id, ...r })).filter(r => !r.x).sort((a, b) => Number(b.at) - Number(a.at));
export const paidMap = d => { const m = new Map(); for (const r of live(d)) for (const x of r.ds || []) m.set(x, r); return m; };
// '19 20 21 Dec' · do mahine = '29 30 Nov · 1 2 Dec'
export function daysTxt(ds) { const g = new Map(); for (const x of (ds || []).slice().sort()) { const k = x.slice(0, 7); if (!g.has(k)) g.set(k, []); g.get(k).push(Number(x.slice(8))); } return [...g].map(([k, l]) => `${l.join(' ')} ${MN[Number(k.slice(5)) - 1]}`).join(' · '); }
export const daysShort = ds => { const l = (ds || []).slice().sort(); return !l.length ? '' : l.length <= 7 ? daysTxt(l) : `${dm(l[0])} – ${dm(l[l.length - 1])}`; };
// asal hisaab (sab PAISA; rupay tak gol)
export function calc({ n, half, rate, ex, cut, bal }) {
  const units = Math.max(0, (Number(n) || 0) - (Number(half) || 0)) + (Number(half) || 0) * 0.5, r0 = v => Math.round(v / 100) * 100;
  const base = r0(units * (Number(rate) || 0)), t = base + (Number(ex) || 0), can = Math.min(t, Math.max(0, Math.floor((Number(bal) || 0) / 100) * 100)), c = Number(cut) || 0;
  const err = c > t ? 'Kaatne ki raqam salary se zyada hai' : c > can ? `Is ka udhaar sirf Rs ${rs(can)} hai` : '';
  return { units, base, t, cut: c, can, cash: Math.max(0, t - c), err };
}
// ---- hazri (hz-cal ka WAHI data) ----
function mon(ym) { return Z ? Z.data(ym, C.calCtx()) : null; }
function markOf(day) { const M = mon(day.slice(0, 7)), row = M && M.r ? M.r[String(S.code)] : null; return row ? String(row.d || '')[Number(day.slice(8)) - 1] || '-' : ''; }
const payable = ch => ch === 'P' || ch === 'L' || ch === 'H';
function sums() {
  const ds = [...S.sel].sort(), half = ds.filter(d => markOf(d) === 'H'), p = C.party(S.pid), bal = p ? C.balance(p) : 0, d = doc() || {}, k = kOf(d), a = { n: ds.length, half: half.length, rate: d.r, ex: ps(S.ex), bal };
  return { ds, half, bal, k, rate: Number(d.r) || 0, ...calc({ ...a, cut: S.cutT ? ps(S.cut) : autoCut(k, calc({ ...a, cut: 0 }).can) }) };
}
export const kOf = d => Math.max(0, Math.round(Number(d && d.k) || 0));   // ✂️ har dafa kaatna (paisa)
export const autoCut = (k, can) => Math.min(Number(k) || 0, Math.max(0, Number(can) || 0));   // salary / udhaar se zyada kabhi nahi
const cutTxt = m => (S.cutT ? S.cut : m.cut ? String(Math.round(m.cut / 100)) : '');
const exMonth = (d, ym) => live(d).filter(r => r.xm === ym).reduce((s, r) => s + (Number(r.ex) || 0), 0);

// ---- khate par: chip ka naam + ek line ----
export function lineHTML(code) {
  const l = live(doc(code))[0]; if (!l) return '';
  const st = check(l);
  return `<button type="button" class="tkh-ln${st ? ' bad' : ''}" data-tkh-open="${esc(code)}">💰 <b>${st ? '⚠️ Salary adhoori' : 'Salary le li'}</b> · ${esc(dm(dk(new Date(Number(l.at)))))} · ${esc(nDin(l.n))} din${l.ds && l.ds.length ? ` (${esc(daysShort(l.ds))})` : ''} · Rs ${rs(l.t)}${l.cut ? ` · kaata ${rs(l.cut)}` : ''} · cash ${rs(l.cash)}</button>`;
}
function watch(code) {
  code = Number(code) || 0; if (!code || PV[code] || !C.cloud?.listenHzPay) return;
  const keys = Object.keys(PV); if (keys.length > 6) { const k = keys.find(x => Number(x) !== S.code); if (k) { try { PV[k].un?.(); } catch {} delete PV[k]; } }
  const o = PV[code] = { d: null, err: '', un: null };
  o.un = C.cloud.listenHzPay(code, (d, e) => { if (e) { o.err = /permission/i.test(String(e.message || e)) ? 'Ijazat nahi (naye rules lag rahe hain — 5 min baad)' : String(e.message || e); try { o.un?.(); } catch {} o.d = null; setTimeout(() => { if (PV[code] === o) { delete PV[code]; if (document.querySelector(`[data-tkh-line="${code}"]`) || dlg()?.open) watch(code); } }, 30000); } else { o.err = ''; o.d = d || { r: 0, p: {} }; } linePaint(); if (dlg()?.open && S.code === code) paint(); });
}
function linePaint() { document.querySelectorAll('[data-tkh-line]').forEach(el => { const h = lineHTML(Number(el.dataset.tkhLine)); if (el.dataset.h !== h) { el.dataset.h = h; el.innerHTML = h; } }); }
export function mountLine(el) { if (!el || !C) return; watch(el.dataset.tkhLine); linePaint(); }

// ---- entries poori hain? '' = haan ----
export function check(r) {
  if (!C.loaded()) return '';
  const a = !Number(r.cut) || !!C.entry(`transfer-${r.tid}-out`), b = !Number(r.cash) || !!C.entry(r.eid);
  return a && b ? '' : [!a ? 'udhaar wali entry' : '', !b ? 'cash wali entry' : ''].filter(Boolean).join(' + ') + ' khate mein nahi';
}
const noteOf = (r, nm) => `💰 Salary le li · ${nm} · ${nDin(r.n)} din × ${rs(r.r)}${r.ds && r.ds.length ? ` (${daysTxt(r.ds)})` : ''}${r.ex ? ` + extra ${rs(r.ex)}` : ''} = ${rs(r.t)}${r.cut ? ` · udhaar mein kaata ${rs(r.cut)}` : ''} · cash ${rs(r.cash)}`.slice(0, 900);
const sleep = ms => new Promise(f => setTimeout(f, ms));
async function finish(r) {   // jo entry baqi ho wohi banao (pakki ID — dohra nahi)
  const p = C.party(S.pid) || {}, nt = noteOf(r, p.name || ''), date = C.today();
  if (Number(r.cut) && !C.entry(`transfer-${r.tid}-out`)) {
    const ok = await C.transfer({ id: r.tid, rev: 0, fromPartyId: S.pid, toPartyId: r.kp, amount: Number(r.cut), date, note: nt, posPending: false, posVoucher: '' });
    if (!ok) throw Error('Udhaar wali entry save nahi hui');
  }
  if (Number(r.cash) && !C.entry(r.eid)) {
    await C.save({ id: r.eid, type: 'entry', kind: 'payment', partyId: r.kp, account: '', amount: Number(r.cash), date, note: nt, dailyIncluded: true, posPending: false }, undefined, 'noask');
    for (let i = 0; i < 20 && !C.entry(r.eid); i++) await sleep(100);
    if (!C.entry(r.eid)) throw Error('Cash wali entry abhi nahi bani — 15 second baad ▶ Poora karo');
  }
}
async function give() {
  if (S.busy) return; const m = sums(), p = C.party(S.pid);
  const bad = t => { S.msg = '✕ ' + t; S.bad = true; paintSum(); };
  if (!p) return bad('Khata nahi mila');
  if (!m.t) return bad(m.ds.length && !m.rate ? 'Pehle upar Rate / din likhein' : 'Pehle din chunein');
  if (m.ds.length && !m.rate) return bad('Pehle upar Rate / din likhein');
  if (m.err) return bad(m.err);
  if (S.rate !== null) return bad('Rate abhi save ho raha hai — ek second');
  if (S.kv !== null) return bad('Pehle upar ✂️ wali raqam ✓ Save karein (ya ✕)');
  if (C.dayClosed()) return bad('Aaj ka din band hai — malik kholein');
  if (!C.loaded()) return bad('Data load hone dein');
  if (!confirm(`💰 ${p.name} ko salary dein?\n\n${nDin(m.units)} din × Rs ${rs(m.rate)} = Rs ${rs(m.base)}${ps(S.ex) ? `\n+ Extra Rs ${rs(ps(S.ex))}` : ''}\nKul Rs ${rs(m.t)}${m.cut ? `\n− Udhaar mein kaata Rs ${rs(m.cut)}` : ''}\n\nHAATH MEIN CASH: Rs ${rs(m.cash)}\n\nPrint bhi niklega.`)) return;
  S.busy = 'go'; S.msg = '⏳ Save ho raha hai…'; S.bad = false; paintSum();
  let r = null;
  try {
    const kp = await C.kharcha(TK_NAME); for (let i = 0; i < 30 && !C.party(kp); i++) await sleep(100);
    const kk = C.party(kp); if (!kk) throw Error('"Tankhwah" khata ban raha hai — chand second baad dobara');
    if (!kk.kharcha) throw Error('"Tankhwah" naam ka ek aam khata pehle se hai — us ka naam badlein, phir dobara');
    const id = 's' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    r = { at: Date.now(), by: String(C.by() || '').slice(0, 40), ds: m.ds, hd: m.half, r: m.rate, n: m.units, ex: ps(S.ex), xm: S.ym, t: m.t, cut: m.cut, cash: m.cash, tid: crypto.randomUUID(), eid: crypto.randomUUID(), kp, b0: Math.round(m.bal), b1: Math.round(m.bal - m.cut) };
    await C.cloud.hzPayAdd(S.code, id, r);
    S.sel.clear(); S.pre = ''; S.ex = ''; S.cut = ''; S.cutT = false;
    await finish(r);
    S.busy = ''; S.msg = `✅ Salary di · cash Rs ${rs(r.cash)}${r.cut ? ` · udhaar mein kata Rs ${rs(r.cut)}` : ''}`; paint(); linePaint(); void print(r);
  } catch (e) { S.busy = ''; S.bad = true; const t = /permission/i.test(String(e?.message || e)) ? 'Ijazat nahi — naye rules lag rahe hain (5 min baad) ya aap ko haq nahi' : /offline|unavailable/i.test(String(e?.message || e)) ? 'Internet nahi — salary nahi bani' : String(e?.message || e); S.msg = '✕ ' + t; paint(); linePaint(); }
}
async function redo(id) {
  const r = live(doc()).find(x => x.id === id); if (!r || S.busy) return; S.busy = id; paint();
  try { if (C.dayClosed()) throw Error('Aaj ka din band hai'); await finish(r); C.notice('✅ Salary ki entries poori'); } catch (e) { C.notice('✕ ' + (e?.message || e)); } S.busy = ''; paint(); linePaint();
}
async function undo(id) {
  const r = live(doc()).find(x => x.id === id); if (!r || S.busy) return; if (!C.owner()) { C.notice('↩ Wapas sirf malik'); return; }
  if (!confirm(`↩ Yeh salary wapas karein?\n\n${nDin(r.n)} din · Rs ${rs(r.t)}\n\nCash wali entry (Daily) aur udhaar wali entry dono hat jayengi — POS se bhi. Yeh din dobara chune ja sakenge.`)) return;
  S.busy = id; paint();
  try {
    const t = C.entry(`transfer-${r.tid}-out`); if ([t, C.entry(r.eid)].some(x => x && C.posted(x))) throw Error('POS mein POSTED hai — pehle Unpost karein');
    if (t && !(await C.transfer({ id: r.tid, rev: t.rev, remove: true }))) throw Error('Udhaar wali entry nahi hati');
    const e = C.entry(r.eid); if (e) await C.save({ ...e, deleted: true }, e, 'noask');
    await C.cloud.hzPayUndo(S.code, id); C.notice('↩ Salary wapas — din khul gaye');
  } catch (e) { C.notice('✕ ' + (e?.message || e)); }
  S.busy = ''; paint(); linePaint();
}
// ---- print / PDF ----
export function slipText(r, nm, code) {
  const L = [`*${nm}*  (code ${code})`, '*تنخواہ کی رسید*', ''];
  if (r.ds && r.ds.length) { L.push(`Din: ${daysTxt(r.ds).replace(/·/g, ',')}`); if (r.hd && r.hd.length) L.push(`Aadhe din: ${daysTxt(r.hd).replace(/·/g, ',')}`); L.push(`${nDin(r.n)} din x Rs ${rs(r.r)} = Rs ${rs(Math.max(0, r.t - r.ex))}`); }
  if (r.ex) L.push(`Extra (${ymL(r.xm)}): Rs ${rs(r.ex)}`);
  L.push(`*KUL BANA: Rs ${rs(r.t)}*`, `*کل بنا: ${rs(r.t)} روپے*`, '');
  if (r.cut) L.push(`Udhaar mein kaata: Rs ${rs(r.cut)}`, `ادھار میں کاٹا: ${rs(r.cut)} روپے`);
  L.push(`*CASH DIYA: Rs ${rs(r.cash)}*`, `*نقد دیا: ${rs(r.cash)} روپے*`, '');
  const side = v => (v > 0 ? 'udhaar' : v < 0 ? 'hum ne dene' : '');
  L.push(`Pehle baqaya: Rs ${rs(Math.abs(r.b0))} ${side(r.b0)}`, `*Ab baqaya: Rs ${rs(Math.abs(r.b1))} ${side(r.b1)}*`, ...(r.b1 >= 0 ? [`*باقی ادھار: ${rs(r.b1)} روپے*`] : []), '', `Kis ne di: ${r.by || '-'} - ${when(r.at).replace(/·/g, '')}`, '', 'Dastakhat: ....................');
  return L.join('\n');
}
async function print(r) {
  const p = C.party(S.pid) || {}, code = S.code;
  try {
    const id = await C.cloud.requestKhataPrint({ j: JSON.stringify({ k: 'txt', t: 'SALARY', x: slipText(r, p.name || '', code) }), name: 'Salary ' + (p.name || ''), byName: C.by() || '' });
    C.notice('⏳ Salary ki parchi PC chhap raha hai…'); let done = false;
    const u = C.cloud.watchKhataPrint?.(id, x => { const s = x?.status; if (!s || s === 'new' || done) return; done = true; setTimeout(() => { try { u?.(); } catch {} }, 0); C.notice(s === 'done' ? '🖨 Salary ki parchi chhap gayi' : '✕ Nahi chhapi: ' + (x.err || s)); });
    setTimeout(() => { if (done) return; done = true; try { u?.(); } catch {} C.notice('⚠️ 45 s mein PC ka jawab nahi — PC on hai? (⋮ Pehle di hui se dobara print)'); }, 45000);
  } catch (e) { C.notice('✕ Print nahi gaya: ' + (e?.message || e)); }
}
export function pdfHTML(L, nm, code) {
  const R = 'style="text-align:right"';
  let o = `<h1>Salary — ${esc(nm)} (code ${esc(code)})</h1><p>Noor Traders · ${L.length} dafa di gayi</p><table><thead><tr><th>Kab</th><th>Din</th><th ${R}>Rate</th><th ${R}>Extra</th><th ${R}>Kul</th><th ${R}>Udhaar kata</th><th ${R}>Cash</th><th ${R}>Baqaya</th></tr></thead><tbody>`;
  for (const r of L) o += `<tr><td>${esc(when(r.at))} ${esc(r.by || '')}</td><td>${esc(nDin(r.n))} din ${esc(daysTxt(r.ds))}</td><td ${R}>${rs(r.r)}</td><td ${R}>${r.ex ? rs(r.ex) : ''}</td><td ${R}>${rs(r.t)}</td><td ${R}>${r.cut ? rs(r.cut) : ''}</td><td ${R}>${rs(r.cash)}</td><td ${R}>${r.b1 < 0 ? '-' : ''}${rs(Math.abs(r.b1))}</td></tr>`;
  const T = k => L.reduce((s, r) => s + (Number(r[k]) || 0), 0);
  return o + `<tr><td><b>Kul</b></td><td><b>${esc(nDin(T('n')))} din</b></td><td></td><td ${R}><b>${rs(T('ex'))}</b></td><td ${R}><b>${rs(T('t'))}</b></td><td ${R}><b>${rs(T('cut'))}</b></td><td ${R}><b>${rs(T('cash'))}</b></td><td></td></tr></tbody></table>`;
}
// ---- screen ----
function calHTML() {
  const M = mon(S.ym), row = M && M.r ? M.r[String(S.code)] : null, now = Z ? Z.ymNow() : '';
  const top = `<div class="tkh-row tkh-cr"><button type="button" class="tkh-c" data-tkh="prev" aria-label="Pichhla mahina">‹</button><b class="tkh-ym">${esc(ymL(S.ym))}</b><button type="button" class="tkh-c" data-tkh="next" ${S.ym >= now ? 'disabled' : ''} aria-label="Agla mahina">›</button><span class="tkh-sp"></span>${[['d', 'Aaj'], ['w', 'Hafta'], ['m', 'Mahina']].map(([k, t]) => `<button type="button" class="tkh-c${S.pre === k ? ' is-in' : ''}" data-tkh-pre="${k}">${S.pre === k ? '☑' : '☐'} ${t}</button>`).join('')}</div>`;
  if (!M || M.none) return top + '<p class="tkh-e">⏳ Hazri PC se aa rahi hai…</p>'; if (M.err) return top + `<p class="tkh-e">⚠️ ${esc(M.err)}</p>`; if (!row) return top + '<p class="tkh-e">Is mahine is larke ki hazri nahi mili</p>';
  const paid = paidMap(doc()), [y, mo] = S.ym.split('-').map(Number), w0 = (new Date(y, mo - 1, 1).getDay() + 6) % 7;
  let g = WD.map(w => `<span class="tkh-wd">${w}</span>`).join('') + '<span></span>'.repeat(w0);
  for (let i = 1; i <= M.days; i++) { const day = `${S.ym}-${p2(i)}`, ch = String(row.d || '')[i - 1] || '-', [nm, col] = Z.MARK[ch] || Z.MARK['-'], pd = paid.has(day), s = S.sel.has(day);
    g += `<button type="button" class="tkh-d ${pd ? 'pd' : s ? 'yl' : 'c-' + col}" data-tkh-d="${day}" aria-pressed="${s}" title="${i} — ${esc(pd ? 'salary mil gayi' : nm)}"><i>${i}</i><small>${pd ? '✓ mili' : s ? (ch === 'H' ? 'aadha' : '✓') : ch === 'H' ? 'aadha' : ''}</small></button>`; }
  return top + `<div class="tkh-g">${g}</div>`;
}
function sumHTML() {
  const m = sums(), side = v => (v > 0 ? 'udhaar' : v < 0 ? 'hum ne dene' : 'barabar'), b1 = m.bal - Math.min(m.cut, m.can);
  return `<div class="tkh-l"><span>${m.ds.length ? `${esc(nDin(m.units))} din × ${rs(m.rate)}<small>${esc(daysTxt(m.ds))}</small>` : 'Upar se din chunein'}</span><b>Rs ${rs(m.base)}</b></div>${ps(S.ex) ? `<div class="tkh-l"><span>Extra (${esc(ymL(S.ym))})</span><b>+ ${rs(ps(S.ex))}</b></div>` : ''}<div class="tkh-l t"><span>Itna paisa bana</span><b>Rs ${rs(m.t)}</b></div>\u0001<div class="tkh-l"><small>Baqaya ${rs(Math.abs(m.bal))} ${side(m.bal)} → <b>${rs(Math.abs(b1))}</b></small>${m.err ? `<em>${esc(m.err)}</em>` : ''}</div><div class="tkh-l c"><span>Haath mein dena</span><b>Rs ${rs(m.err ? 0 : m.cash)}</b></div>${S.msg ? `<p class="tkh-m${S.bad ? ' bad' : ''}">${esc(S.msg)}</p>` : ''}`;
}
// ✂️ chip (upar wale card mein) + dabane par usi ke neeche likhne ka khana
function kHTML(d) {
  const k = kOf(d);
  if (S.kv === null) return `<button type="button" class="tkh-c tkh-k${k ? ' has' : ''}" data-tkh="k">✂️ Har dafa kaatna${k ? `: <b>Rs ${rs(k)}</b> ✏️` : ' ＋'}</button>`;
  return `<div class="tkh-kb"><label class="tkh-f">✂️ Har dafa kaatna<input type="text" inputmode="numeric" data-tkh-in="kv" value="${esc(S.kv)}" placeholder="Rs"></label>${S.kb ? '<b>⏳</b>' : `<button type="button" class="tkh-c is-in" data-tkh="ksave">✓ Save</button>${k ? '<button type="button" class="tkh-c rd" data-tkh="kdel">Hatao</button>' : ''}<button type="button" class="tkh-c" data-tkh="kx" aria-label="Rehne do">✕</button>`}<small>Yeh raqam har tankhwah mein udhaar se khud kategi</small></div>`;
}
function kNote(m) {   // 'Udhaar mein kaato' ke neeche ek chhoti line
  if (!m.k) return '';
  if (S.cutT) return ps(S.cut) === m.k ? '✂️ har dafa wali raqam' : `Sirf is dafa badla <button type="button" class="tkh-c" data-tkh="kre">↺ ${rs(m.k)}</button>`;
  if (m.bal < 100) return `✂️ har dafa Rs ${rs(m.k)} — magar is ka udhaar nahi, kuch nahi katega`;
  if (!m.t) return `✂️ din chunte hi Rs ${rs(m.k)} khud kat jayega`;
  return m.cut < m.k ? `✂️ har dafa Rs ${rs(m.k)} — is dafa Rs ${rs(m.cut)} (${m.can < m.t ? 'udhaar' : 'salary'} itni hi hai)` : '✂️ har dafa wali raqam — khud kati';
}
async function kSave(v) {
  const code = S.code, x = ps(v), was = kOf(doc()); if (S.kb) return;
  if (x === was) { S.kv = null; paint(); return; }
  S.kb = true; paint();
  try {
    let t = 0; await Promise.race([C.cloud.hzPayCut(code, x), new Promise((_, no) => { t = setTimeout(() => no(Error('Internet sust hai — raqam line mein hai, net aate hi lag jayegi')), 12000); })]); clearTimeout(t);
    C.notice(x ? `✅ Har dafa Rs ${rs(x)} kata karega` : '✅ Har dafa kaatna band');
  } catch (e) { C.notice('✕ ' + (/permission/i.test(String(e?.message || e)) ? 'Save nahi hua — naye rules lag rahe hain (5 min baad dobara)' : e?.message || e)); }
  if (S.code === code) { S.kv = null; S.kb = false; S.msg = ''; paint(); }
}
function paintSum() { const d = dlg(); if (!d) return; const m0 = sums(), ci = d.querySelector('[data-tkh-in="cut"]'), kn = d.querySelector('[data-tkh-kn]'); if (ci && ci !== document.activeElement) ci.value = cutTxt(m0); if (kn) kn.innerHTML = kNote(m0); const [a, b] = sumHTML().split('\u0001'), A = d.querySelector('[data-tkh-s1]'), B = d.querySelector('[data-tkh-s2]'); if (A) A.innerHTML = a; if (B) B.innerHTML = b; const g = d.querySelector('[data-tkh="go"]'); if (g) { g.disabled = !!S.busy; g.textContent = S.busy === 'go' ? '⏳ Ho raha hai…' : '💰 Salary di + 🖨 print'; } }
function histHTML() {
  const L = live(doc()); if (!L.length) return '<p class="tkh-e">Abhi tak koi salary nahi di</p>';
  return L.map(r => { const st = check(r), op = S.open === r.id, bz = S.busy === r.id; return `<div class="tkh-h${st ? ' bad' : ''}"><button type="button" class="tkh-hb" data-tkh-row="${esc(r.id)}"><span><b>${esc(when(r.at))}</b><small>${esc(nDin(r.n))} din${r.ds && r.ds.length ? ' · ' + esc(daysShort(r.ds)) : ''}${r.by ? ' · ' + esc(r.by) : ''}</small></span><span class="v"><b>Rs ${rs(r.t)}</b><small>cash ${rs(r.cash)}${r.cut ? ` · kata ${rs(r.cut)}` : ''}</small></span></button>${st ? `<p class="tkh-m bad">⚠️ ${esc(st)}</p>` : ''}${op || st ? `<div class="tkh-row"><small class="tkh-dd">${esc(daysTxt(r.ds))} × ${rs(r.r)}${r.ex ? ` + extra ${rs(r.ex)}` : ''}</small>${bz ? '<b>⏳</b>' : `${st ? `<button type="button" class="tkh-c is-in" data-tkh-redo="${esc(r.id)}">▶ Poora karo</button>` : ''}<button type="button" class="tkh-c" data-tkh-pr="${esc(r.id)}">🖨 Print</button><button type="button" class="tkh-c" data-tkh-pdf="${esc(r.id)}">📄 PDF</button>${C.owner() ? `<button type="button" class="tkh-c rd" data-tkh-un="${esc(r.id)}">↩ Wapas</button>` : ''}`}</div>` : ''}</div>`; }).join('');
}
function html() {
  const p = C.party(S.pid) || {}, o = PV[S.code] || {}, d = o.d, hd = `<div class="sld-hd"><button type="button" class="cl" data-tkh="back" aria-label="Wapas">‹</button><div class="sld-ti"><b>💰 ${esc(p.name || '')}</b><small>${S.view === 'h' ? 'Pehle di hui salaries' : `Tankhwah · code ${esc(S.code)}`}</small></div><button type="button" class="cl${S.menu ? ' is-in' : ''}" data-tkh="menu" aria-label="Aur">⋮</button></div>${S.menu ? `<div class="tkh-menu"><button type="button" class="tkh-c" data-tkh="hist">🧾 ${S.view === 'h' ? 'Nayi salary' : `Pehle di hui (${live(d).length})`}</button><button type="button" class="tkh-c" data-tkh="pdfall">📄 Sab ka PDF</button></div>` : ''}`;
  if (o.err) return hd + `<p class="tkh-e">⚠️ ${esc(o.err)}</p>`; if (!d) return hd + '<p class="tkh-e">⏳ Khul raha hai…</p>';
  if (S.view === 'h') return hd + `<div class="tkh-b">${histHTML()}</div>`;
  const xs = exMonth(d, S.ym);
  return hd + `<div class="tkh-b"><div class="tkh-card"><div class="tkh-row"><label class="tkh-f">Rate / din<input type="text" inputmode="numeric" data-tkh-in="rate" value="${esc(S.rate !== null ? S.rate : d.r ? Math.round(d.r / 100) : '')}" placeholder="Rs"><i data-tkh-rs></i></label><label class="tkh-f">Extra<input type="text" inputmode="numeric" data-tkh-in="ex" value="${esc(S.ex)}" placeholder="Rs"></label>${xs ? `<small class="tkh-xs">${esc(ymL(S.ym))}: extra ${rs(xs)} de chuke</small>` : ''}${kHTML(d)}</div></div>
    <div class="tkh-card">${calHTML()}</div><div class="tkh-card"><div data-tkh-s1></div><label class="tkh-l"><span>Udhaar mein kaato</span><input type="text" inputmode="numeric" data-tkh-in="cut" value="${esc(cutTxt(sums()))}" placeholder="0"></label><div class="tkh-kn" data-tkh-kn></div><div data-tkh-s2></div></div></div><div class="tkh-ft"><button type="button" class="tkh-go" data-tkh="go">💰 Salary di + 🖨 print</button></div>`;
}
function paint() {
  const d = dlg(); if (!d) return; const ae = document.activeElement, k = ae?.closest?.('#tkhDlg') ? ae.dataset.tkhIn : '', at = k ? ae.selectionStart : 0, sc = d.querySelector('.tkh-b'), y = sc ? sc.scrollTop : 0;
  d.innerHTML = html(); paintSum(); const s2 = d.querySelector('.tkh-b'); if (s2) s2.scrollTop = y;
  if (k) { const i = d.querySelector(`[data-tkh-in="${k}"]`); if (i) { i.focus(); try { i.setSelectionRange(at, at); } catch {} } }
}
function pick(k) {
  S.sel.clear(); S.msg = ''; if (S.pre === k) { S.pre = ''; return; } S.pre = k;
  const td = C.today(), paid = paidMap(doc()), add = d => { if (d <= td && payable(markOf(d)) && !paid.has(d)) S.sel.add(d); };
  if (k === 'd') { S.ym = td.slice(0, 7); add(td); }
  else if (k === 'w') { S.ym = td.slice(0, 7); const a = new Date(td + 'T12:00:00'); a.setDate(a.getDate() - (a.getDay() + 6) % 7); for (let i = 0; i < 7; i++) { add(dk(a)); a.setDate(a.getDate() + 1); } }
  else for (let i = 1; i <= 31; i++) add(`${S.ym}-${p2(i)}`);
  if (!S.sel.size) { S.msg = 'Is mein koi baqi din nahi (salary mil chuki ya hazri nahi)'; S.bad = false; }
}
function tapDay(day) {
  const r = paidMap(doc()).get(day); S.msg = ''; S.bad = false;
  if (r) { S.msg = `${dm(day)} ki salary ${when(r.at)} ko mil chuki hai`; return; }
  if (S.sel.has(day)) { S.sel.delete(day); S.pre = ''; return; }
  const ch = markOf(day); if (!payable(ch)) { S.bad = true; S.msg = `${dm(day)}: ${day > C.today() ? 'aane wala din' : (Z.MARK[ch] || ['hazri nahi'])[0] || 'hazri nahi'} — khate ke calendar se pehle hazri lagayein`; return; }
  S.sel.add(day); S.pre = '';
}
let rT = 0;
async function rateSave() {
  clearTimeout(rT); if (S.rate === null) return; const v = ps(S.rate), was = S.rate, i = dlg()?.querySelector('[data-tkh-rs]'); if (v === (Number((doc() || {}).r) || 0)) { S.rate = null; return; }
  if (i) i.textContent = '⏳';
  try { await C.cloud.hzPayRate(S.code, v); if (S.rate === was) S.rate = null; const j = dlg()?.querySelector('[data-tkh-rs]'); if (j) j.textContent = '✓'; }
  catch (e) { if (S.rate === was) S.rate = null; S.bad = true; S.msg = '✕ Rate save nahi hua: ' + (/permission/i.test(String(e?.message || e)) ? 'ijazat nahi (naye rules — 5 min baad)' : e?.message || e); paint(); return; }
  paintSum();
}
// andar ka khula hissa (✂️ khana / ⋮ / pehle di hui) = back ek qadam
const inner = () => S.kv !== null || S.menu || !!S.view;
function stepIn() { if (S.kv !== null) S.kv = null; else if (S.menu) S.menu = false; else S.view = ''; paint(); }
export function setup(ctx, hz) {
  C = ctx; Z = hz; if (setup.on) return; setup.on = true;
  Z.onData(() => { if (dlg()?.open) paint(); });
  document.addEventListener('click', e => {
    const o = e.target.closest?.('[data-tkh-open]'); if (o) { e.preventDefault(); C.openFor(Number(o.dataset.tkhOpen)); return; }
    const t = e.target.closest?.('#tkhDlg button'); if (!t || t.disabled) return; const d = t.dataset; e.preventDefault();
    if (d.tkh === 'back') { window.ntTkhClose(); return; }
    if (d.tkh === 'menu') { S.menu = !S.menu; paint(); return; }
    if (d.tkh === 'hist') { S.view = S.view === 'h' ? '' : 'h'; S.menu = false; paint(); return; }
    if (d.tkh === 'pdfall') { const L = live(doc()); if (!L.length) { C.notice('Abhi koi salary nahi'); return; } pdf(L); return; }
    if (d.tkh === 'prev' || d.tkh === 'next') { const n = Z.ymAdd(S.ym, d.tkh === 'prev' ? -1 : 1); if (n > Z.ymNow()) return; S.ym = n; S.pre = ''; S.msg = ''; paint(); return; }
    if (d.tkh === 'go') { void give(); return; }
    if (S.busy) return;
    if (d.tkh === 'k') { const k = kOf(doc()); S.kv = k ? String(Math.round(k / 100)) : ''; paint(); const i = dlg()?.querySelector('[data-tkh-in="kv"]'); if (i) { i.focus(); i.select(); } return; }
    if (d.tkh === 'kx') { S.kv = null; paint(); return; }
    if (d.tkh === 'ksave') { if (S.kv !== null) void kSave(S.kv); return; }
    if (d.tkh === 'kdel') { void kSave(''); return; }
    if (d.tkh === 'kre') { S.cutT = false; S.cut = ''; paint(); return; }
    if (d.tkhPre) { pick(d.tkhPre); paint(); return; }
    if (d.tkhD) { tapDay(d.tkhD); paint(); return; }
    if (d.tkhRow) { S.open = S.open === d.tkhRow ? '' : d.tkhRow; paint(); return; }
    const g = id => live(doc()).find(x => x.id === id);
    if (d.tkhRedo) { void redo(d.tkhRedo); return; } if (d.tkhUn) { void undo(d.tkhUn); return; }
    if (d.tkhPr) { const r = g(d.tkhPr); if (r) void print(r); return; } if (d.tkhPdf) { const r = g(d.tkhPdf); if (r) pdf([r]); }
  });
  document.addEventListener('input', e => { const i = e.target?.closest?.('#tkhDlg [data-tkh-in]'); if (!i) return; const v = String(i.value || '').replace(/[^\d]/g, '').slice(0, 8); if (v !== i.value) i.value = v; S.msg = ''; S[i.dataset.tkhIn] = v; if (i.dataset.tkhIn === 'kv') return; if (i.dataset.tkhIn === 'cut') S.cutT = true; if (i.dataset.tkhIn === 'rate') { clearTimeout(rT); rT = setTimeout(rateSave, 900); } else paintSum(); });
  document.addEventListener('focusout', e => { if (e.target?.matches?.('#tkhDlg [data-tkh-in="rate"]')) void rateSave(); });
  document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target?.matches?.('#tkhDlg [data-tkh-in="kv"]')) { e.preventDefault(); if (S.kv !== null) void kSave(S.kv); } });
  window.ntTkhClose = () => { const d = dlg(); if (!d || !d.open) return false; if (inner()) { stepIn(); return true; } void rateSave(); d.close(); return true; };
}
function pdf(L) { const p = C.party(S.pid) || {}, code = S.code; S.menu = false; S.view = ''; dlg()?.close(); C.pdf(pdfHTML(L, p.name || '', code), 'Salary ' + (p.name || code)); }
export function open(code, pid) {
  if (!C) return; if (S.code !== code) { S.ex = ''; S.sel.clear(); }
  Object.assign(S, { cut: '', cutT: false, kv: null, kb: false, code: Number(code), pid, ym: Z.ymNow(), pre: '', menu: false, view: '', rate: null, msg: '', open: '' }); S.sel.clear();
  let d = dlg(); if (!d) { d = document.createElement('dialog'); d.id = 'tkhDlg'; d.className = 'sld-dlg tkh-dlg'; document.body.appendChild(d);
    d.addEventListener('cancel', e => { if (inner()) { e.preventDefault(); stepIn(); } });
    d.addEventListener('close', () => { if (d.open) return; if (inner()) { stepIn(); try { d.showModal(); } catch {} } else void rateSave(); }); }
  watch(code); mon(S.ym); paint(); if (!d.open) d.showModal();
}
export const _t = { sums: () => sums(), kSave: v => kSave(v), S, PV, pick, tapDay, give: () => give(), redo, undo, finish: r => finish(r) };
