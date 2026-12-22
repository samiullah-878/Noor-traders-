// 📊 REPORTS MERE NUMBER PAR (v2.239.0) — malik 11 Nov: "kuch reports apne number par chahiye: daily sale ka poora hisaab · larka-wise · profit (dukan ka) ·
//   waqt hum khud tay kar sakein, default 6 pm · click kar ke bhej bhi sakein · ye sab WhatsApp parchi wali screen par".
//   Bhejta shop PC hai (raat-report v1.5 → waOut → dukan ka WhatsApp Business number). App sirf setting (blueAccess/reportConfig) + "Abhi bhejo" (reportNow) + haal (blueAccess/reportWa).
//   Sirf malik. AI nahi. Naya rule nahi.
// 👥 HAZRI (v2.279.0, malik 14 Nov: "NT hazri wali app ko is app ke saath connect karo, larkon ki report WhatsApp par — subah 10, shaam 6, aur jab maangein"):
//   Hazri app ALAG Firebase hai -> "🔗 Hazri app jorein" chaabi (blueAccess/hazriKey) bana kar hazri app ka link (#bk=) kholta hai -> hazri ka server
//   aaj ka khulasa hazriIn mein bhejta hai -> PC raat-report v1.7 WhatsApp par (waH · hzTime · hzNow). Haal blueAccess/hazriWa. AI nahi.
// v2.279.2 (14 Nov, malik ki screenshot: '✕ Report nahi bani: Invalid column name COGS' + screen par ⏳): haal ab PC se — reportWa.run = PC ne kaam utha liya
//   (⏳ bana raha hai, 10 min tak intezar, jhoota '90 s = PC band' nahi) · err / errAt = report nahi bani (wajah yahin bhi) · 90 s mein run na aaye = PC ne uthaya hi nahi.
// 📦 WHOLESALE BILL FORAN (v2.388.0, malik 26 Nov: 'wholesale ke all bills mere number par WhatsApp mein — jaise hi bill bane, tadad · rate · total'): PC pos-sales-dekho v2.18 + ws-wa.js
//   har naye wholesale bill (party 'whole sale') ke items malik ke number par; badla / cancel / hata bhi. Setting waWs (na ho = ON), haal blueAccess/wsWa. AI nahi.
// ↩ MINUS BILL FORAN (v2.553.0, malik 22 Dec: 'minus wala bill bhi mujhe WhatsApp par bhej diya jaye'): PC pos-sales-dekho v2.29 + rt-wa.js — har wapsi / minus line wala bill = tasveer
//   (wapas aayi items + asal bill, wapsi wali laal). Setting waRt (na ho = ON), haal blueAccess/rtWa. Sirf malik ko. AI nahi.
// 🧾 UDHAAR (v2.284.0, malik 15 Nov: 'un ka paigham hamein WhatsApp par rozana subah · 1 month se koi wasooli nahi aati'): PC raat-report v2.0 `udSend` — waU · udDays · udNow, haal reportWa.uAt / uN. Sirf malik ko. AI nahi.
// 📸 HAR GHANTE DAILY SALE KI TASVEER (v2.445.0, malik 6 Dec: 'daily sale wale hisaab ki pic har ek ghanta baad — mere number par PC bheje'): PC raat-report v2.8 `hrSend`
//   hrOn (na ho = ON) · hrFrom / hrTo · hrNow (waOnly 'q'); haal reportWa.hAt / hSame / hImg / hErr. Sirf malik ko. AI nahi.
// 🔕 ROZ KHUD = DEFAULT BAND (v2.550.0, malik 22 Dec: 'jo daily ka SMS aata hai wo band karo — larkon ki hazri wala, reports wala'): reportConfig.rz 1 = ON, na ho = BAND.
//   Band = Daily / Larka / Profit / Hazri / Udhaar / har ghante ki tasveer / shaam ki ginti PDF khud nahi; 'Abhi bhejo' aur WhatsApp 'reports' / 'hazri' pehle jaise. AI nahi.
let hrAsk = 0, tmr4 = null;
const HR_FROM = ['09:00', '10:00', '11:00'], HR_TO = ['19:00', '20:00', '21:00', '22:00'];
let C = null, cfg = null, wa = null, ws = null, rt = null, hz = null, hk = '', stops = [], askAt = 0, hzAsk = 0, udAsk = 0, tmr = null, tmr2 = null, tmr3 = null;
const UD_DAYS = [15, 30, 45, 60, 90];
const HZ_URL = 'https://samiullah-878.github.io/nt-traders-/', HZ_TIMES = ['09:30', '10:00', '10:30', '11:00'];
const newKey = () => { const a = new Uint8Array(24); crypto.getRandomValues(a); return btoa(String.fromCharCode(...a)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ago = t => { const s = Math.max(0, Math.round((Date.now() - t) / 1000)); return s < 60 ? 'abhi' : s < 3600 ? Math.round(s / 60) + ' min pehle' : s < 86400 ? Math.round(s / 3600) + ' ghante pehle' : Math.round(s / 86400) + ' din pehle'; };
const today = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
const t12 = v => { const [h, m] = String(v || '18:00').split(':').map(Number); return `${((h + 11) % 12) + 1}:${String(m || 0).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`; };
const root = () => document.querySelector('#dialogBody [data-rw-root]');
const TIMES = ['17:00', '18:00', '19:00', '20:00', '20:45'];
function unlisten() { for (const f of stops) { try { f?.(); } catch {} } stops = []; clearTimeout(tmr); clearInterval(tmr2); }
function waitTick() { clearInterval(tmr2); tmr2 = setInterval(() => { if (!root()) { clearInterval(tmr2); return; } paint(); const w = wa || {}; if (!askAt || Number(w.at) > askAt || Number(w.errAt) > askAt || Date.now() - askAt > 15 * 60000) clearInterval(tmr2); }, 15000); }
function html() {
  if (cfg === null) return '<p class="gr-empty">⏳ Setting aa rahi hai…</p>';
  const c = cfg || {}, tm = c.reportTime || '18:00', on = (c.rz === 1 || c.rz === true) && c.reportOn !== false && c.waOn !== false;
  const tg = (k, ic, t, s) => `<button type="button" class="rw-tg${c[k] !== false ? ' is-in' : ''}" data-rw-tg="${k}"><b>${c[k] !== false ? '☑' : '☐'} ${ic} ${t}</b><small>${s}</small></button>`;
  const pcAl = Number(c.alive) || 0, pcOk = pcAl && Date.now() - pcAl < 12 * 60000;
  const hzT = c.hzTime || '10:00', hzAt = Number(hz && hz.at) || 0, hzOn = !!hzAt, hzFresh = hzOn && Date.now() - hzAt < 45 * 60000;
  const hzSt = hz === null ? '' : hzOn ? `<p class="rw-st ${hzFresh ? 'ok' : 'wait'}">${hzFresh ? '🟢' : '🟡'} Hazri app ka data: ${esc(ago(hzAt))} · ${Number(hz.n) || 0} larke${hzFresh ? '' : ' — purana hai (PC band tha ya hazri app ka server chup)'}</p>` : '<p class="rw-st wait">⚪ Hazri app abhi juri nahi — neeche "🔗 Hazri app jorein" dabayein (ek dafa).</p>';
  const hzSt2 = hzAsk ? (hz && Number(hz.sent) > hzAsk ? '<p class="rw-st ok">✅ Hazri ki report WhatsApp par bhej di</p>' : Date.now() - hzAsk > 90000 ? '<p class="rw-st bad">✕ Shop PC ka jawab nahi aaya — PC band hai ya internet nahi.</p>' : '<p class="rw-st wait">⏳ Shop PC hazri bhej raha hai… (1 min tak)</p>') : '';
  const udN = Number(c.udDays) || 30, uAt = Number(wa && wa.uAt) || 0;
  const udSt = udAsk ? (uAt > udAsk ? `<p class="rw-st ok">✅ Udhaar report bhej di — ${Number(wa.uN) || 0} khate</p>` : Date.now() - udAsk > 90000 ? '<p class="rw-st bad">✕ Shop PC ka jawab nahi aaya — PC band hai ya internet nahi.</p>' : '<p class="rw-st wait">⏳ Shop PC udhaar ki list bana raha hai… (1 min tak)</p>') : uAt ? `<p class="rw-st ok">✅ Aakhri dafa: ${Number(wa.uN) || 0} khate — ${esc(ago(uAt))}</p>` : '';
  const wsOn = c.waWs !== false, w = ws || {}, wErrAt = Number(w.errAt) || 0, wsAt = Number(w.at) || 0;
  const wsSt = ws === null || !wsOn ? '' : wErrAt > wsAt ? `<p class="rw-st bad">✕ ${esc(String(w.err || '').slice(0, 180))}</p>` : w.day === today() && Number(w.n) ? `<p class="rw-st ok">✅ Aaj ${Number(w.n)} wholesale bill bheje · aakhri #${esc(w.no || '')} — ${esc(ago(wsAt))}</p>` : '<p class="rw-st wait">Aaj abhi koi wholesale bill nahi bheja (naya bill bante hi jayega)</p>';
  const rtOn = c.waRt !== false, rv = rt || {}, rErrAt = Number(rv.errAt) || 0, rAt = Number(rv.at) || 0;
  const rtSt = rt === null || !rtOn ? '' : rErrAt > rAt ? `<p class="rw-st bad">✕ ${esc(String(rv.err || '').slice(0, 180))}</p>` : rv.day === today() && Number(rv.n) ? `<p class="rw-st ok">✅ Aaj ${Number(rv.n)} minus bill bheje · aakhri #${esc(rv.no || '')} — ${esc(ago(rAt))}</p>` : !rv.ver ? '<p class="rw-st wait">⏳ Shop PC par abhi nahi pohancha (PC on ho to 3-5 min)</p>' : '<p class="rw-st wait">Aaj abhi koi minus bill nahi bheja (naya lagte hi jayega)</p>';
  const hrOn = c.hrOn !== false, hrF = c.hrFrom || '10:00', hrT = c.hrTo || '21:00', hAt = Number(wa && wa.hAt) || 0, hErr = String((wa && wa.hErr) || '');
  const hrSt = hrAsk && !(hAt > hrAsk) ? (Date.now() - hrAsk > 90000 ? '<p class="rw-st bad">✕ Shop PC ka jawab nahi aaya — PC band hai ya internet nahi.</p>' : '<p class="rw-st wait">⏳ Shop PC tasveer bana raha hai… (1 min tak)</p>')
    : !hAt ? '' : hErr ? `<p class="rw-st bad">✕ Tasveer nahi gayi: ${esc(hErr.slice(0, 160))}</p>` : wa.hSame ? `<p class="rw-st wait">Aakhri ghante mein kuch nahi badla — tasveer nahi bheji (${esc(ago(hAt))})</p>` : `<p class="rw-st ok">✅ Aakhri ${wa.hPic ? 'PDF + 📷 ' + Number(wa.hPic) + ' bill / samaan ki tasveer' : wa.hImg ? 'tasveer' : 'report (tasveer nahi bani — PDF gayi)'}: ${esc(ago(hAt))}</p>`;   /* v2.466.0: hPic = PDF mein tasveerein */
  let st = '';
  const wAt = Number(wa && wa.at) || 0, wRun = Number(wa && wa.run) || 0, wErr = Number(wa && wa.errAt) || 0;
  if (askAt && !(wAt > askAt)) {
    if (wErr > askAt) st = `<p class="rw-st bad">✕ Report nahi bani: ${esc(String((wa && wa.err) || '').slice(0, 180))}</p>`;
    else if (wRun > askAt) st = Date.now() - wRun > 10 * 60000 ? '<p class="rw-st bad">⚠️ Report bahut der se ban rahi hai — wajah WhatsApp par aayegi. Thori der baad dobara dabayein.</p>' : `<p class="rw-st wait">⏳ Shop PC report bana raha hai… (${Math.max(0, Math.round((Date.now() - wRun) / 1000))} sec) — 1-3 min lagte hain</p>`;
    else st = Date.now() - askAt > 90000 ? '<p class="rw-st bad">✕ Shop PC ne kaam nahi uthaya — PC band hai ya internet nahi. PC on ho to dobara dabayein.</p>' : '<p class="rw-st wait">⏳ Shop PC ko bhej diya… (1 min mein shuru)</p>';
  }
  else if (wAt) st = `<p class="rw-st ok">✅ Aakhri dafa: ${Number(wa.n) || 0} report WhatsApp par bheji — ${esc(ago(Number(wa.at)))}${wa.n ? '' : ' (koi report ON nahi thi / WhatsApp OFF)'}</p>`;
  return `<p class="rw-pc ${pcOk ? 'ok' : 'bad'}">${pcOk ? '🟢 Shop PC zinda' : '🔴 Shop PC chup' + (pcAl ? ' — ' + esc(ago(pcAl)) : '')} · bhejne wala: dukan ka WhatsApp Business number</p>
    <button type="button" class="rw-tg rw-main${on ? ' is-in' : ''}" data-rw-on="1"><b>${on ? '🟢 Roz khud bhejo: ON' : '⚪ Roz khud bhejo: BAND'}</b><small>${on ? 'har roz ' + esc(t12(tm)) + ' par + hazri · udhaar · har ghante tasveer · ginti PDF' : 'neeche ki koi report khud nahi aati — sirf "Abhi bhejo" ya WhatsApp par "reports" se'}</small></button>
    <p class="rw-h">Kaun si reports</p>
    ${tg('waD', '📒', 'Daily Sale ka hisaab', 'sale · wasooli · akhrajat · closing · farq')}${tg('waL', '👦', 'Larka-wise', 'har larke ki sale + bill')}${tg('waP', '💰', 'Profit (dukan)', 'sale · nafa · % · top 5 items')}${tg('waH', '👥', 'Hazri (larke)', 'aaye · late · nahi aaye · bahar · check-out')}${tg('waA', '🤖', 'WhatsApp AI ka khulasa', 'Daily Sale ke saath · aap ke number par parchi · shikayat · rate / paisa · order ka haal')}
    <p class="rw-h">Waqt</p>
    <div class="rw-tm">${TIMES.map(t => `<button type="button" data-rw-tm="${t}" class="${t === tm ? 'is-in' : ''}">${t12(t)}</button>`).join('')}<input type="time" id="rwTime" value="${esc(tm)}" aria-label="Apna waqt"></div>
    <small class="rw-note">Report us waqt TAK ka hisaab hoti hai. Poore din ka chahiye to raat ko "Abhi bhejo" dabayein ya waqt 8:45 pm rakhein (PC 9 baje band hota hai).</small>
    <button type="button" class="rw-go" data-rw-go="1">📤 Abhi bhejo</button>${st}
    <p class="rw-h">📸 Daily Sale ki tasveer — har ghante</p>
    <button type="button" class="rw-tg${hrOn ? ' is-in' : ''}" data-rw-tg="hrOn"><b>${hrOn ? '☑' : '☐'} 📸 Har ghante tasveer</b><small>Sale · Wasooli · Akhrajat · Galle mein hona + list — ${esc(t12(hrF))} se ${esc(t12(hrT))}</small></button>
    <div class="rw-tm"><span class="rw-lb">Se</span>${HR_FROM.map(t => `<button type="button" data-rw-hrf="${t}" class="${t === hrF ? 'is-in' : ''}">${t12(t)}</button>`).join('')}</div>
    <div class="rw-tm"><span class="rw-lb">Tak</span>${HR_TO.map(t => `<button type="button" data-rw-hrt="${t}" class="${t === hrT ? 'is-in' : ''}">${t12(t)}</button>`).join('')}<button type="button" class="is-in" data-rw-hr="1">📸 Abhi bhejo</button></div>${hrSt}
    <small class="rw-note">Har ghante ke shuru mein, sirf aap ke number par. Pichhle ghante mein kuch na badla ho to nahi aati. PC band / hotspot par internet na ho = us ghante ki nahi.</small>
    <p class="rw-h">📦 Wholesale · ↩ Minus bill — foran</p>
    ${tg('waWs', '📦', 'Har wholesale bill WhatsApp par', 'bill bante hi: items · tadad × rate · total · badla / cancel / hata bhi')}${wsSt}
    <small class="rw-note">Sirf aap ke number par (dukan ke Business number se), roz ka koi waqt nahi — bill bante hi 5-10 sec mein. Us paigham par reply mein "print" = thermal parchi.</small>
    ${tg('waRt', '↩', 'Har minus (wapsi) bill WhatsApp par', 'wapas aayi items · asal bill number + items · galle ka asar · badla / cancel bhi')}${rtSt}
    <p class="rw-h">👥 Hazri — subah ki report</p>
    <div class="rw-tm">${HZ_TIMES.map(t => `<button type="button" data-rw-hzt="${t}" class="${t === hzT ? 'is-in' : ''}">${t12(t)}</button>`).join('')}<input type="time" id="rwHz" value="${esc(hzT)}" aria-label="Hazri ka waqt"></div>
    <small class="rw-note">Subah: kaun aaya / late / nahi aaya. Shaam ki poori hazri upar wale waqt par baqi reports ke saath. WhatsApp par "hazri" likhein to usi waqt.</small>
    ${hzSt}
    <div class="rw-tm"><button type="button" class="is-in" data-rw-hz="1">📤 Hazri abhi bhejo</button><button type="button" data-rw-join="1">🔗 Hazri app ${hzOn ? 'dobara jorein' : 'jorein'}</button></div>${hzSt2}
    <p class="rw-h">🧾 Udhaar — subah ki report</p>
    ${tg('waU', '🧾', 'Udhaar report roz subah 10 baje', 'jin se lena hai aur ' + udN + ' din se wasooli nahi aayi')}
    <div class="rw-tm">${UD_DAYS.map(n => `<button type="button" data-rw-udd="${n}" class="${n === udN ? 'is-in' : ''}">${n} din</button>`).join('')}</div>
    <small class="rw-note">Sirf aap ke number par — gahak ko kuch nahi jata. Bari raqam upar, top 20. Us paigham par reply mein "print" = thermal par list.</small>
    <div class="rw-tm"><button type="button" class="is-in" data-rw-ud="1">📤 Udhaar abhi bhejo</button></div>${udSt}`;
}
function paint() { const r = root(); if (!r) return; const a = document.activeElement; if (a && (a.id === 'rwTime' || a.id === 'rwHz')) return; r.innerHTML = html(); }
async function save(patch) { try { cfg = { ...(cfg || {}), ...patch }; paint(); await C.cloud.setReportConfig(patch); } catch (e) { C.notice('Save nahi hua: ' + (e?.message || e)); } }
export function rwSetup(c) {
  C = c;
  document.addEventListener('click', e => {
    const r = root(); if (!r || !r.contains(e.target)) return; const t = e.target.closest('button'); if (!t) return;
    if (t.dataset.rwTg) { save({ [t.dataset.rwTg]: (cfg || {})[t.dataset.rwTg] === false }); return; }
    if (t.dataset.rwOn) { const k = cfg || {}, on = (k.rz === 1 || k.rz === true) && k.reportOn !== false && k.waOn !== false; save(on ? { rz: 0 } : { rz: 1, reportOn: true, waOn: true }); return; }
    if (t.dataset.rwTm) { save({ reportTime: t.dataset.rwTm }); return; }
    if (t.dataset.rwHrf) { save({ hrFrom: t.dataset.rwHrf }); return; }
    if (t.dataset.rwHrt) { save({ hrTo: t.dataset.rwHrt }); return; }
    if (t.dataset.rwHr) { hrAsk = Date.now(); paint(); clearTimeout(tmr4); tmr4 = setTimeout(paint, 92000); C.cloud.setReportConfig({ hrNow: 1, waOn: true }).catch(er => { hrAsk = 0; paint(); C.notice('Nahi gaya: ' + (er?.message || er)); }); return; }
    if (t.dataset.rwUdd) { save({ udDays: Number(t.dataset.rwUdd) }); return; }
    if (t.dataset.rwUd) { udAsk = Date.now(); paint(); clearTimeout(tmr3); tmr3 = setTimeout(paint, 92000); C.cloud.setReportConfig({ udNow: 1, waOn: true }).catch(er => { udAsk = 0; paint(); C.notice('Nahi gaya: ' + (er?.message || er)); }); return; }
    if (t.dataset.rwHzt) { save({ hzTime: t.dataset.rwHzt }); return; }
    if (t.dataset.rwHz) { hzAsk = Date.now(); paint(); clearTimeout(tmr); tmr = setTimeout(paint, 92000); C.cloud.setReportConfig({ hzNow: 1, waOn: true }).catch(er => { hzAsk = 0; paint(); C.notice('Nahi gaya: ' + (er?.message || er)); }); return; }
    if (t.dataset.rwJoin) {
      const k = hk || newKey(), fresh = !hk; hk = k;
      try { const a = document.createElement('a'); a.href = HZ_URL + '#bk=' + k; a.target = '_blank'; a.rel = 'noopener'; document.body.appendChild(a); a.click(); a.remove(); } catch {}
      if (fresh) C.cloud.setHazriKey(k).catch(er => { hk = ''; C.notice('Chaabi save nahi hui: ' + (er?.message || er)); });
      C.notice('Hazri app khul rahi hai — malik login ho to "✅ Blue Khata se jur gaya" aayega. 1-2 minute baad yahan 🟢 dikhega.'); return;
    }
    if (t.dataset.rwGo) { askAt = Date.now(); paint(); waitTick(); C.cloud.setReportConfig({ reportNow: 1, waOn: true }).catch(er => { askAt = 0; paint(); C.notice('Nahi gaya: ' + (er?.message || er)); }); return; }
  });
  document.addEventListener('change', e => { if (e.target?.id === 'rwTime' && /^\d\d:\d\d$/.test(e.target.value)) { const v = e.target.value; e.target.blur(); save({ reportTime: v }); } });
  document.addEventListener('change', e => { if (e.target?.id === 'rwHz' && /^\d\d:\d\d$/.test(e.target.value)) { const v = e.target.value; e.target.blur(); save({ hzTime: v }); } });
}
export function rwOpen() {
  if (!C?.owner()) { C?.notice('Sirf malik'); return; }
  unlisten(); cfg = null; wa = null; ws = null; rt = null; hz = null; hk = ''; askAt = 0; hzAsk = 0; udAsk = 0; hrAsk = 0;
  C.modal('📊 Reports mere number par', `<div class="rw" data-rw-root="1">${html()}</div>`, true);
  const cl = C.cloud;
  try { stops.push(cl.listenReportConfig(d => { if (!root()) return; cfg = d || {}; paint(); })); } catch {}
  try { stops.push(cl.listenReportWa(d => { if (!root()) return; wa = d || {}; paint(); })); } catch {}
  try { if (cl.listenRtWa) stops.push(cl.listenRtWa(d => { if (!root()) return; rt = d || {}; paint(); })); } catch {}
  try { if (cl.listenWsWa) stops.push(cl.listenWsWa(d => { if (!root()) return; ws = d || {}; paint(); })); } catch {}
  try { stops.push(cl.listenHazriWa(d => { if (!root()) return; hz = d || {}; paint(); })); } catch {}
  try { cl.getHazriKey().then(k => { hk = k || ''; }).catch(() => {}); } catch {}
  try { document.getElementById('dialog')?.addEventListener('close', unlisten, { once: true }); } catch {}
}
