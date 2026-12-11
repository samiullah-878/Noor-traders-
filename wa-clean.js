// wa-clean.js v1.0 (app v2.478.0, 11 Dec 2026) — 🧹 WHATSAPP SAAF (sirf malik, ☰)
// v1.1 (app v2.479.0, 11 Dec 2026 12:00): 🩺 PC ki sehat (waSaaf.hl) — link jura magar paigham nahi = laal line + Pin se jorne ka raasta; khali list par bhi.
// v1.2 (app v2.480.0, 11 Dec 2026 13:00, malik: '✅ hat gayi' magar chat phone par wahin + 'Snapchat jaisa — parhte hi hat jaye, calls bhi'):
//   🔑 PC ki chabiyan ka haal (waSaaf.ak) + 🔁 pehle na hati chats (rd) · ✅ sirf jab WhatsApp ne hukum mana (PC wa-saaf v2.2 + wa-keysafe) ·
//   👻 har chat par chip -> blueAccess/waSaafGh {g} (parhte hi PDF + chat hate) · 📞 calls ka haal (cl: PC ne phone se tareeqa seekha ya nahi).
// Malik 11 Dec 01:21: "WhatsApp chat history aur calls PC se delete hon · pehle PC sab data meri Drive mein save kare — PDF, upar naam, neeche chats,
//   reply, tasveerein · wohi banda dobara aaye to usi folder mein · Blue Khata mein screen: sirf WhatsApp chats ke naam (poori chat nahi), checkbox ·
//   hati hui chat wale se dobara jur sakoon" + "Ha, password protected rakhna".
// 🔒 Har dafa code (blueAccess/waSaafLock {gc PBKDF2-SHA256 120k, gs namak} — sirf hash). Khirki band / wapas = phir tala. 5 ghalat = 60 s ruko.
// List = PC ki blueAccess/waSaaf {j: JSON [[key, number, naam, aakhri ms, paigham, media]], ar: hataye hue, op, dr, ed, hs, pd, at, jb} — PAIGHAM KABHI
//   app mein nahi (sirf PC + malik ki Drive). ☐ tick -> '🧹 N hatao' -> blueAccess/waSaafJob {id, ps, st new} -> PC pc/wa-saaf.js: purani chat phone se
//   (azmaish) -> PDF Drive 'Blue Khata Backup › WhatsApp chats › <naam number>' -> WhatsApp 'Delete chat' (phone se bhi). Haal har line par ⏳ / ✅ / ✕.
// 🗂 Hataye hue: kab hataya, kitni dafa, Drive ka folder, 💬 WhatsApp (dobara baat — chat naye se shuru). WhatsApp CALLS PC nahi hata sakta (saaf likha).
// AI nahi.
let A = null, S = null, BAD = 0, UNTIL = 0;
const $ = id => document.getElementById(id);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const msg = e => String(e?.message || e || '').slice(0, 140);
const dlg = () => $('wclDlg');
const pretty = p => /^03\d{9}$/.test(p) ? p.slice(0, 4) + ' ' + p.slice(4) : (/^\d{10,15}$/.test(p) ? '+' + p : '');
const waLink = p => /^03\d{9}$/.test(p) ? 'https://wa.me/92' + p.slice(1) : (/^\d{10,15}$/.test(p) ? 'https://wa.me/' + p : '');
const ago = ms => { if (!ms) return ''; const m = Math.round((Date.now() - ms) / 60000); return m < 1 ? 'abhi' : m < 60 ? m + ' min' : m < 1440 ? Math.round(m / 60) + ' gh' : Math.round(m / 1440) + ' din'; };
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const dt = ms => { if (!ms) return ''; const d = new Date(ms); let h = d.getHours(); const ap = h < 12 ? 'am' : 'pm'; h = h % 12 || 12; return `${d.getDate()} ${MON[d.getMonth()]} ${h}:${String(d.getMinutes()).padStart(2, '0')} ${ap}`; };
const LS = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch { return null; } };
const norm = s => String(s || '').toLowerCase().replace(/[\s\-+]/g, '');

async function hashOf(code, salt) {
  const e = new TextEncoder(), k = await crypto.subtle.importKey('raw', e.encode(String(code)), 'PBKDF2', false, ['deriveBits']);
  const b = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: e.encode('nt-wcl|' + salt), iterations: 120000 }, k, 256);
  return Array.from(new Uint8Array(b), x => x.toString(16).padStart(2, '0')).join('');
}
const pj = (s, d) => { try { const v = JSON.parse(s || ''); return Array.isArray(v) ? v : d; } catch { return d; } };
function data() {
  const D = S?.D || {};
  const chats = pj(D.j, []).map(r => ({ k: String(r[0]), p: String(r[1] || ''), nm: String(r[2] || ''), t: Number(r[3]) || 0, n: Number(r[4]) || 0, md: Number(r[5]) || 0 }));
  const arch = pj(D.ar, []).map(r => ({ k: String(r[0]), p: String(r[1] || ''), nm: String(r[2] || ''), at: Number(r[3]) || 0, c: Number(r[4]) || 1, f: String(r[5] || ''), last: String(r[6] || ''), cur: String(r[7] || ''), st: String(r[8] || ''), gh: Number(r[9]) || 0, cn: Number(r[10]) || 0 }));
  // 👻 v1.2: Snapchat wale hamesha upar (chat abhi khali ho tab bhi — agla paigham bhi parhte hi hatega)
  const G = S?.G || new Set(), have = new Set(chats.map(o => o.k));
  for (const k of G) if (!have.has(k)) { const a = arch.find(x => x.k === k); chats.push({ k, p: a ? a.p : (/^\d/.test(k) ? k : ''), nm: a ? a.nm : '', t: a ? a.at : 0, n: 0, md: 0 }); }
  chats.sort((a, b) => (G.has(b.k) ? 1 : 0) - (G.has(a.k) ? 1 : 0));
  return { chats, arch, archK: new Set(arch.map(a => a.k)) };
}
const jbOf = k => { const jb = S?.D?.jb; return jb && jb.r && jb.r[k] ? jb.r[k] : null; };
const busy = () => { const jb = S?.D?.jb; return !!(jb && jb.st === 'wk') || !!S?.sent; };
const match = (o, q) => !q || norm(o.nm).includes(q) || norm(o.p).includes(q) || norm(pretty(o.p)).includes(q);

const CSS = `
dialog.wcl-dlg{position:fixed;inset:0;width:auto;height:auto;max-width:none;max-height:none;margin:0;border:0;padding:0;background:#f4f7fc;color:#1b2b4b;overflow:hidden}
dialog.wcl-dlg[open]{display:flex;flex-direction:column}
@media (min-width:900px){dialog.wcl-dlg{inset:3% 24%;border-radius:20px;box-shadow:0 24px 60px rgba(10,20,50,.35)}}
dialog.wcl-dlg::backdrop{background:rgba(8,16,40,.5)}
.wcl-hd{display:flex;align-items:center;gap:8px;padding:10px 12px;background:linear-gradient(135deg,#0b5c4f,#075e54);color:#fff;flex:none}
.wcl-hd>div{flex:1 1 auto;min-width:0}.wcl-hd b{font-size:17px}.wcl-hd small{display:block;font-size:12.5px;opacity:.88;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
html body dialog.wcl-dlg button{font-family:inherit}
html body dialog.wcl-dlg .wcl-x{flex:none;width:36px;min-height:36px!important;padding:0!important;border-radius:999px!important;border:1px solid #ffffff55!important;background:#ffffff1f!important;color:#fff!important;font-size:16px}
html body dialog.wcl-dlg .wcl-x.bk{font-size:24px;line-height:1;padding-bottom:3px!important}
.wcl-scroll{flex:1 1 auto;overflow-y:auto;padding:10px;display:grid;grid-template-columns:minmax(0,1fr);gap:6px;align-content:start}
.wcl-sr{position:relative}
html body dialog.wcl-dlg .wcl-in{width:100%;min-height:40px!important;border-radius:999px!important;border:1.5px solid #c9d4e8!important;padding:4px 92px 4px 14px!important;font-size:16px!important;background:#fff!important;color:#1b2b4b!important;box-sizing:border-box}
html body dialog.wcl-dlg .wcl-in.code{padding:4px 14px!important;letter-spacing:4px;text-align:center}
html body dialog.wcl-dlg .wcl-all{position:absolute;right:5px;top:5px;height:30px!important;min-height:30px!important;padding:0 11px!important;border-radius:999px!important;border:1px solid #b5e2c7!important;background:linear-gradient(180deg,#fff,#eefaf2)!important;color:#0d6b3c!important;font-size:12.5px!important;font-weight:800;white-space:nowrap}
html body dialog.wcl-dlg .wcl-chip{flex:none;min-height:34px!important;padding:3px 12px!important;border-radius:999px!important;border:1px solid #c9d4e8!important;background:linear-gradient(180deg,#fff,#eef3fb)!important;color:#1d3160!important;font-size:13.5px!important;font-weight:700;white-space:nowrap;text-decoration:none;display:inline-flex;align-items:center;gap:4px}
html body dialog.wcl-dlg .wcl-chip.is-in{background:linear-gradient(135deg,#0b5c4f,#075e54)!important;color:#fff!important;border-color:#075e54!important}
html body dialog.wcl-dlg .wcl-chip.red{color:#8f231b!important;border-color:#f1c2bb!important;background:linear-gradient(180deg,#fff,#fff3f1)!important}
html body dialog.wcl-dlg .wcl-chip.grn{color:#0d6b3c!important;border-color:#b5e2c7!important;background:linear-gradient(180deg,#fff,#eefaf2)!important}
.wcl-menu{border:1px solid #c9d4e8;border-radius:16px;background:linear-gradient(180deg,#fff,#f3f6fc);padding:10px 12px;display:grid;gap:8px}
.wcl-mt{font-weight:800;font-size:14.5px;color:#1d3160}.wcl-mv{display:flex;flex-wrap:wrap;gap:6px}
.wcl-note{font-size:12.5px;color:#5b6885;line-height:1.45}
.wcl-st{border-radius:12px;padding:6px 11px;font-size:13px;font-weight:700;background:#eef4ff;border:1.5px solid #c9d8f5;line-height:1.4}
.wcl-st.bad{background:#fff3f1;border-color:#f1c2bb;color:#8f231b}.wcl-st.ok{background:#eefaf2;border-color:#b5e2c7;color:#0d6b3c}
.wcl-pat{font-size:12.5px;color:#5b6885;font-weight:700;padding:0 4px}
.wcl-r{display:grid;grid-template-columns:30px minmax(0,1fr) auto auto;gap:8px;align-items:center;background:#fff;border:1.5px solid #dfe6f2;border-radius:13px;padding:5px 9px 5px 6px;cursor:pointer;min-height:46px}
.wcl-r.is-in{border-color:#0d6b3c;background:#f3fbf6}
.wcl-ck{width:26px;height:26px;border-radius:8px;border:2px solid #9fb0cc;display:grid;place-items:center;font-size:15px;font-weight:900;color:#fff;background:#fff}
.wcl-r.is-in .wcl-ck{background:#0d6b3c;border-color:#0d6b3c}
.wcl-m{min-width:0}.wcl-l1{font-size:15px;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.wcl-l2{font-size:12.5px;color:#5b6885;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-top:1px}
.wcl-js{font-size:12px;font-weight:800;white-space:nowrap;border-radius:999px;padding:3px 9px;background:#eef4ff;color:#1d3160}
.wcl-js.ok{background:#eefaf2;color:#0d6b3c}.wcl-js.bad{background:#fff3f1;color:#8f231b}
html body dialog.wcl-dlg .wcl-gh{flex:none;width:34px;height:32px!important;min-height:32px!important;padding:0!important;border-radius:999px!important;border:1px solid #d6cdea!important;background:linear-gradient(180deg,#fff,#f4f0fb)!important;font-size:16px!important;line-height:1;filter:grayscale(1);opacity:.6}
html body dialog.wcl-dlg .wcl-gh.is-in{background:linear-gradient(135deg,#6a3fb5,#4b2a86)!important;border-color:#4b2a86!important;filter:none;opacity:1}
.wcl-r.gh{border-color:#c9b6ec;background:#faf7ff}.wcl-r.gh.is-in{border-color:#0d6b3c}
.wcl-h{background:#fff;border:1.5px solid #dfe6f2;border-radius:13px;padding:7px 10px;display:grid;gap:4px}
.wcl-h .wcl-mv{margin-top:3px}
.wcl-ft{flex:none;display:flex;gap:8px;align-items:center;padding:8px 10px;background:#fff;border-top:1px solid #dfe6f2}
html body dialog.wcl-dlg .wcl-go{flex:1 1 auto;min-height:40px!important;border-radius:999px!important;border:0!important;background:linear-gradient(135deg,#c0392b,#962d22)!important;color:#fff!important;font-size:15px!important;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;padding:0 14px!important}
html body dialog.wcl-dlg .wcl-go:disabled{opacity:.55}
.wcl-lk{display:grid;gap:9px;max-width:360px;margin:24px auto;padding:16px;background:#fff;border:1.5px solid #dfe6f2;border-radius:18px;text-align:center}
.wcl-lk b{font-size:17px}
.wcl-empty{padding:26px 14px;text-align:center;color:#5b6885;font-size:14px;line-height:1.5}
`;

// ---------- 🔒 tala ----------
function lockHTML() {
  if (!S.cfg) return `<div class="wcl-lk"><b>🔒 …</b>${S.lmsg ? `<p class="wcl-note">${esc(S.lmsg)}</p><button type="button" class="wcl-chip" data-wcl="re">🔄 Dobara</button>` : ''}</div>`;
  const wait = UNTIL > Date.now() ? Math.ceil((UNTIL - Date.now()) / 1000) : 0;
  if (!S.cfg.gc) return `<div class="wcl-lk"><b>🔒 Naya code banayein</b><p class="wcl-note">Yeh screen har dafa is code se khulegi (4–12 hindse). Code sirf hash ki shakal mein save hota hai.</p>
    <input id="wclC1" class="wcl-in code" type="password" inputmode="numeric" autocomplete="off" maxlength="12" placeholder="Code">
    <input id="wclC2" class="wcl-in code" type="password" inputmode="numeric" autocomplete="off" maxlength="12" placeholder="Dobara wahi code">
    <button type="button" class="wcl-chip is-in" data-wcl="mk">🔒 Code save karo</button>${S.lmsg ? `<p class="wcl-note">${esc(S.lmsg)}</p>` : ''}</div>`;
  return `<div class="wcl-lk"><b>🔒 WhatsApp saaf</b><p class="wcl-note">Code likhein</p>
    <input id="wclQ0" class="wcl-in code" type="password" inputmode="numeric" autocomplete="off" maxlength="12" placeholder="Code"${wait ? ' disabled' : ''}>
    <button type="button" class="wcl-chip is-in" data-wcl="un"${wait ? ' disabled' : ''}>🔓 Kholo</button>${wait ? `<p class="wcl-note">⏳ 5 dafa ghalat — ${wait} s ruk kar</p>` : (S.lmsg ? `<p class="wcl-note">${esc(S.lmsg)}</p>` : '')}</div>`;
}
async function unlock() {
  if (UNTIL > Date.now()) return;
  const v = String($('wclQ0')?.value || '').trim(); if (!v) return;
  let ok = false; try { ok = (await hashOf(v, S.cfg.gs || '')) === S.cfg.gc; } catch { ok = false; }
  if (!S) return;
  if (!ok) { BAD++; S.lmsg = '✕ Code ghalat'; if (BAD >= 5) { BAD = 0; UNTIL = Date.now() + 60000; LS('sam-wcl-until', String(UNTIL)); setTimeout(() => { if (S && S.lk) paint(); }, 61000); } paint(); setTimeout(() => $('wclQ0')?.focus(), 30); return; }
  BAD = 0; S.lk = false; S.lmsg = ''; listen(); paint();
}
async function makeCode() {
  const v1 = String($('wclC1')?.value || '').trim(), v2 = String($('wclC2')?.value || '').trim();
  if (v1.length < 4) { S.lmsg = '✕ Code kam az kam 4 hindse'; paint(); return; }
  if (v1 !== v2) { S.lmsg = '✕ Dono code ek jaise nahi'; paint(); return; }
  try {
    const a = new Uint8Array(12); crypto.getRandomValues(a); const gs = Array.from(a, b => b.toString(16).padStart(2, '0')).join(''), gc = await hashOf(v1, gs);
    await A.cloud.setWaSaafLock(gc, gs); if (!S) return;
    S.cfg = { gc, gs }; S.lk = false; S.lmsg = ''; listen(); paint(); A.notice?.('🔒 Code save — har dafa isi se khulegi');
  } catch (e) { S.lmsg = '✕ ' + msg(e); paint(); }
}
async function changeCode() {
  const v0 = String($('wclK0')?.value || '').trim(), v1 = String($('wclK1')?.value || '').trim(), v2 = String($('wclK2')?.value || '').trim();
  const say = m => { S.cmsg = m; paint(); };
  try {
    if ((await hashOf(v0, S.cfg.gs || '')) !== S.cfg.gc) return say('✕ Purana code ghalat');
    if (v1.length < 4) return say('✕ Naya code kam az kam 4 hindse');
    if (v1 !== v2) return say('✕ Dono naye code ek jaise nahi');
    const a = new Uint8Array(12); crypto.getRandomValues(a); const gs = Array.from(a, b => b.toString(16).padStart(2, '0')).join(''), gc = await hashOf(v1, gs);
    await A.cloud.setWaSaafLock(gc, gs); if (!S) return;
    S.cfg = { gc, gs }; S.code = false; S.cmsg = ''; paint(); A.notice?.('✅ Naya code save');
  } catch (e) { say('✕ ' + msg(e)); }
}

// ---------- 📋 list ----------
function listen() {
  if (!S || S.un) return;
  try { S.un = A.cloud.listenWaSaaf((d, er) => { if (!S) return; if (er) { S.err = '✕ List nahi khuli: ' + msg(er); } else { S.D = d || {}; S.err = ''; const jb = S.D.jb; if (S.sent && jb && jb.id === S.sent) S.sent = ''; } bodyPaint(); }); }
  catch (e) { S.err = '✕ ' + msg(e); }
  try { S.ung = A.cloud.listenWaSaafGh((d, er) => { if (!S || er) return; S.G = new Set(Array.isArray(d?.g) ? d.g.map(String) : []); S.gp.clear(); bodyPaint(); }); } catch {}   // v1.2: 👻
}
function stHTML() {
  if (!S.D) return '<div class="wcl-st">⏳ PC ki list aa rahi hai…</div>';
  const D = S.D, out = [];
  if (S.err) out.push(`<div class="wcl-st bad">${esc(S.err)}</div>`);
  const old = D.at ? Date.now() - D.at : 0;
  if (!D.at) out.push('<div class="wcl-st bad">⚪ PC ne abhi list nahi bheji — PC on ho to 1-2 min mein aayegi (naya update lagne ke baad).</div>');
  else if (old > 12 * 60000) out.push(`<div class="wcl-st bad">⚪ PC ${esc(ago(D.at))} se chup — jo hatayenge woh PC on hote hi hogi.</div>`);
  else if (!D.op) out.push('<div class="wcl-st bad">🔴 Aap ka WhatsApp PC se juda nahi — WhatsApp Parchi ⋮ se jorein, phir hatana chalega.</div>');
  else if (D.hl && Number(D.hl.ok) === 0) out.push(`<div class="wcl-st bad">🔴 WhatsApp juda dikhta hai magar ${D.hl.k === 'pc' ? 'paigham PC par khul nahi rahe' : 'paigham aa hi nahi rahe'}${Number(D.hl.since) ? ' (aakhri paigham ' + esc(ago(Number(D.hl.since))) + ' pehle)' : ''} — 📲 WhatsApp Parchi Sale → ⋮ → ⚙️ WhatsApp setting → ① <b>🔢 Pin se jorein</b>. Dobara jurte hi haal ki chats yahan aa jayengi.</div>`);   // v2.479.0: 🩺 PC wa-parchi v2.57
  // v1.2: 🔑 chabiyan (PC wa-keysafe) — gum hon to hatana ruka rehta hai, jhoota ✅ nahi
  const ak = D.ak;
  if (D.at && D.op && ak && Number(ak.ok) === 0) {
    const late = Number(ak.ask) && Date.now() - Number(ak.ask) > 3 * 60000 && Number(ak.miss) > 0;
    if (late) out.push(`<div class="wcl-st bad">🔑 Phone ne ${esc(ago(Number(ak.ask)))} se chabiyan nahi di (${Number(ak.miss)} baqi) — 📲 WhatsApp Parchi Sale → ⋮ → ⚙️ WhatsApp setting → ① <b>🔢 Pin se jorein</b> (ek dafa). Tab tak chat nahi hategi.</div>`);
    else out.push(`<div class="wcl-st">🔑 PC chabiyan le raha hai${Number(ak.miss) ? ' (' + Number(ak.miss) + ' baqi)' : ''} — hatana thori der mein khud.${ak.err ? ' <span style="color:#8f231b">' + esc(ak.err) + '</span>' : ''}</div>`);
  }
  if (Number(D.rd)) out.push(`<div class="wcl-st">🔁 ${Number(D.rd)} chat phone par nahi hati thi — khud dobara hategi.</div>`);
  if (S.G && S.G.size) out.push(`<div class="wcl-st">👻 ${S.G.size} Snapchat — parhte hi PDF + chat hategi · ${D.rs && Number(D.rs.at) ? '✅ "parh liya" ki khabar aa rahi (' + esc(ago(Number(D.rs.at))) + ')' : '⏳ "parh liya" ki khabar abhi nahi aayi'}</div>`);
  if (D.at && !D.dr) out.push('<div class="wcl-st bad">⚠️ PC par Google Drive ka folder nahi mila — PDF sirf PC (C:\\khata-sync\\wa-saaf\\pdf) mein bachegi.</div>');
  else if (D.pd) out.push(`<div class="wcl-st">📱 PC hotspot par — ${D.pd} backup Drive mein WiFi aate hi jayenge.</div>`);
  if (D.at && !D.ed) out.push('<div class="wcl-st">⚠️ PC par Edge nahi mila — backup PDF ki jagah HTML file banegi.</div>');
  const jb = D.jb;
  if (jb && jb.r) {
    const r = Object.values(jb.r), ok = r.filter(x => x[0] === 'ok').length, bad = r.filter(x => x[0] === 'err').length;
    if (jb.st === 'wk') out.push(`<div class="wcl-st">⏳ PC kaam kar raha hai — ${ok + bad}/${r.length} (purani chat mangwana + PDF + hatana, har chat 1-2 min)</div>`);
    else if (jb.done && Date.now() - jb.done < 30 * 60000) out.push(`<div class="wcl-st ${bad ? 'bad' : 'ok'}">${ok ? `✅ ${ok} chat hat gayi — PDF Drive mein (🗂 Hataye hue)` : ''}${bad ? `${ok ? ' · ' : ''}✕ ${bad} nahi hui — line par wajah` : ''}</div>`);
  } else if (S.sent) out.push('<div class="wcl-st">⏳ Hukum PC ko gaya — jawab ka intezar…</div>');
  return out.join('');
}
function jsHTML(k) {
  const j = jbOf(k); if (!j) return '';
  if (j[0] === 'q') return '<span class="wcl-js">⏳ line mein</span>';
  if (j[0] === 'wk') return '<span class="wcl-js">⏳ ho raha</span>';
  if (j[0] === 'ok') return `<span class="wcl-js ok">✅ hati${Number(j[5]) ? ' · 📞 ' + Number(j[5]) : ''}</span>`;
  return `<span class="wcl-js bad" title="${esc(j[1] || '')}">✕ nahi</span>`;
}
function rowHTML(o, archK) {
  const on = S.sel.has(o.k), j = jbOf(o.k), gh = !!S.G && S.G.has(o.k), gp = S.gp.has(o.k);
  const why = j && j[0] === 'err' && j[1] ? ` · <b style="color:#8f231b">${esc(j[1])}</b>` : '';
  return `<div class="wcl-r${on ? ' is-in' : ''}${gh ? ' gh' : ''}" data-wcl-k="${esc(o.k)}"><span class="wcl-ck">${on ? '✓' : ''}</span>
    <div class="wcl-m"><div class="wcl-l1">${gh ? '👻 ' : ''}${esc(o.nm || pretty(o.p) || 'Bina number')}</div>
    <div class="wcl-l2">${o.nm && o.p ? esc(pretty(o.p)) + ' · ' : ''}${o.t ? esc(ago(o.t)) : ''}${o.n ? ' · 💬 ' + o.n : ''}${o.md ? ' · 📎 ' + o.md : ''}${archK.has(o.k) ? ' · 🔁 pehle hati' : ''}${gh ? ' · parhte hi hategi' : ''}${why}</div></div>${jsHTML(o.k) || '<span></span>'}<button type="button" class="wcl-gh${gh ? ' is-in' : ''}" data-wcl-g="${esc(o.k)}" title="👻 Snapchat jaisa"${gp ? ' disabled' : ''}>${gp ? '⏳' : '👻'}</button></div>`;
}
function archHTML(a) {
  const wa = waLink(a.p), open = S.open === a.k;
  return `<div class="wcl-h" data-wcl-h="${esc(a.k)}"><div class="wcl-l1">${esc(a.nm || pretty(a.p) || a.k)}</div>
    <div class="wcl-l2">${a.nm && a.p ? esc(pretty(a.p)) + ' · ' : ''}🧹 ${esc(dt(a.at))}${a.c > 1 ? ' · ' + a.c + ' dafa' : ''}${a.gh ? ' · 👻 ' + a.gh : ''}${a.cn ? ' · 📞 ' + a.cn + ' call' : ''}${a.last ? ' · 📄 PDF' : ' · khali chat thi'}${a.st === 'v' ? ' · <b style="color:#0d6b3c">✅ phone se hati</b>' : a.st === 'r' ? ' · <b style="color:#8f231b">⏳ phone par nahi hati — dobara hategi</b>' : ''}</div>
    ${open ? `<div class="wcl-note">📂 Drive: Blue Khata Backup › WhatsApp chats › <b>${esc(a.f || '')}</b>${a.last ? `<br>📄 ${esc(a.last)}` : ''}${a.cur ? `<br>🔁 Nayi baat (khud): ${esc(a.cur)}` : ''}<br>Wohi banda dobara likhe to us ki nayi chat bhi isi folder mein khud jati hai.</div>
    <div class="wcl-mv">${wa ? `<a class="wcl-chip grn" href="${esc(wa)}" target="_blank" rel="noopener">💬 WhatsApp kholo (dobara baat)</a>` : ''}</div>` : ''}</div>`;
}
function menuHTML(d) {
  const t = (k, l) => `<button type="button" class="wcl-chip${S.tab === k ? ' is-in' : ''}" data-wcl-t="${k}">${l}</button>`;
  return `<div class="wcl-menu"><div class="wcl-mt">📂 Dikhao</div><div class="wcl-mv">${t('c', '💬 Chats (' + d.chats.length + ')')}${t('h', '🗂 Hataye hue (' + d.arch.length + ')')}</div>
    <div class="wcl-mt">🧰 Kaam</div><div class="wcl-mv"><button type="button" class="wcl-chip" data-wcl="pub">🔄 PC se taza list</button><button type="button" class="wcl-chip" data-wcl="code">🔒 Code badlo</button>${S.sel.size ? '<button type="button" class="wcl-chip red" data-wcl="clr">✕ Chunao saaf</button>' : ''}</div>
    <div class="wcl-note">💾 PC aap ke WhatsApp ki har chat (aaye + gaye paigham, tasveer, awaz) ki copy rakhta hai — sirf PC aur aap ki Drive mein, app mein sirf naam.<br>🧹 Hatane se pehle: purani chat phone se mangwata hai (azmaish), phir PDF (upar naam + number, neeche chat, reply, tasveerein) Drive mein, phir WhatsApp ki apni 'Delete chat' — aap ke phone se bhi poori line gayab.<br>👻 Snapchat jaisa: chat ke 👻 chip ko dabayein — us ka paigham aap phone par parhte hi PC pehle PDF Drive mein, phir poori chat (aap ke jawab bhi) hata deta hai. Na parha paigham nahi hatta.<br>📞 WhatsApp calls: ${S.D && S.D.cl ? (S.D.cl.why ? '✕ ' + esc(S.D.cl.why) : '✅ PC ne tareeqa seekh liya — hatai chat wale ki calls bhi khud hatengi (azmaish)') : 'PC abhi seekh raha hai — phone par kisi bhi contact ki EK WhatsApp call haath se delete karein (Calls → call par lamba dabayein → Delete), PC wahi tareeqa seekh lega. Tab tak calls nahi hatti.'} Phone ki SIM calls = phone ka 🧹 tile.<br>🔁 Hataya hua paigham WhatsApp mein wapas nahi aata — sirf Drive ki PDF.</div></div>`;
}
function codeHTML() {
  return `<div class="wcl-menu"><div class="wcl-mt">🔒 Code badlo</div>
    <input id="wclK0" class="wcl-in code" type="password" inputmode="numeric" autocomplete="off" maxlength="12" placeholder="Purana code">
    <input id="wclK1" class="wcl-in code" type="password" inputmode="numeric" autocomplete="off" maxlength="12" placeholder="Naya code">
    <input id="wclK2" class="wcl-in code" type="password" inputmode="numeric" autocomplete="off" maxlength="12" placeholder="Dobara naya code">
    <div class="wcl-mv"><button type="button" class="wcl-chip is-in" data-wcl="csave">🔒 Save</button><button type="button" class="wcl-chip" data-wcl="cx">✕ Rehne do</button></div>${S.cmsg ? `<p class="wcl-note">${esc(S.cmsg)}</p>` : ''}</div>`;
}
function bodyPaint() {
  const e = $('wclBody'); if (!e || !S || S.lk) return;
  const d = data(), q = norm(S.q);
  let h = stHTML();
  if (S.tab === 'h') {
    const L = d.arch.filter(a => match(a, q));
    h += `<div class="wcl-pat">🗂 Hataye hue · ${L.length} · ⋮ se badlein</div>` + (L.length ? L.map(archHTML).join('') : '<div class="wcl-empty">Abhi koi chat nahi hatai.</div>');
  } else {
    const L = d.chats.filter(o => match(o, q));
    h += `<div class="wcl-pat">💬 Chats · ${L.length}${S.sel.size ? ' · ☑ ' + S.sel.size + ' chuni' : ''} · ⋮ se badlein</div>`
      + (L.length ? L.slice(0, 400).map(o => rowHTML(o, d.archK)).join('') : `<div class="wcl-empty">${S.D && S.D.at ? (q ? 'Koi nahi mila.' : S.D.hl && Number(S.D.hl.ok) === 0 ? 'List khali — upar wali laal line ka kaam karein.' : 'PC ne abhi koi chat nahi dekhi. Naya paigham aate hi yahan aayegi — ya 📲 WhatsApp Parchi Sale → ⋮ → ⚙️ WhatsApp setting → ① 🔢 Pin se dobara jorein: phir haal ki saari chats khud aa jayengi.') : '⏳ …'}</div>`);
  }
  e.innerHTML = h;
  const sub = $('wclSub'); if (sub) sub.textContent = `${d.chats.length} chats · ${d.arch.length} hatai${S.D && S.D.at ? ' · 🖥 ' + ago(S.D.at) : ''}`;
  ftPaint();
}
function ftPaint() {
  const f = $('wclFt'); if (!f || !S) return;
  const n = S.sel.size, b = busy();
  f.style.display = (!S.lk && S.tab === 'c' && n) ? '' : 'none';
  f.innerHTML = `<button type="button" class="wcl-go" data-wcl="go"${b ? ' disabled' : ''}>${b ? '⏳ PC pehla kaam kar raha hai…' : `🧹 ${n} chat hatao — pehle Drive mein PDF`}</button><button type="button" class="wcl-chip" data-wcl="clr">✕</button>`;
}
function paint() {
  const d = dlg(); if (!d || !S) return;
  const q = $('wclQ'), qf = !!q && document.activeElement === q; if (q) S.q = q.value;
  if (S.lk) {
    d.innerHTML = `<div class="wcl-hd"><button type="button" class="wcl-x bk" data-wcl="back" aria-label="Wapas">‹</button><div><b>🧹 WhatsApp saaf</b><small>🔒 Code se khulti hai</small></div></div><div class="wcl-scroll">${lockHTML()}</div>`;
    setTimeout(() => { $('wclQ0')?.focus(); if (!$('wclQ0')) $('wclC1')?.focus(); }, 40);
    return;
  }
  d.innerHTML = `<div class="wcl-hd"><button type="button" class="wcl-x bk" data-wcl="back" aria-label="Wapas">‹</button><div><b>🧹 WhatsApp saaf</b><small id="wclSub"></small></div><button type="button" class="wcl-x" data-wcl="menu" aria-label="Mazeed">⋮</button></div>
    <div class="wcl-scroll">${S.menu ? menuHTML(data()) : ''}${S.code ? codeHTML() : ''}<div class="wcl-sr"><input class="wcl-in" id="wclQ" type="search" placeholder="🔍 Naam / number" value="${esc(S.q || '')}">${S.tab === 'c' ? '<button type="button" class="wcl-all" data-wcl="all">☑ Sab</button>' : ''}</div><div id="wclBody" style="display:grid;gap:6px"></div></div>
    <div class="wcl-ft" id="wclFt" style="display:none"></div>`;
  bodyPaint();
  if (qf) { const q2 = $('wclQ'); if (q2) { try { q2.focus({ preventScroll: true }); q2.setSelectionRange(q2.value.length, q2.value.length); } catch {} } }
}
async function go() {
  const ps = [...S.sel]; if (!ps.length || busy()) return;
  const d = data(), names = ps.map(k => { const o = d.chats.find(x => x.k === k); return o ? (o.nm || pretty(o.p) || k) : k; });
  if (!confirm(`${ps.length} chat hatani hai:\n${names.slice(0, 8).join('\n')}${names.length > 8 ? '\n… +' + (names.length - 8) : ''}\n\nPehle PC har chat ki PDF aap ki Google Drive mein banayega, phir WhatsApp se hata dega (aap ke phone se bhi). Hatayi chat WhatsApp mein WAPAS NAHI aati — sirf Drive ki PDF.\n${S.D && S.D.cl && !S.D.cl.why ? 'Is contact ki WhatsApp calls bhi hatengi (azmaish).' : 'WhatsApp calls abhi nahi hatti (PC ne tareeqa nahi seekha).'}\n\nTheek hai?`)) return;
  const id = 'j' + Date.now();
  S.sent = id; ftPaint(); bodyPaint();
  try { await A.cloud.setWaSaafJob({ id, ps }); if (S) { S.sel.clear(); bodyPaint(); } A.notice?.('🧹 Hukum PC ko gaya — har line par haal aayega'); }
  catch (e) { if (S) { S.sent = ''; bodyPaint(); } A.notice?.('✕ Hukum nahi gaya: ' + msg(e)); }
}
// 👻 v1.2: Snapchat jaisa — chip dabao = PC ki list (waSaafGh) mein jodo / hatao
async function ghostToggle(key) {
  if (!S || S.gp.has(key)) return;
  const G = new Set(S.G || []), on = G.has(key);
  const o = data().chats.find(x => x.k === key) || {}, nm = o.nm || pretty(o.p) || key;
  if (!on && !confirm(`👻 ${nm}\n\nIs ka har paigham aap phone par PARHTE hi PC pehle PDF Google Drive mein banayega, phir poori chat (aap ke jawab bhi) WhatsApp se hata dega.\nNa parha paigham nahi hatega. Hataya hua WhatsApp mein wapas nahi aata — sirf Drive ki PDF.\n\nTheek hai?`)) return;
  if (on) G.delete(key); else G.add(key);
  S.gp.add(key); bodyPaint();
  try { await A.cloud.setWaSaafGh([...G]); A.notice?.(on ? '👻 Band — ' + nm : '👻 Chalu — ' + nm + ': parhte hi hategi'); }
  catch (e) { if (S) { S.gp.delete(key); bodyPaint(); } A.notice?.('✕ ' + msg(e)); }
}
function stepBack() {
  if (!S || S.lk) return false;
  if (S.code) { S.code = false; S.cmsg = ''; paint(); return true; }
  if (S.menu) { S.menu = false; paint(); return true; }
  if (S.open) { S.open = ''; bodyPaint(); return true; }
  if (S.tab === 'h') { S.tab = 'c'; paint(); return true; }
  return false;
}
function close() { const d = dlg(); try { S?.un?.(); } catch {} try { S?.ung?.(); } catch {} S = null; if (d) { try { d.close(); } catch {} d.remove(); } }
async function onClick(e) {
  const d = dlg(); if (!d || !S) return;
  const t = e.target.closest?.('[data-wcl],[data-wcl-g],[data-wcl-k],[data-wcl-t],[data-wcl-h],a');
  if (!t || !d.contains(t)) { if (S.menu && !e.target.closest('.wcl-menu,.wcl-in')) { S.menu = false; paint(); } return; }
  if (t.tagName === 'A') return;
  const k = t.dataset;
  if (k.wcl === 'back') { if (!stepBack()) close(); return; }
  if (k.wcl === 'un') { unlock(); return; }
  if (k.wcl === 'mk') { makeCode(); return; }
  if (k.wcl === 're') { loadLock(); paint(); return; }
  if (k.wcl === 'menu') { S.menu = !S.menu; paint(); return; }
  if (k.wclT) { S.tab = k.wclT; S.menu = false; S.open = ''; paint(); return; }
  if (k.wcl === 'pub') { S.menu = false; paint(); try { await A.cloud.setWaSaafJob({ id: 'p' + Date.now(), a: 'pub', ps: [] }); A.notice?.('🔄 PC se taza list maangi'); } catch (er) { A.notice?.('✕ ' + msg(er)); } return; }
  if (k.wcl === 'code') { S.menu = false; S.code = true; S.cmsg = ''; paint(); setTimeout(() => $('wclK0')?.focus(), 40); return; }
  if (k.wcl === 'csave') { changeCode(); return; }
  if (k.wcl === 'cx') { S.code = false; S.cmsg = ''; paint(); return; }
  if (k.wcl === 'clr') { S.sel.clear(); S.menu = false; bodyPaint(); if (!S.menu) paint(); return; }
  if (k.wcl === 'all') { const q = norm(S.q), L = data().chats.filter(o => match(o, q)); const allOn = L.length && L.every(o => S.sel.has(o.k)); L.forEach(o => allOn ? S.sel.delete(o.k) : S.sel.add(o.k)); bodyPaint(); return; }
  if (k.wcl === 'go') { go(); return; }
  if (k.wclG) { ghostToggle(k.wclG); return; }
  if (k.wclK) { if (S.sel.has(k.wclK)) S.sel.delete(k.wclK); else S.sel.add(k.wclK); bodyPaint(); return; }
  if (k.wclH) { S.open = S.open === k.wclH ? '' : k.wclH; bodyPaint(); }
}
export function open(ctx) {
  A = Object.assign(A || {}, ctx || {});
  if (!$('wclCss')) { const s = document.createElement('style'); s.id = 'wclCss'; s.textContent = CSS; document.head.appendChild(s); }
  let d = dlg(); if (d) d.remove();
  d = document.createElement('dialog'); d.id = 'wclDlg'; d.className = 'wcl-dlg'; document.body.appendChild(d);
  UNTIL = Math.max(UNTIL, Number(LS('sam-wcl-until')) || 0);
  S = { lk: true, cfg: null, lmsg: '', q: '', sel: new Set(), tab: 'c', menu: false, code: false, open: '', D: null, un: null, ung: null, G: new Set(), gp: new Set(), sent: '', err: '' };
  d.addEventListener('click', onClick);
  d.addEventListener('input', ev => { if (ev.target?.id === 'wclQ' && S) { S.q = ev.target.value; bodyPaint(); } });
  d.addEventListener('keydown', ev => { if (ev.key !== 'Enter' || !S) return; if (ev.target?.id === 'wclQ0') { ev.preventDefault(); unlock(); } else if (ev.target?.id === 'wclC2') { ev.preventDefault(); makeCode(); } else if (ev.target?.id === 'wclK2') { ev.preventDefault(); changeCode(); } });
  d.addEventListener('cancel', ev => { if (!ev.cancelable || !S) return; ev.preventDefault(); if (!stepBack()) close(); });   // phone back / Esc = ek qadam
  d.addEventListener('close', () => { if (d.open) return; if (S && stepBack()) { try { d.showModal(); } catch { d.setAttribute('open', ''); } return; } try { S?.un?.(); } catch {} try { S?.ung?.(); } catch {} S = null; d.remove(); });
  paint();
  try { d.showModal(); } catch { d.setAttribute('open', ''); }
  loadLock();
}
// code ka haal na mile (net) = naya code banane ka raasta KABHI nahi (warna purana tala mit jata) — sirf 🔄 Dobara
function loadLock() { S.lmsg = ''; A.cloud.getWaSaafLock().then(c => { if (!S) return; S.cfg = c || { gc: '', gs: '' }; paint(); }).catch(e => { if (!S) return; S.cfg = null; S.lmsg = '⚠️ Code ka haal nahi mila (' + msg(e) + ') — net dekh kar 🔄'; paint(); }); }
// phone back / recents (app.js popstate + recent.js UP_CLOSE): ek qadam, phir band
window.ntWclClose = () => { if (!S || !dlg()) return false; if (!stepBack()) close(); return true; };
export const _t = { hashOf, pretty, waLink, data: () => data() };
