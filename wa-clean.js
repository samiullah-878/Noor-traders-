// wa-clean.js v2.6 · v2.6 (app v2.548.0, 20 Dec 2026, malik ki screenshot: 'Jaise WhatsApp ka archive hai, aik side three dot ke andar daal do jo aisi chats hon' + OK):
//   ⚡ Foran wali chats saamne ki list se bahar — ⋮ → 🗄 Archive (S.tab 'a'); search likho to wahan se bhi milti hain; naya paigham = ⋮ par neeli ginti
//   (arSeen: 'sam-wcl-arsn' = archive mein dekhi aakhri chat ka t). ⚡ hatao = khud wapas saamne. Filter ka '⚡ Foran ghayab' = Archive khole.
// v2.5 · v2.5 (app v2.547.0, 20 Dec 2026, malik ki screenshot: '⚪ PC chup hai' — 'Pc on ha' + OK): PC chal raha tha, phone ka net (4G 16 KB/s,
//   battery 5%) atka tha — app ne purani yaad dekh kar PC ko ilzam diya. Ab cvW (setDoc ka promise server ke OK par poora — 15 s atka = net) +
//   listenWaSaaf fromCache (8 s se zyada sirf yaad) + navigator.onLine -> '📶 Phone ka net' (NET_TXT), '⚪ PC chup' sirf jab phone ka net theek ho.
// v2.4 (app v2.546.0, 20 Dec 2026, malik: 'awaz chalane mein bohat time — PC ne 30 s jawab nahi diya' + OK): 🎤 PC aakhri 10 awazein pehle se bhejta hai (wsi au 1) — ▶ foran · ▶ = waSaafCv.pl (👻 suni) · bheji awaz ke hisse bina intezar · file ka intezar 60 s
// v1.0 (app v2.478.0, 11 Dec 2026) — 🧹 WHATSAPP SAAF (sirf malik, ☰)
// v1.1 (app v2.479.0, 11 Dec 2026 12:00): 🩺 PC ki sehat (waSaaf.hl) — link jura magar paigham nahi = laal line + Pin se jorne ka raasta; khali list par bhi.
// v1.2 (app v2.480.0, 11 Dec 2026 13:00, malik: '✅ hat gayi' magar chat phone par wahin + 'Snapchat jaisa — parhte hi hat jaye, calls bhi'):
//   🔑 PC ki chabiyan ka haal (waSaaf.ak) + 🔁 pehle na hati chats (rd) · ✅ sirf jab WhatsApp ne hukum mana (PC wa-saaf v2.2 + wa-keysafe) ·
//   👻 har chat par chip -> blueAccess/waSaafGh {g} (parhte hi PDF + chat hate) · 📞 calls ka haal (cl: PC ne phone se tareeqa seekha ya nahi).
//   v1.5 (11 Dec raat, malik: 'chat hatata howa time BHT lagta ha · check box ma option — har dafa hatana, jaise hi me sun lo foran hat jaiye'):
//   neeche ☐ '👻 Aage bhi har dafa' (S.ah) — tick kar ke hatao = abhi bhi hategi + waSaafGh mein (aage har nayi baat parhte / awaz sunte hi).
//   Line par PC ka har qadam (jb.r[k][1]) + aakhir mein kitne second (r[7]). 👻 wali line par intezar (rs.w: 🎤 awaz suni nahi / thori der mein).
// Malik 11 Dec 01:21: "WhatsApp chat history aur calls PC se delete hon · pehle PC sab data meri Drive mein save kare — PDF, upar naam, neeche chats,
//   reply, tasveerein · wohi banda dobara aaye to usi folder mein · Blue Khata mein screen: sirf WhatsApp chats ke naam (poori chat nahi), checkbox ·
//   hati hui chat wale se dobara jur sakoon" + "Ha, password protected rakhna".
// 🔒 Har dafa code (blueAccess/waSaafLock {gc PBKDF2-SHA256 120k, gs namak} — sirf hash). Khirki band / wapas = phir tala. 5 ghalat = 60 s ruko.
// List = PC ki blueAccess/waSaaf {j: JSON [[key, number, naam, aakhri ms, paigham, media]], ar: hataye hue, op, dr, ed, hs, pd, at, jb} — PAIGHAM KABHI
//   app mein nahi (sirf PC + malik ki Drive). ☐ tick -> '🧹 N hatao' -> blueAccess/waSaafJob {id, ps, st new} -> PC pc/wa-saaf.js: purani chat phone se
//   (azmaish) -> PDF Drive 'Blue Khata Backup › WhatsApp chats › <naam number>' -> WhatsApp 'Delete chat' (phone se bhi). Haal har line par ⏳ / ✅ / ✕.
// 🗂 Hataye hue: kab hataya, kitni dafa, Drive ka folder, 💬 WhatsApp (dobara baat — chat naye se shuru). WhatsApp CALLS PC nahi hata sakta (saaf likha).
// v1.3 (app v2.484.0, 11 Dec 2026, malik ki screenshot: 'Yaha pr Puri chat a skti ha · Kiya ma yaha SE bi chat Kar skta ho' -> plan OK):
//   💬 NAAM dabao = poori chat (☐ dabao = hatane ke liye chunna). Upar wala 'PAIGHAM KABHI app mein nahi' malik ke OK se badla — ab SIRF jab malik
//   khud chat khole: blueAccess/waSaafCv {k, n, hb, old, rf, md, mi, mdAt} -> PC wa-saaf v2.3 -> blueAccess/waSaafCh {k, j JSON, tot, sh, op, ow}
//   (aakhri 60, '⬆ pehle ke' +60 tak 400, '📜 phone se purane' = WAHI fetchMore). ‹ / band = clearWaSaafView (Ch + Mf mita), PC bhi 20 min chup = mita.
//   📷 tasveer ka chhota namoona saath, poori / 🎤 awaz / 🎬 / 📄 dabane par blueAccess/waSaafMf (900 KB tak). ✍️ JAWAB: blueAccess/waSaafTx.q.<id>
//   -> PC malik ke socket se (sirf likhai, 2000 harf) -> r.<id> ⏳ / ✓ / ✕ + ↻ Dobara. 5 min mein PC na le = NAHI gaya (baad mein achanak nahi).
//   ✓ WhatsApp ko gaya · ✓✓ pohancha · neela ✓✓ parh liya (PC ka messages.update). Chalti awaz / video repaint par nahi rukti (mxEl wahi node).
// v1.4 (app v2.485.0, 11 Dec 2026 raat, malik: 'tasveerein HD hon · paigham ki speed bohat zyada · doosri chats pehle se aa rahi hon, kholo to saamne
//   ho' + OK): 📥 list khulte hi (Cv.lo, har 3 min) PC upar ki 15 chats ke aakhri 30 paigham blueAccess/wsp-<key> (sirf likhai) — naam dabate hi
//   foran saamne (⚡), asal chat peeche se. ⚡ pehla load 40 paigham · nayi baat / bheja / ✓✓ = waSaafChN (sirf badle paigham, poori chat dobara nahi).
//   🖼 HD: PC asal tasveer / sticker khud bhejta hai (blueAccess/wsi-<id>, 900 KB tak) — dhundla namoona usi jagah HD se badal jata hai (dabana nahi).
//   List band / tala = clearWaSaafView() lo 0 -> PC pehle se wali chats + HD tasveerein mita deta hai; phone ki blob yaad bhi saaf.
// v1.7 (app v2.495.0, 13 Dec 2026, malik: 'auto delete nahi ho rahi'): 👻 wali chat Blue Khata mein parhna bhi 'parh liya' (cvSeen -> waSaafCv.sn ->
//   PC wa-saaf v2.6 ghostMark) · '✕ nahi' ke saath wajah likhi + purana nishan 30 min baad nahi.
// v1.6 (app v2.489.0, 12 Dec 2026, malik ki screenshot: 'ye sab ke chips khatam kar do' + 'do option hone chahiye — Snapchat jaisa delete aur mukammal
//   delete' + 'jin ki chats hatai ho wo wapis aa jaye' + namoone par OK): saamne SIRF search + list. Haal ki lines / madad / Hataye hue ki alag list
//   = ⋮ ke andar; koi masla ho to search ke andar EK chhota laal chip (warnTxt, dabao = ⋮ mein poori baat). Har chat par DO chip: 👻 Snapchat jaisa
//   (WAHI ghostToggle) · 🗑 Mukammal delete (WAHI go(), ek chat). ☐ tick / ☑ Sab / neeche ki patti HATE (kai chats ek saath nahi — malik ka OK).
//   Hataye hue log isi list mein wapas ('hatai · PDF' nishan, 👻 + 📄 PDF chip) — un ki purani chat WhatsApp mein wapas nahi aati (sirf Drive ki PDF).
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
  const live = chats.length;
  for (const a of arch) if (!have.has(a.k)) { have.add(a.k); chats.push({ k: a.k, p: a.p, nm: a.nm, t: a.at, n: 0, md: 0, ar: a }); }   // v1.6: hataye hue isi list mein
  for (const k of G) if (!have.has(k)) chats.push({ k, p: /^\d/.test(k) ? k : '', nm: '', t: 0, n: 0, md: 0 });
  const F = S?.F || new Set(), on = k => (G.has(k) || F.has(k)) ? 1 : 0;
  for (const k of F) if (!have.has(k)) { have.add(k); chats.push({ k, p: /^\d/.test(k) ? k : '', nm: '', t: 0, n: 0, md: 0 }); }
  const N = S?.N || {}; for (const o of chats) if (!o.nm && N[o.k]) o.nm = String(N[o.k]).slice(0, 40);   // v2.1: pehle se lagaye contact ka naam
  chats.sort((a, b) => on(b.k) - on(a.k));
  return { chats, arch, archK: new Set(arch.map(a => a.k)), live };
}
const jbOf = k => { const jb = S?.D?.jb; if (!jb || !jb.r || !jb.r[k]) return null; if (jb.st !== 'wk' && jb.done && Date.now() - jb.done > 30 * 60000) return null; return jb.r[k]; };   // v1.7: purana nishan 30 min baad nahi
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
html body dialog.wcl-dlg .wcl-x.mn{position:relative}
.wcl-bdg{position:absolute;top:-4px;right:-4px;min-width:18px;height:18px;padding:0 5px;border-radius:999px;background:#1976d2;color:#fff;font:800 11px/18px system-ui,sans-serif;font-style:normal;box-shadow:0 0 0 2px #075e54}
.wcl-bn{background:#1976d2;color:#fff;border-radius:999px;padding:0 7px;font-size:11.5px}
html body dialog.wcl-dlg .wcl-x.bk{font-size:24px;line-height:1;padding-bottom:3px!important}
.wcl-scroll{flex:1 1 auto;overflow-y:auto;padding:10px;display:grid;grid-template-columns:minmax(0,1fr);gap:6px;align-content:start}
html body dialog.wcl-dlg .wcl-add{flex:none;width:30px!important;min-width:30px!important;height:30px!important;min-height:30px!important;padding:0!important;border-radius:999px!important;border:1px solid #0b5c4f!important;background:linear-gradient(180deg,#12806e,#0b5c4f)!important;color:#fff!important;font-size:18px!important;font-weight:800;line-height:1}
html body dialog.wcl-dlg .wcl-add.is-in{background:#fff!important;color:#0b5c4f!important}
.wcl-ad{margin:6px 0;padding:9px;border:1px solid #cfe0db;border-radius:14px;background:#fff;display:grid;gap:7px;grid-template-columns:minmax(0,1fr)}
.wcl-ad b{font-size:14px}.wcl-ad small{font-size:12.5px;color:#56637d;font-weight:600}
.wcl-adr{display:grid;grid-template-columns:minmax(0,1.2fr) minmax(0,1fr) 40px;gap:6px}
html body dialog.wcl-dlg .wcl-adr input{min-width:0;height:38px!important;min-height:38px!important;border-radius:11px!important;border:1px solid #c9d4e8!important;padding:0 10px!important;font-size:15px!important;background:#f7f9fd!important;color:#1b2b4b!important}
.wcl-adl{display:flex;flex-wrap:wrap;gap:5px}
.wcl-adl span{display:inline-flex;align-items:center;gap:4px;max-width:100%;padding:3px 4px 3px 10px;border-radius:999px;background:#eef3fb;border:1px solid #c9d4e8;font-size:13px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
html body dialog.wcl-dlg .wcl-adl button{width:22px!important;min-width:22px!important;height:22px!important;min-height:22px!important;padding:0!important;border-radius:999px!important;border:0!important;background:#dfe6f3!important;color:#1d3160!important;font-size:12px!important}
.wcl-adb{display:flex;flex-wrap:wrap;gap:6px}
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
html body dialog.wcl-dlg .wcl-ah{flex:none;height:36px!important;min-height:36px!important;padding:0 11px!important;border-radius:999px!important;border:1px solid #d6cdea!important;background:linear-gradient(180deg,#fff,#f4f0fb)!important;color:#4b2a86!important;font-size:13px!important;font-weight:700;white-space:nowrap}
html body dialog.wcl-dlg .wcl-ah.is-in{background:linear-gradient(135deg,#6a3fb5,#4b2a86)!important;border-color:#4b2a86!important;color:#fff!important}
html body dialog.wcl-dlg .wcl-go{flex:1 1 auto;min-height:40px!important;border-radius:999px!important;border:0!important;background:linear-gradient(135deg,#c0392b,#962d22)!important;color:#fff!important;font-size:15px!important;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;padding:0 14px!important}
html body dialog.wcl-dlg .wcl-go:disabled{opacity:.55}
.wcl-r2{background:#fff;border:1.5px solid #dfe6f2;border-radius:13px;padding:6px 9px 7px;display:grid;grid-template-columns:minmax(0,1fr);gap:5px}
.wcl-r2.gh{border-color:#c9b6ec;background:#faf7ff}.wcl-r2.ar{background:#f6f8fc}
.wcl-r2 .wcl-m{cursor:pointer}.wcl-l1x{display:flex;align-items:center;gap:6px;min-width:0}.wcl-l1x .wcl-l1{min-width:0}
.wcl-tag{flex:none;font-size:11.5px;font-weight:800;background:#eefaf2;color:#0d6b3c;border-radius:999px;padding:1px 8px;white-space:nowrap}
.wcl-rc{display:flex;flex-wrap:wrap;gap:6px;align-items:center}
.wcl-r2{padding:4px 6px 5px 10px;gap:3px;border-left-width:4px}
.wcl-r2.fg{border-color:#b9d2f5;border-left-color:#1565c0;background:#f5f9ff}.wcl-r2.gh{border-left-color:#6a3fb5}.wcl-r2.ar{border-left-color:#9aa6ba;background:#f1f3f7;color:#4b566b}
.wcl-rh{display:grid;grid-template-columns:minmax(0,1fr) auto auto;gap:6px;align-items:center}
.wcl-tag.fg{background:#e3efff;color:#0d47a1}.wcl-tag.gh{background:#efe7fb;color:#4b2a86}.wcl-tag.ar{background:#e3e7ee;color:#4b566b}
html body dialog.wcl-dlg .wcl-dd{flex:none;width:32px;height:32px!important;min-height:32px!important;padding:0!important;border-radius:999px!important;border:1px solid #c9d4e8!important;background:linear-gradient(180deg,#fff,#eef3fb)!important;color:#1d3160!important;font-size:15px!important;line-height:1}
html body dialog.wcl-dlg .wcl-dd.is-in{background:#1d3160!important;color:#fff!important;border-color:#1d3160!important}
html body dialog.wcl-dlg .wcl-c.fg{border-color:#b9d2f5!important;background:linear-gradient(180deg,#fff,#eef5ff)!important;color:#0d47a1!important}
html body dialog.wcl-dlg .wcl-c.fg.is-in{background:linear-gradient(135deg,#1976d2,#0d47a1)!important;border-color:#0d47a1!important;color:#fff!important}
.wcl-rt{position:absolute;right:5px;top:5px;display:flex;gap:4px;align-items:center}
html body dialog.wcl-dlg .wcl-rt .wcl-warn{position:static;max-width:112px}
html body dialog.wcl-dlg .wcl-flt{flex:none;height:30px!important;min-height:30px!important;padding:0 10px!important;border-radius:999px!important;border:1px solid #c9d4e8!important;background:linear-gradient(180deg,#fff,#eef3fb)!important;color:#1d3160!important;font-size:12.5px!important;font-weight:800;white-space:nowrap}
html body dialog.wcl-dlg .wcl-flt.is-in{background:linear-gradient(135deg,#0b5c4f,#075e54)!important;color:#fff!important;border-color:#075e54!important}
.wcl-fd{border:1px solid #c9d4e8;border-radius:14px;background:#fff;box-shadow:0 10px 26px rgba(10,20,50,.18);overflow:hidden;justify-self:end;width:min(250px,100%)}
html body dialog.wcl-dlg .wcl-fi{display:flex;justify-content:space-between;align-items:center;gap:10px;width:100%;min-height:38px!important;padding:0 13px!important;border:0!important;border-bottom:1px solid #eef1f6!important;border-radius:0!important;background:#fff!important;color:#1d3160!important;font-size:14px!important;font-weight:700;white-space:nowrap}
html body dialog.wcl-dlg .wcl-fi.is-in{background:#eaf6f1!important;color:#075e54!important}.wcl-fi i{font-style:normal;font-size:12.5px;color:#5b6885}
html body dialog.wcl-dlg .wcl-c{flex:none;height:32px!important;min-height:32px!important;padding:0 11px!important;border-radius:999px!important;border:1px solid #c9d4e8!important;background:linear-gradient(180deg,#fff,#eef3fb)!important;color:#1d3160!important;font-size:12.5px!important;font-weight:700;white-space:nowrap}
html body dialog.wcl-dlg .wcl-c.gh{border-color:#d6cdea!important;background:linear-gradient(180deg,#fff,#f4f0fb)!important;color:#4b2a86!important}
html body dialog.wcl-dlg .wcl-c.gh.is-in{background:linear-gradient(135deg,#6a3fb5,#4b2a86)!important;border-color:#4b2a86!important;color:#fff!important}
html body dialog.wcl-dlg .wcl-c.red{color:#8f231b!important;border-color:#f1c2bb!important;background:linear-gradient(180deg,#fff,#fff3f1)!important}
html body dialog.wcl-dlg .wcl-c:disabled{opacity:.55}
html body dialog.wcl-dlg .wcl-warn{position:absolute;right:5px;top:5px;height:30px!important;min-height:30px!important;max-width:58%;padding:0 10px!important;border-radius:999px!important;border:1px solid #f1c2bb!important;background:linear-gradient(180deg,#fff,#fff3f1)!important;color:#8f231b!important;font-size:12.5px!important;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
html body dialog.wcl-dlg .wcl-sr .wcl-in{padding-right:140px!important}
html body dialog.wcl-dlg .wcl-sr.w .wcl-in{padding-right:254px!important}
.wcl-lk{display:grid;gap:9px;max-width:360px;margin:24px auto;padding:16px;background:#fff;border:1.5px solid #dfe6f2;border-radius:18px;text-align:center}
.wcl-lk b{font-size:17px}
.wcl-empty{padding:26px 14px;text-align:center;color:#5b6885;font-size:14px;line-height:1.5}
.wcl-cw{display:grid;place-items:center;align-self:stretch;cursor:pointer}.wcl-r .wcl-m{cursor:pointer}
.wcl-cv{flex:1 1 auto;overflow-y:auto;padding:8px 8px 12px;background:#efeae2;display:flex;flex-direction:column;gap:4px}
.wcl-day{align-self:center;font-size:12.5px;font-weight:700;color:#54656f;background:#e1f2fb;border-radius:8px;padding:3px 11px;margin:6px 0 2px;text-align:center;max-width:92%}
.wcl-b{max-width:84%;align-self:flex-start;background:#fff;border-radius:11px 11px 11px 3px;padding:5px 9px 4px;box-shadow:0 1px 1px rgba(0,0,0,.13);font-size:15.5px;line-height:1.4;color:#111b21;overflow-wrap:anywhere;min-width:64px}
.wcl-b.me{align-self:flex-end;background:#d9fdd3;border-radius:11px 11px 3px 11px}
.wcl-b.pend{opacity:.92;border:1px dashed #8bcf9f}.wcl-b.pend.bad{background:#fff3f1;border-color:#f1c2bb}
.wcl-b.call{background:#f4f7fc}
.wcl-bx{white-space:pre-wrap;unicode-bidi:plaintext}.wcl-bx.del{text-decoration:line-through;color:#8696a0}
.wcl-bq{border-left:3px solid #06cf9c;background:rgba(0,0,0,.05);border-radius:6px;padding:3px 7px;margin-bottom:3px;font-size:13.5px;color:#54656f;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.wcl-bq b{display:block;color:#06875f;font-size:12.5px}
.wcl-bfw{font-size:12.5px;color:#667781;font-style:italic}.wcl-bdel{font-size:13.5px;color:#8696a0;font-style:italic}
.wcl-bt{font-size:11.5px;color:#667781;text-align:right;margin-top:1px;white-space:nowrap}
.wcl-tk{margin-left:4px;letter-spacing:-3px;color:#8696a0;font-weight:800}.wcl-tk.rd{color:#34b7f1}
.wcl-bre{font-size:13px;margin-top:2px}
.wcl-bth,.wcl-bim{display:block;width:240px;max-width:100%;height:auto;max-height:320px;object-fit:cover;border-radius:7px;margin-bottom:3px;cursor:pointer;background:#dfe5e7}
.wcl-bph{width:240px;max-width:100%;height:170px;border-radius:7px;margin-bottom:3px;background:#dfe5e7;display:grid;place-items:center;font-size:30px;color:#8696a0;cursor:pointer}.wcl-bph.st{width:110px;height:110px}
.wcl-bst{display:block;width:110px;height:auto}
.wcl-baud{display:block;width:250px;max-width:100%;height:42px}.wcl-bvid{display:block;max-width:min(260px,100%);max-height:320px;border-radius:7px}
html body dialog.wcl-dlg .wcl-bmd{display:inline-flex;align-items:center;min-height:32px!important;padding:3px 11px!important;border-radius:999px!important;border:1px solid #b5dccb!important;background:#fff!important;color:#075e54!important;font-size:13.5px!important;font-weight:700;margin:2px 4px 2px 0;text-decoration:none;white-space:nowrap}
html body dialog.wcl-dlg .wcl-more{align-self:center;margin:4px 0}
.wcl-cvf{flex:none;display:grid;grid-template-columns:40px minmax(0,1fr) 40px 46px;gap:6px;align-items:end;padding:6px 8px;background:#f0f2f5;border-top:1px solid #dfe6f2}
.wcl-cvst{grid-column:1/-1;font-size:12.5px;font-weight:700;color:#8f231b;background:#fff3f1;border:1px solid #f1c2bb;border-radius:10px;padding:4px 9px;line-height:1.35}
html body dialog.wcl-dlg .wcl-ta{width:100%;min-height:44px!important;max-height:140px;resize:none;border-radius:22px!important;border:1px solid #d1d7db!important;padding:10px 14px!important;font-size:16px!important;line-height:1.35;background:#fff!important;color:#111b21!important;box-sizing:border-box;font-family:inherit;display:block}
html body dialog.wcl-dlg .wcl-send{width:46px;height:46px!important;min-height:46px!important;padding:0!important;border-radius:999px!important;border:0!important;background:#00a884!important;color:#fff!important;font-size:20px!important;line-height:1}
html body dialog.wcl-dlg .wcl-send:disabled{background:#9fb0aa!important}
html body dialog.wcl-dlg .wcl-fb{width:40px;height:40px!important;min-height:40px!important;padding:0!important;border-radius:999px!important;border:1px solid #d1d7db!important;background:#fff!important;color:#1d3160!important;font-size:19px!important;line-height:1;align-self:end;margin-bottom:3px}
html body dialog.wcl-dlg .wcl-fb:disabled{opacity:.45}
.wcl-rec{grid-column:2/4;align-self:center;font-size:15px;font-weight:800;color:#c0392b;background:#fff;border:1.5px solid #f1c2bb;border-radius:22px;padding:10px 14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.wcl-bm{font-weight:800;color:#075e54}
.wcl-cvmenu{position:absolute;right:8px;top:58px;z-index:5;width:min(330px,calc(100% - 16px));border:1px solid #c9d4e8;border-radius:16px;background:#fff;box-shadow:0 12px 30px rgba(10,20,50,.25);padding:10px;display:grid;gap:7px}
.wcl-zoom{position:absolute;inset:0;z-index:9;background:rgba(0,0,0,.93);display:grid;place-items:center;cursor:zoom-out}.wcl-zoom img{max-width:100%;max-height:100%}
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
  BAD = 0; S.lk = false; S.lmsg = ''; listen(); sessOn(); paint();
}
async function makeCode() {
  const v1 = String($('wclC1')?.value || '').trim(), v2 = String($('wclC2')?.value || '').trim();
  if (v1.length < 4) { S.lmsg = '✕ Code kam az kam 4 hindse'; paint(); return; }
  if (v1 !== v2) { S.lmsg = '✕ Dono code ek jaise nahi'; paint(); return; }
  try {
    const a = new Uint8Array(12); crypto.getRandomValues(a); const gs = Array.from(a, b => b.toString(16).padStart(2, '0')).join(''), gc = await hashOf(v1, gs);
    await A.cloud.setWaSaafLock(gc, gs); if (!S) return;
    S.cfg = { gc, gs }; S.lk = false; S.lmsg = ''; listen(); sessOn(); paint(); A.notice?.('🔒 Code save — har dafa isi se khulegi');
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
  try { S.un = A.cloud.listenWaSaaf((d, er, fc) => { if (!S) return; if (!er) { const f = !!fc; if (f && !S.fc) S.fcAt = Date.now(); S.fc = f; S.nb = netBad(); } if (er) { S.err = '✕ List nahi khuli: ' + msg(er); } else { S.D = d || {}; S.err = ''; const jb = S.D.jb; if (S.sent && jb && jb.id === S.sent) S.sent = ''; } bodyPaint(); if (S.cv) cvStat(); }); }
  catch (e) { S.err = '✕ ' + msg(e); }
  try { S.ung = A.cloud.listenWaSaafGh((d, er) => { if (!S || er) return; S.G = new Set(Array.isArray(d?.g) ? d.g.map(String) : []); S.F = new Set(Array.isArray(d?.f) ? d.f.map(String) : []); S.N = (d && d.nm && typeof d.nm === 'object') ? d.nm : {}; S.gp.clear(); bodyPaint(); }); } catch {}   // v1.2: 👻 · v1.8: ⚡ S.F
}
function stHTML() {
  if (!S.D) return '<div class="wcl-st">⏳ PC ki list aa rahi hai…</div>';
  const D = S.D, out = [];
  if (S.err) out.push(`<div class="wcl-st bad">${esc(S.err)}</div>`);
  const old = D.at ? Date.now() - D.at : 0;
  const nb = netBad();   // v2.5: 📶 phone ka net — PC ko ilzam nahi
  if (nb && !(old > 12 * 60000)) out.push(`<div class="wcl-st bad">${esc(NET_TXT)}</div>`);
  if (!D.at) out.push('<div class="wcl-st bad">⚪ PC ne abhi list nahi bheji — PC on ho to 1-2 min mein aayegi (naya update lagne ke baad).</div>');
  else if (old > 12 * 60000) out.push(nb ? `<div class="wcl-st bad">${esc(NET_TXT)} (PC ki aakhri khabar ${esc(ago(D.at))} pehle)</div>` : `<div class="wcl-st bad">⚪ PC ${esc(ago(D.at))} se chup — jo hatayenge woh PC on hote hi hogi.</div>`);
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
  if (S.G && S.G.size) out.push(`<div class="wcl-st">👻 ${S.G.size} har dafa — parhne ke 10 s baad · 🎤 sunne ke baad · khabar: ${D.rs && Number(D.rs.at) ? '✅' : '⏳'} parhi ${D.rs && Number(D.rs.pl) ? '✅' : '⏳'} suni</div>`);
  if (D.at && !D.dr) out.push('<div class="wcl-st bad">⚠️ PC par Google Drive ka folder nahi mila — PDF sirf PC (C:\\khata-sync\\wa-saaf\\pdf) mein bachegi.</div>');
  else if (D.pd) out.push(`<div class="wcl-st">📱 PC hotspot par — ${D.pd} backup Drive mein WiFi aate hi jayenge.</div>`);
  if (D.at && !D.ed) out.push('<div class="wcl-st">⚠️ PC par Edge nahi mila — backup PDF ki jagah HTML file banegi.</div>');
  const jb = D.jb;
  if (jb && jb.r) {
    const r = Object.values(jb.r), ok = r.filter(x => x[0] === 'ok').length, bad = r.filter(x => x[0] === 'err').length;
    if (jb.st === 'wk') out.push(`<div class="wcl-st">⏳ PC kaam kar raha hai — ${ok + bad}/${r.length} (PDF + hatana, har chat ~15 s)</div>`);
    else if (jb.done && Date.now() - jb.done < 30 * 60000) out.push(`<div class="wcl-st ${bad ? 'bad' : 'ok'}">${ok ? `✅ ${ok} chat hat gayi — PDF Drive mein (🗂 Hataye hue)` : ''}${bad ? `${ok ? ' · ' : ''}✕ ${bad} nahi hui — line par wajah` : ''}</div>`);
  } else if (S.sent) out.push('<div class="wcl-st">⏳ Hukum PC ko gaya — jawab ka intezar…</div>');
  return out.join('');
}
function jsHTML(k) {
  const j = jbOf(k); if (!j) return '';
  if (j[0] === 'q') return '<span class="wcl-js">⏳ line mein</span>';
  if (j[0] === 'wk') return `<span class="wcl-js">⏳ ${esc(j[1] || 'ho raha')}</span>`;   // v1.5: PC ka qadam
  if (j[0] === 'ok') return `<span class="wcl-js ok">✅ hati${Number(j[7]) ? ' · ' + Number(j[7]) + ' s' : ''}${Number(j[5]) ? ' · 📞 ' + Number(j[5]) : ''}</span>`;
  return `<span class="wcl-js bad" style="white-space:normal">✕ nahi${j[1] ? ' — ' + esc(String(j[1]).slice(0, 110)) : ''}</span>`;   // v1.7: wajah saamne
}
// v1.5: 👻 wali chat ka haal (PC rs.w = [[key, due, wv, q]])
function ghTxt(k) {
  const w = ((S.D && S.D.rs && Array.isArray(S.D.rs.w)) ? S.D.rs.w : []).find(x => String(x[0]) === k);
  if (!w) return '<b style="color:#6a3fb5">parhte / sunte hi hategi</b>';
  if (Number(w[3])) return '<b style="color:#8f231b">🧹 hat rahi…</b>';
  if (Number(w[2])) return `<b style="color:#6a3fb5">🎤 ${Number(w[2])} awaz suni nahi — sunte hi hategi</b>`;
  return '<b style="color:#6a3fb5">⏳ parh li — thori der mein hategi</b>';
}
// v1.6: saamne sirf EK chhota laal chip — poori baat ⋮ mein (stHTML)
function warnTxt() {
  if (!S || !S.D) return '';
  const D = S.D, L = [];
  if (S.err) L.push('✕ List nahi khuli');
  const old = D.at ? Date.now() - D.at : 0;
  const nb = netBad();
  if (nb && !(old > 12 * 60000)) L.push('📶 Net kamzor');
  if (!D.at) L.push('⚪ PC ki list nahi');
  else if (old > 12 * 60000) L.push(nb ? '📶 Phone ka net' : '⚪ PC chup');
  else if (!D.op) L.push('🔴 WhatsApp juda nahi');
  else if (D.hl && Number(D.hl.ok) === 0) L.push('🔴 Pin se jorein');
  const ak = D.ak;
  if (D.at && D.op && ak && Number(ak.ok) === 0 && Number(ak.ask) && Date.now() - Number(ak.ask) > 3 * 60000 && Number(ak.miss) > 0 && !L.some(x => /Pin/.test(x))) L.push('🔑 Pin se jorein');
  if (D.at && !D.dr) L.push('⚠️ Drive nahi');
  const jb = D.jb;
  if (jb && jb.r && jb.st !== 'wk' && jb.done && Date.now() - jb.done < 30 * 60000 && Object.values(jb.r).some(x => x[0] === 'err')) L.push('✕ nahi hati');
  return L.length ? L[0] + (L.length > 1 ? ' +' + (L.length - 1) : '') : '';
}
const isOn = k => !!S && ((!!S.F && S.F.has(k)) || (!!S.G && S.G.has(k)));
// 🗄 v2.6: ⚡ Foran = Archive (⋮ ke andar), saamne nahi
const isAr = o => !!S && !!S.F && S.F.has(o.k);
const arSeen = () => { try { return Number(localStorage.getItem('sam-wcl-arsn')) || 0; } catch { return 0; } };
const arNew = L => { const s0 = arSeen(); return L.filter(o => Number(o.t) > s0).length; };
function arMark(L) { const mx = Math.max(0, ...L.map(o => Number(o.t) || 0)); if (mx > arSeen()) { try { localStorage.setItem('sam-wcl-arsn', String(mx)); } catch {} } }
// v1.9 (app v2.500.0): patli 2 line — naam dabao = chat, ▾ = chips. Nishan: ⚡ neela · 👻 jamni · 🗑 grey (hatai = ⋮ ke andar alag list)
function rowHTML(o) {
  const fg = !!S.F && S.F.has(o.k), j = jbOf(o.k), gh = fg || (!!S.G && S.G.has(o.k)), gp = S.gp.has(o.k), a = o.ar || null, op = S.open === o.k;
  const fw = fg && S.D && S.D.rs && Array.isArray(S.D.rs.fw) && S.D.rs.fw.map(String).includes(o.k);
  const why = j && j[0] === 'err' && j[1] ? ` · <b style="color:#8f231b">${esc(j[1])}</b>` : '';
  const num = o.nm && o.p ? esc(pretty(o.p)) + ' · ' : '';
  const pre = !a && !o.t && !o.n && gh;   // v2.1: pehle se laga — abhi koi chat nahi
  const l2 = a
    ? `${fg ? '<b style="color:#0d47a1">aate hi hategi</b> · ' : gh ? ghTxt(o.k) + ' · ' : ''}${num}🧹 ${esc(dt(a.at))}${a.c > 1 ? ' · ' + a.c + ' dafa' : ''}${a.cn ? ' · 📞 ' + a.cn + ' call' : ''}${a.st === 'r' ? ' · <b style="color:#8f231b">⏳ phone par nahi hati — dobara hategi</b>' : ''}`
    : `${fw ? '<b style="color:#0d47a1">sirf yahan hai — phone se hat chuki</b> · ' : fg ? '<b style="color:#0d47a1">aate hi phone se hat-ti hai</b> · ' : gh ? ghTxt(o.k) + ' · ' : ''}${num}${pre ? 'abhi koi chat nahi — pehle se laga hai' : ''}${o.t ? esc(ago(o.t)) : ''}${o.n ? ' · 💬 ' + o.n : ''}${o.md ? ' · 📎 ' + o.md : ''}${why}`;
  const tag = (fg ? '<span class="wcl-tag fg">⚡ Foran</span>' : gh ? '<span class="wcl-tag gh">👻 Snapchat</span>' : '') + (a ? `<span class="wcl-tag ar">🗑 hatai${a.last ? ' · PDF' : ''}</span>` : '');
  const wa = waLink(o.p || (a && a.p) || '');
  const kk = esc(o.k), dis = gp ? ' disabled' : '';
  let chips = '';
  if (op) {
    const tg = `<button type="button" class="wcl-c fg${fg ? ' is-in' : ''}" data-wcl-f="${kk}"${dis}>${gp ? '⏳ …' : fg ? '⚡ Foran ghayab · ON' : '⚡ Foran ghayab'}</button>${fg ? '' : `<button type="button" class="wcl-c gh${gh ? ' is-in' : ''}" data-wcl-g="${kk}"${dis}>${gp ? '⏳ …' : gh ? '👻 Snapchat jaisa · ON' : '👻 Snapchat jaisa'}</button>`}`;
    chips = `<div class="wcl-rc">${a
      ? `${gh ? `<button type="button" class="wcl-c" data-wcl-u="${kk}"${dis}>${gp ? '⏳ …' : '↩ Aage na hatao'}</button>` : tg}${wa ? `<a class="wcl-chip grn" href="${esc(wa)}" target="_blank" rel="noopener">💬 WhatsApp mein baat</a>` : ''}`
      : pre ? `${tg}<button type="button" class="wcl-c" data-wcl-u="${kk}"${dis}>${gp ? '⏳ …' : '↩ List se hatao'}</button>${wa ? `<a class="wcl-chip grn" href="${esc(wa)}" target="_blank" rel="noopener">💬 WhatsApp mein baat</a>` : ''}`
      : `<button type="button" class="wcl-c" data-wcl-o="${kk}">💬 Chat kholo</button>${tg}${fw ? `<button type="button" class="wcl-c red" data-wcl-x="${kk}">🧹 Yahan se bhi hatao</button>` : `<button type="button" class="wcl-c red" data-wcl-d="${kk}">🗑 Mukammal delete</button>`}`}</div>`
      + (a ? `<div class="wcl-note">📄 Purani chat: Drive › Blue Khata Backup › WhatsApp chats › <b>${esc(a.f || '')}</b>${a.last ? `<br>${esc(a.last)}` : '<br>Khali chat thi — PDF nahi.'}${a.cur ? `<br>🔁 Nayi baat (khud): ${esc(a.cur)}` : ''}<br>Hatai chat WhatsApp ke andar wapas nahi aati — purani baat sirf is PDF mein.${gh ? ' ↩ dabane se aage ki chat WhatsApp mein aam tarah rahegi.' : ''}</div>` : '');
  }
  return `<div class="wcl-r2${fg ? ' fg' : gh ? ' gh' : a ? ' ar' : ''}"><div class="wcl-rh"><div class="wcl-m" ${a || pre ? 'data-wcl-h' : 'data-wcl-o'}="${kk}"><div class="wcl-l1x"><span class="wcl-l1">${esc(o.nm || pretty(o.p) || 'Bina number')}</span>${tag}</div><div class="wcl-l2">${l2}</div></div>${jsHTML(o.k)}<button type="button" class="wcl-dd${op ? ' is-in' : ''}" data-wcl-h="${kk}" aria-label="Is chat ke kaam">${op ? '▴' : '▾'}</button></div>${chips}</div>`;
}
// ＋ v2.1 (app v2.502.0): naya contact PEHLE SE ⚡ / 👻 par — phone ki contact list (Android) ya number likh kar. Key = PC wala normPh (03… / bahar ka country code ke saath)
const UD = s => String(s || '').replace(/[۰-۹]/g, c => String(c.charCodeAt(0) - 1776)).replace(/[٠-٩]/g, c => String(c.charCodeAt(0) - 1632));
function phKey(x) {
  let d = UD(x).replace(/\D/g, ''); if (d.startsWith('00')) d = d.slice(2);
  if (d.length === 12 && d.startsWith('92')) d = '0' + d.slice(2); else if (d.length === 10 && d.startsWith('3')) d = '0' + d;
  return (/^03\d{9}$/.test(d) || (/^[1-9]\d{9,12}$/.test(d) && !/^92/.test(d))) ? d : '';
}
const nmClean = s => String(s || '').replace(/[\t\n\r|"\\{}<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 40);
const canPick = () => { try { return !!(navigator.contacts && navigator.contacts.select); } catch { return false; } };
function adHTML() {
  const a = S.ad; if (!a) return '';
  const b = a.busy ? ' disabled' : '';
  return `<div class="wcl-ad"><b>＋ Naya contact pehle se lagao</b>
    <div class="wcl-adr"><input id="wclAn" type="tel" inputmode="tel" autocomplete="off" placeholder="Number 0300… / +966…"><input id="wclAm" type="text" autocomplete="off" placeholder="Naam (marzi)"><button type="button" class="wcl-add" data-wcl="adn" aria-label="List mein daalo">＋</button></div>
    <div class="wcl-adb">${canPick() ? `<button type="button" class="wcl-c" data-wcl="adp"${b}>👤 Contact chuno</button>` : '<small>👤 Contact list sirf Android phone par khulti hai — yahan number likhein.</small>'}</div>
    ${a.L.length ? `<div class="wcl-adl">${a.L.map((o, i) => `<span>${esc(o.nm || pretty(o.k))}<button type="button" data-wcl-ax="${i}" aria-label="Hatao">✕</button></span>`).join('')}</div>` : ''}
    ${a.msg ? `<small style="color:#8f231b">${esc(a.msg)}</small>` : ''}
    <div class="wcl-adb"><button type="button" class="wcl-c fg" data-wcl-am="f"${b}>${a.busy === 'f' ? '⏳ …' : '⚡ Foran ghayab lagao'}</button><button type="button" class="wcl-c gh" data-wcl-am="g"${b}>${a.busy === 'g' ? '⏳ …' : '👻 Snapchat jaisa lagao'}</button><button type="button" class="wcl-c" data-wcl="add">✕ Band</button></div>
    <small>Is number ka pehla paigham aate hi yehi qaida chalega. PC band ho to PC chalne par.</small></div>`;
}
function adPaint() {
  const e = $('wclAd'); if (!e || !S) return;
  if (!S.ad || S.tab !== 'c') { e.innerHTML = ''; return; }
  const n = $('wclAn'), m = $('wclAm'), nv = n ? n.value : '', mv = m ? m.value : '', fo = document.activeElement && document.activeElement.id;
  e.innerHTML = adHTML();
  if ($('wclAn')) $('wclAn').value = S.ad.keep ? nv : ''; if ($('wclAm')) $('wclAm').value = S.ad.keep ? mv : ''; S.ad.keep = true;
  if (fo === 'wclAn' || fo === 'wclAm') { try { $(fo)?.focus({ preventScroll: true }); } catch {} }
}
function adPut(k, nm) { const a = S.ad; if (!a || !k) return false; const o = a.L.find(x => x.k === k); if (o) { if (nm && !o.nm) o.nm = nm; return true; } if (a.L.length >= 20) { a.msg = 'Ek dafa mein 20 tak.'; return false; } a.L.push({ k, nm }); return true; }
function adTyped() {
  const a = S.ad, n = $('wclAn'), m = $('wclAm'); if (!a || !n) return true;
  const raw = n.value.trim(); if (!raw) return true;
  const k = phKey(raw); if (!k) { a.msg = 'Number sahi nahi — 03001234567 ya bahar ka +966… country code ke saath likhein.'; return false; }
  a.msg = ''; if (adPut(k, nmClean(m ? m.value : ''))) { a.keep = false; return true; } return false;
}
async function adPick() {
  const a = S.ad; if (!a || !canPick()) return;
  let R = []; try { R = await navigator.contacts.select(['name', 'tel'], { multiple: true }); } catch (e) { if (S && S.ad) { S.ad.msg = 'Contact list nahi khuli — number likh kar lagayein.'; adPaint(); } return; }
  if (!S || !S.ad) return; let bad = 0;
  for (const c of R || []) { let k = ''; for (const t of (c && c.tel) || []) { k = phKey(t); if (k) break; } if (k) adPut(k, nmClean(c && c.name && c.name[0])); else bad++; }
  S.ad.msg = bad ? bad + ' contact ka number sahi nahi tha — chhor diya.' : ''; adPaint();
}
async function adApply(mode) {
  const a = S.ad; if (!a || a.busy) return;
  if (!adTyped()) { adPaint(); return; }
  if (!a.L.length) { a.msg = 'Pehle number likhein ya contact chunein.'; adPaint(); return; }
  const G = new Set(S.G || []), F = new Set(S.F || []);
  for (const o of a.L) { if (mode === 'f') F.add(o.k); else if (!F.has(o.k)) G.add(o.k); }
  if (G.size > 100 || F.size > 100) { a.msg = 'Hadd 100 contact — pehle kuch band karein.'; adPaint(); return; }
  const nm = {}; for (const [k, v] of Object.entries(S.N || {})) if ((G.has(k) || F.has(k)) && v) nm[k] = nmClean(v);
  for (const o of a.L) if (o.nm) nm[o.k] = o.nm;
  const n = a.L.length; a.busy = mode; a.msg = ''; adPaint();
  try { await A.cloud.setWaSaafGh([...G], [...F], nm); if (S) { S.ad = null; S.flt = 'all'; bodyPaint(); } A.notice?.((mode === 'f' ? '⚡ ' : '👻 ') + n + ' contact pehle se lag gaya'); }
  catch (e) { if (S && S.ad) { S.ad.busy = ''; S.ad.msg = '✕ ' + msg(e); adPaint(); } }
}
// 🧹 v2.0 (app v2.501.0): ⚡ wali chat Blue Khata se bhi hatao — PC: PDF Drive mein + apni copy saaf (WhatsApp se pehle hi hat chuki)
async function fwClear(key) {
  if (!S) return;
  if (busy()) { A.notice?.('⏳ PC pehla kaam kar raha hai — thori der mein'); return; }
  const o = data().chats.find(x => x.k === key) || {}, nm = o.nm || pretty(o.p) || key;
  if (!confirm(`🧹 ${nm}\n\nYeh chat Blue Khata se bhi hat jayegi. Pehle PC is ki PDF aap ki Google Drive mein banayega, phir yahan se saaf.\n\n⚡ Foran ghayab ON rahega — naya paigham aaye to chat yahan dobara banegi.\n\nTheek hai?`)) return;
  const id = 'f' + Date.now();
  S.sent = id; S.open = ''; bodyPaint();
  try { await A.cloud.setWaSaafJob({ id, ps: [key], a: 'fw' }); A.notice?.('🧹 Hukum PC ko gaya — PDF ban kar yahan se hategi'); }
  catch (e) { if (S) { S.sent = ''; bodyPaint(); } A.notice?.('✕ Hukum nahi gaya: ' + msg(e)); }
}
// ↩ v1.9: ⚡ + 👻 dono band = aage ki chat WhatsApp mein aam
async function offBoth(key) {
  if (!S || S.gp.has(key)) return;
  const G = new Set(S.G || []), F = new Set(S.F || []); G.delete(key); F.delete(key);
  S.gp.add(key); bodyPaint();
  try { await A.cloud.setWaSaafGh([...G], [...F]); A.notice?.('↩ Band — ab is ki nayi chat WhatsApp mein rahegi'); }
  catch (e) { if (S) { S.gp.delete(key); bodyPaint(); } A.notice?.('✕ ' + msg(e)); }
}
const FLT = [['all', 'Sab chats'], ['f', '⚡ Foran ghayab'], ['g', '👻 Snapchat jaisa'], ['p', 'Aam chats']];
const fltOk = (o, f) => { const fg = !!S.F && S.F.has(o.k), gh = !fg && !!S.G && S.G.has(o.k); return f === 'f' ? fg : f === 'g' ? gh : f === 'p' ? (!fg && !gh) : true; };
function archHTML(a) {
  const wa = waLink(a.p), open = S.open === a.k;
  return `<div class="wcl-h" data-wcl-h="${esc(a.k)}"><div class="wcl-l1">${esc(a.nm || pretty(a.p) || a.k)}</div>
    <div class="wcl-l2">${a.nm && a.p ? esc(pretty(a.p)) + ' · ' : ''}🧹 ${esc(dt(a.at))}${a.c > 1 ? ' · ' + a.c + ' dafa' : ''}${a.gh ? ' · 👻 ' + a.gh : ''}${a.cn ? ' · 📞 ' + a.cn + ' call' : ''}${a.last ? ' · 📄 PDF' : ' · khali chat thi'}${a.st === 'v' ? ' · <b style="color:#0d6b3c">✅ phone se hati</b>' : a.st === 'r' ? ' · <b style="color:#8f231b">⏳ phone par nahi hati — dobara hategi</b>' : ''}</div>
    ${open ? `<div class="wcl-note">📂 Drive: Blue Khata Backup › WhatsApp chats › <b>${esc(a.f || '')}</b>${a.last ? `<br>📄 ${esc(a.last)}` : ''}${a.cur ? `<br>🔁 Nayi baat (khud): ${esc(a.cur)}` : ''}<br>Wohi banda dobara likhe to us ki nayi chat bhi isi folder mein khud jati hai.</div>
    <div class="wcl-mv">${wa ? `<a class="wcl-chip grn" href="${esc(wa)}" target="_blank" rel="noopener">💬 WhatsApp kholo (dobara baat)</a>` : ''}</div>` : ''}</div>`;
}
function menuHTML(d) {
  const t = (k, l) => `<button type="button" class="wcl-chip${S.tab === k ? ' is-in' : ''}" data-wcl-t="${k}">${l}</button>`;
  return `<div class="wcl-menu"><div class="wcl-mt">🩺 Haal · 💬 ${d.live} chats · 🗂 ${d.arch.length} hatai${S.pre && S.pre.size ? ' · ⚡ ' + S.pre.size + ' tayyar' : ''}</div>${stHTML() || '<div class="wcl-st ok">✅ Sab theek</div>'}
    <div class="wcl-mt">🧰 Kaam</div><div class="wcl-mv"><button type="button" class="wcl-chip${S.tab === 'h' ? ' is-in' : ''}" data-wcl-t="${S.tab === 'h' ? 'c' : 'h'}">🗑 Hatai hui chats (${d.chats.filter(o => o.ar && !isOn(o.k)).length})</button><button type="button" class="wcl-chip${S.tab === 'a' ? ' is-in' : ''}" data-wcl-t="${S.tab === 'a' ? 'c' : 'a'}">🗄 Archive · ⚡ (${d.chats.filter(isAr).length})${(() => { const n = arNew(d.chats.filter(isAr)); return n && S.tab !== 'a' ? ` <b class="wcl-bn">${n} naye</b>` : ''; })()}</button><button type="button" class="wcl-chip" data-wcl="pub">🔄 PC se taza list</button><button type="button" class="wcl-chip" data-wcl="hide">${HID() ? '🙈 Screen chhupi hai · dikhao' : '🙈 Screen chhupao'}</button><button type="button" class="wcl-chip" data-wcl="code">🔒 Code badlo</button>${S.sel.size ? '<button type="button" class="wcl-chip red" data-wcl="clr">✕ Chunao saaf</button>' : ''}</div>
    <div class="wcl-note">💾 PC aap ke WhatsApp ki har chat (aaye + gaye paigham, tasveer, awaz) ki copy rakhta hai — PC aur aap ki Drive mein. 💬 Naam dabayein = poori chat yahan + neeche se jawab (aap ke number se); chat sirf khuli rehne tak app mein, band karte hi mit jati hai.<br>🗑 Mukammal delete = poori chat abhi hati (naya paigham aaye to chat wapas aa kar rehti hai). Hatane se pehle: purani chat phone se mangwata hai (azmaish), phir PDF (upar naam + number, neeche chat, reply, tasveerein) Drive mein, phir WhatsApp ki apni 'Delete chat' — aap ke phone se bhi poori line gayab.<br>👻 Snapchat jaisa: chat ke 👻 chip ko dabayein — us ka paigham aap phone par parhte hi PC pehle PDF Drive mein, phir poori chat (aap ke jawab bhi) hata deta hai. Na parha paigham nahi hatta.<br>📞 WhatsApp calls: ${S.D && S.D.cl ? (S.D.cl.why ? '✕ ' + esc(S.D.cl.why) : '✅ PC ne tareeqa seekh liya — hatai chat wale ki calls bhi khud hatengi (azmaish)') : 'PC abhi seekh raha hai — phone par kisi bhi contact ki EK WhatsApp call haath se delete karein (Calls → call par lamba dabayein → Delete), PC wahi tareeqa seekh lega. Tab tak calls nahi hatti.'} Phone ki SIM calls = phone ka 🧹 tile.<br>🔁 Hataya hua paigham WhatsApp mein wapas nahi aata — sirf Drive ki PDF.</div></div>`;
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
  const d = data(), q = norm(S.q), hT = S.tab === 'h', aT = S.tab === 'a';
  const hat = d.chats.filter(o => o.ar && !isOn(o.k)), all0 = d.chats.filter(o => !o.ar || isOn(o.k));   // v1.9: hatai hui = ⋮ ke andar alag
  const arc = all0.filter(isAr), base = all0.filter(o => !isAr(o));   // v2.6: ⚡ = 🗄 Archive (⋮ ke andar)
  const f = (hT || aT || S.flt === 'f') ? 'all' : (S.flt || 'all');
  const L = (hT ? hat : aT ? arc : (q ? all0 : base)).filter(o => fltOk(o, f) && match(o, q));   // search likho = archive wali bhi
  if (aT) arMark(arc);
  const bd = $('wclBdg'); if (bd) { const n = aT ? 0 : arNew(arc); bd.textContent = n ? String(n) : ''; bd.style.display = n ? '' : 'none'; }
  let h = !S.D ? '<div class="wcl-st">⏳ PC ki list aa rahi hai…</div>' : (S.sent && !(S.D.jb && S.D.jb.st === 'wk') ? '<div class="wcl-st">⏳ Hukum PC ko gaya — jawab ka intezar…</div>' : '');
  h += L.length ? L.slice(0, 400).map(o => rowHTML(o)).join('') : `<div class="wcl-empty">${hT ? (q ? 'Koi nahi mila.' : 'Koi hatai hui chat nahi.') : aT ? (q ? 'Koi nahi mila.' : '🗄 Archive khali — kisi chat ke ▾ mein ⚡ Foran ghayab lagayein to wo yahan aa jayegi.') : S.D && S.D.at ? (q || f !== 'all' ? 'Koi nahi mila.' : S.D.hl && Number(S.D.hl.ok) === 0 ? 'List khali — upar laal chip dabayein.' : 'PC ne abhi koi chat nahi dekhi. Naya paigham aate hi yahan aayegi — ya 📲 WhatsApp Parchi Sale → ⋮ → ⚙️ WhatsApp setting → ① 🔢 Pin se dobara jorein: phir haal ki saari chats khud aa jayengi.') : (S.D ? '⏳ …' : '')}</div>`;
  e.innerHTML = h;
  const w = $('wclWarn'), wt = warnTxt(), cur = (FLT.find(x => x[0] === f) || FLT[0])[1];
  if (w) { w.innerHTML = (wt ? `<button type="button" class="wcl-warn" data-wcl="menu" title="Poori baat">${esc(wt)}</button>` : '') + (hT || aT ? '' : `<button type="button" class="wcl-add${S.ad ? ' is-in' : ''}" data-wcl="add" aria-label="Naya contact pehle se lagao">＋</button>`) + (hT ? `<button type="button" class="wcl-flt is-in" data-wcl-t="c">🗑 Hatai · ${hat.length} ✕</button>` : aT ? `<button type="button" class="wcl-flt is-in" data-wcl-t="c">🗄 Archive · ${arc.length} ✕</button>` : `<button type="button" class="wcl-flt${f !== 'all' ? ' is-in' : ''}" data-wcl="flt">${esc(f === 'all' ? 'Filter' : cur.split(' ').slice(0, 2).join(' '))} ▾</button>`); $('wclSr')?.classList.toggle('w', !!wt); }
  const fd = $('wclFd'); if (fd) { fd.style.display = (S.fo && !hT && !aT) ? '' : 'none'; fd.innerHTML = (S.fo && !hT && !aT) ? FLT.map(x => x[0] === 'f' ? `<button type="button" class="wcl-fi" data-wcl-t="a"><span>🗄 Archive · ⚡ Foran ghayab</span><i>${arc.length}</i></button>` : `<button type="button" class="wcl-fi${x[0] === f ? ' is-in' : ''}" data-wcl-fl="${x[0]}"><span>${x[0] === f ? '✓ ' : ''}${esc(x[1])}</span><i>${base.filter(o => fltOk(o, x[0])).length}</i></button>`).join('') + `<button type="button" class="wcl-fi" data-wcl-t="h"><span>🗑 Hatai hui chats</span><i>${hat.length}</i></button>` : ''; }
  const sub = $('wclSub'); if (sub) sub.textContent = hT ? `🗑 Hatai hui chats · ${hat.length}` : aT ? `🗄 Archive · ⚡ ${arc.length} · sirf yahan, phone par nahi` : `${d.live} chats · ⚡ ${S.F ? S.F.size : 0} · 👻 ${S.G ? S.G.size : 0}${S.D && S.D.at ? ' · 🖥 ' + ago(S.D.at) : ''}`;
  adPaint();
  ftPaint();
}
function ftPaint() {
  const f = $('wclFt'); if (!f || !S) return;
  f.style.display = 'none'; return;   // v1.6: kai chats ek saath nahi — har chat ka apna 🗑 chip
  const n = S.sel.size, b = busy();
  f.style.display = (!S.lk && S.tab === 'c' && n) ? '' : 'none';
  f.innerHTML = `<button type="button" class="wcl-ah${S.ah ? ' is-in' : ''}" data-wcl="ah" title="Aage bhi har dafa — har nayi baat parhte / awaz sunte hi khud hategi">${S.ah ? '☑' : '☐'} 👻 Har dafa</button><button type="button" class="wcl-go" data-wcl="go"${b ? ' disabled' : ''}>${b ? '⏳ PC pehla kaam kar raha hai…' : `🧹 ${n} hatao — pehle PDF`}</button><button type="button" class="wcl-chip" data-wcl="clr">✕</button>`;
}
function paint() {
  const d = dlg(); if (!d || !S) return;
  const q = $('wclQ'), qf = !!q && document.activeElement === q; if (q) S.q = q.value;
  if (S.lk) {
    d.innerHTML = `<div class="wcl-hd"><button type="button" class="wcl-x bk" data-wcl="back" aria-label="Wapas">‹</button><div><b>🧹 WhatsApp saaf</b><small>🔒 Code se khulti hai</small></div></div><div class="wcl-scroll">${lockHTML()}</div>`;
    setTimeout(() => { $('wclQ0')?.focus(); if (!$('wclQ0')) $('wclC1')?.focus(); }, 40);
    return;
  }
  if (S.cv) { cvShell(); return; }   // v1.3: 💬 chat
  d.innerHTML = `<div class="wcl-hd"><button type="button" class="wcl-x bk" data-wcl="back" aria-label="Wapas">‹</button><div><b>🧹 WhatsApp saaf</b><small id="wclSub"></small></div><button type="button" class="wcl-x mn" data-wcl="menu" aria-label="Mazeed">⋮<i class="wcl-bdg" id="wclBdg" style="display:none"></i></button></div>
    <div class="wcl-scroll">${S.menu ? menuHTML(data()) : ''}${S.code ? codeHTML() : ''}<div class="wcl-sr" id="wclSr"><input class="wcl-in" id="wclQ" type="search" placeholder="🔍 Naam / number" value="${esc(S.q || '')}"><span id="wclWarn" class="wcl-rt"></span></div><div id="wclFd" class="wcl-fd" style="display:none"></div><div id="wclAd"></div><div id="wclBody" style="display:grid;gap:6px"></div></div>
    <div class="wcl-ft" id="wclFt" style="display:none"></div>`;
  bodyPaint();
  if (qf) { const q2 = $('wclQ'); if (q2) { try { q2.focus({ preventScroll: true }); q2.setSelectionRange(q2.value.length, q2.value.length); } catch {} } }
}
async function go() {
  const ps = [...S.sel]; if (!ps.length || busy()) return;
  const d = data(), names = ps.map(k => { const o = d.chats.find(x => x.k === k); return o ? (o.nm || pretty(o.p) || k) : k; });
  const ah = !!S.ah;
  if (!confirm(`${ps.length} chat hatani hai:\n${names.slice(0, 8).join('\n')}${names.length > 8 ? '\n… +' + (names.length - 8) : ''}\n\nPehle PC har chat ki PDF aap ki Google Drive mein banayega, phir WhatsApp se hata dega (aap ke phone se bhi). Hatayi chat WhatsApp mein WAPAS NAHI aati — sirf Drive ki PDF.\n${ah ? '👻 AAGE BHI: in ki har nayi baat parhne ke 10 s baad, awaz sunne ke baad khud hategi (har dafa pehle PDF).\n' : ''}${S.D && S.D.cl && !S.D.cl.why ? 'Is contact ki WhatsApp calls bhi hatengi (azmaish).' : 'WhatsApp calls abhi nahi hatti (PC ne tareeqa nahi seekha).'}\n\nTheek hai?`)) return;
  const id = 'j' + Date.now();
  S.sent = id; ftPaint(); bodyPaint();
  try { await A.cloud.setWaSaafJob({ id, ps }); if (S) { S.sel.clear(); bodyPaint(); } A.notice?.('🧹 Hukum PC ko gaya — har line par haal aayega'); }
  catch (e) { if (S) { S.sent = ''; bodyPaint(); } A.notice?.('✕ Hukum nahi gaya: ' + msg(e)); return; }
  if (ah && S) {   // v1.5: 👻 aage bhi har dafa
    const G = new Set(S.G || []); for (const k of ps) G.add(k);
    for (const k of ps) S.gp.add(k);
    S.ah = false; bodyPaint();
    try { await A.cloud.setWaSaafGh([...G], [...(S.F || [])]); A.notice?.(`👻 ${ps.length} chat — aage bhi har dafa hategi`); }
    catch (e) { if (S) { for (const k of ps) S.gp.delete(k); bodyPaint(); } A.notice?.('✕ 👻 nahi laga: ' + msg(e)); }
  }
}
// 🗑 v1.6: Mukammal delete — EK chat (WAHI go(): confirm -> PDF Drive -> WhatsApp se hatao)
async function delOne(key) {
  if (!S) return;
  if (busy()) { A.notice?.('⏳ PC pehla kaam kar raha hai — thori der mein'); return; }
  S.sel = new Set([key]); S.ah = false;
  try { await go(); } finally { if (S) S.sel.clear(); }
}
// ⚡ v1.8 (app v2.499.0; v2.500.0 mein click theek): Foran ghayab — is chat ka paigham AATE hi PC WhatsApp se hata deta hai; parhna / jawab sirf yahan
async function foranToggle(key) {
  if (!S || S.gp.has(key)) return;
  const F = new Set(S.F || []), on = F.has(key);
  const o = data().chats.find(x => x.k === key) || {}, nm = o.nm || pretty(o.p) || key;
  if (!on && !confirm(`⚡ ${nm}\n\nIs ka har paigham AATE hi (2-3 second) PC phone ke WhatsApp se hata dega — parhne ka intezar nahi. Chat sirf yahan (Blue Khata) rahegi — yahan parhein, yahan se jawab / tasveer / awaz bhejein. Yahan se hatana ho to chat ka ▾ → 🧹 Yahan se bhi hatao (PDF Drive mein).\n\nPC band ho to paigham WhatsApp mein para rahega jab tak PC na chale. WhatsApp calls nahi hat-tin.\n\nTheek hai?`)) return;
  if (on) F.delete(key); else F.add(key);
  S.gp.add(key); bodyPaint();
  try { await A.cloud.setWaSaafGh([...(S.G || [])], [...F]); A.notice?.(on ? '⚡ Band — ' + nm : '⚡ Chalu — ' + nm + ': aate hi phone se hategi · chat ⋮ → 🗄 Archive mein'); }
  catch (e) { if (S) { S.gp.delete(key); bodyPaint(); } A.notice?.('✕ ' + msg(e)); }
}
// 🙈 v1.8: yeh screen ☰ / Dhoondo / Haal hi mein se chhupao — kholna = 🔍 Dhoondo mein khufia lafz (sirf is phone par, sirf hash)
const HID = () => { try { return localStorage.getItem('sam-wcl-hide') === '1'; } catch { return false; } };
async function hideToggle() {
  if (HID()) { if (!confirm('🙈 Screen dobara ☰ mein dikhayein?')) return; try { localStorage.removeItem('sam-wcl-hide'); localStorage.removeItem('sam-wcl-hk'); } catch {} window.ntWclHid?.(); A.notice?.('👁 Screen ab ☰ mein nazar aayegi'); if (S) { S.menu = false; paint(); } return; }
  const w = String(prompt('🙈 Khufia lafz rakhein (kam az kam 4 harf).\n\nIs ke baad "WhatsApp saaf" ☰, Dhoondo aur Haal hi mein — kahin nazar nahi aayega. Kholne ke liye: upar 🔍 Dhoondo mein yehi lafz likhein.\n\nLafz bhool gaye to screen nahi khulegi — yaad wala rakhein.') || '').trim().toLowerCase();
  if (!w) return; if (w.length < 4) { A.notice?.('✕ Kam az kam 4 harf'); return; }
  const w2 = String(prompt('Wohi lafz dobara likhein') || '').trim().toLowerCase(); if (w2 !== w) { A.notice?.('✕ Dono lafz ek jaise nahi'); return; }
  try {
    const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('ntwcl:' + w));
    localStorage.setItem('sam-wcl-hk', [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('')); localStorage.setItem('sam-wcl-hide', '1');
  } catch (e) { A.notice?.('✕ ' + msg(e)); return; }
  window.ntWclHid?.(); A.notice?.('🙈 Chhup gayi — kholna: 🔍 Dhoondo mein apna lafz'); if (S) { S.menu = false; paint(); }
}
// 👻 v1.2: Snapchat jaisa — chip dabao = PC ki list (waSaafGh) mein jodo / hatao
async function ghostToggle(key) {
  if (!S || S.gp.has(key)) return;
  const G = new Set(S.G || []), on = G.has(key);
  const o = data().chats.find(x => x.k === key) || {}, nm = o.nm || pretty(o.p) || key;
  if (!on && !confirm(`👻 ${nm}\n\nIs ka har paigham aap phone par PARHNE ke 10 s baad (🎤 awaz SUNNE ke baad) PC pehle PDF Google Drive mein banayega, phir poori chat (aap ke jawab bhi) WhatsApp se hata dega.\nNa parha paigham nahi hatega. Awaz na suni to parhne ke 3 min baad. Hataya hua WhatsApp mein wapas nahi aata — sirf Drive ki PDF.\n\nTheek hai?`)) return;
  if (on) G.delete(key); else G.add(key);
  S.gp.add(key); bodyPaint();
  try { await A.cloud.setWaSaafGh([...G], [...(S.F || [])]); A.notice?.(on ? '👻 Band — ' + nm : '👻 Chalu — ' + nm + ': parhte hi hategi'); }
  catch (e) { if (S) { S.gp.delete(key); bodyPaint(); } A.notice?.('✕ ' + msg(e)); }
}

// ---------- 💬 v1.3: chat kholo + yahan se jawab (malik ke apne number se — WhatsApp Web jaisa) ----------
// Naam dabao = chat. PC (wa-saaf v2.3) chat SIRF tab bhejta hai jab yeh khuli ho (blueAccess/waSaafCh) — band / ‹ = mit jati hai.
const DAYS = ['Itwaar', 'Peer', 'Mangal', 'Budh', 'Jumeraat', 'Jumma', 'Hafta'];
const tmS = sec => { const d = new Date(sec * 1000); let h = d.getHours(); const ap = h < 12 ? 'am' : 'pm'; h = h % 12 || 12; return `${h}:${String(d.getMinutes()).padStart(2, '0')} ${ap}`; };
const dkS = d => d.getFullYear() * 10000 + d.getMonth() * 100 + d.getDate();
const dayS = sec => { const d = new Date(sec * 1000), t = new Date(), y = new Date(); y.setDate(y.getDate() - 1); if (dkS(d) === dkS(t)) return 'Aaj'; if (dkS(d) === dkS(y)) return 'Kal'; return `${DAYS[d.getDay()]}, ${d.getDate()} ${MON[d.getMonth()]} ${d.getFullYear()}`; };
const mmss = s => { s = Math.round(Number(s) || 0); return s > 0 ? `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}` : ''; };
const TX_OLD = 5 * 60000;
const grow = t => { if (!t) return; t.style.height = 'auto'; t.style.height = Math.min(140, t.scrollHeight + 2) + 'px'; };
const HD_MAX = 900 * 1024;
// 📥 v1.4: list khuli = session — PC pehle se chats (wsp-) + HD tasveerein (wsi-) bhejta hai; band = sab mita
function sessOn() {
  if (!S || S.sess) return; S.sess = 1;
  S.lo = S.loAt = Date.now();
  S.clr = A.cloud.clearWaSaafView({ lo: S.lo });
  try { S.unp = A.cloud.listenWaSaafPre((L, er) => { if (!S || er || !Array.isArray(L)) return; S.pre = new Map(L.filter(d => d && d.k).map(d => [String(d.k), d])); const c = S.cv; if (c && !c.real && preUse(c)) cvPaint(); else bodyPaint(); }); } catch {}
  try { S.uni = A.cloud.listenWaSaafImg((L, er) => { if (S && !er && Array.isArray(L)) imgGot(L); }); } catch {}
  S.loT = setInterval(() => { if (!S || S.lk || !S.sess) return; netTick(); const now = Date.now(); if (now - S.loAt > 3 * 60000) { S.loAt = S.lo = now; cvW({ lo: now }).catch(() => {}); } }, 15000);
}
function sessOff() {
  if (!S) return;
  const was = S.sess; S.sess = 0;
  try { S.unp?.(); } catch {} try { S.uni?.(); } catch {} clearInterval(S.loT); S.unp = S.uni = null;
  for (const m of S.img.values()) { try { URL.revokeObjectURL(m.u); } catch {} }
  S.img.clear(); S.pre.clear();
  if (was || !S.lk) A.cloud.clearWaSaafView();   // lo 0 = PC pehle se wali chats + HD tasveerein mita deta hai
}
const mdOf = (c, i) => { const a = c && c.md[i]; if (a && a.u) return a; return (S && S.img.get(i)) || a || null; };   // tap wali (Mf) > HD (wsi) > intezar / ghalti
// pehle se aayi chat (sirf likhai) — asal chat aane tak
function preUse(c) {
  if (!S || !c || c.real) return false;
  const p = S.pre.get(c.k); if (!p) return false;
  if (c.D && c.D.pre && Number(c.D.at) >= Number(p.at)) return false;
  let L = []; try { L = JSON.parse(p.j || '[]'); } catch {}
  if (!Array.isArray(L)) return false;
  c.D = { k: c.k, tot: Number(p.tot) || L.length, op: Number(p.op) || 0, at: Number(p.at) || 0, ow: '', pre: 1 };
  c.msgs = L; if (!c.nm && p.nm) c.nm = String(p.nm);
  mergeTail(c);
  return true;
}
// ⚡ nayi baat (waSaafChN) ko chat mein jorna — sirf jab poori chat se nayi ho
function mergeTail(c) {
  const t = c.tl; if (!t || !c.D || !t.L.length) return false;
  if (!c.D.pre && t.at <= (Number(c.D.at) || 0)) return false;
  const idx = new Map(c.msgs.map((m, i) => [m.i, i])); let add = false;
  for (const v0 of t.L) { if (!v0 || !v0.i) continue; const v = { ...v0 }, i = idx.get(v.i); if (i != null) { const o = c.msgs[i]; if (!v.th && o.th) { v.th = o.th; if (o.tt) v.tt = o.tt; } c.msgs[i] = v; } else { c.msgs.push(v); idx.set(v.i, c.msgs.length - 1); add = true; } }
  if (add) c.msgs.sort((a, b) => a.t - b.t);
  if (t.tot) c.D = { ...c.D, tot: Math.max(Number(t.tot) || 0, c.msgs.length) };
  const have = new Set(c.msgs.map(m => m.i)); c.tx = c.tx.filter(x => !(x.mid && have.has(x.mid)));
  return true;
}
// v1.7: 👻 wali chat app mein khuli + nazar aa rahi = 'parh liya' (PC 10 s baad hata deta hai)
function cvSeen(c) {
  try {
    if (!S || S.cv !== c || !((S.G && S.G.has(c.k)) || (S.F && S.F.has(c.k))) || document.visibilityState !== 'visible') return;
    let last = 0; for (const m of c.msgs) if (m && !m.f && Number(m.t) > last) last = Number(m.t);
    const now = Date.now(); if (!last || last <= (c.snT || 0) || now - (c.snAt || 0) < 500) return;   // v1.8: 3 s -> 0.5 s (foran)
    c.snT = last; c.snAt = now; cvW({ sn: now, hb: now }).catch(() => { c.snT = 0; });
  } catch {}
}
function cvOnChN(c, d) {
  if (S?.cv !== c || !d || String(d.k || '') !== c.k) return;
  let L = []; try { L = JSON.parse(d.j || '[]'); } catch {}
  c.tl = { at: Number(d.at) || 0, L: Array.isArray(L) ? L : [], tot: Number(d.tot) || 0 };
  if (mergeTail(c)) cvPaint();
  cvSeen(c);
}
// 🖼 HD tasveer aayi — dhundla namoona usi jagah badlo (poori chat dobara nahi)
function imgGot(L) {
  const neu = [];
  for (const d of L) {
    const i = String(d.i || ''); if (!/^[A-Za-z0-9_-]{1,80}$/.test(i) || S.img.has(i)) continue;
    let u8 = null; try { u8 = d.b && d.b.toUint8Array ? d.b.toUint8Array() : null; } catch {}
    if (!u8 || !u8.length) continue;
    S.img.set(i, { u: URL.createObjectURL(new Blob([u8], { type: String(d.mt || 'image/jpeg') })), mt: String(d.mt || ''), hd: 1 });
    neu.push(i);
  }
  const c = S.cv, box = $('wclCv'); if (!c || !box || !neu.length) return;
  if (c.msgs.some(v => v.k === 'a' && neu.includes(v.i))) { cvPaint(); return; }   // v2.4: 🎤 pehle se aayi awaz — '— suno' ki jagah ▶
  const byI = new Map(c.msgs.map(v => [v.i, v])), near = box.scrollHeight - box.scrollTop - box.clientHeight < 160;
  for (const i of neu) {
    const v = byI.get(i), p = box.querySelector(`[data-wcl-th="${i}"]`); if (!v || !p) continue;
    const el = mxEl(c, v); if (!el || el === p) continue;
    p.replaceWith(el); box.querySelector(`[data-wcl-hdw="${i}"]`)?.remove();
    if (near && !el.complete) el.addEventListener('load', () => { if (S?.cv === c) box.scrollTop = box.scrollHeight; }, { once: true });
  }
  if (near) box.scrollTop = box.scrollHeight;
}
// 1 = jawab ja sakta · 0 = WhatsApp PC se juda nahi · -1 = PC chup
function cvOp() {
  const D = S?.D, C = S?.cv?.D, a = Number(D?.at) || 0, b = Number(C?.at) || 0, m = Math.max(a, b);
  if (!m || Date.now() - m > 12 * 60000) return -1;
  return Number(b > a ? C.op : D?.op) ? 1 : 0;
}
// v2.5: 📶 PC chup ya phone ka net? Har hukum (waSaafCv) ka waqt yaad — setDoc ka promise server ke OK par hi poora hota hai.
function cvW(p, fresh) {
  const s = S, tk = {};
  if (s) (s.wf || (s.wf = new Map())).set(tk, Date.now());
  const fin = () => { if (s && s.wf) s.wf.delete(tk); if (S === s) netTick(); };
  return A.cloud.setWaSaafCv(p, fresh).then(v => { if (s) s.ack = Date.now(); fin(); return v; }, e => { fin(); throw e; });
}
// '' = theek · off = phone offline · wait = hukum 15 s se server tak nahi pohancha · cache = list 8 s se sirf phone ki yaad se
function netBad() {
  if (!S) return '';
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return 'off';
  const now = Date.now();
  if (S.wf) for (const t of S.wf.values()) if (now - t > 15000) return 'wait';
  if (S.fc && S.D && now - (S.fcAt || 0) > 8000) return 'cache';
  return '';
}
function netTick() { if (!S) return; const nb = netBad(); if (nb === (S.nb || '')) return; S.nb = nb; if (S.cv) cvStat(); bodyPaint(); }
const NET_TXT = '📶 Phone ka net kamzor / band — PC ki taza khabar phone tak nahi aa rahi aur phone ka hukum PC tak nahi ja raha. PC shayad theek hai — Wi-Fi / data dekhein.';
const opMsg = (op, tail) => (netBad() ? '📶 Phone ka net kamzor' : op === 0 ? '🔴 WhatsApp PC se juda nahi' : '⚪ PC chup') + tail;
function cvOpen(k) {
  if (!S || !k) return;
  const d = data(), o = d.chats.find(x => x.k === k) || { k, p: /^\d/.test(k) ? k : '', nm: '' };
  cvStop();
  S.menu = false; S.code = false;
  const c = S.cv = { k, nm: o.nm || '', p: o.p || '', n: 40, real: 0, tl: null, D: null, msgs: [], tx: [], md: {}, el: {}, mq: [], mw: null, draft: '', menu: false, first: true, at: Date.now(), hbAt: Date.now(), zoom: '', err: '', rf: 0 };
  preUse(c);   // ⚡ pehle se aayi ho to foran
  paint();
  Promise.resolve(S.clr).catch(() => {}).then(() => S?.cv === c && cvW({ k, n: 40, hb: Date.now(), old: 0, rf: 0, md: '', mi: '', mdAt: 0, lo: S.sess ? (S.lo = S.loAt = Date.now()) : 0 }, true))
    .catch(e => { if (S?.cv === c) { c.err = '✕ Hukum PC ko nahi gaya: ' + msg(e); cvPaint(); } });
  try { c.un = A.cloud.listenWaSaafCh((dd, er) => cvOnCh(c, dd, er)); } catch (e) { c.err = '✕ ' + msg(e); }
  try { c.unm = A.cloud.listenWaSaafMf(dd => cvOnMf(c, dd)); } catch {}
  try { c.unn = A.cloud.listenWaSaafChN(dd => cvOnChN(c, dd)); } catch {}
  try { c.unt = A.cloud.listenWaSaafTx(dd => cvOnTx(c, dd)); } catch {}
  c.tick = setInterval(() => cvTick(c), 4000);
}
function cvTick(c) {
  if (S?.cv !== c) return;
  const now = Date.now();
  netTick();   // v2.5: 📶
  cvSeen(c);
  if (now - c.hbAt > 3 * 60000) { c.hbAt = now; cvW({ hb: now }).catch(() => {}); }   // PC: 20 min chup = chat mita deta hai
  if (!c.real && !c.rf && now - c.at > 12000) { c.rf = now; cvW({ rf: now, hb: now }).catch(() => {}); }   // ek dafa dobara maango
  let ch = false;
  for (const t of c.tx) {
    if ((t.st === 'up' || t.st === 'q') && now - t.at > TX_OLD) { t.st = 'err'; t.why = 'PC ne 5 min mein nahi liya — NAHI gaya (PC on hai?)'; A.cloud.waSaafUnsend([t.id]); ch = true; }
    else if (t.st === 'q' && now - t.at > 25000 && !t.slow) { t.slow = 1; ch = true; }
  }
  if (ch || (!c.D && now - c.at > 24000 && !c.late)) { c.late = !c.D; cvPaint(); }
  else cvStat();
}
function cvOnCh(c, d, er) {
  if (S?.cv !== c) return;
  if (er) { c.err = '✕ Chat nahi khuli: ' + msg(er); cvPaint(); return; }
  if (!d || String(d.k || '') !== c.k) return;   // khali / doosri chat ki purani copy
  let L = []; try { L = JSON.parse(d.j || '[]'); } catch {}
  c.D = d; c.msgs = Array.isArray(L) ? L : []; c.err = ''; c.real = 1;
  mergeTail(c);   // v1.4: ChN is se nayi ho to
  if (!c.nm && d.nm) c.nm = String(d.nm);
  const have = new Set(c.msgs.map(m => m.i)); c.tx = c.tx.filter(t => !(t.mid && have.has(t.mid)));
  c.loading = 0;
  cvPaint();
  cvSeen(c);
}
function cvOnTx(c, d) {
  if (S?.cv !== c || !d) return;
  const r = d.r || {}; let ch = false;
  for (const t of c.tx) {
    const x = r[t.id]; if (!x || !x.st || t.st === 'err') continue;
    if (t.st !== x.st || t.why !== String(x.why || '')) { t.st = String(x.st); t.why = String(x.why || ''); t.mid = String(x.mid || ''); ch = true; }
  }
  if (!ch) return;
  const have = new Set(c.msgs.map(m => m.i)); c.tx = c.tx.filter(t => !(t.mid && have.has(t.mid)));
  cvPaint();
}
// 📷 / 🎤 / 🎬 / 📄 — dabane par EK file PC se (900 KB tak), ek waqt ek
function mdAsk(c, i) {
  const v = c.msgs.find(m => m.i === i); if (!v || !v.m) return;
  const md = mdOf(c, i);
  if (md && md.u) { if (v.k === 'i' || v.k === 's') { c.zoom = i; cvPaint(); } return; }
  if (md && md.w) return;
  c.md[i] = { w: 1 }; c.mq.push(i); cvPaint(); mdKick(c);
}
function mdKick(c) {
  if (S?.cv !== c || c.mw) return;
  const i = c.mq.shift(); if (!i) return;
  const v = c.msgs.find(m => m.i === i); if (!v) { delete c.md[i]; mdKick(c); return; }
  const w = c.mw = { i, m: v.m, at: Date.now() };
  w.t = setTimeout(() => { if (c.mw === w) mdDone(c, null, 'PC se file 60 s mein nahi aayi — net dheema / PC on hai? dobara dabayein'); }, 60000);
  cvW({ md: v.m, mi: i, mdAt: w.at, hb: Date.now() }).catch(e => { if (c.mw === w) mdDone(c, null, 'hukum nahi gaya: ' + msg(e)); });
}
function mdDone(c, rec, er) {
  const w = c.mw; if (!w) return;
  clearTimeout(w.t); c.mw = null;
  c.md[w.i] = rec || { er: er || 'nahi aayi' };
  if (S?.cv === c) { cvPaint(); mdKick(c); }
}
function cvOnMf(c, d) {
  if (S?.cv !== c || !d || !c.mw) return;
  const w = c.mw; if (String(d.mi || '') !== w.i || String(d.m || '') !== w.m || Number(d.rq) !== w.at) return;
  if (d.er) { mdDone(c, null, String(d.er)); return; }
  if (d.pt) { mfParts(c, w, d); return; }   // v2.2: bari file hisson mein
  let u8 = null; try { u8 = d.b && d.b.toUint8Array ? d.b.toUint8Array() : null; } catch {}
  if (!u8 || !u8.length) { mdDone(c, null, 'file khali aayi'); return; }
  mdDone(c, { u: URL.createObjectURL(new Blob([u8], { type: String(d.mt || 'application/octet-stream') })), mt: String(d.mt || '') });
}
// v2.2 (app v2.503.0): bari file (video) — PC ke hisse blueAccess/wsm-<i> jor kar; hisse parh kar mita
async function mfParts(c, w, d) {
  const n = Number(d.n) || 0, sz = Number(d.sz) || 0;
  if (!n || n > 24) { mdDone(c, null, 'file ke hisse ghalat'); return; }
  clearTimeout(w.t); w.t = setTimeout(() => { if (c.mw === w) mdDone(c, null, 'file poori nahi aayi — net dheema? dobara dabayein'); }, 60000 + Math.round(sz / 1048576) * 30000);
  const pg = t => { if (c.mw !== w) return; c.md[w.i] = { w: 1, pg: t }; cvPaint(); };
  if (!d.rd) { if (!w.go) pg('PC bhej raha…'); return; }
  if (w.go) return; w.go = 1;
  try {
    const P = [];
    for (let i = 0; i < n; i++) {
      pg((i + 1) + '/' + n);
      const x = await A.cloud.getWaSaafPart(i);
      if (c.mw !== w || S?.cv !== c) return;
      if (!x || Number(x.rq) !== w.at) throw Error('hissa ' + (i + 1) + ' nahi mila — dobara dabayein');
      const u = x.b && x.b.toUint8Array ? x.b.toUint8Array() : null; if (!u || !u.length) throw Error('hissa ' + (i + 1) + ' khali');
      P.push(u);
    }
    for (let i = 0; i < n; i++) A.cloud.delWaSaafPart(i);
    mdDone(c, { u: URL.createObjectURL(new Blob(P, { type: String(d.mt || 'application/octet-stream') })), mt: String(d.mt || '') });
  } catch (e) { if (c.mw === w) mdDone(c, null, msg(e)); }
}
function mxEl(c, v) {
  let el = c.el[v.i]; if (el) return el;
  const md = mdOf(c, v.i); if (!md || !md.u) return null;
  if (v.k === 'a') { el = document.createElement('audio'); el.controls = true; el.preload = 'metadata'; el.className = 'wcl-baud'; if (md.hd) el.addEventListener('play', () => { if (!c.pl) c.pl = new Set(); if (c.pl.has(v.i)) return; c.pl.add(v.i); cvW({ pl: v.i, plAt: Date.now(), hb: Date.now() }).catch(() => {}); }); }
  else if (v.k === 'v') { el = document.createElement('video'); el.controls = true; el.playsInline = true; el.preload = 'metadata'; el.className = 'wcl-bvid'; }
  else { el = document.createElement('img'); el.className = v.k === 's' ? 'wcl-bst' : 'wcl-bim'; el.alt = ''; el.dataset.wclZ = v.i; }
  el.src = md.u; c.el[v.i] = el; return el;
}
function partHTML(c, v) {
  const x = v.x ? `<div class="wcl-bx" dir="auto">${esc(v.x)}</div>` : '';
  const md = mdOf(c, v.i), loaded = !!(md && md.u), mx = `<span class="wcl-mx" data-wcl-mx="${esc(v.i)}"></span>`;
  const hdw = (v.k === 'i' || v.k === 's') && v.m && Number(v.z) > 0 && Number(v.z) <= HD_MAX && S?.sess;   // v1.4: PC khud HD bhejega
  const btn = lbl => v.m
    ? (md && md.w ? `<button type="button" class="wcl-bmd" disabled>⏳ ${esc(md.pg ? md.pg + ' · ' : '')}${esc(lbl)}</button>`
      : `<button type="button" class="wcl-bmd" data-wcl-md="${esc(v.i)}">${esc(lbl)}${md && md.er ? ' · ↻' : ''}</button>${md && md.er ? `<div class="wcl-bfw">✕ ${esc(md.er)}</div>` : ''}`)
    : `<div class="wcl-bfw">${esc(lbl)} — ${esc(v.er || 'PC ne file nahi li')}</div>`;
  const th = v.th ? `<img class="wcl-bth" alt="" data-wcl-th="${esc(v.i)}" src="data:image/${v.tt === 'w' ? 'webp' : 'jpeg'};base64,${v.th}"${v.m ? ` data-wcl-md="${esc(v.i)}"` : ''}>` : '';
  const ph = (cls, ic) => `<div class="wcl-bph${cls}" data-wcl-th="${esc(v.i)}" data-wcl-md="${esc(v.i)}">${ic}</div>`;
  switch (v.k) {
    case 't': return x;
    case 'i': return (loaded ? mx : (hdw ? (th || ph('', '📷')) : th + btn(th ? '🔍 Poori tasveer' : '📷 Tasveer dekho'))) + x;
    case 's': return loaded ? mx : (v.th ? `<img class="wcl-bst" alt="" data-wcl-th="${esc(v.i)}" src="data:image/${v.tt === 'w' ? 'webp' : 'jpeg'};base64,${v.th}">` : (hdw ? ph(' st', '🙂') : btn('🙂 Sticker')));
    case 'v': return (loaded ? mx : th + btn('🎬 Video' + (v.d ? ' ' + mmss(v.d) : '') + ' — chalao')) + x;
    case 'a': return loaded ? mx : btn((v.pt ? '🎤 Awaz' : '🎵 Audio') + (v.d ? ' ' + mmss(v.d) : '') + ' — suno');
    case 'd': return th + (loaded ? `<a class="wcl-bmd" href="${esc(md.u)}" download="${esc(v.fn || 'file')}" target="_blank" rel="noopener">📄 ${esc(v.fn || 'File')} — kholo</a>` : btn('📄 ' + (v.fn || 'File'))) + x;
    case 'l': { const ll = (v.la || v.lo) ? `${v.la},${v.lo}` : ''; return `<div class="wcl-bx">📍 Location${v.x ? '<br>' + esc(v.x) : ''}</div>${ll ? `<a class="wcl-bmd" href="https://maps.google.com/?q=${encodeURIComponent(ll)}" target="_blank" rel="noopener">🗺 Map par dekho</a>` : ''}`; }
    case 'c': return `<div class="wcl-bx" dir="auto">👤 ${esc(v.x || 'Contact')}</div>`;
    case 'p': return `<div class="wcl-bx" dir="auto">📊 ${esc(v.x || 'Poll')}</div>`;
    case 'call': return `<div class="wcl-bx">📞 WhatsApp ${v.v ? 'video' : 'voice'} call aayi${v.ms ? ' — utha nahi' : (v.bt ? ' — baat ' + mmss(v.bt) : '')}</div>`;
    default: return x || '<div class="wcl-bx">▫️ paigham</div>';
  }
}
function bubHTML(c, v) {
  const nm = c.nm || pretty(c.p) || 'Woh';
  let b = '';
  if (v.fw) b += '<div class="wcl-bfw">↪ Forward kiya hua</div>';
  if (v.q) b += `<div class="wcl-bq"><b>${v.q.me ? 'Aap' : esc(nm)}</b>${esc(v.q.x || '…')}</div>`;
  if (v.del) b += '<div class="wcl-bdel">🚫 bhejne wale ne hata diya</div>';
  b += partHTML(c, v);
  if (v.re) b += `<div class="wcl-bre">${esc(v.re)}</div>`;
  const s = Number(v.s) || 0, tk = v.f ? (s >= 4 ? '<span class="wcl-tk rd">✓✓</span>' : s === 3 ? '<span class="wcl-tk">✓✓</span>' : '<span class="wcl-tk">✓</span>') : '';
  b += `<div class="wcl-bt">${v.ed ? 'badla · ' : ''}${esc(tmS(v.t))}${tk}</div>`;
  return `<div class="wcl-b${v.f ? ' me' : ''}${v.k === 'call' ? ' call' : ''}">${b}</div>`;
}
function txHTML(t) {
  const st = t.st === 'up' ? (t.m ? `⏫ phone se ja rahi ${t.up || 0}/${t.n || 1}` : '⏳ phone se ja raha') : t.st === 'q' ? (t.slow ? '⚠️ PC ne abhi nahi uthaya — PC on hai?' : '🕓 PC ka intezar') : t.st === 'wk' ? '⏳ PC bhej raha' : t.st === 'ok' ? '✓ WhatsApp ko chala gaya' : '✕ NAHI gaya';
  return `<div class="wcl-b me pend${t.st === 'err' ? ' bad' : ''}">${t.m ? `<div class="wcl-bm">${esc(t.lb || '')}</div>` : ''}${t.x ? `<div class="wcl-bx" dir="auto">${esc(t.x)}</div>` : ''}<div class="wcl-bt">${esc(st)}</div>${t.st === 'err' ? `<div class="wcl-bfw" style="color:#8f231b">${esc(t.why || '')}${t.m ? ' — dobara chun kar bhejein' : ''}</div><div class="wcl-mv">${t.m ? '' : `<button type="button" class="wcl-bmd" data-wcl-rt="${esc(t.id)}">↻ Dobara bhejo</button>`}<button type="button" class="wcl-bmd" data-wcl-rx="${esc(t.id)}">✕ Hatao</button></div>` : ''}</div>`;
}
function cvBodyHTML(c) {
  if (!c.D) return `<div class="wcl-empty">${c.err ? esc(c.err) : (c.late ? '⚪ PC ne chat nahi bheji — PC on hai? (naya update PC par 3-5 min mein khud lagta hai)' : '⏳ PC se chat aa rahi hai…')}</div>`;
  const D = c.D, L = c.msgs, out = [], tot = Number(D.tot) || L.length, sh = L.length, ow = String(D.ow || '');
  if (tot > sh && c.n < 400) out.push(`<button type="button" class="wcl-chip wcl-more" data-wcl="more"${c.loading ? ' disabled' : ''}>${c.loading ? '⏳ aa rahe…' : `⬆ Pehle ke paigham (${tot - sh} aur)`}</button>`);
  else if (tot > sh) out.push(`<div class="wcl-day">Sirf aakhri ${sh} — baqi PC / Drive ki PDF mein</div>`);
  else if (!/^⏳/.test(ow)) out.push('<button type="button" class="wcl-chip wcl-more" data-wcl="old">📜 Phone se purane paigham mangwao (azmaish)</button>');
  if (ow) out.push(`<div class="wcl-day">${esc(ow)}</div>`);
  let dk = '';
  for (const v of L) { const d = dayS(v.t); if (d !== dk) { dk = d; out.push(`<div class="wcl-day">${esc(d)}</div>`); } out.push(bubHTML(c, v)); }
  for (const t of c.tx) out.push(txHTML(t));
  if (!L.length && !c.tx.length) out.push('<div class="wcl-empty">Is chat ka koi paigham PC ke paas nahi. Neeche likh kar bhej sakte hain.</div>');
  return out.join('');
}
function cvStat() {
  const c = S?.cv; if (!c) return;
  const op = cvOp(), D = c.D, nb = netBad();
  const sub = $('wclCvSub'); if (sub) sub.textContent = [c.nm && c.p ? pretty(c.p) : '', D ? `💬 ${Number(D.tot) || c.msgs.length}` : '', D && D.pre ? '⚡ pehle se — taza ho rahi' : '', nb ? '📶 Phone ka net' : op === 1 ? '🟢 PC juda' : op === 0 ? '🔴 WhatsApp PC se juda nahi' : '⚪ PC chup'].filter(Boolean).join(' · ');
  let h = '';
  if (nb) h = NET_TXT;
  else if (op === -1) h = '⚪ PC chup hai — jawab nahi jayega (PC on karein; raat 9 ke baad PC band hota hai).';
  else if (op === 0) h = '🔴 Aap ka WhatsApp PC se juda nahi — jawab nahi jayega (WhatsApp Parchi ⋮ se jorein).';
  else if (S.D?.hl && Number(S.D.hl.ok) === 0) h = '🟠 WhatsApp ki sehat kamzor — paigham der se ja / aa sakte hain.';
  const st = $('wclCvSt'); if (st) { st.textContent = h; st.style.display = h ? '' : 'none'; }
  const sb = $('wclSend'); if (sb) sb.disabled = op !== 1;
}
function cvPaint(bottom) {
  const c = S?.cv, box = $('wclCv'); if (!c || !box) return;
  const near = box.scrollHeight - box.scrollTop - box.clientHeight < 160, fromBot = box.scrollHeight - box.scrollTop;
  box.innerHTML = cvBodyHTML(c);
  const byI = new Map(c.msgs.map(v => [v.i, v]));
  box.querySelectorAll('[data-wcl-mx]').forEach(p => { const v = byI.get(p.dataset.wclMx), el = v && mxEl(c, v); if (el) p.replaceWith(el); });   // chalti awaz / video nahi rukti
  const stick = (c.first && c.D) || bottom || near;
  if (c.D) c.first = false;
  box.scrollTop = stick ? box.scrollHeight : box.scrollHeight - fromBot;
  if (stick) box.querySelectorAll('img').forEach(im => { if (!im.complete) im.addEventListener('load', () => { if (S?.cv === c) box.scrollTop = box.scrollHeight; }, { once: true }); });
  let z = $('wclZoom'); const zm = c.zoom && mdOf(c, c.zoom);
  if (zm && zm.u) { if (!z) { z = document.createElement('div'); z.id = 'wclZoom'; z.className = 'wcl-zoom'; z.dataset.wcl = 'zx'; dlg()?.appendChild(z); } z.innerHTML = `<img src="${esc(zm.u)}" alt="">`; }
  else if (z) z.remove();
  cvStat();
}
function cvMenuHTML(c) {
  const wa = waLink(c.p);
  return `<div class="wcl-cvmenu"><button type="button" class="wcl-chip" data-wcl="old">📜 Phone se purane paigham (azmaish)</button>${wa ? `<a class="wcl-chip grn" href="${esc(wa)}" target="_blank" rel="noopener">💬 WhatsApp mein kholo</a>` : ''}<button type="button" class="wcl-chip" data-wcl="cvre">🔄 PC se dobara lao</button>
    <div class="wcl-note">🔒 Yeh chat sirf khuli rehne tak aati hai — ‹ wapas / band karte hi app se mit jati hai.<br>✍️ Jawab aap ke APNE WhatsApp number se jata hai (WhatsApp Web jaisa) — sirf jo aap likh kar ➤ dabayein, khud kuch nahi.<br>✓ WhatsApp ko gaya · ✓✓ us ke phone par pohancha · <span style="color:#34b7f1;font-weight:800">✓✓</span> parh liya.<br>PC band (raat 9 ke baad) = na chat aati hai na jawab jata hai. 5 min mein PC na le = nahi jata (baad mein achanak nahi).</div></div>`;
}
function cvShell() {
  const d = dlg(), c = S?.cv; if (!d || !c) return;
  const ta = $('wclTx'), tf = !!ta && document.activeElement === ta; if (ta) c.draft = ta.value;
  const box = $('wclCv'), keep = box ? box.scrollTop : null;
  d.innerHTML = `<div class="wcl-hd"><button type="button" class="wcl-x bk" data-wcl="back" aria-label="Wapas">‹</button><div><b dir="auto">${esc(c.nm || pretty(c.p) || 'Chat')}</b><small id="wclCvSub"></small></div><button type="button" class="wcl-x" data-wcl="cvm" aria-label="Mazeed">⋮</button></div>
    ${c.menu ? cvMenuHTML(c) : ''}<div class="wcl-cv" id="wclCv"></div>
    <div class="wcl-cvf"><div class="wcl-cvst" id="wclCvSt" style="display:none"></div>${c.rec
      ? `<button type="button" class="wcl-fb" data-wcl="recx" aria-label="Rehne do">✕</button><div class="wcl-rec" id="wclRec">⏺ 0:00 — record ho rahi hai</div><button type="button" class="wcl-send" data-wcl="recok" aria-label="Awaz bhejo">➤</button>`
      : `<button type="button" class="wcl-fb" data-wcl="att" aria-label="Tasveer ya video">📎</button><textarea id="wclTx" class="wcl-ta" rows="1" maxlength="2000" placeholder="✍️ Jawab likhein…"></textarea><button type="button" class="wcl-fb" data-wcl="rec" aria-label="Awaz record">🎤</button><button type="button" class="wcl-send" id="wclSend" data-wcl="send" aria-label="Bhejo">➤</button>`}</div>`;
  fiMount(d);
  const t2 = $('wclTx'); if (t2) { t2.value = c.draft || ''; grow(t2); if (tf) { try { t2.focus({ preventScroll: true }); } catch {} } }
  cvPaint();
  if (keep != null && !c.first) { const b2 = $('wclCv'); if (b2) b2.scrollTop = keep; }
}
async function cvSend(retry) {
  const c = S?.cv; if (!c) return;
  const ta = $('wclTx'), x = String(retry != null ? retry : (ta?.value || '')).trim();
  if (!x) return;
  if (x.length > 2000) { A.notice?.('✕ 2000 harf tak'); return; }
  const op = cvOp(); if (op !== 1) { A.notice?.(opMsg(op, ' — nahi gaya')); return; }
  const id = 'm' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const t = { id, x, at: Date.now(), st: 'up', why: '', mid: '' };
  c.tx.push(t);
  if (retry == null && ta) { ta.value = ''; c.draft = ''; grow(ta); try { ta.focus({ preventScroll: true }); } catch {} }
  cvPaint(true);
  try { await A.cloud.waSaafSend(id, c.k, x); if (t.st === 'up') t.st = 'q'; }
  catch (e) { t.st = 'err'; t.why = 'phone se nahi gaya: ' + msg(e); }
  if (S?.cv === c) cvPaint();
}
// ---------- 📎 🎤 v2.0 (app v2.501.0): tasveer / video / awaz bhejna — aap ke apne number se, sirf jo aap khud bhejein ----------
// app: file ke hisse blueAccess/wsu-<id>-<i> (700 KB) -> waSaafTx.q.<id>.m {t i|v|a, n, sz, sec} -> PC (wa-saaf v2.11) jor kar bhejta hai, hisse mita deta hai
const UP_CH = 700 * 1024, UP_MAX = 10 * 1024 * 1024;
let FI = null;
function fiMount(d) {
  if (!FI) { FI = document.createElement('input'); FI.type = 'file'; FI.accept = 'image/*,video/mp4,video/3gpp'; FI.style.display = 'none'; FI.addEventListener('change', () => { const f = FI.files && FI.files[0]; FI.value = ''; if (f && S?.cv) attGot(S.cv, f); }); }
  if (FI.parentNode !== d) d.appendChild(FI);   // ek hi node — khirki dobara bane to bhi chuni file gum na ho
}
function attPick(c) { const op = cvOp(); if (op !== 1) { A.notice?.(opMsg(op, ' — abhi nahi ja sakta')); return; } if (FI) { FI.value = ''; FI.click(); } }
function imgJpeg(file) {
  return new Promise((res, rej) => {
    const u = URL.createObjectURL(file), im = new Image();
    im.onerror = () => { URL.revokeObjectURL(u); rej(Error('tasveer nahi khuli')); };
    im.onload = async () => {
      try {
        const k = Math.min(1, 1600 / Math.max(im.naturalWidth, im.naturalHeight, 1)), w = Math.max(1, Math.round(im.naturalWidth * k)), h = Math.max(1, Math.round(im.naturalHeight * k));
        const cv = document.createElement('canvas'); cv.width = w; cv.height = h; cv.getContext('2d').drawImage(im, 0, 0, w, h);
        let q = 0.85, b = null;
        for (;;) { b = await new Promise(r => cv.toBlob(r, 'image/jpeg', q)); if (!b) throw Error('tasveer nahi bani'); if (b.size <= UP_CH || q < 0.5) break; q -= 0.12; }
        res(new Uint8Array(await b.arrayBuffer()));
      } catch (e) { rej(e); } finally { URL.revokeObjectURL(u); }
    };
    im.src = u;
  });
}
async function attGot(c, f) {
  const nm = c.nm || pretty(c.p) || 'is chat', ta = $('wclTx'), cap = String(ta?.value || '').trim().slice(0, 1000), mb = (f.size / 1048576).toFixed(1);
  const isI = /^image\//.test(f.type), isV = /^video\/(mp4|3gpp)/.test(f.type);
  if (!isI && !isV) { A.notice?.('✕ Sirf tasveer ya MP4 video'); return; }
  if (isV && f.size > UP_MAX) { A.notice?.(`✕ Video ${mb} MB hai — 10 MB tak hi ja sakti hai`); return; }
  if (!confirm(`${isI ? '📷 Tasveer' : '🎬 Video (' + mb + ' MB)'} — ${nm} ko bhejein?${cap ? '\n\nSaath likha: ' + cap.slice(0, 80) : ''}`)) return;
  let u8;
  try { u8 = isI ? await imgJpeg(f) : new Uint8Array(await f.arrayBuffer()); } catch (e) { A.notice?.('✕ ' + msg(e)); return; }
  if (S?.cv !== c) return;
  if (cap && ta) { ta.value = ''; c.draft = ''; grow(ta); }
  mSend(c, isI ? 'i' : 'v', u8, cap, 0, isI ? '📷 Tasveer' : '🎬 Video ' + mb + ' MB');
}
async function mSend(c, t, u8, x, sec, lb) {
  const op = cvOp(); if (op !== 1) { A.notice?.(opMsg(op, ' — nahi gaya')); return; }
  if (!u8 || !u8.length) { A.notice?.('✕ File khali'); return; }
  if (u8.length > UP_MAX) { A.notice?.('✕ 10 MB se bari — nahi ja sakti'); return; }
  const id = 'm' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7), n = Math.ceil(u8.length / UP_CH);
  const tx = { id, x: x || '', at: Date.now(), st: 'up', why: '', mid: '', m: t, lb, up: 0, n };
  c.tx.push(tx); if (S?.cv === c) cvPaint(true);
  try {
    const ps = [];   // v2.4: hisse + hukum EK SAATH (Firestore tarteeb se likhta hai) — har hisse ke jawab ka intezar nahi
    for (let i = 0; i < n; i++) ps.push(A.cloud.waSaafUp(id, i, u8.subarray(i * UP_CH, (i + 1) * UP_CH)).then(() => { tx.up++; if (S?.cv === c && tx.st === 'up') cvPaint(); }));
    tx.at = Date.now();
    ps.push(A.cloud.waSaafSendM(id, c.k, x, { t, n, sz: u8.length, sec }));
    await Promise.all(ps);
    if (tx.st === 'up') tx.st = 'q';
  } catch (e) { tx.st = 'err'; tx.why = 'phone se nahi gaya: ' + msg(e); A.cloud.waSaafUpDel(id, n); }
  if (S?.cv === c) cvPaint();
}
async function recStart(c) {
  if (c.rec) return;
  const op = cvOp(); if (op !== 1) { A.notice?.(opMsg(op, ' — abhi nahi ja sakta')); return; }
  if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) { A.notice?.('✕ Is phone / browser par awaz record nahi hoti'); return; }
  let st; try { st = await navigator.mediaDevices.getUserMedia({ audio: true }); } catch (e) { A.notice?.('✕ Mic ki ijazat nahi mili'); return; }
  const off = () => { try { st.getTracks().forEach(t => t.stop()); } catch {} };
  if (S?.cv !== c || c.rec) { off(); return; }
  const mt = ['audio/webm;codecs=opus', 'audio/ogg;codecs=opus', 'audio/mp4'].find(m => { try { return MediaRecorder.isTypeSupported(m); } catch { return false; } }) || '';
  let mr; try { mr = new MediaRecorder(st, mt ? { mimeType: mt, audioBitsPerSecond: 32000 } : {}); } catch (e) { off(); A.notice?.('✕ Record shuru nahi hui: ' + msg(e)); return; }
  const R = { mr, ch: [], t0: Date.now(), send: false, tm: null }; c.rec = R;
  mr.ondataavailable = e => { if (e.data && e.data.size) R.ch.push(e.data); };
  mr.onstop = async () => {
    clearInterval(R.tm); off();
    const sec = Math.round((Date.now() - R.t0) / 1000);
    if (c.rec === R) c.rec = null;
    if (S?.cv === c) cvShell();
    if (!R.send || S?.cv !== c) return;
    if (sec < 1 || !R.ch.length) { A.notice?.('✕ Awaz bohat chhoti'); return; }
    let u8; try { u8 = new Uint8Array(await new Blob(R.ch).arrayBuffer()); } catch (e) { A.notice?.('✕ ' + msg(e)); return; }
    mSend(c, 'a', u8, '', sec, '🎤 Awaz ' + (mmss(sec) || '0:01'));
  };
  try { mr.start(1000); } catch (e) { c.rec = null; off(); A.notice?.('✕ Record shuru nahi hui'); return; }
  R.tm = setInterval(() => { const s = Math.round((Date.now() - R.t0) / 1000), e = $('wclRec'); if (e) e.textContent = '⏺ ' + (mmss(s) || '0:00') + ' — record ho rahi hai'; if (s >= 180) recStop(c, true); }, 500);
  cvShell();
}
function recStop(c, send) { const R = c && c.rec; if (!R) return; R.send = !!send; try { if (R.mr.state !== 'inactive') R.mr.stop(); else R.mr.onstop(); } catch { c.rec = null; if (S?.cv === c) cvShell(); } }
function cvStop() {
  const c = S?.cv; if (!c) return;
  if (c.rec) recStop(c, false);
  try { c.un?.(); } catch {} try { c.unm?.(); } catch {} try { c.unt?.(); } catch {} try { c.unn?.(); } catch {}
  clearInterval(c.tick); if (c.mw) clearTimeout(c.mw.t);
  for (const el of Object.values(c.el)) { try { el.pause?.(); el.removeAttribute('src'); } catch {} }
  for (const m of Object.values(c.md)) if (m && m.u) { try { URL.revokeObjectURL(m.u); } catch {} }
  S.cv = null;
}
function cvClose() { cvStop(); if (S) { S.clr = A.cloud.clearWaSaafView({ lo: S.sess ? (S.lo = S.loAt = Date.now()) : 0 }); paint(); } }   // v1.4: list khuli rahe = pehle se chats + HD bachi rahein
async function cvClick(k, t) {
  const c = S?.cv; if (!c) return false;
  if (k.wcl === 'cvm') { c.menu = !c.menu; cvShell(); return true; }
  if (k.wcl === 'send') { cvSend(); return true; }
  if (k.wcl === 'att') { attPick(c); return true; }
  if (k.wcl === 'rec') { recStart(c); return true; }
  if (k.wcl === 'recx') { recStop(c, false); return true; }
  if (k.wcl === 'recok') { recStop(c, true); return true; }
  if (k.wcl === 'zx') { c.zoom = ''; cvPaint(); return true; }
  if (k.wcl === 'more') { c.n = Math.min(400, c.n + 60); c.loading = 1; cvPaint(); cvW({ n: c.n, hb: Date.now() }).catch(e => { c.loading = 0; A.notice?.('✕ ' + msg(e)); cvPaint(); }); return true; }
  if (k.wcl === 'old') { c.menu = false; c.n = Math.min(400, c.n + 100); cvShell(); cvW({ old: Date.now(), n: c.n, hb: Date.now() }).then(() => A.notice?.('📜 PC phone se purani chat maang raha hai — 1-2 min')).catch(e => A.notice?.('✕ ' + msg(e))); return true; }
  if (k.wcl === 'cvre') { c.menu = false; cvShell(); cvW({ rf: Date.now(), hb: Date.now() }).catch(e => A.notice?.('✕ ' + msg(e))); return true; }
  if (k.wclMd) { mdAsk(c, k.wclMd); return true; }
  if (k.wclZ) { c.zoom = k.wclZ; cvPaint(); return true; }
  if (k.wclRt) { const tx = c.tx.find(x => x.id === k.wclRt); if (!tx) return true; if (/shayad chala gaya/.test(tx.why) && !confirm('Pichhla shayad chala gaya ho — WhatsApp mein dekh liya? Dobara bhejein?')) return true; c.tx = c.tx.filter(x => x !== tx); cvSend(tx.x); return true; }
  if (k.wclRx) { c.tx = c.tx.filter(x => x.id !== k.wclRx); cvPaint(); return true; }
  return false;
}
function stepBack() {
  if (!S || S.lk) return false;
  if (S.cv) { if (S.cv.zoom) { S.cv.zoom = ''; cvPaint(); return true; } if (S.cv.menu) { S.cv.menu = false; cvShell(); return true; } cvClose(); return true; }   // v1.3
  if (S.code) { S.code = false; S.cmsg = ''; paint(); return true; }
  if (S.menu) { S.menu = false; paint(); return true; }
  if (S.fo) { S.fo = false; bodyPaint(); return true; }
  if (S.open) { S.open = ''; bodyPaint(); return true; }
  if (S.tab === 'h' || S.tab === 'a') { S.tab = 'c'; paint(); return true; }
  return false;
}
function close() { const d = dlg(); if (S?.cv) cvStop(); sessOff(); try { S?.un?.(); } catch {} try { S?.ung?.(); } catch {} S = null; if (d) { try { d.close(); } catch {} d.remove(); } }
async function onClick(e) {
  const d = dlg(); if (!d || !S) return;
  const t = e.target.closest?.('[data-wcl],[data-wcl-x],[data-wcl-f],[data-wcl-fl],[data-wcl-u],[data-wcl-am],[data-wcl-ax],[data-wcl-g],[data-wcl-d],[data-wcl-k],[data-wcl-t],[data-wcl-h],[data-wcl-o],[data-wcl-md],[data-wcl-z],[data-wcl-rt],[data-wcl-rx],a');
  if (S.cv && S.cv.menu && !e.target.closest('.wcl-cvmenu,[data-wcl="cvm"]')) { S.cv.menu = false; cvShell(); return; }
  if (S.fo && !e.target.closest('.wcl-fd,[data-wcl="flt"]')) { S.fo = false; bodyPaint(); if (!t) return; }
  if (!t || !d.contains(t)) { if (S.menu && !e.target.closest('.wcl-menu,.wcl-in')) { S.menu = false; paint(); } return; }
  if (t.tagName === 'A') return;
  const k = t.dataset;
  if (k.wcl === 'back') { if (!stepBack()) close(); return; }
  if (S.cv && await cvClick(k, t)) return;   // v1.3: 💬
  if (k.wclO) { cvOpen(k.wclO); return; }
  if (k.wcl === 'un') { unlock(); return; }
  if (k.wcl === 'mk') { makeCode(); return; }
  if (k.wcl === 're') { loadLock(); paint(); return; }
  if (k.wcl === 'menu') { S.menu = !S.menu; paint(); return; }
  if (k.wcl === 'add') { S.ad = S.ad ? null : { L: [], msg: '', busy: '', keep: false }; S.fo = false; bodyPaint(); if (S.ad) setTimeout(() => $('wclAn')?.focus(), 40); return; }
  if (k.wcl === 'adn') { adTyped(); adPaint(); return; }
  if (k.wcl === 'adp') { adPick(); return; }
  if (k.wclAm) { adApply(k.wclAm); return; }
  if (k.wclAx != null && S.ad) { S.ad.L.splice(Number(k.wclAx), 1); adPaint(); return; }
  if (k.wcl === 'flt') { S.fo = !S.fo; bodyPaint(); return; }
  if (k.wclFl) { S.flt = k.wclFl; S.fo = false; S.open = ''; bodyPaint(); return; }
  if (k.wclU) { offBoth(k.wclU); return; }
  if (k.wclX) { fwClear(k.wclX); return; }
  if (k.wclT) { S.tab = k.wclT; S.menu = false; S.fo = false; S.open = ''; paint(); return; }
  if (k.wcl === 'pub') { S.menu = false; paint(); try { await A.cloud.setWaSaafJob({ id: 'p' + Date.now(), a: 'pub', ps: [] }); A.notice?.('🔄 PC se taza list maangi'); } catch (er) { A.notice?.('✕ ' + msg(er)); } return; }
  if (k.wcl === 'code') { S.menu = false; S.code = true; S.cmsg = ''; paint(); setTimeout(() => $('wclK0')?.focus(), 40); return; }
  if (k.wcl === 'csave') { changeCode(); return; }
  if (k.wcl === 'cx') { S.code = false; S.cmsg = ''; paint(); return; }
  if (k.wcl === 'clr') { S.sel.clear(); S.menu = false; bodyPaint(); if (!S.menu) paint(); return; }
  if (k.wcl === 'all') { const q = norm(S.q), L = data().chats.filter(o => match(o, q)); const allOn = L.length && L.every(o => S.sel.has(o.k)); L.forEach(o => allOn ? S.sel.delete(o.k) : S.sel.add(o.k)); bodyPaint(); return; }
  if (k.wcl === 'go') { go(); return; }
  if (k.wcl === 'ah') { S.ah = !S.ah; ftPaint(); return; }   // v1.5
  if (k.wcl === 'hide') { hideToggle(); return; }
  if (k.wclF) { foranToggle(k.wclF); return; }
  if (k.wclG) { ghostToggle(k.wclG); return; }
  if (k.wclD) { delOne(k.wclD); return; }
  if (k.wclK) { if (S.sel.has(k.wclK)) S.sel.delete(k.wclK); else S.sel.add(k.wclK); bodyPaint(); return; }
  if (k.wclH) { S.open = S.open === k.wclH ? '' : k.wclH; bodyPaint(); }
}
export function open(ctx) {
  A = Object.assign(A || {}, ctx || {});
  if (!$('wclCss')) { const s = document.createElement('style'); s.id = 'wclCss'; s.textContent = CSS; document.head.appendChild(s); }
  let d = dlg(); if (d) d.remove();
  d = document.createElement('dialog'); d.id = 'wclDlg'; d.className = 'wcl-dlg'; document.body.appendChild(d);
  UNTIL = Math.max(UNTIL, Number(LS('sam-wcl-until')) || 0);
  S = { lk: true, ah: false, cfg: null, lmsg: '', q: '', sel: new Set(), tab: 'c', flt: 'all', fo: false, F: new Set(), menu: false, code: false, open: '', D: null, un: null, ung: null, G: new Set(), gp: new Set(), sent: '', err: '', cv: null, clr: null, sess: 0, lo: 0, loAt: 0, loT: null, pre: new Map(), img: new Map(), unp: null, uni: null };
  d.addEventListener('click', onClick);
  d.addEventListener('input', ev => { if (ev.target?.id === 'wclQ' && S) { S.q = ev.target.value; bodyPaint(); } else if (ev.target?.id === 'wclTx' && S?.cv) { S.cv.draft = ev.target.value; grow(ev.target); } });
  d.addEventListener('keydown', ev => { if (ev.key !== 'Enter' || !S) return; if (ev.target?.id === 'wclTx') { if (!ev.shiftKey && window.matchMedia?.('(pointer:fine)').matches) { ev.preventDefault(); cvSend(); } return; } if (ev.target?.id === 'wclQ0') { ev.preventDefault(); unlock(); } else if (ev.target?.id === 'wclC2') { ev.preventDefault(); makeCode(); } else if (ev.target?.id === 'wclK2') { ev.preventDefault(); changeCode(); } });
  d.addEventListener('cancel', ev => { if (!ev.cancelable || !S) return; ev.preventDefault(); if (!stepBack()) close(); });   // phone back / Esc = ek qadam
  d.addEventListener('close', () => { if (d.open) return; if (S && stepBack()) { try { d.showModal(); } catch { d.setAttribute('open', ''); } return; } if (S?.cv) cvStop(); sessOff(); try { S?.un?.(); } catch {} try { S?.ung?.(); } catch {} S = null; d.remove(); });
  paint();
  try { d.showModal(); } catch { d.setAttribute('open', ''); }
  loadLock();
}
// code ka haal na mile (net) = naya code banane ka raasta KABHI nahi (warna purana tala mit jata) — sirf 🔄 Dobara
function loadLock() { S.lmsg = ''; A.cloud.getWaSaafLock().then(c => { if (!S) return; S.cfg = c || { gc: '', gs: '' }; paint(); }).catch(e => { if (!S) return; S.cfg = null; S.lmsg = '⚠️ Code ka haal nahi mila (' + msg(e) + ') — net dekh kar 🔄'; paint(); }); }
// phone back / recents (app.js popstate + recent.js UP_CLOSE): ek qadam, phir band
window.ntWclClose = () => { if (!S || !dlg()) return false; if (!stepBack()) close(); return true; };
export const _t = { phKey, adHTML, txHTML2: txHTML, set: v => { S = v; }, bodyPaint, rowHTML, warnTxt, menuHTML, hashOf, pretty, waLink, data: () => data(), cvBodyHTML, bubHTML, partHTML, txHTML, dayS, tmS, cvOp, S: () => S, mergeTail, preUse, imgGot };
