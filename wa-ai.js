// 🤖 WHATSAPP AI (v2.472.0) — malik 9 Dec: "WhatsApp par AI — voice sune, shikayat dekhe, parchi khud print + number, gahak ko paigham ·
//   mera personal number · jawab sirf us ko jis ne pehle likha · bill ka khayal". PC (wa-parchi + pc/wa-ai.js, malik ke apne WhatsApp ka
//   linked device) har gahak ke AAYE 1:1 paigham ko Gemini se pehchanta hai — yahan sirf setting + nateeja + 📣 shikayatein.
//   Setting blueAccess/waAi · nateeja waAiLog (aakhri 80 + aaj ki ginti / tokens) · waAiSk (shikayatein) · ✓ hal waAiDone. Sirf malik.
//   App mein AI nahi (AI PC par, Gemini). Naya rule nahi (blueAccess sirf malik).
let C = null, D = {}, stops = [], V = 'all', OPEN = '', DR = null, SV = { st: '', t: '' }, svT = null;
const PRICE = { in: 1.5, out: 7.5, rs: 280 };   // ANDAZA: Gemini Flash $ fi 10 lakh token (input / output) · Rs fi $
const KI = { parchi: ['🧾', 'Parchi'], shikayat: ['📣', 'Shikayat'], sawal: ['❓', 'Sawal'], haal: ['📦', 'Order ka haal'], paisa: ['💰', 'Rate / paisa'], aam: ['💬', 'Aam baat'], hadd: ['⛔', 'Hadd'], '': ['⏳', 'AI dekh raha…'] };
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const tms = v => !v ? 0 : typeof v === 'number' ? v : v.toMillis ? v.toMillis() : v.seconds ? v.seconds * 1000 : Number(v) || 0;
const ago = t => { const s = Math.max(0, Math.round((Date.now() - t) / 1000)); return s < 60 ? 'abhi' : s < 3600 ? Math.round(s / 60) + ' min pehle' : s < 86400 ? Math.round(s / 3600) + ' ghante pehle' : Math.round(s / 86400) + ' din pehle'; };
const dayPK = t => new Date((t || Date.now()) + 5 * 3600000).toISOString().slice(0, 10);
const tm = t => { if (!t) return ''; const d = new Date(t), hm = d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Karachi' }).toLowerCase(); return dayPK(t) === dayPK() ? hm : d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'Asia/Karachi' }) + ' · ' + hm; };
const ph = p => /^03\d{9}$/.test(String(p || '')) ? p.slice(0, 4) + '-' + p.slice(4) : p ? '+' + p : '';
const intl = p => /^03\d{9}$/.test(String(p || '')) ? '92' + p.slice(1) : String(p || '');
const wkey = w => String(w || '').replace(/[^A-Za-z0-9_-]/g, '').slice(0, 80);
const normPh = x => { let d = String(x || '').replace(/\D/g, ''); if (d.startsWith('00')) d = d.slice(2); if (d.length === 12 && d.startsWith('92')) d = '0' + d.slice(2); else if (d.length === 10 && d.startsWith('3')) d = '0' + d; return /^03\d{9}$/.test(d) || /^[1-9]\d{9,12}$/.test(d) ? d : ''; };
const jp = s => { try { const v = JSON.parse(s || '[]'); return Array.isArray(v) ? v : []; } catch { return []; } };
const cfgOf = d => { d = d || {}; return { on: d.on !== false, im: d.im !== false, pa: d.pa !== false, sk: d.sk !== false, vo: d.vo !== false, jw: d.jw === true, hm: Number(d.hm) || 300, jm: Number(d.jm) || 40, skip: Array.isArray(d.skip) ? d.skip.slice() : [], ilm: String(d.ilm || '') }; };
const root = () => document.querySelector('#dialogBody [data-wxa-root]');
const G = '🤖 WhatsApp AI';

export function waiSetup(c) { C = c; document.addEventListener('click', onClick); }
function unlisten() { for (const f of stops) { try { f?.(); } catch {} } stops = []; }
export function waiOpen(view) {
  if (!C?.owner()) { C?.notice('Sirf malik'); return; }
  unlisten(); D = { cfg: null }; DR = null; OPEN = ''; SV = { st: '', t: '' }; V = view || 'all';
  C.modal('🤖 WhatsApp AI', `<div class="wxa" data-wxa-root="1">${html()}</div>`, true);
  const cl = C.cloud, on = (fn, k) => { if (!cl?.[fn]) return; try { stops.push(cl[fn](d => { if (!root()) return; D[k] = d || {}; paint(k); })); } catch {} };
  on('listenWaAi', 'cfg'); on('listenWaAiLog', 'log'); on('listenWaAiSk', 'sk'); on('listenWaAiDone', 'done'); on('listenWaLink', 'link'); on('listenWaAgentSt', 'ast'); on('listenWaAgent', 'ag');
  try { document.getElementById('dialog')?.addEventListener('close', unlisten, { once: true }); } catch {}
}
function editing() { const a = document.activeElement, r = root(); return !!(r && a && r.contains(a) && /^(TEXTAREA|INPUT)$/.test(a.tagName)); }
function paint(k) {
  const r = root(); if (!r) return;
  if (k === 'cfg' && DR && !SV.st) DR = null;   // server ki nayi setting = draft khatam (save ke beech nahi)
  if (editing()) { const h = r.querySelector('[data-wxa-head]'); if (h) h.innerHTML = headHTML(); if (V !== 'set' && V !== 'md') { const b = r.querySelector('[data-wxa-body]'); if (b) b.innerHTML = bodyHTML(); } return; }
  r.innerHTML = html();
}
const cur = () => DR || cfgOf(D.cfg);
const doneMap = () => (D.done && D.done.m) || {};

function headHTML() {
  const L = D.log || {}, st = L.st && L.st.d === dayPK() ? L.st : { n: 0, j: 0, ti: 0, to: 0 }, c = cur(), lk = D.link || {};
  const rs = Math.round(((Number(st.ti) || 0) * PRICE.in + (Number(st.to) || 0) * PRICE.out) / 1e6 * PRICE.rs);
  const pcAt = tms(L.at), pcOk = pcAt && Date.now() - pcAt < 15 * 60000, linkOk = lk.st === 'open';
  let s, cl = 'ok';
  if (D.cfg === null || D.log === undefined) { s = '⏳ Haal aa raha hai…'; cl = 'w'; }
  else if (!c.on) { s = '⚪ AI BAND hai — ⚙️ Setting se chalu karein'; cl = 'w'; }
  else if (!linkOk) { s = '🔴 Aap ka WhatsApp PC se juda NAHI — WhatsApp Parchi ⚙️ se jorein (AI isi rabte se parhta hai)'; cl = 'bad'; }
  else if (!pcAt) { s = '⏳ PC ne AI abhi shuru nahi kiya — PC update 3–5 min mein khud'; cl = 'w'; }
  else if (!pcOk) { s = '🟡 PC chup — aakhri haal ' + ago(pcAt); cl = 'w'; }
  else s = '🟢 Chal raha · ' + esc(ph(lk.me || L.me || ''));
  const skN = jp(D.sk && D.sk.j).filter(x => !doneMap()[wkey(x.w)]).length;
  return `${V === 'md' ? '' : `<div class="wxa-st ${cl}">${s}</div>
  <div class="wxa-kp"><span title="Aaj AI ko gaye paigham">📥 <b>${Number(st.n) || 0}</b> aaj</span><span>💬 ${c.jw ? '<b>' + (Number(st.j) || 0) + '</b> jawab' : 'Jawab band'}</span><span title="Andaza — Gemini Flash rate">~Rs <b>${rs}</b></span>${skN ? `<span class="bad">📣 <b>${skN}</b> baqi</span>` : ''}</div>`}
  <div class="wxa-vs" data-mn-sheet="1">
    <button type="button" class="wxa-v${V === 'all' ? ' is-in' : ''}" data-wxa-v="all" data-mn="wxa.all" data-mn-i="📜" data-mn-t="Sab paigham" data-mn-s="AI ne jo dekha — aakhri 80" data-mn-g="${G}">📜 Sab</button>
    <button type="button" class="wxa-v${V === 'sk' ? ' is-in' : ''}" data-wxa-v="sk" data-mn="wxa.sk" data-mn-i="📣" data-mn-t="Shikayatein" data-mn-s="Gahak ki shikayatein — ✓ hal" data-mn-g="${G}">📣 Shikayatein${skN ? ' (' + skN + ')' : ''}</button>
    <button type="button" class="wxa-v${V === 'set' ? ' is-in' : ''}" data-wxa-v="set" data-mn="wxa.set" data-mn-i="⚙️" data-mn-t="AI ki setting" data-mn-s="Chalu / band · jawab · hadd · chhoro list · dukan ki maloomat" data-mn-g="${G}">⚙️ Setting</button>
    <button type="button" class="wxa-v${V === 'md' ? ' is-in' : ''}" data-wxa-v="md" data-mn="wxa.md" data-mn-i="🧠" data-mn-t="Madadgar ka dimagh" data-mn-s="':' wala agent — haal · muft Google / Claude key" data-mn-g="${G}">🧠 Madadgar</button>
  </div>`;
}
function html() { return `<div data-wxa-head>${headHTML()}</div><div data-wxa-body>${bodyHTML()}</div>`; }
function bodyHTML() {
  if (V === 'set') return setHTML();
  if (V === 'md') return mdHTML();
  const dm = doneMap();
  if (V === 'sk') {
    const L = jp(D.sk && D.sk.j); if (!L.length) return '<p class="wxa-mut">Abhi koi shikayat nahi. Gahak shikayat bheje to yahan aur aap + Mubeen ke WhatsApp par aayegi.</p>';
    const baqi = L.filter(x => !dm[wkey(x.w)]), hal = L.filter(x => dm[wkey(x.w)]);
    return baqi.map(x => row({ ...x, k: 'shikayat' }, false)).join('') + (hal.length ? `<h4 class="wxa-h">✓ Hal ho gayi (${hal.length})</h4>` + hal.map(x => row({ ...x, k: 'shikayat' }, true)).join('') : '');
  }
  const L = jp(D.log && D.log.j);
  if (!L.length) return `<p class="wxa-mut">Abhi koi paigham nahi aaya. Jab koi gahak aap ke WhatsApp par likhe / tasveer / voice bheje to yahan nazar aayega — AI ne kya samjha aur kya kiya.</p>`;
  return L.map(x => row(x, !!dm[wkey(x.w)])).join('');
}
function row(x, done) {
  const [ic, nm] = KI[x.k] || KI.aam, k = wkey(x.w), op = OPEN === k;
  const who = (x.nm ? esc(x.nm) : '') + (x.ph ? ` <em>${esc(ph(x.ph))}</em>` : '');
  const src = x.src === 'voice' ? '🎙' : x.src === 'img' ? '🖼' : '';
  const l2 = x.e && !x.s ? '✕ ' + esc(x.e) : esc(x.s || x.tx || '…');
  return `<div class="wxa-r k-${esc(x.k || 'w')}${x.e ? ' err' : ''}${done ? ' done' : ''}${op ? ' open' : ''}" data-wxa-o="${k}">
    <div class="wxa-l1"><b>${ic}</b><span class="wxa-who">${who || esc(nm)}</span>${src ? `<i>${src}</i>` : ''}<small>${esc(tm(tms(x.at)))}</small></div>
    <div class="wxa-l2">${done ? '✓ ' : ''}${l2}</div>${op ? detail(x, done) : ''}</div>`;
}
function detail(x, done) {
  const k = wkey(x.w), skip = new Set(cur().skip), out = [];
  if (x.tx) out.push(`<p><b>💬 Paigham:</b> ${esc(x.tx)}</p>`);
  if (x.q) out.push(`<p><b>🎙 Voice mein kaha:</b> ${esc(x.q)}</p>`);
  if (x.l) out.push(`<p><b>📝 List:</b><br>${esc(x.l).replace(/\n/g, '<br>')}</p>`);
  if (x.r) out.push(`<p><b>💬 AI ka jawab:</b> ${esc(x.r)}</p>`);
  if (Array.isArray(x.d) && x.d.length) out.push(`<ul>${x.d.map(d => `<li>${esc(d)}</li>`).join('')}</ul>`);
  if (x.e) out.push(`<p class="bad">✕ ${esc(x.e)}</p>`);
  const b = [];
  if (x.k === 'shikayat') b.push(`<button type="button" class="wxa-b ${done ? '' : 'ok'}" data-wxa-done="${k}" data-on="${done ? 0 : 1}">${done ? '↩ Wapas baqi' : '✓ Hal ho gayi'}</button>`);
  if (x.ph) b.push(`<a class="wxa-b" href="https://wa.me/${esc(intl(x.ph))}" target="_blank" rel="noopener">💬 Chat kholo</a>`);
  if (x.ph && !skip.has(x.ph)) b.push(`<button type="button" class="wxa-b" data-wxa-skip="${esc(x.ph)}">🚫 Is number ko AI se chhoro</button>`);
  else if (x.ph) b.push('<small class="wxa-mut">🚫 chhoro list mein</small>');
  return `<div class="wxa-x">${out.join('')}${b.length ? `<div class="wxa-bs">${b.join('')}</div>` : ''}</div>`;
}
function setHTML() {
  if (D.cfg === null) return '<p class="wxa-mut">⏳ Setting aa rahi hai…</p>';
  const c = cur(), tg = (k, ic, t, s) => `<button type="button" class="wxa-tg${c[k] ? ' is-in' : ''}" data-wxa-tg="${k}"><b>${c[k] ? '☑' : '☐'} ${ic} ${t}</b><small>${s}</small></button>`;
  const ch = (k, v, lbl) => `<button type="button" class="wxa-ch${Number(c[k]) === v ? ' is-in' : ''}" data-wxa-n="${k}" data-v="${v}">${lbl || v}</button>`;
  const sv = SV.st ? `<p class="wxa-sv ${SV.st === '✕' ? 'bad' : SV.st === '✅' ? 'ok' : ''}">${SV.st === '⏳' ? '⏳ Save ho raha…' : SV.st === '✅' ? '✅ Save ho gaya — PC par foran lagta hai' : '✕ ' + esc(SV.t)}</p>` : '';
  return `${sv}<div class="wxa-tgs">
    ${tg('on', '🤖', 'AI chalu', 'Gahak ke AAYE paigham AI dekhe (sirf 1:1 chat — group / status kabhi nahi)')}
    ${tg('im', '🖼', 'Sirf saman ki parchi', 'AI sirf TASVEER dekhe — likha paigham / voice AI ko nahi · tasveer parchi na nikle = kuch nahi (shikayat / jawab bhi nahi). Band = pehle jaisa sab.')}
    ${tg('pa', '🧾', 'Parchi khud print', 'Tasveer = A4 print (gahak ka number upar) · likhi / voice = parchi order · Mubeen + gahak ko paigham (Print auto)')}
    ${c.im ? '<small class="wxa-mut">🖼 Sirf saman ki parchi ON hai — neeche ke 📣 / 🎙 / 💬 abhi nahi chalte.</small>' : ''}
    ${tg('sk', '📣', 'Shikayat ka alert', 'Aap + Mubeen ko WhatsApp (dukan ke number se) + 📣 list')}
    ${tg('vo', '🎙', 'Voice note sunna', 'AI voice sun kar likhai banaye (4 min tak)')}
    ${tg('jw', '💬', 'Jawab — aap ke number se', 'Sirf dukan ki maloomat wale sawal + shikayat ki rasid + 📦 order ka haal (Print auto list se). Rate / stock / udhaar ka jawab KABHI nahi. Pehla hafta BAND rakhein.')}
  </div>
  <h4 class="wxa-h">📥 AI ki roz ki hadd (bill ki hadd)</h4><div class="wxa-chs">${[100, 200, 300, 500, 1000].map(v => ch('hm', v)).join('')}</div>
  <small class="wxa-mut">Hadd ke baad us din paigham AI ko nahi jate. "ok / shukriya / 👍" jaise chhote paigham pehle hi AI ko nahi jate.</small>
  <h4 class="wxa-h">💬 Jawab ki roz ki hadd</h4><div class="wxa-chs">${[20, 40, 80, 150].map(v => ch('jm', v)).join('')}</div>
  <h4 class="wxa-h">🏪 Dukan ki maloomat (AI sirf isi se jawab dega)</h4>
  <textarea id="wxaIlm" class="wxa-ta" rows="4" maxlength="800" placeholder="Jaise: Dukan subah 9 se raat 10 tak khuli · Juma ko bhi · Delivery shehar ke andar · Pata: …">${esc(c.ilm)}</textarea>
  <button type="button" class="wxa-b ok" data-wxa-ilm="1">💾 Maloomat save</button>
  <h4 class="wxa-h">🚫 Chhoro list — in numbers ke paigham AI ko kabhi nahi (ghar wale / dost)</h4>
  <div class="wxa-sks">${c.skip.length ? c.skip.map(p => `<span class="wxa-sk">${esc(ph(p))}<button type="button" data-wxa-unskip="${esc(p)}" aria-label="Hatao">✕</button></span>`).join('') : '<small class="wxa-mut">Khali — Mubeen, mulazim, dukan ka number pehle hi khud chhoot jate hain.</small>'}</div>
  <div class="wxa-add"><input id="wxaAdd" inputmode="tel" placeholder="03xx-xxxxxxx" maxlength="20"><button type="button" class="wxa-b" data-wxa-add="1">➕ Jodo</button></div>
  <small class="wxa-mut">💵 Kharcha (andaza): ek paigham ~1,500 token · roz 300 = ~Rs 200–400. Muft AI key par Google data apne AI ke liye istemal kar sakta hai — paid billing behtar.</small>`;
}
// 🧠 v2.569.0: ":" wale madadgar ka dimagh (pc/wa-dimagh.js) — PC ka haal, ON / band, Claude ki key. Key sirf likhi jati hai (blueAccess/claudePrivate), app wapas nahi parhti — PC aakhri 4 harf batata hai.
let KS = { st: '', t: '' };
function mdHTML() {
  if (D.ast === undefined || D.ag === undefined) return '<p class="wxa-mut">⏳ Haal aa raha hai…</p>';
  const a = D.ast || {}, on = (D.ag || {}).dm !== false, at = tms(a.at), cl = !!a.k4, bad = String(a.last || '');
  let s, c = 'ok';
  if (!on) { s = '⚪ Dimagh BAND — sirf saade sawal chalte hain'; c = 'w'; }
  else if (!at) { s = '⏳ PC ne abhi shuru nahi kiya — PC on ho to 3–5 min'; c = 'w'; }
  else if (cl && a.t && a.t !== 'ok') { s = '🔴 Claude ki key nahi chali: ' + esc(a.t) + ' — tab tak muft Google'; c = 'bad'; }
  else if (cl) s = '🟢 Claude chal raha · key …' + esc(a.k4);
  else { s = '🟢 Muft Google AI chal raha'; }
  const usd = Number(a.usd) || 0, kv = KS.st === '⏳' ? '<p class="wxa-sv">⏳ Key ja rahi hai…</p>' : KS.st === '✕' ? `<p class="wxa-sv bad">✕ ${esc(KS.t)}</p>` : KS.st === '✅' ? `<p class="wxa-sv ok">✅ ${esc(KS.t)}</p>` : '';
  return `<div class="wxa-st ${c}">${s}</div>${on && bad && at ? `<small class="wxa-mut">Aakhri masla: ${esc(bad.slice(0, 120))}</small>` : ''}
  <div class="wxa-kp"><span>💬 is mahine <b>${Number(a.n) || 0}</b> sawal</span>${usd ? `<span>Claude <b>$${usd.toFixed(2)}</b> / $${Number(a.cap) || 40} hadd</span>` : ''}</div>
  <div class="wxa-tgs"><button type="button" class="wxa-tg${on ? ' is-in' : ''}" data-wxa-dm="${on ? 0 : 1}"><b>${on ? '☑' : '☐'} 🧠 Dimagh chalu</b><small>Har ":" wala sawal samjhe aur dukan ka data dekh kar jawab de. SIRF dekhta hai — entry nahi lagata.</small></button></div>
  <h4 class="wxa-h">✍️ Aise poochhein (aap ke WhatsApp par, ":" laga kar)</h4>
  <p class="wxa-mut">: kis kis ne 30 din se paisa nahi diya<br>: pichhle hafte ki sale aur nafa<br>: shafee ghee kitna para hai, kis rate par khareeda<br>: aaj kaun late aaya</p>
  <h4 class="wxa-h">🔑 Claude ki key (marzi ho to)</h4>
  <div class="wxa-add"><input id="wxaCk" type="password" autocomplete="off" placeholder="${cl ? 'lagi hui: …' + esc(a.k4) : 'sk-ant-…'}" maxlength="320"><button type="button" class="wxa-b ok" data-wxa-ck="1">💾 Lagao</button>${cl ? '<button type="button" class="wxa-b" data-wxa-ck="0">✕ Hatao</button>' : ''}</div>${kv}
  <small class="wxa-mut">Key kisi chat mein na bhejein — sirf yahan. Key ho to Claude, warna muft Google. Claude Max / Ultra plan mein har mahine API credit shamil hota hai (claude.ai → Settings → Billing → API credits). Muft Google par khaton ke naam nahi jate, magar raqam jati hai aur rush mein der hoti hai.</small>`;
}
function ckSet(k) {
  KS = { st: '⏳', t: '' }; paint();
  C.cloud.setClaudeKey(k).then(() => { KS = { st: '✅', t: k ? 'Key PC ko gayi — 1 minute mein upar 🟢 / 🔴' : 'Key hata di' }; }).catch(e => { KS = { st: '✕', t: String(e?.message || e).slice(0, 120) }; }).finally(paint);
}
function save(p, quiet) {
  DR = { ...cur(), ...p }; SV = { st: '⏳', t: '' }; paint();
  C.cloud.setWaAi(DR).then(() => { SV = { st: '✅', t: '' }; }).catch(e => { SV = { st: '✕', t: String(e?.message || e).slice(0, 120) }; })
    .finally(() => { paint(); clearTimeout(svT); svT = setTimeout(() => { if (SV.st === '✅') { SV = { st: '', t: '' }; DR = null; paint(); } }, 2500); });
  if (!quiet) C.notice?.('⏳ Setting save…');
}
function onClick(e) {
  const r = root(), t = e.target; if (!r || !t?.closest || !r.contains(t)) return;
  const b = t.closest('[data-wxa-v],[data-wxa-tg],[data-wxa-n],[data-wxa-ilm],[data-wxa-add],[data-wxa-unskip],[data-wxa-skip],[data-wxa-done],[data-wxa-dm],[data-wxa-ck]');
  if (b) {
    const d = b.dataset;
    if (d.wxaV) { V = d.wxaV; OPEN = ''; KS = { st: '', t: '' }; paint(); return; }
    if (d.wxaDm) { const v = d.wxaDm === '1'; D.ag = { ...(D.ag || {}), dm: v }; paint(); C.cloud.setWaAgentDm(v).catch(er => { D.ag = { ...(D.ag || {}), dm: !v }; paint(); C.notice('✕ Save nahi hua: ' + (er?.message || er)); }); return; }
    if (d.wxaCk) { if (d.wxaCk === '0') { if (confirm('Claude ki key hata dein? Phir muft Google AI chalega.')) ckSet(''); return; } const v = (document.getElementById('wxaCk')?.value || '').trim(); if (!v) { C.notice('Pehle key likhein / paste karein'); return; } document.activeElement?.blur?.(); ckSet(v); return; }
    if (d.wxaTg) {
      const k = d.wxaTg, v = !cur()[k];
      if (k === 'jw' && v && !confirm('💬 Jawab ON karein?\n\nAI aap ke apne WhatsApp number se jawab dega — sirf dukan ki maloomat wale sawal + shikayat ki rasid + order ka haal, 6–18 sec ruk kar, "auto jawab" likh kar. Aap ne khud jawab de diya to AI chup.\n\nNumber band hone ka thora khatra hai (WhatsApp ka sarkari raasta nahi).')) return;
      save({ [k]: v }, true); return;
    }
    if (d.wxaN) { save({ [d.wxaN]: Number(d.v) }, true); return; }
    if (d.wxaIlm) { const v = document.getElementById('wxaIlm')?.value || ''; document.activeElement?.blur?.(); save({ ilm: v.trim().slice(0, 800) }); return; }
    if (d.wxaAdd) { const el = document.getElementById('wxaAdd'), p = normPh(el?.value); if (!p) { C.notice('Number ghalat — 03xx-xxxxxxx'); return; } document.activeElement?.blur?.(); save({ skip: [...new Set([...cur().skip, p])] }); return; }
    if (d.wxaUnskip) { save({ skip: cur().skip.filter(x => x !== d.wxaUnskip) }, true); return; }
    if (d.wxaSkip) { if (!confirm(`🚫 ${ph(d.wxaSkip)} ke paigham AI ko kabhi nahi jayenge. Theek?`)) return; save({ skip: [...new Set([...cur().skip, d.wxaSkip])] }); return; }
    if (d.wxaDone) {
      const on = d.on === '1'; D.done = { ...(D.done || {}), m: { ...doneMap() } }; if (on) D.done.m[d.wxaDone] = Date.now(); else delete D.done.m[d.wxaDone]; paint();
      C.cloud.setWaAiDone(d.wxaDone, on).catch(er => C.notice('✕ Save nahi hua: ' + (er?.message || er)));
      return;
    }
    return;
  }
  if (t.closest('a,button,input,textarea')) return;
  const o = t.closest('[data-wxa-o]'); if (o) { OPEN = OPEN === o.dataset.wxaO ? '' : o.dataset.wxaO; paint(); }
}
export const _t = { mdHTML, setD: d => { D = d; }, cfgOf, normPh, wkey, row, detail, headHTML };
