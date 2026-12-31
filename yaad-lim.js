// yaad-lim.js v1.1 (2026-12-20: ek-click limit mein mulazim ke khate bhi) · v1.0 (2026-12-16) — 🔔 YAAD + 🔒 UDHAAR LIMIT (sirf malik)
// Malik: "khate par chip — dabane se phone ki reminder list mein amount + party ka naam, aur PC ki taraf se SMS · last kab aaya, number, naam"
//   + "dono ko SMS jaye" (party + malik) · "sab khaton par aik click mein un ke baqaye par limit — us se zyada baqaya na krwa sakein, parchi na bane"
//   + preview OK · 0 / dena wale khate chhor do.
// 🔔 Yaad: phone reminder = WAHI MacroDroid webhook nt_rem?rmA= (Falcon wala device link, blueAccess/gaariFxCfg.wh — awaz.js jaisa)
//          WhatsApp = blueAccess/yaadSend {id, at, to:[{n, p, t}]} -> PC wa-out v1.61 -> waOut yd-<id>-<i> (gahak = gahak ki line: faasla + din ki hadd WAHI) -> haal blueAccess/yaadSent.
//          Paigham SIRF "Bhejo" dabane par — khud kabhi nahi.
// 🔒 Limit: party.ul (PAISA) — cloud.setPartyLimits (writeBatch, sirf ul / ulAt). Khaas khate (whole sale, cash, closing, galla, counter) ek-click mein nahi.
// AI nahi.
let D = null;
export const VER = '1.1';
export function ydSetup(d) { D = d; }
const SPECIAL = /whole\s*sale|cash|closing|cloing|galla|counter|walk\s*-?in/i;
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const dmy = s => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(s || '')); return m ? Number(m[3]) + ' ' + MON[Number(m[2]) - 1] + (m[1] !== String(D.today()).slice(0, 4) ? ' ' + m[1] : '') : ''; };
const days = s => { const a = Date.parse(String(s || '').slice(0, 10)), b = Date.parse(String(D.today()).slice(0, 10)); return a && b ? Math.max(0, Math.round((b - a) / 864e5)) : null; };
const rs = n => D.money(n).replace('Rs ', '');
const tms = e => typeof e?.createdAt === 'number' ? e.createdAt : (e?.createdAt?.toMillis?.() || (Number(e?.createdAt?.seconds) || 0) * 1000 || Number(e?.updatedAt) || 0);

function lastOf(pid) {
  let best = null, bk = '';
  for (const e of D.entries() || []) {
    if (!e || e.deleted || e.partyId !== pid || !e.date) continue;
    const k = String(e.date) + '|' + String(tms(e)).padStart(15, '0');
    if (!best || k > bk) { best = e; bk = k; }
  }
  return best;
}

function texts(p) {
  const b = Math.round(Number(D.balance(p)) || 0), n = D.dsNum(p), ul = D.ulOf(p), le = lastOf(p.id);
  const ago = le ? days(le.date) : null, leT = le ? `${dmy(le.date)}${ago != null ? ' (' + (ago === 0 ? 'aaj' : ago + ' din pehle') + ')' : ''} · ${D.money(le.amount)}` : 'koi entry nahi';
  const nm = String(p.name || '').trim();
  const rem = (`🔔 ${nm} · Rs ${rs(b)} lena · ${n ? n.cp : 'number nahi'} · aakhri ${le ? dmy(le.date) + (ago != null ? ' (' + ago + ' din)' : '') : '—'}${ul ? ' · limit ' + rs(ul) : ''}`).slice(0, 200);
  const party = `Assalam o Alaikum ${nm} sahib,\nNoor Traders ki taraf se yaad-dihani — aap ka baqaya *${D.money(b)}* hai${le ? ' (aakhri len-den ' + dmy(le.date) + ')' : ''}.\nMeharbani kar ke jald ada kar dein. Shukriya 🙏\n\nالسلام علیکم — نور ٹریڈرز: آپ کا بقایا ${D.money(b)} ہے۔ مہربانی کر کے جلد ادا کر دیں۔ شکریہ`;
  const malik = `🔔 *Yaad-dihani:* ${nm}\nBaqaya: ${D.money(b)} (lena)${ul ? '\nLimit: ' + D.money(ul) + (b > ul + 50 ? ' — ⚠️ ' + D.money(b - ul) + ' zyada' : '') : ''}\n📞 ${n ? n.cp : 'number nahi'}\nAakhri entry: ${leT}`;
  return { b, n, ul, le, leT, rem, party, malik };
}

let W = null, wUn = null, wTo = 0;
function stPaint() {
  const el = document.querySelector('#dialogBody [data-yd-st]'); if (!el || !W) return;
  const r = (W.doc && W.doc.id === W.id && W.doc.r) || {}, L = [];
  if (W.rem) L.push(W.rem);
  W.to.forEach((a, i) => {
    const x = r[i], who = a.p === 'malik' ? 'Aap ko' : 'Party ko';
    L.push(x ? (x.st === 'sent' ? `✅ ${who} WhatsApp chala gaya` : `✕ ${who} nahi gaya — ${x.why || x.st}`) : W.doc && W.doc.id === W.id ? `⏳ ${who} — PC ki line mein${a.p === 'malik' ? '' : ' (gahak ka faasla)'}` : Date.now() - W.at > 60000 ? `⚠️ ${who} — PC ne abhi nahi liya (PC / internet on hai?)` : `⏳ ${who} — PC ko bheja…`);
  });
  el.innerHTML = L.map(t => `<div>${D.esc(t)}</div>`).join('');
}
function watch(id, to, rem) {
  try { wUn?.(); } catch {} clearTimeout(wTo);
  W = { id, to, rem, at: Date.now(), doc: null };
  if (to.length) wUn = D.cloud.listenYaadSent(d => { if (W) { W.doc = d || null; stPaint(); } });
  const tick = () => { stPaint(); if (W && Date.now() - W.at < 5 * 60000 && document.querySelector('#dialogBody [data-yd-st]')) wTo = setTimeout(tick, 5000); else { try { wUn?.(); } catch {} wUn = null; } };
  tick();
}

async function remSend(t) {
  const C = (await D.cloud.getFxCfg?.()) || {}, m = String(C.wh || '').trim().match(/^(https:\/\/trigger\.macrodroid\.com\/[A-Za-z0-9_-]{6,})\//);
  if (!m) throw Error('Phone ka webhook link nahi mila — Gaari → ⚙️ Falcon setup mein MacroDroid ka link lagayein');
  await fetch(m[1] + '/nt_rem?rmA=' + encodeURIComponent(t) + '&t=' + Date.now(), { method: 'GET', mode: 'no-cors', cache: 'no-store' });
}

export function ydOpen(pid) {
  if (!D || !D.owner()) return;
  const p = D.party(pid); if (!p) return;
  const T = texts(p);
  if (T.b < 100) { D.notice('Is khate ka baqaya lena nahi — yaad-dihani ki zaroorat nahi'); return; }
  const id = 'yd' + Date.now().toString(36);
  D.modal('🔔 Yaad-dihani', `<div class="yd-root" data-yd-root="${D.esc(id)}">
<div class="yd-pv"><b>${D.esc(p.name)}</b> · <span class="yd-rs">${D.esc(D.money(T.b))} lena</span><small>${D.esc(T.n ? T.n.cp : '📵 number nahi')} · aakhri ${D.esc(T.leT)}${T.ul ? ' · 🔒 limit ' + D.esc(rs(T.ul)) : ''}</small></div>
<label class="yd-ck"><input type="checkbox" data-yd-c="rem" checked> 📲 Phone ki reminder list mein <small>(unlock par nazar aaye)</small></label>
<label class="yd-ck${T.n ? '' : ' off'}"><input type="checkbox" data-yd-c="party"${T.n ? ' checked' : ' disabled'}> 💬 WhatsApp party ko <small>${T.n ? '(Business number se)' : '— khate mein number nahi'}</small></label>
<label class="yd-ck"><input type="checkbox" data-yd-c="malik" checked> 👑 WhatsApp mujhe (malik)</label>
<details class="yd-msg"><summary>Party ko jane wala paigham</summary><pre>${D.esc(T.party)}</pre></details>
<div class="yd-st" data-yd-st></div>
<div class="yd-btns"><button type="button" class="yd-no" data-yd-x="1">Rehne do</button><button type="button" class="yd-go" data-yd-go="${D.esc(p.id)}">📤 Bhejo</button></div></div>`);
}

async function ydGo(btn) {
  const pid = btn.dataset.ydGo, root = btn.closest('[data-yd-root]'), p = D.party(pid); if (!p || !root) return;
  const on = k => !!root.querySelector(`[data-yd-c="${k}"]`)?.checked, T = texts(p), id = root.dataset.ydRoot;
  const to = [];
  if (on('party') && T.n) to.push({ n: p.name, p: T.n.wa, t: T.party });
  if (on('malik')) to.push({ n: 'Malik', p: 'malik', t: T.malik + (to.length ? '\n(Party ko bhi paigham bheja)' : '') });
  if (!on('rem') && !to.length) { D.notice('Kuch bhi tick nahi'); return; }
  btn.disabled = true; btn.textContent = '⏳ Bhej rahe…';
  let rem = '';
  if (on('rem')) { try { await remSend(T.rem); rem = '📲 Phone ki reminder list mein bheja (agle unlock par)'; } catch (e) { rem = '✕ Phone reminder nahi gaya — ' + (e?.message || e); } }
  if (to.length) { try { await D.cloud.yaadSend(id, to); } catch (e) { btn.disabled = false; btn.textContent = '📤 Dobara bhejo'; rem += (rem ? '\n' : '') + '✕ WhatsApp nahi gaya — ' + (e?.message || e); watch(id, [], rem); return; } }
  btn.textContent = '✅ Bhej diya'; root.querySelectorAll('[data-yd-c]').forEach(x => { x.disabled = true; });
  const xb = root.querySelector('[data-yd-x]'); if (xb) xb.textContent = 'Band karein';
  watch(id, to, rem);
}
document.addEventListener('click', e => {
  const b = e.target.closest?.('#dialogBody [data-yd-go],#dialogBody [data-yd-x]'); if (!b || !D) return;
  e.preventDefault(); e.stopPropagation();
  if (b.dataset.ydX) { D.closeDlg(); return; }
  ydGo(b).catch(er => D.error(er));
}, true);

// ---------- 🔒 UDHAAR LIMIT ----------
export async function ulEdit(pid) {
  if (!D || !D.owner()) return;
  const p = D.party(pid); if (!p) return;
  const b = Math.round(Number(D.balance(p)) || 0), ul = D.ulOf(p);
  const v = prompt(`🔒 ${p.name} — udhaar limit (Rs)\nAbhi baqaya ${D.money(b)}${b < 0 ? ' (dena)' : ''}${ul ? '\nAbhi limit ' + D.money(ul) : ''}\n\nKhali ya 0 = limit hatao`, ul ? String(Math.round(ul / 100)) : (b > 0 ? String(Math.round(b / 100)) : ''));
  if (v === null) return;
  const n = Number(String(v).replace(/[,\s]/g, '').replace(/^rs\.?/i, ''));
  if (String(v).trim() && !(n >= 0)) { D.notice('Raqam samajh nahi aayi — sirf hindse likhein'); return; }
  const paisa = Math.round((n || 0) * 100);
  try {
    await D.cloud.setPartyLimits([{ id: p.id, ul: paisa }]);
    D.notice(paisa > 0 ? `🔒 ${p.name}: limit ${D.money(paisa)}` : `🔓 ${p.name}: limit hata di`);
  } catch (e) { D.error(e); }
}

export async function ulAll(btn) {
  if (!D || !D.owner()) return;
  const all = D.parties().filter(p => D.kTab(p) && D.ulKind(p) && p.active !== false);
  const sp = all.filter(p => SPECIAL.test(String(p.name || '')));
  const L = [], z = [];
  let sum = 0, has = 0;   // v2.616.0: jis par limit pehle se hai (haath se lagi) us ko nahi chherna
  for (const p of all) {
    if (SPECIAL.test(String(p.name || ''))) continue;
    if (D.ulOf(p) > 0) { has++; continue; }
    const b = Math.round(Number(D.balance(p)) || 0);
    if (b >= 100) { L.push({ id: p.id, ul: b }); sum += b; } else z.push(p);
  }
  if (!L.length) { D.notice(has ? 'Baqaye wale sab khaton par limit pehle se hai (' + has + ')' : 'Kisi customer / mulazim ka baqaya lena nahi — limit lagane ko kuch nahi'); return; }
  const mz = L.filter(x => D.party(x.id)?.hzc).length;
  const msg = `🔒 Sab customers aur mulazimon ki udhaar limit = un ka abhi ka baqaya\n\nLagegi: ${L.length} khate (kul ${D.money(sum)})${mz ? ' — in mein ' + mz + ' mulazim ke' : ''}${has ? '\nPehle se limit wale: ' + has + ' (un ki limit wahi rahegi)' : ''}\nChhode: ${z.length} (baqaya 0 / dena)${sp.length ? '\nKhaas khate nahi: ' + sp.slice(0, 6).map(p => p.name).join(', ') + (sp.length > 6 ? ' +' + (sp.length - 6) : '') : ''}\n\nIs ke baad:\n• baqaya limit se barhe = mulazim ki entry rukegi (📲 malik se ijazat)\n• POS mein barhe = aap ko foran WhatsApp\n• Voucher posting par aise udhaar bill ⏸\n\n↩ Ghalti ho to neeche 9 second ka ↩ Wapas.`;
  if (!confirm(msg)) return;
  const t0 = btn ? btn.textContent : ''; if (btn) { btn.disabled = true; btn.textContent = '⏳ Limit lag rahi…'; }
  try {
    await D.cloud.setPartyLimits(L);
    D.render();
    D.undo(`🔒 ${L.length} khaton par limit lag gayi (kul ${D.money(sum)})`, async () => { await D.cloud.setPartyLimits(L.map(x => ({ id: x.id, ul: 0 }))); D.render(); });
  } catch (e) { if (btn && btn.isConnected) { btn.disabled = false; btn.textContent = t0; } D.error(e); }
}

export async function ulNone(btn) {
  if (!D || !D.owner()) return;
  const was = D.parties().filter(p => D.ulOf(p) > 0).map(p => ({ id: p.id, ul: D.ulOf(p) })), L = was.map(x => ({ id: x.id, ul: 0 }));
  if (!L.length) { D.notice('Kisi khate par limit nahi'); return; }
  if (!confirm(`🔓 ${L.length} khaton se udhaar limit hata dein?\n\nKhata / baqaya / POS par koi asar nahi — sirf rok hategi.\n↩ Ghalti ho to neeche 9 second ka ↩ Wapas (wahi purani limit).`)) return;
  const t0 = btn ? btn.textContent : ''; if (btn) { btn.disabled = true; btn.textContent = '⏳ Hata rahe…'; }
  try { await D.cloud.setPartyLimits(L); D.render(); D.undo(`🔓 ${L.length} khaton se limit hat gayi`, async () => { await D.cloud.setPartyLimits(was); D.render(); }); }
  catch (e) { if (btn && btn.isConnected) { btn.disabled = false; btn.textContent = t0; } D.error(e); }
}
