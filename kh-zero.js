// kh-zero.js v1.0 (2026-12-01) — 🧹 KHATA ZERO
// Malik: "har khata ka oper aik small chip · Khata zero · us par click khata zero ho jaiya" + chuna: App + POS dono zero · raqam naye 'Chhoot / Discount' khate mein.
// Tareeqa: WAHI ⇄ transfer (app.js commitAccountTransfer) — khata ↔ 'Chhoot / Discount' (party chhoot:true, posSync:true → PC pos-khata-sync khud POS account banata hai).
//   PC transfer ko khud EK JV banata hai (dono khate POS se jure hon) — naya PC raasta NAHI.
//   Lena (+) = khata → Chhoot · Dena (−) = Chhoot → khata. Transfer = Daily Sale / galla mein nahi (dailyIncluded false).
//   ↩ = wohi transfer delete (PC POS voucher bhi hatata hai). Sirf malik. AI nahi.
let D = null;
export const VER = '1.0';
export const KZ_NOTE = '🧹 Khata zero';
export const CH_NAME = 'Chhoot / Discount';
export function kzSetup(d) { D = d; }
const nk = s => String(s || '').trim().toLowerCase().replace(/\s+/g, ' ');
export function chhootOf(list) { return (list || []).find(p => p && p.chhoot && !p.deleted) || (list || []).find(p => p && !p.deleted && nk(p.name) === nk(CH_NAME)) || null; }
const sleep = ms => new Promise(r => setTimeout(r, ms));
export async function ensureChhoot() {   // v2.571.0: cash-link.js (🎁 bill ki chhoot) bhi isi khate mein
  const c = chhootOf(D.parties()); if (c) return c.id;
  const band = chhootOf(D.bandParties());
  if (band) throw Error(`"${band.name}" khata BAND hai — pehle Khata → Band khate se chalu karein`);
  const id = crypto.randomUUID();
  await D.save({ id, type: 'party', name: CH_NAME, phone: '', category: '', dasti: false, chhoot: true, posSync: true, opening: 0, asOf: D.today() });
  for (let i = 0; i < 30 && !D.party(id); i++) await sleep(100);   // optimistic copy aane tak (transfer ko dono khate chahiye)
  if (!D.party(id)) throw Error('Chhoot khata ban raha hai — chand second baad dobara dabayein');
  return id;
}
// Is khate ka aakhri 'Khata zero' transfer (↩ ke liye)
export function kzLast(pid, entries) {
  let best = null, bt = -1;
  for (const e of entries || []) {
    if (!e || e.deleted || e.partyId !== pid || !e.transferId || !String(e.note || '').startsWith(KZ_NOTE)) continue;
    const t = typeof e.createdAt === 'number' ? e.createdAt : (e.createdAt?.toMillis?.() || (Number(e.createdAt?.seconds) || 0) * 1000);
    const k = String(e.date || '') + '|' + String(t).padStart(15, '0');
    if (best === null || k >= bt) { best = e; bt = k; }
  }
  return best;
}
export async function kzRun(pid, btn) {
  if (!D || !D.owner()) { D?.notice('Sirf malik'); return; }
  const p = D.party(pid); if (!p) return;
  if (p.chhoot || p.bank || p.kharcha || p.ccd || p.card) { D.notice('Is khate par Khata zero nahi'); return; }
  const b = D.balance(p); if (Math.abs(b) < 100) { D.notice('Khata pehle se zero hai'); return; }
  let r = null; try { r = D.pmRow(p); } catch {}
  let pos = '';
  if (r && r.state === 'none') pos = '\n\n⚠️ Yeh khata POS se nahi juda — sirf app mein zero hoga.';
  else if (r && r.state === 'farq') pos = `\n\n⚠️ POS mein farq ${D.money(Math.abs(r.farq))} hai — POS ka baqaya zero nahi hoga. Pehle ⚖️ POS = App karein.`;
  const side = b > 0 ? 'Lena' : 'Dena';
  if (!confirm(`🧹 "${p.name}" ka khata zero karein?\n\nBaqaya ${D.money(Math.abs(b))} (${side}) "${CH_NAME}" khate mein chala jayega.\nApp + POS dono (ek transfer) · Daily Sale / galla mein nahi.${pos}\n\n↩ Baad mein wapas ho sakta hai.`)) return;
  const old = btn ? btn.textContent : ''; if (btn) { btn.disabled = true; btn.textContent = '⏳ Zero…'; }
  try {
    const ch = await ensureChhoot();
    const nb = D.balance(D.party(pid) || p); if (nb !== b) throw Error('Is dauran baqaya badal gaya (ab ' + D.money(Math.abs(nb)) + (nb < 0 ? ' dena' : ' lena') + ') — dobara dabayein');   // v2.616.0: sawal ke dauran nayi entry aa jaye to purani raqam se zero nahi
    const amt = Math.abs(b), out = b > 0;
    await D.transfer({ id: crypto.randomUUID(), rev: 0, fromPartyId: out ? p.id : ch, toPartyId: out ? ch : p.id, amount: amt, date: D.today(), note: KZ_NOTE, posPending: false, posVoucher: '' });
    D.notice(`✅ ${p.name} zero · ${D.money(amt)} "${CH_NAME}" mein · POS mein PC khud voucher banayega`);
  } catch (e) {
    if (btn && btn.isConnected) { btn.disabled = false; btn.textContent = old; }
    D.error(e);
  }
}
export async function kzUndo(pid, btn) {
  if (!D || !D.owner()) { D?.notice('Sirf malik'); return; }
  const e = kzLast(pid, D.entries()); if (!e) { D.notice('Khata zero wala transfer nahi mila'); return; }
  if (!confirm(`↩ Khata zero wapas karein?\n\n${D.money(e.amount)} ka transfer (${e.date}) hat jayega — app + POS dono se. Baqaya pehle jaisa.`)) return;
  if (btn) { btn.disabled = true; btn.textContent = '⏳'; }
  try {
    const ok = await D.transfer({ id: e.transferId, rev: e.rev, remove: true });
    if (ok) D.notice(ok === 'bg' ? '⏳ Zero wapas bheja — chand second mein' : '↩ Khata zero wapas ho gaya');
  } catch (er) { if (btn && btn.isConnected) { btn.disabled = false; btn.textContent = '↩ Zero wapas'; } D.error(er); }
}
